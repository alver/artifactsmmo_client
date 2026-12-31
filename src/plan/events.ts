// Standing orders for time-limited map events, pure half: what the fleet does
// while a merchant event is up, as plain queue items — sell surplus to an event
// merchant and buy the wishlist. The runtime (state/eventorders.ts) picks who
// runs them (the planner's `merchant` interrupt). Task 018: the farming order of
// a monster or resource event (fieldOrder) is gone — the planner's core decides
// those (src/plan/planner/events.ts).

import { item, itemName, itemUses, npc as npcOf } from "../catalog";
import { canEquip } from "./bis";
import { GEAR_SLOTS, slotCode } from "../types/api";
import type { QueueItemInput } from "./queue";
import { SPENDS, type Channel, type SpendPlace } from "./planner/budget";
import type { BankItem, Character } from "../types/api";

/** What an event merchant may take from the bank, down to a floor — a
 *  whitelist: nothing else is ever sold. Task 015, settled point 6: and never a
 *  code any recipe uses (merchantOrder), so sap (potions) and shell (iron knife)
 *  are no longer sold; eggs and golden shrimp feed no recipe. Task 041: only while stage.json has no `sell` list. */
export const SELL_FLOORS: Record<string, number> = { sap: 300, shell: 50, golden_shrimp: 0, golden_egg: 0 };

/** Gold the vault keeps after a shopping trip (tolls, runes, the next merchant). */
export const GOLD_FLOOR = 5_000; // task 084 (C, Alex 12-04): the floor; what waits for gold is reserved by name (party.ts reservesOf)
/** Task 041 (A.2): no order is made for less gold of sales than this, unless it also buys. */
export const MIN_SALE = 1_000;

const canWear = (ch: Character, code: string): boolean => {
  const it = item(code);
  return !!it && canEquip(ch, it);
};

/** Event-merchant buys in priority order, as copies the fleet should own (`on`: the planner's characters that are on).
 *  `outside`: bought outside the day's ceiling (`spend`), as a bank expansion is — bound by the floor and the reserves alone. */
const WISHLIST: { code: string; want: (fleet: Character[], on: Character[]) => number; outside?: true }[] = [
  // Artifacts are distinct per wearer: one each, kept worn by PINNED_ARTIFACTS.
  { code: "lost_world_map", want: (f) => f.filter((c) => canWear(c, "lost_world_map")).length },
  // Task 113 (Alex, 12-15: the fighters' two, outside the day's gold): one for each character that is on; a fighter's pool still
  // leaves a banked one to a worker that wears none (planner/wears.ts lacking)
  { code: "backpack", want: (_, on) => on.filter((c) => canWear(c, "backpack")).length, outside: true },
];

/** Copies of `code` the account owns: bank + every bag + every worn slot. */
function owned(code: string, bank: BankItem[], fleet: Character[]): number {
  let n = bank.reduce((t, b) => t + (b.code === code ? b.quantity : 0), 0);
  for (const ch of fleet) {
    n += (ch.inventory ?? []).reduce((t, s) => t + (s.code === code ? s.quantity : 0), 0);
    n += GEAR_SLOTS.filter((g) => slotCode(ch, g) === code).length;
  }
  return n;
}

export interface EventOrder {
  character: string;
  items: QueueItemInput[];
  text: string;
  /** Task 118: the stage's purchases — a bagful a buy, the bag banked before each and after the last (state/eventorders.ts: an interrupt
   *  of its own, `stage:<spawn>`, so its `spend` records count apart: lib/goldday.ts). */
  stage?: QueueItemInput[];
}

/**
 * A shopping trip to an event merchant: sell every listed item above its
 * floor, then buy the wishlist in priority order with bank gold + the sales,
 * keeping GOLD_FLOOR — stopping at the first wish it can't fully pay for, so
 * the gold waits for that one. undefined = nothing to trade.
 * Task 041 (A): `sell` — stage.json's list (a code → the count the bank keeps) replaces SELL_FLOORS and "no recipe uses
 * it"; without one, today's rule. `keep` — a gear code a running step wears or a solve of today picks (bank.ts soldKept).
 * One bagful (`bag`) a visit, the most gold first; under MIN_SALE of sales and no purchase, no order. Task 113: `on` — the
 * planner's characters that are on, a backpack wished for each. Task 049 (A.2): `buys` — the planner's purchases from this merchant
 * (supply.ts npcBuys: the materials it buys rather than hunts, within the market's budgets), after the sales and before the
 * wishlist, each cut to the gold left. Task 062 (C, D): `go` — the codes that leave the bank whole (bank.ts letGoSales: outdated
 * gear nobody recycles, the marked codes), each kept at 0; MIN_SALE holds none of them back. Task 118: a purchase `outside` (the stage's
 * `merchant` line: supply.ts namedBuys) comes first and reads the gold with the ceiling lifted, as the backpack does; `bankGold` leaves its
 * reserve in (party.ts reservedGold's `except`), so the purchases after it read what it leaves. S10-20: `opts`, a v2 budget's — `floor` its
 * reserve; `inside` its day written: the stage's line and the backpack inside `spend` too; `piece` its piece (a merchant's wearable above
 * it not bought); `kept`, with its order, the gold a channel's purchase keeps (null: off the order; `bankGold` then leaves no reserve in);
 * `why` the day's line — what these refuse is said in the order's text. Task 144 (A): a purchase with a `currency` (the stage's `merchant` line
 * with a count: supply.ts tradeBuys) is paid in that item from the bank — no gold read or spent — in the stage's interrupt: a batch as the bag
 * holds the currency and what it buys (deposit-all, withdraw, buy), banked after.
 */
export function merchantOrder(npc: string, bank: BankItem[], bankGold: number, fleet: Character[], sell?: Record<string, number>, keep: (code: string) => boolean = () => false, bag = Infinity, on: Character[] = [], buys: { code: string; qty: number; price: number; outside?: true; currency?: string }[] = [], go: string[] = [], spend = Infinity, opts: { floor?: number; inside?: boolean; piece?: number; kept?: (ch: Channel) => number | null; why?: string } = {}): Omit<EventOrder, "character"> | undefined {
  const shop = npcOf(npc)?.items ?? [];
  const items: QueueItemInput[] = [];
  const text: string[] = [];
  let budget = bankGold - (opts.floor ?? GOLD_FLOOR);
  const out = (x?: true): boolean => !!x && !opts.inside, refused: string[] = [];
  // task 015, settled point 6: without a list, nothing a recipe can use is sold
  const floors = { ...(sell ?? Object.fromEntries(Object.entries(SELL_FLOORS).filter(([c]) => !itemUses(c).recipes.length))), ...Object.fromEntries(go.map((c) => [c, 0])) };
  const lines = shop.flatMap((o) => {
    const qty = owned(o.code, bank, []) - (floors[o.code] ?? Infinity);
    return o.sell_price && o.currency === "gold" && qty > 0 && !keep(o.code) ? [{ code: o.code, qty, price: o.sell_price }] : [];
  }).sort((a, b) => b.price - a.price);
  let room = bag, sales = 0;
  for (const l of lines) {
    const qty = Math.min(l.qty, room);
    if (qty <= 0) break;
    room -= qty;
    sales += qty * l.price;
    items.push({ kind: "sell", code: l.code, quantity: qty, done: 0, npc, partial: true });
    text.push(`sell ${qty} ${itemName(l.code)}`);
  }
  // task 096 (A): `spend` — the most its purchases take (what the day's ceiling leaves); task 113 (B): a wish `outside` reads `cash`
  let cash = budget + sales;
  // S10-20: with the order, the gold a purchase keeps comes off the bank's (cash), the day's cap stands beside it
  const roomOf = (place: SpendPlace, cap: number): number => { const k = opts.kept?.(SPENDS[place]); return k === null ? 0 : Math.min(cap, cash - (k ?? 0)); };
  const off = (place: SpendPlace): boolean => opts.kept?.(SPENDS[place]) === null;
  const stage: QueueItemInput[] = [];
  let day = spend;
  for (const b of buys.filter((x) => x.outside && !x.currency)) {
    const all = Math.min(b.qty, Math.floor(Math.max(0, roomOf("a stage's merchant line", cash)) / b.price));
    const n = opts.inside ? Math.min(all, Math.floor(Math.max(0, day) / b.price)) : all;
    if (n < all) refused.push(`${all - n} ${itemName(b.code)}: ${opts.why ?? "the day's gold"}`);
    if (n < 1) continue;
    for (let left = n; left > 0; left -= bag) stage.push({ kind: "deposit-all" }, { kind: "buy", code: b.code, quantity: Math.min(left, bag), npc }); // spends: a stage's merchant line
    text.push(`buy ${n} ${itemName(b.code)}`);
    cash -= n * b.price;
    if (opts.inside) day -= n * b.price;
  }
  for (const b of buys.filter((x) => x.currency)) {
    const per = Math.max(1, Math.floor(bag / (b.price + 1))); // the currency and the units bought in the bag at once: the game's order of the two unread
    for (let left = b.qty; left > 0; left -= per) stage.push({ kind: "deposit-all" }, { kind: "withdraw", code: b.currency!, quantity: Math.min(left, per) * b.price }, { kind: "buy", code: b.code, quantity: Math.min(left, per), npc }); // spends: no gold (its currency's)
    text.push(`buy ${b.qty} ${itemName(b.code)} for ${(b.qty * b.price).toLocaleString("en-US")} ${itemName(b.currency!)}`);
  }
  if (stage.length) stage.push({ kind: "deposit-all" });
  budget = Math.min(cash, day);
  for (const b of buys.filter((x) => !x.outside && !x.currency)) {
    const n = Math.min(b.qty, Math.floor(Math.max(0, roomOf("a merchant's material", budget)) / b.price));
    if (n < 1) continue;
    items.push({ kind: "buy", code: b.code, quantity: n, npc }); // spends: a merchant's material
    text.push(`buy ${n} ${itemName(b.code)}`);
    budget -= n * b.price;
    cash -= n * b.price;
  }
  for (const w of WISHLIST) {
    const price = shop.find((o) => o.code === w.code && o.currency === "gold")?.buy_price;
    if (!price) continue;
    const missing = w.want(fleet, on) - owned(w.code, bank, fleet);
    if (missing <= 0) continue;
    const max = price > (opts.piece ?? Infinity) ? 0 : Math.floor(Math.max(0, roomOf("a merchant's wearable", out(w.outside) ? cash : budget)) / price);
    const n = Math.min(missing, max);
    if (n < missing && off("a merchant's wearable")) refused.push(`${missing} ${itemName(w.code)}: ${SPENDS["a merchant's wearable"]}: off the budget's order`);
    else if (n < missing && price > (opts.piece ?? Infinity)) refused.push(`${missing} ${itemName(w.code)}: a purchase at most ${opts.piece!.toLocaleString("en-US")}`);
    else if (n < missing && opts.inside && w.outside && Math.floor(Math.max(0, roomOf("a merchant's wearable", cash)) / price) > n) refused.push(`${missing - n} ${itemName(w.code)}: ${opts.why ?? "the day's gold"}`);
    if (n > 0) {
      items.push({ kind: "buy", code: w.code, quantity: n, npc }); // spends: a merchant's wearable
      text.push(`buy ${n} ${itemName(w.code)}`);
      cash -= n * price;
      budget = out(w.outside) ? Math.min(budget, cash) : budget - n * price;
    }
    if (n < missing) break;
  }
  if (sales < MIN_SALE && !stage.length && !items.some((it) => it.kind === "buy" || (it.kind === "sell" && go.includes(it.code)))) return undefined;
  text.push(...refused.map((r) => `not bought: ${r}`));
  return { items, text: text.join(" · "), ...(stage.length ? { stage } : {}) };
}
