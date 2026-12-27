// Task 085: the roads — every character's way up, as tables. Offline, plain Node, nothing of src/, no dependency.
//   node scripts/board/roads.mjs [--to <day>/<HHMM>Z] [--no-interp] [--home <dir>] [--season <n>]     (npm run board:roads)
// S10-14: one season's derived reads (the newest by default; scripts/board/season.mjs), its tables in its own folder (season
// 9's logs/board/roads, a later one's logs/board/s<N>/roads); then, but under --to, the leaders' list <home>/leaders.json.
// Reads logs/board/derived/reads/*.json (derive.mjs's files; derive.mjs runs first when the newest whole read of
// reads.jsonl has no file) and the catalog in public/data/. Recomputes everything each run (no cache) and writes
// logs/board/roads/: a CSV a table (UTF-8, a header row), roads.json (the same rows, for a page) and roads.md (the summary
// tables). No clock but the newest read's time: two runs on the same reads give the same bytes. --to cuts the reads after
// that read; --no-interp takes a level's time as the first read at or above it.
// Definitions:
// - Tracks: combat and the eight skills (derive's nine). A level comes from the total XP by derive's curve (atlas xpNeeded).
// - An interval: two consecutive reads of a character (its account's reads). Over 6 h it is a hole: its XP counts, its hours
//   are kept apart (hole_h), nothing is said of where the character stood or what it did.
// - The time a level was reached: interpolated by XP inside the interval that crossed it (--no-interp: that interval's end).
//   res_h: the longer of a row's two crossing intervals (entry, exit), so a row timed across a hole shows. At 50 the XP
//   stops at the cap, so an interpolated 50 is its interval's end (late); an achievement dates the first character's.
// - A row's ends: complete (entered and left inside the reads), open-left (already there at the first read), open-right
//   (still there at the last), open-both. wall_h of an open row is its hours seen so far. A median says its rows and how many
//   are still inside (open-right, open-both) with their hours so far; open rows are never in a median of hours.
// - Active hours in a track: the hours of the non-hole intervals that gained XP in it; an interval with XP in several tracks
//   is split evenly among them, one with none is "none". The kinds: combat = fight; mining, woodcutting, fishing = gather
//   (smelting and planks included); the five crafts = craft (alchemy's herb gathering included). xp_active_h: the row's XP
//   in non-hole intervals ÷ its active hours.
// - Where it stood (034's rule): for combat the monster of the tile at the interval's end, else at its start, else the one
//   kill counter that moved where it was the account's only fighter (derive's f), else "?"; for a skill the resource of that
//   skill or its workshop, at the end, else at the start, else "?". Weighted by the interval's active hours in the track.
// - The character at entry: its state at the first read at or above the level (open-left: the first read). Gear: the nine
//   slots weapon … amulet, an empty one as level 0 (gear_mean); gear_gap = combat level − gear_mean; utility = utility slots
//   filled (0–2); food = a cooked food (a cooking recipe) among the bag's five largest stacks (all derive keeps).
// - Shape (034's rule): an account with a character 12+ combat levels under its top is "fighters and workers", its fighters
//   the characters within 8 levels of the top; else "even", all five fighters. The gear crafts' holder: per craft (wc, gc,
//   jc) the character with the highest level if it leads the account's next by 5+; "one each" = three different holders,
//   "one for two" / "one for three" = one character holds two / three, "spread" = any other case.
// - Checkpoints and milestones before an account's first read: dated by an achievement where one does (novice, adept,
//   grand_master = combat 10, 25, 50 for the first character; points by the achievements' completions, whose points sum to
//   the ladder's), else `before` (no time, no number, no state). The season's day 1: scripts/board/season.mjs.
//   A milestone's number: its rank by time among the account's timed milestones (a `before` one is not counted).
// - Rates a day (accounts.csv): over the account's intervals that end in the span (holes included), by wall days. Counters:
//   task:, favor:, combat_kill: of event monsters (they stop at their objective's total). Food out: cooked food stacks
//   that shrank between two reads (a stack gone counts only when the later bag has under five stacks). hole_h: the hours of
//   the characters' holes, summed over the characters.
// - Thirds (styles.csv): a band's complete rows by wall hours (fast = fewest), the accounts by a watch rate (fast = most);
//   index i of n is in third floor(3i/n). An open row whose hours so far pass the slowest third's edge counts in the slowest
//   third. A third under 8 rows is `thin`. gap_sd = (fast − slow) ÷ the standard deviation of all rows (a share: fast − slow): it ranks,
//   it tests nothing. order.csv's fastest third: by points ÷ season days at the account's last read. bands.csv's third and
//   accounts.csv's third_points / third_cb3 / third_skill (watch rows) say which third a row is in (1 = fast). ours.csv's
//   checkpoint rows: every checkpoint an account has, ours empty where this fleet has not reached it.
// - `me` = 1 marks this fleet (alverus) in every table.
// - The leaders' list (S10-14), leaders.json = { season, built (the newest read), accounts: [{ account, why }] }: the
//   accounts of the fastest third by each watch rate (accounts.csv's third_points, third_cb3, third_skill = 1), the newest
//   read's top 20 by points, and alverus. Rewritten after each run from the season's own reads; a list of the season before
//   stays until the new season has 7 days of reads, and a run of an older season never replaces it. The watch never drops
//   a leader by its cap (watch.mjs).
import { readFileSync, readdirSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { dataDir, homeOf, seasonDates, seasons } from "./season.mjs";

const T0 = Date.now();
const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, "../..");
const BOARD = homeOf(ROOT), S = seasons(join(BOARD, "reads.jsonl")), SN = S.season, SEASON0 = S.day1(SN);
const RD = join(dataDir(BOARD, SN), "derived/reads"), OUT = join(dataDir(BOARD, SN), "roads");
const argv = process.argv.slice(2), TO = argv.includes("--to") ? argv[argv.indexOf("--to") + 1] : null, INTERP = !argv.includes("--no-interp");
if (TO != null && !/^\d{4}-\d{2}-\d{2}\/\d{4}Z$/.test(TO)) { console.error("--to <YYYY-MM-DD>/<HHMM>Z"); process.exit(1); }
const ME = "alverus", H = 3.6e6, DAY = 864e5, MAX_H = 6, THIN = 8;
const SKILLS = ["combat", "mining", "woodcutting", "fishing", "weaponcrafting", "gearcrafting", "jewelrycrafting", "cooking", "alchemy"];
const AB = ["cb", "mi", "wo", "fi", "wc", "gc", "jc", "co", "al"];
const KIND = ["fight", "gather", "gather", "gather", "craft", "craft", "craft", "craft", "craft"], KINDS = ["fight", "gather", "craft", "none"];
const BANDS = [20, 25, 30, 35, 40, 45];
const J = (p) => JSON.parse(readFileSync(p, "utf8"));
const D = (n) => J(join(ROOT, "public/data", `${n}.json`));
const XP = D("atlas").xpNeeded, CUM = [0, 0];
for (let L = 2; L <= 50; L++) CUM[L] = CUM[L - 1] + XP[L - 1];
const lvl = (x) => { let L = 1; while (L < 50 && CUM[L + 1] <= x) L++; return L; };

// ---- the catalog
const maps = new Map(D("maps").map((m) => [m.map_id, m])), evAt = new Map();
for (const e of D("events")) for (const m of e.maps) evAt.set(m.map_id, e.content);
const EVENT_MON = new Set(D("events").filter((e) => e.content.type === "monster").map((e) => e.content.code));
const items = new Map(D("items").map((i) => [i.code, i])), resSkill = new Map(D("resources").map((r) => [r.code, r.skill]));
const ACH = new Map(D("achievements").map((a) => [a.code, a]));
const COOKED = new Set([...items.values()].filter((i) => i.type === "consumable" && i.craft?.skill === "cooking").map((i) => i.code));
const contentOf = (id) => maps.get(id)?.interactions?.content ?? evAt.get(id) ?? null;
const placeCache = new Map();
function placeAt(id, T) {
  const key = id * 9 + T;
  if (placeCache.has(key)) return placeCache.get(key);
  const c = contentOf(id);
  const p = !c ? null : T === 0 ? (c.type === "monster" ? c.code : null)
    : c.type === "resource" ? (resSkill.get(c.code) === SKILLS[T] ? c.code : null) : c.type === "workshop" && c.code === SKILLS[T] ? `${c.code} workshop` : null;
  placeCache.set(key, p);
  return p;
}
const ilv = (c) => (c ? items.get(c)?.level ?? 0 : 0);

// ---- the reads (derive first if the newest whole read has no file)
const whole = (existsSync(join(BOARD, "reads.jsonl")) ? readFileSync(join(BOARD, "reads.jsonl"), "utf8") : "").split("\n").map((l) => { try { return JSON.parse(l); } catch { return null; } })
  .filter((r) => r?.dir && r.accounts === r.picked && !r.stopped && S.of(r.dir) === SN).map((r) => r.dir).sort();
if (whole.length && !existsSync(join(RD, `${whole.at(-1).replace("/", "-")}.json`))) execFileSync(process.execPath, [join(HERE, "derive.mjs"), "--home", BOARD, "--season", String(SN)], { stdio: "inherit" });
const dict = [""], READS = [], ACC = new Map();
for (const f of (existsSync(RD) ? readdirSync(RD) : []).filter((f) => /^\d{4}-\d{2}-\d{2}-\d{4}Z\.json$/.test(f)).sort()) {
  const r = J(join(RD, f));
  if (TO && r.id > TO) break;
  dict.push(...r.dict);
  const ri = READS.push({ id: r.id, t: r.t }) - 1;
  for (const [name, e] of Object.entries(r.acc)) {
    let A = ACC.get(name);
    if (!A) ACC.set(name, (A = { name, rs: [], t: [], p: [], cur: [0, 0], ach: new Map(), k: null, ev: 0, kv: [], chars: new Map() }));
    if (e.p) A.cur = e.p;
    if (e.a) for (let i = 0; i < e.a.length; i += 2) A.ach.set(dict[e.a[i]], e.a[i + 1]);
    if (e.k) {
      A.k ??= new Map();
      for (let i = 0; i < e.k.length; i += 2) {
        const key = dict[e.k[i]], v = e.k[i + 1];
        if (key.startsWith("combat_kill:") && EVENT_MON.has(key.slice(12))) A.ev += v - (A.k.get(key) ?? 0);
        A.k.set(key, v);
      }
    }
    A.rs.push(ri); A.t.push(r.t); A.p.push(A.cur);
    A.kv.push(A.k && [A.k.get("task:") ?? 0, A.k.get("favor:") ?? 0, A.ev]);
    for (const [n, d] of Object.entries(e.c ?? {})) {
      let C = A.chars.get(n);
      if (!C) A.chars.set(n, (C = { name: n, acc: A, j0: A.rs.length - 1, t: [], X: [], m: [], s: [], b: [], f: [], cur: {} }));
      const c = C.cur;
      if (d.X) c.X = d.X;
      if (d.x) c.X = c.X.map((v, i) => v + (d.x[i] ?? 0));
      if (d.m != null) c.m = d.m;
      if (d.s) c.s = d.s.map((i) => dict[i]);
      if (d.b) c.b = d.b.map((x, i) => (i % 2 ? x : dict[x]));
      if (d.f != null) c.f = dict[d.f];
    }
    // a character is taken to be in every read of its account from its first on (derive's and the page's rule)
    for (const C of A.chars.values()) { C.t.push(r.t); C.X.push(C.cur.X); C.m.push(C.cur.m); C.s.push(C.cur.s); C.b.push(C.cur.b); C.f.push(C.cur.f ?? null); C.cur.f = null; }
  }
}
if (!READS.length) { console.error("no derived read"); process.exit(1); }
const NEWEST = READS.at(-1), CHARS = [...ACC.values()].flatMap((A) => [...A.chars.values()]);
for (const C of CHARS) { C.g = [null]; for (let k = 1; k < C.X.length; k++) C.g.push(C.X[k].map((v, i) => v - C.X[k - 1][i])); }

// ---- helpers
const r1 = (x) => (Number.isFinite(x) ? Math.round(x * 10) / 10 : null), r2 = (x) => (Number.isFinite(x) ? Math.round(x * 100) / 100 : null);
const r3 = (x) => (Number.isFinite(x) ? Math.round(x * 1000) / 1000 : null);
const iso = (t) => (t == null ? null : new Date(t).toISOString().slice(0, 16) + "Z");
const dayOf = (t) => (t == null ? null : Math.floor((t - SEASON0) / DAY) + 1);
const sortN = (a) => a.filter((x) => x != null && Number.isFinite(x)).sort((x, y) => x - y);
const quant = (a, q) => { const s = sortN(a); if (!s.length) return null; const i = (s.length - 1) * q, lo = Math.floor(i); return s[lo] + (s[Math.ceil(i)] - s[lo]) * (i - lo); };
const med = (a) => quant(a, 0.5);
const mean = (a) => { const s = a.filter((x) => x != null); return s.length ? s.reduce((x, y) => x + y, 0) / s.length : null; };
const third = (i, n) => Math.floor((3 * i) / n);
const BEFORE = "before";

/** cr[L] for L = 2…50: { k, t, res } (crossed in interval k), BEFORE (at or above L at the first read), undefined (not reached). */
function crossings(C, T) {
  const cr = [], n = C.X.length;
  let L = lvl(C.X[0][T]);
  for (let l = 2; l <= L; l++) cr[l] = BEFORE;
  for (let k = 1; k < n; k++) {
    const x0 = C.X[k - 1][T], x1 = C.X[k][T], ta = C.t[k - 1], tb = C.t[k];
    while (L < 50 && CUM[L + 1] <= x1) { L++; cr[L] = { k, t: INTERP ? ta + ((CUM[L] - x0) / (x1 - x0)) * (tb - ta) : tb, res: (tb - ta) / H }; }
  }
  return cr;
}
/** A character's hours in [s0, s1] over intervals k0…k1: active hours, XP and places in track T; the kinds of all its hours. */
function walk(C, T, s0, s1, k0, k1) {
  const o = { active: 0, xp: 0, xpAll: 0, hole: 0, places: new Map(), kinds: { fight: 0, gather: 0, craft: 0, none: 0 } };
  for (let k = Math.max(1, k0); k <= k1; k++) {
    const ta = C.t[k - 1], tb = C.t[k], dh = (tb - ta) / H, ov = (Math.min(tb, s1) - Math.max(ta, s0)) / H, g = C.g[k];
    if (ov <= 0) continue;
    o.xpAll += (g[T] * ov) / dh;
    if (dh > MAX_H) { o.hole += ov; continue; }
    const G = g.reduce((s, v) => s + (v > 0), 0);
    if (!G) { o.kinds.none += ov; continue; }
    for (let i = 0; i < 9; i++) if (g[i] > 0) o.kinds[KIND[i]] += ov / G;
    if (g[T] > 0) {
      o.active += ov / G; o.xp += (g[T] * ov) / dh;
      const p = placeAt(C.m[k], T) ?? placeAt(C.m[k - 1], T) ?? (T === 0 ? C.f[k] : null) ?? "?";
      o.places.set(p, (o.places.get(p) ?? 0) + ov / G);
    }
  }
  return o;
}
/** The character at its read k. */
function state(C, k) {
  const s = C.s[k], lv = C.X[k].map(lvl), gear = s.slice(0, 9).map(ilv), gm = gear.reduce((a, b) => a + b, 0) / 9, ja = C.j0 + k, b = C.b[k] ?? [];
  let food = 0;
  for (let i = 0; i < b.length; i += 2) if (COOKED.has(b[i])) food = 1;
  return { lv, weapon: s[0] || null, wlv: ilv(s[0]), gm, gap: lv[0] - gm, empty: s.slice(0, 9).filter((c) => !c).length, util: (s[13] ? 1 : 0) + (s[14] ? 1 : 0), food, pts: C.acc.p[ja][1], pos: C.acc.p[ja][0] };
}
const placesTxt = (m, byHours) => [...m].filter(([, h]) => h > 0).sort(byHours ? (x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1) : () => 0)
  .slice(0, byHours ? 3 : undefined).map(([p, h]) => `${p} ${r1(h)}`).join("; ");
const topPlace = (m) => [...m].sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1))[0]?.[0] ?? null;
const endsOf = (enter, leave) => (enter === BEFORE ? (leave ? "open-left" : "open-both") : leave ? "complete" : "open-right");
const OPEN_R = (e) => e === "open-right" || e === "open-both";

// ---- 1, 2: levels and bands
const LEVELS = [], BANDROWS = [];
let worst = 0; // the self-check: a complete row's XP, holes included, is the level's XP (interpolated)
for (const C of CHARS) {
  const n = C.X.length, A = C.acc, me = A.name === ME ? 1 : 0;
  for (let T = 0; T < 9; T++) {
    const cr = crossings(C, T);
    const span = (lo, hi) => {
      const enter = cr[lo], leave = cr[hi];
      if (enter === undefined || leave === BEFORE) return null;
      const s0 = enter === BEFORE ? C.t[0] : enter.t, s1 = leave ? leave.t : C.t[n - 1];
      const k0 = enter === BEFORE ? 1 : enter.k, k1 = leave ? leave.k : n - 1, ke = enter === BEFORE ? 0 : enter.k, kx = leave ? leave.k : n - 1;
      const w = walk(C, T, s0, s1, k0, k1), ends = endsOf(enter, leave);
      if (INTERP && ends === "complete") worst = Math.max(worst, Math.abs(w.xpAll - (CUM[hi] - CUM[lo])));
      return { enter, leave, s0, s1, ke, kx, w, ends, res: Math.max(enter === BEFORE ? 0 : enter.res, leave ? leave.res : 0) || null };
    };
    for (let L = 20; L < 50; L++) {
      const z = span(L, L + 1);
      if (!z) continue;
      const e = state(C, z.ke), wall = (z.s1 - z.s0) / H;
      LEVELS.push({ account: A.name, character: C.name, me, track: SKILLS[T], level: L, ends: z.ends, entered: iso(z.enter === BEFORE ? null : z.enter.t), left: iso(z.leave?.t),
        wall_h: r2(wall), active_h: r2(z.w.active), xp_active_h: z.w.active > 0 ? Math.round(z.w.xp / z.w.active) : null, res_h: r2(z.res), hole_h: r2(z.w.hole),
        where: placesTxt(z.w.places, true), ...Object.fromEntries(AB.map((a, i) => [a, e.lv[i]])), weapon: e.weapon, weapon_lv: e.wlv, gear_mean: r1(e.gm), gear_gap: r1(e.gap),
        empty: e.empty, utility: e.util, food: e.food, points: e.pts, place: e.pos });
    }
    for (const lo of BANDS) {
      const z = span(lo, lo + 5);
      if (!z) continue;
      const e = state(C, z.ke), x = state(C, z.kx), seen = KINDS.reduce((s, k) => s + z.w.kinds[k], 0);
      BANDROWS.push({ account: A.name, character: C.name, me, track: SKILLS[T], band: `${lo}-${lo + 5}`, ends: z.ends, entered: iso(z.enter === BEFORE ? null : z.enter.t), left: iso(z.leave?.t),
        wall_h: r2((z.s1 - z.s0) / H), active_h: r2(z.w.active), hole_h: r2(z.w.hole), res_h: r2(z.res), place: null, of: null, third: null, places: placesTxt(z.w.places, false),
        weapon_in: e.weapon, weapon_in_lv: e.wlv, weapon_out: x.weapon, weapon_out_lv: x.wlv,
        ...Object.fromEntries(KINDS.map((k) => [`sh_${k}`, seen > 0 ? r3(z.w.kinds[k] / seen) : null])),
        _e: e, _top: topPlace(z.w.places) });
    }
  }
}
if (worst > 1) throw new Error(`self-check: a complete row's XP is ${worst} off its level's`);
const byTB = new Map();
for (const b of BANDROWS) { const k = `${b.track} ${b.band}`; (byTB.get(k) ?? byTB.set(k, []).get(k)).push(b); }
for (const rows of byTB.values()) {
  const done = rows.filter((b) => b.ends === "complete").sort((x, y) => x.wall_h - y.wall_h || (x.account + x.character < y.account + y.character ? -1 : 1));
  done.forEach((b, i) => { b.place = i + 1; b.of = done.length; });
}

// ---- the accounts' moments: the fighters, the crafts, the style at an account read
function charsAt(A, ja) { return [...A.chars.values()].filter((C) => C.j0 <= ja).map((C) => ({ C, k: ja - C.j0 })); }
function style(A, ja) {
  const cs = charsAt(A, ja).map((x) => ({ ...x, st: state(x.C, x.k) })), top = Math.max(...cs.map((x) => x.st.lv[0]));
  const fw = cs.some((x) => x.st.lv[0] <= top - 12), fighters = fw ? cs.filter((x) => x.st.lv[0] >= top - 8) : cs;
  const held = [4, 5, 6].map((T) => { const s = [...cs].sort((x, y) => y.st.lv[T] - x.st.lv[T]); return s.length > 1 && s[0].st.lv[T] - s[1].st.lv[T] >= 5 ? s[0].C.name : null; });
  const per = new Map(); for (const h of held) if (h) per.set(h, (per.get(h) ?? 0) + 1);
  const most = Math.max(0, ...per.values());
  const crafts = most === 3 ? "one for three" : most === 2 ? "one for two" : per.size === 3 ? "one each" : "spread";
  return { cs, fighters, shape: fw ? "fighters and workers" : "even", nf: fighters.length, crafts, fgap: med(fighters.map((x) => x.st.gap)), util: mean(fighters.map((x) => x.st.util)) };
}
const firstAt = (A, t) => { const i = A.t.findIndex((x) => x >= t); return i < 0 ? null : i; };
/** Points passing P: the completion (epoch minutes) that took the account's achievement points to P, when they sum to the ladder's. */
function pointsAt(A, P) {
  const done = [...A.ach].map(([c, m]) => [m, ACH.get(c)?.points ?? 0]).sort((x, y) => x[0] - y[0]);
  if (done.reduce((s, x) => s + x[1], 0) !== A.p.at(-1)[1]) return undefined;
  let s = 0;
  for (const [m, p] of done) if ((s += p) >= P) return m * 6e4;
  return null;
}
const DATED = { 10: "novice", 25: "adept", 50: "grand_master" };
/** The k-th character of A to reach combat L: { t, source } | null (not yet). */
function kth(A, crs, L, k) {
  const ts = crs.map((cr) => cr[L]).filter((c) => c !== undefined).map((c) => (c === BEFORE ? -Infinity : c.t)).sort((x, y) => x - y);
  if (ts.length < k) return null;
  const a = k === 1 && DATED[L] && A.ach.get(DATED[L]); // exact, and at 50 the reads' XP stops at the cap
  if (a) return { t: a * 6e4, source: "achievement" };
  return ts[k - 1] > -Infinity ? { t: ts[k - 1], source: "read" } : { t: null, source: BEFORE };
}

// ---- 3, 4: checkpoints, milestones, order
const CHECKS = [], MILES = [];
const CK = [...[35, 40, 45, 50].map((L) => [`top fighter ${L}`, L, 1]), ...[40, 45, 50].map((L) => [`third fighter ${L}`, L, 3]), ...[30, 40, 50, 60, 70, 80].map((P) => [`points ${P}`, P, 0])];
for (const A of ACC.values()) {
  const me = A.name === ME ? 1 : 0, cs = [...A.chars.values()], crs = cs.map((C) => crossings(C, 0)), sk = SKILLS.map((_, T) => cs.map((C) => crossings(C, T)));
  for (const [name, L, k] of CK) {
    let hit;
    if (k) hit = kth(A, crs, L, k);
    else { const t = pointsAt(A, L); hit = t === undefined ? (A.p.some((p) => p[1] >= L) ? (A.p[0][1] >= L ? { t: null, source: BEFORE } : { t: A.t[A.p.findIndex((p) => p[1] >= L)], source: "read" }) : null) : t == null ? null : { t, source: "achievement" }; }
    if (!hit) continue;
    const ja = hit.t != null && hit.t >= A.t[0] ? firstAt(A, hit.t) : null, row = { account: A.name, me, checkpoint: name, time: iso(hit.t), day: dayOf(hit.t), source: hit.source, read: ja == null ? null : READS[A.rs[ja]].id };
    if (ja != null) {
      const s = style(A, ja), lv = s.cs.map((x) => x.st.lv[0]).sort((x, y) => y - x);
      for (let i = 0; i < 5; i++) row[`cb${i + 1}`] = lv[i] ?? null;
      for (let T = 1; T < 9; T++) { const b = [...s.cs].sort((x, y) => y.st.lv[T] - x.st.lv[T] || (x.C.name < y.C.name ? -1 : 1))[0]; row[AB[T]] = b.st.lv[T]; row[`${AB[T]}_by`] = b.C.name; }
      row.points = A.p[ja][1]; row.shape = s.shape;
      row.fighters_weapons = s.fighters.map((x) => `${x.st.weapon ?? "-"} ${x.st.wlv}`).join("; "); row.fighters_gap = r1(s.fgap);
    }
    CHECKS.push(row);
  }
  const ms = [];
  for (const L of [30, 35, 40, 45, 50]) for (const k of [1, 3, 5]) { const h = kth(A, crs, L, k); if (h) ms.push({ milestone: `combat ${L} #${k}`, ...h }); }
  for (let T = 1; T < 9; T++) for (const L of [30, 35, 40, 45, 50]) {
    const ts = sk[T].map((cr) => cr[L]).filter((c) => c !== undefined);
    if (ts.length) ms.push(ts.includes(BEFORE) ? { milestone: `${SKILLS[T]} ${L}`, t: null, source: BEFORE } : { milestone: `${SKILLS[T]} ${L}`, t: Math.min(...ts.map((c) => c.t)), source: "read" });
  }
  for (const [c, m] of A.ach) ms.push({ milestone: `achievement ${c}`, t: m * 6e4, source: "achievement" });
  const timed = ms.filter((m) => m.t != null).sort((x, y) => x.t - y.t || (x.milestone < y.milestone ? -1 : 1));
  timed.forEach((m, i) => { m.number = i + 1; });
  for (const m of ms.sort((x, y) => (x.t ?? -Infinity) - (y.t ?? -Infinity) || (x.milestone < y.milestone ? -1 : 1)))
    MILES.push({ account: A.name, me, milestone: m.milestone, time: iso(m.t), day: dayOf(m.t), source: m.source, number: m.number ?? null });
}
const pace = new Map([...ACC.values()].map((A) => [A.name, A.p.at(-1)[1] / Math.max(1, (A.t.at(-1) - SEASON0) / DAY)]));
const paceOrder = [...pace].sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1)).map((x) => x[0]);
const FAST = new Set(paceOrder.filter((_, i) => third(i, paceOrder.length) === 0));
const ORDER = [];
{
  const by = new Map();
  for (const m of MILES) (by.get(m.milestone) ?? by.set(m.milestone, []).get(m.milestone)).push(m);
  for (const [k, ms] of by) {
    const f = ms.filter((m) => FAST.has(m.account)), part = (a) => ({ n: a.length, before: a.filter((m) => m.source === BEFORE).length, num: r1(med(a.map((m) => m.number))), day: r1(med(a.map((m) => m.day))) });
    const x = part(ms), y = part(f);
    ORDER.push({ milestone: k, accounts: x.n, before: x.before, median_number: x.num, median_day: x.day, fast_accounts: y.n, fast_before: y.before, fast_median_number: y.num, fast_median_day: y.day });
  }
  ORDER.sort((x, y) => (x.median_day ?? 1e9) - (y.median_day ?? 1e9) || (x.milestone < y.milestone ? -1 : 1));
}

// ---- 5: accounts, the whole watch and a season week a row
const ACCROWS = [];
for (const A of ACC.values()) {
  const me = A.name === ME ? 1 : 0, cs = [...A.chars.values()];
  const spans = [["watch", 1, A.t.length - 1]];
  for (let j = 1, w0 = null; j < A.t.length; j++) {
    const w = Math.ceil(dayOf(A.t[j]) / 7);
    if (w !== w0) spans.push([`week ${w}`, j, j]); else spans.at(-1)[2] = j;
    w0 = w;
  }
  for (const [span, ja, jb] of spans) {
    if (jb < ja) continue;
    const days = (A.t[jb] - A.t[ja - 1]) / DAY, s = style(A, jb), xp = Array(9).fill(0), kinds = { fight: 0, gather: 0, craft: 0, none: 0 };
    let hole = 0, raid = 0, food = 0;
    const top3 = [...s.cs].sort((x, y) => y.C.X[y.k][0] - x.C.X[x.k][0] || (x.C.name < y.C.name ? -1 : 1)).slice(0, 3).map((x) => x.C);
    let cb3 = 0;
    for (const C of cs) for (let j = Math.max(ja, C.j0 + 1); j <= jb; j++) {
      const k = j - C.j0, g = C.g[k], dh = (C.t[k] - C.t[k - 1]) / H;
      for (let i = 0; i < 9; i++) xp[i] += g[i];
      if (top3.includes(C)) cb3 += g[0];
      if (contentOf(C.m[k])?.type === "raid") raid++;
      const pb = C.b[k - 1] ?? [], cb = C.b[k] ?? [];
      for (let i = 0; i < pb.length; i += 2) if (COOKED.has(pb[i])) { const q = cb.indexOf(pb[i]); const now = q >= 0 && q % 2 === 0 ? cb[q + 1] : cb.length < 10 ? 0 : null; if (now != null && now < pb[i + 1]) food += pb[i + 1] - now; }
      if (dh > MAX_H) { hole += dh; continue; }
      const G = g.reduce((n, v) => n + (v > 0), 0);
      if (!G) kinds.none += dh; else for (let i = 0; i < 9; i++) if (g[i] > 0) kinds[KIND[i]] += dh / G;
    }
    const seen = KINDS.reduce((n, k) => n + kinds[k], 0);
    const kd = (i) => { let n = 0, d = 0; for (let j = ja; j <= jb; j++) if (A.kv[j] && A.kv[j - 1]) { n += A.kv[j][i] - A.kv[j - 1][i]; d += (A.t[j] - A.t[j - 1]) / DAY; } return d > 0 ? r1(n / d) : null; };
    ACCROWS.push({ account: A.name, me, span, from: READS[A.rs[ja - 1]].id, to: READS[A.rs[jb]].id, days: r2(days), points_gained: A.p[jb][1] - A.p[ja - 1][1], points_day: r2((A.p[jb][1] - A.p[ja - 1][1]) / days), points: A.p[jb][1], place: A.p[jb][0],
      cb3_xp_day: Math.round(cb3 / Math.max(1, top3.length) / days), ...Object.fromEntries(AB.slice(1).map((a, i) => [`${a}_xp_day`, Math.round(xp[i + 1] / days)])),
      skill_xp_day: Math.round(xp.slice(1).reduce((a, b) => a + b, 0) / days),
      ...Object.fromEntries(KINDS.map((k) => [`sh_${k}`, seen > 0 ? r3(kinds[k] / seen) : null])), hole_h: r1(hole),
      tasks_day: kd(0), favors_day: kd(1), events_day: kd(2), raid_reads: raid, food_day: r1(food / days),
      shape: s.shape, fighters: s.nf, crafts: s.crafts, fighters_gap: r1(s.fgap), utility: r2(s.util) });
  }
}
const WATCH = new Map(ACCROWS.filter((r) => r.span === "watch").map((r) => [r.account, r]));

// ---- 6: styles — what the fast thirds have
const num = (v) => (v == null || Number.isNaN(v) ? null : v);
const BAND_FEATURES = [
  ...AB.map((a, i) => [`${a} at entry`, (b) => b._e.lv[i]]), ["weapon level at entry", (b) => b.weapon_in_lv], ["weapon level at exit", (b) => b.weapon_out_lv],
  ["gear_mean at entry", (b) => b._e.gm], ["gear_gap at entry", (b) => b._e.gap], ["empty slots at entry", (b) => b._e.empty], ["utility at entry", (b) => b._e.util],
  ["food at entry", (b) => b._e.food, "share"], ["points at entry", (b) => b._e.pts], ["place at entry", (b) => b._e.pos],
  ...KINDS.map((k) => [`share ${k}`, (b) => b[`sh_${k}`]]), // the track's own share (for combat it is share fight)
  ["share of its own track", (b) => (b.track !== "combat" && b.wall_h - b.hole_h > 0 ? b.active_h / (b.wall_h - b.hole_h) : null)],
  ["hole_h", (b) => b.hole_h], ["account fighters_gap", (b) => WATCH.get(b.account)?.fighters_gap], ["account utility", (b) => WATCH.get(b.account)?.utility],
  ["most used place", (b) => b._top, "cat"], ["weapon at entry", (b) => b.weapon_in, "cat"], ["weapon at exit", (b) => b.weapon_out, "cat"],
  ["account shape", (b) => WATCH.get(b.account)?.shape, "cat"], ["account crafts", (b) => WATCH.get(b.account)?.crafts, "cat"],
];
const ACC_FEATURES = [
  ...KINDS.map((k) => [`share ${k}`, (r) => r[`sh_${k}`]]), ["tasks_day", (r) => r.tasks_day], ["favors_day", (r) => r.favors_day], ["events_day", (r) => r.events_day],
  ["raid_reads", (r) => r.raid_reads], ["food_day", (r) => r.food_day], ["fighters", (r) => r.fighters], ["fighters_gap", (r) => r.fighters_gap], ["utility", (r) => r.utility],
  ["shape", (r) => r.shape, "cat"], ["crafts", (r) => r.crafts, "cat"],
];
const STYLES = [];
function styleRows(outcome, track, band, groups, features, openInSlow) {
  const all = groups.flat(), thin = ["fast", "mid", "slow"].filter((_, i) => groups[i].length < THIN).join(" ");
  for (const [feature, get, kind] of features) {
    if (kind === "cat") {
      const vals = new Map();
      for (const r of all) { const v = get(r); if (v != null) vals.set(v, (vals.get(v) ?? 0) + 1); }
      for (const [v] of [...vals].filter(([, n]) => n >= 3).sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1))) {
        const sh = groups.map((g) => { const h = g.filter((r) => get(r) != null); return [h.length ? h.filter((r) => get(r) === v).length / h.length : null, h.length]; });
        STYLES.push({ outcome, track, band, feature, value: v, fast: r3(sh[0][0]), n_fast: sh[0][1], mid: r3(sh[1][0]), n_mid: sh[1][1], slow: r3(sh[2][0]), n_slow: sh[2][1], open_in_slow: openInSlow, thin,
          fast_minus_slow: sh[0][0] != null && sh[2][0] != null ? r3(sh[0][0] - sh[2][0]) : null, gap_sd: sh[0][0] != null && sh[2][0] != null ? r3(sh[0][0] - sh[2][0]) : null });
      }
      continue;
    }
    const f = (g) => g.map(get).map(num).filter((x) => x != null), agg = kind === "share" ? mean : med, v = groups.map((g) => agg(f(g)));
    const xs = f(all), m = mean(xs), sd = xs.length > 1 ? Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / (xs.length - 1)) : 0, d = v[0] != null && v[2] != null ? v[0] - v[2] : null;
    STYLES.push({ outcome, track, band, feature, value: null, fast: r2(v[0]), n_fast: f(groups[0]).length, mid: r2(v[1]), n_mid: f(groups[1]).length, slow: r2(v[2]), n_slow: f(groups[2]).length, open_in_slow: openInSlow, thin,
      fast_minus_slow: r2(d), gap_sd: d == null ? null : kind === "share" ? r3(d) : sd > 0 ? r3(d / sd) : null });
  }
}
const BANDTHIRDS = new Map(); // "track band" → { groups, edge, fastMed }
for (const T of SKILLS) for (const lo of BANDS) {
  const rows = byTB.get(`${T} ${lo}-${lo + 5}`) ?? [], done = rows.filter((b) => b.ends === "complete").sort((x, y) => x.place - y.place);
  if (done.length < 3) continue;
  const groups = [[], [], []];
  done.forEach((b, i) => groups[third(i, done.length)].push(b));
  const edge = groups[2][0].wall_h, open = rows.filter((b) => OPEN_R(b.ends) && b.wall_h > edge);
  groups[2].push(...open);
  groups.forEach((g, i) => { for (const b of g) b.third = i + 1; });
  BANDTHIRDS.set(`${T} ${lo}-${lo + 5}`, { groups, edge, fastMed: med(groups[0].map((b) => b.wall_h)) });
  styleRows("band wall hours", T, `${lo}-${lo + 5}`, groups, BAND_FEATURES, open.length);
}
const watchRows = [...WATCH.values()];
for (const [outcome, key, col] of [["points a day", (r) => r.points_gained / r.days, "third_points"], ["top three's combat XP a day", (r) => r.cb3_xp_day, "third_cb3"], ["skill XP a day", (r) => r.skill_xp_day, "third_skill"]]) {
  const s = watchRows.filter((r) => r.days > 0).sort((x, y) => key(y) - key(x) || (x.account < y.account ? -1 : 1)), groups = [[], [], []];
  s.forEach((r, i) => { groups[third(i, s.length)].push(r); r[col] = third(i, s.length) + 1; }); // the page's tint (task 085b)
  styleRows(outcome, null, null, groups, ACC_FEATURES, 0);
}

// ---- 7: ours
const OURS = [];
for (const b of BANDROWS.filter((b) => b.me)) {
  const th = BANDTHIRDS.get(`${b.track} ${b.band}`), base = { part: "band", character: b.character, track: b.track, band: b.band, ends: b.ends, wall_h: b.wall_h, place: b.place, of: b.of, fast_median_h: r2(th?.fastMed) };
  for (const [feature, get, kind] of BAND_FEATURES) {
    let fast = null, all = null;
    const pool = th?.groups[0] ?? [], every = byTB.get(`${b.track} ${b.band}`).filter((x) => x.ends === "complete");
    if (kind === "cat") {
      const top = (rs) => { const m = new Map(); for (const r of rs) { const v = get(r); if (v != null) m.set(v, (m.get(v) ?? 0) + 1); } const t = [...m].sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1))[0]; return t ? `${t[0]} ${t[1]}/${rs.length}` : null; };
      fast = top(pool); all = top(every);
    } else { const agg = kind === "share" ? mean : med; fast = r2(agg(pool.map(get).map(num).filter((x) => x != null))); all = r2(agg(every.map(get).map(num).filter((x) => x != null))); }
    const v = get(b);
    OURS.push({ ...base, feature, ours: typeof v === "number" ? r2(v) : v ?? null, fast_third: th ? fast : null, all_complete: all });
  }
}
for (const [name] of CK) {
  const rows = CHECKS.filter((r) => r.checkpoint === name), ours = rows.find((r) => r.me) ?? {}; // the board's median and best quarter even where ours has not reached it
  if (!rows.length) continue;
  for (const [field, good] of [["day", -1], ["points", 1], ...[1, 2, 3, 4, 5].map((i) => [`cb${i}`, 1]), ...AB.slice(1).map((a) => [a, 1]), ["fighters_gap", -1]]) {
    const vs = rows.map((r) => r[field]).filter((x) => x != null);
    OURS.push({ part: "checkpoint", checkpoint: name, feature: field, ours: ours[field] ?? null, board_median: r1(med(vs)), best_quarter: r1(quant(vs, good > 0 ? 0.75 : 0.25)), accounts: vs.length });
  }
}

// ---- write
const TABLES = {
  levels: LEVELS, bands: BANDROWS, checkpoints: CHECKS, milestones: MILES, order: ORDER, accounts: ACCROWS, styles: STYLES, ours: OURS,
};
const colsOf = (rows) => { const c = []; for (const r of rows) for (const k of Object.keys(r)) if (!k.startsWith("_") && !c.includes(k)) c.push(k); return c; };
const cell = (v) => (v == null || (typeof v === "number" && !Number.isFinite(v)) ? "" : typeof v === "number" ? String(v) : /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
mkdirSync(OUT, { recursive: true });
const json = { about: "Task 085 (scripts/board/roads.mjs): the board's reads as roads; the definitions are in roads.mjs's header and scripts/board/README.md.", newest: NEWEST.id, reads: READS.length, interp: INTERP, tables: {} };
const sizes = {};
for (const [name, rows] of Object.entries(TABLES)) {
  const cols = colsOf(rows), csv = [cols.join(","), ...rows.map((r) => cols.map((c) => cell(r[c])).join(","))].join("\n") + "\n";
  writeFileSync(join(OUT, `${name}.csv`), csv);
  json.tables[name] = { cols, rows: rows.map((r) => cols.map((c) => r[c] ?? null)) };
  sizes[name] = [rows.length, csv.length];
}
const js = JSON.stringify(json);
writeFileSync(join(OUT, "roads.json"), js);

// ---- roads.md: the tables of C
const md = [];
const tbl = (head, rows) => { md.push(`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`, ...rows.map((r) => `| ${r.map((x) => (x == null ? "" : String(x).replace(/\|/g, "/"))).join(" | ")} |`), ""); };
md.push(`# The roads — ${READS.length} reads to ${NEWEST.id}, ${ACC.size} accounts, ${CHARS.length} characters (${INTERP ? "interpolated" : "first read at or above"})`, "",
  "Made by `node scripts/board/roads.mjs` (definitions in its header). Hours are wall hours. inside = open-right, entered in the reads and still in the band at its last read (n, median hours so far); all along = open-both, in the band from before the first read to the last. The season's " + seasonDates(join(BOARD, "reads.jsonl"), SN) + ".", "");
md.push("## C.1 A track and band a row", "");
const c1 = [];
for (const T of SKILLS) for (const lo of BANDS) {
  const rows = byTB.get(`${T} ${lo}-${lo + 5}`) ?? [];
  if (!rows.length) continue;
  const done = rows.filter((b) => b.ends === "complete"), open = rows.filter((b) => b.ends === "open-right"), both = rows.filter((b) => b.ends === "open-both"), ours = rows.filter((b) => b.me);
  c1.push([T, `${lo}-${lo + 5}`, done.length, `${open.length}${open.length ? ` (${r1(med(open.map((b) => b.wall_h)))} h)` : ""}`, both.length, r1(sortN(done.map((b) => b.wall_h))[0]), r1(med(done.map((b) => b.wall_h))),
    ours.map((b) => `${b.character} ${r1(b.wall_h)}${b.ends === "complete" ? ` #${b.place}/${b.of}` : ` ${b.ends}`}`).join(", ")]);
}
tbl(["track", "band", "complete", "inside", "all along", "fastest h", "median h", "ours"], c1);
md.push("## C.2 The five features that differ most between the fastest and the slowest third", "",
  "gap = (fast − slow) ÷ the standard deviation of all rows (a share: fast − slow). n = rows in fast / slow. `thin` = a third under 8 rows.", "");
const outcomes = new Map();
for (const s of STYLES) { const k = `${s.outcome}${s.track ? ` — ${s.track} ${s.band}` : ""}`; (outcomes.get(k) ?? outcomes.set(k, []).get(k)).push(s); }
const c2 = [];
for (const [k, ss] of outcomes) {
  const top = ss.filter((s) => s.gap_sd != null).sort((x, y) => Math.abs(y.gap_sd) - Math.abs(x.gap_sd) || (x.feature < y.feature ? -1 : 1)).slice(0, 5);
  for (const s of top) c2.push([k, s.thin || "", `${s.feature}${s.value != null ? ` = ${s.value}` : ""}`, s.fast, s.slow, `${s.n_fast} / ${s.n_slow}${s.open_in_slow ? ` (${s.open_in_slow} open)` : ""}`, s.gap_sd]);
}
tbl(["outcome", "thin", "feature", "fast", "slow", "n", "gap"], c2);
md.push("## C.3 This fleet", "", "### Its bands", "");
tbl(["character", "track", "band", "ends", "wall h", "place", "fast third's median h", "weapon in → out", "most used place"],
  BANDROWS.filter((b) => b.me).map((b) => [b.character, b.track, b.band, b.ends, r1(b.wall_h), b.place ? `${b.place}/${b.of}` : "", r1(BANDTHIRDS.get(`${b.track} ${b.band}`)?.fastMed), `${b.weapon_in ?? "-"} ${b.weapon_in_lv} → ${b.weapon_out ?? "-"} ${b.weapon_out_lv}`, b._top ?? ""]));
md.push("### At each checkpoint (ours / the board's median / its best quarter; accounts with it)", "");
const ck = [];
for (const [name] of CK) {
  const o = OURS.filter((r) => r.part === "checkpoint" && r.checkpoint === name), g = (f) => { const r = o.find((x) => x.feature === f); return r ? `${r.ours ?? "—"} / ${r.board_median ?? "—"} / ${r.best_quarter ?? "—"}` : ""; };
  if (o.length) ck.push([name, o[0].accounts, g("day"), g("points"), g("cb1"), g("cb3"), g("cb5"), g("fighters_gap"), CHECKS.find((r) => r.me && r.checkpoint === name)?.source]);
}
tbl(["checkpoint", "accounts", "day", "points", "cb 1", "cb 3", "cb 5", "fighters' gear_gap", "ours from"], ck);
md.push("## C.4 Thin: complete rows a band has, and the reads at which it would have 24 (8 a third) at today's pace", "");
const c4 = [];
for (const T of SKILLS) for (const lo of BANDS) {
  const done = (byTB.get(`${T} ${lo}-${lo + 5}`) ?? []).filter((b) => b.ends === "complete");
  if (done.length >= 3 * THIN) continue;
  c4.push([T, `${lo}-${lo + 5}`, done.length, done.length ? Math.ceil((READS.length * 3 * THIN) / done.length) : "—"]);
}
tbl(["track", "band", "complete", "reads for 24"], c4);
const accThin = watchRows.length < 3 * THIN ? `under ${3 * THIN}` : "not thin";
md.push(`Account outcomes: ${watchRows.length} accounts, ${accThin} (8 a third needs 24).`, "");
const mdText = md.join("\n");
writeFileSync(join(OUT, "roads.md"), mdText);

// ---- S10-14: the leaders' list (the header's definition)
let leadersTxt = "leaders.json not written (--to)";
if (!TO) {
  const LF = join(BOARD, "leaders.json"), why = new Map(), add = (a, w) => (why.get(a) ?? why.set(a, []).get(a)).push(w);
  for (const [col, w] of [["third_points", "points a day"], ["third_cb3", "the top three's combat XP a day"], ["third_skill", "skill XP a day"]])
    for (const r of watchRows) if (r[col] === 1) add(r.account, `the fastest third by ${w}`);
  [...ACC.values()].filter((A) => A.rs.at(-1) === READS.length - 1 && A.p.at(-1)[1] > 0).sort((x, y) => y.p.at(-1)[1] - x.p.at(-1)[1] || x.p.at(-1)[0] - y.p.at(-1)[0] || (x.name < y.name ? -1 : 1))
    .slice(0, 20).forEach((A) => add(A.name, `the top 20 by points (#${A.p.at(-1)[0]}, ${A.p.at(-1)[1]})`));
  add(ME, "this fleet");
  const place = (a) => { const A = ACC.get(a); return A && A.rs.at(-1) === READS.length - 1 ? A.p.at(-1)[0] || 1e9 : 1e9; };
  const list = { season: SN, built: NEWEST.id, accounts: [...why].sort((x, y) => place(x[0]) - place(y[0]) || (x[0] < y[0] ? -1 : 1)).map(([account, w]) => ({ account, why: w.join("; ") })) };
  let old = null;
  try { old = JSON.parse(readFileSync(LF, "utf8")); } catch { /* none yet, or torn: written */ }
  const days = (NEWEST.t - READS[0].t) / DAY;
  if (!old || old.season === SN || (SN > old.season && days >= 7)) { writeFileSync(LF, JSON.stringify(list, null, 1) + "\n"); leadersTxt = `leaders.json: ${list.accounts.length} accounts (season ${SN}, ${NEWEST.id})`; }
  else leadersTxt = `leaders.json kept: season ${old.season}'s of ${old.built}${SN > old.season ? ` (season ${SN} has ${r1(days)} days of reads, 7 replace it)` : ""}`;
}

const kb = (n) => `${Math.round(n / 1024).toLocaleString("en-US")} KB`;
console.log(`board:roads — ${READS.length} reads (${READS[0].id} → ${NEWEST.id}), ${ACC.size} accounts, ${CHARS.length} characters, ${INTERP ? "interpolated" : "no interpolation"}; ${((Date.now() - T0) / 1000).toFixed(1)} s`);
console.log(`  ${Object.entries(sizes).map(([k, [n, b]]) => `${k} ${n.toLocaleString("en-US")} rows ${kb(b)}`).join(", ")}; roads.json ${kb(js.length)}, roads.md ${kb(mdText.length)}; ${leadersTxt}`);
