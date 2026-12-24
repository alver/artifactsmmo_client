// Unit costs and hours (design A.3): one table keyed by what is done; `measured ?? estimate` once n ≥ 3.
// Estimates: a kill = the bank's best set's `killSeconds` × 1.3 (the log), a gather = the docs' cooldown with
// the best gathering set owned × 1.05 (the log); both plus the round trip to the nearest bank by route per
// bagful. Hours per level: the atlas (`path`, `gatherTrain`; `craftTrain` × craftK up to 40 and a flat
// craftAbove40 above for the three gear crafting skills). Pure.

import { atlas } from "../../catalog/atlas";
import { catalog, item, monster as monsterOf, resource as resourceOf } from "../../catalog";
import { CRAFT_SEC, autoRecyclable, fightXp, gatherSec } from "../xp";
import { USE_SEC } from "../bis";
import { COINS_PER_TASK, GATHER_LANES, GATHER_LOG, GEAR_CRAFT, STEP_BANK_SEC, TASK_SEC, killLog } from "./config";
import { craftXpOf } from "./xp";
import { CITY, bankSec, bankSecOf, chAt, fightRec, fightSecOf, firstWin, gatherCut, nearestSpot, openBanks, openOf, placeOf, planRec, setWisdom, travel } from "./reach";
import { hasNode, pickMonster, pickRecipe } from "./pick";
import { crafterOf, roleOf, rolesFor } from "./roles";
import { atlasKillSec, perUnit, sourceFor } from "./targets";
import { available } from "./stock";
import { coinsOn, tradeOf } from "./supply";
import type { Character } from "../../types/api";
import type { Costs, Lane, Place, Step, Target, Toll, Work, World } from "./types";

export const levelOf = (ch: Character, lane: Lane): number =>
  lane === "combat" ? ch.level : ((ch as unknown as Record<string, number>)[`${lane}_level`] ?? 0);

/** The `costs` key a work's samples go under (undefined = not measured: levels have their own keys). */
export function costKey(w: Work): string | undefined {
  switch (w.kind) {
    case "kill": return `kill:${w.monster}`;
    case "gather": return `gather:${w.resource}`;
    case "task": return w.items ? "task:items" : "task"; // task 129 (A): an items step's task done, apart
    case "craft": return `craft:${w.code}`;
    default: return undefined;
  }
}

const measured = (costs: Costs, key: string | undefined): number | undefined => {
  const c = key ? costs[key] : undefined;
  return c && c.n >= 3 ? c.sec : undefined;
};
/** Task 038 (B): a fighter's kill is priced by the model with the food it is sent with (reach.ts fightSecOf), not by the
 *  measured mean — one mean a monster mixes the fighters' fed and unfed steps (11-28: kill:owlbear 81 s of First's 63–69 s
 *  fed and Fifth's 110–162 s resting). Consumables 0 or free, or anyone else: the measured mean, as before. Task 048 (B.1): a
 *  worker's kill too — the Imp's mean of 11-29 was Second's 74–96 s, so Third's "51 kills (1.5 h)" at 222 s a win ran 3.1 h. */
const measuredFor = (world: World, ch: Character, w: Work): number | undefined =>
  w.kind === "kill" && (world.config.consumables ?? 1) && (world.config.potionK ?? 1) !== 0 && roleOf(ch.name, world) ? undefined : measured(world.costs, costKey(w));

/** One sample into the table: an exponential mean (weight 0.3), only from a step of at least 5 units. */
export function sample(costs: Costs, key: string, sec: number, n: number, at = 0): Costs {
  if (n < 5 || !Number.isFinite(sec)) return costs;
  const prev = costs[key];
  return { ...costs, [key]: { sec: prev ? prev.sec * 0.7 + sec * 0.3 : sec, n: (prev?.n ?? 0) + 1, at } };
}

/** Items one action rolls into the bag (every drop, by its odds). */
export const itemsPerAction = (drops: { rate: number; min_quantity: number; max_quantity: number }[]): number =>
  drops.reduce((t, d) => t + (d.min_quantity + d.max_quantity) / 2 / d.rate, 0);

/** Task 117 (A): a gather behind a paid way on the side of an open bank (the island, its bank open: reach.ts openBanks) is played
 *  as the runner plays it — its bags banked there (reach.ts stayOf), the way walked once in and once back (`isleWay`) and paid by
 *  the step's toll, never a bag. */
const isleGather = (type: string, spot: { place: Place; toll?: Toll }, world: World): boolean =>
  type === "resource" && !!spot.toll && openBanks(world).some((b) => travel(spot.place, b) != null);
/** Task 117 (A): the fare a work's price shares over its bags at this spot (fareShare's gold): the toll's, none for an island gather. */
export const bagFare = (w: Work, spot: { place: Place; toll?: Toll }, world: World): number =>
  !spot.toll || isleGather(w.kind === "gather" ? "resource" : "", spot, world) ? 0 : spot.toll.gold;

/** Walking per action: the round trip from the work's tile to the nearest bank, once per bagful. Task 017, settled points 3
 *  and 5: behind conditional transitions the round trip is the toll's (its seconds) and its fares are hours at
 *  config.goldPerHour — one trip a bagful, the step being at most one bag; an island gather (task 117) the island bank's. */
function walkPerAction(ch: Character, world: World, type: string, code: string, drops: Parameters<typeof itemsPerAction>[0]): number {
  const spot = nearestSpot(placeOf(ch), type, code, world, ch.name) ?? nearestSpot(CITY, type, code, world);
  if (!spot) return 0;
  const perBag = Math.max(1, ch.inventory_max_items / Math.max(0.01, itemsPerAction(drops)));
  if (spot.toll && !isleGather(type, spot, world)) return (spot.toll.sec + fareSec(spot.toll.gold, world)) / perBag;
  const bank = bankSecOf(spot.place, world); // task 095 (E3): an open bank behind an achievement on the spot's side too
  return Number.isFinite(bank) ? (2 * bank) / perBag : 0;
}
/** Task 017, settled point 5: a fare's gold as seconds at config.goldPerHour. */
export const fareSec = (gold: number, world: World): number => (gold * 3600) / (world.config.goldPerHour || 300);
/** Task 017: the fare's share of one action of a work behind a toll — in its price (walkPerAction), not in its time. */
export function fareShare(ch: Character, w: Work, gold: number, world: World): number {
  const drops = w.kind === "kill" ? monsterOf(w.monster)?.drops : w.kind === "gather" ? resourceOf(w.resource)?.drops : undefined;
  return drops ? fareSec(gold, world) / Math.max(1, ch.inventory_max_items / Math.max(0.01, itemsPerAction(drops))) : 0;
}
/** Task 094 (A): the fare's share of one action at the spot this character does the work on (0: no fare on its round trip, or an
 *  island gather's, task 117). */
function tollFare(w: Work, ch: Character, world: World): number {
  const [type, code] = w.kind === "kill" ? ["monster", w.monster] : w.kind === "gather" ? ["resource", w.resource] : ["", ""];
  const spot = type ? nearestSpot(placeOf(ch), type, code, world, ch.name) ?? nearestSpot(CITY, type, code, world) : undefined;
  const gold = spot ? bagFare(w, spot, world) : 0;
  return gold ? fareShare(ch, w, gold, world) : 0;
}
/** Task 117 (A): the seconds of an island gather's paid way, walked once in and once back by the work — 0 from the island itself. */
function isleWay(w: Work, ch: Character, world: World): number {
  const spot = w.kind === "gather" ? nearestSpot(placeOf(ch), "resource", w.resource, world, ch.name) : undefined;
  return spot?.toll && isleGather("resource", spot, world) ? spot.toll.sec : 0;
}
/** Task 017, settled point 3: the actions one bag carries of a kill or gather work (its every drop by its odds). */
export function bagActions(ch: Character, w: Work): number {
  const drops = w.kind === "kill" ? monsterOf(w.monster)?.drops : w.kind === "gather" ? resourceOf(w.resource)?.drops : undefined;
  return drops ? Math.max(1, Math.floor(ch.inventory_max_items / Math.max(0.01, itemsPerAction(drops)))) : Infinity;
}

/**
 * Task 012, settled point 4: the fixed seconds of a craft, trade or gear step, once a step, before any run — its bank
 * reset (the walk from `from` to the nearest bank), the walk to the workshop or the trader at `place` and back for the
 * deposit (2 × bankSec), and the bank actions of the reset, the withdrawal and the deposit (STEP_BANK_SEC, measured).
 * Task 045 (B): the workshop's round trip and its bank actions `trips` times (craftTrips: once a bagful).
 * `from` undefined: a bill's price, where nobody stands anywhere yet — the walk to the reset is left out.
 */
export function stepSec(place: Place | undefined, from?: Place, trips = 1): number {
  const fin = (s: number): number => (Number.isFinite(s) ? s : 0);
  return (from ? fin(bankSec(from)) : 0) + trips * ((place ? 2 * fin(bankSec(place)) : 0) + STEP_BANK_SEC);
}
/** Task 045 (B): the round trips bank ↔ workshop a craft of `runs` walks — the craft item withdraws a bagful of materials at
 *  a time (queue.ts "craft": ⌊bag ÷ a run's materials or products, the more⌋ runs a bagful). The bag is `ch`'s, else the recipe's crafter's. */
export function craftTrips(code: string, runs: number, world: World, ch?: Character): number {
  const r = item(code)?.craft;
  const bag = (ch ?? world.characters.find((c) => c.name === crafterOf(r?.skill ?? "", world)))?.inventory_max_items ?? Infinity;
  const mats = Math.max(1, r?.quantity ?? 1, (r?.items ?? []).reduce((s, g) => s + g.quantity, 0)); // task 050: or its products, the more
  return Math.max(1, Math.ceil(runs / Math.max(1, Math.floor(bag / mats)) - 1e-9));
}
/** Task 047 (A.2): a step's longest call with its trip, as the planner prices it — one craft of a bagful (a cook, a cut, a
 *  piece: queue.ts "craft"), one recycle of a bagful (a tidy), a training's batch of half a bag (queue.ts batchRuns), at
 *  CRAFT_SEC a run, and the round trip bank ↔ workshop of 045's B (stepSec); 0 for a step of no such call. */
export function callSec(step: Step, ch: Character): number {
  const w = step.work, bag = ch.inventory_max_items;
  const perBag = (code: string, room: number): number => Math.max(1, Math.floor(room / Math.max(1, item(code)?.craft?.quantity ?? 1, (item(code)?.craft?.items ?? []).reduce((s, g) => s + g.quantity, 0))));
  const n = w.kind === "craft" ? Math.max(0, ...Object.entries(w.codes ?? { [w.code]: step.units }).map(([c, u]) => Math.min(Math.ceil(u / Math.max(1, item(c)?.craft?.quantity ?? 1)), perBag(c, bag))))
    : w.kind === "recycle" ? Math.min(bag, Math.max(0, ...Object.values(w.codes ?? {})))
    : w.kind === "train" && w.code ? Math.min(w.runs ?? Infinity, perBag(w.code, bag / 2))
    : 0;
  return n ? n * CRAFT_SEC + stepSec(step.place) : 0;
}
/** The tile a craft or a trade is done on, as a bill prices it (from the city). */
export const makePlace = (w: Work, world: World): Place | undefined =>
  w.kind === "craft" ? nearestSpot(CITY, "workshop", item(w.code)?.craft?.skill ?? "", world)?.place
  : w.kind === "buy" ? nearestSpot(CITY, "npc", w.npc, world)?.place
  : undefined;

/** The bank trips' share of one kill of this monster. */
export const killWalk = (ch: Character, world: World, monster: string): number =>
  walkPerAction(ch, world, "monster", monster, monsterOf(monster)?.drops ?? []);

/** Seconds one kill or one gather takes (measured, else the estimate). Infinity = not a work of actions. */
export function actionSec(w: Work, ch: Character, world: World): number {
  const m = measuredFor(world, ch, w);
  // task 094 (A): a measured mean is running seconds — behind a fare its price is added as the estimate's is (walkPerAction), so
  // every score has it and a step's time (decide.ts chunk takes the fare's share off) is the mean itself, never 0 hours
  if (m != null) return m + tollFare(w, ch, world);
  if (w.kind === "kill") {
    const mon = monsterOf(w.monster);
    if (!mon) return Infinity;
    const r = planRec(ch, world, w.monster)?.forecast.win ? fightRec(ch, world, w.monster) : undefined; // reach.ts admitted's first look
    // task 025: the expected seconds a win (a loss priced in); a set below the floor is no price — the atlas's
    const fight = r?.forecast.win && r.p > 0 ? fightSecOf(r, world, ch.name, w.monster) : atlasKillSec(w.monster) * killLog(world);
    return fight + walkPerAction(ch, world, "monster", w.monster, mon.drops);
  }
  if (w.kind === "gather") {
    const r = resourceOf(w.resource);
    if (!r) return Infinity;
    return gatherSec(r.level) * (1 - gatherCut(ch, world, r.skill)) * GATHER_LOG + walkPerAction(ch, world, "resource", r.code, r.drops);
  }
  return Infinity;
}

/** Actions (kills, gathers) per unit of a work: 1 per kill, the drop odds for an item. */
export function perOf(w: Work): number {
  if (w.kind === "kill") return w.drop ? perUnit(monsterOf(w.monster)?.drops ?? [], w.drop) : 1;
  if (w.kind === "gather") return perUnit(resourceOf(w.resource)?.drops ?? [], w.drop);
  return 1;
}

/** Seconds for one unit of `code` from scratch by this character: its field source, else its recipe opened
 *  (5 s a run plus the inputs), as deep as the recipes go. Infinity: no field source and no recipe (gold, coins). */
export function codeSec(code: string, ch: Character, world: World, depth = 0): number {
  const s = sourceFor(code);
  if (typeof s !== "string") return actionSec(s.work, ch, world) * perOf(s.work);
  const r = item(code)?.craft;
  // task 017, settled point 11: a material only a trader sells (the Tasks Trader's crystals for tasks coins) — a buy (5 s),
  // its currency free while the bank covers it (stock is free, task 012), else that currency's own seconds
  const t = !r && coinsOn(world) ? tradeOf(code, true) : undefined;
  if (t && depth <= 4) return 5 + (available(t.work.currency, world, ch.name) >= t.work.price ? 0 : t.work.price * codeSec(t.work.currency, ch, world, depth + 1));
  // a tasks coin comes from tasks: a task's seconds ÷ the coins a task pays
  if (code === "tasks_coin" && coinsOn(world)) return (measured(world.costs, "task") ?? TASK_SEC) / COINS_PER_TASK;
  if (!r || depth > 4) return Infinity;
  return (CRAFT_SEC + r.items.reduce((t, g) => t + g.quantity * codeSec(g.code, ch, world, depth + 1), 0)) / Math.max(1, r.quantity);
}

/** Seconds per unit of a target's work by this character, with no stock counted: a craft or a buy sources
 *  every material in the field through its input's source (a material made by a craft: its recipe opened). */
export function unitSec(t: Pick<Target, "work" | "inputs">, ch: Character, world: World): number {
  const w = t.work;
  switch (w.kind) {
    case "kill": case "gather": return actionSec(w, ch, world) * perOf(w);
    case "craft": case "buy": {
      const m = measured(world.costs, costKey(w));
      if (m != null) return m;
      let s = w.kind === "craft" ? CRAFT_SEC / Math.max(1, item(w.code)?.craft?.quantity ?? 1) : 5;
      for (const i of t.inputs ?? []) s += i.per * (i.source.kind === "craft" ? codeSec(i.code, ch, world) : actionSec(i.source, ch, world) * perOf(i.source));
      return s;
    }
    case "task": return measured(world.costs, costKey(w)) ?? TASK_SEC;
    case "recycle": {
      const lane = recycleLane(ch, world);
      if (!lane) return Infinity;
      const L = levelOf(ch, lane);
      const { recycled } = craftsPerLevel(lane, L);
      return recycled ? (hoursToLevel(lane, L, L + 1, world, ch) * 3600) / recycled : Infinity;
    }
    case "favor": return world.config.offeringMin * 60;
    case "sell": return 60;
    // task 110 (D.1): a food an achievement asks eaten — its item from scratch (codeSec) and the eating; the potions' path: none yet
    case "use": return t.inputs?.length ? codeSec(w.code, ch, world) + USE_SEC : Infinity;
    default: return Infinity; // recycle, level and train are priced in hours by their steps
  }
}

/** Task 009: the recycling filler trains the character's own gear crafting role, and only when its training
 *  recipe is one automation recycles; a character without one of the three roles has no recycling filler. */
export const recycleLane = (ch: Character, world: World): Lane | undefined =>
  (rolesFor(world)[ch.name] ?? []).find((l) => GEAR_CRAFT.includes(l) && craftsPerLevel(l, levelOf(ch, l)).recycled > 0);

/** Recipe runs one level of craft training takes (the atlas's training recipe), and how many automation recycles. */
export function craftsPerLevel(lane: Lane, L: number): { crafts: number; recycled: number; code?: string } {
  const row = atlas()?.craftTrain[lane]?.[L - 1];
  const need = atlas()?.xpNeeded[L];
  const xp = row ? craftXpOf(row.code, L) : 0;
  if (!row || !need || !xp) return { crafts: 0, recycled: 0 };
  const crafts = Math.ceil(need / xp);
  return { crafts, recycled: autoRecyclable(row.code) ? crafts : 0, code: row.code };
}

/**
 * Estimated hours for one level of a lane at level L, for this character (task 009 section 2):
 * - combat: the XP that level needs over the XP per hour of the monster pickMonster gives the character at that
 *   level (+5 max HP a level, the gear the level allows) with the pool it has now; no safe XP monster → ∞;
 * - a gathering lane: the atlas; ∞ where no reachable node gives XP and no recipe of the skill does (section 5);
 * - the three gear crafting skills: craftTrain × craftK up to 40, craftAbove40 above; cooking: the atlas.
 */
export function levelHoursEstimate(lane: Lane, L: number, world: World, ch: Character): number {
  const a = atlas();
  if (!a || L >= 50) return Infinity;
  if (lane === "combat") {
    // task 014 (consumables 1): the pace at the character's own level on the fleet's gear (reach.ts openOf), as the levels
    // above it — the step itself picks on its own pool (decide.ts planLevel)
    const at = (world.config.consumables ?? 1) ? openOf(world) : world;
    const own = (c: Character): number => ((p) => (p ? p.xp / p.sec : 0))(pickMonster(c, at, NO_BONUS));
    const rate = L === ch.level ? own(ch) : L < ch.level ? own(chAt(ch, L)) : roadRate(ch, world, L);
    return rate > 0 ? (a.xpNeeded[L] ?? Infinity) / (rate * 3600) : Infinity;
  }
  if (GEAR_CRAFT.includes(lane)) {
    if (L >= 40) return world.config.craftAbove40;
    const c = a.craftTrain[lane]?.[L - 1];
    return c ? c.hours * world.config.craftK : Infinity;
  }
  if (GATHER_LANES.includes(lane)) {
    const at = { ...ch, [`${lane}_level`]: L } as Character;
    if (!hasNode(lane, L, at, world) && !pickRecipe(lane, at, world, true)) return Infinity;
  }
  return a.gatherTrain[lane]?.[L - 1]?.hours ?? a.craftTrain[lane]?.[L - 1]?.hours ?? Infinity;
}
const NO_BONUS = new Set<string>();

const ROAD = 10; // the levels above its own a character's road is priced for: as far as winLevel looks
const roadMemo = new WeakMap<World, Map<string, { code: string; at: number; sec: number; wis: number }[]>>();
/**
 * pickMonster's XP per second at a level L above the character's own, with the pool it has now: the same candidates
 * and price, the planning-grade solve (reach.ts planRec) — the level is priced, nothing is worn for it. Per monster
 * the level at which it becomes a win (winLevel's bisection over the next ROAD levels) and the kill seconds solved
 * there; at L the best of the monsters won by then.
 * shortcut: the kill seconds of the first winning level hold for the levels above it (+5 HP a level); upgrade when a
 * measured level sample says the road is priced far off
 */
function roadRate(ch: Character, world: World, L: number): number {
  let byName = roadMemo.get(world);
  if (!byName) roadMemo.set(world, (byName = new Map()));
  const k = `${ch.name}|${ch.level}`;
  let road = byName.get(k);
  if (!road) {
    road = [];
    const top = Math.min(50, ch.level + ROAD);
    for (const m of catalog().monsters.values()) {
      // shortcut: a monster above the road's top level is not looked at; upgrade if a fighter ever farms one 10 levels up
      if (m.type === "boss" || m.type === "raid_boss" || m.level > top || fightXp(m.level, m.hp, m.type, ch.level + 1) <= 0) continue;
      if (!nearestSpot(placeOf(ch), "monster", m.code, world, ch.name)) continue;
      const at = firstWin(ch, world, m.code);
      if (at == null) continue;
      const r = planRec(chAt(ch, at), world, m.code)!;
      const sec = measuredFor(world, ch, { kind: "kill", monster: m.code }) ?? fightSecOf(r, world, ch.name, m.code) + killWalk(ch, world, m.code);
      road.push({ code: m.code, at, sec, wis: setWisdom(chAt(ch, at), r) }); // task 012: the XP with the wisdom of that set
    }
    byName.set(k, road);
  }
  let best = 0;
  for (const r of road) {
    const m = monsterOf(r.code)!;
    if (r.at > L || m.level > L + 10) continue;
    best = Math.max(best, fightXp(m.level, m.hp, m.type, L, r.wis) / r.sec);
  }
  return best;
}

const lvMemo = new WeakMap<World, Map<string, number>>();
/** Hours to bring a lane from `from` to `to`: measured `level:<lane>:<L>` where there are 3 samples, else the estimate. */
export function hoursToLevel(lane: Lane, from: number, to: number, world: World, ch: Character): number {
  let byKey = lvMemo.get(world);
  if (!byKey) lvMemo.set(world, (byKey = new Map()));
  const k = `${lane}|${ch.name}|${from}|${to}`;
  let h = byKey.get(k);
  if (h == null) {
    h = 0;
    for (let L = from; L < to && Number.isFinite(h); L++) h += measured(world.costs, `level:${lane}:${L}`) ?? levelHoursEstimate(lane, L, world, ch);
    byKey.set(k, h);
  }
  return h;
}

/** Character-hours a target still needs from this character at today's unit costs (no stock counted); an island gather's paid
 *  way once (task 117). */
export function hoursOf(t: Target, ch: Character, world: World): number {
  if (t.work.kind === "level") return hoursToLevel(t.work.lane, levelOf(ch, t.work.lane), t.work.to, world, ch);
  return (t.left * unitSec(t, ch, world) + isleWay(t.work, ch, world)) / 3600;
}
