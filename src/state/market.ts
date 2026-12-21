// Task 017, settled point 14: the market read — a second standing poll beside refreshEvents (sync.ts). Every 10 minutes
// while the service is up (every 20 when the orders take more than MARKET_PAGES pages): GET /grandexchange/orders, every
// page, sell and buy orders — a public data endpoint (the docs' `data` bucket: 200 a minute, 2,000 an hour per IP; the
// account's 300 an hour are not touched) — summed up per item code into one line of logs/market/<day>.jsonl through the
// journal's file sinks (lib/journal.ts writeMarket; the harness: a Map). Nothing is bought or sold; the planner does not
// read it. A failed poll writes nothing and breaks nothing: the next one is scheduled whatever happened.
//
// A line: { t, run, n (orders), pages, full?, c: { code: [ask, at ask, on sale, sells, bid, at bid, wanted, buys] }, gone? }
// — per code the lowest ask, the quantity at it, the whole quantity on sale and the number of sell orders, then the same
// four for the highest bid (null price, zeros: no order of that side). The first line of a run and of a UTC day is whole
// (`full`); a later one holds only the codes whose numbers changed, and `gone` the codes no order names any more.
//
// Task 032 (decision 83): the market as one more source of a need. The last read's sell orders (id, code, price, quantity,
// account) are kept and handed to the runtime's World (planner.ts worldOf → marketOf) with the references the service has:
// per code that passed the core's rules 1 and 2 (plan/planner/market.ts), the median unit price of its trades of 7 days
// (GET /grandexchange/history/{code}, a public data endpoint, at most once an hour a code), else the median of its lowest
// ask over 72 h of logs/market/ once it has been on sale for 24 h, else none. The day's gold is the `spend` records' (what
// "market"); the wanted list is the latest decisions'. The synced `marketState` and the status's `market` show them.

import { signal } from "@preact/signals";
import { ApiError, getAllPages } from "../api/client";
import { RUN, devlog } from "../lib/devlog";
import { guarded, journal, journalDay, marketDay, onRecord, writeMarket } from "../lib/journal";
import type { Rec } from "../lib/journal";
import { goldOfDay, goldRec, stageRec } from "../lib/goldday";
import type { DayGold } from "../lib/goldday";
import { BID_HOLD_H, MARKET_WINDOWS } from "../plan/planner/config";
import { item } from "../catalog";
import { refText } from "../plan/planner/market";
import type { BidLine, Offer, OfferLine } from "../plan/planner/market";
import type { Reserve } from "../plan/planner/party";
import type { Market, MarketOrder, MarketRef } from "../plan/planner/types";
import { account, characters } from "./store";

export interface Order { id: string; type: "sell" | "buy"; code: string; quantity: number; price: number; account?: string | null; created_at?: string }
export type Row = [ask: number | null, atAsk: number, onSale: number, sells: number, bid: number | null, atBid: number, wanted: number, buys: number];

export const MARKET_MS = 10 * 60_000;
export const MARKET_SLOW_MS = 20 * 60_000;
export const MARKET_PAGES = 10;
const PAGE = 100; // getAllPages' page size

/** Per code: the lowest ask and the quantity at it, the quantity on sale, the sell orders; the same for the highest bid. */
export function marketRows(orders: Order[]): Record<string, Row> {
  const out: Record<string, Row> = {};
  for (const o of orders) {
    const r: (number | null)[] = (out[o.code] ??= [null, 0, 0, 0, null, 0, 0, 0]);
    const i = o.type === "sell" ? 0 : 4;
    const p = r[i];
    if (p == null || (o.type === "sell" ? o.price < p : o.price > p)) { r[i] = o.price; r[i + 1] = o.quantity; }
    else if (o.price === p) r[i + 1] = (r[i + 1] ?? 0) + o.quantity;
    r[i + 2] = (r[i + 2] ?? 0) + o.quantity;
    r[i + 3] = (r[i + 3] ?? 0) + 1;
  }
  return out;
}

export interface Last { day: string; rows: Record<string, Row> }
/** The line a poll writes, against what the last line left: whole at a run's first poll and a day's, else the changes. */
export function marketLine(orders: Order[], t: number, pages: number, last: Last | undefined): { rec: Record<string, unknown>; last: Last } {
  const rows = marketRows(orders), day = new Date(t).toISOString().slice(0, 10);
  const full = !last || last.day !== day;
  const c: Record<string, Row> = {};
  for (const [code, r] of Object.entries(rows)) if (full || JSON.stringify(last!.rows[code]) !== JSON.stringify(r)) c[code] = r;
  const gone = full ? [] : Object.keys(last!.rows).filter((code) => !rows[code]);
  const rec = { t: new Date(t).toISOString(), run: RUN, n: orders.length, pages, ...(full ? { full: true } : {}), c, ...(gone.length ? { gone } : {}) };
  return { rec, last: { day, rows } };
}

let last: Last | undefined;
let timer: ReturnType<typeof setTimeout> | undefined;

async function poll(): Promise<void> {
  let wait = MARKET_MS, orders: Order[] | undefined;
  const t0 = Date.now();
  try {
    orders = await getAllPages<Order>("/grandexchange/orders");
  } catch {
    /* a failed poll writes nothing; the next one retries */
  }
  // task 120 (B.3): what the read feeds (the line, the sells the planner reads) its own catch, a line an hour — the next poll comes
  if (orders) await guarded("the market's read", () => {
    const pages = Math.max(1, Math.ceil(orders.length / PAGE));
    if (pages > MARKET_PAGES) wait = MARKET_SLOW_MS;
    const l = marketLine(orders, Date.now(), pages, last);
    writeMarket(l.rec);
    last = l.last;
    keepSells(orders.filter((o) => o.type === "sell").map(toOrder), t0); // task 102 (D): with its creation (its age)
    keepBuys(orders.filter((o) => o.type === "buy"));
  });
  timer = setTimeout(() => void poll(), wait);
}

/** The market poll: one read at once (a whole line at boot), then every 10 (or 20) minutes. Server only, started once. */
export function startMarket(onFill?: () => void): void {
  if (onFill) fillRead = onFill; // task 089 (A.6): a bid filled — the pending items read, the claim interrupt claims them
  if (timer) return;
  timer = setTimeout(() => void poll(), 0);
}

// ── task 032: the market as a source of a need ──────────────────────────────

let sells: MarketOrder[] | undefined; // the last read's sell orders; none before the first read: no market in the World
let book: MarketOrder[] = []; // task 089 (A): the last read's buy orders, ours among them, with what we placed or took back since
const refs = new Map<string, { ref?: MarketRef | null; at: number }>(); // by code: the reference and when it was read

/** The Grand Exchange as the runtime's World carries it (undefined before the first read). */
export function marketOf(now: number): Market | undefined {
  if (!sells) return undefined;
  const r: Record<string, MarketRef | null> = {};
  for (const [code, x] of refs) if (x.ref !== undefined) r[code] = x.ref;
  const hold = holdOf(now, "not placed"), sellHold = holdOf(now, "not offered"), offeredAt = Math.max(-Infinity, ...bidRecs(now).filter(offerRec).map((r) => Date.parse(String(r.t))));
  // task 102 (D): by our sell order, its last sale (the `sold` records of the journal's three days)
  const soldAt: Record<string, number> = {};
  for (const x of bidRecs(now)) if (x.what === "sold" && typeof x.order === "string") soldAt[x.order] = Math.max(soldAt[x.order] ?? 0, Date.parse(String(x.t)));
  return { orders: sells, refs: r, spent: spentToday(now), account: accountOf(), buys: book, ...(Object.keys(hold).length ? { hold } : {}), ...(Object.keys(sellHold).length ? { sellHold } : {}), ...(Number.isFinite(offeredAt) ? { offeredAt } : {}), ...(Object.keys(soldAt).length ? { soldAt } : {}) };
}
const accountOf = (): string | undefined => account.value?.username ?? Object.values(characters.value)[0]?.account;

// ── task 089 (A): our buy orders ─────────────────────────────────────────────
// Read with the market's poll — the public book carries every order's account, so ours need no read of the account
// (GET /my/grandexchange/orders): one fewer request on the scarce budget. A bid of ours whose open units went down or that left
// the book, not by a cancel of ours, was filled: the pending items are read once (sync.ts, at most once a poll) and claimed by the
// claim interrupt, which banks them (state/queue.ts claim: the `filled` record).
const toOrder = (o: Order): MarketOrder => ({ id: o.id, code: o.code, price: o.price, quantity: o.quantity, account: o.account, ...(o.created_at ? { at: Date.parse(o.created_at) } : {}) });
let fillRead: () => void = () => {}; // sync.ts's pending-items read and the claim (startMarket; no import cycle)
const taken = new Set<string>(); // our bids taken back since the last read
function keepBuys(orders: Order[]): void {
  const me = accountOf(), before = book.filter((o) => me && o.account === me), now = orders.map(toOrder);
  const filled = before.filter((o) => !taken.has(o.id) && (now.find((x) => x.id === o.id)?.quantity ?? 0) < o.quantity);
  book = now;
  taken.clear();
  if (filled.length) {
    devlog(`market: bid filled — ${filled.map((o) => `${o.code} ${o.quantity - (now.find((x) => x.id === o.id)?.quantity ?? 0)} of ${o.quantity} at ${o.price}`).join(", ")}; the pending items read`);
    fillRead();
  }
}
/** One of ours by its id (the last read's, or placed since). */
export const bidOf = (id: string): MarketOrder | undefined => book.find((o) => o.id === id && o.account === accountOf());
/** Ours of a code (a fill's pending item names its order by `source_id`; else the code's). */
export const bidsFor = (code: string): MarketOrder[] => book.filter((o) => o.code === code && o.account === accountOf());
/** A bid placed: in the book at once, ours (no decision bids again before the next read). */
export const bidPlaced = (o: Omit<MarketOrder, "account">): void => void (book = [...book.filter((x) => x.id !== o.id), { ...o, account: accountOf() }]);
/** One of ours taken back: out of the book at once (not a fill at the next read). */
export const bidGone = (id: string): void => { taken.add(id); book = book.filter((o) => o.id !== id); };
/** A code's buy orders as the bid step read them again at the exchange. */
export const setBook = (code: string, orders: Pick<Order, "id" | "code" | "price" | "quantity" | "account" | "created_at">[]): void =>
  void (book = [...book.filter((o) => o.code !== code || bidPlacedSince(o)), ...orders.filter((o) => o.code === code).map((o) => toOrder({ ...o, type: "buy" }))].filter((o, i, a) => a.findIndex((x) => x.id === o.id) === i));
const bidPlacedSince = (o: MarketOrder): boolean => o.account === accountOf() && o.at != null && Date.now() - o.at < MARKET_MS;
// ── task 100: our sell orders ────────────────────────────────────────────────
// Read with the market's poll, as our bids are. One of ours with fewer open units at a read, or gone (we never take one back), was
// sold: a `market` `sold` record and the pending items read once — the claim interrupt claims a sale's gold and banks it. One placed
// while the read was on its way is kept as placed: neither read as sold nor forgotten (no second order for its code).
const placedAt = new Map<string, number>(); // ours placed since a read began, by id: when (the local clock)
function keepSells(now: MarketOrder[], t0: number): void {
  const me = accountOf(), late = (o: MarketOrder): boolean => (placedAt.get(o.id) ?? -Infinity) >= t0;
  const before = (sells ?? []).filter((o) => me && o.account === me && !late(o));
  sells = [...now, ...(sells ?? []).filter((o) => late(o) && !now.some((x) => x.id === o.id))];
  for (const [id, at] of placedAt) if (at < t0) placedAt.delete(id);
  const sold = before.map((o) => ({ o, units: o.quantity - (now.find((x) => x.id === o.id)?.quantity ?? 0) })).filter((x) => x.units > 0);
  for (const { o, units } of sold) journal("market", { what: "sold", code: o.code, units, price: o.price, gold: units * o.price, order: o.id, left: o.quantity - units });
  if (!sold.length) return;
  devlog(`market: sold — ${sold.map(({ o, units }) => `${o.code} ${units} of ${o.quantity} at ${o.price}`).join(", ")}; the pending items read`);
  publish();
  fillRead();
}
/** Task 102 (D): one of ours by its id (the last read's, or placed since). */
export const sellOf = (id: string): MarketOrder | undefined => sells?.find((o) => o.id === id && o.account === accountOf());
/** Task 102 (D): one of ours taken back — out of the World's book at once, so the next read does not take it for sold. */
export const sellGone = (id: string): void => { sells = sells?.filter((o) => o.id !== id); publish(); };
/** Task 100: an account is ours. */
export const isOurs = (a?: string | null): boolean => !!a && a === accountOf();
/** Task 100: a sell order placed: in the World's book at once, ours (no decision offers the code again before the next read). */
export const sellPlaced = (o: Omit<MarketOrder, "account">): void => { sells = [...(sells ?? []).filter((x) => x.id !== o.id), { ...o, account: accountOf() }]; placedAt.set(o.id, Date.now()); publish(); };
/** A.7: the codes the exchange refused a bid for within BID_HOLD_H — the journal's `market` `not placed` records with a game's
 *  code (a restart keeps them), until when; task 100: an offer's, its `not offered` records. */
function holdOf(now: number, what: "not placed" | "not offered"): Record<string, number> {
  const out: Record<string, number> = {};
  for (const r of bidRecs(now)) {
    if (r.what !== what) continue;
    const until = Date.parse(String(r.t)) + BID_HOLD_H * 3.6e6;
    if (until > now) out[String(r.code)] = Math.max(out[String(r.code)] ?? 0, until);
  }
  return out;
}
// the bids' `market` records of the day before yesterday, yesterday and today (task 102: a sale's 48 h): read from the journal once a day,
// then as they are written
let bidDay = "";
const bidKept: Rec[] = [];
// task 100: and the offers' (`offer`, `filled into`, `sold`, `not offered`), and an offer step's start: the last of them spaces the next
// offer step (OFFER_EVERY_H) — a step that failed before the exchange too
const OFFER_STEP = ["offer", "filled into", "not offered"];
const offerRec = (r: Rec): boolean => (r.k === "market" && OFFER_STEP.includes(String(r.what))) || (r.k === "step" && String(r.target).startsWith("offer:"));
const isBidRec = (r: Rec): boolean => (r.k === "market" && ["bid", "filled", "cancelled", "not placed", "sold"].includes(String(r.what))) || offerRec(r);
function bidRecs(now: number): Rec[] {
  const day = dayOf(now);
  if (bidDay !== day) {
    bidDay = day;
    bidKept.splice(0, bidKept.length, ...[dayOf(now - 2 * 86_400_000), dayOf(now - 86_400_000), day].flatMap((d) => journalDay(d).filter(isBidRec)));
  }
  return bidKept;
}
onRecord((r) => { if (bidDay && isBidRec(r)) bidKept.push(r); });
/** The gold the day's purchases took (the market's and, task 049, a merchant's materials): the day's budget's use — task 089
 *  (A.4): and the gold our bids locked today, less what a same-day cancel gave back (a fill's `spend` record is not counted again). */
export const spentToday = (now: number): number => today(now).reduce((s, b) => s + (Number(b.q) || 0), 0) + lockedToday(now);
const lockedToday = (now: number): number => bidRecs(now).reduce((s, r) => s + (String(r.t).slice(0, 10) !== dayOf(now) ? 0 : r.what === "bid" ? Number(r.gold) || 0 : r.what === "cancelled" && r.same ? -(Number(r.gold) || 0) : 0), 0);
/** An order the counter found gone or at another price: no decision takes it again before the next read. */
export const dropOrder = (id: string): void => void (sells = sells?.filter((o) => o.id !== id));
/** Task 032c: an order bought from holds what the counter read less what was bought — the next decision does not take the
 *  units again before the next read (11-27 14:13: an emptied order picked again, "the order is gone", a 6 h block). */
export const soldFrom = (id: string, left: number): void => void (sells = sells?.map((o) => (o.id === id ? { ...o, quantity: left } : o)).filter((o) => o.quantity > 0));

const median = (xs: number[]): number => {
  const a = [...xs].sort((x, y) => x - y), m = a.length >> 1;
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
};
const dayOf = (t: number): string => new Date(t).toISOString().slice(0, 10);

/** A code's lowest ask at each line of logs/market/ over the last 72 h, oldest first (the lines replayed from each day's whole one). */
export function asksOf(code: string, now: number): { t: number; ask: number }[] {
  const from = now - MARKET_WINDOWS.asksMs, out: { t: number; ask: number }[] = [];
  for (let d = Date.parse(dayOf(from)); d <= now; d += 86_400_000) {
    let row: Row | undefined;
    for (const l of marketDay(dayOf(d))) {
      const t = Date.parse(String(l.t)), c = (l.c as Record<string, Row> | undefined)?.[code];
      if (l.full || (l.gone as string[] | undefined)?.includes(code)) row = undefined;
      if (c) row = c;
      if (t >= from && t <= now && row?.[0] != null) out.push({ t, ask: row[0] });
    }
  }
  return out;
}

interface Trade { price: number; quantity: number; sold_at: string }
/** B.3: the median unit price of the code's trades of 7 days; with none, of its lowest asks over 72 h once it has been on sale
 *  for 24 h; else none. */
async function refOf(code: string, now: number): Promise<MarketRef | null> {
  let trades: Trade[] = [];
  try {
    trades = await getAllPages<Trade>(`/grandexchange/history/${code}`); // every page: the API answers oldest first (read of 11-27)
  } catch (e) {
    if (!(e instanceof ApiError && e.code === 404)) throw e; // 404: no history
  }
  const prices = trades.filter((t) => Date.parse(t.sold_at) >= now - MARKET_WINDOWS.tradesMs).map((t) => t.price);
  if (prices.length) return { price: median(prices), n: prices.length, from: "trades", lo: Math.min(...prices), hi: Math.max(...prices) }; // task 102: the range
  const asks = asksOf(code, now);
  return asks.length && asks[0].t <= now - MARKET_WINDOWS.onSaleMs && sells?.some((o) => o.code === code) ? { price: median(asks.map((a) => a.ask)), n: asks.length, from: "asks" } : null;
}

const pending = new Set<string>();
let reading = false;
/** The references the core asked for (codes that passed rules 1 and 2): each read at most once an hour, one at a time. */
export function wantRefs(codes: string[]): void {
  const now = Date.now();
  for (const c of codes) if (now - (refs.get(c)?.at ?? -Infinity) >= MARKET_WINDOWS.readMs) pending.add(c);
  if (!reading && pending.size) void readRefs();
}
async function readRefs(): Promise<void> {
  reading = true;
  try {
    for (const code of [...pending]) {
      pending.delete(code);
      const at = Date.now();
      refs.set(code, { at }); // a failed read waits its hour too
      const ref = await refOf(code, at).catch(() => undefined);
      refs.set(code, { ref, at });
      devlog(`market: ${code} — ${ref === undefined ? "the history read failed" : ref ? `reference ${refText(ref)}` : "no reference (no trade in 7 days, under 24 h on sale)"}`);
    }
  } finally {
    reading = false;
  }
}

// the day's purchases: today's `spend` records of the market (read from the day's journal once, then as they are written) —
// task 049: and a material bought from a merchant for gold (a resource: the wishlist's maps and backpacks, the runes are none),
// so the day's budget holds both; task 118: but the stage's purchase, outside every budget
let spentDay = "";
const buys: Rec[] = [];
const isBuy = (r: Rec): boolean => r.k === "spend" && !r.bid && !stageRec(r) && (r.what === "market" || (r.what === "gold" && item(String(r.item))?.type === "resource"));
function today(now: number): Rec[] {
  const day = dayOf(now);
  if (spentDay !== day) {
    spentDay = day;
    buys.splice(0, buys.length, ...journalDay(day).filter(isBuy));
  }
  return buys;
}
onRecord((r) => {
  if (isBuy(r) && String(r.t).slice(0, 10) === spentDay) {
    buys.push(r);
    publish();
  }
});

// task 096 (A): the day's gold — today's records the ceiling counts (lib/goldday.ts), read from the day's journal once, then as
// they are written: a restart in the middle of the day loses nothing, and 00:00 UTC starts from none
let goldDay = "";
const golds: Rec[] = [];
/** Task 096 (A): the day's gold — the fleet's own sum (what config.goldDay bounds) by kind, and the raid's apart. */
export function dayGold(now: number): DayGold & { day: string } {
  const day = dayOf(now);
  if (goldDay !== day) {
    goldDay = day;
    golds.splice(0, golds.length, ...journalDay(day).filter(goldRec));
  }
  return { day, ...goldOfDay(golds) };
}
onRecord((r) => { if (goldRec(r) && String(r.t).slice(0, 10) === goldDay) { golds.push(r); publish(); } });
let refusedDay = "";
/** Task 096 (A): the ceiling refused a candidate — never silent: one `goldday` record a UTC day, the first time (the time, the
 *  first candidate refused; the day's journal is asked once, so a restart writes no second one), and a raw line. */
export function dayRefused(cap: number, first: string): void {
  const now = Date.now(), day = dayOf(now);
  const no = /^(\w+): (.*) — not taken: (\S+) \(([\d,]+) gold\)$/.exec(first); // S10-03 (C): the decision's line (decide.ts refused)
  if (no) held(no[1], no[3], Number(no[4].replace(/,/g, "")), "goldDay", `${no[2]} — not taken`);
  if (refusedDay === day) return;
  refusedDay = day;
  if (journalDay(day).some((r) => r.k === "goldday")) return;
  const d = dayGold(now);
  devlog(`gold: the day's ceiling (${cap.toLocaleString("en-US")}) refused its first candidate — ${first}`);
  journal("goldday", { cap, spent: d.own, raid: d.raid, by: d.by, first });
}

export interface MarketState {
  day: string; spent: number;
  /** Task 096 (A): the day's gold of every channel (dayGold) — the Roadmap's line beside the market's, the status's `gold.day`. */
  gold?: DayGold;
  buys: { t: string; who: string; code: string; units: number; price: number; ref?: number; order: string }[];
  wanted: { code: string; ask: number; units: number; gold: number; saves: number; for: string; why: string }[];
  /** Task 076 (B): the salmon's stock wanted and why it is not bought now (state/planner.ts salmonCheck). */
  stock?: string;
  /** Task 084 (C): the gold the purse leaves alone beside the floor, by name (party.ts reservesOf, the last decision's World). */
  reserves?: Reserve[];
  /** Task 089 (A.8): our bids standing (the book as kept), the gold they lock, the day's fills, and the last decision's line a code. */
  bids?: { code: string; units: number; price: number; gold: number; order: string; at?: string }[];
  locked?: number;
  filled?: { t: string; code: string; units: number; gold: number }[];
  bidLines?: string[];
  /** Task 100: our sell orders standing (the book as kept), the day's sales (sold and filled into: units, gold), and the last decision's
   *  line a code. */
  offers?: { code: string; units: number; price: number; gold: number; order: string }[];
  sold?: { t: string; code: string; units: number; gold: number }[];
  offerLines?: string[];
}
// S10-03 (C): a purchase a cap or a reserve held back — once a (code, by) a UTC day, again when its gold moves by more than a tenth; the
// day's records read once (a restart writes no second one)
let heldDay = "";
const heldGold = new Map<string, number>(); // `<code>|<by>` → the gold of its last `held` today
/** The holder of a wanted line by its why (plan/planner/market.ts marketOffers' rule 4; stock.ts dayLine): the purse's caps, the day's
 *  gold, the reserves by name, the floor, the floor on worth. */
export function heldBy(why: string): string {
  if (/under the floor on worth/.test(why)) return "worthFloor";
  if (/the day's gold: /.test(why)) return "goldDay";
  const r = /would not cover the reserves?: (.+?) \([\d,]+: /.exec(why);
  if (r) return `reserve:${r[1]}`;
  if (/under the floor \(/.test(why)) return "floor";
  return "market"; // a purchase's cap, the day's purse
}
export function held(who: string, code: string, gold: number, by: string, why: string): void {
  const day = dayOf(Date.now());
  if (heldDay !== day) {
    heldDay = day;
    heldGold.clear();
    for (const r of journalDay(day)) if (r.k === "held") heldGold.set(`${r.code}|${r.by}`, Number(r.gold) || 0);
  }
  const k = `${code}|${by}`, was = heldGold.get(k);
  if (was != null && Math.abs(gold - was) <= 0.1 * was) return;
  heldGold.set(k, gold);
  journal("held", { who: who || undefined, code, gold: Math.round(gold), by, why });
}

/** Task 032 (B.7): the day's gold spent, the purchases, the wanted list — the page's season strip and the status's `market`. */
export const marketState = signal<MarketState>({ day: "", spent: 0, buys: [], wanted: [] });
const offersBy = new Map<string, Offer[]>();
const said = new Set<string>();
/** A decision's offers (decide.ts rank): the references it lacks are read, a wanted need is said once a day, the state shown. */
export function noteOffers(name: string, offers: Offer[] | undefined): void {
  const list = offers ?? [];
  offersBy.set(name, list);
  wantRefs(list.filter((o) => o.rule === 3 && o.ref === undefined).map((o) => o.code));
  const day = dayOf(Date.now());
  for (const o of list) if (o.rule === 4) held(name, o.code, o.gold, heldBy(o.why), o.why); // S10-03 (C)
  for (const o of list) {
    if (o.rule !== 4 || said.has(`${day}|${o.code}`)) continue;
    said.add(`${day}|${o.code}`);
    devlog(`market: wanted — ${o.why}; for ${o.label}`);
    journal("market", { what: "wanted", who: name, code: o.code, ask: o.ask, units: o.units, gold: o.gold, saves: Math.round((o.ownH - o.buyH) * 10) / 10, for: o.label, why: o.why, order: o.order.id });
  }
  publish();
}
let stock: string | undefined;
let reserves: Reserve[] = [];
let bidLines: string[] = [];
let offerLines: string[] = [];
/** Task 100: a decision's offer lines (decide.ts rank's `sales`) — the references they lack are read, a raw line when they change. */
export function noteOfferLines(lines: OfferLine[] | undefined): void {
  if (!lines) return;
  wantRefs(lines.filter((l) => l.read).map((l) => l.code));
  const next = lines.map((l) => l.why);
  if (JSON.stringify(next) === JSON.stringify(offerLines)) return;
  offerLines = next;
  for (const l of next) devlog(`market: ${l}`);
  publish();
}
/** Task 089 (A.5, C): a reserve as the line says it — one of 0 gold (an expansion not due, our bids' locked gold) by its why alone. */
export const reserveText = (r: Reserve): string => (r.gold ? `${r.name} ${Math.round(r.gold).toLocaleString("en-US")} (${r.why})` : r.why);
/** Task 089 (A.8): a decision's bid lines (decide.ts rank's `bids`) — the references they lack are read, a raw line when they change. */
export function noteBids(lines: BidLine[] | undefined): void {
  if (!lines) return;
  wantRefs(lines.filter((l) => l.ref).map((l) => l.code));
  const next = lines.map((l) => l.why);
  if (JSON.stringify(next) === JSON.stringify(bidLines)) return;
  bidLines = next;
  for (const l of next) devlog(`market: ${l}`);
  publish();
}
/** Task 084 (C): the reserves by name — on the page and in the status; a raw line each time they change. */
export function noteReserves(list: Reserve[], next?: number): void {
  // S10-03 (C): the next expansion held by its cap (its reserve's line of 0 gold)
  for (const r of list) if (r.expansion && !r.gold && /above its cap/.test(r.why) && next != null) held("", "expansion", next, "expansionCap", r.why);
  if (JSON.stringify(list) === JSON.stringify(reserves)) return;
  reserves = list;
  devlog(`market: reserved — ${list.length ? list.map(reserveText).join("; ") : "nothing"}`);
  publish();
}
/** Task 076 (B): the salmon's stock's wanted line (none: bought now, or held) — on the page, a raw line each time it changes. */
export function stockWanted(line: string | undefined): void {
  if (line === stock) return;
  stock = line;
  if (line) devlog(`market: ${line}`);
  publish();
}
function publish(): void {
  const now = Date.now(), b = today(now);
  const wanted = new Map<string, MarketState["wanted"][number]>();
  for (const list of offersBy.values()) for (const o of list) {
    const w = { code: o.code, ask: o.ask, units: o.units, gold: o.gold, saves: Math.round((o.ownH - o.buyH) * 10) / 10, for: o.label, why: o.why };
    if (o.rule === 4 && !(wanted.get(o.code)?.saves! >= w.saves)) wanted.set(o.code, w);
  }
  const { day: _d, ...gold } = dayGold(now);
  marketState.value = {
    day: spentDay, spent: b.reduce((s, x) => s + (Number(x.q) || 0), 0), gold,
    buys: b.filter((x) => x.what === "market").map((x) => ({ t: String(x.t), who: String(x.who), code: String(x.item), units: Number(x.units), price: Number(x.price), ...(x.ref != null ? { ref: Number(x.ref) } : {}), order: String(x.order) })),
    wanted: [...wanted.values()],
    ...(stock ? { stock } : {}),
    ...(reserves.length ? { reserves } : {}),
    ...(() => {
      const me = accountOf(), ours = book.filter((o) => me && o.account === me);
      const filled = bidRecs(now).filter((r) => r.what === "filled" && String(r.t).slice(0, 10) === dayOf(now)).map((r) => ({ t: String(r.t), code: String(r.code), units: Number(r.units) || 0, gold: Number(r.gold) || 0 }));
      return {
        ...(ours.length ? { bids: ours.map((o) => ({ code: o.code, units: o.quantity, price: o.price, gold: o.quantity * o.price, order: o.id, ...(o.at ? { at: new Date(o.at).toISOString() } : {}) })), locked: ours.reduce((t, o) => t + o.quantity * o.price, 0) } : {}),
        ...(filled.length ? { filled } : {}),
        ...(bidLines.length ? { bidLines } : {}),
        ...(() => { // task 100
          const mine = (sells ?? []).filter((o) => me && o.account === me);
          const sold = bidRecs(now).filter((r) => (r.what === "sold" || r.what === "filled into") && String(r.t).slice(0, 10) === dayOf(now)).map((r) => ({ t: String(r.t), code: String(r.code), units: Number(r.units) || 0, gold: Number(r.gold) || 0 }));
          return { ...(mine.length ? { offers: mine.map((o) => ({ code: o.code, units: o.quantity, price: o.price, gold: o.quantity * o.price, order: o.id })) } : {}), ...(sold.length ? { sold } : {}), ...(offerLines.length ? { offerLines } : {}) };
        })(),
      };
    })(),
  };
}
