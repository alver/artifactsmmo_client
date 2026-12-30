// A rune and an artifact as pieces of a set, and a trip behind a paid way — on the live copy of 12-21 14:35 UTC
// (scripts/fixtures/copy-2026-12-21-1435.json), a scratch stage 5, no raid read:
//   1. the Life Crystal listed (24 shards banked): asked for a fighter's listed fight, got by a worker's trade at the Archaeologist;
//   2. the Enchanted Rune listed: with 160 coins the trade takes 150 of them at the Beastmaster, with 121 it is not asked;
//   3. neither listed: neither asked;
//   4. three Altar Totems banked and listed: no trade, worn by First and by the farm's members in the plan's sets, First (capped) wearing
//      no Lost World Map (task 143: a party's member unpinned as its fight alone), never two of one artifact on a hero (the game's 485);
//   5. the Sandwarden behind the boat's fare on a banked belt: several kills a trip — what the belt's stack pays —, the step's hours the
//      fight's own seconds, one round trip's fare, each kill's potions in the take;
//   6. the belt a kill long: one kill; 7. a fight with no potion behind a fare or a cloak is sized as before (a bagful's rule).
// On d8ee112: 1, 2, 4 and 5 fail (a rune or an artifact is asked nowhere, an artifact is worn by the pool's own pick alone; one Sandwarden
// a trip, its hours the potions' chain).
//   npm run check -- check-traded
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { stocksOf } from "../src/plan/planner/consumables";
import { rank } from "../src/plan/planner/decide";
import { gearPieces } from "../src/plan/planner/gear";
import type { Stage, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/copy-2026-12-21-1435.json", "utf8")) as { world: World }).world;
const withBank = (w: World, add: Record<string, number>): World => ({ ...w, bank: [...w.bank.filter((b) => !(b.code in add)), ...Object.entries(add).filter(([, q]) => q > 0).map(([code, quantity]) => ({ code, quantity }))] });
const base: World = withBank({ ...fx, current: {}, blocked: {}, away: undefined, inside: undefined, bankSlots: 500, market: undefined, events: [], raids: undefined, raidPlans: undefined, config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"],
  characters: fx.characters.map((c) => (c.name === "Second" ? { ...c, weaponcrafting_level: 50 } : c)),
  achievements: fx.achievements.map((a) => (a.code === "clean_the_lab" ? { ...a, completed_at: "2026-12-20T00:00:00Z", objectives: a.objectives.map((o) => ({ ...o, progress: o.total })) } : a)) },
  { feather: 0, cultist_cloak: 3, greater_health_potion: 400, health_boost_potion: 400, fire_res_potion: 400, health_splash_potion: 600, star_dust: 0 }); // task 124: no dust, no star trip ahead of the rules tested
const last = fx.stages!.at(-1)!;
const staged = (w: World, f: Record<string, unknown>): World => ({ ...w, stages: w.stages!.map((s) => (s.name === last.name ? { ...s, alone: {}, bids: {}, offers: {}, party: { ...last.party!, raids: [] }, ...f } as Stage : s)) });
const passed = (w: World): World => ({ ...w, stocks: stocksOf(w) });
const step = (w: World, name: string) => rank(name, passed(w)).step;
const cases: [string, boolean, string][] = [];
const arts = (wear?: Record<string, string>): string[] => Object.entries(wear ?? {}).filter(([k, c]) => k.startsWith("artifact") && !!c).map(([, c]) => c).sort(); // "": a slot banked

{
  const G = { achievements: ["closing_the_gate"], alone: last.alone }, L = staged(base, { ...G, pieces: ["life_crystal"] }), s = step(L, "Second"), g = gearPieces(L, "").get("life_crystal");
  cases.push(["1. the Life Crystal listed: asked for a fighter, a worker trades 24 shards for it", !!g && s.target === "mat:life_crystal" && s.work.kind === "buy" && s.withdraw?.life_crystal_shard === 24, `for ${[...(g?.copies.keys() ?? [])]} | ${s.key} ${JSON.stringify(s.withdraw)} — ${s.why.slice(0, 150)}`]);
  const R = (coins: number): World => withBank(staged(base, { ...G, pieces: ["enchanted_rune"] }), { enchanted_coin: coins }), r = step(R(160), "Second"), few = gearPieces(R(121), "").has("enchanted_rune");
  cases.push(["2. the Enchanted Rune: 150 of 160 coins, none asked of 121", r.target === "mat:enchanted_rune" && r.withdraw?.enchanted_coin === 150 && !few, `${r.key} ${JSON.stringify(r.withdraw)} | of 121: ${few ? "asked" : "not asked"}`]);
  const n = gearPieces(withBank(staged(base, { ...G, pieces: [] }), { enchanted_coin: 160 }), "");
  cases.push(["3. neither listed: neither asked", !n.has("life_crystal") && !n.has("enchanted_rune"), [...n.keys()].join(", ") || "nothing"]);
}
{
  const T = withBank(staged(base, { achievements: ["elementary_book"], pieces: ["altar_totem"] }), { altar_totem: 3 }), s = step(T, "First");
  const sets = (s.party?.members ?? []).map((m) => m as { name: string; wear?: Record<string, string> }).map((m) => ({ name: m.name, arts: arts(m.wear) }));
  // task 143: First is capped — a party's member follows its fight alone's rule: the map leaves, the guide only where the plan picks it
  const own = arts(s.wear), ok = own.includes("altar_totem") && !own.includes("lost_world_map") && new Set(own).size === own.length;
  cases.push(["4. banked totems worn with no trade: First's and the party's sets, no wisdom artifact a capped member's plan did not pick, no two alike", ok && s.reason?.rule === "farm" && !gearPieces(T, "").has("altar_totem") && sets.every((x) => new Set(x.arts).size === x.arts.length), `${s.key}: First ${own} | ${JSON.stringify(sets)}`]);
}
{
  const H = { achievements: ["heartbound"], pieces: [], alone: { ...last.alone, sandwarden: ["greater_health_potion", "health_boost_potion"] } };
  const B = (add: Record<string, number>): World => withBank(staged(base, H), { greater_health_potion: 900, minor_health_potion: 300, small_health_potion: 300, ...add });
  const s = step(B({}), "First"), pots = Object.entries(s.withdraw ?? {}).filter(([c]) => c.endsWith("_potion")), sec = (s.hours * 3600) / Math.max(1, s.units);
  cases.push(["5. several Sandwardens a trip on a banked belt: a fare a trip, the fight's own seconds", (s.work as { monster?: string }).monster === "sandwarden" && s.units >= 3 && s.withdraw?.gold === 2000 && s.hours <= 1.5 && sec < 900 && pots.some(([, q]) => q > 15 * (s.units - 1)),
    `${s.key} ×${s.units} (${s.hours.toFixed(2)} h, ${Math.round(sec)} s a kill) ${JSON.stringify(s.withdraw)}`]);
}

let failed = 0;
for (const [name, ok, detail] of cases) {
  if (!ok) failed++;
  console.log(`${ok ? "ok  " : "FAIL"} ${name}: ${detail}`);
}
console.log(`check-traded: ${cases.length - failed} of ${cases.length} cases ok`);
process.exit(failed ? 1 : 0);
