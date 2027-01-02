// Task 147 (A, B, C): the farm's plan and its block. The 00:00 snapshot of 01-02 (scripts/fixtures/world-2027-01-02-0000.json: the five at
// 50 but Third 47, the thirds Second and Fourth; the Empress's three blocks of 23:03 stored — First, Second and Fourth on the 22:56 plan's sets —
// the three Healing Aura Runes, the Hell Reaper and the Darkforged Plates banked; Health Splash 459, Fire Res 218 under the Sun's window), the
// stage's drop codes deleted (the day's tidy done), nobody on a step or a trip, the farm's sets searched as the runtime does (farmSearch to
// the end):
//   1. A: Fifth off (one trio: First, Second, Fourth), the blocks gone, the farm's potions laid in and the floor at 90% — its plan "held"
//      wins 93.4% (the floor admits it, under its margin), its kept sets 99.2%: the farm's plan is the kept sets; with none kept the farm
//      waits, said ("its best plan wins 93%, under 90% and the gate's margin");
//   2. B, C: the World as stored (the blocks held; the five's event trip of 00:00 and their steps cleared): the farm is a candidate — a
//      trio whose sets are not the blocked ones, clear of the bar — or waits, said; Second's decision the farm's brew or leaf (rule
//      `farm-kit`), Fourth's that or its leaf's bid (the market rule: the Sunflower the farm wants), Third's the kitchen (a rule above
//      `farm-kit`, as on the start); none a `fallback`;
//   3. B on the laid World: the farm's plan refused — its members blocked on its sets — and the search settled again: the farm plays
//      other sets clear of the bar;
//   4. A: the blocks gone and the farm's potions laid in (every trio's kept sets 98-99.7%): the farm takes the trio whose won fight costs
//      the least chain, not the first in the order (First, Second, Fourth).
// On 0fd9d99 (147's start) this check does not load (farmTrios, FARM_MARGIN); its cases there (D:/Temp/147/start.mts, the report): the
// plan "held" plays whenever the floor admits it, the first trio that passes plays, a block holds its member out of every set for 24 h
// and the farm asks nothing meanwhile.  npm run check -- check-farm-plan
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { FARM_MARGIN, farmSearch, farmTrios, partyChoice } from "../src/plan/planner/party";
import { rank } from "../src/plan/planner/decide";
import { fightSig } from "../src/plan/bis";
import { potionSec } from "../src/plan/xp";
import type { Step, World } from "../src/plan/planner/types";
import type { PartyPlan } from "../src/plan/planner/party";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const BOSS = "sandwhisper_empress";
const fx = (JSON.parse(await readFile("scripts/fixtures/world-2027-01-02-0000.json", "utf8")) as { world: World }).world;
const LAID: Record<string, number> = { health_splash_potion: 3000, air_res_potion: 500, health_boost_potion: 500, fire_res_potion: 5000 };
type Opts = { laid?: boolean; blocks?: boolean; minWin?: number; off?: string[] };
function worldOf(o: Opts = {}): World {
  const laid = o.laid ? LAID : {};
  return { ...fx, current: {}, away: undefined, inside: undefined, farmSets: undefined, ...(o.blocks === false ? { blocked: {} } : {}),
    bank: [...fx.bank.filter((b) => !(fx.drop ?? []).includes(b.code) && !(b.code in laid)), ...Object.entries(laid).map(([code, q]) => ({ code, quantity: q + (fx.bank.find((b) => b.code === code)?.quantity ?? 0) }))],
    config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on, ...Object.fromEntries((o.off ?? []).map((n) => [n, false])) }, risk: { ...(fx.config.risk as object), ...(o.minWin != null ? { minWin: o.minWin } : {}) } } as World["config"] };
}
/** The sets as the runtime settles and keeps them (state/planner.ts farmSearchCheck). */
const settled = (w: World): World => {
  let a = farmSearch({ ...w }, BOSS);
  for (let i = 0; i < 400 && a.pending; i++) a = farmSearch({ ...w }, BOSS);
  return { ...w, farmSets: a.sets.length ? { [BOSS]: a.sets } : undefined };
};
const names = (p?: PartyPlan): string => p?.members.map((x) => x.name).join("+") ?? "none";
const sayPlan = (p?: PartyPlan & { under?: true }): string => (p ? `${names(p)} ${(100 * p.p).toFixed(1)}%${p.from ? ` (${p.from})` : " (held)"}${p.under ? " under the bar" : ""}` : "none");
const line = (s: Step): string => `${s.character} [${s.reason?.rule}] ${s.target} ×${s.units}: ${s.why.slice(0, 110)}`;
const cases: [string, boolean, string][] = [];

// 1. the better of "held" and the kept sets; none clears: the wait, said — the floor at 90%: the plan "held" (93.4%) inside the margin
{
  const floor = 0.9, base = worldOf({ laid: true, blocks: false, minWin: floor, off: ["Fifth"] }), held = farmTrios(base, BOSS);
  const w = settled(base), t = farmTrios(w, BOSS), pc = partyChoice(base, "First");
  const ok = t.plan?.from === "the farm's search" && !t.plan.under && t.plan.p >= floor + FARM_MARGIN && !!held.plan?.under && held.plan.p >= floor && held.plan.p < floor + FARM_MARGIN
    && !!pc?.farm && /^its best plan wins \d+%, under 90% and the gate's margin$/.test(pc.waits ?? "");
  cases.push(["1. held admitted at the floor, under the margin; the kept sets higher: the farm's plan is the kept sets; with none kept, the wait, said", ok,
    `the floor 90%: kept ${sayPlan(t.plan)} | none kept: ${sayPlan(held.plan)}; First: ${pc?.waits ?? (pc ? `plays ${names(pc.plan)}` : "none")}`]);
}
// 2, 3. the World as stored
{
  const w = settled(worldOf()), t = farmTrios(w, BOSS), lead = t.plan?.members[0].name ?? "First", pc = partyChoice(w, lead);
  const blocks = Object.entries(w.blocked).filter(([k]) => k.startsWith(`kill:${BOSS}@`));
  const clear = (p: PartyPlan): boolean => p.members.every((x) => { const b = w.blocked[`kill:${BOSS}@${x.name}`]; return !b || b.set !== fightSig(Object.values(x.slots).filter((c): c is string => !!c)); });
  const steps = ["Second", "Third", "Fourth"].map((n) => rank(n, w).step);
  const ok = blocks.length === 3 && !!t.plan && clear(t.plan) && (t.plan.under ? /^its best plan wins/.test(pc?.waits ?? "") : !!pc?.farm)
    && steps.every((s) => s.reason?.rule !== "fallback") && steps[0].reason?.rule === "farm-kit" && steps[1].reason?.rule === "cook"
    && (steps[2].reason?.rule === "farm-kit" || (steps[2].reason?.rule === "market" && /^bid:(sunflower|nettle_leaf|algae)$/.test(steps[2].target)));
  cases.push(["2. the blocks stored: the farm a candidate on sets not blocked (or its wait, said); Second's and Fourth's the farm's potions, Third the kitchen, none a fallback", ok,
    `${blocks.length} blocks; the farm: ${sayPlan(t.plan)} — ${lead}: ${pc ? (pc.waits ? `waits: ${pc.waits}` : `plays ${names(pc.plan)}`) : "none"} | ${steps.map(line).join(" | ")}`]);
}
// 3. B on the laid World: the farm's plan refused — its members blocked on its sets — another set plays (the search, settled again, skips them)
{
  const w = settled(worldOf({ laid: true, blocks: false })), t = farmTrios(w, BOSS);
  const sig = (x: { slots: object }): string => fightSig(Object.values(x.slots).filter((c): c is string => !!c));
  const own = Object.fromEntries((t.plan?.members ?? []).map((x) => [`kill:${BOSS}@${x.name}`, { until: w.now + 86_400_000, why: "forecast 74% at the gate, below the floor 75%", level: 50, set: sig(x) }]));
  const wb = settled({ ...w, blocked: own }), again = farmTrios(wb, BOSS);
  const clear = !!again.plan && !again.plan.under && again.plan.members.every((x) => !own[`kill:${BOSS}@${x.name}`] || own[`kill:${BOSS}@${x.name}`].set !== sig(x));
  cases.push(["3. B: a block holds its member out of the set it was written on alone — the plan refused, the farm plays other sets clear of the bar", !!t.plan && clear,
    `refused: ${sayPlan(t.plan)}; then ${sayPlan(again.plan)} — ${(again.plan?.members ?? []).map((x) => `${x.name} ${own[`kill:${BOSS}@${x.name}`] ? (own[`kill:${BOSS}@${x.name}`].set === sig(x) ? "the blocked set" : "another set") : "no block"}`).join(", ")}`]);
}
// 4. the least chain a won fight of the trios that clear the bar
{
  const w = settled(worldOf({ laid: true, blocks: false })), t = farmTrios(w, BOSS);
  const chain = (p: PartyPlan): number => p.members.reduce((s, x) => s + Object.entries(x.use).reduce((u, [c, q]) => u + (q > 0 ? q * potionSec(c) : 0), 0), 0) / p.p;
  const clearing = t.plans.filter((p) => p.p >= 0.75 + FARM_MARGIN), least = [...clearing].sort((a, b) => chain(a) - chain(b))[0];
  const ok = clearing.length >= 2 && !!least && names(t.plan) === names(least) && names(clearing[0]) !== names(t.plan);
  cases.push(["4. of the trios that clear the bar, the least chain a won fight, not the first in the order", ok,
    `the trios: ${t.plans.map((p) => `${sayPlan(p)} chain ${Math.round(chain(p))} s`).join(", ")} → ${sayPlan(t.plan)}`]);
}

let bad = 0;
for (const [why, ok, got] of cases) { if (!ok) bad++; console.log(`${ok ? "ok  " : "FAIL"} ${why}\n     ${got}`); }
console.log(bad ? `check-farm-plan: ${bad} of ${cases.length} cases failed` : `check-farm-plan: ${cases.length} of ${cases.length} cases ok`);
process.exit(bad ? 1 : 0);
