// Task 121 (E, F): the fights the plan's phases ask, on today's World (world.json from the copy), in kits — what is held, and what is
// held with E's candidate pieces banked (one copy each) — with the board's belt (111's: the restore, boost and res potions seen at
// these monsters, 100 of each banked and named by every stage's `alone`). Alone: First, Fifth and Second (the 50s) by the planner's
// solve (reach.ts fightRec, the pool and the floor; winSecOf the seconds a win with its potions at their chain); a boss: the trios
// by party.ts partyPlan ("held": what the World holds, the kit's pieces banked). A row: p, the fight's seconds a win without the
// potions (fightSec), the potions a win, their chain in hours a win (xp.ts potionSec), the set.
//   node --import tsx docs/strategy/121/fights.mts <monster> <kit>[,<kit>…] → D:/Temp/ammo-121/fights/<monster>.json
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
(globalThis as { localStorage?: unknown }).localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 };
(globalThis as { fetch: unknown }).fetch = () => Promise.reject(new Error("no request"));
const ROOT = "G:/alex/projects/artifactsmmo";
const { setDataReader } = await import("../../../src/catalog/load");
const { loadCatalog, monster: monsterOf } = await import("../../../src/catalog");
const { loadAtlas } = await import("../../../src/catalog/atlas");
const { DEFAULTS } = await import("../../../src/plan/planner/config");
const { bankPlus } = await import("../../../src/plan/planner/forward");
const { partyPlan } = await import("../../../src/plan/planner/party");
const { fightRec, winSecOf } = await import("../../../src/plan/planner/reach");
const { potionSec } = await import("../../../src/plan/xp");
import type { World } from "../../../src/plan/planner/types";
setDataReader(async (n: string) => JSON.parse(readFileSync(`${ROOT}/public/data/${n}.json`, "utf8")));
await loadCatalog(); await loadAtlas();
const BELT = ["air_boost_potion", "air_res_potion", "earth_boost_potion", "earth_res_potion", "enhanced_health_potion", "fire_boost_potion", "fire_res_potion", "greater_health_potion", "health_boost_potion", "health_potion", "minor_health_potion", "small_health_potion", "water_boost_potion", "water_res_potion"];
export const KITS: Record<string, string[]> = {
  held: [],
  fire: ["fire_shield"],
  fire_pants: ["fire_shield", "enchanter_pants"],
  moon: ["moonlight_staff"],
  adsword: ["adamantite_sword"],
  dust: ["dust_sword"],
  whip: ["desert_whip"],
  reaper: ["hell_reaper"],
  bow: ["bow_from_hell"],
  blade: ["blade_of_hell"],
  // the level-50 island set the board's top wear beside a weapon (111 A): the adamantite pieces, the heart amulet, two adamantite rings
  ad50: ["adamantite_sword", "adamantite_platebody", "adamantite_platelegs", "adamantite_boots", "adamantite_mask", "adamantite_shield", "adamantite_ring", "adamantite_ring", "heart_amulet"],
  // the gate's Hell set (the Book from Hell in each)
  hell: ["hell_reaper", "hell_armor", "hell_helmet", "hell_legs_armor", "hell_ring", "hell_ring", "demoniac_shield"],
  // 111 C.3 / 114 C.2's first pieces from the bank and the island's level-45
  f45: ["fire_shield", "enchanter_pants", "darkforged_shield", "darkforged_plate", "darkforged_helmet", "sand_snakeskin_armor", "sand_snakeskin_boots", "sand_snakeskin_pants", "sand_snakeskin_bandana", "greater_ruby_amulet", "celest_ring", "celest_ring"],
  // Flameche's artifacts and rune: the Altar Totem (a_favored_champion's), the Life Crystal (24 shards held), the Enchanted Rune (150 raid coins)
  flame: ["altar_totem", "life_crystal", "enchanted_rune"],
  moon_f45: ["moonlight_staff", "fire_shield", "enchanter_pants", "darkforged_shield", "darkforged_plate", "darkforged_helmet", "sand_snakeskin_armor", "sand_snakeskin_boots", "sand_snakeskin_pants", "sand_snakeskin_bandana", "greater_ruby_amulet", "celest_ring", "celest_ring"],
  ad50_flame: ["adamantite_sword", "adamantite_platebody", "adamantite_platelegs", "adamantite_boots", "adamantite_mask", "adamantite_shield", "adamantite_ring", "adamantite_ring", "heart_amulet", "fire_shield", "altar_totem", "life_crystal", "enchanted_rune"],
  hell_flame: ["hell_reaper", "hell_armor", "hell_helmet", "hell_legs_armor", "hell_ring", "hell_ring", "demoniac_shield", "fire_shield", "altar_totem", "life_crystal", "enchanted_rune"],
  emp111: ["adamantite_sword", "desert_whip", "desert_whip", "adamantite_shield", "adamantite_boots", "adamantite_shield", "adamantite_boots", "adamantite_shield", "adamantite_boots", "medic_armor", "medic_skirt", "adamantite_mask", "adamantite_mask", "skullforged_armor", "skullforged_armor", "skullforged_pants", "skullforged_pants", "skullforged_ring", "skullforged_ring", "skullforged_ring", "skullforged_ring", "heart_amulet"],
  emp_nomedic: ["adamantite_sword", "desert_whip", "desert_whip", "adamantite_shield", "adamantite_boots", "adamantite_shield", "adamantite_boots", "adamantite_shield", "adamantite_boots", "adamantite_platebody", "adamantite_platelegs", "adamantite_mask", "adamantite_mask", "skullforged_armor", "skullforged_armor", "skullforged_pants", "skullforged_pants", "skullforged_ring", "skullforged_ring", "skullforged_ring", "skullforged_ring", "heart_amulet"],
  emp_ad: ["adamantite_sword", "adamantite_platebody", "adamantite_platelegs", "adamantite_boots", "adamantite_mask", "adamantite_shield", "adamantite_ring", "adamantite_ring", "heart_amulet", "adamantite_sword", "adamantite_platebody", "adamantite_platelegs", "adamantite_boots", "adamantite_mask", "adamantite_shield", "adamantite_ring", "adamantite_ring", "heart_amulet", "adamantite_sword", "adamantite_platebody", "adamantite_platelegs", "adamantite_boots", "adamantite_mask", "adamantite_shield", "adamantite_ring", "adamantite_ring", "heart_amulet", "altar_totem", "life_crystal", "enchanted_rune"],
  sun_fire_flame: ["fire_shield", "altar_totem", "life_crystal", "enchanted_rune"],
  ad3: ["adamantite_sword", "heart_amulet", "adamantite_boots"],
  ad3_flame: ["adamantite_sword", "heart_amulet", "adamantite_boots", "fire_shield", "altar_totem", "life_crystal", "enchanted_rune"],
  emp_ad3: ["adamantite_sword", "heart_amulet", "adamantite_boots", "adamantite_sword", "heart_amulet", "adamantite_boots", "adamantite_sword", "heart_amulet", "adamantite_boots", "altar_totem", "altar_totem", "altar_totem", "life_crystal", "enchanted_rune", "fire_shield"],
  flame3: ["altar_totem", "altar_totem", "altar_totem", "life_crystal", "enchanted_rune", "fire_shield"],
  emp_cheap: ["adamantite_sword", "moonlight_staff", "moonlight_staff", "adamantite_boots", "adamantite_boots", "adamantite_boots", "heart_amulet", "altar_totem", "altar_totem", "altar_totem", "life_crystal", "enchanted_rune", "fire_shield"],
  emp_h2: ["desert_whip", "desert_whip", "adamantite_sword", "water_shield", "water_shield", "water_shield", "altar_totem", "altar_totem", "altar_totem", "life_crystal", "enchanted_rune"],
  dfshield: ["darkforged_shield"],
  wkpants: ["white_knight_pants"],
  gemerald: ["greater_emerald_amulet"],
  bank3: ["darkforged_shield", "white_knight_pants", "greater_emerald_amulet"],
  skull: ["corrupted_skull"],
  crown: ["corrupted_crown"],
  cc: ["corrupted_skull", "corrupted_crown"],
  bank3_cc: ["darkforged_shield", "white_knight_pants", "greater_emerald_amulet", "corrupted_skull", "corrupted_crown"],
  adsword_bank3: ["adamantite_sword", "darkforged_shield", "white_knight_pants", "greater_emerald_amulet"],
  moon_bank3: ["moonlight_staff", "darkforged_shield", "white_knight_pants", "greater_emerald_amulet"],
  adsword_skull: ["adamantite_sword", "corrupted_skull"],
};
const snap = JSON.parse(readFileSync("D:/Temp/ammo-121/world.json", "utf8"));
const fx = snap.world as World;
const H: World = { ...fx, current: {}, bank: bankPlus(fx.bank, new Map(Object.entries(fx.bags ?? {}))), bags: undefined, config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"] };
export const kitWorld = (pieces: string[], monster: string): World => {
  const add = new Map<string, number>();
  for (const c of pieces) add.set(c, (add.get(c) ?? 0) + 1);
  for (const c of BELT) add.set(c, Math.max(100, add.get(c) ?? 0));
  return { ...H, market: undefined, bank: bankPlus(H.bank, add), stages: H.stages!.map((s) => ({ ...s, alone: { ...(s.alone ?? {}), [monster]: BELT } })) };
};
const r2 = (x: number): number => Math.round(x * 100) / 100;
const chainH = (u: Record<string, number>): number => Object.entries(u).reduce((t, [c, q]) => t + q * potionSec(c), 0) / 3600;
if (process.argv[1]?.replace(/\\/g, "/").endsWith("121/fights.mts")) {
  const [code, kitsArg] = process.argv.slice(2);
  const m = monsterOf(code)!;
  const out: Record<string, unknown> = { t: snap.t, code, level: m.level, type: m.type, kits: {} };
  for (const k of (kitsArg ?? "held").split(",")) {
    const w = kitWorld(KITS[k], code);
    const row: Record<string, unknown> = {};
    if (m.type !== "boss" && m.type !== "raid_boss") for (const n of ["First", "Fifth", "Second"]) {
      const c = w.characters.find((x) => x.name === n)!, r = fightRec(c, w, code);
      if (!r) { row[n] = null; continue; }
      const u = Object.fromEntries(Object.entries((r.forecast.used ?? {}) as Record<string, number>).filter(([, q]) => q > 0).map(([c2, q]) => [c2, r2(q)]));
      const fsec = r.forecast.turns != null ? undefined : undefined;
      row[n] = { p: r2(r.p), winSec: r.p > 0 ? Math.round(winSecOf(r, w, n, code)) : null, chainH: r2(chainH(u)), pots: u, set: r.codes, turns: (r.forecast as any).turns ?? (r.forecast as any).avgTurns, fsec };
    } else for (const names of [["First", "Fifth", "Second"], ["First", "Fifth", "Fourth"]]) {
      const pp = partyPlan(w, names, code, {}, "held");
      if (!pp) { row[names.join("+")] = null; continue; }
      const u: Record<string, number> = {};
      for (const x of pp.members) for (const [c2, q] of Object.entries(x.use)) u[c2] = r2((u[c2] ?? 0) + (q as number));
      row[names.join("+")] = { p: r2(pp.p), dmg: Math.round(pp.dmg), turns: pp.turns, sec: pp.p > 0 ? Math.round(pp.sec ?? Infinity) : null, chainH: r2(chainH(u)), pots: u, set: pp.members.map((x) => `${x.name}: ${x.codes.join(",")}`) };
    }
    (out.kits as Record<string, unknown>)[k] = row;
    console.error(code, k, JSON.stringify(Object.fromEntries(Object.entries(row).map(([n, v]: [string, any]) => [n, v ? `${v.p} ${v.winSec ?? v.sec}s ${v.chainH}h` : "-"]))));
  }
  const DIR = process.env.OUT ?? "D:/Temp/ammo-121/fights";
  mkdirSync(DIR, { recursive: true });
  writeFileSync(`${DIR}/${code}.json`, JSON.stringify(out, (_, v) => (v === Infinity ? null : v), 1));
}
