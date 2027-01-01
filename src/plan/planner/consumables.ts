// Consumables by need, through the bank (task 014). Pure.
//
// One price, the chain's (settled point 6): a unit of food the pool a character may plan with holds costs nothing (task
// 025: a potion costs its chain whether held or not); any other costs its bill (supply.ts billOf) by the best-placed maker with its tools — the same bill a supply
// parent opens. Healing is eating when a food is in the pool (bis.ts healSeconds: the `use` action), rest otherwise.
//
// By need (settled point 2), as gear: for a run of fights — (a) a fighter's road to its next combat gate, (b) an open
// kill objective as the fleet's work, (c) the hunt of an open parent's src: leaf, (d) an event with open demand that can
// still pay — a potion or a food is needed when making it and then fighting with it takes at most NEED_RATIO of the hours
// of fighting with what the pool holds now (∞ when that is no admitted win): G + H1 ≤ NEED_RATIO × H0. H0 is judged on the
// pool without the consumable when the pool's stock of it does not cover the horizon; G is the bill of every unit the
// work takes (stock counted, a recipe nobody meets with its level road: supply.ts gateRoad, as any gated craft).
//
// Through the bank (settled point 3): a need is a parent of supply (cons:<code>:<work>) with the score of its work; its
// demand is what the next HORIZON chunks take for the character on it, plus MARGIN (an event: one spawn per member),
// less the stock and what is in flight (supply.ts supplyNeeds). The stock is shared from the best-scoring parent down;
// an event's is a reserve no other bill or fight step takes (reservable).
// Task 027g (Alex: whoever fights eats): a food is held back for no work and no event (reservable); one the pool holds costs
// nothing to eat (consPrice: a fight eats where that is faster than resting); a food need opens no gather or kill (supply.ts
// Parent.noField; task 061: nothing is fished or hunted for food alone) — the road's is for the raw food the bank holds.
//
// The fight step (settled point 4): its consumables are its `withdraw` (fightTake), its kills the chunk or what the
// reservable stock covers; nothing covered: that set is no candidate, a set that wins without them stays one.
// Bounds (the service has one thread): (a) solves the current pick and four flips at most two levels up, as gear (a);
// (b) and (c) only a monster nobody that is on is admitted now (a flip; a speed-up of an objective is not asked for),
// by the highest-level character that wins it with a potion; (d) the possible members at their level now.

import { catalog, item, itemName, monster as monsterOf } from "../../catalog";
import { aloneNone, aloneOf, noCookOf, soloKept, stageOf } from "./stage";
import { aloneKept, brewerOf, farmPotions, heldOf, keyWants, kitPotions, orderKept, reservesOf } from "./party";
import { offOrder, orderOf, pieceAt, SPENDS } from "./budget";
import { SALMON, atCap, farmKitParents, oneGateAhead, raidKitParents, raidWayParents, salmonStock } from "./train";
import { atlas } from "../../catalog/atlas";
import { canEquip, healSeconds, onHp } from "../bis";
import { applyGear, baseStats } from "../../sim/stats";
import { simulate } from "../../sim/combat";
import { winRate } from "../../sim/monte";
import { restSeconds } from "../../sim/cost";
import type { Food } from "../bis";
import { gearMaterial, healingFoods } from "../consumables";
import { CRAFT_SEC, fightXp, potionSec } from "../xp";
import { CHUNK_SEC, COOK_AHEAD_SEC, HORIZON, KITCHEN, MARGIN, NEED_RATIO, POTIONS, SALMON_STOCK } from "./config";
import { actionSec, itemsPerAction, killWalk, levelHoursEstimate, levelOf, perOf, stepSec } from "./cost";
import { achHours, bundleOf, bundleScore } from "./bundle";
import { contentSec, eventDemand, eventOf, fareTiles, openLeaves, spawnOf, tripWin, usableSec } from "./events";
import type { DemandItem } from "./events";
import { isOn, met } from "./gates";
import { gearPieces, pieceParent } from "./gear";
import { pickMonster } from "./pick";
import { fightRec, keyInto, nearestSpot, placeOf, planRec, potionPrice, potionRec, admitted, setWisdom, admits, minWinOf, staticTiles, wayBack, winSecOf } from "./reach";
import { crafterOf, fights, roleOf } from "./roles";
import { available, dayLeft, dayLine, ownLive, unbound } from "./stock";
import { billOf, feedable, mayCraft, objectiveParents, recipeDemand, supplyNeeds } from "./supply";
import { bestOrder } from "./market";
import type { Gated, Parent } from "./supply";
import { sourceFor, targetsOf } from "./targets";
import type { Price } from "./reach";
import type { Character } from "../../types/api";
import type { GearRecommendation } from "../types";
import type { FightForecast } from "../../sim/combat";
import type { Gate, Lane, Step, Work, World } from "./types";

/** What a utility slot holds (src/plan/jobgear.ts UTILITY_STACK; the game answers 484 above it). */
/** A utility slot's stack (the game's 484); task 136 (B): a take past it rides in the bag (overStack, bagKills). */
export const STACK = 100;
/** Task 136 (B): a take's potion units past a slot's stack — they ride in the bag, put on as the worn stack drains (queue.ts topUp). */
export const overStack = (use: Iterable<[string, number]>, kills: number): number => {
  let t = 0;
  for (const [c, u] of use) if (u > 0 && item(c)?.type === "utility") t += Math.max(0, Math.ceil(u * kills * MARGIN - 1e-9) - STACK);
  return t;
};
/** Task 136 (B): the kills a trip's potions carry, up to `most` — a stack of each worn (`from`: what the stacks pay, never less), the
 *  units past it in the bag where `fits` (the bag's room beside what rides and the drops): the most whole kills that fit. */
export function bagKills(from: number, most: number, fits: (k: number) => boolean): number {
  if (most <= from || (Number.isFinite(most) && fits(most))) return most;
  let lo = Math.max(0, Math.floor(from)), hi = lo + 1;
  while (hi < most && hi < 1e6 && fits(hi)) { lo = hi; hi *= 2; }
  hi = Math.min(hi, Math.ceil(most));
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (fits(m)) lo = m; else hi = m; }
  return Math.max(from, lo);
}
const cons = (world: World): boolean => !!(world.config.consumables ?? 1);
/** Row B: every consumable a fight wants is at hand and free. */
export const consFree = (world: World): boolean => cons(world) && (world.config.potionK ?? 1) === 0;
/** Task 031, A: whether a potion may be a need (config.ts POTIONS; the roads' override). */
export const potionsOn = (world: World): boolean => world.config.potions ?? POTIONS;
/** Task 031, B: whether Third is the kitchen (config.ts KITCHEN; the roads' override). */
export const kitchenOn = (world: World): boolean => world.config.kitchen ?? KITCHEN;
const calHOf = (world: World): number => Math.max(0, (Date.parse(world.config.deadline) - world.now) / 3.6e6);

// ── the candidates ───────────────────────────────────────────────────────────

const potMemo = new Map<number, string[]>();
/** The potions a character may drink: every utility potion with a recipe it can equip (the condition is its level). */
export function potionCands(ch: Character): string[] {
  let out = potMemo.get(ch.level);
  if (!out) potMemo.set(ch.level, (out = [...catalog().items.values()].filter((it) => it.type === "utility" && it.craft && canEquip(ch, it)).map((it) => it.code).sort()));
  return out;
}
const foodMemo = new Map<number, { code: string; hp: number }[]>();
/** The foods a character may eat (consumables.ts healingFoods: no other recipe's ingredient), with a recipe whose
 *  ingredients feed no gear (gearMaterial): what a need may ask to be made. */
export function foodCands(ch: Character): { code: string; hp: number }[] {
  let out = foodMemo.get(ch.level);
  if (!out) foodMemo.set(ch.level, (out = healingFoods(ch).filter(({ it }) => it.craft && !it.craft.items.some((g) => gearMaterial(g.code))).map(({ it, heal }) => ({ code: it.code, hp: heal }))));
  return out;
}
const foodsMemo = new WeakMap<World, Map<string, Food[]>>();
/** The foods the pool this character may plan with holds, best heal first (row B: every food with a recipe it may eat).
 *  Memoised per World and name. */
export function poolFoods(world: World, name: string): Food[] {
  let byName = foodsMemo.get(world);
  if (!byName) foodsMemo.set(world, (byName = new Map()));
  let out = byName.get(name);
  if (!out) {
    const ch = world.characters.find((c) => c.name === name);
    // task 027g: a whole unit at least (the forward model banks fractions of a drop)
    out = ch ? healingFoods(ch).filter(({ it }) => (consFree(world) ? !!it.craft : available(it.code, world, name) >= 1)).map(({ it, heal }) => ({ code: it.code, hp: heal })) : [];
    // task 110 (D.3): a listed `use` objective's food first (a trip's take, foodsTake), then the best heal
    const first = useFoods(world);
    if (first.size) out = [...out.filter((f) => first.has(f.code)), ...out.filter((f) => !first.has(f.code))];
    byName.set(name, out);
  }
  return out;
}
const useMemo = new WeakMap<World, Set<string>>();
/** Task 110 (D.3): the foods a listed open `use` objective asks (targets.ts: a food with its input) — the eaters take them ahead of
 *  the others (a step's take, a trip's, the executor's bite: exec.ts healOnce). Memoised per World. */
export function useFoods(world: World): Set<string> {
  let out = useMemo.get(world);
  if (!out) useMemo.set(world, (out = new Set(targetsOf(world).flatMap((t) => (t.work.kind === "use" && t.inputs?.length && foodHp(t.work.code) > 0 ? [t.work.code] : [])))));
  return out;
}
/** Task 015, settled point 7: the food in the plan of a fight that loses `lost` HP — the best-healing food of the pool the
 *  loss covers at least once (a bigger one is not eaten: the executor eats only under a deficit of one unit's heal). */
export const poolFood = (world: World, name: string, lost: number): Food | undefined => poolFoods(world, name).find((f) => f.hp <= lost);
/** Task 139 (B): a party member's food for its fights — the best heal its loss a fight covers (poolFood), else the least heal over it: a
 *  member the boss strikes now and then (a worker, the third) holds food too, and never rests inside a window. */
export const memberFood = (world: World, name: string, lost: number): Food | undefined => poolFood(world, name, lost) ?? poolFoods(world, name).at(-1);
/** The HP a forecast fight loses. */
export const lostOf = (f: FightForecast): number => f.maxHp - f.hpRemaining;
/** Task 090 (A): whether a fight of set `r` is fought on the HP in hand (bis.ts onHp: its p at ON_HP_P, no boss) — its loss healed
 *  by its share of a unit of any food (bis.ts healSeconds' `part`), not the whole units it covers. */
export const partOf = (r: { p: number; forecast?: { used?: Record<string, number> } }, monster: string): boolean => onHp(r.p, monsterOf(monster), r.forecast?.used);

// ── the price (settled point 6) ──────────────────────────────────────────────

/** Units a chain is priced over: a step's fixed seconds spread over a stack. */
const UNITS = 100;
const chainMemo = new WeakMap<World, Map<string, number>>();
/** What one more unit costs the fleet when the pool holds none: its bill for UNITS units (billOf: the stock of every
 *  ingredient first, then the field by the quickest character that is on with its tools, the crafts and a step's fixed
 *  seconds) ÷ UNITS, a level road left out (it is the need's G); ∞ when it cannot be made. */
export function chainSec(world: World, name: string, code: string): number {
  let m = chainMemo.get(world);
  if (!m) chainMemo.set(world, (m = new Map()));
  const k = `${name}|${code}`;
  const hit = m.get(k);
  if (hit != null) return hit;
  m.set(k, Infinity); // re-entered through a kill leaf's own price: ∞ for that turn
  // nobody that is on may make it (a food's cook is not on): ∞ — supply.ts mayCraft, a potion anyone's at the level
  const r = item(code)?.craft;
  if (r && !world.characters.some((c) => isOn(c.name, world) && mayCraft(r.skill as Lane, 0, c.name, world))) return Infinity;
  const b = billOf(world, name, [[code, UNITS]]);
  const road = b.gated.reduce((s, g) => s + g.hours, 0);
  const h = b.out.length || !Number.isFinite(road) ? Infinity : b.hours - road;
  const s = Number.isFinite(h) ? (h * 3600) / UNITS : Infinity;
  m.set(k, s);
  return s;
}
/** Task 025, settled points 4 and 5: a restore or boost potion's price, and a cooked food's — its chain from the field, the
 *  ingredients' field seconds and the craft (xp.ts potionSec, the catalog's numbers), ∞ when nobody that is on may make it.
 *  Not the bill of the World (chainSec): that moves with the stock and with where the characters stand, so every solve key
 *  changed at every step — two days of the 11-23 World solved 24,581 times on the bill against 4,160 with stocked potions
 *  free. Memoised per config and the makers' levels of the recipe's skill. */
const makeChainMemo = new WeakMap<World["config"], Map<string, number>>();
function makeChain(world: World, code: string): number {
  let m = makeChainMemo.get(world.config);
  if (!m) makeChainMemo.set(world.config, (m = new Map()));
  const r = item(code)?.craft;
  const k = `${code}|${r ? world.characters.filter((c) => isOn(c.name, world)).map((c) => (c as unknown as Record<string, number>)[`${r.skill}_level`]).join(",") : ""}`;
  let s = m.get(k);
  if (s == null) {
    s = r && !world.characters.some((c) => isOn(c.name, world) && mayCraft(r.skill as Lane, r.level, c.name, world)) ? Infinity : potionSec(code);
    m.set(k, s);
  }
  return s;
}
const foodCodes = new Set<string>();
/** A food a fighter may eat (consumables.ts healingFoods' codes, any level). */
function isFood(code: string): boolean {
  if (!foodCodes.size) for (const it of catalog().items.values()) if (it.type === "consumable" && (it.effects ?? []).some((e) => e.code === "heal")) foodCodes.add(it.code);
  return foodCodes.has(code);
}
/** Settled point 6: the core's price with consumables 1 (reach.ts potionPrice). */
export function consPrice(world: World, name: string): Price {
  const free = consFree(world);
  const memo = new Map<string, number>();
  const price = (code: string): number => {
    let s = memo.get(code);
    // task 025, settled point 4: a restore or boost potion costs its chain whether the pool holds it or not — the price of a
    // potion the pool lacks, its whole chain from the field (makeChain) — so a set
    // drinks one only where it lowers the expected seconds a win at that price or lifts p over the floor. Decision 32's
    // "stock is free" ends for these codes; settled point 5: a cooked food too, at its chain (makeChain). Task 027g (B.3):
    // a food the pool holds costs nothing — its chain prices making more, never eating what is already cooked
    if (s == null) memo.set(code, (s = free ? 0 : isFood(code) ? (available(code, world, name) >= 1 ? 0 : makeChain(world, code)) : item(code)?.type === "utility" ? makeChain(world, code) : available(code, world, name) > 0 ? 0 : chainSec(world, name, code)));
    return s;
  };
  // task 025, settled point 5: a fight eats the food of the pool that heals its loss the fastest — only where eating (bis.ts
  // healSeconds: the use, the units, the rest under one unit) beats resting in the fighter's own seconds (027g, B.3: a held
  // food at no price); else it rests (`maxHp` unknown: the old rule, the best-healing food the loss covers). Task 090 (A): `part`
  // (a fight fought on the HP in hand) — any food of the pool, the loss its share of a unit
  const food = (lost: number, maxHp?: number, part = false): Food | undefined => {
    if (maxHp == null || free) return part ? poolFoods(world, name)[0] : poolFood(world, name, lost);
    let best: Food | undefined, bestS = restSeconds(lost, maxHp);
    for (const f of poolFoods(world, name)) {
      if (!part && f.hp > lost) continue;
      const s = healSeconds(lost, maxHp, price, f, part);
      if (s < bestS) { best = f; bestS = s; }
    }
    return best;
  };
  return { key: free ? "free" : "cons", price, covered: [], tag: free ? "free" : "cons", food };
}

// ── the needs (settled points 2, 3, 7) ───────────────────────────────────────

export interface ConsNeed {
  key: string;        // the parent's key: cons:<code>:<work key>
  code: string;
  food: boolean;
  for: string[];      // the characters on the work it is judged for
  work: string;       // "Second's road to combat 30", "the_reaper (skeleton)", "Skeleton Bone for …", "event bandit_camp"
  workKey: string;
  monster: string;
  perKill: number;    // units a kill takes
  kills: number;      // the kills of the work judged
  demand: number;     // units: HORIZON chunks + MARGIN for each character on it; an event: one spawn per member
  H0: number; H1: number; G: number;
  points: number; fit: number; any: number; hours: number;
  gated: Gated[];
  reserve: boolean;   // an event's: no other bill or fight step takes it
}

/** Task 014: the World a gear verdict is judged on — the bank without its potions (consumables 1; the World itself with 0):
 *  a bundle's win gates and win levels (bundle.ts), the needs' "nobody wins it safely" (the stock comes and goes). */
export const gearWorld = (world: World): World =>
  (world.config.consumables ?? 1) && (world.config.potionK ?? 1) !== 0 ? noStock(world, world.bank.filter((b) => item(b.code)?.type === "utility").map((b) => b.code)) : world;
/** Task 032b (A.1): the World a boss is judged on as a source of its drops — with POTIONS off (task 031), the pool without its
 *  potions, as its kill step would be planned (fightTake: the gear, the rune and food); else the World. */
export const bossWorld = (world: World, monster: string): World => (monsterOf(monster)?.type === "boss" && !potionsOn(world) ? gearWorld(world) : world);
const stockMemo = new WeakMap<World, Map<string, World>>();
/** The World with none of `codes` in the bank: the pool "without the consumable" of H0. */
export function noStock(world: World, codes: string[]): World {
  let m = stockMemo.get(world);
  if (!m) stockMemo.set(world, (m = new Map()));
  const k = [...codes].sort().join(",");
  let w = m.get(k);
  if (!w) m.set(k, (w = { ...world, bank: world.bank.filter((b) => !codes.includes(b.code)) }));
  return w;
}

const keptMemo = new WeakMap<World, Map<string, World>>();
/** Task 122 (A): against a monster the stage's `alone` names, the bank above what a listed raid's next window keeps of those potions
 *  (party.ts aloneKept) — the World a kill step's set is solved on (fightTake), as its take is reserved (reservable). The World itself
 *  where nothing is kept. Memoised per World and the kept units. */
function keptOf(world: World, monster: string): World {
  const keep = aloneKept(world, monster);
  if (!keep.size) return world;
  let m = keptMemo.get(world);
  if (!m) keptMemo.set(world, (m = new Map()));
  const k = JSON.stringify([...keep].sort(([a], [b]) => (a < b ? -1 : 1)));
  let w = m.get(k);
  if (!w) m.set(k, (w = { ...world, bank: world.bank.map((b) => (keep.has(b.code) ? { ...b, quantity: Math.max(0, b.quantity - keep.get(b.code)!) } : b)).filter((b) => b.quantity > 0) }));
  return w;
}

/** Seconds a kill with every consumable free (made already: G carries the making), eating `food` when given — task 025:
 *  the expected seconds a win of the set `r` (reach.ts winSecOf: a loss priced in). */
const freeSec = (r: GearRecommendation, ch: Character, world: World, monster: string, food?: Food): number =>
  winSecOf(r, world, ch.name, monster, () => 0, () => food) + killWalk(ch, world, monster); // no food: it rests (not winSecOf's default, the pool's)

const emptyMemo = new WeakMap<World, World>();
/** The World with an empty bank: the chain's price with the stock ignored — a need's potion set is priced on it, so the
 *  stock coming and going changes none of its solves (the making of the stock is the need's G). Its own empty World is
 *  itself: a brewed plan priced inside the empty bank's own pricing (a chain's market quote → the purse → the party's
 *  reserves → an event's members → brewedPlan) re-enters the same World and meets its memos' guards (task 120: a new
 *  empty World a round recursed without end). */
function emptyOf(world: World): World {
  let w = emptyMemo.get(world);
  if (!w) emptyMemo.set(world, (w = { ...world, bank: [] })), emptyMemo.set(w, w);
  return w;
}

/** Levels above a character a potion is asked to flip a fight (a bound: the solve with every potion is the dearest). */
export const POTION_REACH = 3;
/** The set of the pool's gear with every potion the character may drink a candidate at the chain's price, the stock left
 *  out (reach.ts potionRec): what wins once the potions are made — their making is the need's G. */
export function potionSet(ch: Character, world: World, monster: string, fleet = false): GearRecommendation | undefined {
  if (!potionsOn(world)) return undefined; // task 031 (A.1): no potion set is solved for a need
  // shortcut: a potion is asked to flip a fight up to POTION_REACH levels above the character; upgrade if one ever flips
  // a monster further up (the gear's ten-level look, reach.ts winLevel, is unchanged)
  if ((monsterOf(monster)?.level ?? Infinity) > ch.level + POTION_REACH) return undefined;
  const bare = emptyOf(world);
  const price = (c: string): number => chainSec(bare, ch.name, c);
  const kept = soloKept(world, monster); // task 045 (D): a party's potion is no need of a fight alone, whatever POTIONS says; task 103 (A): but the stage's `alone`
  const r = potionRec(ch, world, monster, potionCands(ch).filter((c) => Number.isFinite(price(c)) && !kept.has(c)), price, fleet);
  return r && admits(r, world) ? r : undefined;
}
/** Task 079 (A): the set a fighter wins `monster` with, the potions the fleet brews in — potionSet's solve (the planning grade, its
 *  pool's gear, `fleet`: the fleet's) with the potions of a brewer of ours (brewerOf; the party's kept left out) that the fleet can
 *  make (a finite chain on the empty bank) as candidates at their chain from the field (xp.ts potionSec, as the party's kit:
 *  party.ts potSec — one price in every World, so the solve serves every decision), whatever POTIONS says: under the floor with the gear alone it takes what admits it;
 *  admitted, a potion only where it pays its brewing in the seconds a win. A spawn's hour is worn from one stack of each potion (a
 *  member's take): a potion whose stack ends the kills before the hour is left out where the set still wins without it — the plan
 *  with the most kills in the hour. `use`: its potions' units a win; `kills`: an hour's (the potions free, as at the spawn, and the
 *  walks), a stack's at most. Undefined: not admitted with them either. */
// task 136 (B): `cheap` — a monster always up (stockPlans): the plan of the fewest win seconds at the potions' chain, not the most kills in
// an hour (with a stack and the bag a dear potion's plan carried the most: the hellhound on Health Potion at 3,587 s a kill for 747)
export function brewedPlan(ch: Character, world: World, monster: string, fleet = false, skip?: (code: string) => boolean, cheap = false): { r: GearRecommendation; use: [string, number][]; kills: number } | undefined {
  const kept = soloKept(world, monster), bare = emptyOf(world); // task 103 (A): the stage's `alone` potions are candidates there
  let cands = potionCands(ch).filter((c) => !kept.has(c) && !skip?.(c) && !!brewerOf(world, c) && Number.isFinite(chainSec(bare, ch.name, c)) && !sourceless(world, c)), best: { r: GearRecommendation; use: [string, number][]; kills: number } | undefined;
  for (;;) {
    const r = potionRec(ch, world, monster, cands, potionSec, fleet, "field");
    if (!admits(r, world)) return best;
    const use = perWin(r!).filter(([c]) => item(c)?.type === "utility"), hour = 3600 / (winSecOf(r!, world, ch.name, monster, () => 0) + killWalk(ch, world, monster));
    const stack = use.map(([c, u]): [string, number] => [c, STACK / (u * MARGIN)]).sort((a, b) => a[1] - b[1])[0];
    // task 136 (B): a stack of each worn, the rest in the bag beside the drops (foodRoom)
    const carry = stack ? bagKills(Math.min(hour, stack[1]), hour, (k) => overStack(use, k) <= foodRoom(ch.inventory_max_items, monster, k)) : Infinity;
    const kills = Math.min(hour, carry), sec = cheap ? winSecOf(r!, world, ch.name, monster, potionSec) : 0;
    if (!best || (cheap ? sec < (best as { sec?: number }).sec! : kills > best.kills)) best = { r: r!, use, kills, ...(cheap ? { sec } : {}) };
    if (!stack || carry >= hour) return best;
    cands = cands.filter((c) => c !== stack[0]);
  }
}
const beltChMemo = new WeakMap<Character, Map<string, Character>>();
/** Task 130 (A): the character with no utility worn or in its bag but `keep`'s — a belt's solve reads its candidates alone (a worn Small
 *  Health is no candidate the loop below can drop). One object per (character, keep): the solves' memos hold. */
export function beltCh(ch: Character, keep: string[] = []): Character {
  let m = beltChMemo.get(ch);
  if (!m) beltChMemo.set(ch, (m = new Map()));
  const k = [...keep].sort().join(","), hit = m.get(k);
  if (hit) return hit;
  const ok = (c?: string | null): boolean => !!c && keep.includes(c);
  const out: Character = { ...ch, ...(ok(ch.utility1_slot) ? {} : { utility1_slot: "", utility1_slot_quantity: 0 }), ...(ok(ch.utility2_slot) ? {} : { utility2_slot: "", utility2_slot_quantity: 0 }), inventory: (ch.inventory ?? []).filter((x) => item(x.code)?.type !== "utility" || ok(x.code)) };
  m.set(k, out);
  return out;
}
/** Task 122 (A): a belt's plan at a monster always up — the set solved as its step will solve it once the belt is laid up: the bank holding
 *  plenty of the potions a fight alone there may drink (the stage's `alone` ones with the small ones, soloKept's) that a brewer of ours
 *  makes from sources of ours (brewedPlan's candidates: not the Enhanced Health of the Magic Apparition's sap) and none of the others (one
 *  quantity whatever the bank holds: beltOf's way); the potions it drinks, their units a win, and its kills a trip (task 136: a stack each and the bag). Undefined: not
 *  admitted so, or it drinks no potion.
 *  Task 130 (A): of the belts the solve gives — on every candidate, then without the potion it drinks the most of, while one is admitted —
 *  the one that brings its asks' kills soonest (beltHours); a belt begun (World.stocks' steps) gives way only by more than its own making. */
function standPlan(ch0: Character, world: World, monster: string): { r: GearRecommendation; use: [string, number][]; kills: number; bw: World; per: number } | undefined {
  const ch = beltCh(ch0), kept = soloKept(world, monster), bare = emptyOf(world);
  const cands = potionCands(ch).filter((c) => !kept.has(c) && !!brewerOf(world, c) && Number.isFinite(chainSec(bare, ch.name, c)) && !sourceless(world, c));
  const spot = nearestSpot(placeOf(ch), "monster", monster, world, ch.name), trip = stepSec(spot?.place), drop = itemsPerAction(monsterOf(monster)?.drops ?? []);
  const plan = (codes: string[]) => {
    const bw: World = { ...world, bank: [...world.bank.filter((b) => item(b.code)?.type !== "utility"), ...codes.map((code) => ({ code, quantity: 10_000 }))] };
    const r = codes.length ? fightRec(ch, bw, monster) : undefined;
    if (!r || !admits(r, bw)) return undefined;
    const use = perWin(r).filter(([c, u]) => item(c)?.type === "utility" && u > 0);
    if (!use.length) return undefined;
    // its step's seconds a win: the fight with its losses and the walk (its potions laid up), and a round trip to the bank each trip — a
    // trip as many kills as a stack of each potion and its food carry (a stay's: the bag's room beside the drops, decide.ts fightPlanFor)
    // task 136 (B): a stack of each worn, the units past it in the bag beside the drops (and its food)
    const stackK = Math.min(...use.map(([, u]) => STACK / (u * MARGIN))), fp = fedPlan(bw, ch, monster, r), bag = ch.inventory_max_items, f = fp.food && fp.n > 0 ? fp.n * MARGIN : 0;
    const kills = bagKills(stackK, Infinity, (k) => overStack(use, k) + k * drop + 1 <= bag);
    const perTrip = Math.max(1, Math.floor(Math.min(kills, f ? bagKills(0, Infinity, (k) => overStack(use, k) + k * (f + drop) + 1 <= bag) : Infinity) + 1e-9));
    return { r, use, kills, bw, per: perTrip, sec: winSecOf(r, bw, ch.name, monster, () => 0) + killWalk(ch, bw, monster) + trip / perTrip };
  };
  const fam: NonNullable<ReturnType<typeof plan>>[] = [];
  for (let cs = cands, p = plan(cs); p; p = plan(cs)) {
    fam.push(p);
    const top = [...p.use].sort((a, b) => b[1] - a[1])[0][0];
    if (!cs.includes(top)) break; // shortcut: a potion from outside the candidates ends the list (none: beltCh strips the worn and the bag)
    cs = cs.filter((c) => c !== top);
  }
  // the belt laid up at it the pass before (World.stocks' steps), and the kills its asks still took then (none on record: the largest
  // stack's, one count for every belt)
  const prev = cands.filter((c) => world.stocks?.[c]?.steps?.[monster] != null), begun = prev.length ? plan(prev) : undefined;
  const kills = Object.values(world.stocks ?? {}).find((x) => x.asks?.[monster] != null)?.asks?.[monster] ?? Math.max(0, ...[...fam, ...(begun ? [begun] : [])].map((p) => p.kills));
  const hours = (p: (typeof fam)[number]): number => beltHours(world, monster, p.use, kills, p.sec);
  const best = fam.reduce<(typeof fam)[number] | undefined>((b, p) => (!b || hours(p) < hours(b) ? p : b), undefined);
  if (!begun || !best || best.use.every(([c]) => prev.includes(c))) return begun ?? best;
  return hours(begun) - hours(best) > beltOwn(world, monster, begun.use, kills) ? best : begun;
}
/** The held units of a belt's potion — the bank's above what a listed raid's next window keeps (aloneKept), the bags', the worn stacks —
 *  and the brews of it running. */
function beltHeld(world: World, monster: string, code: string): number {
  const h = heldOf(world, code), running = Object.values(world.current).reduce((n, s) => n + (s?.target === `mat:${code}` ? s.units : 0), 0);
  return Math.max(0, h.bank - (aloneKept(world, monster).get(code) ?? 0)) + h.bags + h.worn + running;
}
/** Task 130 (A): the hours a belt (`use`: its potions' units a win) brings `kills` kills at `monster` — the making of what it lacks of them
 *  (its kills × its units a win, MARGIN kept, less beltHeld: the bill's hours, its leaves at their rates by who gathers them; not made by
 *  us: never) and the kills at its step's `sec` a win. */
function beltHours(world: World, monster: string, use: [string, number][], kills: number, sec: number): number {
  return use.reduce((t, [c, u]) => {
    const short = Math.ceil(kills * u * MARGIN - 1e-9) - beltHeld(world, monster, c), b = brewerOf(world, c);
    return t + (short > 0 ? (b ? making(noStock(world, [c]), b, c, short)?.G ?? Infinity : Infinity) : 0); // the held counted once: no stock of it in the bill
  }, (kills * sec) / 3600);
}
/** Task 130 (C): the hours `kills` kills at a monster's stock plan still ask (a listed raid's keys short) — its belt's (beltHours: the making
 *  of what it lacks and the kills at its step's seconds with its trips), a plan with no belt its kills at its price; no plan: never. */
export function stockHours(world: World, monster: string, kills: number): number {
  const sp = stockPlans(world).get(monster);
  return !(kills > 0) ? 0 : !sp ? Infinity : beltHours(world, monster, sp.use, kills, sp.trip ?? sp.time ?? sp.sec);
}
/** Task 130 (A): a belt begun's own making — the hours of what it holds for `kills` kills (the bill of those units with none held). */
function beltOwn(world: World, monster: string, use: [string, number][], kills: number): number {
  return use.reduce((t, [c, u]) => {
    const n = Math.min(beltHeld(world, monster, c), Math.ceil(kills * u * MARGIN - 1e-9)), b = brewerOf(world, c);
    return t + (n > 0 && b ? making(noStock(world, [c]), b, c, n)?.G ?? 0 : 0);
  }, 0);
}
/** Task 125 (C): a spawn's belt once begun is filled — the plan on the potions the belt laid up the pass before (`prev`, World.stocks) stands while
 *  the fight passes the floor with them alone; the plan on every candidate replaces it only where it drinks other potions and is ready
 *  sooner: the making hours of what it lacks (its kills × its units a win, MARGIN kept, less the fleet's held and the brews running). */
function keptBelt<P extends { use: [string, number][]; kills: number }>(world: World, prev: string[], cands: string[], plan: (codes: string[]) => P | undefined): P | undefined {
  const fresh = plan(cands);
  if (!prev.length || prev.length === cands.length) return fresh;
  const kept = plan(prev);
  if (!kept || !fresh || fresh.use.every(([c]) => prev.includes(c))) return kept ?? fresh;
  const ready = (p: P): number => p.use.reduce((t, [c, u]) => {
    const h = heldOf(world, c), running = Object.values(world.current).reduce((n, s) => n + (s?.target === `mat:${c}` ? s.units : 0), 0);
    const short = Math.ceil(p.kills * u * MARGIN - 1e-9) - h.bank - h.bags - h.worn - running, b = brewerOf(world, c);
    return t + (short > 0 ? (b ? making(world, b, c, short)?.G ?? Infinity : Infinity) : 0);
  }, 0);
  return ready(fresh) < ready(kept) ? fresh : kept;
}
const sourcelessMemo = new WeakMap<World, Map<string, string | undefined>>();
/** Task 087 (A): the leaf of a potion's chain (its bill of one unit on the empty bank) that no source of ours gives now — an
 *  event's node or drop (the Magic Sap of the Magic Apparition's tree), a node or a level nobody that is on meets (a level-50
 *  resource not reached) — named; undefined: the fleet can walk the whole chain. Memoised per World. */
export function sourceless(world: World, code: string): string | undefined {
  let m = sourcelessMemo.get(world);
  if (!m) sourcelessMemo.set(world, (m = new Map()));
  if (m.has(code)) return m.get(code);
  const b = billOf(emptyOf(world), "", [[code, 1]]);
  const on = world.characters.filter((c) => isOn(c.name, world));
  const leaf = [...b.leaves.values()].find((l) => l.gates.some((g) => g.kind === "event") || !on.some((c) => l.gates.every((g) => g.kind === "win" || met(g, c, world))));
  const out = b.out[0] ?? (leaf && itemName(leaf.code));
  m.set(code, out);
  return out;
}
const monstersMemo = new WeakMap<World, Set<string>>();
/** Task 093 (A): the monsters always up (no boss, no event's) whose drop is a material of a listed piece's or a listed objective's
 *  recipe tree (its static source, sourceFor) — the kills a stock may be asked for. Memoised per World. */
export function stockMonsters(world: World): Set<string> {
  let out = monstersMemo.get(world);
  if (out) return out;
  monstersMemo.set(world, (out = new Set()));
  const seen = new Set<string>(), add = out;
  const walk = (code: string, depth: number): void => {
    if (seen.has(code) || depth > 6) return;
    seen.add(code);
    const s = sourceFor(code);
    if (typeof s !== "string") {
      const m = s.work.kind === "kill" && !s.gates.some((g) => g.kind === "event") ? monsterOf(s.work.monster) : undefined;
      if (m && m.type !== "boss" && m.type !== "raid_boss") add.add(m.code);
      return;
    }
    for (const g of item(code)?.craft?.items ?? []) walk(g.code, depth + 1);
  };
  for (const c of stageOf(world)?.pieces ?? []) for (const g of item(c)?.craft?.items ?? []) walk(g.code, 1);
  const st = stageOf(world); // S10-19: a v2 stage's listed objectives alone (every open one is an objective there)
  for (const t of st ? targetsOf(world) : []) if (t.achievement && t.work.kind === "craft" && (st!.v !== 2 || !!st!.achievements?.includes(t.achievement))) for (const g of item(t.work.code)?.craft?.items ?? []) walk(g.code, 1);
  // task 128 (B): the monster whose kill drops a listed raid's key (the baby dragon's Sonnengott Key) — its plan read whether the keys
  // are short or not (a solve's price re-enters here: no raid plan read); its stock asked only while they are (eventStocks)
  for (const code of stageOf(world)?.party?.raids ?? []) { const t = staticTiles("raid", code)[0], k = world.raids?.[code] && t ? keyInto({ x: t.x, y: t.y, layer: t.layer }) : undefined; if (k) walk(k, 1); }
  return out;
}
/** Task 093 (A): a monster's stock plan — its hunter, the potion and win seconds a kill (xp.ts potionSec, the walk), the potions' units
 *  a win and its kills a stack (a belt's: a trip, a stack each and the bag). */
export interface StockPlan { hunter: string; sec: number; use: [string, number][]; kills: number; /** Task 122 (A): a belt's (the stage's `alone` names potions for the monster) — a kill's seconds with its potions free: the step's time, `sec` its price. */ time?: number; /** Task 122 (A): the hunter's way there pays a fare (a trip: two chunks). */ toll?: boolean; /** Task 130 (A): a belt's — its step's seconds a win with its trips (standPlan). */ trip?: number; /** Task 131 (B): a belt's — its kills a trip (standPlan: a stack of each potion, its food in the bag's room). */ per?: number }
const plansMemo = new WeakMap<World, Map<string, StockPlan>>();
let planning = false;
/** Task 093 (A): of stockMonsters, each one no fighter at the cap that is on is admitted to on the gear alone and one is with the
 *  potions the fleet brews (brewedPlan naming a potion): the hunter is the fighter whose plan pays the fewest potion and win seconds a
 *  kill. Such a kill is a source of ours (supply.ts fleetSec, market.ts huntedSec), its stock asked (eventStocks). Memoised per World;
 *  re-entered (a solve's price prices a kill), nothing. */
export function stockPlans(world: World): Map<string, StockPlan> {
  const hit = plansMemo.get(world);
  if (hit) return hit;
  if (planning) return new Map();
  const out = new Map<string, StockPlan>();
  const cap = atlas()?.xpNeeded.length ?? Infinity;
  const capped = world.characters.filter((c) => c.level >= cap && isOn(c.name, world) && roleOf(c.name, world) === "fighter");
  planning = true;
  try {
    // the gear alone: no potion in the bank, worn or in a bag (a hunter on its step wears the stock: the plan stands)
    const gw = gearWorld(world), bare = (ch: Character): Character => beltCh(ch);
    const ms = stockMonsters(world);
    for (const m of capped.length ? ms : []) {
      if (capped.some((ch) => admitted(bare(ch), gw, m))) continue; // a set that admits it on the gear alone asks no stock
      // one hunter stays one: the pass before's (World.stocks) while it still has a plan — the fighters swap the bank's pieces
      const prev = Object.values(world.stocks ?? {}).find((x) => x.hunters?.[m])?.hunters?.[m];
      let best: (StockPlan & { win: number }) | undefined;
      const belt = aloneOf(world, m).some((c) => !!brewerOf(world, c) && !sourceless(world, c)); // task 122 (A): the stage's `alone` names potions for it — a belt
      for (const ch of capped) {
        // A's stock never takes a spawn's: a potion an event's monster's stock holds (World.stocks, the pass before's) is no candidate
        // (another always-up monster's may be shared: excluding it too, two plans would swap potions at every pass)
        const spot = nearestSpot(placeOf(ch), "monster", m, world, ch.name);
        const p = !spot ? undefined : belt ? standPlan(ch, world, m) : brewedPlan(ch, world, m, false, (c) => !!world.stocks?.[c]?.monsters.some((x) => !ms.has(x)), true);
        if (!p?.use.length) continue;
        // the hunter: the fewest potion and win seconds a kill (its walk from where it stands now no part of it: one hunter stays one)
        const pw = (p as { bw?: World }).bw ?? world, walk = killWalk(ch, pw, m), win = winSecOf(p.r, pw, ch.name, m, potionSec), sec = win + walk;
        const time = belt ? winSecOf(p.r, pw, ch.name, m, () => 0) + walk : undefined; // task 122 (A): the potions laid up, not the step's time
        if (!best || (ch.name === prev ? -Infinity : win) < (best.hunter === prev ? -Infinity : best.win)) best = { hunter: ch.name, sec, use: p.use, kills: p.kills, win, ...(time != null ? { time, toll: !!spot!.toll?.gold, trip: (p as { sec?: number }).sec, per: (p as { per?: number }).per } : {}) };
      }
      if (best) out.set(m, { hunter: best.hunter, sec: best.sec, use: best.use, kills: best.kills, ...(best.time != null ? { time: best.time, toll: best.toll, trip: best.trip, per: best.per } : {}) });
    }
  } finally { planning = false; }
  plansMemo.set(world, out);
  return out;
}
/** Task 093 (A, B): a listed piece whose craft level stands, or is the gate in hand (train.ts oneGateAhead): its kill leaves are
 *  asked of a capped fighter (decide.ts), its monster's stock with them. A piece no recipe makes: true. */
export function levelNear(world: World, code: string): boolean {
  const r = item(code)?.craft, h = r && world.characters.find((c) => c.name === crafterOf(r.skill as Lane, world));
  return !r || (!!h && (levelOf(h, r.skill as Lane) >= r.level || !!oneGateAhead(world, code)));
}
/** Task 079 (A): an event's fight's stock — a potion the bank keeps for a spawn's hour of the capped fighters; task 093 (A): or for a
 *  monster always up (`event` ""), the hunter's. */
export interface EventStock { event: string; monster: string; code: string; want: number; held: { bank: number; bags: number; worn: number }; brewer: string; fighters: string[]; kills: number; asks: DemandItem[]; /** Task 112 (B): a spawn's belt — each fighter's kills an hour, an hour's want (`per`), the listed count's want whole. */ belt?: { hour: Record<string, number>; per: number; count: number } }
const evStockMemo = new WeakMap<World, EventStock[]>();
/**
 * Task 079 (A): for an event's monster (no boss) whose kills or drop an open demand of a listed objective or a listed piece asks
 * (eventDemand's items, fitting or not: the members it waits for are the potions'; task 080: no training's), the potions the solver's
 * plan names for each fighter at the cap that is on (brewedPlan). Each such potion's stock: the kills the demand still takes here
 * (task 080 (C): its largest ask's actions — a kill serves every ask: the cloth the listed pieces lack at its odds, an objective's
 * kills), at most a spawn's hour of every such fighter (its kills an hour, a stack's at most), each fighter's share of them × its
 * units a win, MARGIN kept — and what the fleet holds (the bank's, the bags', the worn stacks: the alchemy training's product
 * counts). Memoised per World.
 */
export function eventStocks(world: World): EventStock[] {
  let out = evStockMemo.get(world);
  if (out) return out;
  evStockMemo.set(world, (out = []));
  const cap = atlas()?.xpNeeded.length ?? Infinity;
  const capped = world.characters.filter((c) => c.level >= cap && isOn(c.name, world) && roleOf(c.name, world) === "fighter");
  if (!capped.length) return out;
  const listed = new Set(stageOf(world)?.pieces ?? []);
  for (const ev of (world.config.events ?? 1) ? catalog().events.values() : []) {
    const m = ev.content.type === "monster" ? monsterOf(ev.content.code) : undefined;
    if (!m || m.type === "boss" || m.type === "raid_boss") continue;
    // task 080 (C): a listed objective's and a listed piece's — a training's drop asks no stock (180 cloth for the gate's recipe)
    const asks = eventDemand(ev, world).items.filter((i) => i.key.startsWith("ach:") || (i.key.startsWith("gear:") && listed.has(i.key.slice(5))));
    const need = Math.max(0, ...asks.map((i) => i.actions));
    if (!(need > 0)) continue;
    // task 112 (B): a listed objective's count at a monster the stage's `alone` names — its belt, laid up an hour at a time
    const count = Math.max(0, ...asks.filter((i) => i.key.startsWith("ach:")).map((i) => i.actions));
    if (count > 0 && aloneOf(world, m.code).length) { out.push(...beltOf(world, ev.code, m.code, capped, count, asks)); continue; }
    const plans = capped.map((ch) => ({ ch, plan: brewedPlan(ch, world, m.code) })).filter((x) => !!x.plan?.use.length);
    const hour = plans.reduce((t, x) => t + x.plan!.kills, 0), share = Math.min(1, need / Math.max(hour, 1e-9));
    const want = new Map<string, number>(), fighters = plans.map((x) => x.ch.name), kills = hour * share;
    for (const { plan } of plans) for (const [c, u] of plan!.use) want.set(c, (want.get(c) ?? 0) + Math.ceil(plan!.kills * share * u * MARGIN - 1e-9));
    if (!want.size) continue;
    // task 103 (B): of a potion the stage's `alone` frees there, the bank's above what the raid's next window keeps
    const keep = aloneKept(world, m.code), above = (code: string): EventStock["held"] => { const h = heldOf(world, code); return { ...h, bank: Math.max(0, h.bank - (keep.get(code) ?? 0)) }; };
    for (const [code, n] of [...want].sort(([a], [b]) => (a < b ? -1 : 1))) out.push({ event: ev.code, monster: m.code, code, want: n, held: above(code), brewer: brewerOf(world, code)!, fighters, kills, asks });
  }
  // task 093 (A): a monster always up whose kill a listed piece's or a listed objective's leaf asks while its plan stands (stockPlans):
  // the kills the leaves still take (the largest: one kill serves every leaf) × the hunter's units a win, MARGIN kept, a stack at
  // most; `event` "". A training's leaf asks none; a listed piece's only once its craft level stands or is the gate in hand (B)
  const asked = (k: string): boolean => k.startsWith("ach:") || (k.startsWith("gear:") && listed.has(k.slice(5)) && levelNear(world, k.slice(5)));
  for (const [m, sp] of stockPlans(world)) {
    const asks: DemandItem[] = openLeaves(world, "").filter((s) => s.kind === "src" && s.work.kind === "kill" && s.work.monster === m && s.via.some(asked))
      .map((s) => ({ what: `${Math.ceil(s.short / perOf(s.work) - 1e-9)} ${itemName(s.code)}`, for: s.parent.label, key: s.parent.key, actions: s.short, points: s.parent.points, hours: s.parent.hours, fits: true, spawns: 0 }));
    // task 128 (B): a listed raid's keys short at the monster that drops them (party.ts keyWants)
    for (const k of keyWants(world)) if (k.monster === m && k.kills > 0) asks.push({ what: `${k.want - k.held} ${itemName(k.key)}`, for: `${k.raid.replace(/_/g, " ")}'s way in`, key: `offer:kit:${k.raid}:${k.key}`, actions: k.kills, points: 0, hours: 0, fits: true, spawns: 0 });
    const need = Math.max(0, ...asks.map((i) => i.actions));
    if (!(need > 0)) continue;
    const kills = Math.min(need, ...sp.use.map(([, u]) => STACK / (u * MARGIN)));
    if (sp.time != null) {
      const trip = Math.min(need, sp.kills); // task 136 (B): a belt's trip — a stack of each and the bag (standPlan)
      // task 122 (A): a belt — the potions of the hunter's step in hand (its kills: a chunk at its time, a trip's two behind a fare, a stack
      // at most, the kills left at most), the bank's above the raid's next window held; the count's whole, for the why
      const step = Math.floor(Math.min(trip, sp.toll ? Math.max(1, (2 * CHUNK_SEC) / sp.time) : Math.max(1, Math.round(CHUNK_SEC / sp.time))) + 1e-9);
      const keep = aloneKept(world, m), above = (code: string): EventStock["held"] => { const h = heldOf(world, code); return { ...h, bank: Math.max(0, h.bank - (keep.get(code) ?? 0)) }; };
      for (const [code, u] of [...sp.use].sort(([a], [b]) => (a < b ? -1 : 1))) {
        const want = Math.ceil(step * u * MARGIN - 1e-9);
        out.push({ event: "", monster: m, code, want, held: above(code), brewer: brewerOf(world, code)!, fighters: [sp.hunter], kills: step, asks, belt: { hour: { [sp.hunter]: step }, per: want, count: Math.ceil(need * u * MARGIN - 1e-9) } });
      }
      continue;
    }
    for (const [code, u] of [...sp.use].sort(([a], [b]) => (a < b ? -1 : 1))) out.push({ event: "", monster: m, code, want: Math.min(STACK, Math.ceil(need * u * MARGIN - 1e-9)), held: heldOf(world, code), brewer: brewerOf(world, code)!, fighters: [sp.hunter], kills, asks });
  }
  return out;
}
/**
 * Task 112 (B): a spawn's belt — at an event's monster the stage's `alone` names, for a listed objective's count: the `alone` potions
 * of each capped fighter's set as solved with them held (the bank holding plenty of each a brewer of ours makes: the members' set at
 * the spawn once the belt is laid up), its units a win, and its kills an hour (events.ts contentSec: behind a fare a trip's seconds).
 * Its want, a potion: the next hour of all its fighters first — and once the fleet holds that hour above the raid's next window
 * (aloneKept), the one after — never past the count's (the kills left split as the fighters' hours, × each one's units, MARGIN kept).
 * Nothing is bought; the stock is the spawn's (World.stocks), its need eventStockParents'.
 */
function beltOf(world: World, event: string, monster: string, capped: Character[], count: number, asks: DemandItem[]): EventStock[] {
  const alone = aloneOf(world, monster).filter((c) => !!brewerOf(world, c));
  if (!alone.length) return [];
  // one quantity, whatever the bank holds: the solve's memo key stands while the stock moves (party.ts farmPotions' way)
  // the spawn taken as up (eventWaits' way): the fight's way to its tile is read
  const ev = eventOf(event), trip = !!ev && fareTiles(ev).length > 0, sp = ev && !world.events.some((e) => e.code === event) ? spawnOf(ev, world.now) : undefined;
  const plansOf = (codes: string[]) => {
    const bw: World = { ...world, bank: [...world.bank.filter((b) => !alone.includes(b.code)), ...codes.map((code) => ({ code, quantity: 10_000 }))], ...(sp ? { events: [...world.events, sp] } : {}) };
    const plans = capped.flatMap((ch) => {
      const r = fightRec(ch, bw, monster), sec = contentSec({ type: "monster", code: monster }, ch, bw, ch.level, trip);
      if (!r || !admits(r, bw) || !Number.isFinite(sec)) return [];
      const use = perWin(r).filter(([c, u]) => codes.includes(c) && u > 0);
      return use.length ? [{ ch, use, hour: 3600 / sec }] : [];
    });
    const H = plans.reduce((t, x) => t + x.hour, 0), use = new Map<string, number>();
    for (const x of plans) for (const [c, u] of x.use) use.set(c, (use.get(c) ?? 0) + (u * x.hour) / H);
    return H > 0 ? { plans, H, use: [...use], kills: H } : undefined;
  };
  // task 125 (C): the belt laid up for this spawn the pass before (World.stocks) keeps its potions
  const kb = keptBelt(world, alone.filter((c) => world.stocks?.[c]?.monsters.includes(monster)), alone, plansOf);
  if (!kb) return [];
  const { plans, H } = kb;
  const keep = aloneKept(world, monster), out: EventStock[] = [];
  const codes = [...new Set(plans.flatMap((x) => x.use.map(([c]) => c)))].sort();
  for (const code of codes) {
    const per = (kills: (x: (typeof plans)[number]) => number): number => plans.reduce((t, x) => t + Math.ceil(kills(x) * (x.use.find(([c]) => c === code)?.[1] ?? 0) * MARGIN - 1e-9), 0);
    const hourWant = per((x) => x.hour), whole = per((x) => (count * x.hour) / H);
    const h = heldOf(world, code), held = { ...h, bank: Math.max(0, h.bank - (keep.get(code) ?? 0)) }, n = held.bank + held.bags + held.worn;
    const want = Math.min(whole, (Math.floor(n / Math.max(1, hourWant)) + 1) * hourWant);
    out.push({ event, monster, code, want, held, brewer: brewerOf(world, code)!, fighters: plans.map((x) => x.ch.name), kills: H, asks, belt: { hour: Object.fromEntries(plans.map((x) => [x.ch.name, x.hour])), per: hourWant, count: whole } });
  }
  return out;
}
/** Task 131 (B): of a kill's belt (`event` ""), the units its kill's next trip takes — its kills a trip (StockPlan.per: a stack of each
 *  potion, its food in the bag's room; at most its step's) × the potion's units a win, MARGIN kept (the take's): the kill goes while the
 *  held covers it, the brewer fills the rest of the belt's want beside the kills. Another stock: its want. */
export function beltTrip(world: World, s: EventStock): number {
  const sp = !s.event && s.belt ? stockPlans(world).get(s.monster) : undefined, u = sp?.use.find(([c]) => c === s.code)?.[1];
  return sp && u ? Math.min(s.want, Math.ceil(Math.min(s.kills, sp.per ?? s.kills) * u * MARGIN - 1e-9)) : s.want;
}
/** Task 080 (C): the stocks as the next pass's World carries them (World.stocks): by potion, the largest want and its monsters. */
export function stocksOf(world: World): World["stocks"] {
  const ss = eventStocks(world);
  if (!ss.length) return undefined;
  const out: NonNullable<World["stocks"]> = {};
  for (const s of ss) {
    const o = (out[s.code] ??= { want: 0, monsters: [] });
    o.want = Math.max(o.want, s.want);
    if (!o.monsters.includes(s.monster)) o.monsters.push(s.monster);
    if (!s.event) o.hunters = { ...o.hunters, [s.monster]: s.fighters[0] }; // task 093 (A)
    if (!s.event && s.belt) o.steps = { ...o.steps, [s.monster]: s.kills }; // task 122 (A)
    if (!s.event && s.belt) o.asks = { ...o.asks, [s.monster]: Math.max(0, ...s.asks.map((a) => a.actions)) }; // task 130 (A)
  }
  return out;
}
/** Task 079 (A): the event stocks as needs of every worker that is on (the raid's kit's way: the brew is the brewer's, supply.ts
 *  mayCraft; a drop a worker's kill) — rule `need` (decide.ts: its key `stock:<potion>`; made by its recipe, never bought). One a
 *  potion: the largest of its events' stocks (their spawns are an hour each, days apart). Its demand: the stock less what is worn
 *  (the bill takes the bank's and the bags' first). It opens under half of it and, a step on it in flight, stays open to the whole.
 *  Its score: the best of the demand it is for — a fitting item's points over its hours and the stock's making (G). */
export function eventStockParents(world: World, name: string): Parent[] {
  if (!isOn(name, world) || !(roleOf(name, world) === "worker" || atCap(name, world))) return []; // task 084 (D): a capped fighter's kills too
  const by = new Map<string, EventStock[]>();
  // task 128 (B): a belt for a listed raid's keys alone is that raid's kit (train.ts raidKitParents), dated, by key — not asked here
  for (const s of eventStocks(world)) if (!(s.belt && s.asks.length && s.asks.every((i) => i.key.startsWith("offer:kit:")))) by.set(s.code, [...(by.get(s.code) ?? []), s]);
  const out: Parent[] = [];
  // task 112 (B): a spawn's belt is laid up after the raid's window and a day of the farm's potions (each held whole)
  const raidAhead = (): boolean => (stageOf(world)?.party?.raids ?? []).some((r) => !!world.raids?.[r] && kitPotions(world, r).some((k) => !!k.brewer && k.held.bank + k.held.bags + k.held.worn < k.want));
  const farmAhead = (): boolean => farmPotions(world).some((k) => !!k.brewer && k.held.bank + k.held.bags + k.held.worn < k.want);
  // task 146 (C): the leaves the raid's window's brews take — each kit potion short, its runs × its recipe's units (the window's kept first)
  let kitTakes: Map<string, number> | undefined;
  const kitTake = (code: string): number => {
    if (!kitTakes) {
      kitTakes = new Map();
      for (const r of stageOf(world)?.party?.raids ?? []) for (const k of world.raids?.[r] ? kitPotions(world, r) : []) {
        const rc = item(k.code)?.craft, short = k.want - k.held.bank - k.held.bags - k.held.worn;
        if (k.brewer && rc && short > 0) for (const g of rc.items) kitTakes.set(g.code, (kitTakes.get(g.code) ?? 0) + Math.ceil(short / Math.max(1, rc.quantity) - 1e-9) * g.quantity);
      }
    }
    return kitTakes.get(code) ?? 0;
  };
  // task 146 (C): a belt whose brew the bank's leaves pay whole — its kill's next trip (beltTrip), on what the window's brews leave of them
  const paid = (s: EventStock, held: number): boolean => {
    const r = item(s.code)?.craft, runs = r ? Math.ceil((beltTrip(world, s) - held) / Math.max(1, r.quantity) - 1e-9) : 0;
    return !!r && runs >= 1 && r.items.every((g) => ((h) => h.bank + h.bags)(heldOf(world, g.code)) - kitTake(g.code) >= runs * g.quantity);
  };
  for (const [code, ss] of by) {
    const s = ss.reduce((a, b) => (b.want > a.want ? b : a)), key = `stock:${code}`, held = s.held.bank + s.held.bags + s.held.worn;
    if (s.belt) {
      // open while short of the hour it lays up (beltOf's want), never past the count; task 125 (C): a belt begun (some of it held, or a
      // step on it in flight) is filled whatever the farm's day asks; task 141 (C): the raid's window and the farm's day hold the workers
      // (the brew, the gathers) — a capped fighter's kills (the eggs, the slimeballs) take nothing of theirs; task 146 (C): but not a belt
      // the bank pays whole past the window's leaves — its brew is minutes, the brewer's after the window's dated work (decide.ts rule `fed`)
      const fighter = roleOf(name, world) === "fighter";
      const shut = !fighter && (raidAhead() || (farmAhead() && !(held > 0 || Object.values(world.current).some((x) => x?.parent === key))));
      // a belt open by `paid` alone asks its next trip: its brew is paid, the window's leaves kept (no more of them brewed, no leaf opened)
      const want = shut ? beltTrip(world, s) : s.want;
      if (!(held < want) || (shut && !paid(s, held))) continue;
      const G = making(world, s.brewer, code, want - held)?.G ?? Infinity;
      // task 122 (A): a kill's belt (a monster always up) — its asks' hours price the kills with their potions' chain already: not again
      const top = s.asks.filter((i) => i.fits).map((i) => ({ points: i.points, fit: i.points / Math.max(0.01, i.hours + (s.event ? G : 0)) })).reduce((a, b) => (b.fit > a.fit ? b : a), { points: 0, fit: 0 });
      const hour = Object.entries(s.belt.hour).map(([n, k]) => `${n} ${Math.round(k)}`).join(", "), mn = monsterOf(s.monster)?.name ?? s.monster;
      const head = s.event ? `a spawn's belt: ${itemName(code)} ×${want - held} for the ${mn}'s next hour (${hour} kills)` : `a kill's belt: ${itemName(code)} ×${want - held} for the ${mn}'s next step (${hour} kills)`;
      out.push({ key, label: `${head} — ${held} held; for ${s.asks.filter((i) => !s.event || i.key.startsWith("ach:")).map((i) => `${i.what} for ${i.for}`).join("; ")} (${s.belt.count} in all), brewed by ${s.brewer}`, points: top.points, fit: top.fit, any: top.fit, hours: G, demand: [[code, want - s.held.worn]], made: true });
      continue;
    }
    if (!(held < s.want / 2 || (Object.values(world.current).some((x) => x?.parent === key) && held < s.want))) continue;
    const G = making(world, s.brewer, code, s.want - held)?.G ?? Infinity;
    const top = ss.flatMap((x) => x.asks).filter((i) => i.fits).map((i) => ({ points: i.points, fit: i.points / Math.max(0.01, i.hours + G) })).reduce((a, b) => (b.fit > a.fit ? b : a), { points: 0, fit: 0 });
    out.push({ key, label: `${itemName(code)} ×${s.want - held} for ${ss.map((x) => x.event ? `the ${monsterOf(x.monster)?.name ?? x.monster}'s spawn (${x.event.replace(/_/g, " ")}: an hour of ${x.fighters.join(" and ")}, ~${Math.round(x.kills)} kills)` : `the ${monsterOf(x.monster)?.name ?? x.monster}'s kills (${x.fighters[0]}, ~${Math.round(x.kills)} kills a ${x.belt ? "trip" : "stack"})`).join(" and ")}, brewed by ${s.brewer} — ${held} held of ${s.want}; for ${ss.flatMap((x) => x.asks.map((i) => `${i.what} for ${i.for}`)).join("; ")}`, points: top.points, fit: top.fit, any: top.fit, hours: G, demand: [[code, s.want - s.held.worn]], made: true });
  }
  return out;
}
const waitsMemo = new WeakMap<World, { event: string; monster: string; line: string }[]>();
/** Task 087 (A): an event's fight nobody moves — a monster's spawn (no boss) whose open demand has a listed objective's or a listed
 *  piece's item (eventStocks' asks) while a fighter at the cap is on, none of them admitted there with what the fleet holds now (the
 *  spawn taken as up) and no stock asked for it (eventStockParents): what the fight waits for — the stock nobody asks ("Minor Health
 *  Potion 0 of 200 — nobody asks it"), else the potions a plan would take that are none of ours to brew (the party's, a leaf with no
 *  source of ours), else that no potion admits. The Stage card's line and a `defect` record (state/planner.ts). Memoised per World. */
export function eventWaits(world: World): { event: string; monster: string; line: string }[] {
  let out = waitsMemo.get(world);
  if (out) return out;
  waitsMemo.set(world, (out = []));
  const cap = atlas()?.xpNeeded.length ?? Infinity;
  const capped = world.characters.filter((c) => c.level >= cap && isOn(c.name, world) && roleOf(c.name, world) === "fighter");
  if (!capped.length || !(world.config.events ?? 1)) return out;
  const listed = new Set(stageOf(world)?.pieces ?? []), stocks = eventStocks(world);
  const open = new Set(eventStockParents(world, capped[0].name).map((p) => p.key));
  const bare = emptyOf(world);
  for (const ev of catalog().events.values()) {
    const m = ev.content.type === "monster" ? monsterOf(ev.content.code) : undefined;
    if (!m || m.type === "boss" || m.type === "raid_boss") continue;
    if (!eventDemand(ev, world).items.some((i) => (i.key.startsWith("ach:") || (i.key.startsWith("gear:") && listed.has(i.key.slice(5)))) && i.actions > 0)) continue;
    const sp = world.events.some((e) => e.code === ev.code && Date.parse(e.expiration) > world.now) ? undefined : spawnOf(ev, world.now), up = sp ? { ...world, events: [...world.events, sp] } : world;
    // task 095 (E2): behind a fare the trip's verdict (events.ts tripWin: no fare kept for a bag of losses)
    if (capped.some((ch) => (fareTiles(ev).length ? tripWin(ch, up, m.code) : admitted(ch, up, m.code, "full")))) continue;
    const mine = stocks.filter((s) => s.event === ev.code);
    if (mine.some((s) => open.has(`stock:${s.code}`))) continue;
    const who = capped.map((c) => c.name).join(" and ");
    let what: string;
    if (mine.length) what = `${mine.map((s) => `${itemName(s.code)} ${s.held.bank + s.held.bags + s.held.worn} of ${s.want}`).join(", ")} — nobody asks it`;
    else {
      // the plan with every potion a brewer of ours makes, the party's and the sourceless ones in: what it would drink and why not
      const all = potionCands(capped[0]).filter((c) => item(c)?.craft?.skill === "alchemy");
      const r = capped.map((ch) => potionRec(ch, world, m.code, all, potionSec, false, "field")).find((x) => admits(x, world));
      const kept = soloKept(world, m.code), why = (c: string): string => kept.has(c) ? (aloneNone(world, m.code) ? "the stage's word: no potion alone" : "the party's") : !brewerOf(world, c) ? "nobody that is on brews it" : sourceless(world, c) ? `${sourceless(world, c)}: no source of ours` : !Number.isFinite(chainSec(bare, capped[0].name, c)) ? "no chain of ours" : "ours";
      const outs = (r ? perWin(r).map(([c]) => c).filter((c) => item(c)?.type === "utility") : []).map((c) => `${itemName(c)} (${why(c)})`);
      what = outs.length ? `${outs.join(", ")} — no plan of ours admits ${who}` : `a potion that admits ${who} — none of ours does`;
    }
    out.push({ event: ev.code, monster: m.code, line: `the ${m.name} waits for: ${what}` });
  }
  return out;
}
const pieceWaitsMemo = new WeakMap<World, { piece: string; line: string }[]>();
/** Task 093 (D): a listed piece never silently out — one asked by a wearer (gear.ts gearPieces; one whose bill has a kill no source of
 *  ours gives, asked once that material is banked) whose bill waits on a kill nobody that is on is admitted to with what the fleet
 *  holds: "waits for: Hellhound Collar 0 of 4 — the Hellhound: First 0%, Fifth 0% on the gear held; admits: Mithril Platelegs
 *  (Fifth), Small Health Potion (Fifth: 0 of 100, brewed by Third); none on sale; our bid ×4 at 1,500". While a fighter at the cap
 *  is on. The Stage card's row in place of "not asked by the road" and a `defect` record once a UTC day a piece (state/planner.ts).
 *  Memoised per World. */
export function pieceWaits(world: World): { piece: string; line: string }[] {
  let out = pieceWaitsMemo.get(world);
  if (out) return out;
  pieceWaitsMemo.set(world, (out = []));
  const cap = atlas()?.xpNeeded.length ?? Infinity;
  const capped = world.characters.filter((c) => c.level >= cap && isOn(c.name, world) && roleOf(c.name, world) === "fighter");
  const listed = stageOf(world)?.pieces ?? [];
  if (!capped.length || !listed.length) return out;
  const on = world.characters.filter((c) => isOn(c.name, world)), gw = gearWorld(world);
  // the kill leaves of a bill whose monster nobody that is on is admitted to (a stock's plan or not)
  const stuck = (demand: [string, number][]): { code: string; qty: number; monster: string }[] => [...billOf(world, "", demand, undefined, false).leaves.values()]
    .filter((l) => l.kind === "src" && l.work.kind === "kill" && !l.gates.some((g) => g.kind === "event") && !on.some((c) => admitted(c, world, (l.work as { monster: string }).monster)))
    .map((l) => ({ code: l.code, qty: l.qty / perOf(l.work), monster: (l.work as { monster: string }).monster }));
  const asked = gearPieces(world, ""), plans = stockPlans(world), waits: { piece: string; mats: { code: string; qty: number; monster: string }[] }[] = [], later: typeof waits = [];
  for (const code of listed) {
    const p = asked.get(code), copies = p ? [...p.copies.values()].reduce((s, x) => s + x, 0) : 1;
    const h = heldOf(world, code), mats = item(code)?.craft && (p || !(h.bank + h.bags + h.worn >= 1)) ? stuck(recipeDemand(code, copies)).filter((m) => !!p || !plans.has(m.monster)) : []; // a copy held and none asked: nothing waits
    if (mats.length) (p ? waits : later).push({ piece: code, mats });
  }
  // a piece not asked whose bill lacks a kill with no source of ours (no stock's plan): asked by a wearer once that material is
  // banked (one more gear needs' pass, only when there is one)
  if (later.length) {
    const more = new Map<string, number>();
    for (const x of later) for (const m of x.mats) more.set(m.code, (more.get(m.code) ?? 0) + Math.ceil(m.qty * 2));
    const w2 = { ...world, bank: [...world.bank, ...[...more].map(([code, quantity]) => ({ code, quantity }))] };
    const asked2 = gearPieces(w2, "");
    waits.push(...later.filter((x) => asked2.has(x.piece)));
  }
  const stocks = eventStocks(world).filter((s) => !s.event), ours = (world.market?.buys ?? []).filter((o) => !!world.market?.account && o.account === world.market.account);
  const g = (n: number): string => Math.round(n).toLocaleString("en-US");
  const admitsOf = new Map<string, string[]>();
  for (const { piece, mats } of waits) for (const m of mats) {
    const mo = monsterOf(m.monster);
    if (!admitsOf.has(m.monster)) {
      // a listed piece of its level or above, not held, that admits a capped fighter on the gear alone (the planning-grade solve)
      const xs: string[] = [];
      for (const c of listed) {
        const it = item(c);
        if (!it || it.level < (mo?.level ?? 0) || heldOf(world, c).bank + heldOf(world, c).bags + heldOf(world, c).worn > 0) continue;
        const w = { ...gw, bank: [...gw.bank, { code: c, quantity: 1 }] }, who = capped.filter((ch) => admits(planRec(ch, w, m.monster), w)).map((ch) => ch.name);
        if (who.length) xs.push(`${itemName(c)} (${who.join(", ")})`);
      }
      const sp = plans.get(m.monster);
      if (sp) xs.push(...sp.use.map(([c]) => { const s = stocks.find((x) => x.monster === m.monster && x.code === c); return `${itemName(c)} (${sp.hunter}${s ? `: ${s.held.bank + s.held.bags + s.held.worn} of ${s.want}, brewed by ${s.brewer}` : ""})`; }));
      admitsOf.set(m.monster, xs);
    }
    const need = (item(piece)?.craft?.items.find((x) => x.code === m.code)?.quantity ?? 0) * Math.max(1, asked.get(piece) ? [...asked.get(piece)!.copies.values()].reduce((s, x) => s + x, 0) : 1);
    const held = heldOf(world, m.code), o = world.market ? bestOrder(world, m.code) : undefined, bid = ours.find((x) => x.code === m.code);
    const verdict = capped.map((ch) => `${ch.name} ${Math.round(100 * (fightRec(ch, gw, m.monster)?.p ?? 0))}%`).join(", ");
    const market = !world.market ? "" : `; ${o ? `on sale at ${g(o.price)}` : "none on sale"}${bid ? `; our bid ×${bid.quantity} at ${g(bid.price)}` : stageOf(world)?.bids?.[m.code] ? "; no bid of ours yet" : ""}`;
    out.push({ piece, line: `waits for: ${itemName(m.code)} ${held.bank + held.bags} of ${need} — the ${mo?.name ?? m.monster}: ${verdict} on the gear held; admits: ${admitsOf.get(m.monster)!.join(", ") || "nothing of ours"}${market}` });
  }
  return out;
}
/** The making hours of `qty` units (G): the bill, its level roads in it; undefined when it cannot be made. */
function making(world: World, name: string, code: string, qty: number): { G: number; gated: Gated[] } | undefined {
  const b = billOf(world, name, [[code, qty]]);
  return b.out.length || !Number.isFinite(b.hours) ? undefined : { G: b.hours, gated: b.gated.filter((g) => Number.isFinite(g.hours)) };
}
/** The food a need may ask for: the cheapest a HP by its chain (one unit at least eaten a fight), one the bank's raw food
 *  feeds (task 027g, B.4; task 061: nothing is fished or hunted for food alone). */
function foodFor(ch: Character, world: World, lost: number, name: string, skip: (code: string) => boolean = () => false, part = false): { code: string; hp: number; n: number } | undefined {
  let best: { code: string; hp: number; n: number; s: number } | undefined;
  const mats = parentMats(world, name);
  for (const f of foodCands(ch)) {
    if (skip(f.code) || item(f.code)?.craft?.items.some((g) => mats.has(g.code))) continue; // never from an open parent's own material
    if (feedable(f.code, world, name) < 1) continue;
    const n = part ? lost / f.hp : Math.floor(lost / f.hp); // task 090 (A): on the HP in hand, its share of a unit
    const s = chainSec(world, ch.name, f.code) / f.hp;
    if (n > 0 && Number.isFinite(s) && (!best || s < best.s)) best = { ...f, n, s };
  }
  return best;
}

/** The work a need is judged for (one character's run of fights at one monster). */
interface Work0 { ch: Character; by: string; monster: string; work: string; workKey: string; points: number; reserve?: boolean; horizon: (sec: number) => number }
/** One need when G + H1 ≤ NEED_RATIO × H0 (settled point 2): `kills` of the work take `u` units each. */
function needOf(w: Work0, world: World, code: string, food: boolean, u: number, kills: number, H0: number, H1: number, sec: number): ConsNeed | undefined {
  if (!(kills > 0) || !(u > 0)) return undefined;
  const mk = making(world, w.ch.name, code, kills * u);
  if (!mk || !(mk.G + H1 <= NEED_RATIO * H0)) return undefined;
  return { key: `cons:${code}:${w.workKey}`, code, food, for: [w.ch.name], work: w.work, workKey: w.workKey, monster: w.monster, perKill: u, kills, demand: Math.min(w.horizon(sec), kills) * u * MARGIN, H0, H1, G: mk.G, points: w.points, fit: 0, any: 0, hours: mk.G + H1, gated: mk.gated, reserve: !!w.reserve };
}
/** A fixed run of `kills` kills (works b, c, d): the potions of the set that wins with them (H0 `h0`: the pool now), and
 *  the food of the set it fights with (H0: the same run, healing as the pool heals now). */
function judgeRun(w: Work0, world: World, kills: number, h0: number): ConsNeed[] {
  const out: ConsNeed[] = [];
  const { ch, monster } = w;
  const r1 = potionSet(ch, world, monster);
  const food0 = (r: GearRecommendation): Food | undefined => potionPrice(world, ch.name).food?.(lostOf(r.forecast), r.forecast.maxHp, partOf(r, monster));
  if (r1) {
    const sec1 = freeSec(r1, ch, world, monster, food0(r1));
    for (const [p, u] of Object.entries(r1.forecast.used)) {
      const n = needOf(w, world, p, false, u, kills, available(p, world, ch.name) > 0 ? h0Without(w, world, p, kills, h0) : h0, (kills * sec1) / 3600, sec1);
      if (n) out.push(n);
    }
  }
  const base = r1 ?? (admitted(ch, world, monster) ? fightRec(ch, world, monster) : undefined);
  if (base) {
    const lost = base.forecast.maxHp - base.forecast.hpRemaining, pick = foodFor(ch, world, lost, w.by, undefined, partOf(base, monster));
    if (pick) {
      const secF = freeSec(base, ch, world, monster, pick), sec0 = freeSec(base, ch, world, monster, food0(base));
      const n = needOf(w, world, pick.code, true, pick.n, kills, (kills * sec0) / 3600, (kills * secF) / 3600, secF);
      if (n) out.push(n);
    }
  }
  return out;
}
/** H0 of a fixed run on the pool without the potion: ∞ unless the pool still is admitted then. */
function h0Without(w: Work0, world: World, p: string, kills: number, h0: number): number {
  if (!Number.isFinite(h0)) return h0;
  const w0 = noStock(world, [p]);
  return admitted(w.ch, w0, w.monster) ? (kills * actionSec({ kind: "kill", monster: w.monster }, w.ch, w0)) / 3600 : Infinity;
}

const matMemo = new WeakMap<World, Map<string, Map<string, number>>>();
/** What the open parents (objectives, gear pieces) ask for: a food made of one is no candidate (settled point 2). Task 090 (B): by
 *  code the count they keep — a parent's demand, the salmon's stock; an objective's own input all of it — so the cook cooks only the raw
 *  over it (stockCook). Task 125 (B): and every brew's raw (brewMats). */
export function parentMats(world: World, name: string): Map<string, number> {
  let byName = matMemo.get(world);
  if (!byName) matMemo.set(world, (byName = new Map()));
  let out = byName.get(name);
  // the parents' demand and every open objective's own inputs (one sourced inside its own step is no parent); task 076 (A): the salmon's
  // stock, the need open or not
  if (!out) {
    byName.set(name, (out = new Map()));
    for (const [c, q] of [...baseParents(world, name).flatMap((p) => p.demand), ...targetsOf(world).flatMap((t) => (t.achievement ? (t.inputs ?? []).map((i): [string, number] => [i.code, Infinity]) : [])), ...brewMats(world), ...(salmonStock(world) ? [[SALMON, SALMON_STOCK] as [string, number]] : [])]) out.set(c, (out.get(c) ?? 0) + q);
  }
  return out;
}
/** Task 125 (B): a brew a parent of the fleet's asks — its key, the potion and the parent's demand. */
export interface Brew { code: string; q: number }
const brewsMemo = new WeakMap<World, Record<string, Brew>>();
/** Task 125 (B): the brews open now, one a parent's key, whoever's parent it is — the raid's way in (task 072 B) and kit (073 A), the farm's
 *  potions, a spawn's or a kill's belt (stock:) — the runtime keeps each a day after its last decision (World.brews). Memoised per World. */
export function brewsOf(world: World): Record<string, Brew> {
  let out = brewsMemo.get(world);
  if (out) return out;
  brewsMemo.set(world, (out = {}));
  for (const c of world.characters) for (const p of [...raidWayParents(world, c.name), ...raidKitParents(world, c.name), ...farmKitParents(world, c.name), ...eventStockParents(world, c.name)]) {
    if (out[p.key]) continue;
    const [code, q] = p.demand[0] ?? [];
    if (code && item(code)?.craft?.skill === "alchemy") out[p.key] = { code, q };
  }
  return out;
}
const brewMatMemo = new WeakMap<World, [string, number][]>();
/** Task 125 (B): the raw every brew asks — the open brews (brewsOf) and those the runtime kept a day (World.brews: a parent that flickered
 *  for a decision), one recipe level, each at what its potion is short (the parent's demand less the fleet's bank and bags): the eggs a
 *  brew's hunt banked stay the brew's until it is brewed or no decision of a day asks it; the cook takes what is over. */
function brewMats(world: World): [string, number][] {
  let out = brewMatMemo.get(world);
  if (out) return out;
  const m = new Map<string, number>();
  for (const b of Object.values({ ...world.brews, ...brewsOf(world) })) {
    const r = item(b.code)?.craft, h = heldOf(world, b.code), short = b.q - h.bank - h.bags;
    if (r && short > 0) for (const g of r.items) m.set(g.code, (m.get(g.code) ?? 0) + g.quantity * Math.ceil(short / Math.max(1, r.quantity) - 1e-9));
  }
  brewMatMemo.set(world, (out = [...m]));
  return out;
}

const needMemo = new WeakMap<World, Map<string, ConsNeed[]>>();
/** Every consumable need of the World's works (characters that are on). `name` is the deciding character (in flight
 *  counts the others' steps, as gear.ts gearNeeds). Memoised per World, name and horizon. Nothing with consumables 0 or free.
 *  S10-10: `horizon` — the combat level a fighter's road (a) is sized to (season 10's milestone): the road ends there, not at
 *  the bundle's gate, and its food is the kills to it, not all the raw the bank holds. Absent: the gate, as before. */
export function consumableNeeds(world: World, name = "", horizon?: number): ConsNeed[] {
  if (!cons(world) || consFree(world)) return [];
  let byName = needMemo.get(world);
  if (!byName) needMemo.set(world, (byName = new Map()));
  const memoKey = horizon == null ? name : `${name}|${horizon}`;
  const hit = byName.get(memoKey);
  if (hit) return hit;
  byName.set(memoKey, []); // re-entered: none for that turn
  const out: ConsNeed[] = [];
  const calH = calHOf(world);
  const xpNeeded = atlas()?.xpNeeded ?? [];
  const chunks = (sec: number): number => (HORIZON * CHUNK_SEC) / sec;
  const byLevel = [...world.characters].filter((c) => isOn(c.name, world)).sort((a, b) => b.level - a.level || (a.name < b.name ? -1 : 1));
  // "nobody wins it safely" is asked of the pool without its potions: a need holds while its stock is drunk (the stock is
  // shared from the best work down, reservable), not only until the first potions are made
  const bare = gearWorld(world);

  // (a) each fighter's road to its next combat gate, judged on its next ten levels (gear.ts (a)): H0 on the pool without
  // the potions it holds, level by level; H1 per level the better of that and the potion monster's run
  const rawTaken = new Map<string, number>(); // task 027g (B.4): the bank's raw goes to one road's food need, not each fighter's
  for (const ch of byLevel) {
    const b0 = fights(ch.name, world) ? bundleOf("combat", ch.name, world) : null; // task 027: a worker has no combat road
    const b = b0 && horizon != null ? (horizon > ch.level ? { ...b0, next: Math.min(b0.next, horizon) } : null) : b0; // S10-10
    if (!b) continue;
    const L = ch.level, end = Math.min(b.next, L + 10);
    const w0 = bare; // the pool without its potions (one World a decision: its solves hold still while the stock moves)
    const own0 = (l: number): number => levelHoursEstimate("combat", l, w0, ch);
    let H0 = 0, rest = 0, pace = Infinity, unpaced = 0;
    for (let l = L; l < b.next; l++) {
      const h = own0(l);
      if (Number.isFinite(h)) pace = h;
      if (l < end) H0 += h;
      else if (Number.isFinite(pace)) rest += Number.isFinite(h) ? h : pace;
      else unpaced++;
    }
    /** The road at a monster, a kill of `sec` in a set of wisdom `wis`: per level (`min`) the better of it and the pool's. */
    const road = (mc: string, sec: number, wis: number, min: boolean, own = own0): { h: number; kills: number } => {
      const m = monsterOf(mc)!;
      let h = 0, kills = 0, pace = Infinity;
      for (let l = L; l < end; l++) {
        const xp = fightXp(m.level, m.hp, m.type, l, wis), hl = xp > 0 ? (xpNeeded[l] ?? Infinity) / ((xp / sec) * 3600) : Infinity;
        const mine = !min || hl < own(l), x = mine ? hl : own(l);
        if (mine) kills += xp > 0 ? (xpNeeded[l] ?? 0) / xp : 0;
        if (Number.isFinite(x)) pace = x;
        h += Number.isFinite(x) ? x : pace; // task 027e (C.2): a walled level at the pace of the last level priced, as `rest`
      }
      return { h, kills };
    };
    const w: Work0 = { ch, by: name, monster: "", work: `${ch.name}'s road to combat ${b.next}`, workKey: `lvl:combat:${b.next}@${ch.name}`, points: b.behind.reduce((s, x) => s + x.points, 0), horizon: chunks };
    const score = (n: ConsNeed): ConsNeed => {
      const s = bundleScore(b, n.G + n.H1 + rest + (unpaced ? (unpaced * n.H1) / Math.max(1, end - L) : 0), calH); // 027e: never 0 × ∞
      return { ...n, fit: s.fit, any: s.any, hours: s.hours };
    };
    const ok = (code: string): boolean => { const m = monsterOf(code); return !!m && m.type !== "boss" && m.type !== "raid_boss" && fightXp(m.level, m.hp, m.type, L) > 0 && !!nearestSpot(placeOf(ch), "monster", code, world); };
    const pots = potionsOn(world); // task 031 (A.1): no potion is a need of the road
    const cur = pots ? pickMonster(ch, w0, new Set()) : undefined;
    const flips = !pots ? [] : [...catalog().monsters.values()].filter((m) => m.level <= L + 2 && ok(m.code) && !admitted(ch, w0, m.code))
      .sort((x, y) => fightXp(y.level, y.hp, y.type, L) - fightXp(x.level, x.hp, x.type, L) || (x.code < y.code ? -1 : 1)).slice(0, 2).map((m) => m.code); // the pick and two flips (gear.ts (a) looks at four: a potion solve is dearer)
    // task 027e (C.1): and the XP pick itself (the pool's potions in) — a pick admitted only with a potion makes it a need
    // of the road, so somebody brews it when the stock is a sliver
    const pick = pickMonster(ch, world, new Set());
    let best: ConsNeed[] = [], bestH = Infinity;
    for (const mc of !pots ? [] : [...new Set([cur?.monster ?? "", pick?.monster ?? "", ...flips])].filter(Boolean)) {
      const r1 = potionSet(ch, world, mc);
      if (!r1) continue;
      const sec1 = freeSec(r1, ch, world, mc, potionPrice(world, ch.name).food?.(lostOf(r1.forecast), r1.forecast.maxHp, partOf(r1, mc)));
      const r = road(mc, sec1, setWisdom(ch, r1), true);
      const ns = Object.entries(r1.forecast.used).flatMap(([p, u]) => { const n = needOf({ ...w, monster: mc }, world, p, false, u, r.kills, H0, r.h, sec1); return n ? [score(n)] : []; });
      const h = ns.reduce((s, n) => Math.min(s, n.G + n.H1), Infinity);
      if (ns.length && h < bestH) { best = ns; bestH = h; }
    }
    out.push(...best);
    const base = pick && fightRec(ch, world, pick.monster);
    if (pick && base) {
      // the food of the road (task 027g, B.4; 061: nothing is fished or hunted for food alone) is for the raw food the bank
      // holds: judged at the pick eating it would make (the World with what the raw makes cooked) against the road at
      // today's pick without that food, so the cook
      // cooks the raw whatever is cooked already; its demand is what is cooked and what the raw makes (no src: leaf:
      // consParents), the raw going to one fighter's road
      const q = (code: string): number => Math.max(1, item(code)?.craft?.quantity ?? 1);
      const makes = (code: string): number => Math.max(0, feedable(code, world, name) * q(code) - (rawTaken.get(code) ?? 0));
      // task 031 (B.4): with the kitchen, a food the kitchen can make at its levels (a cook that is on, at the recipe's level)
      const cooks = (code: string): boolean => makes(code) >= 1 && (!kitchenOn(world) || cookable(world, code));
      const choose = (skip: (code: string) => boolean) => {
        const raw = foodCands(ch).filter((x) => !skip(x.code) && cooks(x.code));
        const fed: World = raw.length ? { ...world, bank: [...world.bank, ...raw.map((x) => ({ code: x.code, quantity: makes(x.code) }))] } : world;
        const p1 = raw.length ? pickMonster(ch, fed, new Set()) : undefined, b1 = p1 && fightRec(ch, fed, p1.monster);
        return { fed, p1, b1, f: b1 ? foodFor(ch, world, lostOf(b1.forecast), name, skip, partOf(b1, p1!.monster)) : undefined };
      };
      // task 052 (049's decision 3): a food stage.json's noCookAhead names is no road's food while one off that list can be had —
      // cooked in the bank, its raw banked, or a source a worker reaches now (judgeFed's rule); with none, as before
      const listed = (code: string): boolean => !!noCookOf(world)?.includes(code);
      let c = choose(() => false);
      if (c.f && listed(c.f.code) && foodCands(ch).some((x) => !listed(x.code) && x.hp <= lostOf(base.forecast) && (available(x.code, world, name) >= 1 || cooks(x.code) || workerGets(world, x.code)))) c = choose(listed);
      const { fed, p1, b1, f } = c;
      if (p1 && b1 && f && makes(f.code) >= 1) {
        const make = makes(f.code), kills = make / f.n;
        // per level the better of the pick it makes and the pool's own pace without that food (the potions' way, (a) above)
        const w0f = noStock(w0, [f.code]), ownF = (l: number): number => levelHoursEstimate("combat", l, w0f, ch);
        let H0f = 0, paceF = Infinity;
        for (let l = L; l < end; l++) { const h = ownF(l); if (Number.isFinite(h)) paceF = h; H0f += Number.isFinite(h) ? h : paceF; }
        const secF = freeSec(b1, ch, fed, p1.monster, f), r1 = road(p1.monster, secF, setWisdom(ch, b1), true, ownF);
        const n = needOf({ ...w, monster: p1.monster }, world, f.code, true, f.n, kills, H0f, r1.h, secF);
        // S10-10 (`horizon`): no more than the kills to it eat
        const want = horizon == null ? make : Math.min(make, Math.max(0, Math.ceil(r1.kills * f.n - available(f.code, world, name))));
        if (n && want >= 1) { out.push({ ...score(n), demand: available(f.code, world, name) + want }); rawTaken.set(f.code, (rawTaken.get(f.code) ?? 0) + want); }
      }
    }
  }

  // (b) open kill objectives nobody that is on is admitted now: the fleet's work (gear.ts (b)), by the highest-level
  // character that wins it with a potion
  const others = Object.entries(world.current).filter(([n, s]) => n !== name && s).map(([, s]) => s!);
  const inFlight = (key: string): number => others.reduce((t, s) => t + (s.target === key && s.as !== "level" && s.as !== "fallback" ? s.units : 0), 0);
  // task 031 (A.1): nothing but a potion admits such a monster — none with potions off
  if (potionsOn(world)) for (const t of targetsOf(world)) {
    if (t.work.kind !== "kill" || !t.achievement || t.filler || t.gates.some((g) => g.kind === "event")) continue;
    const m = monsterOf(t.work.monster), left = t.left - inFlight(t.key);
    if (!m || left <= 0 || m.type === "boss" || m.type === "raid_boss") continue;
    const able = byLevel.filter((ch) => fights(ch.name, world) && m.level <= ch.level + 10 && t.gates.every((g) => g.kind === "win" || met(g, ch, world)));
    if (!able.length || able.some((ch) => admitted(ch, bare, m.code))) continue;
    const ch = able.find((c) => potionSet(c, world, m.code));
    if (!ch) continue;
    const kills = left * perOf(t.work);
    const pts = t.points * (world.config.weight[t.achievement] ?? 1);
    const rest = achHours(t.achievement, ch.name, world) - (kills * actionSec({ kind: "kill", monster: m.code }, ch, world)) / 3600;
    for (const n of judgeRun({ ch, by: name, monster: m.code, work: t.achievement, workKey: t.key, points: pts, horizon: chunks }, world, kills, Infinity)) {
      const hours = n.hours + (Number.isFinite(rest) ? Math.max(0, rest) : 0);
      out.push({ ...n, hours, fit: hours <= calH ? pts / hours : 0, any: pts / hours });
    }
  }

  // (c) the hunt of an open parent's src: leaf whose source is a monster nobody that is on is admitted now
  if (potionsOn(world)) for (const s of supplyNeeds(world, name, baseParents(world, name), () => 0)) {
    const src = sourceFor(s.code);
    if (s.kind !== "src" || typeof src === "string" || src.work.kind !== "kill" || src.gates.some((g) => g.kind === "event")) continue;
    const m = monsterOf(src.work.monster);
    if (!m || m.type === "boss" || m.type === "raid_boss" || byLevel.some((ch) => admitted(ch, bare, m.code))) continue;
    const ch = byLevel.find((c) => m.level <= c.level + 10 && potionSet(c, world, m.code));
    if (!ch) continue;
    for (const n of judgeRun({ ch, by: name, monster: m.code, work: `${itemName(s.code)} for ${s.parent.label}`, workKey: s.key, points: s.parent.points, horizon: chunks }, world, s.short, Infinity)) {
      out.push({ ...n, fit: s.parent.fit, any: s.parent.any, hours: s.parent.hours });
    }
  }

  // (d) settled point 7: an event with open demand that can still pay — one spawn's fights for each member today; a reserve
  if (world.config.events ?? 1) for (const ev of catalog().events.values()) {
    if (ev.content.type !== "monster") continue;
    const m = monsterOf(ev.content.code);
    if (!m || m.type === "boss" || m.type === "raid_boss") continue;
    const d = eventDemand(ev, world, name);
    if (!(d.actions > 0)) continue;
    const use = usableSec(ev), pts = Math.max(0, ...d.items.filter((i) => i.fits).map((i) => i.points));
    const byCode = new Map<string, ConsNeed>();
    for (const ch of byLevel) {
      if (m.level > ch.level + 10) continue;
      const h0 = admitted(ch, bare, m.code) ? (d.actions * actionSec({ kind: "kill", monster: m.code }, ch, bare)) / 3600 : Infinity;
      for (const n of judgeRun({ ch, by: name, monster: m.code, work: `event ${ev.code}`, workKey: `event:${ev.code}`, points: pts, reserve: true, horizon: (sec) => use / sec }, world, d.actions, h0)) {
        // shortcut: a stack a member, though its trip carries the rest in the bag (task 136) — uncapped, the hour asked 2,396 Health Potions
        // for cultist_purifier (check-gear-first); upgrade to the trip's carry (overStack, bagKills) when a reserve is short of a trip
        const one = Math.min(n.demand, n.food ? Infinity : STACK);
        const e = byCode.get(n.code);
        if (e) { e.demand += one; e.for.push(ch.name); } else byCode.set(n.code, { ...n, demand: one, fit: d.score, any: d.score, hours: n.G + n.H1 });
      }
    }
    out.push(...byCode.values());
  }
  byName.set(memoKey, out);
  return out;
}

const baseMemo = new WeakMap<World, Map<string, Parent[]>>();
/** The parents rank() opens before the consumables: the objective parents and the gear pieces (events.ts materialNeeds). */
export function baseParents(world: World, name: string): Parent[] {
  let byName = baseMemo.get(world);
  if (!byName) baseMemo.set(world, (byName = new Map()));
  let out = byName.get(name);
  if (!out) {
    out = objectiveParents(world, name, calHOf(world));
    const others = Object.entries(world.current).filter(([n, s]) => n !== name && s).map(([, s]) => s!);
    for (const [code, p] of gearPieces(world, name)) {
      const qty = [...p.copies.values()].reduce((s, x) => s + x, 0) - others.reduce((t, s) => t + (s.target === `gear:${code}` ? s.units : 0), 0) - (world.bags?.[code] ?? 0); // task 063 (D.3)
      if (qty > 0) out.push(pieceParent(code, p, qty, world, name));
    }
    byName.set(name, out);
  }
  return out;
}

/** Settled point 3: each need as a parent of supply — its demand (the horizon), its work's score on every link; an
 *  event's is a reserve (supply.ts supplyNeeds serves it first, as a floor comes off before any parent). S10-10: `to`, the
 *  combat level the roads' needs are sized to (consumableNeeds' horizon). */
export function consParents(world: World, name: string, to?: number): Parent[] {
  return consumableNeeds(world, name, to).map((n) => ({
    key: n.key, label: `${itemName(n.code)} ×${Math.ceil(n.demand)} for ${n.work} (${monsterOf(n.monster)?.name ?? n.monster}, ${n.reserve ? "one spawn" : n.food ? "the raw in the bank" : `${HORIZON} chunks`})`,
    points: n.points, fit: n.fit, any: n.any, hours: n.hours, demand: [[n.code, n.demand]], gated: n.gated, reserve: n.reserve,
    ...(n.food ? { noField: true } : {}), // task 027g (B.4), 061: no gather or kill step for food alone
  }));
}

/** Settled point 3: the stock of `code` a fight step of a work scoring (fit, any) may take — what the character may plan
 *  with, less the demand of an event's reserve and of every work that scores better. Task 027g (B.2, Alex: whoever fights
 *  eats): a food is held back for no work and no event. */
export function reservable(world: World, name: string, code: string, fit: number, any: number, monster?: string): number {
  let left = available(code, world, name);
  if (isFood(code)) return left;
  // task 080 (C): an event's stock is its spawn's — another fight takes only what the fleet holds above it
  const st = world.stocks?.[code];
  if (st && !(monster && st.monsters.includes(monster))) left = Math.max(0, left - st.want);
  // task 122 (A): of a potion the stage's `alone` frees against this monster, what the raid's next window keeps (party.ts aloneKept)
  if (monster) left = Math.max(0, left - (aloneKept(world, monster).get(code) ?? 0));
  for (const n of consumableNeeds(world, name)) {
    if (n.code !== code || !(n.reserve || n.fit > fit || (n.fit === fit && n.any > any))) continue;
    // task 025: a need of this very fight (its monster, this character) holds no stock back from it — the two price its
    // chain apart by a hair once a potion costs its chain, and the stock went to nobody (scenario consumables-run-dry)
    if (monster && !n.reserve && n.monster === monster && n.for.includes(name)) continue;
    left -= Math.min(left, n.demand);
  }
  return left;
}

/** A fight step's consumables (settled point 4). */
export interface Take {
  kills: number;                     // what the reservable stock covers (the kills asked when no potion is in the set)
  stocks?: Record<string, number>;   // task 017: the kills each potion's bank stock covers, the others' running steps off (none: no potion in the set)
  sec?: number;                    // a kill's seconds when the set changed (its potions could not be stocked)
  time?: number;                   // a kill's own seconds: its potions free, a loss's way back its walk without the fare (none: the set drinks no potion)
  rec?: GearRecommendation;          // that set
  withdraw?: Record<string, number>; // the potions and food the step takes from the bank (its expected units + MARGIN)
  note: string;                      // for the why
}
/**
 * The consumables a kill step of `kills` kills plans (settled point 4): the potions its set drinks and the food it eats,
 * for its kills + MARGIN, out of what a work scoring (fit, any) may reserve; the kills capped at what the potions
 * cover. Nothing covered: the set of the gear alone (gearWorld), when it wins, at its own price; undefined: no set.
 */
// task 129 (B): `stay` — a trip behind a paid way: its food in the bag's room after what rides (its keys, its carried way in) and the drops
export function fightTake(world: World, ch: Character, monster: string, kills: number, fit: number, any: number, without: string[] = [], stay?: { rides: number }): Take | undefined {
  if (!cons(world) || consFree(world)) return { kills, note: "" };
  // task 027e (C.1): `without` — the potions the bank holds only a sliver of (decide.ts fightPlan): the set without them,
  // where it is still admitted; else no candidate
  let w = keptOf(without.length ? noStock(world, without) : world, monster);
  let r = fightRec(ch, w, monster);
  if (without.length && (!r || !admits(r, w) || without.some((c) => (r!.forecast.used[c] ?? 0) > 0))) return undefined;
  if (!r) return { kills, note: "" };
  let used = perWin(r);
  let K = kills, changed = without.length > 0;
  const res = new Map(used.map(([p]) => [p, reservable(world, ch.name, p, fit, any, monster)]));
  // task 129 (B): on a stay behind a paid way the bag's room after what rides and the drops of its kills (foodRoom), else half the bag
  const drop = stay ? itemsPerAction(monsterOf(monster)?.drops ?? []) : 0, room = (k: number): number => (stay ? foodRoom(ch.inventory_max_items, monster, k, stay.rides) : Math.floor(ch.inventory_max_items / 2));
  // a utility slot holds STACK of a potion (the game's 484) — task 136 (B): what passes it rides in the bag, in its room beside the food
  const stackK = Math.min(K, ...used.map(([, u]) => Math.floor(STACK / (u * MARGIN) + 1e-9)));
  for (const [p, u] of used) K = Math.min(K, Math.floor(res.get(p)! / (u * MARGIN) + 1e-9));
  if (used.length) K = Math.floor(bagKills(Math.min(K, stackK), K, (k) => overStack(used, k) <= room(k)) + 1e-9);
  // task 017, settled point 13: what the bank holds of its potions less the others' running steps (stock.ts available) —
  // the sliver test (decide.ts fightPlan); not what better works' demand leaves, which starves a fighter's road
  let stocks: Record<string, number> | undefined;
  if (used.length) stocks = Object.fromEntries(used.map(([p, u]) => [p, Math.min(kills, Math.floor(available(p, world, ch.name) / (u * MARGIN) + 1e-9))]));
  // task 027g (C): the take carries every potion of the set that a fight may drink — one the expected fight does not drink
  // but the pessimistic pass does (a second restore only rolled crits bring on: the orc's Health Potion, the set at 100%
  // solved, 69.5% without it) at what one attempt of that pass drinks. One the stock cannot give (a worn stack of its own):
  // the set stands where it is admitted without it, else the gear alone. A potion no pass drinks only fills a slot.
  const spare = spareOf(r);
  const insure = Object.fromEntries(spare.map((c) => [c, Math.min(STACK, Math.floor(reservable(world, ch.name, c, fit, any, monster) + 1e-9), Math.ceil(r!.worst!.used[c] * MARGIN - 1e-9))]).filter(([, q]) => (q as number) >= 1));
  // 027g (C): a set the solve could not get admitted on the whole pool (the search is a heuristic: First at the Goblin Wolfrider,
  // row A day 26, 73.5% where the gear alone solves to 77%) is as one it cannot stock: the gear alone, where that is admitted
  if ((used.length && K < 1) || !admits(r, w) || !admittedWithout(ch, world, monster, r, spare.filter((c) => !insure[c]))) {
    stocks = undefined;
    w = gearWorld(world); // the set of the gear alone (one World a decision, shared with the bundles' gates)
    const r2 = fightRec(ch, w, monster);
    if (!r2 || !admits(r2, w)) return undefined;
    r = r2;
    used = perWin(r);
    if (used.length) return undefined; // shortcut: a set of other potions is not stocked here; upgrade if one ever wins only with it
    if (!admittedWithout(ch, world, monster, r, spareOf(r))) return undefined;
    K = kills;
    changed = true;
    for (const c of spare) delete insure[c];
  }
  // Task 015, settled point 7: the food is the best-healing one of the stock a work of this score may reserve that the
  // fight's loss covers at least once; at most half the bag (task 029, B.3) — task 129 (B): on a stay behind a paid way, the bag's room
  // after what rides and the drops of its kills (foodRoom) — and the kills are capped by it as by a potion stack
  const lost = lostOf(r.forecast);
  // task 025, settled point 5: the food the price chooses (eating beats resting at its chain), when this work may reserve it —
  // task 038 (A.3, B): the one that leaves the step the least rest, out of this fighter's share of it (fedPlan)
  const plan = fedPlan(world, ch, monster, r);
  const food = plan.food && plan.share >= 1 ? plan.food : undefined;
  const share = plan.share;
  const part = partOf(r, monster), n = food ? foodPerWin(r, food, part) : 0;
  let capped = false;
  // task 136 (B): the potions past a stack and the food share the room — the kills both fit (the drops beside them on a stay)
  if (food && n > 0 && Math.min(Math.ceil(n * K * MARGIN - 1e-9), Math.floor(share + 1e-9)) > room(K) - overStack(used, K)) {
    const budget = stay ? ch.inventory_max_items - 1 - stay.rides : room(K);
    const Kf = bagKills(0, K, (k) => overStack(used, k) + k * (n * MARGIN + drop) <= budget + 1e-9);
    if (Kf >= 1 && Kf < K) { K = Kf; capped = true; }
  }
  const bag = Math.max(0, room(K) - overStack(used, K));
  const withdraw: Record<string, number> = { ...insure };
  for (const [p, u] of used) withdraw[p] = Math.min(Math.ceil(u * K * MARGIN - 1e-9), Math.floor((res.get(p) ?? Infinity) + 1e-9)); // whole units the stock holds
  if (food && n > 0) {
    const q = Math.min(Math.ceil(n * K * MARGIN - 1e-9), Math.floor(share + 1e-9), bag);
    if (q > 0) withdraw[food.code] = q;
  }
  const took = Object.entries(withdraw).map(([c, q]) => `${q} ${itemName(c)}`);
  const bagNote = capped && food ? `; the bag caps it at ${K} kills (${+n.toFixed(2)} ${itemName(food.code)} a kill, ${stay ? `room for ${bag} of ${ch.inventory_max_items} beside the drops` : `${bag} is half of ${ch.inventory_max_items}`})` : "";
  const why = (): string => `; rests (${restWhy(world, ch, lost, r.forecast.maxHp, part)})`;
  const note = took.length ? ` with ${took.join(" and ")} from the bank` + (withdraw[food?.code ?? ""] ? bagNote : lost > 0 ? why() : "")
    : lost > 0 ? why() : "";
  return { kills: K, stocks, ...(used.length ? { time: winSecOf(r, w, ch.name, monster, () => 0, food && n > 0 ? undefined : () => undefined, wayBack(w, ch.name, monster)?.sec ?? 0) + killWalk(ch, w, monster) } : {}), ...(changed ? { sec: fedPlan(world, ch, monster, r).sec + killWalk(ch, w, monster), rec: r } : {}), withdraw: took.length ? withdraw : undefined, note };
}
/** Task 027g (C): whether the set without `codes` (its potions the take cannot carry) is still admitted — the step's verdict. */
function admittedWithout(ch: Character, world: World, monster: string, r: GearRecommendation, codes: string[]): boolean {
  if (!codes.length) return true;
  const m = monsterOf(monster), f = applyGear(baseStats(ch), r.codes.filter((c) => !codes.includes(c)));
  const fo = m && simulate(f, m);
  return !!fo && fo.win && !fo.timedOut && winRate(f, m!) >= minWinOf(world);
}
/** Task 027g (C): the potions of a set the expected fight does not drink and its pessimistic pass does. */
const spareOf = (r: GearRecommendation): string[] => r.codes.filter((c) => item(c)?.type === "utility" && !((r.forecast.used[c] ?? 0) > 0) && (r.worst?.used[c] ?? 0) > 0);
/** Task 025: a set's potions per WIN — every attempt drinks its forecast's units and a win takes 1 ÷ p attempts. */
function perWin(r: GearRecommendation): [string, number][] {
  const p = r.p > 0 ? r.p : 1;
  return Object.entries(r.forecast.used).filter(([, u]) => u > 0).map(([c, u]) => [c, u / p]);
}
/** Task 025: units of `food` per WIN — a won attempt eats what its loss takes (whole units), a lost one what waking at 1 HP
 *  takes; (1 − p) ÷ p lost attempts a win. Task 090 (A): `part` (fought on the HP in hand) — the loss's share of a unit. */
function foodPerWin(r: GearRecommendation, food: Food, part = false): number {
  const u = (hp: number): number => (part ? hp / food.hp : Math.floor(hp / food.hp)), p = r.p > 0 ? r.p : 1;
  return u(lostOf(r.forecast)) + ((1 - p) / p) * u(r.forecast.maxHp - 1);
}

/** Why a fight rests (settled point 6's "rest otherwise"). Task 027g (B.5): what is — the bank's food is not faster than
 *  resting; none in the bank, and whether raw food waits for the cook. */
function restWhy(world: World, ch: Character, lost: number, maxHp: number, part = false): string {
  const held = poolFoods(world, ch.name).find((f) => part || f.hp <= lost);
  // task 048 (C.1): a worker is sent with none while the bank's cooked food is under the fighters' burn
  const fed = held && roleOf(ch.name, world) === "worker" ? fedNeed(world) : undefined;
  if (fed && fed.cooked - fed.day < held!.hp) return `the bank's cooked food is the fighters': ${Math.round(fed.cooked / 1000)}k HP against their day's ${Math.round(fed.day / 1000)}k`;
  if (held) return `eating is not faster: ${itemName(held.code)} ${Math.round(healSeconds(lost, maxHp, () => 0, held, part))} s against ${restSeconds(lost, maxHp)} s of rest`;
  if (poolFoods(world, ch.name).length) return "the bank's food heals more than a fight loses";
  const cands = foodCands(ch).filter((f) => part || f.hp <= lost);
  if (!cands.length) return "no food heals so little";
  const raw = cands.find((f) => feedable(f.code, world, ch.name) >= 1);
  const cook = crafterOf("cooking", world);
  if (!raw) return "no food in the bank, nor raw food to cook";
  return !cook || !isOn(cook, world) ? `no food in the bank; raw for ${itemName(raw.code)} waits, no cook is on` : `no food in the bank; raw for ${itemName(raw.code)} waits for the cook`;
}

// ── task 031, B: the kitchen ─────────────────────────────────────────────────

/** B.4: whether a cook that is on may make `code` at its level now (supply.ts mayCraft: the lane's holder, the recipe's level). */
export function cookable(world: World, code: string): boolean {
  const r = item(code)?.craft;
  return !!r && world.characters.some((c) => isOn(c.name, world) && mayCraft(r.skill as Lane, r.level, c.name, world));
}
let tiers: number[] | undefined;
/** B.4: the food tiers — the levels at which a fish and its cooked food open together (the fishing node's level and the
 *  recipe's, the higher): from the catalog, trout 20, bass 30, salmon 40, swordfish 50. */
export function foodTiers(): number[] {
  if (!tiers) {
    const out = new Set<number>();
    for (const r of catalog().resources.values()) if (r.skill === "fishing") for (const d of r.drops) for (const it of catalog().items.values()) {
      const c = it.craft;
      if (it.type === "consumable" && c?.skill === "cooking" && c.items.some((g) => g.code === d.code) && (it.effects ?? []).some((e) => e.code === "heal")) out.add(Math.max(r.level, c.level));
    }
    tiers = [...out].sort((a, b) => a - b);
  }
  return tiers;
}
/** B.4: the next food tier of a holder of fishing and cooking — the first above the lower of the two it holds. */
export const nextFoodTier = (ch: Character, lanes: Lane[]): number | undefined => {
  const held = (["fishing", "cooking"] as Lane[]).filter((l) => lanes.includes(l));
  const low = Math.min(...held.map((l) => levelOf(ch, l)));
  return held.length ? foodTiers().find((t) => t > low) : undefined;
};
/**
 * B.3: the foods the fighters' running fight steps lack — a fighter's kill step that rests (its take holds no food while its
 * fight, on the set it wears, loses HP a food heals faster than resting) or whose food take is short of what its kills eat
 * (consumables per win, MARGIN, half the bag), while the bank does not hold that much of what it would eat (in HP of the most
 * healing) — each food such a fight would eat, the most healing first, with the fighters.
 */
export function hungry(world: World): { code: string; hp: number; for: string[] }[] {
  const out = new Map<string, { code: string; hp: number; for: string[] }>();
  for (const ch of world.characters) {
    const s = world.current[ch.name], m = s?.work.kind === "kill" ? monsterOf(s.work.monster) : undefined;
    if (!s || !m || !isOn(ch.name, world) || roleOf(ch.name, world) !== "fighter") continue;
    const codes = [...Object.values(s.wear ?? {}), ...Object.keys(s.withdraw ?? {}).filter((c) => item(c)?.type === "utility")];
    const fo = simulate(applyGear(baseStats(ch), codes), m);
    const lost = lostOf(fo), p = s.fight?.p ?? (fo.win ? 1 : 0), part = onHp(p, m, fo.used);
    if (!(lost > 0) || !(p > 0)) continue;
    const eat = foodCands(ch).filter((f) => (part || f.hp <= lost) && healSeconds(lost, fo.maxHp, () => 0, f, part) < restSeconds(lost, fo.maxHp));
    if (!eat.length) continue;
    const took = Object.entries(s.withdraw ?? {}).find(([c]) => isFood(c));
    const kills = s.as === "supply" ? s.units : s.units * perOf(s.work);
    const want = (f: Food): number => Math.min(Math.ceil(foodPerWin({ forecast: fo, p } as GearRecommendation, f, part) * kills * MARGIN - 1e-9), s.toll?.via.length ? foodRoom(ch.inventory_max_items, m.code, kills) : Math.floor(ch.inventory_max_items / 2));
    const hp = took && healingFoods(ch).find((f) => f.it.code === took[0])?.heal;
    if (took && hp && took[1] >= want({ code: took[0], hp })) continue;
    // what it would eat already waits in the bank (its next step takes it): no cook step for it — task 038: its share of it
    const rate = burnOf(world, ch, fo, p, m.code, codes).rate;
    if (eat.reduce((t, f) => t + foodShare(world, ch.name, f.code, rate) * f.hp, 0) >= want(eat[0]) * eat[0].hp) continue;
    for (const f of eat) { const e = out.get(f.code); if (e) e.for.push(ch.name); else out.set(f.code, { ...f, for: [ch.name] }); }
  }
  return [...out.values()].sort((a, b) => b.hp - a.hp || (a.code < b.code ? -1 : 1));
}
/** B.3: the stock first — the food a hungry fighter would eat that the bank's raw feeds and this worker may cook, the most
 *  healing first, a chunk of runs (CHUNK_SEC of crafts) at a time; never of an open parent's own material (foodFor's rule). */
export function stockCook(world: World, name: string, blocked: (key: string) => boolean = () => false): { code: string; runs: number; for: string[]; ahead?: string; own?: true } | undefined {
  const mats = parentMats(world, name);
  // task 048 (C.2): the cook runs ahead — due while the bank's cooked food, in HP, is under the fighters' burn (fedNeed), the bank's
  // raw of every food a fight of theirs eats, the most healing first (C.3), a chunk at a time; task 090 (B): of a day (COOK_AHEAD_SEC)
  const fed = fedNeed(world);
  const ahead = fed && fed.cooked < fed.day ? `the fighters' burn of a day ${Math.round(fed.day / 1000)}k HP, ${Math.round(fed.cooked / 1000)}k cooked` : undefined;
  // task 049 (B.2): but not a food stage.json's noCookAhead names (chicken, gudgeon) — its raw stays in the bank
  // task 108 (D): a worker's own food (World.own) the bank holds raw beyond its cooked units — after a hungry fighter's, before the
  // cook ahead, its runs at most what the credits lack cooked
  const owed = [...new Set(Object.values(ownLive(world)).flatMap((o) => Object.keys(o)))].sort().map((c) => ({ code: c, hp: foodHp(c), for: Object.keys(ownLive(world)).filter((n) => ownOf(world, n, c) > 0), ahead: undefined as string | undefined, cap: Math.ceil(ownAll(world, c) - world.bank.reduce((t, b) => t + (b.code === c ? b.quantity : 0), 0)), own: true as const })).filter((f) => f.cap >= 1);
  // task 110 (D.2): a listed `use` objective's food (gourmet_chef's soups) to its counted need — the units left less the banked and the
  // bagged —, after a worker's own food, before the cook ahead (its runs: a recipe's, Fish Soup 3 a run)
  const held = (c: string): number => world.bank.reduce((t, b) => t + (b.code === c ? b.quantity : 0), 0) + (world.bags?.[c] ?? 0);
  const uses = targetsOf(world).flatMap((t) => {
    const c = t.work.kind === "use" && t.inputs?.length && foodHp(t.work.code) > 0 ? t.work.code : "", r = item(c)?.craft, h = held(c); // task 137: no teleport
    return r && t.left - h >= 1 ? [{ code: c, hp: foodHp(c), for: [t.achievement ?? t.key], ahead: `for ${t.achievement}: ${t.left} to eat, ${Math.floor(h)} held`, cap: Math.ceil((t.left - h) / Math.max(1, r.quantity)) }] : [];
  });
  const list: { code: string; hp: number; for: string[]; ahead?: string; cap?: number; own?: true }[] = [...hungry(world).map((f) => ({ ...f, ahead: undefined as string | undefined })), ...owed, ...uses, ...(ahead ? fed!.eat.filter((f) => !noCookOf(world)?.includes(f.code)).map((f) => ({ ...f, for: Object.keys(fed!.burn), ahead })) : [])];
  // task 112: the cook ahead leaves the raw a listed food's runs ask (Fish Soup's Salmon while its Trout is short) — else it cooks the
  // salmon the soup's bill fished, one at a time, for days (C's worm road, 12-16 → 12-24)
  const usesRaw = new Map<string, number>();
  for (const u of uses) for (const g of item(u.code)!.craft!.items) usesRaw.set(g.code, (usesRaw.get(g.code) ?? 0) + g.quantity * u.cap);
  for (const f of list) {
    const r = item(f.code)?.craft;
    // task 050 (B): a food whose cook is blocked (cheese of 11-29) is passed over — the next of the list is cooked; task 090 (B): a raw an
    // open parent asks keeps that count (parentMats), the rest is cooked
    if (!r || blocked(`mat:${f.code}`) || !mayCraft(r.skill as Lane, r.level, name, world)) continue;
    const kept = (c: string): number => (mats.get(c) ?? 0) + (ahead && f.ahead === ahead ? usesRaw.get(c) ?? 0 : 0);
    const runs = Math.min(...r.items.map((g) => Math.floor((available(g.code, world, name) - kept(g.code)) / g.quantity + 1e-9)), Math.floor(CHUNK_SEC / CRAFT_SEC), f.cap ?? Infinity);
    if (runs >= 1) return { code: f.code, runs, for: f.for, ...(f.ahead ? { ahead: f.ahead } : {}), ...(f.own ? { own: true as const } : {}) };
  }
  return undefined;
}

// ── task 038: the fighters fight fed ─────────────────────────────────────────

/** A fighter's burn at a fight (A.1): the HP a win loses — the fight's loss and, (1 − p) ÷ p times, waking at 1 HP — and the
 *  seconds a win fed (the most healing food its loss covers once, eaten free); `rate` is HP a second of that fighting. */
export interface Burn { lost: number; sec: number; rate: number }
export function burnOf(world: World, ch: Character, f: FightForecast, p: number, monster: string, codes: string[] = []): Burn {
  const lost = lostOf(f), q = p > 0 ? p : 1;
  const win = lost + ((1 - q) / q) * (f.maxHp - 1);
  // best heal first (healingFoods' order); task 090 (A): on the HP in hand the best of all
  const eat = onHp(p, monsterOf(monster), f.used) ? foodCands(ch)[0] : foodCands(ch).find((x) => x.hp <= lost);
  const base = potionPrice(world, ch.name).price;
  const sec = winSecOf({ codes, forecast: f, p: q } as GearRecommendation, world, ch.name, monster, (c) => (isFood(c) ? 0 : base(c)), () => eat);
  return { lost: win, sec, rate: win > 0 && sec > 0 ? win / sec : 0 };
}
const heldMemo = new WeakMap<World, Map<string, Burn>>();
let judging = false; // the fighters' picks are being priced (burns): a share is the bank's then
/** The burns of the fights that eat (A.3), memoised per World: every running kill step's on the set it wears (hungry's
 *  reading), an idle fighter's at its XP pick (priced while `judging`: each share the bank's). */
function burns(world: World): Map<string, Burn> {
  let m = heldMemo.get(world);
  if (m) return m;
  heldMemo.set(world, (m = new Map()));
  judging = true;
  try {
    for (const ch of world.characters) {
      if (!isOn(ch.name, world)) continue;
      const s = world.current[ch.name], mon = s?.work.kind === "kill" ? monsterOf(s.work.monster) : undefined;
      if (s && mon) {
        const codes = [...Object.values(s.wear ?? {}), ...Object.keys(s.withdraw ?? {}).filter((c) => item(c)?.type === "utility")];
        const fo = simulate(applyGear(baseStats(ch), codes), mon);
        m.set(ch.name, burnOf(world, ch, fo, s.fight?.p ?? (fo.win ? 1 : 0), mon.code, codes));
        continue;
      }
      if (s || roleOf(ch.name, world) !== "fighter") continue; // on other work, or a worker between steps: no food for now
      const p = pickMonster(ch, world, new Set()), r = p && fightRec(ch, world, p.monster);
      if (p && r && admits(r, world)) m.set(ch.name, burnOf(world, ch, r.forecast, r.p, p.monster, r.codes));
    }
  } finally { judging = false; }
  return m;
}
/**
 * A.3, both fighters are fed — a fight step is sent with food in proportion to what its fights lose: a character's share of
 * the bank's `code` is the stock it may plan with and what the others' running steps took of it, split by the HP their fights
 * lose a second fed (its own at `rate`; the others' at their running kill steps, an idle fighter's at its pick); never more
 * than the bank leaves it. Nobody else burning: the bank's, as before (available).
 */
export function foodShare(world: World, name: string, code: string, rate: number): number {
  const free = available(code, world, name);
  if (free < 1 || judging) return free;
  let held = 0, others = 0;
  for (const [n, b] of burns(world)) if (n !== name) { held += world.current[n]?.withdraw?.[code] ?? 0; others += b.rate; }
  const share = others > 0 && rate > 0 ? Math.min(free, ((free + held) * rate) / (rate + others)) : free;
  // task 048 (C.1), 129 (B): a worker takes cooked food only from what the bank holds over the fighters' day (fedOver)
  const over = roleOf(name, world) === "worker" ? fedOver(world) : undefined;
  const hp = over != null ? foodHp(code) : 0;
  // task 108 (D): its own food (World.own) is its whole, beside what stands above the fighters' burn
  return hp > 0 ? Math.max(0, Math.min(share, Math.floor(Math.max(0, over!) / hp + 1e-9) + ownOf(world, name, code))) : share;
}
/** A food's heal (its `heal` effect), 0 for none. */
export const foodHp = (code: string): number => item(code)?.effects?.find((e) => e.code === "heal")?.value ?? 0;
/** Task 108 (D): a worker's own food — the cooked units of `code` the ledger credits it (World.own); `ownAll`, every worker's. */
export const ownOf = (world: World, name: string, code: string): number => ownLive(world)[name]?.[code] ?? 0;
export const ownAll = (world: World, code: string): number => Object.values(ownLive(world)).reduce((t, o) => t + (o[code] ?? 0), 0);
const cookedMemo = new Map<string, { code: string; per: number } | null>();
/** Task 108 (D): the food a raw is cooked into alone (a cooking recipe of that one ingredient) and the raw units a food takes. */
export function cookedOf(raw: string): { code: string; per: number } | undefined {
  let hit = cookedMemo.get(raw);
  if (hit === undefined) {
    const it = [...catalog().items.values()].find((x) => x.craft?.skill === "cooking" && x.craft.items.length === 1 && x.craft.items[0].code === raw && foodHp(x.code) > 0);
    cookedMemo.set(raw, (hit = it ? { code: it.code, per: it.craft!.items[0].quantity / Math.max(1, it.craft!.quantity) } : null));
  }
  return hit ?? undefined;
}
/** The expected seconds a win of `kills` kills of which `fedKills` are fed (`secF`) and the rest rest (`secR`). */
const mix = (secF: number, secR: number, fedKills: number, kills: number): number =>
  kills > 0 && fedKills < kills ? (Math.max(0, fedKills) * secF + (kills - Math.max(0, fedKills)) * secR) / kills : secF;
/** B: the food a kill step of set `r` is sent with and its expected seconds a win over a chunk. Of the foods the pool holds
 *  that the fight's loss covers once and that heal faster than resting, the one that leaves the least rest: its share (A.3)
 *  feeds `share ÷ n` kills at the fed seconds, the rest of the chunk rests. `sec` is that chunk's seconds a win.
 *  shortcut: a food is chosen by its share, not by the bag that carries it (a worker's own chicken over its share of the meat: half
 *  the bag caps the step at 9 kills); upgrade: the share capped at what the step's bag holds. */
export interface FedPlan { sec: number; secR: number; food?: Food; n: number; share: number; secF: number }
export function fedPlan(world: World, ch: Character, monster: string, r: GearRecommendation): FedPlan {
  const pr = potionPrice(world, ch.name), f = r.forecast, lost = lostOf(f);
  const secR = winSecOf(r, world, ch.name, monster, pr.price, () => undefined);
  let best: FedPlan = { sec: secR, secR, n: 0, share: 0, secF: secR };
  if (!cons(world) || consFree(world) || !(lost > 0)) return { ...best, sec: winSecOf(r, world, ch.name, monster), secF: winSecOf(r, world, ch.name, monster) };
  const rate = burnOf(world, ch, f, r.p, monster, r.codes).rate, part = partOf(r, monster);
  for (const food of poolFoods(world, ch.name)) {
    if (!part && food.hp > lost) continue;
    const secF = winSecOf(r, world, ch.name, monster, pr.price, () => food), n = foodPerWin(r, food, part);
    if (!(secF < secR) || !(n > 0)) continue;
    const share = foodShare(world, ch.name, food.code, rate), fedK = share / n;
    // the chunk: fed kills at secF, then the rest of CHUNK_SEC at secR
    const sec = fedK * secF >= CHUNK_SEC ? secF : CHUNK_SEC / (fedK + (CHUNK_SEC - fedK * secF) / secR);
    // task 110 (D.3): a listed `use` objective's food the loss covers goes ahead of a faster one (a unit a kill at least)
    const pri = (f?: Food): number => (f && fedK >= 1 && useFoods(world).has(f.code) ? 1 : 0);
    if (pri(food) > pri(best.food) || (pri(food) === pri(best.food) && sec < best.sec - 1e-9)) best = { sec, secR, food, n, share, secF };
  }
  return best;
}
/** B: the expected seconds a win of a kill step as it is sent — `kills` kills with the food of its take (`withdraw`). Task 130 (A): `laid` —
 *  a kill's belt's step: its potions laid up by the brewer, at no price (the step's hours, stockPlans' `time`). */
export function sentSec(world: World, ch: Character, monster: string, r: GearRecommendation, withdraw: Record<string, number> | undefined, kills: number, laid = false): number {
  const pr0 = potionPrice(world, ch.name), pr = laid ? { ...pr0, price: () => 0 } : pr0;
  const secR = winSecOf(r, world, ch.name, monster, pr.price, () => undefined);
  const code = Object.keys(withdraw ?? {}).find(isFood), hp = code && healingFoods(ch).find((x) => x.it.code === code)?.heal;
  if (!code || !hp) return secR;
  const food = { code, hp }, n = foodPerWin(r, food, partOf(r, monster));
  return n > 0 ? mix(winSecOf(r, world, ch.name, monster, pr.price, () => food), secR, withdraw![code] / n, kills) : secR;
}

/** A.1: what the kitchen knows — per fighter its burn at its pick over the kitchen's horizon (HORIZON chunks, the demand a
 *  consumables need takes). Task 048 (C): `total` — the burn summed; `cooked` — the HP the bank holds cooked of the foods the
 *  fighters eat (`eat`: every fighter may eat it and a fight of theirs loses that much, the most healing first). Task 061: it
 *  asks for no food from the field — the cook cooks what the bank and the fishing lane bring. */
export interface Fed { burn: Record<string, number>; total: number; cooked: number; eat: Food[]; /** Task 090 (B): the burn of COOK_AHEAD_SEC (a day): the cook ahead's mark. */ day: number }
const fedMemo = new WeakMap<World, Fed | null>();
let fedding = 0; // task 048: a fedNeed inside another's (a worker's kill priced on a bank without food) is none
export function fedNeed(world: World): Fed | undefined {
  const hit = fedMemo.get(world);
  if (hit !== undefined) return hit ?? undefined;
  if (fedding) return undefined;
  fedMemo.set(world, null); // re-entered (a kill priced inside it): none for that turn
  fedding++;
  let out: Fed | undefined;
  try { out = judgeFed(world); } finally { fedding--; }
  fedMemo.set(world, out ?? null);
  return out;
}
/** Task 048 (C.1, C.2): the HP the bank holds cooked over the fighters' burn — task 129 (B): of a day (Fed.day), what a worker's fight
 *  eats from (negative: under it); undefined with no kitchen's ask to read (fedNeed). */
export function fedOver(world: World): number | undefined {
  const n = fedNeed(world);
  return n && n.cooked - n.day;
}
/** Task 129 (B): the room a stay's food has in a bag of `bag` units — less what rides beside it (`rides`: potions past their slot's stack,
 *  keys, a carried item), the drops its `kills` of `monster` bring (each at its odds and mean quantity), one unit kept. */
export const foodRoom = (bag: number, monster: string, kills: number, rides = 0): number =>
  Math.max(0, Math.floor(bag - rides - kills * itemsPerAction(monsterOf(monster)?.drops ?? []) - 1 + 1e-9));
function judgeFed(world: World): Fed | undefined {
  if (!cons(world) || consFree(world) || !kitchenOn(world)) return undefined;
  const cap = atlas()?.xpNeeded.length ?? Infinity, H = HORIZON * CHUNK_SEC;
  // task 090 (B): every fighter that is on, at the cap too (its kills are the kit's, the coins', a spawn's)
  const fighters = world.characters.filter((c) => isOn(c.name, world) && roleOf(c.name, world) === "fighter");
  if (!fighters.length) return undefined;
  // the foods every fighter may eat; each fighter's pick as it would be fed (short of food a pick moves to a monster that loses
  // little — the burn of the pick it rests at would never ask for the food that moves it back)
  const eat = foodCands(fighters[0]).filter((x) => fighters.every((c) => foodCands(c).some((y) => y.code === x.code)));
  const fedW: World = { ...world, bank: [...world.bank, ...eat.map((x) => ({ code: x.code, quantity: 1e6 }))] };
  const burn: Record<string, number> = {};
  let total = 0, maxLost = 0;
  for (const f of fighters) {
    // task 090 (B): the burn is what it heals, by food and by rest together — the journal's 24 h (World.merchants.heal: a rest heals
    // 1% of its HP a second, sim/cost.ts restSeconds; a unit its heal); a fight on the HP in hand eats any food (maxLost: all of them)
    const j = world.merchants?.heal?.[f.name];
    const hp = j ? (j.rest * f.max_hp) / 100 + Object.entries(j.used).reduce((t, [c, q]) => t + q * foodHp(c), 0) : 0;
    if (hp > 0) { burn[f.name] = (hp * H) / 86_400; total += burn[f.name]; maxLost = Infinity; continue; }
    // else the model's: below the cap its pick as it would be fed, at the cap its running kill step's (burns), none idle
    const p = f.level < cap ? pickMonster(f, fedW, new Set()) : undefined, r = p && fightRec(f, fedW, p.monster);
    const b = p && r && admits(r, fedW) ? burnOf(world, f, r.forecast, r.p, p.monster, r.codes) : f.level >= cap && world.current[f.name]?.work.kind === "kill" ? burns(world).get(f.name) : undefined;
    if (!b || !(b.sec > 0) || !(b.lost > 0)) continue;
    burn[f.name] = (b.lost * H) / b.sec;
    total += burn[f.name];
    const s = world.current[f.name], mc = p?.monster ?? (s?.work.kind === "kill" ? s.work.monster : "");
    maxLost = Math.max(maxLost, r && p ? (partOf(r, p.monster) ? Infinity : lostOf(r.forecast)) : onHp(s?.fight?.p ?? 1, monsterOf(mc), Object.fromEntries(Object.entries(s?.withdraw ?? {}).filter(([c]) => item(c)?.type === "utility"))) ? Infinity : b.lost);
  }
  if (!(total > 0)) return undefined;
  // task 048 (C.2): the cooked part, of the foods a fight of theirs eats (one loses that much), the most healing first
  const eaten = eat.filter((x) => x.hp <= maxLost).sort((a, b) => b.hp - a.hp || (a.code < b.code ? -1 : 1));
  const cooked = eaten.reduce((t, x) => t + Math.max(0, available(x.code, world, "")) * x.hp, 0); // task 108 (D): a worker's own out (stock.ts available)
  return { burn, total, cooked, eat: eaten, day: (total * COOK_AHEAD_SEC) / H };
}
/** A field action's seconds at the quickest worker that is on and meets its gates (a kill: admitted to it and reaching it). */
function workerSec(w: Work, gates: Gate[], wx: World): number {
  let s = Infinity;
  for (const c of wx.characters) {
    if (!isOn(c.name, wx) || roleOf(c.name, wx) !== "worker" || !gates.every((g) => g.kind === "win" || met(g, c, wx))) continue;
    if (w.kind === "kill" && !(admitted(c, wx, w.monster) && nearestSpot(placeOf(c), "monster", w.monster, wx, c.name))) continue;
    s = Math.min(s, actionSec(w, c, wx));
  }
  return s;
}
/** Task 052: whether a worker that is on gets `code` from the field now — its chain at workerSec, with no stock of it or its ingredients. */
function workerGets(world: World, code: string): boolean {
  const b = billOf(noStock(world, [code, ...(item(code)?.craft?.items ?? []).map((g) => g.code)]), "", [[code, 1]], new Map(), true, workerSec, false);
  return !b.out.length && !b.gated.length && Number.isFinite(b.hours);
}
/** Settled point 8: what a step's fights drink and eat in the forward model — its consumables (a kill step's `withdraw`,
 *  an event step's) less MARGIN, never more than the bank holds less the others' reservations. */
export function consumed(world: World, step: Step): Map<string, number> {
  const out = new Map<string, number>();
  if (step.work.kind !== "kill") return out;
  for (const [code, q] of Object.entries(step.withdraw ?? {})) {
    // task 017: a toll's gold, keys and carried item ride in the withdraw too; advance pays the toll itself
    if (code === "gold" || (step.toll && (code in step.toll.keys || code in step.toll.carried))) continue;
    const n = Math.min(q / MARGIN, Math.max(0, available(code, world, step.character)));
    if (n > 1e-9) out.set(code, n);
  }
  return out;
}
/** Settled point 7: what one kill of a member takes — the potions its set drinks and the food it eats (its pool's). */
export function useOf(world: World, ch: Character, monster: string): Record<string, number> | undefined {
  if (!cons(world) || consFree(world)) return undefined;
  const r = fightRec(ch, world, monster);
  if (!r) return undefined;
  const out: Record<string, number> = {};
  for (const [p, u] of perWin(r)) out[p] = u;
  const part = partOf(r, monster), lost = lostOf(r.forecast), food = potionPrice(world, ch.name).food?.(lost, r.forecast.maxHp, part), n = food ? foodPerWin(r, food, part) : 0;
  if (food && n > 0) out[food.code] = n;
  return Object.keys(out).length ? out : undefined;
}
/** Task 025: what one kill takes with exactly this set (`codes`, its potions in) — a member on its trip wears its trip's set,
 *  not a fresh solve's (the potions a WIN: ÷ p, so a solve that drifts to another set drifts its count; check-event-stock). */
export function useOfSet(world: World, ch: Character, monster: string, codes: string[], foodCode?: string): Record<string, number> | undefined {
  if (!cons(world) || consFree(world)) return undefined;
  const m = monsterOf(monster);
  if (!m) return undefined;
  const fighter = applyGear(baseStats(ch), codes), forecast = simulate(fighter, m);
  const r = { codes, forecast, p: forecast.win && !forecast.timedOut ? winRate(fighter, m) : 0 } as GearRecommendation;
  const out: Record<string, number> = {};
  for (const [p, u] of perWin(r)) out[p] = u;
  const food = foodCode ? healingFoods(ch).find((f) => f.it.code === foodCode) : undefined;
  const part = partOf(r, monster), n = food && (part || food.heal <= lostOf(forecast)) ? foodPerWin(r, { code: food.it.code, hp: food.heal }, part) : 0;
  if (food && n > 0) out[food.it.code] = n;
  return Object.keys(out).length ? out : undefined;
}
/** Task 087 (B): a member's food at a spawn — of every food its stock World holds that a fight's loss covers once (the executor
 *  eats a unit only under a deficit of its heal: exec.ts healOnce), the best heal first (a covered unit heals its whole value in one
 *  use), each for the kills the ones before it leave, MARGIN kept; task 129 (B): in the bag's room after what rides (`rides`) and the
 *  drops (foodRoom). None where no food beats resting (Price.food). */
export function foodsTake(world: World, ch: Character, monster: string, kills: number, rides = 0): Record<string, number> {
  const out: Record<string, number> = {};
  if (!cons(world) || consFree(world)) return out;
  const r = fightRec(ch, world, monster), lost = r ? lostOf(r.forecast) : 0, part = !!r && partOf(r, monster);
  if (!r || !potionPrice(world, ch.name).food?.(lost, r.forecast.maxHp, part)) return out;
  let room = foodRoom(ch.inventory_max_items, monster, kills, rides), left = kills;
  // task 090 (B), 129 (B): a worker's take only from the cooked food over the fighters' day (fedOver, in HP)
  let over = roleOf(ch.name, world) === "worker" ? fedOver(world) ?? Infinity : Infinity;
  for (const f of poolFoods(world, ch.name)) {
    const u = part || f.hp <= lost ? foodPerWin(r, f, part) : 0;
    if (!(u > 0) || room < 1 || left <= 1e-9) continue;
    const q = Math.min(Math.floor(available(f.code, world, ch.name) + 1e-9), Math.ceil(u * left * MARGIN - 1e-9), room, Math.floor(Math.max(0, over) / f.hp + 1e-9));
    if (q < 1) continue;
    out[f.code] = q; room -= q; left -= q / (u * MARGIN); over -= q * f.hp;
  }
  return out;
}
/** Task 136 (B): a trip's food in the bag, as foodsTake takes it first — the units a win of the best heal its stock holds that a fight's
 *  loss covers, and the units of every such food held; none where no food beats resting. */
export function bagFood(world: World, ch: Character, monster: string): { perWin: number; held: number } {
  if (!cons(world) || consFree(world)) return { perWin: 0, held: 0 };
  const r = fightRec(ch, world, monster), lost = r ? lostOf(r.forecast) : 0, part = !!r && partOf(r, monster);
  if (!r || !potionPrice(world, ch.name).food?.(lost, r.forecast.maxHp, part)) return { perWin: 0, held: 0 };
  const fs = poolFoods(world, ch.name).filter((f) => part || f.hp <= lost);
  return { perWin: fs[0] ? foodPerWin(r, fs[0], part) : 0, held: fs.reduce((t, f) => t + Math.floor(available(f.code, world, ch.name) + 1e-9), 0) };
}
/** A member's consumables for `actions` kills (its per-kill use + MARGIN): what the trip's reset takes. */
// task 136 (B): a potion past a slot's stack too — the rest rides in the bag (events.ts bounds the kills by the bag's room)
export const takeOf = (use: Record<string, number> | undefined, actions: number): Record<string, number> | undefined =>
  use && Object.keys(use).length ? Object.fromEntries(Object.entries(use).map(([c, u]) => [c, Math.ceil(u * actions * MARGIN - 1e-9)])) : undefined;

// ── task 025, settled point 5: the healing rune ──────────────────────────────

/** The rune the plan wears and buys (only this one: the burn rune is read in the report only). */
export const RUNE = "healing_rune";
/** Alex (decision 61): healing runes may be bought for up to 50,000 gold in all. */
export const RUNE_GOLD = 50_000;
/** Settled point 5: a rune pays for a character when its fight work costs at least this share fewer expected seconds a win
 *  with it (or crosses the floor with it). */
export const RUNE_GAIN = 0.05;
/** The rune's seller and price, from the catalog (public/data/npcs.json: the Rune Vendor at (8, 13), always there; 10,000
 *  gold on 2026-11-04's snapshot). */
export function runeOffer(): { npc: string; price: number } | undefined {
  for (const n of catalog().npcs.values()) for (const o of n.items ?? []) if (o.code === RUNE && o.currency === "gold" && o.buy_price != null) return { npc: n.code, price: o.buy_price };
  return undefined;
}
/** The healing runes the fleet holds: worn, in the bags, in the bank. */
export function runesHeld(world: World): number {
  let n = world.bank.reduce((t, b) => t + (b.code === RUNE ? b.quantity : 0), 0) + (world.bags?.[RUNE] ?? 0);
  for (const ch of world.characters) n += (ch.rune_slot === RUNE ? 1 : 0) + (ch.inventory ?? []).reduce((t, s) => t + (s.code === RUNE ? s.quantity : 0), 0);
  return n;
}
const hasRune = (ch: Character): boolean => ch.rune_slot === RUNE || (ch.inventory ?? []).some((s) => s.code === RUNE && s.quantity > 0);
/** The character with a healing rune worn (its stats unchanged: healing is a combat effect, no stat). */
const withRune = (ch: Character): Character => ({ ...ch, rune_slot: RUNE });
export interface RuneVerdict { pays: boolean; why: string; monster?: string }
const runeMemo = new WeakMap<World, Map<string, RuneVerdict>>();
/**
 * Task 025, settled point 5: whether the planner buys this character a healing rune now — it holds none; the fleet's runes
 * stay inside RUNE_GOLD at the price; the bank's gold after it still covers GOLD_FLOOR, the others' reservations (fares) and
 * the next expansion when one is due under its cap; and its fight work — its XP pick and the kill step it is on — costs at
 * least RUNE_GAIN fewer expected seconds a win with it, or crosses the floor with it (with no XP pick at all: an XP monster
 * the rune admits). Memoised per World and name.
 */
export function runePays(world: World, name: string): RuneVerdict {
  let m = runeMemo.get(world);
  if (!m) runeMemo.set(world, (m = new Map()));
  let v = m.get(name);
  if (v) return v;
  m.set(name, { pays: false, why: "—" }); // S10-20: asked again while judged (the order's due gold): none
  v = judgeRune(world, name);
  // task 096 (A): a rune that pays counts in the day's gold — refused there, it says so (judged last: one that does not pay names no day)
  if (v.pays && dayLeft(world, name) < (runeOffer()?.price ?? 0)) v = { pays: false, why: dayLine(world, name) };
  m.set(name, v);
  return v;
}
const dueMemo = new WeakMap<World, Map<string, RuneVerdict>>();
/** S10-20: whether a hero's rune pays but for the gold — runePays without the bank's gold, the order and the piece: its due gold
 *  (party.ts orderKept, a channel after `runes`). Memoised per World and name. */
export function runeDue(world: World, name: string): RuneVerdict {
  let m = dueMemo.get(world);
  if (!m) dueMemo.set(world, (m = new Map()));
  let v = m.get(name);
  if (!v) { m.set(name, { pays: false, why: "—" }); m.set(name, (v = judgeRune(world, name, false))); }
  return v;
}
function judgeRune(world: World, name: string, gold = true): RuneVerdict {
  const ch = world.characters.find((c) => c.name === name);
  const offer = runeOffer();
  if (!ch || !offer || !isOn(name, world) || ch.level < 20) return { pays: false, why: "—" };
  if (hasRune(ch)) return { pays: false, why: "holds one" };
  if ((runesHeld(world) + 1) * offer.price > RUNE_GOLD) return { pays: false, why: `the fleet holds ${runesHeld(world)}: another would pass ${RUNE_GOLD.toLocaleString("en-US")} gold` };
  // S10-20: off the budget's order none; above its piece none (spends: a hero's rune)
  const off = gold ? offOrder(world, SPENDS["a hero's rune"]) : undefined;
  if (off) return { pays: false, why: off };
  if (gold && offer.price > pieceAt(world)) return { pays: false, why: `a purchase at most ${pieceAt(world).toLocaleString("en-US")}` };
  // task 084 (C): the floor and the fares, then the reserves by name (an expansion due, the party's runes, a stage's buy); S10-20: with
  // the budget's order, the due gold of the channels before `runes`
  const free = available("gold", unbound(world), name); // task 096 (A): the day's ceiling is runePays's, said by its own line
  if (gold && free - offer.price < 0) return { pays: false, why: `the gold after it would go under the floor with the fares` };
  const kept = !gold ? [] : orderOf(world) ? orderKept(world, SPENDS["a hero's rune"]) : reservesOf(world);
  if (gold && free - offer.price < kept.reduce((t, r) => t + r.gold, 0)) return { pays: false, why: `the gold after it would not cover the reserves: ${kept.map((r) => `${r.name} (${r.gold.toLocaleString("en-US")})`).join(", ")}` };
  const r1 = withRune(ch);
  const monsters = new Set<string>();
  const pick = pickMonster(ch, world, new Set());
  if (pick) monsters.add(pick.monster);
  const cur = world.current[name];
  if (cur?.work.kind === "kill") monsters.add(cur.work.monster);
  for (const mc of monsters) {
    const a0 = fightRec(ch, world, mc), a1 = fightRec(r1, world, mc);
    if (!a1 || !admits(a1, world)) continue;
    if (!admits(a0, world)) return { pays: true, monster: mc, why: `${monsterOf(mc)?.name ?? mc}: crosses the floor with it (p ${Math.round(100 * (a0?.p ?? 0))}% → ${Math.round(100 * a1.p)}%)` };
    const e0 = winSecOf(a0!, world, name, mc), e1 = winSecOf(a1, world, name, mc);
    if (e1 <= (1 - RUNE_GAIN) * e0) return { pays: true, monster: mc, why: `${monsterOf(mc)?.name ?? mc}: ${Math.round(e0)} → ${Math.round(e1)} s a win with it (−${Math.round((100 * (e0 - e1)) / e0)}%)` };
  }
  if (!pick) {
    const p1 = pickMonster(r1, world, new Set());
    if (p1) return { pays: true, monster: p1.monster, why: `no XP monster is admitted without it; with it ${monsterOf(p1.monster)?.name ?? p1.monster}` };
  }
  return { pays: false, why: monsters.size ? "its fight work gains less than 5%" : "no fight work" };
}
/** The forward model's purchase: the bank pays the price, the character wears the rune (the merchant interrupt's buy and
 *  equip in play). */
export function runeBought(world: World, name: string): World {
  const offer = runeOffer();
  if (!offer) return world;
  return { ...world, bankGold: world.bankGold - offer.price, characters: world.characters.map((c) => (c.name === name ? withRune(c) : c)) };
}
