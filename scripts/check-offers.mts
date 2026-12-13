// Task 100: sell orders for the codes the stage offers, on the live World of 13:45 UTC on 12-09 (scripts/fixtures/world-2026-12-09-1345.json:
// 50 Iron Bars, 29 Steel Bars and 37 Gold Bars banked, 135,327 gold, nothing of ours on the book; the book of 12-09 — the newest replay of
// logs/market/2026-12-09.jsonl: the lowest asks Iron 242 ×37, Steel 248 ×63, Gold 238 ×8, no buy order for any of them) with a scratch
// `offers` { iron_bar ≥ 200, steel_bar ≥ 180, gold_bar ≥ 150 } on stage 5, the references 249 (iron), 199 (steel), 13 (gold), nothing running:
//   1. one sell order a bar: Iron ×50 at 241 (one under the ask 242), Steel ×29 at 199 (the reference), Gold ×37 at 150 (the reference 13
//      is under the min) — the nearest free worker's step `offer:iron_bar`, rule `market`, compiled to [deposit-all, ge-sell, deposit-all];
//   2. another's buy order for iron at 210 ×30: 30 sold into it first, 20 offered; one at 190: none sold into it;
//   3. ours standing for iron: no second order; ten of ours standing: none placed;
//   4. a need asking iron: not offered, the line says why (and through rank: Fourth at jewelrycrafting 32, its training asks the gold
//      bars); `keep` 10: 40 offered;
//   5. no `offers`: every step as on e3ee883; a bad line named and left out, the others kept;
//   6. a 433 within 6 h (market.sellHold): none offered for the code, the why says until when, the next bar the step;
//   7. one offer step at a time in the fleet, at most one an hour;
//   8. task 102 (D), the iron's trades 230–260: ours ×50 at 240 placed 49 h ago, no unit sold — taken back and offered with the 50 banked:
//      ×100 at 216 (today's rule gives 241, above ours: 10% under), compiled [deposit-all, the take-back, deposit-all, ge-sell];
//      ours at its min 200, stale — stands, its line says so; one 47 h old, one 60 h old with a sale 20 h ago — left alone; the tax:
//      none to place or take back (OFFER_TAX 0, the spec and the public docs), a 3% tax eats a cut of 5 under 240, not one of 24.
// The runner's side — the `not offered` record and no strike, a sale seen at the poll, its gold claimed and banked — is the scenarios'
// (market-offer, market-offer-fill, market-offer-refused). On e3ee883 (098) every case but 5 fails: nothing is offered.
// npm run check -- check-offers
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import * as M from "../src/plan/planner/market";
import { rank } from "../src/plan/planner/decide";
import { itemsOf } from "../src/plan/planner/compile";
import { parseStages } from "../src/plan/planner/stage";
import type { MarketOrder, MarketRef, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-09-1345.json", "utf8")) as { world: World }).world;
const IRON = "iron_bar", STEEL = "steel_bar", GOLD = "gold_bar", ME = fx.market!.account ?? "me", H = 3.6e6;
const OFFERS = { [IRON]: { min: 200 }, [STEEL]: { min: 180 }, [GOLD]: { min: 150 } };
const trades = (price: number, n: number): MarketRef => ({ price, n, from: "trades" });
const REFS = { [IRON]: trades(249, 161), [STEEL]: trades(199, 27), [GOLD]: trades(13, 565) };
type O = { offers?: Record<string, { min: number; keep?: number }> | false; buys?: MarketOrder[]; ours?: MarketOrder[]; bank?: Record<string, number>; sellHold?: Record<string, number>; offeredAt?: number; current?: World["current"]; jc?: number };
const worldOf = (o: O = {}): World => {
  const bank = fx.bank.filter((b) => !(b.code in (o.bank ?? {}))).concat(Object.entries(o.bank ?? {}).filter(([, n]) => n > 0).map(([code, quantity]) => ({ code, quantity })));
  const characters = o.jc ? fx.characters.map((c) => (c.name === "Fourth" ? { ...c, jewelrycrafting_level: o.jc!, jewelrycrafting_xp: 0 } : c)) : fx.characters;
  return {
    ...fx, bank, characters, current: o.current ?? {}, blocked: {},
    stages: fx.stages!.map((s) => (s.name.startsWith("5") && o.offers !== false ? { ...s, offers: o.offers ?? OFFERS } : s)),
    config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"],
    market: { ...fx.market!, orders: [...fx.market!.orders, ...(o.ours ?? [])], refs: { ...fx.market!.refs, ...REFS }, buys: [...(fx.market!.buys ?? []), ...(o.buys ?? [])], ...(o.sellHold ? { sellHold: o.sellHold } : {}), ...(o.offeredAt != null ? { offeredAt: o.offeredAt } : {}) },
  } as World;
};
const offersOf = (w: World, n: string, asked?: Map<string, number>): M.OfferLine[] => ((M as Record<string, unknown>).offersOf as typeof M.offersOf | undefined)?.(w, n, asked) ?? []; // e3ee883 has none
const who = (w: World): string => M.buyer(w, w.characters.map((c) => c.name))?.name ?? "Third";
const line = (ls: M.OfferLine[], code: string): M.OfferLine | undefined => ls.find((l) => l.code === code);
const said = (l?: M.OfferLine): string => (l ? `${l.act ? "act" : "-"} ×${l.units} (fill ${l.fill}) at ${l.price}: ${l.why}` : "no line");
const ours = (code: string, q: number, price: number, id = `ours-${code}`): MarketOrder => ({ id, code, price, quantity: q, account: ME });
const cases: [string, boolean, string][] = [];

{ // 1
  const w = worldOf(), n = who(w), ls = offersOf(w, n), [i, s, g] = [IRON, STEEL, GOLD].map((c) => line(ls, c)), step = rank(n, w).step;
  const items = step.target === `offer:${IRON}` ? itemsOf(step, w.characters.find((c) => c.name === n)!).map((x) => (x.kind === "ge-sell" ? `ge-sell ${x.quantity} ≥${x.min} at ${x.price} (ref ${x.ref})` : x.kind)).join(", ") : "";
  const ok = !!i?.act && i.units === 50 && !i.fill && i.price === 241 && !!s?.act && s.units === 29 && s.price === 199 && !!g?.act && g.units === 37 && g.price === 150 && /under the listed min/.test(g.why)
    && step.target === `offer:${IRON}` && step.reason?.rule === "market" && step.units === 50 && items === "deposit-all, ge-sell 50 ≥200 at 241 (ref 249), deposit-all";
  cases.push(["1. one sell order a bar: Iron ×50 at 241, Steel ×29 at 199, Gold ×37 at 150; the nearest free worker's step offer:iron_bar", ok, `${n}: ${said(i)} · ${said(s)} · ${said(g)} · step ${step.target} [${step.reason?.rule}] ×${step.units}: ${items}`]);
}
{ // 2
  const at = (price: number): M.OfferLine | undefined => { const w = worldOf({ buys: [{ id: "b210", code: IRON, price, quantity: 30, account: "someone" }] }); return line(offersOf(w, who(w)), IRON); };
  const a = at(210), b = at(190);
  cases.push(["2. another's buy order for iron at 210 ×30: 30 sold into it first, 20 offered at 241; at 190: none sold into it", !!a?.act && a.units === 50 && a.fill === 30 && a.price === 241 && /30 into another's buy order at 210/.test(a.why) && !!b?.act && b.fill === 0 && b.units === 50, `210: ${said(a)} · 190: ${said(b)}`]);
}
{ // 3
  const w1 = worldOf({ ours: [ours(IRON, 30, 241)], bank: { [IRON]: 20 } }), a = line(offersOf(w1, who(w1)), IRON);
  const ten = Array.from({ length: 10 }, (_, k) => ours("copper_bar", 1, 50 + k, `ten-${k}`)), w2 = worldOf({ ours: ten }), ls2 = offersOf(w2, who(w2));
  cases.push(["3. ours standing for iron (×30 at 241, 20 more banked): no second order; ten of ours standing: none placed", !a?.act && /ours ×30 at 241 stands — no second order/.test(a?.why ?? "") && ls2.length === 3 && ls2.every((l) => !l.act && /10 of ours stand, 10 at most/.test(l.why)), `${said(a)} · ten: ${ls2.map(said).join(" · ")}`]);
}
{ // 4
  const w = worldOf(), a = line(offersOf(w, who(w), new Map([[IRON, 20]])), IRON);
  const wj = worldOf({ jc: 32 }), g = line(rank(who(wj), wj).sales ?? [], GOLD);
  const wk = worldOf({ offers: { ...OFFERS, [IRON]: { min: 200, keep: 10 } } }), k = line(offersOf(wk, who(wk)), IRON);
  cases.push(["4. a need asking 20 iron: not offered, the line says why; Fourth at jewelrycrafting 32: its training asks the gold bars, none offered; keep 10: 40 offered", !a?.act && a?.why === "Iron Bar: not offered — a need asks 20" && !g?.act && /^Gold bar: not offered — a need asks \d+/.test(g?.why ?? "") && !!k?.act && k.units === 40, `${said(a)} · jc 32: ${said(g)} · keep 10: ${said(k)}`]);
}
{ // 5: e3ee883's steps on this World, nothing blocked (D:/Temp/ammo-100/red-check-offers.txt)
  // task 107 (B): Second's and Fourth's fallbacks are their lone fights now (check-free-hours)
  const AS_098: Record<string, string> = { First: "src:dark_essence [train-kill]", Second: "lvl:combat:40 [lone]", Third: "mat:maple_syrup [cook]", Fourth: "lvl:combat:38 [lone]", Fifth: "src:dark_essence [train-kill]" };
  const w = worldOf({ offers: false }), got = Object.fromEntries(w.characters.map((c) => { const s = rank(c.name, w).step; return [c.name, `${s.target} [${s.reason?.rule}]`]; }));
  const p = parseStages(JSON.stringify({ stages: [{ name: "s", fighters: 50, offers: { [IRON]: { min: 200 }, nothing_bar: { min: 5 }, [STEEL]: { min: 0 }, [GOLD]: { min: 150, keep: -1 }, copper_bar: { min: 2.5 } } }] }));
  const bad = ["s: offers.nothing_bar (not a code)", `s: offers.${STEEL} (not a price)`, `s: offers.${GOLD} (\`keep\` not a count)`, "s: offers.copper_bar (not a price)"];
  cases.push(["5. no `offers`: no line, every step as on e3ee883; a bad line named and left out, the others kept", !offersOf(w, "Third").length && JSON.stringify(got) === JSON.stringify(AS_098) && JSON.stringify(p.stages[0].offers) === JSON.stringify({ [IRON]: { min: 200 } }) && bad.every((b) => p.unknown.includes(b)), `${JSON.stringify(got)} · ${JSON.stringify(p.stages[0].offers)} · ${p.unknown.join("; ")}`]);
}
{ // 6
  const w = worldOf({ sellHold: { [IRON]: fx.now + 5 * H } }), n = who(w), ls = offersOf(w, n), a = line(ls, IRON), step = rank(n, w).step;
  cases.push(["6. a 433 within 6 h: none offered for iron, the why says until when; the steel bars the step", !a?.act && /the exchange refused an offer; none until \d\d:\d\dZ/.test(a?.why ?? "") && step.target === `offer:${STEEL}`, `${said(a)} · step ${step.target}`]);
}
{ // 7
  const w1 = worldOf({ offeredAt: fx.now - 0.5 * H }), a = line(offersOf(w1, who(w1)), IRON), s1 = rank(who(w1), w1).step;
  const running = rank("Second", worldOf()).step, w2 = worldOf({ current: { Second: { ...running, key: `offer:${STEEL}@Second#1`, target: `offer:${STEEL}`, character: "Second" } } }), b = line(offersOf(w2, who(w2)), IRON);
  const w3 = worldOf({ offeredAt: fx.now - 1.01 * H }), c = line(offersOf(w3, who(w3)), IRON);
  cases.push(["7. an offer step 30 min ago: none now, the next in half an hour; another's offer step in flight: none; 61 min ago: offered", !a?.act && /one offer step in 1 h — the next at/.test(a?.why ?? "") && !s1.target.startsWith("offer:") && !b?.act && /another's offer step in flight/.test(b?.why ?? "") && !!c?.act, `${said(a)} (step ${s1.target}) · ${said(b)} · ${said(c)}`]);
}

{ // 8 (task 102, D)
  const RANGE = { [IRON]: { ...trades(249, 161), lo: 230, hi: 260 } };
  const at = (o: O & { age: number; price?: number; sold?: number }): World => { const w = worldOf({ ...o, ours: [{ ...ours(IRON, 50, o.price ?? 240), at: fx.now - o.age * H }] }); return { ...w, market: { ...w.market!, refs: { ...w.market!.refs, ...RANGE }, ...(o.sold != null ? { soldAt: { [`ours-${IRON}`]: fx.now - o.sold * H } } : {}) } } as World; };
  const w = at({ age: 49 }), n = who(w), a = line(offersOf(w, n), IRON), step = rank(n, w).step;
  const items = step.target === `offer:${IRON}` ? itemsOf(step, w.characters.find((c) => c.name === n)!).map((x) => (x.kind === "ge-sell" ? (x.cancel && !x.quantity ? `take back ${x.cancel}` : `ge-sell ${x.quantity} ≥${x.min} at ${x.price} under ${x.under}`) : x.kind)).join(", ") : "";
  const m = line(offersOf(at({ age: 49, price: 200 }), n), IRON), y = line(offersOf(at({ age: 47 }), n), IRON), f = line(offersOf(at({ age: 60, sold: 20 }), n), IRON);
  const down = (M as Record<string, unknown>).stepDown as ((p: number | undefined, ours: number, min: number, tax?: number) => number | undefined) | undefined;
  const tax = !!down && down(235, 240, 200) === 235 && down(235, 240, 200, 0.03) === undefined && down(241, 240, 200, 0.03) === 216 && (await import("../src/plan/planner/config") as Record<string, unknown>).OFFER_TAX === 0;
  cases.push(["8. (D) ours 49 h unsold: taken back, ×100 offered at 216; at its min: stands and says so; 47 h, or a sale 20 h ago: left alone; the tax counted",
    !!a?.act && a.units === 100 && a.price === 216 && a.cancel?.id === `ours-${IRON}` && step.target === `offer:${IRON}` && items === `deposit-all, take back ours-${IRON}, deposit-all, ge-sell 100 ≥200 at 216 under 240`
      && !m?.act && /stands — stale at its min 200 since \d\d-\d\d: the trades 230–260/.test(m?.why ?? "") && !y?.act && /stands — no second order/.test(y?.why ?? "") && !f?.act && /stands — no second order/.test(f?.why ?? "") && tax,
    `${said(a)} · ${items} · at the min: ${said(m)} · 47 h: ${said(y)} · a sale 20 h ago: ${said(f)} · tax ${tax}`]);
}

let bad = 0;
for (const [name, ok, detail] of cases) {
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "FAIL"} ${name}\n     ${detail}`);
}
console.log(`\n${cases.length - bad} of ${cases.length} hold`);
process.exit(bad ? 1 : 0);
