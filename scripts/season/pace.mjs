// Task S10-02: the board as a season's reference — the pace by season day, points from day 1, the opening read back.
// Offline, plain Node, no dependency, no request; logs/ is only read.
//   node scripts/season/pace.mjs [--to <YYYY-MM-DD>/<HHMM>Z] [--out <dir>] [--home <dir>] [--season <n>]   (--out: docs/season10/board)
// S10-15: --home the board's folder (default logs/board), --season its dataset (default 9, the study's; scripts/board/season.mjs
// gives the folder and day 1); an --out under logs/ or under the home is refused. The live book is scripts/board/book.mjs.
// Reads derive.mjs's files (logs/board/derived/reads/*.json: the characters' XP and gear, the achievements' minutes), the
// raw read of the newest of them (logs/board/<day>/<HHMM>Z/: acc-*-achievements-*.json.gz for each achievement's points,
// leaderboard-*.json.gz for the ladder), the raw counters (acc-*-char-*-stats.json.gz: each character's newest body at or
// before that read) and the catalog (public/data/). It does not read roads.json or counters.json, so neither is rebuilt:
// what it takes from them (the crossings, the shape, the decades) is copied below with its source named. --to cuts the
// reads after that read (a board read); when derive.mjs has not yet taken the newest whole read apart the run says so and
// ends at derive's newest. No clock but that read's: two runs give the same bytes. Never writes under logs/; refuses an
// --out inside the repository whose tables pass 3 MB together.
// Writes: pace.json, pace.md (A and D), points.md (B), opening.md (C).
// Definitions:
// - Season day N runs from SEASON0 + (N − 1) days to SEASON0 + N days (scripts/board/season.mjs: day 1 = 2026-10-31,
//   UTC). A value "on day N" is the value at the day's end. A time written as a day with a decimal: 12.5 = day 12, noon.
// - Tracks: cb1, cb3, cb5 — an account's 1st, 3rd and 5th character by combat XP; mining … alchemy — its best character
//   in the skill; points — its achievement points. A level comes from the XP by the atlas curve (as derive.mjs).
// - A cell's source: `r` read (the account's last read of that day), `d` dated (an achievement of that day: novice,
//   adept, grand_master put the 1st character at 10, 25, 50 at its minute, so the level that day is at least that;
//   points are always `d`, the sum of the completed achievements' points before the day's end, the newest read's raw
//   bodies giving each one's points), `b` between (no read and no dating that day: XP interpolated in time between the
//   anchors on each side, as roads.mjs times a level), `-` empty (no anchor before, or none after). Before an account's
//   first read only the three level achievements anchor cb1; nothing anchors cb3, cb5 or a skill there, and nothing is
//   extrapolated before the first anchor.
// - The counted accounts, held for every day: the newest read's ladder positions 1–50, each from its first anchor. The
//   board on day N and track T over them: best (max), q1 (the fastest quarter's edge: the 0.75 quantile), median, n (the
//   accounts with a cell), below (cb1 only: the counted accounts without a cell and without novice yet, so under 10: they
//   sit under every cell in q1 and the median, and a quantile that falls among them is null, "<10" in pace.md). Named
//   accounts and ours (alverus) are listed beside, counted only when in the 50.
// - pace.json (v 1): { v, about, newest, season0, days, tracks: [T…], board_cols: ["best","q1","median","n"],
//   board: { T: [ day 1 … days: [best, q1, median, n, below] | null ] }, counted: [account…], named: [account…], me,
//   accounts: { account: { position, T: { v: [level | points | null, day 1 …], s: "<one source letter a day>" } } } }.
//   Day N, track T → pace.board[T][N - 1]; an account's → pace.accounts[a][T].v[N - 1] and .s[N - 1].
// - The opening: days 1–24 (10-31 … 11-23), before the watch. An achievement's number: its rank by time among the
//   account's completed achievements. Shape (roads.mjs's, 034's rule) at the account's newest read: a character 12+
//   combat levels under the top makes "fighters and workers", else "even". 3rd@50 by day 45: the 3rd character's combat 50
//   (roads.mjs kth: interpolated in the reads) before day 45's end.
// - Bounds: a gathering objective of n items is at least n × rate ÷ max quantity gathers at the cheapest resource that
//   drops it, each gatherSec(level) (src/plan/xp.ts) less the best tool of the resource's level (the catalog's
//   `<skill>_gathering`); a kill objective is at least n × 5 s (the fight's floor, src/plan/xp.ts fightSec). Rests, moves
//   and the bank are not in them.
// - The totals (members only: the accounts whose characters' counters the watch kept): a character's kills are placed by
//   the lowest-first rule — monsters by level, each one's kills made while it pays (fightXp, src/plan/xp.ts: none more than
//   10 levels above), at the level the character must have had then, until the cap of 50; the kills it does not pay are
//   "past the gap". The gathers the same by resource level (gatherXp, src/plan/planner/xp.ts). A band "1–5" is the XP made
//   at levels 1 to 5. Crafts: crafts.csv's decade (counters.mjs) of the item's level. Rates: a counter ÷ the season days
//   at its read.
// - thin: a line with fewer than 5 accounts.
import { readFileSync, readdirSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { join, dirname, resolve, relative, isAbsolute } from "node:path";
import { fileURLToPath } from "node:url";
import { dataDir, homeOf, seasons } from "../board/season.mjs";

const T0 = Date.now();
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const argv = process.argv.slice(2), arg = (k) => (argv.includes(k) ? argv[argv.indexOf(k) + 1] : null);
const BOARD = homeOf(ROOT), S = seasons(join(BOARD, "reads.jsonl"), argv.includes("--season") ? process.argv : ["--season", "9"]), SN = S.season;
const SEASON0 = S.day1(SN), RD = join(dataDir(BOARD, SN), "derived/reads");
const TO = arg("--to"), OUT = resolve(arg("--out") ?? join(ROOT, "docs/season10/board"));
if (TO != null && !/^\d{4}-\d{2}-\d{2}\/\d{4}Z$/.test(TO)) { console.error("--to <YYYY-MM-DD>/<HHMM>Z"); process.exit(1); }
const inside = (base, p) => { const r = relative(base, p); return !r.startsWith("..") && !isAbsolute(r); };
if (inside(join(ROOT, "logs"), OUT) || inside(BOARD, OUT)) { console.error("--out: nothing is written under logs/ or the board's home"); process.exit(1); }

const ME = "alverus", NAMED = ["uaprsf", "Fox___", "hunter2", "Wudagem", "Pischke", "ShadyBliss", "br_lemes", "sqidking", "Zetark"];
const TOPN = 50, OPENING = 24, THIN = 5, DAY = 864e5, H = 3.6e6, MB3 = 3 * 1024 * 1024;
const SKILLS = ["combat", "mining", "woodcutting", "fishing", "weaponcrafting", "gearcrafting", "jewelrycrafting", "cooking", "alchemy"];
const AB = ["cb", "mi", "wo", "fi", "wc", "gc", "jc", "co", "al"];
const TRACKS = ["cb1", "cb3", "cb5", ...SKILLS.slice(1), "points"];
const J = (p) => JSON.parse(readFileSync(p, "utf8"));
const gz = (p) => JSON.parse(gunzipSync(readFileSync(p)));
const D = (n) => J(join(ROOT, "public/data", `${n}.json`));
const XP = D("atlas").xpNeeded, CUM = [0, 0];
for (let L = 2; L <= 50; L++) CUM[L] = CUM[L - 1] + XP[L - 1];
const lvl = (x) => { let L = 1; while (L < 50 && CUM[L + 1] <= x) L++; return L; };

// ---- the catalog
const items = new Map(D("items").map((i) => [i.code, i])), monsters = new Map(D("monsters").map((m) => [m.code, m]));
const resources = new Map(D("resources").map((r) => [r.code, r])), ACHDEF = new Map(D("achievements").map((a) => [a.code, a]));
const ilv = (c) => (c ? items.get(c)?.level ?? 0 : 0);
// src/plan/xp.ts fightXp and gatherSec, src/plan/planner/xp.ts gatherXp (copied: a .mjs cannot import the engine's .ts)
const fightXp = (mL, hp, type, pL) => { const g = pL - mL, pen = g > 10 ? 0 : g > 5 ? 0.7 : 1, mult = type === "elite" ? 1.4 : type === "boss" || type === "raid_boss" ? 2 : 1; return Math.round(((mL / Math.max(1, pL)) * 20 + hp * 0.04) * pen * mult); };
const gatherSec = (rL) => 29 + Math.max(1, Math.floor(rL / 2));
const GATHER_BASE = (l) => (l < 10 ? 5 : l < 20 ? 10 : l < 30 ? 13 : l < 35 ? 16 : l < 40 ? 20 : l < 45 ? 28 : 36);
const gatherXp = (rL, S) => (S - rL > 10 ? 0 : Math.round(GATHER_BASE(rL) + (rL / Math.max(1, S)) * 8));
const FIGHT_FLOOR = 5;
const toolCut = (skill, L) => Math.min(0, ...[...items.values()].filter((i) => i.type === "weapon" && i.level <= L).flatMap((i) => (i.effects ?? []).filter((e) => e.code === `${skill}_gathering`).map((e) => e.value)));

// ---- derive's reads (roads.mjs's loader, cut to what is used here)
if (!existsSync(RD)) { console.error("no derived read: npm run board:view"); process.exit(1); }
const dict = [""], READS = [], ACC = new Map();
for (const f of readdirSync(RD).filter((f) => /^\d{4}-\d{2}-\d{2}-\d{4}Z\.json$/.test(f)).sort()) {
  const r = J(join(RD, f));
  if (TO && r.id > TO) break;
  dict.push(...r.dict);
  const ri = READS.push({ id: r.id, t: r.t, src: r.src }) - 1;
  for (const [name, e] of Object.entries(r.acc)) {
    let A = ACC.get(name);
    if (!A) ACC.set(name, (A = { name, rs: [], t: [], p: [], cur: [0, 0], ach: new Map(), chars: new Map() }));
    if (e.p) A.cur = e.p;
    if (e.a) for (let i = 0; i < e.a.length; i += 2) A.ach.set(dict[e.a[i]], e.a[i + 1]);
    A.rs.push(ri); A.t.push(r.t); A.p.push(A.cur);
    for (const [n, d] of Object.entries(e.c ?? {})) {
      let C = A.chars.get(n);
      if (!C) A.chars.set(n, (C = { name: n, acc: A, j0: A.rs.length - 1, t: [], X: [], s: [], cur: {} }));
      if (d.X) C.cur.X = d.X;
      if (d.x) C.cur.X = C.cur.X.map((v, i) => v + (d.x[i] ?? 0));
      if (d.s) C.cur.s = d.s.map((i) => dict[i]);
    }
    for (const C of A.chars.values()) { C.t.push(r.t); C.X.push(C.cur.X); C.s.push(C.cur.s); } // in every read of its account from its first on
  }
}
if (!READS.length) { console.error("no derived read at or before --to"); process.exit(1); }
const NEWEST = READS.at(-1);
if (NEWEST.src !== "board") { console.error(`the newest read (${NEWEST.id}) is not a board read`); process.exit(1); }
const lag = (() => { // derive's newest against reads.jsonl's newest whole read
  let w = null;
  for (const l of readFileSync(join(BOARD, "reads.jsonl"), "utf8").split("\n")) { try { const r = JSON.parse(l); if (r?.dir && r.accounts === r.picked && !r.stopped && S.of(r.dir) === SN && (!TO || r.dir <= TO) && (!w || r.dir > w)) w = r.dir; } catch { /* a torn line */ } }
  return w && w > NEWEST.id ? w : null;
})();
const dayOf = (t) => Math.floor((t - SEASON0) / DAY) + 1, sday = (t) => (t - SEASON0) / DAY + 1;
const DN = dayOf(NEWEST.t), END = (N) => SEASON0 + N * DAY;

// ---- the newest read's raw bodies: the ladder, each account's achievements with their points
const RAWDIR = join(BOARD, NEWEST.id), RAWF = readdirSync(RAWDIR).sort();
const LADDER = new Map();
for (const f of RAWF.filter((f) => /^leaderboard-\d+\.json\.gz$/.test(f))) for (const x of gz(join(RAWDIR, f)).data) LADDER.set(x.account, x);
const DONE = new Map(); // account → [{ code, t (ms), pts }] by time
for (const f of RAWF) {
  const m = f.match(/^acc-(.+)-achievements-\d+\.json\.gz$/);
  if (!m) continue;
  const l = DONE.get(m[1]) ?? DONE.set(m[1], []).get(m[1]);
  for (const x of gz(join(RAWDIR, f)).data) if (x.completed_at) l.push({ code: x.code, t: Date.parse(x.completed_at), pts: x.points });
}
for (const l of DONE.values()) l.sort((x, y) => x.t - y.t || (x.code < y.code ? -1 : 1));
const ACCS = [...DONE.keys()].filter((a) => ACC.has(a)).sort((x, y) => (LADDER.get(x)?.position ?? 1e9) - (LADDER.get(y)?.position ?? 1e9) || (x < y ? -1 : 1));
const COUNTED = ACCS.filter((a) => (LADDER.get(a)?.position ?? 1e9) <= TOPN);
const SHOWN = [...NAMED, ME].filter((a) => ACC.has(a) && DONE.has(a));

// ---- helpers
const r1 = (x) => (Number.isFinite(x) ? Math.round(x * 10) / 10 : null), r2 = (x) => (Number.isFinite(x) ? Math.round(x * 100) / 100 : null);
const sortN = (a) => a.filter((x) => x != null && Number.isFinite(x)).sort((x, y) => x - y);
const quant = (a, q) => { const s = sortN(a); if (!s.length) return null; const i = (s.length - 1) * q, lo = Math.floor(i); return s[lo] + (s[Math.ceil(i)] - s[lo]) * (i - lo); };
const med = (a) => quant(a, 0.5);
const iso = (t) => new Date(t).toISOString().slice(0, 10);
const fmt = (x) => (x == null ? "" : String(x));
const md = (out, head, rows) => out.push(`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`, ...rows.map((r) => `| ${r.map((x) => fmt(x).replace(/\|/g, "/")).join(" | ")} |`), "");
const charsAt = (A, j) => [...A.chars.values()].filter((C) => C.j0 <= j).map((C) => ({ C, k: j - C.j0 }));

// ---- A: every account's cells
function anchors(A, tr) {
  const out = [];
  if (tr === "cb1") for (const [L, code] of [[10, "novice"], [25, "adept"], [50, "grand_master"]]) { const m = A.ach.get(code); if (m != null && m * 6e4 < A.t[0]) out.push({ t: m * 6e4, x: CUM[L], d: 1 }); }
  for (let j = 0; j < A.t.length; j++) {
    const xs = charsAt(A, j).map(({ C, k }) => C.X[k]);
    const x = tr.startsWith("cb") ? xs.map((X) => X[0]).sort((a, b) => b - a)[+tr[2] - 1] : Math.max(...xs.map((X) => X[SKILLS.indexOf(tr)]));
    if (x != null && Number.isFinite(x)) out.push({ t: A.t[j], x, d: 0 });
  }
  return out;
}
function cellsOf(anc) {
  const v = [], s = [];
  let i = 0;
  for (let N = 1; N <= DN; N++) {
    while (i < anc.length && anc[i].t < END(N)) i++;
    const a = anc[i - 1], b = anc[i];
    if (a && dayOf(a.t) === N) { v.push(lvl(a.x)); s.push(a.d ? "d" : "r"); }
    else if (a && b) { v.push(lvl(a.x + ((b.x - a.x) * (END(N) - a.t)) / (b.t - a.t))); s.push("b"); }
    else { v.push(null); s.push("-"); }
  }
  return { v, s: s.join("") };
}
const pointsBy = (a) => { const l = DONE.get(a), v = []; let i = 0, p = 0; for (let N = 1; N <= DN; N++) { while (i < l.length && l[i].t < END(N)) p += l[i++].pts; v.push(p); } return v; };
const CELLS = new Map(); // account → track → { v, s }
for (const a of ACCS) {
  const A = ACC.get(a), o = {};
  for (const tr of TRACKS) o[tr] = tr === "points" ? { v: pointsBy(a), s: "d".repeat(DN) } : cellsOf(anchors(A, tr));
  CELLS.set(a, o);
}
/** A quantile over s (ascending) with `below` accounts under all of them: null where it falls among those. */
const qb = (s, below, q) => { const i = (s.length + below - 1) * q, lo = Math.floor(i), hi = Math.ceil(i); return lo < below ? null : s[lo - below] + (s[hi - below] - s[lo - below]) * (i - lo); };
const BOARDS = {};
for (const tr of TRACKS) BOARDS[tr] = Array.from({ length: DN }, (_, i) => {
  const xs = [];
  let below = 0;
  for (const a of COUNTED) { const v = CELLS.get(a)[tr].v[i]; if (v != null) xs.push(v); else if (tr === "cb1" && !(ACC.get(a).ach.get("novice") * 6e4 < END(i + 1))) below++; }
  xs.sort((x, y) => x - y);
  return xs.length + below ? [xs.length ? xs.at(-1) : null, r1(qb(xs, below, 0.75)), r1(qb(xs, below, 0.5)), xs.length, below] : null;
});
const cellTxt = (c, i, plain) => (c.v[i] == null ? "" : `${c.v[i]}${plain ? "" : { r: "", d: "*", b: "~" }[c.s[i]]}`);
const statTxt = (b, k) => (!b ? "" : b[k] == null ? (b[4] ? "<10" : "") : b[k]);

// ---- roads.mjs's crossings and kth (copied; interpolated, as its default)
function crossings(C, T) {
  const cr = [], n = C.X.length;
  let L = lvl(C.X[0][T]);
  for (let l = 2; l <= L; l++) cr[l] = "before";
  for (let k = 1; k < n; k++) {
    const x0 = C.X[k - 1][T], x1 = C.X[k][T], ta = C.t[k - 1], tb = C.t[k];
    while (L < 50 && CUM[L + 1] <= x1) { L++; cr[L] = { k, t: ta + ((CUM[L] - x0) / (x1 - x0)) * (tb - ta) }; }
  }
  return cr;
}
const DATED = { 10: "novice", 25: "adept", 50: "grand_master" };
function kth(A, crs, L, k) {
  const ts = crs.map((cr) => cr[L]).filter((c) => c !== undefined).map((c) => (c === "before" ? -Infinity : c.t)).sort((x, y) => x - y);
  if (ts.length < k) return null;
  const a = k === 1 && DATED[L] && A.ach.get(DATED[L]);
  if (a) return { t: a * 6e4, source: "achievement" };
  return ts[k - 1] > -Infinity ? { t: ts[k - 1], source: "read" } : { t: null, source: "before" };
}
const CR = new Map(); // account → [track][character] crossings
for (const a of ACCS) { const cs = [...ACC.get(a).chars.values()]; CR.set(a, SKILLS.map((_, T) => cs.map((C) => crossings(C, T)))); }
function shapeOf(A) { // roads.mjs style(): its shape, at the account's newest read
  const lv = charsAt(A, A.t.length - 1).map(({ C, k }) => lvl(C.X[k][0])), top = Math.max(...lv);
  return lv.some((l) => l <= top - 12) ? "fighters and workers" : "even";
}

// ---- pace.json
const pace = { v: 1, about: "Task S10-02 (scripts/season/pace.mjs): the pace by season day; the shape and the definitions are in its header.", newest: NEWEST.id,
  season0: iso(SEASON0), days: DN, tracks: TRACKS, board_cols: ["best", "q1", "median", "n", "below"], board: BOARDS, counted: COUNTED, named: NAMED, me: ME, accounts: {} };
for (const a of [...COUNTED, ...SHOWN.filter((a) => !COUNTED.includes(a))]) pace.accounts[a] = { position: LADDER.get(a)?.position ?? null, ...CELLS.get(a) };

// ---- pace.md: A and D
const P = [];
const dayLbl = (N) => `${N} (${iso(SEASON0 + (N - 1) * DAY).slice(5)})`;
P.push(`# The pace by season day — ${READS.length} reads to ${NEWEST.id}, day 1 … ${DN}`, "",
  `Made by \`node scripts/season/pace.mjs\` (definitions in its header); the machine's file is \`pace.json\`. Day 1 = ${iso(SEASON0)} (scripts/board/season.mjs). ` +
  `A value is the one at the day's end. Counted: the newest read's ladder 1–${TOPN} (${COUNTED.length} accounts): ${COUNTED.join(", ")}. ` +
  "A cell: `42` read that day, `25*` dated by an achievement that day (the level reached then; the day's end may be higher), `31~` between (interpolated by XP), empty: nothing dates it. " +
  "q1 = the fastest quarter's edge (0.75 quantile); n = the counted accounts with a cell; cb1's \"under 10\": the counted accounts without novice yet, at the bottom of q1 and the median (`<10` where one falls among them). Points are always dated (no mark). Before the watch (day 25) only cb1 (novice, adept, grand_master) and the points are dated; cb3, cb5 and the skills start at an account's first read." +
  (lag ? ` **derive.mjs has not yet taken ${lag} apart: this run ends at ${NEWEST.id}.**` : ""), "");
// the board's days
const firstDay = (tr, col, L) => { const b = BOARDS[tr]; const i = b.findIndex((x) => x && x[col] >= L); if (i < 0) return null; const f = b.findIndex((x) => x); return { N: i + 1, first: i === f }; };
const SUMMARY = [];
P.push("## The board's days", "", "The first day the counted accounts' best, fastest quarter and median stood at the level (points: passed it); `≤` = the track's first day with data, so it may have come earlier. Ours on that day after the slash.", "");
for (const [tr, Ls] of [["cb1", [30, 40, 50]], ["cb3", [30, 40, 50]], ["cb5", [30, 40, 50]], ["points", [105]]]) for (const L of Ls) {
  const row = [tr, L];
  for (const col of [0, 1, 2]) { const f = firstDay(tr, col, L); row.push(f ? `${f.first ? "≤ " : ""}${f.N} / ${cellTxt(CELLS.get(ME)[tr], f.N - 1, tr === "points") || "—"}` : "not yet"); }
  const o = CELLS.get(ME)[tr].v.findIndex((x) => x != null && x >= L);
  row.push(o < 0 ? "not yet" : o + 1);
  SUMMARY.push(row);
}
md(P, ["track", "level", "best / ours", "q1 / ours", "median / ours", "ours reached"], SUMMARY);
for (const tr of TRACKS) {
  P.push(`## ${tr}`, "");
  md(P, ["day", "best", "q1", "median", "n", ...(tr === "cb1" ? ["under 10"] : []), ...SHOWN.map((a) => (a === ME ? `**${a}**` : a))],
    BOARDS[tr].map((b, i) => [dayLbl(i + 1), statTxt(b, 0), statTxt(b, 1), statTxt(b, 2), b?.[3] ?? 0, ...(tr === "cb1" ? [b?.[4] ?? 0] : []), ...SHOWN.map((a) => cellTxt(CELLS.get(a)[tr], i, tr === "points"))]));
}
// D
const ach = (a, code) => DONE.get(a).find((x) => x.code === code)?.t ?? null;
const dd = (t) => (t == null ? null : r1(sday(t))), dur = (a, b) => (a == null || b == null ? null : r1((b - a) / DAY));
const kTxt = (h, f) => (!h ? "—" : h.t == null ? "before" : f(h.t));
const DROWS = [];
for (const a of ACCS) {
  const A = ACC.get(a), crs = CR.get(a), ad = ach(a, "adept"), gm = ach(a, "grand_master");
  const k3 = [25, 50].map((L) => kth(A, crs[0], L, 3)), k5 = [25, 50].map((L) => kth(A, crs[0], L, 5));
  const sk = SKILLS.slice(1).map((_, i) => { const ts = crs[i + 1].map((cr) => cr[50]).filter((c) => c !== undefined); return !ts.length ? "—" : ts.includes("before") ? "before" : gm == null ? "" : r1((Math.min(...ts.map((c) => c.t)) - gm) / DAY); });
  const span = (h) => (h[0]?.t != null && h[1]?.t != null ? r1((h[1].t - h[0].t) / DAY) : "");
  DROWS.push({ a, gm, row: [a === ME ? `**${a}**` : a, LADDER.get(a)?.position, shapeOf(A), dd(ad), dd(gm), dur(ad, gm), kTxt(k3[0], dd), kTxt(k3[1], dd), span(k3), kTxt(k5[0], dd), kTxt(k5[1], dd), span(k5),
    k5[1]?.t != null && gm != null ? r1((k5[1].t - gm) / DAY) : k5[1] ? "before" : "—", ...sk] });
}
DROWS.sort((x, y) => (x.gm ?? Infinity) - (y.gm ?? Infinity) || (x.a < y.a ? -1 : 1));
const both = DROWS.filter((r) => r.row[5] != null);
P.push("## D. The first character's 25 → 50, and after", "",
  `adept and grand_master date the 1st character's 25 and 50 (exact); the 3rd's and the 5th's 25 and 50 come from the reads (interpolated; \`before\` = already there at the account's first read, \`—\` = not yet). ` +
  `The last nine columns: days from the first 50 (grand_master) to the 5th at 50 and to each skill's first 50 (negative = before it). ${both.length} accounts have both achievements; median 25 → 50: ${r1(med(both.map((r) => r.row[5])))} days, fastest quarter ${r1(quant(both.map((r) => r.row[5]), 0.25))}.`, "");
md(P, ["account", "place", "shape", "1st 25", "1st 50", "days", "3rd 25", "3rd 50", "days", "5th 25", "5th 50", "days", "→ 5th 50", ...AB.slice(1).map((x) => `→ ${x} 50`)], DROWS.map((r) => r.row));

// ---- points.md: B
const B = [], PV = new Map(ACCS.map((a) => [a, CELLS.get(a).points.v]));
const mism = ACCS.map((a) => [a, DONE.get(a).reduce((s, x) => s + x.pts, 0), LADDER.get(a)?.achievements_points ?? null]).filter(([, s, l]) => s !== l);
const why = (a, l) => { // a mismatch explained when the ladder's points are a prefix of the completions: the rest is not on the ladder yet
  const d = DONE.get(a);
  let s = 0, j = -1;
  d.forEach((x, i) => { s += x.pts; if (s === l) j = i; });
  return j < 0 ? "no prefix of its completions sums to the ladder's" : `not on the ladder yet: ${d.slice(j + 1).map((x) => `${x.code} ${new Date(x.t).toISOString().slice(5, 16)}`).join(", ")}`;
};
const lastCounted = Math.max(...ACCS.filter((a) => !mism.some(([m]) => m === a)).map((a) => DONE.get(a).at(-1)?.t ?? 0));
B.push(`# Points from day 1 — ${ACCS.length} accounts, day 1 … ${DN} (${NEWEST.id})`, "",
  `Made by \`node scripts/season/pace.mjs\`. An account's points at a day's end: the points of its achievements completed before it, from the newest read's raw bodies (each achievement's own \`points\`). ` +
  `Check: the sum on the newest read equals the ladder's \`achievements_points\` of that read for ${ACCS.length - mism.length} of ${ACCS.length} accounts${mism.length ? `; the others differ by achievements completed after the ladder was last counted (its newest counted completion: ${new Date(lastCounted).toISOString().slice(5, 16)}): ${mism.map(([a, s, l]) => `${a} ${s} vs ${l}, ${why(a, l)}`).join("; ")}` : ""}.`, "");
const PASS = [25, 50, 75, 105, 158, 210];
B.push("## The day each passed", "", "Bronze 105, silver 158; 210 is every achievement. Sorted by the ladder.", "");
md(B, ["account", "place", "points", ...PASS.map(String)], ACCS.map((a) => [a === ME ? `**${a}**` : a, LADDER.get(a)?.position, PV.get(a).at(-1), ...PASS.map((p) => { const i = PV.get(a).findIndex((x) => x >= p); return i < 0 ? "" : i + 1; })]));
const PB = BOARDS.points;
const behind = (N) => { const o = PV.get(ME)[N - 1], m = PB[N - 1]?.[2]; if (m == null) return ["", ""]; const d = PB.findIndex((b) => b && b[2] >= o); return [r1(m - o), o >= m ? 0 : d < 0 ? "" : N - (d + 1)]; };
B.push("## The board by day (the counted 50) and ours", "", "Behind: the median's points less ours, and the days since the median stood where we stand (0 = level or ahead).", "");
md(B, ["day", "best", "q1", "median", "n", "ours", "behind (points)", "behind (days)"], PB.map((b, i) => [dayLbl(i + 1), ...b.slice(0, 4), PV.get(ME)[i], ...behind(i + 1)]));
B.push("## At each week's end", "");
md(B, ["day", "ours", "median", "behind (points)", "behind (days)"], Array.from({ length: Math.floor(DN / 7) }, (_, w) => { const N = 7 * (w + 1); return [dayLbl(N), PV.get(ME)[N - 1], PB[N - 1]?.[2], ...behind(N)]; }));
B.push("## Every account's points at each day's end", "");
md(B, ["account", ...Array.from({ length: DN }, (_, i) => String(i + 1))], ACCS.map((a) => [a === ME ? `**${a}**` : a, ...PV.get(a)]));

// ---- C.1: the opening, dated
const C = [];
C.push(`# The opening read back — days 1–${OPENING} (${iso(SEASON0)} … ${iso(SEASON0 + (OPENING - 1) * DAY)}), from ${NEWEST.id}`, "",
  "Made by `node scripts/season/pace.mjs` (definitions in its header). Two sources kept apart: *dated* (the achievements' minutes, every account of the newest read) and *totals* (the members' season counters, undated, placed by a rule). " +
  "A bound is a bound; `thin` = under 5 accounts.", "");
const RANK = new Map(ACCS.map((a) => [a, new Map(DONE.get(a).map((x, i) => [x.code, i + 1]))]));
C.push(`## C.1 Dated: what each account completed, by day (${ACCS.length} accounts, by place)`, "");
md(C, ["account", "place", "points by day 24", "completed in days 1–24 (day: codes)"], ACCS.map((a) => {
  const g = new Map();
  for (const x of DONE.get(a)) if (dayOf(x.t) <= OPENING) (g.get(dayOf(x.t)) ?? g.set(dayOf(x.t), []).get(dayOf(x.t))).push(x.code);
  return [a === ME ? `**${a}**` : a, LADDER.get(a)?.position, PV.get(a)[OPENING - 1], [...g].map(([d, cs]) => `${d}: ${cs.join(", ")}`).join(" · ") || "none"];
}));
// bounds
function boundH(def) {
  let s = 0, any = false;
  for (const o of def.objectives) {
    if (o.type === "combat_kill") { s += (o.total * FIGHT_FLOOR) / 3600; any = true; }
    else if (o.type === "gathering") {
      let best = Infinity;
      for (const r of resources.values()) for (const d of r.drops) if (d.code === o.target) best = Math.min(best, (d.rate / d.max_quantity) * gatherSec(r.level) * (1 + toolCut(r.skill, r.level) / 100));
      if (Number.isFinite(best)) { s += (o.total * best) / 3600; any = true; }
    }
  }
  return any ? r1(s) : null;
}
const G3 = new Set(ACCS.filter((a) => { const h = kth(ACC.get(a), CR.get(a)[0], 50, 3); return h && (h.t == null || h.t < END(45)); }));
const SHAPE = new Map(ACCS.map((a) => [a, shapeOf(ACC.get(a))]));
const grp = (code, set) => { const xs = set.map((a) => [a, DONE.get(a).find((x) => x.code === code)]).filter(([, x]) => x); return xs.length ? `${xs.length} · ${r1(med(xs.map(([, x]) => sday(x.t))))} · ${r1(med(xs.map(([a]) => RANK.get(a).get(code))))}` : "0"; };
const ACHROWS = [];
for (const [code, def] of ACHDEF) {
  const xs = ACCS.map((a) => [a, DONE.get(a).find((x) => x.code === code)]).filter(([, x]) => x);
  if (!xs.length) continue;
  const days = xs.map(([, x]) => sday(x.t)), early = xs.filter(([, x]) => dayOf(x.t) <= OPENING).length;
  ACHROWS.push({ md: med(days), row: [code, def.points, xs.length, early, r1(med(days)), r1(quant(days, 0.25)), r1(med(xs.map(([a]) => RANK.get(a).get(code)))),
    grp(code, ACCS.filter((a) => G3.has(a))), grp(code, ACCS.filter((a) => SHAPE.get(a) === "even")), grp(code, ACCS.filter((a) => SHAPE.get(a) === "fighters and workers")), boundH(def) ?? ""] });
}
ACHROWS.sort((x, y) => x.md - y.md || (x.row[0] < y.row[0] ? -1 : 1));
const nG = (f) => ACCS.filter(f).length;
C.push("## C.1 Dated: by achievement, the whole season", "",
  `Accounts that have it, how many by day ${OPENING}, the median and the fastest quarter's day (0.25 quantile; a decimal day), its median number in an account's order; then "n · median day · median number" for the ${nG((a) => G3.has(a))} accounts whose 3rd character was 50 by day 45, ` +
  `the ${nG((a) => SHAPE.get(a) === "even")} even fleets and the ${nG((a) => SHAPE.get(a) === "fighters and workers")} fighters-and-workers fleets (shape at the newest read). ` +
  `Bound: at least that many hours of gathering (the cheapest resource, gatherSec less the best tool of its level) or fighting (${FIGHT_FLOOR} s a kill) the objective took before its day — a lower bound, not an estimate.`, "");
md(C, ["achievement", "pts", "have", `by d${OPENING}`, "median day", "q1 day", "median #", "3rd@50 by d45", "even", "fighters and workers", "bound h"], ACHROWS.map((r) => r.row));

// ---- C.2: the members' totals (each character's newest counters at or before the newest read)
const STATS = new Map(); // "acc/name" → { acc, name, id, t, d }
{
  const dirs = [];
  for (const d of readdirSync(BOARD).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))) for (const h of readdirSync(join(BOARD, d)).filter((h) => /^\d{4}Z$/.test(h))) if (`${d}/${h}` <= NEWEST.id && S.of(`${d}/${h}`) === SN) dirs.push(`${d}/${h}`);
  for (const id of dirs.sort().reverse()) {
    const fs = readdirSync(join(BOARD, id)), accs = fs.map((f) => f.match(/^acc-(.+)-characters\.json\.gz$/)?.[1]).filter(Boolean).sort((a, b) => b.length - a.length);
    for (const f of fs.filter((f) => f.endsWith("-stats.json.gz"))) {
      const a = accs.find((a) => f.startsWith(`acc-${a}-char-`)); // longest first (counters.mjs's rule)
      if (!a) continue;
      const name = f.slice(`acc-${a}-char-`.length, -"-stats.json.gz".length), key = `${a}/${name}`;
      if (STATS.has(key)) continue;
      let d; try { d = gz(join(BOARD, id, f)).data; } catch { continue; }
      if (d) STATS.set(key, { acc: a, name, id, t: Date.parse(`${id.slice(0, 10)}T${id.slice(11, 13)}:${id.slice(13, 15)}:00Z`), d });
    }
  }
}
const MEMBERS = [...new Set([...STATS.values()].map((s) => s.acc))].sort((x, y) => (LADDER.get(x)?.position ?? 1e9) - (LADDER.get(y)?.position ?? 1e9) || (x < y ? -1 : 1));
const BANDS = [[1, 5], [6, 10], [11, 15], [16, 20], [21, 25], [26, 30], [31, 35]], bandOf = (L) => Math.floor((L - 1) / 5);
/** The lowest-first rule: [[code, count, level]] by level; xpAt(code, L) a count's XP at level L; → { x, L, band: [Map code → XP], unpaid }. */
function climb(list, xpAt) {
  let L = 1, x = 0, unpaid = 0;
  const band = [];
  for (const [code, n0] of list) {
    let n = n0;
    while (n > 0 && L < 50) {
      const per = xpAt(code, L);
      if (per <= 0) break;
      const k = Math.min(n, Math.ceil((CUM[L + 1] - x) / per));
      x += k * per; n -= k;
      const b = band[bandOf(L)] ??= new Map();
      b.set(code, (b.get(code) ?? 0) + k * per);
      L = lvl(x);
    }
    unpaid += n;
  }
  return { x: Math.min(x, CUM[50]), L, band, unpaid };
}
const charXp = (acc, name, id) => { // derive's XP of the character at the counters' read (else its account's last read before it)
  const A = ACC.get(acc), C = A?.chars.get(name);
  if (!C) return null;
  let j = -1;
  for (let i = 0; i < A.t.length; i++) if (READS[A.rs[i]].id <= id) j = i;
  return j >= C.j0 ? C.X[j - C.j0] : null;
};
const KILLS = [], GATH = { mining: [], woodcutting: [], fishing: [], alchemy: [] };
for (const s of [...STATS.values()].sort((x, y) => (x.acc + "/" + x.name < y.acc + "/" + y.name ? -1 : 1))) {
  const list = Object.entries(s.d.monsters_killed ?? {}).filter(([c, n]) => monsters.has(c) && n > 0).map(([c, n]) => [c, n, monsters.get(c).level]).sort((x, y) => x[2] - y[2] || (x[0] < y[0] ? -1 : 1));
  const m = climb(list, (c, L) => { const M = monsters.get(c); return fightXp(M.level, M.hp, M.type, L); }), X = charXp(s.acc, s.name, s.id);
  KILLS.push({ ...s, list, m, actual: X?.[0] ?? null });
  for (const sk of Object.keys(GATH)) {
    const gl = Object.entries(s.d.resources_gathered ?? {}).filter(([c, n]) => resources.get(c)?.skill === sk && n > 0).map(([c, n]) => [c, n, resources.get(c).level]).sort((x, y) => x[2] - y[2] || (x[0] < y[0] ? -1 : 1));
    if (gl.length) GATH[sk].push({ ...s, gl, n: gl.reduce((t, g) => t + g[1], 0), m: climb(gl, (c, L) => gatherXp(resources.get(c).level, L)), actual: X?.[SKILLS.indexOf(sk)] ?? null });
  }
}
C.push(`## C.2 Totals: the members' season counters (${MEMBERS.length} accounts, ${STATS.size} characters)`, "",
  `Members are not the board: these speak only for ${MEMBERS.join(", ")} — the accounts the ladder marks \`member\` whose characters' counters the watch kept (since 12-07); each character's newest counters at or before ${NEWEST.id}. ` +
  "They are season totals, not dated: the bands below place them by the lowest-first rule (the header), a model, not a record.", "");
// the check: the kills' XP against derive's combat XP of the same read
const below = KILLS.filter((k) => k.actual != null && k.actual < CUM[50] && k.actual > 0), ratio = below.map((k) => k.m.x / k.actual);
C.push("### The kills' XP against the characters' combat XP", "",
  `The model's XP of every character's kills (capped at 50) against derive's combat XP at the counters' read. The formula runs 4–17% under a real fight without wisdom (src/plan/xp.ts's note), and the rule misplaces kills, so the stated bound is ±25%. ` +
  "A kill pays less the higher the level it is made at, so the lowest-first rule pays about the most any order of the same kills could (it may also put a kill below the level that could win it); that it reaches the characters' XP less the formula's shortfall says their kills were made close to that order. " +
  `Characters under 50: ${below.length}, model ÷ actual median ${r2(med(ratio))}, 10th–90th percentile ${r2(quant(ratio, 0.1))}–${r2(quant(ratio, 0.9))}, inside ±25%: ${ratio.filter((r) => Math.abs(r - 1) <= 0.25).length}. At 50 both stop at the cap.`, "");
md(C, ["account", "character", "combat (derive)", "kills", "past the gap", "model XP", "actual XP", "model ÷ actual", ...BANDS.slice(0, 6).map(([lo, hi]) => `${lo}–${hi}: top`)],
  KILLS.map((k) => [k.acc, k.name, k.actual == null ? "" : lvl(k.actual), k.list.reduce((t, x) => t + x[1], 0), k.m.unpaid, Math.round(k.m.x), k.actual ?? "", k.actual ? r2(k.m.x / k.actual) : "",
    ...BANDS.slice(0, 6).map((_, b) => { const mp = k.m.band[b]; if (!mp) return ""; const tot = [...mp.values()].reduce((s, v) => s + v, 0), top = [...mp].sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1))[0]; return `${top[0]} ${Math.round((100 * top[1]) / tot)}%`; })]));
/** A band's lines from climbs: code → { xp, accounts } and the accounts that walked it. */
function bandAgg(rows, b) {
  const by = new Map(), walked = new Set();
  let tot = 0;
  for (const r of rows) { const mp = r.m.band[b]; if (!mp) continue; walked.add(r.acc); for (const [c, v] of mp) { const e = by.get(c) ?? by.set(c, { xp: 0, accs: new Set() }).get(c); e.xp += v; e.accs.add(r.acc); tot += v; } }
  return { walked, tot, top: [...by].sort((x, y) => y[1].xp - x[1].xp || (x[0] < y[0] ? -1 : 1)) };
}
const topTxt = (g, n, lvOf) => g.top.slice(0, n).map(([c, e]) => `${c} ${lvOf(c)} (${e.accs.size}, ${Math.round((100 * e.xp) / g.tot)}%)`).join(" · ");
C.push("### Which monsters each band of combat was made on", "", "Monster level (accounts, share of the band's model XP), the six largest. Walked: member accounts with a character whose kills reach the band.", "");
md(C, ["band", "walked", "thin", "monsters"], BANDS.slice(0, 6).map(([lo, hi], b) => { const g = bandAgg(KILLS, b); return [`${lo}–${hi}`, g.walked.size, g.walked.size < THIN ? "thin" : "", topTxt(g, 6, (c) => monsters.get(c).level)]; }));
// the ten most attended monsters of levels 1–30
const att = new Map();
for (const k of KILLS) for (const [c, n, l] of k.list) if (l <= 30) { const e = att.get(c) ?? att.set(c, { accs: new Set(), chars: 0, kills: 0 }).get(c); e.accs.add(k.acc); e.chars++; e.kills += n; }
C.push("### The ten most attended monsters of levels 1–30", "", "Member accounts and characters that killed it at all this season, and the kills.", "");
md(C, ["monster", "level", "accounts", "characters", "kills"], [...att].sort((x, y) => y[1].accs.size - x[1].accs.size || y[1].chars - x[1].chars || y[1].kills - x[1].kills || (x[0] < y[0] ? -1 : 1)).slice(0, 10)
  .map(([c, e]) => [c, monsters.get(c).level, e.accs.size, e.chars, e.kills]));
C.push("### The gathering skills' road to 30", "", "A skill's gathers placed by the lowest-first rule on gatherXp (smelting, planks and alchemy's brews are not in it). Walked by: in how many accounts one character, or several, took the skill to 30 by gathering.", "");
const GROWS = [];
for (const [sk, rows] of Object.entries(GATH)) {
  const per = new Map();
  for (const r of rows) if (r.m.L >= 30) per.set(r.acc, (per.get(r.acc) ?? 0) + 1);
  const one = [...per.values()].filter((n) => n === 1).length;
  for (let b = 0; b < 6; b++) { const g = bandAgg(rows, b); if (g.walked.size) GROWS.push([sk, `${BANDS[b][0]}–${BANDS[b][1]}`, g.walked.size, g.walked.size < THIN ? "thin" : "", topTxt(g, 4, (c) => resources.get(c).level), b ? "" : `one: ${one}, several: ${per.size - one}`]); }
}
md(C, ["skill", "band", "walked", "thin", "resources: level (accounts, share)", "walked by (to 30)"], GROWS);
// crafts by skill and decade (counters.mjs's decade)
const DEC = (l) => (l >= 50 ? "50" : l < 10 ? "1-9" : `${Math.floor(l / 10) * 10}-${Math.floor(l / 10) * 10 + 9}`);
const CRAFT = new Map(); // "skill\tdecade" → code → { n, accs }
for (const s of STATS.values()) for (const [code, n] of Object.entries(s.d.items_crafted ?? {})) {
  const it = items.get(code);
  if (!it?.craft || n <= 0 || ["mining", "woodcutting"].includes(it.craft.skill) || it.level >= 30) continue;
  const k = `${it.craft.skill}\t${DEC(it.level)}`, g = CRAFT.get(k) ?? CRAFT.set(k, new Map()).get(k), e = g.get(code) ?? g.set(code, { n: 0, accs: new Set() }).get(code);
  e.n += n; e.accs.add(s.acc);
}
C.push("### What each craft was trained on, 1 to 30", "", "Items made of the decade's recipes by every member character; the four most made: level, items (accounts).", "");
md(C, ["skill", "decade", "accounts", "thin", "items", "top recipes"], [...CRAFT].sort((x, y) => (x[0] < y[0] ? -1 : 1)).map(([k, g]) => {
  const [sk, dec] = k.split("\t"), accs = new Set([...g.values()].flatMap((e) => [...e.accs])), tot = [...g.values()].reduce((t, e) => t + e.n, 0);
  return [sk, dec, accs.size, accs.size < THIN ? "thin" : "", tot, [...g].sort((x, y) => y[1].n - x[1].n || (x[0] < y[0] ? -1 : 1)).slice(0, 4).map(([c, e]) => `${c} ${items.get(c).level}: ${e.n} (${e.accs.size})`).join(" · ")];
}));
const RATE = [["tasks done", ["task_completed"]], ["cancelled", ["task_cancelled"]], ["offerings", ["offering"]], ["recycles", ["recycling"]], ["uses", ["use"]],
  ["exchange buys", ["buy_ge", "create_buy_order_ge"]], ["exchange sells", ["sell_ge", "fill_buy_order_ge"]]];
const RROWS = MEMBERS.map((a) => {
  const ss = [...STATS.values()].filter((s) => s.acc === a), days = (Math.max(...ss.map((s) => s.t)) - SEASON0) / DAY;
  return [a, ss.length, r1(days), ...RATE.map(([, ks]) => r1(ss.reduce((t, s) => t + ks.reduce((u, k) => u + (s.d.action_counts?.[k] ?? 0), 0), 0) / days))];
});
C.push("### Tasks, offerings, recycles, uses, the exchange: a season day, the account's characters summed", "");
md(C, ["account", "characters", "season days", ...RATE.map(([l]) => l)], [...RROWS, ["median", "", "", ...RATE.map((_, i) => r1(med(RROWS.map((r) => r[3 + i]))))]]);

// ---- C.3: the opening as the board played it
const worn = BANDS.map(() => ({ w: [], a: [], accs: new Set(), day: [] })); // a character's first read in a band
for (const a of ACCS) for (const Ch of ACC.get(a).chars.values()) {
  const seen = new Set();
  for (let k = 0; k < Ch.X.length; k++) {
    const b = bandOf(lvl(Ch.X[k][0]));
    if (b >= BANDS.length || seen.has(b) || !Ch.s[k] || !(k > 0 && Ch.X[k][0] > Ch.X[k - 1][0])) continue; // seen fighting: combat XP since its read before
    seen.add(b);
    const s = Ch.s[k], arm = [1, 2, 3, 4, 5].map((i) => ilv(s[i]));
    worn[b].w.push(ilv(s[0])); worn[b].a.push(arm.reduce((x, y) => x + y, 0) / 5); worn[b].accs.add(a); worn[b].day.push(sday(Ch.t[k]));
  }
}
const atTop = BANDS.map(([, hi]) => { // the 1st character at the band's top level: its day, and the fleet's best skills at the first read at or after it
  const days = [], src = new Set(), sk = AB.slice(1).map(() => []), skAccs = new Set();
  for (const a of ACCS) {
    const A = ACC.get(a), h = kth(A, CR.get(a)[0], hi, 1);
    if (!h || h.t == null) continue;
    days.push(sday(h.t)); src.add(h.source === "achievement" ? "dated" : "read");
    if (h.t < A.t[0]) continue;
    const j = A.t.findIndex((t) => t >= h.t);
    if (j < 0) continue;
    const cs = charsAt(A, j);
    AB.slice(1).forEach((_, i) => sk[i].push(Math.max(...cs.map(({ C, k }) => lvl(C.X[k][i + 1])))));
    skAccs.add(a);
  }
  return { days, src: [...src].sort().join("+"), sk, skAccs };
});
const killAch = new Set([...ACHDEF.values()].filter((d) => d.objectives.every((o) => o.type === "combat_kill" && monsters.has(o.target))).map((d) => d.code));
const DK = BANDS.map(() => new Map()); // band → code → [days]: a kill achievement by day 24, in the band of the account's 1st character that day
for (const a of ACCS) for (const x of DONE.get(a)) {
  const L = CELLS.get(a).cb1.v[dayOf(x.t) - 1];
  if (!killAch.has(x.code) || dayOf(x.t) > OPENING || L == null || bandOf(L) >= BANDS.length) continue;
  const m = DK[bandOf(L)];
  (m.get(x.code) ?? m.set(x.code, []).get(x.code)).push(sday(x.t));
}
const modeBand = new Map(); // monster → the band holding most of its model XP (totals)
{ const by = new Map(); KILLS.forEach((k) => k.m.band.forEach((mp, b) => { if (mp) for (const [c, v] of mp) { const e = by.get(c) ?? by.set(c, []).get(c); e[b] = (e[b] ?? 0) + v; } }));
  for (const [c, e] of by) modeBand.set(c, e.reduce((best, v, b) => (v > (e[best] ?? 0) ? b : best), e.findIndex((v) => v != null))); }
const PAGE = [];
BANDS.forEach(([lo, hi], b) => {
  const g = bandAgg(KILLS, b), W = worn[b], T = atTop[b], notes = [];
  const dated = [...DK[b]].map(([code, ds]) => ({ code, n: ds.length, md: med(ds) })).sort((x, y) => y.n - x.n || (x.code < y.code ? -1 : 1)).slice(0, 4);
  const dis = new Map(); // a monster dated at or under this band (its achievement's day) that the totals place mostly higher
  for (const x of dated) if (x.n >= THIN) for (const o of ACHDEF.get(x.code).objectives) { const mb = modeBand.get(o.target); if (mb != null && mb > b) dis.set(o.target, `${o.target} ${mb * 5 + 1}–${mb * 5 + 5}`); }
  if (dis.size) notes.push(`disagree (dated at most here, the totals mostly at): ${[...dis.values()].join(", ")}`);
  if (!g.walked.size) notes.push("totals silent");
  if (!dated.length) notes.push("dated kills silent");
  if (!W.accs.size) notes.push("reads silent");
  if (!T.days.length) notes.push("nothing dates the 1st character's top level");
  const thin = [g.walked.size, W.accs.size, T.skAccs.size].some((n) => n > 0 && n < THIN);
  PAGE.push([`${lo}–${hi}`,
    g.walked.size ? `${topTxt(g, 3, (c) => monsters.get(c).level)} — totals, ${g.walked.size} acc.` : "",
    dated.map((x) => `${x.code} ${x.n} acc. d${r1(x.md)}`).join(" · ") + (dated.length ? " — dated" : ""),
    W.accs.size ? `weapon ${r1(med(W.w))}, armour ${r1(med(W.a))} — read, ${W.accs.size} acc. (day ${r1(med(W.day))})` : "",
    T.days.length ? `day ${r1(med(T.days))}, q1 ${r1(quant(T.days, 0.25))} — ${T.src}, ${T.days.length} acc.` : "",
    T.skAccs.size ? `${AB.slice(1).map((x, i) => `${x} ${r1(med(T.sk[i]))}`).join(" ")} — read, ${T.skAccs.size} acc.` : "none dated",
    [thin ? "thin" : "", ...notes].filter(Boolean).join("; ")]);
});
C.push("## C.3 The opening as the board played it", "",
  "A band of combat levels a line. Monsters: the members' totals by the lowest-first rule (level, accounts, share). Dated kills: the kill achievements completed by day 24, each in the band of the account's 1st character on its day (pace.json's cb1: dated or between; the killer was at most that level), the four most held (accounts, median day). " +
  "Worn: the median weapon and armour level (shield, helmet, body, legs, boots; empty = 0) at each character's first read in the band where it had fought since the read before — the reads start on day 23, so these are late characters. " +
  `1st at the top: the day the account's 1st character reached the band's top level (10, 25: dated by novice and adept; else read). Skills: the fleet's best level in each at the first read at or after that — read only.`, "");
md(C, ["band", "monsters (totals)", "dated kills by d24", "worn (read)", "1st at the top", "the fleet's skills then", "notes"], PAGE);

// ---- write
mkdirSync(OUT, { recursive: true });
const files = { "pace.json": JSON.stringify(pace), "pace.md": P.join("\n"), "points.md": B.join("\n"), "opening.md": C.join("\n") };
const total = Object.values(files).reduce((s, x) => s + Buffer.byteLength(x), 0);
if (inside(ROOT, OUT) && total > MB3) { console.error(`the tables are ${total} bytes, over 3 MB: write them outside the repository`); process.exit(1); }
for (const [n, x] of Object.entries(files)) writeFileSync(join(OUT, n), x);
console.log(`season:pace — ${READS.length} reads to ${NEWEST.id} (day ${DN}), ${ACCS.length} accounts (${COUNTED.length} counted), ${STATS.size} members' characters; ${((Date.now() - T0) / 1000).toFixed(1)} s`);
console.log(`  ${Object.entries(files).map(([n, x]) => `${n} ${Math.round(Buffer.byteLength(x) / 1024)} KB`).join(", ")}${lag ? `; derive.mjs has not taken ${lag} apart yet` : ""}`);
console.log(`  points: the newest read's sum equals the ladder for ${ACCS.length - mism.length} of ${ACCS.length}${mism.map(([a, s, l]) => `\n    ${a} ${s} vs ${l}: ${why(a, l)}`).join("")}`);
