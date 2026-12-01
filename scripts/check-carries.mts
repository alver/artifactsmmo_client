// Task 045: a craft's walks once a bagful (B), the day's alchemy offerings a need of the alchemy holder (C.2), the party's
// potions kept from a fight alone (D) — on the World of 14:04 UTC on 11-28 (scripts/fixtures/world-2026-11-28-1404.json: the
// bank's 50 Greater Health Potions and 358 splash potions, Third at alchemy 37), every character on, nothing running, the
// fixture's stages with alchemy named (stage.json's, as check-alchemy has them):
//   1. B: a craft of three bagfuls is priced with three round trips bank ↔ workshop — 42 steel bars (10 materials a run, the
//      mining holder Fourth's 152 places carry 15 runs: 3 trips), one bagful (15 bars) with one;
//   2. C.2: the alchemy offerings of First, Second, Fourth and Fifth (10 Minor Health Potions each, alchemy 17–18 under the
//      recipe's 20) are Third's step — a brew of the 40 potions (rule fed, "worker, the day's offerings"); with 40 in the bank,
//      none; a character that is not the holder gets no such step; it goes before the tier's scored candidates (the round is today's);
//   3. D: Fifth at combat 36 (its obsidian step blocked) takes no Greater Health Potion to its XP pick (on 23a495e: 3), at the
//      same verdict; with stage.json's `potions` naming none it takes them again; the lich trio still wears them (party.ts);
//   4. D: stage.json's `potions` is read, a code that is no potion left out and named.
// On 23a495e cases 1, 2 and 3 fail (4: no `potions` there). npm run check -- check-carries
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { rank } from "../src/plan/planner/decide";
import { makePlace, stepSec } from "../src/plan/planner/cost";
import { billOf } from "../src/plan/planner/supply";
import { partyPlan } from "../src/plan/planner/party";
import { parseStages } from "../src/plan/planner/stage";
import { CRAFT_SEC } from "../src/plan/xp";
import type { Character } from "../src/types/api";
import type { World } from "../src/plan/planner/types";
import { toolsMade } from "./tools-made.mts"; // task 046: the open tools made — what this check tests is not the tool rule
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-11-28-1404.json", "utf8")) as { world: World }).world;
const ALL = ["First", "Second", "Third", "Fourth", "Fifth"];
const NAMED: World["stages"] = fx.stages!.map((s, i) => ({ ...s, gathering: { ...s.gathering, alchemy: [40, 40, 45][i] ?? 50 } })); // stage.json's: alchemy named (check-alchemy)
const worldOf = (o: Partial<World> & { patch?: Record<string, Partial<Character>>; drop?: string[]; add?: Record<string, number> } = {}): World => {
  const { patch, drop, add, ...rest } = o;
  return toolsMade({
    ...fx, current: {}, costs: {}, market: undefined, blocked: {}, stages: NAMED, ...rest,
    bank: [...fx.bank.filter((b) => !drop?.includes(b.code) && !(add && b.code in add)), ...Object.entries(add ?? {}).map(([code, quantity]) => ({ code, quantity }))],
    characters: fx.characters.map((c) => ({ ...c, ...patch?.[c.name] }) as Character),
    config: { ...DEFAULTS, ...fx.config, on: Object.fromEntries(ALL.map((n) => [n, true])), roles: DEFAULTS.roles } as World["config"],
  });
};
const cases: [string, boolean, string][] = [];
const h = (x: number): string => `${(x * 3600).toFixed(0)} s`;

// ── 1. B: three bagfuls, three round trips ──
{
  const w = worldOf({ drop: ["steel_bar"] });
  const trip = stepSec(makePlace({ kind: "craft", code: "steel_bar" }, w)); // one round trip bank ↔ the forge, its bank moves
  const crafts = (n: number): number => billOf(w, "Fourth", [["steel_bar", n]]).crafts;
  const [c42, c15] = [crafts(42), crafts(15)];
  cases.push(["1. 42 steel bars (three bagfuls of Fourth's 152 places) are priced with three round trips, 15 (one bagful) with one",
    Math.abs(c42 * 3600 - (42 * CRAFT_SEC + 3 * trip)) < 1e-6 && Math.abs(c15 * 3600 - (15 * CRAFT_SEC + trip)) < 1e-6,
    `42 bars: ${h(c42)} (want ${42 * CRAFT_SEC} + 3 × ${trip.toFixed(0)}); 15 bars: ${h(c15)} (want ${15 * CRAFT_SEC} + ${trip.toFixed(0)})`]);
}

// ── 2. C.2: the day's alchemy offerings, the holder's brew ──
{
  // task 062: a roomy bank (bankSlots undefined) — the Adventurer Pants' tidy would go first, and the tidy is not this case
  const offerings = ["First", "Second", "Fourth", "Fifth"].map((name) => ({ name, code: "minor_health_potion", quantity: 10 })), bankSlots = undefined;
  // task 055 (B): the Flying Boots the bank feeds are made first (a piece first) — banked here: this case is the brew
  const s = rank("Third", worldOf({ offerings, bankSlots, drop: ["minor_health_potion"], add: { flying_boots: 1 } })).step;
  const banked = rank("Third", worldOf({ offerings, bankSlots, add: { minor_health_potion: 40, flying_boots: 1 } })).step;
  const other = rank("Fourth", worldOf({ offerings, bankSlots, drop: ["minor_health_potion"] })).step;
  cases.push(["2. four open alchemy offerings → Third (the alchemy holder) brews their 40 Minor Health Potions; with 40 banked, not; Fourth, not",
    s.target === "mat:minor_health_potion" && s.units === 40 && s.reason?.rule === "fed" && s.why.startsWith("worker, the day's offerings") && banked.target !== s.target && other.target !== s.target,
    `${s.reason?.rule} ${s.target} ×${s.units} (${s.hours.toFixed(2)} h): ${s.why.slice(0, 200)}; banked: ${banked.target}; Fourth: ${other.target}`]);
}

// ── 3. D: a fight alone leaves the party's potions in the bank ──
{
  const o = { patch: { Fifth: { level: 36, max_hp: fx.characters.find((c) => c.name === "Fifth")!.max_hp + 10 } }, blocked: { "src:piece_of_obsidian@Fifth": { until: fx.now + 864e5, why: "check" } } };
  const kept = rank("Fifth", worldOf(o)).step;
  const none = rank("Fifth", worldOf({ ...o, potions: [] })).step;
  const ghp = (s: typeof kept): number => s.withdraw?.greater_health_potion ?? 0;
  const lich = partyPlan(worldOf(), ["First", "Fifth", "Second"], "lich", { First: 40, Fifth: 40, Second: 40 });
  const worn = lich?.members.filter((m) => m.codes.includes("greater_health_potion")).map((m) => m.name) ?? [];
  cases.push(["3. Fifth's XP pick at 36 takes no Greater Health Potion (stage.json's list); with a list that names none it does; the lich trio wears them",
    kept.reason?.rule === "xp-pick" && ghp(kept) === 0 && ghp(none) > 0 && kept.fight?.p === none.fight?.p && worn.length > 0,
    `kept: ${kept.target} ${JSON.stringify(kept.withdraw)} (p ${kept.fight?.p}, ${kept.fight?.sec.toFixed(0)} s a win); no list: ${JSON.stringify(none.withdraw)} (p ${none.fight?.p}); the lich at 40: ${lich ? `p ${lich.p.toFixed(2)}, worn by ${worn.join(", ") || "nobody"}` : "no plan"}`]);
}

// ── 4. D: the file's `potions` ──
{
  const r = parseStages(JSON.stringify({ stages: [{ name: "s", fighters: 35 }], potions: ["greater_health_potion", "forest_bank_potion", "cooked_trout", "no_such_code"] }));
  cases.push(["4. stage.json's `potions` read; a code that is no potion (or unknown) left out and named",
    JSON.stringify(r.potions) === JSON.stringify(["greater_health_potion", "forest_bank_potion"]) && r.unknown.length === 2,
    `potions ${JSON.stringify(r.potions)}; left out: ${r.unknown.join(", ")}`]);
}

let bad = 0;
for (const [what, ok, detail] of cases) {
  console.log(`${ok ? "ok  " : "FAIL"} ${what}\n     ${detail}`);
  if (!ok) bad++;
}
console.log(bad ? `FAILED (${bad} of ${cases.length})` : `OK (${cases.length} cases)`);
process.exit(bad ? 1 : 0);
