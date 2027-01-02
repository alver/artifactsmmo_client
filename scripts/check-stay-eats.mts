// Task 129: items tasks from the bank and a stay's food, on the live copy of 12-24 11:05 UTC (scripts/fixtures/copy-2026-12-24-1105.json:
// Second and Fourth at 50, Third at 44 with no `lone` hours named; the workers' own credits 941 Cooked Hellhound Meat against the bank's 821;
// nobody running, no spawn, no market, the bank's slots wide):
//   1. B: the own credits of the workers at the cap are the fleet's, Third's hold (its lone fights may run), and with the stage's `lone`
//      naming Third at 0 hours they are the fleet's too;
//   2. B: Fifth's take at the efreet portal (80 kills) holds Cooked Hellhound Meat, more than half its bag, in the room after the drops;
//   3. B: a worker's task step eats where the fighters' day stays covered: Second at the coin floor (its monsters task): under the day no
//      food and its rest says the day's; over it (1,000 more meat banked) its take holds food;
//   4. A: Second at rule `task` takes the items tasks the bank fills, its held Owlbear task given back for a coin; never in its fill: a leaf of
//      a listed piece nobody has made (steel_boots' Hardwood Plank), a code the stage's `taskKeep` keeps whole (the Maple Wood: no Maple Plank
//      either), a food (the bank's Cooked Shrimp); a count kept, the surplus traded (`taskKeep` 1,000 of the 1,137 Palm Wood: 137).
// Task 136 (B): in 3 and 4 the Sandwarden belt's leaves banked: its trip past a stack (306 Greater Health) would make its eggs Second's need.
// Task 147 (A): and 200 Small Health Potions: the farm's trio of the least chain drinks them, and their Sunflower would be Second's work.
// On 1114e37 1 to 4 fail (the credits locked; no meat in the take; "no food in the bank"; its monsters task).
//   npm run check -- check-stay-eats
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { foodRoom, foodsTake, stocksOf } from "../src/plan/planner/consumables";
import { rank } from "../src/plan/planner/decide";
import { available } from "../src/plan/planner/stock";
import type { Stage, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/copy-2026-12-24-1105.json", "utf8")) as { world: World }).world;
const MEAT = "cooked_hellhound_meat";
const base: World = { ...fx, current: {}, bankSlots: 500, market: undefined, events: [], raids: undefined, drop: [], config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"] };
const bank = (w: World, o: Record<string, number>): World => ({ ...w, bank: [...w.bank.filter((b) => !(b.code in o)), ...Object.entries(o).filter(([, q]) => q > 0).map(([code, quantity]) => ({ code, quantity }))] });
const held = (w: World, c: string): number => w.bank.reduce((t, b) => t + (b.code === c ? b.quantity : 0), 0);
const last = fx.stages!.at(-1)!;
const staged = (w: World, f: Partial<Stage>): World => ({ ...w, stages: w.stages!.map((s) => (s.name === last.name ? { ...s, ...f } : s)) });
const step = (w: World, n: string) => rank(n, { ...w, stocks: stocksOf(w) }).step;
// task 136 (B): the Sandwarden's belt asks a trip past a stack (306 Greater Health for 24 kills), and its eggs would be Second's need — in
// 3 and 4 its leaves banked (the brewer's work, no gather), so Second's own work stays the case's; task 147 (A): the farm's trio of the least
// chain (First, Fifth, Second) drinks Small Health Potions, 200 banked for the same reason
const noBelt = (w: World): World => bank(w, { egg: 1000, milk_bucket: 200, small_health_potion: 200 });
const cases: [string, boolean, string][] = [];

{
  const third = fx.own?.Third?.[MEAT] ?? 0, off = staged(base, { lone: { Third: 0 } });
  const a = available(MEAT, base, "Fifth"), b = available(MEAT, off, "Fifth");
  cases.push(["1. the capped workers' own is the fleet's, Third's holds; its `lone` at 0 hours: the fleet's too", a === held(base, MEAT) - third && b === held(base, MEAT) && third > 0,
    `${held(base, MEAT)} meat banked, Third's own ${third}: Fifth may plan on ${a}; with lone.Third 0, on ${b}`]);
}
{
  const ch = base.characters.find((c) => c.name === "Fifth")!, take = foodsTake(base, ch, "efreet_sultan", 80), meat = take[MEAT] ?? 0, room = foodRoom(ch.inventory_max_items, "efreet_sultan", 80);
  cases.push(["2. Fifth's take at the efreet portal holds the meat its losses ask, past half the bag, in the room after the drops", meat > ch.inventory_max_items / 2 && Object.values(take).reduce((t, q) => t + q, 0) <= room,
    `${JSON.stringify(take)}; the room ${room} of ${ch.inventory_max_items}`]);
}
{
  const floor = bank(noBelt(base), { tasks_coin: 5 }), under = step(floor, "Second"), over = step(bank(floor, { [MEAT]: held(base, MEAT) + 1000 }), "Second");
  const fed = (s: typeof under): number => Object.entries(s.withdraw ?? {}).filter(([c]) => c.startsWith("cooked_")).reduce((t, [, q]) => t + q, 0);
  cases.push(["3. a worker's task step: under the fighters' day no food, said; over it its take holds food", under.reason?.rule === "task" && !fed(under) && /rests \(the bank's cooked food is the fighters': \d+k HP against their day's \d+k\)/.test(under.why) && over.reason?.rule === "task" && fed(over) > 0,
    `under: ${under.why.slice(0, 230)} | over: ${JSON.stringify(over.withdraw ?? {})}`]);
}
{
  const w = bank(staged({ ...noBelt(base), taskKeep: { maple_wood: 1e6, palm_wood: 1000 } }, { pieces: [...(last.pieces ?? []), "steel_boots"] }), { cooked_shrimp: 300 });
  const s = step(w, "Second"), it = s.work.kind === "task" ? s.work.items : undefined, fill = it?.fill ?? {};
  const out = ["hardwood_plank", "maple_wood", "maple_plank", "cooked_shrimp"].filter((c) => c in fill);
  cases.push(["4. items tasks from the bank, its monsters task given back; never traded: an unmade piece's leaf, taskKeep's, a food", s.reason?.rule === "task" && !!it && it.cancel === "owlbear" && fill.palm_wood === held(w, "palm_wood") - 1000 && !out.length,
    `[${s.reason?.rule}] ${s.why.slice(0, 260)} | fill ${JSON.stringify(fill)}${out.length ? ` — traded: ${out}` : ""}`]);
}

let failed = 0;
for (const [name, ok, detail] of cases) {
  if (!ok) failed++;
  console.log(`${ok ? "ok  " : "FAIL"} ${name}: ${detail}`);
}
console.log(`check-stay-eats: ${cases.length - failed} of ${cases.length} cases ok`);
process.exit(failed ? 1 : 0);
