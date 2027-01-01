// Task S10-15: the book of the day — S10-12's book (scripts/season/book.mjs) rebuilt after every read from the season's own
// reads, this fleet beside it, the road to the next milestone in stage.json's words, and what a read account did first.
// Offline, plain Node, no dependency, no request. It writes only <dataset>/book/ (season.mjs dataDir): day.md (the page, at
// most 200 lines and 25 KB), book.json, next-stage.json and days/<UTC day>.md (the day's last page, kept). No clock but the
// newest read's: two runs give the same bytes. run.vbs starts it after roads.mjs and counters.mjs of the same read.
//   node scripts/board/book.mjs [--home <dir>] [--season <n>] [--to <YYYY-MM-DD>/<HHMM>Z] [--stage <file>]
// Reads derive.mjs's files (<dataset>/derived/reads), counters.mjs's (<dataset>/counters/reads), the raw reads' raid ladders
// and active events where the folders are kept, public/data/, and --stage (default the project's stage.json: in the chain,
// the live one). Where it differs from the study (scripts/season/book.mjs, its header has the rest):
// - A milestone M: the account's first character (the most combat XP) enters combat 5, 10, 15 … 50; its band is the road
//   to it from the milestone before (from level 1 at day 1). The cap: the accounts whose first character stands at 50 at the
//   newest read; its band runs from their 50 to that read.
// - The day M was entered: dated by novice, adept, grand_master (10, 25, 50), else interpolated by XP between the anchors
//   (those dates and the reads): `read` where both are reads at most a day apart, else `between`.
// - The state at M: the account's first read at or after the entry, the read before it at most a day older (else none).
//   Its shape (034's rule: a character 12+ combat levels under the top makes "fighters and workers", the fighters within 8 of
//   the top; else "even") is the one at that read; an account with no state there takes its first read's.
// - The read accounts: every account the season's reads hold, less ours (alverus). The reference: their fastest quarter, at
//   least 5, by the mean rank of the days to the three newest milestones half of them have entered (fewer: those there are;
//   none: by the first character's combat XP at the newest read); a milestone not entered ranks last; ties by name.
// - A row (a shape's milestone): the reference accounts of that shape there that have entered it, from the first one; thin
//   (†) under 5. A value is their median (q1, q3, n). Where no read holds it, as the study: `seen` (the other read accounts
//   whose state at M was read, the same shape; both shapes' under 5), `most` (the reference's levels at their first reads:
//   at most this), `least` (what their achievements closed by M ask: at least this), and the kills `placed` from the
//   members' newest counters by the lowest-first rule.
// - A band's reads: the intervals of the account's fighters (at the state's read) that end after the band's start and at or
//   before the state's read, 6 h at most. A fight interval gains combat XP (at the cap: ends or starts on a monster's tile).
//   XP sources: the fight intervals' hours by where the fighter stood (the tile's monster at the end, else the start, else
//   derive's `f`), `party` the share at a boss with 2+ of the account's characters on its tile. Set and carried: per fighter
//   and slot the code at the most fight intervals' end reads on a monster's tile (else at the fight reads), then the share
//   of fighters; carried: the utilities and the cooked food among the bag's stacks. Tools: the best of each gathering skill
//   seen in hand to the state's read. Levels: the five combats, each skill's best (the account's characters).
// - Counters (members): between the counters read at or before the band's start (zero at day 1) and the first at or after
//   its end. Kills: shares by count. A day: per account, fights, gathers, crafting actions, tasks done, exchange buys
//   (buy_ge + create_buy_order_ge) and sells (sell_ge + fill_buy_order_ge) ÷ the days between the two reads; the median.
//   Train: per gear craft, its recipes by items made, the fewest whose items make half or more, at most three.
// - An achievement stands at the first milestone by which half of the row's accounts had closed it; its day is the median.
// - The stage's words: the next milestone's row of our shape at the newest read (its `seen` where the row has no value):
//   fighters, crafts and gathering (the medians, rounded), pieces (every wearable a third or more of the fighters wore on
//   this road or the next, and at least two of the row's accounts: S10-23), achievements (new by it), train. Against the
//   stage in force: the first of --stage whose `fighters` (a v2 file: `until.level`, not a skill's) our top fighter has not
//   reached, or whose `until` is of another kind; past a v2 file's last stage none. A code the catalog does not know is
//   printed and kept out of the stage.
// - The news: a first of the season among the read accounts in the 24 h to the newest read — a track's new highest level,
//   an achievement completed, a wearable worn, a monster or resource tile stood on, an item made (counters), a raid's ladder
//   entered, an event up (the raw reads kept), a code the catalog does not know. The season's first read is the base.
// book.json (v 2; the study's v 1 changed: milestones 5 … 50 and the cap, the shape per milestone, levels as the five
// combats and each skill's best (no roles), the band's kills, carried, day and train, the news, the rule; no `final`)
//   { v, about, newest, season, season0, reference: { of, size, rule, ranked: [M…], accounts: [{ account, shape, days: { M:
//     day }, first_read }] }, shapes: { "even" | "fighters and workers": [ R… ] }, ours: [ R… ], news: [{ t, account, what }] }
//   R = { id: "5" … "50" | "cap", level, n, accounts: [name…], entry: V, combat: [V × 5], skills: { skill: V }, band: { from, to, days: V,
//     sources: V of [{ code, share, boss? }] (+ party, hours), kills: V of [{ code, share }], set: V of { slot: [{ code,
//     level, share }] }, carried: V of { utilities: [...], food: [...] }, day: V of { fights, gathers, crafts, tasks, buys,
//     sells }, train: { craft: [code…] } }, tools: V of { skill: { code, level, share } }, achievements: V of [{ code, points,
//     day, share }], points: V }
//   V = { v, q?: [q1, q3], n, src, thin?: true, both?: true, seen?: V } or { v: null, why, least?: V, most?: V, seen?: V }
import { readFileSync, readdirSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { dataDir, homeOf, seasons } from "./season.mjs";

const T0 = Date.now();
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const argv = process.argv.slice(2), arg = (k) => (argv.includes(k) ? argv[argv.indexOf(k) + 1] : null);
const HOME = homeOf(ROOT), S = seasons(join(HOME, "reads.jsonl")), SN = S.season, DS = dataDir(HOME, SN), OUT = join(DS, "book");
const SEASON0 = S.day1(SN), TO = arg("--to"), STAGE = resolve(arg("--stage") ?? join(ROOT, "stage.json"));
if (TO != null && !/^\d{4}-\d{2}-\d{2}\/\d{4}Z$/.test(TO)) { console.error("--to <YYYY-MM-DD>/<HHMM>Z"); process.exit(1); }
const ME = "alverus", DAY = 864e5, H = 3.6e6, MAX_H = 6, THIN = 5, FW = "fighters and workers", SHAPES = ["even", FW];
const MS = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50], CAP = MS.length, IDS = [...MS.map(String), "cap"], DATED = { 10: "novice", 25: "adept", 50: "grand_master" };
const SKILLS = ["mining", "woodcutting", "fishing", "weaponcrafting", "gearcrafting", "jewelrycrafting", "cooking", "alchemy"];
const GEAR = SKILLS.slice(3, 6), GATHER = ["mining", "woodcutting", "fishing", "alchemy"];
const SLOTS = ["weapon", "shield", "helmet", "body_armor", "leg_armor", "boots", "ring1", "ring2", "amulet"]; // derive's s[0…8]; s[13], s[14] the utilities
const J = (p) => JSON.parse(readFileSync(p, "utf8")), D = (n) => J(join(ROOT, "public/data", `${n}.json`));
const XP = D("atlas").xpNeeded, CUM = [0, 0];
for (let L = 2; L <= 50; L++) CUM[L] = CUM[L - 1] + XP[L - 1];
const lvl = (x) => { let L = 1; while (L < 50 && CUM[L + 1] <= x) L++; return L; };

// ---- the catalog
const items = new Map(D("items").map((i) => [i.code, i])), monsters = new Map(D("monsters").map((m) => [m.code, m]));
const resources = new Map(D("resources").map((r) => [r.code, r])), achs = new Map(D("achievements").map((a) => [a.code, a]));
const maps = new Map(D("maps").map((m) => [m.map_id, m])), evAt = new Map();
for (const e of D("events")) for (const m of e.maps) evAt.set(m.map_id, e.content);
const contentAt = (id) => maps.get(id)?.interactions?.content ?? evAt.get(id) ?? null;
const monAt = (id) => { const c = contentAt(id); return c?.type === "monster" ? c.code : null; };
const COOKED = new Set([...items.values()].filter((i) => i.type === "consumable" && i.craft?.skill === "cooking").map((i) => i.code));
const WEAR = new Set(["weapon", "shield", "helmet", "body_armor", "leg_armor", "boots", "ring", "amulet", "artifact", "rune", "bag"]);
const toolLv = (c, s) => (items.get(c)?.type === "weapon" && items.get(c).effects?.some((e) => e.code === `${s}_gathering`) ? items.get(c).level : 0);
const isTool = (c) => items.get(c)?.subtype === "tool"; // the stage parser's rule
const known = (c) => items.has(c) || monsters.has(c) || resources.has(c) || achs.has(c);
const ASKS = new Map(); // the study's: achievement → [[skill, level]] its gathering and crafting objectives ask
{
  const from = new Map();
  for (const x of resources.values()) for (const d of x.drops) if (!(from.get(d.code)?.[1] <= x.level)) from.set(d.code, [x.skill, x.level]);
  for (const a of achs.values()) ASKS.set(a.code, a.objectives.flatMap((o) => { const c = items.get(o.target)?.craft, e = o.type === "gathering" ? from.get(o.target) : o.type === "crafting" && c ? [c.skill, c.level] : null; return e ? [e] : []; }));
}

// ---- helpers (the study's)
const sday = (t) => (t - SEASON0) / DAY + 1, r1 = (x) => Math.round(x * 10) / 10, r2 = (x) => Math.round(x * 100) / 100;
const quant = (a, q) => { const s = [...a].sort((x, y) => x - y), i = (s.length - 1) * q, lo = Math.floor(i); return s[lo] + (s[Math.ceil(i)] - s[lo]) * (i - lo); };
const med = (a) => quant(a, 0.5), sum = (a) => a.reduce((s, x) => s + x, 0), byName = (x, y) => (x.name < y.name ? -1 : x.name > y.name ? 1 : 0);
const thin = (n) => (n < THIN ? { thin: true } : {});
const val = (xs, src) => { const a = xs.filter((x) => x != null); return a.length ? { v: r1(med(a)), q: [r1(quant(a, 0.25)), r1(quant(a, 0.75))], n: a.length, src, ...thin(a.length) } : null; };
const cell = (v, why, seen, most, least) => ({ ...(v ?? { v: null, why, ...(least && { least }), ...(most && { most }) }), ...((!v || v.thin) && seen && { seen }) });
const tally = (xs) => { const m = new Map(); for (const x of xs) m.set(x, (m.get(x) ?? 0) + 1); return [...m].sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1)); };
const most = (m) => { let best = null, n = 0; for (const [c, k] of m) if (k > n) [best, n] = [c, k]; return best; }; // ties: the first seen
const add = (m, k, x) => m.set(k, (m.get(k) ?? 0) + x);
const topShares = (m, total, n = 5) => [...m].filter(([c]) => c !== "?").sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1)).slice(0, n).map(([c, x]) => ({ code: c, share: r2(x / total), ...(monsters.get(c)?.type === "boss" && { boss: true }) })).filter((s) => s.share >= 0.03);

// ---- derive's reads
const RD = join(DS, "derived/reads"), CUT = TO && `${TO.replace("/", "-")}.json`;
if (!existsSync(RD)) { console.error(`book: no derived read in ${RD} (derive.mjs first)`); process.exit(1); }
const dict = [""], READS = [], ACC = new Map();
for (const f of readdirSync(RD).filter((f) => /^\d{4}-\d{2}-\d{2}-\d{4}Z\.json$/.test(f) && (!CUT || f <= CUT)).sort()) {
  const r = J(join(RD, f));
  dict.push(...r.dict);
  READS.push({ id: r.id, t: r.t });
  for (const [name, e] of Object.entries(r.acc)) {
    const A = ACC.get(name) ?? ACC.set(name, { name, t: [], ach: new Map(), chars: new Map() }).get(name);
    for (let i = 0; i < (e.a?.length ?? 0); i += 2) A.ach.set(dict[e.a[i]], e.a[i + 1] * 6e4);
    for (const [n, d] of Object.entries(e.c ?? {})) {
      const C = A.chars.get(n) ?? A.chars.set(n, { name: n, j0: null, X: [], m: [], s: [], b: [], f: [], cur: { X: null, m: null, s: [], b: [], f: null } }).get(n);
      if (d.X) C.cur.X = d.X;
      if (d.x) C.cur.X = C.cur.X.map((v, i) => v + (d.x[i] ?? 0));
      if (d.m != null) C.cur.m = d.m;
      if (d.s) C.cur.s = d.s.map((i) => dict[i]);
      if (d.b) C.cur.b = d.b.map((x, i) => (i % 2 ? x : dict[x]));
      if (d.f != null) C.cur.f = dict[d.f];
    }
    if (!A.chars.size) continue; // an account with no character yet: no read of it
    A.t.push(r.t);
    for (const C of A.chars.values()) { C.j0 ??= A.t.length - 1; C.X.push(C.cur.X); C.m.push(C.cur.m); C.s.push(C.cur.s); C.b.push(C.cur.b); C.f.push(C.cur.f); C.cur.f = null; }
  }
}
for (const [name, A] of ACC) if (!A.t.length) ACC.delete(name);
if (!READS.length || !ACC.has(ME) && ACC.size < 2) { console.error(`book: no read of season ${SN}${TO ? ` to ${TO}` : ""}`); process.exit(1); }
const NEWEST = READS.at(-1), NOW = NEWEST.t;

// ---- an account's states and milestones
const charsAt = (A, j) => [...A.chars.values()].filter((C) => C.j0 <= j).map((C) => [C, j - C.j0]);
function stateAt(A, j) {
  const cs = charsAt(A, j).map(([C, k]) => ({ C, k, x: C.X[k][0], sk: SKILLS.map((_, i) => lvl(C.X[k][i + 1])) })).sort((p, q) => q.x - p.x || byName(p.C, q.C));
  const top = lvl(cs[0].x), fw = cs.some((c) => lvl(c.x) <= top - 12);
  return { j, combat: cs.map((c) => lvl(c.x)), shape: fw ? FW : "even", fighters: (fw ? cs.filter((c) => lvl(c.x) >= top - 8) : cs).map((c) => c.C),
    skills: Object.fromEntries(SKILLS.map((s, i) => [s, Math.max(...cs.map((c) => c.sk[i]))])) };
}
for (const A of ACC.values()) {
  let top = 0;
  const an = [...Object.entries(DATED).filter(([, c]) => A.ach.has(c)).map(([L, c]) => ({ t: A.ach.get(c), x: CUM[L] })),
    ...A.t.map((t, j) => ({ t, x: Math.max(...charsAt(A, j).map(([C, k]) => C.X[k][0])), read: true }))].sort((p, q) => p.t - q.t);
  for (const a of an) a.x = top = Math.max(top, a.x);
  A.first = stateAt(A, 0); A.now = stateAt(A, A.t.length - 1);
  A.at = MS.map((L) => {
    const i = an.findIndex((a) => a.x >= CUM[L]);
    let t = null, src = null;
    if (A.ach.has(DATED[L])) [t, src] = [A.ach.get(DATED[L]), "dated"];
    else if (i > 0) { const [p, q] = [an[i - 1], an[i]]; t = p.t + ((CUM[L] - p.x) / (q.x - p.x)) * (q.t - p.t); src = p.read && q.read && q.t - p.t <= DAY ? "read" : "between"; }
    const j = t == null ? -1 : A.t.findIndex((x) => x >= t);
    return { t, src, state: j > 0 && A.t[j] - A.t[j - 1] <= DAY ? stateAt(A, j) : null };
  });
}
const level1 = (A) => A.now.combat[0];
const entered = (A, i) => (i === CAP ? level1(A) === 50 : A.at[i].t != null || level1(A) >= MS[i]);
const startOf = (A, i) => (i === 0 ? SEASON0 : i === CAP ? A.at[CAP - 1].t : A.at[i - 1].t);
/** The account at milestone i: its state there (the cap and ours on the road: the newest), the band's start and end. */
function at(A, i) {
  const e = entered(A, i), road = !e && A.name === ME && (i === 0 || entered(A, i - 1));
  const state = i === CAP ? (e ? A.now : road ? A.now : null) : e ? A.at[i].state : road ? A.now : null;
  return { entered: e, road, state, ta: startOf(A, i), tb: i === CAP || road ? NOW : A.at[i].t, shape: (e ? A.at[i]?.state ?? (i === CAP ? A.now : null) : null)?.shape ?? A.first.shape };
}
const shapeAt = (A, i) => at(A, i).shape;
const closedBy = (A, c, t) => A.ach.has(c) && A.ach.get(c) <= t;
const pointsBy = (A, t) => sum([...achs.values()].filter((a) => closedBy(A, a.code, t)).map((a) => a.points));

// ---- the reference
const READ = [...ACC.values()].filter((A) => A.name !== ME).sort(byName), US = ACC.get(ME) ?? null;
const HALF = MS.map((L, i) => i).filter((i) => READ.filter((A) => entered(A, i)).length * 2 >= READ.length), RANKED = HALF.slice(-3);
const SIZE = Math.min(READ.length, Math.max(THIN, Math.ceil(READ.length / 4)));
const RULE = RANKED.length ? `the mean rank of the days to ${RANKED.map((i) => MS[i]).join(", ")} (the newest milestone${RANKED.length > 1 ? "s" : ""} half of the ${READ.length} read accounts have entered)` : `the first character's combat XP at the newest read (no milestone has half of the ${READ.length} read accounts)`;
const score = new Map(READ.map((A) => [A, RANKED.length ? sum(RANKED.map((i) => { const ts = READ.map((B) => B.at[i].t ?? Infinity), t = A.at[i].t ?? Infinity; return 1 + ts.filter((x) => x < t).length; })) : -Math.max(...charsAt(A, A.t.length - 1).map(([C, k]) => C.X[k][0]))]));
const REF = [...READ].sort((x, y) => score.get(x) - score.get(y) || byName(x, y)).slice(0, SIZE), OTHERS = READ.filter((A) => !REF.includes(A));

// ---- counters: the snapshots each band asks for, then one pass over the reads
const CRD = join(DS, "counters/reads");
const CR = existsSync(CRD) ? readdirSync(CRD).filter((f) => /^\d{4}-\d{2}-\d{2}-\d{4}Z\.json$/.test(f) && (!CUT || f <= CUT)).sort() : [];
const CRT = CR.map((f) => Date.parse(`${f.slice(0, 10)}T${f.slice(11, 13)}:${f.slice(13, 15)}:00Z`));
const crBefore = (t) => (t <= SEASON0 ? "zero" : CRT.findLastIndex((x) => x <= t + 6e4)), crAfter = (t) => CRT.findIndex((x) => x >= t - 6e4);
const need = new Map(), FIRSTS = [];
const ask = (A, t, f) => { const x = f(t); if (typeof x === "number" && x >= 0) (need.get(x) ?? need.set(x, new Set()).get(x)).add(A.name); return x; };
for (const A of [...REF, ...(US ? [US] : [])]) A.crd = IDS.map((_, i) => { const a = at(A, i); return a.ta != null && a.tb != null && (a.entered || a.road) ? [ask(A, a.ta, crBefore), ask(A, a.tb, crAfter)] : null; });
const SNAP = new Map(), CUR = new Map(), seenCode = new Set();
for (let x = 0; x < CR.length; x++) {
  const r = J(join(CRD, CR[x]));
  for (const [key, d] of Object.entries(r.c ?? {})) {
    const c = CUR.get(key) ?? CUR.set(key, { m: {}, i: {}, a: {} }).get(key), acc = key.slice(0, key.indexOf("/"));
    for (const k of ["m", "i", "a", "r"]) for (const [code, n] of Object.entries(d[k] ?? {})) {
      if (k !== "r") c[k][code] = n;
      if (acc === ME || x === 0 || k === "a" || !n) continue;
      if (k === "i" && !seenCode.has(`made ${code}`)) { seenCode.add(`made ${code}`); FIRSTS.push({ t: CRT[x], account: acc, what: `made ${code}`, kind: 3 }); }
      if (!known(code) && !seenCode.has(code)) { seenCode.add(code); FIRSTS.push({ t: CRT[x], account: acc, what: `${code} (not in the catalog)`, kind: 3 }); }
    }
    if (x === 0) for (const k of ["m", "i", "r"]) for (const code of Object.keys(d[k] ?? {})) { seenCode.add(code); if (k === "i") seenCode.add(`made ${code}`); }
  }
  for (const a of need.get(x) ?? []) {
    const s = { m: new Map(), i: new Map(), a: new Map(), chars: 0 };
    for (const [key, c] of CUR) if (key.startsWith(`${a}/`)) { s.chars++; for (const k of ["m", "i", "a"]) for (const [code, n] of Object.entries(c[k])) add(s[k], code, n); }
    SNAP.set(`${a}@${x}`, s);
  }
}
const ZERO = { m: new Map(), i: new Map(), a: new Map(), chars: 0 };
/** An account's counter gains over band i: { m, i, a: Map code → gain, days } or null. */
function gains(A, i) {
  const p = A.crd?.[i];
  if (!p || p[0] == null || p[0] < 0 && p[0] !== "zero" || p[1] < 0) return null;
  const a = p[0] === "zero" ? ZERO : SNAP.get(`${A.name}@${p[0]}`), b = SNAP.get(`${A.name}@${p[1]}`), days = (CRT[p[1]] - (p[0] === "zero" ? SEASON0 : CRT[p[0]])) / DAY;
  if (!a || !b || !b.chars || days <= 0 || (p[0] !== "zero" && !a.chars)) return null;
  const g = (k) => new Map([...b[k]].map(([c, n]) => [c, n >= (a[k].get(c) ?? 0) ? n - (a[k].get(c) ?? 0) : n]).filter(([, n]) => n > 0));
  return { m: g("m"), i: g("i"), a: g("a"), days };
}
// the study's placing (pace.mjs's climb): a member's newest kills by monster level, each made while it pays → band i's XP
const fightXp = (m, pL) => { const g = pL - m.level, pen = g > 10 ? 0 : g > 5 ? 0.7 : 1, mult = m.type === "elite" ? 1.4 : m.type === "boss" ? 2 : 1; return Math.round(((m.level / Math.max(1, pL)) * 20 + m.hp * 0.04) * pen * mult); };
function climb(kills) {
  let L = 1, x = 0;
  const band = MS.map(() => new Map());
  for (const [m, n0] of Object.entries(kills).filter(([c]) => monsters.has(c)).map(([c, n]) => [monsters.get(c), n]).sort((p, q) => p[0].level - q[0].level || (p[0].code < q[0].code ? -1 : 1))) {
    let n = n0;
    while (n > 0 && L < 50) {
      const per = fightXp(m, L);
      if (per <= 0) break;
      const k = Math.min(n, Math.ceil((CUM[L + 1] - x) / per)), b = band[MS.findIndex((M) => L < M)];
      x += k * per; n -= k; add(b, m.code, k * per); L = lvl(x);
    }
  }
  return band;
}

// ---- an account's band from the reads
const memo = new Map();
function bandReads(A, i) {
  const key = `${A.name}@${i}`;
  if (memo.has(key)) return memo.get(key);
  const a = at(A, i);
  let out = null;
  if (a.state) {
    const ta = a.ta ?? -Infinity, cap = i === CAP, src = new Map(), set = [], util = [], food = [];
    let fightH = 0, partyH = 0, fighters = 0;
    for (const C of a.state.fighters) {
      const worn = SLOTS.map(() => [new Map(), new Map()]), u = [new Map(), new Map()], fd = new Map();
      let any = false;
      for (let k = 1; k <= a.state.j - C.j0; k++) {
        const te = A.t[C.j0 + k], ts = A.t[C.j0 + k - 1];
        if (te <= ta || te - ts > MAX_H * H) continue;
        const end = monAt(C.m[k]), mon = end ?? monAt(C.m[k - 1]), gained = C.X[k][0] > C.X[k - 1][0];
        if (!(gained || (cap && mon))) continue;
        const place = mon ?? C.f[k] ?? "?", h = (te - ts) / H;
        any = true; add(src, place, h); fightH += h;
        if (monsters.get(place)?.type === "boss" && charsAt(A, C.j0 + k).filter(([B, kk]) => B.m[kk] === C.m[k]).length >= 2) partyH += h;
        SLOTS.forEach((_, s) => { const c = C.s[k][s]; if (c) { add(worn[s][1], c, 1); if (end) add(worn[s][0], c, 1); } });
        [13, 14].forEach((s, q) => { if (C.s[k][s]) add(u[q], C.s[k][s], 1); });
        for (let q = 0; q < C.b[k].length; q += 2) if (COOKED.has(C.b[k][q])) add(fd, C.b[k][q], 1);
      }
      if (!any) continue;
      fighters++;
      set.push(SLOTS.map((_, s) => most(worn[s][0]) ?? most(worn[s][1])));
      util.push([...new Set(u.map(most).filter(Boolean))]); food.push(most(fd));
    }
    out = fighters ? { src, fightH, partyH, fighters, set, util, food } : null;
  }
  memo.set(key, out);
  return out;
}
/** The best tool of each gathering skill seen in hand in the account's reads to j. */
const toolsOf = (A, j) => Object.fromEntries(GATHER.map((s) => [s, [...new Set(charsAt(A, j).flatMap(([C, k]) => C.s.slice(0, k + 1).map((x) => x[0])))].filter((c) => toolLv(c, s)).sort((x, y) => toolLv(y, s) - toolLv(x, s) || (x < y ? -1 : 1))[0]]));

// ---- a row's values over a set of accounts
function sourcesOf(bs) {
  const m = new Map(); let total = 0, party = 0;
  for (const b of bs) { for (const [c, h] of b.src) add(m, c, h); total += b.fightH; party += b.partyH; }
  const n = sum(bs.map((b) => b.fighters));
  return total ? { v: topShares(m, total), party: r2(party / total), hours: r1(total), n, accounts: bs.length, src: "read", ...thin(n) } : null;
}
const WORN_BY = new WeakMap(); // S10-23: a set's `all` → slot → code → the accounts that wore it (kept out of book.json)
function setOf(bs) {
  const sets = bs.flatMap((b) => b.set), n = sets.length;
  if (!n) return null;
  const all = Object.fromEntries(SLOTS.map((s, k) => [s, tally(sets.map((x) => x[k]).filter(Boolean)).map(([code, c]) => ({ code, level: items.get(code)?.level ?? null, share: r2(c / n), fighters: c }))]));
  WORN_BY.set(all, Object.fromEntries(SLOTS.map((s, k) => [s, new Map(tally(bs.flatMap((b) => [...new Set(b.set.map((x) => x[k]).filter(Boolean))])))])));
  return { v: Object.fromEntries(SLOTS.map((s) => [s, all[s].slice(0, 3).map(({ fighters: _, ...p }) => p)])), all, n, accounts: bs.length, src: "read", ...thin(n) };
}
function carriedOf(bs) {
  const n = sum(bs.map((b) => b.fighters));
  if (!n) return null;
  const sh = (xs) => tally(xs).slice(0, 3).map(([code, c]) => ({ code, share: r2(c / n) }));
  return { v: { utilities: sh(bs.flatMap((b) => b.util.flat())), food: sh(bs.flatMap((b) => b.food).filter(Boolean)) }, n, src: "read", ...thin(n) };
}
function toolCell(list) {
  const v = Object.fromEntries(GATHER.map((s) => [s, tally(list.map((t) => t[s]).filter(Boolean))[0]]).filter(([, t]) => t).map(([s, [code, n]]) => [s, { code, level: items.get(code)?.level ?? null, share: r2(n / list.length) }]));
  return Object.keys(v).length ? { v, n: list.length, src: "read", ...thin(list.length) } : null;
}
function countersOf(gs) {
  if (!gs.length) return { kills: null, day: null, train: {} };
  const k = new Map(), made = new Map();
  for (const g of gs) { for (const [c, n] of g.m) add(k, c, n); for (const [c, n] of g.i) add(made, c, n); }
  const A = (g, ...cs) => sum(cs.map((c) => g.a.get(c) ?? 0)) / g.days;
  const day = Object.fromEntries([["fights", ["fight"]], ["gathers", ["gathering"]], ["crafts", ["crafting"]], ["tasks", ["task_completed"]], ["buys", ["buy_ge", "create_buy_order_ge"]], ["sells", ["sell_ge", "fill_buy_order_ge"]]]
    .map(([f, cs]) => [f, r1(med(gs.map((g) => A(g, ...cs))))]));
  const train = {};
  for (const c of GEAR) {
    const rs = [...made].filter(([code]) => items.get(code)?.craft?.skill === c).sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1)), all = sum(rs.map(([, n]) => n));
    let got = 0; train[c] = [];
    for (const [code, n] of rs) { if (got * 2 >= all || train[c].length === 3) break; train[c].push(code); got += n; }
  }
  const kn = sum([...k.values()]);
  return { kills: kn ? { v: topShares(k, kn), n: gs.length, src: "counters", ...thin(gs.length) } : null, day: { v: day, n: gs.length, src: "counters", ...thin(gs.length) }, train };
}
function placed(accs, i) {
  if (i === CAP) return null;
  const m = new Map(), who = new Set();
  for (const [key, c] of CUR) { const a = key.slice(0, key.indexOf("/")); if (!accs.some((A) => A.name === a)) continue; for (const [code, x] of climb(c.m)[i]) { add(m, code, x); who.add(a); } }
  return who.size ? { v: topShares(m, sum([...m.values()])), n: who.size, src: "placed", ...thin(who.size) } : null;
}
const floorOf = (A, s, t) => Math.max(1, ...[...ASKS].filter(([c]) => closedBy(A, c, t)).flatMap(([, l]) => l.filter(([k]) => k === s).map(([, L]) => L)));

/** A row: milestone i over `accs` (entered, the shape's), `others` beside it where the reference was not read. */
function rowOf(accs, i, others, listed) {
  const cap = i === CAP, from = cap ? 50 : i ? MS[i - 1] : 1, to = cap ? 50 : MS[i];
  const st = accs.map((A) => at(A, i).state).filter(Boolean), so = others.map((A) => at(A, i).state).filter(Boolean);
  const why = st.length ? null : `the ${accs.length} account${accs.length > 1 ? "s" : ""} entered ${IDS[i]} before ${accs.length > 1 ? "their" : "its"} first read or between reads over a day apart`;
  const seenV = (f) => (others.length ? f(others) : null), bounds = !accs.some((A) => A.name === ME); // ours has no bounds
  const lv = (f, s) => cell(val(st.map(f), "read"), why, seenV(() => val(so.map(f), "read")), bounds ? val(accs.map((A) => f(A.first)), "read") : null,
    bounds && s ? val(accs.filter((A) => !cap && A.at[i].t != null).map((A) => floorOf(A, s, A.at[i].t)), "dated") : null);
  const bs = accs.map((A) => bandReads(A, i)).filter(Boolean), bo = others.map((A) => bandReads(A, i)).filter(Boolean);
  const noRead = `no fighter of the ${accs.length} was read in the band`;
  const gs = accs.map((A) => gains(A, i)).filter(Boolean), cn = countersOf(gs);
  const tEnd = (A) => (cap ? NOW : at(A, i).road ? NOW : A.at[i].t), dated = accs.filter((A) => tEnd(A) != null);
  const ach = [...achs.keys()].filter((c) => !listed.has(c) && dated.length && dated.filter((A) => closedBy(A, c, tEnd(A))).length * 2 >= dated.length);
  for (const c of ach) listed.add(c);
  const days = accs.map((A) => { const a = at(A, i); return a.ta != null && a.tb != null && !cap ? (a.tb - a.ta) / DAY : null; });
  const worst = (xs) => ["between", "read", "dated"].find((s) => xs.includes(s));
  return {
    id: IDS[i], level: to, n: accs.length, accounts: accs.map((A) => A.name),
    entry: cap ? { v: r1(sday(NOW)), n: accs.length, src: "read" } : val(accs.map((A) => (A.at[i].t == null ? null : sday(A.at[i].t))), worst(accs.map((A) => A.at[i].src))),
    combat: [0, 1, 2, 3, 4].map((k) => lv((s) => s.combat[k] ?? null)),
    skills: Object.fromEntries(SKILLS.map((s) => [s, lv((x) => x.skills[s], s)])),
    band: { from, to, days: cap ? { v: null, why: "the cap has no end" } : val(days, worst(accs.flatMap((A) => [A.at[i].src, i ? A.at[i - 1].src : "dated"]))),
      sources: cell(sourcesOf(bs), noRead, bo.length ? sourcesOf(bo) : null),
      kills: cn.kills ?? (accs.some((A) => A.name === ME) ? null : placed(accs, i)) ?? { v: null, why: "no member's counters around the band" },
      set: cell(setOf(bs), noRead, bo.length ? setOf(bo) : null), carried: cell(carriedOf(bs), noRead, bo.length ? carriedOf(bo) : null),
      day: cn.day ?? { v: null, why: "no member's counters around the band" }, train: cn.train },
    tools: cell(toolCell(accs.filter((A) => at(A, i).state).map((A) => toolsOf(A, at(A, i).state.j))), why, seenV(() => toolCell(others.filter((A) => at(A, i).state).map((A) => toolsOf(A, at(A, i).state.j))))),
    achievements: { v: ach.map((c) => { const h = dated.filter((A) => closedBy(A, c, tEnd(A))); return { code: c, points: achs.get(c).points, day: r1(med(h.map((A) => sday(A.ach.get(c))))), share: r2(h.length / dated.length) }; }).sort((x, y) => x.day - y.day || (x.code < y.code ? -1 : 1)), n: dated.length, src: "dated", ...thin(dated.length) },
    points: val(dated.map((A) => pointsBy(A, tEnd(A))), "dated"),
  };
}
const ROWS = Object.fromEntries(SHAPES.map((shape) => {
  const listed = new Set();
  return [shape, IDS.map((_, i) => {
    const accs = REF.filter((A) => entered(A, i) && shapeAt(A, i) === shape);
    if (!accs.length) return null;
    const same = OTHERS.filter((A) => at(A, i).state && shapeAt(A, i) === shape), both = same.length < THIN;
    const r = rowOf(accs, i, both ? OTHERS.filter((A) => at(A, i).state) : same, listed);
    return both ? mark(r) : r;
  })];
}));
function mark(r) { // `seen` over both shapes says so
  const walk = (o) => { if (o && typeof o === "object") for (const [k, x] of Object.entries(o)) { if (k === "seen" && x) x.both = true; else walk(x); } };
  walk(r); return r;
}
const unthin = (o) => { if (o && typeof o === "object") { delete o.thin; Object.values(o).forEach(unthin); } return o; }; // ours is one account: never thin
const OURS = US ? (() => { const listed = new Set(); return IDS.map((_, i) => (entered(US, i) || at(US, i).road ? unthin(rowOf([US], i, [], listed)) : null)); })() : [];

// ---- where we stand, the roads, the stage's words
const OURSHAPE = US?.now.shape ?? FW, NEXT = US ? IDS.findIndex((_, i) => !entered(US, i)) : 0, AFTER = NEXT >= 0 && NEXT < CAP ? NEXT + 1 : -1;
const ROW = (i) => (i >= 0 ? ROWS[OURSHAPE][i] : null), pick = (c) => (c?.v != null ? c.v : c?.seen?.v ?? null);
const fromSeen = [];
let ONE = false; // the stage lists no piece because none was worn by two of the row's accounts
const stageOf = () => {
  const r = ROW(NEXT);
  if (!r) return null;
  const lvls = (names) => Object.fromEntries(names.map((s) => { const c = r.skills[s], v = pick(c); if (v != null && c.v == null) fromSeen.push(s); return [s, v == null ? null : Math.round(v)]; }).filter(([, v]) => v != null));
  const pieces = new Set(), unknown = new Set(), alone = new Set();
  for (const k of [NEXT, AFTER]) {
    const c = ROW(k)?.band.set, s = c?.v != null ? c : c?.seen;
    if (!s) continue;
    if (c.v == null) fromSeen.push(`pieces to ${IDS[k]}`);
    // S10-23: a piece a third of the row's fighters wore, and at least two of its accounts (a row of one account lists none)
    for (const slot of SLOTS) for (const p of s.all[slot]) if (p.fighters * 3 >= s.n) (WORN_BY.get(s.all)[slot].get(p.code) < 2 ? alone : items.has(p.code) ? pieces : unknown).add(p.code);
  }
  const wear = [...pieces].filter((c) => WEAR.has(items.get(c).type) && !isTool(c)).sort();
  ONE = !wear.length && [...alone].some((c) => WEAR.has(items.get(c)?.type) && !isTool(c));
  return { stage: { name: `book: fighters to ${IDS[NEXT]}`, fighters: NEXT === CAP ? 50 : MS[NEXT], crafts: lvls(GEAR), gathering: lvls(GATHER), pieces: wear,
    achievements: r.achievements.v.map((a) => a.code).filter((c) => achs.has(c)), train: Object.fromEntries(Object.entries(r.band.train).map(([c, l]) => [c, l.filter((x) => items.has(x))]).filter(([, l]) => l.length)) },
  unknown: [...unknown, ...r.achievements.v.map((a) => a.code).filter((c) => !achs.has(c))].sort() };
};
const WORDS = NEXT >= 0 ? stageOf() : null;
let INFORCE = null, against = null, PAST = false;
if (WORDS) {
  let stages = null, v2 = false;
  try { ({ stages, v: v2 } = J(STAGE)); v2 = v2 === 2; } catch (e) { console.error(`book: --stage ${STAGE}: ${e.message}`); }
  // S10-23: a stage's number is its `fighters`, or a v2 `until.level` (not a skill's); one that ends by another kind is in force while
  // it is the first; past a v2 file's last stage none is (season 9's reading: the last)
  const num = (s) => (typeof s.fighters === "number" ? s.fighters : s.until?.level != null && !s.until.skill ? s.until.level : null);
  if (Array.isArray(stages) && stages.length) INFORCE = stages.find((s) => num(s) == null || (US ? level1(US) : 1) < num(s)) ?? (v2 ? null : stages.at(-1));
  PAST = v2 && !INFORCE && !!stages?.length;
  if (INFORCE) {
    const P = WORDS.stage, map = (a = {}, b = {}) => ({ both: Object.keys(a).filter((k) => k in b).sort().map((k) => `${k} ${a[k]}/${b[k]}`), page: Object.keys(a).filter((k) => !(k in b)).sort().map((k) => `${k} ${a[k]}`), stage: Object.keys(b).filter((k) => !(k in a)).sort().map((k) => `${k} ${b[k]}`) });
    const list = (a = [], b = []) => ({ both: a.filter((x) => b.includes(x)), page: a.filter((x) => !b.includes(x)), stage: [...b].filter((x) => !a.includes(x)).sort() });
    against = { name: INFORCE.name, fighters: [P.fighters, num(INFORCE) ?? JSON.stringify(INFORCE.until)], crafts: map(P.crafts, INFORCE.crafts), gathering: map(P.gathering, INFORCE.gathering), pieces: list(P.pieces, INFORCE.pieces), achievements: list(P.achievements, INFORCE.achievements),
      train: Object.fromEntries([...new Set([...Object.keys(P.train), ...Object.keys(INFORCE.train ?? {})])].sort().map((c) => [c, list(P.train[c], INFORCE.train?.[c])])) };
  }
}

// ---- the news: the season's firsts among the read accounts
{
  const best = Array(9).fill(0), seen = new Set(), raw = new Set(), first = new Map(), EVENTS = new Set(D("events").map((e) => e.code));
  for (const A of READ) for (const [c, t] of A.ach) { const f = first.get(c); if (!f || t < f.t || (t === f.t && A.name < f.account)) first.set(c, { t, account: A.name }); }
  for (const [c, f] of first) FIRSTS.push({ ...f, what: `completed ${c}${achs.has(c) ? "" : " (not in the catalog)"}`, kind: 1 });
  const idx = new Map(READS.map((r, x) => [r.t, x]));
  const byRead = READS.map(() => []);
  for (const A of READ) A.t.forEach((t, j) => byRead[idx.get(t)].push([A, j]));
  byRead.forEach((list, x) => {
    const t = READS[x].t, note = (key, account, what, kind) => { if (seen.has(key)) return; seen.add(key); if (x) FIRSTS.push({ t, account, what, kind }); };
    for (const [A, j] of list.sort((p, q) => byName(p[0], q[0]))) for (const [C, k] of charsAt(A, j)) {
      C.X[k].forEach((v, s) => { const L = lvl(v); if (L > best[s]) { if (x && best[s]) FIRSTS.push({ t, account: A.name, what: `${["combat", ...SKILLS][s]} ${L} (${C.name})`, kind: 0 }); best[s] = L; } });
      for (const c of C.s[k].slice(0, 13)) if (c) note(`w ${c}`, A.name, known(c) ? `wore ${c}` : `${c} (not in the catalog)`, 2);
      const ct = contentAt(C.m[k]);
      if (C.m[k] != null && !ct && !maps.has(C.m[k])) note(`map ${C.m[k]}`, A.name, `map ${C.m[k]} (not in the catalog)`, 2);
      if (ct && ["monster", "resource"].includes(ct.type)) note(`on ${ct.code}`, A.name, `stood on ${ct.code}`, 2);
      for (let q = 0; q < C.b[k].length; q += 2) if (!known(C.b[k][q])) note(C.b[k][q], A.name, `${C.b[k][q]} (not in the catalog)`, 2);
    }
    const dir = join(HOME, READS[x].id);
    if (!existsSync(dir)) return;
    for (const f of readdirSync(dir).sort()) {
      let m, body;
      if (!(m = f.match(/^raid-(.+)-leaderboard-\d+\.json\.gz$/)) && !/^events-active-\d+\.json\.gz$/.test(f)) continue;
      try { body = JSON.parse(gunzipSync(readFileSync(join(dir, f)))).data ?? []; } catch { continue; }
      if (m) { const who = body.map((e) => e.account).filter((a) => a !== ME && ACC.has(a)); if (who.length && !raw.has(m[1])) { raw.add(m[1]); if (x) FIRSTS.push({ t, account: who.slice(0, 3).join(", "), what: `on ${m[1]}'s raid ladder`, kind: 2 }); } }
      else for (const e of body) if (e.code && !raw.has(`event ${e.code}`)) { raw.add(`event ${e.code}`); if (x) FIRSTS.push({ t, account: "—", what: `event ${e.code} up${EVENTS.has(e.code) ? "" : " (not in the catalog)"}`, kind: 2 }); }
    }
  });
}
const NEWS = FIRSTS.filter((f) => f.t > NOW - DAY && f.t <= NOW).sort((p, q) => Math.min(p.kind, 2) - Math.min(q.kind, 2) || p.t - q.t || (p.what < q.what ? -1 : 1)).slice(0, 30)
  .map((f) => ({ t: new Date(f.t).toISOString().slice(0, 16), account: f.account, what: f.what }));

// ---- the files
const iso = (t) => new Date(t).toISOString().slice(0, 10), dayTxt = (c) => (c?.v == null ? "—" : `${c.v}${c.src === "between" ? "~" : ""}${c.thin ? "†" : ""}`);
const num = (c, f = (x) => x) => (c?.v != null ? `${f(c.v)}${c.thin ? "†" : ""}` : c?.seen ? `(${f(c.seen.v)}${c.seen.thin ? "†" : ""})` : "—");
const bound = (cs) => (cs.some((c) => c.least?.v > 1) ? ` ≥${cs.map((c) => c.least?.v ?? "—").join("/")}` : "") + (cs.some((c) => c.most) ? ` ≤${cs.map((c) => c.most?.v ?? "—").join("/")}` : "");
const lvTxt = (r, names) => { const cs = names.map((s) => r.skills[s]); return `${cs.map((c) => num(c)).join("/")}${bound(cs)}`; };
const srcTxt = (v, n = 3) => v.slice(0, n).map((s) => `${s.code} ${Math.round(s.share * 100)}%`).join(", ") || "—";
const setTxt = (v) => SLOTS.filter((s) => s !== "ring2" && v[s][0]).map((s) => `${v[s][0].code} ${v[s][0].level ?? "?"}`).join(", ");
const dayOfTxt = (v) => `${v.fights}/${v.gathers}/${v.crafts}/${v.tasks}/${v.buys}/${v.sells}`;
const row = (cs) => `| ${cs.join(" | ")} |`;
const book = { v: 2, about: "S10-15: the book of the day (scripts/board/book.mjs; the shape and the definitions are in its header)", newest: NEWEST.id, season: SN, season0: iso(SEASON0),
  reference: { of: READ.length, size: REF.length, rule: RULE, ranked: RANKED.map((i) => IDS[i]), accounts: REF.map((A) => ({ account: A.name, shape: A.now.shape, days: Object.fromEntries(MS.map((L, i) => [L, A.at[i].t == null ? null : r1(sday(A.at[i].t))])), first_read: r1(sday(A.t[0])) })) },
  shapes: ROWS, ours: OURS, news: NEWS };
const lines = [`# The book of the day — season ${SN}, day ${r1(sday(NOW))} (${NEWEST.id})`, "",
  `Made by \`scripts/board/book.mjs\` after every read of the board watch, from the season's own reads (${READS.length} to ${NEWEST.id}; day 1 = ${iso(SEASON0)}). ` +
  `A milestone: an account's first character enters that combat level; its band is the road to it. The read accounts: ${READ.length}, every account the reads hold less ours (alverus). ` +
  `**The reference: the fastest quarter, ${REF.length}, by ${RULE}:** ${REF.map((A) => A.name).join(", ")}. A row is the reference accounts of one shape (at the milestone's read) that have entered it. ` +
  "Plain: their median. `†` under 5 accounts. `~` interpolated over a gap of more than a day. (In brackets): the reference was not read there; the median of other read accounts whose entry was read. `≤` the reference's levels at its first reads, `≥` what its achievements ask. `—` not known. Definitions: the script's header; the machine's files: `book.json`, `next-stage.json`.", ""];
const L = lines.push.bind(lines);
// where we stand
L("## Where we stand", "");
if (!US) L("No read holds alverus.", "");
else {
  const rows = MS.map((M, i) => i).filter((i) => entered(US, i) && US.at[i].t != null);
  if (rows.length) { L(row(["milestone", "our day", "the reference's", "days between"]), row(Array(4).fill("---"))); for (const i of rows) { const r = val(REF.map((A) => (A.at[i].t == null ? null : sday(A.at[i].t))), "read"), o = sday(US.at[i].t); L(row([MS[i], `${r1(o)}${US.at[i].src === "between" ? "~" : ""}`, dayTxt(r), r ? `${o > r.v ? "+" : ""}${r1(o - r.v)}` : "—"])); } L(""); }
  else L("We have entered no milestone yet.", "");
  const rn = REF.map((A) => A.now), pts = val(REF.map((A) => pointsBy(A, NOW)), "read");
  L(row(["now (day " + r1(sday(NOW)) + ")", "combat 1st … 5th", "mining/wood/fishing", "weapon/gear/jewelry", "cooking/alchemy", "points"]), row(Array(6).fill("---")),
    row(["ours", US.now.combat.slice(0, 5).join("/"), ...[SKILLS.slice(0, 3), GEAR, SKILLS.slice(6)].map((n) => n.map((s) => US.now.skills[s]).join("/")), pointsBy(US, NOW)]),
    row(["the reference", [0, 1, 2, 3, 4].map((k) => num(val(rn.map((s) => s.combat[k] ?? null), "read"))).join("/"), ...[SKILLS.slice(0, 3), GEAR, SKILLS.slice(6)].map((n) => n.map((s) => num(val(rn.map((x) => x.skills[s]), "read"))).join("/")), num(pts)]), "");
  const cnt = (list) => SHAPES.map((s) => `${list.filter((A) => A.now.shape === s).length} ${s}`).join(", ");
  const both = [...IDS.keys()].filter((i) => SHAPES.every((s) => (ROWS[s][i]?.entry?.n ?? 0) >= THIN)).at(-1);
  L(`Shapes at the newest read: the read accounts ${cnt(READ)}; the reference ${cnt(REF)}; ours ${US.now.shape}. ` + (both == null ? `No milestone has ${THIN} reference accounts of each shape yet.` :
    (() => { const [e, f] = SHAPES.map((s) => ROWS[s][both].entry.v), ahead = e === f ? "level" : e < f ? "even ahead" : "fighters and workers ahead"; return `At ${IDS[both]}, the newest with ${THIN} of each: even day ${e}, fighters and workers ${f}: ${ahead}${e === f ? "" : ` by ${r1(Math.abs(e - f))} days`}.`; })()), "");
}
// the roads
const wornNow = US ? SLOTS.map((_, s) => { const cs = US.now.fighters.map((C) => C.s[C.s.length - 1][s]).filter(Boolean); return tally(cs).sort((x, y) => y[1] - x[1] || (items.get(y[0])?.level ?? 0) - (items.get(x[0])?.level ?? 0))[0]?.[0] ?? null; }) : [];
for (const k of [NEXT, AFTER]) {
  const r = ROW(k), o = US && k === NEXT ? OURS[k] : null;
  if (k < 0) continue;
  L(`## The road to ${IDS[k]} (${OURSHAPE}${r ? `, ${r.n} reference account${r.n > 1 ? "s" : ""}` : ""})`, "");
  if (!r) { L(`No reference account of our shape has entered ${IDS[k]} yet.`, ""); continue; }
  const diff = (a, b) => (a == null || b == null ? "" : a === b ? "" : `${b > a ? "+" : ""}${r1(b - a)}`);
  L(row(["subject", "the reference", "ours", ""]), row(Array(4).fill("---")));
  const xpIn = US && k === NEXT && k < CAP ? (() => { const x = Math.max(...US.now.fighters.map((C) => C.X[C.X.length - 1][0])), lo = CUM[k ? MS[k - 1] : 1], hi = CUM[MS[k]]; return `${Math.round(Math.max(0, Math.min(1, (x - lo) / (hi - lo))) * 100)}% of the XP`; })() : "";
  const sofar = o ? r1((NOW - (at(US, k).ta ?? NOW)) / DAY) : null;
  L(row(["the band's days", dayTxt(r.band.days), o ? `${sofar} so far, ${xpIn}` : "—", ""]));
  L(row(["XP sources (hours)", num(r.band.sources, (v) => srcTxt(v, 5)), o ? num(o.band.sources, (v) => srcTxt(v, 5)) : "—", o && pick(o.band.sources)?.[0]?.code !== pick(r.band.sources)?.[0]?.code ? "≠" : ""]));
  L(row(["kills (members)", num(r.band.kills, (v) => srcTxt(v, 5)) + (r.band.kills?.src === "placed" ? " placed" : ""), o ? num(o.band.kills, (v) => srcTxt(v, 5)) : "—", ""]));
  const set = r.band.set.v != null ? r.band.set : r.band.set.seen;
  for (const [s, slot] of SLOTS.entries()) {
    const top = set?.v[slot]?.[0], ours = o ? wornNow[s] : null, ol = items.get(ours)?.level ?? 0;
    L(row([`set: ${slot}`, top ? `${r.band.set.v == null ? "(" : ""}${set.v[slot].map((p) => `${p.code} ${p.level ?? "?"} ${Math.round(p.share * 100)}%`).join(", ")}${r.band.set.v == null ? ")" : ""}` : "—", o ? (ours ? `${ours} ${items.get(ours)?.level ?? "?"}` : "empty") : "—", o && top && (top.level ?? 0) - ol >= 5 ? `▼${(top.level ?? 0) - ol}` : ""]));
  }
  const lvRow = (lab, names) => L(row([lab, lvTxt(r, names), o ? names.map((s) => US.now.skills[s]).join("/") : "—", o && names.some((s) => pick(r.skills[s]) != null) ? names.map((s) => (pick(r.skills[s]) == null ? "—" : diff(pick(r.skills[s]), US.now.skills[s]) || "=")).join("/") : ""]));
  lvRow("weapon/gear/jewelry", GEAR); lvRow("mining/wood/fishing", SKILLS.slice(0, 3)); lvRow("cooking/alchemy", SKILLS.slice(6));
  const tools = r.tools.v ?? r.tools.seen?.v, ot = US && o ? toolsOf(US, US.t.length - 1) : null;
  L(row(["tools", tools ? `${r.tools.v ? "" : "("}${Object.entries(tools).map(([s, t]) => `${s} ${t.code} ${t.level}`).join(", ")}${r.tools.v ? "" : ")"}` : "—", ot ? GATHER.filter((s) => ot[s]).map((s) => `${s} ${ot[s]}`).join(", ") || "none" : "—", ""]));
  const cv = (c) => { const v = c.v ?? c.seen?.v; return v ? `${c.v ? "" : "("}utilities ${srcTxt(v.utilities)}; food ${srcTxt(v.food)}${c.v ? "" : ")"}` : "—"; };
  L(row(["carried", cv(r.band.carried), o ? cv(o.band.carried) : "—", ""]));
  L(row(["members' day: fights/gathers/crafts/tasks/buys/sells", num(r.band.day, dayOfTxt), o ? num(o.band.day, dayOfTxt) : "—", ""]));
  const ach = r.achievements.v;
  const have = US ? ach.filter((a) => closedBy(US, a.code, NOW)).length : 0;
  L(row([`achievements new by ${IDS[k]} (${ach.length})`, ach.map((a) => `${a.code} d${Math.round(a.day)}${US ? (closedBy(US, a.code, NOW) ? " ✓" : " ✗") : ""}`).join(", ") || "—", US ? `${have} of ${ach.length} (✓)` : "—", ""]));
  L(row(["points at it", num(r.points), US ? String(pointsBy(US, NOW)) : "—", US ? diff(pick(r.points), pointsBy(US, NOW)) : ""]), "");
}
// the stage's words
L("## The stage's words", "");
if (!WORDS) L(NEXT < 0 ? "Our first fighter stands at the cap: no next milestone, no stage." : `No row of our shape (${OURSHAPE}) at ${IDS[NEXT]} yet: no stage.`, "");
else {
  const P = WORDS.stage, kv = (o) => Object.entries(o).map(([k, v]) => `${k} ${v}`).join(", ") || "—";
  L(`The road to ${IDS[NEXT]} as a stage of \`stage.json\`, from the reference of our shape (${OURSHAPE}) at the newest read${fromSeen.length ? `; from the slower accounts' reads (no reference read there): ${fromSeen.join(", ")}` : ""}. The machine's copy: \`next-stage.json\`.`, "",
    `- \`fighters\`: ${P.fighters}`, `- \`crafts\`: ${kv(P.crafts)}`, `- \`gathering\`: ${kv(P.gathering)}`, `- \`pieces\`: ${P.pieces.join(", ") || (ONE ? "— (none worn by two of the row's accounts: the engine's own)" : "—")}`, `- \`achievements\`: ${P.achievements.join(", ") || "—"}`,
    `- \`train\`: ${Object.entries(P.train).map(([c, l]) => `${c} ${l.join(", ")}`).join("; ") || "—"}`, ...(WORDS.unknown.length ? [`- not in the catalog, kept out: ${WORDS.unknown.join(", ")}`] : []), "");
  if (!against) L(PAST ? `No stage in force in ${STAGE}: past the last.` : `No stage list in ${STAGE}.`, "");
  else {
    const t3 = (x) => [x.both, x.page, x.stage].map((l) => l.join(", ") || "—");
    L(`Against the stage in force, "${against.name}" (our top fighter ${US ? level1(US) : 1}; \`--stage\` ${STAGE.replace(/\\/g, "/")}):`, "", row(["field", "both (page/stage)", "the page only", "the stage only"]), row(Array(4).fill("---")),
      row(["fighters", `${against.fighters[0]}/${against.fighters[1]}`, "", ""]), ...["crafts", "gathering", "pieces", "achievements"].map((f) => row([f, ...t3(against[f])])),
      ...Object.entries(against.train).map(([c, x]) => row([`train ${c}`, ...t3(x)])), "");
  }
}
// the news: its place kept, its lines put in at the end (they give way first to the page's budget)
L(`## The news (the 24 h to ${NEWEST.id})`, "");
const NEWS_AT = lines.length;
if (!NEWS.length) L("No first of the season among the read accounts.", "");
// the rows
for (const s of SHAPES) {
  const rs = ROWS[s].filter(Boolean);
  L(`## ${s[0].toUpperCase()}${s.slice(1)}`, "");
  if (!rs.length) { L("No reference account of this shape has entered a milestone.", ""); continue; }
  L(row(["to", "n", "day (band)", "combat 1st … 5th", "weapon/gear/jewelry", "mining/wood/fishing", "cooking/alchemy", "XP sources (hours)", "set", "points", "achievements new"]), row(Array(11).fill("---")),
    ...rs.map((r) => row([r.id, r.n, `${dayTxt(r.entry)} (${dayTxt(r.band.days)})`, r.combat.map((c) => num(c)).join("/"), lvTxt(r, GEAR), lvTxt(r, SKILLS.slice(0, 3)), lvTxt(r, SKILLS.slice(6)), num(r.band.sources, srcTxt), num(r.band.set, setTxt), num(r.points), r.achievements.v.length ? `${r.achievements.v.length}: ${r.achievements.v.slice(0, 4).map((a) => a.code).join(", ")}${r.achievements.v.length > 4 ? " …" : ""}` : "—"])), "");
}
if (US) {
  L("## This fleet (alverus)", "", row(["to", "day (band)", "combat 1st … 5th", "weapon/gear/jewelry", "mining/wood/fishing", "cooking/alchemy", "XP sources (hours)", "set", "points"]), row(Array(9).fill("---")),
    ...OURS.filter(Boolean).map((r) => row([`${r.id}${at(US, IDS.indexOf(r.id)).road ? " (on the road)" : ""}`, `${dayTxt(r.entry)} (${dayTxt(r.band.days)})`, r.combat.map((c) => num(c)).join("/"), lvTxt(r, GEAR), lvTxt(r, SKILLS.slice(0, 3)), lvTxt(r, SKILLS.slice(6)), num(r.band.sources, srcTxt), num(r.band.set, setTxt), num(r.points)])), "");
}
L(`The reference (${REF.length} of ${READ.length}; days to ${MS.slice(-4).join("/")}): ${REF.map((A) => `${A.name} ${MS.slice(-4).map((M, k) => { const t = A.at[MS.length - 4 + k].t; return t == null ? "—" : r1(sday(t)); }).join("/")}`).join(", ")}.`);
const pageOf = () => { const l = [...lines]; if (NEWS.length) l.splice(NEWS_AT, 0, ...NEWS.map((n) => `- ${n.t.slice(5).replace("T", " ")} ${n.account}: ${n.what}`), ""); return l.join("\n") + "\n"; };
const over = (p) => p.split("\n").length > 201 || Buffer.byteLength(p) > 25 * 1024;
let page = pageOf();
while (over(page) && NEWS.length) { NEWS.pop(); page = pageOf(); }
if (over(page)) console.error(`book: day.md is ${page.split("\n").length - 1} lines, ${Buffer.byteLength(page)} bytes: over 200 lines or 25 KB`);
const next = WORDS && { built: NEWEST.id, milestone: IDS[NEXT], reference: { shape: OURSHAPE, accounts: REF.filter((A) => entered(A, NEXT) && shapeAt(A, NEXT) === OURSHAPE).map((A) => A.name) }, stage: WORDS.stage, against };
mkdirSync(join(OUT, "days"), { recursive: true });
writeFileSync(join(OUT, "day.md"), page);
writeFileSync(join(OUT, "days", `${NEWEST.id.slice(0, 10)}.md`), page);
writeFileSync(join(OUT, "book.json"), `${JSON.stringify(book)}\n`);
writeFileSync(join(OUT, "next-stage.json"), `${JSON.stringify(next ?? { built: NEWEST.id, milestone: null, why: "no row of our shape at the next milestone" }, null, 1)}\n`);
console.log(`board:book — season ${SN}, ${READS.length} reads to ${NEWEST.id}, ${REF.length} of ${READ.length} accounts, next ${NEXT >= 0 ? IDS[NEXT] : "—"}, ${NEWS.length} news; day.md ${page.split("\n").length - 1} lines ${Buffer.byteLength(page)} B; ${((Date.now() - T0) / 1000).toFixed(1)} s`);
