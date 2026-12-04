// Task 076: the salmon of the raid's way in is bought to a stock, at the first read that shows it — on the live World of 09:00
// UTC on 12-02 (scripts/fixtures/world-2026-12-02-0900.json: Third fishing 31, no salmon banked; the workers Second, Third,
// Fourth), stage 4 listing the Enchanted Fairy (read) where a case says so; the salmon's reference 5 trades
// at 2 unless a case says otherwise:
//   1. A: 0 salmon, an order of 100 at 2 — 50 bought (rule 0), by the nearest worker that is on and in no party (the walk to the
//      exchange: Fourth 30 s by the mine's way up, Second 40 s, Third 60 s);
//   2. A: an order of 30 — 30 bought; then 30 held, the stock still open: 20 wanted, the line "no sell order stands";
//   3. A: 30 held — nothing; 20 held — 30 wanted;
//   4. A: the fishing holder at 40, or no raid listed — no stock, nothing bought;
//   5. B: an ask over 1.25 × the median, 2 trades, or the bank's gold at the floor — the wanted line says which;
//   6. A: the stock is no step's purchase (Third's decision buys no salmon) and no merchant's sale; the brew from the bank.
//   7. (077, D) the second aura rune wanted: 25,000 banked buys the 50 beside the rune's reservation; 5,000 (the floor, task 084)
//      does not.
// On 21c2871 (075) every case fails. node --import tsx scripts/check-salmon-stock.mts
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { rank } from "../src/plan/planner/decide";
import * as M from "../src/plan/planner/market";
import * as B from "../src/plan/planner/bank";
import type { BankItem } from "../src/types/api";
import type { MarketOrder, MarketRef, Raid, Stage, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-02-0900.json", "utf8")) as { world: World }).world;
const config = { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"];
const read: Record<string, Raid> = { enchanted_fairy: { code: "enchanted_fairy", monster: "pixie", next: Date.parse("2026-12-03T21:00:00Z"), hours: 12, status: "finished_success" } };
const trades = (price: number, n: number): MarketRef => ({ price, n, from: "trades" });
const order = (quantity: number, price = 2): MarketOrder => ({ id: "s0", code: "salmon", price, quantity, account: "Saw249" });
type O = { raid?: boolean; salmon?: number; orders?: MarketOrder[]; ref?: MarketRef; fish40?: boolean; bank?: Record<string, number>; gold?: number };
const FED = { cooked_bass: 3000, healing_aura_rune: 2 }; // the fighters fed, the party's runes held: no cook step, the purse whole
const worldOf = (o: O = {}): World => {
  const stages = fx.stages!.map((s): Stage => (s.name.startsWith("4") ? { ...s, party: { third: "Fourth", ...(o.raid !== false ? { raids: ["enchanted_fairy"] } : {}) } } : s));
  const want = { ...FED, ...o.bank, salmon: o.salmon ?? 0 };
  const bank: BankItem[] = fx.bank.map((b) => ({ ...b, quantity: want[b.code as keyof typeof want] ?? b.quantity })).filter((b) => b.quantity > 0);
  for (const [code, quantity] of Object.entries(want)) if (quantity > 0 && !bank.some((b) => b.code === code)) bank.push({ code, quantity });
  const characters = fx.characters.map((c) => (o.fish40 && c.name === "Third" ? { ...c, fishing_level: 40 } : c));
  return { ...fx, config, stages, bank, characters, bankGold: o.gold ?? fx.bankGold, current: {}, raids: o.raid !== false ? read : undefined, market: { orders: o.orders ?? [order(100)], refs: { salmon: o.ref ?? trades(2, 5) }, spent: 0, account: "someone" } };
};
const ALL = ["First", "Second", "Third", "Fourth", "Fifth"];
type Buy = { held: number; want: number; who?: string; offer?: M.Offer; line?: string } | undefined;
const buy = (w: World, names = ALL, open = false): Buy => (M as unknown as { stockBuy?: (w: World, n: string[], o: boolean) => Buy }).stockBuy?.(w, names, open); // 21c2871 has none
const said = (b: Buy): string => (!b ? "no stock" : `${b.held} held, ${b.want} wanted${b.offer ? `: ${b.who} buys ${b.offer.units} at ${b.offer.ask} (rule ${b.offer.rule})` : ""}${b.line ? ` — "${b.line}"` : ""}`);
const cases: [string, boolean, string][] = [];

{
  const a = buy(worldOf()), b = buy(worldOf(), ["First", "Second", "Third", "Fifth"]);
  cases.push(["1. A: 0 salmon, an order of 100 at 2 — 50 bought by the nearest worker that is on and in no party", a?.want === 50 && a.offer?.rule === 0 && a.offer.units === 50 && a.who === "Fourth" && b?.who === "Second",
    `${said(a)} · Fourth in a party: ${said(b)}`]);
}
{
  const a = buy(worldOf({ orders: [order(30)] })), b = buy(worldOf({ salmon: 30, orders: [] }), ALL, true);
  cases.push(["2. A: an order of 30 — 30 bought; then 30 held, still open: 20 wanted, no sell order", a?.offer?.units === 30 && b?.want === 20 && !b.offer && b.line === "Salmon ×20 wanted: no sell order stands",
    `${said(a)} · then ${said(b)}`]);
}
{
  const a = buy(worldOf({ salmon: 30 })), b = buy(worldOf({ salmon: 20 })), c = buy(worldOf({ salmon: 50 }), ALL, true);
  cases.push(["3. A: 30 held — nothing; 20 held — 30 wanted; 50 held while open — nothing", a?.want === 0 && !a.offer && b?.want === 30 && b.offer?.units === 30 && c?.want === 0,
    `30: ${said(a)} · 20: ${said(b)} · 50 open: ${said(c)}`]);
}
{
  const a = buy(worldOf({ fish40: true })), b = buy(worldOf({ raid: false }));
  cases.push(["4. A: the fishing holder at 40, or no raid listed — nothing", "stockBuy" in M && a === undefined && b === undefined, `fishing 40: ${said(a)} · not listed: ${said(b)}`]);
}
{
  const a = buy(worldOf({ orders: [order(100, 3)] })), b = buy(worldOf({ ref: trades(2, 2) })), c = buy(worldOf({ gold: 5_000 })); // task 084: the floor 5,000
  cases.push(["5. B: an ask over 1.25 × the median, 2 trades, the bank's gold at the floor — the wanted line says which", !a?.offer && /^Salmon ×50 wanted: ask 3 above 1\.25 × 2 \(the median of 5 trades/.test(a?.line ?? "") && !b?.offer && /^Salmon ×50 wanted: the ask 2 — 2 trades in 7 days, no price to hold the ask against/.test(b?.line ?? "")
    && !c?.offer && /^Salmon ×50 wanted: the ask 2 — the bank's gold after it would go under the floor/.test(c?.line ?? ""),
    `ask 3: ${said(a)} · 2 trades: ${said(b)} · 5,000 gold: ${said(c)}`]);
}
{
  const w = worldOf(), r = rank("Third", w), kept = B.soldKept(w, "salmon"), free = B.soldKept(worldOf({ raid: false }), "salmon");
  const brew = rank("Third", worldOf({ salmon: 7, bank: { enchanted_mushroom: 7 } })).step;
  cases.push(["6. A: no step buys the stock's salmon, no merchant sells it; the brew from the bank", r.step.target !== "buy:salmon" && !r.market?.some((x) => x.code === "salmon") && !!kept && !free && brew.target === "mat:enchanted_potion",
    `Third: ${r.step.target} — offers ${r.market?.map((x) => `${x.code} rule ${x.rule}`).join(", ") || "none"} · the sale: ${kept ?? "may sell"} / not listed: ${free ?? "may sell"} · 7 banked: ${brew.target}`]);
}

{
  // task 077 (D): the second aura rune wanted (one held, the stage lists two) keeps its 25,000 aside from every purchase but the
  // stock's — 25,000 banked buys the 50 at 2; at the floor's gold the stock is still refused
  const runes = (gold: number): World => { const w = worldOf({ gold, bank: { healing_aura_rune: 1 } }); return { ...w, stages: w.stages!.map((s) => (s.party ? { ...s, party: { ...s.party, runes: { healing_aura_rune: 2 } } } : s)) }; };
  const a = buy(runes(25_000)), b = buy(runes(5_000));
  cases.push(["7. D: 25,000 banked, the second rune wanted — 50 bought beside its reservation; under the floor — refused", a?.offer?.rule === 0 && a.offer.units === 50 && !b?.offer && /the floor/.test(b?.line ?? ""),
    `25,000: ${said(a)} · 5,000: ${said(b)}`]);
}

let failed = 0;
for (const [name, pass, s] of cases) { console.log(`${pass ? "ok  " : "FAIL"} ${name}: ${s}`); if (!pass) failed++; }
console.log(failed ? `check-salmon-stock: ${failed} of ${cases.length} failed` : `check-salmon-stock: ${cases.length} cases ok`);
process.exit(failed ? 1 : 0);
