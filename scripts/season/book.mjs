// Task S10-12: the season book — where the fleets that went fastest stood at each milestone of the first fighter's combat
// (10, 20, 25, 30, 35, 40, 45, 50, the cap), read from the collected data. Offline, plain Node, no dependency, no request;
// logs/ is only read. Nothing is invented: what no read, date or counter says is null with its reason.
//   node scripts/season/pace.mjs; node scripts/season/walls.mjs; node scripts/season/book.mjs [--out <dir>]   (docs/season10)
// S10-15: [--to <YYYY-MM-DD>/<HHMM>Z] [--home <dir>] [--season <n>] as walls.mjs; walls.json and pace.json are read from
// <out>/board, the cut is walls.json's newest (a --to that differs is refused), logs/world and logs/journal beside the home.
// The live book, rebuilt after every read: scripts/board/book.mjs.
// Reads: board/walls.json (what the fighters wore and fought a band, and the cut: no read after its newest), board/pace.json
// (the check of the days), derive.mjs's files to that cut (logs/board/derived/reads, else walls.mjs's TMP), FINAL (S10-04's
// last read: characters, members' counters), logs/world's first snapshot and logs/journal's `level` records (this fleet),
// public/data/. A new season: SEASON0 (scripts/board/season.mjs) and FINAL. Two runs give the same bytes. Writes book.json, book.md.
//
// Definitions
// - A milestone M: the account's first character enters combat M. Its band is the road to it, from the milestone before.
//   The cap: the state at FINAL's read of the accounts with a character at 50; its band is what followed the first 50.
// - The day a level was entered (decimal, day 1.0 = SEASON0): `dated` by novice, adept, grand_master (10, 25, 50); else
//   interpolated by XP between the anchors around it (those dates and the reads): `read` where both are reads at most
//   DAY apart, else `between` (pace.mjs's rule; checked against pace.json to a day, the run fails past it).
// - The state at a milestone: the account's first read at or after the entry, where the read before it is at most DAY older.
//   An account already past M at its first read has no state there.
// - The reference: of the board's accounts (every one the watch read, less ours), the quarter with the lowest mean rank by
//   the days to 30, 40 and 50 (one not reached ranks last). Its shape is roads.mjs's rule (a character 12+ combat levels
//   under the top: fighters and workers, the fighters within 8 of it) at the account's FIRST read, the nearest to its road.
// - `seen`: the same value over the board's OTHER accounts, whose first fighter's entry the watch did read (their shape at that
//   read; under 5 of the shape: both shapes', `both`). They are the slower ones (`seen_entry`: their day). It is given only
//   where the reference's is null or thin, never mixed in. walls.md's crafts at a band's entry are another count: the first
//   entry the watch SAW in the account, often a later fighter's (at 30, in 10 of its 13 accounts another stood past 30).
// - `most`: the reference's own levels at its first reads. A level never falls: at most this at the milestone. `least`: the
//   skill its gathering and crafting achievements closed by the milestone ask (6,000 iron ore: mining 10): at least this.
// - Sources (`src`): read, dated, between, totals (the members' season counters), final (S10-04), ours. thin: n < 5.
// - XP sources of a band: from 25 the walls' rows of the shape's fighters, the three first places of each by XP (at the cap by
//   hours on the tile), `party` the share at a boss with 2+; under 25 the reference members' kills placed by pace.mjs's
//   lowest-first rule. Set: the code worn longest in a band's fights, n = fighters (any of the account's, not the 1st alone).
// - An achievement stands at the first milestone by which half of the accounts had closed it; its day is their median.
//
// book.json (v 1), stable for the core to read
//   { v, about, newest, season0, final, reference: { of, accounts: [{ account, shape, days: { 30, 40, 50 }, first_read, member }] },
//     shapes: { "even" | "fighters and workers": { accounts, fighters: V, gear_crafts: { "one for three": n, … },
//       roles: [ the k-th by combat, 5: { fighter: share, holds: [skill…] } ], holders: { skill: { rank, share, fighter, n } },
//       milestones: [ M, … ] } }, ours: [ M, … ] }
//   M = { id: "10" … "50" | "cap", level, entry: V (day), seen_entry?: V,
//     goals: [ the k-th by combat, 5: { combat: V, skills: { skill: V } } ],   a skill under its holder's role (`roles`)
//     fighter_holds: V of { skill: share of accounts whose best is a fighter's },
//     band: { from, to, days: V, sources: V of [{ code, share, boss? }] (+ party, by), set: V of { slot: [{ code, level, share }] } },
//     tools: V of { skill: { code, level, share } }, achievements: V of [{ code, points, day, share }], points: V }
//   V = { v, q?: [q1, q3], n, src, thin?: true, both?: true, seen?: V } or { v: null, why, least?: V, most?: V, seen?: V }
import { readFileSync, readdirSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { join, dirname, resolve, relative, isAbsolute } from "node:path";
import { fileURLToPath } from "node:url";
import { dataDir, homeOf, seasons } from "../board/season.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../.."), DOCS = join(ROOT, "docs/season10"), FINAL = join(DOCS, "s9");
const argv = process.argv.slice(2), OUT = resolve(argv.includes("--out") ? argv[argv.indexOf("--out") + 1] : DOCS);
const HOME = homeOf(ROOT), S = seasons(join(HOME, "reads.jsonl"), argv.includes("--season") ? process.argv : ["--season", "9"]), SEASON0 = S.day1(S.season);
const inside = (base, p) => { const r = relative(base, p); return !r.startsWith("..") && !isAbsolute(r); };
if (inside(join(ROOT, "logs"), OUT) || inside(HOME, OUT)) { console.error("--out: nothing is written under logs/ or the board's home"); process.exit(1); }
const ME = "alverus", DAY = 864e5, THIN = 5, FW = "fighters and workers", SHAPES = ["even", FW];
const MS = [10, 20, 25, 30, 35, 40, 45, 50], DATED = { 10: "novice", 25: "adept", 50: "grand_master" };
const SKILLS = ["mining", "woodcutting", "fishing", "weaponcrafting", "gearcrafting", "jewelrycrafting", "cooking", "alchemy"];
const GEAR = SKILLS.slice(3, 6), SLOTS = ["weapon", "shield", "helmet", "body_armor", "leg_armor", "boots", "ring1", "ring2", "amulet"];
const J = (p) => JSON.parse(readFileSync(p, "utf8")), D = (n) => J(join(ROOT, "public/data", `${n}.json`));
const csvGz = (n) => { const [h, ...rows] = gunzipSync(readFileSync(join(FINAL, `${n}.csv.gz`))).toString().trim().split("\n").map((l) => l.split(",")); return rows.map((r) => Object.fromEntries(h.map((k, i) => [k, r[i]]))); };
const XP = D("atlas").xpNeeded, CUM = [0, 0];
for (let L = 2; L <= 50; L++) CUM[L] = CUM[L - 1] + XP[L - 1];
const lvl = (x) => { let L = 1; while (L < 50 && CUM[L + 1] <= x) L++; return L; };
const items = new Map(D("items").map((i) => [i.code, i])), monsters = new Map(D("monsters").map((m) => [m.code, m]));
const points = new Map(D("achievements").map((a) => [a.code, a.points]));
const ASKS = new Map(); // achievement → [[skill, level]] its gathering and crafting objectives ask
{
  const from = new Map(); // a gathered item → [skill, the lowest resource level that drops it]
  for (const x of D("resources")) for (const d of x.drops) if (!(from.get(d.code)?.[1] <= x.level)) from.set(d.code, [x.skill, x.level]);
  for (const a of D("achievements")) ASKS.set(a.code, a.objectives.flatMap((o) => { const c = items.get(o.target)?.craft, e = o.type === "gathering" ? from.get(o.target) : o.type === "crafting" && c ? [c.skill, c.level] : null; return e ? [e] : []; }));
}
const walls = J(join(OUT, "board/walls.json")), pace = J(join(OUT, "board/pace.json"));
if (argv.includes("--to") && argv[argv.indexOf("--to") + 1] !== walls.newest) { console.error(`walls.json is cut at ${walls.newest}: walls.mjs --to first`); process.exit(1); }

// ---- helpers
const sday = (t) => (t - SEASON0) / DAY + 1, r1 = (x) => Math.round(x * 10) / 10, r2 = (x) => Math.round(x * 100) / 100;
const quant = (a, q) => { const s = [...a].sort((x, y) => x - y), i = (s.length - 1) * q, lo = Math.floor(i); return s[lo] + (s[Math.ceil(i)] - s[lo]) * (i - lo); };
const med = (a) => quant(a, 0.5), sum = (a) => a.reduce((s, x) => s + x, 0);
const thin = (n) => (n < THIN ? { thin: true } : {});
const val = (xs, src) => { const a = xs.filter((x) => x != null); return a.length ? { v: r1(med(a)), q: [r1(quant(a, 0.25)), r1(quant(a, 0.75))], n: a.length, src, ...thin(a.length) } : null; };
/** The reference's value, else null, why and its bounds; beside it, where it is null or thin, the other accounts'. */
const cell = (v, why, seen, most, least) => ({ ...(v ?? { v: null, why, ...(least && { least }), ...(most && { most }) }), ...((!v || v.thin) && seen && { seen }) });
const tally = (xs) => { const m = new Map(); for (const x of xs) m.set(x, (m.get(x) ?? 0) + 1); return [...m].sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1)); };

// ---- derive's reads to the walls' newest
const ACC = new Map(), last = `${walls.newest.replace("/", "-")}.json`;
{
  const RD = [join(dataDir(HOME, S.season), "derived/reads"), "D:/Temp/s10-walls/derived/reads"].find((d) => existsSync(join(d, last)));
  if (!RD) { console.error(`no derived read ${last}: npm run board:view, or walls.mjs again`); process.exit(1); }
  const dict = [""];
  for (const f of readdirSync(RD).filter((f) => /^\d{4}-\d{2}-\d{2}-\d{4}Z\.json$/.test(f) && f <= last).sort()) {
    const r = J(join(RD, f));
    dict.push(...r.dict);
    for (const [name, e] of Object.entries(r.acc)) {
      const A = ACC.get(name) ?? ACC.set(name, { name, t: [], reads: [], ach: new Map(), cur: new Map() }).get(name);
      for (let i = 0; i < (e.a?.length ?? 0); i += 2) A.ach.set(dict[e.a[i]], e.a[i + 1] * 6e4);
      for (const [n, d] of Object.entries(e.c ?? {})) {
        const C = A.cur.get(n) ?? { X: null, w: null };
        A.cur.set(n, { X: d.X ?? (d.x ? C.X.map((v, i) => v + (d.x[i] ?? 0)) : C.X), w: d.s ? dict[d.s[0]] : C.w });
      }
      A.t.push(r.t); A.reads.push([...A.cur.values()]);
    }
  }
}

// ---- an account's state and its milestones
/** Characters as [combat, …SKILLS] rows → the state: by combat, the fighters, each skill's best and its holder's rank. */
function stateOf(rows) {
  const cs = [...rows].sort((x, y) => y[0] - x[0]), top = cs[0][0], fw = cs.some((c) => c[0] <= top - 12);
  const fighters = fw ? cs.filter((c) => c[0] >= top - 8).length : cs.length;
  const skills = {}, holder = {};
  SKILLS.forEach((s, i) => { skills[s] = Math.max(...cs.map((c) => c[i + 1])); holder[s] = cs.findIndex((c) => c[i + 1] === skills[s]); });
  const lead = GEAR.map((g) => holder[g]), kinds = new Set(lead).size;
  return { combat: cs.map((c) => c[0]), shape: fw ? FW : "even", fighters, skills, holder, crafts: ["one for three", "one for two", "one each"][kinds - 1] };
}
const readState = (A, j) => stateOf(A.reads[j].map((c) => c.X.map(lvl)));
for (const A of ACC.values()) {
  let top = 0;
  const an = [...Object.entries(DATED).filter(([, c]) => A.ach.has(c)).map(([L, c]) => ({ t: A.ach.get(c), x: CUM[L] })),
    ...A.t.map((t, i) => ({ t, x: Math.max(...A.reads[i].map((c) => c.X[0])), read: true }))].sort((p, q) => p.t - q.t);
  for (const a of an) a.x = top = Math.max(top, a.x);
  A.at = Object.fromEntries(MS.map((L) => {
    const i = an.findIndex((a) => a.x >= CUM[L]);
    let t = null, src = null;
    if (A.ach.has(DATED[L])) [t, src] = [A.ach.get(DATED[L]), "dated"];
    else if (i > 0) { const [p, q] = [an[i - 1], an[i]]; t = p.t + ((CUM[L] - p.x) / (q.x - p.x)) * (q.t - p.t); src = p.read && q.read && q.t - p.t <= DAY ? "read" : "between"; }
    const j = t == null ? -1 : A.t.findIndex((x) => x >= t);
    return [L, { t, src, j, state: j > 0 && A.t[j] - A.t[j - 1] <= DAY ? readState(A, j) : null }];
  }));
}
for (const [a, P] of Object.entries(pace.accounts)) for (const L of MS) { // the days against pace.mjs's
  const i = P.cb1.v.findIndex((v) => v >= L), t = ACC.get(a)?.at[L].t;
  if (i >= 0 && t != null && Math.abs(Math.floor(sday(t)) - (i + 1)) > 1) throw new Error(`${a} at ${L}: day ${r1(sday(t))} here, ${i + 1} in pace.json`);
}

/** The level of a skill that an account's achievements closed by t ask. */
const floorOf = (A, s, t) => Math.max(1, ...[...ASKS].filter(([c]) => A.ach.get(c) <= t).flatMap(([, l]) => l.filter(([k]) => k === s).map(([, L]) => L)));
for (const A of ACC.values()) for (const L of MS) for (const s of SKILLS) if (A.at[L].state && floorOf(A, s, A.at[L].t) > A.at[L].state.skills[s]) throw new Error(`${A.name} at ${L}: ${s} ${A.at[L].state.skills[s]} read, under what its achievements ask`);

// ---- the reference
const BOARD = [...ACC.values()].filter((A) => A.name !== ME);
const rank = (L) => { const ts = BOARD.map((A) => A.at[L].t ?? Infinity); return ts.map((t) => 1 + ts.filter((x) => x < t).length); };
const RANKS = [30, 40, 50].map(rank);
const REF = BOARD.map((A, i) => ({ A, r: sum(RANKS.map((r) => r[i])) })).sort((x, y) => x.r - y.r || (x.A.name < y.A.name ? -1 : 1)).slice(0, Math.ceil(BOARD.length / 4)).map((x) => x.A);
const OTHERS = BOARD.filter((A) => !REF.includes(A));
for (const A of REF) A.first = readState(A, 0);

// ---- S10-04's last read: characters, counters
const finalDir = readFileSync(join(FINAL, "README.md"), "utf8").match(/season9-final\/(\d{4}-\d{2}-\d{2})T(\d{2})(\d{2})Z/), FINAL_T = Date.parse(`${finalDir[1]}T${finalDir[2]}:${finalDir[3]}:00Z`);
const finals = new Map(), kills = new Map();
for (const c of csvGz("characters")) (finals.get(c.account) ?? finals.set(c.account, []).get(c.account)).push(c);
{
  const who = new Map([...finals].flatMap(([a, cs]) => cs.map((c) => [c.character, a])));
  for (const c of csvGz("counters")) if (c.kind === "monster") { const k = `${who.get(c.character)}/${c.character}`; (kills.get(k) ?? kills.set(k, []).get(k)).push([c.code, Number(c.count)]); }
}
const finalState = (a) => { const cs = finals.get(a); return cs && stateOf(cs.map((c) => ["combat", ...SKILLS].map((s) => Number(c[`${s}_level`])))); };
const isMember = (a) => [...kills.keys()].some((k) => k.startsWith(`${a}/`));
// pace.mjs's climb and fightXp: a character's kills by monster level, each made while it pays; → [Map code → XP] a milestone's band
const fightXp = (m, pL) => { const g = pL - m.level, pen = g > 10 ? 0 : g > 5 ? 0.7 : 1, mult = m.type === "elite" ? 1.4 : m.type === "boss" ? 2 : 1; return Math.round(((m.level / Math.max(1, pL)) * 20 + m.hp * 0.04) * pen * mult); };
function climb(list) {
  let L = 1, x = 0;
  const band = MS.map(() => new Map());
  for (const [m, n0] of list.filter(([c]) => monsters.has(c)).map(([c, n]) => [monsters.get(c), n]).sort((p, q) => p[0].level - q[0].level || (p[0].code < q[0].code ? -1 : 1))) {
    let n = n0;
    while (n > 0 && L < 50) {
      const per = fightXp(m, L);
      if (per <= 0) break;
      const k = Math.min(n, Math.ceil((CUM[L + 1] - x) / per)), b = band[MS.findIndex((M) => L < M)];
      x += k * per; n -= k; b.set(m.code, (b.get(m.code) ?? 0) + k * per); L = lvl(x);
    }
  }
  return band;
}

// ---- a band's values over the walls' rows, or the counters'
const boss = (c) => (monsters.get(c)?.type === "boss" ? { boss: true } : {});
const topShares = (m, total, n = 5) => [...m].filter(([c]) => c !== "?").sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1)).slice(0, n).map(([c, x]) => ({ code: c, share: r2(x / total), ...boss(c) })).filter((s) => s.share >= 0.03);
function sourcesOf(rows) {
  const m = new Map(), rs = rows.filter((r) => r.xp > 0), total = sum(rs.map((r) => r.xp));
  for (const r of rs) for (const p of r.places.split("; ")) { const [, c, s] = p.match(/^(\S+) (\d+)%$/); m.set(c, (m.get(c) ?? 0) + (r.xp * s) / 100); }
  return rs.length ? { v: topShares(m, total), party: r2(sum(rs.map((r) => r.xp * r.party_share)) / total), n: rs.length, accounts: new Set(rs.map((r) => r.account)).size, src: "read", ...thin(rs.length) } : null;
}
function setOf(rows) {
  const rs = rows.filter((r) => r.fights || r.band === 50);
  if (!rs.length) return null;
  const v = Object.fromEntries(SLOTS.map((s) => [s, tally(rs.map((r) => r.worn[s]?.[0]).filter(Boolean)).slice(0, 3).map(([code, n]) => ({ code, level: items.get(code)?.level ?? null, share: r2(n / rs.length) }))]));
  return { v, n: rs.length, accounts: new Set(rs.map((r) => r.account)).size, src: "read", ...thin(rs.length) };
}
function killsOf(accs, i) {
  const m = new Map(), who = new Set();
  for (const [k, list] of kills) { const a = k.slice(0, k.indexOf("/")); if (!accs.includes(a)) continue; for (const [c, x] of climb(list)[i]) { m.set(c, (m.get(c) ?? 0) + x); who.add(a); } }
  return who.size ? { v: topShares(m, sum([...m.values()])), n: who.size, src: "totals", ...thin(who.size) } : null;
}
const toolLv = (c, s) => (items.get(c)?.type === "weapon" && items.get(c).effects?.some((e) => e.code === `${s}_gathering`) ? items.get(c).level : 0);
/** The best tool of each gathering skill seen in hand in an account's reads to j. */
const toolsOf = (A, j) => Object.fromEntries([...SKILLS.slice(0, 3), "alchemy"].map((s) => [s, [...new Set(A.reads.slice(0, j + 1).flat().map((c) => c.w))].filter((c) => toolLv(c, s)).sort((x, y) => toolLv(y, s) - toolLv(x, s) || (x < y ? -1 : 1))[0]]));
function toolCell(list) {
  const v = Object.fromEntries([...SKILLS.slice(0, 3), "alchemy"].map((s) => [s, tally(list.map((t) => t[s]).filter(Boolean))[0]]).filter(([, t]) => t).map(([s, [code, n]]) => [s, { code, level: items.get(code).level, share: r2(n / list.length) }]));
  return Object.keys(v).length ? { v, n: list.length, src: "read", ...thin(list.length) } : null;
}

// ---- the milestones of a set of accounts
const bandOf = (i) => ({ from: i ? MS[i - 1] : 1, to: MS[i] ?? 50 });
const daysOf = (A, i) => { const a = A.at[MS[i]], b = i ? A.at[MS[i - 1]] : { t: SEASON0, src: "dated" }; return a.t != null && b.t != null ? { d: (a.t - b.t) / DAY, src: [a.src, b.src].includes("between") ? "between" : [a.src, b.src].includes("read") ? "read" : "dated" } : null; };
const worst = (srcs) => ["between", "read", "dated"].find((s) => srcs.includes(s));
const timed = (list, f) => { const xs = list.map(f).filter(Boolean); return xs.length ? val(xs.map((x) => x.d), worst(xs.map((x) => x.src))) : null; };
function milestones(shape) {
  const ref = REF.filter((A) => A.first.shape === shape), S = shapeOf.get(shape), listed = new Set();
  const first = val(ref.map((A) => sday(A.t[0])), "read");
  return [...MS, "cap"].map((M, i) => {
    const cap = M === "cap", { from, to } = bandOf(i);
    const st = cap ? ref.map((A) => finalState(A.name)).filter((s) => s?.combat[0] === 50) : ref.map((A) => A.at[M].state).filter(Boolean);
    const entered = cap ? [] : OTHERS.filter((A) => A.at[M].state), same = entered.filter((A) => A.at[M].state.shape === shape), both = same.length < THIN && entered.length > same.length;
    const others = both ? entered : same, so = others.map((A) => A.at[M].state), src = cap ? "final" : "read", seen = (v) => v && (both ? { ...v, both } : v);
    const why = `the ${ref.length} accounts entered ${M} before their first read (day ${first.v})`;
    const lv = (f, s) => cell(val(st.map(f), src), why, seen(val(so.map(f), "read")), val(ref.map((A) => f(A.first)), "read"),
      s && val(dated.map((A) => floorOf(A, s, A.at[M]?.t)), "dated"));
    const holds = (l, src) => (l.length ? { v: Object.fromEntries(SKILLS.map((s) => [s, r2(l.filter((x) => x.holder[s] < x.fighters).length / l.length)])), n: l.length, src, ...thin(l.length) } : null);
    const rows = walls.rows.filter((r) => !r.me && r.band === (cap ? 50 : from)), mine = rows.filter((r) => ref.some((A) => A.name === r.account)), theirs = rows.filter((r) => r.shape === shape && OTHERS.some((A) => A.name === r.account));
    const low = !cap && from < 25, noSet = low ? "nobody's first fighter was read under 25: the watch began on day 23" : "no fighter of the reference was read in the band";
    const closed = (A, c) => A.ach.has(c) && (cap || (A.at[M].t != null && A.ach.get(c) <= A.at[M].t)), dated = cap ? ref : ref.filter((A) => A.at[M].t != null);
    const ach = [...points.keys()].filter((c) => !listed.has(c) && dated.length && dated.filter((A) => closed(A, c)).length * 2 >= dated.length);
    for (const c of ach) listed.add(c);
    return {
      id: String(M), level: to, entry: cap ? { v: r1(sday(FINAL_T)), n: st.length, src: "final" } : timed(ref, (A) => (A.at[M].t == null ? null : { d: sday(A.at[M].t), src: A.at[M].src })),
      ...(others.length && { seen_entry: seen(val(others.map((A) => sday(A.at[M].t)), "read")) }),
      goals: S.roles.map((r, k) => ({ combat: lv((s) => s.combat[k] ?? null), skills: Object.fromEntries(r.holds.map((s) => [s, lv((x) => x.skills[s], s)])) })),
      fighter_holds: cell(holds(st, src), why, seen(holds(so, "read"))),
      band: { from: cap ? 50 : from, to, days: cap ? { v: null, why: "the cap has no end" } : timed(ref, (A) => daysOf(A, i)),
        sources: cell(low ? killsOf(ref.map((A) => A.name), i) : sourcesOf(mine) && { ...sourcesOf(mine), ...(cap && { by: "hours" }) }, "no member's kills, no fighter read in the band", low ? null : sourcesOf(theirs)),
        set: cell(low ? null : setOf(mine), noSet, low ? null : setOf(theirs)) },
      tools: cell(toolCell(cap ? ref.map((A) => toolsOf(A, A.t.length - 1)) : ref.filter((A) => A.at[M].state).map((A) => toolsOf(A, A.at[M].j))), why, seen(toolCell(others.map((A) => toolsOf(A, A.at[M].j))))),
      achievements: { v: ach.map((c) => { const h = ref.filter((A) => A.ach.has(c)); return { code: c, points: points.get(c), day: r1(med(h.map((A) => sday(A.ach.get(c))))), share: r2(dated.filter((A) => closed(A, c)).length / dated.length) }; }).sort((x, y) => x.day - y.day || (x.code < y.code ? -1 : 1)), n: dated.length, src: "dated", ...thin(dated.length) },
      points: val(dated.map((A) => sum([...points].filter(([c]) => closed(A, c)).map(([, p]) => p))), "dated"),
    };
  });
}
// a shape's roles: each skill under the combat rank that held it in the most accounts at their first read (ties: the lower in
// combat); the three gear crafts counted together where most accounts had them on one character. `share` says how weak it is.
const shapeOf = new Map(SHAPES.map((shape) => {
  const st = REF.filter((A) => A.first.shape === shape).map((A) => A.first), holders = {}, one = st.filter((x) => x.crafts === "one for three");
  for (const s of SKILLS) { const from = GEAR.includes(s) && one.length * 2 > st.length ? one : st, [rank, n] = tally(from.map((x) => x.holder[s])).sort((x, y) => y[1] - x[1] || y[0] - x[0])[0]; holders[s] = { rank: rank + 1, share: r2(n / st.length), fighter: r2(st.filter((x) => x.holder[s] < x.fighters).length / st.length), n: st.length }; }
  return [shape, { accounts: st.length, fighters: val(st.map((x) => x.fighters), "read"), gear_crafts: Object.fromEntries(tally(st.map((x) => x.crafts))), holders,
    roles: [0, 1, 2, 3, 4].map((k) => ({ fighter: r2(st.filter((x) => k < x.fighters).length / st.length), holds: SKILLS.filter((s) => holders[s].rank === k + 1) })) }];
}));

// ---- this fleet: the first World's levels, then the journal's `level` records
function ours() {
  const A = ACC.get(ME), W = join(dirname(HOME), "world"), w = J(join(W, readdirSync(W).sort()[0])), T0 = Date.parse(w.t), LANES = ["combat", ...SKILLS];
  const now = new Map(Object.values(w.world.characters).map((c) => [c.name, LANES.map((s) => (s === "combat" ? c.level : c[`${s}_level`]))])), at = {};
  for (const f of readdirSync(join(dirname(HOME), "journal")).sort()) for (const l of readFileSync(join(dirname(HOME), "journal", f), "utf8").split("\n")) {
    if (!l.includes('"k":"level"')) continue;
    const r = JSON.parse(l), t = Date.parse(r.t);
    if (t <= T0) continue;
    now.get(r.who)[LANES.indexOf(r.skill)] = r.lv;
    for (const M of MS) if (r.skill === "combat" && r.lv >= M && M > 25 && !at[M]) at[M] = { t, who: r.who, state: stateOf([...now.values()]) };
  }
  const t = (i) => (i < 0 ? SEASON0 : MS[i] <= 25 ? A.at[MS[i]].t : A.ach.get(DATED[MS[i]]) ?? at[MS[i]]?.t ?? null), V = (v, src = "ours") => (v == null ? { v: null, why: "before this fleet's journal (day 22)" } : { v, n: 1, src });
  return [...MS, "cap"].map((M, i) => {
    const cap = M === "cap", s = cap ? finalState(ME) : at[M]?.state, tM = cap ? FINAL_T : t(i), rows = walls.rows.filter((r) => r.me && r.band === (cap ? 50 : bandOf(i).from)), src = cap ? "final" : "ours";
    const one = (x) => { if (!x) return { v: null, why: "no fighter of ours was read in the band" }; const { thin: _, ...y } = x; return y; };
    return { id: String(M), level: cap ? 50 : M, entry: V(tM && r1(sday(tM)), cap ? "final" : M <= 25 ? A.at[M].src : "ours"), goals: { combat: V(s?.combat, src), skills: V(s?.skills, src), holder: V(s && Object.fromEntries(SKILLS.map((k) => [k, s.holder[k] + 1])), src) },
      band: { ...bandOf(i), days: V(cap || tM == null || t(i - 1) == null ? null : r1((tM - t(i - 1)) / DAY)), sources: one(sourcesOf(rows)), set: one(setOf(rows)) },
      points: V(tM && sum([...points].filter(([c]) => (A.ach.get(c) ?? Infinity) <= tM).map(([, p]) => p)), "dated") };
  });
}

// ---- the files
const book = { v: 1, about: "S10-12: the season book (scripts/season/book.mjs; the shape and the definitions are in its header)", newest: walls.newest, season0: new Date(SEASON0).toISOString().slice(0, 10), final: new Date(FINAL_T).toISOString(),
  reference: { of: BOARD.length, accounts: REF.map((A) => ({ account: A.name, shape: A.first.shape, days: Object.fromEntries([30, 40, 50].map((L) => [L, A.at[L].t && r1(sday(A.at[L].t))])), first_read: r1(sday(A.t[0])), member: isMember(A.name) })) },
  shapes: Object.fromEntries(SHAPES.map((s) => [s, { ...shapeOf.get(s), milestones: milestones(s) }])), ours: ours() };

const num = (c, f = (x) => x) => (c?.v != null ? `${f(c.v)}${c.thin ? "†" : ""}` : c?.seen ? `(${f(c.seen.v)}${c.seen.thin ? "†" : ""})` : "—");
const bound = (cs) => (cs.some((c) => c.least?.v > 1) ? ` ≥${cs.map((c) => c.least.v).join("/")}` : "") + (cs.some((c) => c.most) ? ` ≤${cs.map((c) => c.most?.v ?? "—").join("/")}` : "");
const skillsTxt = (m, names) => { const cs = names.map((s) => m.goals.find((g) => g.skills[s]).skills[s]); return `${cs.map((c) => num(c)).join("/")}${bound(cs)}`; };
const setTxt = (v) => SLOTS.filter((s) => s !== "ring2" && v[s][0]).map((s) => `${v[s][0].code} ${v[s][0].level}`).join(", ");
const srcTxt = (v) => v.slice(0, 3).map((s) => `${s.code} ${Math.round(s.share * 100)}%`).join(", ");
const near = (c) => (c.v == null ? c.seen : c);
const mark = (c, f) => (near(c) ? (c.v == null ? `(${f(c.seen.v)}${c.seen.thin ? "†" : ""})` : `${f(c.v)}${c.thin ? "†" : ""}`) : "—");
const day = (c) => (c?.v == null ? "—" : `${c.v}${c.src === "between" ? "~" : ""}${c.thin ? "†" : ""}`);
const row = (cs) => `| ${cs.join(" | ")} |`;
const md = ["# The season book (S10-12)", "",
  `Made by \`scripts/season/book.mjs\` (definitions and \`book.json\`'s shape: its header) from the board's reads to ${book.newest}. A milestone: the fleet's first fighter enters that combat level. The reference: the fastest quarter, ${REF.length} of ${BOARD.length} accounts by the days to 30, 40 and 50. ` +
  "Plain: the reference's median. **(In brackets): the reference was not read there — it passed 40 before the watch — and the number is the median of other, slower accounts whose first fighter's entry was read.** `≤`: the reference's own levels at its first reads, days 23–25: at most this at the milestone; `≥`: the skill its achievements closed by then ask. `~` interpolated between a dated level and the first read. `†` under 5. `—` not known. An achievement: the median day of all that closed it.", ""];
for (const s of SHAPES) {
  const b = book.shapes[s], ref = book.reference.accounts.filter((a) => a.shape === s);
  md.push(`## ${s[0].toUpperCase()}${s.slice(1)} (${ref.length} accounts)`, "", `${ref.map((a) => `${a.account} ${a.days[30]}/${a.days[40]}/${a.days[50] ?? "—"}`).join(", ")} (days to 30/40/50). Fighters: ${b.fighters.v}. One character for how many of the three gear crafts: ${Object.entries(b.gear_crafts).map(([k, n]) => `${k} in ${n}`).join(", ")}. Held by a fighter at the first read: ${SKILLS.map((k) => `${k} ${Math.round(b.holders[k].fighter * 100)}%`).join(", ")}.`, "",
    row(["to", "day (the band's days)", "combat 1st … 5th", "weapon/gear/jewelry", "mining/wood/fishing", "cooking/alchemy", "XP on the road to it", "the set on it", "points", "achievements new by then (day)"]), row(Array(10).fill("---")),
    ...b.milestones.map((m) => row([m.id, `${day(m.entry)} (${day(m.band.days)})${m.seen_entry && m.goals[0].combat.v == null ? ` (${m.seen_entry.v})` : ""}`, `${m.goals.map((g) => num(g.combat)).join("/")}`, skillsTxt(m, GEAR), skillsTxt(m, SKILLS.slice(0, 3)), skillsTxt(m, SKILLS.slice(6)), mark(m.band.sources, srcTxt), mark(m.band.set, setTxt), num(m.points), m.achievements.v.slice(0, 10).map((a) => `${a.code} ${Math.round(a.day)}`).join(", ") + (m.achievements.v.length > 10 ? `, ${m.achievements.v.length - 10} more` : "") || "—"])), "");
}
md.push("## This fleet (alverus), apart", "", "Its journal from day 22, its achievements before. Faster (−) or slower (+): its band's days less the reference's.", "", row(["to", "day", "the band's days", "against even / fighters and workers", "combat", "weapon/gear/jewelry", "mining/wood/fishing", "cooking/alchemy", "XP on the road to it", "points"]), row(Array(10).fill("---")),
  ...book.ours.map((m, i) => { const vs = SHAPES.map((s) => { const r = book.shapes[s].milestones[i].band.days.v; return m.band.days.v == null || r == null ? "—" : `${m.band.days.v > r ? "+" : ""}${r1(m.band.days.v - r)}`; }), k = m.goals.skills.v; return row([m.id, day(m.entry), day(m.band.days), vs.join(" / "), m.goals.combat.v?.join("/") ?? "—", ...[GEAR, SKILLS.slice(0, 3), SKILLS.slice(6)].map((n) => (k ? n.map((s) => k[s]).join("/") : "—")), mark(m.band.sources, srcTxt), num(m.points)]); }), "");
const files = { "book.json": `${JSON.stringify(book)}\n`, "book.md": md.join("\n") }, size = sum(Object.values(files).map((x) => Buffer.byteLength(x)));
if (size > 1e6) { console.error(`the files are ${size} bytes, over 1 MB`); process.exit(1); }
mkdirSync(OUT, { recursive: true });
for (const [n, x] of Object.entries(files)) writeFileSync(join(OUT, n), x);
console.error(`book: to ${walls.newest}, ${REF.length} of ${BOARD.length} accounts, ${size} bytes → ${OUT}`);
