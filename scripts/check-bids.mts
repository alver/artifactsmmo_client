// Task 089 (A): buy orders for the trainings' event drops, on the live World of 10:27 UTC on 12-06
// (scripts/fixtures/world-2026-12-06-1027.json: Second weaponcrafting 36 under the stage's gate 40, 19 Lizard Skins and 4 Demon Horns
// banked, 124,179 gold) with stage 5's `bids` { lizard_skin ≤ 200, demon_horn ≤ 700 } and the book of 12-05 12:36 (no ask for either;
// another's bids: skins 157 ×14, horns 553 ×10); the day's purse 50,000 and a purchase's 20,000:
//   1. a bid for Lizard Skins at 158, 100 units (the exchange's most an order, 15,800 under the 20,000), the horns' bid at 554 beside it,
//      the gold of both inside the 50,000; the nearest free worker's step `bid:lizard_skin`, rule `market`;
//   2. (Second at 39, 20 runs: 80 skins, 19 banked; Third at its gearcrafting gate) a fair ask standing (30 at 170, the reference 175) — bought first, the bid 31 for 61;
//   3. another's bid at 199 — ours at 200; 4. ours standing at 158, another's at 205 — it stays, "above the listed 200";
//   5. the need closed (500 skins banked) — ours taken back; 6. no `bids` — no bid line, every character's step as on 088;
//   7. an expansion due under its cap (250,000, 8 slots free, nothing to tidy) and the gold short of both — the bids placed, the
//      expansion not bought and its line says the bids'; 8. a 433 within 6 h (market.hold) — no bid for the code, the why says until when;
//   9. a fill of 40 into ours (61 open: 40 banked, 21 left) — raised 5 h after it was placed, the next bid's count 21, 40 less.
// On 1ea6eb3 (088) every case but 6 fails: there is no bid. npm run check -- check-bids
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import * as M from "../src/plan/planner/market";
import * as B from "../src/plan/planner/bank";
import * as P from "../src/plan/planner/party";
import { rank } from "../src/plan/planner/decide";
import type { BankItem } from "../src/types/api";
import type { MarketOrder, MarketRef, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-06-1027.json", "utf8")) as { world: World }).world;
const SKIN = "lizard_skin", HORN = "demon_horn", ME = fx.characters[0].account ?? "me", H = 3.6e6;
const BIDS = { [SKIN]: { max: 200 }, [HORN]: { max: 700 } };
const BOOK: MarketOrder[] = [{ id: "b1", code: SKIN, price: 157, quantity: 14, account: "someone" }, { id: "b2", code: HORN, price: 553, quantity: 10, account: "else" }];
const trades = (price: number): MarketRef => ({ price, n: 12, from: "trades" });
type O = { bids?: boolean; buys?: MarketOrder[]; orders?: MarketOrder[]; refs?: Record<string, MarketRef>; bank?: Record<string, number>; gold?: number; second?: { level: number; xp: number }; slots?: number; cap?: number; hold?: Record<string, number> };
/** `second`: Second's weaponcrafting as given and Third at its gearcrafting gate (40), so the skins are weaponcrafting's alone. */
const used = new Set(fx.bank.filter((b) => b.quantity > 0).map((b) => b.code)).size;
/** The fixture with the stage's `bids` (unless `bids` false) and the exchange's buy orders `buys` (the book of 12-05 12:36). */
const worldOf = (o: O = {}): World => {
  const bank: BankItem[] = fx.bank.filter((b) => !(b.code in (o.bank ?? {})));
  for (const [code, quantity] of Object.entries(o.bank ?? {})) if (quantity > 0) bank.push({ code, quantity });
  const characters = fx.characters.map((c) => (c.name === "Second" && o.second ? { ...c, weaponcrafting_level: o.second.level, weaponcrafting_xp: o.second.xp } : c.name === "Third" && o.second ? { ...c, gearcrafting_level: 40, gearcrafting_xp: 0 } : c));
  return {
    ...fx, bank, characters, bankGold: o.gold ?? fx.bankGold, current: {}, blocked: {}, bankSlots: o.slots ?? fx.bankSlots,
    stages: fx.stages!.map((s) => (s.name.startsWith("5") && o.bids !== false ? { ...s, bids: BIDS } : s)),
    config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on }, market: { day: 50_000, piece: 20_000 }, expansionCap: o.cap ?? 112_000 } as World["config"],
    market: { orders: o.orders ?? [], refs: o.refs ?? {}, spent: 0, account: ME, buys: o.buys ?? BOOK, ...(o.hold ? { hold: o.hold } : {}) },
  };
};
const bidsOf = (w: World, n: string): M.BidLine[] => ((M as Record<string, unknown>).bidsOf as typeof M.bidsOf | undefined)?.(w, n) ?? []; // 1ea6eb3 has none
const free = (w: World): string[] => w.characters.map((c) => c.name);
const who = (w: World): string => ((M as Record<string, unknown>).buyer as typeof M.buyer | undefined)?.(w, free(w))?.name ?? "Second";
const line = (ls: M.BidLine[], code: string): M.BidLine | undefined => ls.find((l) => l.code === code);
const said = (l?: M.BidLine): string => (l ? `${l.act ?? "-"} ×${l.units} at ${l.price}: ${l.why}` : "no line");
const cases: [string, boolean, string][] = [];
const SMALL = { level: 39, xp: 34_700 - 17_300 }; // 20 Elderwood runs to 40: 80 skins
const OURS = (q: number, price = 158, ago = 5): MarketOrder => ({ id: "ours", code: SKIN, price, quantity: q, account: ME, at: fx.now - ago * H });

{ // 1. the live World: skins 100 at 158, the horns beside them, inside the 50,000
  const w = worldOf(), n = who(w), ls = bidsOf(w, n), s = line(ls, SKIN), h = line(ls, HORN), step = rank(n, w).step;
  const ok = s?.act === "place" && s.units === 100 && s.price === 158 && s.gold === 15_800 && h?.act === "place" && h.price === 554 && h.gold <= 20_000 && s.gold + h.gold <= 50_000 && step.target === `bid:${SKIN}` && step.reason?.rule === "market";
  cases.push(["1. the live World: a bid for 100 skins at 158, the horns' at 554 beside it inside the 50,000; the nearest free worker's step", ok, `${n}: ${said(s)} · ${said(h)} · step ${step.target} [${step.reason?.rule}] ${step.why.slice(0, 90)}`]);
}
{ // 2. a fair ask standing: bought first, the bid smaller
  const w0 = worldOf({ second: SMALL }), w1 = worldOf({ second: SMALL, orders: [{ id: "a1", code: SKIN, price: 170, quantity: 30, account: "someone" }], refs: { [SKIN]: trades(175) } });
  const a = line(bidsOf(w0, who(w0)), SKIN), b = line(bidsOf(w1, who(w1)), SKIN);
  cases.push(["2. a fair ask of 30 standing: bought first, the bid 31 for 61", a?.units === 61 && b?.act === "place" && b.units === 31 && /30 bought first at the ask/.test(b.why), `without: ${said(a)} · with: ${said(b)}`]);
}
{ // 3, 4. another's bid at 199: ours at 200; ours standing at 158 and another's at 205: it stays
  const w3 = worldOf({ buys: [{ ...BOOK[0], price: 199 }, BOOK[1]] }), w4 = worldOf({ buys: [{ ...BOOK[0], price: 205 }, BOOK[1], OURS(100)] });
  const a = line(bidsOf(w3, who(w3)), SKIN), b = line(bidsOf(w4, who(w4)), SKIN);
  cases.push(["3. another's bid at 199: ours at 200", a?.act === "place" && a.price === 200, said(a)]);
  cases.push(["4. ours at 158, another's at 205: ours stays, \"above the listed 200\"", !!b && !b.act && b.price === 158 && b.why.includes("above the listed 200"), said(b)]);
}
{ // 5. the need closed: ours taken back
  const w = worldOf({ bank: { [SKIN]: 500 }, buys: [...BOOK, OURS(100)] }), a = line(bidsOf(w, who(w)), SKIN);
  cases.push(["5. the need closed (500 banked): ours taken back", a?.act === "cancel" && a.cancel === "ours" && a.why.includes("the need has closed"), said(a)]);
}
{ // 6. no `bids`: no line, the steps as on 088 (each character's target and rule on 1ea6eb3, this fixture and book)
  const AS_088: Record<string, string> = { First: "mat:gold_bar [gate-gather]", Second: "ach:cursed_wood_blessed_victory:0 [today]", Third: "lvl:fishing:50 [fed]", Fourth: "lvl:mining:50 [today]", Fifth: "mat:gold_bar [gate-gather]" }; // 1ea6eb3, its whys word for word the same (D:/Temp/ammo-089/steps-08*.txt)
  const w = worldOf({ bids: false }), got = Object.fromEntries(w.characters.map((c) => { const s = rank(c.name, w).step; return [c.name, `${s.target} [${s.reason?.rule}]`]; }));
  cases.push(["6. no `bids`: no bid line, every step as on 088", !bidsOf(w, "Second").length && JSON.stringify(got) === JSON.stringify(AS_088), JSON.stringify(got)]);
}
{ // 7. an expansion due under its cap, the gold short of both: the bids placed, the expansion waits, its line says why
  const w = worldOf({ slots: used + 8, cap: 250_000, gold: 240_000 }), ls = bidsOf(w, who(w)), e = B.expansionOk(w), r = P.reservesOf(w).find((x) => x.expansion);
  const gold = ls.reduce((t, l) => t + (l.act === "place" ? l.gold : 0), 0);
  cases.push(["7. an expansion due (8 free, cap 250,000), 240,000 gold: the bids placed, the expansion not bought, its line names the bids", ls.filter((l) => l.act === "place").length === 2 && !e.ok && !!e.why?.includes("after the bids'") && !!r && r.gold === 224_000 && B.expansionDue(w).gold === 224_000, `bids ${gold}: ${ls.map(said).join(" · ")} · expansion: ${e.ok ? "bought" : e.why} · reserve: ${r?.name} ${r?.gold} (${r?.why})`]);
}
{ // 8. a 433 within 6 h: no bid for the code until the hold ends
  const w = worldOf({ hold: { [SKIN]: fx.now + 5 * H } }), a = line(bidsOf(w, who(w)), SKIN), h = line(bidsOf(w, who(w)), HORN);
  cases.push(["8. a 433 within 6 h: no bid for the skins, the why says until when; the horns' as before", !a?.act && !!a?.why.includes("none placed until") && h?.act === "place", `${said(a)} · ${said(h)}`]);
}
{ // 9. a fill of 40: banked, ours 21 open; raised 5 h after, the next bid's count 21 (61 less 40)
  const before = worldOf({ second: SMALL, buys: [{ ...BOOK[0], price: 170 }, BOOK[1], OURS(61)] }), after = worldOf({ second: SMALL, bank: { [SKIN]: 59 }, buys: [{ ...BOOK[0], price: 170 }, BOOK[1], OURS(21)] });
  const a = line(bidsOf(before, who(before)), SKIN), b = line(bidsOf(after, who(after)), SKIN);
  cases.push(["9. a fill of 40 (59 banked, 21 open): raised at 171, the next bid's count 21 — 40 less than before", a?.act === "raise" && a.units === 61 && b?.act === "raise" && b.units === 21 && b.price === 171 && b.cancel === "ours", `before: ${said(a)} · after: ${said(b)}`]);
}

let bad = 0;
for (const [name, ok, detail] of cases) {
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "FAIL"} ${name}\n     ${detail}`);
}
console.log(`\n${cases.length - bad} of ${cases.length} hold`);
process.exit(bad ? 1 : 0);
