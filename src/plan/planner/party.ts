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
import { bestInSlot, canEquip } from "../bis";
import { applyGear, baseStats } from "../../sim/stats";
import { WIN_N, partyRate } from "../../sim/monte";
import type { PartyRate } from "../../sim/monte";
import type { PartyMember } from "../../sim/combat";
import { restSeconds } from "../../sim/cost";
import { potionSec } from "../xp";
import { ownedQtyOf } from "../jobgear";
import { candidatesOf } from "./gear";
import { MEMO_CAP, chAt, fightOptions, minWinOf, nearestSpot, placeOf, potionPrice, wayBack, wayBackSec, withToll } from "./reach";
import { healSeconds } from "../bis";
import { fightSec, fightXp, wisdomOf } from "../xp";
import { CHUNK_SEC, MARGIN, STEP_BANK_SEC } from "./config";
import { isOn, met, raidOpen } from "./gates";
import { roleOf } from "./roles";
import { isDone, targetsOf } from "./targets";
import { pickMonster } from "./pick";
import { monstersTask } from "./tasks";
import { STACK, poolFood } from "./consumables";
import { available } from "./stock";
import { WEAR_SLOTS } from "./decide";
import { partyPotions, stageOf, thirdOf } from "./stage";
import { poolBank } from "./stock";
import type { BisOptions } from "../bis";
import type { Character, GearSlot } from "../../types/api";
import type { Monster } from "../../types/catalog";
import type { Place, Target, Toll, World } from "./types";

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
}

/** The threat of a set: its pieces' `threat` (the API's Character.threat is the worn items' sum, 0 bare). */
const threatOf = (codes: string[]): number => codes.reduce((t, c) => t + (item(c)?.effects ?? []).reduce((s, e) => s + (e.code === "threat" ? e.value : 0), 0), 0);
/** A striker's share of the boss: its HP over the party, no attack and no self-heal (a share one member cannot finish before
 *  the boss heals whole loses whatever the set, and a lost solve ranks by turns survived), a code of its own. */
const share = (m: Monster, n: number): Monster => ({ ...m, code: `${m.code}/${n}`, hp: m.type === "raid_boss" ? RAID_SHARE : Math.ceil(m.hp / n), attack_fire: 0, attack_earth: 0, attack_water: 0, attack_air: 0, effects: m.effects.filter((e) => e.code !== "reconstitution" && e.code !== "healing") });

/** Task 071 (C): a striker's share of a raid boss — a pool nobody empties, so its damage while standing: the fewest turns to deal
 *  this much (069's raid.mts). */
const RAID_SHARE = 5_000;
/** Task 071 (C): the rolls a raid's kit pass ranks its sets by (the answer is rolled WIN_N times): 100-turn fights of three. */
const RAID_SEARCH_N = 160;

/** The stage's craftable pieces for a member at its level (gear.ts candidatesOf, crafts at the stage's numbers), no market. */
function stagePieces(ch: Character, world: World): string[] {
  const crafts = stageOf(world)?.crafts;
  return candidatesOf(ch, world).fight.filter((c) => { const r = item(c)?.craft; return !r || !crafts?.[r.skill] || r.level <= crafts[r.skill]; });
}

/** Task 042 (A.2): a party's kit beside its pool — every rune a merchant sells for gold and every potion the fleet's alchemy
 *  brews now (the highest alchemy of the characters that are on); the bank's potions are in each member's pool already. */
export function kitOf(world: World): string[] {
  const out = new Set<string>();
  for (const n of catalog().npcs.values()) for (const o of n.items ?? []) if (o.currency === "gold" && o.buy_price != null && item(o.code)?.type === "rune") out.add(o.code);
  for (const it of catalog().items.values()) if (it.type === "utility" && it.craft?.skill === "alchemy" && brews(world, it.code)) out.add(it.code);
  return [...out].sort();
}
/** Task 042: whether the fleet's alchemy brews a potion now — its recipe's level at most the highest alchemy of those on. */
export const brews = (world: World, code: string): boolean =>
  (item(code)?.craft?.level ?? Infinity) <= Math.max(0, ...world.characters.filter((c) => isOn(c.name, world)).map((c) => c.alchemy_level ?? 0));
/** Task 042: what a potion costs a party — its chain from the field (xp.ts potionSec), whoever brews it: alchemy is nobody's
 *  lane (task 031), so the planner's price (consPrice) is ∞ for every potion. One nobody brews is counted apart (Kitted.dear). */

/** Task 045 (D): a member's pool — fightOptions' (a fight alone's) with the party's potions the stock holds back in. */
function partyQty(ch: Character, world: World, o: BisOptions, stock: Map<string, number>): Map<string, number> {
  const qty = new Map(o.ownedQty);
  for (const c of partyPotions(world)) { const it = item(c); if (it && (stock.get(c) ?? 0) > 0 && canEquip(ch, it)) qty.set(c, 1); }
  return qty;
}

const memo = new WeakMap<World, Map<string, string[]>>();
const slotMemo = new WeakMap<World, Map<string, Partial<Record<GearSlot, string>>>>();
/** One member's set: the solver on its pool less what the members before it took (`taken`); its slots kept beside (slotsOf). */
function setOf(ch: Character, world: World, base: World, m: Monster, taken: Map<string, number>, extra: string[]): string[] {
  let byKey = memo.get(base);
  if (!byKey) memo.set(base, (byKey = new Map()));
  const key = `${ch.name}@${ch.level}|${m.code}|${[...taken].sort().join(",")}|${extra.join(",")}`;
  const hit = byKey.get(key);
  if (hit) return hit;
  const o = fightOptions(ch, world, m.code.split("/")[0]);
  // the pool caps a code at the copies one fighter wears; what the members before it took counts against the stock
  const stock = ownedQtyOf(ch, poolBank(world, ch.name)), qty = partyQty(ch, world, o, stock);
  for (const [c, q] of taken) { if (!qty.has(c)) continue; const left = (stock.get(c) ?? 0) - q; if (left > 0) qty.set(c, Math.min(qty.get(c)!, left)); else qty.delete(c); }
  const r = bestInSlot(ch, m, { ...o, owned: new Set(qty.keys()), ownedQty: qty, extraCandidates: [...(o.extraCandidates ?? []), ...extra], wayBack: 0 })[0];
  const codes = r?.codes ?? [];
  byKey.set(key, codes);
  keepSlots(base, codes, r?.slots ?? {});
  return codes;
}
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
function kitSec(world: World, r: PartyRate, maxHp: number[], back: number[]): number {
  if (r.p <= 0) return Infinity;
  const rest = Math.max(...r.lost.map((l, i) => restSeconds(l, maxHp[i])));
  const falls = r.fell.reduce((s, f, i) => s + f * back[i], 0);
  const pots = r.used.reduce((s, u) => s + Object.entries(u).reduce((t, [c, q]) => t + (q > 0 && brews(world, c) ? q * potionSec(c) : 0), 0), 0);
  return (fightSec(r.turns) + rest + falls + pots) / r.p;
}
/** Task 042: the units a win of potions nobody brews (the bank's stock only: greater health potions at alchemy 37). */
const dearOf = (world: World, r: PartyRate): number => r.used.reduce((s, u) => s + Object.entries(u).reduce((t, [c, q]) => t + (brews(world, c) ? 0 : q), 0), 0);
interface Kitted { slots: Partial<Record<GearSlot, string>>[]; r: PartyRate; party: PartyMember[]; sec: number; dear: number; dps: number }
/** Task 071 (C): a raid fight's seconds — the fight, the slowest member's healing, a fallen member's way back in (the share of
 *  wins it falls in) and a loss's (every member wakes at (0, 0): the slowest way back) — a fight's, not a win's. The solve's
 *  ranking prices a way back as a fight's (reach.ts wayBackSec: the walk and its fares at config.goldPerHour); the step's
 *  cycle (partyCycle: its fights an hour) counts the walk alone. */
const raidSec = (r: Pick<PartyRate, "p" | "turns" | "fell">, heal: number, back: number[]): number => fightSec(r.turns) + heal + r.p * r.fell.reduce((s, f, i) => s + f * back[i], 0) + (1 - r.p) * Math.max(0, ...back);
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
/** Task 042: of two kitted parties, the better — the one at the floor; of two at it, the fewer potions a win nobody brews, then the
 *  fewer seconds a win; of two under it, the higher p. */
const kitBetter = (floor: number, a: Kitted, b: Kitted): boolean =>
  a.r.p >= floor !== b.r.p >= floor ? a.r.p >= floor : a.r.p < floor ? a.r.p > b.r.p + 0.005 : Math.abs(a.dear - b.dear) > 0.05 ? a.dear < b.dear : a.sec < b.sec - 0.5;
/**
 * Task 042 (A.2): the kit on the party — what a solo solve cannot value (a healing aura heals the others, a splash potion the
 * member that lost the most, a member's potions and rune as the party fights): for each member, its rune to any of the kit's,
 * a utility slot to any potion of the kit or the bank, or a potion off; a change is kept when it is better (kitBetter, the
 * potions at their chain). Passes until none is (at most four).
 * shortcut: one change at a time on each of the 2^n parties' solo-solved sets, threat not searched (039's decision 4);
 * upgrade if a kit should change who tanks.
 * Task 071 (C): against a raid boss the moves are a weapon for a member whose set has none (a tank keeps its weapon: the solo
 * solve drops it against a boss it never beats), the bank's potions and, with `runesOnly`, the merchants' runes too; the sets
 * are ranked by raidBetter on RAID_SEARCH_N rolls, the answer rolled WIN_N times.
 */
function kitPass(world: World, base: World, chars: Character[], m: Monster, slots: Partial<Record<GearSlot, string>>[], runesOnly = false): Kitted {
  const raid = m.type === "raid_boss", better = raid ? raidBetter : kitBetter;
  const floor = minWinOf(world), back = chars.map((c) => wayBackSec(world, c.name, m.code));
  const rate = (ss: Partial<Record<GearSlot, string>>[], n = raid ? RAID_SEARCH_N : WIN_N): Kitted => {
    const party = chars.map((c, i) => { const codes = Object.values(ss[i]).filter((x): x is string => !!x); return { fighter: applyGear(baseStats(c), codes), threat: threatOf(codes) }; });
    const r = partyRate(party, m, n, raid && n !== WIN_N ? m.code : undefined); // task 071: the raid's search on one stream
    const sec = raid ? raidSec(r, Math.max(...r.lost.map((l, i) => restSeconds(l, party[i].fighter.stats.hp))), back) : kitSec(world, r, party.map((x) => x.fighter.stats.hp), back);
    return { slots: ss, r, party, sec, dear: dearOf(world, r), dps: raid ? (r.p * r.dmg) / sec : 0 };
  };
  const kit = kitOf(world);
  const runes = raid && !runesOnly ? [] : kit.filter((c) => item(c)?.type === "rune");
  const potions = [...new Set([...(raid ? [] : kit), ...base.bank.map((b) => b.code)])].filter((c) => item(c)?.type === "utility" && item(c)!.effects?.some((e) => e.code !== "heal")).sort();
  const stock = chars.map((c) => ownedQtyOf(c, poolBank(base, c.name)));
  const weapons = chars.map((c, i) => (raid ? [...stock[i].keys()].filter((x) => item(x)?.type === "weapon" && item(x)!.subtype !== "tool" && canEquip(c, item(x)!)).sort() : []));
  let now = rate(slots.map((s) => ({ ...s })));
  for (let pass = 0; pass < 4; pass++) {
    let moved = false;
    for (let i = 0; i < chars.length; i++) {
      const moves: Partial<Record<GearSlot, string | undefined>>[] = runes.map((rune) => ({ rune }));
      if (!now.slots[i].weapon) for (const w of weapons[i]) if (now.slots.filter((s, j) => j !== i && s.weapon === w).length < (stock[i].get(w) ?? 0)) moves.push({ weapon: w });
      if (!runesOnly || raid) for (const g of ["utility1", "utility2"] as const) {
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
  return raid ? rate(now.slots, WIN_N) : now;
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
export function partyPlan(world: World, names: string[], boss: Monster | string, levels: Record<string, number> = {}, kit: boolean | "runes" = false): PartyPlan | undefined {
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
    const k = `pieces|${c.name}@${c.level}|${stageOf(at)?.name ?? ""}`;
    let v = byKey!.get(k);
    if (!v) byKey!.set(k, (v = stagePieces(c, at === world ? world : { ...at })));
    return v;
  });
  // task 039b (B): one answer a party's content — what each member's solves read (its base stats, its pool and the stock behind
  // it, the free extras, the potions' prices, the pinned artifacts, the floor, the stage's pieces) — so the forward model, a new
  // World every decision, solves a party again only when one of them moves
  const key = `${m.code}:${m.hp}#` + chars.map((c, i) => {
    const o = fightOptions(c, at, m.code), stock = ownedQtyOf(c, poolBank(at, c.name));
    return [c.name, c.level, Object.values(baseStats(c)).join(","), [...partyQty(c, at, o, stock).keys()].sort().map((k) => `${k}:${stock.get(k)}`).join(","), (o.extraCandidates ?? []).join(","), potionPrice(at, c.name).key, (o.fixed ?? []).join(","), o.minWin, extras[i].join(",")].join("|");
  }).join("&") + (kit === "runes" ? "#runes" : kit ? "#kit" : "");
  if (plans.has(key)) return plans.get(key);
  if (plans.size >= MEMO_CAP) plans.clear();
  if (kit === "runes") { // task 070 (B): the merchants' runes placed on the party in what it holds (its best solo-solved sets)
    const held = partyPlan(world, names, m, levels);
    const r = held && kitPass(world, at, chars, m, held.members.map((x) => ({ ...x.slots })), true);
    const best = held && r && planOf(world, m, chars, held.members.reduce((c, x, i) => c | (x.as === "striker" ? 1 << i : 0), 0), r.slots, r.party, r.r);
    plans.set(key, best);
    return best;
  }
  const modes = [m, share(m, chars.length)], raid = m.type === "raid_boss";
  let best: PartyPlan | undefined, bestK: Kitted | undefined;
  for (let combo = 0; combo < 1 << chars.length; combo++) {
    const taken = new Map<string, number>();
    const sets = chars.map((c, i) => {
      const codes = setOf(c, at, world, modes[(combo >> i) & 1], taken, extras[i]);
      for (const x of codes) taken.set(x, (taken.get(x) ?? 0) + 1);
      return codes;
    });
    if (kit || raid) { // task 042: the kit placed on each party, the best by kitBetter; task 071 (C): a raid's pass, by raidBetter
      const k = kitPass(world, at, chars, m, sets.map((s) => slotsOf(world, s)));
      if (bestK && !(raid ? raidBetter : kitBetter)(minWinOf(world), k, bestK)) continue;
      bestK = k;
      best = planOf(world, m, chars, combo, k.slots, k.party, k.r);
      continue;
    }
    const party: PartyMember[] = chars.map((c, i) => ({ fighter: applyGear(baseStats(c), sets[i]), threat: threatOf(sets[i]) }));
    const r = partyRate(party, m);
    if (best && (r.p < best.p || (r.p === best.p && (r.p > 0 ? r.turns >= best.turns : r.left >= best.left)))) continue;
    best = planOf(world, m, chars, combo, sets.map((s) => slotsOf(world, s)), party, r);
  }
  plans.set(key, best);
  return best;
}
function planOf(world: World, m: Monster, chars: Character[], combo: number, slots: Partial<Record<GearSlot, string>>[], party: PartyMember[], r: PartyRate): PartyPlan {
  const members = chars.map((c, i) => {
    const codes = Object.values(slots[i]).filter((x): x is string => !!x);
    keepSlots(world, codes, slots[i]);
    return { name: c.name, level: c.level, as: (((combo >> i) & 1) ? "striker" : "tank") as "tank" | "striker", codes, slots: slots[i], threat: party[i].threat, maxHp: party[i].fighter.stats.hp, lost: r.lost[i], fell: r.fell[i], use: r.used[i] };
  });
  const wake = r.p > 0 ? (1 - r.p) / r.p : Infinity;
  return { boss: m.code, p: r.p, admitted: r.p >= minWinOf(world), turns: r.turns, members, hpPerWin: members.reduce((t, x) => t + x.lost + wake * (x.maxHp - 1), 0), left: r.left, dmg: r.dmg };
}
const plans = new Map<string, PartyPlan | undefined>();

/** Task 039b (B, C.1): the smallest party of `members` (two, then three) admitted against the boss, each at its own level in
 *  the stage's pieces (task 039c: `craft` false — in what each holds, the party's step); of one size the highest p, then the
 *  fewest turns. */
export function smallestParty(world: World, boss: Monster | string, members: Character[], craft = true, kit: false | "runes" = false): PartyPlan | undefined {
  const names = members.map((c) => c.name);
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
    }
    if (best) return best;
  }
  return undefined;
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
  /** Task 071 (B): a raid's step — its code, the window's opening and end (ms), whether it is open now (else the pull), its pool. */
  raid?: { code: string; opens: number; ends: number; open: boolean; left?: number; total?: number };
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
 *     pick's (pickMonster with its bonus); else each fights alone. A chunk of kills (CHUNK_SEC over the cycle).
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
export function partyChoice(world: World, name: string): PartyChoice | undefined {
  const rc = raidChoice(world, name); // task 071 (B): a listed raid's window first, whatever the members' picks say
  if (rc && !rc.waits) return rc;
  if (!stageOf(world)?.achievements) return rc;
  const third = thirdOf(world); // task 070 (A): the stage's worker that joins the fighters, a member like any other here
  let waiting: PartyChoice | undefined, pick: PartyChoice | undefined;
  const xpOf = (pc: PartyChoice): number => pc.members.reduce((t, x) => t + x.rate, 0);
  const inFlight = (key: string): number => Object.entries(world.current).reduce((s, [n, x]) => s + (n !== name && x && x.target === key ? x.units : 0), 0);
  const bosses = new Map<string, Target[]>();
  for (const t of targetsOf(world)) if (t.work.kind === "kill" && t.achievement && !t.filler && t.gates.some((g) => g.kind === "group") && !t.gates.some((g) => g.kind === "raid") && t.left - inFlight(t.key) > 0) bosses.set(t.work.monster, [...(bosses.get(t.work.monster) ?? []), t]);
  // task 070: a listed achievement's boss whose kill is done stays the party's while it is every member's pick (B.2 below)
  for (const code of stageOf(world)!.achievements!) {
    const a = world.achievements.find((x) => x.code === code);
    if (a && isDone(a)) for (const o of achievement(code)?.objectives ?? []) if (o.type === "combat_kill" && o.target && monsterOf(o.target)?.type === "boss" && !bosses.has(o.target)) bosses.set(o.target, []);
  }
  const objMonsters = targetsOf(world).flatMap((t) => (t.work.kind === "kill" ? [t.work.monster] : []));
  for (const [boss, ts] of bosses) {
    const m = monsterOf(boss);
    const able = world.characters.filter((c) => isOn(c.name, world) && (roleOf(c.name, world) === "fighter" || c.name === third) && ts.every((t) => t.gates.every((g) => g.kind === "group" || met(g, c, world))) && !((world.blocked[`kill:${boss}@${c.name}`]?.until ?? 0) > world.now));
    if (!m || !able.some((c) => c.name === name)) continue;
    const plan = smallestParty(world, boss, able, false) ?? smallestParty(world, boss, able, false, "runes"); // task 070 (B): else with runes bought
    if (!plan || !plan.members.some((x) => x.name === name)) continue;
    const chs = plan.members.map((x) => world.characters.find((c) => c.name === x.name)!);
    const avg = Math.floor(chs.reduce((s, c) => s + c.level, 0) / chs.length);
    const spots = chs.map((c) => nearestSpot(placeOf(c), "monster", boss, world, c.name));
    const xps = plan.members.map((x) => fightXp(m.level, m.hp, m.type, avg, wisdomOf(x.codes)));
    if (spots.some((s) => !s) || xps.some((x) => !(x > 0))) continue;
    const cycle = partyCycle(world, plan);
    const firstT = ts.find((t) => t.work.kind === "kill" && !t.work.drop && t.left - inFlight(t.key) > 0);
    const bonus = ts.some((t) => t !== firstT) ? 1.25 : 1;
    const rates = xps.map((x) => (x / cycle) * bonus);
    const own = chs.map((c) => { if (c.name === third) return 0; const task = monstersTask(c); return pickMonster(c, world, new Set(task ? [...objMonsters, task] : objMonsters))?.rate ?? 0; }); // task 070: the third's pick is not asked
    if (!firstT && rates.some((r, i) => r < own[i])) continue; // B.2: the boss is every member's pick, else each fights alone
    // the potions each set drinks (a restore potion one a proc), from the stock its users share: they cap the chunk, and a set
    // whose potion the stock cannot give for one fight is no party (its verdict counted on it)
    const users = (code: string): number => plan.members.filter((x) => (x.use[code] ?? 0) > 0).length;
    const share = (code: string, who: string): number => Math.floor(available(code, world, who) / users(code));
    let kills = firstT ? firstT.left - inFlight(firstT.key) : Math.max(1, Math.floor(CHUNK_SEC / cycle));
    for (const [i, x] of plan.members.entries()) for (const [code, u] of Object.entries(x.use)) if (u > 0) kills = Math.min(kills, Math.floor(Math.min(STACK, share(code, chs[i].name)) / (u * MARGIN)));
    if (kills < 1) continue;
    const members = chs.map((c, i) => {
      const x = plan.members[i], f = poolFood(world, c.name, x.lost);
      const potions = Object.fromEntries(Object.entries(x.use).filter(([, u]) => u > 0).map(([code, u]) => [code, Math.min(STACK, share(code, c.name), Math.ceil(u * kills * MARGIN))]));
      const food = f && x.lost > 0 ? Math.min(Math.ceil((kills * x.lost) / f.hp), Math.floor(c.inventory_max_items / 2), Math.floor(available(f.code, world, c.name))) : 0;
      const wear = Object.fromEntries(Object.entries(x.slots).filter(([g, code]) => !!code && WEAR_SLOTS.includes(g as GearSlot))) as Record<string, string>;
      return { name: c.name, wear, withdraw: withToll({ ...potions, ...(food > 0 ? { [f!.code]: food } : {}) }, spots[i]!.toll) ?? {}, toll: spots[i]!.toll, place: spots[i]!.place, xp: xps[i], rate: rates[i], own: own[i] };
    });
    const pc: PartyChoice = { boss, plan, first: !!firstT, target: firstT?.key ?? `party:${boss}`, kills, cycle, avg, members };
    // task 070 (A): an entry's keys, every member's, against the bank's and the members' bags (each spot counts its own alone)
    const need = new Map<string, number>();
    for (const sp of spots) for (const [k, q] of Object.entries(sp!.toll?.keys ?? {})) need.set(k, (need.get(k) ?? 0) + q);
    const keys = [...need].map(([k, q]) => [k, q, available(k, world, name) + chs.reduce((t, c) => t + (c.inventory ?? []).reduce((u, x) => u + (x.code === k ? x.quantity : 0), 0), 0)] as const).filter(([, q, h]) => h < q);
    // task 070 (B): the runes the plan wears that the fleet does not hold, at the bank's gold after the floor and a due expansion
    const runes = missingRunes(world, plan);
    if (!keys.length && !runes.length) {
      if (pc.first) return pc;
      if (!pick || xpOf(pc) > xpOf(pick)) pick = pc; // task 070: of the bosses every member's pick, the most XP an hour
      continue;
    }
    const due = (world.nextExpansion ?? Infinity) <= (world.config.expansionCap ?? 60_000) ? world.nextExpansion! : 0;
    const free = available("gold", world, name) - due, gold = runes.reduce((t, r) => t + r.price, 0);
    const counts = new Map<string, number>();
    for (const r of runes) counts.set(r.code, (counts.get(r.code) ?? 0) + 1);
    const waits = [
      ...keys.map(([k, q, h]) => `${q} ${itemName(k)} an entry, ${h} held`),
      ...(runes.length ? [`${[...counts].map(([c, n]) => `${n} ${itemName(c)}`).join(", ")}: ${g(gold)} gold; the bank frees ${g(free)}${free >= runes[0].price ? ` (${runes[0].name} buys one now)` : ""}`] : []),
    ].join("; ");
    waiting ??= { ...pc, ...(runes.length ? { runes, free } : {}), waits };
  }
  return pick ?? waiting ?? rc;
}
const g = (n: number): string => Math.round(n).toLocaleString("en-US");

/** Task 071 (B): the pull's margin — the members stand on the raid's tile this long before the opening, at least. */
export const PULL_SEC = 600;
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
 */
export function raidChoice(world: World, name: string): PartyChoice | undefined {
  const third = thirdOf(world);
  for (const code of stageOf(world)?.party?.raids ?? []) {
    const raid = world.raids?.[code], m = raid && monsterOf(raid.monster);
    if (!raid || !m) continue;
    const chs = world.characters.filter((c) => isOn(c.name, world) && roleOf(c.name, world) === "fighter").concat(world.characters.filter((c) => c.name === third))
      .filter((c) => ![`kill:${m.code}@${c.name}`, `raid:${code}@${c.name}`].some((k) => (world.blocked[k]?.until ?? 0) > world.now)).slice(0, 3);
    if (chs.length < 2 || !chs.some((c) => c.name === name)) continue;
    const names = chs.map((c) => c.name);
    const held = partyPlan(world, names, m);
    const plan = held?.admitted ? held : partyPlan(world, names, m, {}, "runes");
    if (!plan?.admitted) continue;
    const spots = chs.map((c) => nearestSpot(placeOf(c), "raid", code, world, c.name));
    const avg = Math.floor(chs.reduce((t, c) => t + c.level, 0) / chs.length);
    const xps = plan.members.map((x) => fightXp(m.level, plan.dmg, m.type, avg, wisdomOf(x.codes)));
    if (spots.some((sp) => !sp) || xps.some((x) => !(x > 0))) continue;
    const open = raidOpen(raid, world.now), lead = (PULL_SEC + STEP_BANK_SEC + Math.max(...spots.map((sp) => sp!.sec))) * 1000;
    const pull = !open && raid.status !== "active" && world.now >= raid.next - lead && world.now < raid.next + raid.hours * 3_600_000;
    const runes = missingRunes(world, plan);
    if (!open && !pull && !runes.length) continue;
    const cycle = partyCycle(world, plan);
    const opens = open ? raid.start ?? world.now : raid.next, ends = open ? raid.end ?? opens + raid.hours * 3_600_000 : raid.next + raid.hours * 3_600_000;
    // the take as a boss's: each set's potions over the window's fights (a restore or splash potion one a fight here), MARGIN
    // kept, a stack at most, of the stock its users share
    const users = (c: string): number => plan.members.filter((x) => (x.use[c] ?? 0) > 0).length;
    const share = (c: string, who: string): number => Math.floor(available(c, world, who) / users(c));
    let kills = Math.max(1, Math.floor((ends - Math.max(world.now, opens)) / 1000 / cycle));
    for (const [i, x] of plan.members.entries()) for (const [c, u] of Object.entries(x.use)) if (u > 0) kills = Math.min(kills, Math.floor(Math.min(STACK, share(c, chs[i].name)) / (u * MARGIN)));
    if (kills < 1) continue;
    const members = chs.map((c, i) => {
      const x = plan.members[i], f = poolFood(world, c.name, x.lost);
      const potions = Object.fromEntries(Object.entries(x.use).filter(([, u]) => u > 0).map(([c2, u]) => [c2, Math.min(STACK, share(c2, c.name), Math.ceil(u * kills * MARGIN))]));
      const food = f && x.lost > 0 ? Math.min(Math.ceil((kills * x.lost) / f.hp), Math.floor(c.inventory_max_items / 2), Math.floor(available(f.code, world, c.name))) : 0;
      const wear = Object.fromEntries(Object.entries(x.slots).filter(([sl, c2]) => !!c2 && WEAR_SLOTS.includes(sl as GearSlot))) as Record<string, string>;
      return { name: c.name, wear, withdraw: withToll({ ...potions, ...(food > 0 ? { [f!.code]: food } : {}) }, spots[i]!.toll) ?? {}, toll: spots[i]!.toll, place: spots[i]!.place, xp: xps[i], rate: (plan.p * xps[i]) / cycle, own: 0 };
    });
    const pc: PartyChoice = { boss: m.code, plan, first: false, target: `raid:${code}`, kills, cycle, avg, members, raid: { code, opens, ends, open, ...(open ? { left: raid.left, total: raid.total } : {}) } };
    // E: an entry's gold — every member's fare — against the window's purse and the bank's gold after the floor
    const entry = spots.reduce((t, sp) => t + (sp!.toll?.gold ?? 0), 0), cap = world.config.raidGold ?? 30_000, purse = cap - (raid.spent ?? 0);
    const due = (world.nextExpansion ?? Infinity) <= (world.config.expansionCap ?? 60_000) ? world.nextExpansion! : 0;
    const free = available("gold", world, name) - due;
    const short = (open || pull) && entry > Math.min(purse, free) ? `the raid's entry takes ${g(entry)} gold; ${purse < entry ? `the window's purse has ${g(purse)} of ${g(cap)} left` : `the bank frees ${g(free)}`}` : undefined;
    if (!runes.length && !short) return pc;
    const counts = new Map<string, number>();
    for (const r of runes) counts.set(r.code, (counts.get(r.code) ?? 0) + 1);
    const gold = runes.reduce((t, r) => t + r.price, 0);
    const waits = [...(runes.length ? [`${[...counts].map(([c, n]) => `${n} ${itemName(c)}`).join(", ")}: ${g(gold)} gold; the bank frees ${g(free)}${free >= runes[0].price ? ` (${runes[0].name} buys one now)` : ""}`] : []), ...(short ? [short] : [])].join("; ");
    return { ...pc, ...(runes.length ? { runes, free } : {}), waits };
  }
  return undefined;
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

const wants = new WeakMap<World, PartyChoice | null>();
/** Task 070 (B): the party that waits for runes now — the choice of the first fighter that is on whose party wants runes;
 *  once a World (a call made while it is being found answers none: the market's purse inside a party's own solve). */
export function partyWants(world: World): PartyChoice | undefined {
  if (wants.has(world)) return wants.get(world) ?? undefined;
  wants.set(world, null);
  let out: PartyChoice | undefined;
  if (stageOf(world)?.achievements || stageOf(world)?.party?.raids?.length) for (const c of world.characters) {
    if (!isOn(c.name, world) || roleOf(c.name, world) !== "fighter") continue;
    const rc = raidChoice(world, c.name); // task 071 (B): a listed raid's runes are bought ahead, whatever a boss's party plays
    const pc = rc?.runes?.length ? rc : partyChoice(world, c.name);
    if (pc?.runes?.length) { out = pc; break; }
  }
  wants.set(world, out ?? null);
  return out;
}
/** Task 070 (B): the gold the party's wanted runes keep aside — as a due expansion's: the exchange's and the merchants' purchases
 *  (market.ts purseOf, consumables.ts runePays, the merchants' order) do not spend it. */
export const partyGold = (world: World): number => (partyWants(world)?.runes ?? []).reduce((t, r) => t + r.price, 0);
/** Task 070 (B): the rune bought now — the first wanted, once the bank frees its gold; the second after it. */
export function partyRune(world: World): Rune | undefined {
  const pc = partyWants(world), r = pc?.runes?.[0];
  return r && (pc!.free ?? 0) >= r.price ? r : undefined;
}
