// Task 096 (A): a day's gold — the sum config.goldDay bounds, from one UTC day's journal records. Pure, no imports: the
// runtime (src/state/market.ts dayGold) and the digest (scripts/digest.mts) count it the same way.

type Rec = Record<string, unknown>;

/** A record the day's gold counts: a `spend` of gold (a fare, a purchase on the exchange, a merchant's — a rune among them —,
 *  an expansion; a bid's fill aside — its gold was counted the day it was locked) and a bid's lock or its same-day cancel. */
export const goldRec = (r: Rec): boolean =>
  (r.k === "spend" && r.code === "gold" && !r.bid) || (r.k === "market" && (r.what === "bid" || (r.what === "cancelled" && !!r.same)));

/** The raid's: its entries' fares (the party's raid step), its kit's and its way in's purchases (the merchant interrupt's
 *  salmon and kit, a decision's purchase marked `raid`) — outside the ceiling, shown apart. */
const raidRec = (r: Rec): boolean => !!r.raid || /^pl:(raid:|int:merchant:(salmon|kit))/.test(String(r.for ?? ""));
/** Task 118: the stage's purchase — a merchant's, bought by its own interrupt (state/eventorders.ts `stage:<spawn>`): outside the ceiling. */
export const stageRec = (r: Rec): boolean => r.k === "spend" && r.what === "gold" && /^pl:int:merchant:stage:/.test(String(r.for ?? ""));

export interface DayGold { own: number; raid: number; by: Record<string, number>; /** Task 095 (F): a bank expansion's, apart. */ expansion: number; /** Task 113: the wishlist's backpacks, apart. */ backpack: number; /** Task 118: the stage's purchases, apart. */ stage: number }
/** The day's gold of one UTC day's records: `own` the fleet's (what the ceiling bounds), by kind (`fare`, `market` — the
 *  purchases and the bids' locks —, `gold` — the merchants), and, outside the ceiling, `raid` (the raid's), `expansion` (a bank
 *  expansion's: task 095, F), `backpack` (a merchant's backpack — the wishlist is its one buyer: task 113) and `stage` (the stage's
 *  purchases: task 118). */
export function goldOfDay(recs: Rec[]): DayGold {
  const out: DayGold = { own: 0, raid: 0, by: {}, expansion: 0, backpack: 0, stage: 0 };
  for (const r of recs) {
    if (!goldRec(r)) continue;
    const q = r.k === "spend" ? Number(r.q) || 0 : (r.what === "bid" ? 1 : -1) * (Number(r.gold) || 0);
    if (raidRec(r)) { out.raid += q; continue; }
    if (r.k === "spend" && r.what === "expansion") { out.expansion += q; continue; }
    if (r.k === "spend" && r.what === "gold" && r.item === "backpack") { out.backpack += q; continue; }
    if (stageRec(r)) { out.stage += q; continue; }
    const kind = r.k === "spend" ? String(r.what) : "market";
    out.own += q;
    out.by[kind] = (out.by[kind] ?? 0) + q;
  }
  return out;
}

/** "the day's gold: 19,400 of 20,000 — fares 12,000, the exchange 7,400; the raid 1,200; an expansion 224,000; a backpack 50,000; the
 *  stage's purchase 143,500" — the
 *  Roadmap's and the digest's line. */
export function goldLine(cap: number, d: DayGold): string {
  const g = (n: number): string => Math.round(n).toLocaleString("en-US");
  const kinds = ([["fares", d.by.fare], ["the exchange", d.by.market], ["merchants", d.by.gold]] as [string, number | undefined][])
    .filter(([, n]) => n).map(([s, n]) => `${s} ${g(n!)}`).join(", ");
  return `the day's gold: ${g(d.own)}${cap ? ` of ${g(cap)}` : " (no ceiling)"}${kinds ? ` — ${kinds}` : ""}${d.raid ? `; the raid ${g(d.raid)}` : ""}${d.expansion ? `; an expansion ${g(d.expansion)}` : ""}${d.backpack ? `; a backpack ${g(d.backpack)}` : ""}${d.stage ? `; the stage's purchase ${g(d.stage)}` : ""}`;
}
