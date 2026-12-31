// Gear by need (task 009 section 4). One rule for flips and speed-ups alike: a set of craftable pieces is needed
// for a work when making them and then doing the work takes at most NEED_RATIO of the work's hours without them
// (G + H1 ≤ 0.85 × H0; a win that is not there is ∞ hours, so a flip always qualifies). Task 037: with a stage's `pieces`,
// (a) and (b) take (c)'s rule, G ≤ H0 − H1 (ratioOf).
//
// The work a piece can serve:
//   (a) per character that is on, its road to its next combat gate (rule 3's bundle) — the XP monster;
//   (b) task 011: an open kill or drop objective is the fleet's work, not each fighter's — what is left of it less the
//       units of the others' running steps on it, done by whoever is best placed: H0 is the least hours among the
//       characters that are on, meet its other gates and win the monster as config.risk asks with their own pool (∞
//       only when none does); a need of X holds when G + H1(X) ≤ NEED_RATIO × that H0, and an objective has at most
//       one need — the character with the least G + H1, ties to the name;
//   (c) task 027c: per gathering lane, all that is left of it — the road to its last open gate and its open gathering
//       objectives — a tool for its one holder, needed when it pays for itself over that work: G ≤ H0 − H1 (NEED_RATIO
//       is (a)'s and (b)'s: from iron to steel H1 is 0.875 × H0, so G + H1 ≤ 0.85 × H0 could never hold). One need a lane.
//       Task 027d (Alex): it ranks by its payback — the bundle's points × the share of the lane's hours it saves ÷ the hours
//       to make it, `points × (H0 − H1) ÷ H0 ÷ G`, fit when G fits the calendar. Task 046 (A.1): of the tools that pay, the
//       one that saves the most after its cost, the largest (H0 − H1) − G (027c's "the lowest level first" ended).
//   (e) task 044 (Alex, 11-28: a satchel for all): a bag for each character that is on and has none, beyond the bank's bags —
//       the cheapest chain to a bag it may wear, no work and no points (decide.ts takes it beside the fighters' food, by its key).
// Task 027: (a) and (b) are the fighters' (roles.ts fights: a character with no role too) — a worker has no combat road
// and takes no kill objective. The same in consumables.ts consumableNeeds.
// Candidates: pieces with a recipe the character can equip now (a piece its pool already holds is simply not new),
// no rune, artifact, utility or bag, at most ten levels below it (task 032b: or below, where its slot has none inside the ten
// levels and it beats the piece worn there), whose bill of materials is in reach (bank stock
// counts), that someone who is on can source and that have a crafter; the rest are listed as rejected, with why.
// Task 032c (decision 87, Alex: the market, carefully — what the fleet cannot make): a wearable in that window that is no such
// candidate (no recipe, no crafter, a bill out or infinite) and stands in `world.market` is a bought candidate when its lowest
// ask passes the market's fair price (a reference from trades) and purse (market.ts marketQuote; a reference unread yet counts
// as fair, the purchase waits for it) — never a tool, never a piece whose crafter makes it within the stage's number (task
// 077), at most BOUGHT_PER_SLOT a slot beside PER_SLOT's (the highest level, then the lowest ask); its G is its gold at
// goldPerHour plus the trip (no bill, crafter or level road), it is a need by the same rule and bought by the market's step,
// never made (`Need.bought`, `Piece.bought`: no recipe demand). No market: none.
//
// Restated from the hive (src/plan/hive/gear.ts, which the core may not import; it is deleted in the clean-up):
// the candidate filter of `accountCraftableCandidates` (:72-98: equippable, a recipe, the level window, a crafter),
// the planning-grade solve of `fleetBis` (src/plan/hive/ctx.ts:105-129: capped pools, the new pieces as
// extraCandidates — here reach.ts planRec) and the drop pass of `proposeGearGoals` (:154-178: drop the dearest piece,
// keep the drop when it still pays — here: while the need still holds).
//
// Task 053 (A, B): the wall ahead — with a stage's `pieces`, a fighter whose road ends below its gate for want of an XP source
// (bundle.ts `wall`) has the wall solved now, from where the road sees it: the fighter at the wall's level, every reachable
// monster at most two levels above it that pays XP there, the listed pieces, the cheapest set the floor admits (wallsOf).
// That set is a need of the road for every fighter the wall stands before; counted as banked, the road is walked on to the
// next wall, until the gate or a wall no listed set opens. It ranks by its payback as a tool does with H0 ∞ (no road past
// it): the bundle's points ÷ the hours to make it and the walls before it — so ahead of a speed-up, whose hours hold the road.
//
// Bounds (the service has one thread): (a) solves only the current pick (a speed-up) and the four monsters at most two
// levels above the character with the most XP at its level that it does not win now (a flip) — every such monster
// when it wins none — all reachable and giving XP; (b) only objectives on monsters at most ten levels above, and none whose hours no piece could cut enough;
// per slot the three highest-level candidates; at most three drops. What that can miss: a speed-up against a monster
// other than the pick, a flip of a fifth monster or of one three levels up, a lower-level piece whose element suits a
// monster better than a higher one. Pure.

import { catalog, item, itemName, monster as monsterOf } from "../../catalog";
import { canEquip } from "../bis";
import { jobGear, ownedQtyOf } from "../jobgear";
import { CRAFT_SEC, fightSec, fightXp } from "../xp";
import { atlas } from "../../catalog/atlas";
import { GATHER_LANES, NEED_RATIO } from "./config";
import { actionSec, craftTrips, hoursOf, hoursToLevel, killWalk, levelHoursEstimate, levelOf, makePlace, perOf, stepSec } from "./cost";
import { achHours, bundleOf, bundleScore } from "./bundle";
import { isOn, met } from "./gates";
import { pickMonster } from "./pick";
import { fightSecOf, gatherCut, nearestSpot, placeOf, planRec, admitted, setWisdom, toolCut, admits, chAt } from "./reach";
import { bankPlus, wear } from "./forward";
import { possibleMembers } from "./events";
import { crafterOf, fights, roleOf, roleOfCh, rolesOf } from "./roles";
import { available, poolBank, reserved } from "./stock";
import { billOf, coinsOn, fleetSec, rawMade, recipeDemand, tradeOf } from "./supply";
import type { Parent } from "./supply";
import { perUnit, sourceFor, targetsOf } from "./targets";
import { heldOf, smallestParty } from "./party";
import { alchemyStaged, preferred, stageBuy, stageCraft, stageOf } from "./stage";
import { bestOrder, marketQuote } from "./market";
import { GEAR_SLOTS, SLOTS_FOR_TYPE, slotCode } from "../../types/api";
import type { Character } from "../../types/api";
import type { GearRecommendation } from "../types";
import type { Hand, Lane, Step, Target, World } from "./types";

export interface Need {
  for: string;
  work: string;                    // "combat 20 → 25", "highway_patrol (highwayman)", "mining 24 → 30 (tool)"
  key: string;                     // the work's target: lvl:<lane>:<gate> or the objective's key
  monster?: string;                // the monster the pieces are for (a fight)
  pieces: Map<string, number>;     // code → copies, the cheapest set that still qualifies
  H0: number; H1: number; G: number;
  parts: { supply: number; crafts: number; levels: number };
  points: number;                  // the points behind the work
  fit: number; any: number;        // score: points (that fit the deadline) ÷ (G + H1 + the bundle's own hours)
  hours: number;                   // G + H1 + the bundle's own hours
  offered: boolean;                // every piece's crafter is on (section 7)
  bought?: string[];               // task 032c: the pieces bought on the market, not made
  wall?: number;                   // task 053: a wall's level (task 065: the levels left to the wall that asks a piece)
  set?: string[];                  // task 065: (a) and a wall — the codes of the solved set, the pool's pieces with the new ones
}
export interface Rejected { for: string; piece: string; why: string }

const FLIPS = 4, PER_SLOT = 3, DROPS = 3, BOUGHT_PER_SLOT = 2;
// Task 037 (Alex, 11-27: six minutes of work is nothing — such things are to be made): with a stage's `pieces` every fight
// candidate is a listed piece (candidatesOf), and (a) and (b) take (c)'s rule, G ≤ H0 − H1 — written G + H1 ≤ 1 × H0, so ∞
// reads as before; NEED_RATIO for a World with no stage or a stage with no list. S10-21: a v2 file the same, for every set,
// on the list or off it, while the list stands (one a line's `skip` emptied stands no more).
export const ratioOf = (world: World): number => { const st = stageOf(world); return st?.pieces && (st.pieces.length || st.v !== 2) ? 1 : NEED_RATIO; };
const calHOf = (world: World): number => Math.max(0, (Date.parse(world.config.deadline) - world.now) / 3.6e6);
const solve = planRec;

/** Seconds per kill as cost.ts prices it, for a solved set: the fight and the rest × the log, plus the bank trips. */
const killSec = (ch: Character, world: World, monster: string, r: GearRecommendation): number =>
  fightSecOf(r, world, ch.name, monster) + killWalk(ch, world, monster);

/** Task 135 (B): `handTools` — tools under the character's window but inside ten levels of its skill: an event's extra gatherer's alone. */
interface Cands { fight: string[]; tools: string[]; handTools: string[]; rejected: Rejected[]; bought: Set<string>; wall: string[]; /** S10-22: a v2 list's item types with no listed piece in reach — the engine's own there (view.ts). */ aside: string[] }
type OnSale = { code: string; level: number; ask: number };
const candMemo = new WeakMap<World, Map<string, Cands>>();
/** The craftable pieces this character could be given now, and the ones rejected with why. */
export function candidatesOf(ch: Character, world: World): Cands {
  let byName = candMemo.get(world);
  if (!byName) candMemo.set(world, (byName = new Map()));
  const hit = byName.get(ch.name);
  if (hit) return hit;
  // The candidates do not depend on the pool (a piece the pool holds is in the solve anyway, and newPieces counts
  // only what it lacks), so the solves' key holds still while pieces are made and change hands.
  const bySlot = new Map<string, string[]>();
  const tools: string[] = [], handTools: string[] = [], wall: string[] = []; // task 053: wall — every listed piece in reach, whatever its level
  const rejected: Rejected[] = [];
  // task 032b: more than ten levels below the character, a piece is a candidate only where its slot has none inside the ten
  // levels and it beats the piece worn there (the slime shield at combat 31: no shield of 21–31 in reach, an iron shield worn);
  // an empty slot takes none, as before
  const worn = (type: string): number => Math.min(...(SLOTS_FOR_TYPE[type] ?? []).map((s) => item(slotCode(ch, s) ?? "")?.level ?? 0));
  const low = new Map<string, string[]>(), lowRejected = new Map<string, Rejected[]>();
  const buyIn = new Map<string, OnSale[]>(), buyLow = new Map<string, OnSale[]>(); // task 032c: bought, inside and below the window
  const listed = stageOf(world)?.pieces; // task 036 (A.2): with a stage's pieces, only a wearable on the list (made or bought)
  // S10-19 (B): a v2 list prefers — a slot with no listed piece in reach (made or bought) takes the pieces off the list as with no list
  const pref = stageOf(world)?.v === 2, free = new Map<string, string[]>(), freeLow = new Map<string, string[]>();
  const freeBuy = new Map<string, OnSale[]>(), freeBuyLow = new Map<string, OnSale[]>();
  for (const it of catalog().items.values()) {
    const stone = it.type === "rune" || it.type === "artifact"; // a candidate only on the stage's list, whatever its level: its level says nothing of its worth
    if (!SLOTS_FOR_TYPE[it.type] || it.type === "utility" || it.type === "bag" || (stone && !listed)) continue;
    const off = !!listed && it.subtype !== "tool" && !listed.includes(it.code);
    if (off && (!pref || stone)) continue;
    const order = world.market && it.subtype !== "tool" ? bestOrder(world, it.code, ch.name) : undefined; // task 032c: never a tool
    const trade = traded(it.code, world);
    if (!it.craft && !order && !trade) continue;
    const below = !stone && it.level < ch.level - 10;
    // task 135 (B): a tool below the window but inside ten levels of the character's skill (Fourth at combat 50, woodcutting 35: the Gold
    // Axe) is an event's extra gatherer's candidate alone (handTools)
    const skill = it.subtype === "tool" ? it.effects?.find((e) => e.code.endsWith("_gathering"))?.code.slice(0, -"_gathering".length) : undefined;
    const hand = below && !!skill && it.level >= levelOf(ch, skill as Lane) - 10 && roleOfCh(ch, world.config) !== "fighter";
    // task 053: a listed piece below the window is still a wall's candidate (wall), never (a)'s or (b)'s
    const out = below && !hand && (it.subtype === "tool" || !(it.level > worn(it.type)) || !(worn(it.type) > 0));
    if (!canEquip(ch, it) || (out && (!listed || off || it.subtype === "tool"))) continue;
    const reject = (why: string): void => void (off || out || hand ? undefined : below ? lowRejected.set(it.type, [...(lowRejected.get(it.type) ?? []), { for: ch.name, piece: it.code, why }]) : rejected.push({ for: ch.name, piece: it.code, why }));
    // task 032c (A.1): what the fleet cannot make is a bought candidate while it is on sale and the market takes it
    const buy = (why: string): void => {
      if (out) return;
      const q = order && marketQuote(world, ch.name, it.code, 1);
      if (!q) return void (it.craft && reject(why));
      if (q.hours == null) return reject(`${itemName(it.code)}: ${q.why}`);
      const m = off ? (below ? freeBuyLow : freeBuy) : below ? buyLow : buyIn;
      m.set(it.type, [...(m.get(it.type) ?? []), { code: it.code, level: it.level, ask: order!.price }]);
    };
    if (!it.craft && !trade) { buy("no recipe"); continue; }
    // task 079 (D): a stage's `buy` — bought, though its crafter makes it (stageBuys)
    if (stageBuys(world, it.code, ch.name)) { buy(`${itemName(it.code)}: the stage's purchase`); continue; }
    if (it.craft && !crafterOf(it.craft.skill, world)) { buy(`no crafter of ${it.craft.skill}`); continue; }
    // in reach = nothing in its tree out of reach (bank stock counts), and someone that is on can source every leaf
    // task 077 (C): a piece its crafter makes within the stage's number is made, never bought (only what the fleet cannot make)
    const made = !it.craft || (stageCraft(world, it.craft.skill as Lane) ?? 0) >= it.craft.level, miss = made ? reject : buy;
    const bill = billOf(world, ch.name, pieceDemand(it.code, 1, world, ch.name));
    if (bill.out.length) { miss(bill.out.join("; ")); continue; }
    if (!Number.isFinite(bill.hours)) {
      const who = [...bill.leaves.values()].filter((l) => l.kind === "src" && !l.gates.some((g) => g.kind === "event") && !Number.isFinite(fleetSec(l.work, l.gates, world))).map((l) => itemName(l.code));
      const road = bill.gated.filter((g) => !Number.isFinite(g.hours)).map((g) => `${g.lane} ${g.level} for ${itemName(g.code)}`); // task 012
      const ev = bill.events.filter((e) => !Number.isFinite(e.hours)).map((e) => `${itemName(e.code)} (${e.event})`); // task 013
      miss([who.length ? `nobody that is on sources ${who.join(", ")} yet` : "", road.length ? `no XP source on the way to ${road.join(", ")}` : "", ev.length ? `nobody can ever be a member of the event for ${ev.join(", ")}` : ""].filter(Boolean).join("; "));
      continue;
    }
    if (it.subtype === "tool") (hand ? handTools : tools).push(it.code);
    else if (off) (below ? freeLow : free).set(it.type, [...((below ? freeLow : free).get(it.type) ?? []), it.code]);
    else {
      if (listed) wall.push(it.code);
      if (!out) (below ? low : bySlot).set(it.type, [...((below ? low : bySlot).get(it.type) ?? []), it.code]);
    }
  }
  const inside = new Set(bySlot.keys());
  for (const [type, cs] of low) if (!inside.has(type)) bySlot.set(type, cs);
  for (const [type, rs] of lowRejected) if (!inside.has(type)) rejected.push(...rs);
  const covered = new Set([...bySlot.keys(), ...buyIn.keys(), ...buyLow.keys()]); // S10-19 (B): the slots the list holds a piece in reach for
  for (const [type, cs] of free) if (!covered.has(type)) { bySlot.set(type, cs); inside.add(type); }
  for (const [type, cs] of freeLow) if (!covered.has(type) && !free.has(type)) bySlot.set(type, cs);
  for (const [type, cs] of freeBuy) if (!covered.has(type)) buyIn.set(type, cs);
  for (const [type, cs] of freeBuyLow) if (!covered.has(type)) buyLow.set(type, cs);
  const fight = [...bySlot.values()].flatMap((cs) => cs.sort((a, b) => (item(b)!.level - item(a)!.level) || (a < b ? -1 : 1)).slice(0, PER_SLOT));
  // task 032c (A.4): beside them at most BOUGHT_PER_SLOT bought a slot (the window as above: below only where nothing is inside)
  for (const [type, cs] of buyLow) if (!inside.has(type) && !buyIn.has(type)) buyIn.set(type, cs);
  const bought = new Set<string>();
  for (const cs of buyIn.values()) {
    cs.sort((a, b) => b.level - a.level || a.ask - b.ask || (a.code < b.code ? -1 : 1));
    for (const c of cs.slice(0, BOUGHT_PER_SLOT)) { bought.add(c.code); fight.push(c.code); }
    for (const c of cs.slice(BOUGHT_PER_SLOT)) rejected.push({ for: ch.name, piece: c.code, why: `on sale, beyond the ${BOUGHT_PER_SLOT} bought candidates a slot` });
  }
  const aside = pref && listed ? [...new Set(listed.map((c) => item(c)?.type))].filter((t): t is string => !!t && t !== "utility" && t !== "bag" && !covered.has(t)) : []; // a potion or a bag is no fight candidate; a code another catalog lacks, none
  const res = { fight, tools, handTools, rejected, bought, wall: [...wall, ...[...bought].filter((c) => listed?.includes(c) ?? true)], aside }; // S10-19: a v2 slot's own purchase is no wall's
  byName.set(ch.name, res);
  return res;
}

/** A piece an NPC trades for another item and nobody makes (the Life Crystal for its shards, the Enchanted Rune for the raid's coins). Task
 *  124: never an event's (the New Year's Star: the dust's own rule makes it, star.ts). */
export const traded = (code: string, world: World): boolean => !item(code)?.craft && item(code)?.subtype !== "event" && !!tradeOf(code, coinsOn(world));
/** What `qty` more copies of a piece ask: its recipe's materials, or for one an NPC trades itself — its trade a leaf of the bill, past the
 *  copies the bill would find in the bank and the bags. */
function pieceDemand(code: string, qty: number, world: World, name: string): [string, number][] {
  return traded(code, world) ? [[code, qty + available(code, world, name) + (world.bags?.[code] ?? 0)]] : recipeDemand(code, qty);
}

/** Task 079 (D): a piece the stage's `buy` names is a bought candidate of `name` — while a copy of its `when` is banked or worn, the
 *  fleet holds fewer copies than its count (banked, in a bag or worn), and `name` is the fighter the copies go to: the one that
 *  holds a copy (worn or in its bag), else the first fighter that is on. */
function stageBuys(world: World, code: string, name: string): boolean {
  const b = stageBuy(world, code);
  if (!b) return false;
  const when = heldOf(world, b.when), had = heldOf(world, code);
  if (when.bank + when.worn < 1 || had.bank + had.bags + had.worn >= b.count) return false;
  const fs = world.characters.filter((c) => isOn(c.name, world) && roleOf(c.name, world) === "fighter");
  return (fs.find((c) => GEAR_SLOTS.some((g) => slotCode(c, g) === code) || (c.inventory ?? []).some((x) => x.code === code && x.quantity > 0)) ?? fs[0])?.name === name;
}

/** G: the hours to make these pieces — their bill (supply), the crafts, and each crafter's levels where its skill is short.
 *  S10-10: `drops` (a wall's pool, wallsOf) — a piece with no recipe is a monster's drop, its kills in the bill; a bill with
 *  something out of reach (a trade behind a gate) is ∞. */
export function makeHours(pieces: Map<string, number>, ch: Character, world: World, drops = false): { G: number; parts: Need["parts"]; offered: boolean } {
  let memo = mkMemo.get(world); // S10-10: pure on the World, the name, the pieces and `drops` — the walls ask a piece many times
  if (!memo) mkMemo.set(world, (memo = new Map()));
  const key = `${ch.name}|${+drops}|${[...pieces].map(([c, n]) => `${c}:${n}`).join(",")}`;
  const hit = memo.get(key);
  if (hit) return hit;
  const out = makeHours0(pieces, ch, world, drops);
  memo.set(key, out);
  return out;
}
const mkMemo = new WeakMap<World, Map<string, ReturnType<typeof makeHours0>>>();
function makeHours0(pieces: Map<string, number>, ch: Character, world: World, drops: boolean): { G: number; parts: Need["parts"]; offered: boolean } {
  const demand: [string, number][] = [];
  let crafts = 0, offered = true;
  const lv = new Map<string, number>(); // crafter|skill → the highest recipe level asked
  const bought = candidatesOf(ch, world).bought;
  let gold = 0; // task 032c: a bought piece's gold at goldPerHour plus the trip — no bill, crafter or level road
  for (const [code, n] of pieces) {
    if (bought.has(code)) { gold += marketQuote(world, ch.name, code, n)?.hours ?? Infinity; continue; }
    if (traded(code, world)) { demand.push(...pieceDemand(code, n, world, ch.name)); continue; }
    if (drops && !item(code)?.craft) { demand.push([code, n]); continue; }
    const r = item(code)!.craft!;
    demand.push(...recipeDemand(code, n));
    crafts += (n * CRAFT_SEC + stepSec(makePlace({ kind: "craft", code }, world), undefined, craftTrips(code, n, world))) / 3600; // task 012: once per piece code (045: a round trip a bagful)
    const who = crafterOf(r.skill, world)!;
    if (!isOn(who, world)) offered = false;
    const k = `${who}|${r.skill}`;
    lv.set(k, Math.max(lv.get(k) ?? 0, r.level));
  }
  const bill = billOf(world, ch.name, demand);
  let levels = 0;
  for (const [k, L] of lv) {
    const [who, skill] = k.split("|");
    const c = world.characters.find((x) => x.name === who)!;
    // task 054 (A): a craft level the stage trains the craft to anyway is the stage's road, not the piece's (train.ts craftTarget);
    // the piece's wait for it is the training's rank (decide.ts, rule `gate`)
    if (levelOf(c, skill as Lane) < L && !((stageCraft(world, skill as Lane) ?? 0) >= L)) levels += hoursToLevel(skill as Lane, levelOf(c, skill as Lane), L, world, c);
  }
  // S10-10 (`drops`, a pool's piece): a bill with something out of reach is ∞ (candidatesOf leaves such a piece out before)
  return { G: bill.hours + crafts + levels + gold + (drops && bill.out.length ? Infinity : 0), parts: { supply: bill.hours - bill.crafts + gold, crafts: crafts + bill.crafts, levels }, offered };
}

/** The new pieces of a solved set (codes the pool does not hold, with their copies); undefined: a copy short that no recipe makes
 *  (task 053: told apart from a set the pool holds whole). */
function newPieces(r: GearRecommendation, ch: Character, world: World, drops = false): Map<string, number> | undefined {
  const pool = ownedQtyOf(ch, poolBank(world, ch.name));
  for (const h of world.hand ?? []) if (h.to === ch.name && h.from) pool.set(h.code, (pool.get(h.code) ?? 0) + 1); // task 065 (B): a worker's copy handed to it
  const used = new Map<string, number>();
  // task 031: a potion is no piece (candidatesOf leaves utilities out; row B's free potions are at hand, not made — with alchemy
  // nobody's lane its crafter is nobody)
  for (const c of r.codes) if (item(c)?.type !== "utility") used.set(c, (used.get(c) ?? 0) + 1);
  const out = new Map<string, number>();
  for (const [c, n] of used) if (n > (pool.get(c) ?? 0)) out.set(c, n - (pool.get(c) ?? 0));
  const bought = candidatesOf(ch, world).bought; // task 032c: or the market sells it
  return [...out.keys()].every((c) => item(c)?.craft || bought.has(c) || traded(c, world) || (drops && typeof sourceFor(c) !== "string")) ? out : undefined; // a copy short that no recipe makes: no set
}

/**
 * The cheapest set that qualifies for a fight work: solve with every candidate, then drop the dearest new piece
 * while the need holds. `h1` prices the work with a solved set (∞ when it does not win as config.risk asks).
 */
function fightNeed(ch: Character, world: World, monster: string, cands: string[], H0: number, h1: (r: GearRecommendation) => number): { pieces: Map<string, number>; H1: number; mk: ReturnType<typeof makeHours>; codes: string[] } | undefined {
  let extra = cands;
  let best: { pieces: Map<string, number>; H1: number; mk: ReturnType<typeof makeHours>; codes: string[] } | undefined;
  for (let d = 0; d <= DROPS && extra.length; d++) {
    const r = solve(ch, world, monster, extra);
    if (!r || !admits(r, world)) break;
    const pieces = newPieces(r, ch, world);
    if (!pieces?.size) break; // it wins without a new piece
    const H1 = h1(r), mk = makeHours(pieces, ch, world);
    if (mk.G + H1 <= ratioOf(world) * H0) best = { pieces, H1, mk, codes: r.codes };
    else if (best) break; // the set without the dearest piece no longer pays: keep the last that did
    // the dearest new piece goes (a piece nobody can source yet is ∞) and the solve looks again
    const dear = [...pieces.keys()].map((c) => ({ c, g: makeHours(new Map([[c, pieces.get(c)!]]), ch, world).G })).sort((a, b) => b.g - a.g || (a.c < b.c ? -1 : 1))[0].c;
    extra = extra.filter((c) => c !== dear);
  }
  return best;
}

/** What section 4 would make for a fight with this monster, whatever it pays (the check's "safe: a wall or a price"
 *  table): the cheapest flipping set and the hours to make it. */
export function piecesFor(ch: Character, world: World, monster: string): { pieces: Map<string, number>; G: number } | undefined {
  const n = fightNeed(ch, world, monster, candidatesOf(ch, world).fight, Infinity, () => 0);
  return n && { pieces: n.pieces, G: n.mk.G };
}

type Least = { pieces: Map<string, number>; mk: ReturnType<typeof makeHours>; r: GearRecommendation };
/** Task 053: the sets of new pieces the floor admits against a monster — solved with every candidate, then the dearest new
 *  piece of the set left out while the solve is still admitted (the solver may take another piece in its place), a piece it
 *  cannot lose kept. Task 054 (A): every admitted set the pass visits, the caller picks (053 took the cheapest). At most one
 *  solve a candidate. */
function leastSets(ch: Character, world: World, monster: string, cands: string[], drops = false, first = false): Least[] {
  // S10-10 (a pool, `drops`): solved as a pool's set is — the character stripped of its gear (forward.ts wear: its stats with
  // it), the bank empty, what it holds among the extras — so the solve's key (reach.ts solveKey: the owned pool is in it) holds
  // still across Worlds while the pieces are made; newPieces still counts what it holds (the drop pass may leave a held one out)
  const bare = drops ? { ...wear(world, { character: ch.name, wear: {} } as unknown as Step), bank: [] } : undefined;
  const bareCh = bare?.characters.find((c) => c.name === ch.name);
  if (bare) cands = [...new Set([...cands, ...[...ownedQtyOf(ch, poolBank(world, ch.name)).keys()].filter((c) => { const it = item(c); return !!it && !!SLOTS_FOR_TYPE[it.type] && it.type !== "utility"; })])];
  const at = (extra: string[]): Least | undefined => {
    const r = bare && bareCh ? solve(bareCh, bare, monster, extra) : solve(ch, world, monster, extra);
    const pieces = r && admits(r, world) ? newPieces(r, ch, world, drops) : undefined;
    return r && pieces ? { pieces, mk: makeHours(pieces, ch, world, drops), r } : undefined; // no new piece: what it holds opens it
  };
  let cur = at(cands), extra = cands;
  const seen = cur ? [cur] : [];
  if (first) return seen; // S10-10: the set of every candidate alone
  const kept = new Set<string>();
  for (;;) {
    const left = cur && [...cur.pieces.keys()].filter((c) => !kept.has(c));
    if (!cur || !left?.length) return seen;
    const dear = left.map((c) => ({ c, g: makeHours(new Map([[c, cur!.pieces.get(c)!]]), ch, world, drops).G })).sort((a, b) => b.g - a.g || (a.c < b.c ? -1 : 1))[0].c;
    const next = at(extra.filter((c) => c !== dear));
    if (!next) { kept.add(dear); continue; }
    cur = next;
    extra = extra.filter((c) => c !== dear);
    seen.push(next);
  }
}

/** Task 053: a wall on a fighter's road — the level it ends at, the monster the cheapest listed set opens there and that set
 *  (none: no listed set opens a source), G (makeHours on the World with the walls before it banked), H1 the road from the
 *  fighter's level to the gate with the sets of this wall and the ones before it, `ends` the next wall. */
export interface Wall { level: number; monster?: string; pieces: Map<string, number>; G: number; H1: number; ends?: number; mk?: ReturnType<typeof makeHours>; set?: string[] }
/** Task 054 (A.3): the road with the walls' sets — the World with their pieces banked, the hours of each level from the
 *  fighter's own (as wallsOf walks it: the road as it is or a wall's monster with its set, to where the last set ends), and the
 *  pieces (the extras of a solve on it: the capped solve can leave a banked piece out). */
interface Walled { walls: Wall[]; world: World; road: number[]; codes: string[] }
const wallMemo = new WeakMap<World, Map<string, Walled>>();
/** Task 053 (A, B): the walls ahead of a fighter, nearest first (the module's header) — none with no stage's `pieces`. Task 054
 *  (A; 046's rule for the tools): a wall's set is the one that saves the most hours of the road to the gate after its own G —
 *  of every monster's admitted sets the drop pass visits, the least G + H1 (H1 the road to the gate with it; 053 took the least
 *  G); an event's drop is in G as its calendar (supply.ts billOf). Past it the road goes at the better of the road as it is and
 *  each wall's monster with its set (its kill seconds at the wall's level, as cost.ts roadRate's), to the next level where
 *  neither pays: the next wall — its levels past a set's end at the pace before it, so a set that ends early is not charged the
 *  next wall's G. Not the road re-solved with the set banked: its capped solve can leave a banked piece out.
 *  shortcut: the candidates are the fighter's at its own level (every listed piece is of level 40 or less), and a wall's set is
 *  banked without its materials leaving the bank; upgrade when a listed piece is above a fighter's level. Memoised per World.
 *  S10-10: `pool` — the candidates given (season 10's director: every wearable to a level, drops included, a drop's kills in
 *  its G), in place of the stage's listed pieces; `to` — the road ends there (a milestone), not at the bundle's gate: the first
 *  wall is the first level under it with no XP source, H1 runs to it. Absent, as before. */
export const wallsOf = (ch: Character, world: World, pool?: string[], to?: number): Wall[] => walledOf(ch, world, pool, to).walls;
/** Task 054 (A.3): the road with the walls' sets, for gear work (a); undefined while no wall's set carries the road on. */
export function wallRoad(ch: Character, world: World, pool?: string[], to?: number): Walled | undefined {
  const r = walledOf(ch, world, pool, to);
  return r.walls.some((wl) => wl.monster && wl.pieces.size) ? r : undefined;
}
function walledOf(ch: Character, world: World, pool?: string[], to?: number): Walled {
  let byName = wallMemo.get(world);
  if (!byName) wallMemo.set(world, (byName = new Map()));
  const key = pool || to != null ? `${ch.name}|${to ?? ""}|${pool?.join(",") ?? ""}` : ch.name;
  const hit = byName.get(key);
  if (hit) return hit;
  const out: Wall[] = [], road: number[] = [], codes = new Set<string>();
  const res: Walled = { walls: out, world, road, codes: [] };
  byName.set(key, res);
  const fight = !fights(ch.name, world) ? [] : pool ?? (stageOf(world)?.pieces ? candidatesOf(ch, world).wall : []);
  const b0 = fight.length ? bundleOf("combat", ch.name, world) : undefined;
  let first: number | undefined; // S10-10 (`to`): the first level under `to` with no XP source
  if (fight.length && to != null) for (let l = ch.level; l < to; l++) if (!Number.isFinite(hoursToLevel("combat", l, l + 1, world, ch))) { first = l; break; }
  const b = to == null ? b0 : first != null ? { wall: first, next: to } : undefined;
  if (b?.wall == null || b.wall < ch.level) return res;
  const xpNeeded = atlas()?.xpNeeded ?? [];
  const rates: ((l: number) => number)[] = []; // XP a second at a level, of each wall's monster with its set
  let w = world, W = b.wall, H = hoursToLevel("combat", ch.level, W, world, ch), pace = W > ch.level ? H / (W - ch.level) : Infinity;
  for (let l = ch.level; l < W; l++) road.push(hoursToLevel("combat", l, l + 1, world, ch));
  /** The levels from W with the walls' rates so far and `f`, to where neither pays: their hours, the level it ends at, H1. */
  const walk = (f: (l: number) => number): { hs: number[]; l: number; H1: number } => {
    const hs: number[] = [];
    let l = W, h1 = H, p = pace;
    for (; l < b.next; l++) {
      const rate = Math.max(f(l), ...rates.map((g) => g(l)));
      const h = Math.min(hoursToLevel("combat", l, l + 1, world, ch), rate > 0 ? (xpNeeded[l] ?? Infinity) / (rate * 3600) : Infinity);
      if (!Number.isFinite(h)) break;
      hs.push(h);
      h1 += p = h;
    }
    return { hs, l, H1: h1 + (b.next - l) * p }; // past the next wall at the pace before it (bundle.ts)
  };
  while (W < b.next) {
    // the fighter as it will stand at the wall: its own pool, solved as play will solve it there (not a level above's fleet gear)
    const at = chAt(ch, W), wW: World = at === ch ? w : { ...w, characters: w.characters.map((c) => (c.name === ch.name ? at : c)) };
    let best: { monster: string; xp: number; n: Least; rate: (l: number) => number; walk: ReturnType<typeof walk>; score: number } | undefined;
    const rateOf = (m: { level: number; hp: number; type: string; code: string }, r: GearRecommendation): ((l: number) => number) => {
      const sec = killSec(at, wW, m.code, r), wis = setWisdom(at, r);
      return (l: number): number => fightXp(m.level, m.hp, m.type, l, wis) / sec;
    };
    let ms = [...catalog().monsters.values()].filter((m) => !(m.type === "boss" || m.type === "raid_boss" || m.level > W + 2 || fightXp(m.level, m.hp, m.type, W) <= 0 || !nearestSpot(placeOf(ch), "monster", m.code, w)));
    // S10-10 (a pool): the monsters by the road the set of every candidate walks — G + H1's bound, no fewer candidates kill faster
    // (the solver's) — and the drop pass only while it may beat the best. shortcut: a set of more wisdom that kills slower is
    // not bounded so; upgrade if the walls' sets ever turn on wisdom
    const lb = new Map<string, number>();
    if (pool) ms = ms.map((m) => { const n = leastSets(at, wW, m.code, fight, true, true)[0]; lb.set(m.code, n ? walk(rateOf(m, n.r)).H1 : Infinity); return m; }).sort((a, c) => lb.get(a.code)! - lb.get(c.code)! || (a.code < c.code ? -1 : 1));
    for (const m of ms) {
      const xp = fightXp(m.level, m.hp, m.type, W);
      if (pool && (!Number.isFinite(lb.get(m.code)!) || (best && lb.get(m.code)! >= best.score))) break;
      for (const n of leastSets(at, wW, m.code, fight, !!pool)) {
        const rate = rateOf(m, n.r);
        const r = walk(rate), score = n.mk.G + r.H1;
        if (!best || score < best.score || (score === best.score && (n.mk.G < best.n.mk.G || (n.mk.G === best.n.mk.G && xp > best.xp)))) best = { monster: m.code, xp, n, rate, walk: r, score };
      }
    }
    if (!best) { out.push({ level: W, pieces: new Map(), G: Infinity, H1: Infinity }); break; }
    rates.push(best.rate);
    w = { ...w, bank: bankPlus(w.bank, best.n.pieces) };
    for (const c of best.n.pieces.keys()) codes.add(c);
    road.push(...best.walk.hs);
    for (const h of best.walk.hs) H += pace = h;
    const l = best.walk.l;
    out.push({ level: W, monster: best.monster, pieces: best.n.pieces, G: best.n.mk.G, mk: best.n.mk, H1: best.walk.H1, set: best.n.r.codes, ...(l < b.next ? { ends: l } : {}) });
    W = l;
    if (to != null) break; // S10-10: the first wall alone — past its set's end the road goes at the pace before it
  }
  res.world = w;
  res.codes = [...codes];
  return res;
}
/** Task 053: "the Goblin Guard opens with an Obsidian Battleaxe" — a wall's set in words. */
export const wallText = (wl: Wall): string => {
  const one = (code: string, n: number): string => { const s = itemName(code); return `${n > 1 ? n : /^[aeiou]/i.test(s) ? "an" : "a"} ${s}`; };
  return wl.monster ? `the ${monsterOf(wl.monster)?.name ?? wl.monster} opens with ${[...wl.pieces].map(([c, n]) => one(c, n)).join(" and ") || "what it holds"}` : "no listed set opens an XP source there";
};

/** Task 032c: the bought pieces of a set, for its Need. */
const boughtOf = (pieces: Map<string, number>, c: Cands): { bought?: string[] } => { const b = [...pieces.keys()].filter((x) => c.bought.has(x)); return b.length ? { bought: b } : {}; };

const needMemo = new WeakMap<World, Map<string, { needs: Need[]; rejected: Rejected[] }>>();
/** Every character's gear needs (characters that are on), and the candidates rejected. `name` is the deciding
 *  character: its `current` is the step it just finished, so only the others' steps count as in flight (rank()'s
 *  inFlight). Memoised per World and name. */
export function gearNeeds(world: World, name = ""): { needs: Need[]; rejected: Rejected[] } {
  let byName = needMemo.get(world);
  if (!byName) needMemo.set(world, (byName = new Map()));
  const hit = byName.get(name);
  if (hit) return hit;
  const needs: Need[] = [];
  const rejected: Rejected[] = [];
  const calH = calHOf(world);
  const xpNeeded = atlas()?.xpNeeded ?? [];
  const gMins = new Map<string, number>(); // per character: no set of its candidates is cheaper to make
  const gMin = (ch: Character, fight: string[]): number => {
    let g = gMins.get(ch.name);
    if (g == null) gMins.set(ch.name, (g = Math.min(...fight.map((code) => makeHours(new Map([[code, 1]]), ch, world).G))));
    return g;
  };
  const holders = rolesOf(world.characters, world.config, [], alchemyStaged(world)); // no targets: no event lane's second and third gatherer
  for (const ch of world.characters) {
    if (!isOn(ch.name, world)) continue;
    const c = candidatesOf(ch, world);
    rejected.push(...c.rejected);
    const L = ch.level;
    const push = (n: Omit<Need, "for">): void => void needs.push({ for: ch.name, ...n });

    // (a) the road to the next combat gate, judged on its next ten levels at most (the levels section 2 solves; a far
    // gate — grand_master at 50 — is reached a wall at a time); the score's hours run to the gate or the wall
    const b = fights(ch.name, world) ? bundleOf("combat", ch.name, world) : null; // task 027: a worker has no combat road
    if (b && c.fight.length) {
      const end = Math.min(b.next, L + 10);
      // task 054 (A.3): a walled road is priced as the plan will walk it — with the walls' sets (053), their pieces banked and
      // in every solve — not with its walled levels at the pace before them (027e): there H0 was ∞, so the drop pass walked to
      // the cheapest set and a speed-up that opens no wall outscored a flip that does (the Dreadful Shield: the Goblin Wolfrider
      // from 41–42, worth about 105 h a fighter on the walls' road, report 053's D)
      const wr = wallRoad(ch, world), aw = wr?.world ?? world;
      const cands = wr ? [...c.fight, ...wr.codes.filter((x) => !c.fight.includes(x))] : c.fight;
      const own = (l: number): number => (wr && l - L < wr.road.length ? wr.road[l - L] : levelHoursEstimate("combat", l, world, ch));
      let H0 = 0, rest = 0, pace = Infinity, unpaced = 0; // past the horizon: each level at the pace of the last one priced
      for (let l = L; l < b.next; l++) {
        const h = own(l);
        if (Number.isFinite(h)) pace = h;
        if (l < end) H0 += h;
        else if (Number.isFinite(pace)) rest += Number.isFinite(h) ? h : pace;
        else unpaced++;
      }
      const cur = pickMonster(ch, aw, new Set());
      const ok = (code: string): boolean => {
        const m = monsterOf(code);
        return !!m && m.type !== "boss" && m.type !== "raid_boss" && fightXp(m.level, m.hp, m.type, L) > 0 && !!nearestSpot(placeOf(ch), "monster", code, world);
      };
      // the current pick (a speed-up), and the four monsters at most two levels up with the most XP at this level that
      // it does not win now (a flip) — all of them when it wins none (no XP source at all: any flip is the way on)
      const flips = [...catalog().monsters.values()].filter((m) => m.level <= L + 2 && ok(m.code) && !admitted(ch, aw, m.code))
        .sort((x, y) => fightXp(y.level, y.hp, y.type, L) - fightXp(x.level, x.hp, x.type, L) || (x.code < y.code ? -1 : 1)).slice(0, cur ? FLIPS : Infinity).map((m) => m.code);
      const short = [...new Set([cur?.monster ?? "", ...flips])].filter(Boolean);
      let best: { monster: string; pieces: Map<string, number>; H1: number; mk: ReturnType<typeof makeHours>; codes: string[] } | undefined;
      for (const m of short) {
        const mon = monsterOf(m)!;
        // H1: per level to the gate, the better of the pool's own pick and this monster with the new set
        const h1 = (r: GearRecommendation): number => {
          if (!admits(r, aw)) return Infinity;
          const sec = killSec(ch, aw, m, r), wis = setWisdom(ch, r); // task 012: XP with the new set's wisdom
          let h = 0, pace = Infinity;
          for (let l = L; l < end; l++) {
            const xp = fightXp(mon.level, mon.hp, mon.type, l, wis);
            const hl = Math.min(own(l), xp > 0 ? (xpNeeded[l] ?? Infinity) / ((xp / sec) * 3600) : Infinity);
            if (Number.isFinite(hl)) pace = hl;
            h += Number.isFinite(hl) ? hl : pace; // task 027e (C.2): a walled level at the pace of the last level priced, as `rest`
          }
          return h;
        };
        const n = fightNeed(ch, aw, m, cands, H0, h1);
        if (n && (!best || n.mk.G + n.H1 < best.mk.G + best.H1)) best = { monster: m, ...n };
      }
      if (best) {
        const s = bundleScore(b, best.mk.G + best.H1 + rest + (unpaced ? (unpaced * best.H1) / Math.max(1, end - L) : 0), calH); // 027e: never 0 × ∞
        push({ work: `combat ${L} → ${end}${end < b.next ? ` (of ${b.next})` : ""}`, key: `lvl:combat:${b.next}`, monster: best.monster, pieces: best.pieces, H0, H1: best.H1, G: best.mk.G, parts: best.mk.parts, points: s.points, fit: s.fit, any: s.any, hours: s.hours, offered: best.mk.offered, set: best.codes, ...boughtOf(best.pieces, c) });
      }
      // task 053 (A, B): each wall ahead is a need of the road now — its payback: the points ÷ its hours to make and the walls'
      // before it (the module's header)
      let made = 0;
      for (const wl of wallsOf(ch, world)) {
        if (!wl.monster || !wl.mk || !Number.isFinite(wl.H1)) break;
        if (!wl.pieces.size) continue; // what it holds opens this wall (the road's capped solve left a banked piece out)
        made += wl.G;
        const s = bundleScore(b, made + wl.H1, calH), k = s.hours / Math.max(made, 1e-6);
        push({ work: `the wall at ${wl.level}: ${wallText(wl)}`, key: `lvl:combat:${b.next}`, monster: wl.monster, pieces: wl.pieces, H0: Infinity, H1: wl.H1, G: wl.G, parts: wl.mk.parts, points: s.points, fit: s.fit * k, any: s.any * k, hours: s.hours, offered: wl.mk.offered, wall: wl.level, set: wl.set, ...boughtOf(wl.pieces, c) });
      }
    }

    // (c) task 027c: a tool for the lane's one holder (no event lane's extra gatherer) when it pays for itself over all
    // that is left of the lane — the road to its last open gate and its open gathering objectives: G ≤ H0 − H1
    for (const lane of holders[ch.name] ?? []) {
      if (!GATHER_LANES.includes(lane) || !c.tools.length) continue;
      const cut0 = gatherCut(ch, world, lane);
      // task 044: the set's cut is the held tool's and the rest's (the altar doll's, since artifactsFor keeps it) — a tool is judged
      // against the tool it replaces
      const held = toolCut(jobGear(ch, poolBank(world, ch.name), { kind: "gather", skill: lane })?.weapon, lane), rest = cut0 - held;
      // task 046 (A.1; Alex: the tool that saves most, made first): of the tools that improve on the one held and pay, the one
      // that saves the most hours after its own cost, (H0 − H1) − G; ties to the larger cut, then the code (027c's "the lowest
      // level first" ends: a crafter's level road is in G)
      const tools = c.tools.map((code) => ({ code, cut: toolCut(code, lane) })).filter((x) => x.cut > held).sort((a, b) => b.cut - a.cut || (a.code < b.code ? -1 : 1));
      if (!tools.length) continue;
      const L = levelOf(ch, lane);
      const objs = targetsOf(world).filter((t) => t.work.kind === "gather" && t.achievement && !t.filler && catalog().resources.get(t.work.resource)?.skill === lane && t.gates.every((g) => (g.kind === "level" && g.lane === lane) || met(g, ch, world)));
      const last = Math.max(L, ...targetsOf(world).map((t) => (t.work.kind === "level" && t.work.lane === lane ? t.work.to : 0)));
      let H0 = objs.reduce((s, t) => s + hoursOf(t, ch, world), 0);
      for (let l = L; l < last; l++) { const h = hoursToLevel(lane, l, l + 1, world, ch); if (!Number.isFinite(h)) break; H0 += h; } // the road as far as it goes
      if (!(H0 > 0)) continue;
      let pick: { tool: (typeof tools)[number]; H1: number; mk: ReturnType<typeof makeHours> } | undefined;
      for (const tool of tools) {
        const H1 = H0 * ((1 - Math.min(0.9, rest + tool.cut)) / (1 - cut0)); // shortcut: the whole work's hours scale with the gather cooldown
        const mk = makeHours(new Map([[tool.code, 1]]), ch, world);
        if (mk.G <= H0 - H1 && (!pick || H0 - H1 - mk.G > H0 - pick.H1 - pick.mk.G)) pick = { tool, H1, mk }; // strict: a tie keeps the larger cut
      }
      if (!pick) continue;
      const { tool, H1, mk } = pick, pieces = new Map([[tool.code, 1]]);
      const lb = bundleOf(lane, ch.name, world);
      const s0 = lb && Number.isFinite(lb.hGate) ? bundleScore(lb, mk.G + H1, calH)
        : ((points, hours) => ({ points, hours }))(objs.reduce((p, t) => p + t.points * (world.config.weight[t.achievement!] ?? 1), 0), mk.G + H1);
      const any = (s0.points * (H0 - H1)) / H0 / Math.max(mk.G, 1e-6); // task 027d (Alex): its payback, not the lane's whole hours
      const s = { ...s0, any, fit: mk.G <= calH ? any : 0 };
      push({ work: `${lane} ${L} → ${last} and ${objs.length} gathering objective${objs.length === 1 ? "" : "s"} (tool: ${(H0 - H1).toFixed(1)} h saved)`, key: lb && Number.isFinite(lb.hGate) ? `lvl:${lane}:${lb.next}` : objs[0]?.key ?? `lvl:${lane}:${last}`, pieces, H0, H1, G: mk.G, parts: mk.parts, points: s.points, fit: s.fit, any: s.any, hours: s.hours, offered: mk.offered });
    }
    // (c) task 135 (B): an event's extra gatherer — a member of an event node's spawns, no fighter, that does not hold the node's lane
    // (Fourth by the stage's `hands`) — the lane's tool by the same rule on its own hours there: H0 its share of the gathers the open listed gathering
    // objectives still ask at that node (every possible member's pace) × its seconds a gather, H1 the same with the tool
    const xtools = roleOf(ch.name, world) === "fighter" ? [] : [...c.tools, ...c.handTools]; // a fighter holds no lane (roles.ts rolesOf)
    for (const ev of xtools.length ? catalog().events.values() : []) {
      const node = ev.content.type === "resource" ? catalog().resources.get(ev.content.code) : undefined, lane = node?.skill as Lane | undefined;
      if (!node || !lane || !GATHER_LANES.includes(lane) || holders[ch.name]?.includes(lane) || levelOf(ch, lane) < node.level) continue; // a role below the node's level is turned away there
      const mem = possibleMembers(ev, world), me = mem.find((m) => m.name === ch.name);
      const objs = me ? targetsOf(world).filter((t) => t.work.kind === "gather" && t.work.resource === node.code && t.achievement && !t.filler) : [];
      const acts = Math.max(0, ...objs.map((t) => t.left * perOf(t.work))); // one gather serves every objective at the node
      if (!me || !(acts > 0) || !Number.isFinite(me.sec)) continue;
      const cut0 = gatherCut(ch, world, lane), held = toolCut(jobGear(ch, poolBank(world, ch.name), { kind: "gather", skill: lane })?.weapon, lane), rest = cut0 - held;
      // its share of the gathers (its pace ÷ every member's) × its seconds a gather
      const rate = mem.reduce((t, m) => t + 1 / m.sec, 0), hoursAt = (sec: number): number => acts / (rate - 1 / me.sec + 1 / sec) / 3600;
      const H0 = hoursAt(me.sec);
      let pick: { code: string; cut: number; H1: number; mk: ReturnType<typeof makeHours> } | undefined;
      for (const tool of xtools.map((code) => ({ code, cut: toolCut(code, lane) })).filter((x) => x.cut > held).sort((a, b) => b.cut - a.cut || (a.code < b.code ? -1 : 1))) {
        const H1 = hoursAt(me.sec * ((1 - Math.min(0.9, rest + tool.cut)) / (1 - cut0))), mk = makeHours(new Map([[tool.code, 1]]), ch, world); // the holder's shortcut
        if (mk.G <= H0 - H1 && (!pick || H0 - H1 - mk.G > H0 - pick.H1 - pick.mk.G)) pick = { ...tool, H1, mk };
      }
      if (!pick) continue;
      const { H1, mk } = pick, points = objs.reduce((p, t) => p + t.points * (world.config.weight[t.achievement!] ?? 1), 0), any = (points * (H0 - H1)) / H0 / Math.max(mk.G, 1e-6);
      push({ work: `${lane} at the ${ev.name}'s ${node.name} beside the lane's holder, ${objs.length} gathering objective${objs.length === 1 ? "" : "s"} (tool: ${(H0 - H1).toFixed(1)} h saved)`, key: objs[0].key, pieces: new Map([[pick.code, 1]]), H0, H1, G: mk.G, parts: mk.parts, points, fit: mk.G <= calH ? any : 0, any, hours: mk.G + H1, offered: mk.offered });
    }
  }

  // (b) open kill and drop objectives: the fleet's work (settled point 4 of task 011)
  const inFlight = (key: string): number => Object.entries(world.current).reduce((s, [n, x]) => s + (n !== name && x && x.target === key && x.as !== "level" && x.as !== "fallback" ? x.units : 0), 0);
  for (const t of targetsOf(world)) {
    if (t.work.kind !== "kill" || !t.achievement || t.filler) continue;
    const m = monsterOf(t.work.monster);
    const left = t.left - inFlight(t.key);
    if (!m || left <= 0) continue;
    const per = perOf(t.work);
    // task 013: an event monster's kill objective is a need like any other — its work is done at the spawns
    const evOn = !!(world.config.events ?? 1);
    const able = world.characters.filter((ch) => isOn(ch.name, world) && fights(ch.name, world) && t.gates.every((g) => g.kind === "win" || (evOn && g.kind === "event") || met(g, ch, world)));
    let H0 = Infinity;
    for (const ch of able) if (admitted(ch, world, m.code)) H0 = Math.min(H0, (left * actionSec(t.work, ch, world) * per) / 3600);
    let best: Need | undefined;
    for (const ch of able) {
      const c = candidatesOf(ch, world);
      if (!c.fight.length || m.level > ch.level + 10 || !(gMin(ch, c.fight) <= ratioOf(world) * H0)) continue; // G + H1 ≤ ratio × H0 cannot hold: no solve
      const n = fightNeed(ch, world, m.code, c.fight, H0, (r) => Math.min(H0, (left * killSec(ch, world, m.code, r) * per) / 3600));
      if (!n || (best && (n.mk.G + n.H1 > best.G + best.H1 || (n.mk.G + n.H1 === best.G + best.H1 && ch.name > best.for)))) continue;
      const pts = t.points * (world.config.weight[t.achievement] ?? 1);
      const rest = achHours(t.achievement, ch.name, world) - hoursOf(t, ch, world); // the achievement's other objectives
      const hours = n.mk.G + n.H1 + Math.max(0, Number.isFinite(rest) ? rest : 0);
      best = { for: ch.name, work: `${t.achievement} (${m.code})`, key: t.key, monster: m.code, pieces: n.pieces, H0, H1: n.H1, G: n.mk.G, parts: n.mk.parts, points: pts, fit: hours <= calH ? pts / hours : 0, any: pts / hours, hours, offered: n.mk.offered, ...boughtOf(n.pieces, c) };
    }
    if (best) needs.push(best);
  }

  // (d) task 039b (B): a boss a listed achievement asks — the smallest party of fighters that passes the floor with every listed
  // piece made (party.ts smallestParty); the pieces of its winning set its members lack (on the stage's list, not in the bank)
  // are asked for the member the solver gives each to, one need a piece, so the cheapest chain goes first. Nothing for a boss
  // no party passes; nothing with no stage's achievements (a World with no stages decides as before).
  if (stageOf(world)?.achievements) {
    const listed = stageOf(world)?.pieces;
    const bosses = new Map<string, Target[]>();
    for (const t of targetsOf(world)) if (t.work.kind === "kill" && t.achievement && !t.filler && preferred(world, t.achievement) && t.gates.some((g) => g.kind === "group") && !t.gates.some((g) => g.kind === "raid") && t.left - inFlight(t.key) > 0) bosses.set(t.work.monster, [...(bosses.get(t.work.monster) ?? []), t]);
    for (const [boss, ts] of bosses) {
      const able = world.characters.filter((c) => isOn(c.name, world) && fights(c.name, world) && ts.every((t) => t.gates.every((g) => g.kind === "group" || met(g, c, world))));
      const plan = smallestParty(world, boss, able);
      if (!plan) continue;
      const pts = ts.reduce((s, t) => s + t.points * (world.config.weight[t.achievement!] ?? 1), 0);
      // task 133 (B): a drop rolls a member a win (the journal's `party` records); shortcut: a kill at its cooldown alone
      const kills = ts.reduce((s, t) => s + (t.left - inFlight(t.key)) * (t.work.kind === "kill" && t.work.drop ? perUnit(monsterOf(boss)!.drops, t.work.drop) / plan.members.length : 1), 0);
      const H1 = (kills * fightSec(plan.turns)) / 3600;
      const work = `party: ${ts.map((t) => t.achievement).join(", ")} (${boss}: ${plan.members.map((x) => x.name).join(" + ")}, ${Math.round(plan.p * 100)}%)`;
      const took = new Map<string, number>(); // the bank's copies the members before took
      for (const mem of plan.members) {
        const c = world.characters.find((x) => x.name === mem.name)!, cands = candidatesOf(c, world);
        const stock = ownedQtyOf(c, poolBank(world, c.name));
        const used = new Map<string, number>();
        for (const code of mem.codes) if (item(code)?.type !== "utility") used.set(code, (used.get(code) ?? 0) + 1);
        for (const [code, n] of used) {
          const have = Math.max(0, (stock.get(code) ?? 0) - (took.get(code) ?? 0));
          const worn = GEAR_SLOTS.filter((g) => slotCode(c, g) === code).length;
          took.set(code, (took.get(code) ?? 0) + Math.max(0, Math.min(n, have) - worn));
          if (n <= have || (listed && !listed.includes(code)) || !(item(code)?.craft || cands.bought.has(code) || traded(code, world))) continue;
          const pieces = new Map([[code, n - have]]), mk = makeHours(pieces, c, world), hours = mk.G + H1;
          needs.push({ for: c.name, work, key: ts[0].key, monster: boss, pieces, H0: Infinity, H1, G: mk.G, parts: mk.parts, points: pts, fit: hours <= calH ? pts / hours : 0, any: pts / hours, hours, offered: mk.offered, ...boughtOf(pieces, cands) });
        }
      }
    }
  }
  // (f) task 048 (A.4): a listed piece whose chain needs an event's drop (the demon's horns: the conjurer cloak) is asked for,
  // one copy, while no other work asks it, no character that is on wears or carries one and the bank holds none — for the
  // first fighter by name it is a candidate of. No work behind it and no points, as a bag (e): a worker makes it after the
  // scored pieces (decide.ts, by its key), no fighter hunts for it; it waits for the event (its other materials wait for the
  // drop: decide.ts), and the event's demand counts it (events.ts).
  // shortcut: one copy for the fleet; upgrade when a party asks one a member
  const listedF = stageOf(world)?.pieces;
  if (listedF) {
    const asked = new Set(needs.flatMap((n) => [...n.pieces.keys()]));
    const holds = (code: string): boolean => world.bank.some((b) => b.code === code && b.quantity >= 1) || (world.bags?.[code] ?? 0) >= 1
      || world.characters.some((c) => isOn(c.name, world) && (GEAR_SLOTS.some((g) => slotCode(c, g) === code) || (c.inventory ?? []).some((s) => s.code === code && s.quantity > 0)));
    for (const code of listedF) {
      if (asked.has(code) || !eventDrop(code) || holds(code)) continue;
      const ch = world.characters.find((c) => isOn(c.name, world) && fights(c.name, world) && candidatesOf(c, world).fight.includes(code));
      const b = ch && bundleOf("combat", ch.name, world);
      if (!ch || !b) continue;
      const pieces = new Map([[code, 1]]), mk = makeHours(pieces, ch, world);
      if (Number.isFinite(mk.G)) needs.push({ for: ch.name, work: `the stage's ${itemName(code)}: an event's drop`, key: `lvl:combat:${b.next}`, pieces, H0: Infinity, H1: 0, G: mk.G, parts: mk.parts, points: 0, fit: 0, any: 0, hours: mk.G, offered: mk.offered });
    }
  }
  // (h) task 138 (B): the stage's `make` — a listed piece made up to its count, worn and banked together, though no work asks it: the
  // copies the count lacks past those held (banked, worn, in a bag — a copy on its way to the bank decide.ts takes off) and past what the
  // works above ask. For "the stage", no work behind it and no points, as (e) and (f): its craft is a worker's rule `fed` once the bank
  // feeds it; its leaves rule `fed`'s after the dated work and a capped fighter's rule `kit`'s after the kit, both ahead of the scored ones
  // (decide.ts); its crafter's, a worker that is on.
  for (const [code, m] of Object.entries(stageOf(world)?.make ?? {})) {
    const asked = new Map<string, number>();
    for (const n of needs) if (n.offered && n.pieces.has(code)) asked.set(n.for, Math.max(asked.get(n.for) ?? 0, n.pieces.get(code)!));
    const short = makeShort(world, code) - [...asked.values()].reduce((t, k) => t + k, 0), ch = makeBy(world, code);
    // its bill out of reach: no need (makeOut says why); an event's drop nobody can go for (G ∞) still asks — the piece waits and says so
    if (!ch || short < 1 || billOf(world, ch.name, recipeDemand(code, short)).out.length) continue;
    const pieces = new Map([[code, short]]), mk = makeHours(pieces, ch, world);
    needs.push({ for: `the stage's make ×${m.count}`, work: `the stage's make: ${short} of ${m.count} short, worn and banked`, key: `make:${code}`, pieces, H0: Infinity, H1: 0, G: mk.G, parts: mk.parts, points: 0, fit: 0, any: 0, hours: mk.G, offered: mk.offered });
  }
  // (e) task 044 (A.2; Alex, 11-28: a satchel for all): a bag for each character that is on and wears or carries none, beyond
  // the bags the bank holds (the first by name take those) — the bag with the cheapest chain it may wear (a recipe and a crafter:
  // the satchel), one copy. No work behind it and no points: decide.ts takes it with the fighters' food after the scored ones.
  const bags = [...catalog().items.values()].filter((it) => it.type === "bag" && it.craft && crafterOf(it.craft.skill, world));
  let spare = world.bank.reduce((t, b) => t + (item(b.code)?.type === "bag" ? Math.floor(b.quantity + 1e-9) : 0), 0);
  for (const ch of world.characters) {
    if (!isOn(ch.name, world) || slotCode(ch, "bag") || (ch.inventory ?? []).some((s) => s.quantity > 0 && item(s.code)?.type === "bag") || spare-- > 0) continue;
    const best = bags.filter((it) => canEquip(ch, it)).map((it) => ({ code: it.code, mk: makeHours(new Map([[it.code, 1]]), ch, world) }))
      .filter((x) => Number.isFinite(x.mk.G)).sort((a, b) => a.mk.G - b.mk.G || (a.code < b.code ? -1 : 1))[0];
    if (best) needs.push({ for: ch.name, work: "a bag", key: `bag:${ch.name}`, pieces: new Map([[best.code, 1]]), H0: 0, H1: 0, G: best.mk.G, parts: best.mk.parts, points: 0, fit: 0, any: 0, hours: best.mk.G, offered: best.mk.offered });
  }
  const out = { needs, rejected };
  byName.set(name, out);
  return out;
}

/** Task 138 (B): the copies a `make` line lacks past those held (banked, worn, in a bag — a copy on its way to the bank decide.ts takes off). */
const makeShort = (world: World, code: string): number => { const h = heldOf(world, code); return (stageOf(world)?.make?.[code]?.count ?? 0) - h.bank - h.worn - h.bags + (world.bags?.[code] ?? 0); };
/** Task 138 (B): its maker — the holder of its craft, a worker that is on (a fighter forges only what a fighter needs: decide.ts). */
const makeBy = (world: World, code: string): Character | undefined => { const r = item(code)?.craft; return r ? world.characters.find((c) => c.name === crafterOf(r.skill, world) && isOn(c.name, world) && roleOf(c.name, world) === "worker") : undefined; };
/** Task 138 (B): why a `make` line short of its count asks nothing — no holder of its craft on, or a leaf of its bill out of reach (the
 *  Stage card's line); undefined: held, or asked. */
export function makeOut(world: World, code: string): string | undefined {
  const m = stageOf(world)?.make?.[code], n = makeShort(world, code), ch = makeBy(world, code);
  if (!m || n < 1) return undefined;
  if (!ch) return `the stage's make ×${m.count}: no worker that is on holds ${item(code)?.craft?.skill}`;
  const out = billOf(world, ch.name, recipeDemand(code, n)).out;
  return out.length ? `the stage's make ×${m.count}: ${out.join("; ")}` : undefined;
}

/** Task 065 (B): a copy of a listed piece (no tool, bag, artifact, rune or potion) that a fighter's road — gear work (a) and its
 *  walls — asks is that fighter's: the road's solved set holds it and the fighter wears, carries and has booked (its running
 *  step's set) none. The bank's copies no running step has booked go first, then the copies the workers that are on wear (account order), each to the asker with the fewest levels left to the
 *  wall that asks it (0: asked now), a tie to the name. A copy a fighter wears is never handed. Read on the World without a
 *  handover; state/planner.ts puts it in the decision's World (`World.hand`): a worn copy counts as held by its fighter, out of
 *  its worker's sets, banked at its next reset; a banked copy is out of the workers' and the other fighters' pools. */
export function handOver(world: World): Hand[] {
  const listed = stageOf(world)?.pieces;
  if (!listed) return [];
  const road = gearNeeds(world).needs.filter((n) => n.offered && n.key.startsWith("lvl:combat:") && roleOf(n.for, world) === "fighter");
  const out: Hand[] = [];
  for (const code of listed) {
    const it = item(code);
    if (!it || it.subtype === "tool" || ["bag", "artifact", "rune", "utility"].includes(it.type)) continue;
    const left = new Map<string, number>();
    for (const n of road) {
      const f = world.characters.find((c) => c.name === n.for)!;
      if (!(n.set ?? [...n.pieces.keys()]).includes(code) || GEAR_SLOTS.some((g) => slotCode(f, g) === code) || (f.inventory ?? []).some((s) => s.code === code && s.quantity > 0)
        || Object.values(world.current[f.name]?.wear ?? {}).includes(code)) continue;
      left.set(f.name, Math.min(left.get(f.name) ?? Infinity, Math.max(0, (n.wall ?? f.level) - f.level)));
    }
    const askers = [...left].sort((a, b) => a[1] - b[1] || (a[0] < b[0] ? -1 : 1)).map(([n]) => n);
    const banked = Math.max(0, Math.floor(world.bank.reduce((t, b) => t + (b.code === code ? b.quantity : 0), 0) - (reserved(world).get(code) ?? 0) + 1e-9));
    const from: (string | undefined)[] = [...Array(banked).fill(undefined), ...world.characters.filter((c) => isOn(c.name, world) && roleOf(c.name, world) === "worker").flatMap((c) => GEAR_SLOTS.filter((g) => slotCode(c, g) === code).map(() => c.name))];
    askers.slice(0, from.length).forEach((to, i) => out.push({ code, to, ...(from[i] ? { from: from[i] } : {}) }));
  }
  return out;
}

/** A piece the offered needs ask for: the copies per fighter, whose work each copy is, the best-scoring need. */
export interface Piece { copies: Map<string, number>; works: Map<string, string>; best: Need; bought?: boolean }
/** The pieces of every offered need (rank()'s gear parents; task 013: also the event demand's, events.ts). */
export function gearPieces(world: World, name = ""): Map<string, Piece> {
  const pieces = new Map<string, Piece>();
  for (const n of gearNeeds(world, name).needs) {
    if (!n.offered) continue; // section 7: the crafter is not on
    for (const [code, k] of n.pieces) {
      const e: Piece = pieces.get(code) ?? { copies: new Map(), works: new Map(), best: n };
      e.copies.set(n.for, Math.max(e.copies.get(n.for) ?? 0, k));
      e.works.set(n.for, e.works.has(n.for) ? `${e.works.get(n.for)}; ${n.work}` : n.work); // task 011: each copy says whose work it is
      if (n.fit > e.best.fit || (n.fit === e.best.fit && n.any > e.best.any)) e.best = n;
      if (n.bought?.includes(code)) e.bought = true; // task 032c
      pieces.set(code, e);
    }
  }
  return pieces;
}
/** A piece as a parent of supply: its copies less `inFlight` (the others' gear steps on it), its recipe's materials (task 032c:
 *  none for a piece bought on the market). */
export function pieceParent(code: string, p: Piece, qty: number, world: World, name: string): Parent {
  const demand = p.bought ? [] : pieceDemand(code, qty, world, name);
  const b = billOf(world, name, demand);
  // task 048 (A.4): the events whose drop the bill is short of — the piece waits for them; task 049: its materials may be bought
  // task 140 (B): not for one the bank's raw makes while its event is down (the Magic Sap of the wood: supply.ts supplyNeeds makes it)
  const vb = new Map<string, number>(), raw = (e: { code: string; qty: number }): boolean => { const s = sourceFor(e.code); return typeof s !== "string" && rawMade(world, name, e.code, s.gates, e.qty, vb) >= e.qty - 1e-9; };
  const waits = [...new Set(b.events.filter((e) => !raw(e)).map((e) => e.event))];
  return { key: `gear:${code}`, label: `${itemName(code)} for ${p.best.for} (${p.best.work})`, points: p.best.points, fit: p.best.fit, any: p.best.any, hours: p.best.hours, demand, gated: b.gated, ...(waits.length ? { waits } : {}), buys: true, copies: Math.max(1, Math.ceil(qty - 1e-9)) };
}

const evDropMemo = new Map<string, boolean>();
/** Task 048 (A.4): whether a recipe's chain needs an event-only material (its field source carries an event gate: the demon's
 *  horn). Static: the catalog's recipes and sources. */
export function eventDrop(code: string, depth = 0): boolean {
  let hit = evDropMemo.get(code);
  if (hit != null) return hit;
  const r = item(code)?.craft;
  hit = !!r && depth <= 4 && r.items.some((g) => { const s = sourceFor(g.code); return (typeof s !== "string" && s.gates.some((x) => x.kind === "event")) || eventDrop(g.code, depth + 1); });
  evDropMemo.set(code, hit);
  return hit;
}
