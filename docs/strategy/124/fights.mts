// Task 124 (F.1, F.2): the New Year's Star in the fights, on the copy's World (D:/Temp/ammo-124/world.json, 12-22 10:56 UTC). A star, a totem
// or a crystal is put in the hero's own bag (its pool, past the pool hook); D's slots are simulated by taking the worn Novice Guide and Lost
// World Map off into the bag (the solve then searches all three artifact slots, the two still in the pool) — no engine change.
//   F.1 alone (reach.ts fightRec, the stage's own `alone` lines, winSecOf): First, Fifth, Second, Fourth at the hellhound, the dusk beetle,
//       the sandwarden, the efreet — held / + a star / D: + a star, an Altar Totem, the Life Crystal, the pinned two unpinned;
//       Rosenblood's trio (First + Second + Fourth, party.ts partyPlan "held") and the Fairy's raid (pixie: First + Fifth + Fourth) the same.
//   F.2 the Empress's trio and the Sun in 121's kits (docs/strategy/121/fights.mts: its belt of 100 of each potion) — + a star each, then +
//       a Champagne each (the stage's `potions` + champagne, 100 banked).
//   node --import tsx docs/strategy/124/fights.mts D:/Temp/ammo-124/world.json
import { readFileSync } from "node:fs";
(globalThis as { localStorage?: unknown }).localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 };
(globalThis as { fetch: unknown }).fetch = () => Promise.reject(new Error("no request"));
const { setDataReader } = await import("../../../src/catalog/load");
const { loadCatalog } = await import("../../../src/catalog");
const { loadAtlas } = await import("../../../src/catalog/atlas");
const { DEFAULTS } = await import("../../../src/plan/planner/config");
const { bankPlus } = await import("../../../src/plan/planner/forward");
const { partyPlan, partyCycle } = await import("../../../src/plan/planner/party");
const { fightRec, winSecOf } = await import("../../../src/plan/planner/reach");
import type { World } from "../../../src/plan/planner/types";
setDataReader(async (n: string) => JSON.parse(readFileSync(`public/data/${n}.json`, "utf8")));
await loadCatalog(); await loadAtlas();
const fx = JSON.parse(readFileSync(process.argv[2], "utf8")).world as World;
const H: World = { ...fx, current: {}, market: undefined, config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"] };
const PINNED = ["novice_guide", "lost_world_map"];
/** `codes` into each named hero's bag; `unpin`: its worn pinned artifacts taken off into the bag too. */
const give = (w: World, names: string[], codes: string[], unpin = false): World => ({ ...w, characters: w.characters.map((c) => {
  if (!names.includes(c.name)) return c;
  const r = { ...c } as Record<string, unknown>, inv = [...(c.inventory ?? [])];
  const add = (code: string): void => { const i = inv.findIndex((x) => x.code === code); if (i >= 0) inv[i] = { ...inv[i], quantity: inv[i].quantity + 1 }; else inv.push({ slot: inv.length + 1, code, quantity: 1 }); };
  for (const code of codes) if (![1, 2, 3].some((i) => r[`artifact${i}_slot`] === code)) add(code);
  if (unpin) for (const i of [1, 2, 3]) if (PINNED.includes(String(r[`artifact${i}_slot`]))) { add(String(r[`artifact${i}_slot`])); r[`artifact${i}_slot`] = ""; }
  return { ...r, inventory: inv } as typeof c;
}) });
/** A party's pieces banked, one a member (party.ts reads the bank, not the bags); `unpin` as give's. */
const bank = (w: World, names: string[], codes: string[], unpin = false): World => {
  const add = new Map<string, number>();
  for (const c of codes) add.set(c, (add.get(c) ?? 0) + names.length);
  return { ...(unpin ? give(w, names, [], true) : w), bank: bankPlus(w.bank, add) };
};
const PV: [string, (w: World, names: string[]) => World][] = [["held", (w) => w], ["+ a star each", (w, n) => bank(w, n, ["new_year_star"])], ["D", (w, n) => bank(w, n, ["new_year_star", "altar_totem", "life_crystal"], true)]];
const r2 = (x: number): number => Math.round(x * 100) / 100;
const pots = (u: Record<string, number>): string => Object.entries(u).filter(([, q]) => q > 0).map(([c, q]) => `${c} ${r2(q)}`).join(", ") || "none";
const arts = (codes: string[]): string => codes.filter((c) => /star|totem|crystal|pearl|doll|guide|world_map/.test(c)).join(",");
const D = ["new_year_star", "altar_totem", "life_crystal"];
const VARIANTS: [string, (w: World, names: string[]) => World][] = [["held", (w) => w], ["+ star", (w, n) => give(w, n, ["new_year_star"])], ["D", (w, n) => give(w, n, D, true)]];

if (!process.env.PARTY) console.log("== F.1 alone (p, s a win, potions a win, artifacts)");
if (!process.env.PARTY) for (const m of ["hellhound", "dusk_beetle", "sandwarden", "efreet_sultan"]) for (const n of ["First", "Fifth", "Second", "Fourth"]) {
  const cells = VARIANTS.map(([t, f]) => {
    const w = f(H, [n]), c = w.characters.find((x) => x.name === n)!, r = fightRec(c, w, m);
    return r ? `${t}: ${Math.round(100 * r.p)}% ${r.p > 0 ? Math.round(winSecOf(r, w, n, m)) : "-"} s [${pots(r.forecast.used ?? {})}] {${arts(r.codes)}}` : `${t}: no set`;
  });
  console.log(`${m} ${n} | ${cells.join(" | ")}`);
}
const party = (title: string, w0: World, names: string[], boss: string, vs: [string, (w: World, names: string[]) => World][]): void => {
  for (const [t, f] of vs) {
    const w = f(w0, names), p = partyPlan(w, names, boss, {}, "held");
    if (!p) { console.log(`${title} ${t}: no plan`); continue; }
    const u: Record<string, number> = {};
    for (const x of p.members) for (const [c, q] of Object.entries(x.use)) u[c] = (u[c] ?? 0) + (q as number);
    console.log(`${title} ${t}: p ${(100 * p.p).toFixed(1)}%, ${Math.round(p.dmg).toLocaleString("en-US")} damage a won fight, a win every ${p.p > 0 ? Math.round(partyCycle(w, p)) : "-"} s; potions a fight [${pots(u)}] | ${p.members.map((x) => `${x.name} {${arts(x.codes)}}`).join(" ")}`);
  }
};
console.log("== F.1 parties");
party("rosenblood First+Second+Fourth", H, ["First", "Second", "Fourth"], "rosenblood", PV);
party("the Fairy's raid (pixie) First+Fifth+Fourth", H, ["First", "Fifth", "Fourth"], "pixie", PV);

// F.2: 121's kit worlds (its belt: 100 of each potion, every one on the monster's `alone`)
const BELT = ["air_boost_potion", "air_res_potion", "earth_boost_potion", "earth_res_potion", "enhanced_health_potion", "fire_boost_potion", "fire_res_potion", "greater_health_potion", "health_boost_potion", "health_potion", "minor_health_potion", "small_health_potion", "water_boost_potion", "water_res_potion"];
const KITS: Record<string, string[]> = {
  emp_cheap: ["adamantite_sword", "moonlight_staff", "moonlight_staff", "adamantite_boots", "adamantite_boots", "adamantite_boots", "heart_amulet", "altar_totem", "altar_totem", "altar_totem", "life_crystal", "enchanted_rune", "fire_shield"],
  sun_fire_flame: ["fire_shield", "altar_totem", "life_crystal", "enchanted_rune"],
};
const kitWorld = (pieces: string[], monster: string, champagne = false): World => {
  const add = new Map<string, number>();
  for (const c of pieces) add.set(c, (add.get(c) ?? 0) + 1);
  for (const c of [...BELT, ...(champagne ? ["champagne"] : [])]) add.set(c, Math.max(100, add.get(c) ?? 0));
  return { ...H, bank: bankPlus(H.bank, add), stages: H.stages!.map((s) => ({ ...s, alone: { ...(s.alone ?? {}), [monster]: BELT } })), ...(champagne ? { potions: [...(H.potions ?? []), "champagne"] } : {}) };
};
console.log("== F.2 the Empress and the Sun in 121's kits");
for (const [boss, kit] of [["sandwhisper_empress", "emp_cheap"], ["sonnengott", "sun_fire_flame"]] as const) for (const names of [["First", "Fifth", "Second"], ["First", "Fifth", "Fourth"]]) {
  party(`${boss} ${kit} ${names.join("+")}`, kitWorld(KITS[kit], boss), names, boss, [["kit", (w) => w], ["+ a star each", (w, n) => bank(w, n, ["new_year_star"])]]);
  party(`${boss} ${kit} ${names.join("+")}`, kitWorld(KITS[kit], boss, true), names, boss, [["+ a star and a Champagne each", (w, n) => bank(w, n, ["new_year_star"])]]);
}
