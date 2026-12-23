// Task 127 (A): a fresh draw's hours count that a bad draw is given back (tasks.ts drawHours, cancelOf), and the coins a capped
// fighter's standing task leaves (tasks.ts coinFor) — on the live copy of 12-22 12:55 UTC (scripts/fixtures/copy-2026-12-22-1255.json),
// nothing running, no raid, no market, stage 5 quiet (no piece, grand_master alone), so the capped fighters' decision is the task:
//   1. the pool's own monsters at 38 (the Sandwarden's hundreds of hours among them): V near the short tasks', not the plain mean;
//   2. a 9-h task (Orc ×1220) is given back for a coin; 3. a 1-h one (Chicken ×700) is kept;
//   4. no cancel under the coins kept — the bank at COIN_FLOOR: kept, said; 5. nor under the coins the needs ask (coinCandFor's
//      `keep`): one over them cancels;
//   6. two decisions in a row: one coin to spare — First cancels; Fifth deciding with First's cancel in flight keeps its own, said.
// On 7fa4e4a 1, 2, 4, 5 and 6 fail (the plain mean: 19 h; any coin pays).
//   npm run check -- check-draw
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { catalog, loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { COIN_FLOOR, DEFAULTS } from "../src/plan/planner/config";
import { stocksOf } from "../src/plan/planner/consumables";
import { coinCandFor, rank } from "../src/plan/planner/decide";
import { admitted, fightRec, winSecOf } from "../src/plan/planner/reach";
import type { Step, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/copy-2026-12-22-1255.json", "utf8")) as { world: World }).world;
const last = fx.stages!.at(-1)!;
const base: World = { ...fx, current: {}, blocked: {}, away: undefined, inside: undefined, market: undefined, events: [], raids: undefined, raidPlans: undefined,
  config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"],
  stages: fx.stages!.map((s) => (s.name === last.name ? { ...s, pieces: [], achievements: ["grand_master"], alone: {}, bids: {}, offers: {}, party: { ...last.party!, raids: [] } } : s)) };
const holds = (w: World, task: Record<string, [string, number]>, coins?: number): World => ({ ...w,
  characters: w.characters.map((c) => (task[c.name] ? { ...c, task: task[c.name][0], task_type: "monsters", task_progress: 0, task_total: task[c.name][1] } : c)),
  bank: coins == null ? w.bank : [...w.bank.filter((b) => b.code !== "tasks_coin"), { code: "tasks_coin", quantity: coins }] });
const step = (w: World, name: string): Step => rank(name, { ...w, stocks: stocksOf(w) }).step;
const said = (s: Step): string => `[${s.reason?.rule}] ${s.key} visit ${JSON.stringify(s.visit ?? null)} — ${s.why.slice(s.why.indexOf("the standing work") + 19, s.why.indexOf("the standing work") + 260)}`;
const cases: [string, boolean, string][] = [];

{ // the plain mean over the pool (the old reading), for the detail
  const ch = base.characters.find((c) => c.name === "First")!, pool = [...catalog().tasks.values()].filter((t) => t.type === "monsters" && t.level <= ch.level);
  const hs = pool.map((t) => { const n = Math.round((t.min_quantity + t.max_quantity) / 2), r = admitted(ch, base, t.code) ? fightRec(ch, base, t.code) : undefined; return r ? (n * winSecOf(r, base, ch.name, t.code)) / 3600 : Infinity; });
  const fin = hs.filter(Number.isFinite), most = Math.max(...fin), mean = fin.reduce((a, b) => a + b, 0) / fin.length;
  const s = step(holds(base, { First: ["orc", 40_000] }), "First"), v = Number(/a fresh draw ([\d.]+) h/.exec(s.why)?.[1] ?? NaN);
  cases.push(["1. the pool's longest at hundreds of hours: V near the short tasks'", s.visit?.cancel === "orc" && v <= 1.5 && most > 200,
    `${pool.length} tasks, ${fin.length} admitted, the longest ${most.toFixed(0)} h, their plain mean ${mean.toFixed(1)} h; V ${v} — ${said(s)}`]);
}
{
  const s = step(holds(base, { First: ["orc", 1220] }), "First");
  cases.push(["2. a 9-h task is given back for a coin", s.visit?.cancel === "orc" && /\(9\.\d h left/.test(s.why), said(s)]);
  const k = step(holds(base, { First: ["chicken", 700] }), "First");
  cases.push(["3. a 1-h task is kept", k.work.kind === "kill" && !k.visit?.cancel, said(k)]);
}
{
  const s = step(holds(base, { First: ["orc", 1220] }, COIN_FLOOR), "First");
  cases.push(["4. the bank at COIN_FLOOR: kept, said", s.work.kind === "kill" && !s.visit?.cancel && /kept though 9\.\d h left, .*the coins are kept \(5 banked: 5 the floor, 0 the needs ask\)/.test(s.why), said(s)]);
  const w = holds(base, { First: ["orc", 1220] }, 20), ch = w.characters.find((c) => c.name === "First")!;
  const tk = { key: "src:tasks_coin", points: 0, work: { kind: "task" as const }, left: 1, gates: [], filler: false };
  const at = (keep: number) => coinCandFor(w, ch, undefined, () => ({}), keep)(0, undefined, tk, [])?.step;
  const all = at(20 - COIN_FLOOR), one = at(20 - COIN_FLOOR - 1);
  cases.push(["5. the coins the needs ask kept; one over them cancels", !!all && !all.visit?.cancel && /the needs ask/.test(all.why) && one?.visit?.cancel === "orc", `${all ? said(all) : "none"} | ${one ? said(one) : "none"}`]);
}
{
  const w = holds(base, { First: ["orc", 1220], Fifth: ["orc", 1220] }, COIN_FLOOR + 1);
  const f = step(w, "First"), alone = step(w, "Fifth"), after = step({ ...w, current: { First: f } }, "Fifth");
  cases.push(["6. two decisions in a row, one coin to spare: First cancels, Fifth then keeps its own, said", f.visit?.cancel === "orc" && alone.visit?.cancel === "orc" && !after.visit?.cancel && /1 the others' steps hold/.test(after.why),
    `First ${said(f)} | Fifth alone ${alone.visit?.cancel ?? "kept"} | Fifth after ${said(after)}`]);
}

let bad = 0;
for (const [why, ok, detail] of cases) {
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "FAIL"} ${why}\n       ${detail}`);
}
console.log(bad ? `FAILED (${bad} of ${cases.length})` : `OK (${cases.length} cases)`);
process.exit(bad ? 1 : 0);
