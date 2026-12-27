// Task 092: the board's counters as tables — what members' characters did over the season, from the watch's
// /characters/{name}/stats bodies (acc-<account>-char-<name>-stats.json.gz). Offline, plain Node, nothing of src/.
//   node scripts/board/counters.mjs [--home <dir>] [--season <n>]           (npm run board:counters)
// S10-14: one season's reads (the newest by default; scripts/board/season.mjs), its files in its own folder (season 9's
// logs/board/counters, a later one's logs/board/s<N>/counters); a read whose raw folder is gone stays by its file.
// Reads every read folder of logs/board/ that holds counters, each taken apart once into logs/board/counters/reads/
// <day>-<HHMM>Z.json — V 1: { v, id, t (ms), lad [ladder accounts, its members], pick [picked, members picked] (reads.jsonl),
// c: { "<account>/<name>": { m, r, i, a: { code: count } changed since that character's read before (0 = gone),
// d deaths when changed } } }. A read already taken apart is not opened again; a missing or older-format file makes it and
// every later one taken apart again. Then the characters' XP from derive.mjs's files (logs/board/derived/reads/) and the
// catalog (public/data/). Writes logs/board/counters/: a CSV a table, counters.json (tables.<name> = { cols, rows }: totals, crafts, rates) and
// counters.md (the planning chat's tables, at most 60 KB). No clock but the newest read's: two runs give the same bytes.
// Definitions:
// - kinds: monster (monsters_killed), resource (resources_gathered), item (items_crafted: items, not crafting actions),
//   action (action_counts), deaths (code "deaths").
// - A gain: a counter's rise between two reads of a character. A counter that falls (a new season; a character deleted and
//   made again under its name) counts again from 0: its gain is its new value and the row says reset = 1; never negative.
// - A read's day is its folder's UTC day: a day's gain runs from the read before the day's first (or the character's first
//   read with counters) to the day's last read.
// - Season days: from day 1 = SEASON0 to the newest read. Rates are a counter ÷ the season days; seconds an action =
//   the season's seconds ÷ every action counted. Moves = movement + transition; bank = deposit_item + withdraw_item +
//   deposit_gold + withdraw_gold; exchange buys = buy_ge + create_buy_order_ge, sells = sell_ge + fill_buy_order_ge.
// - crafts.csv's decade: the item's level 1–9 … 40–49, 50; a mining or woodcutting craft (bars, planks, alloys, gems, sap)
//   is `refine`. Its skill level: the newest derived read's.
import { readFileSync, readdirSync, writeFileSync, existsSync, mkdirSync, unlinkSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { dataDir, homeOf, seasonDates, seasons } from "./season.mjs";

const T0 = Date.now();
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const BOARD = homeOf(ROOT), S = seasons(join(BOARD, "reads.jsonl")), SN = S.season, SEASON0 = S.day1(SN);
const OUT = join(dataDir(BOARD, SN), "counters"), CR = join(OUT, "reads"), RD = join(dataDir(BOARD, SN), "derived/reads");
const V = 1, DAY = 864e5, H = 3.6e6, TOP = "uaprsf";
const SKILLS = ["combat", "mining", "woodcutting", "fishing", "weaponcrafting", "gearcrafting", "jewelrycrafting", "cooking", "alchemy"];
const AB = ["cb", "mi", "wo", "fi", "wc", "gc", "jc", "co", "al"];
const KINDS = [["m", "monster", "monsters_killed"], ["r", "resource", "resources_gathered"], ["i", "item", "items_crafted"], ["a", "action", "action_counts"]];
const CRAFTS = ["weaponcrafting", "gearcrafting", "jewelrycrafting", "cooking", "alchemy"];
const J = (p) => JSON.parse(readFileSync(p, "utf8"));
const D = (n) => J(join(ROOT, "public/data", `${n}.json`));
const XP = D("atlas").xpNeeded, CUM = [0, 0];
for (let L = 2; L <= 50; L++) CUM[L] = CUM[L - 1] + XP[L - 1];
const lvl = (x) => { let L = 1; while (L < 50 && CUM[L + 1] <= x) L++; return L; };
const by = (f) => (x, y) => { const a = f(x), b = f(y); return a < b ? -1 : a > b ? 1 : 0; };

// ---- the catalog
const items = new Map(D("items").map((i) => [i.code, i])), monsters = new Map(D("monsters").map((m) => [m.code, m]));
const resources = new Map(D("resources").map((r) => [r.code, r]));
const levelOf = (kind, code) => (kind === "monster" ? monsters.get(code)?.level : kind === "resource" ? resources.get(code)?.level : kind === "item" ? items.get(code)?.level : null) ?? null;
const skillOf = (kind, code) => (kind === "monster" ? (monsters.has(code) ? "combat" : null) : kind === "resource" ? resources.get(code)?.skill : kind === "item" ? items.get(code)?.craft?.skill : null) ?? null;

// ---- the raw reads that hold counters, and each one taken apart once
const runs = new Map();
if (existsSync(join(BOARD, "reads.jsonl"))) for (const l of readFileSync(join(BOARD, "reads.jsonl"), "utf8").split("\n")) {
  try { const r = JSON.parse(l); if (r?.dir) runs.set(r.dir, r); } catch { /* a torn line */ }
}
const RAW = [];
for (const d of existsSync(BOARD) ? readdirSync(BOARD).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort() : [])
  for (const h of readdirSync(join(BOARD, d)).filter((h) => /^\d{4}Z$/.test(h)).sort()) {
    const dir = join(BOARD, d, h), files = readdirSync(dir).sort();
    if (S.of(`${d}/${h}`) === SN && files.some((f) => f.endsWith("-stats.json.gz"))) RAW.push({ id: `${d}/${h}`, dir, files });
  }
for (const f of existsSync(CR) ? readdirSync(CR) : []) { // a read whose raw folder is gone, by its file
  const m = f.match(/^(\d{4}-\d{2}-\d{2})-(\d{4}Z)\.json$/);
  if (m && !RAW.some((R) => R.id === `${m[1]}/${m[2]}`)) RAW.push({ id: `${m[1]}/${m[2]}`, dir: null, files: null });
}
RAW.sort((x, y) => (x.id < y.id ? -1 : 1));
if (!RAW.length) { console.log("board:counters — no read holds counters yet"); process.exit(0); }
const fileOf = (id) => join(CR, `${id.replace("/", "-")}.json`);
const tOf = (id) => (runs.get(id)?.start ? Date.parse(runs.get(id).start) : Date.parse(`${id.slice(0, 10)}T${id.slice(11, 13)}:${id.slice(13, 15)}:00Z`));

/** A raw read → its file: every character's counters changed since its read before (`state`, updated). */
function takeApart(R, state) {
  const accs = R.files.map((f) => f.match(/^acc-(.+)-characters\.json\.gz$/)?.[1]).filter(Boolean).sort((a, b) => b.length - a.length);
  const gz = (f) => JSON.parse(gunzipSync(readFileSync(join(R.dir, f))));
  let lad = 0, lm = 0;
  for (const f of R.files.filter((f) => /^leaderboard-\d+\.json\.gz$/.test(f))) for (const x of gz(f).data ?? []) { lad++; if (x.member) lm++; }
  const run = runs.get(R.id), c = {};
  for (const f of R.files.filter((f) => f.endsWith("-stats.json.gz"))) {
    const a = accs.find((a) => f.startsWith(`acc-${a}-char-`)); // longest first: an account whose name holds another's
    if (!a) continue;
    let d;
    try { d = gz(f).data; } catch { continue; }
    if (!d) continue;
    const key = `${decodeURIComponent(a)}/${decodeURIComponent(f.slice(`acc-${a}-char-`.length, -"-stats.json.gz".length))}`;
    const old = state.get(key), e = {}, s = old ?? { m: {}, r: {}, i: {}, a: {}, d: 0 };
    for (const [k, , field] of KINDS) {
      const cur = d[field] ?? {}, ch = {};
      for (const [code, n] of Object.entries(cur)) if (Number.isFinite(n) && n !== (s[k][code] ?? 0)) ch[code] = n;
      for (const code of Object.keys(s[k])) if (!(code in cur)) ch[code] = 0;
      if (Object.keys(ch).length) e[k] = ch;
    }
    if (!old || (d.deaths ?? 0) !== s.d) e.d = d.deaths ?? 0;
    c[key] = e;
    apply(s, e);
    state.set(key, s);
  }
  return { v: V, id: R.id, t: tOf(R.id), lad: [lad, lm], pick: [run?.picked ?? null, run?.members ?? null], c };
}
function apply(s, e) {
  for (const [k] of KINDS) for (const [code, n] of Object.entries(e[k] ?? {})) if (n) s[k][code] = n; else delete s[k][code];
  if (e.d != null) s.d = e.d;
}

mkdirSync(CR, { recursive: true });
const FILES = [], taken = [];
{
  const state = new Map();
  let redo = false;
  for (const R of RAW) {
    let F = null;
    if ((!redo || !R.dir) && existsSync(fileOf(R.id))) try { F = J(fileOf(R.id)); if (F.v !== V) F = null; } catch { F = null; }
    if (F) { for (const [key, e] of Object.entries(F.c)) { const s = state.get(key) ?? { m: {}, r: {}, i: {}, a: {}, d: 0 }; apply(s, e); state.set(key, s); } }
    else { if (!R.dir) throw new Error(`${R.id}: no raw read and no current file`); redo = true; F = takeApart(R, state); writeFileSync(fileOf(R.id), JSON.stringify(F)); taken.push(R.id); }
    FILES.push(F);
  }
  const ids = new Set(RAW.map((R) => fileOf(R.id)));
  for (const f of readdirSync(CR)) if (!ids.has(join(CR, f))) unlinkSync(join(CR, f)); // not a read's file (a .tmp)
}
const NEWEST = FILES.at(-1), DAYS = (NEWEST.t - SEASON0) / DAY;

// ---- the characters' XP at the counters' reads and at the newest derived read (derive.mjs's files)
const ATS = new Set(FILES.map((F) => F.id)), XAT = new Map(), XNOW = new Map(); // id → key → [9 XP]; key → [9 XP]
if (existsSync(RD)) {
  const dict = [""], cur = new Map(), known = new Map(); // account → its characters seen
  for (const f of readdirSync(RD).filter((f) => /^\d{4}-\d{2}-\d{2}-\d{4}Z\.json$/.test(f)).sort()) {
    const r = J(join(RD, f));
    dict.push(...r.dict);
    for (const [acc, e] of Object.entries(r.acc)) {
      const names = known.get(acc) ?? known.set(acc, new Set()).get(acc);
      for (const [n, d] of Object.entries(e.c ?? {})) {
        const key = `${acc}/${n}`;
        if (d.X) cur.set(key, d.X.slice());
        if (d.x) cur.set(key, (cur.get(key) ?? Array(9).fill(0)).map((v, i) => v + (d.x[i] ?? 0)));
        names.add(n);
      }
      if (ATS.has(r.id)) { const m = XAT.get(r.id) ?? XAT.set(r.id, new Map()).get(r.id); for (const n of names) m.set(`${acc}/${n}`, cur.get(`${acc}/${n}`)); }
    }
  }
  for (const [k, x] of cur) XNOW.set(k, x);
}

// ---- the replay: every character's intervals, days, totals and first reads
const CH = new Map(); // key → { acc, name, s (state), s0, first: Map, last (file), iv: [], days: Map, reset }
for (const F of FILES) {
  for (const [key, e] of Object.entries(F.c)) {
    let C = CH.get(key);
    const isNew = !C;
    if (isNew) {
      const i = key.indexOf("/");
      CH.set(key, (C = { key, acc: key.slice(0, i), name: key.slice(i + 1), s: { m: {}, r: {}, i: {}, a: {}, d: 0 }, first: new Map(), last: null, iv: [], days: new Map(), reset: false }));
    }
    const gains = []; // [kind, code, gain, reset]
    for (const [k, kind] of KINDS) for (const [code, n] of Object.entries(e[k] ?? {})) {
      const p = C.s[k][code] ?? 0;
      if (!isNew) gains.push(n < p ? [kind, code, n, 1] : [kind, code, n - p, 0]);
      if (n > 0 && !C.first.has(`${kind}\t${code}`)) C.first.set(`${kind}\t${code}`, F.id);
    }
    if (e.d != null) {
      if (!isNew) gains.push(e.d < C.s.d ? ["deaths", "deaths", e.d, 1] : ["deaths", "deaths", e.d - C.s.d, 0]);
      if (e.d > 0 && !C.first.has("deaths\tdeaths")) C.first.set("deaths\tdeaths", F.id);
    }
    apply(C.s, e);
    if (isNew) C.s0 = JSON.parse(JSON.stringify(C.s));
    else {
      C.iv.push({ from: C.last, to: F, gains });
      const day = F.id.slice(0, 10), dm = C.days.get(day) ?? C.days.set(day, new Map()).get(day);
      for (const [kind, code, g, rs] of gains) {
        const k = `${kind}\t${code}`, v = dm.get(k) ?? [0, 0];
        dm.set(k, [v[0] + g, v[1] | rs]);
        if (rs) C.reset = true;
      }
    }
    C.last = F;
  }
}
// self-check: a character never reset ends at its first counters plus its gains, code by code
for (const C of CH.values()) {
  if (C.reset) continue;
  const sum = JSON.parse(JSON.stringify(C.s0));
  for (const v of C.iv) for (const [kind, code, g] of v.gains) {
    if (kind === "deaths") sum.d += g;
    else { const k = KINDS.find((x) => x[1] === kind)[0]; sum[k][code] = (sum[k][code] ?? 0) + g; }
  }
  for (const [k] of KINDS) for (const code of new Set([...Object.keys(sum[k]), ...Object.keys(C.s[k])]))
    if ((sum[k][code] ?? 0) !== (C.s[k][code] ?? 0)) throw new Error(`self-check: ${C.key} ${k} ${code}: ${sum[k][code]} ≠ ${C.s[k][code]}`);
  if (sum.d !== C.s.d) throw new Error(`self-check: ${C.key} deaths`);
}

// ---- the tables
const r1 = (x) => (Number.isFinite(x) ? Math.round(x * 10) / 10 : null), r2 = (x) => (Number.isFinite(x) ? Math.round(x * 100) / 100 : null);
const r3 = (x) => (Number.isFinite(x) ? Math.round(x * 1000) / 1000 : null);
const CHARS = [...CH.values()].sort(by((C) => `${C.acc}\t${C.name}`));
const KORD = { monster: 0, resource: 1, item: 2, action: 3, deaths: 4 };
const list = (o) => Object.entries(o).filter(([, n]) => n > 0).sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1)).map(([c, n]) => `${c}:${n}`).join(" ");
const T = {};

T.totals = { cols: ["account", "character", "kind", "code", "count", "level", "skill", "first_read"], rows: [] };
for (const C of CHARS) {
  for (const [k, kind] of KINDS) for (const code of Object.keys(C.s[k]).sort())
    T.totals.rows.push([C.acc, C.name, kind, code, C.s[k][code], levelOf(kind, code), skillOf(kind, code), C.first.get(`${kind}\t${code}`) ?? null]);
  T.totals.rows.push([C.acc, C.name, "deaths", "deaths", C.s.d, null, null, C.first.get("deaths\tdeaths") ?? null]);
}

T.days = { cols: ["account", "character", "day", "kind", "code", "gain", "reset"], rows: [] };
for (const C of CHARS) for (const day of [...C.days.keys()].sort())
  for (const [k, [g, rs]] of [...C.days.get(day)].sort(by(([k]) => `${KORD[k.split("\t")[0]]}\t${k}`)))
    if (g > 0 || rs) { const [kind, code] = k.split("\t"); T.days.rows.push([C.acc, C.name, day, kind, code, g, rs]); }

const xpNow = (C, s) => { const x = XNOW.get(C.key); return x ? lvl(x[SKILLS.indexOf(s)]) : null; };
const decade = (it) => (["mining", "woodcutting"].includes(it.craft.skill) ? "refine" : it.level >= 50 ? "50" : it.level < 10 ? "1-9" : `${Math.floor(it.level / 10) * 10}-${Math.floor(it.level / 10) * 10 + 9}`);
T.crafts = { cols: ["account", "character", "skill", "decade", "skill_level", "made", "recipes", "top", "top_made", "top_share", "second", "second_made", "third", "third_made"], rows: [] };
const DEC = ["refine", "1-9", "10-19", "20-29", "30-39", "40-49", "50"];
for (const C of CHARS) {
  const g = new Map();
  for (const [code, n] of Object.entries(C.s.i)) {
    const it = items.get(code);
    const k = it?.craft ? `${it.craft.skill}\t${decade(it)}` : "?\t?";
    (g.get(k) ?? g.set(k, []).get(k)).push([code, n]);
  }
  for (const k of [...g.keys()].sort(by((k) => { const [s, d] = k.split("\t"); return `${String(SKILLS.indexOf(s) + 100)}\t${DEC.indexOf(d) + 10}`; }))) {
    const [skill, dec] = k.split("\t"), xs = g.get(k).sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1)), made = xs.reduce((n, x) => n + x[1], 0);
    T.crafts.rows.push([C.acc, C.name, skill, dec, SKILLS.includes(skill) ? xpNow(C, skill) : null, made, xs.length, xs[0][0], xs[0][1], r3(xs[0][1] / made),
      xs[1]?.[0] ?? null, xs[1]?.[1] ?? null, xs[2]?.[0] ?? null, xs[2]?.[1] ?? null]);
  }
}

const A = (C, ...ks) => ks.reduce((n, k) => n + (C.s.a[k] ?? 0), 0);
const RATE = [ // [column, value, per day?]
  ["fights", (C) => A(C, "fight")], ["gathers", (C) => A(C, "gathering")], ["crafts", (C) => A(C, "crafting")],
  ["made", (C) => Object.values(C.s.i).reduce((n, x) => n + x, 0)], ["recycles", (C) => A(C, "recycling")], ["uses", (C) => A(C, "use")],
  ["rests", (C) => A(C, "rest")], ["moves", (C) => A(C, "movement", "transition")], ["bank", (C) => A(C, "deposit_item", "withdraw_item", "deposit_gold", "withdraw_gold")],
  ["tasks_done", (C) => A(C, "task_completed")], ["tasks_cancelled", (C) => A(C, "task_cancelled")], ["offerings", (C) => A(C, "offering")],
  ["ge_buys", (C) => A(C, "buy_ge", "create_buy_order_ge")], ["ge_sells", (C) => A(C, "sell_ge", "fill_buy_order_ge")],
  ["given", (C) => A(C, "give_item")], ["received", (C) => A(C, "receive_item")], ["raid_fights", (C) => A(C, "raid_fight")], ["deaths", (C) => C.s.d],
];
T.rates = { cols: ["account", "character", "days", "actions", "sec_action", ...RATE.map(([c]) => `${c}_d`), "deaths", "rests_fight", "made_craft", "last_read"], rows: [] };
for (const C of CHARS) {
  const actions = Object.values(C.s.a).reduce((n, x) => n + x, 0), f = A(C, "fight"), cr = A(C, "crafting");
  T.rates.rows.push([C.acc, C.name, r2(DAYS), actions, actions ? r2((DAYS * 86400) / actions) : null, ...RATE.map(([, v]) => r1(v(C) / DAYS)),
    C.s.d, f ? r3(A(C, "rest") / f) : null, cr ? r2(RATE[3][1](C) / cr) : null, C.last.id]);
}

T.intervals = { cols: ["account", "character", "from", "to", "hours", ...AB.map((a) => `xp_${a}`), "fights", "gathers", "crafts", "deaths", "kills", "gathered", "made", "actions", "reset"], rows: [] };
for (const C of CHARS) for (const v of C.iv) {
  const x0 = XAT.get(v.from.id)?.get(C.key), x1 = XAT.get(v.to.id)?.get(C.key), o = { monster: {}, resource: {}, item: {}, action: {} };
  let dd = 0, rs = 0;
  for (const [kind, code, g, r] of v.gains) { if (kind === "deaths") dd = g; else o[kind][code] = g; rs |= r; }
  T.intervals.rows.push([C.acc, C.name, v.from.id, v.to.id, r2((v.to.t - v.from.t) / H), ...AB.map((_, i) => (x0 && x1 ? x1[i] - x0[i] : null)),
    o.action.fight ?? 0, o.action.gathering ?? 0, o.action.crafting ?? 0, dd, list(o.monster), list(o.resource), list(o.item), list(o.action), rs]);
}

// ---- counters.md: who answers, the crafts at 45+, the pace
const md = [];
const med = (xs) => { const s = xs.filter(Number.isFinite).sort((a, b) => a - b); if (!s.length) return null; const m = s.length / 2; return s.length % 2 ? s[Math.floor(m)] : (s[m - 1] + s[m]) / 2; };
const q = (xs, p) => { const s = xs.filter(Number.isFinite).sort((a, b) => a - b); if (!s.length) return null; const i = (s.length - 1) * p, lo = Math.floor(i); return s[lo] + (s[Math.ceil(i)] - s[lo]) * (i - lo); };
const fmt = (x) => (x == null ? "—" : Number.isInteger(x) ? String(x) : String(r2(x)));
const inNewest = CHARS.filter((C) => C.last === NEWEST);
md.push(`# The counters — ${CHARS.length} characters, ${FILES.length} reads with counters (${FILES[0].id} → ${NEWEST.id})`, "",
  "Generated by `scripts/board/counters.mjs` from the watch's raw stats bodies; definitions in its header. Season days: " + r2(DAYS) + ", the season's " + seasonDates(join(BOARD, "reads.jsonl"), SN) + ".", "",
  "## Who answers", "",
  `- The newest read (${NEWEST.id}): ${NEWEST.pick[1] ?? "?"} members among ${NEWEST.pick[0] ?? "?"} picked accounts; ${NEWEST.lad[1]} members among ${NEWEST.lad[0]} accounts on the ladder; ${inNewest.length} characters with counters (${new Set(inNewest.map((C) => C.acc)).size} accounts).`,
  "- The rule: a character's counters answer 200 when its account is `member` on the ladder, 404 otherwise.", "");

const PAST40 = (() => { const s = existsSync(join(ROOT, "docs/state.md")) ? readFileSync(join(ROOT, "docs/state.md"), "utf8") : ""; const i = s.indexOf("**Past 40"); return i < 0 ? "" : s.slice(i, s.indexOf("\n- ", i + 1) < 0 ? undefined : s.indexOf("\n- ", i + 1)).toLowerCase().replace(/\s+/g, " "); })();
const STAGE = existsSync(join(ROOT, "stage.json")) ? readFileSync(join(ROOT, "stage.json"), "utf8") : "";
const npcItems = D("npc_items"), events = D("events"), taskRewards = new Set(D("task_rewards").map((x) => x.code));
const evMon = new Set(events.filter((e) => e.content.type === "monster").map((e) => e.content.code)), evNpc = new Set(events.filter((e) => e.content.type === "npc").map((e) => e.content.code));
const evRes = new Set(events.filter((e) => e.content.type === "resource").map((e) => e.content.code));
/** Where a material comes from: every source the catalog names (a refined one: its raw materials' too). */
function source(code, deep = true) {
  const out = [], it = items.get(code);
  if (it?.craft) {
    if (["mining", "woodcutting"].includes(it.craft.skill)) out.push(`refined (${it.craft.skill} ${it.craft.level}${deep ? ": " + it.craft.items.map((m) => `${m.code}×${m.quantity} ${source(m.code, false)}`).join(", ") : ""})`);
    else out.push(`crafted (${it.craft.skill} ${it.craft.level})`);
  }
  const res = [...resources.values()].filter((r) => r.drops.some((d) => d.code === code)).map((r) => r.code + (evRes.has(r.code) ? " [event]" : ""));
  if (res.length) out.push(`gathered (${res.join(", ")})`);
  const mons = [...monsters.values()].filter((m) => m.drops.some((d) => d.code === code)).map((m) => m.code + (evMon.has(m.code) ? " [event]" : m.type !== "normal" ? ` [${m.type}]` : ""));
  if (mons.length) out.push(`drop (${mons.join(", ")})`);
  for (const n of npcItems.filter((x) => x.code === code && x.buy_price != null))
    out.push(n.currency === "tasks_coin" ? "task coins" : `${evNpc.has(n.npc) ? "event merchant" : "merchant"} (${n.npc}, ${n.currency})`);
  if (taskRewards.has(code)) out.push("task reward");
  return out.length ? out.join("; ") : "?";
}
md.push("## The crafts: characters at 45 or more in the skill", "",
  "A decade a row: the recipes that are the top one (most made in that decade) of a character at 45+ in the skill — characters counted, the median made.", "");
const tops = new Map(); // code → { skill, chars, made: [] }
for (const s of CRAFTS) {
  const cs = CHARS.filter((C) => (xpNow(C, s) ?? 0) >= 45);
  md.push(`### ${s}: ${cs.length} characters at 45+`, "");
  if (!cs.length) { md.push("none", ""); continue; }
  md.push("| decade | top recipes (characters, median made) |", "|---|---|");
  for (const dec of DEC) {
    const rows = T.crafts.rows.filter((r) => r[2] === s && r[3] === dec && cs.some((C) => C.acc === r[0] && C.name === r[1]));
    if (!rows.length) continue;
    const g = new Map();
    for (const r of rows) (g.get(r[7]) ?? g.set(r[7], []).get(r[7])).push(r[8]);
    md.push(`| ${dec} | ${[...g].sort((x, y) => y[1].length - x[1].length || med(y[1]) - med(x[1]) || (x[0] < y[0] ? -1 : 1)).map(([c, ns]) => `${c} ${ns.length}, ${fmt(med(ns))}`).join(" · ")} |`);
    for (const [c, ns] of g) { const t = tops.get(c) ?? tops.set(c, { skill: s, chars: 0, made: [] }).get(c); t.chars += ns.length; t.made.push(...ns); }
  }
  md.push("");
}
md.push("### Their recipes of level 30 and up: the bill and its sources", "", "| recipe | skill, level | characters, median made | bill (material ×quantity: source) | Past 40 | stage.json |", "|---|---|---|---|---|---|");
for (const [c, t] of [...tops].filter(([c]) => (items.get(c)?.level ?? 0) >= 30).sort(by(([c, t]) => `${CRAFTS.indexOf(t.skill)}\t${String(1000 - items.get(c).level).padStart(4, "0")}\t${c}`))) {
  const it = items.get(c);
  md.push(`| ${c} | ${t.skill} ${it.level} | ${t.chars}, ${fmt(med(t.made))} | ${it.craft.items.map((m) => `${m.code}×${m.quantity}: ${source(m.code)}`).join("<br>")} | ` +
    `${PAST40.includes(it.name.toLowerCase()) || PAST40.includes(c) ? "yes" : "no"} | ${STAGE.includes(`"${c}"`) ? "yes" : "no"} |`);
}
md.push("");
const PACE = [ // [label, rates column, lower is better]
  ["seconds an action", "sec_action", true], ["fights a day", "fights_d"], ["gathers a day", "gathers_d"], ["items made a day", "made_d"], ["crafting actions a day", "crafts_d"],
  ["rests a fight", "rests_fight", true], ["deaths", "deaths", true], ["offerings a day", "offerings_d"], ["exchange buys a day", "ge_buys_d"], ["exchange sells a day", "ge_sells_d"],
  ["items given a day", "given_d"], ["items received a day", "received_d"], ["tasks done a day", "tasks_done_d"], ["raid fights a day", "raid_fights_d"],
];
const col = (n) => T.rates.cols.indexOf(n), top5 = T.rates.rows.filter((r) => r[0] === TOP);
md.push(`## The pace: ${T.rates.rows.length} characters with counters, a character a value`, "",
  `Best quarter: the quartile on the better side (lower for seconds, rests and deaths; else higher). ${TOP}'s five: ${top5.map((r) => r[1]).join(", ") || "none"}.`, "",
  "| | members' median | best quarter | " + TOP + "'s five |", "|---|---|---|---|");
for (const [label, c, low] of PACE) { const xs = T.rates.rows.map((r) => r[col(c)]); md.push(`| ${label} | ${fmt(med(xs))} | ${fmt(q(xs, low ? 0.25 : 0.75))} | ${top5.map((r) => fmt(r[col(c)])).join(" · ")} |`); }
md.push("");

// ---- write
const cell = (v) => (v == null ? "" : typeof v === "string" && /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : String(v));
const sizes = {};
for (const [n, t] of Object.entries(T)) { const s = [t.cols, ...t.rows].map((r) => r.map(cell).join(",")).join("\n") + "\n"; writeFileSync(join(OUT, `${n}.csv`), s); sizes[n] = s.length; }
// 092b: the totals, the crafts and the rates; the days and the intervals stay in their CSVs (they grow with every read)
const SMALL = Object.fromEntries(["totals", "crafts", "rates"].map((k) => [k, T[k]]));
writeFileSync(join(OUT, "counters.json"), JSON.stringify({ newest: NEWEST.id, reads: FILES.length, season_days: r2(DAYS), tables: SMALL }));
const mdText = md.join("\n");
if (Buffer.byteLength(mdText) > 60_000) console.log(`counters.md is ${Buffer.byteLength(mdText)} bytes, over 60 KB`);
writeFileSync(join(OUT, "counters.md"), mdText);
const kb = (n) => `${Math.round(n / 1024).toLocaleString("en")} KB`;
console.log(`board:counters — ${FILES.length} reads with counters (${FILES[0].id} → ${NEWEST.id}), ${taken.length} taken apart, ${CHARS.length} characters; ${((Date.now() - T0) / 1000).toFixed(1)} s`);
console.log("  " + Object.entries(T).map(([n, t]) => `${n} ${t.rows.length.toLocaleString("en")} rows ${kb(sizes[n])}`).join(", ") + `; counters.md ${kb(Buffer.byteLength(mdText))}`);
