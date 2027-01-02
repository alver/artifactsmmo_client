// decide(name, world): the next chunk of work for one free character — rules 1–5 of design A.2.
//   1. Targets are the open objectives and the level gates; one is in reach when the character meets every gate.
//   2. An in-reach objective scores points × fit ÷ the achievement's remaining hours.
//   3. A level gate scores Σ (points × fit) of the open achievements behind this lane's gates up to it
//      ÷ (hours to the gate + their hours); candidates: the next gate of each lane the character has.
//   4. The highest score wins, in this order (task 011): an achievement on config.first (by fit, else by points per
//      hour); a real candidate (objective, level, supply) that fits the deadline; a filler that fits; a real candidate
//      by points per hour; a filler by points per hour; the fallback. So a road that fits nothing takes the fallback's
//      hours, never a fitting filler's.
//   5. "Fits" = the points that fit the deadline (score `fit` > 0); the points-per-hour tiers drop fit and say so in
//      the step's why ("nothing fits the deadline: points per hour").
// Task 009: supply and gear are candidates too (supply.ts, gear.ts): a `src:` / `mat:` / `gear:` target scores what
// it is for — its parent's points × fit ÷ the hours of the parent's whole chain, the same number on every link —
// and a crafter short of a needed piece's recipe has that level as a level target carrying the piece's points.
// It always returns a step (C.4): else filler, else a gather chunk on the best node of the character's highest
// gathering skill whose fallback is not blocked. Built in: × 1.25 in pickMonster for a monster with an open
// objective (E), + 10% for the target the character was on last (B.4). Ties go to the target key. Pure.
// Task 013, settled point 1: a target with an event gate is never a step, live or not, nor an event-only material's
// src: leaf — that work is the event interrupt's (events.ts eventMembers); its points ride a level's bundle (bundle.ts)
// or a parent's calendar (supply.ts).
// Task 027, the roles (roles.ts roleOf; no new scoring term — a candidate the role forbids is simply not one), task 027e
// (Alex: a fighter's level is a goal in itself; the workers serve its road) — an order of existing candidates:
//   a fighter: fight work only (no gathering, supply-gather, filler or tidy step), in this order: (1) an achievement on
//     config.first; task 053 (C): at its wall (gear.ts wallsOf: the first at its own level, its piece not made) its wall piece's
//     drops, also at 0 XP, its leaves not waiting for a merchant in its own decision; (2) forging by need (027b); (3) a kill a
//     need of a fighter's road asks (027d's coins; 027g: a src: kill
//     only when no worker that is on is admitted for it, and not of its pick's monster); (4) the XP pick — 027g: a road
//     need's src: kill monster joins its ×1.25 bonus, so within 25% of the pick's rate its drops come along; (5) with no
//     admitted fight that gives XP or at the level cap, today's rule over the whole list.
//   a worker, in this order: (1) a need of the fighters' road (gear work (a), the craft level such a piece asks, the road's
//     consumables) or a lane holder's tool, today's scoring among them — task 030 (GEAR_FIRST on): in two halves, (1a) weapons
//     and armour (gear work (a), the level such a piece asks, a craft's training; `pick`: the XP pick's consumables too), its
//     own train step last, then (1b) the rest — task 046 (B.1): a lane holder's tool (its craft and every leaf of its chain) is
//     a rule of its own, `tool`, after the stock's cook step and before the stage's pieces; (2) an objective whose achievement completes within
//     WORKER_SHORT_H of its work; (3) its gear craft to the tier the fighters wear next (the highest fighter's level + 5,
//     down to a multiple of 5, at least WORKER_CRAFT; the train item); (4) today's rule inside its lanes (a work of no lane
//     — a task, a trade — and a kill objective's needs included). Never a combat level or a kill objective; a src: kill
//     (027g, Alex: the workers hunt the materials) whenever it is admitted for it, but one of a monster a fighter's XP pick
//     fights (its drops come along). Its fallback gathers in its own lanes.
// Task 027d (tasks.ts): a fighter's kill step starts with a visit to the tasks master when it holds no task, a finished one
// or an items task; its held task's monster joins pickMonster's bonus; coins a bill lacks are its src:tasks_coin step (the
// held task's kills); a task worked on purpose (that step, the filler) is cancelled there when rule 4 says so.

import { achievement as achievementOf, item, itemName, monster as monsterOf, resource as resourceOf } from "../../catalog";
import { CRAFT_SEC, fightXp } from "../xp";
import { USE_SEC, fightSig } from "../bis";
import { PINNED_ARTIFACTS, combatArtifact, jobGear, ownedQtyOf } from "../jobgear";
import { CHUNK_SEC, COOK_HOME, GATHER_LANES, GEAR_CRAFT, GEAR_FIRST, KITCHEN, TRAIN_HUNT, TRAIN_LANES } from "./config";
import { actionSec, bagActions, bagFare, callSec, craftTrips, craftsPerLevel, fareShare, hoursToLevel, levelOf, perOf, recycleLane, stepSec, unitSec } from "./cost";
import { achHours, bundleOf, bundleScore } from "./bundle";
import { bagStep, bankStuck, cutStep, deleteStep, newCodes, tidyStep, unmadeLeaves } from "./bank";
import { isOn, met } from "./gates";
import { beltCh, beltTrip, consFree, consParents, consumableNeeds, eventStockParents, eventStocks, fedNeed, cookedOf, fightTake, foodHp, gearWorld, kitchenOn, nextFoodTier, noStock, parentMats, stockCook, stockPlans } from "./consumables";
import type { Take } from "./consumables";
import { candidatesOf, gearNeeds, gearPieces, pieceParent, wallText, wallsOf } from "./gear";
import type { Need } from "./gear";
import { atlas } from "../../catalog/atlas";
import { dropSec, monsterName, noHunt, pickMonster, pickNode, pickRecipe, pickSource } from "./pick";
import { farmKeep, farmPotions, heldOf, keyWants, kitWhy, partyChoice, partyGated, potsWhy, pullAt, raidChoice } from "./party";
import type { PartyChoice } from "./party";
import { admitted, fightRec, homed, landingOf, nearestSpot, openSide, placeOf, raidKeep, stayOf, teleports, travel, wayBack, waySec, withToll, verdictOf, wornPinned } from "./reach";
import { crafterOf, fights, roleOf, rolesFor } from "./roles";
import { MAX_CANCELS, cancelOf, cancelsOf, coinFor, coinsInFlight, coinsKeep, heldHours, itemsFill, itemsPool, itemsRate, monstersHours, monstersTask, startVisit, taskText, visitSec } from "./tasks";
import { available, dayLeft, dayLine, ownLive, poolBank, setPoolOut, unbound } from "./stock";
import { coinsOn, feedable, inStep, mayCraft, objectiveParents, recipeDemand, supplyNeeds, tradeOf } from "./supply";
import { isDone, sourceFor, targetsOf } from "./targets";
import { SALMON, WORKER_CRAFT, capHunters, craftTarget, farmKitParents, nextParents, offeringParents, oneGateAhead, raidKitParents, raidWayParents, salmonStock, stageGates, trainLanes, trainParents, trainPick, trainPlan, wayAhead } from "./train";
import { budgetOf, goldFloor, raidPurse } from "./budget";
import { aloneOf, dropOf, gateRank, loneOf, loneRan, NAMED_ONLY, preferred, raidPieces, stageBids, stageBuy, stageCraft, stageOf, thirdOf, thirdsOf, trainNamed, wisdomAsked } from "./stage";
import { BACKPACK, PEARL, kitOf, lacking } from "./wears";
import { DUST, STAR, TOTEM, starDust, starOut, starTrip } from "./star";
import { onlyMembers } from "./events";
import { FOOD_GOLD_HP, bestOrder, bidsOf, buyer, foodsOnSale, kitSoon, lastOf, marketOffers, offersOf, rawCovers, rawOf, worth } from "./market";
import type { MarketNeed } from "./market";
import { GEAR_SLOTS, slotCode } from "../../types/api";
import type { Parent } from "./supply";
import type { Character, GearSlot } from "../../types/api";
import type { Answer, Beat, Candidate, Core, Cut, Defect, Input, Lane, Place, Ranking, Reason, Rule, Source, Step, Target, Toll, Work, World } from "./types";

export { met } from "./gates";

/** Task 017, settled point 13: a kill step the potion stock caps below this many kills (and a third of its chunk) is a
 *  sliver — every one in the journal of 11-21 was one or two kills; section 1's own mark is five. */
export const SLIVER = 5;
/** Task 027 (decision 66): a worker's objective goes before its craft when its achievement completes within this many
 *  hours of the worker's own work (cheap points first), and the craft it levels before the rest of its lanes. */
export const WORKER_SHORT_H = 6;
export { WORKER_CRAFT };
/** Task 117 (B): rule `short`'s line on the page — the window in hours, the stage's or WORKER_SHORT_H. */
export const shortLabel = (h: number, staged = false): string => `a listed objective done within ${h} h${staged ? " (the stage's short)" : ""}, ahead of the needs`;

/** The lane a work levels: combat for a kill, the skill of a gather, a craft or a recycle; none for a task or a trade. */
function laneOfWork(w: Work, ch: Character, world: World): Lane | undefined {
  switch (w.kind) {
    case "kill": return "combat";
    case "gather": return resourceOf(w.resource)?.skill as Lane | undefined;
    case "craft": return item(w.code)?.craft?.skill as Lane | undefined;
    case "train": case "level": return w.lane;
    case "recycle": return recycleLane(ch, world);
    default: return undefined;
  }
}

const fmt = (h: number): string => (!Number.isFinite(h) ? "∞" : h < 10 ? h.toFixed(1) : String(Math.round(h)));

/** Task 028 (A.1): each role's order of rules, as the page lists it (rank() below is the order itself). */
export const ORDER: Record<"fighter" | "cap" | "worker" | "none", [Rule, string][]> = {
  fighter: [["first", "an achievement on ⭐ first"], ["market", "a need bought on the Grand Exchange, then a bid for a listed code, then an offer of one, with no worker on"], ["party", "a boss fought by the party"], ["wall", "at its wall: its wall piece's drops, also at 0 XP"], ["forging", "forging by need"], ["need-kill", "a kill a need of the road asks"], ["train-kill", "a kill a craft's training asks"], ["train", "its gear craft: a batch from the bank"], ["xp-pick", "the XP pick"], ["free", "no fight admitted: today's rule"]],
  // task 077 (A): a fighter at the level cap — a fighter's work only, the kit's kills first, its monsters task the standing work
  cap: [["first", "an achievement on ⭐ first"], ["market", "a need bought on the Grand Exchange, then a bid for a listed code, then an offer of one, with no worker on"], ["party", "the raid, a boss's first kill"], ["kit", "the kit's kills: the raid's kit and a spawn's stock (a window within 36 h first), a listed piece's, a tool's, the training a listed piece waits on, their coins"], ["objective", "a listed objective's kills"], ["farm", "the farm: a listed boss after its first kill, with the stage's thirds while they gain XP there or a listed drop is open"], ["train-kill", "the other trainings' kills, the coins"], ["ahead", "a kill one gate ahead: a listed piece's whose craft level is the gate in hand"], ["gate-gather", "the gate's gathers: a listed piece's or a gating training's ore, wood, bars"], ["train-gather", "a listed training's gathers: ore, wood, bars, planks, beside its lane's holder"], ["train-ahead", "a listed training's kills of the levels ahead, to the stage's number"], ["drink", "with no capped worker on: a listed objective's teleport potions drunk, one a call"], ["task", "its monsters task, the standing work"], ["free", "nothing of the above: today's rule"]],
  // task 030: GEAR_FIRST on — tier (1) in two halves, weapons and armour first
  // task 031 (KITCHEN): the stock's cook step before the rest of (1a); the road's food in (1a); the kitchen's levels in (3)
  // task 038: a stage piece before the craft's batch; task 061: no step for food alone but the cook's
  // task 046 (B.1; Alex: the simple tools that speed gathering first): a lane holder's tool after the cook step, before the food
  // task 104 (C): a worker on the island with its bank open works there in runs
  worker: [["party", "the raid: a party of workers alone, its first member"], ["isle", "on the island, its bank open: a listed objective's gather there, bag after bag, until dated work or the cooked stock calls it home"], ["market", "a need bought on the Grand Exchange, then a bid for a listed code, then an offer of one (the nearest free worker)"], ...(KITCHEN ? [["cook", "the bank's raw food, while a fighter rests"]] as [Rule, string][] : []), ["star", "the New Year's Star: the bank's dust traded for fragments, six for the star — the nearest free worker, behind its dated work, while the event runs"], ["gate", "the craft level an asked piece waits on: its batches, its materials"], ["tool", "a lane holder's tool: its craft and its chain"], ["fed", "a piece of the fighters' stage set (one the bank feeds: right after the cook), the cooking holder's fishing lane, a bag, the day's offerings"], ["train", "its gear craft or the stage's alchemy: a batch from the bank"], ["short", shortLabel(WORKER_SHORT_H)], ...(GEAR_FIRST === "off" ? [["need", "a need of the fighters' road"]] as [Rule, string][]
    : [["need", `weapons and armour for the fighters' road${KITCHEN ? ", its food" : ""}${GEAR_FIRST === "pick" ? ", the XP pick's consumables" : ""}`], ["need-cons", `the road's ${GEAR_FIRST === "pick" || KITCHEN ? "other " : ""}consumables`]] as [Rule, string][]), ["farm-kit", "the farm's potions: a day's wins brewed ahead, in what the kitchen leaves"], ["craft-ahead", KITCHEN ? "its gear craft ahead of the fighters, the kitchen's next food tier" : "its gear craft ahead of the fighters"], ["today", "today's rule in its lanes"], ["drink", "at combat 50, nothing in its lanes: a listed objective's teleport potions drunk, one a call"], ["hand", "its free hours: a gathering skill it does not hold, to the level the stage's `hands` names"], ["lone", "its free hours under combat 50: its XP pick alone, where nothing asks its fallback's product"], ...([["kit", "the kit's kills"], ["objective", "a listed objective's kills"], ["train-kill", "a training's kills"], ["ahead", "a kill one gate ahead"], ["train-ahead", "a training's kills ahead"]] as [Rule, string][]).map(([r, t]): [Rule, string] => [r, `at combat 50, its free hours: ${t}, as a capped fighter's`]), ["task", "a monsters task it can finish, while the tasks' achievement is open and nothing asks its fallback's product"], ["fallback", "the fallback: gather in its lanes"]],
  none: [["first", "an achievement on ⭐ first"], ["today", "today's rule"], ["fallback", "the fallback: gather"]],
};
/** Task 124 (B): the rules after the star's in a worker's order — a worker that runs one takes the star's at its next decision. */
const STAR_FREE = new Set(ORDER.worker.slice(ORDER.worker.findIndex(([r]) => r === "star") + 1).map(([r]) => r));
/** Task 028: a candidate's reason before the rule that takes it is known. */
export type Parts = Omit<Reason, "rule" | "role" | "next">;
/** The why's own clauses of a note (fightTake's), cut at "; " outside parentheses. */
function clauses(note: string): string[] {
  const out: string[] = [];
  let d = 0, cur = "";
  for (let i = 0; i < note.length; i++) {
    const c = note[i];
    if (c === "(") d++;
    else if (c === ")") d--;
    if (d === 0 && note.startsWith("; ", i)) { out.push(cur); cur = ""; i++; continue; }
    cur += c;
  }
  out.push(cur);
  return out.map((x) => x.trim()).filter(Boolean);
}
const parts = (goal: string, forWho: string | undefined, because: (string | false | undefined)[], note = ""): Parts =>
  ({ goal, ...(forWho ? { for: forWho } : {}), because: because.filter((x): x is string => !!x), limits: clauses(note) });

export interface Plan { work: Work; units: number; hours: number; place?: Place; until?: number; sources?: Source[]; withdraw?: Record<string, number>; toll?: Toll; /** Task 130 (A): a kill's belt's step — a stay (its food in the bag's room, topped up at a bank-off). */ stay?: true }

/** A chunk of an action work (kills, gathers): about CHUNK_SEC, at least 1, at most `left`, and inside an event's time.
 *  Task 017, settled point 3: behind conditional transitions (`spot.toll`) one trip, as much work as it carries — what one
 *  bag carries (`per` actions a unit), at most two chunks — so one fare pays one trip; the toll rides on the plan. `sec`
 *  holds the fare's price (the score's); the step's hours are its time, without it. */
export function chunk(work: Work, sec: number, left: number, world: World, spot: { place: Place; until?: number; toll?: Toll }, ch: Character, per = perOf(work)): Plan | undefined {
  if (!Number.isFinite(sec) || sec <= 0) return undefined;
  const real = spot.toll ? Math.max(1e-6, sec - fareShare(ch, work, bagFare(work, spot, world), world) * per) : sec;
  let units = spot.toll ? Math.min(left, Math.floor(bagActions(ch, work) / per + 1e-9), Math.max(1, Math.floor((2 * CHUNK_SEC) / real))) : Math.min(left, Math.max(1, Math.round(CHUNK_SEC / sec)));
  if (spot.until) units = Math.min(units, Math.floor((spot.until - world.now) / 1000 / real));
  units = Math.floor(units);
  return units >= 1 ? { work, units, hours: (units * real) / 3600, place: spot.place, until: spot.until, toll: spot.toll } : undefined;
}

/** Task 115: a plan or a step cut to `sec` seconds — whole units, its hours and its take scaled (a toll's gold and keys whole);
 *  undefined where not one unit fits. */
export function cutTo<P extends { units: number; hours: number; withdraw?: Record<string, number>; toll?: Toll }>(p: P, sec: number): P | undefined {
  if (p.hours * 3600 <= sec + 1e-6) return p;
  const units = Math.floor((p.units * sec) / (p.hours * 3600) + 1e-9), whole = new Set(["gold", ...Object.keys(p.toll?.keys ?? {})]);
  return units < 1 ? undefined : { ...p, units, hours: (p.hours * units) / p.units, ...(p.withdraw ? { withdraw: Object.fromEntries(Object.entries(p.withdraw).map(([c, q]) => [c, whole.has(c) ? q : Math.ceil((q * units) / p.units - 1e-9)])) } : {}) };
}

/**
 * A craft or a buy: bank stock first. When `field` (one unit with nothing in the bank is all field work inside
 * 2 × CHUNK_SEC, supply.ts inStep) the shortfall is sourced inside the step, one level deep, as task 007 did;
 * otherwise the step only takes what the bank feeds (the rest comes through supply targets).
 */
export function planMake(w: Work & { kind: "craft" | "buy" }, inputs: Input[], ch: Character, world: World, left: number, field: boolean): Plan | undefined {
  const here = placeOf(ch);
  const recipe = w.kind === "craft" ? item(w.code)?.craft : undefined;
  // task 133 (C): a trader on an open bank's side behind a paid way (the Sandwhisper Trader, the island's boat: reach.ts openSide) through
  // the transitions this character's plan may open, its toll the step's (from the island's side by its free route: no toll)
  const spot = w.kind === "craft" ? recipe && nearestSpot(here, "workshop", recipe.skill, world) : nearestSpot(here, "npc", w.npc, world) ?? (openSide(world, w.npc) ? nearestSpot(here, "npc", w.npc, world, ch.name) : undefined);
  if (!spot || !goldToll(spot.toll)) return undefined;
  const own = w.kind === "craft" ? CRAFT_SEC / Math.max(1, recipe!.quantity) : 5;
  // task 016, settled point 10: a craft is made in whole runs — n of a recipe that makes q a run takes ceil(n ÷ q) runs'
  // ingredients (121 minor health potions, two a run: 61 runs, 122 nettle, not 121)
  const q = w.kind === "craft" ? Math.max(1, recipe!.quantity) : 1;
  const need = (per: number, n: number): number => Math.ceil(n / q - 1e-9) * q * per;
  const ins = inputs.map((i) => {
    const can = field && i.source.kind !== "craft" && i.gates.every((g) => met(g, ch, world));
    const per = perOf(i.source);
    // task 133 (C): a buy leaves the farm's next stays' keys and the listed pieces none holds bought with the same currency (the bag's coins after them)
    return { i, avail: Math.max(0, available(i.code, world, ch.name) - (w.kind === "buy" ? farmKeep(world, i.code) + pieceKeep(world, i.code) : 0)), field: can, per, margin: per > 1 ? 1.5 : 1, act: can ? actionSec(i.source, ch, world) : Infinity };
  });
  let max = Math.floor(Math.min(left, CHUNK_SEC / own));
  for (const x of ins) if (!x.field) max = Math.min(max, Math.floor(x.avail / (x.i.per * q) + 1e-9) * q);
  if (max < 1) return undefined;
  // shortcut: a drop or a rare gather is sourced at 1.5 × its expected actions, so a step rarely comes up short
  // task 014, settled point 9: what lies in a bag is not gathered a second time (the step's reset banks it first)
  const times = (x: (typeof ins)[number], n: number): number => Math.ceil(Math.max(0, need(x.i.per, n) - x.avail - (world.bags?.[x.i.code] ?? 0)) * x.per * x.margin - 1e-9);
  // task 012: the reset, the walks and the deposit; task 045 (B): the workshop's round trip once a bagful
  const fixed = (n: number): number => stepSec(spot.place, here, w.kind === "craft" ? craftTrips(w.code, Math.ceil(n / q - 1e-9), world, ch) : 1);
  const sec = (n: number): number => ins.reduce((s, x) => s + (times(x, n) ? times(x, n) * x.act : 0), 0) + n * own + fixed(n);
  if (!(sec(1) <= 2 * CHUNK_SEC)) return undefined; // one unit longer than two chunks: supply targets carry it
  let lo = 1, hi = sec(1) > CHUNK_SEC ? 1 : max;
  while (lo < hi) { const mid = Math.ceil((lo + hi) / 2); if (sec(mid) <= CHUNK_SEC) lo = mid; else hi = mid - 1; }
  const sources = ins.filter((x) => times(x, lo) > 0);
  if (sources.length > 3) return undefined; // a step holds four items
  return {
    work: w, units: lo, hours: sec(lo) / 3600, place: spot.place,
    sources: sources.length ? sources.map((x) => ({ code: x.i.code, work: x.i.source, times: times(x, lo) })) : undefined,
    withdraw: Object.fromEntries(ins.filter((x) => x.avail > 0).map((x) => [x.i.code, Math.min(x.avail, Math.ceil(need(x.i.per, lo) - 1e-9))])),
    ...(spot.toll ? { toll: spot.toll } : {}),
  };
}

/** Task 133 (B): a buy's way — free, or a fare in gold alone (a buy item carries no key or carried item). */
const goldToll = (t?: Toll): boolean => !t || (!Object.keys(t.keys).length && !Object.keys(t.carried).length);
/** Task 133 (B): the fewest units a trade behind a fare buys (two stays' keys of a trio). */
const TOLL_BATCH = 6;
/** Task 133 (C): the price in `currency` of the stage's listed pieces a trader sells for it that the fleet holds none of (the
 *  Sandwhisper Trader's runes for coins). */
const pieceKeep = (world: World, currency: string): number => (stageOf(world)?.pieces ?? []).reduce((t, c) => {
  const tr = tradeOf(c, coinsOn(world)), h = heldOf(world, c);
  return t + (tr && tr.work.currency === currency && !(h.bank + h.bags + h.worn) ? tr.work.price : 0);
}, 0);
/** The chunk of an objective this character can do now, or undefined when it is not in reach. */
export function planObjective(t: Target, ch: Character, world: World, left: number): Plan | undefined {
  if (!t.gates.every((g) => met(g, ch, world))) return undefined;
  const w = t.work;
  const here = placeOf(ch);
  switch (w.kind) {
    case "kill": case "gather": {
      // task 017: through the transitions this character's plan may open
      const spot = w.kind === "kill" ? nearestSpot(here, "monster", w.monster, world, ch.name) : nearestSpot(here, "resource", w.resource, world, ch.name);
      return spot && chunk(w, unitSec(t, ch, world), left, world, spot, ch);
    }
    case "craft": case "buy": return planMake(w, t.inputs ?? [], ch, world, left, inStep(t, world));
    case "task": return { work: w, units: 1, hours: unitSec(t, ch, world) / 3600 };
    case "recycle": {
      const lane = recycleLane(ch, world);
      if (!lane) return undefined;
      const L = levelOf(ch, lane);
      const spot = nearestSpot(here, "workshop", lane, world);
      const hours = hoursToLevel(lane, L, L + 1, world, ch);
      const { recycled } = craftsPerLevel(lane, L);
      if (!spot || !recycled || !Number.isFinite(hours)) return undefined;
      return { work: { kind: "train", lane }, units: Math.min(left, recycled), hours, place: spot.place };
    }
    default: return undefined; // favor, use, sell, level: interrupts, stage 5, events, level gates
  }
}

/** The work that levels a lane now: the best monster, the best node — or, where no node gives XP, the best recipe
 *  the character can feed (section 5: alchemy 12–19) — or one level of `train`. */
export function planLevel(lane: Lane, ch: Character, world: World, bonus: Set<string>): (Plan & { what: string; covered?: boolean }) | undefined {
  const L = levelOf(ch, lane);
  if (lane === "combat") {
    const p = pickMonster(ch, world, bonus);
    const c = p && chunk({ kind: "kill", monster: p.monster }, p.sec, Infinity, world, p, ch);
    return c && { ...c, what: `${monsterName(p.monster)} at ${(p.xp / p.sec).toFixed(2)} XP/s` };
  }
  // task 043 (B.2): alchemy the stage names is brewed in bulk, as a gear craft is trained (train.ts) — gathering alone only
  // where a node's XP an hour beats the brewing chain's
  if (lane === "alchemy" && trainLanes(world).includes(lane)) {
    const t = trainPlan(lane, ch, world), tp = trainPick(lane, ch, world), node = pickNode(lane, L, ch, world);
    if (t && tp && !(node && node.xph > (tp.runs * tp.xp) / Math.max(tp.hours, 1e-9))) return { work: t.work, units: t.units, hours: t.hours, place: t.place, withdraw: t.withdraw, what: t.what, covered: t.covered };
  }
  if (GATHER_LANES.includes(lane)) {
    const p = pickNode(lane, L, ch, world);
    if (!p) {
      const r = pickRecipe(lane, ch, world);
      const c = r && planMake({ kind: "craft", code: r.code }, r.inputs, ch, world, Infinity, true);
      return c && { ...c, what: `no node gives XP: ${itemName(r.code)} at ${Math.round(r.xph)} XP/h` };
    }
    const w: Work = { kind: "gather", resource: p.resource, drop: p.drop };
    const c = chunk(w, p.sec * perOf(w), Infinity, world, p, ch);
    return c && { ...c, what: `${itemName(p.drop)} at ${Math.round(p.xph)} XP/h` };
  }
  // task 029 (A.2, A.5): a gear craft trains on the one picker's recipe, a run count to the end of its level (train.ts)
  if (GEAR_CRAFT.includes(lane)) {
    const t = trainPlan(lane, ch, world);
    return t && { work: t.work, units: t.units, hours: t.hours, place: t.place, withdraw: t.withdraw, what: t.what, covered: t.covered };
  }
  if (TRAIN_LANES.includes(lane)) {
    const spot = nearestSpot(placeOf(ch), "workshop", lane, world);
    const hours = hoursToLevel(lane, L, L + 1, world, ch);
    return spot && Number.isFinite(hours) ? { work: { kind: "train", lane }, units: 1, hours, place: spot.place, what: `one level of ${lane} training` } : undefined;
  }
  return undefined;
}

/** The slots a step's set is worn in (task 009: utilities and bags are not planned; task 025, settled point 5: the rune is — the
 *  one a fight's solve wears); of the artifacts only the combat ones a solve picked (wornAs). */
export const WEAR_SLOTS: GearSlot[] = GEAR_SLOTS.filter((g) => !g.startsWith("artifact") && !g.startsWith("utility") && g !== "bag");
const ARTIFACTS: GearSlot[] = ["artifact1", "artifact2", "artifact3"];
/** A solved set as its step wears it: WEAR_SLOTS, and the solve's combat artifacts in the slots no worn pinned one holds (play never
 *  takes one off) — one the character wears in its own. Task 142 (A): where its fights earn no XP the stage asks (`world` given,
 *  stage.ts wisdomAsked) nothing is pinned: the three slots are free and a wisdom artifact the solve picked (the guide's HP) is a piece. */
export function wornAs(ch: Character, slots: Partial<Record<GearSlot, string>>, world?: World): Record<string, string> {
  const out: Record<string, string> = {};
  for (const g of WEAR_SLOTS) if (slots[g]) out[g] = slots[g]!;
  const pin = !world || wisdomAsked(ch, world, "combat");
  // where nothing is pinned a wisdom artifact the solve picked (the guide's HP) is a piece
  const arts = ARTIFACTS.map((g) => slots[g]).filter((c): c is string => combatArtifact(c) || (!pin && !!c && PINNED_ARTIFACTS.has(c) && !!fightSig([c])));
  if (!arts.length) return out;
  const free = ARTIFACTS.filter((g) => !pin || !PINNED_ARTIFACTS.has(slotCode(ch, g) ?? ""));
  for (const g of free) if (arts.includes(slotCode(ch, g) ?? "")) out[g] = slotCode(ch, g)!;
  const rest = arts.filter((c) => !Object.values(out).includes(c));
  for (const g of free) if (!out[g] && rest.length) out[g] = rest.shift()!;
  return out;
}
/** Task 143 (A): a party member's set as its reset wears it — wornAs with the World; where its fights earn no XP the stage asks, its
 *  kit's artifacts in the three slots too (the prospecting ones, else "": the reset banks a worn guide or map the party's solve left
 *  out), as a fight alone's (wears.ts kitOf; the bag stays the deciding member's). */
export function memberWear(ch: Character, slots: Partial<Record<GearSlot, string>>, world: World): Record<string, string> {
  const wear = wornAs(ch, slots, world);
  if (wisdomAsked(ch, world, "combat")) return wear;
  return { ...wear, ...Object.fromEntries(Object.entries(kitOf(ch, world, wear)).filter(([g]) => g.startsWith("artifact"))) };
}

/** Task 033 (A.3): a fighter's weapon stays a fighter's — the pieces each fighter's solved set for its XP pick holds (it does
 *  not wear or hold them yet) are out of a worker's pool, as a piece a running step booked is (stock.ts poolBank). The
 *  fighters' picks first: solved on their own pools, with the bonus of the kill objectives' monsters and the held task.
 *  shortcut: a road need's kill monster (rule 4's bonus, by the deciding character's leaves) is not in that bonus — it moves
 *  the pick only within 25%; upgrade if a fighter's pick and this one part. */
/** Task 044 (A.3, B.2): and a banked pearl is the fighters' first (out of a worker's pool while a fighter lacks one), a banked
 *  backpack the workers' (out of a fighter's while a worker that is on wears none) — wears.ts lacking. */
const pickHold = new WeakMap<World, Map<string, number> | null>();
setPoolOut((world, name) => {
  const role = roleOf(name, world);
  // task 065 (B): a banked copy handed to a fighter (World.hand) is out of the workers' and the other fighters' pools
  const banked = (h: { from?: string; to: string }): boolean => !h.from && h.to !== name;
  // task 083 (B): the stage's raid pieces are out of every pool — the raid's solve puts them back (party.ts stockOf)
  const raid = (): Map<string, number> => new Map(raidPieces(world).map((c) => [c, Infinity]));
  if (role === "fighter") {
    const out = raid(), n = lacking(world, BACKPACK, "worker");
    if (n) out.set(BACKPACK, n);
    for (const h of world.hand ?? []) if (banked(h)) out.set(h.code, (out.get(h.code) ?? 0) + 1);
    return out.size ? out : undefined;
  }
  if (role !== "worker") return undefined;
  // task 124 (C): the banked stars, the fighters' first, then the party's thirds' (star.ts starOut) — by name, beside the memo; task 142
  // (C): the Altar Totem so while it is short
  const stars = (o: Map<string, number> | null | undefined): Map<string, number> | null | undefined => {
    if (!o) return o;
    // the totem too, while it is short: fewer held (bank, bags, worn) than heroes on (shortcut: the star and the totem only — the
    // Life Crystal's one copy held from the workers moved the raids' splits; upgrade with a stage line naming the artifacts)
    const on = world.characters.filter((c) => isOn(c.name, world)).length, short = (c: string): boolean => { const h = heldOf(world, c); return c === STAR || (c === TOTEM && h.bank + h.bags + h.worn < on); };
    const add = [...new Set(world.bank.map((b) => b.code).filter(short))].map((c) => [c, starOut(world, name, c)] as const).filter(([, n]) => n > 0);
    return add.length ? new Map([...o, ...add.map(([c, n]) => [c, (o.get(c) ?? 0) + n] as [string, number])]) : o;
  };
  if (pickHold.has(world)) return stars(pickHold.get(world));
  pickHold.set(world, null); // a pool asked while the sets are solved is the pool without them, and is not kept
  const out = raid();
  for (const h of world.hand ?? []) if (banked(h)) out.set(h.code, (out.get(h.code) ?? 0) + 1);
  const cap = atlas()?.xpNeeded.length ?? Infinity;
  const kills = targetsOf(world).flatMap((t) => (t.work.kind === "kill" && (!t.achievement || preferred(world, t.achievement)) ? [t.work.monster] : [])); // S10-19: the pick's own bonus
  for (const f of world.characters) {
    if (!isOn(f.name, world) || roleOf(f.name, world) !== "fighter" || f.level >= cap) continue;
    const task = monstersTask(f);
    const p = pickMonster(f, world, new Set(task ? [...kills, task] : kills));
    const set = p && fightRec(f, world, p.monster)?.slots;
    if (!set) continue;
    const has = ownedQtyOf(f, []), want = new Map<string, number>();
    for (const c of Object.values(wornAs(f, set, world))) want.set(c, (want.get(c) ?? 0) + 1);
    for (const [c, n] of want) if (n > (has.get(c) ?? 0)) out.set(c, (out.get(c) ?? 0) + n - (has.get(c) ?? 0));
  }
  const pearls = lacking(world, PEARL, "fighter");
  if (pearls) out.set(PEARL, (out.get(PEARL) ?? 0) + pearls);
  pickHold.set(world, out);
  return stars(out);
});
/** The set a step's job wears from the character's pool: the fight solve's, else the gather argmax; none for the rest. */
export function wearOf(w: Work, ch: Character, world: World): Record<string, string> | undefined {
  const set: Partial<Record<GearSlot, string>> | undefined =
    w.kind === "kill" ? fightRec(ch, world, w.monster)?.slots
    : w.kind === "gather" ? jobGear(ch, poolBank(world, ch.name), { kind: "gather", skill: resourceOf(w.resource)?.skill ?? "" })
    : undefined;
  return set && wornAs(ch, set, world);
}

export type { Beat, Candidate, Cut, Defect, Ranking } from "./types";
/** S10-03 (B): the names a filter removed a candidate by (the step record's `cut`, docs/journal.md). Records only: no filter reads them. */
export const CUTS = { role: "role", outside: "outside", fishing: "fishing", trainKill: "trainKill", noXp: "noXp", stage: "stage", brake: "brake", block: "block", goldDay: "goldDay", belt: "belt", keys: "keys", hunter: "hunter", brew: "brew" } as const;
const score4 = (c: { fit: number; any: number }): number => Number((c.fit > 0 ? c.fit : c.any).toPrecision(4));
/** S10-03 (B): the cuts by filter, and the three of highest score (those with one first, then by target). */
export function cutsOf(xs: Cut[]): { cut?: Record<string, number>; cutTop?: Cut[] } {
  if (!xs.length) return {};
  const cut: Record<string, number> = {};
  for (const x of xs) cut[x.by] = (cut[x.by] ?? 0) + 1;
  const cutTop = [...xs].sort((a, b) => (b.score ?? -Infinity) - (a.score ?? -Infinity) || (a.target < b.target ? -1 : a.target > b.target ? 1 : 0)).slice(0, 3);
  return { cut, cutTop };
}

/** S10-07: rank's `stepOf` — a step of `name`'s decision from a target and a plan (`last`: its step before, World.current; the
 *  key's chunk count), lifted out of rank with its two captured values as arguments. */
export const stepOfFor = (name: string, last: Step | undefined) => (t: Target, p: Plan & { wear?: Record<string, string> }, as: Answer, score: number, why: string, extra: Partial<Step> = {}, pt?: Parts): Step => {
  const n = last?.target === t.key ? Number(last.key.split("#").pop()) + 1 : 1;
  // task 017, settled point 2: the toll of the round trip (fares, keys, the carried item) is withdrawn — and reserved — by the step
  const tw = p.toll ? ` — the round trip through ${p.toll.via.length} conditional transition${p.toll.via.length === 1 ? "" : "s"} takes ${[...(p.toll.gold ? [`${p.toll.gold} gold`] : []), ...Object.entries({ ...p.toll.keys, ...p.toll.carried }).map(([c, q]) => `${q} ${itemName(c)}`)].join(" and ")}` : "";
  const reason: Reason | undefined = pt && { rule: "today", ...pt, limits: tw ? [...pt.limits, tw.slice(3)] : pt.limits };
  return { key: `${t.key}@${name}#${n}`, target: t.key, character: name, as, work: p.work, units: p.units, hours: p.hours, score, why: why + tw, place: p.place, sources: p.sources, withdraw: withToll(p.withdraw, p.toll, p.wear), until: p.until, ...(p.wear ? { wear: p.wear } : {}), ...(p.toll ? { toll: p.toll } : {}), ...(p.stay ? { stay: p.stay } : {}), ...extra, ...(reason ? { reason } : {}) };
};

/** A kill behind a paid way, wherever the hero stands now (on the island with its bank open too): its toll, or the way back in from where
 *  a beaten character wakes, takes gold or a key. */
const paidWay = (world: World, ch: Character, p: Plan): boolean =>
  p.work.kind === "kill" && [p.toll, wayBack(world, ch.name, p.work.monster)].some((t) => !!t && (t.gold > 0 || Object.keys(t.keys).length > 0));

/** Task 014, settled point 4: a kill plan's consumables — its `withdraw`, its kills capped at what the stock a work of
 *  this score may reserve covers (`per` kills a unit); a set without potions when they cannot be stocked; undefined: no
 *  candidate. The note goes into the why. */
// task 107 (B): `fw` — the World its take reads (a worker's lone fight: the cooked stock above the 50s' day)
// S10-07: lifted out of rank, its captured World and character as arguments
// task 130 (A): `belt` — a kill's belt's step: a stay as behind a paid way (its food in the bag's room after the drops)
export const fightPlanFor = (world: World, ch: Character) => (p: Plan, per: number, fit: number, any: number, left: number, fw: World = world, belt = false): (Plan & { note: string; wear?: Record<string, string> }) | undefined => {
  const cfg = world.config;
  if (p.work.kind !== "kill") return { ...p, note: "" };
  // task 129 (B): behind a paid way a stay — its food in the bag's room after its keys and carried way in and the drops
  const stay = belt || paidWay(world, ch, p) ? { rides: Object.values({ ...p.toll?.keys, ...p.toll?.carried }).reduce((t, q) => t + q, 0) } : undefined;
  let tk = fightTake(fw, ch, p.work.monster, p.units * per, fit, any, [], stay);
  // task 017, settled point 13: a sliver — a potion the bank holds, the others' running steps off, for less than a third of
  // the chunk and fewer than SLIVER kills (not a bag cap, and not what better works' demand leaves. A third of a chunk
  // alone starved the roads in the replay — row E: no fighter past 30; row A: three of five). Task 027e (C.1): it no longer
  // refuses the step — the fight is planned with the set without that potion where it is still admitted (fightTake
  // `without`); else no candidate, and where the fight is the XP pick's the potion is a need of the road (consumables.ts (a))
  const thin = (t: Take): string[] => !(cfg.tolls ?? 1) ? [] : Object.entries(t.stocks ?? {}).filter(([, k]) => { const c = Math.floor(k / per + 1e-9); return c < p.units / 3 && c < (cfg.sliver ?? SLIVER); }).map(([code]) => code);
  const slivers = tk ? thin(tk) : [];
  if (slivers.length) { tk = fightTake(fw, ch, p.work.monster, p.units * per, fit, any, slivers, stay); if (tk && thin(tk).length) tk = undefined; }
  if (!tk) return undefined;
  // task 017: a step behind a toll is timed without the fare's price (in tk.sec through killWalk) and stays one bag
  const fare = p.toll ? fareShare(ch, p.work, p.toll.gold, world) * per : 0;
  // behind a paid way a trip with potions is as many kills as its belt, its bag and a chunk of play carry, by the fight's own seconds:
  // the potions' chain is the score's, laid up by the brewer, and one fare pays the trip
  const own = tk.time != null && paidWay(world, ch, p) ? Math.max(1e-6, tk.time * per - fare) : undefined;
  const trip = own ? Math.min(left, Math.floor(bagActions(ch, p.work) / per + 1e-9), Math.floor(CHUNK_SEC / own)) : 0;
  if (trip > p.units) tk = fightTake(fw, ch, p.work.monster, trip * per, fit, any, slivers, stay) ?? tk;
  const unit = own ?? (tk.sec != null ? Math.max(1e-6, tk.sec * per - fare) : (p.hours * 3600) / p.units);
  const asked = own ? Math.max(p.units, trip) : tk.sec != null && !p.toll ? Math.max(1, Math.min(left, Math.round(CHUNK_SEC / unit))) : p.toll ? Math.min(p.units, Math.max(1, Math.floor((2 * CHUNK_SEC) / unit))) : p.units;
  const units = Math.min(asked, Math.max(Math.floor(tk.kills / per + 1e-9), tk.kills >= 1 ? 1 : 0));
  if (units < 1) return undefined;
  if (tk.sec == null && units === p.units && !tk.withdraw) return { ...p, note: tk.note }; // nothing changed (consumables 0: always)
  const k = (units * per) / Math.max(1, tk.kills); // the withdrawal was sized for tk.kills
  const withdraw = tk.withdraw && Object.fromEntries(Object.entries(tk.withdraw).map(([c, q]) => [c, Math.min(q, Math.ceil(q * k - 1e-9))]));
  const wear = tk.rec && wornAs(ch, tk.rec.slots, world);
  return { ...p, units, hours: units === p.units && tk.sec == null && !own ? p.hours : (units * unit) / 3600, withdraw, note: tk.note, wear, ...(belt ? { stay: true as const } : {}) };
};

const unnamedMemo = new WeakMap<World, World>();
/** Task 144 (B): a task's fight drinks no named-only potion (stage.ts NAMED_ONLY) though the monster's `alone` names it — its take, and
 *  rule 4's give-back (tasks.ts cancelOf), read on the bank without them. */
const taskWorld = (world: World, monster: string): World => {
  if (!aloneOf(world, monster).some((c) => NAMED_ONLY.has(c)) || !world.bank.some((b) => NAMED_ONLY.has(b.code))) return world;
  let w = unnamedMemo.get(world);
  if (!w) unnamedMemo.set(world, (w = { ...world, bank: world.bank.filter((b) => !NAMED_ONLY.has(b.code)) }));
  return w;
};

/** Task 027d: a fighter's step for `short` coins of a parent (scored as the parent, as any supply leaf) — kills of its held
 *  monsters task, a chunk at a time, the step that finishes it turning it in at the master (`visit` end); a visit alone
 *  where it holds no task to work (none, a finished one, an items task, or one rule 4 cancels — tasks.ts cancelOf). */
// task 077 (A): `par` undefined — a capped fighter's monsters task as the standing work (its coins banked, no parent short)
// S10-07's way (stepOfFor, fightPlanFor), task 120: lifted out of rank, what it captured as arguments — the defect's step reads it too
// task 125 (D): `dead` — the worker's dead task, cancelled at the master whatever rule 4 says (rule `task`)
// task 127 (A): `keep` — the coins the decision's needs ask, which the standing task's cancel leaves with COIN_FLOOR (tasks.ts coinFor)
export const coinCandFor = (world: World, ch: Character, last: Step | undefined, flags: (via: string[]) => Partial<Candidate>, keep?: number) => (short: number, par: Parent | undefined, t: Target, via: string[], dead?: string): Candidate | undefined => {
  const name = ch.name, boost = (key: string): number => (last?.target === key ? 1.1 : 1), stepOf = stepOfFor(name, last), fightPlan = fightPlanFor(world, ch);
  const fit = (par?.fit ?? 0) * boost(t.key), any = (par?.any ?? 0) * boost(t.key);
  const head = par ? `coins: ${fmt(short)} short for ${par.label} (+${par.points} pts, chain ~${fmt(par.hours)} h)` : "its monsters task, the standing work";
  const cand = (p: Plan & { wear?: Record<string, string> }, why: string, pt: Parts, visit?: Step["visit"]): Candidate =>
    ({ target: t, step: stepOf(t, p, "supply", fit, why, { ...(par ? { parent: par.key } : {}), ...(visit ? { visit } : {}) }, pt), fit, any, ...flags(via) });
  const goal = par ? `tasks coins: ${fmt(short)} short` : "its monsters task", chain = par ? `+${par.points} pts, chain ~${fmt(par.hours)} h` : "the coins, banked at each turn-in";
  // task 096 (B): the standing task pays no fare — one whose monster is behind a fare is cancelled for a bank coin, as one it is
  // not admitted to (no coin: no candidate, below)
  const held = par ? undefined : monstersTask(ch), k = par ? undefined : keep;
  const fared = !!held && coinFor(ch, world, k) && !!nearestSpot(placeOf(ch), "monster", held, world, name)?.toll?.gold;
  const cancel = dead ?? cancelOf(ch, taskWorld(world, monstersTask(ch) ?? ""), k) ?? (fared ? `${monsterName(held!)} is behind a fare, which the standing task does not pay` : undefined);
  const tk = cancel ? undefined : monstersTask(ch);
  if (!tk) {
    const v = cancel ? { cancel: ch.task } : startVisit(ch, world);
    const sec = v ? visitSec(ch, world, v.cancel) : Infinity;
    if (!v || !Number.isFinite(sec)) return undefined;
    const what = v.cancel ? `cancels task ${taskText(ch)} for a coin (${cancel ?? "a fighter's items task"})` : ch.task ? `turns in task ${taskText(ch)}` : "holds no task";
    return cand({ work: { kind: "task" }, units: 1, hours: sec / 3600 }, `${head}; ${what}, takes a monsters task at the master (${fmt(sec / 3600)} h)`, parts(goal, par?.label ?? name, [chain, `${what}, takes a monsters task at the master`]), { at: "start", ...v });
  }
  // whole kills: the forward model counts a drop's kills by expectation (224.6 of 225 is one kill left, not none)
  const left = Math.ceil(ch.task_total - ch.task_progress - 1e-9), w: Work = { kind: "kill", monster: tk };
  const spot = nearestSpot(placeOf(ch), "monster", tk, world, name);
  const plan = (n: number) => { const c = spot && chunk(w, actionSec(w, ch, world), n, world, spot, ch); return c && fightPlan(c, 1, fit, any, n, taskWorld(world, tk)); };
  let f = plan(left);
  if (!f || !spot || (!par && spot.toll?.gold)) return undefined; // task 096 (B): the standing task pays no fare — only coins a bill asks
  let end = f.units >= left, sec = end ? visitSec({ ...ch, ...spot.place } as Character, world) : 0;
  // the walk to the master stays inside the step's two chunks (a tolled spot's bagful is two): short of it, the task's end
  // is the next step's
  if (end && f.hours * 3600 + sec > 2 * CHUNK_SEC) {
    const g = plan(Math.min(left - 1, Math.floor((2 * CHUNK_SEC - sec) / ((f.hours * 3600) / f.units))));
    if (g) { f = g; end = false; sec = 0; }
  }
  const hours = f.hours + (Number.isFinite(sec) ? sec : 0) / 3600;
  const kept = k == null ? "" : ((x) => (x ? `; ${x}` : ""))(coinsKeep(ch, world, k)); // task 127 (A): a long task the coins keep, said
  return cand({ ...f, hours }, `${head}; task: ${taskText(ch)}, ${f.units} kills now${end ? ", turned in at the master" : ""} (${fmt(hours)} h)${f.note}${kept}`, parts(goal, par?.label ?? name, [chain, `task: ${taskText(ch)}, ${f.units} kills now${end ? ", turned in at the master" : ""}`], f.note + kept), end ? { at: "end" } : undefined);
};

/** The longest monsters task a worker's free hours take on, hours (of a level-50 pool's 38 the 30-odd it wins end within 4, five take 68 to
 *  480: their potions). guess. */
const TASK_FREE_H = 12;

const neverMemo = new WeakMap<World, Set<string>>();
/** Task 129 (A): the codes an items task never trades — a leaf of a listed piece nobody has made yet (bank.ts unmadeLeaves: the palm planks and
 *  adamantite bars of the staffs, boots and shields; its bill is asked once it is short, as the tidy keeps it). An input of a potion on the
 *  stage's list is kept to what the brews and the needs ask (taskKept), as any code. */
function neverTraded(world: World): Set<string> {
  let out = neverMemo.get(world);
  if (!out) neverMemo.set(world, (out = unmadeLeaves(world)));
  return out;
}
/** Task 129 (A): the units of a code an items task leaves in the bank — all of a code it never trades (and of a food, or a raw the kitchen
 *  cooks into one: the fighters' day; a potion: a belt's), else the stage's `taskKeep` on top of what the open parents, the brews and the objectives' inputs keep
 *  (consumables.ts parentMats) or this decision's needs ask (`asked`). */
const taskKept = (world: World, name: string, asked: (c: string) => number = () => 0) => (c: string): number =>
  neverTraded(world).has(c) || foodHp(c) > 0 || !!cookedOf(c) || item(c)?.type === "utility" ? Infinity : (world.taskKeep?.[c] ?? 0) + Math.max(parentMats(world, name).get(c) ?? 0, asked(c));
const holderMemo = new WeakMap<World, Map<string, string | null>>();
/** Task 129 (A): the one worker that holds the items rule — one whose running step works items tasks; else, of the workers at rule `task`
 *  (`name`, deciding there, and those whose running step is the rule's), the one whose pool the bank fills best (tasks.ts itemsRate's share;
 *  a tie to the more tasks an hour, then the name); none where the bank fills no draw of theirs. A worker busy with other work holds none. */
function itemsHolder(world: World, name: string): string | undefined {
  let m = holderMemo.get(world);
  if (!m) holderMemo.set(world, (m = new Map()));
  let h = m.get(name);
  if (h === undefined) {
    const ws = world.characters.filter((c) => isOn(c.name, world) && roleOf(c.name, world) === "worker");
    const run = ws.find((c) => { const w = world.current[c.name]?.work; return c.name !== name && w?.kind === "task" && !!w.items; });
    const at = ws.filter((c) => c.name === name || world.current[c.name]?.reason?.rule === "task");
    const rate = (c: Character) => itemsRate(c, world, itemsFill(c, world, rolesFor(world)[c.name] ?? [], taskKept(world, "")));
    h = run?.name ?? at.map((c) => ({ n: c.name, r: rate(c) })).filter((x) => x.r.share > 0).sort((a, b) => b.r.share - a.r.share || a.r.sec - b.r.sec || (a.n < b.n ? -1 : 1))[0]?.n ?? null;
    m.set(name, h);
  }
  return h ?? undefined;
}

/** Every candidate this character has now, scored, and the step decide() returns — task 134 (A): free at its raid's pull (pulled). */
export function rank(name: string, live: World, free = false, asCap = false): Ranking {
  const r = ranked(name, live, free, asCap);
  return free || asCap || !r.step ? r : pulled(name, live, r); // the free pass's step comes back through its caller's
}
/**
 * Task 134 (A): a member of a party of a listed raid's split in force (party.ts pullAt) is free at the raid's pull — a step with a
 * long call (cost.ts callSec less its walks over SHORT_CALL_SEC: a craft's, a recycle's, a training's batch) is cut to end by the date, its reset and walks whole (cutBy);
 * where not a unit fits, or a training of no count outlasts it, it is not taken: the decision is made again with its target out
 * until the date, three times at most, then the fallback's gather. A step of short calls (a kill, a gather) is the pull's to drop.
 */
function pulled(name: string, live: World, r: Ranking, n = 0, out: string[] = []): Ranking {
  const world = homed(live), by = pullAt(world, name), ch = world.characters.find((c) => c.name === name), w0 = r.step.work as Work & { items?: unknown };
  // a training of no code (a level's, a recycle lane's) and an items task (its crafts in one call) count long though callSec has no size for them
  const long = !!ch && (callSec(r.step, ch) - stepSec(r.step.place) > SHORT_CALL_SEC || w0.kind === "train" || (w0.kind === "task" && !!w0.items));
  if (by == null || !ch || r.step.party || !long) return out.length ? { ...r, step: { ...r.step, why: `${r.step.why}; not taken before the raid's pull at ${hhmm(by)}Z: ${out.join(", ")}` } } : r;
  const s = cutBy(r.step, (by - world.now) / 1000, stepSec(r.step.place, placeOf(ch)));
  if (s) return { ...r, step: { ...s, why: `${s.why}${s === r.step ? "" : `; cut to end by the raid's pull at ${hhmm(by)}Z`}${out.length ? `; not taken before it: ${out.join(", ")}` : ""}` } };
  out = [...out, r.step.target];
  // a bank that leaves nothing else (BankWait) keeps the step as decided: no wait at the pull
  if (n >= 2) { try { const f = fallback(ch, world, world.current[name], rolesFor(world)[name]); return { ...r, step: { ...f, why: `${f.why}; not taken before the raid's pull at ${hhmm(by)}Z: ${out.join(", ")}` } }; } catch (e) { if (e instanceof BankWait) return r; throw e; } }
  const w: World = { ...live, blocked: { ...live.blocked, [`${r.step.target}@${name}`]: { until: Math.max(by, live.now) + 1, why: "the raid's pull" } } }; // past the date too: this decision
  let next: Ranking;
  try { next = ranked(name, w); } catch (e) { if (e instanceof BankWait) return r; throw e; }
  return pulled(name, w, next, n + 1, out);
}
/** Task 134 (A): a call this short (a fight's, a one-piece craft) is the pull's to wait for — not cut, not refused. */
const SHORT_CALL_SEC = 60;
const hhmm = (t?: number): string => (t == null ? "?" : new Date(t).toISOString().slice(11, 16));
/** Task 134 (A): a step cut to `sec` seconds, its `fixed` seconds (the reset, the walks) whole — its units, a code's count (a cut's, a
 *  tidy's), a training's runs and sources and its take scaled; undefined where not one unit fits or it has no count (a level's training,
 *  an items task's crafts). */
export function cutBy(s: Step, sec: number, fixed: number): Step | undefined {
  const H = s.hours * 3600;
  if (H <= sec + 1e-6) return s;
  const w = s.work as Work & { codes?: Record<string, number>; runs?: number; items?: unknown };
  if ((w.kind === "train" && !w.runs) || (w.kind === "task" && !!w.items) || sec <= fixed || H <= fixed) return undefined;
  const units = Math.floor((s.units * (sec - fixed)) / (H - fixed) + 1e-9), k = units / s.units;
  const codes = w.codes && Object.fromEntries(Object.entries(w.codes).map(([c, q]) => [c, Math.floor(q * k + 1e-9)] as const).filter(([, q]) => q > 0));
  const runs = w.runs && Math.floor(w.runs * k + 1e-9);
  if (units < 1 || (codes && !Object.keys(codes).length) || runs === 0) return undefined;
  const whole = new Set(["gold", ...Object.keys(s.toll?.keys ?? {})]);
  return {
    ...s, units, hours: (fixed + (H - fixed) * k) / 3600, work: { ...w, ...(codes ? { codes } : {}), ...(runs ? { runs } : {}) } as Work,
    ...(s.withdraw ? { withdraw: Object.fromEntries(Object.entries(s.withdraw).map(([c, q]) => [c, whole.has(c) ? q : Math.ceil(q * k - 1e-9)])) } : {}),
    ...(s.sources ? { sources: s.sources.map((x) => ({ ...x, times: Math.ceil(x.times * k - 1e-9) })) } : {}),
  };
}
function ranked(name: string, live: World, free = false, asCap = false): Ranking {
  const world = homed(live); // task 094 (A): a character behind a paid way, the way back paid, decides as at the bank its reset goes to
  const ch = world.characters.find((c) => c.name === name);
  if (!ch) throw new Error(`no character ${name}`);
  const cfg = world.config;
  const lanes = rolesFor(world)[name] ?? ["combat"];
  // Task 027: the role (fighter, worker, none) — what it forbids is no candidate (the module's header)
  // task 027b: `free` — today's rule for a fighter with no admitted fight (the role's filters off)
  // task 110 (C): `asCap` — a worker at the cap judged by the capped fighter's kill rules alone (its pass, the worker's rule `lone`'s place)
  const role = free ? undefined : asCap ? "fighter" : roleOf(name, world), fighter = role === "fighter", worker = role === "worker";
  // 027d: a fighter holds a monsters task and earns coins with it — in its free pass too (027e: the rule at the level cap)
  const holder = !asCap && roleOf(name, world) === "fighter"; // task 110 (C): no monsters task, no coins for a capped worker
  // task 053 (C): a fighter at its wall — the pieces of the wall it stands at, still to be made (gear.ts wallsOf): their
  // materials do not wait for a merchant in its own decision, and their drops are its first fight (also at 0 XP)
  const atWall = holder ? wallsOf(ch, world).find((w) => w.level === ch.level && w.monster) : undefined;
  const wallKeys = new Set([...(atWall?.pieces.keys() ?? [])].map((c) => `gear:${c}`));
  const cap = atlas()?.xpNeeded.length ?? Infinity; // 027e: the game's level cap (docs/api: a level is at most 50; the atlas's xpNeeded ends there)
  const capped = (holder || asCap) && ch.level >= cap; // task 077 (A): a fighter at the cap — its own order (below)
  /** A worker's work outside its lanes (a work of no lane is inside; a kill is the admission rule's, below). */
  const outside = (w: Work): boolean => { const l = laneOfWork(w, ch, world); return worker && !!l && l !== "combat" && !lanes.includes(l); };
  /** Task 061 (B): fishing is a lane, its holder's alone — a worker without it fishes nothing. */
  const fishOut = (w: Work): boolean => worker && !lanes.includes("fishing") && laneOfWork(w, ch, world) === "fishing";
  /** Task 027g (A.2): a src: kill goes to a worker that is on and admitted for it (and reaches it): to a fighter only when none is. */
  const workerHunts = (monster: string): boolean => world.characters.some((c) => c.name !== name && isOn(c.name, world) && roleOf(c.name, world) === "worker" && admitted(c, world, monster) && !!nearestSpot(placeOf(c), "monster", monster, world, c.name));
  /** Task 029 (A.3): a training's src: kill is the fighters' while one that is on is admitted for it and reaches it (TRAIN_HUNT). */
  const trainHunt = cfg.trainHunt ?? TRAIN_HUNT;
  const kitchen = kitchenOn(world); // task 031, B
  // task 084 (D): `top` — a capped fighter that is free to come (in no party, on no spawn's trip: World.away) is the hunter
  // (task 091: train.ts capHunters, which a train step reads too)
  const fighterHunts = (monster: string, top = false): boolean => top ? capHunters(world, monster).length > 0 : world.characters.some((c) => isOn(c.name, world) && roleOf(c.name, world) === "fighter" && admitted(c, world, monster) && !!nearestSpot(placeOf(c), "monster", monster, world, c.name));
  /** Task 077 (A): a fighter at the cap that is on is the hunter — of the kills its rules take (the kit's, an objective's, a
   *  training's) and of the coins; a worker takes none of them. */
  const cappedOn = world.characters.some((c) => c.level >= cap && isOn(c.name, world) && roleOf(c.name, world) === "fighter");
  /** Task 078 (C): a gather or a smelt of ore or wood (a bar, a plank) a fighter at the cap may take — its skill allows it (never
   *  fishing, its holder's alone; never a cook's or an alchemist's); `c` undefined: any capped fighter that is on. */
  const capGather = (w: Work, c?: Character): boolean => {
    const lane = w.kind === "gather" ? resourceOf(w.resource)?.skill : w.kind === "craft" ? item(w.code)?.craft?.skill : undefined;
    const lv = w.kind === "gather" ? resourceOf(w.resource)?.level ?? Infinity : w.kind === "craft" ? item(w.code)?.craft?.level ?? Infinity : Infinity;
    if (lane !== "mining" && lane !== "woodcutting") return false;
    return (c ? [c] : world.characters).some((x) => x.level >= cap && isOn(x.name, world) && roleOf(x.name, world) === "fighter" && levelOf(x, lane as Lane) >= lv && (w.kind !== "gather" || !!nearestSpot(placeOf(x), "resource", w.resource, world, x.name)));
  };
  // Task 048 (B.3): the cooking holder hunts nothing while the stage's fishing level is not reached (its kills are no candidates)
  const stageFish = stageOf(world)?.gathering?.fishing;
  const cookHold = noHunt(ch, world);
  // Task 048 (B.2): one hunter a drop — among the workers a listed piece's drop is the kill of the one that makes it in the fewest
  // seconds (its own: pickSource's seconds an item); a slower one takes it only when its own lanes stand at the stage's levels
  const atStage = (): boolean => (lanes as string[]).every((l) => { const n = stageOf(world)?.crafts?.[l] ?? stageOf(world)?.gathering?.[l]; return n == null || levelOf(ch, l as Lane) >= n; });
  const itemSec = (code: string, c: Character): number => dropSec(code, c, world);
  const outrun = (code: string): string | undefined => {
    const mine = itemSec(code, ch);
    return world.characters.find((c) => c.name !== name && isOn(c.name, world) && roleOf(c.name, world) === "worker" && !noHunt(c, world) && (itemSec(code, c) < mine - 1e-9 || (Math.abs(itemSec(code, c) - mine) <= 1e-9 && c.name < name)))?.name;
  };
  const realRole = roleOf(name, world) as Reason["role"];
  // Task 063 (B): a bagful the full bank refuses, crafted where it is — before anything that needs the bag (bank.ts bagStep)
  const bagS = bagStep(world, name);
  if (bagS) return { step: { ...bagS, reason: { ...(realRole ? { role: realRole } : {}), rule: "bag", goal: "the bag free again", because: [bagS.why.replace(/^bag: /, "")], limits: [] } }, objectives: [], levels: [], supply: [], fillers: [], lanes };
  // Task 015, settled point 4: while fewer than TIDY_BELOW bank slots are free, a tidy step goes before any other (task
  // 027: not a fighter's — bank.ts tidyStep); task 063 (E): a marked code with no way out deleted, of the same rank (deleteStep)
  const tidied = (t: Step, asked?: Record<string, number>): Ranking => ({ step: { ...t, reason: { ...(realRole ? { role: realRole } : {}), rule: "tidy", goal: "free bank slots", because: [t.why.replace(/^tidy: /, "")], limits: [] } }, objectives: [], levels: [], supply: [], fillers: [], lanes, ...(asked ? { asked } : {}) });
  const cutR = (c: Step, asked?: Record<string, number>): Ranking => ({ step: { ...c, reason: { ...(realRole ? { role: realRole } : {}), rule: "cut", goal: "the bank's stones cut", because: [c.why.replace(/^cut: /, "")], limits: [] } }, objectives: [], levels: [], supply: [], fillers: [], lanes, ...(asked ? { asked } : {}) });
  // Task 101: a code of the stage's drop is kept while a need of this decision asks it (`asked`, below) — with one this character
  // could take, the tidy, the delete and the cut wait for the needs, in the same order
  const dropping = [...(dropOf(world) ?? [])].filter((c) => available(c, world, name) >= 1);
  // task 139 (B): at its raid's pull (its window open, or its pull come, nothing waited for) the raid's step goes first — the tidy, the
  // delete and the cut wait for its end (12-27: a tidy taken at the pull left the party's call to the next tick, Fourth 33 s late)
  const rc0 = free ? undefined : raidChoice(world, name), pullNow = !!rc0?.raid && !rc0.waits;
  const tidy = dropping.length || pullNow ? undefined : tidyStep(world, name) ?? deleteStep(world, name);
  if (tidy) return tidied(tidy);
  // Task 041 (B): the cut, right after the tidy — the bank's stones made the listed products (bank.ts cutStep)
  const cut = dropping.length || pullNow ? undefined : cutStep(world, name);
  if (cut) return cutR(cut);
  const targets = targetsOf(world);
  const calH = Math.max(0, (Date.parse(cfg.deadline) - world.now) / 3.6e6);
  const last = world.current[name];
  const others = Object.entries(world.current).filter(([n, s]) => n !== name && s).map(([, s]) => s!);
  const inFlight = (key: string): number => others.reduce((t, s) => t + (s.target === key && s.as !== "level" && s.as !== "fallback" ? s.units : 0), 0);
  /** Task 032: the units of a code the others' market purchases in flight bring (their target buy:<code>; none without a market). */
  const buying = (code: string): number => others.reduce((t, s) => t + (s.target === `buy:${code}` ? s.units : 0), 0);
  /** Task 012: the others' src: steps in flight in actions of the static source (supplyNeeds' unit) — each at its own
   *  node, so its actions are items at that node's rate first. */
  const srcInFlight = (key: string): number => {
    if (key === "src:tasks_coin") return coinsInFlight(others); // task 027d: the coins of the tasks the others turn in
    const st = key.startsWith("src:") ? sourceFor(key.slice(4)) : undefined;
    if (!st || typeof st === "string") return inFlight(key) + buying(key.slice(4));
    // task 091 (C): an intermediate the others buy (a plank) closes its raw's leaf for as many — no wood cut for planks on their way
    const viaBuy = others.reduce((t, s) => { const c = s.target.startsWith("buy:") ? s.target.slice(4) : "", r = rawOf(c) ? item(c)?.craft : undefined, g = r?.items.find((x) => x.code === key.slice(4)); return t + (g ? (s.units * g.quantity) / Math.max(1, r!.quantity) : 0); }, 0);
    return others.reduce((t, s) => t + (s.target === key && s.as !== "level" && s.as !== "fallback" ? (s.units / perOf(s.work)) * perOf(st.work) : 0), 0) + (buying(key.slice(4)) + viaBuy) * perOf(st.work);
  };
  const objMonsters = targets.flatMap((t) => (t.work.kind === "kill" && (!t.achievement || preferred(world, t.achievement)) ? [t.work.monster] : [])); // S10-19 (B): a v2 list's alone
  // task 027g (A.1): a road need's src: kill monster joins it too (the supply loop, before rule 3's pick)
  const bonus = new Set(objMonsters);
  const held = holder ? monstersTask(ch) : undefined; // task 027d: of near-equal fights, the held task's (its kills count)
  if (held) bonus.add(held);
  const blocked = (key: string): boolean => (world.blocked[`${key}@${name}`]?.until ?? 0) > world.now;
  // S10-03 (B): what a filter removed — a target once, by the first filter that removed it (records only: nothing reads it back)
  const cuts = new Map<string, Cut>();
  const cutOff = (target: string, by: string, c?: { fit: number; any: number }): void => void (cuts.has(target) || cuts.set(target, { target, by, ...(c ? { score: score4(c) } : {}) }));
  const blockBy = (key: string): string => (world.blocked[`${key}@${name}`]?.why === "flapping" ? CUTS.brake : CUTS.block);
  // task 120 (B.2): a target whose scoring threw — left out of this decision, named (the runtime's `defect` record); the rest go on
  const defects: Defect[] = [];
  const flaw = (target: string, e: unknown): void => void defects.push({ target, why: String(e), ...((e as Error)?.stack ? { stack: (e as Error).stack } : {}) });
  // S10-03 (B): the first rule of the role's order whose pool holds a candidate (tagged in the order's precedence)
  const pools = new Map<string, Rule>();
  const tag = (rule: Rule, pool: Candidate[]): void => { for (const c of pool) if (!pools.has(c.target.key)) pools.set(c.target.key, rule); };
  const pts = (code: string, p: number): number => p * (cfg.weight[code] ?? 1);
  const boost = (key: string): number => (last?.target === key ? 1.1 : 1);
  const stepOf = stepOfFor(name, last);
  const fightPlan = fightPlanFor(world, ch);

  const objectives: Candidate[] = [];
  const fillers: Candidate[] = [];
  for (const t of targets) try {
    // task 013, settled point 1: a target with an event gate is never a step, live or not — its work is the interrupt's
    if (!t.achievement || blocked(t.key) || t.gates.some((g) => g.kind === "event")) { if (t.achievement && blocked(t.key)) cutOff(t.key, blockBy(t.key)); continue; }
    // task 027: a fighter's objective is a kill, a worker's never; a worker's filler stays inside its lanes
    if (fighter ? t.filler || t.work.kind !== "kill" : worker && (t.work.kind === "kill" || (t.filler && outside(t.work)) || fishOut(t.work))) {
      cutOff(t.key, fighter || t.work.kind === "kill" ? CUTS.role : t.filler && outside(t.work) ? CUTS.outside : CUTS.fishing);
      continue;
    }
    const left = t.left - inFlight(t.key);
    if (left <= 0) continue;
    const p0 = planObjective(t, ch, world, left);
    if (!p0) continue;
    const h = achHours(t.achievement, name, world);
    const fit = h <= calH ? 1 : 0;
    const any = (pts(t.achievement, t.points) / Math.max(h, 0.01)) * boost(t.key);
    const p = fightPlan(p0, t.work.kind === "kill" ? perOf(t.work) : 1, any * fit, any, left);
    if (!p || (t.filler && p.toll?.gold)) continue; // task 096 (B): a filler pays no fare
    const what = p.work.kind === "train" ? "recycled" : unitWord(t.work);
    const why = `${achievementOf(t.achievement)?.name ?? t.achievement}: ${left} ${what} left, +${t.points} pts in ~${fmt(h)} h; ${p.units} now (${fmt(p.hours)} h)${p.note}`;
    const pt = parts(`${achievementOf(t.achievement)?.name ?? t.achievement}: ${left} ${what} left`, undefined, [`+${t.points} pts in ~${fmt(h)} h`, `${p.units} now (${fmt(p.hours)} h)`], p.note);
    (t.filler ? fillers : objectives).push({ target: t, step: stepOf(t, p, t.filler ? "filler" : "objective", any * fit, why, {}, pt), fit: any * fit, any, ...(outside(t.work) ? { out: true } : {}) });
  } catch (e) { flaw(t.key, e); }

  // Rule 3: per lane, the next gate behind which open achievements sit, and the bundle up to it (bundle.ts).
  const levels: Candidate[] = [];
  const levelCand = (lane: Lane, to: number, fit: number, any: number, why: (what: string, p: Plan) => string, need: boolean, pt: (what: string) => Omit<Parts, "limits">, gear = false): void => { try {
    // task 027: a fighter's level is combat, a worker's never; 027b: and a fighter's own gear craft where a needed piece asks it
    if (fighter ? lane !== "combat" && !(need && GEAR_CRAFT.includes(lane)) : worker && lane === "combat") return cutOff(`lvl:${lane}:${to}`, CUTS.role, { fit, any });
    // task 036 (A.1): a gear craft is trained to the stage's number, not past it; S10-19 (B): a v2 gear craft's number is a floor, no cap
    if (to > ((stageOf(world)?.v !== 2 || lane === "alchemy" ? stageCraft(world, lane) : undefined) ?? Infinity)) return cutOff(`lvl:${lane}:${to}`, CUTS.stage, { fit, any });
    const t = targets.find((x) => x.key === `lvl:${lane}:${to}`) ?? { key: `lvl:${lane}:${to}`, points: 0, work: { kind: "level", lane, to }, left: 1, gates: [], filler: false };
    const had = levels.find((c) => c.target.key === t.key);
    if (had && need) had.need = true;
    if (had && gear) had.gear = true;
    if (blocked(t.key)) return cutOff(t.key, blockBy(t.key), { fit, any });
    if (had && had.fit >= fit * boost(t.key)) return;
    let p0 = planLevel(lane, ch, world, bonus);
    let p = p0 && fightPlan(p0, 1, fit * boost(t.key), any * boost(t.key), Infinity);
    // task 014: the pick's potions are held for better works — the road goes on at the pick of the gear alone
    if (p0 && !p && lane === "combat") p = (p0 = planLevel(lane, ch, gearWorld(world), bonus)) && fightPlan(p0, 1, fit * boost(t.key), any * boost(t.key), Infinity);
    if (!p0 || !p) return;
    const i = levels.findIndex((c) => c.target.key === t.key);
    if (i >= 0) levels.splice(i, 1);
    const lp = pt(p0.what);
    levels.push({ target: t, step: stepOf(t, p, "level", fit * boost(t.key), why(p0.what, p) + p.note, {}, { ...lp, because: [...lp.because, `${p.units} now (${fmt(p.hours)} h)`], limits: clauses(p.note) }), fit: fit * boost(t.key), any: any * boost(t.key), ...(need || had?.need ? { need: true } : {}), ...(gear || had?.gear ? { gear: true } : {}) });
  } catch (e) { flaw(`lvl:${lane}:${to}`, e); } };

  // Gear by need (section 4) and supply through the bank (section 3).
  const parents: Parent[] = objectiveParents(world, name, calH);
  const supply: Candidate[] = [];
  // the parents that are a need: a fighter's — what it may forge (027b: its gear, 027c: a lane holder's tool) and every
  // consumable need; a worker's first tier (task 027e, B.1) — the fighters' road (gear work (a), the road's consumables) and
  // a lane holder's tool; a kill objective's piece or consumables (work (b)) rank in its fourth tier
  const needs = new Set<string>();
  const road = new Set<string>(); // task 027e: the parents of the fighters' road (A.3: a fighter's kill for one goes before its XP pick)
  const gearSide = new Set<string>(); // task 030: the parents of weapons and armour (a worker's tier (1a))
  /** A leaf's flags by every parent it serves (supply.ts `via`): a need, the fighters' road, weapons and armour. Task 033b:
   *  `road` (a fighter's kill in (3)) is a parent of the road but a craft's training — a leaf of a training alone is no fighter's. */
  const listed = new Set(stageOf(world)?.pieces ?? []); // task 038 (A.2): a piece of the fighters' stage set stands beside it
  const staged = (keys: string[]): boolean => keys.some((k) => k.startsWith("gear:") && listed.has(k.slice(5)));
  const bagged = (keys: string[]): boolean => keys.some((k) => k.startsWith("gear:") && item(k.slice(5))?.type === "bag"); // task 044 (A.2)
  const tooled = (keys: string[]): boolean => keys.some((k) => k.startsWith("gear:") && item(k.slice(5))?.subtype === "tool"); // task 046 (B.1)
  // task 084 (D): a leaf of the raid's kit or of a spawn's stock — the capped fighters' kills; `soonK`: its raid's window within
  // RAID_SOON_H (open, or opening within it)
  const kitK0 = (k: string): boolean => k.startsWith("offer:kit:") || k.startsWith("stock:");
  const soonK = (k: string): boolean => kitSoon(world, k);
  // task 138 (B): a piece the stage's `make` alone asks (gear.ts (h): its best need) — its leaves after the kit's in rule `kit`
  const makeK = new Set([...gearPieces(world, name)].filter(([, p]) => p.best.key.startsWith("make:")).map(([c]) => `gear:${c}`));
  const flags = (via: string[]): Partial<Candidate> => ({ ...(via.some((k) => needs.has(k)) ? { need: true } : {}), ...(via.some((k) => road.has(k) && !k.startsWith("train:")) ? { road: true } : {}), ...(via.some((k) => gearSide.has(k)) ? { gear: true } : {}), ...(staged(via) ? { staged: true } : {}), ...(bagged(via) ? { bag: true } : {}), ...(tooled(via) ? { tool: true } : {}), ...(via.some((k) => k.startsWith("offer:")) ? { offer: true } : {}), ...(via.some((k) => wallKeys.has(k)) ? { wall: true } : {}), ...(via.some((k) => gateKeys.has(k)) ? { gate: Math.max(...via.map((k) => (gateKeys.has(k) ? gateRank(world, k.slice(6), gated.get(k.slice(6) as Lane)!.all.length) : 0))) } : {}), ...(via.some((k) => k.startsWith("ach:")) ? { obj: true } : {}), ...(via.some(kitK0) ? { kit: via.some(soonK) ? 2 as const : 1 as const } : {}), ...(via.some((k) => k.startsWith("farm:")) ? { farm: true } : {}), ...(via.some((k) => makeK.has(k)) ? { make: true } : {}) });
  const roadPieces = new Set(gearNeeds(world, name).needs.filter((n) => n.offered && n.key.startsWith("lvl:combat:")).flatMap((n) => [...n.pieces.keys()])); // gear.ts (a)
  // Task 029 (A.1): a gear craft's next level under the target is a parent of supply, a need of the fighters' road (train.ts);
  // a worker's own craft in training has one train step (below): a piece's or a chain's level of it up to the target is that one
  const target = (lane: Lane): number => craftTarget(world, lane); // task 036 (A.1): the stage's number of each craft
  const trains = trainParents(world, name, calH);
  const ownTrain = new Set(worker ? trains.map((p) => p.key.slice(6) as Lane).filter((l) => lanes.includes(l)) : []);
  // Task 054 (B): an asked piece that waits on a craft level the stage trains the craft to — that training ranks as the piece
  // (by the hours it saves): per lane the best-scoring such piece, for the why ("gearcrafting 31 → 35 for the Dreadful Shield")
  const gated = new Map<Lane, { code: string; level: number; at: number; n: Need; all: { code: string; n: Need }[] }>();
  for (const [code, piece] of worker || capped ? gearPieces(world, name) : []) { // task 077 (A): the capped fighter's rule `kit` reads it
    const r = piece.bought ? undefined : item(code)?.craft, lane = r?.skill as Lane | undefined;
    const h = lane && world.characters.find((c) => c.name === crafterOf(lane, world));
    if (!r || !lane || !h || levelOf(h, lane) >= r.level || !(r.level <= (stageCraft(world, lane) ?? 0)) || !trains.some((p) => p.key === `train:${lane}`)) continue; // a level the stage trains to (decision 1's)
    const had = gated.get(lane), n = piece.best, all = [...(had?.all ?? []), { code, n }];
    if (!had || n.fit > had.n.fit || (n.fit === had.n.fit && (n.any > had.n.any || (n.any === had.n.any && code < had.code)))) gated.set(lane, { code, level: r.level, at: levelOf(h, lane), n, all });
    else had.all = all;
  }
  // task 087 (C): with the stage's gateOrder a listed craft under its gate (a listed piece waits on its level, asked or not) gates too
  if (worker || capped) for (const [lane, g] of stageGates(world)) {
    const par = trains.find((p) => p.key === `train:${lane}`);
    if (!par || gated.has(lane)) continue;
    const n = { for: "the stage's gateOrder", work: `${g.pieces.map(itemName).join(", ")} wait on ${lane} ${g.gate}`, key: par.key, pieces: new Map(), H0: 0, H1: 0, G: 0, parts: { supply: 0, crafts: 0, levels: 0 }, points: par.points, fit: par.fit, any: par.any, hours: par.hours, offered: true } as Need;
    gated.set(lane, { code: g.pieces[0], level: g.gate, at: g.level, n, all: g.pieces.map((code) => ({ code, n })) });
  }
  const gateKeys = new Set([...gated.keys()].map((l) => `train:${l}`));
  const mneeds: MarketNeed[] = []; // task 032: the needs the market may serve — a piece one copy a wearer, a leaf's shortfall
  const aheadP: Parent[] = []; // task 093 (B): a capped fighter's listed pieces one gate ahead — their kill leaves alone (rule `ahead`)
  for (const [code, piece] of gearPieces(world, name)) try {
    const { copies, works, best: n } = piece;
    // task 063 (D.3): a copy in a bag (the bank had no slot for it) is on its way, not made a second time
    const qty = [...copies.values()].reduce((s, x) => s + x, 0) - inFlight(`gear:${code}`) - buying(code) - (world.bags?.[code] ?? 0);
    if (qty <= 0) continue;
    // task 080 (B): at the cap a listed piece whose craft level does not stand yet asks nothing of this fighter but its gate (the
    // training's leaves); its kills, coins and gathers once the level stands. An event's drop of it at its spawn is events.ts's
    const r0 = piece.bought ? undefined : item(code)?.craft, h0 = r0 && world.characters.find((c) => c.name === crafterOf(r0.skill as Lane, world));
    if (capped && r0 && listed.has(code) && (!h0 || levelOf(h0, r0.skill as Lane) < r0.level)) {
      // task 093 (B): its only craft level short the gate in hand — its kill leaves wait for nothing but gathers and the task
      const g = h0 && oneGateAhead(world, code), par = g ? pieceParent(code, piece, qty, world, name) : undefined;
      if (par && !par.gated?.some((x) => x.lane !== r0.skill)) aheadP.push({ ...par, label: `${par.label} (${g})` });
      continue;
    }
    const par0 = pieceParent(code, piece, qty, world, name), par = wallKeys.has(par0.key) ? { ...par0, buys: false } : par0; // task 053 (C)
    parents.push(par);
    // task 079 (D): a stage's bought piece, every copy the need asks (the pair of rings is one fighter's)
    mneeds.push({ key: par.key, code, units: piece.bought && stageBuy(world, code) ? qty : Math.min(qty, copies.size), label: par.label, fit: par.fit, any: par.any, chain: par.hours, ...(piece.bought ? { bought: true } : {}) });
    const tool = item(code)!.subtype === "tool";
    const need = tool || [...copies.keys()].some((who) => roleOf(who, world) === "fighter"); // 027c (Alex): a lane holder's tool too
    if (fighter ? need : tool || roadPieces.has(code)) needs.add(par.key);
    if (roadPieces.has(code)) road.add(par.key);
    if (roadPieces.has(code) && !tool) gearSide.add(par.key);
    const r = item(code)!.craft;
    if (piece.bought || !r) continue; // task 032c: bought by the market's step, never made — no craft step, no craft level; one an NPC trades is its bill's trade step
    if (crafterOf(r.skill, world) !== name || (fighter && !need)) continue; // task 027b: a fighter forges only what a fighter needs (027c: or a tool)
    const why = `${itemName(code)} ×${qty} for ${[...works].map(([who, w]) => `${who} (${w})`).join(", ")} — the best: ${n.for}, ${n.work}: H0 ${fmt(n.H0)} h, with it ${fmt(n.H1)} h + ${fmt(n.G)} h to make; +${n.points} pts behind it`;
    if (levelOf(ch, r.skill as Lane) < r.level) {
      if (!(ownTrain.has(r.skill as Lane) && r.level <= target(r.skill as Lane))) levelCand(r.skill as Lane, r.level, n.fit, n.any, (what, p) => `${r.skill} ${levelOf(ch, r.skill as Lane)} → ${r.level} for gear: ${why}; ${what}, ${p.units} now (${fmt(p.hours)} h)`, needs.has(par.key),
        (what) => ({ goal: `${r.skill} ${levelOf(ch, r.skill as Lane)} → ${r.level}`, for: n.for, because: [`for ${itemName(code)} ×${qty} (${n.work}): H0 ${fmt(n.H0)} h, with it ${fmt(n.H1)} h + ${fmt(n.G)} h to make; +${n.points} pts behind it`, what] }), gearSide.has(par.key));
      continue;
    }
    const key = `gear:${code}`;
    const spot = nearestSpot(placeOf(ch), "workshop", r.skill, world);
    const runs = Math.min(qty, feedable(code, world, name));
    if (blocked(key) || !spot || runs < 1) continue;
    const t: Target = { key, points: 0, work: { kind: "craft", code }, left: qty, gates: [], filler: false };
    const p: Plan = { work: t.work, units: runs, hours: (runs * CRAFT_SEC + stepSec(spot.place, placeOf(ch), craftTrips(code, runs, world, ch))) / 3600, place: spot.place, withdraw: Object.fromEntries(recipeDemand(code, runs)) };
    const pt = parts(`${itemName(code)} ×${qty}`, [...works.keys()].join(", "), [`the best: ${n.for}, ${n.work}: H0 ${fmt(n.H0)} h, with it ${fmt(n.H1)} h + ${fmt(n.G)} h to make`, `+${n.points} pts behind it`, `${runs} now`]);
    supply.push({ target: t, step: stepOf(t, p, "supply", n.fit * boost(key), `gear: ${why}; ${runs} now`, { parent: n.key, for: n.for }, pt), fit: n.fit * boost(key), any: n.any * boost(key), ...(needs.has(par.key) ? { need: true } : {}), ...(gearSide.has(par.key) ? { gear: true } : {}), ...(staged([key]) ? { staged: true } : {}), ...(bagged([key]) ? { bag: true } : {}), ...(tool ? { tool: true } : {}) });
  } catch (e) { flaw(`gear:${code}`, e); }
  // task 093: a stage's `buy` whose `when` is met is bought for the fighters at the cap whatever gear by need asks — its copies short of
  // its count (Alex, 12-07: two Mithril Platelegs, the collars hunted while the gate is worked); the market judges it as a bought piece
  for (const [code, b] of cappedOn ? Object.keys(stageOf(world)?.buy ?? {}).map((c) => [c, stageBuy(world, c)!] as const) : []) {
    const when = heldOf(world, b.when), had = heldOf(world, code), short = b.count - had.bank - had.bags - had.worn - buying(code);
    if (when.bank + when.worn >= 1 && short >= 1 && !mneeds.some((n) => n.code === code && n.bought)) mneeds.push({ key: `stage:${code}`, code, units: short, label: `the stage's purchase: ${itemName(code)} ×${b.count}, ${itemName(b.when)} held`, fit: 0, any: 0, bought: true });
  }
  // task 014, settled point 3: potions and food by need, parents of supply with the score of the work they are for
  for (const p of consParents(world, name)) {
    parents.push(p);
    const r = p.key.includes(":lvl:combat:"); // consumables.ts work (a): a fighter's road (027e: the consumables of the XP pick)
    if (fighter || r) needs.add(p.key);
    if (r) road.add(p.key);
    if (r && kitchen && item(p.key.split(":")[1])?.type === "consumable") gearSide.add(p.key); // task 031 (B.2): the road's food is (1a)
  }
  for (const p of trains) { parents.push(p); needs.add(p.key); road.add(p.key); gearSide.add(p.key); }
  if (worker) parents.push(...offeringParents(world, name), ...raidWayParents(world, name)); // task 045 (C.2): the day's alchemy offerings, the holder's; task 072 (B): the raid's way in, the brewer's
  // task 137 (A): a listed `use` of the raid's way-in potion asks the raid's keep above its units — beside the raid's own parent, that keep once
  for (const rw of parents.filter((p) => p.key.startsWith("offer:raid:"))) {
    const [code, q] = rw.demand[0], i = parents.findIndex((p) => p.key.startsWith("ach:") && p.demand.length === 1 && p.demand[0][0] === code && raidKeep(world, code) > 0);
    if (i >= 0) parents[i] = { ...parents[i], demand: [[code, Math.max(0, parents[i].demand[0][1] - q)]] };
  }
  // task 073 (A): the raid's kit, every worker's; task 084 (D): and a capped fighter's (its kills, rule `kit`)
  if (worker || capped) parents.push(...raidKitParents(world, name));
  if (worker) parents.push(...farmKitParents(world, name)); // task 107 (D): the farm's potions, every worker's (rule `farm-kit`)
  // task 079 (A): an event's fight's stock, every worker's — a need of the fighters' kit (rule `need`, its first tier); 084 (D): its kills a capped fighter's
  for (const p of worker || capped ? eventStockParents(world, name) : []) { parents.push(p); needs.add(p.key); gearSide.add(p.key); }
  // task 048 (A.4): a piece that waits for an event's drop (pieceParent's `waits`) opens no leaf — its other materials are not
  // hunted, gathered or bought ahead of the drop (the drop is the event's work: events.ts counts the piece)
  // task 049: and a piece or objective that buys a material from an event's merchant waits for it (supplyNeeds' `buys`)
  const vbank = new Map<string, number>(), raw = new Map<string, number>(), leaves = supplyNeeds(world, name, parents.filter((p) => !p.waits?.length), srcInFlight, true, vbank, raw);
  // task 093 (B): the pieces one gate ahead on a bank of their own — their kills alone: no craft, coin, purchase or gather of them
  const aheadLeaves = new Set(aheadP.length ? supplyNeeds(world, name, aheadP.filter((p) => !p.waits?.length), srcInFlight).filter((s) => s.kind === "src" && s.code !== "tasks_coin") : []);
  // task 105 (D): a listed training's levels ahead (train.ts nextParents) — their kills alone, on what the bank keeps after every parent
  // above (the bank's units once), the steps in flight past what those parents ask
  const nextP = capped ? nextParents(world) : [];
  const nextLeaves = new Set(nextP.length ? supplyNeeds(world, name, nextP, (k) => Math.max(0, srcInFlight(k) - (raw.get(k) ?? 0)), false, new Map(vbank)).filter((s) => s.kind === "src" && s.work.kind === "kill" && !s.gates.some((g) => g.kind === "event")) : []);
  // task 032: a leaf's shortfall in items (a src: leaf's is actions); the leaf of a consumables parent or of an objective that
  // makes a potion or a food is their ingredient (rule 1)
  const consumable = (code: string): boolean => ["utility", "consumable"].includes(item(code)?.type ?? "");
  // task 084: a raid piece of the kit (083's `offer:kit:<raid>:<piece>`) is no potion — its leaves are judged as any need's
  // task 137 (A): a listed `use` objective's teleport potion is a potion too — its ingredients are never bought (rule 1); the potion's own
  // leaf is judged against its brewing (`drink`: rule 1 lifted)
  const drinkT = (k: string): Target | undefined => targets.find((t) => t.key === k && t.work.kind === "use" && !!t.inputs?.length && !!landingOf(t.work.code));
  const consK = (k: string): boolean => k.startsWith("cons:") || k.startsWith("offer:raid:") || (k.startsWith("offer:kit:") && consumable(k.split(":")[3] ?? "")) || k.startsWith("stock:") || targets.some((t) => t.key === k && (t.work.kind === "craft" || t.work.kind === "buy") && consumable(t.work.code)) || !!drinkT(k);
  // task 076 (B): the salmon of the raid's way in is the stock's to buy (market.ts stockBuy, the five-minute tick), never a step's
  const stocked = !!salmonStock(world);
  // task 095 (D): a training the stage's `train` names buys only what the stage's `bids` lists — its other leaves are hunted, gathered and made
  const trainList = stageOf(world)?.train, bidCodes = stageBids(world); // S10-19: a v2 list that stands (trainNamed)
  // task 137 (E): the leaves of the potions this decision's stocks, belts and kits ask (the fighters' road, a spawn's stock, a raid's or the farm's
  // kit: the Algae) — a `bids` line with a count
  // naming one asks its count less the held, bought at its max at most (rule 1 lifted), else bid for (market.ts bidsOf)
  const potionLeaves = new Set(parents.filter((p) => /^(cons|stock|farm|offer:kit):/.test(p.key)).flatMap((p) => p.demand.flatMap(([c]) => (item(c)?.subtype === "potion" ? item(c)!.craft?.items.map((g) => g.code) ?? [] : []))));
  const leafBid = (code: string): { max: number; count?: number } | undefined => (potionLeaves.has(code) && bidCodes?.[code]?.count != null ? bidCodes[code] : undefined);
  if (world.market) for (const l of leaves) if (l.code !== "tasks_coin" && !(stocked && l.code === SALMON)) {
    if (trainList && !bidCodes?.[l.code] && l.via.every((k) => k.startsWith("train:") && trainNamed(world, k.slice(6) as Lane))) continue;
    // task 091 (C): an intermediate (a plank, a bar) is judged beside its raw leaf — for the units neither its stock nor the bank's
    // raw covers (those are made), its own chain the gather and the craft
    const raw = l.kind === "mat" ? rawOf(l.code) : undefined;
    const units = Math.ceil((l.kind === "src" ? l.short / perOf(l.work) : l.short) - 1e-9) - (raw ? rawCovers(world, name, l.code) : 0);
    if (units < 1) continue;
    // task 086: the listed piece whose bill lacks this leaf alone — the floor on worth does not judge it (a code on sale only)
    const last = bestOrder(world, l.code, name) ? lastOf(world, name, l.code, units, parents.filter((p) => l.via.includes(p.key))) : undefined;
    const gate = stageOf(world)?.gateOrder ? flags(l.via).gate : undefined; // task 087 (C): at equal worth the first gate's line first
    // task 122 (C): a listed objective's leaf the stage's `bids` lists — bought at its max though a potion's ingredient (rule 1 lifted)
    // task 138 (C): and a listed piece's leaf that is an event's drop, its event down (supply.ts billOf prices it by the market then)
    const down = l.gates.some((g) => g.kind === "event" && !world.events.some((e) => e.code === g.code)) && staged(l.via);
    const bid = bidCodes?.[l.code] && (down || l.via.some((k) => k.startsWith("ach:"))) ? bidCodes[l.code] : leafBid(l.code);
    const drink = l.kind === "mat" && l.via.some((k) => (drinkT(k)?.work as { code?: string } | undefined)?.code === l.code);
    mneeds.push({ key: l.key, code: l.code, units, label: l.parent.label, fit: l.parent.fit, any: l.parent.any, chain: l.parent.hours, via: l.via, ...(l.via.some(consK) ? { cons: true } : {}), ...(last ? { last } : {}), ...(gate ? { gate } : {}), ...(raw ? { raw } : {}), ...(bid ? { bid } : {}), ...(drink ? { drink } : {}) });
  }
  // task 124 (E): the stars' dust a listed piece's leaf the stage's `bids` lists — its fair ask bought at the line's max at most (star.ts)
  const sd = world.market ? starDust(world) : undefined;
  if (sd && sd.net >= 1) mneeds.push({ key: `star:${DUST}`, code: DUST, units: Math.ceil(sd.net - 1e-9), label: "the New Year's Star", fit: 0, any: 0, via: [`gear:${STAR}`], bid: stageBids(world)![DUST] });
  for (const code of world.market ? potionLeaves : []) { const bid = leafBid(code); if (bid && !mneeds.some((n) => n.code === code)) mneeds.push({ key: `bid:${code}`, code, units: bid.count!, label: "the potions' leaves", fit: 0, any: 0, via: [], bid }); }
  const offers = world.market ? marketOffers(world, name, mneeds) : [];
  // task 089 (A): the bids of the stage's listed codes (market.ts bidsOf) — a step of the market rule, after a purchase
  const bids = world.market ? bidsOf(world, name, mneeds, potionLeaves) : [];
  // task 100: the offers of the stage's listed codes (market.ts offersOf) — none of a code the decision's needs ask: their leaves' shortfall
  // and what their bills take from the bank (the virtual bank as supplyNeeds left it)
  const askedOf = (c: string): number => leaves.filter((l) => l.code === c).reduce((t, l) => t + l.short, 0) + (vbank.has(c) ? Math.max(0, available(c, world, name) + (world.bags?.[c] ?? 0) - vbank.get(c)!) : 0);
  // task 138 (C): an offer's ask — and what a piece that waits for an event's drop takes from the bank (it is open: its held units no sale's),
  // a src: leaf's short in units (its actions ÷ the drop's rate: 4 capes, not 48 kills)
  const offers0 = Object.keys(stageOf(world)?.offers ?? {}), waitVb = new Map(vbank);
  if (offers0.length) supplyNeeds(world, name, parents.filter((p) => p.waits?.length), srcInFlight, true, waitVb);
  const asked = new Map(offers0.map((c): [string, number] => [c, leaves.filter((l) => l.code === c).reduce((t, l) => t + (l.kind === "src" ? l.short / perOf(l.work) : l.short), 0) + (waitVb.has(c) ? Math.max(0, available(c, world, name) + (world.bags?.[c] ?? 0) - waitVb.get(c)!) : 0)]));
  const coinCand = coinCandFor(world, ch, last, (via) => flags(via), askedOf("tasks_coin")); // task 127 (A): the coins the needs ask kept
  // task 101: the drop codes this decision's needs ask (the same test) — kept; the tidy, the delete and the cut now, as above
  const dropAsked = new Map(dropping.map((c): [string, number] => [c, askedOf(c)]));
  // task 102 (A): and what a need of another character's decision asks that this one does not carry — the raid's way in (the brewer's),
  // the offerings (the alchemy holder's), the kit and a spawn's stock (a worker's, a capped fighter's) — its bills on the bank as this
  // one's; and the way in's leaves to the deadline (train.ts wayAhead: a trip behind its fare gathers them, B)
  if (dropping.length) {
    const keys = new Set(parents.map((p) => p.key));
    const extra = world.characters.filter((c) => c.name !== name && isOn(c.name, world)).flatMap((c) => [...(roleOf(c.name, world) === "worker" ? [...offeringParents(world, c.name), ...raidWayParents(world, c.name)] : []), ...raidKitParents(world, c.name), ...eventStockParents(world, c.name)])
      .filter((p) => !p.waits?.length && !keys.has(p.key) && !!keys.add(p.key));
    const vb = new Map<string, number>(), ls = extra.length ? supplyNeeds(world, name, extra, () => 0, true, vb) : [];
    const ahead = wayAhead(world).leaves;
    for (const c of dropping) {
      const theirs = ls.filter((l) => l.code === c).reduce((t, l) => t + l.short, 0) + (vb.has(c) ? Math.max(0, available(c, world, name) + (world.bags?.[c] ?? 0) - vb.get(c)!) : 0);
      dropAsked.set(c, Math.max(dropAsked.get(c)! + theirs, ahead.get(c) ?? 0));
    }
  }
  const dropAsks = ((a) => (a.length ? Object.fromEntries(a) : undefined))([...dropAsked].filter(([, n]) => n > 0));
  // task 108: any character's decision's ask, 125 (E): of the last day (World.dropAsks); and a leaf of a listed piece nobody has made yet
  const unmade = dropping.length ? unmadeLeaves(world) : new Set<string>();
  for (const c of dropping) dropAsked.set(c, Math.max(dropAsked.get(c)!, world.dropAsks?.[c] ?? 0, unmade.has(c) ? Infinity : 0));
  if (dropping.length && !pullNow) {
    const t = tidyStep(world, name, dropAsked) ?? deleteStep(world, name, dropAsked);
    if (t) return tidied(t, dropAsks);
    const c = cutStep(world, name);
    if (c) return cutR(c, dropAsks);
  }
  const sales = world.market ? offersOf(world, name, asked) : [];
  /** Task 027g (A.1): the monsters the other fighters' XP picks fight now — each with a road need's src: kill monster in its
   *  bonus (by its own source), as its own decision has it — what comes along with a pick (its drops) stays a fighter's. */
  let picks: Map<string, string> | undefined; // fighter → the monster of its XP pick now
  const picksNow = (): Map<string, string> => (picks ??= new Map(world.characters.filter((f) => f.name !== name && isOn(f.name, world) && roleOf(f.name, world) === "fighter" && f.level < cap).flatMap((f) => {
    const b = new Set(objMonsters), task = monstersTask(f);
    if (task) b.add(task);
    for (const l of leaves) if (l.kind === "src" && l.code !== "tasks_coin" && l.via.some((k) => road.has(k))) { const s = pickSource(l.code, f, world); if (s?.work.kind === "kill") b.add(s.work.monster); }
    const p = pickMonster(f, world, b);
    return p ? [[f.name, p.monster] as [string, string]] : [];
  })));
  const along = (monster: string): boolean => [...picksNow().values()].includes(monster);
  // task 030 (A, `pick`): the consumables of a fighter's XP pick of today rank with the weapons and armour (tier (1a))
  const gearFirst = cfg.gearFirst ?? GEAR_FIRST;
  if (worker && gearFirst === "pick") for (const n of consumableNeeds(world, name)) if (road.has(n.key) && picksNow().get(n.for[0]) === n.monster) gearSide.add(n.key);
  // task 146 (B): a dated parent — the raid's kit and way in, the day's offerings, a spawn's stock
  const datedK = (k: string): boolean => k.startsWith("offer:") || k.startsWith("stock:");
  // task 146 (A): a potion's leaf — of the raid's kit's, the farm's or a spawn's stock's potion, or its brew: the brews the fleet's held units of it
  // pay (the bank's and the bags' over its units a brew; the brew -Infinity), of the potion it bounds most where it serves several; `over`: in
  // each of them more than the fewest other leaf of the recipe pays, and no other parent asks it
  const potK = /^(?:farm:[^:]+|offer:kit:[^:]+|stock):(.+)$/;
  const brewOf = (code: string, via: string[]): { potion: string; n: number; over: boolean } | undefined => {
    const n = (g: { code: string; quantity: number }): number => ((h) => (h.bank + h.bags) / g.quantity)(heldOf(world, g.code));
    const each = [...new Set(via.map((k) => potK.exec(k)?.[1] ?? ""))].flatMap((potion) => {
      const r = item(potion)?.subtype === "potion" ? item(potion)!.craft : undefined, g = r?.items.find((x) => x.code === code);
      if (potion === code && r) return [{ potion, n: -Infinity, over: false }];
      if (!r || !g) return [];
      const mine = n(g), others = r.items.filter((x) => x !== g).map(n);
      return [{ potion, n: mine, over: others.length > 0 && mine > Math.min(...others) }];
    }).sort((x, y) => x.n - y.n);
    return each.length ? { ...each[0], over: each.every((x) => x.over) && via.every((k) => each.some((x) => potK.exec(k)?.[1] === x.potion)) } : undefined;
  };
  for (const s of [...leaves, ...aheadLeaves, ...nextLeaves]) try {
    const ah = aheadLeaves.has(s), nx = nextLeaves.has(s);
    // task 146 (B): a leaf of a dated parent (the kit's window, a spawn's stock) and of the farm's potions is dated work for the units that
    // parent is itself short of alone, under its label; past them (its own bill covered, the steps in flight on it) the farm's, its label
    const farmK = s.via.find((k) => k.startsWith("farm:")), split = !!farmK && datedK(s.parent.key) && !ah && !nx, rest = split && !((s.own ?? 0) > 1e-6);
    const via = rest ? s.via.filter((k) => !datedK(k)) : s.via, par = (rest && parents.find((p) => p.key === farmK)) || s.parent;
    const short = split && !rest ? s.own! : s.short;
    // task 013, settled point 1: an event-only material is the event interrupt's work, never a step
    if (blocked(s.key) || s.gates.some((g) => g.kind === "event")) { if (blocked(s.key)) cutOff(s.key, blockBy(s.key), s.parent); continue; }
    // task 078 (C): the gate's leaf — a listed piece's or a gating training's gather or smelt: a capped fighter's whose skill
    // allows it, then no worker's (it goes back to its lane)
    const gateLeaf = (staged(via) || via.some((k) => gateKeys.has(k))) && (s.kind === "src" || s.work.kind === "craft");
    // task 104 (B): a listed training's gather or smelt too — a capped fighter's beside its lane's holder (rule train-gather), never
    // taken from the holder: the workers' guard below reads gateLeaf alone
    const capLeaf = gateLeaf || (via.some((k) => k.startsWith("train:") && trainNamed(world, k.slice(6) as Lane)) && (s.kind === "src" || s.work.kind === "craft"));
    if (fighter && s.kind !== "src" && !(capped && capLeaf && capGather(s.work, ch))) { cutOff(s.key, CUTS.role, s.parent); continue; } // task 027: a fighter's supply is a src: kill
    const t: Target = { key: s.key, points: 0, work: s.work, left: short, gates: s.gates, filler: false };
    if (s.code === "tasks_coin") { // task 027d: coins are a fighter's work — its held task's kills
      // task 033 (A.2): a worker's where no fighter's held task is its XP pick (the fighter's own filter: its branch, below)
      const rides = (): boolean => [...picksNow()].some(([f, m]) => monstersTask(world.characters.find((c) => c.name === f)!) === m);
      const c = holder || (worker && !rides() && !cookHold && !cappedOn) ? coinCand(short, par, t, via) : undefined; // task 048 (B.3): a task's kills are a hunt; 077 (A): the capped fighters' work
      if (c) supply.push(c);
      continue;
    }
    let p: (Plan & { wear?: Record<string, string> }) | undefined, node = "", note = "", stocked = false;
    const tr = via.some((k) => k.startsWith("train:")); // task 029: a leaf of a craft's training
    if (s.kind === "src") {
      // task 012, settled point 7: the node (or monster) is this character's — the least net seconds an item
      const src = pickSource(s.code, ch, world);
      if (!src) continue;
      // task 027g (A.1): a road need's kill monster joins a fighter's pick bonus — within 25% of the pick's rate it is the pick
      if (holder && src.work.kind === "kill" && via.some((k) => road.has(k))) bonus.add(src.work.monster);
      // task 027 (pickSource admits at the floor); 027g (A.2): a worker hunts any src: kill it is admitted for, but what comes
      // along with a fighter's pick
      // task 029 (A.3): a training's kill is the fighters' while one is admitted (TRAIN_HUNT) — the workers are the crafters
      // task 077 (A): and a kill of a capped fighter's rules (a listed piece's, a tool's, a training's, an objective's) is its own
      const fl = flags(via), capK = tr || !!fl.staged || !!fl.tool || !!fl.obj || !!fl.kit; // task 084 (D): the kit's and a spawn's stock's
      const roleOut = fighter ? (src.work.kind !== "kill" && !(capped && capLeaf && capGather(src.work, ch)) ? CUTS.role : undefined)
        : worker && src.work.kind === "kill" ? (along(src.work.monster) ? CUTS.role : trainHunt && tr && fighterHunts(src.work.monster) ? CUTS.trainKill : capK && (fighterHunts(src.work.monster, true) || (cappedOn && stockPlans(world).get(src.work.monster)?.time != null)) ? CUTS.role : undefined) : undefined; // task 122 (A): a kill's belt is a capped fighter's, its belt short or not
      if (roleOut) { cutOff(s.key, roleOut, par); continue; }
      // task 128: a leaf behind a listed raid's keyed door (the lava fish, the flameche) spends one of its keys a trip — task 131 (D): none while
      // the keys held after it would not cover the next window's entry for every member (party.ts keyWants: the entry, not the ways back)
      const keyTrip = !!src.toll && keyWants(world).some((k) => (src.toll!.keys[k.key] ?? 0) > 0);
      if (keyTrip && keyWants(world).some((k) => (src.toll!.keys[k.key] ?? 0) > 0 && k.held - src.toll!.keys[k.key] < k.members)) { cutOff(s.key, CUTS.keys, par); continue; }
      if ((ah || nx) && src.work.kind !== "kill") continue; // task 093 (B); 105 (D): a kill ahead alone
      if (nx && src.toll?.gold) continue; // task 105 (D): no fare for a level ahead
      // task 093 (A): one hunter a drop at a stock's monster — the plan's hunter, while it is free (on, in no party, on no trip)
      const sm = capped && src.work.kind === "kill" ? src.work.monster : undefined, sp = sm ? stockPlans(world).get(sm) : undefined;
      // task 131: a belt's kill is the hunter's only while it hunts there — free on other work, any capped fighter takes it (said, not silent)
      if (sp && sp.hunter !== name && isOn(sp.hunter, world) && !world.current[sp.hunter]?.party && !world.away?.[sp.hunter] && (sp.time == null || (world.current[sp.hunter]?.work as { monster?: string } | undefined)?.monster === sm)) { cutOff(s.key, CUTS.hunter, par); continue; }
      stocked = !!sp && sp.hunter === name && !ah; // its stock brewed for it: the kill goes first in rule `kit`
      // task 122 (A): a kill's belt (the stage's `alone` names potions for a monster always up) — its step waits while the belt is short of
      // its next trip (task 131 (B): consumables.ts beltTrip; the hunter's why says so, below), and its hours are the fight's time: the potions'
      // chain is the brewer's, laid up (the hunter's; another capped fighter's while the hunter is in a party or on a trip)
      const belt = sp?.time != null ? eventStocks(world).filter((x) => !x.event && !!x.belt && x.monster === sm) : [];
      if (belt.some((x) => x.held.bank + x.held.bags + x.held.worn < beltTrip(world, x))) { cutOff(s.key, CUTS.belt, par); continue; }
      if (worker && gateLeaf && src.work.kind === "gather" && capGather(src.work)) { cutOff(s.key, CUTS.role, par); continue; } // task 078 (C)
      // task 048 (B.3): the cooking holder hunts nothing; (B.2): a listed piece's drop is the fastest worker's kill
      // task 073 (A): and the raid's kit's drop (the eggs) is one hunter's as a listed piece's
      if (worker && src.work.kind === "kill" && (cookHold || ((staged(via) || via.some((k) => k.startsWith("offer:kit:"))) && !atStage() && outrun(s.code)))) { cutOff(s.key, cookHold ? CUTS.stage : CUTS.role, par); continue; }
      if (fishOut(src.work)) { cutOff(s.key, CUTS.fishing, par); continue; } // task 061 (B): no fish leaf of a worker without the lane
      const items = short / perOf(s.work); // short is in actions of the static source (supplyNeeds)
      // task 102 (B): a leaf of the raid's way in behind a fare — the trip gathers what the way in asks to the deadline (train.ts
      // wayAhead, less what the bank and the bags hold of it), a bagful at most (chunk), not the two windows' shortfall
      const way = src.toll?.gold && src.work.kind === "gather" && via.some((k) => k.startsWith("offer:raid:")) ? wayAhead(world) : undefined;
      const ahead = way ? (way.leaves.get(s.code) ?? 0) - available(s.code, world, name) - (world.bags?.[s.code] ?? 0) : 0;
      const acts = Math.ceil(Math.max(items, ahead) * src.per - 1e-9);
      // task 131 (D): a key's trip is worth it — a bagful, or all the ask lacks of the leaf (the potions short × its recipe tree's units) and
      // a tenth of a bagful at least: never one for a handful
      const unitsOf = (c: string, d = 0): number => (c === s.code ? 1 : d > 6 ? 0 : ((r) => (r ? r.items.reduce((t, g) => t + g.quantity * unitsOf(g.code, d + 1), 0) / Math.max(1, r.quantity) : 0))(item(c)?.craft));
      if (keyTrip && acts < bagActions(ch, src.work) && (acts < bagActions(ch, src.work) / 10 || acts < par.demand.reduce((t, [c, q]) => t + Math.max(0, q - ((h) => h.bank + h.bags)(heldOf(world, c))) * unitsOf(c), 0) * src.per - 1e-9)) { cutOff(s.key, CUTS.keys, par); continue; }
      const c = chunk(src.work, belt.length ? sp!.time! + (src.toll ? fareShare(ch, src.work, bagFare(src.work, src, world), world) : 0) : src.sec, acts, world, src, ch, 1);
      // task 130 (A): a kill's belt is what its step drinks — its set solved on the bank's potions of the belt alone (a held potion costs its
      // chain in a solve: the bank's Small Health would win over the Fire Res laid up)
      const bc = belt.map((x) => x.code), bw = belt.length ? noStock(world, world.bank.filter((b) => item(b.code)?.type === "utility" && !bc.includes(b.code)).map((b) => b.code)) : world;
      const f = c && (belt.length ? fightPlanFor(world, beltCh(ch, bc)) : fightPlan)(c, 1, par.fit * boost(s.key), par.any * boost(s.key), acts, bw, belt.length > 0); // its worn and bagged others out too
      if (!f) continue;
      p = f;
      note = f.note + (ahead > items ? `; a bagful behind the fare: ${f.units} for the ${way!.windows} windows left` : "");
      const what = src.work.kind === "gather" ? resourceOf(src.work.resource)?.name ?? src.work.resource : monsterName(src.work.monster);
      node = `; ${what}: ${Math.round(src.xp)} ${src.lane} XP ${src.work.kind === "gather" ? "a gather" : "a kill"}${src.share >= 1 ? ", the lane's best" : src.share > 0 ? `, ${Math.round(100 * src.share)}% of the lane's best` : ""}${src.over ? ` (over ${src.over}: the XP share decided)` : ""}`;
    } else if (s.work.kind === "buy") {
      // a trade (hard leather for cowhide): the currency from the bank, a bagful at most
      const w = s.work;
      // task 133 (B): or on an open bank's side behind a paid way (the Sandwhisper Trader's keys: the island's boat), its toll the step's
      const spot = nearestSpot(placeOf(ch), "npc", w.npc, world) ?? (openSide(world, w.npc) ? nearestSpot(placeOf(ch), "npc", w.npc, world, name) : undefined);
      const n = Math.min(Math.ceil(short - 1e-9), feedable(s.code, world, name), Math.floor(ch.inventory_max_items / (w.price + 1)));
      // a sail for the boat's 2,000 gold buys a batch: TOLL_BATCH units at least, or all that is short
      if (spot && goldToll(spot.toll) && n >= (spot.toll ? Math.min(TOLL_BATCH, Math.ceil(short - 1e-9)) : 1)) p = { work: w, units: n, hours: (5 + stepSec(spot.place, placeOf(ch)) + (spot.toll?.sec ?? 0)) / 3600, place: spot.place, withdraw: { [w.currency]: n * w.price }, ...(spot.toll ? { toll: spot.toll } : {}) };
    } else {
      const r = item(s.code)?.craft;
      const spot = r && nearestSpot(placeOf(ch), "workshop", r.skill, world);
      if (!r || !spot || !mayCraft(r.skill as Lane, r.level, name, world) || (worker && gateLeaf && capGather(s.work))) continue; // task 078 (C)
      const q = Math.max(1, r.quantity);
      const runs = Math.min(Math.ceil(short / q - 1e-9), feedable(s.code, world, name), Math.floor(CHUNK_SEC / CRAFT_SEC));
      if (runs >= 1) p = { work: s.work, units: runs * q, hours: (runs * CRAFT_SEC + stepSec(spot.place, placeOf(ch), craftTrips(s.code, runs, world, ch))) / 3600, place: spot.place, withdraw: Object.fromEntries(recipeDemand(s.code, runs)) };
    }
    if (!p) continue;
    // task 146 (A): a potion's leaf paying more brews than the fewest other leaf of its recipe is gathered no further — the leaves rise together
    // (a fighter's kill, the capped fighters' rule `kit`, is not cut)
    const brew = brewOf(s.code, via);
    if (brew?.over && !(fighter && p.work.kind === "kill")) { cutOff(s.key, CUTS.brew, par); continue; }
    const unit = s.kind === "src" ? (p.work.kind === "kill" ? "kills" : "gathers") : "made";
    const why = `${itemName(s.code)}: ${fmt(short)} ${s.kind === "src" ? "actions" : ""} short for ${par.label} (+${par.points} pts, chain ~${fmt(par.hours)} h)${node}; ${p.units} ${unit} now (${fmt(p.hours)} h)${note}`;
    // task 013, settled point 9: the answer is prefixed once, where the chosen step's why is made ("supply: supply:")
    const pt = parts(`${itemName(s.code)}: ${fmt(short)}${s.kind === "src" ? " actions" : ""} short`, par.label, [`+${par.points} pts, chain ~${fmt(par.hours)} h`, node.slice(2), `${p.units} ${unit} now (${fmt(p.hours)} h)`], note);
    supply.push({ target: t, step: stepOf(t, p, "supply", par.fit * boost(s.key), why.replace("  ", " "), { parent: par.key }, pt), fit: par.fit * boost(s.key), any: par.any * boost(s.key), ...(ah ? { ahead: true } : nx ? { next: true } : flags(via)), ...(brew ? { brew: { potion: brew.potion, n: brew.n } } : {}), ...(stocked ? { stocked: true } : {}), ...(outside(p.work) ? { out: true } : {}), ...(tr ? { train: true } : {}) });
  } catch (e) { flaw(s.key, e); }
  // Task 012, settled point 8: a craft of a parent's chain gated at a level nobody that may craft it has — the level is
  // a candidate for this lane's role holders, carrying the parent's score (as a crafter's missing level for gear).
  for (const par of parents) for (const g of par.gated ?? []) {
    if (!Number.isFinite(g.hours) || !lanes.includes(g.lane) || (ownTrain.has(g.lane) && g.level <= target(g.lane))) continue;
    levelCand(g.lane, g.level, par.fit, par.any, (what, p) => `${g.lane} ${levelOf(ch, g.lane)} → ${g.level} for ${itemName(g.code)} in the chain of ${par.label} (+${par.points} pts, chain ~${fmt(par.hours)} h, of it the road ${fmt(g.hours)} h by ${g.who}); ${what}, ${p.units} now (${fmt(p.hours)} h)`, needs.has(par.key),
      (what) => ({ goal: `${g.lane} ${levelOf(ch, g.lane)} → ${g.level}`, for: par.label, because: [`for ${itemName(g.code)} in its chain: +${par.points} pts, chain ~${fmt(par.hours)} h, of it the road ${fmt(g.hours)} h by ${g.who}`, what] }), gearSide.has(par.key));
  }

  // Rule 3: per lane, the next gate behind which open achievements sit, and the bundle up to it (bundle.ts) — task 027g: after
  // the supply loop, whose road kills join the pick's bonus
  for (const lane of lanes) try {
    const b = bundleOf(lane, name, world);
    if (!b || !Number.isFinite(b.hGate)) continue; // section 2: no XP source up to the gate — no candidate
    const s = bundleScore(b, b.hGate, calH);
    const L = levelOf(ch, lane);
    const to = b.wall ?? b.next;
    // task 053 (B): the walls ahead with their sets asked — where the road ends once they are made
    const walls = lane === "combat" && b.wall ? wallsOf(ch, world) : [];
    const ahead = walls.map((w) => `${w.level}: ${wallText(w)}`).join("; ") + (walls.at(-1)?.monster ? (walls.at(-1)!.ends ? `; then it ends at ${walls.at(-1)!.ends}` : `; then to the gate (${fmt(walls.at(-1)!.H1)} h)`) : "");
    const road = (b.wall ? `its road ends at ${b.wall} (no XP source there; ${fmt(b.hGate)} h to the gate at the pace before it)` : `${fmt(b.hGate)} h to the gate`) + (walls.length ? `; the walls ahead, asked: ${ahead}` : "");
    // task 013: an event achievement behind the gate says by how many spawns of what, with how many members
    const evs = b.events.map((e) => `; ${e.code} behind it, by ${e.spawns} spawns of ${e.event}, about ${fmt(e.days)} days with ${e.members} ${e.members === 1 ? "member" : "members"}`).join("");
    levelCand(lane, to, s.fit, s.any, (what, p) => `${lane} ${L} → ${b.next}: +${s.points} pts behind it (${b.behind.map((x) => x.code).join(", ")}), ${road}${evs}; ${what}, ${p.units} now (${fmt(p.hours)} h)`, false,
      (what) => ({ goal: `${lane} ${L} → ${b.next}`, because: [`+${s.points} pts behind it (${b.behind.length} achievement${b.behind.length === 1 ? "" : "s"}), ${road}${evs}`, what] }));
  } catch (e) { flaw(`lvl:${lane}`, e); }

  // task 146 (A): at equal scores a potion's leaves by the brews their held units pay, the brew first
  const byScore = (k: "fit" | "any") => (a: Candidate, b: Candidate): number => b[k] - a[k] || (a.brew?.n ?? 0) - (b.brew?.n ?? 0) || (a.target.key < b.target.key ? -1 : a.target.key > b.target.key ? 1 : 0);
  const top = (pool: Candidate[], k: "fit" | "any"): Candidate | undefined => {
    const best = pool.filter((c) => c[k] > 0).sort(byScore(k))[0];
    return best && { ...best, step: { ...best.step, score: best[k], why: k === "any" ? `${best.step.why} (nothing fits the deadline: points per hour)` : best.step.why } };
  };
  // Task 015, settled point 5: no slot, nothing to tidy, no purchase — a step that would bring a new code is no candidate
  const stuck = bankStuck(world, name);
  const fresh = (c: Candidate): boolean => !stuck || !newCodes(c.step, world).length;
  const all = [...objectives, ...levels, ...supply].filter(fresh);
  const real = all.filter((c) => !c.out); // task 027: today's rule — a worker's inside its lanes
  if (stuck) fillers.splice(0, fillers.length, ...fillers.filter(fresh));
  const firsts = real.filter((c) => c.target.achievement && cfg.first.includes(c.target.achievement));
  // Task 011, settled point 1: filler that fits goes before a road that fits nothing (the road takes the fallback's hours)
  const realAny = real.some((c) => c.any > 0);
  const best = top(firsts, "fit") ?? top(firsts, "any") ?? top(real, "fit");
  const fill = best ? undefined : top(fillers, "fit");
  const late = best || fill ? undefined : top(real, "any");
  const fillAny = best || fill || late ? undefined : top(fillers, "any");
  const chosen = best ?? late;
  const today = (): Step => chosen ? { ...chosen.step, why: `${chosen.step.as}: ${chosen.step.why}` }
    : fill ? { ...fill.step, why: `filler (${realAny ? "nothing else fits the deadline" : "nothing else scores"}): ${fill.step.why}` }
    : fillAny ? { ...fillAny.step, why: `filler (nothing else scores): ${fillAny.step.why}` }
    : fallback(ch, world, last, worker ? lanes : undefined, true);
  const todayRule = (): Rule => chosen ? (firsts.some((c) => c.target.key === chosen.target.key) ? "first" : "today") : fill || fillAny ? "today" : "fallback";

  // Task 027: a worker's tiers before today's rule; a fighter's XP pick where nothing ranks
  const tier = (pool: Candidate[], label: string): Step | undefined => {
    const c = top(pool, "fit") ?? top(pool, "any");
    return c && { ...c.step, why: `worker, ${label}: ${c.step.as}: ${c.step.why}` };
  };
  const pick2 = (pool: Candidate[]): Candidate | undefined => top(pool, "fit") ?? top(pool, "any");
  /** Task 054 (B): what the piece a craft level gates is for — "the Goblin Wolfrider from 42 (First)", or a wall's work. */
  const gateWhy = (n: { for: string; work: string; monster?: string }): string => {
    if (!n.monster) return `${n.work} (${n.for})`;
    if (n.work.startsWith("the wall at ")) return `${n.work.split(":")[0]}: the ${monsterName(n.monster)} (${n.for})`;
    return `the ${monsterName(n.monster)} from ${world.characters.find((c) => c.name === n.for)?.level ?? "?"} (${n.for})`;
  };
  // task 027e (B.3): the gear craft ahead of the fighters — the tier they wear next: the highest fighter's combat level + 5,
  // down to a multiple of 5 (the gear's tiers), at least WORKER_CRAFT (task 029: train.ts craftTarget)
  const fighterTop = Math.max(0, ...world.characters.filter((c) => isOn(c.name, world) && roleOf(c.name, world) === "fighter").map((c) => c.level));
  const stage = stageOf(world);
  const ahead = (): Lane | undefined => lanes.find((l) => trainLanes(world).includes(l) && levelOf(ch, l) < target(l)); // task 043: alchemy the stage names too
  const craftTo = (): Step | undefined => {
    const lane = ahead(), craftLevel = lane ? target(lane) : 0;
    const key = `lvl:${lane}:${craftLevel}`;
    const p = lane && !blocked(key) ? planLevel(lane, ch, world, bonus) : undefined;
    if (!lane || !p) return undefined;
    const t: Target = targets.find((x) => x.key === key) ?? { key, points: 0, work: { kind: "level", lane, to: craftLevel }, left: 1, gates: [], filler: false };
    const s = stepOf(t, p, "level", 0, `worker, craft to ${craftLevel}: ${lane} ${levelOf(ch, lane)} → ${craftLevel}: ${p.what}, ${p.units} now (${fmt(p.hours)} h)`, {},
      parts(`${lane} ${levelOf(ch, lane)} → ${craftLevel}`, "the fighters' next tier", [stageCraft(world, lane) != null ? `the stage ${stage!.name}` : `the top fighter's combat ${fighterTop} + 5`, p.what, `${p.units} now (${fmt(p.hours)} h)`]));
    return !stuck || !newCodes(s, world).length ? s : undefined;
  };
  // task 031 (B.4): the kitchen's fishing and cooking to the next food tier (consumables.ts nextFoodTier), beside its gear craft
  // in tier (3) — today's scoring among them (each lane's best level candidate of rule 3, fit then points per hour; none
  // scores: the gear craft first, as before)
  const tier3 = (): Step | undefined => {
    const lane0 = ahead();
    const cands: { step: Step; lane: Lane }[] = [];
    const g = craftTo();
    if (g && lane0) cands.push({ step: g, lane: lane0 });
    const T = kitchen && lanes.includes("cooking") ? nextFoodTier(ch, lanes) : undefined;
    if (T != null) for (const lane of ["fishing", "cooking"] as Lane[]) {
      const key = `lvl:${lane}:${T}`;
      if (!lanes.includes(lane) || levelOf(ch, lane) >= T || blocked(key)) continue;
      const p = planLevel(lane, ch, world, bonus);
      if (!p) continue;
      const t: Target = targets.find((x) => x.key === key) ?? { key, points: 0, work: { kind: "level", lane, to: T }, left: 1, gates: [], filler: false };
      const s = stepOf(t, p, "level", 0, `worker, the kitchen to ${T}: ${lane} ${levelOf(ch, lane)} → ${T}: ${p.what}, ${p.units} now (${fmt(p.hours)} h)`, {},
        parts(`${lane} ${levelOf(ch, lane)} → ${T}`, "the kitchen's next food tier", [`fishing and cooking ${T}: a fish and its food open there`, p.what, `${p.units} now (${fmt(p.hours)} h)`]));
      if (!stuck || !newCodes(s, world).length) cands.push({ step: s, lane });
    }
    const score = (lane: Lane): [number, number] => levels.filter((c) => c.target.key.startsWith(`lvl:${lane}:`)).reduce(([f, a], c) => [Math.max(f, c.fit), Math.max(a, c.any)], [0, 0]);
    const ranked = cands.map((c, i) => ({ ...c, i, s: score(c.lane) })).sort((a, b) => b.s[0] - a.s[0] || b.s[1] - a.s[1] || a.i - b.i);
    return ranked[0]?.step;
  };
  // task 031 (B.3): the stock first — the bank's raw food that a hungry fighter would eat and this worker may cook, the most
  // healing first, a chunk at a time (consumables.ts stockCook)
  let cookAhead = false; // task 049 (B.1): the cook step below runs ahead of the fighters' burn, not behind a fight step
  const cookStep = (): Step | undefined => {
    const c = stockCook(world, name, blocked);
    cookAhead = !!c?.ahead;
    const r = c && item(c.code)?.craft;
    const spot = r && nearestSpot(placeOf(ch), "workshop", r.skill, world);
    const key = c && `mat:${c.code}`;
    if (!c || !r || !spot || !key || blocked(key)) return undefined;
    const n = c.runs * Math.max(1, r.quantity);
    const t: Target = { key, points: 0, work: { kind: "craft", code: c.code }, left: n, gates: [], filler: false };
    const p: Plan = { work: t.work, units: n, hours: (c.runs * CRAFT_SEC + stepSec(spot.place, placeOf(ch), craftTrips(c.code, c.runs, world, ch))) / 3600, place: spot.place, withdraw: Object.fromEntries(recipeDemand(c.code, c.runs)) };
    // no parent: it serves the fighters' running steps, not a need's demand (a chunk, whatever the horizon)
    // task 048 (C.2): ahead — the bank's cooked food under the fighters' burn — or behind, a fight step sent short; task 090 (B): ahead,
    // "the kitchen: <food> ×n from the bank's raw — the fighters' burn of a day …"
    const why = c.ahead ?? (c.own ? `${c.for.length > 1 ? "their" : "its"} own food (its lone kills' drops, its purchases): not the fighters' day` : "their fight steps rest or take too little food"); // task 108 (D)
    const s = stepOf(t, p, "supply", 0, c.ahead ? `the kitchen: ${itemName(c.code)} ×${n} from the bank's raw — ${c.ahead}; ${n} made now (${fmt(p.hours)} h)` : `${itemName(c.code)} ×${n} from the bank's raw for ${c.for.join(", ")}: ${why}; ${n} made now (${fmt(p.hours)} h)`, {},
      parts(`${itemName(c.code)} ×${n}`, c.for.join(", "), [`the bank's raw food first: ${why}`, `${n} made now (${fmt(p.hours)} h)`]));
    return !stuck || !newCodes(s, world).length ? { ...s, why: `worker, the stock first: supply: ${s.why}` } : undefined;
  };
  // task 048 (B.3), 061 (B): the cooking holder's fishing lane, as a miner mines — to the stage's level on the node that gives it
  // the most fishing XP an hour (pickNode), a chunk a step, whatever the kitchen's stock holds; the fish is banked, the cook cooks it
  const fishStep = (): Step | undefined => {
    const to = stageFish!, key = `lvl:fishing:${to}`;
    const p = blocked(key) ? undefined : planLevel("fishing", ch, world, bonus);
    if (!p) return undefined;
    const L = levelOf(ch, "fishing");
    const t: Target = targets.find((x) => x.key === key) ?? { key, points: 0, work: { kind: "level", lane: "fishing", to }, left: 1, gates: [], filler: false };
    const s = stepOf(t, p, "level", 0, `worker, the fishing lane: fishing ${L} → ${to} (the stage's), the fish banked for the cook: ${p.what}, ${p.units} now (${fmt(p.hours)} h)`, {},
      parts(`fishing ${L} → ${to}`, "the fishing lane", [`the stage's fishing ${to}: the fish banked for the cook`, p.what, `${p.units} now (${fmt(p.hours)} h)`]));
    return !stuck || !newCodes(s, world).length ? s : undefined;
  };
  // task 032: the market's best purchase (its parent's score) — [deposit-all, the purchase at the exchange, deposit-all]
  const buyStep = (): Step | undefined => {
    // a leaf whose every parent is a piece bought itself is not bought: the piece is
    const pieces = new Set(offers.filter((x) => x.rule === 0 && x.key.startsWith("gear:")).map((x) => x.key));
    // task 084 (A): the best hours saved a gold first (the purse served them in that order), then the parent's score
    const o = offers.filter((x) => x.rule === 0 && x.place && !blocked(`buy:${x.code}`) && !(x.via?.length && x.via.every((k) => pieces.has(k)))).sort((a, b) => worth(b) - worth(a) || (b.gate ?? 0) - (a.gate ?? 0) || b.fit - a.fit || b.any - a.any || (a.key < b.key ? -1 : 1))[0];
    if (!o) return undefined;
    const t: Target = { key: `buy:${o.code}`, points: 0, work: { kind: "buy", code: o.code, npc: "grand_exchange", currency: "gold", price: o.ask, order: o.order.id, ...(o.ref ? { ref: o.ref.price } : {}), ...(o.raid ? { raid: true as const } : {}) }, left: o.units, gates: [], filler: false }; // spends: a wearable on the exchange, a material on the exchange, a stage's buy, a potion on the exchange
    const p: Plan = { work: t.work, units: o.units, hours: (stepSec(o.place, placeOf(ch)) + 5) / 3600, place: o.place, withdraw: { gold: o.gold } };
    const s = stepOf(t, p, "supply", o.fit > 0 ? o.fit : o.any, `${o.why}; for ${o.label}`, { parent: o.key }, parts(`${itemName(o.code)} ×${o.units}`, o.label, [o.why]));
    return !stuck || !newCodes(s, world).length ? s : undefined;
  };
  // task 089 (A.6): a bid — placed, raised or taken back — by the nearest worker that is on and in no party (a fighter only while no
  // worker is on: its caller's), [deposit-all, the order at the exchange, deposit-all]
  const bidStep = (): Step | undefined => {
    const free = world.characters.filter((c) => !world.away?.[c.name] && !world.current[c.name]?.party).map((c) => c.name);
    if (worker && buyer(world, free)?.name !== name) return undefined;
    const b = bids.find((x) => x.act && !blocked(`bid:${x.code}`)), spot = b && nearestSpot(placeOf(ch), "grand_exchange", "grand_exchange", world);
    if (!b || !spot) return undefined;
    const place = b.act !== "cancel";
    const t: Target = { key: `bid:${b.code}`, points: 0, work: { kind: "buy", code: b.code, npc: "grand_exchange", currency: "gold", price: place ? b.price : 0, max: b.max, bid: true, ...(b.cancel ? { cancel: b.cancel } : {}) }, left: b.units, gates: [], filler: false }; // spends: a wearable's bid, a material's bid
    const p: Plan = { work: t.work, units: Math.max(1, b.units), hours: (stepSec(spot.place, placeOf(ch)) + 5) / 3600, place: spot.place, withdraw: place ? { gold: b.gold } : {} };
    const s = stepOf(t, p, "supply", 0, place ? `${b.why}; for ${b.for}` : b.why, {}, parts(`${itemName(b.code)}: a bid`, b.for, [b.why]));
    return !stuck || !newCodes(s, world).length ? s : undefined;
  };
  // task 100: an offer — into others' buy orders, then one sell order — by the nearest worker that is on and in no party (a fighter only
  // while no worker is on: its caller's), [deposit-all, the sale at the exchange, deposit-all]; the units reserved as the step's
  const offerStep = (): Step | undefined => {
    const free = world.characters.filter((c) => !world.away?.[c.name] && !world.current[c.name]?.party).map((c) => c.name);
    if (worker && buyer(world, free)?.name !== name) return undefined;
    const o = sales.find((x) => x.act && !blocked(`offer:${x.code}`)), spot = o && nearestSpot(placeOf(ch), "grand_exchange", "grand_exchange", world);
    if (!o || !spot) return undefined;
    // task 102 (D): a stale order of ours taken back first — its units come back to the bag; the bank's part reserved
    const t: Target = { key: `offer:${o.code}`, points: 0, work: { kind: "sell", code: o.code, npc: "grand_exchange", min: o.min, price: o.price, ...(o.ref != null ? { ref: o.ref } : {}), ...(o.cancel ? { cancel: o.cancel.id, under: o.cancel.price } : {}) }, left: o.units, gates: [], filler: false };
    const banked = o.units - (o.cancel?.units ?? 0);
    const p: Plan = { work: t.work, units: o.units, hours: (stepSec(spot.place, placeOf(ch)) + (o.cancel ? stepSec(spot.place) + 10 : 5)) / 3600, place: spot.place, ...(banked > 0 ? { withdraw: { [o.code]: banked } } : {}) };
    const s = stepOf(t, p, "supply", 0, o.why, {}, parts(`${itemName(o.code)}: an offer`, "the stage's offers", [o.why]));
    return !stuck || !newCodes(s, world).length ? s : undefined;
  };
  // task 124 (B): the New Year's Star — the bank's dust traded for fragments as it comes, six banked the star (star.ts starTrip), by the
  // nearest free worker: not on the island, not a live spawn's only member; another whose running step is its free hours' (it takes this
  // rule at its next decision) and stands nearer the Archaeologist takes it; one such step at a time in the fleet
  const starStep = (): Step | undefined => {
    const t = worker && !stayOf(world, name) && !onlyMembers(world).has(name) ? starTrip(world, ch) : undefined;
    const spot = t && nearestSpot(placeOf(ch), "npc", t.work.npc, world);
    if (!t || !spot || blocked(`star:${t.work.code}`) || Object.entries(world.current).some(([n, s]) => n !== name && s?.target.startsWith("star:"))) return undefined;
    const sec = (c: Character): number => nearestSpot(placeOf(c), "npc", t.work.npc, world)?.sec ?? Infinity;
    if (world.characters.some((c) => c.name !== name && isOn(c.name, world) && roleOf(c.name, world) === "worker" && !world.away?.[c.name] && !stayOf(world, c.name)
      && !!world.current[c.name]?.reason && STAR_FREE.has(world.current[c.name]!.reason!.rule) && (sec(c) < spot.sec || (sec(c) === spot.sec && c.name < name)))) return undefined;
    const tg: Target = { key: `star:${t.work.code}`, points: 0, work: t.work, left: t.units, gates: [], filler: false };
    const p: Plan = { work: t.work, units: t.units, hours: (stepSec(spot.place, placeOf(ch)) + 5) / 3600, place: spot.place, withdraw: t.withdraw };
    const s = stepOf(tg, p, "supply", 0, t.why, {}, parts(`${itemName(t.work.code)} ×${t.units}`, "the New Year's Star", [t.why]));
    return !stuck || !newCodes(s, world).length ? s : undefined;
  };
  const xpPick = (): Step | undefined => {
    // the combat level's candidate: the same pick — task 038: a fresh one (no slot, nothing to tidy: no new code), as every tier
    const c = levels.find((x) => x.target.key.startsWith("lvl:combat:") && fresh(x));
    const goal = `combat ${levelOf(ch, "combat")} → ${Number.isFinite(cap) ? cap : levelOf(ch, "combat") + 1}`; // 027e: a fighter's level is a goal in itself
    if (c) return { ...c.step, why: `the XP pick: ${c.step.why}`, ...(c.step.reason ? { reason: { ...c.step.reason, goal, for: name } } : {}) };
    const L = levelOf(ch, "combat"), key = `lvl:combat:${L + 1}`;
    if (blocked(key)) return undefined;
    let p0 = planLevel("combat", ch, world, bonus);
    let p = p0 && fightPlan(p0, 1, 0, 0, Infinity);
    if (p0 && !p) p = (p0 = planLevel("combat", ch, gearWorld(world), bonus)) && fightPlan(p0, 1, 0, 0, Infinity);
    if (!p0 || !p) return undefined;
    const t: Target = { key, points: 0, work: { kind: "level", lane: "combat", to: L + 1 }, left: 1, gates: [], filler: false };
    const s = stepOf(t, p, "level", 0, `the XP pick: combat ${L}: ${p0.what}, ${p.units} now (${fmt(p.hours)} h)${p.note}`, {}, parts(goal, name, [p0.what, `${p.units} now (${fmt(p.hours)} h)`], p.note));
    return !stuck || !newCodes(s, world).length ? s : undefined;
  };
  // Task 029 (A.4): its gear craft's train step is a need of the first tier while the craft is under the target — first when
  // the bank covers a batch (the crafts alone), else after the tier's other needs (what the bank lacks it sources itself);
  // task 039b (A.2): a fighter that holds the craft takes only a batch the bank covers (its step `bank`: never sourced)
  const trainCands = (): Candidate[] => {
    const trainC: Candidate[] = [];
    for (const par of trains) {
      const lane = par.key.slice(6) as Lane, key = `lvl:${lane}:${target(lane)}`;
      if (lanes.includes(lane) && blocked(key)) cutOff(key, blockBy(key), par);
      const p = lanes.includes(lane) && !blocked(key) ? planLevel(lane, ch, world, bonus) : undefined;
      if (!p) continue;
      const t: Target = targets.find((x) => x.key === key) ?? { key, points: 0, work: { kind: "level", lane, to: target(lane) }, left: 1, gates: [], filler: false };
      const what = lane === "alchemy" ? "the stage's alchemy, brewed in bulk" : "the fighters' next tier"; // task 043 (B)
      const c: Candidate = {
        target: t, fit: par.fit, any: par.any, need: true, ...(p.covered ? { covered: true } : {}),
        step: stepOf(t, p, "level", par.fit, `${lane} ${levelOf(ch, lane)} → ${target(lane)} for ${what} (+${par.points} pts behind it): ${p.what}, ${p.units} now (${fmt(p.hours)} h)`, {},
          parts(`${lane} ${levelOf(ch, lane)} → ${target(lane)}`, what, [`+${par.points} pts behind it`, p.what, `${p.units} now (${fmt(p.hours)} h)`])),
      };
      if (fresh(c)) trainC.push(c);
    }
    return trainC;
  };
  // task 039c (A.1, B): the party's step — this member's share of a party's choice (party.ts partyChoice, raidChoice); task 132
  // (B): a fighter's, or a worker's that leads a raid's party of workers alone
  const partyStep = (pc: PartyChoice | undefined): Step | undefined => {
    if (!pc || pc.waits) return undefined; // task 070: a party waiting for its runes or keys is said in the why (below)
    const me = pc.members.find((m) => m.name === name)!, others = pc.members.filter((m) => m !== me).map((m) => m.name);
    const hours = (pc.kills * pc.cycle) / 3600;
    const t: Target = targets.find((x) => x.key === pc.target) ?? { key: pc.target, points: 0, work: { kind: "kill", monster: pc.boss }, left: pc.kills, gates: [], filler: false };
    // task 107 (C): at the farm a third of the list says so, a capped member gains none
    const rates = pc.members.map((m) => `${m.name} ${Math.round(m.rate * 3600)} (${(pc.farm ? thirdsOf(world).includes(m.name) : m.name === thirdOf(world)) ? "the third" : pc.farm ? "at the cap" : `its pick ${Math.round(m.own * 3600)}`})`).join(", ");
    const verdict = `wins ${Math.round(pc.plan.p * 100)}% of fights, ${Math.round(pc.plan.turns)} turns, ${Math.round(pc.cycle)} s a win`;
    // task 071 (B, C): a raid's why — its window, p, the damage and the XP a fight, the fights an hour, each member's take; task 075
    // (A): where its plan came from
    const rd = pc.raid, hm = (t: number): string => new Date(t).toISOString().slice(11, 16) + "Z";
    const raidWhy = rd && `the raid: ${rd.code.replace(/_/g, " ")} (${monsterName(pc.boss)}) with ${others.join(" and ")} (${pc.members[0].name} leads; wins ${Math.round(pc.plan.p * 100)}% of fights${pc.plan.from ? ` (${pc.plan.from})` : ""}, ${Math.round(pc.plan.dmg).toLocaleString("en-US")} damage a won fight, ${(3600 / pc.cycle).toFixed(1)} fights an hour), ${rd.open ? `open until ${hm(rd.ends)}${rd.left != null ? `, ${rd.left.toLocaleString("en-US")} of ${(rd.total ?? 0).toLocaleString("en-US")} left` : ""}` : `opens ${hm(rd.opens)}: on its tile ahead`}, ${pc.kills} fights now (${fmt(hours)} h)${rd.rides ? ` — ${rd.rides}` : ""}, ${potsWhy(world, pc.plan)}${kitWhy(world, rd.code)}; XP a fight at the party's level ${pc.avg}: ${pc.members.map((m) => `${m.name} ${Math.round(m.xp)}`).join(", ")}`;
    const s = stepOf(t, { work: { kind: "kill", monster: pc.boss }, units: pc.kills, hours, place: me.place, withdraw: me.withdraw, toll: me.toll }, "objective", t.points > 0 ? pts(t.achievement ?? "", t.points) / Math.max(hours, 1e-6) : 0,
      raidWhy ?? `${pc.first ? "the party's first kill" : pc.farm ? `the farm${pc.farm.drop ? " (a listed drop open)" : ""}` : "the party, the boss every member's pick"}: ${monsterName(pc.boss)} with ${others.join(" and ")} (${pc.members[0].name} leads; ${verdict}${pc.farm?.held ? `; ${pc.farm.held}` : ""}), ${pc.kills} now (${fmt(hours)} h), ${potsWhy(world, pc.plan)}; XP an hour at the party's level ${pc.avg}: ${rates}`,
      { wear: me.wear }, parts(`${monsterName(pc.boss)} ×${pc.kills}`, pc.members.map((m) => m.name).join(", "), rd ? [`the raid ${rd.code} ${rd.open ? "is open" : "opens"}`, `wins ${Math.round(pc.plan.p * 100)}% of fights, ${Math.round(pc.plan.dmg)} damage a won fight`] : [pc.first ? "the first kill a listed achievement asks" : pc.farm ? "the farm: the thirds' XP, a listed drop" : "the boss is every member's XP pick", verdict, `XP an hour: ${rates}`]));
    // task 071: its take is its share as the party wrote it — the toll in it once (stepOf adds the toll to a withdraw again)
    return { ...s, withdraw: me.withdraw, party: { key: s.key, boss: pc.boss, leader: pc.members[0].name, avg: pc.avg, p: pc.plan.p, turns: pc.plan.turns, members: pc.members.map((m) => { const use = pc.plan.members.find((x) => x.name === m.name)?.use ?? {}, u = Object.fromEntries(Object.entries(use).filter(([, q]) => q > 0).map(([c, q]) => [c, Math.round(q * 100) / 100])); return { name: m.name, wear: m.wear, withdraw: m.withdraw, ...(m.toll ? { toll: m.toll } : {}), ...(Object.keys(u).length ? { use: u } : {}) }; }), ...(rd ? { raid: { code: rd.code, opens: rd.opens, ends: rd.ends, gold: ((p) => (Number.isFinite(p) ? p : Number.MAX_SAFE_INTEGER))(raidPurse(world)), ...(budgetOf(world)?.reserve != null ? { floor: goldFloor(world) } : {}) } } : {}), ...(pc.farm ? { farm: true as const } : {}) } };
  };
  let step: Step, rule: Rule, waits: string | undefined;
  if (worker) {
    // task 061 (B): the cooking holder below the stage's fishing shares its hours between its lanes under the stage's numbers —
    // its fishing and each of its trainings (the gearcrafting train step, the stage's alchemy: its batch and its plants) — a
    // turn each by the chunk of the World's clock; a lane with no step passes its turn to the next. The other lanes' steps are
    // no candidates of that turn. shortcut: turns by the clock, not by hours run — a better-ranked step of no lane (a piece's
    // leaf) can take a lane's turn; count hours per lane if one stands still for a model day
    const fished = cookHold ? fishStep() : undefined;
    const shareOf = (c: Candidate): Lane | undefined => { const l = (c.target.key.startsWith("lvl:") ? c.target.key.split(":")[1] : /^train:(.+)$/.exec(c.step.parent ?? "")?.[1]) as Lane | undefined; return l && ownTrain.has(l) ? l : undefined; };
    const shared: Lane[] = cookHold ? ["fishing", ...[...ownTrain].sort()] : [];
    const trainAll = trainCands();
    const has = (l: Lane): boolean => (l === "fishing" ? !!fished : [...trainAll, ...all.filter((c) => c.need || c.gate)].some((c) => shareOf(c) === l));
    const at = Math.floor(world.now / (CHUNK_SEC * 1000));
    const turn = shared.map((_, i) => shared[(at + i) % shared.length]).find(has);
    const mine = (c: Candidate): boolean => !turn || !shareOf(c) || shareOf(c) === turn;
    const trainC = trainAll.filter(mine), pool = all.filter(mine);
    // task 094 (A): or one whose step the bank feeds whole and that ends its achievement now (the two Diamonds of the banked stones:
    // achHours prices every stone from the field, 522 h for two crafts of a minute)
    const wholeNow = (c: Candidate): boolean => (c.step.work.kind === "craft" || c.step.work.kind === "buy") && !c.step.sources?.length && c.step.units >= c.target.left - inFlight(c.target.key) && targets.filter((t) => t.achievement === c.target.achievement).length === 1;
    // task 117 (B): the window — the stage's `short`, else WORKER_SHORT_H
    const shortH = stage?.short ?? WORKER_SHORT_H, listedAch = new Set(stage?.achievements ?? []);
    const short0 = objectives.filter((c) => fresh(c) && (achHours(c.target.achievement!, name, world) <= shortH || wholeNow(c)));
    // task 117 (C): beside them a listed objective's own craft the bank feeds now for a run at least — on what the needs of this decision
    // leave of the bank (their bills on it, supplyNeeds' virtual bank) — for the runs it covers, a chunk a step; nothing is sourced for it
    let needVb: Map<string, number> | undefined;
    const needLeft = (code: string): number => {
      if (!needVb) supplyNeeds(world, name, parents.filter((p) => needs.has(p.key) && !p.waits?.length), srcInFlight, true, (needVb = new Map()));
      return needVb.has(code) ? needVb.get(code)! : available(code, world, name) + (world.bags?.[code] ?? 0);
    };
    const partC = objectives.flatMap((c): Candidate[] => {
      const w = c.step.work, r = w.kind === "craft" ? item(w.code)?.craft : undefined;
      if (!r || w.kind !== "craft" || !listedAch.has(c.target.achievement!) || !fresh(c) || short0.some((x) => x.target.key === c.target.key)) return [];
      const left = c.target.left - inFlight(c.target.key), feeds = Math.min(left, Math.min(...r.items.map((g) => Math.floor(needLeft(g.code) / g.quantity + 1e-9))) * Math.max(1, r.quantity));
      const p = feeds >= 1 ? planMake(w, c.target.inputs ?? [], ch, world, feeds, false) : undefined;
      if (!p || p.sources?.length) return [];
      const ach = achievementOf(c.target.achievement!)?.name ?? c.target.achievement!, h = achHours(c.target.achievement!, name, world);
      const what = `${ach}: ${feeds} of ${left} ${itemName(w.code)} from the bank now`;
      const cand: Candidate = { ...c, step: stepOf(c.target, p, "objective", c.fit, `${what}, +${c.target.points} pts in ~${fmt(h)} h; ${p.units} now (${fmt(p.hours)} h)`, {}, parts(what, undefined, [`+${c.target.points} pts in ~${fmt(h)} h`, `${p.units} now (${fmt(p.hours)} h)`])) };
      return fresh(cand) ? [cand] : [];
    });
    const short = [...short0, ...partC];
    const buy = buyStep() ?? bidStep() ?? offerStep(); // task 032: a need bought on the Grand Exchange, before all else; 089 (A): then a bid; 100: an offer
    // task 031 (B.3): the stock's cook step first; task 061: no gather or kill for the fighters' food — the cook cooks what the
    // bank and the fishing lane bring; task 090 (B): the cook ahead (a day of the fighters' burn) after the worker's dated work — the
    // day's offerings, the raid's kit and way in, a spawn's stock (offerC below, as the order has it with no cook)
    // task 045 (C.2): the day's alchemy offerings (the alchemy holder's) first of them — no score, by its key: the round is today's
    const offerOnly = (c: Candidate): boolean => !!c.offer && !(c.any > 0);
    const brewer = eventStocks(world).some((x) => x.brewer === name);
    const dated = all.some(offerOnly) || (brewer && all.some((c) => c.kit && !c.offer && !(c.step.work.kind === "kill")));
    const cook0 = !kitchen ? undefined : cookStep(), held = !!cook0 && cookAhead && dated, cook = held ? undefined : cook0;
    const star = cook || dated ? undefined : starStep(); // task 124 (B): after the kitchen, behind its dated work (the belts among it)
    const byKey = (a: Candidate, b: Candidate): number => (a.target.key < b.target.key ? -1 : 1);
    // task 146 (A): a potion's leaves by the brews their held units pay, the fewest first (the brew first); the farm's: a brew the bank pays
    // first (as by key), then the potion whose stock pays the fewest wins
    const byBrew = (a: Candidate, b: Candidate): number => (a.brew?.n ?? 0) - (b.brew?.n ?? 0) || byKey(a, b);
    const wins = new Map(farmPotions(world).map((k) => [k.code, k.wins])), winsOf = (c: Candidate): number => (c.brew && wins.get(c.brew.potion)) || 0;
    const brewed = (c: Candidate): number => Number(c.brew?.n !== -Infinity);
    const byFarm = (a: Candidate, b: Candidate): number => brewed(a) - brewed(b) || winsOf(a) - winsOf(b) || byBrew(a, b);
    // task 054 (B): the craft level an asked piece waits on ranks as the piece — after the kitchen's stock rule, before the other
    // trainings and gathering targets: the holder's batch from the bank, else the training's materials (any worker that can),
    // else the holder's own train step (it sources the rest itself)
    // task 087 (C): with the stage's gateOrder a later gate's leaf waits while the first still under its gate has one here
    const gateL0 = pool.filter((c) => c.gate), gateTopW = stage?.gateOrder ? Math.max(0, ...gateL0.map((c) => c.gate!)) : 0;
    const gateT = trainC.filter((c) => gated.has(c.target.key.split(":")[1] as Lane)), gateL = gateL0.filter((c) => c.gate! >= gateTopW);
    const gc = cook || held ? undefined : pick2(gateT.filter((c) => c.covered)) ?? pick2(gateL) ?? pick2(gateT);
    const gl = gc && (gc.target.key.startsWith("lvl:") ? gc.target.key.split(":")[1] as Lane : [...gated.keys()].find((l) => gc.step.parent === `train:${l}`) ?? [...gated.keys()][0]);
    const gw = gl && gated.get(gl);
    const gfor = gw && [...gw.all].sort((a, b) => b.n.fit - a.n.fit || b.n.any - a.n.any || (a.code < b.code ? -1 : 1)).map((x) => `the ${itemName(x.code)}: ${gateWhy(x.n)}`).join("; ");
    const gate = gc && gw && { ...gc.step, why: `worker, ${gl} ${gw.at} → ${gw.level} for ${gfor}: ${gc.step.as}: ${gc.step.why}` };
    // task 049 (B.1): a piece of its craft whose materials are banked (a gear: craft the bank feeds) before the cook ahead — it is
    // minutes; today's scoring among them, a piece with no score by its key; task 055 (B): a listed piece the bank feeds, right
    // after the cook — a made piece waits for nothing
    const pieceC = all.filter((c) => c.target.key.startsWith("gear:") && c.step.work.kind === "craft" && (c.staged || (cook0 && cookAhead)));
    const cookFirst = cook && !cookAhead ? cook : undefined; // the cook behind a resting fighter goes before such a piece
    const pc = top(pieceC, "fit") ?? top(pieceC, "any") ?? pieceC.sort((a, b) => (a.target.key < b.target.key ? -1 : 1))[0];
    const piece = pc && { ...pc.step, why: `worker, a piece first (the bank holds its materials): ${pc.step.as}: ${pc.step.why}` };
    // task 044 (A.2): a bag beside them (Alex, 11-28: a satchel for all) — no points behind it: after the scored ones, by its key
    // (a bag's leaf another parent scores stays in that parent's tier)
    const bagOnly = (c: Candidate): boolean => !!c.bag && !(c.any > 0);
    const stagedOnly = (c: Candidate): boolean => !!c.staged && !(c.any > 0);
    // task 046 (B.1, B.2): a lane holder's tool — its craft and every leaf of its chain — after the cook step, before the
    // stage's pieces; a tool whose bill the bank covers is crafted first (the weaponcrafter's next step), today's scoring else
    const toolC = all.filter((c) => c.tool), made = toolC.filter((c) => c.target.key.startsWith("gear:"));
    const tool = cook || held || gate ? undefined : tier(made, "a tool") ?? tier(toolC, "a tool");
    // task 048 (B.3): the cooking holder's pieces are its craft's from banked materials (a craft step: the bank feeds it), and
    // below the stage's fishing its fishing lane goes before them (task 061, B)
    // task 138 (B): a leaf of the stage's `make` alone waits while this worker has a leaf of the kit or a spawn's stock (rule `need`'s)
    // task 140 (A): one a rule of this worker takes — inside its lanes, or a need's or the farm's (rules `need`, `farm-kit`: any lane); a scored
    // kit leaf outside them (the Sun's Sunflower for a woodcutter) is nobody's here
    const kitHere = all.some((c) => !!c.kit && (!c.out || !!c.need || !!c.farm));
    const fedC = all.filter((c) => ((c.staged && (!cookHold || c.step.work.kind === "craft")) || bagOnly(c)) && !(c.make && kitHere && stagedOnly(c)));
    // task 087 (A): a spawn's stock is dated as the raid's kit — its brewer brews it and gathers its plants after the kit, before its
    // fishing lane (rule `need` never came under the cooking holder's fishing: the stocks of 12-04/05 were never brewed)
    const stockC = !brewer || cook || gate || tool || all.some(offerOnly) ? undefined : pick2(all.filter((c) => c.kit && !c.offer && !(c.step.work.kind === "kill")));
    const offerC = all.filter(offerOnly).sort(byBrew)[0] ?? stockC;
    const fish = cook || gate || tool || offerC || (turn && turn !== "fishing") ? undefined : fished;
    // task 048 (A.4): a listed piece no work asks (gear.ts (f): no points) after the scored ones, by its key, as a bag's
    // task 138 (B): a leaf of the stage's `make` alone after the dated work, ahead of the scored ones, by key
    const fc = cook || gate || tool || fish ? undefined : offerC ?? fedC.filter((c) => c.make && stagedOnly(c)).sort(byKey)[0] ?? top(fedC, "fit") ?? top(fedC, "any") ?? fedC.filter((c) => bagOnly(c) || stagedOnly(c)).sort(byKey)[0];
    const feed = fish ?? (fc && { ...fc.step, why: `worker, ${bagOnly(fc) ? "a bag" : fc === stockC ? (eventStocks(world).some((x) => !x.event && !!x.belt && fc.step.parent === `stock:${x.code}`) ? "a kill's belt" : eventStocks(world).some((x) => !x.event && fc.step.parent === `stock:${x.code}`) ? "a kill's stock" : eventStocks(world).some((x) => !!x.belt && fc.step.parent === `stock:${x.code}`) ? "a spawn's belt" : "a spawn's stock") : offerOnly(fc) ? (fc.step.parent?.startsWith("offer:raid:") ? "the raid's way in" : fc.step.parent?.startsWith("offer:kit:") ? "the raid's kit" : "the day's offerings") : "a piece of the stage's set"}: ${fc.step.as}: ${fc.step.why}` });
    const batch = cook || gate || tool || feed ? undefined : tier(trainC.filter((c) => c.covered), "a batch from the bank");
    // task 117 (B): a listed objective whose achievement ends within the window — after a batch from the bank, before the needs
    const sh = batch || cook || gate || tool || feed ? undefined : tier(short, `done within ${shortH} h${stage?.short != null ? " (the stage's short)" : ""}`);
    // task 030 (A): GEAR_FIRST on — (1a) weapons and armour, its own train step last; (1b) the rest only when (1a) has none
    const needC = pool.filter((c) => c.need), off = gearFirst === "off";
    const need = batch || cook || gate || tool || feed || sh ? undefined : tier(off ? needC : needC.filter((c) => c.gear), "a need") ?? tier(trainC, "a need");
    const cons = batch || cook || gate || tool || feed || sh || need || off ? undefined : tier(needC.filter((c) => !c.gear), "a need (consumables)");
    // task 107 (D): the farm's potions — a day's wins brewed ahead, their plants and their brew (task 146: byFarm): in what the kitchen leaves
    const fk0 = batch || cook || gate || tool || feed || sh || need || cons ? undefined : pool.filter((c) => c.farm).sort(byFarm)[0];
    const fk = fk0 && { ...fk0.step, why: `worker, the farm's potions: ${fk0.step.as}: ${fk0.step.why}` };
    const ca = batch || cook || gate || tool || feed || need || cons || fk || sh ? undefined : tier3();
    // task 104 (C): on the island, its bank open (stayOf), a listed objective's gather there — it stays bag after bag; it sails home for
    // dated work (`dated`: the day's offerings, the raid's kit and way in, a spawn's stock) or a cook while the bank's cooked food is
    // under COOK_HOME of the fighters' burn of a day; at home the cook ahead (to the day) goes before the objective as before
    // task 117 (D): and a src: gather leaf of a listed objective's bill (`Candidate.obj`: an `ach:` parent — the objectives are the listed
    // ones), never one only a training, a piece or another parent asks
    const stay = stayOf(world, name), there = (c: Candidate): boolean => fresh(c) && !c.out && c.step.work.kind === "gather" && !c.step.toll && !!c.step.place && travel(stay!.at, c.step.place) != null;
    const isleC = stay ? [...objectives.filter((c) => there(c) && !!c.target.achievement && listedAch.has(c.target.achievement)), ...(listedAch.size ? supply.filter((c) => there(c) && !!c.obj && c.target.key.startsWith("src:")) : [])] : [];
    const fed = isleC.length && kitchen ? fedNeed(world) : undefined, kHP = (n: number): string => `${Math.round(n / 1000)}k`;
    const home = !!fed && !!cook0 && fed.cooked < COOK_HOME * fed.day;
    const ic = isleC.length && !dated && !home ? top(isleC, "fit") ?? top(isleC, "any") ?? [...isleC].sort(byKey)[0] : undefined;
    const midnight = new Date(Math.floor(world.now / 864e5) * 864e5 + 864e5).toISOString().slice(11, 16);
    const isle = ic && { ...ic.step, why: `worker, on the island: ${ic.step.as}: ${ic.step.why}; stays on the island: ${fed ? `${kHP(fed.cooked)} of ${kHP(fed.day)} HP cooked` : "no kitchen's ask"}, the next offering ${midnight}Z` };
    const sail = isleC.length && home && fed ? `; sails home: the cooked stock ${kHP(fed.cooked)} under ${kHP(COOK_HOME * fed.day)}` : "";
    if (sail && cookFirst) cookFirst.why += sail; else if (sail && cook) cook.why += sail;
    // task 107 (B): its free hours fight — in the fallback's place alone, under the cap: where the fallback's lane stands at the
    // stage's number and nothing asks its product (no leaf of this decision's parents, no listed objective, no offer, no food the
    // fighters eat), its own XP pick alone, its set from the bank, the floor the fighters', fed from the cooked stock above the
    // fighters' day only (fedNeed: it calls no cook and buys nothing; unfed it rests)
    // task 110 (C): its free hours — the fallback's lane at the stage's number and its product asked by nothing (rule `lone`'s test)
    // task 115: or asked, while the stage's `lone` hours of this worker (stage.ts loneOf) stand above what its lone steps ran today
    // (World.lone): `asked` — a step then cut to what is left of them; `spent` — a worker they name whose count is spent
    const loneH = loneOf(world, name), loneS = loneRan(world, name), loneLeft = loneH * 3600 - loneS;
    const loneDay = `${Math.round(loneS / 360) / 10} of ${loneH} h today`;
    let spent = false;
    /** The fallback's place: its lane at the stage's number. `asked`: something asks its product; `wanted`: more than the kitchen's day,
     *  which the cook and the fishing rules above keep covered. */
    const idle = (): { drop: string; fedK?: ReturnType<typeof fedNeed>; asked: boolean; wanted: boolean } | undefined => {
      if (!stage || isle || buy || cookFirst || piece || cook || gate || tool || feed || batch || need || cons || fk || sh || ca || todayRule() !== "fallback") return undefined;
      const fb = fallback(ch, world, last, lanes), skill = fb.target.slice("fallback:".length) as Lane, drop = fb.work.kind === "gather" ? fb.work.drop : undefined;
      const n = stage.gathering?.[skill], fedK = kitchen ? fedNeed(world) : undefined;
      if (!drop || n == null || levelOf(ch, skill) < n) return undefined;
      const wanted = !!stage.offers?.[drop] || leaves.some((l) => l.code === drop) || targets.some((t) => t.work.kind === "gather" && t.work.drop === drop);
      const eaten = !!fedK?.eat.some((f) => item(f.code)?.craft?.items.some((x) => x.code === drop));
      return { drop, fedK, asked: wanted || eaten, wanted: wanted || (eaten && fedK!.cooked < fedK!.day) };
    };
    const freeHours = (): ReturnType<typeof idle> => {
      const at = idle();
      if (at?.asked && loneH > 0 && !(loneLeft > 0)) spent = true;
      return at?.asked && !(loneLeft > 0) ? undefined : at;
    };
    // task 108 (D), 129 (B): its own food (stock.ts ownLive) whole, beside what stands above the fighters' day — consumables.ts foodShare
    // gives a worker's fight no more (fedOver), so its World is the bank as it stands
    const lone = (): Step | undefined => {
      const fh = ch.level >= cap ? undefined : freeHours();
      if (!fh || blocked(`lvl:combat:${ch.level + 1}`)) return undefined;
      const { drop, fedK, asked } = fh, over = fedK ? Math.max(0, fedK.cooked - fedK.day) : 0;
      // no fare for filler: its pick sees no conditional transition (a key, a fare) and no item's teleport (the raid's Enchanted
      // Potion, reach.ts wayIn: the bank's left out; shortcut: one in its own bag still counts, none is carried there today)
      const tp = new Set(teleports().map((t) => t.code));
      const lw: World = { ...world, config: { ...world.config, tolls: 0 }, bank: world.bank.filter((b) => !tp.has(b.code)) };
      const pk = pickMonster(ch, lw, bonus), c0 = pk && chunk({ kind: "kill", monster: pk.monster }, pk.sec, Infinity, lw, pk, ch), p0 = c0 && fightPlan(c0, 1, 0, 0, Infinity, lw);
      // no fare for filler: from the island side (its bank open) only a fight its free route reaches there
      if (!pk || !p0 || (stay && !(p0.place && travel(stay.at, p0.place) != null))) return undefined;
      const pl = asked ? cutTo(p0, loneLeft) : p0; // task 115: a chunk of at most what is left of the stage's lone hours
      if (!pl) return void (spent = true);
      const goal = `combat ${ch.level} → ${cap}`, what = `${monsterName(pk.monster)}, ${Math.round(pk.xp)} XP a kill (${(pk.xp / pk.sec).toFixed(2)} XP/s)`;
      const own = Object.entries(ownLive(world)[name] ?? {}).filter(([, q]) => q >= 1).map(([c, q]) => `${itemName(c)} ×${Math.floor(q)}`);
      // task 108 (D.2): sent with no food, what the exchange holds for it (state/planner.ts salmonCheck buys it): "no food … under 0.03"
      const sale = world.market && !Object.keys(pl.withdraw ?? {}).some((c) => foodHp(c) > 0) ? foodsOnSale(world, ch) : undefined;
      const market = sale ? (sale.length ? `on the exchange: ${sale.slice(0, 2).map((f) => `${itemName(f.code)} at ${f.ask} (${f.perHp.toFixed(3)} gold a HP${f.cooked ? `, cooked: ${itemName(f.cooked)}` : ""})`).join(", ")}` : `no food on the exchange under ${FOOD_GOLD_HP} gold a HP`) : "";
      const why = `${asked ? `its ${itemName(drop)} asked` : `nothing asks its ${itemName(drop)}`} (${available(drop, world, name).toLocaleString("en-US")} banked)`, food = [...(own.length ? [`its own: ${own.join(", ")}`] : []), ...(fedK ? [`fed from the cooked stock above the fighters' day: ${kHP(over)} of ${kHP(fedK.cooked)} HP`] : []), ...(market ? [market] : [])].join("; ");
      const t: Target = { key: `lvl:combat:${ch.level + 1}`, points: 0, work: { kind: "level", lane: "combat", to: ch.level + 1 }, left: 1, gates: [], filler: false };
      const count = asked ? `${loneDay} (the stage's lone)` : "";
      const s = stepOf(t, pl, "level", 0, `worker, its free hours: ${goal}: ${what}, ${pl.units} now (${fmt(pl.hours)} h)${pl.note}; ${why}${food ? `; ${food}` : ""}${count ? `; ${count}` : ""}`, {}, parts(goal, name, [what, why, ...(food ? [food] : []), ...(count ? [count] : []), `${pl.units} now (${fmt(pl.hours)} h)`], pl.note));
      return !stuck || !newCodes(s, world).length ? s : undefined;
    };
    // task 137 (B): a capped worker that today's rule leaves on its fallback drinks a listed objective's teleport potions first
    const drink = ch.level >= cap && !isle && !buy && !cookFirst && !piece && !cook && !gate && !tool && !feed && !batch && !sh && !need && !cons && !fk && !ca && todayRule() === "fallback" ? drinkStep(ch, world, last) : undefined;
    // the stage's second hand (`hands`): the skill trained at its best node, before its own fight, where nothing asks its product
    const hand = drink ? undefined : ((): Step | undefined => {
      const to = Object.entries(stage?.hands?.[name] ?? {}).find(([l, n]) => levelOf(ch, l as Lane) < n && !blocked(`lvl:${l}:${levelOf(ch, l as Lane) + 1}`));
      if (!to || idle()?.wanted !== false) return undefined;
      const lane = to[0] as Lane, L = levelOf(ch, lane), p = pickNode(lane, L, ch, world);
      const w: Work | undefined = p && { kind: "gather", resource: p.resource, drop: p.drop }, pl = p && !p.toll && chunk(w!, p.sec * perOf(w!), Infinity, world, p, ch);
      if (!p || !pl) return undefined;
      const t: Target = { key: `lvl:${lane}:${L + 1}`, points: 0, work: { kind: "level", lane, to: L + 1 }, left: 1, gates: [], filler: false };
      const goal = `${lane} ${L} → ${to[1]}`, what = `${itemName(p.drop)}, ${Math.round(p.xp)} XP a gather`;
      const s = stepOf(t, pl, "level", 0, `worker, its free hours: ${goal} (the stage's hands): ${what}, ${pl.units} now (${fmt(pl.hours)} h)`, {}, parts(goal, name, ["the stage's hands", what, `${pl.units} now (${fmt(pl.hours)} h)`]));
      return !stuck || !newCodes(s, world).length ? s : undefined;
    })();
    const solo = hand || drink ? undefined : lone();
    // task 110 (C): at the cap, in rule `lone`'s place — the capped fighter's kill rules (rank's `asCap` pass: 2, 3, 4, 4a, 4d), its set
    // from the bank at its reset, fed as its lone fight (its own food, the cooked stock above the fighters' day), a way in as the farm's
    const fhC = !hand && !solo && !drink && ch.level >= cap ? freeHours() : undefined;
    const cr = fhC ? rank(name, live, false, true) : undefined, ck = cr?.capKill;
    defects.push(...(cr?.defects ?? [])); // task 120 (B.2): its pass's defects are this decision's
    // task 115: inside the same count — cut to what is left of the stage's lone hours
    const ckS = ck && (fhC!.asked ? cutTo(ck.step, loneLeft) : ck.step);
    if (ck && !ckS) spent = true;
    const capS = ckS && { ...ckS, why: `worker, at the cap: ${ck!.label}: ${ckS.as}: ${ckS.why}${fhC!.asked ? `; ${loneDay} (the stage's lone)${ckS !== ck!.step ? `: ${ckS.units} now (${fmt(ckS.hours)} h)` : ""}` : ""}` };
    // while an achievement of tasks is open, listed or not, a monsters task it can finish in the place of a gather nothing asks: no fare
    // and no cancel by rule 4 (the World it is planned on holds no tasks coin), fed from the cooked stock above the fighters' day
    const tasked = ((): Step | undefined => {
      const at = hand || solo || capS || drink || !world.achievements.some((a) => !isDone(a) && achievementOf(a.code)?.objectives.some((o) => o.type === "task")) || blocked("src:tasks_coin") ? undefined : idle();
      if (!at || at.wanted) return undefined;
      const tk = { key: "src:tasks_coin", points: 0, work: { kind: "task" as const }, left: 1, gates: [], filler: false };
      const tw: World = { ...world, bank: world.bank.filter((b) => b.code !== "tasks_coin") };
      const s = coinCandFor(tw, ch, last, flags)(0, undefined, tk, [])?.step;
      const long = !!s && s.work.kind === "kill" && (s.hours / s.units) * (ch.task_total - ch.task_progress) > TASK_FREE_H; // never ended in the season's free hours
      const ok = (x: Step): boolean => !(stay && !(x.place && travel(stay.at, x.place) != null)) && !(stuck && newCodes(x, world).length);
      // task 129 (A): items tasks from the bank — the holder's (itemsHolder), where its tasks an hour beat its monsters task's: a draw the bank
      // fills worked [a bagful, (a craft), the items master's trade] to its count, turned in, the next taken; one it does not fill given back
      // for a coin above COIN_FLOOR and the coins the needs ask (the coins bound the draws: MAX_CANCELS counts none of them). A held monsters
      // task whose kills left take less than an items task is finished first (the items step turns it in), else given back for a coin.
      if (!stay && itemsHolder(world, name) === name) {
        const make: Record<string, number> = {}, fill = itemsFill(ch, world, lanes, taskKept(world, name, askedOf), make), r = itemsRate(ch, world, fill);
        const coins = Math.max(0, Math.floor(available("tasks_coin", world, name) - askedOf("tasks_coin") + 1e-9));
        const fin = !!ch.task && ch.task_progress >= ch.task_total, left = ch.task_total - ch.task_progress;
        const filled = ch.task_type === "items" && !fin && (fill[ch.task] ?? 0) >= left;
        const iH = r.sec / 3600, mH = monstersHours(ch, world), hH = heldHours(ch, world);
        if (r.share > 0 && iH < mH && (filled || coins >= 1)) {
          const rate = `${(1 / iH).toFixed(1)} tasks an hour against its monsters task's ${(1 / mH).toFixed(1)}`;
          if (Number.isFinite(hH) && hH < iH) {
            if (s?.work.kind === "kill" && ok(s)) return { ...s, visit: undefined, why: `worker, its free hours: ${s.why.replace(", turned in at the master", "")} — finished first: ${fmt(hH)} h of kills left against an items task's ${fmt(iH)} h (${rate}), the items step turns it in; nothing asks its ${itemName(at.drop)}` };
          } else {
            const cancel = monstersTask(ch) ? ch.task : undefined, units = Math.max(1, Math.floor(CHUNK_SEC / r.sec)), hours = (units * r.sec) / 3600;
            const held = fin ? `turns in ${taskText(ch)}` : !ch.task ? "holds no task" : filled ? `holds ${taskText(ch)}, the bank fills it` : cancel ? `gives back ${taskText(ch)} for a coin (${fmt(hH)} h of kills left)` : `gives back ${taskText(ch)} for a coin: the bank does not fill it`;
            const fills = r.filled.slice(0, 4).map((t) => `${itemName(t.code)} ${fill[t.code].toLocaleString("en-US")}`).join(", ");
            const why = `worker, its free hours: items tasks from the bank: ${units} now (${fmt(hours)} h): ${held}; the bank fills ${r.filled.length} of its pool's ${itemsPool(ch).length} (${fills}${r.filled.length > 4 ? ", …" : ""}), a draw it does not fill given back for a coin (${coins} above the floor and the needs); ${rate}, ${r.coins.toFixed(1)} coins a task; nothing asks its ${itemName(at.drop)}`;
            const x = stepOf(tk, { work: { kind: "task", items: { fill, coins, ...(cancel ? { cancel } : {}), ...(Object.keys(make).length ? { make } : {}) } }, units, hours }, "supply", 0, why, {}, parts("items tasks from the bank", name, [held, rate, `${units} now (${fmt(hours)} h)`]));
            if (ok(x)) return x;
          }
        }
      }
      if (s && !long && !s.toll?.gold) return ok(s) ? { ...s, why: `worker, its free hours: ${s.why}; nothing asks its ${itemName(at.drop)}` } : undefined;
      // task 125 (D): a dead task — one it is not admitted to, one behind a fare, one over TASK_FREE_H — cancelled for one coin at the master
      // and another taken, the visit a capped fighter's; the bank keeps COIN_FLOOR (stock.ts available) and what the needs ask of the coins,
      // at most MAX_CANCELS a UTC day; a task it can finish never
      const held = monstersTask(ch), spot = held && nearestSpot(placeOf(ch), "monster", held, world, name);
      const dead = !held ? undefined : !admitted(ch, world, held) || !spot ? `not admitted to ${monsterName(held)}` : spot.toll?.gold ? `${monsterName(held)} is behind a fare` : long ? `${fmt((s!.hours / s!.units) * (ch.task_total - ch.task_progress))} h of kills left, over ${TASK_FREE_H}` : undefined;
      if (!dead || available("tasks_coin", world, name) - askedOf("tasks_coin") < 1 || cancelsOf(world, name) >= MAX_CANCELS) return undefined;
      const v = coinCandFor(world, ch, last, flags)(0, undefined, tk, [], dead)?.step;
      return v && v.visit?.cancel && ok(v) ? { ...v, why: `worker, its free hours: ${v.why}; nothing asks its ${itemName(at.drop)}; ${cancelsOf(world, name) + 1} of ${MAX_CANCELS} cancels today` } : undefined;
    })();
    // task 115: the fallback of a worker whose lone hours are spent says so
    const spentWhy = spent && todayRule() === "fallback" ? `; its lone hours are spent (${loneDay})` : "";
    // task 132 (B): a raid's party of workers alone — its first member decides it (a fighter of a party pulls it: state/planner.ts raidPull)
    const rc = raidChoice(world, name), lead = !!rc?.raid && rc.members[0].name === name && !rc.members.some((m) => roleOf(m.name, world) === "fighter");
    const raidS = lead ? partyStep(rc) : undefined;
    if (lead && rc!.waits) waits = `the raid (${monsterName(rc!.boss)}: ${rc!.members.map((m) => m.name).join(", ")}) waits: ${rc!.waits}`;
    step = raidS ?? isle ?? (buy && { ...buy, why: `worker, the market: ${buy.as}: ${buy.why}` }) ?? cookFirst ?? piece ?? cook ?? (star && { ...star, why: `worker, the New Year's Star: ${star.as}: ${star.why}` }) ?? gate ?? tool ?? feed ?? batch ?? sh ?? need ?? cons ?? fk ?? ca ?? (drink && { ...drink, why: `worker, at the cap: ${drink.why}` }) ?? hand ?? solo ?? capS ?? tasked ?? (({ why, ...s }) => ({ ...s, why: `worker: ${why}${spentWhy}` }))(today());
    rule = raidS ? "party" : isle ? "isle" : buy ? "market" : cookFirst ? "cook" : piece ? "fed" : cook ? "cook" : star ? "star" : gate ? "gate" : tool ? "tool" : feed ? "fed" : batch ? "train" : sh ? "short" : need ? "need" : cons ? "need-cons" : fk ? "farm-kit" : ca ? "craft-ahead" : drink ? "drink" : hand ? "hand" : solo ? "lone" : capS ? ck!.rule : tasked ? "task" : todayRule();
    // S10-03 (B): the pools in the order's precedence (ORDER.worker; today's rule last)
    for (const [r, p] of [["isle", isleC], ["fed", pieceC], ["gate", [...gateT, ...gateL]], ["tool", toolC], ["fed", [...fedC, ...all.filter(offerOnly)]], ["train", trainC.filter((c) => c.covered)], ["short", short],
      ["need", off ? needC : [...needC.filter((c) => c.gear), ...trainC]], ["need-cons", off ? [] : needC], ["farm-kit", pool.filter((c) => c.farm)], ["today", [...real, ...fillers]]] as [Rule, Candidate[]][]) tag(r, p);
  } else if (fighter) {
    // task 027e (Alex: a fighter's level is a goal in itself), an order of work: (1) an achievement on config.first; (2)
    // forging by need (027b: one weapon speeds every fighter); (3) a kill a need of a fighter's road asks (a src: kill or
    // 027d's coins for gear work (a) or the road's consumables); (4) the XP pick — the ×1.25 of an open objective's monster
    // and of the held task's stays, so kill achievements come along; (5) with no admitted fight that gives XP, or at the
    // game's level cap (docs/api: a character's level is at most 50, where the atlas's xpNeeded ends), today's rule over the
    // whole list (027b's free pass), kill objectives included
    const pick = (pool: Candidate[]): Candidate | undefined => top(pool, "fit") ?? top(pool, "any");
    const x = capped ? undefined : xpPick();
    // task 035 (docs/season-plan.md 6): with an XP pick, a fight that gives this fighter no combat XP is no candidate,
    // whatever asks for it — the next one by the order is taken, down to the pick (rule (5) without a pick stays as it is)
    const pays = (c: Candidate): boolean => !x || !noXp(ch, c.step.work);
    if (x) for (const c of [...firsts, ...supply]) if (noXp(ch, c.step.work)) cutOff(c.target.key, CUTS.noXp, c); // S10-03 (B)
    const first = pick(firsts.filter(pays));
    // task 032: a fighter buys only while no worker is on
    const buy = world.characters.some((c) => isOn(c.name, world) && roleOf(c.name, world) === "worker") ? undefined : buyStep() ?? bidStep() ?? offerStep(); // 089 (A): a bid too; 100: an offer
    // task 039c (A.1, B): the party's step — its first kill as soon as the party passes (after ⭐ first), and after it the boss
    // in the XP pick's place while it is every member's pick (party.ts partyChoice); this step is this member's share
    const pc = asCap ? undefined : partyChoice(world, name);
    const ps = partyStep(pc);
    const forgeP = all.filter((c) => c.step.work.kind !== "kill" && c.target.key !== "src:tasks_coin"), forge = pick(forgeP); // 027d: a coins visit is fight work
    // task 027g (A): a road need's kill whose monster is the pick comes along with it (the pick's step); another goes to a
    // worker that is on and admitted, to this fighter (before its pick) only when none is; 027d's coins stay a fighter's
    const mine = x?.work.kind === "kill" ? x.work.monster : undefined;
    // task 029 (A.3): a training's kill is a fighter's whoever else is admitted (TRAIN_HUNT); task 033b: off, never — only a
    // need of the road's gear work (a) or consumables is (`road`), whether or not a worker is admitted
    // task 033 (A.2): the coins only where the held task's monster is the pick (its ×1.25 among the bonus): they ride on it
    const killP = supply.filter((c) => pays(c) && (c.road || (trainHunt && c.train)) && (c.target.key === "src:tasks_coin" ? !!held && held === mine : c.step.work.kind === "kill" && c.step.work.monster !== mine && ((trainHunt && c.train) || !workerHunts(c.step.work.monster))));
    const kill = pick(killP);
    const trainKill = trainHunt && !!kill?.train;
    // task 053 (C): at its wall, its wall piece's drops first — the merchant may sell them later; the workers still wait for it
    const wallP = supply.filter((c) => c.wall && c.step.work.kind === "kill"), wallC = pick(wallP);
    // task 077 (A): at the cap — no gather, smelt, craft or filler but its own task: after first, the market and the party, (2) the
    // kit's kills (a listed piece's, a tool's, the training a listed piece waits on: rule gate's leaves) and their coins, (3) a
    // listed objective's kills (a kill or drop objective, a kill leaf of one), (4) the other trainings' kills and the coins any
    // other bill lacks, (5) its monsters task as the standing work (the coins step with no parent; the cancel rule holds); no
    // XP pick, so nothing for the no-XP guard to guard. The coins rule 2 asks are rule 2's own leaf: they wait for nothing below
    const leafKill = (c: Candidate): boolean => c.target.key.startsWith("src:") && (c.step.work.kind === "kill" || c.target.key === "src:tasks_coin");
    // task 080 (B): among the gates, the craft more listed pieces wait on first — a leaf of a gate that holds back fewer waits
    // task 091 (A): a gather never holds a kill back — a later gate's kill waits only behind an earlier gate's kill (`killTop`); the
    // gathers and smelts (rule 4b) wait behind every leaf of the gate ahead (`gateTop`)
    const gateTop = capped ? Math.max(0, ...all.filter((c) => leafKill(c) || c.step.work.kind === "gather" || (c.target.key.startsWith("mat:") && c.step.work.kind === "craft")).map((c) => c.gate ?? 0)) : 0;
    const killTop = capped ? Math.max(0, ...all.filter(leafKill).map((c) => c.gate ?? 0)) : 0;
    const ahead0 = (top: number) => (c: Candidate): boolean => !c.gate || c.gate >= top || !!c.staged || !!c.tool || !!c.obj;
    const capAll = all.filter(ahead0(gateTop)), capKill = all.filter(ahead0(killTop));
    // task 084 (D): the raid's kit and a spawn's stock stand with the kit (no score: by key); a raid's within RAID_SOON_H goes first
    // task 087 (C): with the stage's gateOrder a later gate's leaf waits in the kit's rule though an objective's too (rule 3 takes it)
    const ordered = !!stageOf(world)?.gateOrder;
    const kitAll = capKill.filter((c) => leafKill(c) && (!!c.staged || !!c.tool || !!c.gate || !!c.kit) && !(ordered && c.gate && c.gate < killTop && !c.staged && !c.tool));
    const byKey = (pool: Candidate[]): Candidate | undefined => pick(pool) ?? [...pool].sort((a, b) => (a.target.key < b.target.key ? -1 : 1))[0];
    // task 138 (B): a leaf of the stage's `make` alone (no score) after the kit's, ahead of the scored ones, by key
    const makeL = kitAll.filter((c) => !!c.make);
    const kitK = capped ? byKey(kitAll.filter((c) => c.kit === 2)) ?? byKey(kitAll.filter((c) => c.stocked)) ?? (makeL.length ? byKey(kitAll.filter((c) => !!c.kit)) ?? byKey(makeL) : undefined) ?? pick(kitAll) ?? byKey(kitAll.filter((c) => !!c.kit)) : undefined;
    const objP = capped ? capKill.filter((c) => c.step.work.kind === "kill" && (c.target.key.startsWith("ach:") || (leafKill(c) && !!c.obj))) : [];
    const trainP = capped ? capKill.filter((c) => leafKill(c) && (!!c.train || c.target.key === "src:tasks_coin")) : [];
    const objK = capped && !kitK ? pick(objP) : undefined;
    const trainK = capped && !kitK && !objK ? pick(trainP) : undefined;
    // task 078 (C): (4b) the gate's gathers — a gather or smelt leaf of a listed piece or of a gating training its skill allows
    // task 093 (B): (4a) a kill one gate ahead — a listed piece's whose craft level is the gate in hand: only gathers and the task wait
    const aheadP = capped ? all.filter((c) => c.ahead && leafKill(c)) : [];
    const gateP = capped ? capAll.filter((c) => (!!c.staged || !!c.gate) && (c.step.work.kind === "gather" || (c.target.key.startsWith("mat:") && c.step.work.kind === "craft"))) : [];
    const aheadK = capped && !kitK && !objK && !trainK ? byKey(aheadP) : undefined;
    const gateK = capped && !kitK && !objK && !trainK && !aheadK ? pick(gateP) : undefined;
    // task 104 (B): (4c) a listed training's gather or smelt its skill allows, still short after the holder's step in hand (the leaf's
    // short counts the others' steps in flight) — no gate's (rule 4b's), no fare, no fishing, cook or fallback
    const trainGP = capped ? all.filter((c) => c.train && !c.gate && !c.staged && !c.step.toll && (c.step.work.kind === "gather" || (c.target.key.startsWith("mat:") && c.step.work.kind === "craft"))) : [];
    const trainG = capped && !kitK && !objK && !trainK && !aheadK && !gateK ? pick(trainGP) : undefined;
    // task 105 (D): (4d) a listed training's kills of the levels ahead, to the stage's number — after every gather, before the task
    const nextP = capped ? all.filter((c) => c.next && leafKill(c)) : [];
    const nextK = capped && !kitK && !objK && !trainK && !aheadK && !gateK && !trainG ? pick(nextP) : undefined;
    // S10-03 (B): the pools in the order's precedence (ORDER.fighter, ORDER.cap)
    if (capped) for (const [r, p] of [["first", firsts], ["kit", kitAll], ["objective", objP], ["train-kill", trainP], ["ahead", aheadP], ["gate-gather", gateP], ["train-gather", trainGP], ["train-ahead", nextP]] as [Rule, Candidate[]][]) tag(r, p);
    else for (const [r, p] of [["first", firsts.filter(pays)], ["wall", wallP], ["forging", forgeP], [trainHunt ? "train-kill" : "need-kill", killP.filter((c) => !!c.train)], ["need-kill", killP], ["xp-pick", levels.filter((c) => c.target.key.startsWith("lvl:combat:"))]] as [Rule, Candidate[]][]) tag(r, p);
    // task 110 (C): a capped worker's pass — the kit's kill, a listed objective's, a training's, one gate ahead, a training's kill ahead;
    // never their gathers (4b, 4c: its own lanes' are its rules already) nor the standing task
    if (asCap) {
      const k = kitK ?? objK ?? trainK ?? aheadK ?? nextK;
      const kr: Rule | undefined = !k ? undefined : k === kitK ? "kit" : k === objK ? "objective" : k === trainK ? "train-kill" : k === aheadK ? "ahead" : "train-ahead";
      const label = k === kitK ? "the kit's kill" : k === objK ? "a listed objective's kill" : k === trainK ? "a training's kill" : k === aheadK ? "a kill one gate ahead" : "a training's kill ahead";
      return { step: k?.step as Step, objectives: [], levels: [], supply: [], fillers: [], lanes, ...(defects.length ? { defects } : {}), ...(k && kr ? { capKill: { step: k.step, rule: kr, label } } : {}) };
    }
    const task = capped && !kitK && !objK && !trainK && !aheadK && !gateK && !trainG && !nextK ? coinCand(0, undefined, { key: "src:tasks_coin", points: 0, work: { kind: "task" }, left: 1, gates: [], filler: false }, [])?.step : undefined;
    const c = capped ? first ?? kitK ?? objK ?? trainK ?? aheadK ?? gateK ?? trainG ?? nextK : first ?? wallC ?? forge ?? kill;
    // task 039b (A.2): its gear craft's training, a batch the bank covers — after forging and a need's kill, before the pick
    const batch = c || buy || capped ? undefined : pick(trainCands().filter((t) => t.covered && t.step.work.kind === "train"));
    // task 039c: the first kill, else in the pick's place; task 071 (B): a raid's window ahead of everything
    // task 107 (C.4): the farm under the kit and a listed objective, above the trainings' kills and gathers and the task
    const farm = !!ps && !!pc!.farm;
    const party = !!ps && (!!pc!.raid || (!first && !buy && (pc!.first || (farm ? !kitK && !objK : !c && !batch))));
    const fw = capped ? "fighter, at the cap: " : "fighter, ";
    // task 137 (B): a capped worker drinks first — a capped fighter only with none on, in its standing task's place
    const drink = capped && !c && !buy && !party && !world.characters.some((o) => isOn(o.name, world) && roleOf(o.name, world) === "worker" && o.level >= cap) ? drinkStep(ch, world, last) : undefined;
    if (!c && !x && !task && !buy && !batch && !party && !drink) {
      const r = rank(name, world, true), d = [...defects, ...(r.defects ?? [])]; // task 120 (B.2): both passes' defects
      return { ...r, ...(d.length ? { defects: d } : {}), step: { ...r.step, why: `fighter, ${capped ? "at the level cap" : "no fight admitted"}: ${r.step.why}`, ...(r.step.reason ? { reason: { ...r.step.reason, role: "fighter", rule: "free", ...(capped ? { cap: true as const } : {}) } } : {}) },
        // S10-03 (B): both passes' cuts — a filter's count the larger of the two (the free pass sees the same blocks again)
        ...((m) => (m.cut || r.cut ? { cut: Object.fromEntries([...new Set([...Object.keys(m.cut ?? {}), ...Object.keys(r.cut ?? {})])].map((k) => [k, Math.max(m.cut?.[k] ?? 0, r.cut?.[k] ?? 0)])), cutTop: m.cutTop } : {}))(cutsOf([...cuts.values(), ...(r.cutTop ?? []).filter((x) => !cuts.has(x.target))])) };
    }
    step = party ? { ...ps!, why: `${fw}${ps!.why}` }
      : c && c === first ? { ...c.step, why: `${fw}first: ${c.step.as}: ${c.step.why}` } : buy ? { ...buy, why: `${fw}the market: ${buy.as}: ${buy.why}` }
      : c ? { ...c.step, why: `${fw}${c === kitK ? "the kit's kill" : c === objK ? "a listed objective's kill" : c === trainK ? "a training's kill" : c === aheadK ? "a kill one gate ahead" : c === gateK ? "the gate's gather" : c === trainG ? "a training's gather" : c === nextK ? "a training's kill ahead" : c === wallC ? `at its wall (${atWall!.level})` : c === forge ? "forging" : trainKill ? "a training's kill" : "a need's kill"}: ${c.step.as}: ${c.step.why}` }
      : batch ? { ...batch.step, work: { ...batch.step.work, bank: true } as Work, why: `fighter, a batch from the bank: ${batch.step.as}: ${batch.step.why}` }
      : drink ? { ...drink, why: `${fw}${drink.why}` }
      : task ? { ...task, why: `${fw}its task: ${task.as}: ${task.why}` } : { ...x!, why: `fighter: ${x!.why}` };
    rule = party ? (farm ? "farm" : "party") : c && c === first ? "first" : buy ? "market" : c ? (c === kitK ? "kit" : c === objK ? "objective" : c === trainK ? "train-kill" : c === aheadK ? "ahead" : c === gateK ? "gate-gather" : c === trainG ? "train-gather" : c === nextK ? "train-ahead" : c === wallC ? "wall" : c === forge ? "forging" : trainKill ? "train-kill" : "need-kill") : batch ? "train" : drink ? "drink" : task ? "task" : "xp-pick";
    if (pc?.waits) waits = `the ${pc.raid ? "raid" : "party"} (${monsterName(pc.boss)}: ${pc.members.map((m) => m.name).join(", ")}) waits: ${pc.waits}`; // task 070
    const shut = partyGated(world, name); // task 094 (B): a listed boss behind an achievement not done
    if (shut.length) waits = [...(waits ? [waits] : []), ...shut].join("; ");
  } else { step = today(); rule = todayRule(); tag("first", firsts); tag("today", [...real, ...fillers]); }
  const because: string[] = [], limits: string[] = []; // task 028: the clauses added below, beside the why's
  if (waits) { step = { ...step, why: `${step.why}; ${waits}` }; limits.push(waits); }
  // Task 027d: a fighter's kill step starts at the monsters master when it holds no task, a finished one or an items task
  // (turn in, take a monsters task; an items task cancelled for a coin) — its walk in the step's hours; the filler's task,
  // worked on purpose, is cancelled there when rule 4 says so (tasks.ts cancelOf). A held task nobody works stays.
  if (holder && step.work.kind === "kill" && !step.visit && !step.party) { // task 039c: a party member walks to the boss, not to the master
    const v = startVisit(ch, world), sec = v ? visitSec(ch, world, v.cancel) : Infinity;
    const said = `task: ${v?.cancel ? `cancels ${taskText(ch)} for a coin, then takes` : ch.task ? `turns in ${taskText(ch)}, then takes` : "takes"} a monsters task at the master first`;
    if (v && Number.isFinite(sec)) { step = { ...step, hours: step.hours + sec / 3600, visit: { at: "start", ...v }, why: `${step.why}; ${said}` }; limits.push(said); }
  } else if (step.work.kind === "task" && step.as !== "supply") {
    const keep = askedOf("tasks_coin"), why = cancelOf(ch, world, keep), sec = why ? visitSec(ch, world, ch.task) : Infinity, kept = coinsKeep(ch, world, keep);
    if (why && Number.isFinite(sec)) { step = { ...step, hours: step.hours + sec / 3600, visit: { at: "start", cancel: ch.task }, why: `${step.why}; task: cancels ${taskText(ch)} for a coin first (${why})` }; limits.push(`task: cancels ${taskText(ch)} for a coin first (${why})`); }
    else if (kept) { step = { ...step, why: `${step.why}; task: ${kept}` }; limits.push(`task: ${kept}`); } // task 127 (A)
  }
  if (held && step.work.kind === "kill" && step.work.monster === held && step.target !== "src:tasks_coin") { step = { ...step, why: `${step.why}; task: ${taskText(ch)}` }; because.push(`task: ${taskText(ch)}`); }
  // task 032 (B.6): a need the market refused for its price or its purse says so in its own step's why; task 032b (B.1): one it
  // refused because the step's own way is cheaper (rule 2) too — the why names both
  for (const o of offers) if (o.rule >= 2 && o.key === step.target) { step = { ...step, why: `${step.why}; market: ${o.why}` }; limits.push(`market: ${o.why}`); }
  // task 032b (B.2): the pieces this fighter would wear whose material has no source of ours and that the market refuses (or
  // does not sell) — no need, no leaf: its why says the market's answer, once a material, with the pieces it stops
  if (world.market && fights(name, world)) {
    const by = new Map<string, string[]>();
    for (const r of candidatesOf(ch, world).rejected) if (r.why.includes(": no source of ours; market: ")) by.set(r.why, [...(by.get(r.why) ?? []), itemName(r.piece)]);
    if (by.size) {
      const said = `market, no source of ours: ${[...by].map(([w, ps]) => `${w.replace(": no source of ours; market: ", " — ")} (for ${ps.slice(0, 3).join(", ")}${ps.length > 3 ? ` and ${ps.length - 3} more` : ""})`).join("; ")}`;
      step = { ...step, why: `${step.why}; ${said}` };
      limits.push(said);
    }
  }
  // task 093 (A): a capped fighter's kill that waits for a monster's stock (none admitted there with what the fleet holds) says so
  if (capped && fighter) {
    const by = new Map<string, string[]>(), fors = new Map<string, string>();
    // task 122 (A): and its hunter's kill that waits for its belt (the potions of its step in hand)
    // task 131 (C): a stock's line is what it lacks (a belt: of its next trip) and who brews it — never a count that reads as full; a stock
    // held whose kill no capped fighter takes says each one's reason (below)
    const stocksNow = eventStocks(world), held = (s: (typeof stocksNow)[number]): number => s.held.bank + s.held.bags + s.held.worn;
    const lacks = (s: (typeof stocksNow)[number]): boolean => held(s) < beltTrip(world, s), none = (m: string): boolean => !capHunters(world, m).length;
    for (const s of stocksNow) if (!s.event && lacks(s) && (s.belt ? s.fighters[0] === name || none(s.monster) : none(s.monster))) {
      const n = beltTrip(world, s);
      by.set(s.monster, [...(by.get(s.monster) ?? []), s.belt ? `${!by.has(s.monster) ? "its belt: " : ""}${n - held(s)} more ${itemName(s.code)} (${held(s)} of ${n}, a trip), brewed by ${s.brewer}` : `${itemName(s.code)} ${held(s)} of ${s.want}, brewed by ${s.brewer}`]);
      fors.set(s.monster, s.asks.map((i) => `${i.what} for the ${i.for.split(" for ")[0]}`).join(", "));
    }
    for (const [m, xs] of by) { const said = `the ${monsterName(m)}'s kill waits for ${xs.join(" and ")} (${fors.get(m)})`; step = { ...step, why: `${step.why}; ${said}` }; limits.push(said); }
    // task 131 (C): a belt covered whose kill no capped fighter takes (train.ts capHunters none) — each one's reason, the decider's own
    // last step not counted
    const cap = atlas()?.xpNeeded.length ?? Infinity, held0 = new Set(stocksNow.filter((s) => !s.event && !by.has(s.monster) && (step.work as { monster?: string }).monster !== s.monster && none(s.monster)).map((s) => s.monster));
    for (const m of held0) {
      const why = (c: Character): string => (c.name !== name && world.current[c.name]?.party ? "in a party" : c.name !== name && world.away?.[c.name] ? "away" : !admitted(c, world, m) ? "not admitted" : !nearestSpot(placeOf(c), "monster", m, world, c.name) ? "no way there" : "free");
      const said = `the ${monsterName(m)}'s kill, its potions held, waits for a hunter: ${world.characters.filter((c) => c.level >= cap && isOn(c.name, world) && roleOf(c.name, world) === "fighter").map((c) => `${c.name} ${why(c)}`).join(", ")}`;
      step = { ...step, why: `${step.why}; ${said}` }; limits.push(said);
    }
  }
  // task 027e (C.2): a candidate dropped for its score (0 or NaN: no tier takes it) is said — in the why, so in the journal
  const dropped = [...objectives, ...levels, ...supply, ...fillers].filter((c) => !(c.any > 0) && !c.bag && !c.offer && !c.staged && !c.farm); // task 107 (D): a farm potion's too; task 044: a bag's is taken by its key (045: an offering's; 048: a listed piece no work asks)
  if (dropped.length) step = { ...step, why: `${step.why}; dropped for its score: ${dropped.slice(0, 3).map((c) => `${c.target.key} (${c.any})`).join(", ")}${dropped.length > 3 ? ` and ${dropped.length - 3} more` : ""}` };
  const wear = step.wear ?? wearOf(step.work, ch, world); // task 014: a kill whose potions could not be stocked wears the set without them
  // task 025, settled point 2: the verdict on the very set the step wears (its wear and its take's potions) — the why states
  // its win rate; the runtime's end record and the forward model's losses read it
  // `wear` leaves the pinned artifacts out: play keeps the worn ones on (the Novice Guide's 25 HP decides initiative ties)
  const pinned = wornPinned(ch, world); // task 142 (A): none where its fights earn no XP the stage asks
  // consumables free or 0 (the replay's rows B and C): no take — the solve's potions are at hand
  const noTake = !(cfg.consumables ?? 1) || consFree(world);
  const pots = step.work.kind !== "kill" ? [] : noTake ? (["utility1", "utility2"] as const).map((g) => fightRec(ch, world, (step.work as { monster: string }).monster)?.slots[g]).filter((c): c is string => !!c)
    : Object.keys(step.withdraw ?? {}).filter((c) => item(c)?.type === "utility");
  // task 038 (B): its seconds with the food it is sent with — the take's food for its kills, rest past them
  const kills = step.work.kind !== "kill" ? 0 : step.as === "supply" ? step.units : step.units * perOf(step.work);
  // task 039c: a party's step carries the party's verdict in its why — no solo verdict on a boss nobody wins alone
  const fight = step.work.kind === "kill" && !step.party ? verdictOf(ch, world, step.work.monster, [...Object.values(wear ?? {}), ...pinned.filter((c) => !Object.values(wear ?? {}).includes(c)), ...pots], noTake ? undefined : { withdraw: step.withdraw, kills, laid: !!step.stay }) : undefined;
  const why = fight ? `${step.why}; wins ${Math.round(fight.p * 100)}% of fights, ${Math.round(fight.sec)} s a win` : step.why;
  if (fight) because.push(`wins ${Math.round(fight.p * 100)}% of fights, ${Math.round(fight.sec)} s a win`);
  // task 028 (A.1): the reason in parts — the rule that took it, and the three candidates ranked next by today's scoring
  const base = step.reason ?? { goal: step.target, because: [], limits: [] };
  const below = [...objectives, ...levels, ...supply, ...fillers].filter((c) => c.any > 0 && c.target.key !== step.target)
    .sort((a, b) => Number(b.fit > 0) - Number(a.fit > 0) || (b.fit > 0 ? b.fit - a.fit : b.any - a.any) || (a.target.key < b.target.key ? -1 : 1)).slice(0, 3);
  const next = below.map((c) => ({ text: `${c.step.as}: ${c.step.reason?.goal ?? c.target.key}`, score: c.fit > 0 ? c.fit : c.any, fits: c.fit > 0 }));
  const beat = below.map((c): Beat => ({ target: c.target.key, ...(pools.has(c.target.key) ? { rule: pools.get(c.target.key) } : {}), score: score4(c) })); // S10-03 (B)
  const reason: Reason = { ...base, ...(realRole ? { role: realRole } : {}), rule, ...(capped && fighter ? { cap: true as const } : {}), because: [...base.because, ...because], limits: [...base.limits, ...limits], ...(next.length ? { next } : {}) };
  // task 044 (A.1, B.2): a kill step wears the largest bag of its pool and the artifacts by the fight (the pinned ones, then the
  // pearl before the doll) — after its verdict: neither moves a fight. The party's other members wear their share's artifacts (memberWear)
  // and keep their bag (planner.ts joinParty: shortcut, upgrade if a party fights often)
  const worn = wear && step.work.kind === "kill" ? { ...wear, ...kitOf(ch, world, wear) } : wear;
  // task 065 (B): its reset banks the pieces it hands over and takes none of a fighter's banked copies (one it wears and keeps stays)
  const off = [...new Set((world.hand ?? []).filter((h) => h.from === name || (!h.from && roleOf(name, world) === "worker" && !GEAR_SLOTS.some((g) => slotCode(ch, g) === h.code))).map((h) => h.code))];
  // task 094 (A): from behind a paid way the step's reset walks back first — its seconds in the step's hours (a tolled step's round
  // trip holds them); the fare is its pocket's, paid once whatever step follows: no candidate is priced for it
  // task 095 (E3): none where the step stays on its side (the island's bank open: its reset is there)
  const stay = stayOf(world, name), stays = !!stay && !!step.place && travel(stay.at, step.place) != null;
  const way = step.toll?.gold || stays ? 0 : waySec(ch) / 3600;
  return { step: { ...step, ...(way ? { hours: step.hours + way } : {}), why, ...(worn ? { wear: worn } : {}), ...(fight ? { fight } : {}), ...(off.length ? { off } : {}), reason }, objectives, levels, supply, fillers, lanes, ...(offers.length ? { market: offers } : {}), ...(bids.length ? { bids } : {}), ...(sales.length ? { sales } : {}), ...(dropAsks ? { asked: dropAsks } : {}), ...(beat.length ? { beat } : {}), ...cutsOf([...cuts.values()]), ...(defects.length ? { defects } : {}) };
}

/** Task 137 (B): a listed `use` objective's teleport potions drunk by a free hero, one a call (the echo lands it, the next is used from
 *  there) — the bank's above what a listed raid keeps and its bag's, a bagful at most, the row's units left at most; one hero a row
 *  (another's drink in flight: none). No fight and no trip; the hero stays where its last landing left it. Undefined: none to drink. */
function drinkStep(ch: Character, world: World, last: Step | undefined): Step | undefined {
  for (const t of targetsOf(world)) {
    const code = t.work.kind === "use" && t.inputs?.length && landingOf(t.work.code) ? t.work.code : "";
    // a step that ended empty is blocked (a refused use): not built again while the block holds
    if (!code || (world.blocked[`${t.key}@${ch.name}`]?.until ?? 0) > world.now || Object.entries(world.current).some(([n, s]) => n !== ch.name && s?.target === t.key)) continue;
    const keep = raidKeep(world, code), banked = world.bank.reduce((u, b) => u + (b.code === code ? b.quantity : 0), 0), bag = (ch.inventory ?? []).reduce((u, x) => u + (x.code === code ? x.quantity : 0), 0);
    const units = Math.min(t.left, ch.inventory_max_items, Math.max(0, banked - keep) + bag);
    if (units < 1) continue;
    const n = last?.target === t.key ? Number(last.key.split("#").pop()) + 1 : 1, hours = (units * USE_SEC) / 3600;
    const goal = `${t.achievement}: ${itemName(code)} ×${t.left} to use`, what = `${itemName(code)} ×${units} from ${banked} banked${keep ? ` (${keep} kept for the raid's way in)` : ""}${bag ? ` and ${bag} in its bag` : ""}, one a call`;
    return { key: `${t.key}@${ch.name}#${n}`, target: t.key, character: ch.name, as: "objective", work: { kind: "use", code }, units, hours, score: 0, place: landingOf(code),
      why: `drink: ${goal}: ${what} (${fmt(hours)} h)`, reason: { rule: "drink", goal, because: [what, `${units} now (${fmt(hours)} h)`], limits: [] } };
  }
  return undefined;
}

/** C.4: a gather chunk on the best node of the character's highest gathering skill — always possible. Task 009:
 *  a blocked `fallback:<skill>` is passed over for the next skill; all blocked: the one whose block ends first. Task 027:
 *  a worker's in its own gathering lanes (`lanes`), when it holds one. */
function fallback(ch: Character, world: World, last: Step | undefined, lanes?: Lane[], staged = false): Step {
  // task 137 (D): a worker's fallback the stage names (`fallbacks`) — that skill's best node it meets, in place of its lane's; only where the
  // worker falls to it (`staged`: rank's last tier, not the free hours' test of its lane)
  const named = staged && lanes ? stageOf(world)?.fallbacks?.[ch.name] as Lane | undefined : undefined;
  // task 043 (B.1): alchemy the stage names is brewed to its number, not gathered as a fallback (nor past the number)
  const own = named ? [named] : GATHER_LANES.filter((l) => lanes?.includes(l) && !(l === "alchemy" && trainLanes(world).includes(l)));
  const skills = [...(own.length ? own : GATHER_LANES)].sort((a, b) => levelOf(ch, b) - levelOf(ch, a));
  const opts: { skill: Lane; until: number; c: Plan; p: NonNullable<ReturnType<typeof pickNode>> }[] = [];
  const waits: string[] = [];
  for (const skill of skills) {
    const p = pickNode(skill, levelOf(ch, skill), ch, world, true);
    if (!p) continue;
    const work: Work = { kind: "gather", resource: p.resource, drop: p.drop };
    const c = chunk(work, p.sec * perOf(work), Infinity, world, p, ch);
    if (!c) continue;
    const b = world.blocked[`fallback:${skill}@${ch.name}`];
    // task 063 (C): a fallback that ended `noslot` is no candidate while its block holds — never "the one that ends first"
    if (b?.bank && b.until > world.now) { waits.push(`fallback:${skill}`); continue; }
    opts.push({ skill, until: b && b.until > world.now ? b.until : 0, c, p });
  }
  const o = opts.find((x) => !x.until) ?? [...opts].sort((a, b) => a.until - b.until)[0];
  if (named && (!o || o.until)) return fallback(ch, world, last, lanes); // task 137 (D): no node of the stage's skill it meets, or it is blocked: its lane's
  if (!o && waits.length) throw new BankWait(`${ch.name} waits: ${waits.join(", ")} ended with no slot in the bank — no candidate until the bank's codes or its bag change`);
  if (!o && own.length) return fallback(ch, world, last); // none in its own lanes: any lane
  if (!o) throw new Error(`${ch.name} reaches no gathering node at all`);
  const key = `fallback:${o.skill}`;
  const n = last?.target === key ? Number(last.key.split("#").pop()) + 1 : 1;
  return {
    key: `${key}@${ch.name}#${n}`, target: key, character: ch.name, as: "fallback", work: o.c.work, units: o.c.units, hours: o.c.hours, score: 0,
    why: `fallback (nothing else is open to ${ch.name}${o.until ? "; every fallback is blocked, this one ends first" : ""}${named ? "; the stage's fallbacks" : ""}): ${itemName(o.p.drop)} at ${o.skill} ${levelOf(ch, o.skill)}, ${o.c.units} now`, place: o.c.place, until: o.c.until,
    ...(o.c.toll ? { toll: o.c.toll, withdraw: withToll(undefined, o.c.toll) } : {}),
    reason: { rule: "fallback", goal: `${o.skill} ${levelOf(ch, o.skill)}`, because: [`nothing else is open to ${ch.name}${o.until ? "; every fallback is blocked, this one ends first" : ""}`, `${itemName(o.p.drop)}, ${o.c.units} now (${fmt(o.c.hours)} h)`], limits: [] },
  };
}

/** Task 120 (B.2): the step after a defect — the decision threw outside any one target — the role's fallback, built without the
 *  decision's shared reads: a fighter's monsters task (its standing work, `coinCandFor`: a visit to the master where it holds none),
 *  a worker's gather in its lanes (`fallback`); a fighter's task that cannot be planned, or throws too, the gather. Worn as rank
 *  wears a step; its why "fallback after a defect: <message>". A BankWait or a character with no node throws, as the fallback's. */
export function defectStep(name: string, live: World, message: string): Step {
  const world = homed(live), ch = world.characters.find((c) => c.name === name);
  if (!ch) throw new Error(`no character ${name}`);
  const role = roleOf(name, world), last = world.current[name];
  let step: Step | undefined;
  if (role === "fighter") try {
    step = coinCandFor(world, ch, last, () => ({}))(0, undefined, { key: "src:tasks_coin", points: 0, work: { kind: "task" }, left: 1, gates: [], filler: false }, [])?.step;
  } catch { /* its task throws too: the gather */ }
  step ??= fallback(ch, world, last, role === "worker" ? rolesFor(world)[name] : undefined);
  const wear = step.wear ?? wearOf(step.work, ch, world), worn = wear && step.work.kind === "kill" ? { ...wear, ...kitOf(ch, world, wear) } : wear;
  const said = `fallback after a defect: ${message}`;
  return { ...step, why: `${said}; ${step.why}`, ...(worn ? { wear: worn } : {}), reason: { ...(role ? { role } : {}), rule: "fallback", goal: step.reason?.goal ?? step.target, because: [said, ...(step.reason?.because ?? [])], limits: step.reason?.limits ?? [] } };
}

/** Task 035 (docs/season-plan.md 6: a fighter never takes a fight that gives it no XP): a kill of a monster that gives this
 *  character no combat XP — the "0 combat XP a kill" of a why (fight XP's gap rule: more than 10 levels above it). */
export const noXp = (ch: Character, w: Work): boolean => {
  if (w.kind !== "kill") return false;
  const m = monsterOf(w.monster);
  return !!m && fightXp(m.level, m.hp, m.type, ch.level) <= 0;
};

const unitWord = (w: Work): string =>
  w.kind === "kill" ? (w.drop ? itemName(w.drop) : `${monsterName(w.monster)} kills`)
  : w.kind === "gather" ? itemName(w.drop)
  : w.kind === "craft" || w.kind === "buy" ? itemName(w.code)
  : w.kind === "task" ? "tasks" : w.kind;

/** Task 063 (C): nothing is left to a character but steps that ended `noslot` — it waits (state/planner.ts start). */
export class BankWait extends Error {}

/**
 * Task 096 (A): never silent — the step this character would take with the day's ceiling lifted, where it is another one and
 * takes gold: "the day's gold: 19,400 of 20,000 spent — not taken: ach:master_miner:0 (2,000 gold)", for the line of the step
 * taken and the day's `goldday` record. Undefined: no ceiling, or it is not what binds this character's gold, or it changes
 * nothing. A second decision — the runtime's alone (the forward model does not ask) — by the core that took the step (S10-07).
 */
export function refused(step: Step, live: World, core: Core = rank): string | undefined {
  const free = unbound(live), world = homed(live), name = step.character;
  if (free === live || !(dayLeft(world, name) < available("gold", free, name))) return undefined;
  let s: Step;
  try { s = core(name, free).step; } catch { return undefined; } // a wait with the ceiling lifted names nothing
  const gold = s.withdraw?.gold ?? 0;
  return s.target !== step.target && gold > 0 ? `${dayLine(world, name)} — not taken: ${s.target} (${gold.toLocaleString("en-US")} gold)` : undefined;
}

/** The next step for one free character. The same World gives the same Step. */
export const decide = (name: string, world: World): Step => rank(name, world).step;
