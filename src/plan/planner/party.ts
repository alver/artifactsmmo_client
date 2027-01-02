// Task 039: a boss fought by two or three of ours — the solver's party and its verdict; task 039b: its pieces are needs (gear.ts
// work (d)); task 039c: the party's step (partyChoice, below; decide.ts takes it, state/planner.ts writes it into every member's
// queue, state/queue.ts runs it). Pure.
//
// Each member wears the set the solver gives it (bis.ts bestInSlot on fightOptions' pool — the bank less what the members
// before it took, plus its own worn set; the stage's craftable pieces too where the member's level is given), and the party
// fights the boss by the game's rules (sim/combat.ts simulateParty). A solo solve against a boss nobody beats alone ranks its
// sets by turns survived (bis.ts), so it dresses a tank and never a striker. So each member is solved two ways — against the
// boss as it is (the tank) and against its share of the boss's HP with no attack nor self-heal (a striker: the fewest seconds a
// win, its damage) — and of the 2^n parties the one with the best verdict is kept: the highest p, then the fewest turns (a party that never wins:
// the least of the boss's HP left).
// shortcut: no search over the party's sets as one (threat and HP as a tank's), and the best of 2^n by p is a little
// optimistic (each p has 2.2 points of standard error at 0.75); upgrade if a boss sits on the floor.

import { achievement, catalog, item, itemName, monster as monsterOf } from "../../catalog";
import { bestInSlot, canEquip, fightSig } from "../bis";
import { applyGear, baseStats } from "../../sim/stats";
import { WIN_N, partyRate } from "../../sim/monte";
import type { PartyRate } from "../../sim/monte";
import type { PartyMember } from "../../sim/combat";
import { restSeconds } from "../../sim/cost";
import { potionSec } from "../xp";
import { ownedQtyOf } from "../jobgear";
import { candidatesOf } from "./gear";
import { MEMO_CAP, bankSec, chAt, stayOf, fightOptions, keyInto, mayOf, minWinOf, nearestSpot, placeOf, waySec, potionPrice, staticTiles, teleportsInto, travel, wayBack, wayBackSec, withToll } from "./reach";
import { healSeconds } from "../bis";
import { fightSec, fightXp, wisdomOf } from "../xp";
import { CHUNK_SEC, MARGIN, RAID_STOCK, RAID_STOCK_MIN, RAID_STOCK_X, STEP_BANK_SEC } from "./config";
import { expansionDue } from "./bank";
import { codeSec, perOf } from "./cost";
import { achWaits, isOn, met, raidOpen } from "./gates";
import { roleOf } from "./roles";
import { isDone, sourceFor, targetsOf } from "./targets";
import { pickMonster } from "./pick";
import { raidWayParents } from "./train";
import { monstersTask } from "./tasks";
import { coinsOn, namedBuys, tradeOf } from "./supply";
import { RUNE, STACK, eventStocks, foodRoom, memberFood, runeDue, runeOffer } from "./consumables";
import { kitDue } from "./market";
import { available, dayLeft, dayLine, raidWorld } from "./stock";
import { SPENDS, before, budgetOf, dayAll, goldFloor, offOrder, orderOf, pieceAt, raidPurse, type Channel } from "./budget";
import type { merchantOrder } from "../events";
import { WEAR_SLOTS, memberWear } from "./decide";
import { onlyMembers } from "./events";
import { aloneOf, NAMED_ONLY, partyPotions, preferred, raidPieces, stageBuy, stageKey, stageOf, thirdOf, thirdsOf } from "./stage";
import { atlas } from "../../catalog/atlas";
import { poolBank, reserved } from "./stock";
import type { BisOptions } from "../bis";
import { GEAR_SLOTS, SLOTS_FOR_TYPE, slotCode } from "../../types/api";
import type { Character, GearSlot } from "../../types/api";
import type { Monster } from "../../types/catalog";
import type { KeptRaid, Place, Raid, Rule, Target, Toll, World } from "./types";

export interface PartyPlan {
  boss: string;
  p: number;
  admitted: boolean; // p at the floor (config.risk.minWin), as a solo fight
  /** A won fight's turns, every actor's action one turn; each member's cooldown is turns × 2 s. */
  turns: number;
  members: { name: string; level: number; as: "tank" | "striker"; codes: string[]; slots: Partial<Record<GearSlot, string>>; threat: number; maxHp: number; lost: number; fell: number; use: Record<string, number> }[];
  /** The HP a win costs the party: each member's loss in a win and, (1 − p) ÷ p times, its waking at 1 HP. */
  hpPerWin: number;
  /** Over all its fights, the share of the boss's HP left: what ranks parties that never win. */
  left: number;
  /** Task 071 (C): the party's damage a won fight — a raid's XP is the boss's formula on it (xp.ts fightXp). */
  dmg: number;
  /** Task 072 (A): a kit pass's seconds — a boss's a win (kitSec: the potions at their price, a loss at its cost), a raid's a fight. */
  sec?: number;
  /** Task 075 (A): a raid's held search — every start's end (its kit pass), the raid's candidates. */
  ends?: Partial<Record<GearSlot, string>>[][];
  /** Task 075 (A): a raid's plan — where it came from: "the held search", "the kit's sets", "kept since 14:05Z", "crossed". */
  from?: string;
}

/** The threat of a set: its pieces' `threat` (the API's Character.threat is the worn items' sum, 0 bare). */
const threatOf = (codes: string[]): number => codes.reduce((t, c) => t + (item(c)?.effects ?? []).reduce((s, e) => s + (e.code === "threat" ? e.value : 0), 0), 0);
/** A striker's share of the boss: its HP over the party, no attack and no self-heal (a share one member cannot finish before
 *  the boss heals whole loses whatever the set, and a lost solve ranks by turns survived), a code of its own. */
const share = (m: Monster, n: number): Monster => ({ ...m, code: `${m.code}/${n}`, hp: m.type === "raid_boss" ? RAID_SHARE : Math.ceil(m.hp / n), attack_fire: 0, attack_earth: 0, attack_water: 0, attack_air: 0, effects: m.effects.filter((e) => e.code !== "reconstitution" && e.code !== "healing") });

/** Task 071 (C): a striker's share of a raid boss — a pool nobody empties, so its damage while standing: the fewest turns to deal
 *  this much (069's raid.mts). */
const RAID_SHARE = 5_000;
/** Task 071 (C): the rolls a raid's kit pass ranks its sets by (the answer is rolled WIN_N times): 100-turn fights of three.
 *  Task 072 (A): a boss's priced pass (the step's "held" and "runes") too. */
const RAID_SEARCH_N = 160;

/** The stage's craftable pieces for a member at its level (gear.ts candidatesOf, crafts at the stage's numbers), no market. */
function stagePieces(ch: Character, world: World): string[] {
  const st = stageOf(world), crafts = st?.v === 2 ? undefined : st?.crafts; // S10-19 (B): a v2 stage's crafts are a floor, no cap
  return candidatesOf(ch, world).fight.filter((c) => { const r = item(c)?.craft; return !r || !crafts?.[r.skill] || r.level <= crafts[r.skill]; });
}

/** Task 042 (A.2): a party's kit beside its pool — every rune a merchant sells for gold and every potion the fleet's alchemy
 *  brews now (the highest alchemy of the characters that are on); the bank's potions are in each member's pool already. */
const kitMemo = new WeakMap<World, string[]>();
export function kitOf(world: World): string[] {
  const had = kitMemo.get(world);
  if (had) return had;
  const out = new Set<string>();
  for (const n of catalog().npcs.values()) for (const o of n.items ?? []) if (o.currency === "gold" && o.buy_price != null && item(o.code)?.type === "rune") out.add(o.code);
  for (const it of catalog().items.values()) if (it.type === "utility" && it.craft?.skill === "alchemy" && brews(world, it.code)) out.add(it.code);
  const kit = [...out].sort();
  kitMemo.set(world, kit);
  return kit;
}
/** Task 042: whether the fleet's alchemy brews a potion now — its recipe's level at most the highest alchemy of those on. */
export const brews = (world: World, code: string): boolean =>
  (item(code)?.craft?.level ?? Infinity) <= Math.max(0, ...world.characters.filter((c) => isOn(c.name, world)).map((c) => c.alchemy_level ?? 0));
/** Task 042: what a potion costs a party — its chain from the field (xp.ts potionSec), whoever brews it: alchemy is nobody's
 *  lane (task 031), so the planner's price (consPrice) is ∞ for every potion. Task 072 (A): whoever made the stock; one nobody
 *  of ours brews, the dearest brewed one's. */
export const potSec = (world: World, code: string): number => (brews(world, code) ? potionSec(code) : dearest(world));
const dearMemo = new WeakMap<World, number>();
function dearest(world: World): number {
  let d = dearMemo.get(world);
  if (d == null) {
    d = 0;
    for (const it of catalog().items.values()) if (it.type === "utility" && it.craft?.skill === "alchemy" && brews(world, it.code)) d = Math.max(d, potionSec(it.code));
    dearMemo.set(world, d);
  }
  return d;
}

/** Task 045 (D): a member's pool — fightOptions' (a fight alone's) with the party's potions the stock holds back in; task 072
 *  (A): against a boss, the potions a listed raid keeps (raidKept) out where the stock left after them is none. Task 083 (B):
 *  against a raid boss, the stage's raid pieces the stock holds back in too. */
function partyQty(ch: Character, world: World, o: BisOptions, stock: Map<string, number>, m: Monster): Map<string, number> {
  const qty = new Map(o.ownedQty);
  for (const c of [...partyPotions(world), ...farmNamed(world, m.code), ...(m.type === "raid_boss" ? raidPieces(world) : [])]) { const it = item(c); if (it && (stock.get(c) ?? 0) > 0 && canEquip(ch, it)) qty.set(c, 1); }
  for (const c of [...qty.keys()]) if (item(c)?.type === "utility" && !((stock.get(c) ?? 0) > 0)) qty.delete(c);
  return qty;
}
/** Task 144 (B): the named-only potions (stage.ts NAMED_ONLY) the stage's `party.farm` line names for `boss` — a party's there alone. */
const farmNamed = (world: World, boss: string): string[] => [...NAMED_ONLY].filter((c) => !!stageOf(world)?.party?.farm?.[boss]?.includes(c));
/** Task 072 (A): a member's stock — its pool's (the bank less the others' reservations, its bag and worn set) less, against a
 *  boss, what a listed raid keeps (raidKept). Task 083 (B): against a raid boss, the bank's copies of the stage's raid pieces
 *  back (every pool leaves them out: decide.ts setPoolOut). */
function stockOf(ch: Character, world: World, m: Monster): Map<string, number> {
  const s = ownedQtyOf(ch, poolBank(world, ch.name)), kept = m.type === "raid_boss" ? undefined : raidKept(world);
  for (const c of NAMED_ONLY) if (!farmNamed(world, m.code).includes(c)) s.delete(c); // task 144 (B): no raid, event's boss or unnamed farm holds one
  if (m.type === "raid_boss") for (const c of raidPieces(world)) { const q = (s.get(c) ?? 0) + available(c, world, ch.name); if (q > 0) s.set(c, q); }
  if (!kept?.size) return s;
  const out = new Map(s);
  for (const [c, q] of kept) { const left = (out.get(c) ?? 0) - q; if (left > 0) out.set(c, left); else out.delete(c); }
  return out;
}
/** Task 089 (B): a window's worth of a listed raid — the most fights of its last three played windows (World.raids' `played`, the
 *  journal's `window` records) × RAID_STOCK_X, at most RAID_STOCK (task 134 B: no floor); none on record: RAID_STOCK. `why` for
 *  the kit's lines: "a window of 14 fights: 9 the most of the last three". Task 130 (B): none on record, the raid's last instance as read
 *  (its start to its real end) over its own plan's minutes a fight (raidKit, not the asks': partyCycle) × RAID_STOCK_X, at least
 *  RAID_STOCK_MIN, at most RAID_STOCK: "a window of 14 fights: the last instance 27 min at 2.9 min a fight". */
let lastInstance = false; // the last instance's read re-entered from inside the plan it reads: the default
export function raidStock(world: World, code: string): { n: number; why: string } {
  const r = world.raids?.[code], played = (r?.played ?? []).slice(-3);
  const bound = (x: number): number => Math.min(RAID_STOCK, Math.max(RAID_STOCK_MIN, Math.ceil(x * RAID_STOCK_X - 1e-9)));
  if (!played.length) {
    const min = r?.start != null && r.ended != null && r.status !== "active" && !lastInstance ? (r.ended - r.start) / 60_000 : 0; // its real end: a World before it has none
    let fight = 0;
    if (min > 0) { lastInstance = true; try { const plan = raidKit(world, code)?.plan; fight = plan?.admitted ? partyCycle(world, plan) / 60 : 0; } finally { lastInstance = false; } }
    if (!(fight > 0)) return { n: RAID_STOCK, why: `a window of ${RAID_STOCK} fights` };
    const n = bound(min / fight);
    return { n, why: `a window of ${n} fights: the last instance ${Math.round(min)} min at ${fight.toFixed(1)} min a fight` };
  }
  // task 134 (B): a party's worth is what its windows played × RAID_STOCK_X — no floor of RAID_STOCK_MIN (a fight at least); task 139
  // (C): one fight past the record (raidFights), so a loop that fits one more does not run dry and the record can grow
  const most = Math.max(...played), n = Math.min(RAID_STOCK, Math.max(1, Math.ceil((most + 1) * RAID_STOCK_X - 1e-9)));
  return { n, why: `a window of ${n} fights: ${most} the most of the last ${played.length === 1 ? "one" : played.length === 2 ? "two" : "three"}, one more` };
}
const keptMemo = new WeakMap<World, Map<string, number>>();
/** Task 072 (A): the potions a listed raid keeps from the bosses' party pools — of each its plan wears (raidParty, admitted) a
 *  window's worth, raidStock's fights × its units a fight, wearer by wearer. None while no raid is listed or read. Task 132 (B):
 *  every party's of the raid's split. */
export function raidKept(world: World): Map<string, number> {
  const from = kitFrom.get(world); // task 125 (A.3): the farm's potions' World keeps the live raid's window
  if (from) return raidKept(from);
  let k = keptMemo.get(world);
  if (k) return k;
  keptMemo.set(world, (k = new Map()));
  for (const code of stageOf(world)?.party?.raids ?? []) {
    const n = raidStock(world, code).n; // task 089 (B)
    for (const plan of kitSplit(world, code)) for (const x of plan.members) for (const [c, u] of Object.entries(x.use)) if (u > 0) k.set(c, (k.get(c) ?? 0) + Math.ceil(n * u - 1e-9));
  }
  return k;
}
/** Task 132 (B): the admitted plans of a raid's split that plays, party by party, each on its World (raidSplit). */
const splitPlans = (world: World, code: string): PartyPlan[] => {
  const rs = raidSplit(world, code);
  return rs.parties.map((p, k) => raidParty(rs.worlds[k], code, rs.split ? p : undefined)?.plan).filter((pl): pl is PartyPlan => !!pl?.admitted);
};
/** Task 132 (B): the admitted plans of the split the kit is laid in for (RaidSplit.kit), each party in what is held now. */
const kitSplit = (world: World, code: string): PartyPlan[] => {
  const rs = raidSplit(world, code);
  return (rs.kit.length > 1 || rs.split ? rs.kit.map((p, k) => raidParty(rs.kitAt[k], code, p)?.plan) : [raidParty(world, code)?.plan]).filter((pl): pl is PartyPlan => !!pl?.admitted);
};

const memo = new WeakMap<World, Map<string, string[]>>();
const slotMemo = new WeakMap<World, Map<string, Partial<Record<GearSlot, string>>>>();
/** One member's set: the solver on its pool less what the members before it took (`taken`); its slots kept beside (slotsOf). Task
 *  143 (B): of the artifacts only the bank's copies count — a member's own are its own, as `holds` wears them, so an artifact worn or
 *  banked gives the same set (shortcut: other gear still counts against the stock whoever holds it; upgrade with a task that moves
 *  the parties' runes and potions). */
function setOf(ch: Character, world: World, base: World, m: Monster, taken: Map<string, number>, extra: string[]): string[] {
  let byKey = memo.get(base);
  if (!byKey) memo.set(base, (byKey = new Map()));
  const key = `${ch.name}@${ch.level}|${m.code}|${[...taken].sort().join(",")}|${extra.join(",")}`;
  const hit = byKey.get(key);
  if (hit) return hit;
  const o = fightOptions(ch, world, m.code.split("/")[0], true); // task 143: a member's pinned artifacts by its lone fight's rule
  // the pool caps a code at the copies one fighter wears; what the members before it took counts against the stock
  const stock = stockOf(ch, world, m), qty = partyQty(ch, world, o, stock, m), own = ownOf(ch, world);
  for (const [c, q] of taken) { if (!qty.has(c)) continue; const mine = own.get(c) ?? 0, left = mine + Math.max(0, (stock.get(c) ?? 0) - mine - q); if (left > 0) qty.set(c, Math.min(qty.get(c)!, left)); else qty.delete(c); }
  const r = bestInSlot(ch, m, { ...o, owned: new Set(qty.keys()), ownedQty: qty, extraCandidates: [...(o.extraCandidates ?? []), ...extra], wayBack: 0 })[0];
  const codes = r?.codes ?? [];
  byKey.set(key, codes);
  keepSlots(base, codes, r?.slots ?? {});
  return codes;
}
/** Task 143 (B): the artifacts a member holds itself (worn, in its bag) — the party's solve counts the others' takes against the bank's;
 *  none in a World without stages (it decides as before). */
const ownOf = (ch: Character, world: World): Map<string, number> => new Map(world.stages?.length ? [...ownedQtyOf(ch, [])].filter(([c]) => item(c)?.type === "artifact") : []);
const keepSlots = (base: World, codes: string[], s: Partial<Record<GearSlot, string>>): void => {
  let slots = slotMemo.get(base);
  if (!slots) slotMemo.set(base, (slots = new Map()));
  slots.set(codes.join(","), s);
};

/** Task 042: the seconds a party's win takes for its verdict — the fight (each member's cooldown, turns × 2 s), the slowest
 *  member's rest from its loss, a member's fall priced as a lost fighter's (the share of wins it falls in × its way back from
 *  where a beaten character wakes, reach.ts wayBackSec) and the potions the party drinks at their chain — over p (∞ for a party
 *  that never wins).
 *  shortcut: a member that falls in a won fight is taken to wake at (0, 0) as a beaten one does (039's unread rule 1); upgrade
 *  from the first party record where one falls. */
function kitSec(world: World, r: PartyRate, maxHp: number[], back: number[], loss: number): number {
  if (r.p <= 0) return Infinity;
  const rest = Math.max(...r.lost.map((l, i) => restSeconds(l, maxHp[i])));
  const falls = r.fell.reduce((s, f, i) => s + f * back[i], 0);
  return (fightSec(r.turns) + rest + falls + potsSec(world, r)) / r.p + ((1 - r.p) / r.p) * loss;
}
/** Task 072 (A): the potions a fight drinks at their price (potSec) — a restore or a splash one a proc, a boost one a fight
 *  (PartyRate.used; a raid's restore and splash one a fight). */
const potsSec = (world: World, r: Pick<PartyRate, "used">): number => r.used.reduce((s, u) => s + Object.entries(u).reduce((t, [c, q]) => t + (q > 0 ? q * potSec(world, c) : 0), 0), 0);
/** Task 072 (A): what a boss party's lost fight costs it in play — every member wakes at (0, 0) (the slowest way back, its fares
 *  at goldPerHour) and the next entry's keys (one a member, at cost.ts codeSec). Task 073 (C): no block — a loss is an outcome,
 *  the party goes in again (state/queue.ts runParty); only the brake blocks the boss. */
function lossSec(world: World, chars: Character[], m: Monster, back: number[]): number {
  const keys = chars.reduce((t, c) => t + Object.entries(wayBack(world, c.name, m.code)?.keys ?? {}).reduce((s, [k, q]) => s + q * codeSec(k, c, world), 0), 0);
  return Math.max(0, ...back) + (Number.isFinite(keys) ? keys : 0);
}
/** Task 075: a raid member's way back in as a price — the walk and its fares (wayBackSec) and the item that takes it in (the
 *  Enchanted Potion: one a member a loss, at its chain, cost.ts codeSec), as a boss's loss prices its keys (lossSec). */
const raidKeys = (world: World, chars: Character[], m: Monster): number[] => chars.map((c) => {
  const keys = Object.entries(wayBack(world, c.name, m.code)?.keys ?? {}).reduce((s, [k, q]) => s + q * codeSec(k, c, world), 0);
  return Number.isFinite(keys) ? keys : 0;
});
const raidBack = (world: World, chars: Character[], m: Monster): number[] => { const k = raidKeys(world, chars, m); return chars.map((c, i) => wayBackSec(world, c.name, m.code) + k[i]); };
interface Kitted { slots: Partial<Record<GearSlot, string>>[]; r: PartyRate; party: PartyMember[]; sec: number; dps: number }
/** Task 071 (C): a raid fight's seconds — the fight, the slowest member's healing, a fallen member's way back in (the share of
 *  wins it falls in) and a loss's (`loss`; the slowest way back by default) — a fight's, not a win's. The solve's ranking prices
 *  a way back as raidBack does and a loss as the slowest walk and every member's item (task 075); the step's cycle (partyCycle:
 *  its fights an hour) counts the walk alone. */
const raidSec = (r: Pick<PartyRate, "p" | "turns" | "fell">, heal: number, back: number[], loss = Math.max(0, ...back)): number => fightSec(r.turns) + heal + r.p * r.fell.reduce((s, f, i) => s + f * back[i], 0) + (1 - r.p) * loss;
/** Task 071 (C): of two raid parties, the better — the one at the floor; of two at it, the more damage a second of the cycle
 *  (p × a won fight's damage over raidSec); of two under it, the higher p, then (half a point of p apart at most) the more
 *  damage a fight (PartyRate.dmg: a won fight's, every fight's when none is won — what climbs from sets that never win); a tie
 *  (0.5%) to the fewer potions a fight, so a potion that does nothing comes off. */
const pots = (k: Kitted): number => k.r.used.reduce((t, u) => t + Object.values(u).reduce((x, q) => x + q, 0), 0);
const near = (x: number, y: number): boolean => Math.abs(x - y) <= 0.005 * Math.max(Math.abs(y), 1e-9);
function raidBetter(floor: number, a: Kitted, b: Kitted): boolean {
  if (a.r.p >= floor !== b.r.p >= floor) return a.r.p >= floor;
  if (a.r.p < floor && Math.abs(a.r.p - b.r.p) > 0.005) return a.r.p > b.r.p;
  const [x, y] = a.r.p < floor ? [a.r.dmg, b.r.dmg] : [a.dps, b.dps];
  return near(x, y) ? pots(a) < pots(b) - 0.05 : x > y;
}
/** Task 042: of two kitted parties, the better — the one at the floor; of two at it, the fewer seconds a win (kitSec: task 072,
 *  every potion at its price, a loss at its cost in play); of two under it, the higher p; task 133 (B): at the same p (a boss every
 *  start loses to), the less of the boss's HP left — the raid's rule (raidBetter: its damage), so a search climbs. */
const kitBetter = (floor: number, a: Kitted, b: Kitted): boolean =>
  a.r.p >= floor !== b.r.p >= floor ? a.r.p >= floor : a.r.p < floor ? (Math.abs(a.r.p - b.r.p) > 0.005 ? a.r.p > b.r.p : a.r.left < b.r.left - 0.005) : a.sec < b.sec - 0.5;
/** Task 072 (A): what a kit pass may place — "kit" (party-kit.mts): the merchants' runes and the potions the fleet brews or the
 *  bank holds; "held" (the party's step): the bank's potions alone; "runes": the merchants' runes and the bank's potions. */
type KitMode = "kit" | "held" | "runes";
/**
 * Task 042 (A.2): the kit on the party — what a solo solve cannot value (a healing aura heals the others, a splash potion the
 * member that lost the most, a member's potions and rune as the party fights): for each member, its rune to any of the kit's,
 * a utility slot to any potion of the kit or the bank, or a potion off; a change is kept when it is better (kitBetter, the
 * potions at their chain). Passes until none is (at most four).
 * shortcut: one change at a time on each of the 2^n parties' solo-solved sets, threat not searched (039's decision 4);
 * upgrade if a kit should change who tanks.
 * Task 071 (C): against a raid boss the moves are a weapon for a member whose set has none (a tank keeps its weapon: the solo
 * solve drops it against a boss it never beats), the bank's potions and, with "runes", the merchants' runes too; the sets
 * are ranked by raidBetter on RAID_SEARCH_N rolls, the answer rolled WIN_N times.
 * Task 072 (A): the step's boss plans too — "held": the bank's potions and a potion off (a listed raid's window of them out,
 * stockOf), "runes": those and the merchants' runes — ranked by kitBetter (every potion at its price, a loss at its cost) on
 * one stream likewise.
 */
type Slots = Partial<Record<GearSlot, string>>;
/** A party's sets rated: `n` rolls, on `stream` (else seeded by the fight); a raid's seconds a fight and damage a second, a boss's
 *  seconds a win (kitSec). */
function rater(world: World, chars: Character[], m: Monster): (ss: Slots[], n: number, stream?: string) => Kitted {
  const raid = m.type === "raid_boss", back = raid ? raidBack(world, chars, m) : chars.map((c) => wayBackSec(world, c.name, m.code));
  // a boss's loss: the slowest way back and the next entry's keys; a raid's (task 075): the slowest walk and every member's item
  const loss = raid ? Math.max(0, ...chars.map((c) => wayBackSec(world, c.name, m.code))) + raidKeys(world, chars, m).reduce((t, k) => t + k, 0) : lossSec(world, chars, m, back);
  return (ss, n, stream) => {
    const party = chars.map((c, i) => { const codes = Object.values(ss[i]).filter((x): x is string => !!x); return { fighter: applyGear(baseStats(c), codes), threat: threatOf(codes) }; });
    const r = partyRate(party, m, n, stream);
    // task 072 (A): a raid fight's potions at their price too (one a fight), in the seconds its damage is ranked over
    const sec = raid ? raidSec(r, Math.max(...r.lost.map((l, i) => restSeconds(l, party[i].fighter.stats.hp))), back, loss) + potsSec(world, r) : kitSec(world, r, party.map((x) => x.fighter.stats.hp), back, loss);
    return { slots: ss, r, party, sec, dps: raid ? (r.p * r.dmg) / sec : 0 };
  };
}
function kitPass(world: World, base: World, chars: Character[], m: Monster, slots: Slots[], mode: KitMode): Kitted {
  const raid = m.type === "raid_boss", better = raid ? raidBetter : kitBetter;
  const search = raid || mode !== "kit"; // task 072 (A): the step's boss plans are searched on one stream as the raid's, the answer rolled WIN_N times
  const floor = minWinOf(world), R = rater(world, chars, m);
  const rate = (ss: Slots[], n = search ? RAID_SEARCH_N : WIN_N): Kitted => R(ss, n, search && n !== WIN_N ? m.code : undefined); // task 071: the raid's search on one stream
  const kit = kitOf(world);
  const runes = mode === "held" ? [] : kit.filter((c) => item(c)?.type === "rune");
  const stock = chars.map((c) => stockOf(c, base, m)); // task 072 (A): against a boss, a listed raid's potions out
  const potions = [...new Set([...(mode === "kit" && !raid ? kit : []), ...base.bank.map((b) => b.code)])]
    .filter((c) => item(c)?.type === "utility" && item(c)!.effects?.some((e) => e.code !== "heal") && (mode === "kit" || stock.some((s) => (s.get(c) ?? 0) > 0))).sort();
  const weapons = chars.map((c, i) => (raid ? [...stock[i].keys()].filter((x) => item(x)?.type === "weapon" && item(x)!.subtype !== "tool" && canEquip(c, item(x)!)).sort() : []));
  const pieces = raid ? raidPieces(base) : []; // task 083 (B): the stage's raid pieces, each in a slot of its type where a copy is held
  let now = rate(slots.map((s) => ({ ...s })));
  for (let pass = 0; pass < 4; pass++) {
    let moved = false;
    for (let i = 0; i < chars.length; i++) {
      const moves: Partial<Record<GearSlot, string | undefined>>[] = runes.map((rune) => ({ rune }));
      if (!now.slots[i].weapon) for (const w of weapons[i]) if (now.slots.filter((s, j) => j !== i && s.weapon === w).length < (stock[i].get(w) ?? 0)) moves.push({ weapon: w });
      for (const c of pieces) for (const g of SLOTS_FOR_TYPE[item(c)?.type ?? ""] ?? []) {
        const worn = now.slots.reduce((n, s, j) => n + Object.entries(s).filter(([k, v]) => v === c && !(j === i && k === g)).length, 0);
        if (worn < (stock[i].get(c) ?? 0) && !(item(c)!.type === "artifact" && Object.values(now.slots[i]).includes(c))) moves.push({ [g]: c });
      }
      for (const g of ["utility1", "utility2"] as const) {
        for (const s of potions) moves.push({ [g]: s });
        if (now.slots[i][g]) moves.push({ [g]: undefined });
      }
      for (const mv of moves) {
        if (Object.entries(mv).every(([g, c]) => now.slots[i][g as GearSlot] === c)) continue;
        const u = { ...now.slots[i], ...mv };
        if (u.utility1 && u.utility1 === u.utility2) continue; // one potion in both slots: the game refuses it
        if (Object.values(mv).some((c) => c && !canEquip(chars[i], item(c)!))) continue;
        const t = rate(now.slots.map((s, j) => (j === i ? { ...s, ...mv } : s)));
        if (better(floor, t, now)) { now = t; moved = true; }
      }
    }
    if (!moved) break;
  }
  return search ? rate(now.slots, WIN_N) : now;
}
/** Task 039c: the slots of a set setOf solved (the step's `wear`). */
const slotsOf = (base: World, codes: string[]): Partial<Record<GearSlot, string>> => slotMemo.get(base)?.get(codes.join(",")) ?? {};

/**
 * The party of `names` against a boss (a catalog code, or a made-up monster), each member at its level now or at `levels`'
 * (chAt: the same character at another combat level; a member given a level may wear the stage's craftable pieces of that
 * level — the stage in force with the members at their levels). Undefined for a monster the catalog does not know.
 * `kit` (task 042, A.2): every member may also wear the kit (kitOf: a rune a merchant sells for gold, a potion the fleet's alchemy
 * brews now or the bank holds), placed on each of the 2^n parties as the party fights (kitPass), the best kept by kitBetter.
 * For a party potions are allowed: the bank's are in the pool either way (POTIONS stays off for a fight alone).
 */
export function partyPlan(world: World, names: string[], boss: Monster | string, levels: Record<string, number> = {}, kit: boolean | KitMode = false): PartyPlan | undefined {
  const m = typeof boss === "string" ? monsterOf(boss) : boss;
  if (!m) return undefined;
  // task 039b (B): the members at their own levels are the World's (its market's bought candidates too, as gear by need has them)
  const own = Object.entries(levels).every(([n, L]) => world.characters.find((c) => c.name === n)?.level === L);
  const at = own ? world : { ...world, market: undefined, characters: world.characters.map((c) => (levels[c.name] != null ? chAt(c, levels[c.name]) : c)) };
  const chars = names.map((n) => at.characters.find((c) => c.name === n)).filter((c): c is Character => !!c);
  if (chars.length !== names.length) return undefined;
  // a member's craftable pieces on a World of its own (candidatesOf keeps one answer per World and name), once a level and stage
  let byKey = memo.get(world);
  if (!byKey) memo.set(world, (byKey = new Map()));
  const extras = chars.map((c) => {
    if (levels[c.name] == null) return [];
    const k = `pieces|${c.name}@${c.level}|${stageKey(at)}`;
    let v = byKey!.get(k);
    if (!v) byKey!.set(k, (v = stagePieces(c, at === world ? world : { ...at })));
    return v;
  });
  // task 039b (B): one answer a party's content — what each member's solves read (its base stats, its pool and the stock behind
  // it, the free extras, the potions' prices, the pinned artifacts, the floor, the stage's pieces) — so the forward model, a new
  // World every decision, solves a party again only when one of them moves
  const key = `${m.code}:${m.hp}#` + chars.map((c, i) => {
    const o = fightOptions(c, at, m.code, true), stock = stockOf(c, at, m);
    return [c.name, c.level, Object.values(baseStats(c)).join(","), [...partyQty(c, at, o, stock, m).keys()].sort().map((k) => `${k}:${stock.get(k)}`).join(","), (o.extraCandidates ?? []).join(","), potionPrice(at, c.name).key, (o.fixed ?? []).join(","), o.minWin, extras[i].join(",")].join("|");
  }).join("&") + (kit === true ? "#kit" : kit ? `#${kit}` : "") + (kit === "runes" && orderOf(world) ? `#${offOrder(world, "runes") ? "off" : pieceAt(world)}` : "") // S10-20: the budget's word on the runes
    // task 072 (A): what a kit pass prices — the ways back, a loss, the fleet's brewing (potSec)
    + (kit || m.type === "raid_boss" ? `#${(m.type === "raid_boss" ? raidBack(at, chars, m) : chars.map((c) => wayBackSec(at, c.name, m.code))).join(",")}|${Math.round(m.type === "raid_boss" ? 0 : lossSec(at, chars, m, []))}|${Math.round(dearest(world))}|${kitOf(world).join(",")}` : "");
  if (plans.has(key)) return plans.get(key);
  if (plans.size >= MEMO_CAP) plans.clear();
  if (kit === "runes") { // task 070 (B): the merchants' runes placed on the party in what it holds (its best solo-solved sets)
    // S10-20: a rune the budget never buys (`runes` off its order, above its `piece`) is no plan to wait for
    const held = !offOrder(world, "runes") && partyPlan(world, names, m, levels, m.type === "raid_boss" ? false : "held"); // task 072 (A): a boss's, priced
    const r = held && kitPass(world, at, chars, m, held.members.map((x) => ({ ...x.slots })), "runes");
    const plan = held && r ? planOf(world, m, chars, held.members.reduce((c, x, i) => c | (x.as === "striker" ? 1 << i : 0), 0), r.slots, r.party, r.r, r.sec) : undefined;
    const best = plan && (pieceAt(world) === Infinity || missingRunes(world, plan).every((x) => x.price <= pieceAt(world))) ? plan : undefined;
    plans.set(key, best);
    return best;
  }
  const modes = [m, share(m, chars.length)], raid = m.type === "raid_boss";
  let best: PartyPlan | undefined, bestK: Kitted | undefined;
  const ends: Slots[][] = []; // task 075 (A): a raid's — every start's end, the raid's candidates; task 133 (B): a boss's, the farm's search's starts
  for (let combo = 0; combo < 1 << chars.length; combo++) {
    const taken = new Map<string, number>();
    const sets = chars.map((c, i) => {
      const codes = setOf(c, at, world, modes[(combo >> i) & 1], taken, extras[i]), own = ownOf(c, world);
      for (const x of codes) { const o = own.get(x) ?? 0; if (o > 0) own.set(x, o - 1); else taken.set(x, (taken.get(x) ?? 0) + 1); } // its own artifacts first
      return codes;
    });
    if (kit || raid) { // task 042: the kit placed on each party, the best by kitBetter; task 071 (C): a raid's pass, by raidBetter
      const k = kitPass(world, at, chars, m, sets.map((s) => slotsOf(world, s)), kit === true ? "kit" : "held");
      ends.push(k.slots); // task 133 (B): a boss's too — the farm's search starts from each
      if (bestK && !(raid ? raidBetter : kitBetter)(minWinOf(world), k, bestK)) continue;
      bestK = k;
      best = planOf(world, m, chars, combo, k.slots, k.party, k.r, k.sec);
      continue;
    }
    const party: PartyMember[] = chars.map((c, i) => ({ fighter: applyGear(baseStats(c), sets[i]), threat: threatOf(sets[i]) }));
    const r = partyRate(party, m);
    if (best && (r.p < best.p || (r.p === best.p && (r.p > 0 ? r.turns >= best.turns : r.left >= best.left)))) continue;
    best = planOf(world, m, chars, combo, sets.map((s) => slotsOf(world, s)), party, r);
  }
  if (best && ends.length) best = { ...best, ends };
  plans.set(key, best);
  return best;
}
function planOf(world: World, m: Monster, chars: Character[], combo: number, slots: Partial<Record<GearSlot, string>>[], party: PartyMember[], r: PartyRate, sec?: number): PartyPlan {
  const members = chars.map((c, i) => {
    const codes = Object.values(slots[i]).filter((x): x is string => !!x);
    keepSlots(world, codes, slots[i]);
    return { name: c.name, level: c.level, as: (((combo >> i) & 1) ? "striker" : "tank") as "tank" | "striker", codes, slots: slots[i], threat: party[i].threat, maxHp: party[i].fighter.stats.hp, lost: r.lost[i], fell: r.fell[i], use: r.used[i] };
  });
  const wake = r.p > 0 ? (1 - r.p) / r.p : Infinity;
  return { boss: m.code, p: r.p, admitted: r.p >= minWinOf(world), turns: r.turns, members, hpPerWin: members.reduce((t, x) => t + x.lost + wake * (x.maxHp - 1), 0), left: r.left, dmg: r.dmg, ...(sec != null ? { sec } : {}) };
}
const plans = new Map<string, PartyPlan | undefined>();

/** Task 039b (B, C.1): the smallest party of `members` (two, then three) admitted against the boss, each at its own level in
 *  the stage's pieces (task 039c: `craft` false — in what each holds, the party's step); of one size the highest p, then the
 *  fewest turns. Task 072 (A): a priced plan (`kit` "held" or "runes", the party's step) — of the admitted parties of both
 *  sizes the fewest seconds a win of all its members (PartyPlan.sec × its size; a pair to a tie): a pair that passes only on a
 *  stack of potions a win is no cheaper than the trio that needs none. */
export function smallestParty(world: World, boss: Monster | string, members: Character[], craft = true, kit: false | "held" | "runes" = false): PartyPlan | undefined {
  const names = members.map((c) => c.name);
  let priced: PartyPlan | undefined; // task 072 (A): a priced plan (held, runes) — of both sizes, the fewest members' seconds a win
  for (const n of [2, 3]) {
    const parties: string[][] = [];
    for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) {
      if (n === 2) parties.push([names[i], names[j]]);
      else for (let k = j + 1; k < names.length; k++) parties.push([names[i], names[j], names[k]]);
    }
    let best: PartyPlan | undefined;
    for (const party of parties) {
      const r = partyPlan(world, party, boss, craft ? Object.fromEntries(members.filter((c) => party.includes(c.name)).map((c) => [c.name, c.level])) : {}, kit);
      if (r?.admitted && (!best || r.p > best.p || (r.p === best.p && r.turns < best.turns))) best = r;
      if (kit && r?.admitted && r.sec != null && !(r.sec * n >= (priced?.sec ?? Infinity) * (priced?.members.length ?? 0) - 0.5)) priced = r;
    }
    if (best && !kit) return best;
  }
  return priced;
}

/** The lowest level of `third` — from its own to the level cap (50) — at which it and `pair` are admitted against the boss,
 *  the pair at `levels` (now when left out) and the third wearing the stage's pieces of its level; undefined: none. */
export function lowestThird(world: World, pair: string[], third: string, boss: Monster | string, levels: Record<string, number> = {}): number | undefined {
  const from = world.characters.find((c) => c.name === third)?.level ?? 1;
  for (let k = from; k <= 50; k++) if (partyPlan(world, [...pair, third], boss, { ...levels, [third]: k })?.admitted) return k;
  return undefined;
}

/** Task 039c: the seconds a party's win takes — the fight and the slowest member's healing as 038 counts it (its food, else
 *  rest), over p. Task 042: the table's XP an hour (scripts/party-kit.mts) reads it too. Task 071 (C): a raid's, a fight's —
 *  raidSec with that healing (a fallen member's and a loss's walk back in, reach.ts wayBack to the raid's tile). */
export function partyCycle(world: World, plan: PartyPlan): number {
  const heal = plan.members.map((x) => { const pr = potionPrice(world, x.name); return healSeconds(x.lost, x.maxHp, pr.price, pr.food?.(x.lost, x.maxHp)); });
  if (monsterOf(plan.boss)?.type === "raid_boss") return raidSec({ p: plan.p, turns: plan.turns, fell: plan.members.map((x) => x.fell) }, Math.max(...heal), plan.members.map((x) => wayBack(world, x.name, plan.boss)?.sec ?? 0));
  return (fightSec(plan.turns) + Math.max(...heal)) / plan.p;
}

/** Task 039c: the party's step as decide.ts takes it — the boss, the plan, the first kill or a chunk, and each member's share. */
export interface PartyChoice {
  boss: string;
  plan: PartyPlan;
  first: boolean;         // the first kill of a listed kill objective (A.1, B.1); else the boss is every member's pick (B.2)
  target: string;         // the kill objective's key, or party:<boss>
  kills: number;
  cycle: number;          // seconds a win: the fight and the slowest member's healing, over p
  avg: number;            // the party's average level, rounded down
  members: { name: string; wear: Record<string, string>; withdraw: Record<string, number>; toll?: Toll; place: Place; xp: number; rate: number; own: number }[];
  /** Task 070 (B): the runes the plan wears that the fleet does not hold, each its wearer's to buy (the first first). */
  runes?: Rune[];
  /** Task 070 (B): the bank's gold after the floor, the others' reservations and a due expansion — what a rune may cost. */
  free?: number;
  /** Task 070: what the party waits for (its runes' gold, its keys) — no step while it is set; the fighter's why says it. */
  waits?: string;
  /** Task 071 (B): a raid's step — its code, the window's opening and end (ms), whether it is open now (else the pull), its pool;
   *  task 082 (B): `rides`, where the bags' room caps the entry's fights. */
  raid?: { code: string; opens: number; ends: number; open: boolean; left?: number; total?: number; rides?: string };
  /** Task 107 (C): the farm — a boss after its first kill with the stage's thirds; `drop`: a listed drop objective of it is open. */
  farm?: { drop: boolean; /** Task 108 (B): the listed thirds an interrupt or a trip holds now, not in it ("Second is inside its offerings"). */ held?: string };
}
/** Task 072 (A): the why's potions — each member's units a win (a raid's a fight) and their seconds at their price (potSec). */
export function potsWhy(world: World, plan: PartyPlan): string {
  const raid = monsterOf(plan.boss)?.type === "raid_boss";
  const each = plan.members.flatMap((x) => { const u = Object.entries(x.use).filter(([, q]) => q >= 0.05); return u.length ? [`${x.name} ${u.map(([c, q]) => `${q.toFixed(1)} ${itemName(c)}`).join(" and ")}`] : []; });
  const sec = potsSec(world, { used: plan.members.map((x) => x.use) });
  return each.length ? `potions a ${raid ? "fight" : "win"}: ${each.join(", ")} (${Math.round(sec).toLocaleString("en-US")} s at their chain)` : "no potion";
}
/** Task 070 (B): a rune a member buys from the merchant that sells it for gold. */
export interface Rune { name: string; code: string; npc: string; price: number }

/**
 * Task 039c: the party's step for `name`, a fighter (undefined: none). For a boss a listed achievement asks (a kill objective
 * with a `group` gate), the smallest party of the fighters that are on, meet its other gates, reach its tile (the key its
 * transition asks, one a character each entry) and are not blocked for it (kill:<boss>@<name>), admitted in what they hold
 * (smallestParty, `craft` false), every member getting XP at the party's average level (035's guard), `name` among them:
 *   - the first kill (A.1, B.1): while the kill objective is open, as soon as the party passes;
 *   - after it (B.2): only while the boss is every member's XP pick — its rate there (the fight XP at the average level with
 *     its set's wisdom over the party's cycle: the fight and the slowest member's healing as 038 counts it, over p; × 1.25
 *     while a listed achievement still asks the boss, as a kill objective's monster is in the pick's bonus) at least its own
 *     pick's (pickMonster with its bonus); else each fights alone. A chunk of kills (CHUNK_SEC over the cycle). Task 073 (C):
 *     the rate pays for the plan's potions — a win's at their chain, shared among the members, in the win's seconds.
 * Each member's share: its set's slots, the potions its set drinks over the kills (MARGIN kept, a stack at most, of the stock
 * its users share — they cap the chunk: the lich's tank drinks Greater Health Potions, report 039c), the food its losses take
 * (the pool's best food its loss covers, half its bag at most) and its tile's toll.
 * shortcut: the members' food shares overlap the one stock (each `available` less the running steps' reservations) — the bank
 * held about 1,000 trout on 11-28; upgrade if a party's take ever exceeds the stock.
 * Task 070: the stage's third (stage.ts thirdOf), a worker, is one of the members it chooses from (its own pick is not asked);
 * no party passes in what they hold — the smallest that passes with the merchants' runes placed (partyPlan's "runes"); a party
 * whose plan wears a rune the fleet does not hold, or whose entry's keys (one a member) the bank and the members' bags do not
 * hold, waits (`waits`, `runes`): the next boss is asked, and with none playing the first waiting one is the answer. A first
 * kill is taken at once; of the bosses after it (B.2), the one whose members make the most XP an hour.
 * A listed achievement's boss whose kill is done is asked too, after the open ones: B.2 alone (every member's pick, no bonus).
 * shortcut: a key none of the fleet holds leaves a member no spot — no party and no why, as before 070; upgrade if it matters.
 */
/** Task 094 (B): the listed bosses whose room waits for an achievement the account has not done — no party, no rune and no potion
 *  is asked for them (their members meet no such gate) — where that alone keeps `name` out (its other gates met: the door's cloak
 *  held), its why says so: "the party (Rosenblood) waits for clean_the_lab (0 of 100)". */
export function partyGated(world: World, name: string): string[] {
  const out = new Map<string, string>(), ch = world.characters.find((c) => c.name === name);
  if (ch && stageOf(world)?.achievements) for (const t of targetsOf(world)) if (t.work.kind === "kill" && t.achievement && !t.filler && preferred(world, t.achievement) && t.gates.some((g) => g.kind === "group")) {
    const g = t.gates.find((x) => x.kind === "achievement" && !met(x, ch, world));
    // the room itself is no place while the achievement is short (reach.ts nearestSpot): its layer gate is judged by the route
    const way = (): boolean => staticTiles("monster", (t.work as { monster: string }).monster).some((m) => travel(placeOf(ch), { x: m.x, y: m.y, layer: m.layer }, mayOf(world, name)) != null);
    if (g?.kind === "achievement" && t.gates.every((x) => x.kind === "group" || x.kind === "achievement" || (x.kind === "layer" ? way() : met(x, ch, world)))) out.set(t.work.monster, `the party (${monsterOf(t.work.monster)?.name ?? t.work.monster}) ${achWaits(g.code, world)}`);
  }
  return [...out.values()];
}
/** Task 107 (C.1, C.4): the running steps the farm stands above — a worker's lone fight, fallback, today's rule and a need's or a
 *  gate's gather or kill (its train step, a craft, the kitchen, dated work and the market go first), task 125: the farm's potions'
 *  own work; a capped fighter's trainings' kills and gathers, its task and its free pass (a first kill, the kit, an objective go first). */
const FARM_PULLS = new Set<Rule>(["drink", "lone", "hand", "fallback", "today", "need", "need-cons", "farm-kit", "gate", "tool", "train-kill", "ahead", "gate-gather", "train-gather", "train-ahead", "task", "free"]);
/** Task 117 (E): what holds `n` from the farm whatever its step's rule — a step of rule `short`, one that paid a way in (`Step.toll`), or
 *  the island (a paid way back: `homed` moved it, or no free route leads to a bank): "behind a fare (master_miner)". */
function fareHold(world: World, n: string, boss?: string): string | undefined {
  if (kitWorlds.has(world)) return undefined; // the farm's potions (farmPotions): who would play, not who is free now
  const s = world.current[n], c = world.characters.find((x) => x.name === n);
  // task 133 (B): one that stands on the boss's side (the island, its bank open) with no fare to its door stays the farm's between chunks
  const side = boss && !s && c && stayOf(world, n) ? nearestSpot(placeOf(c), "monster", boss, world, n) : undefined;
  if (side && !(side.toll?.gold ?? 0)) return undefined;
  const what = s ? ` (${/^ach:([^:]+)/.exec(s.target)?.[1] ?? /^ach:([^:]+)/.exec(s.parent ?? "")?.[1] ?? s.target})` : "";
  if (s?.toll || (c && (waySec(c) > 0 || !Number.isFinite(bankSec(placeOf(c)))))) return `behind a fare${what}`;
  return s?.reason?.rule === "short" ? `on an objective near its end${what}` : undefined;
}
/** The live spawn `n` alone can work (events.ts onlyMembers) — no farm and no party's step takes it from there. */
const spawnHold = (world: World, n: string): string | undefined => (kitWorlds.has(world) ? undefined : onlyMembers(world).get(n));
/** What holds a listed third the farm does not pull: an interrupt, a trip, another party, a spawn it alone works, a fare, an objective
 *  near its end. */
const holdOf = (world: World, n: string): string | undefined =>
  world.inside?.[n] ? `inside ${world.inside[n]}` : world.away?.[n] ? `on ${world.away[n] === "the party" ? "another party" : "an event's trip"}` : spawnHold(world, n) ?? fareHold(world, n);
/** Task 107 (C.1): whether the farm may pull `n` — no step running, the farm's own party, or a running step it stands above; never
 *  one on a spawn's trip (World.away) or in another party; task 108 (B): nor one an interrupt holds (World.inside: its offerings, a
 *  claim, the bank's, a merchant's errand, an event's trip); task 117 (E): nor one a fare or a `short` step holds (fareHold).
 *  `held` false: those holds left out (the party that would play without them, which then waits). */
function pulled(world: World, n: string, boss: string, held = true): boolean {
  if (held && (world.away?.[n] || world.inside?.[n] || spawnHold(world, n))) return false;
  const s = world.current[n];
  if (s?.party) return !s.party.raid && s.party.boss === boss;
  if (held && fareHold(world, n, boss)) return false;
  if (!s) return true;
  return FARM_PULLS.has(s.reason?.rule as Rule) && (roleOf(n, world) === "fighter" || s.work.kind === "gather" || s.work.kind === "kill" || s.work.kind === "use"); // task 137: a drink step too
}
/** Task 107 (D): the potions the farm leaves in the bank beside a listed raid's window (raidKept): a spawn's stock (consumables.ts
 *  eventStocks) and every potion the stage's `alone` names — the island's Greater Health, its fights alone's (stage.ts aloneOf). */
function isleKept(world: World): Map<string, number> {
  const out = new Map<string, number>();
  for (const s of eventStocks(world)) out.set(s.code, (out.get(s.code) ?? 0) + s.want);
  for (const ps of Object.values(stageOf(world)?.alone ?? {})) for (const c of ps) out.set(c, Infinity);
  return out;
}
/** Task 107 (D): the farm's plan is solved on what it may drink — the bank less the island's (a raid's window is out already: stockOf);
 *  task 125 (A.1): `off`, potions left out whole (a plan the pool cannot pay a win of). */
function farmBank(world: World, off: Set<string> = new Set(), boss?: string): World {
  const isle = farmHeld(world, boss);
  return isle.size || off.size ? { ...world, bank: world.bank.map((b) => ({ ...b, quantity: off.has(b.code) ? 0 : Math.max(0, b.quantity - (isle.get(b.code) ?? 0)) })).filter((b) => b.quantity > 0) } : world;
}
function farmKept(world: World, boss?: string): Map<string, number> {
  const out = new Map(raidKept(world));
  for (const [c, q] of farmHeld(world, boss)) out.set(c, (out.get(c) ?? 0) + q);
  return out;
}
/** Task 133 (B): what the farm at `boss` leaves beside a raid's window — with the stage's `party.farm` line for it, every potion off the
 *  line and a spawn's stock of those on it (the `alone` lists hold none of the line back); without, the island's (isleKept). */
function farmHeld(world: World, boss?: string): Map<string, number> {
  const line = boss ? stageOf(world)?.party?.farm?.[boss] : undefined;
  if (!line) return isleKept(world);
  const out = new Map<string, number>();
  for (const s of eventStocks(world)) if (line.includes(s.code)) out.set(s.code, (out.get(s.code) ?? 0) + s.want);
  for (const b of world.bank) if (item(b.code)?.type === "utility" && !line.includes(b.code)) out.set(b.code, Infinity);
  return out;
}
/** Task 147 (A): a farm plan as the runner's gate reads it fight after fight — the sets as worn at full HP, the mean p of FARM_SEEDS samples
 *  of WIN_N rolls: the gate's seed holds every stack under SHORT_STACK as worn, so each fight of a chunk rolls a fresh sample (the 22:30
 *  party of 01-01: its plan's one seed 83.8%, its mean 81.3%, the gate 78.3-83.8%). */
const FARM_SEEDS = 8;
function asGate(fw: World, m: Monster, plan: PartyPlan): PartyPlan {
  const chs = plan.members.map((x) => fw.characters.find((c) => c.name === x.name)!), R = rater(fw, chs, m), ss = plan.members.map((x) => x.slots);
  let p = 0;
  for (let i = 0; i < FARM_SEEDS; i++) p += R(ss, WIN_N, `${m.code}#gate${i}`).r.p / FARM_SEEDS;
  return { ...plan, p, admitted: p >= minWinOf(fw) };
}
/** Task 147 (A): the noise left — one fight's gate about that mean (±2.1 points at 80% on WIN_N rolls, the mean's own ±0.7): a farm's chunk
 *  starts only on a plan at the floor plus this (a fight's gate under the floor about 1 in 300). */
export const FARM_MARGIN = 0.06;
/** Task 147 (B): the members a `kill:<boss>@<name>` block holds out of `plan` — the set it gives them the block's (fightSig: the reset's
 *  wear moves artifacts between slots and adds none that fights) and the member at its level (reach.ts braked's reading); `at`, the moment
 *  it is read. */
const blockedIn = (world: World, boss: string, plan: PartyPlan, at = world.now): string[] =>
  plan.members.filter((x) => { const c = world.characters.find((y) => y.name === x.name); return !!c && holdsOut(world, boss, c, x.slots, at); }).map((x) => x.name);
function holdsOut(world: World, boss: string, c: Character, slots: Slots, at = world.now, any = false): boolean {
  const b = world.blocked[`kill:${boss}@${c.name}`];
  return !!b && b.until > at && (b.level == null || b.level === c.level) && (any || b.set == null || b.set === fightSig(Object.values(slots).filter((x): x is string => !!x)));
}
/** Task 147 (C): the farm's asks (a kit World: who would play) while a listed drop of the boss is open — they read no block and the floor
 *  alone, as on a playing day; `farmBar`, the p a farm plan clears (A: the floor and FARM_MARGIN). */
const farmAsks = (world: World, ts: Target[]): boolean => kitWorlds.has(world) && ts.some((t) => t.work.kind === "kill" && !!t.work.drop && t.left > 0);
const farmBar = (world: World, ts: Target[]): number => minWinOf(world) + (farmAsks(world, ts) ? 0 : FARM_MARGIN);
/** Task 147 (A): a farm plan's potions at their chain, a won fight (potSec over p). */
const chainOf = (world: World, p: PartyPlan): number => potsSec(world, { used: p.members.map((x) => x.use) }) / p.p;
/** Task 107 (C.3): the farm's party at `boss`, of the trios in this order — a capped fighter and two of the thirds; two capped fighters
 *  and a third (no pair: a capped fighter and one third passes on a stack of potions a win, which pays its third less than its lone
 *  fight: docs/strategy/107/solo.md) — whose members `ok` admits, all reach the boss (a carried item, the cloak, each its own or the
 *  bank's, one a member) and a third gains XP there at the party's average (each third, but where a listed drop objective of the boss
 *  is open: the lich's shards at 0 XP). Task 147 (A): each trio's plan the better of "held" and the search's kept sets as the gate reads
 *  them (asGate), none a block holds; of those that clear farmBar the least chain a won fight, the order breaking a tie; none: the best
 *  at the floor, `under`. `seen`: each trio's plan (the checks). */
function farmPlan(world: World, boss: string, m: Monster, ts: Target[], thirds: string[], cap: number, ok: (c: Character) => boolean, seen?: PartyPlan[]): (PartyPlan & { short?: string; under?: true }) | undefined {
  const drop = ts.some((t) => t.work.kind === "kill" && !!t.work.drop && t.left > 0), asks = farmAsks(world, ts), bar = farmBar(world, ts);
  const caps = world.characters.filter((c) => isOn(c.name, world) && roleOf(c.name, world) === "fighter" && c.level >= cap && ok(c));
  // task 110 (C): a third at the cap (a worker at 50) stays one while a listed drop of the boss is open
  const ths = thirds.map((n) => world.characters.find((c) => c.name === n)!).filter((c) => (c.level < cap || drop) && ok(c));
  const tries: Character[][] = [
    ...caps.flatMap((f) => ths.flatMap((a, i) => ths.slice(i + 1).map((b) => [f, a, b]))),
    ...caps.flatMap((f, i) => caps.slice(i + 1).flatMap((h) => ths.map((t) => [f, h, t]))),
  ];
  const fw = farmBank(world, new Set(), boss);
  let short: { chs: Character[]; line: string } | undefined, pick: PartyPlan | undefined, under: PartyPlan | undefined;
  for (const chs of tries) {
    const avg = Math.floor(chs.reduce((s, c) => s + c.level, 0) / chs.length);
    // every member gains at the one average or none does (the set's wisdom only multiplies)
    if (!drop && (!chs.some((c) => c.level < cap) || !(fightXp(m.level, m.hp, m.type, avg) > 0))) continue;
    const spots = chs.map((c) => nearestSpot(placeOf(c), "monster", boss, world, c.name));
    if (spots.some((s) => !s)) continue;
    // a carried item (the cloak) one a member, its own or the bank's — worn or in the bag, the take one in all (reach.ts withToll)
    const carried = new Map<string, string[]>();
    for (const [i, c] of chs.entries()) for (const [k, q] of Object.entries(spots[i]!.toll?.carried ?? {})) for (let n = ownedQtyOf(c, []).get(k) ?? 0; n < q; n++) carried.set(k, [...(carried.get(k) ?? []), c.name]);
    const lacks = [...carried].find(([k, who]) => who.length > available(k, world, chs[0].name)); // a step that lacks its cloak is not taken
    if (lacks) { short ??= { chs, line: `${itemName(lacks[0])}: ${lacks[1].join(", ")} take${lacks[1].length === 1 ? "s" : ""} ${lacks[1].length} from the bank, ${Math.max(0, Math.floor(available(lacks[0], world, chs[0].name)))} there` }; continue; }
    // task 147 (A): the better of the plan "held" and the sets the farm's search kept (task 133 B) — the higher p as the gate rolls it, at an
    // equal p the less chain a win — of those no block holds (B: a member blocked on that very set)
    const plan = [partyPlan(fw, chs.map((c) => c.name), boss, {}, "held"), keptFarm(fw, chs, m, world.farmSets?.[boss])]
      .filter((p): p is PartyPlan => !!p && (asks || !blockedIn(world, boss, p).length)).map((p) => asGate(fw, m, p))
      .reduce<PartyPlan | undefined>((a, p) => (!a || p.p > a.p || (p.p === a.p && chainOf(fw, p) < chainOf(fw, a)) ? p : a), undefined);
    if (!plan) continue;
    seen?.push(plan);
    // of the trios whose plan clears the bar, the least chain a won fight; the order breaks a tie
    if (plan.p >= bar) { if (!pick || chainOf(fw, plan) < chainOf(fw, pick)) pick = plan; }
    else if (!under || plan.p > under.p) under = plan;
  }
  if (pick) return pick;
  // task 108 (C): none passes and one lacked its cloak — that party's plan, its line naming the cloak short (the farm waits, said)
  const sp = short && partyPlan(fw, short.chs.map((c) => c.name), boss, {}, "held");
  if (sp?.admitted) return { ...sp, short: short!.line };
  // task 147 (A): none clears the bar — the best plan, under it (the farm waits, said, with its number)
  return under?.admitted ? { ...under, under: true } : undefined;
}
/** Task 147 (the checks, D): the farm's plan at `boss` for members free or not — each trio's plan in farmPlan's order (`plans`) and the one it
 *  takes (`plan`: under the bar, `under`). */
export function farmTrios(world: World, boss: string): { plans: PartyPlan[]; plan?: PartyPlan & { under?: true } } {
  const cap = atlas()?.xpNeeded.length ?? Infinity, f = world.characters.find((c) => isOn(c.name, world) && roleOf(c.name, world) === "fighter" && c.level >= cap);
  const b = f && bossesOf(world, f.name).find((x) => x.boss === boss), m = monsterOf(boss), plans: PartyPlan[] = [];
  const plan = b && m ? farmPlan(world, boss, m, b.ts, thirdsOf(world), cap, (c) => b.ts.every((t) => t.gates.every((g) => g.kind === "group" || met(g, c, world))), plans) : undefined;
  return { plans, ...(plan && !plan.short ? { plan } : {}) };
}
/** Task 133 (B): the farm's kept sets for these members (World.farmSets: farmSearch on the runtime's tick), worn from what they hold
 *  (holds: their own, then the bank's less the others' reservations) and rated as the runner's gate rolls them; none where a piece of
 *  them is not held. */
function keptFarm(fw: World, chs: Character[], m: Monster, kept?: FarmSets[]): PartyPlan | undefined {
  const k = kept?.find((x) => x.members.join(",") === chs.map((c) => c.name).join(","));
  if (!k) return undefined;
  const h = holds(fw, chs, m)(k.slots);
  if (h.gone.length) return undefined;
  const r = rater(fw, chs, m)(h.slots, WIN_N);
  return { ...planOf(fw, m, chs, 0, r.slots, r.party, r.r, r.sec), from: "the farm's search" };
}
/** Task 133 (B): a farm party's sets as the search keeps them (World.farmSets, a boss's). */
export interface FarmSets { members: string[]; slots: Slots[] }
/** Task 133 (B): the farm's candidate parties at `boss` (farmPlan's order: a capped fighter and two thirds, then two capped fighters and a
 *  third) of the members `ok` admits, each gaining XP there at its average where no listed drop of the boss is open. */
function farmTries(world: World, m: Monster, ts: Target[], thirds: string[], cap: number, ok: (c: Character) => boolean): Character[][] {
  const drop = ts.some((t) => t.work.kind === "kill" && !!t.work.drop && t.left > 0);
  const caps = world.characters.filter((c) => isOn(c.name, world) && roleOf(c.name, world) === "fighter" && c.level >= cap && ok(c));
  const ths = thirds.map((n) => world.characters.find((c) => c.name === n)).filter((c): c is Character => !!c && (c.level < cap || drop) && ok(c));
  return [
    ...caps.flatMap((f) => ths.flatMap((a, i) => ths.slice(i + 1).map((b) => [f, a, b]))),
    ...caps.flatMap((f, i) => caps.slice(i + 1).flatMap((h) => ths.map((t) => [f, h, t]))),
  ].filter((chs) => drop || (chs.some((c) => c.level < cap) && fightXp(m.level, m.hp, m.type, Math.floor(chs.reduce((t, c) => t + c.level, 0) / chs.length)) > 0));
}
/** Task 133 (B): the farm's bosses — a capped fighter's party choice's bosses after their first kill, with the stage's thirds listed. */
export function farmBosses(world: World): string[] {
  const cap = atlas()?.xpNeeded.length ?? Infinity, f = world.characters.find((c) => isOn(c.name, world) && roleOf(c.name, world) === "fighter" && c.level >= cap);
  return f && stageOf(world)?.achievements ? bossesOf(world, f.name).filter((b) => b.farm).map((b) => b.boss) : [];
}
/** Task 133 (B): the ratings a call of the farm's search may spend (a few seconds) — it goes on at the next call on a World of the same
 *  content, so no call blocks the service long (scripts/serve.mjs HANG_MS). */
export const FARM_MOVES = 800;
const farmSearches = new Map<string, { gen: Generator<void, FarmSets[], void>; done?: FarmSets[] }>(), FARM_KEPT = 8;
/**
 * Task 133 (B): the farm's sets at `boss` — the runtime's (state/planner.ts farmSearchCheck), never a decision's: the party's plan
 * (partyPlan "held": each member's solo-solved set, the bank's potions placed) misses a boss whose every start loses (the Empress on
 * 12-26: 0% at every start, 94% within reach). Each candidate party (farmTries, the members' gates and blocks only) on the farm's
 * bank (farmBank: the stage's `party.farm` line, else the island's kept), from the members' worn sets and the held plan's, by
 * coordinate descent (from each of the held plan's kit-pass ends: every tank and striker start) — every slot of every member to any
 * piece it holds (holds: its own, then the bank's) or a potion of the
 * farm's bank (a utility, artifact or rune off too), one change at a time, kept when better (kitBetter on RAID_SEARCH_N rolls of one
 * stream), in passes until none is (four at most); the parties whose best the gate admits (WIN_N rolls, seeded by the fight) kept.
 * Its state kept a content (the boss, the line, the floor, the members and levels, the fleet's gear wherever it is, the potions the
 * farm's bank holds); a call spends FARM_MOVES ratings. `pending`: ratings left for a later call.
 * shortcut: one change at a time — a set two moves away that no single move improves toward is missed (a piece one member owns is
 * never another's: holds); upgrade with a start from the last kept sets if the farm's sets drift.
 */
export function farmSearch(live: World, boss: string): { sets: FarmSets[]; pending?: boolean } {
  const world = withLine(withDoorKeys(live), boss), m = monsterOf(boss);
  if (!m) return { sets: [] };
  const name = world.characters.find((c) => isOn(c.name, world) && roleOf(c.name, world) === "fighter")?.name ?? "";
  const b = bossesOf(world, name).find((x) => x.boss === boss);
  const cap = atlas()?.xpNeeded.length ?? Infinity;
  // task 147 (B): the members' gates only — a refusal's block is the moment another set is wanted, so the search goes on through it
  const may = (c: Character): boolean => (b?.ts ?? []).every((t) => t.gates.every((g) => g.kind === "group" || met(g, c, world)));
  const tries = farmTries(world, m, b?.ts ?? [], thirdsOf(world), cap, may).map((chs) => chs.map((c) => c.name));
  const fw = farmBank(world, new Set(), boss);
  const gear = new Map<string, number>();
  const put = (c: string, q: number): void => { const it = item(c); if (it?.type && SLOTS_FOR_TYPE[it.type] && q > 0) gear.set(c, it.type === "utility" ? 1 : (gear.get(c) ?? 0) + q); };
  for (const x of fw.bank) put(x.code, x.quantity);
  for (const c of world.characters) { for (const x of c.inventory ?? []) put(x.code, x.quantity); for (const g of GEAR_SLOTS) { const x = slotCode(c, g); if (x) put(x, 1); } }
  const key = [boss, JSON.stringify(stageOf(world)?.party?.farm?.[boss] ?? null), stageKey(world), minWinOf(world), tries.map((t) => t.join("+")).join("|"),
    world.characters.map((c) => `${c.name}@${c.level}`).join(","), [...gear].sort(([x], [y]) => (x < y ? -1 : 1)).map(([c, q]) => `${c}:${q}`).join(","),
    Object.entries(world.blocked).filter(([k, x]) => k.startsWith(`kill:${boss}@`) && x.until > world.now).map(([k, x]) => `${k}=${x.set}@${x.level}`).sort().join(",")].join("#"); // task 147 (B): the sets blocked
  let se = farmSearches.get(key);
  if (!se) {
    farmSearches.set(key, (se = { gen: farmGen(fw, m, tries) }));
    if (farmSearches.size > FARM_KEPT) farmSearches.delete(farmSearches.keys().next().value!); // each holds a World
  }
  if (!se.done) {
    try { const n = se.gen.next(); if (n.done) se.done = n.value; } catch (e) { farmSearches.delete(key); throw e; } // a throw: the next call starts again
  }
  return se.done ? { sets: se.done } : { sets: [], pending: true };
}
function* farmGen(fw: World, m: Monster, tries: string[][]): Generator<void, FarmSets[], void> {
  // task 147 (A): the sets ranked against the floor and the gate's margin (under it the higher p, past it the fewer seconds a win) — a
  // fast set at the floor is no farm plan; the parties kept whose best the gate admits
  const floor = minWinOf(fw), bar = floor + FARM_MARGIN, out: FarmSets[] = [];
  let spent = 0;
  for (const names of tries) {
    const chs = names.map((n) => fw.characters.find((c) => c.name === n)).filter((c): c is Character => !!c);
    if (chs.length !== names.length) continue;
    const R = rater(fw, chs, m), hold = holds(fw, chs, m), rate = (ss: Slots[]): Kitted => R(ss, RAID_SEARCH_N, m.code);
    const cands = chs.map((c) => {
      const byG = new Map<GearSlot, (string | undefined)[]>();
      for (const code of stockOf(c, fw, m).keys()) {
        const it = item(code);
        if (!it || it.subtype === "tool" || !canEquip(c, it) || (it.type === "utility" && !fw.bank.some((x) => x.code === code))) continue;
        for (const g of (SLOTS_FOR_TYPE[it.type] ?? []) as GearSlot[]) if (g !== "bag") byG.set(g, [...(byG.get(g) ?? []), code]);
      }
      for (const g of [...byG.keys()]) if (g.startsWith("utility") || g.startsWith("artifact") || g === "rune") byG.get(g)!.push(undefined);
      return byG;
    });
    // task 147 (B): a member's blocked set is no state of the search — a refusal is the moment another set is wanted
    const barred = (ss: Slots[]): boolean => ss.some((x, i) => holdsOut(fw, m.code, chs[i], x));
    const fits = (ss: Slots[]): boolean => ss.every((x) => !(x.utility1 && x.utility1 === x.utility2) && new Set([x.artifact1, x.artifact2, x.artifact3].filter(Boolean)).size === [x.artifact1, x.artifact2, x.artifact3].filter(Boolean).length) && !hold(ss).gone.length && !barred(ss);
    const held = partyPlan(fw, names, m, {}, "held");
    yield; // the held plan's solve its own call
    const starts = [chs.map((c) => Object.fromEntries(WEAR_SLOTS.filter((g) => g !== "bag").map((g) => [g, slotCode(c, g) || undefined])) as Slots), ...(held?.ends ?? (held ? [held.members.map((x) => x.slots)] : []))];
    let best: Kitted | undefined;
    for (const st of starts) {
      let now = rate(hold(st).slots), stuck = barred(now.slots); // a blocked start: its first fitting move is taken, then the climb
      for (let pass = 0; pass < 4; pass++) {
        let moved = false;
        for (let i = 0; i < chs.length; i++) for (const [g, cs] of cands[i]) for (const c of cs) {
          if (now.slots[i][g] === c) continue;
          const ss = now.slots.map((x, j) => (j === i ? { ...x, [g]: c } : x));
          if (!fits(ss)) continue;
          if (++spent % FARM_MOVES === 0) yield;
          const t = rate(ss);
          if (stuck || kitBetter(bar, t, now)) { now = t; moved = true; stuck = false; }
        }
        if (!moved) break;
      }
      if (!stuck && (!best || kitBetter(bar, now, best))) best = now;
    }
    if (best && R(best.slots, WIN_N).r.p >= floor) out.push({ members: names, slots: best.slots });
  }
  return out;
}
/** Task 127 (B): the bosses `name`'s party choice weighs — a listed achievement's group-gated kill open (no raid's, a boss that stands on
 *  the map), and a listed boss whose kill is done — each with its targets, its first kill's target open and whether it is the farm's (a
 *  capped fighter with the stage's thirds listed, after the first kill). Pure on the World and the name. */
function bossesOf(world: World, name: string): { boss: string; ts: Target[]; firstT?: Target; farm: boolean }[] {
  const inFlight = inFlightOf(world, name), bosses = new Map<string, Target[]>();
  // task 112 (A): a boss that stands only at an event's spawn (the Duskworm) is the event's order's (events.ts bossParty), not a step's
  const anchored = (boss: string): boolean => staticTiles("monster", boss).length > 0;
  for (const t of targetsOf(world)) if (t.work.kind === "kill" && t.achievement && !t.filler && preferred(world, t.achievement) && t.gates.some((g) => g.kind === "group") && !t.gates.some((g) => g.kind === "raid") && anchored(t.work.monster) && t.left - inFlight(t.key) > 0) bosses.set(t.work.monster, [...(bosses.get(t.work.monster) ?? []), t]);
  // task 070: a listed achievement's boss whose kill is done stays the party's while it is every member's pick (B.2 below)
  for (const code of stageOf(world)?.achievements ?? []) {
    const a = world.achievements.find((x) => x.code === code);
    if (a && isDone(a)) for (const o of achievement(code)?.objectives ?? []) if (o.type === "combat_kill" && o.target && monsterOf(o.target)?.type === "boss" && anchored(o.target) && !bosses.has(o.target)) bosses.set(o.target, []);
  }
  // task 107 (C.2): a capped fighter with the stage's thirds listed — a boss after its first kill is the farm's (below), not B.2's
  const cap = atlas()?.xpNeeded.length ?? Infinity, capName = (world.characters.find((c) => c.name === name)?.level ?? 0) >= cap, thirds = thirdsOf(world).length > 0;
  return [...bosses].map(([boss, ts]) => { const firstT = ts.find((t) => t.work.kind === "kill" && !t.work.drop && t.left - inFlight(t.key) > 0); return { boss, ts, firstT, farm: !firstT && capName && thirds }; });
}
/** The units the others' running steps on a target carry. */
const inFlightOf = (world: World, name: string) => (key: string): number => Object.entries(world.current).reduce((s, [n, x]) => s + (n !== name && x && x.target === key ? x.units : 0), 0);
/** Task 127 (B): one answer a World and a name (the road asks the same World's choice of partyWants, of its rank and of its checks). */
const choices = new WeakMap<World, Map<string, PartyChoice | null>>();
export function partyChoice(world: World, name: string): PartyChoice | undefined {
  let byName = choices.get(world);
  if (!byName) choices.set(world, (byName = new Map()));
  if (byName.has(name)) return byName.get(name) ?? undefined;
  const out = choiceOf(world, name);
  byName.set(name, out ?? null);
  return out;
}
function choiceOf(world: World, name: string): PartyChoice | undefined {
  const rc = kitWorlds.has(world) ? undefined : raidChoice(world, name); // task 071 (B): a listed raid's window first, whatever the members' picks say; 125 (A.3): not the farm's potions' World's
  if (rc && !rc.waits) return rc;
  if (!stageOf(world)?.achievements || spawnHold(world, name)) return rc;
  const third = thirdOf(world); // task 070 (A): the stage's worker that joins the fighters, a member like any other here
  let waiting: PartyChoice | undefined, pick: PartyChoice | undefined;
  const xpOf = (pc: PartyChoice): number => pc.members.reduce((t, x) => t + x.rate, 0);
  const inFlight = inFlightOf(world, name);
  const objMonsters = targetsOf(world).flatMap((t) => (t.work.kind === "kill" && (!t.achievement || preferred(world, t.achievement)) ? [t.work.monster] : [])); // S10-19: decide.ts's bonus
  const cap = atlas()?.xpNeeded.length ?? Infinity, thirds = thirdsOf(world);
  let farmWait: PartyChoice | undefined;
  for (const { boss, ts, firstT, farm } of bossesOf(world, name)) {
    const m = monsterOf(boss);
    if (!m) continue;
    // task 147 (B): a member's block holds it out of the plan that gives it the blocked set (farmPlan, blockedIn below), not of the boss —
    // but one written with no set (a stall's, a member gone) holds every set: out from the start (the farm's cloak line names no such party)
    const may = (c: Character): boolean => ts.every((t) => t.gates.every((g) => g.kind === "group" || met(g, c, world))) && (farmAsks(world, ts) || !holdsOut(world, boss, c, {}));
    let plan: PartyPlan | undefined, held: string[] = [];
    if (farm) {
      plan = farmPlan(world, boss, m, ts, thirds, cap, (c) => may(c) && (c.name === name || pulled(world, c.name, boss)));
      // task 108 (B): no party of members free to come — the one with a member an interrupt or a trip holds waits, said; the decider
      // takes its own work and the farm is asked again at its next decision; task 117 (E): or a fare, or a `short` step
      const hp = (!plan || (plan as { short?: string }).short || (plan as { under?: true }).under) && (world.inside || world.away || thirds.some((n) => n !== name && (spawnHold(world, n) || fareHold(world, n, boss)))) ? farmPlan(world, boss, m, ts, thirds, cap, (c) => may(c) && (c.name === name || pulled(world, c.name, boss, false))) : undefined;
      if (hp && !hp.short && !hp.under) { plan = hp; held = hp.members.map((x) => x.name).filter((n) => n !== name && !pulled(world, n, boss)); }
    } else {
      let able = world.characters.filter((c) => isOn(c.name, world) && (roleOf(c.name, world) === "fighter" || c.name === third) && may(c) && !spawnHold(world, c.name));
      if (!able.some((c) => c.name === name)) continue;
      // task 070 (B): else with runes bought; task 072 (A): each with its potions at their price
      const solve = (xs: Character[]): PartyPlan | undefined => smallestParty(world, boss, xs, false, "held") ?? smallestParty(world, boss, xs, false, "runes");
      plan = solve(able);
      // task 147 (B): a member its plan gives the set it was blocked on is left out, and the rest solved again (each round one fewer)
      for (let out = plan ? blockedIn(world, boss, plan) : []; out.length; out = plan ? blockedIn(world, boss, plan) : []) plan = solve((able = able.filter((c) => !out.includes(c.name))));
    }
    if (!plan || !plan.members.some((x) => x.name === name)) continue;
    // the potions each set drinks (a restore potion one a proc), from the stock its users share — task 072 (A): in proportion to
    // what each really drinks: they cap the chunk, and a set whose potion the stock cannot give for one fight is no party
    const drunk = (code: string): number => plan!.members.reduce((t, x) => t + (x.use[code] ?? 0), 0);
    const kept = farm ? farmKept(world, boss) : raidKept(world); // task 072 (A): a listed raid's window of potions is not the boss's; 107 (D): nor the island's
    const pool = (code: string, who: string): number => Math.max(0, available(code, world, who) - (kept.get(code) ?? 0));
    // task 125 (A.1): the farm's plan whose potions the pool cannot pay a win of is played with fewer — solved again without them, the
    // same members, while it passes the floor
    for (const off = new Set<string>(); farm && !(plan as { short?: string }).short && !(plan as { under?: true }).under;) {
      const dry = plan.members.flatMap((x, i) => Object.entries(x.use).filter(([c, u]) => u > 0 && pool(c, plan!.members[i].name) < drunk(c) * MARGIN).map(([c]) => c));
      // task 127 (B): none new — a member's bag or worn slot still holds it (a running party withdrew it), so the bank without it solves
      // the same plan again: the loop ends there (it never ended)
      if (!dry.length || dry.every((c) => off.has(c))) break;
      for (const c of dry) off.add(c);
      const lw = farmBank(world, off, boss), lean0 = partyPlan(lw, plan.members.map((x) => x.name), boss, {}, "held"), lean = lean0 && asGate(lw, m, lean0);
      if (!lean?.admitted || lean.p < farmBar(world, ts) || (!farmAsks(world, ts) && blockedIn(world, boss, lean).length)) break; // task 147: A's bar, B's block
      plan = lean;
    }
    const chs = plan.members.map((x) => world.characters.find((c) => c.name === x.name)!);
    // task 147 (A): no trio's plan clears the floor and the gate's margin — the farm waits, said, with the best one's number (before its potions)
    const underWhy = farm && (plan as { under?: true }).under ? `its best plan wins ${Math.round(plan.p * 100)}%, under ${Math.round(minWinOf(world) * 100)}% and the gate's margin` : undefined;
    const avg = Math.floor(chs.reduce((s, c) => s + c.level, 0) / chs.length);
    const spots = chs.map((c) => nearestSpot(placeOf(c), "monster", boss, world, c.name));
    const xps = plan.members.map((x) => fightXp(m.level, m.hp, m.type, avg, wisdomOf(x.codes)));
    if (spots.some((s) => !s) || (!farm && xps.some((x) => !(x > 0)))) continue; // task 107 (C.2): the farm's XP is farmPlan's
    const cycle = partyCycle(world, plan);
    const bonus = ts.some((t) => t !== firstT) ? 1.25 : 1;
    // task 073 (C): a member's rate pays for the plan's potions — a win's at their chain (potSec), shared among the members, in
    // the win's seconds: a boss stays the party's only while it pays with its potions
    const potWin = potsSec(world, { used: plan.members.map((x) => x.use) }) / plan.p;
    // task 107 (C.2): at the farm a capped member's XP counts 0 — the thirds' XP a second ranks the bosses
    const rates = xps.map((x, i) => (farm && chs[i].level >= cap ? 0 : (x / (cycle + potWin / chs.length)) * bonus));
    const own = chs.map((c) => { if (farm || c.name === third) return 0; const task = monstersTask(c); return pickMonster(c, world, new Set(task ? [...objMonsters, task] : objMonsters))?.rate ?? 0; }); // task 070: the third's pick is not asked; 107: nor at the farm
    if (!firstT && rates.some((r, i) => r < own[i])) continue; // B.2: the boss is every member's pick, else each fights alone
    let kills = firstT ? firstT.left - inFlight(firstT.key) : Math.max(1, Math.floor(CHUNK_SEC / cycle));
    for (const [i, x] of plan.members.entries()) for (const [code, u] of Object.entries(x.use)) if (u > 0) kills = Math.min(kills, Math.floor(pool(code, chs[i].name) / (drunk(code) * MARGIN)), farm ? Infinity : Math.floor(STACK / (u * MARGIN)));
    // task 133 (B): a farm's take is a stay's — its potions past their slot's stack ride in the bag (the runner tops the slot up from it,
    // queue.ts topUp) beside its way in and the drops, one unit kept: the kills are what every member's bag holds
    const rideOf = (i: number, k: number): number => Object.values({ ...spots[i]!.toll?.keys, ...spots[i]!.toll?.carried }).reduce((t, q) => t + q, 0) + Object.values(plan.members[i].use).reduce((t, u) => t + (u > 0 ? Math.max(0, Math.ceil(u * k * MARGIN) - STACK) : 0), 0);
    if (farm) while (kills > 1 && chs.some((c, i) => foodRoom(bagIn(c, plan!.members[i].slots), boss, kills, rideOf(i, kills)) < 1)) kills--;
    if (kills < 1) {
      // task 107 (D): the farm with no potion for a win waits and says so — the boss that asks none plays meanwhile
      const dry = Object.keys(Object.fromEntries(plan.members.flatMap((x) => Object.entries(x.use).filter(([, u]) => u > 0)))).map((c) => `${g(pool(c, name))} ${itemName(c)} held, a win drinks ${drunk(c).toFixed(2)}`);
      if (farm) farmWait ??= { boss, plan, first: false, target: `party:${boss}`, kills: 0, cycle, avg, members: chs.map((c, i) => ({ name: c.name, wear: {}, withdraw: {}, place: spots[i]!.place, xp: xps[i], rate: rates[i], own: 0 })), farm: { drop: false }, waits: underWhy ?? `the potions: ${dry.join(", ")}` }; // task 147: under the bar that first
      continue;
    }
    const members = chs.map((c, i) => {
      const x = plan.members[i], f = memberFood(world, c.name, x.lost);
      const potions = Object.fromEntries(Object.entries(x.use).filter(([, u]) => u > 0).map(([code, u]) => [code, Math.min(farm ? Infinity : STACK, pool(code, c.name), Math.ceil(u * kills * MARGIN))]));
      const rides = farm ? rideOf(i, kills) : Object.values({ ...spots[i]!.toll?.keys, ...spots[i]!.toll?.carried }).reduce((t, q) => t + q, 0); // its way in rides beside the food (task 133: a farm's potions past their stack too)
      // task 139 (B): a meal is one `use` of the whole units its loss takes (queue.ts runParty), so a win eats ceil(loss ÷ heal)
      const food = f && x.lost > 0 ? Math.min(kills * Math.ceil(x.lost / f.hp - 1e-9), foodRoom(bagIn(c, x.slots), boss, kills, rides), Math.floor(available(f.code, world, c.name))) : 0; // task 129 (B): the bag's room after the drops
      const wear = memberWear(c, x.slots, world);
      return { name: c.name, wear, withdraw: withToll({ ...potions, ...(food > 0 ? { [f!.code]: food } : {}) }, spots[i]!.toll, wear) ?? {}, toll: spots[i]!.toll, place: spots[i]!.place, xp: xps[i], rate: rates[i], own: own[i] };
    });
    const heldWhy = (ns: string[]): string => ns.map((n) => `${n} is ${holdOf(world, n) ?? "held"}`).join(", ");
    const out = farm && !held.length ? thirds.filter((n) => n !== name && !plan!.members.some((x) => x.name === n) && !!holdOf(world, n)) : [];
    const pc: PartyChoice = { boss, plan, first: !!firstT, target: firstT?.key ?? `party:${boss}`, kills, cycle, avg, members, ...(farm ? { farm: { drop: ts.some((t) => t.work.kind === "kill" && !!t.work.drop && t.left - inFlight(t.key) > 0), ...(out.length ? { held: heldWhy(out) } : {}) } } : {}) };
    if (farm && (plan as { short?: string }).short) { farmWait ??= { ...pc, waits: `the cloaks: ${(plan as { short?: string }).short}` }; continue; }
    if (underWhy) { farmWait ??= { ...pc, waits: underWhy }; continue; }
    if (held.length) { farmWait ??= { ...pc, waits: heldWhy(held) }; continue; }
    // task 070 (A): an entry's keys, every member's, against the bank's and the members' bags (each spot counts its own alone)
    const need = new Map<string, number>();
    for (const sp of spots) for (const [k, q] of Object.entries(sp!.toll?.keys ?? {})) need.set(k, (need.get(k) ?? 0) + q);
    const keys = [...need].map(([k, q]) => [k, q, available(k, world, name) + chs.reduce((t, c) => t + (c.inventory ?? []).reduce((u, x) => u + (x.code === k ? x.quantity : 0), 0), 0)] as const).filter(([, q, h]) => h < q);
    // task 070 (B): the runes the plan wears that the fleet does not hold, at the bank's gold after the floor and a due expansion
    const runes = missingRunes(world, plan);
    if (!keys.length && !runes.length) {
      if (pc.first) return pc;
      if (!pick || xpOf(pc) > xpOf(pick) || (xpOf(pc) === xpOf(pick) && !!pc.farm?.drop && !pick.farm?.drop)) pick = pc; // task 070: of the bosses every member's pick, the most XP an hour; 107 (C.2): at the farm the thirds', a listed drop's boss at a tie
      continue;
    }
    const free = freeFor(world, name, "runes"), gold = runes.reduce((t, r) => t + r.price, 0); // task 089 (C): a due expansion kept; S10-20: the order
    const counts = new Map<string, number>();
    for (const r of runes) counts.set(r.code, (counts.get(r.code) ?? 0) + 1);
    const waits = [
      ...keys.map(([k, q, h]) => `${q} ${itemName(k)} an entry, ${h} held`),
      ...(runes.length ? [`${[...counts].map(([c, n]) => `${n} ${itemName(c)}`).join(", ")}: ${g(gold)} gold; ${freeText(world, free, runes[0])}`] : []),
    ].join("; ");
    waiting ??= { ...pc, ...(runes.length ? { runes, free } : {}), waits };
  }
  return pick ?? waiting ?? farmWait ?? rc;
}
const g = (n: number): string => Math.round(n).toLocaleString("en-US");

/** Task 098 (A): a member's bag in the set a plan gives it — its `inventory_max_items` as it stands, less the `inventory_space` of
 *  the pieces it wears now in the slots the plan fills, plus the plan's there (an obsidian piece −25, a mesh one −10). A slot the
 *  plan leaves alone (its bag, its artifacts) counts as worn; a member already in the set reads its bag as it stands. */
export function bagIn(c: Character, slots: Partial<Record<GearSlot, string>>): number {
  const space = (code?: string): number => (item(code ?? "")?.effects ?? []).reduce((t, e) => t + (e.code === "inventory_space" ? e.value : 0), 0);
  return c.inventory_max_items + WEAR_SLOTS.reduce((t, g) => t + (slots[g] ? space(slots[g]) - space(slotCode(c, g)) : 0), 0);
}

/** Task 071 (B): the pull's margin — the members stand on the raid's tile this long before the opening, at least. */
export const PULL_SEC = 600;
/** Task 134 (A): the date `name` must be free by — a listed, read raid's pull (its next opening less PULL_SEC) while the opening is
 *  ahead, for a member of a party of the split in force (the kept split's, World.raidSplits; else the one party's, raidMembers); the
 *  earliest of the listed raids'. Undefined: none. No solve. */
export function pullAt(world: World, name: string): number | undefined {
  let at: number | undefined;
  for (const code of stageOf(world)?.party?.raids ?? []) {
    const raid = world.raids?.[code];
    if (!raid || !Number.isFinite(raid.next) || raid.next <= world.now || raidOpen(raid, world.now)) continue;
    const kept = stageOf(world)?.party?.raidParties === 1 ? undefined : world.raidSplits?.[code]?.parties;
    const names = kept?.length ? kept.flat() : raidMembers(world, code)?.chs.map((c) => c.name) ?? [];
    if (names.includes(name)) at = Math.min(at ?? Infinity, raid.next - PULL_SEC * 1000);
  }
  return at;
}
/**
 * Task 071 (B, C, E): the raid's step for `name` — for a raid the stage lists (`party.raids`) and the service has read
 * (World.raids): the fighters that are on and the stage's third (three at most, the fighters first; two at least), `name` among
 * them, not blocked for its boss; their plan in what they hold, else with the merchants' runes (partyPlan "runes"), admitted at
 * the floor; every member on the raid's tile by its toll (reach.ts nearestSpot "raid") and getting XP at the average level (the
 * boss's formula on the party's damage a won fight, xp.ts fightXp). It plays while the instance is open (gates.ts raidOpen) and
 * from the pull — the reset, the slowest member's walk and the way in, and PULL_SEC more, before the opening — whatever the
 * members' picks say and whether the queen's count is done or not; its fights are the window's (to its end, at partyCycle's
 * seconds a fight), capped by the potions as a boss's. It waits (`waits`) for a rune the plan wears that the fleet does not hold
 * — at any time, so the rune is bought ahead (partyWants) — and, in the window, for an entry's gold: the members' fares against
 * the window's purse (config.raidGold less what its entries took, Raid.spent) and the bank's gold after the floor and a due
 * expansion. Outside the window, nothing (undefined).
 * Task 072 (C): the way in is the item whose teleport lands on the raid's tiles (the Enchanted Potion) where the stock — the
 * bank's and the members' bags — pays every member's entry: each take an entry's potion and its ways back (the window's expected
 * losses at p, one to three, the stock shared), no gold; else the fare as above, and with the purse short the wait names the
 * potions ("3 Enchanted Potion an entry, N held").
 */
export function raidChoice(live: World, name: string): PartyChoice | undefined {
  // task 096 (A): the raid stands outside the day's ceiling — its plan, its way in, its fights' seconds and its entry's gold read
  // the World with it lifted (a rune its plan wears is bought inside it: `free` below)
  const base = raidWorld(live);
  let waiting: PartyChoice | undefined; // task 128 (E): a raid that waits never hides another's playable night
  for (const code of stageOf(base)?.party?.raids ?? []) {
    // task 132 (B): `name`'s party of the raid's split, on the bank the parties before it leave
    const rs = raidSplit(base, code), k = rs.parties.findIndex((p) => p.includes(name)), world = rs.worlds[k];
    const rp = k < 0 ? undefined : raidParty(world, code, rs.split ? rs.parties[k] : undefined);
    if (!rp || !rp.chs.some((c) => c.name === name)) continue;
    const { raid, m, chs, plan } = rp;
    if (!plan?.admitted) continue;
    // task 072 (C): the way in — the item whose teleport lands on the raid's tiles where the stock (the bank's and the members'
    // bags) pays every member's entry; else the fare, within the window's purse
    const tile = staticTiles("raid", code)[0], at = tile && { x: tile.x, y: tile.y, layer: tile.layer };
    const way = at && teleportsInto(at)[0]?.code;
    // task 128 (A): or the tiles stand behind a transition that costs an item (the Sonnengott Key), one a member an entry, counted
    // together against the bank's and the members' bags as a boss's room's keys
    const key = !way && at ? keyInto(at) : undefined, item0 = way ?? key;
    const held = item0 ? available(item0, world, name) + chs.reduce((t, c) => t + (c.inventory ?? []).reduce((u, x) => u + (x.code === item0 ? x.quantity : 0), 0), 0) : 0;
    const byItem = !!way && held >= chs.length, byKey = !!key && held >= chs.length;
    const fares = byItem ? undefined : chs.map((c) => nearestSpot(placeOf(c), "raid", code, world, c.name, true));
    const spots = fares ? fares.map((sp) => sp ?? (item0 && at ? { place: at, sec: 0 } : undefined)) : chs.map((c) => nearestSpot(placeOf(c), "raid", code, world, c.name));
    const avg = Math.floor(chs.reduce((t, c) => t + c.level, 0) / chs.length);
    const xps = plan.members.map((x) => fightXp(m.level, plan.dmg, m.type, avg, wisdomOf(x.codes)));
    if (spots.some((sp) => !sp) || xps.some((x) => !(x > 0))) continue;
    const open = raidOpen(raid, world.now), lead = (PULL_SEC + STEP_BANK_SEC + Math.max(...spots.map((sp) => sp!.sec))) * 1000;
    const pull = !open && raid.status !== "active" && world.now >= raid.next - lead && world.now < raid.next + raid.hours * 3_600_000;
    const runes = missingRunes(world, plan);
    if (!open && !pull && !runes.length) continue;
    const cycle = partyCycle(world, plan);
    const opens = open ? raid.start ?? world.now : raid.next, ends = open ? raid.end ?? opens + raid.hours * 3_600_000 : raid.next + raid.hours * 3_600_000;
    // the take: each set's potions over the window's fights, MARGIN kept, of the stock its users share in proportion to what each
    // drinks (task 072, A); task 082 (B): not a stack — a member's slot holds one, the rest of its share rides in its bag
    const drunk = (c: string): number => plan.members.reduce((t, x) => t + (x.use[c] ?? 0), 0);
    let kills = Math.max(1, Math.floor((ends - Math.max(world.now, opens)) / 1000 / cycle)), dry: string | undefined;
    if (rs.parties.length > 1) kills = Math.min(kills, raidFights(base, code)); // task 132 (B): a party's take is a window's, the next party's stock after it
    for (const [i, x] of plan.members.entries()) for (const [c, u] of Object.entries(x.use)) if (u > 0) {
      const k = Math.floor(available(c, world, chs[i].name) / (drunk(c) * MARGIN));
      if (k < 1) dry ??= `the kit: ${g(available(c, world, chs[i].name))} ${itemName(c)} held, a fight drinks ${Math.round(drunk(c))}`;
      kills = Math.min(kills, k);
    }
    // what rides: past a stack each potion in the bag, beside the food and the ways in and back, one unit of room kept — task 098
    // (A): the bag of the set the plan gives the member (bagIn), not of the one it stands in
    const bags = chs.map((c, i) => bagIn(c, plan.members[i].slots));
    // task 129 (B): the food in the bag's room after what rides and the drops (consumables.ts foodRoom; half the bag before); task 139 (B):
    // a meal is one `use` of the whole units its loss takes
    const foodOf = (i: number, k: number): number => { const x = plan.members[i], f = memberFood(world, chs[i].name, x.lost); return f && x.lost > 0 ? Math.min(k * Math.ceil(x.lost / f.hp - 1e-9), foodRoom(bags[i], m.code, k, bagOf(i, k) + (byItem || byKey ? 4 : 0)), Math.floor(available(f.code, world, chs[i].name))) : 0; };
    const bagOf = (i: number, k: number): number => Object.values(plan.members[i].use).reduce((t, u) => t + (u > 0 ? Math.max(0, Math.ceil(u * k * MARGIN) - STACK) : 0), 0);
    let rides: string | undefined;
    for (const [i, c] of chs.entries()) {
      let k = kills;
      while (k > 0 && bagOf(i, k) + foodOf(i, k) > bags[i] - 1 - (byItem || byKey ? 4 : 0)) k--;
      if (k < kills) rides = `the bags carry ${(kills = k)} fights (${c.name}: ${Object.values(plan.members[i].use).reduce((t, u) => t + (u > 0 ? Math.min(STACK, Math.ceil(u * k * MARGIN)) : 0), 0)} worn + ${bagOf(i, k)} in a bag of ${bags[i]})`;
    }
    // task 072 (C): each member's ways back — the window's expected losses at p, one at least, three at most — the stock shared;
    // task 128 (A): by the key as by the potion
    const spare = Math.min(3, Math.max(1, Math.round(kills * (1 - plan.p)))), spares = chs.map(() => 0);
    for (let k = 0, left = held - chs.length; k < spare && left > 0; k++) for (let i = 0; i < chs.length && left > 0; i++, left--) spares[i]++;
    const fed = new Map<string, number>(); // task 132 (B): a split's party — no unit of food in two members' takes
    const members = chs.map((c, i) => {
      const x = plan.members[i], f = memberFood(world, c.name, x.lost);
      const potions = Object.fromEntries(Object.entries(x.use).filter(([, u]) => u > 0).map(([c2, u]) => [c2, Math.min(available(c2, world, c.name), Math.ceil(u * kills * MARGIN))]));
      let food = foodOf(i, kills);
      if (rs.split && f && food > 0) { food = Math.max(0, Math.min(food, Math.floor(available(f.code, world, c.name)) - (fed.get(f.code) ?? 0))); fed.set(f.code, (fed.get(f.code) ?? 0) + food); }
      const wear = memberWear(c, x.slots, world);
      const withdraw = withToll({ ...potions, ...(food > 0 ? { [f!.code]: food } : {}) }, spots[i]!.toll, wear) ?? {};
      if (byItem && spares[i] > 0) withdraw[way!] = (withdraw[way!] ?? 0) + spares[i];
      if (byKey) withdraw[key!] = Math.max(withdraw[key!] ?? 0, 1) + spares[i]; // task 128 (A): its entry's key (the toll's) and its ways back
      return { name: c.name, wear, withdraw, toll: spots[i]!.toll, place: spots[i]!.place, xp: xps[i], rate: (plan.p * xps[i]) / cycle, own: 0 };
    });
    const pc: PartyChoice = { boss: m.code, plan, first: false, target: `raid:${code}`, kills, cycle, avg, members, raid: { code, opens, ends, open, ...(open ? { left: raid.left, total: raid.total } : {}), ...(rides ? { rides } : {}) } };
    // E: an entry's gold — every member's fare — against the window's purse and the bank's gold after the floor; task 089 (C): an
    // entry of 0 gold (the potion's way in) waits for no gold, whatever the purse and the bank read
    const entry = spots.reduce((t, sp) => t + (sp!.toll?.gold ?? 0), 0), cap = raidPurse(world), purse = cap - (raid.spent ?? 0); // S10-20: the order holds it (spends: the raid's fare)
    const free = freeFor(world, name, "raid"), runeFree = orderOf(world) ? freeFor(world, name, "runes") : free; // task 089 (C): a due expansion kept
    const noWay = item0 && !byItem && !byKey ? `${chs.length} ${itemName(item0)} an entry, ${held} held` : undefined; // task 072 (C); 128 (A): or the key
    const fareShort = key ? undefined : fares?.some((sp) => !sp) ? `the fare's way is closed (${offOrder(world, "raid") ?? `the bank frees ${g(free)}`})` : entry > 0 && entry > Math.min(purse, free) ? `the raid's entry takes ${g(entry)} gold; ${offOrder(world, "raid") ?? (purse < entry ? `the window's purse has ${g(purse)} of ${g(cap)} left` : `the bank frees ${g(free)}`)}` : undefined;
    // task 128 (A): behind a key no fare stands in — short of an entry's keys the raid waits
    const short = !(open || pull) ? undefined : key ? noWay : fareShort ? (noWay && cap <= 0 ? noWay : [noWay, fareShort].filter(Boolean).join("; ")) : undefined;
    // task 082 (C): a stock that pays no fight — each member to its own steps, the fighter's why names the kit short
    const dryWhy = kills < 1 ? `${dry ?? rides ?? "the kit rides no fight"}${kitWhy(base, code)}` : undefined;
    if (!runes.length && !short && !dryWhy) return pc;
    const counts = new Map<string, number>();
    for (const r of runes) counts.set(r.code, (counts.get(r.code) ?? 0) + 1);
    const gold = runes.reduce((t, r) => t + r.price, 0);
    const waits = [...(runes.length ? [`${[...counts].map(([c, n]) => `${n} ${itemName(c)}`).join(", ")}: ${g(gold)} gold; ${freeText(world, runeFree, runes[0])}`] : []), ...(short ? [short] : []), ...(dryWhy ? [dryWhy] : [])].join("; ");
    waiting ??= { ...pc, ...(runes.length ? { runes, free: Math.min(runeFree, dayLeft(live, name)) } : {}), waits };
  }
  return waiting;
}

/** Task 071 (B): a listed raid's members — the fighters that are on and the stage's third (three at most, the fighters first; two
 *  at least), none blocked for its boss or the raid — task 082: a block that ends before the next window opens holds nothing of it
 *  (its kit is laid in meanwhile). Undefined: the raid not read, or fewer than two. */
function raidMembers(world: World, code: string, names?: string[]): { raid: Raid; m: Monster; chs: Character[] } | undefined {
  const raid = world.raids?.[code], m = raid && monsterOf(raid.monster), third = thirdOf(world);
  if (!raid || !m) return undefined;
  const at = raidOpen(raid, world.now) ? world.now : Math.max(world.now, raid.next);
  const free = (c: Character): boolean => !((world.blocked[`raid:${code}@${c.name}`]?.until ?? 0) > at) && !raidHeldOut(world, code, m, c, at);
  if (names) { // task 132 (A): a party of the split — these members, none blocked
    const chs = names.map((n) => world.characters.find((c) => c.name === n)).filter((c): c is Character => !!c && free(c));
    return chs.length === names.length && chs.length ? { raid, m, chs } : undefined;
  }
  const chs = world.characters.filter((c) => isOn(c.name, world) && roleOf(c.name, world) === "fighter").concat(world.characters.filter((c) => c.name === third))
    .filter(free).slice(0, 3);
  return chs.length >= 2 ? { raid, m, chs } : undefined;
}
/** Task 147 (B): whether the raid boss's `kill:` block holds `c` out at `at` — while the set the raid's kept plan gives it (World.raidPlans, a
 *  party of the split's too) is the blocked one at its level; no kept plan giving it a set, the block holds (out of the raid, no plan of it
 *  is kept: a set it wears for other work would free it into the same refused set). */
function raidHeldOut(world: World, code: string, m: Monster, c: Character, at: number): boolean {
  const kept = Object.entries(world.raidPlans ?? {}).filter(([k]) => k === code || k.startsWith(`${code}#`)).flatMap(([, v]) => v.members).find((x) => x.name === c.name);
  return kept ? holdsOut(world, m.code, c, kept.slots, at) : holdsOut(world, m.code, c, {}, at, true);
}
/** Task 075 (B): a better candidate replaces the kept plan only by this much more damage a second. */
export const RAID_KEEP = 0.03;
interface RaidParty { raid: Raid; m: Monster; chs: Character[]; plan?: PartyPlan; dps?: number; dropped?: string; /** Task 134 (C): the kept plan's pieces another hero holds now. */ away?: string[] }
const raidMemo = new WeakMap<World, Map<string, RaidParty | null>>();
/**
 * Task 075 (A, B): a listed raid's plan in what is held — the best (raidBetter, every candidate rolled on one stream at WIN_N) of
 * the held search's ends (each start's kit pass), the kit plan (raidKit) worn from what is held and the kept plan (World.raidPlans)
 * where it can still be worn, then crossed from each source's best: a member's whole set from another candidate, then slot by
 * slot among the candidates' pieces, runes and potions (a potion off too), one change at a time, kept when better, in passes
 * until none is (four at most). The kept plan stays while it is at the floor and nothing is better by RAID_KEEP of its damage a
 * second; one that can no longer be worn is `dropped` (raidKeep says it once). The answer is rolled WIN_N times seeded by the
 * fight, as the runner's gate rolls it. Under the floor, the merchants' runes (partyPlan "runes", 070's rule).
 */
function raidParty(live: World, code: string, want?: string[]): RaidParty | undefined {
  const world = raidWorld(live); // task 096 (A): the raid's plan reads no day's ceiling (a potion's price is quoted through the purse)
  let byCode = raidMemo.get(world);
  if (!byCode) raidMemo.set(world, (byCode = new Map()));
  const mk = want ? `${code}|${want.join(",")}` : code; // task 132: a party of the split (raidSplit)
  if (byCode.has(mk)) return byCode.get(mk) ?? undefined;
  const rm = raidMembers(world, code, want);
  let out: RaidParty | undefined;
  if (rm) {
    const { m, chs } = rm, names = chs.map((c) => c.name), held = partyPlan(world, names, m);
    out = { ...rm };
    if (held) {
      const wear = holds(world, chs, m), base = held.members.map((x) => x.slots);
      const cands: { from: string; slots: Slots[]; kept?: boolean }[] = (held.ends ?? [base]).map((slots) => ({ from: "the held search", slots }));
      const kit = raidKit(world, code, false, want)?.plan;
      if (kit) cands.push({ from: "the kit's sets", slots: wear(kit.members.map((x) => x.slots), base).slots });
      // task 132 (B): a party of the split reads the kept plan of its members, under the raid's code or `<code>#<n>` (raidKeep)
      const kept = want ? Object.entries(world.raidPlans ?? {}).find(([k, v]) => (k === code || k.startsWith(`${code}#`)) && v.members.map((x) => x.name).join(",") === names.join(","))?.[1] : world.raidPlans?.[code];
      if (kept) {
        const w = kept.members.map((x) => x.name).join(",") === names.join(",") ? wear(kept.members.map((x) => x.slots)) : undefined;
        // task 134 (C): a piece the fleet still holds (another hero wears it on another job: back at its reset) keeps the plan, not
        // a candidate meanwhile (`away`); only a piece that left the fleet drops it
        const fleet = afterOf.get(live) ?? afterOf.get(world) ?? world, wears = (c: string): number => kept.members.reduce((t, x) => t + Object.values(x.slots).filter((v) => v === c).length, 0);
        const left = w ? [...new Set(w.gone)].filter((c) => sum(heldOf(fleet, c)) < wears(c)) : []; // fewer copies in the fleet than it wears
        if (!w) out.dropped = `its members were ${kept.members.map((x) => x.name).join(", ")}`;
        else if (left.length) out.dropped = `${left.map(itemName).join(", ")} gone`;
        else if (w.gone.length) out.away = [...new Set(w.gone)];
        else cands.push({ from: `kept since ${new Date(kept.at).toISOString().slice(11, 16)}Z`, slots: w.slots, kept: true });
      }
      const R = rater(world, chs, m), floor = minWinOf(world), rate = (ss: Slots[]): Kitted => R(ss, WIN_N, m.code);
      const rated = cands.map((c) => ({ ...c, k: rate(c.slots) }));
      const better = (a: Kitted, b: Kitted): number => (raidBetter(floor, a, b) ? -1 : raidBetter(floor, b, a) ? 1 : 0);
      // crossed from each source's best (the held search's, the kit's sets, the kept plan): a crossing ends near where it starts
      const starts = [...new Set(rated.map((c) => c.from))].map((f) => rated.filter((c) => c.from === f).map((c) => c.k).sort(better)[0]);
      const seen: Kitted[] = [];
      for (let now of starts) {
        seen.push(now);
        for (let pass = 0; pass < 4; pass++) {
          let moved = false;
          for (let i = 0; i < chs.length; i++) {
            const moves: Slots[] = rated.map((c) => c.slots[i]);
            for (const g of new Set(rated.flatMap((c) => Object.keys(c.slots[i]) as GearSlot[]))) for (const x of new Set([...rated.map((c) => c.slots[i][g]), ...(g.startsWith("utility") ? [undefined] : [])])) moves.push({ ...now.slots[i], [g]: x }); // a potion off too
            for (const mv of moves) {
              if (same(mv, now.slots[i]) || (mv.utility1 && mv.utility1 === mv.utility2)) continue;
              const ss = now.slots.map((s, j) => (j === i ? mv : s));
              if (wear(ss).gone.length) continue;
              const t = rate(ss);
              if (raidBetter(floor, t, now)) { seen.push((now = t)); moved = true; }
            }
          }
          if (!moved) break;
        }
      }
      // the answer the runner's gate rolls (seeded by the fight): the best kept state it admits, else the next — the ranking's stream
      // and the gate's roll part at the floor
      const gate = (k: Kitted): { k: Kitted; fin: Kitted } | undefined => { const fin = R(k.slots, WIN_N); return fin.r.p >= floor ? { k, fin } : undefined; };
      let best: { k: Kitted; fin: Kitted } | undefined;
      for (const k of [...seen, ...rated.map((c) => c.k)].sort(better)) if ((best = gate(k))) break;
      // the kept plan stays while the gate admits it and nothing is better by RAID_KEEP of its damage a second
      const keptK = rated.find((c) => c.kept), keep = keptK && gate(keptK.k);
      const pick = keep && !(best && best.k.dps > keep.k.dps * (1 + RAID_KEEP)) ? keep : best;
      if (pick) {
        const from = keep === pick ? keptK!.from : rated.find((c) => c.slots.every((s, i) => same(s, pick.k.slots[i])))?.from ?? "crossed";
        const combo = held.members.reduce((c, x, i) => c | (x.as === "striker" ? 1 << i : 0), 0), { fin } = pick;
        out.plan = { ...planOf(world, m, chs, combo, fin.slots, fin.party, fin.r, fin.sec), from };
        out.dps = pick.k.dps;
      }
    }
    if (!out.plan) out.plan = partyPlan(world, names, m, {}, "runes"); // 070's rule: no candidate passes
  }
  byCode.set(mk, out ?? null);
  return out;
}
/**
 * Task 132 (B): a listed raid's parties — with `party.raidParties` 1, today's one (raidMembers); else the split the runtime settled
 * (World.raidSplits: raidSplitSearch on the five-minute tick), its parties of members that are on and free, the ones running the
 * raid's step kept as they are; none settled, today's one. Pure on the World. `worlds[k]`: the World party k plays on — the bank the
 * parties before it leave (raidAfter). `kit`: the split the kit is laid in for, `kitAt` its Worlds.
 */
export interface RaidSplit { parties: string[][]; worlds: World[]; split: boolean; /** The split the kit is laid in for, and the World each of its parties is solved on. */ kit: string[][]; kitAt: World[] }
const splitMemo = new WeakMap<World, Map<string, RaidSplit>>();
export function raidSplit(live: World, code: string): RaidSplit {
  const world = raidWorld(live);
  let byCode = splitMemo.get(world);
  if (!byCode) splitMemo.set(world, (byCode = new Map()));
  let out = byCode.get(code);
  if (!out) byCode.set(code, (out = splitOf(world, code)));
  return out;
}
/** Task 132 (B): a party's fights a window — the most of the raid's last three played windows (a party's: World.raids' `played`) and,
 *  task 139 (C), one more; none on record, raidStock's window over RAID_STOCK_X. */
export function raidFights(world: World, code: string): number {
  const played = (world.raids?.[code]?.played ?? []).slice(-3);
  return played.length ? Math.max(1, ...played) + 1 : Math.ceil(raidStock(world, code).n / RAID_STOCK_X - 1e-9); // task 139 (C): the record and one more
}
/** Task 132 (B): the raid's way in that is an item — the teleport onto its tiles (the Enchanted Potion) or the key of its door. */
function wayItem(code: string): string | undefined {
  const t = staticTiles("raid", code)[0], at = t && { x: t.x, y: t.y, layer: t.layer };
  return at ? teleportsInto(at)[0]?.code ?? keyInto(at) : undefined;
}
/** Task 132 (B): the World after a party's take — the pieces its plan wears that its members do not hold, its potions for the
 *  window's fights (raidFights, MARGIN kept), its food for them and its ways in (an entry and the ways back a member) less what each
 *  member holds. */
function raidAfter(world: World, code: string, plan: PartyPlan): World {
  const bank = new Map(world.bank.map((b) => [b.code, b.quantity])), n = raidFights(world, code), way = wayItem(code);
  const spare = Math.min(3, Math.max(1, Math.round(n * (1 - plan.p))));
  for (const x of plan.members) {
    const c = world.characters.find((ch) => ch.name === x.name), own = c ? ownedQtyOf(c, []) : new Map<string, number>(), want = new Map<string, number>();
    for (const [g, code2] of Object.entries(x.slots)) if (code2 && !g.startsWith("utility")) want.set(code2, (want.get(code2) ?? 0) + 1);
    for (const [c2, u] of Object.entries(x.use)) if (u > 0) want.set(c2, (want.get(c2) ?? 0) + Math.ceil(u * n * MARGIN - 1e-9));
    if (way) want.set(way, (want.get(way) ?? 0) + 1 + spare);
    const f = x.lost > 0 ? memberFood(world, x.name, x.lost) : undefined; // its food for the window's losses
    if (f) want.set(f.code, (want.get(f.code) ?? 0) + n * Math.ceil(x.lost / f.hp - 1e-9)); // task 139 (B): a meal's whole units a fight
    for (const [c2, q] of want) bank.set(c2, (bank.get(c2) ?? 0) - Math.max(0, q - (own.get(c2) ?? 0)));
  }
  const out = { ...world, bank: [...bank].filter(([, q]) => q > 0).map(([code2, quantity]) => ({ code: code2, quantity })) };
  afterOf.set(out, afterOf.get(world) ?? world); // task 134 (C): the fleet as it stands, for what left it
  return out;
}
const afterOf = new WeakMap<World, World>();
/** Task 132 (B): a split's parties against the stock, in turn — each its fights a window (`n`, fewer where its potions pay fewer, MARGIN
 *  kept), what it takes out for them, its damage; undefined where a party pays no fight. */
function splitTally(world: World, plans: PartyPlan[], n: number): { fights: number; dmg: number; score: number } | undefined {
  const bank = new Map(world.bank.map((b) => [b.code, b.quantity]));
  let fights = 0, dmg = 0, score = 0;
  for (const pl of plans) {
    const drunk = new Map<string, number>(), owns = pl.members.map((x) => { const c = world.characters.find((ch) => ch.name === x.name); return c ? ownedQtyOf(c, []) : new Map<string, number>(); });
    for (const x of pl.members) for (const [c, u] of Object.entries(x.use)) if (u > 0) drunk.set(c, (drunk.get(c) ?? 0) + u);
    const own = (c: string): number => owns.reduce((t, o) => t + (o.get(c) ?? 0), 0);
    let f = n;
    for (const [c, d] of drunk) f = Math.min(f, Math.floor(((bank.get(c) ?? 0) + own(c)) / (d * MARGIN) + 1e-9));
    if (f < 1) return undefined;
    fights += f;
    dmg += f * pl.p * pl.dmg;
    score += (pl.p * pl.dmg) / pl.sec!;
    for (const [c, d] of drunk) bank.set(c, (bank.get(c) ?? 0) - Math.max(0, Math.ceil(d * f * MARGIN - 1e-9) - own(c)));
  }
  return { fights, dmg, score };
}
/** Task 132 (B): the raid's members of a split — the characters that are on and not blocked for the raid at its next opening (now
 *  in its window), and the parties running its step (two of a party's members on it in the World: the deciding one's is its last step). */
function splitPool(world: World, code: string, raid: Raid, m: Monster): { pinned: string[][]; free: (c: Character) => boolean } {
  const byKey = new Map<string, { names: string[]; on: number }>();
  for (const s of Object.values(world.current ?? {})) if (s?.party?.raid?.code === code) { const e = byKey.get(s.party.key) ?? { names: s.party.members.map((x) => x.name), on: 0 }; e.on++; byKey.set(s.party.key, e); }
  const pinned = [...byKey.values()].filter((e) => e.on >= 2).map((e) => e.names);
  const at = raidOpen(raid, world.now) ? world.now : Math.max(world.now, raid.next);
  return { pinned, free: (c) => isOn(c.name, world) && !((world.blocked[`raid:${code}@${c.name}`]?.until ?? 0) > at) && !raidHeldOut(world, code, m, c, at) && !pinned.some((p) => p.includes(c.name)) };
}
function splitOf(world: World, code: string): RaidSplit {
  const cap = stageOf(world)?.party?.raidParties, raid = world.raids?.[code], m = raid && monsterOf(raid.monster);
  const one = (): RaidSplit => { const rm = raidMembers(world, code); const ps = rm ? [rm.chs.map((c) => c.name)] : []; return { parties: ps, worlds: [world], split: false, kit: ps, kitAt: [world] }; };
  if (cap === 1 || !raid || !m) return one();
  const { pinned, free } = splitPool(world, code, raid, m), held = world.raidSplits?.[code];
  const valid = (ps: string[][]): string[][] => ps.filter((p) => p.length >= 2 && p.every((n) => { const c = world.characters.find((x) => x.name === n); return !!c && free(c); }));
  const parties = [...pinned, ...valid(held?.parties ?? [])], kitP = [...pinned, ...valid(held?.kit ?? [])];
  // each party's World: the bank the ones before it leave
  const chain = (ps: string[][]): World[] => {
    const worlds: World[] = [world];
    ps.forEach((p, k) => { if (k < ps.length - 1) { const pl = raidParty(worlds[k], code, p)?.plan; worlds.push(pl?.admitted && !pinned.includes(p) ? raidAfter(worlds[k], code, pl) : worlds[k]); } });
    return worlds;
  };
  const kitOut = (o: RaidSplit): RaidSplit => (kitP.length > 1 ? { ...o, kit: kitP, kitAt: chain(kitP) } : o);
  // none settled, or today's party fielded alone: today's (the stage's raid third)
  if (!parties.length || (parties.length === 1 && !pinned.length && parties[0].join("+") === one().parties[0]?.join("+"))) return kitOut(one());
  const worlds = chain(parties);
  return { parties, worlds, split: true, kit: kitP, kitAt: kitP.join("|") === parties.join("|") ? worlds : chain(kitP) };
}

/** Task 132 (B): the split the runtime keeps (World.raidSplits). `pending`: solves left for a later call. */
export interface SplitAnswer { parties: string[][]; kit: string[][]; pending?: boolean }
interface SplitSearch { cands: string[][]; bound: Map<string, PartyPlan | null>; seqs: Map<string, PartyPlan | null> }
const searches = new Map<string, SplitSearch>();
/** Task 132 (B): the raid's solves a call may spend on its split (raidParty's, each a few seconds cold) — the search goes on at the next
 *  call on a World of the same content, so no call blocks the service long (scripts/serve.mjs HANG_MS). */
export const SPLIT_SOLVES = 3;
/**
 * Task 132 (B): the best split of a listed raid — the runtime's (state/planner.ts raidSplitCheck), never a decision's: its solves are
 * kept across calls. The fighters, then the workers, that are on and free for the raid (splitPool) into parties of two or three (at
 * most `raidParties`), the ones running its step kept. Each party is solved as raidParty solves one, in turn, on the bank the parties
 * before it leave (raidAfter), every party at the floor in what is held (a plan with a source: not 070's runes); the larger party
 * first, a tie to the more damage on the whole bank. The split that plays has the most fights a window — each party's the window's
 * (raidFights) or fewer where the stock pays fewer (its potions, MARGIN kept, after the parties before it), none paying no fight —,
 * then the most damage a window, then raidBetter's damage a second. One party fielded alone: today's (the stage's raid third). The
 * kit's split: the same where it fields the most parties any split passes with; else, of those, the most fights on a bank holding
 * every potion of the stage's list the fleet brews, then raidBetter's damage a second (the potions at their price) — the kit then
 * asks what that split drinks. Solves are kept a content (the members and levels, the fleet's gear wherever it is, the potions held,
 * the floor), a later party's by what its own bank holds; a call spends SPLIT_SOLVES.
 * shortcut: a party's sets pick their potions by what is held, not how many; every split is solved in every order — tens of seconds a
 * content, spread over calls; upgrade with a bound if a content's search outlasts a tick.
 */
export function raidSplitSearch(live: World, code: string): SplitAnswer {
  const world = raidWorld(live);
  const cap = stageOf(world)?.party?.raidParties, raid = world.raids?.[code], m = raid && monsterOf(raid.monster);
  const today = (): string[][] => { const rm = raidMembers(world, code); return rm ? [rm.chs.map((c) => c.name)] : []; };
  if (cap === 1 || !raid || !m) return { parties: today(), kit: today() };
  const { pinned, free } = splitPool(world, code, raid, m);
  const pool = [...world.characters.filter((c) => roleOf(c.name, world) === "fighter"), ...world.characters.filter((c) => roleOf(c.name, world) !== "fighter")].filter(free).map((c) => c.name);
  // the content a split is solved on: the members and their levels, the fleet's gear (the bank's, the bags', worn — whoever wears
  // it), the potions held (presence), the floor
  const gear = new Map<string, number>();
  const put = (c: string, q: number): void => { const it = item(c); if (it?.type && SLOTS_FOR_TYPE[it.type] && q > 0) gear.set(c, it.type === "utility" ? 1 : (gear.get(c) ?? 0) + q); };
  for (const b of world.bank) put(b.code, b.quantity);
  for (const c of world.characters) { for (const x of c.inventory ?? []) put(x.code, x.quantity); for (const g of GEAR_SLOTS) { const x = slotCode(c, g); if (x) put(x, 1); } }
  const key = [code, cap ?? "", stageKey(world), minWinOf(world), thirdOf(world) ?? "", pinned.map((p) => p.join("+")).join("|"),
    world.characters.filter((c) => pool.includes(c.name)).map((c) => `${c.name}@${c.level}`).join(","), [...gear].sort(([x], [y]) => (x < y ? -1 : 1)).map(([c, q]) => `${c}:${q}`).join(",")].join("#");
  const passes = (pl?: PartyPlan): pl is PartyPlan => !!pl?.admitted && !!pl.from && (pl.sec ?? 0) > 0;
  let se = searches.get(key);
  if (!se) {
    const cands: string[][] = [];
    for (let i = 0; i < pool.length; i++) for (let j = i + 1; j < pool.length; j++) { cands.push([pool[i], pool[j]]); for (let k = j + 1; k < pool.length; k++) cands.push([pool[i], pool[j], pool[k]]); }
    searches.set(key, (se = { cands, bound: new Map(), seqs: new Map() }));
    if (searches.size > MEMO_CAP) searches.delete(searches.keys().next().value!);
  }
  const S = se, n = raidFights(world, code), brewed = kitOf(world).filter((c) => partyPotions(world).has(c));
  let budget = SPLIT_SOLVES;
  // every party of two or three on the whole bank first, then the splits in turn
  for (const p of S.cands) {
    const k = p.join("+");
    if (S.bound.has(k)) continue;
    if (budget-- <= 0) break;
    const pl = raidParty(world, code, p)?.plan;
    S.bound.set(k, passes(pl) ? pl : null);
  }
  const done = S.cands.every((p) => S.bound.has(p.join("+")));
  const ok = (p: string[]): PartyPlan | undefined => S.bound.get(p.join("+")) ?? undefined;
  const sets: string[][][] = [];
  if (done) {
    const grow = (from: number, used: Set<string>, now: string[][]): void => {
      if (now.length) sets.push(now);
      if (cap != null && pinned.length + now.length >= cap) return;
      for (let i = from; i < S.cands.length; i++) if (ok(S.cands[i]) && S.cands[i].every((x) => !used.has(x))) grow(i + 1, new Set([...used, ...S.cands[i]]), [...now, S.cands[i]]);
    };
    grow(0, new Set(), []);
  }
  const est = (ps: string[][]): number => ps.reduce((t, p) => t + ok(p)!.p * ok(p)!.dmg, 0);
  const orderOf = (ps: string[][]): string[][] => [...ps].sort((x, y) => y.length - x.length || ok(y)!.p * ok(y)!.dmg - ok(x)!.p * ok(x)!.dmg);
  sets.sort((x, y) => y.length - x.length || est(y) - est(x));
  // each party in turn on the bank the ones before it leave — a later party's solve kept by what that bank holds (its gear, the potions
  // and food it holds), so a richer stock solves it again
  const sig = (w: World): string => w.bank.filter((b) => { const it = item(b.code); return !!it && (!!SLOTS_FOR_TYPE[it.type] || it.type === "consumable"); }).map((b) => (item(b.code)!.type === "utility" || item(b.code)!.type === "consumable" ? b.code : `${b.code}:${b.quantity}`)).sort().join(",");
  const seqOf = (ps: string[][]): PartyPlan[] | null | undefined => {
    const order = orderOf(ps), plans: PartyPlan[] = [];
    let w = world;
    for (const [i, p] of order.entries()) {
      let pl: PartyPlan | null | undefined = ok(p);
      if (i) {
        const sk = `${order.slice(0, i + 1).map((q) => q.join("+")).join("|")}@${sig(w)}`;
        if (!S.seqs.has(sk)) { if (budget-- <= 0) return undefined; const x = raidParty(w, code, p)?.plan; S.seqs.set(sk, passes(x) ? x : null); }
        pl = S.seqs.get(sk);
      }
      if (!pl) return null;
      plans.push(pl);
      w = raidAfter(w, code, pl);
    }
    return plans;
  };
  type T = { fights: number; dmg: number; score: number };
  const beats = (x: T, y: T): boolean => x.fights !== y.fights ? x.fights > y.fights : !near(x.dmg, y.dmg) ? x.dmg > y.dmg : x.score > y.score;
  const cheaper = (x: T, y: T): boolean => x.fights !== y.fights ? x.fights > y.fights : x.score > y.score;
  const laid = { ...world, bank: [...world.bank.filter((b) => !brewed.includes(b.code)), ...brewed.map((c) => ({ code: c, quantity: 1e6 }))] };
  // task 134 (C): the split in force (World.raidSplits, the running parties aside) — kept while it passes and none plays more fights
  const canon = (ps: string[][]): string => ps.filter((p) => !pinned.some((q) => q.join("+") === p.join("+"))).map((p) => [...p].sort().join("+")).sort().join("|");
  const inForce = world.raidSplits?.[code], playsK = inForce && canon(inForce.parties), kitK = inForce && canon(inForce.kit);
  let best: { parties: string[][]; t: T } | undefined, most = 0, heldP: typeof best, heldK: typeof best;
  const full: { parties: string[][]; t: T }[] = [];
  for (const ps of sets) {
    const plans = seqOf(ps);
    if (!plans) continue;
    const order = orderOf(ps), t = splitTally(world, plans, n), tk = splitTally(laid, plans, n);
    if (t && (!best || beats(t, best.t))) best = { parties: order, t };
    if (tk) { most = Math.max(most, ps.length); full.push({ parties: order, t: tk }); }
    if (t && canon(order) === playsK) heldP = { parties: order, t };
    if (tk && canon(order) === kitK) heldK = { parties: order, t: tk };
  }
  if (heldP && best && best.t.fights <= heldP.t.fights) best = heldP;
  const pending = budget < 0 || (budget === 0 && !done);
  // the kit's split: the one that plays where it fields the most parties any split passes with; else the cheapest of those (task 134
  // C: the kit's split in force while it fields as many and none of them plays more fights)
  const kitBest0 = full.filter((x) => x.parties.length === most).reduce<{ parties: string[][]; t: T } | undefined>((a, x) => (!a || cheaper(x.t, a.t) ? x : a), undefined);
  const kitBest = heldK && kitBest0 && heldK.parties.length === most && kitBest0.t.fights <= heldK.t.fights ? heldK : kitBest0;
  const plays = best && best.parties.length >= most ? best.parties : best?.parties ?? [];
  const kit = best && best.parties.length >= most ? best.parties : kitBest?.parties ?? plays;
  const fielded = (ps: string[][]): string[][] => (ps.length === 1 && !pinned.length && raidParty(world, code)?.plan?.admitted ? today() : [...pinned, ...ps]); // one fielded: today's
  return { parties: plays.length ? fielded(plays) : pinned.length ? pinned : today(), kit: kit.length ? fielded(kit) : today(), ...(pending ? { pending: true } : {}) };
}
const same = (a: Slots, b: Slots): boolean => { const ks = new Set([...Object.keys(a), ...Object.keys(b)]) as Set<GearSlot>; for (const k of ks) if ((a[k] || undefined) !== (b[k] || undefined)) return false; return true; };
/**
 * Task 075 (A): sets worn from what the members hold — each member's own copies (worn, in its bag) first, then the bank's (less the
 * others' reservations: stockOf), one copy a slot. `want`'s pieces first, for every member; a piece not held: `fill`'s for that
 * slot where it is held (a potion is off instead) and named in `gone`.
 */
function holds(world: World, chars: Character[], m: Monster): (want: Slots[], fill?: Slots[]) => { slots: Slots[]; gone: string[] } {
  const own = chars.map((c) => ownedQtyOf(c, [])), stock = chars.map((c) => stockOf(c, world, m));
  return (want, fill) => {
    const used = chars.map(() => new Map<string, number>()), bank = new Map<string, number>(), gone: string[] = [];
    const take = (i: number, c: string): boolean => {
      const it = item(c), mine = own[i].get(c) ?? 0, u = used[i].get(c) ?? 0;
      if (!it || !canEquip(chars[i], it)) return false;
      if (u < mine) { used[i].set(c, u + 1); return true; }
      const b = bank.get(c) ?? 0;
      if (b >= (stock[i].get(c) ?? 0) - mine) return false;
      bank.set(c, b + 1);
      return true;
    };
    const slots = want.map((s, i) => {
      const out: Slots = {};
      for (const [g, c] of Object.entries(s) as [GearSlot, string | undefined][]) if (c) { if (take(i, c)) out[g] = c; else gone.push(c); }
      return out;
    });
    if (fill) for (const [i, s] of fill.entries()) for (const [g, c] of Object.entries(s) as [GearSlot, string | undefined][]) if (c && !slots[i][g] && !g.startsWith("utility") && take(i, c)) slots[i][g] = c;
    return { slots, gone };
  };
}
/** Task 075 (A): the raid's plan in what is held where it is admitted, where it came from (PartyPlan.from) and its damage a second;
 *  the kept plan `dropped` when it can no longer be worn. */
export function raidPlan(world: World, code: string, names?: string[]): { plan?: PartyPlan; from?: string; dps?: number; dropped?: string } | undefined {
  const rp = raidParty(world, code, names);
  return rp && { plan: rp.plan, from: rp.plan?.from, dps: rp.dps, dropped: rp.dropped };
}
/** Task 075 (B): the raids' kept plans after this World (state/planner.ts stores them) — a listed raid's admitted plan in what is
 *  held, kept with its time while its sets do not change; a kept plan that can no longer be worn dropped, its line said (once: it
 *  is gone after). Undefined: nothing changes. */
export function raidKeep(world: World): { plans: Record<string, KeptRaid>; said: { name: string; text: string }[] } | undefined {
  const plans = { ...(world.raidPlans ?? {}) }, said: { name: string; text: string }[] = [];
  let changed = false;
  for (const code of stageOf(world)?.party?.raids ?? []) {
    // task 132 (B): one kept plan a party of the split — the first under the raid's code, the n-th under `<code>#<n>`
    const rs = raidSplit(world, code);
    rs.parties.forEach((names, i) => {
      const key = i ? `${code}#${i + 1}` : code, rp = raidParty(rs.worlds[i], code, rs.split ? names : undefined), had = plans[key];
      if (!rp) return;
      if (had && rp.dropped) {
        delete plans[key];
        changed = true;
        said.push({ name: had.members[0].name, text: `the raid's plan (${code}, kept since ${new Date(had.at).toISOString().slice(11, 16)}Z) is dropped: ${rp.dropped}` });
      }
      const pl = rp.plan; // task 134 (C): a kept plan whose pieces are away stays as it is
      if (!pl?.admitted || !pl.from || (plans[key] && rp.away) || (plans[key] && pl.members.every((x, j) => x.name === plans[key].members[j]?.name && same(x.slots, plans[key].members[j]?.slots ?? {})))) return;
      plans[key] = { members: pl.members.map((x) => ({ name: x.name, slots: x.slots })), p: pl.p, dmg: pl.dmg, at: world.now };
      changed = true;
    });
    for (const key of Object.keys(plans)) if (key.startsWith(`${code}#`) && Number(key.slice(code.length + 1)) > rs.parties.length) { delete plans[key]; changed = true; }
  }
  return changed ? { plans, said } : undefined;
}

/** Task 073: a code the fleet holds — the bank's, the bags' and what is worn (a utility slot's stack, a rune or a piece). */
export function heldOf(world: World, code: string): { bank: number; bags: number; worn: number } {
  const bank = world.bank.reduce((t, b) => t + (b.code === code ? b.quantity : 0), 0);
  let bags = 0, worn = 0;
  for (const c of world.characters) {
    bags += (c.inventory ?? []).reduce((t, x) => t + (x.code === code ? x.quantity : 0), 0);
    const r = c as unknown as Record<string, unknown>;
    for (const [k, v] of Object.entries(r)) if (k.endsWith("_slot") && v === code) worn += k.startsWith("utility") ? Number(r[`${k}_quantity`] ?? 0) : 1;
  }
  return { bank, bags, worn };
}
const sum = (h: { bank: number; bags: number; worn: number }): number => h.bank + h.bags + h.worn;
/** Task 073 (A), 079 (A): a potion's brewer — the highest alchemy that is on and meets its recipe (a tie by name, the fleet's
 *  alchemy brews it: brews); undefined: the fleet does not brew it. */
export function brewerOf(world: World, code: string): string | undefined {
  const r = item(code)?.craft;
  return r?.skill === "alchemy" && brews(world, code) ? world.characters.filter((c) => isOn(c.name, world) && (c.alchemy_level ?? 0) >= r.level).sort((a, b) => (b.alchemy_level ?? 0) - (a.alchemy_level ?? 0) || (a.name < b.name ? -1 : 1))[0]?.name : undefined;
}

/** Task 073 (A, B): a World built for a raid's kit is no source of another (raidKit) and wants no rune (partyWants). */
const kitWorlds = new WeakSet<World>();
const kitMemo2 = new WeakMap<World, Map<string, { m: Monster; chs: Character[]; plan?: PartyPlan } | null>>();
/**
 * Task 073 (A, B): a listed, read raid's kit plan — its party (raidParty's members) on a bank that holds the stage's listed runes
 * to their count (`party.runes`, worn, in a bag or banked) and, of each of the party's potions the fleet brews now (stage.ts
 * partyPotions: the stage's `potions`; kitOf), a window's worth for every member (raidStock's fights each) where less is held; the
 * bank's other potions as they are. Task 083 (B): and one copy of each of the stage's raid pieces. In what that holds, else with
 * the merchants' runes (as raidParty). Undefined: the raid not read, fewer than two members, or a kit World itself.
 */
export function raidKit(live: World, code: string, asks = false, names?: string[]): { m: Monster; chs: Character[]; plan?: PartyPlan } | undefined {
  if (kitWorlds.has(live)) return undefined;
  const world = raidWorld(live); // task 096 (A): the kit's plan too
  let byCode = kitMemo2.get(world);
  if (!byCode) kitMemo2.set(world, (byCode = new Map()));
  const key = `${code}|${asks}|${names?.join(",") ?? ""}`;
  if (byCode.has(key)) return byCode.get(key) ?? undefined;
  const rp = raidMembers(world, code, names); // task 075: the members alone (the raid's plan takes the kit plan as a candidate)
  let out: { m: Monster; chs: Character[]; plan?: PartyPlan } | undefined;
  if (rp) {
    const lay = new Map<string, number>();
    // task 089 (B): the kit's asks (`asks`) lay in a window of the windows played; the raid's own plan keeps RAID_STOCK's candidate
    for (const c of kitOf(world)) if (partyPotions(world).has(c)) lay.set(c, (asks ? raidStock(world, code).n : RAID_STOCK) * rp.chs.length); // the stage's `potions` the fleet brews
    for (const [c, n] of Object.entries(stageOf(world)?.party?.runes ?? {})) { const h = heldOf(world, c); lay.set(c, n - h.bags - h.worn); }
    for (const c of raidPieces(world)) { const h = heldOf(world, c); lay.set(c, 1 - h.bags - h.worn); } // task 083 (B): one copy, its wearer the plan's
    // task 089 (B): for the kit's asks a spawn's stock (World.stocks: the potions held for a dated spawn) and a potion off the stage's
    // `potions` are out of the kit plan's pool — banking them never changes what the kit asks; the raid's own plan's candidate
    // (raidParty) keeps the pool as it was, so the party, its sets and its take do not move
    const listed = partyPotions(world), stocked = asks ? world.stocks ?? {} : {};
    const bank = world.bank.filter((b) => (!lay.has(b.code) || b.quantity >= lay.get(b.code)!) && !(asks && item(b.code)?.type === "utility" && !listed.has(b.code)))
      .map((b) => (stocked[b.code] && lay.has(b.code) ? { ...b, quantity: Math.max(lay.get(b.code)!, b.quantity - stocked[b.code].want) } : b));
    for (const [c, q] of lay) if (q > 0 && !bank.some((b) => b.code === c)) bank.push({ code: c, quantity: q });
    const kw: World = { ...world, bank, current: {} }; // task 082: the kit is for the next window — no running step's reservation in it
    kitWorlds.add(kw);
    const names = rp.chs.map((c) => c.name), held = partyPlan(kw, names, rp.m);
    out = { m: rp.m, chs: rp.chs, plan: held?.admitted ? held : partyPlan(kw, names, rp.m, {}, "runes") };
  }
  byCode.set(key, out ?? null);
  return out;
}
/** Task 073 (A): the potions of a listed raid's kit plan (raidKit, admitted) — each with a window's worth (raidStock's fights × its
 *  units a fight, wearer by wearer: raidKept's count), what the fleet holds and its brewer (the highest alchemy that is on and meets
 *  its recipe, a tie by name; none: the fleet does not brew it). */
/** Task 132 (B): the asks' kit plans of a raid — one party: its kit plan (raidKit); parties of a split: each one's plan in what is held on
 *  the bank the parties before it leave (kitSplit) — a pair's kit plan drinks what the bank lays in, not what it plays on. */
const kitPlans = (world: World, raid: string): PartyPlan[] => {
  const rs = raidSplit(world, raid);
  return rs.kit.length > 1 || rs.split ? kitSplit(world, raid) : [raidKit(world, raid, true)?.plan].filter((pl): pl is PartyPlan => !!pl?.admitted);
};
export interface KitPotion { code: string; want: number; held: { bank: number; bags: number; worn: number }; brewer?: string; /** Task 131 (D): sized by the windows on record. */ why?: string }
const kitPotMemo = new WeakMap<World, Map<string, KitPotion[]>>();
export function kitPotions(world: World, raid: string): KitPotion[] {
  let byCode = kitPotMemo.get(world);
  if (!byCode) kitPotMemo.set(world, (byCode = new Map()));
  const had = byCode.get(raid);
  if (had) return had;
  const plans = kitPlans(world, raid), want = new Map<string, number>(); // task 089 (B): the asks' kit plan; 132 (B): every party's
  const n = raidStock(world, raid).n; // task 089 (B)
  for (const plan of plans) for (const x of plan.members) for (const [c, u] of Object.entries(x.use)) if (u > 0) want.set(c, (want.get(c) ?? 0) + Math.ceil(n * u - 1e-9));
  // task 131 (D): a potion the windows on record drank — the window's fights × the most a fight of the last three drank, not the plan's
  // units a fight (they move with the bank the kit plan is solved on)
  const drank = world.raids?.[raid]?.drank ?? [], most = (c: string): number => Math.max(0, ...drank.map((d) => (d.potions[c] ?? 0) / Math.max(1, d.fights)));
  const out = [...want].sort(([a], [b]) => (a < b ? -1 : 1)).map(([code, w]): KitPotion => {
    const brewer = brewerOf(world, code), m = most(code);
    return { code, want: m > 0 ? Math.ceil(n * m * Math.max(1, plans.length) - 1e-9) : w, held: heldOf(world, code), ...(brewer ? { brewer } : {}), ...(m > 0 ? { why: `${m.toFixed(1)} a fight drunk at most` } : {}) };
  });
  byCode.set(raid, out);
  return out;
}
/** Task 107 (D): the farm's potions — the farm the first capped fighter would take (partyChoice, `farm`) with nobody running and no raid
 *  played (its window kept: raidKept), task 125 (A.3): on the bank as it is — the plan it plays (with fewer potions where the pool pays
 *  no win of them: none asked of the plan left), else the one it waits for (its potions, not its cloaks): each potion that plan drinks,
 *  a day's wins of it above what the farm leaves in the bank (farmKept: the raid's window, a spawn's stock), what the fleet holds and its
 *  brewer. Empty: no farm. */
const farmPotMemo = new WeakMap<World, (KitPotion & { boss: string; wins: number })[]>();
const kitFrom = new WeakMap<World, World>();
export function farmPotions(world: World): (KitPotion & { boss: string; wins: number })[] {
  const had = farmPotMemo.get(world);
  if (had || kitWorlds.has(world)) return had ?? [];
  farmPotMemo.set(world, []);
  const cap = atlas()?.xpNeeded.length ?? Infinity;
  if (!thirdsOf(world).length) return [];
  const kw: World = { ...withLine(withDoorKeys(world)), current: {} }; // task 133 (B): who would play, its door's keys and its line's potions laid in
  kitWorlds.add(kw);
  kitFrom.set(kw, world);
  let pc: PartyChoice | undefined;
  for (const c of world.characters) if (!pc && isOn(c.name, world) && roleOf(c.name, world) === "fighter" && c.level >= cap) { const x = partyChoice(kw, c.name); if (x?.farm && !x.waits?.startsWith("the cloaks") && !x.waits?.startsWith("its best plan")) pc = x; } // task 147 (C): a plan under A's bar with no listed drop open asks nothing
  if (!pc) return [];
  farmPcMemo.set(world, pc);
  const kept = farmKept(world, pc.boss), use = new Map<string, number>();
  for (const x of pc.plan.members) for (const [c, u] of Object.entries(x.use)) if (u > 0) use.set(c, (use.get(c) ?? 0) + u);
  const out = [...use].filter(([c]) => Number.isFinite(kept.get(c) ?? 0)).sort(([a], [b]) => (a < b ? -1 : 1)).map(([code, u]) => { // the island's are none of it
    const brewer = brewerOf(world, code), held = heldOf(world, code);
    // task 146 (A): `wins` — the wins its stock above what the farm keeps pays
    return { code, boss: pc!.boss, want: Math.ceil((86_400 / pc!.cycle) * u - 1e-9) + (kept.get(code) ?? 0), held, wins: (sum(held) - (kept.get(code) ?? 0)) / u, ...(brewer ? { brewer } : {}) };
  });
  farmPotMemo.set(world, out);
  return out;
}
const farmPcMemo = new WeakMap<World, PartyChoice>();
let doorKeyCodes: string[] | undefined;
/** Task 133 (B): the keys a trader sells for an item (the Sandwhisper Key for coins), once a catalog. */
const doorKeys = (): string[] => (doorKeyCodes ??= [...catalog().items.values()].filter((it) => it.subtype === "key" && !!tradeOf(it.code, true)).map((it) => it.code));
/** Task 133 (B): the World with every potion of the stage's `party.farm` lines (of `boss`'s alone where given) that the fleet brews laid
 *  in (above a raid's window) — the raids' windows may hold every unit (the copy of 12-26), and a farm no set passes for asks none of
 *  them (farmPotions): the search and the asks read the farm that plays once they are brewed, as the raid's kit split reads a laid bank. */
function withLine(world: World, boss?: string): World {
  const lines = stageOf(world)?.party?.farm ?? {}, codes = [...new Set((boss ? lines[boss] ?? [] : Object.values(lines).flat()).filter((c) => brews(world, c)))];
  if (!codes.length) return world;
  const w = { ...world, bank: [...world.bank.filter((b) => !codes.includes(b.code)), ...codes.map((code) => ({ code, quantity: 1e6 }))] };
  kitFrom.set(w, world); // a raid's window is the live bank's (raidKept), not one of the laid bank
  return w;
}
/** Task 133 (B): the World with an entry for three of each such key in the bank — with none held a door is shut (reach.ts mayOf, the
 *  boss's layer gate) and neither the farm's search nor its keys' ask (farmKeys) would see the party that plays once they are bought. */
function withDoorKeys(world: World): World {
  const keys = doorKeys().filter((c) => world.bank.reduce((t, b) => t + (b.code === c ? b.quantity : 0), 0) < 3);
  return keys.length ? { ...world, bank: [...world.bank.filter((b) => !keys.includes(b.code)), ...keys.map((code) => ({ code, quantity: 3 }))] } : world;
}
/** Task 133 (B): the farm's way in that is a key bought for an item at a trader (the Empress's door: a Sandwhisper Key, 5 coins) — a
 *  day's stays of it (each member one an entry, a stay its chunk's kills: the played farm's, farmPotions'), what the fleet holds. */
export function farmKeys(world: World): { boss: string; code: string; want: number; held: number; members: number } | undefined {
  farmPotions(world);
  const pc = farmPcMemo.get(world);
  const k = pc?.members.flatMap((m) => Object.entries(m.toll?.keys ?? {})).find(([c]) => !!tradeOf(c, coinsOn(world)));
  if (!pc || !k) return undefined;
  const h = heldOf(world, k[0]), per = pc.members.length * k[1];
  return { boss: pc.boss, code: k[0], want: per * Math.ceil(86_400 / pc.cycle / Math.max(1, pc.kills) - 1e-9), held: h.bank + h.bags, members: per };
}
/** Task 133 (B, C): what a buy for `currency` leaves of it — the farm's next two stays' keys bought with it, less the keys held. */
export function farmKeep(world: World, currency: string): number {
  const k = farmKeys(world), t = k && tradeOf(k.code, coinsOn(world));
  return k && t && t.work.currency === currency ? Math.max(0, 2 * k.members - k.held) * t.work.price : 0;
}
/** Task 103 (B): of the stage's `alone` potions against `monster`, what the listed, read raids' next window keeps (kitPotions' want:
 *  raidKit's units of the next window) — a fight alone there plans on what the bank holds above it. Empty: no `alone`, no raid. */
export function aloneKept(world: World, monster: string): Map<string, number> {
  const out = new Map<string, number>(), free = aloneOf(world, monster);
  if (free.length) for (const code of stageOf(world)?.party?.raids ?? []) if (world.raids?.[code]) for (const k of kitPotions(world, code)) if (free.includes(k.code)) out.set(k.code, (out.get(k.code) ?? 0) + k.want);
  return out;
}
/** Task 128 (B): a listed raid read whose way in is a key (reach.ts keyInto: the Sonnengott Key) and whose plan in what is held
 *  (raidParty) is admitted — its next window's keys: an entry and the ways back a member, as a take holds them (the window's expected
 *  losses at the plan's p over raidStock's fights, one to three); what the fleet holds (the bank's and the bags'); the monster whose
 *  kill drops it (targets.ts sourceFor) and the kills the keys short take there (cost.ts perOf). Memoised per World. */
export interface KeyWant { raid: string; key: string; want: number; held: number; spare: number; members: number; monster?: string; kills: number }
const keyMemo = new WeakMap<World, KeyWant[]>();
export function keyWants(world: World): KeyWant[] {
  let out = keyMemo.get(world);
  if (out) return out;
  keyMemo.set(world, (out = []));
  for (const code of stageOf(world)?.party?.raids ?? []) {
    const t = staticTiles("raid", code)[0], key = world.raids?.[code] && t ? keyInto({ x: t.x, y: t.y, layer: t.layer }) : undefined;
    const plans = key ? kitSplit(world, code) : []; // task 132 (B): every party's members of the kit's split, each its entry and ways back
    if (!key || !plans.length) continue;
    const spares = plans.map((plan) => Math.min(3, Math.max(1, Math.round(raidStock(world, code).n * (1 - plan.p)))));
    const members = plans.reduce((t2, plan) => t2 + plan.members.length, 0), spare = Math.max(...spares);
    const h = heldOf(world, key), want = plans.reduce((t2, plan, i) => t2 + plan.members.length * (1 + spares[i]), 0), held = h.bank + h.bags, s = sourceFor(key);
    const src = typeof s !== "string" && s.work.kind === "kill" ? s.work : undefined;
    out.push({ raid: code, key, want, held, spare, members, ...(src ? { monster: src.monster } : {}), kills: src ? Math.ceil(Math.max(0, want - held) * perOf(src) - 1e-9) : 0 });
  }
  return out;
}

/** Task 083 (B): the stage's raid pieces the kit plan (raidKit, admitted) wears — its copies, what the fleet holds and its maker
 *  (the highest level of its craft that is on and meets its recipe, a tie by name; none: nobody of ours makes it). */
export interface KitPiece { code: string; want: number; held: { bank: number; bags: number; worn: number }; maker?: string }
export function kitPieces(world: World, raid: string): KitPiece[] {
  const want = new Map<string, number>(), rp = raidPieces(world); // task 089 (B): the asks' kit plan; 132 (B): every party's
  for (const plan of kitPlans(world, raid)) for (const x of plan.members) for (const c of Object.values(x.slots)) if (c && rp.includes(c)) want.set(c, (want.get(c) ?? 0) + 1);
  return [...want].sort(([a], [b]) => (a < b ? -1 : 1)).map(([code, w]): KitPiece => {
    const r = item(code)?.craft, lv = (c: Character): number => (r ? Number((c as unknown as Record<string, unknown>)[`${r.skill}_level`] ?? 0) : 0);
    const maker = r && world.characters.filter((c) => isOn(c.name, world) && lv(c) >= r.level).sort((a, b) => lv(b) - lv(a) || (a.name < b.name ? -1 : 1))[0]?.name;
    return { code, want: w, held: heldOf(world, code), ...(maker ? { maker } : {}) };
  });
}
/** Task 073 (A): the raid's why — its kit's potions short of their window that the fleet does not brew (no need), "" when none.
 *  Task 083 (B): and the stage's raid pieces — where its plan wears them, else the kit plan's short of their copies. */
export function kitWhy(world: World, raid: string): string {
  const not = kitPotions(world, raid).filter((k) => !k.brewer && sum(k.held) < k.want), rp = raidPieces(world);
  const worn = splitPlans(world, raid).flatMap((pl) => pl.members).flatMap((x) => Object.values(x.slots).filter((c): c is string => !!c && rp.includes(c)).map((c) => `${itemName(c)} on ${x.name}`));
  const short = kitPieces(world, raid).filter((k) => sum(k.held) < k.want).map((k) => `${itemName(k.code)} ${sum(k.held)} held of ${k.want} — ${k.maker ? `made by ${k.maker}` : "made by nobody of ours"}`);
  return (not.length ? `; its kit: ${not.map((k) => `${itemName(k.code)} ${sum(k.held)} held of ${k.want}`).join(", ")} — brewed by nobody of ours` : "")
    + (worn.length || short.length ? `; its pieces: ${[...worn, ...short].join(", ")}` : "");
}

/** Task 073 (B): the stage's listed runes (`party.runes`) short of their count — worn, in a bag or banked — each copy bought by
 *  the member the raid's kit plan (raidKit: the listed runes laid in) gives it to and that holds none (the bank's copies to the
 *  first of them), in its members' order, else by the first fighter that is on. */
function listedRunes(world: World): Rune[] {
  const out: Rune[] = [];
  for (const [code, n] of Object.entries(stageOf(world)?.party?.runes ?? {})) {
    const h = heldOf(world, code);
    if (sum(h) >= n) continue;
    let sale: { npc: string; price: number } | undefined;
    for (const x of catalog().npcs.values()) for (const o of x.items ?? []) if (o.code === code && o.currency === "gold" && o.buy_price != null && (!sale || o.buy_price < sale.price)) sale = { npc: x.code, price: o.buy_price };
    if (!sale) continue;
    const plan = (stageOf(world)?.party?.raids ?? []).map((c) => raidKit(world, c)?.plan).find((p) => p?.admitted);
    const wearers = (plan?.members ?? []).filter((x) => x.slots.rune === code && !world.characters.some((c) => c.name === x.name && (c.rune_slot === code || (c.inventory ?? []).some((i) => i.code === code && i.quantity > 0)))).map((x) => x.name).slice(h.bank);
    const first = world.characters.find((c) => isOn(c.name, world) && roleOf(c.name, world) === "fighter")?.name;
    for (let k = sum(h); k < n; k++) { const name = wearers.shift() ?? first; if (name) out.push({ name, code, ...sale }); }
  }
  return out;
}

/** Task 070 (B): the runes a plan wears that the fleet does not hold — a member's own (worn or in its bag) and the bank's copies
 *  (the others' reservations off) cover it, in the members' order; each other copy its wearer buys from the merchant that sells
 *  it for gold, the cheapest. */
function missingRunes(world: World, plan: PartyPlan): Rune[] {
  const bank = new Map<string, number>(), out: Rune[] = [];
  for (const x of plan.members) {
    const code = x.slots.rune, ch = world.characters.find((c) => c.name === x.name);
    if (!code || !ch || ch.rune_slot === code || (ch.inventory ?? []).some((s) => s.code === code && s.quantity > 0)) continue;
    const left = bank.get(code) ?? available(code, world, x.name);
    if (left >= 1) { bank.set(code, left - 1); continue; }
    let sale: { npc: string; price: number } | undefined;
    for (const n of catalog().npcs.values()) for (const o of n.items ?? []) if (o.code === code && o.currency === "gold" && o.buy_price != null && (!sale || o.buy_price < sale.price)) sale = { npc: n.code, price: o.buy_price };
    if (sale) out.push({ name: x.name, code, ...sale });
  }
  return out;
}

/** Task 073 (B): the runes wanted now — a party's choice (070's) or the stage's listed runes alone; `runes`, `free`, `waits` set. */
export type Wanted = Partial<PartyChoice> & Required<Pick<PartyChoice, "runes" | "free" | "waits">>;
const wants = new WeakMap<World, Wanted | null>();
/** Task 070 (B): the party that waits for runes now — the choice of the first fighter that is on whose party wants runes;
 *  once a World (a call made while it is being found answers none: the market's purse inside a party's own solve). Task 073
 *  (B): the stage's listed runes short of their count first (listedRunes); 070's rule for a rune no stage lists. */
export function partyWants(world: World): Wanted | undefined {
  if (wants.has(world)) return wants.get(world) ?? undefined;
  wants.set(world, null);
  if (kitWorlds.has(world)) return undefined;
  const st = stageOf(world), codes = st?.party?.runes ?? {};
  const unlisted = (pc?: PartyChoice): Rune[] => (pc?.runes ?? []).filter((r) => !(r.code in codes));
  let pc: PartyChoice | undefined;
  // task 127 (B): a plan's runes are those its members hold none of, past the bank's copies (missingRunes) — while each gold rune off the
  // stage's list is held, worn or in the bag, by every character a party may take (the fighters that are on, the stage's thirds) but as
  // many as the bank holds free of every running step, no plan wants one: none is solved
  const may = new Set([...thirdsOf(world), thirdOf(world)]), who = world.characters.filter((c) => isOn(c.name, world) && (roleOf(c.name, world) === "fighter" || may.has(c.name)));
  const lack = (code: string): number => who.filter((c) => c.rune_slot !== code && !(c.inventory ?? []).some((s) => s.code === code && s.quantity > 0)).length;
  const held = kitOf(world).filter((c) => item(c)?.type === "rune" && !(c in codes)).every((code) => lack(code) <= world.bank.reduce((t, b) => t + (b.code === code ? b.quantity : 0), 0) - (reserved(world).get(code) ?? 0));
  if ((st?.achievements || st?.party?.raids?.length) && !held) for (const c of world.characters) {
    if (!isOn(c.name, world) || roleOf(c.name, world) !== "fighter") continue;
    const rc = raidChoice(world, c.name); // task 071 (B): a listed raid's runes are bought ahead, whatever a boss's party plays
    // task 127 (B): a farm's plan is solved in what the fleet holds (farmPlan's "held": no rune it lacks) — the choice's runes are a first
    // kill's or a B.2 boss's plan's (smallestParty "runes") or the raid's (rc), so a fighter whose bosses are all the farm's solves none here
    const x = unlisted(rc).length ? rc : bossesOf(world, c.name).some((b) => !b.farm) ? partyChoice(world, c.name) : undefined;
    if (unlisted(x).length) { pc = x; break; }
  }
  const listed = listedRunes(world), others = unlisted(pc), runes = [...listed, ...others];
  let out: Wanted | undefined;
  if (runes.length && !listed.length) out = { ...pc!, runes, free: pc!.free ?? 0, waits: pc!.waits ?? "" };
  else if (runes.length) {
    const free = freeFor(world, runes[0].name, "runes"); // task 089 (C): a due expansion kept; S10-20: the order
    const said = (rs: Rune[]): string => { const n = new Map<string, number>(); for (const r of rs) n.set(r.code, (n.get(r.code) ?? 0) + 1); return [...n].map(([c, k]) => `${k} ${itemName(c)}`).join(", ") + `: ${g(rs.reduce((t, r) => t + r.price, 0))} gold`; };
    const lines = [...new Set(listed.map((r) => r.code))].map((c) => `the stage lists ${codes[c]} ${itemName(c)}, ${codes[c] - listed.filter((r) => r.code === c).length} held: ${said(listed.filter((r) => r.code === c))}`);
    if (others.length) lines.push(`the ${pc!.raid ? "raid's" : `party's (${pc!.boss})`} plan wears ${said(others)}`);
    out = { ...(pc ?? {}), runes, free, waits: `${lines.join("; ")}; ${freeText(world, free, runes[0])}` };
  }
  wants.set(world, out ?? null);
  return out;
}
/** Task 070 (B): the gold the party's wanted runes keep aside — as a due expansion's: the exchange's and the merchants' purchases
 *  (market.ts purseOf, consumables.ts runePays, the merchants' order) do not spend it. */
export const partyGold = (world: World): number => (partyWants(world)?.runes ?? []).reduce((t, r) => t + r.price, 0);
/** Task 084 (C): a reserve — gold the purse leaves alone beside the floor, by name; `code` a stage's buy's (not kept from itself). */
export interface Reserve { name: string; gold: number; why: string; code?: string; /** Task 089 (C): the expansion's — the bids and the raid's kit inside its dated hours go before it. */ expansion?: true; /** Task 118: the stage's purchase from this merchant (not kept from its own order). */ npc?: string; /** S10-20: the channel whose due gold it is (budget.ts): with the budget's order, a purchase keeps those before its own (orderKept). */ channel?: Channel }
/** Task 084 (C, Alex 12-04: the floor is 5,000; what waits for gold is reserved by name): an expansion due under its cap, the
 *  party's wanted runes (`runes` false: the salmon's stock, bought beside them — task 077, D), a stage's `buy` whose `when` is
 *  banked or worn, its copies short at its `max` each (gear.ts stageBuys). Every gold purchase keeps them: the exchange's
 *  (market.ts purseOf), the rune's (consumables.ts runePays), the merchants' order (state/eventorders.ts). */
export function reservesOf(world: World, runes = true): Reserve[] {
  const out: Reserve[] = [...bankLines(world), ...(runes ? runeLines(world) : []), ...pieceLines(world), ...materialLines(world)];
  // task 089 (A.5): our bids' gold is out of the bank already, locked on the exchange — named, of 0 gold here
  const m = world.market, bids = (m?.buys ?? []).filter((o) => m!.account && o.account === m!.account);
  if (bids.length) out.push({ name: "bids", gold: 0, why: `bids: ${bids.map((o) => `${itemName(o.code)} ×${o.quantity} at ${g(o.price)}`).join(", ")} — ${g(bids.reduce((t, o) => t + o.quantity * o.price, 0))} locked` });
  return out;
}
/** Task 089 (C): the expansion reserves its price only while it would be bought but for the gold; else a line of 0 gold says why. */
function bankLines(world: World): Reserve[] {
  const due = expansionDue(world);
  if (world.nextExpansion == null || world.bankSlots == null) return [];
  return [due.gold ? { name: "the next bank expansion", gold: due.gold, why: due.why, expansion: true, channel: SPENDS["an expansion"] } : { name: "the next bank expansion", gold: 0, why: `the next bank expansion ${g(world.nextExpansion)}: ${due.why}`, expansion: true, channel: SPENDS["an expansion"] }];
}
/** Task 070 (B): the party's wanted runes. */
function runeLines(world: World, buyable = false): Reserve[] {
  const rs = (partyWants(world)?.runes ?? []).filter((r) => !buyable || r.price <= pieceAt(world)); // S10-20: as due gold, only what `piece` lets buy
  return [...new Set(rs.map((r) => r.code))].map((code) => {
    const mine = rs.filter((r) => r.code === code), listed = stageOf(world)?.party?.runes?.[code];
    return { name: `${itemName(code)} ×${mine.length}`, gold: mine.reduce((t, r) => t + r.price, 0), why: listed != null ? `the party's rune: the stage lists ${listed}` : "the party's plan wears it", channel: SPENDS["the party's rune"] };
  });
}
/** Task 079 (D): a stage's `buy` whose `when` is held, its copies short at its max each. */
function pieceLines(world: World): Reserve[] {
  const out: Reserve[] = [];
  for (const [code, b] of Object.keys(stageOf(world)?.buy ?? {}).map((c) => [c, stageBuy(world, c)!] as const)) {
    const when = heldOf(world, b.when), had = heldOf(world, code), short = b.count - had.bank - had.bags - had.worn;
    if (when.bank + when.worn >= 1 && short >= 1) out.push({ name: `${itemName(code)} ×${short}`, gold: short * b.max, why: `the stage's purchase, a ${itemName(b.when)} held`, code, channel: SPENDS["a stage's buy"] });
  }
  return out;
}
/** Task 118 (D): the stage's purchases still short, each at its merchant's price — a line stopped (its `max`, its `gold`) of 0 gold by its why. */
function materialLines(world: World): Reserve[] {
  const visit = (b: { up: boolean; last?: number; gap?: number }): string => (b.up ? "up" : `not up${b.last ? `, last came ${new Date(b.last).toISOString().slice(5, 16).replace("T", " ")} UTC` : ""}${b.gap ? `, every ${(b.gap / 3600).toFixed(1)} h` : ""}`);
  const named = namedBuys(world), ch = SPENDS["a stage's merchant line"];
  return [...named.buys.map((b): Reserve => ({ name: `${itemName(b.code)} ×${b.qty}`, gold: b.qty * b.price, why: `the stage's purchase at the ${b.name} (${visit(b)}), ${b.qty} at ${g(b.price)}`, npc: b.npc, channel: ch })),
    ...named.out.map((o): Reserve => ({ name: "the stage's purchase", gold: 0, why: o, channel: ch }))];
}
const dueLines = new WeakMap<World, Map<Channel, Reserve[]>>();
/** S10-20: with the budget's order, what a purchase of channel `ch` keeps — the due gold of the channels before it on the order and none
 *  of those after it: an expansion due (bank), the party's runes and a hero's rune that pays (runes), the raid's kit short at its asks
 *  (raid), a stage's buy (pieces), a stage's merchant line (materials); food and fares hold none. Each channel's lines once a World (a
 *  channel asked again while its own lines are being found answers none). Only gold above the reserve: budget.ts goldFloor. */
export function orderKept(world: World, ch: Channel): Reserve[] {
  return before(world, ch).flatMap((c) => dueOf(world, c)).filter((r) => r.gold > 0);
}
const finding = new Set<Channel>();
export function dueOf(world: World, ch: Channel): Reserve[] {
  let m = dueLines.get(world);
  if (!m) dueLines.set(world, (m = new Map()));
  const hit = m.get(ch);
  if (hit) return hit;
  // asked again while its own lines are being found, on any World (a raid's purse inside the party's runes, the runes inside it): none
  if (finding.has(ch)) return [];
  finding.add(ch);
  try {
    const out = ch === "bank" ? bankLines(world) : ch === "runes" ? [...runeLines(world, true), ...heroRunes(world)] : ch === "raid" ? kitDue(world) : ch === "pieces" ? pieceLines(world) : ch === "materials" ? materialLines(world) : [];
    m.set(ch, out);
    return out;
  } finally { finding.delete(ch); }
}
/** S10-20: a hero's rune that pays but for the gold (consumables.ts runeDue), a line each. */
function heroRunes(world: World): Reserve[] {
  const offer = runeOffer();
  return offer && offer.price <= pieceAt(world) ? world.characters.flatMap((c) => { const v = runeDue(world, c.name); return v.pays ? [{ name: `${itemName(RUNE)} for ${c.name}`, gold: offer.price, why: `a hero's rune: ${v.why}`, channel: SPENDS["a hero's rune"] }] : []; }) : [];
}
/** The bank's gold a party's purchase of `ch` (its runes, a raid's entry) may take: the gold budget less a due expansion's (task 089, C);
 *  S10-20: with the budget's order, less the due gold of the channels before it — off the order, none. */
function freeFor(world: World, name: string, ch: Channel): number {
  if (!orderOf(world)) return available("gold", world, name) - expansionDue(world).gold;
  return offOrder(world, ch) ? 0 : available("gold", world, name) - orderKept(world, ch).reduce((t, r) => t + r.gold, 0);
}
/** "the bank frees 12,000 (First buys one now)" — S10-20: or the order's or the piece's refusal. */
function freeText(world: World, free: number, r: Rune): string {
  const off = offOrder(world, "runes");
  return off ?? (r.price > pieceAt(world) ? `a purchase at most ${g(pieceAt(world))}` : `the bank frees ${g(free)}${free >= r.price ? ` (${r.name} buys one now)` : ""}`);
}
/** S10-20: what the merchants' order of `npc` reads (events.ts merchantOrder) — the bank's gold less the reserves by name but this
 *  merchant's own stage line (task 118), and with a v2 budget its options: the reserve, the day written, the piece, the day's line; with
 *  its order the bank's gold whole and, by channel, the due gold before it (this merchant's stage line aside; off the order: null). */
export function merchantPurse(world: World, bankGold: number, npc: string): { gold: number; opts: NonNullable<Parameters<typeof merchantOrder>[11]> } {
  const ord = orderOf(world);
  if (!budgetOf(world)) return { gold: bankGold - reservedGold(world, npc), opts: {} };
  const kept = (ch: Channel): number | null => (offOrder(world, ch) ? null : orderKept(world, ch).reduce((t, r) => t + (r.npc === npc ? 0 : r.gold), 0));
  return { gold: bankGold - (ord ? 0 : reservedGold(world, npc)), opts: { floor: goldFloor(world), inside: dayAll(world), piece: pieceAt(world), why: dayLine(world), ...(ord ? { kept } : {}) } };
}
/** Task 084 (C): the gold of the reserves, `except` a stage's buy's own (its code) or, task 118, the stage's purchases from a merchant (its code). */
export const reservedGold = (world: World, except?: string, runes = true): number => reservesOf(world, runes).reduce((t, r) => t + ((r.code && r.code === except) || (r.npc && r.npc === except) ? 0 : r.gold), 0);
/** Task 070 (B): the rune bought now — the first wanted, once the bank frees its gold; the second after it. Task 072 (B): the
 *  gold of the brewer's trip for the raid's way in (wayFare) first. */
export function partyRune(world: World): Rune | undefined {
  const pc = partyWants(world), r = pc?.runes?.[0];
  return r && (pc!.free ?? 0) - wayFare(world) >= r.price && r.price <= pieceAt(world) && !offOrder(world, "runes") ? r : undefined; // S10-20: a budget's piece, its order (spends: the party's rune)
}
/** Task 072 (B): the fare the brewer's next trip for the raid's way in pays (train.ts raidWayParents open; its ingredients'
 *  restricted tiles by the fare, reach.ts nearestSpot) — paid ahead of the party's runes. */
function wayFare(world: World): number {
  for (const c of world.characters) for (const p of raidWayParents(world, c.name)) for (const [code] of p.demand) for (const g of item(code)?.craft?.items ?? []) {
    for (const r of catalog().resources.values()) if (r.drops.some((d) => d.code === g.code)) {
      const gold = nearestSpot(placeOf(c), "resource", r.code, world, c.name)?.toll?.gold ?? 0;
      if (gold > 0) return gold;
    }
  }
  return 0;
}
