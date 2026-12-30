// Shared stock at plan time (design D.1): what the other characters' current steps will take from the bank,
// and what is left for this one. No spending rule (task 007, settled point 2). Pure.
//
// Task 009 section 6: a step's gear set (`Step.wear`, fixed when the step was decided) is reserved only for the
// pieces its character does not wear or hold yet — a piece already on it is not in the bank. The pool a character
// plans its gear with is the bank less every reservation of the others, plus what it holds (`poolBank`).

import { item } from "../../catalog";
import { GOLD_FLOOR } from "../events";
import { COIN_FLOOR } from "./config";
import { ownedQtyOf } from "../jobgear";
import { atlas } from "../../catalog/atlas";
import { stageOf } from "./stage";
import { SPENDS, dayAll, dayCap, goldFloor, orderOf } from "./budget";
import { SLOTS_FOR_TYPE } from "../../types/api";
import type { BankItem } from "../../types/api";
import type { World } from "./types";

/** What the bank keeps of a code: the gold floor (src/plan/events.ts). Task 015, settled point 6: a sell floor is not a
 *  planning floor — the merchant's floors (SELL_FLOORS: 300 sap, 50 shells) no longer come off what a step may plan with. */
export const floor = (code: string): number => (code === "gold" ? GOLD_FLOOR : code === "tasks_coin" ? COIN_FLOOR : 0);

const memo = new WeakMap<World, Map<string, Map<string, number>>>();
/** What the current steps of every character but `except` will withdraw: materials, a buy's currency, and the
 *  pieces of the set their job wears that they do not wear or hold yet. */
export function reserved(world: World, except?: string): Map<string, number> {
  let byName = memo.get(world);
  if (!byName) memo.set(world, (byName = new Map()));
  const hit = byName.get(except ?? "");
  if (hit) return hit;
  const out = new Map<string, number>();
  const add = (code: string, q: number): void => void out.set(code, (out.get(code) ?? 0) + q);
  for (const [name, step] of Object.entries(world.current)) {
    if (!step || name === except) continue;
    for (const [code, q] of Object.entries(step.withdraw ?? {})) add(code, q);
    if (step.visit?.cancel) add("tasks_coin", 1); // task 127 (A): a cancel in flight holds its coin — two decisions in a row spend one
    if (!step.wear) continue;
    const ch = world.characters.find((c) => c.name === name);
    const has = ch ? ownedQtyOf(ch, []) : new Map<string, number>();
    const want = new Map<string, number>();
    for (const code of Object.values(step.wear)) if (code) want.set(code, (want.get(code) ?? 0) + 1); // "": a strip (task 142)
    for (const [code, n] of want) if (n > (has.get(code) ?? 0)) add(code, n - (has.get(code) ?? 0));
  }
  byName.set(except ?? "", out);
  return out;
}

const ownMemo = new WeakMap<World, NonNullable<World["own"]>>();
/** Task 129 (B): the workers' own food that holds (World.own) — a worker's while its lone fights may run: under the combat cap and its
 *  `lone` not off (the stage's `lone` naming it at 0 hours) and on; at the cap, with its `lone` off or switched off it is the fleet's.
 *  Memoised per World. */
export function ownLive(world: World): NonNullable<World["own"]> {
  let out = ownMemo.get(world);
  if (!out) ownMemo.set(world, (out = Object.fromEntries(Object.entries(world.own ?? {}).filter(([n]) => (world.characters.find((c) => c.name === n)?.level ?? Infinity) < (atlas()?.xpNeeded.length ?? Infinity) && stageOf(world)?.lone?.[n] !== 0 && world.config.on[n] !== false))));
  return out;
}

/** Bank stock of a code this character may plan with: bank − what the others' steps reserved − the floor. Task 017,
 *  settled point 4: "gold" is the bank's gold — the gold budget. Task 108 (D): less the others' own food (ownLive). */
export function available(code: string, world: World, forName: string): number {
  const bank = code === "gold" ? world.bankGold : world.bank.reduce((t, b) => t + (b.code === code ? b.quantity : 0), 0);
  const own = world.own ? Object.entries(ownLive(world)).reduce((t, [n, o]) => t + (n !== forName ? o[code] ?? 0 : 0), 0) : 0;
  const free = Math.max(0, bank - (reserved(world, forName).get(code) ?? 0) - (code === "gold" ? goldFloor(world) : floor(code)) - own); // S10-20: a budget's reserve
  return code === "gold" ? Math.min(free, dayLeft(world, forName)) : free; // task 096 (A): never more than the day's ceiling leaves
}

// ── task 096 (A): a day's gold ───────────────────────────────────────────────
export const dayOf = (t: number): string => new Date(t).toISOString().slice(0, 10);
const lifted = new WeakMap<World, World>();
/** The World with the day's ceiling lifted: a channel's own purse reads its gold so, and takes dayLeft as a bound of its own (each
 *  bound says its why). The same World where no ceiling stands. S10-20: a v2 budget's day too (World.dayLifted). */
export function unbound(world: World): World {
  if (!dayCap(world)) return world;
  let w = lifted.get(world);
  if (!w) lifted.set(world, (w = { ...world, config: { ...world.config, goldDay: 0 }, ...(world.budget || stageOf(world)?.budget ? { dayLifted: true as const } : {}) }));
  return w;
}
/** The World the raid's rules and a stage's `merchant` line read: the day lifted — they stand outside it (its way in, its kit's
 *  purchases); S10-20: with a v2 budget's `day` written they are inside it, the World itself. */
export const outside = (world: World): World => (dayAll(world) ? world : unbound(world));
const raided = new WeakMap<World, World>();
/** S10-20: the World the raid's rules read — `outside`; with the budget's order its fares are the raid's channel, not `fares`
 *  (World.fareChannel: reach.ts mayOf). */
export function raidWorld(world: World): World {
  if (world.fareChannel) return world; // one already: its memos hold
  const w = outside(world);
  if (!orderOf(world)) return w;
  let r = raided.get(w);
  if (!r) raided.set(w, (r = { ...w, fareChannel: SPENDS["the raid's fare"] }));
  return r;
}
const lefts = new WeakMap<World, Map<string, number>>();
/** What the day's ceiling (budget.ts dayCap: a v2 budget's day, else config.goldDay; 0: none — Infinity) leaves `forName`'s decision: the ceiling less the day's sum
 *  (World.spentDay), less the gold the others' steps in flight still take from the bank (a raid's aside), less the way-back
 *  fares the pockets behind a paid way hold (World.wayHeld: withdrawn when the trip was taken — a tolled step in flight there
 *  has paid its way in, so its toll is not counted twice). */
export function dayLeft(world: World, forName = ""): number {
  const cap = dayCap(world);
  return cap ? Math.max(0, cap - dayTaken(world, forName)) : Infinity;
}
/** The day's sum as `forName`'s decision counts it: spent, in flight and held (dayLeft). */
function dayTaken(world: World, forName: string): number {
  let byName = lefts.get(world);
  if (!byName) lefts.set(world, (byName = new Map()));
  let out = byName.get(forName);
  if (out == null) {
    out = world.spentDay?.day === dayOf(world.now) ? world.spentDay.gold : 0;
    const all = dayAll(world); // S10-20: a v2 budget's day counts the raid's steps too
    for (const [n, s] of Object.entries(world.current)) if (s && n !== forName && (all || (!s.party?.raid && !(s.work.kind === "buy" && s.work.raid)))) out += Math.max(0, (s.withdraw?.gold ?? 0) - (world.wayHeld?.[n] != null ? s.toll?.gold ?? 0 : 0));
    for (const q of Object.values(world.wayHeld ?? {})) out += q;
    byName.set(forName, out);
  }
  return out;
}
/** "the day's gold: 19,400 of 20,000 spent" — what a candidate the ceiling refuses says (the sum as counted: it may stand over the
 *  ceiling — set in the middle of a day, or with a way back paid). */
export function dayLine(world: World, forName = ""): string {
  const cap = dayCap(world);
  return `the day's gold: ${Math.round(dayTaken(world, forName)).toLocaleString("en-US")} of ${cap.toLocaleString("en-US")} spent`;
}
/** The World with `gold` more in the day's sum at `t` — the forward model's count (play's is the journal's). */
export const withSpent = (world: World, gold: number, t = world.now): World =>
  !dayCap(world) || !(gold > 0) ? world : { ...world, spentDay: { day: dayOf(t), gold: (world.spentDay?.day === dayOf(t) ? world.spentDay.gold : 0) + gold } };

/** Task 033 (A.3): what is out of a character's pool beside the others' reservations — a worker's: the pieces the fighters'
 *  sets for their XP picks hold (decide.ts sets it); null while those sets are being solved (such a pool is not kept). */
let outOf: ((world: World, name: string) => Map<string, number> | null | undefined) | undefined;
export const setPoolOut = (f: typeof outOf): void => void (outOf = f);

const pools = new WeakMap<World, Map<string, BankItem[]>>();
const wholeGear = new WeakMap<BankItem[], BankItem[]>();
/** The bank a character plans its gear with (section 6): the bank less what the others' current steps reserved, and
 *  whole copies of gear only (the forward model banks expected drops: 0.3 of a dropped ring is no ring). */
export function poolBank(world: World, name: string): BankItem[] {
  let byName = pools.get(world);
  if (!byName) pools.set(world, (byName = new Map()));
  let b = byName.get(name);
  if (!b) {
    const out = outOf?.(world, name);
    const res0 = reserved(world, name);
    const res = out?.size ? new Map([...res0, ...[...out].map(([c, q]) => [c, q + (res0.get(c) ?? 0)] as [string, number])]) : res0;
    let whole = wholeGear.get(world.bank);
    if (!whole) {
      whole = world.bank.some((x) => !Number.isInteger(x.quantity) && SLOTS_FOR_TYPE[item(x.code)?.type ?? ""])
        ? world.bank.map((x) => (SLOTS_FOR_TYPE[item(x.code)?.type ?? ""] ? { ...x, quantity: Math.floor(x.quantity + 1e-9) } : x)).filter((x) => x.quantity > 0)
        : world.bank;
      wholeGear.set(world.bank, whole);
    }
    // task 014 (consumables 1): a potion another step reserved stays in the pool — consumables.ts fightTake's reservable
    // decides what a step may take. shortcut: every fight step took its potions out of four pools and back, re-solving their
    // fights; upgrade if a plan ever leans on a potion that is all reserved
    const keep = (code: string): boolean => !!(world.config.consumables ?? 1) && item(code)?.type === "utility";
    b = res.size ? whole.map((x) => (res.has(x.code) && !keep(x.code) ? { ...x, quantity: Math.max(0, x.quantity - res.get(x.code)!) } : x)).filter((x) => x.quantity > 0) : whole;
    if (out === null) return b;
    byName.set(name, b);
  }
  return b;
}
