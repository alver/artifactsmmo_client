// Task 089 (A): buy orders for the trainings' event drops, on the live World of 10:27 UTC on 12-06
// (scripts/fixtures/world-2026-12-06-1027.json: Second weaponcrafting 36 under the stage's gate 40, 19 Lizard Skins and 4 Demon Horns
// banked, 124,179 gold) with stage 5's `bids` { lizard_skin ≤ 200, demon_horn ≤ 700 } and the book of 12-05 12:36 (no ask for either;
// another's bids: skins 157 ×14, horns 553 ×10); the day's purse 50,000 and a purchase's 20,000:
//   1. a bid for Lizard Skins at 158, 100 units (the exchange's most an order, 15,800 under the 20,000), the horns' bid at 554 beside it,
//      the gold of both inside the 50,000; the nearest free worker's step `bid:lizard_skin`, rule `market`;
//   2. (Second at 39, 20 runs: 80 skins, 19 banked; Third at its gearcrafting number) a fair ask standing (30 at 170, the reference 175) — bought first, the bid 31 for 61;
//   3. another's bid at 199 — ours at 200; 4. ours standing at 158, another's at 205 — it stays, "above the listed 200";
//   5. the need closed (500 skins banked) — ours taken back; 6. no `bids` — no bid line, every character's step as on 088 but
//      First's and Fifth's (task 091, A: the kill first);
//   7. an expansion due under its cap (250,000, 8 slots free, nothing to tidy) and the gold short of both — the bids placed, the
//      expansion not bought and its line says the bids'; 8. a 433 within 6 h (market.hold) — no bid for the code, the why says until when;
//   9. a fill of 40 into ours (61 open: 40 banked, 21 left) — raised 5 h after it was placed, the next bid's count 21, 40 less.
// On 1ea6eb3 (088) every case but 6 fails: there is no bid. npm run check -- check-bids
// Task 102 (E), on the live World of 15:07 UTC on 12-08 (world-2026-12-08-1507.json, 095's: Third gearcrafting 40, Second weaponcrafting
// 40, both to 50 on stage 5) with a scratch `bids` of one code — demon_horn ≤ 700 (the Gold Mask's), lizard_skin ≤ 200 with gearcrafting at its
// number (the Elderwood Staff's: else the shortcut gives the skins to gearcrafting's Mithril Shield):
//  21. the Elderwood Staff and the Gold Mask (level 30) give no XP from 41: their runs are those of level 40 alone (on c747652, 374 and 252
//      to 50); a holder at 41: neither counted; stage 5's `bids` as they stand on the live World of 12-12 (the collar): its line as on c747652.
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { catalog, item as catalogItem, loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import * as M from "../src/plan/planner/market";
import * as B from "../src/plan/planner/bank";
import * as P from "../src/plan/planner/party";
import * as C from "../src/plan/planner/consumables";
import { rank } from "../src/plan/planner/decide";
import { parseStages } from "../src/plan/planner/stage";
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
  const characters = fx.characters.map((c) => (c.name === "Second" && o.second ? { ...c, weaponcrafting_level: o.second.level, weaponcrafting_xp: o.second.xp } : c.name === "Third" && o.second ? { ...c, gearcrafting_level: 50, gearcrafting_xp: 0 } : c)); // task 091: at its number (at its gate, 40, its training to 50 takes the skins: its craft set's 445 wisdom against Second's 395)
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
// task 091 (C), case 14: 2ce7bb0's steps on the 12-07 World with no plank line and no plank on sale, and the ones this tree moves by A or B
// (2ce7bb0 on this World: D:/Temp/ammo-091/red-check-bids.txt). Fourth's moves by B: in the craft sets' wisdom (Third's 445, Second's
// 395) the skins serve gearcrafting's training, whose need the 218 banked close — no bid for them, its mining instead
const PINS_090: Record<string, string> = { First: "src:cyclops_eye [kit]", Second: "lvl:weaponcrafting:50 [gate]", Third: "lvl:fishing:50 [fed]", Fourth: "bid:lizard_skin [market]", Fifth: "src:cyclops_eye [kit]" };
const MOVED_091: Record<string, string> = { Fourth: "lvl:mining:50 [today]" };
// task 093 (A): the hellhound's stock asked on that World (the cloak one gate ahead: gearcrafting 38 → 40 in hand) — Third brews it as
// dated work, Fourth as a need of the fighters' kit
const MOVED_093: Record<string, string> = { Third: "mat:small_health_potion [fed]", Fourth: "mat:small_health_potion [need]" };
// task 117 (B): Fourth's need gives way to the two Diamonds the bank ends now (rule `short`, ahead of the needs)
MOVED_093.Fourth = "ach:diamond_in_the_sky:0 [short]";
const SMALL = { level: 39, xp: 34_700 - 24_200 }; // 20 Elderwood runs to 40: 80 skins (task 091 (B): 1,211 XP a run in its craft set's 395 wisdom, 870 on 089's 17,300)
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
  // 1ea6eb3, its whys word for word the same (D:/Temp/ammo-089/steps-08*.txt); task 091 (A): a gather no longer holds a kill back —
  // First and Fifth hunt the Imp's obsidian for weaponcrafting's Obsidian Battleaxe (its pick in the craft set's wisdom) before
  // gearcrafting's gold bars (D:/Temp/ammo-091)
  const AS_088: Record<string, string> = { First: "src:piece_of_obsidian [kit]", Second: "ach:cursed_wood_blessed_victory:0 [today]", Third: "lvl:fishing:50 [fed]", Fourth: "ach:diamond_in_the_sky:0 [short]", Fifth: "src:piece_of_obsidian [kit]" }; // task 094 (A): Fourth's two Diamonds of the banked stones (rule `short`) ahead of 088's lvl:mining:50 [today]
  // task 136 (B): the emperor's spawn stock is its hour of Minor Health (past a stack) — held here, so Third's step stays the case's
  const w = worldOf({ bids: false, bank: { minor_health_potion: 1000 } }), got = Object.fromEntries(w.characters.map((c) => { const s = rank(c.name, w).step; return [c.name, `${s.target} [${s.reason?.rule}]`]; }));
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

// Task 091 (C): an intermediate on sale and the plank's bid, on the live World of 12-07 10:06 (scripts/fixtures/world-2026-12-07-1006.json,
// the book of 12-07 00:12 cut to the trainings' materials: Dead Wood Plank's ask 51 ×56 and ×24, 54, 78, 100 …, its reference 54 of 9
// trades; nothing running; the fleet's income 1,107 gold an hour; a Dead Wood gather 23 s of Second's). The horns not banked, so the
// Elderwood Staff stays weaponcrafting's recipe without wood; stage 5's `bids` with the plank's line `{ max: 60 }`:
//   10. no Dead Wood and no plank banked: the planks are judged as a market need beside the wood — at 51 they save 0.4 h a 1,000
//       gold, under the floor on worth (0.5): wanted; under a stage's floor of 0.3 they are bought (Second's step) and, that purchase
//       in flight, the wood's leaf is 560 actions shorter (no wood cut for planks on their way);
//   11. 950 Dead Wood banked: the 95 planks it makes are made (no market line for them), the rest judged;
//   12. the asks gone: a bid at the reference 54 (at most 60) — under the floor of 0.3; not placed at 0.5, the why says the floor;
//   13. skins and planks both listed (they are one recipe's): the skins' count as with the skins alone;
//   14. no plank line and no plank on sale: every step and bid line as on 2ce7bb0 but the ones A and B move (pinned below).
// On 2ce7bb0 (090) 10–13 fail (the planks are judged with the bank's wood free, the count takes no raw, a recipe's codes share runs).
{
  const fy = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-07-1006.json", "utf8")) as { world: World }).world;
  const PLANK = "dead_wood_plank", WOOD = "dead_wood";
  type Q = { bank?: Record<string, number>; floor?: number; plank?: boolean; asks?: boolean; skins?: boolean; current?: World["current"]; gc50?: boolean };
  const at = (q: Q = {}): World => {
    const want = { [HORN]: 0, ...q.bank };
    const bank = fy.bank.filter((b) => !(b.code in want)).concat(Object.entries(want).filter(([, n]) => n > 0).map(([code, quantity]) => ({ code, quantity })));
    const stages = fy.stages!.map((st) => (st.name.startsWith("5") ? { ...st, bids: { ...(q.skins === false ? {} : { [SKIN]: { max: 200 } }), [HORN]: { max: 700 }, ...(q.plank === false ? {} : { [PLANK]: { max: 60 } }) }, ...(q.floor != null ? { worthFloor: q.floor } : {}) } : st));
    const characters = fy.characters.map((c) => (q.gc50 && c.name === "Third" ? { ...c, gearcrafting_level: 50, gearcrafting_xp: 0 } : c));
    return { ...fy, bank, stages, characters, current: q.current ?? {}, config: { ...DEFAULTS, ...fy.config, on: { ...DEFAULTS.on, ...fy.config.on } } as World["config"], market: { ...fy.market!, orders: fy.market!.orders.filter((o) => q.asks !== false || o.code !== PLANK) } };
  };
  const plankLine = (w: World): string => rank("Second", w).market?.find((o) => o.code === PLANK)?.why ?? "no line";
  const woodShort = (w: World): number => rank("Second", w).supply.filter((c) => c.target.key === `src:${WOOD}`).reduce((t, c) => t + c.target.left, 0);
  { // 10
    const none = { [WOOD]: 0, [PLANK]: 0 };
    const a = at({ bank: none }), b = at({ bank: none, floor: 0.3 }), s = rank("Second", b).step;
    const flying: World["current"] = { Third: { key: "buy:dead_wood_plank@Third#1", target: `buy:${PLANK}`, character: "Third", as: "supply", work: { kind: "buy", code: PLANK, npc: "grand_exchange", currency: "gold", price: 51, order: "x" }, units: 56, hours: 0.1, score: 0, why: "bought" } };
    const w0 = woodShort(at({ bank: none, floor: 0.3 })), w1 = woodShort(at({ bank: none, floor: 0.3, current: flying }));
    cases.push(["10. no wood: the planks judged beside it — at the floor 0.5 wanted; under 0.3 bought at 51, and in flight the wood's leaf 560 actions shorter",
      /Dead Wood Plank ×\d+ at 51 wanted .*under the floor on worth \(0\.5\)/.test(plankLine(a)) && s.target === `buy:${PLANK}` && (s.work as { price?: number }).price === 51 && w0 - w1 >= 559,
      `${plankLine(a)} · ${s.target}: ${s.why.slice(0, 160)} · wood's leaf ${w0} → ${w1} actions with 56 planks in flight`]);
  }
  { // 11: the level here takes 56 planks — 950 Dead Wood makes them all; 300 makes 30, the other 26 bought
    const all = rank("Second", at({ bank: { [WOOD]: 950, [PLANK]: 0 }, floor: 0.3 })), part = rank("Second", at({ bank: { [WOOD]: 300, [PLANK]: 0 }, floor: 0.3 }));
    const short = all.supply.find((c) => c.target.key === `mat:${PLANK}`)?.target.left ?? 0, line = part.market?.find((o) => o.code === PLANK);
    cases.push(["11. Dead Wood banked: the planks it makes are made, only the rest judged and bought (950: none; 300: 26 of 56)",
      short === 56 && !all.market?.some((o) => o.code === PLANK) && all.step.target === `mat:${PLANK}` && line?.units === 26 && line.rule === 0 && part.step.target === `buy:${PLANK}`,
      `950: the planks short ${short}, Second ${all.step.target}, ${all.market?.find((o) => o.code === PLANK)?.why ?? "no market line"} · 300: ${line?.why ?? "no line"}; Second ${part.step.target}`]);
  }
  { // 12
    const lo = bidsOf(at({ asks: false, floor: 0.3 }), "Second").find((l) => l.code === PLANK), hi = bidsOf(at({ asks: false }), "Second").find((l) => l.code === PLANK);
    cases.push(["12. the asks gone: a bid at the reference 54, at most 60 (floor 0.3); at 0.5 not placed, the floor said",
      lo?.act === "place" && lo.price === 54 && !hi?.act && !!hi?.why.includes("under the floor on worth (0.5)"), `${said(lo)} · ${said(hi)}`]);
  }
  { // 13
    // Third at its gearcrafting number, 40 skins banked (two batches' worth: the Elderwood Staff is weaponcrafting's pick), no plank
    // and no wood: the skins and the planks are the one recipe's
    const q = { floor: 0.3, gc50: true, bank: { [SKIN]: 40, [PLANK]: 0, [WOOD]: 0 } };
    const both = bidsOf(at(q), "Second").find((l) => l.code === SKIN), alone = bidsOf(at({ ...q, plank: false }), "Second").find((l) => l.code === SKIN);
    const n = (l?: M.BidLine): string => l?.why.match(/(\d+) (runs to the gate|wanted|held of the \d+)/)?.[0] ?? said(l);
    cases.push(["13. skins and planks both listed: the skins' count as with the skins alone", !!both?.act && !!alone && /Elderwood/.test(both.for) && both.for === alone.for && both.units === alone.units && both.why === alone.why, `both: ${said(both)} [${both?.for}] · alone: ${said(alone)} [${alone?.for}] (${n(both)} | ${n(alone)})`]);
  }
  { // 14
    const w = at({ plank: false, asks: false }), got = Object.fromEntries(w.characters.map((c) => { const st = rank(c.name, w).step; return [c.name, `${st.target} [${st.reason?.rule}]`]; }));
    const PIN_090: Record<string, string> = PINS_090;
    const moved = Object.keys(PIN_090).filter((n) => got[n] !== PIN_090[n]);
    cases.push(["14. no plank line, no plank on sale: every step as on 2ce7bb0 but 091's A and B, 093's A and 117's B", moved.every((n) => (MOVED_093[n] ?? MOVED_091[n]) === got[n]), `${JSON.stringify(got)}; moved from 2ce7bb0: ${moved.map((n) => `${n} ${PIN_090[n]} → ${got[n]}`).join(", ") || "none"}`]);
  }
}

// Task 093 (C): a bid for a code nobody trades, on the live World of 12-07 13:25 (scripts/fixtures/world-2026-12-07-1325.json: the book
// of 12-07 00:12 cut; at 12:39 too no ask and no bid of a Hellhound Collar; stage 5's bids with the chat's line to come,
// { hellhound_collar: { max: 1500, count: 4 } }), the
// World's stocks of two passes, Second deciding (the nearest free worker); the cloak's leaf as a decision hands it over (a MarketNeed of
// 4 collars, the listed gear: parent):
//   17. A's plan standing (Fifth's Small Health Potion at the hellhound): no bid at the stage's most; ours standing ×4 at 1,500 →
//       taken back, "the Hellhound is hunted";
//   18. no hellhound_collar in bids: every step as on 75e5e51 (pinned) with the stage's platelegs `buy` left out; with it, the three
//       workers' step the platelegs' purchase (×2 at 4,500, the stage's: task 093's found first);
//   15. A's plan taken out (the potions' recipes and the bank's potions out: no hunter, no stock's plan), the reference read and none →
//       a bid ×4 at 1,500, "(no trade of 7 days, no ask: the stage's most) … — no source of ours"; unread → none yet;
//   16. another's bid at 19 → ours ×4 at 20, never ×100 (the count holds the jewelrycrafting training's 1,600-odd runs out); 2 held → ×2;
//   19. ours ×4 at 1,500 and a reference read later (20, 12 trades) → lowered to 20 once 4 h have passed, standing before;
//   20. the parser: a `count` that is no whole number from 1 is left out and named, the line kept.
// On 75e5e51 14–20 fail (D:/Temp/ammo-093/red-check-bids.txt): no bid at the most, no count, ours stands, no stage purchase, A's moves.
{
  const fz = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-07-1325.json", "utf8")) as { world: World }).world;
  const COLLAR = "hellhound_collar", NEED: M.MarketNeed = { key: `src:${COLLAR}`, code: COLLAR, units: 4, label: "Cultist Cloak for Fifth (its_malefic (cultist_emperor))", fit: 0.17, any: 0.17, via: ["gear:cultist_cloak"] };
  type Q = { bids?: boolean; ref?: MarketRef | null; buys?: MarketOrder[]; nopots?: boolean; held?: number; legs?: boolean; drop?: string[] };
  const at = (q: Q = {}): World => {
    const stages = fz.stages!.map((st) => (!st.name.startsWith("5") ? st : { ...st, ...(q.legs === false ? { buy: Object.fromEntries(Object.entries(st.buy ?? {}).filter(([c]) => c !== "mithril_platelegs")) } : {}), bids: { ...Object.fromEntries(Object.entries(st.bids ?? {}).filter(([c]) => c !== COLLAR)), ...(q.bids === false ? {} : { [COLLAR]: { max: 1500, count: 4 } }) } }));
    const bank = [...(q.nopots ? fz.bank.filter((b) => catalogItem(b.code)?.type !== "utility") : fz.bank.filter((b) => !q.drop?.includes(b.code))), ...(q.held ? [{ code: COLLAR, quantity: q.held }] : [])];
    const refs = { ...fz.market!.refs, ...(q.ref !== undefined ? { [COLLAR]: q.ref } : {}) } as Record<string, MarketRef>;
    let w: World = { ...fz, bank, stages, current: {}, blocked: {}, events: [], stocks: undefined, config: { ...DEFAULTS, ...fz.config, on: { ...DEFAULTS.on, ...fz.config.on }, market: { day: 50_000, piece: 20_000 } } as World["config"], market: { ...fz.market!, refs, buys: q.buys ?? [] } };
    for (let i = 0; i < 2; i++) w = { ...w, stocks: C.stocksOf(w) };
    return w;
  };
  const ours = (price: number, ago: number, q = 4): MarketOrder => ({ id: "ours-c", code: COLLAR, price, quantity: q, account: fz.market!.account ?? "me", at: fz.now - ago * H });
  const c = (w: World, units = 4): M.BidLine | undefined => line(M.bidsOf(w, "Second", [{ ...NEED, units }]), COLLAR);
  { // 17
    // task 136 (B): the bank's 86 Health Potion are no stock's now (the emperor's is its hour of Minor Health) and would win the hellhound
    // for every hero at their chain: none banked, so the hunt is the plan's
    const a = c(at({ ref: null, drop: ["health_potion"] })), b = c(at({ ref: null, drop: ["health_potion"], buys: [ours(1500, 2)] }));
    cases.push(["17. A's plan standing: no bid at the stage's most; ours ×4 at 1,500 taken back — the Hellhound is hunted", !a?.act && a?.price !== 1500 && b?.act === "cancel" && b.cancel === "ours-c" && /taken back: the Hellhound is hunted/.test(b.why), `${said(a)} · ${said(b)}`]);
  }
  { // 18: 75e5e51's steps on this World with the collar off the bids (D:/Temp/ammo-093/red-check-bids.txt)
    const PINS_START: Record<string, string> = { First: "src:cyclops_eye [kit]", Second: "buy:red_cloth [market]", Third: "buy:red_cloth [market]", Fourth: "buy:red_cloth [market]", Fifth: "src:cyclops_eye [kit]" };
    const steps = (w: World): Record<string, string> => Object.fromEntries(w.characters.map((x) => { const s = rank(x.name, w).step; return [x.name, `${s.target} [${s.reason?.rule}]`]; }));
    const w = at({ bids: false, legs: false }), got = steps(w), legs = steps(at({ bids: false }));
    const bought = ["Second", "Third", "Fourth"].every((n) => legs[n] === "buy:mithril_platelegs [market]") && legs.First === PINS_START.First && legs.Fifth === PINS_START.Fifth;
    cases.push(["18. no hellhound_collar in bids: every step as on 75e5e51 (the platelegs' buy out); with it, the workers' purchase", !bidsOf(w, "Second").some((l) => l.code === COLLAR) && Object.entries(PINS_START).every(([n, s]) => got[n] === s) && bought, `${JSON.stringify(got)} · with the buy: ${JSON.stringify(legs)}`]);
  }
  // A's plan taken out: every potion's recipe (for the rest of this process) and the bank's potions
  for (const it of catalog().items.values()) if (it.type === "utility") delete (it as { craft?: unknown }).craft;
  { // 15
    const a = c(at({ ref: null, nopots: true })), b = c(at({ nopots: true }));
    cases.push(["15. A's plan out, no ask, no other bid, the reference read and none: a bid ×4 at 1,500 — no source of ours; unread, none yet", a?.act === "place" && a.units === 4 && a.price === 1500 && /no trade of 7 days, no ask: the stage's most/.test(a.why) && /— no source of ours/.test(a.why) && !b?.act && !!b?.ref,
      `${said(a)} · unread: ${said(b)}`]);
  }
  { // 16
    const x19: MarketOrder = { id: "x19", code: COLLAR, price: 19, quantity: 4, account: "someone" };
    const a = c(at({ ref: null, nopots: true, buys: [x19] })), b = c(at({ ref: null, nopots: true, buys: [x19], held: 2 }), 2), d = c(at({ ref: null, nopots: true, held: 2 }), 2);
    cases.push(["16. another's bid at 19: ours ×4 at 20, never ×100; 2 held: ×2 (at 20; with no price, at 1,500)", a?.act === "place" && a.price === 20 && a.units === 4 && b?.act === "place" && b.units === 2 && b.price === 20 && d?.act === "place" && d.units === 2 && d.price === 1500, `${said(a)} · 2 held: ${said(b)} · ${said(d)}`]);
  }
  { // 19
    const ref: MarketRef = { price: 20, n: 12, from: "trades" }, a = c(at({ ref, nopots: true, buys: [ours(1500, 5)] })), b = c(at({ ref, nopots: true, buys: [ours(1500, 2)] }));
    cases.push(["19. ours ×4 at 1,500, a reference of 20 read later: lowered to 20 (×4) after 4 h, standing before", a?.act === "raise" && a.price === 20 && a.units === 4 && a.cancel === "ours-c" && /lowered from 1,500/.test(a.why) && !b?.act && /lowered at most once in 4 h/.test(b?.why ?? ""), `${said(a)} · 2 h after: ${said(b)}`]);
  }
  { // 20
    const p = parseStages(JSON.stringify({ stages: [{ name: "s", fighters: 50, bids: { [COLLAR]: { max: 1500, count: 2.5 }, [SKIN]: { max: 200, count: 0 } } }] }));
    cases.push(["20. the parser: a count that is no whole number from 1 left out and named, the line kept", p.stages[0].bids?.[COLLAR]?.max === 1500 && p.stages[0].bids?.[COLLAR]?.count == null && p.unknown.includes(`s: bids.${COLLAR}.count (not a count)`) && p.unknown.includes(`s: bids.${SKIN}.count (not a count)`), `${JSON.stringify(p.stages[0].bids)} · ${p.unknown.join("; ")}`]);
  }
}

{ // 21 (task 102, E)
  const fe = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-08-1507.json", "utf8")) as { world: World }).world;
  const at = (lv: number | undefined, bids: Record<string, { max: number }>, gear50 = false, f = fe): World => ({
    ...f, blocked: {}, characters: f.characters.map((c) => (c.name === "Second" && lv ? { ...c, weaponcrafting_level: lv, weaponcrafting_xp: 0 } : c.name === "Third" ? (gear50 ? { ...c, gearcrafting_level: 50, gearcrafting_xp: 0 } : lv ? { ...c, gearcrafting_level: lv, gearcrafting_xp: 0 } : c) : c)),
    stages: f.stages!.map((s) => (s.name.startsWith("5") ? { ...s, bids } : s)), config: { ...DEFAULTS, ...f.config, on: { ...DEFAULTS.on, ...f.config.on } } as World["config"],
  } as World);
  const runsOf = (l?: M.BidLine): number | undefined => (l ? Number(/(\d+) runs to the gate/.exec(l.for)?.[1] ?? NaN) : undefined);
  const need = (await import("../src/catalog/atlas")).atlas()!.xpNeeded, { craftXpOf } = await import("../src/plan/planner/xp"), { craftWisdom } = await import("../src/plan/planner/reach");
  const ws = at(undefined, { [SKIN]: { max: 200 } }, true), w = at(undefined, { [HORN]: { max: 700 } }), s = line(M.bidsOf(ws, "Second"), SKIN), h = line(M.bidsOf(w, "Second"), HORN);
  const h40 = (who: string, lane: "weaponcrafting" | "gearcrafting", recipe: string): number => { const c = w.characters.find((x) => x.name === who)! as unknown as Record<string, number>; return Math.ceil((need[40] - c[`${lane}_xp`]) / craftXpOf(recipe, 40, craftWisdom(w.characters.find((x) => x.name === who)!, w, lane)) - 1e-9); };
  const staff = h40("Second", "weaponcrafting", "elderwood_staff"), mask = h40("Third", "gearcrafting", "gold_mask");
  const s41 = line(M.bidsOf(at(41, { [SKIN]: { max: 200 } }, true), "Second"), SKIN), h41 = line(M.bidsOf(at(41, { [HORN]: { max: 700 } }), "Second"), HORN);
  const lv = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-12-1918.json", "utf8")) as { world: World }).world, wl = { ...lv, blocked: {}, config: { ...DEFAULTS, ...lv.config, on: { ...DEFAULTS.on, ...lv.config.on } } } as World;
  const collar = M.bidsOf(wl, M.buyer(wl, wl.characters.map((c) => c.name))!.name).map((l) => `${l.code} ${l.act ?? "-"} ×${l.units}: ${l.why}`).join(" | ");
  const COLLAR_START = "hellhound_collar - ×0: Hellhound Collar: the need has closed — 73 held of the stage's count 4"; // c747652's
  cases.push(["21. (E) the Elderwood Staff and the Gold Mask give no XP from 41: their runs are level 40's alone; at 41 none counted; stage 5's bids as they stand: as on c747652",
    /Elderwood Staff/.test(s?.for ?? "") && runsOf(s) === staff && /Gold Mask/.test(h?.for ?? "") && runsOf(h) === mask && !/Elderwood Staff|Gold Mask/.test(`${s41?.for} ${h41?.for}`) && collar === COLLAR_START,
    `40: ${s?.for} (level 40: ${staff}) · ${h?.for} (level 40: ${mask}) · at 41: ${s41?.for} · ${h41?.for} · the live lists: ${collar}`]);
}

let bad = 0;
for (const [name, ok, detail] of cases) {
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "FAIL"} ${name}\n     ${detail}`);
}
console.log(`\n${cases.length - bad} of ${cases.length} hold`);
process.exit(bad ? 1 : 0);
