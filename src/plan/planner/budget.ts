// S10-20: the plan file's budget (docs/arch/planner/budget.md). A `"v": 2` file's top `budget`, and a line's `budget` whose keys win
// while the line stands (its `order` whole): `reserve` the bank's gold never spent, `day` one sum a UTC day for every channel but the
// bank, `piece` the most one purchase takes, `worth` the floor on worth, `free` the bank's free slots kept, `order` the channels spent
// on, the first first. A key left out is the engine's own number; with no budget (no file, a file with no `v`, a v2 file with none)
// every reader below gives today's. Read on the World alone (World.budget, stageOf's lines), so a road reads the service's. Pure.

import { GOLD_FLOOR } from "../events";
import { MARKET_DAY_GOLD, MARKET_FAIR, MARKET_MIN_TRADES, MARKET_PIECE_GOLD, WORTH_FLOOR } from "./config";
import { stageOf } from "./stage";
import type { World } from "./types";

/** The channels gold is spent on — the order's words. */
export const CHANNELS = ["bank", "runes", "raid", "pieces", "materials", "food", "fares"] as const;
export type Channel = (typeof CHANNELS)[number];
export interface Budget { reserve?: number; day?: number; piece?: number; worth?: number; free?: number; order?: Channel[] }

/** Every place that spends gold, in exactly one channel: the reference's table (budget.md). Each emitter of a gold purchase names its
 *  places in a `spends:` comment, and check-budget fails on an emitter with none, a place not here, or a place no emitter names. */
export const SPENDS = {
  "an expansion": "bank",
  "a hero's rune": "runes",
  "the party's rune": "runes",
  "the raid's fare": "raid",
  "the raid's kit": "raid",
  "the salmon's stock": "raid",
  "a wearable on the exchange": "pieces",
  "a wearable's bid": "pieces",
  "a stage's buy": "pieces",
  "a merchant's wearable": "pieces",
  "a material on the exchange": "materials",
  "a material's bid": "materials",
  "a merchant's material": "materials",
  "a stage's merchant line": "materials",
  "food on the exchange": "food",
  "a potion on the exchange": "food",
  "a fare": "fares",
} as const satisfies Record<string, Channel>;
export type SpendPlace = keyof typeof SPENDS;

/** The budget in force: the top's with the lines' keys over it (stageOf lays the lines, the earlier first); undefined: none. */
export function budgetOf(world: World): Budget | undefined {
  if (memo.has(world)) return memo.get(world);
  const top = world.budget, line = stageOf(world)?.budget, b = line ? { ...top, ...line } : top;
  memo.set(world, b);
  return b;
}
const memo = new WeakMap<World, Budget | undefined>();

/** `reserve`: the bank's gold never spent (else GOLD_FLOOR). */
export const goldFloor = (world: World): number => budgetOf(world)?.reserve ?? GOLD_FLOOR;
/** The day's ceiling: `day` (0: none), else config.goldDay; 0 on a World the day is lifted on (stock.ts unbound). */
export const dayCap = (world: World): number => (world.dayLifted ? 0 : budgetOf(world)?.day ?? world.config.goldDay ?? 0);
/** `day` written: one sum for every channel but the bank — the raid, the backpack and a `merchant` line inside it, the exchange with no
 *  purse of its own. Left out: today's (they stand outside, config.market.day holds the exchange). */
export const dayAll = (world: World): boolean => budgetOf(world)?.day != null;
/** The exchange's own day (config.market.day; 0: the market is off) — none with `day` written. */
export const marketDay = (world: World): number => (dayAll(world) ? Infinity : world.config.market?.day ?? MARKET_DAY_GOLD);
/** `piece`: the most one purchase takes, on the exchange and at a merchant (else config.market.piece). */
export const pieceGold = (world: World): number => budgetOf(world)?.piece ?? world.config.market?.piece ?? MARKET_PIECE_GOLD;
/** `piece` where it binds a merchant's wearable or a rune — written only; today none binds them. */
export const pieceAt = (world: World): number => budgetOf(world)?.piece ?? Infinity;
/** `worth`: the floor on worth, hours a 1,000 gold (else a v1 stage's `worthFloor`, else WORTH_FLOOR). */
export const worthOf = (world: World): number => budgetOf(world)?.worth ?? stageOf(world)?.worthFloor ?? WORTH_FLOOR;
/** `free`: the free slots kept — the tidy works below it, the expansion is due below it with nothing left to tidy (else `below`, the
 *  engine's own: bank.ts TIDY_BELOW, EXPAND_BELOW). */
export const freeKept = (world: World, below: number): number => budgetOf(world)?.free ?? below;
/** `order`, undefined with none: today's reserves by name (party.ts reservesOf). */
export const orderOf = (world: World): Channel[] | undefined => budgetOf(world)?.order;
/** "runes: off the budget's order" — a channel the order leaves out spends nothing; undefined: on it, or no order. */
export const offOrder = (world: World, ch: Channel): string | undefined => { const o = orderOf(world); return o && !o.includes(ch) ? `${ch}: off the budget's order` : undefined; };
/** The channels before `ch` on the order: whose due gold its purchase keeps (party.ts orderKept). */
export const before = (world: World, ch: Channel): Channel[] => { const o = orderOf(world) ?? [], i = o.indexOf(ch); return i < 0 ? o : o.slice(0, i); };
/** A raid window's purse: with an order its place holds it (off the order: none), else config.raidGold. */
export const raidPurse = (world: World): number => { const o = orderOf(world); return o ? (o.includes("raid") ? Infinity : 0) : world.config.raidGold ?? 0; };
/** One expansion's cap: with an order none (its place holds it), else config.expansionCap. */
export const expansionCapOf = (world: World): number => (orderOf(world) ? Infinity : world.config.expansionCap ?? 60_000);
/** A line's `max` a unit for a code it names in `buy`, `bids` or `merchant` — with none (a v2 line), the market's fair price
 *  (MARKET_FAIR × its reference; none read, or thin: 0, nothing bought — at a merchant no cap of its own, its line's `gold` holds it). */
export function lineMax(world: World, code: string, max: number | undefined, merchant = false): number {
  if (max != null) return max;
  const r = world.market?.refs[code];
  return r && r.from === "trades" && r.n >= MARKET_MIN_TRADES ? Math.floor(MARKET_FAIR * r.price) : merchant ? Infinity : 0; // a thin reference holds no price (market.ts thin)
}

/** A `budget` field (the top's, a line's): a value of the wrong kind, an unknown key, a channel the order does not know or names twice
 *  named in `unknown` and left out. */
export function parseBudget(v: unknown, where: string, unknown: string[]): Budget | undefined {
  if (!v || typeof v !== "object" || Array.isArray(v)) return void unknown.push(`${where}budget (not a map)`);
  const out: Budget = {};
  for (const [k, x] of Object.entries(v as Record<string, unknown>)) {
    if (k === "order") {
      if (!Array.isArray(x)) { unknown.push(`${where}budget.order (not a list)`); continue; }
      out.order = x.filter((c, i): c is Channel => {
        const why = !CHANNELS.includes(c as Channel) ? "not a channel" : x.indexOf(c) !== i ? "twice" : undefined;
        if (why) unknown.push(`${where}budget.order ${JSON.stringify(c)} (${why})`);
        return !why;
      });
    } else if (k === "reserve" || k === "day" || k === "piece" || k === "free") {
      const least = k === "free" ? 1 : 0; // free 0 would never tidy nor expand
      if (typeof x === "number" && Number.isInteger(x) && x >= least) out[k] = x;
      else unknown.push(`${where}budget.${k} ${JSON.stringify(x)} (not a whole number from ${least})`);
    } else if (k === "worth") {
      if (typeof x === "number" && x >= 0) out.worth = x;
      else unknown.push(`${where}budget.worth ${JSON.stringify(x)} (not hours a 1,000 gold from 0 up)`);
    } else unknown.push(`${where}budget.${k} (unknown key)`);
  }
  return out;
}
