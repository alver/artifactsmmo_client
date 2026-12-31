// node --import tsx scripts/season/day0.mts [--world <file>] [--days N] [--shape <name>] [--core <name>] [--w <n>] [--ahead <L>] [--shift] [--stage <file>] [--base <dir>] [--out <dir>] [--json] [--report]
//
// S10-05 (docs/season10/README.md): a season's first minute played forward by the outlook's road (src/plan/planner/road.ts
// `road`, the code as it is) in three fleet shapes, beside the board's pace and opening (docs/season10/board/).
// - The day-0 World: the snapshot's (`--world`, the newest logs/world/<day>.json by default) catalog-side parts kept
//   (achievements, maps, the account), everything of play reset (ASSUMED below, printed with their sources).
// - Shapes: `defaults` (config.ts DEFAULTS.roles), `today` (the snapshot config's roles), `even` (all five fighters). A shape
//   whose roles equal an earlier one's is that World again, not played twice (the road is exact).
// - `--shape <name>`: plays that shape `--days` days (28) at below-normal priority, at most BUDGET_MIN minutes (a run cut there
//   says so), and writes `<out>/<shape>.json` (its road lines, every step, the levels' changes, the bank's codes and gold a
//   day) and `<out>/<shape>-last.json`, the World of its last decision (of a run that throws: the World it stopped on).
//   `--json` prints the road's lines as they come. S10-07: `--core` names the core that decides (road.ts CORES; s9 by default),
//   and the run's line ends with the sha256 of its day lines (the `day` lines of `--json`, one a line, each ending \n).
//   S10-08: `--w <n>` plays s10 at the book's weight W = n (src/plan/s10/book.ts); a step's `serves` is recorded, and for s10
//   the run's line and its JSON (`none`) give each hero's hours a day of steps serving no goal (`none:<cause>`, P5).
//   S10-10: `--shift` starts the day-0 World an hour later (its `now` and the cooldowns + 1 h): a second run of the same World
//   that differs (the road is exact), W's plateau. S10-11: `--ahead <L>` plays s10 at the book's look-ahead L = n (with `--w`).
// - S10-16: `--stage <file>` plays the day-0 World with a stage file, read as the service reads stage.json (stage.ts parseStages,
//   then into the World as state/planner.ts worldOf and into the config as configOf: withPriorities); what the parser leaves out
//   is printed and the run fails. The report then goes to docs/season10/opening/ (day0.md, day0.json), with its C table: the base
//   and the file side by side, beside the board and S10-05's record (own/day0.*, only read). `--base <dir>`: the runs with no
//   stage, played there first where a shape's is missing (`<dir>/<shape>.json`) and reported beside the file's.
// - No `--shape`: one child a distinct shape, in parallel, then the report. `--report`: the report alone, from `<out>`.
// - The report: docs/season10/own/day0.json (each run's day lines, made, picks, completions, stalls) and day0.md (its
//   tables); day0.md's part below HAND is kept as written (the stalls' classes, what the model cannot say).
// - Steps are watched without touching src/: a loader hook gives road.ts a `forward` that calls the real one with the
//   road's callbacks and this script's (globalThis.__day0), and the road's core. Imports src/ as scripts/outlook.mts does: no request, no
//   storage, nothing written under logs/ (`--out` defaults to the temp dir; it must be outside the repository).

import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { registerHooks } from "node:module";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { heavy } from "../work/heavy.mjs";
import type { AccountAchievement, Character } from "../../src/types/api";
import type { RoadLine } from "../../src/plan/planner/road";
import type { RoleConfig, Step, World } from "../../src/plan/planner/types";
import type { PlanView } from "../../src/plan/planner/view";

(globalThis as { localStorage?: unknown }).localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 };
(globalThis as { fetch: unknown }).fetch = () => Promise.reject(new Error("day0 makes no request"));

const DAY = 864e5, HOUR = 36e5, BUDGET_MIN = 90;
const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const arg = (name: string): string | undefined => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : undefined; };
const OUT = path.resolve(arg("out") ?? path.join(os.tmpdir(), "day0"));
const BASE = arg("base") ? path.resolve(arg("base")!) : undefined;
for (const [flag, dir] of [["out", OUT], ["base", BASE]] as const) {
  const rel = dir ? path.relative(ROOT, dir) : "..";
  if (!rel.startsWith("..") && !path.isAbsolute(rel)) { console.error(`--${flag} ${dir} is inside the repository`); process.exit(1); }
}
const STAGE = arg("stage") ? path.resolve(arg("stage")!) : undefined;
if (!process.argv.includes("--report")) await heavy("day0.mts"); // W-01: one heavy run at a time (its shapes' children run under it)
const DAYS = Number(arg("days") ?? 28);
const SHAPE = arg("shape");
const CORE = arg("core") ?? "s9";
const W = arg("w");
const AHEAD = arg("ahead");
const SHIFT = process.argv.includes("--shift") ? HOUR : 0;
const DOCS = path.join(ROOT, STAGE ? "docs/season10/opening" : "docs/season10/own");
const HAND = "<!-- by hand below: day0.mts keeps everything after this line -->";

// the watch on road.ts's forward (see the header): registered before road.ts is imported
const FWD = new URL("../../src/plan/planner/forward.ts", import.meta.url).href;
const WRAP = `import * as real from ${JSON.stringify(FWD)}; export * from ${JSON.stringify(FWD)};
export function forward(w, u, d, e, s, k, core) { const h = globalThis.__day0;
  return real.forward(w, u, (a, b) => { h?.decide(a, b); d?.(a, b); }, (a, b, c) => { e?.(a, b, c); h?.end(a, b, c); }, s, k, core); }`;
registerHooks({ resolve: (s, c, next) => (s === "./forward" && c.parentURL?.includes("/planner/road.ts") ? { url: "data:text/javascript," + encodeURIComponent(WRAP), shortCircuit: true } : next(s, c)) });

const { setDataReader } = await import("../../src/catalog/load");
const { loadCatalog, item, resource } = await import("../../src/catalog");
const { road, LEVEL_KEYS, coreOf, CORES } = await import("../../src/plan/planner/road");
const { DEFAULTS } = await import("../../src/plan/planner/config");
const { parseStages, withPriorities } = await import("../../src/plan/planner/stage");
const { levelOf } = await import("../../src/plan/planner/cost");
const { isDone } = await import("../../src/plan/planner/targets");
const { planChanges, planView } = await import("../../src/plan/planner/view");
const { SEASON0 } = (await import(new URL("../board/season.mjs", import.meta.url).href)) as { SEASON0: number };
setDataReader(async (name) => JSON.parse(readFileSync(path.join(ROOT, `public/data/${name}.json`), "utf8")));
await loadCatalog();

// ── the day-0 World ─────────────────────────────────────────────────────────────────────────────────────────────────────
const file = arg("world") ?? path.join(ROOT, "logs/world", readdirSync(path.join(ROOT, "logs/world")).filter((f) => /^\d{4}-\d\d-\d\d\.json$/.test(f)).sort().pop()!);
const snap = JSON.parse(readFileSync(file, "utf8")) as { world: World; bankDetails?: { slots: number; expansions: number } };
const spawnMap = (JSON.parse(readFileSync(path.join(ROOT, "public/data/maps.json"), "utf8")) as { map_id: number; x: number; y: number; layer: string }[]).find((m) => m.x === 0 && m.y === 0 && m.layer === "overworld");
const bd = snap.bankDetails;
const START_SLOTS = bd ? bd.slots - 20 * bd.expansions : 50;
const ASSUMED: [string, string][] = [
  [`now ${new Date(SEASON0 + SHIFT).toISOString().slice(0, 16)}Z`, `scripts/board/season.mjs SEASON0 (day 1 = 10-31)${SHIFT ? ", + 1 h (--shift)" : ""}`],
  ["combat and every skill 1, XP 0, max_xp 150", "the atlas's xpNeeded[1]"],
  ["max HP 120 (115 + 5 a level), HP full", "forward.ts's level-up rule; scripts/harness/fake.mts newCharacter"],
  ["nothing worn", "assumed: domain-rules.md and openapi.json say nothing; the catalog's wooden_stick (not craftable, not tradeable, \"a start for budding adventurers\") hints it is the starting weapon"],
  ["inventory empty, 20 slots, 100 items", "the snapshot: inventory_max_items less the bag = 98 + 2 a level on all five (level 1: 100); fake.mts guesses the same"],
  ["0 gold on each character and in the bank", "assumed"],
  [`the bank empty, ${START_SLOTS} slots`, bd ? `the snapshot's bankDetails: ${bd.slots} slots after ${bd.expansions} expansions of 20 (docs/game-actions.md)` : "assumed"],
  ["base stats 0, initiative 100, threat 0, no effects; speed as the snapshot", "src/sim/stats.ts BASE_INITIATIVE (task 025); the rest assumed"],
  [`at (0,0) in the overworld, map ${spawnMap?.map_id} (${(spawnMap as { name?: string } | undefined)?.name ?? "?"})`, "public/data/maps.json"],
  [`every achievement at 0, none completed; no task, coins, events, stocks, runes, bags, step in flight, measured costs or blocks; ${STAGE ? `the stage file ${path.relative(ROOT, STAGE).replace(/\\/g, "/")} (--stage)` : "stages [], no priorities"}`, "the task"],
  ["config: DEFAULTS with the shape's roles", "src/plan/planner/config.ts"],
];
const STATS = ["haste", "critical_strike", "wisdom", "prospecting", "threat", "dmg", ...["attack", "dmg", "res"].flatMap((p) => ["fire", "earth", "water", "air"].map((e) => `${p}_${e}`))];
function fresh(c: Character): Character {
  const ch: Record<string, unknown> = { ...c };
  for (const k of Object.keys(ch)) {
    if (/_slot$/.test(k)) ch[k] = "";
    else if (/_slot_quantity$/.test(k)) ch[k] = 0;
    else if (/_level$/.test(k)) ch[k] = 1;
    else if (/_max_xp$/.test(k)) ch[k] = 150;
    else if (/_xp$/.test(k)) ch[k] = 0;
  }
  for (const k of STATS) ch[k] = 0;
  Object.assign(ch, { level: 1, xp: 0, max_xp: 150, gold: 0, max_hp: 120, hp: 120, initiative: 100, effects: [], x: 0, y: 0, layer: "overworld", map_id: spawnMap?.map_id ?? 0,
    cooldown: 0, cooldown_expiration: new Date(SEASON0 + SHIFT).toISOString(), task: "", task_type: "", task_progress: 0, task_total: 0, inventory_max_items: 100,
    inventory: c.inventory.map((s) => ({ slot: s.slot, code: "", quantity: 0 })) });
  return ch as unknown as Character;
}
const names = snap.world.characters.map((c) => c.name);
// S10-16: the stage file as the service reads stage.json; anything the parser leaves out fails the run
const staged = STAGE ? parseStages(readFileSync(STAGE, "utf8"), names) : undefined;
if (staged?.unknown.length) { console.error(`--stage ${STAGE}: the parser leaves out\n- ${staged.unknown.join("\n- ")}`); process.exit(1); }
const stageRel = STAGE ? path.relative(ROOT, STAGE).replace(/\\/g, "/") : undefined;
const SHAPES: { name: string; roles: Record<string, RoleConfig> }[] = [
  { name: "defaults", roles: DEFAULTS.roles },
  { name: "today", roles: snap.world.config.roles },
  { name: "even", roles: Object.fromEntries(names.map((n) => [n, { role: "fighter" as const }])) },
];
const sameAs = (s: (typeof SHAPES)[number]): string | undefined => SHAPES.slice(0, SHAPES.indexOf(s)).find((o) => JSON.stringify(o.roles) === JSON.stringify(s.roles))?.name;
function day0(roles: Record<string, RoleConfig>): World {
  const achievements: AccountAchievement[] = snap.world.achievements.map((a) => ({ ...a, completed_at: null, objectives: a.objectives.map((o) => ({ ...o, progress: 0 })) }));
  const s = staged; // S10-16: as state/planner.ts worldOf and configOf put the file in (road.ts drops cut, sell, drop and bankTo)
  return { now: SEASON0 + SHIFT, characters: snap.world.characters.map(fresh), bank: [], bankGold: 0, achievements, events: [], current: {}, costs: {}, blocked: {},
    config: withPriorities({ ...DEFAULTS, roles }, s?.priorities), stages: s?.stages ?? [], bankSlots: START_SLOTS,
    ...(s?.cut ? { cut: s.cut } : {}), ...(s?.sell ? { sell: s.sell } : {}), ...(s?.taskKeep ? { taskKeep: s.taskKeep } : {}), ...(s?.drop ? { drop: s.drop } : {}),
    ...(s?.bank ? { bankTo: s.bank.slots } : {}), ...(s?.potions ? { potions: s.potions } : {}), ...(s?.noCookAhead ? { noCookAhead: s.noCookAhead } : {}), ...(s?.budget ? { budget: s.budget } : {}) }; // S10-20: its budget
}

const roleText = (roles: Record<string, RoleConfig>): string => names.map((n) => { const r = roles[n]; return `${n} ${r?.role ?? "—"}${r?.craft?.length || r?.gather?.length ? ` (${[...(r.craft ?? []), ...(r.gather ?? [])].join(", ")})` : ""}`; }).join("; ");
if (!SHAPE) {
  const w = day0(DEFAULTS.roles);
  console.log(`# The day-0 World from ${path.relative(ROOT, file)}\n`);
  for (const c of w.characters) {
    const worn = Object.entries(c).filter(([k, v]) => /_slot$/.test(k) && v).map(([k, v]) => `${k}=${v}`);
    console.log(`- ${c.name}: ${LEVEL_KEYS.map((k) => `${k} ${levelOf(c, k)}`).join(", ")}; HP ${c.hp}/${c.max_hp}; worn ${worn.join(", ") || "nothing"}; inventory ${c.inventory.filter((s) => s.code).length} of ${c.inventory.length} slots used, max ${c.inventory_max_items} items; gold ${c.gold}; at (${c.x},${c.y}) ${(c as unknown as { layer: string }).layer} map ${(c as unknown as { map_id: number }).map_id}`);
  }
  console.log(`- the bank: ${w.bank.length} codes, ${w.bankSlots} slots, ${w.bankGold} gold`);
  console.log(`- achievements completed: ${w.achievements.filter(isDone).map((a) => a.code).join(", ") || "none"} (of ${w.achievements.length}, ${w.achievements.reduce((s, a) => s + a.points, 0)} points)`);
  for (const s of SHAPES) console.log(`- shape ${s.name}: ${roleText(s.roles)}${sameAs(s) ? ` — the same roles as ${sameAs(s)}: not played again` : ""}`);
  if (staged) console.log(`- the stage file ${stageRel}: ${staged.stages.length} stages (${staged.stages.map((s) => `${s.name} → ${s.fighters}`).join("; ")}); top: ${Object.keys(staged).filter((k) => k !== "stages" && k !== "unknown").join(", ") || "none"}; the parser left nothing out`);
  console.log("\nAssumptions:");
  for (const [a, src] of ASSUMED) console.log(`- ${a} — ${src}`);
  console.log("");
}

// ── one shape played ────────────────────────────────────────────────────────────────────────────────────────────────────
type Lv = number[];
interface Rec { t: number; who: string; key: string; target: string; as: string; rule?: string; serves?: string; why: string; hours: number; units: number; work: Step["work"]; wear?: Record<string, string>; lv: Lv; end?: number }
interface Run { shape: string; /** S10-16: the stage file played */ stage?: string; roles: Record<string, RoleConfig>; from: number; until: number; days: number; sec: number; cut?: string; error?: string; core?: string; w?: number; ahead?: number; /** S10-08: a hero's hours serving no goal, by road day (s10) */ none?: Record<string, number[]>; steps: Rec[]; /** S10-22: a v2 file's plan changes (view.ts planChanges, and the stage in force's), as printed */ plan?: Record<string, unknown>[]; changes: Record<string, { t: number; lv: Lv }[]>; completed: { code: string; points: number; at: number }[]; lines: RoadLine[]; /** a road day → the most codes in the bank, its gold at the day's last step end */ bank: { codes: number; gold: number }[] }
const lvOf = (w: World, who: string): Lv => { const c = w.characters.find((x) => x.name === who); return c ? LEVEL_KEYS.map((k) => levelOf(c, k)) : []; };

if (SHAPE) {
  const shape = SHAPES.find((s) => s.name === SHAPE);
  if (!shape) { console.error(`--shape: one of ${SHAPES.map((s) => s.name).join(", ")}`); process.exit(1); }
  const s10 = W != null ? await import("../../src/plan/s10") : undefined;
  if (s10 && (CORE !== "s10" || !(Number(W) > 0))) { console.error("--w: a positive weight, with --core s10"); process.exit(1); }
  const core = s10 ? s10.rankOf({ ...s10.BOOK, weight: Number(W), ...(AHEAD != null ? { ahead: Number(AHEAD) } : {}) }) : coreOf(CORE);
  if (!core) { console.error(`--core: one of ${Object.keys(CORES).join(", ")}`); process.exit(1); }
  os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL); // the live service runs on the same PC
  mkdirSync(OUT, { recursive: true });
  const world = day0(shape.roles), until = world.now + DAYS * DAY;
  const run: Run = { shape: shape.name, ...(stageRel ? { stage: stageRel } : {}), roles: shape.roles, from: world.now, until, days: DAYS, sec: 0, steps: [], changes: {}, completed: [], lines: [], bank: [], core: CORE, ...(W != null ? { w: Number(W) } : {}), ...(AHEAD != null ? { ahead: Number(AHEAD) } : {}) };
  const open = new Map<Step, Rec>();
  let last: World = world, plan: PlanView | undefined, stageNow: string | null | undefined;
  if (world.stages?.[0]?.until) run.plan = [];
  const t0 = performance.now();
  (globalThis as { __day0?: unknown }).__day0 = {
    decide(w: World, step: Step): void {
      last = w;
      if (performance.now() - t0 > BUDGET_MIN * 6e4) throw new Error(`cut at the budget of ${BUDGET_MIN} min, the World of ${new Date(w.now).toISOString().slice(0, 16)}Z`);
      const r: Rec = { t: w.now, who: step.character, key: step.key, target: step.target, as: step.as, rule: step.reason?.rule, ...(step.reason?.serves ? { serves: step.reason.serves } : {}), why: step.why, hours: step.hours, units: step.units, work: step.work, wear: step.wear, lv: lvOf(w, step.character) };
      run.steps.push(r);
      open.set(step, r);
      // S10-22: a v2 file's plan at each decision — the stage in force's change (its until with how far), a line ended, a slot or a craft
      // set aside or narrowed again (the first decision the base): a {"k":"plan"} line each on stdout, and in the run's file
      const v = run.plan && planView(w, plan, false);
      if (v) {
        const name = v.stage?.name ?? null;
        for (const c of [...(name !== stageNow ? [{ name, from: stageNow ?? null, until: v.stage?.until ?? "no stage: the engine's own road" }] : []), ...planChanges(plan, v, w.now)]) {
          const l = { k: "plan", at: w.now, d: Math.round((1 + (w.now - world.now) / DAY) * 100) / 100, ...c };
          run.plan!.push(l);
          console.log(JSON.stringify(l));
        }
        plan = v; stageNow = name;
      }
    },
    end(w: World, step: Step, before: World): void {
      const at = w.clock?.[step.character] ?? w.now;
      const r = open.get(step);
      if (r) r.end = at;
      const a = lvOf(before, step.character), b = lvOf(w, step.character);
      if (a.join() !== b.join()) (run.changes[step.character] ??= []).push({ t: at, lv: b });
      const was = new Set(before.achievements.filter(isDone).map((x) => x.code));
      for (const x of w.achievements) if (isDone(x) && !was.has(x.code)) run.completed.push({ code: x.code, points: x.points, at });
      const d = Math.floor((at - world.now) / DAY), codes = w.bank.filter((x) => x.quantity >= 1).length;
      run.bank[d] = { codes: Math.max(codes, run.bank[d]?.codes ?? 0), gold: w.bankGold };
    },
  };
  try {
    road(world, {}, until, (l) => { if (l.k !== "needs" && l.k !== "waiting") run.lines.push(l); if (process.argv.includes("--json")) console.log(JSON.stringify(l)); }, 3, core);
    if (!run.steps.length) throw new Error("the watch on forward saw no step: the loader hook did not take");
  } catch (e) {
    (String((e as Error).message).startsWith("cut at") ? (run.cut = (e as Error).message) : (run.error = (e as Error).stack ?? String(e)));
  }
  writeFileSync(path.join(OUT, `${shape.name}-last.json`), JSON.stringify(last));
  run.sec = Math.round(performance.now() - t0) / 1000;
  // S10-08 (P5): for s10, a hero's hours of steps serving no goal (`none:<cause>`), by road day — on the day the step starts
  if (CORE === "s10") {
    run.none = Object.fromEntries(names.map((n) => [n, Array.from({ length: DAYS }, () => 0)]));
    for (const s of run.steps) if (s.serves?.startsWith("none:")) { const d = Math.floor((s.t - world.now) / DAY); if (d < DAYS) run.none[s.who][d] += (Math.min(s.end ?? until, until) - s.t) / HOUR; }
  }
  writeFileSync(path.join(OUT, `${shape.name}.json`), JSON.stringify(run));
  const days = run.lines.filter((l) => l.k === "day");
  const sha = createHash("sha256").update(days.map((l) => JSON.stringify(l) + "\n").join("")).digest("hex");
  const noneDay = run.none ? `; none h a hero a day ${names.map((n) => `${n} ${(run.none![n].reduce((a, b) => a + b, 0) / Math.max(1, days.length)).toFixed(2)}`).join(", ")}` : "";
  console.error(`${shape.name}${stageRel ? ` with ${stageRel}` : ""} (core ${CORE}${W != null ? `, W ${W}` : ""}${AHEAD != null ? `, L ${AHEAD}` : ""}${SHIFT ? ", shifted 1 h" : ""}): ${run.steps.length} steps, ${days.length} day lines, ${run.sec} s, peak ${Math.round(process.resourceUsage().maxRSS / 1024)} MB${run.cut ? `; ${run.cut}` : ""}${run.error ? `; STOPPED: ${run.error.split("\n")[0]}` : ""}${noneDay}; day lines sha256 ${sha}`);
  process.exit(0);
}

if (!process.argv.includes("--report")) {
  mkdirSync(OUT, { recursive: true });
  // S10-16: and the base's runs (no stage) under --base where a shape's is missing
  const jobs = SHAPES.filter((s) => !sameAs(s)).flatMap((s) => [{ s, out: OUT, stage: STAGE }, ...(BASE && !existsSync(path.join(BASE, `${s.name}.json`)) ? [{ s, out: BASE, stage: undefined }] : [])]);
  await Promise.all(jobs.map(({ s, out, stage }) => new Promise<void>((done) => {
    mkdirSync(out, { recursive: true });
    const child = spawn(process.execPath, [...process.execArgv, process.argv[1], "--shape", s.name, "--days", String(DAYS), "--core", CORE, ...(W != null ? ["--w", W] : []), ...(AHEAD != null ? ["--ahead", AHEAD] : []), ...(SHIFT ? ["--shift"] : []), "--out", out, ...(arg("world") ? ["--world", file] : []), ...(stage ? ["--stage", stage] : [])], { stdio: ["ignore", "ignore", "inherit"] });
    child.on("exit", (code) => { if (code) console.error(`${s.name}${stage ? " (file)" : ""}: exit ${code}`); done(); });
  })));
}

// ── the report ──────────────────────────────────────────────────────────────────────────────────────────────────────────
// S10-16: the base's runs (--base) beside the file's, a shape's two together
const runs: Run[] = SHAPES.filter((s) => !sameAs(s)).flatMap((s) => [...(BASE ? [BASE] : []), OUT].map((d) => path.join(d, `${s.name}.json`)).filter((f) => existsSync(f)).map((f) => JSON.parse(readFileSync(f, "utf8")) as Run));
const lab = (r: Run): string => `${r.shape}${r.stage ? " file" : BASE ? " base" : ""}`;
if (!runs.length) { console.error(`no run under ${OUT}`); process.exit(1); }
const pace = JSON.parse(readFileSync(path.join(ROOT, "docs/season10/board/pace.json"), "utf8")) as { board: Record<string, ([number | null, number | null, number | null, number, number] | null)[]> };
const opening = readFileSync(path.join(ROOT, "docs/season10/board/opening.md"), "utf8");
/** A table of opening.md under `heading`: its rows' cells. */
const tableOf = (heading: string): string[][] => {
  const rest = opening.slice(opening.indexOf(heading));
  const rows: string[][] = [];
  for (const l of rest.split("\n").slice(1)) {
    if (l.startsWith("#")) break;
    if (l.startsWith("|") && !l.startsWith("|---")) rows.push(l.split("|").slice(1, -1).map((x) => x.trim()));
  }
  return rows.slice(1);
};
const dayOf = (t: number): number => 1 + (t - SEASON0) / DAY; // decimal season day: 12.5 = day 12, noon (pace.mjs)
const d1 = (x: number): string => (Math.round(x * 10) / 10).toString();
const board = (track: string, day: number): string => { const c = pace.board[track]?.[day - 1]; return c ? `${c[0] ?? "—"}/${c[1] ?? "—"}/${c[2] ?? "—"}` : "—"; };
const boardDay = (track: string, level: number, col: number): string => { const i = (pace.board[track] ?? []).findIndex((c) => c != null && (c[col] ?? -1) >= level); return i < 0 ? "—" : String(i + 1); };
const SKILLS = LEVEL_KEYS.slice(1);
const fightersOf = (r: Run): string[] => names.filter((n) => r.roles[n]?.role === "fighter");
const dayLines = (r: Run): Extract<RoadLine, { k: "day" }>[] => r.lines.filter((l): l is Extract<RoadLine, { k: "day" }> => l.k === "day");
const doneOf = (r: Run): Extract<RoadLine, { k: "done" }> | undefined => r.lines.find((l): l is Extract<RoadLine, { k: "done" }> => l.k === "done");
const kth = (lv: Record<string, number[]>, k: number): number => Object.values(lv).map((x) => x[0]).sort((a, b) => b - a)[k - 1];
/** The decimal day the k-th character first stood at `level` in combat (the levels' changes), or undefined. */
const crossing = (r: Run, k: number, level: number): number | undefined => {
  const firsts = names.map((n) => (r.changes[n] ?? []).find((c) => c.lv[0] >= level)?.t).filter((t): t is number => t != null).sort((a, b) => a - b);
  return firsts[k - 1] != null ? dayOf(firsts[k - 1]) : undefined;
};
const madeOf = (r: Run): { at: number; code: string; n: number; for?: string; by: string }[] => doneOf(r)?.made ?? r.steps.filter((s) => s.target.startsWith("gear:") && s.work.kind === "craft" && s.end != null && s.end <= r.until).map((s) => ({ at: s.end!, code: (s.work as { code: string }).code, n: s.units, by: s.who }));
const picksOf = (r: Run): unknown[] => {
  if (doneOf(r)) return doneOf(r)!.picks;
  const pick: Record<string, string> = {}, out: unknown[] = []; // road.ts's rule, for a run with no `done`
  for (const s of r.steps) if (s.rule === "xp-pick" && s.work.kind === "kill" && pick[s.who] !== s.work.monster) { out.push({ at: s.t, who: s.who, ...(pick[s.who] ? { from: pick[s.who] } : {}), to: s.work.monster }); pick[s.who] = s.work.monster; }
  return out;
};
const band5 = (l: number): string => `${5 * Math.floor((l - 1) / 5) + 1}–${5 * Math.floor((l - 1) / 5) + 5}`;
/** Hours by key, the largest first, as "key (h, share)". */
const shares = (m: Map<string, number>, top = 4): string => { const all = [...m.values()].reduce((a, b) => a + b, 0); return [...m].sort((a, b) => b[1] - a[1]).slice(0, top).map(([k, h]) => `${k} (${d1(h)} h, ${Math.round((100 * h) / all)}%)`).join(" · "); };
const add = (m: Map<string, Map<string, number>>, k: string, sub: string, h: number): void => { const x = m.get(k) ?? m.set(k, new Map()).get(k)!; x.set(sub, (x.get(sub) ?? 0) + h); };
const ARMOUR = ["shield", "helmet", "body_armor", "leg_armor", "boots"];

/** Spans of 6 h or more in which a character's levels do not move, and steps of 12 h or more (one inside a span is its holder). */
function stallsOf(r: Run): { who: string; from: number; to: number; hours: number; kind: string; rule?: string; why: string; target: string; steps: number }[] {
  const end = Math.min(r.until, r.steps.reduce((m, s) => Math.max(m, s.t), r.from));
  const out: ReturnType<typeof stallsOf> = [];
  for (const who of names) {
    const mine = r.steps.filter((s) => s.who === who);
    const ts = [r.from, ...(r.changes[who] ?? []).map((c) => c.t), end];
    for (let i = 1; i < ts.length; i++) {
      if (ts[i] - ts[i - 1] < 6 * HOUR) continue;
      const inside = mine.filter((s) => s.t < ts[i] && (s.end ?? end) > ts[i - 1]);
      // what held it: the rule and target of the most hours inside the span
      const by = new Map<string, { h: number; s: Rec }>();
      for (const s of inside) { const k = `${s.rule}|${s.target}`, h = Math.min(s.end ?? end, ts[i]) - Math.max(s.t, ts[i - 1]); const x = by.get(k); by.set(k, { h: (x?.h ?? 0) + h, s: x?.s ?? s }); }
      const hold = [...by.values()].sort((a, b) => b.h - a.h)[0];
      out.push({ who, from: ts[i - 1], to: ts[i], hours: (ts[i] - ts[i - 1]) / HOUR, kind: "no level", rule: hold?.s.rule, why: hold?.s.why ?? "no step", target: hold ? `${hold.s.target} (${d1(hold.h / HOUR)} h)` : "—", steps: inside.length });
    }
    for (const s of mine) if (s.hours >= 12 && !out.some((o) => o.who === who && o.from <= s.t && s.t + s.hours * HOUR <= o.to)) out.push({ who, from: s.t, to: s.t + s.hours * HOUR, hours: s.hours, kind: "long step", rule: s.rule, why: s.why, target: s.target, steps: 1 });
  }
  return out.sort((a, b) => b.hours - a.hours);
}

const md: string[] = [];
const json: Record<string, unknown> = { v: 1, about: `${STAGE ? "S10-16" : "S10-05"} (scripts/season/day0.mts): the day-0 World played by road.ts in three shapes${STAGE ? `, with the stage file ${stageRel}${BASE ? " and with none (base)" : ""}` : ""}; the shape and the sources are in the script's header.`, world: path.relative(ROOT, file).replace(/\\/g, "/"), ...(stageRel ? { stage: stageRel } : {}), assumed: ASSUMED, shapes: {} };
md.push("# Day 0 in the outlook", "");
md.push(`${STAGE ? `S10-16: the runs with the stage file \`${stageRel}\`${BASE ? ", each beside its base (the same shape with no stage)" : ""}. ` : ""}${STAGE ? "S10-16" : "S10-05"}, written by \`scripts/season/day0.mts\` from \`${path.relative(ROOT, file).replace(/\\/g, "/")}\`'s day-0 World (assumptions at the end of the run table's notes). A probe, not a verdict: the forward model has no bank slots, market, merchants or offerings (\`docs/arch/outlook.md\`). Board cells: best/q1/median of \`board/pace.json\` for the same track and season day (day 1 = 10-31; "—": no cell — before day 23 the board dates only cb1 and the points); ours are the road's day lines (a day's end).`, "");
md.push("## The runs", "", "| shape | roles | days asked | days played | steps | seconds | end |", "|---|---|---|---|---|---|---|");
for (const s of SHAPES) {
  const rs = runs.filter((x) => x.shape === s.name);
  if (sameAs(s)) { md.push(`| ${s.name} | ${roleText(s.roles)} | | | | | the same roles as ${sameAs(s)}: the same World, its road |`); continue; }
  if (!rs.length) { md.push(`| ${s.name} | ${roleText(s.roles)} | | | | | not run |`); continue; }
  for (const r of rs) md.push(`| ${lab(r)} | ${roleText(s.roles)} | ${r.days} | ${dayLines(r).length} | ${r.steps.length} | ${r.sec} | ${r.error ? `stopped: ${r.error.split("\n")[0].replace(/\|/g, "/")}` : r.cut ?? "whole"} |`);
}
md.push("", "Assumptions of the day-0 World:", "", ...ASSUMED.map(([a, s]) => `- ${a} — ${s}`), "");

md.push("## B.1 The pace", "");
for (const r of runs) {
  md.push(`### ${lab(r)}: by day`, "", "Combat of the 1st, 3rd and 5th character, the best in each skill, the points: ours, then the board's best/q1/median.", "");
  md.push(`| day | cb1 | cb3 | cb5 | ${SKILLS.map((k) => k.slice(0, 5)).join(" | ")} | points |`, `|---|${"---|".repeat(4 + SKILLS.length)}`);
  for (const l of dayLines(r)) {
    const best = (i: number): number => Math.max(...Object.values(l.levels).map((x) => x[i]));
    md.push(`| ${l.n} | ${[1, 3, 5].map((k) => `${kth(l.levels, k)} · ${board(`cb${k}`, l.n)}`).join(" | ")} | ${SKILLS.map((k, i) => `${best(i + 1)} · ${board(k, l.n)}`).join(" | ")} | ${l.points} · ${board("points", l.n)} |`);
  }
  md.push("");
}
md.push("### The day the 1st, 3rd and 5th pass a combat level", "", "Ours: the season day (decimal) the k-th character first stood at the level; the board's: the first day whose best, q1 and median stand there (a day's end).", "");
const LEVELS = [10, 20, 25, 30, 40, 50];
md.push(`| who | ${LEVELS.join(" | ")} |`, `|---|${"---|".repeat(LEVELS.length)}`);
for (const k of [1, 3, 5]) {
  for (const r of runs) md.push(`| ${lab(r)} ${k}${k === 1 ? "st" : k === 3 ? "rd" : "th"} | ${LEVELS.map((L) => { const d = crossing(r, k, L); return d == null ? "—" : d1(d); }).join(" | ")} |`);
  md.push(`| board cb${k} best/q1/med | ${LEVELS.map((L) => [0, 1, 2].map((c) => boardDay(`cb${k}`, L, c)).join("/")).join(" | ")} |`);
}
md.push("");
// S10-16 (C): the base and the file side by side, beside the board's best/q1/median and S10-05's record (own/day0.md's crossings,
// decimal; a 35 and the points from own/day0.json's day lines: "≤d", the day line's end, as S10-05 kept no levels' changes)
if (STAGE) {
  const recJ = JSON.parse(readFileSync(path.join(ROOT, "docs/season10/own/day0.json"), "utf8")) as { shapes: Record<string, { days_lines: { n: number; points: number; levels: Record<string, number[]> }[] }> };
  const recMd = readFileSync(path.join(ROOT, "docs/season10/own/day0.md"), "utf8").split("\n");
  const ord = (k: number): string => (k === 1 ? "st" : k === 3 ? "rd" : "th");
  const rec = (shape: string, k: number, L: number): string => {
    const row = recMd.find((l) => l.startsWith(`| ${shape} ${k}${ord(k)} |`)), i = LEVELS.indexOf(L);
    if (row && i >= 0) return row.split("|")[2 + i].trim();
    const d = recJ.shapes[shape]?.days_lines.find((l) => kth(l.levels, k) >= L);
    return d ? `≤${d.n + 1}` : "—";
  };
  // a board day that is its track's first cell is a bound: the board dates cb3 and cb5 from day 23 only
  const boardC = (track: string, L: number, c: number): string => { const d = boardDay(track, L, c), first = (pace.board[track] ?? []).findIndex((x) => x != null) + 1; return first > 1 && d === String(first) ? `≤${d}` : d; };
  const shapes = [...new Set(runs.map((r) => r.shape))];
  md.push("### C. The base and the file", "", "The day (decimal) the 1st, 3rd and 5th character first stands at a combat level, and the points at day line 7, 14, 21 and 28: each run, the board's best/q1/median (pace.json: the first day whose cell stands there, a day's end; ≤23: the board's first cell), and S10-05's record of 12-18 (own/day0.md; ≤d: own/day0.json's day lines).", "");
  md.push(`| | ${runs.map(lab).join(" | ")} | board best/q1/med | ${shapes.map((x) => `S10-05 ${x}`).join(" | ")} |`, `|---|${"---|".repeat(runs.length + 1 + shapes.length)}`);
  for (const k of [1, 3, 5]) for (const L of [10, 20, 25, 30, 35, 40]) md.push(`| ${k}${ord(k)} to ${L} | ${runs.map((r) => { const d = crossing(r, k, L); return d == null ? "—" : d1(d); }).join(" | ")} | ${[0, 1, 2].map((c) => boardC(`cb${k}`, L, c)).join("/")} | ${shapes.map((x) => rec(x, k, L)).join(" | ")} |`);
  for (const d of [7, 14, 21, 28]) md.push(`| points d${d} | ${runs.map((r) => dayLines(r).find((l) => l.n === d)?.points ?? "—").join(" | ")} | ${board("points", d)} | ${shapes.map((x) => recJ.shapes[x]?.days_lines.find((l) => l.n === d)?.points ?? "—").join(" | ")} |`);
  md.push("");
}

md.push("## B.2 The opening's content", "");
const boardBands = new Map(tableOf("### Which monsters each band of combat was made on").map((r) => [r[0], r[3]]));
const boardWorn = new Map(tableOf("## C.3 The opening as the board played it").map((r) => [r[0], r[3]]));
for (const r of runs) {
  const fs = fightersOf(r);
  const mon = new Map<string, Map<string, number>>(), weap = new Map<string, Map<string, number>>(), arm = new Map<string, number[]>();
  for (const s of r.steps) {
    if (!fs.includes(s.who) || s.work.kind !== "kill") continue;
    const b = band5(s.lv[0]), k = `${b}|${s.who}`;
    add(mon, k, s.work.monster, s.hours);
    add(weap, k, s.wear?.weapon || "none", s.hours);
    const a = ARMOUR.reduce((t, g) => t + (s.wear?.[g] ? item(s.wear[g])?.level ?? 0 : 0), 0) / ARMOUR.length;
    const x = arm.get(k) ?? arm.set(k, [0, 0]).get(k)!; x[0] += a * s.hours; x[1] += s.hours;
  }
  const bands = [...new Set([...mon.keys()].map((k) => k.split("|")[0]))].sort((a, b) => parseInt(a) - parseInt(b));
  md.push(`### ${lab(r)}: what each fighter fought and wore, by band of combat`, "", "Monster (hours, share of the band's kill hours); worn: the weapon of most hours and the armour's mean level (shield, helmet, body, legs, boots; empty 0), hours-weighted.", "");
  md.push(`| band | ${fs.map((f) => `${f}: fought`).join(" | ")} | board (opening.md) | ${fs.map((f) => `${f}: worn`).join(" | ")} | board worn |`, `|---|${"---|".repeat(2 * fs.length + 2)}`);
  for (const b of bands) md.push(`| ${b} | ${fs.map((f) => (mon.get(`${b}|${f}`) ? shares(mon.get(`${b}|${f}`)!, 3) : "")).join(" | ")} | ${boardBands.get(b) ?? ""} | ${fs.map((f) => { const w = weap.get(`${b}|${f}`), a = arm.get(`${b}|${f}`); return w ? `${[...w].sort((x, y) => y[1] - x[1])[0][0]} · ${d1(a![0] / a![1])}` : ""; }).join(" | ")} | ${boardWorn.get(b) ?? ""} |`);
  md.push("");
  const made = madeOf(r);
  md.push(`### ${lab(r)}: the gear pieces and tools made (${made.length})`, "", made.map((m) => `d${d1(dayOf(m.at))} ${m.code}×${d1(m.n)}${m.for ? ` for ${m.for}` : ""} by ${m.by}`).join(" · ") || "none", "");
  const gat = new Map<string, Map<string, number>>(), crafts = new Map<string, Map<string, number>>();
  for (const s of r.steps) {
    if (s.work.kind === "gather") { const sk = resource(s.work.resource)?.skill as string | undefined, i = LEVEL_KEYS.indexOf(sk as never); if (i > 0 && s.lv[i] <= 30) add(gat, `${sk}|${band5(s.lv[i])}`, s.work.resource, s.hours); }
    if (s.work.kind === "craft" || (s.work.kind === "train" && s.work.code)) {
      const code = s.work.code!, sk = (item(code)?.craft?.skill ?? (s.work.kind === "train" ? s.work.lane : "")) as string, i = LEVEL_KEYS.indexOf(sk as never);
      if (i > 0 && s.lv[i] < 30 && !["mining", "woodcutting", "fishing"].includes(sk)) add(crafts, `${sk}|${10 * Math.floor(s.lv[i] / 10)}`, `${code} ${item(code)?.level ?? "?"}`, s.work.kind === "train" ? s.work.runs ?? s.units : s.units);
    }
  }
  const boardGat = new Map(tableOf("### The gathering skills' road to 30").map((x) => [`${x[0]}|${x[1]}`, x[4]]));
  md.push(`### ${lab(r)}: the gathering skills' road to 30`, "", "Resource (hours, share) by the gatherer's band in the skill; the board's from opening.md.", "", "| skill | band | ours | board |", "|---|---|---|---|");
  for (const k of [...gat.keys()].sort((a, b) => a.split("|")[0].localeCompare(b.split("|")[0]) || parseInt(a.split("|")[1]) - parseInt(b.split("|")[1]))) md.push(`| ${k.split("|")[0]} | ${k.split("|")[1]} | ${shares(gat.get(k)!)} | ${boardGat.get(k) ?? ""} |`);
  const boardCraft = new Map(tableOf("### What each craft was trained on, 1 to 30").map((x) => [`${x[0]}|${x[1].split("-")[0]}`, x[5]]));
  md.push("", `### ${lab(r)}: what each craft trained on up to 30`, "", "Units made by craft and train steps, by the crafter's decade in the skill (\"code level (units, share)\"; the units are counted as hours in the share).", "", "| skill | decade | ours | board |", "|---|---|---|---|");
  for (const k of [...crafts.keys()].sort()) md.push(`| ${k.split("|")[0]} | ${+k.split("|")[1] || 1}–${+k.split("|")[1] + 9} | ${shares(crafts.get(k)!).replace(/ h,/g, ",")} | ${boardCraft.get(`${k.split("|")[0]}|${+k.split("|")[1] || 1}`) ?? ""} |`);
  md.push("");
}
const c1 = new Map(tableOf("## C.1 Dated: by achievement, the whole season").map((x) => [x[0], x]));
const FOUR = ["feather_me_impressed", "in_every_color", "novice", "adept"];
md.push("### Four achievements", "", "The season day (decimal) each completes on the road; the board's median and q1 day (opening.md C.1).", "", `| achievement | ${runs.map((r) => lab(r)).join(" | ")} | board median | board q1 |`, `|---|${"---|".repeat(runs.length + 2)}`);
for (const a of FOUR) md.push(`| ${a} | ${runs.map((r) => { const c = r.completed.find((x) => x.code === a); return c ? d1(dayOf(c.at)) : "—"; }).join(" | ")} | ${c1.get(a)?.[4] ?? ""} | ${c1.get(a)?.[5] ?? ""} |`);
md.push("", "All completions on the road: " + runs.map((r) => `**${lab(r)}** ${r.completed.map((c) => `${c.code} d${d1(dayOf(c.at))}`).join(", ") || "none"}`).join("; "), "");

const SIZE_DAYS = [1, 3, 7, 14, 21, 28];
md.push("## B.4 Sizes for what the model leaves out", "", "The most codes in the road's bank in the day (the game's bank starts at " + START_SLOTS + " slots; the road has none), its gold at the day's end, and the road's task steps and purchases.", "", `| shape | ${SIZE_DAYS.map((d) => `codes d${d}`).join(" | ")} | ${SIZE_DAYS.map((d) => `gold d${d}`).join(" | ")} | task steps (h) | buy steps (h) |`, `|---|${"---|".repeat(2 * SIZE_DAYS.length + 2)}`);
for (const r of runs) {
  const kind = (k: string): string => { const xs = r.steps.filter((s) => s.work.kind === k || (k === "task" && s.target.startsWith("ach:tasks_"))); return `${xs.length} (${d1(xs.reduce((t, s) => t + s.hours, 0))})`; };
  md.push(`| ${lab(r)} | ${SIZE_DAYS.map((d) => r.bank[d - 1]?.codes ?? "—").join(" | ")} | ${SIZE_DAYS.map((d) => (r.bank[d - 1] ? Math.round(r.bank[d - 1].gold) : "—")).join(" | ")} | ${kind("task")} | ${kind("buy")} |`);
}
md.push("");

md.push("## B.3 Where it stalls", "", "Spans of 6 h or more in which a character's levels do not move (the rule and target of the most hours in it, its first step's why), and steps of 12 h or more outside one; the ten longest a shape. The class of each cause is in the part by hand below.", "");
for (const r of runs) {
  const st = stallsOf(r);
  md.push(`### ${lab(r)} (${st.length} in all)`, "", "| # | who | from (day) | hours | kind | steps | rule | target | why |", "|---|---|---|---|---|---|---|---|---|");
  st.slice(0, 10).forEach((s, i) => md.push(`| ${i + 1} | ${s.who} | ${d1(dayOf(s.from))} | ${d1(s.hours)} | ${s.kind} | ${s.steps} | ${s.rule ?? "—"} | ${s.target} | ${s.why.replace(/\|/g, "/")} |`));
  md.push("");
  (json.shapes as Record<string, unknown>)[lab(r)] = {
    roles: r.roles, days: r.days, played: dayLines(r).length, sec: r.sec, steps: r.steps.length, ...(r.cut ? { cut: r.cut } : {}), ...(r.error ? { error: r.error.split("\n")[0] } : {}),
    start: doneOf(r)?.start, days_lines: dayLines(r).map((l) => ({ n: l.n, points: l.points, levels: l.levels })), made: madeOf(r), picks: picksOf(r),
    completed: r.completed.map((c) => ({ ...c, day: Math.round(dayOf(c.at) * 100) / 100 })), stalls: st.slice(0, 20).map((s) => ({ ...s, day: Math.round(dayOf(s.from) * 100) / 100, hours: Math.round(s.hours * 10) / 10 })),
  };
}
mkdirSync(DOCS, { recursive: true });
const mdFile = path.join(DOCS, "day0.md");
const kept = existsSync(mdFile) ? readFileSync(mdFile, "utf8").split(HAND)[1] : undefined;
writeFileSync(mdFile, md.join("\n") + "\n" + HAND + (kept ?? "\n"));
writeFileSync(path.join(DOCS, "day0.json"), JSON.stringify(json) + "\n");
console.log(`wrote ${path.relative(ROOT, mdFile)} and day0.json from ${runs.map((r) => lab(r)).join(", ")} under ${OUT}`);
