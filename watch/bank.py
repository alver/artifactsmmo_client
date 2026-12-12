#!/usr/bin/env python3
"""Bank watch: what the bank holds, what the road still needs, what could leave it.

Run by the scheduled bank watch (see README.md beside this file) on a STAGED COPY of the project,
never on the live folder, and with `python3 -I`. Standard library only. It makes no request anywhere.

  bank.py report ROOT                      the report (text, then one JSON line starting "JSON ")
  bank.py apply  ROOT OUT [--drop a,b] [--offer code:min,code:min]
                                           writes OUT/stage.json: ROOT/stage.json with the codes
                                           added to `drop` and to the current stage's `offers`
  bank.py log    ROOT OUT "text"           writes OUT/watch/log/<UTC day>.md: the day's log + this entry

ROOT holds: .ammo/storage.db (+ -wal), stage.json, logs/status.json, logs/market/*.jsonl (the last
two days), logs/journal/<today>.jsonl, public/data/{items,monsters,resources,npc_items,events,
achievements,maps}.json, watch/keep.json, and watch/log/<today>.md when it exists.
"""
import datetime
import glob
import json
import os
import re
import shutil
import sqlite3
import sys
import tempfile

GEAR = {'weapon', 'shield', 'helmet', 'body_armor', 'leg_armor', 'boots', 'ring', 'amulet', 'artifact',
        'rune', 'bag'}
SLOTS = ['weapon', 'shield', 'helmet', 'body_armor', 'leg_armor', 'boots', 'ring1', 'ring2', 'amulet',
         'artifact1', 'artifact2', 'artifact3', 'utility1', 'utility2', 'bag', 'rune']
CAP = 50            # every skill's cap
XP_SPAN = 4         # a recipe is a likely training while it is at most this many levels under the craft
CHEAP_ACTIONS = 20  # a unit had again in at most this many kills or gathers is cheap
MONSTER_MAX = 40    # ... from a plain monster of at most this level
ORDER_WORTH = 1000  # an order worth the exchange: the ask times the units of one order (100 at most)
BID_WORTH = 500     # ... or a standing buy order worth this much
MAX_ADDS = 8        # codes one run may add to the lists


def load(root, name):
    x = json.load(open(os.path.join(root, 'public', 'data', name + '.json'), encoding='utf-8'))
    return x.get('data', x) if isinstance(x, dict) else x


def read_state(root):
    """The service's state from a private copy of the staged database (never opened in place)."""
    tmp = tempfile.mkdtemp(prefix='bankwatch-')
    try:
        for f in ('storage.db', 'storage.db-wal'):
            p = os.path.join(root, '.ammo', f)
            if os.path.exists(p):
                shutil.copy(p, os.path.join(tmp, f))
        con = sqlite3.connect(os.path.join(tmp, 'storage.db'))
        row = con.execute('select value from nodejs_webstorage where key=?',
                          ('ammo:v1:state'.encode('utf-16-le'),)).fetchone()
        con.close()
        v = row[0]
        return json.loads(v.decode('utf-16-le') if isinstance(v, bytes) else v)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def read_book(root):
    """The exchange's book as the service last read it: code -> [ask, units at it, units, orders,
    bid, units at it, units, orders]. A line with "full" starts the book anew."""
    cur, at = {}, None
    for f in sorted(glob.glob(os.path.join(root, 'logs', 'market', '*.jsonl')))[-2:]:
        for line in open(f, encoding='utf-8'):
            if not line.strip():
                continue
            try:
                j = json.loads(line)
            except ValueError:
                continue
            if j.get('full'):
                cur = {}
            cur.update(j.get('c') or {})
            for g in j.get('gone') or []:
                cur.pop(g, None)
            at = j.get('t', at)
    return cur, at


def current_stage(stage, status):
    name = ((status or {}).get('stage') or {}).get('name')
    for s in stage['stages']:
        if name and s.get('name') == name:
            return s
    return stage['stages'][-1]


class World:
    def __init__(self, root):
        self.root = root
        self.items = {i['code']: i for i in load(root, 'items')}
        self.monsters = load(root, 'monsters')
        self.resources = load(root, 'resources')
        self.npc = load(root, 'npc_items')
        self.events = load(root, 'events')
        self.ach = load(root, 'achievements')
        self.plain = self._plain(load(root, 'maps'))
        self.stage = json.load(open(os.path.join(root, 'stage.json'), encoding='utf-8'))
        sp = os.path.join(root, 'logs', 'status.json')
        self.status = json.load(open(sp, encoding='utf-8')) if os.path.exists(sp) else {}
        self.state = read_state(root)
        self.book, self.book_at = read_book(root)
        self.bank = {b['code']: b['quantity'] for b in self.state['bankItems']}
        self.cur = current_stage(self.stage, self.status)
        self.users = {}
        for i in self.items.values():
            for g in ((i.get('craft') or {}).get('items') or []):
                self.users.setdefault(g['code'], []).append(i['code'])
        self.skill = {}
        for ch in self.state['characters'].values():
            for k, v in ch.items():
                if k.endswith('_level') and k != 'level' and isinstance(v, int):
                    self.skill[k[:-6]] = max(self.skill.get(k[:-6], 0), v)
        self.worn = {}
        for ch in self.state['characters'].values():
            for s in SLOTS:
                v = ch.get(s + '_slot')
                if v:
                    self.worn[v] = self.worn.get(v, 0) + 1
        self.event_codes = {(e.get('content') or {}).get('code') for e in self.events}
        self.needed, self.why = self._needed()
        self.protected = self._protected()
        self._cheap = {}

    # --- where the fleet walks without paying ---------------------------------------------------
    def _plain(self, maps):
        """The monsters and resources on a tile reached from the spawn by walking and by transitions with no
        condition: one whose every tile stands behind a conditional transition (a fare, a key) is no plain source."""
        at = {(m['layer'], m['x'], m['y']): m for m in maps}
        seen, todo, out = set(), [('overworld', 0, 0)], set()
        while todo:
            k = todo.pop()
            if k in seen or k not in at:
                continue
            seen.add(k)
            m = at[k]
            c = (m.get('interactions') or {}).get('content') or {}
            if c.get('type') in ('monster', 'resource'):
                out.add(c.get('code'))
            t = (m.get('interactions') or {}).get('transition')
            if t and not t.get('conditions'):
                todo.append((t['layer'], t['x'], t['y']))
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                n = (k[0], k[1] + dx, k[2] + dy)
                if n in at and (at[n].get('access') or {}).get('type') in ('standard', 'conditional'):
                    todo.append(n)
        return out

    # --- what the road still needs -------------------------------------------------------------
    def _listed(self):
        st, cur = self.stage, self.cur
        out = {}

        def add(codes, why):
            for c in codes or []:
                out.setdefault(c, why)
        add(st.get('potions'), 'the potions list')
        add(st.get('cut'), 'the cut list')
        # a listed piece asks for its materials only while somebody still waits for it
        seen = ((self.status.get('stage') or {}).get('pieces'))
        if seen is None:
            add(cur.get('pieces'), "the stage's pieces")
        else:
            add([p['code'] for p in seen if p.get('asked')], "a stage's piece somebody waits for")
        add([c for c in ((cur.get('party') or {}).get('raidPieces') or [])
             if not self.bank.get(c) and not self.worn.get(c)], "a raid's piece nobody holds")
        for skill, codes in (cur.get('train') or {}).items():
            add(codes, "the stage's training (" + skill + ')')
        add((cur.get('buy') or {}).keys(), "the stage's purchase")
        add((cur.get('bids') or {}).keys(), "the stage's bid")
        return out

    def _needed(self):
        """Codes the road needs: what a craft under the cap may still train on, what the lists name,
        the food worth cooking, and every ingredient under them."""
        why = dict(self._listed())
        # an item whose effect is a teleport is a way in (the raid's Enchanted Potion): its ingredients are needed
        for i in self.items.values():
            if any(e.get('code') == 'teleport' for e in i.get('effects') or []):
                for g in ((i.get('craft') or {}).get('items') or []):
                    why.setdefault(g['code'], "a way in's ingredient (" + i['code'] + ')')
        for i in self.items.values():
            c = i.get('craft') or {}
            sk, lv = c.get('skill'), c.get('level', 0)
            if not sk:
                continue
            have = self.skill.get(sk, 0)
            if have < CAP and lv >= have - XP_SPAN:
                why.setdefault(i['code'], '%s %d trains on it (level %d)' % (sk, have, lv))
            elif sk == 'cooking' and lv >= 30:
                why.setdefault(i['code'], 'a food worth cooking (level %d)' % lv)
        todo = list(why)
        while todo:
            p = todo.pop()
            for g in ((self.items.get(p, {}).get('craft') or {}).get('items') or []):
                if g['code'] not in why:
                    why[g['code']] = 'an ingredient of ' + p + ' (' + why[p].split(' (')[0][:60] + ')'
                    todo.append(g['code'])
        return set(why), why

    def _protected(self):
        out = {}
        for a in self.ach:
            for o in a.get('objectives') or []:
                t = o.get('target')
                if t in self.items and o.get('type') in ('use', 'npc_sell'):
                    out.setdefault(t, 'the achievement ' + a['code'] + ' (' + o['type'] + ')')
        for c, i in self.items.items():
            if i.get('type') == 'currency':
                out.setdefault(c, 'a currency')
            if i.get('tradeable') is False:
                out.setdefault(c, 'not tradeable')
            if 'key' in c.split('_'):
                out.setdefault(c, 'a key')
        kp = os.path.join(self.root, 'watch', 'keep.json')
        if os.path.exists(kp):
            for c, why in json.load(open(kp, encoding='utf-8')).items():
                out[c] = 'kept: ' + str(why)
        return out

    # --- how hard a code is to get again -------------------------------------------------------
    def actions_a_unit(self, code, depth=0):
        """Kills or gathers for one unit from a plain source the fleet can do; None: no such source."""
        if code in self._cheap:
            return self._cheap[code]
        best = None
        for m in self.monsters:
            if m.get('type') != 'normal' or m['level'] > MONSTER_MAX or m['code'] in self.event_codes or m['code'] not in self.plain:
                continue
            for d in m.get('drops') or []:
                if d['code'] == code:
                    a = d['rate'] / ((d['min_quantity'] + d['max_quantity']) / 2)
                    best = a if best is None else min(best, a)
        for r in self.resources:
            if r['code'] in self.event_codes or r['code'] not in self.plain:
                continue
            for d in r.get('drops') or []:
                if d['code'] == code:
                    a = d['rate'] / ((d['min_quantity'] + d['max_quantity']) / 2)
                    best = a if best is None else min(best, a)
        craft = self.items.get(code, {}).get('craft')
        if best is None and craft and depth < 3:
            total = 0.0
            for g in craft.get('items') or []:
                a = self.actions_a_unit(g['code'], depth + 1)
                if a is None:
                    total = None
                    break
                total += a * g['quantity']
            if total is not None:
                best = total / max(1, craft.get('quantity', 1))
        if depth == 0:
            self._cheap[code] = best
        return best

    # --- the bank's codes ----------------------------------------------------------------------
    def classify(self):
        st, cur = self.stage, self.cur
        drop = set(st.get('drop') or [])
        sell = set((st.get('sell') or {}).keys())
        offers = set((cur.get('offers') or {}).keys())
        rows = []
        for code, units in sorted(self.bank.items()):
            it = self.items.get(code, {})
            b = self.book.get(code) or [None, 0, 0, 0, None, 0, 0, 0]
            ask, bid = b[0], b[4]
            row = {'code': code, 'units': units, 'type': it.get('type', '?'), 'level': it.get('level', 0),
                   'ask': ask, 'on_sale': b[2], 'bid': bid, 'bid_units': b[6]}
            acts = self.actions_a_unit(code)
            row['actions'] = None if acts is None else round(acts, 1)
            if code in drop:
                row['cls'], row['why'] = 'on-drop', 'still banked'
            elif code in offers:
                row['cls'], row['why'] = 'on-offers', 'still banked (an order takes 100 at most, one an hour)'
            elif code in sell:
                row['cls'], row['why'] = 'on-sell', 'waits for its merchant'
            elif code in self.needed:
                row['cls'], row['why'] = 'needed', self.why[code]
            elif code in self.protected:
                row['cls'], row['why'] = 'protected', self.protected[code]
            elif any((self.items[u].get('craft') or {}).get('skill') == 'cooking' for u in self.users.get(code, [])):
                row['cls'], row['why'] = 'kitchen', "a cooking ingredient: the kitchen's, not the watch's"
            elif it.get('type') != 'resource':
                worn = self.worn.get(code, 0)
                row['cls'] = 'other'
                row['why'] = ('gear, worn by %d' % worn if it.get('type') in GEAR else it.get('type', '?')) + \
                             ('; a buy order at %s for %s' % (bid, b[6]) if bid else '')
            else:
                worth = (ask or 0) * min(units, 100)
                bid_worth = (bid or 0) * min(units, b[6] or 0)
                if worth >= ORDER_WORTH or bid_worth >= BID_WORTH:
                    row['cls'] = 'check-trades'
                    row['why'] = 'an order of %d at the ask %s is %d gold' % (min(units, 100), ask, worth) + \
                                 ('; a buy order at %s for %s' % (bid, b[6]) if bid else '')
                elif acts is not None and acts <= CHEAP_ACTIONS:
                    row['cls'] = 'drop-candidate'
                    row['why'] = 'no recipe on the road, %.1f actions a unit, no market worth an order' % acts
                else:
                    row['cls'] = 'unneeded-not-cheap'
                    row['why'] = 'no recipe on the road, but no plain source (%s actions a unit)' % row['actions']
            rows.append(row)
        return rows


def report(root):
    w = World(root)
    s, now = w.status, datetime.datetime.now(datetime.timezone.utc)
    out = []
    t = s.get('t')
    age = None
    if t:
        age = (now - datetime.datetime.fromisoformat(t.replace('Z', '+00:00'))).total_seconds() / 60
    bd = w.state['bankDetails']
    free = bd['slots'] - len(w.bank)
    out.append('BANK WATCH REPORT at %s UTC' % now.strftime('%Y-%m-%d %H:%M'))
    out.append('service: status written %s (%s min ago), commit %s, up since %s' % (
        t, 'n/a' if age is None else round(age), (s.get('commit') or '')[:7], s.get('up')))
    out.append('bank: %d codes of %d slots, %d free; %d gold; the next expansion %d' % (
        len(w.bank), bd['slots'], free, bd['gold'], bd['next_expansion_cost']))
    out.append('stage: %s; skills under the cap: %s' % (
        w.cur.get('name'), ', '.join('%s %d' % kv for kv in sorted(w.skill.items()) if kv[1] < CAP)))
    out.append('book read at %s' % w.book_at)
    m = s.get('market') or {}
    for k in ('offers', 'sold', 'offerLines', 'reserves'):
        if m.get(k):
            out.append('market.%s: %s' % (k, json.dumps(m[k])[:900]))
    if s.get('blocked'):
        out.append('blocked: ' + json.dumps(s['blocked'])[:600])
    if s.get('raids'):
        out.append('raids: ' + json.dumps([{k: r.get(k) for k in ('code', 'next', 'status')} for r in s['raids']]))
    # today's journal: the exchange and the deletes
    day = now.strftime('%Y-%m-%d')
    jp = os.path.join(root, 'logs', 'journal', day + '.jsonl')
    if os.path.exists(jp):
        n_del, mk = 0, []
        for line in open(jp, encoding='utf-8'):
            try:
                j = json.loads(line)
            except ValueError:
                continue
            if j.get('k') == 'delete':
                n_del += 1
            if j.get('k') == 'market' and j.get('what') in ('offer', 'sold', 'filled into', 'not offered'):
                mk.append('%s %s %s x%s at %s%s' % (j.get('t', '')[11:16], j.get('what'), j.get('code'),
                                                      j.get('units'), j.get('price'),
                                                      ' — ' + str(j.get('why'))[:90] if j.get('what') == 'not offered' else ''))
        out.append("today's journal: %d delete records; the exchange: %s" % (n_del, '; '.join(mk) or 'nothing'))
    rows = w.classify()
    order = ['check-trades', 'drop-candidate', 'unneeded-not-cheap', 'on-drop', 'on-offers', 'on-sell', 'kitchen',
             'other', 'protected', 'needed']
    counts = {}
    for r in rows:
        counts[r['cls']] = counts.get(r['cls'], 0) + 1
    out.append('codes by class: ' + ', '.join('%s %d' % (c, counts[c]) for c in order if c in counts))
    for cls in order[:8]:
        sel = [r for r in rows if r['cls'] == cls]
        if not sel:
            continue
        out.append('')
        out.append('== %s (%d)' % (cls, len(sel)))
        for r in sel:
            out.append('  %-26s x%-6d L%-2d ask %-5s on sale %-5s bid %-5s actions a unit %-5s — %s' % (
                r['code'], r['units'], r['level'], r['ask'], r['on_sale'], r['bid'], r['actions'], r['why']))
    out.append('')
    out.append('needed: %d codes, protected: %d (not listed here)' % (counts.get('needed', 0), counts.get('protected', 0)))
    print('\n'.join(out))
    print('JSON ' + json.dumps({
        'free': free, 'codes': len(w.bank), 'slots': bd['slots'], 'gold': bd['gold'], 'status_age_min': age,
        'check_trades': [r['code'] for r in rows if r['cls'] == 'check-trades'],
        'drop_candidates': [r['code'] for r in rows if r['cls'] == 'drop-candidate'],
        'on_drop_banked': [r['code'] for r in rows if r['cls'] == 'on-drop'],
        'on_offers_banked': [r['code'] for r in rows if r['cls'] == 'on-offers']}))


def fmt_drop(codes):
    lines, cur = [], '    '
    for i, c in enumerate(codes):
        piece = json.dumps(c) + (', ' if i < len(codes) - 1 else '')
        if len(cur) + len(piece) > 112:
            lines.append(cur.rstrip())
            cur = '    '
        cur += piece
    lines.append(cur.rstrip())
    return '  "drop": [\n' + '\n'.join(lines) + '\n  ],\n'


def apply(root, outdir, drops, offers):
    w = World(root)
    raw = open(os.path.join(root, 'stage.json'), encoding='utf-8').read()
    old = json.loads(raw)
    cur_drop = list(old.get('drop') or [])
    cur_off = dict(w.cur.get('offers') or {})
    sell = set((old.get('sell') or {}).keys())
    adds = [c for c in drops if c not in cur_drop] + [c for c in offers if c not in cur_off]
    if len(adds) > MAX_ADDS:
        sys.exit('refused: %d codes in one run, at most %d' % (len(adds), MAX_ADDS))
    for c in list(drops) + list(offers):
        it = w.items.get(c)
        if not it:
            sys.exit('refused: %s is not in the catalog' % c)
        if it.get('type') != 'resource':
            sys.exit('refused: %s is a %s — only a resource code may be added by the watch' % (c, it.get('type')))
        if c in w.needed:
            sys.exit('refused: %s is needed — %s' % (c, w.why[c]))
        if c in w.protected:
            sys.exit('refused: %s is protected — %s' % (c, w.protected[c]))
        if c in sell:
            sys.exit('refused: %s stands on sell' % c)
        if any((w.items[u].get('craft') or {}).get('skill') == 'cooking' for u in w.users.get(c, [])):
            sys.exit("refused: %s is a cooking ingredient — the kitchen's, not the watch's" % c)
    for c in drops:
        if c in cur_off or c in offers:
            sys.exit('refused: %s would stand on drop and on offers' % c)
        a = w.actions_a_unit(c)
        if a is None or a > CHEAP_ACTIONS:
            sys.exit('refused: %s is not cheap to get again (%s actions a unit)' % (c, a))
    for c, mn in offers.items():
        if c in cur_drop:
            sys.exit('refused: %s stands on drop' % c)
        if not isinstance(mn, int) or mn < 1:
            sys.exit('refused: %s needs a whole min from 1' % c)
    new = raw
    if drops:
        merged = cur_drop + [c for c in drops if c not in cur_drop]
        m = re.search(r'^  "drop": \[.*?\n?  \],\n|^  "drop": \[[^\n]*\],\n', new, re.S | re.M)
        if m:
            new = new[:m.start()] + fmt_drop(merged) + new[m.end():]
        else:
            m = re.search(r'^  "cut": \[[^\n]*\],\n', new, re.M)
            if not m:
                sys.exit('refused: no "cut" line to put "drop" after — the file changed its layout')
            new = new[:m.end()] + fmt_drop(merged) + new[m.end():]
    if offers:
        merged = dict(cur_off)
        for c, mn in offers.items():
            merged.setdefault(c, {'min': mn})
        line = '      "offers": { ' + ', '.join(
            '%s: %s' % (json.dumps(c), json.dumps(v).replace('{', '{ ').replace('}', ' }')) for c, v in merged.items()) + ' },\n'
        ms = list(re.finditer(r'^      "offers": \{[^\n]*\},\n', new, re.M))
        if not ms:
            sys.exit('refused: the current stage has no one-line "offers" — the file changed its layout')
        m = ms[-1]
        new = new[:m.start()] + line + new[m.end():]
    j = json.loads(new)
    probe = json.loads(raw)
    probe['drop'] = j.get('drop')
    if probe['drop'] is None:
        probe.pop('drop')
    for a, b in zip(probe['stages'], j['stages']):
        if a.get('name') == w.cur.get('name'):
            a['offers'] = b.get('offers')
    if probe != j:
        sys.exit('refused: the edit changed more than drop and offers')
    if j['stages'][-1].get('name') != w.cur.get('name') and offers:
        sys.exit('refused: the current stage is not the last one — offers are edited by hand')
    os.makedirs(outdir, exist_ok=True)
    open(os.path.join(outdir, 'stage.json'), 'w', encoding='utf-8', newline='').write(new)
    print('written %s: drop %d codes (+%d), offers %d codes (+%d)' % (
        os.path.join(outdir, 'stage.json'), len(j.get('drop') or []), len([c for c in drops if c not in cur_drop]),
        len(j['stages'][-1].get('offers') or {}), len([c for c in offers if c not in cur_off])))


def log(root, outdir, text):
    now = datetime.datetime.now(datetime.timezone.utc)
    rel = os.path.join('watch', 'log', now.strftime('%Y-%m-%d') + '.md')
    src = os.path.join(root, rel)
    old = open(src, encoding='utf-8').read() if os.path.exists(src) else '# Bank watch — %s\n' % now.strftime('%Y-%m-%d')
    dst = os.path.join(outdir, rel)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    open(dst, 'w', encoding='utf-8', newline='').write(old.rstrip('\n') + '\n\n## %s UTC\n%s\n' % (now.strftime('%H:%M'), text.strip()))
    print('written ' + dst)


def main(argv):
    if len(argv) >= 3 and argv[1] == 'report':
        return report(argv[2])
    if len(argv) >= 4 and argv[1] == 'apply':
        drops, offers, i = [], {}, 4
        while i < len(argv):
            if argv[i] == '--drop' and i + 1 < len(argv):
                drops = [c for c in argv[i + 1].split(',') if c]
                i += 2
            elif argv[i] == '--offer' and i + 1 < len(argv):
                for part in argv[i + 1].split(','):
                    if part:
                        c, mn = part.split(':')
                        offers[c] = int(mn)
                i += 2
            else:
                sys.exit('unknown argument ' + argv[i])
        return apply(argv[2], argv[3], drops, offers)
    if len(argv) >= 5 and argv[1] == 'log':
        return log(argv[2], argv[3], argv[4])
    sys.exit(__doc__)


if __name__ == '__main__':
    main(sys.argv)
