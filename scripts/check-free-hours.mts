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
//   5. Second at 50: no lone fight — task 110 (C): the capped fighter's kill rules in its place ("worker, at the cap: …"; on c879541 the
//      fallback).
// On d8c15d3 case 1 fails (Second's fallback).
// Task 108 (D), on the live copy of 12-14 09:41 UTC (scripts/fixtures/world-2026-12-14-0941.json: Second 42 on its lone fight at
// the Hellhound, resting — the cooked stock 124k HP under the fighters' day 1,653k; 45 Raw Hellhound Meat banked):
//   6. D.1: Second with 40 Cooked Hellhound Meat of its own (World.own): its lone step takes them, its why "its own: Cooked
//      Hellhound Meat ×40"; the fighters' cooked stock (fedNeed) does not count them, and no fighter's step may plan on them;
//   7. D.1: its own still raw (30 owed, none cooked, the raw banked): Third's step cooks them for it (rule `cook`, "… for
//      Second: its own food …");
//   8. D.2: Raw Salmon on the exchange at 3 (0.0075 gold a HP cooked), its reference read: bought for Second's lone fight by a
//      worker (foodBuy: its offer, rule 0); at 13 (0.0325) refused — "no food on the exchange under 0.03 gold a HP"; nothing
//      on sale: the same line, and Second's lone why says it (it rests).
// On 92cd44b cases 6–8 fail. node --import tsx scripts/check-free-hours.mts
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { rank } from "../src/plan/planner/decide";
import { fedNeed } from "../src/plan/planner/consumables";
import { available } from "../src/plan/planner/stock";
import * as M from "../src/plan/planner/market";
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
  cases.push(["5. Second at 50: the capped fighter's kill rules in its lone fight's place", ["kit", "objective", "train-kill", "ahead", "train-ahead"].includes(s.reason?.rule ?? "") && s.reason?.role === "worker" && /^worker, at the cap: /.test(s.why) && s.work.kind === "kill", said(s)]);
}

// ── task 108 (D): the live copy of 12-14 09:41 ──
const fy = await load("world-2026-12-14-0941.json");
const ten = (w: World): World => ({ ...w, blocked: {}, config: { ...DEFAULTS, ...w.config, on: { ...DEFAULTS.on, ...w.config.on } } as World["config"] });
const MEAT = "cooked_hellhound_meat", held = (w: World, c: string): number => w.bank.reduce((t, b) => t + (b.code === c ? b.quantity : 0), 0);
const idle = ten({ ...fy, current: Object.fromEntries(Object.entries(fy.current).filter(([n]) => n !== "Second")) });
const withBank = (w: World, o: Record<string, number>): World => ({ ...w, bank: [...w.bank.filter((b) => !(b.code in o)), ...Object.entries(o).filter(([, q]) => q > 0).map(([code, quantity]) => ({ code, quantity }))] });
{
  const w = withBank({ ...idle, own: { Second: { [MEAT]: 40 } } }, { [MEAT]: held(idle, MEAT) + 40 }), s = rank("Second", w).step;
  const base = withBank(idle, { [MEAT]: held(idle, MEAT) }), f0 = fedNeed(base)?.cooked ?? 0, f1 = fedNeed(w)?.cooked ?? 0;
  cases.push(["6. D.1: Second's own meat — its lone step takes it, said; the fighters' day counts none of it, no fighter plans on it", s.reason?.rule === "lone" && (s.withdraw?.[MEAT] ?? 0) > 0 && /; its own: Cooked Hellhound Meat ×40/.test(s.why) && f1 === f0 && available(MEAT, w, "First") === held(idle, MEAT) && available(MEAT, w, "Second") === held(idle, MEAT) + 40,
    `${said(s)}\n     the fighters' cooked ${Math.round(f0)} → ${Math.round(f1)} HP; First may plan on ${available(MEAT, w, "First")}, Second on ${available(MEAT, w, "Second")}`]);
}
{
  const w = withBank({ ...idle, market: undefined, own: { Second: { [MEAT]: 30 } } }, { [MEAT]: 0 }), s = rank("Third", w).step; // the market's sale aside
  cases.push(["7. D.1: its own still raw — the kitchen cooks it for Second", s.reason?.rule === "cook" && s.target === `mat:${MEAT}` && /for Second: its own food/.test(s.why), said(s)]);
}
{
  const m = fy.market!, sec = fy.characters.find((c) => c.name === "Second")!;
  const food = new Set(["salmon", "raw_chicken", "raw_wolf_meat", "raw_rat_meat", "shrimp", "cooked_swordfish"]);
  const market = (ask?: number): World => ({ ...fy, blocked: {}, config: { ...DEFAULTS, ...fy.config, on: { ...DEFAULTS.on, ...fy.config.on } } as World["config"],
    market: { ...m, refs: { ...m.refs, salmon: { price: 3, n: 40, from: "trades" } }, orders: [...m.orders.filter((o) => !food.has(o.code)), ...(ask ? [{ id: "salmon-test", code: "salmon", price: ask, quantity: 100, account: "someone", at: fy.now - 864e5 }] : [])] } });
  const names = ["Third", "Fourth", "Second"], ok = M.foodBuy(market(3), names), high = M.foodBuy(market(13), names), none = M.foodBuy(market(), names);
  const line = (b: ReturnType<typeof M.foodBuy>): string => b?.lines.join(" | ") ?? "";
  const lone = rank("Second", { ...market(), current: idle.current }).step;
  cases.push(["8. D.2: an ask under the ceiling bought for Second; one above refused; none on sale — the line, in Second's why too",
    ok?.offer?.code === "salmon" && ok.offer.rule === 0 && ok.eater === "Second" && !!ok.who && !high?.offer && /no food on the exchange under 0\.03 gold a HP/.test(line(high)) && /no food on the exchange under 0\.03 gold a HP/.test(line(none))
      && lone.reason?.rule === "lone" && /no food on the exchange under 0\.03 gold a HP/.test(lone.why),
    `at 3: ${ok?.who} buys ${ok?.offer?.why} for ${ok?.eater}\n     at 13: ${line(high)}\n     none: ${line(none)}\n     ${said(lone)}`]);
  void sec;
}

let bad = 0;
for (const [name, ok, detail] of cases) { if (!ok) bad++; console.log(`${ok ? "ok  " : "FAIL"} ${name}\n     ${detail}`); }
console.log(bad ? `check-free-hours: ${bad} of ${cases.length} failed` : `check-free-hours: ${cases.length} cases ok`);
process.exit(bad ? 1 : 0);
