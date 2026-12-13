// Task 107 (B): a worker's free hours fight — in the fallback's place alone, a worker under combat 50 whose fallback's lane stands
// at the stage's number and whose product nothing asks takes its own XP pick alone, fed from the cooked stock above the fighters'
// day only. On the live copy of 12-13 12:57 UTC (scripts/fixtures/world-2026-12-13-1257.json: Second 40, Fourth 39, Third 36; the
// stage as it stands), its steps in flight:
//   1. Second: rule `lone` — "worker, its free hours: combat 40 → 50: <monster>, N XP a kill …; nothing asks its Maple Wood
//      (… banked)"; a kill of combat XP, no cook called (the cooked stock is under the fighters' day: it rests), no gold, no toll
//      (no fare for filler: no key, fare or teleport item);
//   2. Third with its raw cooked and the spawn's stock laid in: its fallback, the Salmon (the kitchen's raw: asked), as on d8c15d3;
//   3. Fourth with its ore asked (the copy of 12-12 22:40, scripts/fixtures/world-2026-12-12-2240.json): the need, as on d8c15d3;
//   4. Second with its craft's batch in the bank: the train step, as on d8c15d3;
//   5. Second at 50: the fallback, as on d8c15d3.
// On d8c15d3 case 1 fails (Second's fallback). node --import tsx scripts/check-free-hours.mts
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { rank } from "../src/plan/planner/decide";
import type { Character } from "../src/types/api";
import type { Step, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const load = async (f: string): Promise<World> => (JSON.parse(await readFile(`scripts/fixtures/${f}`, "utf8")) as { world: World }).world;
const fx = await load("world-2026-12-13-1257.json"), f104 = await load("world-2026-12-12-2240.json");
type O = { bank?: Record<string, number>; set?: Record<string, Partial<Character>> };
const worldOf = (w0: World, o: O = {}): World => {
  const bank = w0.bank.filter((b) => !(b.code in (o.bank ?? {})));
  for (const [code, quantity] of Object.entries(o.bank ?? {})) if (quantity > 0) bank.push({ code, quantity });
  return { ...w0, bank, characters: w0.characters.map((c) => ({ ...c, ...(o.set?.[c.name] ?? {}) }) as Character), config: { ...DEFAULTS, ...w0.config, on: { ...DEFAULTS.on, ...w0.config.on } } as World["config"] };
};
const said = (s: Step): string => `[${s.reason?.rule}] ${s.target} — ${s.why.slice(0, 260)}`;
const cases: [string, boolean, string][] = [];

{
  const s = rank("Second", worldOf(fx)).step;
  cases.push(["1. Second at its fallback's place: its lone fight, its why", s.reason?.rule === "lone" && s.work.kind === "kill" && s.target === "lvl:combat:41"
    && /^worker, its free hours: combat 40 → 50: .+ XP a kill .*; nothing asks its Maple Wood \([\d,]+ banked\); fed from the cooked stock above the fighters' day: 0k of \d+k HP/.test(s.why) && !s.withdraw?.gold && !s.toll && !s.withdraw?.enchanted_potion, said(s)]);
}
{
  const s = rank("Third", worldOf(fx, { bank: { salmon: 0, small_health_potion: 200 } })).step;
  cases.push(["2. Third at its fallback: the Salmon kept (the kitchen's raw is asked)", s.reason?.rule === "fallback" && s.target === "fallback:fishing" && /Salmon at fishing 50/.test(s.why), said(s)]);
}
{
  const w = worldOf(f104), s = rank("Fourth", w).step, sec = rank("Second", w).step;
  cases.push(["3. Fourth with its ore asked: the need (and Second's lone fight beside it)", s.reason?.rule === "need" && s.target === "src:mithril_ore" && sec.reason?.rule === "lone", `${said(s)}\n     ${said(sec)}`]);
}
{
  const s = rank("Second", worldOf(fx, { bank: { mithril_bar: 400, owlbear_claw: 100, wolfrider_ponytail: 100, dark_essence: 100, vampire_tooth: 100 } })).step;
  cases.push(["4. Second with its craft's batch banked: the train step", s.reason?.rule === "train" && s.target === "lvl:weaponcrafting:50", said(s)]);
}
{
  const s = rank("Second", worldOf(fx, { set: { Second: { level: 50, xp: 0, max_xp: 56000 } } })).step;
  cases.push(["5. Second at 50: the fallback", s.reason?.rule === "fallback" && s.target === "fallback:woodcutting", said(s)]);
}

let bad = 0;
for (const [name, ok, detail] of cases) { if (!ok) bad++; console.log(`${ok ? "ok  " : "FAIL"} ${name}\n     ${detail}`); }
console.log(bad ? `check-free-hours: ${bad} of ${cases.length} failed` : `check-free-hours: ${cases.length} cases ok`);
process.exit(bad ? 1 : 0);
