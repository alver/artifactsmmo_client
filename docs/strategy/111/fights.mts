// Task 111 (C): 106's fights.mts again for A's monsters, with the board's belt. The live World of world.json (111's copy). Each of
// A's monsters solved alone (First, Fifth: the 50s; reach.ts fightRec, the planner's solve and pool) and, at a boss or a raid boss,
// as the pair (First + Fifth) and the trios with Second (at its level, 45 and 50) and Fourth (party.ts partyPlan, "held") — in
// three kits (106's: held; today, every wearable the crafts make as they stand — weaponcrafting 46, gearcrafting 49,
// jewelrycrafting 41, the live World's best holders —, three copies banked beside what is held, six a ring; fifty, the same at
// 50/50/50) and three belts:
//   none — the stage as it stands (a fight alone drinks no potion of stage.json's `potions` but where `alone` names it);
//   belt — the board's belt allowed: every potion A sees in a utility slot at its monsters (board.json's sightings: the restore,
//          boost and res potions; the splash and teleport ones left out), 100 of each banked (from the bank's stock, brewed or
//          bought: a potion costs its chain whatever the pool holds, consumables.ts consPrice) and named by `alone` for each of
//          A's monsters in every stage;
//   cc   — the belt, and a Corrupted Skull and a Corrupted Crown banked (the Cultist Wizard's, 75 and 220 Corrupted Gems).
// A row: p, the seconds a win (alone winSecOf; a party PartyPlan.sec), the potions a win, the set, the pieces nobody holds.
//   node --import tsx docs/strategy/111/fights.mts            → docs/strategy/111/fights.json
import { readFileSync, writeFileSync } from "node:fs";
(globalThis as { localStorage?: unknown }).localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 };
(globalThis as { fetch: unknown }).fetch = () => Promise.reject(new Error("no request"));
const { setDataReader } = await import("../../../src/catalog/load");
const { loadCatalog, catalog, item, monster: monsterOf } = await import("../../../src/catalog");
const { loadAtlas } = await import("../../../src/catalog/atlas");
const { DEFAULTS } = await import("../../../src/plan/planner/config");
const { bankPlus } = await import("../../../src/plan/planner/forward");
const { partyPlan } = await import("../../../src/plan/planner/party");
const { fightRec, winSecOf, minWinOf } = await import("../../../src/plan/planner/reach");
const { GEAR_SLOTS, SLOTS_FOR_TYPE, slotCode } = await import("../../../src/types/api");
import type { World } from "../../../src/plan/planner/types";
setDataReader(async (n: string) => JSON.parse(readFileSync(`public/data/${n}.json`, "utf8")));
await loadCatalog(); await loadAtlas();

export const MONS = ["efreet_sultan", "grimlet", "sand_snake", "dusk_beetle", "duskworm", "sandwarden", "desert_scorpion", "solar_desert_scorpion", "baby_red_dragon", "red_dragon", "fennec", "flameche", "sandwhisper_empress", "sonnengott"];
const snap = JSON.parse(readFileSync("docs/strategy/111/world.json", "utf8"));
const fx = snap.world as World;
const H: World = { ...fx, current: {}, bank: bankPlus(fx.bank, new Map(Object.entries(fx.bags ?? {}))), bags: undefined, config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"] };
const A = JSON.parse(readFileSync("docs/strategy/111/board.json", "utf8"));
// the board's belt: every potion A sees in a utility slot at its monsters, restore, boost and res (no splash: a party's; no teleport)
const seen = new Map<string, number>();
for (const m of MONS) for (const s of A.monsters[m]?.sightings ?? []) for (const c of [s.s[13], s.s[14]]) if (c) seen.set(c, (seen.get(c) ?? 0) + 1);
export const BELT = [...seen.keys()].filter((c) => { const it = item(c); return it?.type === "utility" && it.effects.some((e) => e.code === "restore" || e.code.startsWith("boost_")) && !c.includes("splash"); }).sort();
const GEAR_CRAFTS = ["weaponcrafting", "gearcrafting", "jewelrycrafting"];
const NO_SLOT = new Set(["utility", "bag", "rune", "artifact"]);
const craftables = (crafts: Record<string, number>): string[] => [...catalog().items.values()]
  .filter((it) => it.craft && GEAR_CRAFTS.includes(it.craft.skill) && it.craft.level <= crafts[it.craft.skill] && it.level >= 30 && it.subtype !== "tool" && SLOTS_FOR_TYPE[it.type] && !NO_SLOT.has(it.type)).map((it) => it.code).sort();
const best = (s: string): number => Math.max(...H.characters.map((c) => (c as unknown as Record<string, number>)[`${s}_level`]));
export const TODAY = Object.fromEntries(GEAR_CRAFTS.map((s) => [s, best(s)]));
const FIFTY = { weaponcrafting: 50, gearcrafting: 50, jewelrycrafting: 50 };
const alone = Object.fromEntries(MONS.map((m) => [m, BELT]));
/** A kit's World: the crafts' wearables (none for held), and with a belt its potions banked and named by every stage's `alone`. */
export const kitWorld = (crafts: Record<string, number> | undefined, belt: "none" | "belt" | "cc", banned: Set<string> = new Set()): World => {
  const add = new Map<string, number>(crafts ? craftables(crafts).filter((c) => !banned.has(c)).map((c) => [c, item(c)!.type === "ring" ? 6 : 3]) : []);
  if (belt !== "none") for (const c of BELT) add.set(c, 100);
  if (belt === "cc") { add.set("corrupted_skull", 1); add.set("corrupted_crown", 1); }
  return { ...H, market: undefined, bank: bankPlus(H.bank, add), ...(belt !== "none" ? { stages: H.stages!.map((s) => ({ ...s, alone: { ...(s.alone ?? {}), ...alone } })) } : {}) };
};
export const KITS: [string, Record<string, number> | undefined][] = [["held", undefined], ["today", TODAY], ["fifty", FIFTY]];
export const BELTS = ["none", "belt", "cc"] as const;
export { H };
if (process.argv[1]?.replace(/\\/g, "/").endsWith("111/fights.mts")) {
  const held = new Set<string>([...H.bank.map((b) => b.code), ...H.characters.flatMap((c) => GEAR_SLOTS.map((g) => slotCode(c, g)).filter((x): x is string => !!x))]);
  const newOf = (codes: string[]): string[] => codes.filter((c) => !held.has(c) && item(c)?.type !== "utility");
  const pots = (u: Record<string, number> | undefined): Record<string, number> => Object.fromEntries(Object.entries(u ?? {}).filter(([, q]) => q > 0).map(([c, q]) => [c, Math.round(q * 100) / 100]));
  type Row = { p: number; sec: number; pots: Record<string, number>; set: string[]; new: string[] };
  const out: { t: string; floor: number; belt: string[]; today: Record<string, number>; fights: Record<string, { level: number; type: string; solo: Record<string, Record<string, Row>>; party: Record<string, Record<string, Row>> }> } = { t: snap.t, floor: minWinOf(H), belt: BELT, today: TODAY, fights: {} };
  const t0 = performance.now();
  const worlds = KITS.flatMap(([k, crafts]) => BELTS.map((b) => [`${k}/${b}`, kitWorld(crafts, b)] as [string, World]));
  for (const code of MONS) {
    const m = monsterOf(code)!;
    const f = { level: m.level, type: m.type, solo: {} as Record<string, Record<string, Row>>, party: {} as Record<string, Record<string, Row>> };
    for (const [k, w] of worlds) {
      f.solo[k] = {};
      if (m.type !== "raid_boss") for (const n of ["First", "Fifth"]) {
        const c = w.characters.find((x) => x.name === n)!, r = fightRec(c, w, code);
        if (r) f.solo[k][n] = { p: r.p, sec: r.p > 0 ? Math.round(winSecOf(r, w, n, code)) : Infinity, pots: pots(r.forecast.used as Record<string, number>), set: r.codes, new: newOf(r.codes) };
      }
      f.party[k] = {};
      if (m.type === "boss" || m.type === "raid_boss") for (const [label, names, levels] of [["First+Fifth", ["First", "Fifth"], {}], ["First+Fifth+Second", ["First", "Fifth", "Second"], {}], ["First+Fifth+Second@45", ["First", "Fifth", "Second"], { Second: 45 }], ["First+Fifth+Second@50", ["First", "Fifth", "Second"], { Second: 50 }], ["First+Fifth+Fourth", ["First", "Fifth", "Fourth"], {}]] as [string, string[], Record<string, number>][]) {
        const r = partyPlan(w, names, code, levels, "held");
        if (!r) continue;
        const u: Record<string, number> = {};
        for (const x of r.members) for (const [c, q] of Object.entries(x.use)) u[c] = (u[c] ?? 0) + q;
        f.party[k][label] = { p: r.p, sec: r.p > 0 ? Math.round(r.sec ?? Infinity) : Infinity, pots: pots(u), set: r.members.map((x) => `${x.name}: ${x.codes.join(",")}`), new: [...new Set(r.members.flatMap((x) => newOf(x.codes)))] };
      }
    }
    out.fights[code] = f;
    console.error(code, Math.round(performance.now() - t0), "ms", JSON.stringify(Object.fromEntries(Object.entries(f.solo).map(([k, v]) => [k, v.First?.p]))), JSON.stringify(Object.fromEntries(Object.entries(f.party).map(([k, v]) => [k, Object.fromEntries(Object.entries(v).map(([n, r]) => [n, r.p]))]))));
  }
  writeFileSync("docs/strategy/111/fights.json", JSON.stringify(out, (_, v) => (v === Infinity ? null : v), 1));
}
