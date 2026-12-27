// Task S10-09: the walls as the board passed them — how the board's fighters went through combat 25–49, and the cap: what they wore,
// whether the account could have made it, where they fought (a boss in a party or alone), how long a band took, and how far
// the crafts stood ahead. Offline, plain Node, no dependency, no request; logs/ is only read.
//   node scripts/season/walls.mjs [--out <dir>] [--to <YYYY-MM-DD>/<HHMM>Z] [--home <dir>] [--season <n>]   (--out: docs/season10/board)
// S10-15: --to cuts the reads after that read; --home the board's folder (default logs/board), --season its dataset (default
// 9, the study's; scripts/board/season.mjs); an --out under logs/ or under the home is refused. The live book: scripts/board/book.mjs.
// Reads derive.mjs's files (logs/board/derived/reads/*.json: every board read's characters, their XP, tile and worn slots
// every two hours since 11-24). When derive.mjs has not yet taken the newest whole read of reads.jsonl apart, its files are
// copied to TMP and derive.mjs runs there on a copy whose paths point at TMP (never in place). The members' counters: each
// member character's newest raw body (logs/board/<day>/<HHMM>Z/acc-*-char-*-stats.json.gz). The catalog: public/data/.
// No clock but the newest read's: two runs give the same bytes. Never writes under logs/; refuses an --out inside the
// repository whose files pass 2 MB together. walls.md keeps everything after its HAND line.
// Writes: walls.json, walls.md.
// Definitions:
// - The board: every account the watch read, less this fleet (alverus, listed apart). Reads: the board's only (src board, from
//   2026-11-24 = season day 25); derive's two earlier snapshots are replayed for the state, not counted. Season day N runs from
//   SEASON0 + (N − 1) days (scripts/board/season.mjs); a time is written as a decimal day (12.5 = day 12, noon).
// - A level comes from the combat XP by the atlas curve (derive's). A band: 25–29, 30–34, 35–39, 40–44, 45–49 and
//   50, the cap (S10-12; never left, no XP: an interval counts its hours on a monster's tile, wherever XP is said, and has no
//   rate; worn: at every read on a monster's tile). Its entry and exit are roads.mjs's crossings (interpolated by XP inside the interval that crossed the level).
// - A fighter (roads.mjs's shape, 034's rule) at an account read: an account with a character 12+ combat levels under its
//   top is "fighters and workers", its fighters within 8 of the top; else "even", all fighters. A row is a fighter's band: the
//   character is a fighter at its first read at or above the band's floor (its entry read); its shape is the account's there.
// - Ends: complete (entered and left inside the watch), open-left (in the band at its first read: entered before the watch,
//   entry "not seen"), open-right (still in it), open-both. "Passed before the watch": already above the band at the first
//   read, nothing seen; counted apart (a fighter by the rule at its first read). Days: complete rows only.
// - An interval: two consecutive reads of a character, over 6 h a hole (no place, no rate). A band's interval starts in the
//   band. Its combat XP is its gain. A fight interval gains combat XP and is no hole.
// - Worn: per slot (weapon, shield, helmet, body_armor, leg_armor, boots, ring1, ring2, amulet) the code worn at the most
//   of the row's fight intervals' end reads that stand on a monster's tile (ties: the first seen), else of its fight
//   intervals' end reads, else of its band reads (a read off a tile can catch a fighter gathering, a tool in hand). "Share of fighters": rows wearing
//   a code in that slot (rings: either ring slot) ÷ rows. Gap: the row's median combat level − the item's level.
// - Made or bought, of a worn piece at the first read the character wore it: `nocraft` no recipe (a drop, a task, an event,
//   an NPC); `above` its recipe's level is above the account's best in its craft (its characters at that read): bought or
//   received, never made then; `could` at or under it: made or bought; `made` the account's members' counters hold a craft of
//   the code (items_crafted, newest bodies) — `could` becomes `made`, or `not made` where a member account's counter is 0.
// - Where it fought: an interval's monster is the tile's at its end read, else at its start, else derive's f (the one kill
//   counter that moved), else `?`. A boss (the catalog's type boss) at a tile: the account's characters on that tile in the
//   same read are its party (size, levels, the mean, its floor, the spread max − min). A rate: the combat XP ÷ hours of an
//   interval whose two reads stand on the same tile (a party: on the boss's tile). party.md: a party's XP goes by the floor
//   of the members' mean level, a boss ×2.
// - A row's party share: its fight intervals' combat XP at a boss with 2+ members ÷ all its fight intervals' combat XP.
// - The way: `party` where the party share is PARTY or more; else `bought` where most of its craftable worn pieces are
//   `above` or `not made`; else `crafted`. The fastest quarter: the 0.25 quantile of days (the fewest). thin: under 5.
// - The crafts at the band's entry: an account's best weaponcrafting, gearcrafting, jewelrycrafting at the entry read of its
//   first fighter whose entry was seen; "ahead" = the craft − the band's floor.
import { readFileSync, readdirSync, writeFileSync, existsSync, mkdirSync, cpSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { execFileSync } from "node:child_process";
import { join, dirname, resolve, relative, isAbsolute } from "node:path";
import { fileURLToPath } from "node:url";
import { dataDir, homeOf, seasons } from "../board/season.mjs";

const T0 = Date.now();
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const argv = process.argv.slice(2), OUT = resolve(argv.includes("--out") ? argv[argv.indexOf("--out") + 1] : join(ROOT, "docs/season10/board"));
const TO = argv.includes("--to") ? argv[argv.indexOf("--to") + 1] : null;
if (TO != null && !/^\d{4}-\d{2}-\d{2}\/\d{4}Z$/.test(TO)) { console.error("--to <YYYY-MM-DD>/<HHMM>Z"); process.exit(1); }
const BOARD = homeOf(ROOT), S = seasons(join(BOARD, "reads.jsonl"), argv.includes("--season") ? process.argv : ["--season", "9"]), SN = S.season;
const SEASON0 = S.day1(SN), RD0 = join(dataDir(BOARD, SN), "derived/reads"), TMP = "D:/Temp/s10-walls";
const inside = (base, p) => { const r = relative(base, p); return !r.startsWith("..") && !isAbsolute(r); };
if (inside(join(ROOT, "logs"), OUT) || inside(BOARD, OUT)) { console.error("--out: nothing is written under logs/ or the board's home"); process.exit(1); }

const ME = "alverus", H = 3.6e6, DAY = 864e5, MAX_H = 6, THIN = 5, PARTY = 0.5, MB2 = 2 * 1024 * 1024;
const CAP = 50, BANDS = [25, 30, 35, 40, 45, CAP], SLOTS = ["weapon", "shield", "helmet", "body_armor", "leg_armor", "boots", "ring1", "ring2", "amulet"];
const CRAFTS = ["weaponcrafting", "gearcrafting", "jewelrycrafting"], CT = [4, 5, 6]; // their index in derive's nine tracks
const ASKED = { 30: ["skull_staff", "tromatising_mask", "steel_ring", "snakeskin_legs_armor"] }; // S10-08: gear by need at 30
const HAND = "<!-- by hand below: walls.mjs keeps everything after this line -->";
const J = (p) => JSON.parse(readFileSync(p, "utf8"));
const D = (n) => J(join(ROOT, "public/data", `${n}.json`));
const XP = D("atlas").xpNeeded, CUM = [0, 0];
for (let L = 2; L <= 50; L++) CUM[L] = CUM[L - 1] + XP[L - 1];
const lvl = (x) => { let L = 1; while (L < 50 && CUM[L + 1] <= x) L++; return L; };

// ---- the catalog
const items = new Map(D("items").map((i) => [i.code, i])), monsters = new Map(D("monsters").map((m) => [m.code, m]));
const maps = new Map(D("maps").map((m) => [m.map_id, m])), evAt = new Map();
for (const e of D("events")) for (const m of e.maps) evAt.set(m.map_id, e.content);
const monAt = (id) => { const c = maps.get(id)?.interactions?.content ?? evAt.get(id); return c?.type === "monster" ? c.code : null; };
const ilv = (c) => (c ? items.get(c)?.level ?? 0 : 0);
const isBoss = (c) => monsters.get(c)?.type === "boss";
const bandName = (lo, dash = "–") => (lo === CAP ? `${CAP}` : `${lo}${dash}${lo + 4}`);
/** What the interval that ends at read k gained: combat XP; at the cap, its hours on a monster's tile. */
const gain = (C, k, lo) => (lo < CAP ? C.X[k][0] - C.X[k - 1][0] : monAt(C.m[k]) ?? monAt(C.m[k - 1]) ? (C.t[k] - C.t[k - 1]) / H : 0);

// ---- derive's reads; rebuilt in TMP when the newest whole read has no file
function readsDir() {
  let newest = null;
  for (const l of readFileSync(join(BOARD, "reads.jsonl"), "utf8").split("\n")) {
    try { const r = JSON.parse(l); if (r?.dir && r.accounts === r.picked && !r.stopped && S.of(r.dir) === SN && (!TO || r.dir <= TO) && (!newest || r.dir > newest)) newest = r.dir; } catch { /* a torn line */ }
  }
  if (!newest || existsSync(join(RD0, `${newest.replace("/", "-")}.json`))) return RD0;
  console.error(`derive.mjs has not taken ${newest} apart: derived again in ${TMP}`);
  mkdirSync(join(TMP, "derived"), { recursive: true });
  cpSync(RD0, join(TMP, "derived/reads"), { recursive: true }); // only the reads it lacks are derived
  const src = readFileSync(join(ROOT, "scripts/board/derive.mjs"), "utf8");
  const a = 'const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");', b = 'OUT = join(dataDir(BOARD, SN), "derived")';
  if (!src.includes(a) || !src.includes(b)) throw new Error("derive.mjs's paths moved: walls.mjs's copy cannot point it at TMP");
  writeFileSync(join(TMP, "derive.mjs"), src.replace(a, `const ROOT = ${JSON.stringify(ROOT)};`).replace(b, `OUT = ${JSON.stringify(join(TMP, "derived"))}`));
  execFileSync(process.execPath, [join(TMP, "derive.mjs"), "--home", BOARD, "--season", String(SN)], { stdio: "inherit" });
  return join(TMP, "derived/reads");
}
const RD = readsDir(), dict = [""], READS = [], ACC = new Map();
for (const f of readdirSync(RD).filter((f) => /^\d{4}-\d{2}-\d{2}-\d{4}Z\.json$/.test(f) && (!TO || f <= `${TO.replace("/", "-")}.json`)).sort()) {
  const r = J(join(RD, f)), board = r.src === "board";
  dict.push(...r.dict);
  if (board) READS.push({ id: r.id, t: r.t });
  for (const [name, e] of Object.entries(r.acc)) {
    let A = ACC.get(name);
    if (!A) ACC.set(name, (A = { name, t: [], chars: new Map() }));
    for (const [n, d] of Object.entries(e.c ?? {})) {
      let C = A.chars.get(n);
      if (!C) A.chars.set(n, (C = { name: n, acc: A, j0: null, t: [], X: [], m: [], s: [], f: [], cur: {} }));
      if (d.X) C.cur.X = d.X;
      if (d.x) C.cur.X = C.cur.X.map((v, i) => v + (d.x[i] ?? 0));
      if (d.m != null) C.cur.m = d.m;
      if (d.s) C.cur.s = d.s.map((i) => dict[i]);
      if (d.f != null) C.cur.f = dict[d.f];
    }
    if (board) {
      A.t.push(r.t);
      for (const C of A.chars.values()) {
        C.j0 ??= A.t.length - 1;
        C.t.push(r.t); C.X.push(C.cur.X); C.m.push(C.cur.m); C.s.push(C.cur.s); C.f.push(C.cur.f ?? null);
      }
    }
    for (const C of A.chars.values()) C.cur.f = null;
  }
}
if (!READS.length) { console.error("no derived board read"); process.exit(1); }
const NEWEST = READS.at(-1);

// ---- the members' counters: each member character's newest body
const CRAFTED = new Map(), KILLS = new Map(); // account → Map code → count (summed over its characters)
{
  const seen = new Set();
  for (const id of [...READS].reverse().map((r) => r.id)) {
    const dir = join(BOARD, id);
    if (!existsSync(dir)) continue;
    for (const f of readdirSync(dir).sort()) {
      const m = f.match(/^acc-(.+)-char-(.+)-stats\.json\.gz$/);
      if (!m || seen.has(`${m[1]}/${m[2]}`)) continue;
      seen.add(`${m[1]}/${m[2]}`);
      const d = JSON.parse(gunzipSync(readFileSync(join(dir, f)))).data ?? {};
      for (const [to, from] of [[CRAFTED, d.items_crafted], [KILLS, d.monsters_killed]]) {
        const acc = to.get(m[1]) ?? to.set(m[1], new Map()).get(m[1]);
        for (const [c, n] of Object.entries(from ?? {})) acc.set(c, (acc.get(c) ?? 0) + n);
      }
    }
  }
}

// ---- helpers
const sday = (t) => (t - SEASON0) / DAY + 1;
const r1 = (x) => (Number.isFinite(x) ? Math.round(x * 10) / 10 : null), r2 = (x) => (Number.isFinite(x) ? Math.round(x * 100) / 100 : null);
const sortN = (a) => a.filter((x) => x != null && Number.isFinite(x)).sort((x, y) => x - y);
const quant = (a, q) => { const s = sortN(a); if (!s.length) return null; const i = (s.length - 1) * q, lo = Math.floor(i); return s[lo] + (s[Math.ceil(i)] - s[lo]) * (i - lo); };
const med = (a) => quant(a, 0.5);
const by = (k) => (x, y) => (k(x) < k(y) ? -1 : k(x) > k(y) ? 1 : 0);
const BEFORE = "before";
const clOf = (C, k) => lvl(C.X[k][0]);
const charsAt = (A, j) => [...A.chars.values()].filter((C) => C.j0 <= j).map((C) => ({ C, k: j - C.j0 }));
const bestCraft = (A, j, T) => Math.max(...charsAt(A, j).map(({ C, k }) => lvl(C.X[k][T])));
function style(A, j) { // roads.mjs's
  const cs = charsAt(A, j).map((x) => ({ ...x, L: clOf(x.C, x.k) })), top = Math.max(...cs.map((x) => x.L));
  const fw = cs.some((x) => x.L <= top - 12);
  return { fighters: new Set((fw ? cs.filter((x) => x.L >= top - 8) : cs).map((x) => x.C)), shape: fw ? "fighters and workers" : "even" };
}
function crossings(C) { // roads.mjs's, combat only
  const cr = [];
  let L = clOf(C, 0);
  for (let l = 2; l <= L; l++) cr[l] = BEFORE;
  for (let k = 1; k < C.X.length; k++) {
    const x0 = C.X[k - 1][0], x1 = C.X[k][0], ta = C.t[k - 1], tb = C.t[k];
    while (L < 50 && CUM[L + 1] <= x1) { L++; cr[L] = { k, t: ta + ((CUM[L] - x0) / (x1 - x0)) * (tb - ta) }; }
  }
  return cr;
}
const firstWear = (C, code) => C.s.findIndex((s) => s.slice(0, 9).includes(code));
function classOf(A, C, code) {
  const it = items.get(code), cs = it?.craft?.skill;
  if (!cs || !CRAFTS.includes(cs)) return "nocraft";
  const k = firstWear(C, code);
  if (bestCraft(A, C.j0 + k, CT[CRAFTS.indexOf(cs)]) < it.level) return "above";
  const made = CRAFTED.get(A.name);
  return !made ? "could" : made.get(code) > 0 ? "made" : "not made";
}

// ---- the rows: a fighter's band
const ROWS = [], PASSED = [], PARTIES = [], RATES = []; // RATES: clean intervals (both reads on one monster tile)
for (const A of [...ACC.values()].sort(by((a) => a.name))) {
  for (const C of [...A.chars.values()].sort(by((c) => c.name))) {
    const cr = crossings(C), n = C.X.length;
    for (const lo of BANDS) {
      const hi = lo + 5, enter = cr[lo], leave = cr[hi];
      if (enter === undefined) continue;
      if (leave === BEFORE) { const st = style(A, C.j0); if (st.fighters.has(C)) PASSED.push({ account: A.name, character: C.name, band: lo, shape: st.shape }); continue; }
      const ke = enter === BEFORE ? 0 : C.X.findIndex((x) => lvl(x[0]) >= lo), st = style(A, C.j0 + ke);
      if (!st.fighters.has(C)) continue;
      const ends = enter === BEFORE ? (leave ? "open-left" : "open-both") : leave ? "complete" : "open-right";
      const inBand = (k) => { const L = clOf(C, k); return L >= lo && L < hi; };
      const ks = [...Array(n).keys()].filter(inBand), fights = [], places = new Map();
      let xpAll = 0, xpParty = 0;
      for (let k = 1; k < n; k++) {
        if (!inBand(k - 1)) continue;
        const g = gain(C, k, lo), dh = (C.t[k] - C.t[k - 1]) / H;
        if (g <= 0 || dh > MAX_H) continue;
        fights.push(k);
        const mon = monAt(C.m[k]) ?? monAt(C.m[k - 1]) ?? C.f[k] ?? "?", same = C.m[k] === C.m[k - 1] && monAt(C.m[k]) != null;
        let party = null;
        if (isBoss(mon)) {
          const r = monAt(C.m[k]) === mon ? k : k - 1, tile = C.m[r], j = C.j0 + r;
          const ms = charsAt(A, j).filter(({ C: o, k: ko }) => o.m[ko] === tile).map(({ C: o, k: ko }) => clOf(o, ko)).sort((x, y) => x - y);
          const mean = ms.reduce((s, x) => s + x, 0) / ms.length;
          party = { size: ms.length, levels: ms, floor: Math.floor(mean), spread: ms.at(-1) - ms[0] };
          if (ms.length >= 2) xpParty += g;
          PARTIES.push({ account: A.name, character: C.name, me: A.name === ME, boss: mon, band: lo, read: READS.find((x) => x.t === C.t[r]).id, level: clOf(C, r), ...party, xph: same && lo < CAP ? Math.round(g / dh) : null });
        }
        if (same && lo < CAP) RATES.push({ band: lo, mon, party: party?.size >= 2, me: A.name === ME, xph: g / dh });
        xpAll += g;
        places.set(mon, (places.get(mon) ?? 0) + g);
      }
      const onTile = (lo < CAP ? fights : ks).filter((k) => monAt(C.m[k]) != null), reads = onTile.length ? onTile : fights.length ? fights : ks, worn = {};
      SLOTS.forEach((slot, i) => {
        const cnt = new Map();
        for (const k of reads) { const c = C.s[k]?.[i]; if (c) cnt.set(c, (cnt.get(c) ?? 0) + 1); }
        const top = [...cnt].sort((x, y) => y[1] - x[1])[0]?.[0] ?? null; // insertion order breaks ties: the first seen
        worn[slot] = top && { code: top, level: ilv(top), cls: classOf(A, C, top) };
      });
      const craftable = Object.values(worn).filter((w) => w && w.cls !== "nocraft");
      const notOwn = craftable.filter((w) => w.cls === "above" || w.cls === "not made").length;
      const partyShare = xpAll > 0 ? xpParty / xpAll : 0;
      const way = partyShare >= PARTY ? "party" : craftable.length && notOwn * 2 > craftable.length ? "bought" : "crafted";
      const levels = sortN(reads.map((k) => clOf(C, k)));
      ROWS.push({ account: A.name, character: C.name, me: A.name === ME ? 1 : 0, band: lo, shape: st.shape, ends,
        entered: enter === BEFORE ? null : r2(sday(enter.t)), left: leave ? r2(sday(leave.t)) : null, days: ends === "complete" ? r2((leave.t - enter.t) / DAY) : null,
        entry_read: READS.find((x) => x.t === C.t[ke]).id, crafts_entry: CT.map((T) => bestCraft(A, C.j0 + ke, T)),
        reads: ks.length, fights: fights.length, level_med: med(levels), xp: lo < CAP ? xpAll : r1(xpAll), party_share: r2(partyShare), way,
        places: [...places].sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1)).slice(0, 3).map(([p, x]) => `${p} ${Math.round((100 * x) / xpAll)}%`).join("; "),
        worn, _ke: ke, _C: C, _A: A, _enter: enter });
    }
  }
}

// ---- the tables
const board = ROWS.filter((r) => !r.me), shapes = ["even", "fighters and workers"], ways = ["crafted", "bought", "party"];
const dd = (a) => (a.length ? `${r1(med(a))} / ${r1(quant(a, 0.25))}` : "—");
const nThin = (n) => `${n}${n < THIN ? " thin" : ""}`;
const pc = (x, n) => (n ? `${Math.round((100 * x) / n)}%` : "—");
const json = { v: 1, about: "S10-09: the board's fighters through combat 25–49 and at the cap, 50 (scripts/season/walls.mjs; definitions in its header)", newest: NEWEST.id,
  season0: new Date(SEASON0).toISOString().slice(0, 10), board_accounts: [...ACC.keys()].filter((a) => a !== ME).length, bands: {}, parties: [], members: {}, rows: [] };
const md = ["# The walls as the board passed them (S10-09)", "",
  `Written by \`scripts/season/walls.mjs\` from the board's reads to ${NEWEST.id} (season day 1 = ${json.season0}, the watch from day 25): ${json.board_accounts} accounts besides this fleet, ${board.length} fighter-bands. Definitions: the script's header. Days a band took: median / fastest quarter (count; thin under ${THIN}).`, ""];
const counters = [...KILLS.keys()].filter((a) => a !== ME).sort();
md.push(`Members' counters (newest bodies): ${counters.length} accounts — ${counters.join(", ")}. They decide \`made\` and \`not made\` for those accounts only.`, "");

for (const lo of BANDS) {
  const B = bandName(lo, "-"), xpOr = lo < CAP ? "fight XP" : "hours on a monster's tile", rows = board.filter((r) => r.band === lo), done = rows.filter((r) => r.ends === "complete"), passed = PASSED.filter((p) => p.band === lo && p.account !== ME);
  const b = (json.bands[B] = {});
  b.counts = { rows: rows.length, accounts: new Set(rows.map((r) => r.account)).size, ...Object.fromEntries(["complete", "open-left", "open-right", "open-both"].map((e) => [e, rows.filter((r) => r.ends === e).length])), passed_before: passed.length };
  md.push(`## Combat ${B}`, "", `${rows.length} fighters of ${b.counts.accounts} accounts stood in the band in a read: ${b.counts.complete} complete, ${b.counts["open-left"]} entered before the watch (not seen), ${b.counts["open-right"]} still inside, ${b.counts["open-both"]} both; ${passed.length} more passed it before the watch (not seen).`, "");
  // days, by shape and by way
  md.push("| fighters | days: median / fastest quarter | n | still inside |", "|---|---|---|---|");
  b.days = {};
  for (const [name, f] of [["all", () => true], ...shapes.map((s) => [s, (r) => r.shape === s]), ...ways.map((w) => [`way: ${w}`, (r) => r.way === w])]) {
    const ds = done.filter(f).map((r) => r.days), inside = rows.filter((r) => f(r) && (r.ends === "open-right")).length;
    b.days[name] = { median: r2(med(ds)), q1: r2(quant(ds, 0.25)), n: ds.length, inside };
    md.push(`| ${name} | ${dd(ds)} | ${nThin(ds.length)} | ${inside} |`);
  }
  md.push("");
  // the ways
  md.push("| way | fighters | share | of them even / fighters and workers | party share of combat XP, median |", "|---|---|---|---|---|");
  b.ways = {};
  for (const w of ways) {
    const rs = rows.filter((r) => r.way === w);
    b.ways[w] = { n: rs.length, even: rs.filter((r) => r.shape === "even").length };
    md.push(`| ${w} | ${rs.length} | ${pc(rs.length, rows.length)} | ${b.ways[w].even} / ${rs.length - b.ways[w].even} | ${r2(med(rs.map((r) => r.party_share))) ?? "—"} |`);
  }
  md.push("");
  // the crafts at entry: an account's first fighter whose entry was seen
  const first = new Map();
  for (const r of rows.filter((r) => r._enter !== BEFORE)) if (!first.has(r.account) || r._enter.t < first.get(r.account)._enter.t) first.set(r.account, r);
  const notSeen = new Set([...rows, ...passed].map((r) => r.account).filter((a) => !first.has(a)));
  md.push(`The crafts when an account's first fighter entered (${first.size} accounts; ${notSeen.size} entered before the watch, not seen):`, "", "| shape | accounts | weaponcrafting | gearcrafting | jewelrycrafting | ahead of the band's floor (median) |", "|---|---|---|---|---|---|");
  b.crafts_entry = {};
  for (const [name, f] of [["all", () => true], ...shapes.map((s) => [s, (r) => r.shape === s])]) {
    const fs = [...first.values()].filter(f), cs = [0, 1, 2].map((i) => fs.map((r) => r.crafts_entry[i]));
    b.crafts_entry[name] = { n: fs.length, median: cs.map((c) => med(c)), q1: cs.map((c) => quant(c, 0.25)), q3: cs.map((c) => quant(c, 0.75)) };
    md.push(`| ${name} | ${nThin(fs.length)} | ${cs.map((c) => (c.length ? `${r1(med(c))} (${r1(quant(c, 0.25))}–${r1(quant(c, 0.75))})` : "—")).join(" | ")} | ${cs.map((c) => (c.length ? r1(med(c) - lo) : "—")).join(" / ")} |`);
  }
  md.push("");
  // worn
  md.push(`Worn (${rows.length} fighters; a slot's code worn longest in fights):`, "", "| slot | the most worn (share of fighters) | median level | median gap | empty | nocraft / above / could / made / not made |", "|---|---|---|---|---|---|");
  b.worn = {};
  for (const slot of SLOTS) {
    const ws = rows.map((r) => r.worn[slot]).filter(Boolean), cnt = new Map();
    for (const w of ws) cnt.set(w.code, (cnt.get(w.code) ?? 0) + 1);
    const top = [...cnt].sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1));
    const gaps = rows.filter((r) => r.worn[slot]).map((r) => r.level_med - r.worn[slot].level);
    const cls = ["nocraft", "above", "could", "made", "not made"].map((c) => ws.filter((w) => w.cls === c).length);
    b.worn[slot] = { top: top.slice(0, 5), level: med(ws.map((w) => w.level)), gap: med(gaps), empty: rows.length - ws.length, cls };
    md.push(`| ${slot} | ${top.slice(0, 4).map(([c, x]) => `${c} ${ilv(c)} (${pc(x, rows.length)})`).join(", ") || "—"} | ${r1(b.worn[slot].level) ?? "—"} | ${r1(b.worn[slot].gap) ?? "—"} | ${b.worn[slot].empty} | ${cls.join(" / ")} |`);
  }
  const w30 = rows.filter((r) => (r.worn.weapon?.level ?? 0) >= 30).length;
  b.weapon30 = w30;
  md.push("", `A weapon of level 30 or more: ${w30} of ${rows.length} (${pc(w30, rows.length)}).`, "");
  // the pieces S10-08's core asks
  for (const code of ASKED[lo] ?? []) {
    const n = rows.filter((r) => r.fights && r._C.s.some((s, k) => k >= r._ke && s.slice(0, 9).includes(code) && clOf(r._C, k) >= lo && clOf(r._C, k) < lo + 5)).length;
    (b.asked ??= {})[code] = n;
  }
  if (b.asked) md.push(`S10-08's pieces at 30, worn in the band at any read: ${Object.entries(b.asked).map(([c, n]) => `${c} ${n} of ${rows.length}`).join(", ")}.`, "");
  // where
  const xpBy = new Map(), total = rows.reduce((s, r) => s + r.xp, 0);
  for (const r of rows) {
    const C = r._C;
    for (let k = 1; k < C.X.length; k++) {
      const L = clOf(C, k - 1), g = gain(C, k, lo);
      if (L < lo || L >= lo + 5 || g <= 0 || (C.t[k] - C.t[k - 1]) / H > MAX_H) continue;
      const mon = monAt(C.m[k]) ?? monAt(C.m[k - 1]) ?? C.f[k] ?? "?";
      xpBy.set(mon, (xpBy.get(mon) ?? 0) + g);
    }
  }
  const rates = RATES.filter((x) => x.band === lo && !x.me);
  md.push(lo < CAP ? `Where they fought (${r1(total / 1e6)}M combat XP in fight intervals):` : `Where they stood (${Math.round(total)} hours on a monster's tile):`, "", `| monster | level | share of ${lo < CAP ? "XP" : "the hours"} | clean intervals | XP an hour, median / best |`, "|---|---|---|---|---|");
  b.where = [];
  for (const [mon, x] of [...xpBy].sort((p, q) => q[1] - p[1] || (p[0] < q[0] ? -1 : 1)).slice(0, 10)) {
    const rs = rates.filter((y) => y.mon === mon).map((y) => y.xph);
    b.where.push({ mon, share: r2(x / total), clean: rs.length, xph: Math.round(med(rs) ?? 0), best: rs.length ? Math.round(Math.max(...rs)) : null });
    md.push(`| ${mon}${isBoss(mon) ? " (boss)" : ""} | ${monsters.get(mon)?.level ?? "—"} | ${pc(x, total)} | ${rs.length} | ${rs.length ? `${Math.round(med(rs))} / ${Math.round(Math.max(...rs))}` : "—"} |`);
  }
  const pxp = rows.reduce((s, r) => s + r.xp * r.party_share, 0);
  b.party_xp = r2(pxp / total);
  md.push("", `At a boss with 2+ of the account on its tile: ${pc(pxp, total)} of the band's ${xpOr}; ${rows.filter((r) => r.party_share > 0).length} fighters had some, ${rows.filter((r) => r.party_share >= 0.25).length} a quarter or more, ${rows.filter((r) => r.party_share >= PARTY).length} half or more. \`?\`: on no monster's tile at either read.`);
  const solo = rates.filter((y) => !isBoss(y.mon)).map((y) => y.xph), party = rates.filter((y) => y.party).map((y) => y.xph);
  const rt = (a) => ({ n: a.length, median: a.length ? Math.round(med(a)) : null, q3: a.length ? Math.round(quant(a, 0.75)) : null });
  b.rates = { alone: rt(solo), party: rt(party) };
  md.push("", `XP an hour on one tile: alone ${b.rates.alone.median ?? "—"} median, ${b.rates.alone.q3 ?? "—"} the fastest quarter (${solo.length} intervals); a party member at a boss ${b.rates.party.median ?? "—"} median, ${b.rates.party.q3 ?? "—"} the fastest quarter (${party.length}).`, "");
}

// ---- the parties
md.push("## The parties at bosses", "", "Every fight interval of a board fighter at a boss's tile with 2+ of its account there (a member a row: its band). Levels: the members' at that read.", "",
  "| boss | the member's band | intervals | accounts | size 2 / 3 | floor of the mean, median (min–max) | spread, median (max) | XP an hour a member: median / best (clean n) |", "|---|---|---|---|---|---|---|---|");
for (const boss of [...new Set(PARTIES.map((p) => p.boss))].sort((x, y) => monsters.get(x).level - monsters.get(y).level)) {
  for (const lo of BANDS) {
    const ps = PARTIES.filter((p) => p.boss === boss && p.band === lo && p.size >= 2 && !p.me);
    if (!ps.length) continue;
    const fl = ps.map((p) => p.floor), sp = ps.map((p) => p.spread), x = ps.map((p) => p.xph).filter((v) => v != null);
    json.parties.push({ boss, band: lo, n: ps.length, accounts: new Set(ps.map((p) => p.account)).size, floor: med(fl), spread: med(sp), xph: med(x), best: x.length ? Math.max(...x) : null, clean: x.length });
    md.push(`| ${boss} ${monsters.get(boss).level} | ${bandName(lo)} | ${ps.length} | ${new Set(ps.map((p) => p.account)).size} | ${ps.filter((p) => p.size === 2).length} / ${ps.filter((p) => p.size === 3).length} | ${med(fl)} (${Math.min(...fl)}–${Math.max(...fl)}) | ${med(sp)} (${Math.max(...sp)}) | ${x.length ? `${Math.round(med(x))} / ${Math.max(...x)} (${x.length})` : "—"} |`);
  }
}
const alone = PARTIES.filter((p) => p.size < 2 && !p.me);
md.push("", `At a boss's tile alone (one of the account there): ${alone.length} intervals (${[...new Set(alone.map((p) => p.boss))].sort().join(", ") || "none"}).`, "");
md.push("The best parties (clean intervals, XP an hour a member, the members' levels):", "");
for (const p of PARTIES.filter((p) => p.size >= 2 && p.xph != null && !p.me).sort((x, y) => y.xph - x.xph || (x.account + x.read < y.account + y.read ? -1 : 1)).slice(0, 12))
  md.push(`- ${p.account}/${p.character} at ${p.boss}, ${p.read}: ${p.xph} an hour at ${p.level}; members ${p.levels.join(", ")} (floor ${p.floor})`);
md.push("");
for (const a of counters) { const k = KILLS.get(a); json.members[a] = Object.fromEntries([...monsters.values()].filter((m) => m.type === "boss").map((m) => [m.code, k.get(m.code) ?? 0])); }
const bossCodes = [...monsters.values()].filter((m) => m.type === "boss").sort((x, y) => x.level - y.level).map((m) => m.code);
md.push(`The members' counters (${counters.length} accounts), bosses killed: ${bossCodes.map((c) => `${c} by ${counters.filter((a) => json.members[a][c] > 0).length}`).join(", ")}. Kills summed over the account's characters (each member of a party counts the kill; the season's, the cap's farming included):`, "",
  `| account | ${bossCodes.join(" | ")} |`, `|---|${bossCodes.map(() => "---").join("|")}|`);
for (const a of [...counters].sort((x, y) => json.members[y].lich - json.members[x].lich || (x < y ? -1 : 1))) md.push(`| ${a} | ${bossCodes.map((c) => json.members[a][c]).join(" | ")} |`);
md.push("");

// ---- this fleet, apart
md.push("## This fleet (alverus), apart", "", "| character | band | ends | entered | days | way | party share | weapon | places |", "|---|---|---|---|---|---|---|---|---|");
for (const r of ROWS.filter((r) => r.me)) md.push(`| ${r.character} | ${bandName(r.band)} | ${r.ends} | ${r.entered ?? "—"} | ${r.days ?? "—"} | ${r.way} | ${r.party_share} | ${r.worn.weapon?.code ?? "—"} | ${r.places} |`);
md.push("");

json.rows = ROWS.map(({ _ke, _C, _A, _enter, ...r }) => ({ ...r, worn: Object.fromEntries(Object.entries(r.worn).map(([s, w]) => [s, w && [w.code, w.level, w.cls]])) }));
json.passed_before = PASSED;
const old = existsSync(join(OUT, "walls.md")) ? readFileSync(join(OUT, "walls.md"), "utf8") : "", at = old.indexOf(HAND);
const files = { "walls.json": JSON.stringify(json) + "\n", "walls.md": md.join("\n") + "\n" + (at >= 0 ? old.slice(at) : `${HAND}\n`) };
const total = Object.values(files).reduce((s, x) => s + Buffer.byteLength(x), 0);
if (inside(ROOT, OUT) && total > MB2) { console.error(`the files are ${total} bytes, over 2 MB: write them outside the repository`); process.exit(1); }
mkdirSync(OUT, { recursive: true });
for (const [n, x] of Object.entries(files)) writeFileSync(join(OUT, n), x);
console.error(`walls: ${READS.length} reads to ${NEWEST.id}, ${ROWS.length} fighter-bands, ${PARTIES.length} boss intervals, ${total} bytes, ${Date.now() - T0} ms → ${OUT}`);
