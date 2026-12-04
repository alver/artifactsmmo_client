// Task 079: the emperor's potions — on the live World of 18:48 UTC on 12-02 (scripts/fixtures/world-2026-12-02-1848.json) with
// First and Fifth at combat 50 as the cap leaves them (check-cap's World: XP 0, max HP +5 a level, the Amulet of the Grand Master
// banked), stage 5 in force (its_malefic and cult_destroyer listed), nothing running:
//   1. (A) the emperor's demand open, a 50 admitted only with a potion of the fleet's brewing, none banked → the alchemy holder
//      (Third) has the stock's need — a `stock:` parent whose why says "for the Cultist Emperor's spawn", its leaves (the brew, its
//      glowstem) candidates of rule `need` (a need of the fighters' kit), every worker's and no fighter's, never bought;
//   2. (A) the stock banked → no need;
//   3. (A) a set worn that admits the emperor with no potion (the Bloodblade, two Mithril Rings, the mithril helm, platebody and
//      platelegs on each 50; on this World no single piece does, and the potions the plan names pay their brewing) → no stock;
//   4. (A) the Cult of Darkness up with the stock banked → both 50s are members, each for the spawn's time (not its stacks');
//   5. (B) the Portal up while both 50s are in the raid's step (a party step; and a listed raid that opens before the spawn ends)
//      → the workers are its members, as before 077;
//   6. (B) the Portal up and Fifth free (First in the raid's step) → no worker;
//   7. (D) `buy` mithril_ring (2, at most 20,000, when cultist_cloak), no cloak held → the ring is no bought candidate, no purchase;
//   8. (D) a cloak banked, the ring on sale at 20,000 → the pair bought for First (the copies its need asks), and no third;
//   9. (D) on sale at 20,001 → none; and the parser names a bad `buy` (an unknown code, no count) and keeps the good one.
// Without `buy` the ring is never bought: check-cap's case 8.
// node --import tsx scripts/check-emperor.mts [debug]
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { rank } from "../src/plan/planner/decide";
import * as C from "../src/plan/planner/consumables";
import { eventMembers, eventOf, spawnOf } from "../src/plan/planner/events";
import { candidatesOf } from "../src/plan/planner/gear";
import { parseStages } from "../src/plan/planner/stage";
import type { Parent } from "../src/plan/planner/supply";
import type { Character } from "../src/types/api";
import type { Stage, Step, World } from "../src/plan/planner/types";
import { toolsMade } from "./tools-made.mts";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-02-1848.json", "utf8")) as { world: World }).world;
const debug = process.argv[2] === "debug";
type O = { bank?: Record<string, number>; stage?: (s: Stage) => Stage; worn?: Record<string, string>; current?: World["current"]; market?: number };
/** check-cap's World: First and Fifth at 50, stage 5 (as `stage` changes it), the bank as `bank` says; `worn`: on both 50s. */
const worldOf = (o: O = {}): World => {
  const characters = fx.characters.map((c) => (c.name === "First" || c.name === "Fifth" ? { ...c, level: 50, xp: 0, max_hp: c.max_hp + 5 * (50 - c.level), hp: c.max_hp + 5 * (50 - c.level), ...o.worn } : c) as Character);
  const want: Record<string, number> = { amulet_of_the_grand_master: 5, ...o.bank };
  const bank = fx.bank.map((b) => ({ ...b, quantity: want[b.code] ?? b.quantity })).filter((b) => b.quantity > 0);
  for (const [code, quantity] of Object.entries(want)) if (quantity > 0 && !bank.some((b) => b.code === code)) bank.push({ code, quantity });
  const stages = fx.stages!.map((s) => (s.name.startsWith("5") && o.stage ? o.stage(s) : s));
  const market = o.market ? { orders: [{ id: "r0", code: "mithril_ring", price: o.market, quantity: 5, account: "someone" }], refs: { mithril_ring: { price: 20_000, n: 1, from: "asks" as const } }, spent: 0, account: "us" } : undefined;
  return toolsMade({ ...fx, characters, bank, stages, current: o.current ?? {}, blocked: {}, bankGold: 100_000, market, config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"] });
};
const fn = <T,>(k: string, m: object): T | undefined => (m as Record<string, unknown>)[k] as T | undefined; // 9f35c9e has none
const stockParents = (w: World, n: string): Parent[] => fn<typeof stockParents>("eventStockParents", C)?.(w, n) ?? [];
const said = (s: Step): string => `${s.character}: [${s.reason?.rule}] ${s.target} — ${s.why.slice(0, 160)}`;
const cases: [string, boolean, string][] = [];
const EMP = /for the Cultist Emperor's spawn/;
const up = (w: World, code: string) => { const e = spawnOf(eventOf(code)!, w.now)!; return eventMembers(e, { ...w, events: [...w.events, e] }); };
type Stock = { event: string; code: string; want: number };
const stockOf = (w: World): Record<string, number> => Object.fromEntries((fn<(w: World) => Stock[]>("eventStocks", C)?.(w) ?? []).filter((s) => s.event === "cult_of_darkness").map((s) => [s.code, s.want]));

// ── A. the stock ──
const w1 = worldOf(), emp = stockParents(w1, "Third").filter((p) => EMP.test(p.label));
{
  const r = rank("Third", w1), brew = r.supply.filter((c) => emp.some((p) => c.step.parent === p.key));
  const others = ["Second", "Fourth"].map((n) => stockParents(w1, n).filter((p) => EMP.test(p.label)).length), fighters = ["First", "Fifth"].map((n) => rank(n, w1).supply.filter((c) => emp.some((p) => c.step.parent === p.key) && c.step.work.kind !== "kill").length); // task 084 (D): a capped fighter's parent for its kills alone
  const offers = (r.market ?? []).filter((o) => emp.some((p) => o.via?.includes(p.key)) && o.rule === 0);
  if (debug) for (const c of brew) console.log(`  ${c.target.key} need ${c.need} gear ${c.gear} fit ${c.fit} — ${c.step.why}`);
  cases.push(["1. A: the emperor's demand open, a 50 admitted only with a brewed potion, none banked — the alchemy holder's need, rule `need`", emp.length > 0 && brew.length > 0 && brew.every((c) => c.need && c.gear) && others.every((n) => n === emp.length) && fighters.every((n) => n === 0) && !offers.length,
    `the stock: ${emp.map((p) => p.label.slice(0, 150)).join(" | ") || "none"} · Third's brew: ${brew.map((c) => `${c.target.key} (need ${!!c.need}, first tier ${!!c.gear})`).join(", ") || "none"} · Third ${said(r.step)}`]);
}
const BANKED = Object.fromEntries(emp.map((p) => [p.key.slice(6), p.demand[0][1]]));
{
  const w = worldOf({ bank: BANKED }), left = stockParents(w, "Third").filter((p) => EMP.test(p.label)).map((p) => p.label.slice(0, 80));
  cases.push(["2. A: the stock banked — no need", emp.length > 0 && !left.length, `banked ${JSON.stringify(BANKED)} · still asked: ${left.join(" | ") || "none"}`]);
}
{
  const KIT = { weapon_slot: "bloodblade", ring1_slot: "mithril_ring", ring2_slot: "mithril_ring", helmet_slot: "mithril_helm", body_armor_slot: "mithril_platebody", leg_armor_slot: "mithril_platelegs" };
  const w = worldOf({ worn: KIT }), left = stockOf(w);
  cases.push(["3. A: a set worn that admits the emperor alone (the Bloodblade, two Mithril Rings, the mithril helm, platebody, platelegs) — no stock asked", emp.length > 0 && !Object.keys(left).length, `asked: ${JSON.stringify(left)}`]);
}
{
  const p = up(worldOf({ bank: BANKED }), "cult_of_darkness"), m = p.members;
  cases.push(["4. A: the Cult of Darkness up with the stock banked — both 50s for the spawn's time", emp.length > 0 && ["First", "Fifth"].every((n) => m.some((x) => x.name === n)) && m.every((x) => !/its stacks buy/.test(x.why)),
    p.line.slice(p.line.indexOf("members:"))]);
}

// ── B. the hunter leaves a spawn it cannot attend ──
const RAID: Step = { key: "raid", target: "kill:pixie", character: "", as: "objective", work: { kind: "kill", monster: "pixie" }, units: 10, hours: 1, score: 0, why: "the raid", party: { key: "raid", boss: "pixie", leader: "First", avg: 50, p: 0.95, turns: 50, members: [] } } as unknown as Step;
const inRaid = (...names: string[]): World["current"] => Object.fromEntries(names.map((n) => [n, { ...RAID, character: n }]));
const workersIn = (p: ReturnType<typeof up>): string[] => p.members.map((x) => x.name).filter((n) => !["First", "Fifth"].includes(n));
{
  const a = up(worldOf({ current: inRaid("First", "Fifth") }), "portal_demon");
  const w0 = worldOf(), due = { ...w0, raids: { enchanted_fairy: { code: "enchanted_fairy", monster: "pixie", next: w0.now + 30 * 60_000, hours: 12, status: "finished_success" } } };
  const b = up(due, "portal_demon");
  cases.push(["5. B: the Portal up while the 50s are in the raid's step (or a listed raid opens before it ends) — the workers are members", workersIn(a).length > 0 && workersIn(b).length > 0,
    `in the step: ${a.line.slice(a.line.indexOf("members:"), a.line.indexOf("members:") + 260)} · the raid due: members ${b.members.map((x) => x.name).join(", ") || "none"}`]);
}
{
  const p = up(worldOf({ current: inRaid("First") }), "portal_demon");
  cases.push(["6. B: the Portal up and Fifth free — no worker", p.members.some((x) => x.name === "Fifth") && !workersIn(p).length, p.line.slice(p.line.indexOf("members:"), p.line.indexOf("members:") + 300)]);
}

// ── D. a stage's `buy` ──
const BUY = (s: Stage): Stage => ({ ...s, buy: { mithril_ring: { count: 2, max: 20_000, when: "cultist_cloak" } } } as Stage);
/** Whoever decides first and buys the ring (a worker's rule `market`: a fighter buys only while no worker is on). */
const ringBuy = (w: World): { bought: boolean; step: Step; units: number } => {
  const c = candidatesOf(w.characters.find((x) => x.name === "First")!, w);
  const steps = ["Second", "Third", "Fourth", "First", "Fifth"].map((n) => rank(n, w).step), buy = steps.find((s) => s.target === "buy:mithril_ring" && s.reason?.rule === "market");
  return { bought: c.bought.has("mithril_ring"), step: buy ?? steps[0], units: buy?.units ?? 0 };
};
{
  const a = ringBuy(worldOf({ stage: BUY, market: 20_000 }));
  cases.push(["7. D: `buy` and no cloak held — the ring is no bought candidate, no purchase", !a.bought && !a.units, `candidate ${a.bought} · First ${said(a.step)}`]);
}
{
  const steps: string[] = [];
  let held = 0;
  for (let i = 0; i < 3; i++) {
    const b = ringBuy(worldOf({ stage: BUY, market: 20_000, bank: { cultist_cloak: 1, mithril_ring: held } }));
    steps.push(`${held} held: ${b.units ? `${b.step.character} buys ${b.units} — ${b.step.why.slice(0, 120)}` : `no purchase (candidate ${b.bought})`}`);
    held += b.units;
  }
  const w = worldOf({ stage: BUY, market: 20_000, bank: { cultist_cloak: 1 } }), fifth = candidatesOf(w.characters.find((x) => x.name === "Fifth")!, w).bought.has("mithril_ring");
  cases.push(["8. D: a cloak banked, on sale at 20,000 — two bought (First's), no third", held === 2 && /no purchase/.test(steps[2]) && !fifth, `${steps.join(" · ")} · Fifth's candidate: ${fifth}`]);
}
{
  const a = ringBuy(worldOf({ stage: BUY, market: 20_001, bank: { cultist_cloak: 1 } }));
  const text = JSON.stringify({ stages: [{ name: "5", fighters: 50, buy: { mithril_ring: { count: 2, max: 20000, when: "cultist_cloak" }, no_such_ring: { count: 1, max: 1, when: "cultist_cloak" }, ruby_ring: { max: 5, when: "cultist_cloak" } } }] });
  const p = parseStages(text);
  cases.push(["9. D: on sale at 20,001 — none; the parser names a bad `buy` and keeps the good one", !a.units && JSON.stringify(p.stages[0].buy) === JSON.stringify({ mithril_ring: { count: 2, max: 20000, when: "cultist_cloak" } }) && p.unknown.length === 2,
    `First ${said(a.step)} · parsed ${JSON.stringify(p.stages[0].buy)}; ${p.unknown.join("; ")}`]);
}

let failed = 0;
for (const [name, ok, detail] of cases) { if (!ok) failed++; console.log(`${ok ? "ok  " : "FAIL"} ${name}\n     ${detail}`); }
console.log(failed ? `check-emperor: ${failed} of ${cases.length} failed` : `check-emperor: ${cases.length} cases ok`);
process.exit(failed ? 1 : 0);
