// Task 096: a day's gold (A) and the fallback that pays no fare (B) — on the live World of 12-08 09:49 UTC
// (scripts/fixtures/world-2026-12-08-0949.json: 31,100 gold, the bank full, the four master_ still on stage 5's list, Second and
// Fourth on the island with 1,000 gold in their pockets), nothing running, and the bids' World of 12-06 (world-2026-12-06-1027.json):
// A. config.goldDay 20,000 —
//   1. the day's sum 19,000: Fourth's island bag (a 2,000 round trip, its step with no ceiling) is no candidate, and the line
//      says why ("the day's gold: 19,000 of 20,000 spent — not taken: ach:master_miner:0 (2,000 gold)");
//   2. the same sum: a 500 purchase is bought; a larger batch is cut to the 1,000 left; a piece at 1,500 waits, naming the day;
//   3. the sum 20,000: no gold step at all — nothing bought, no fare — and the free work is the step a bank at its floor gives;
//   4. goldDay 0, the day's sum whatever it is: every character's step and line as with no sum at all;
//   5. the count (lib/goldday.ts): a bid's lock the day it is locked, a same-day cancel gives it back, its fill is not counted
//      again; a fare, a purchase, a merchant's (a rune) count; the raid's entries and kit and an expansion (095 F) are apart;
//   6. a bid: 100 skins at 158 with 10,000 left are 63; with nothing left the line names the day;
//   7. task 095 (F): an expansion stands outside the day's gold — the ceiling reached and the cap 224,000: bought with 229,000
//      banked, the day's own sum unmoved; with 100,000 it is due and reserves by name; the cap 120,000: "not due — above its cap";
//      a healing rune that does not pay names no day (one that pays: scenario gold-day-rune);
//   8. the raid at its pull with the ceiling reached — its party, sets, take, way in and kit's purchases read as with goldDay 0,
//      by the potion and (the potions gone, raidGold 60,000) by the fare; a kit's purchase is bought where a plain one waits;
//   9. what the ceiling leaves: the others' gold in flight counted, a raid's step and purchase not; a way back held on the island
//      counted once (its tolled step in flight not twice);
//  10. the runtime's sum (state/market.ts dayGold) from the day's journal after a restart in the middle of the day, a record
//      written after it added, and none at 00:00 UTC; another day's sum bounds nothing (stock.ts dayLeft).
// B. the fallback pays no fare — with gold priced at next to nothing (goldPerHour 1,000,000: at 300 the fare's hours alone keep the
//    fallback off the island on this World since 094; the rule must not lean on a price) —
//  11. Second's fallback node (woodcutting 50) is the maples, not the island's palms; the palms for an objective are a candidate
//      with their 2,000;
//  12. the four master_ off stage 5's list (the working tree's stage.json): no step of any character pays a fare;
//  13. Fourth on the island with its way back held, the master_ off: its step is taken as at its bank, no toll, the walk back in
//      its hours — with the day's ceiling reached too;
//  14. a capped fighter's standing task whose monster is behind a fare (the first such monster First is admitted to): cancelled
//      for a bank coin, never a fare; with no coin in the bank it is no candidate; the coins a bill asks keep the fare.
// On 833fa9e every case but 4 fails or cannot run (13 of 14: D:/Temp/ammo-096/red-check-goldday.txt). npm run check -- check-goldday
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { catalog, loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { fileSinks, journal } from "../src/lib/journal";
import { DEFAULTS } from "../src/plan/planner/config";
import * as D from "../src/plan/planner/decide";
import * as B from "../src/plan/planner/bank";
import * as C from "../src/plan/planner/consumables";
import * as M from "../src/plan/planner/market";
import * as P from "../src/plan/planner/party";
import * as R from "../src/plan/planner/reach";
import * as S from "../src/plan/planner/stock";
import { pickNode } from "../src/plan/planner/pick";
import type { MarketNeed, Offer } from "../src/plan/planner/market";
import type { Character } from "../src/types/api";
import type { MarketOrder, MarketRef, Step, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();
const { rank } = D;
// the start's commit has none of these: a case that needs one fails there with "not built"
const refused = (D as Record<string, unknown>).refused as typeof D.refused | undefined;
const dayLeft = (S as Record<string, unknown>).dayLeft as typeof S.dayLeft | undefined;
const G = await import("../src/lib/goldday").catch(() => undefined);
const SM = await import("../src/state/market") as unknown as { dayGold?: (now: number) => { day: string; own: number; raid: number; by: Record<string, number> } };

const readBids = await readFile("scripts/fixtures/world-2026-12-06-1027.json", "utf8");
const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-08-0949.json", "utf8")) as { world: World }).world;
const GPH = 1_000_000;
const HOME = { x: 4, y: 1, layer: "overworld" }, ROCKS = { x: -5, y: 18, layer: "underground" }, CAP = 20_000;
const DAY = new Date(fx.now).toISOString().slice(0, 10);
type At = { x: number; y: number; layer: string; empty?: boolean; gold?: number };
type O = { cap?: number; spent?: number; gold?: number; at?: Record<string, At>; masters?: boolean; bank?: Record<string, number>; now?: number; raidGold?: number; current?: World["current"]; slots?: number; next?: number; xcap?: number; norune?: boolean; market?: World["market"]; gph?: number };
/** The fixture, nothing running, the workers at the city's bank with empty bags (unless `at`): `cap` config.goldDay and `spent` the
 *  day's sum; `masters` false: the four master_ off stage 5's list; the stocks of two passes. */
const worldOf = (o: O = {}): World => {
  const at: Record<string, At> = { Second: { ...HOME, empty: true }, Fourth: { ...HOME, empty: true }, ...o.at };
  const characters = fx.characters.map((c) => { const a = at[c.name]; return { ...c, ...(a ? { x: a.x, y: a.y, layer: a.layer, ...(a.gold != null ? { gold: a.gold } : {}), ...(a.empty ? { inventory: c.inventory.map((s) => ({ ...s, code: "", quantity: 0 })) } : {}) } : {}), ...(o.norune ? { rune_slot: "" } : {}) } as Character; });
  const bank = fx.bank.filter((b) => !(b.code in (o.bank ?? {})));
  for (const [code, quantity] of Object.entries(o.bank ?? {})) if (quantity > 0) bank.push({ code, quantity });
  const now = o.now ?? fx.now;
  let w: World = { ...fx, now, characters, bank, bankGold: o.gold ?? fx.bankGold, current: o.current ?? {}, blocked: {}, events: [], stocks: undefined, ...(o.slots ? { bankSlots: o.slots } : {}), ...(o.next ? { nextExpansion: o.next } : {}), ...(o.market ? { market: o.market } : {}),
    stages: fx.stages!.map((s) => (s.name.startsWith("5") && o.masters === false ? { ...s, achievements: s.achievements!.filter((a) => !a.startsWith("master_")) } : s)),
    config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on }, ...(o.cap != null ? { goldDay: o.cap } : {}), ...(o.raidGold != null ? { raidGold: o.raidGold } : {}), ...(o.gph ? { goldPerHour: o.gph } : {}), ...(o.xcap ? { expansionCap: o.xcap } : {}) } as World["config"],
    ...(o.spent != null ? { spentDay: { day: new Date(now).toISOString().slice(0, 10), gold: o.spent } } : {}) } as World;
  for (let i = 0; i < 2; i++) w = { ...w, stocks: C.stocksOf(w) };
  return w;
};
const said = (s: Step): string => `${s.character} [${s.reason?.rule}] ${s.target} ${s.hours.toFixed(2)} h${s.toll ? ` toll ${s.toll.gold}` : ""}${s.withdraw?.gold ? ` gold ${s.withdraw.gold}` : ""}`;
const cases: [string, boolean, string][] = [];
const built = (name: string, f: () => [boolean, string]): void => { try { const [ok, d] = f(); cases.push([name, ok, d]); } catch (e) { cases.push([name, false, `not built: ${(e as Error).message.slice(0, 160)}`]); } };
const trades = (price: number): MarketRef => ({ price, n: 18, from: "trades" });
const exchange = (orders: [string, number, number][]): World["market"] => ({ orders: orders.map(([code, price, quantity], i) => ({ id: `o${i}:${code}`, code, price, quantity, account: "someone" })), refs: Object.fromEntries(orders.map(([c, p]) => [c, trades(p)])), spent: 0, account: fx.characters[0].account ?? "me" });
const SKIN: MarketNeed = { key: "gear:made_up", code: "lizard_skin", units: 25, label: "a piece nobody of ours makes", fit: 0.1, any: 0.1, bought: true };
const offer = (w: World, n: MarketNeed = SKIN): Offer | undefined => M.marketOffers(w, "Fourth", [n])[0];
const line = (o?: Offer): string => (o ? `rule ${o.rule}, ×${o.units} for ${o.gold}: ${o.why.slice(0, 150)}` : "no line");

// ── A ──
built("1. A: the sum 19,000 of 20,000 — the island's bag (2,000) is no candidate, and the line says why", () => {
  const free = rank("Fourth", worldOf()).step, w = worldOf({ cap: CAP, spent: 19_000 }), s = rank("Fourth", w).step, no = refused!(s, w);
  return [free.target === "ach:master_miner:0" && free.toll?.gold === 2000 && !s.toll && !s.withdraw?.gold && /^the day's gold: 19,000 of 20,000 spent — not taken: ach:master_miner:0 \(2,000 gold\)$/.test(no ?? ""),
    `no ceiling: ${said(free)}\n     19,000 spent: ${said(s)} — ${no}`];
});
built("2. A: the same sum — a 500 purchase is one, a batch is cut to the 1,000 left, a 1,500 piece waits and names the day", () => {
  const at = (ask: number) => offer(worldOf({ cap: CAP, spent: 19_000, market: exchange([["lizard_skin", ask, 25]]) }));
  const a = at(20), b = at(100), c = at(1500);
  return [a?.rule === 0 && a.gold === 500 && b?.rule === 0 && b.gold === 1000 && c?.rule === 4 && /the day's gold: 19,000 of 20,000 spent/.test(c.why), `at 20: ${line(a)}\n     at 100: ${line(b)}\n     at 1,500: ${line(c)}`];
});
built("3. A: the sum 20,000 — no gold step at all; the free work is the step a bank at its floor gives", () => {
  const w = worldOf({ cap: CAP, spent: 20_000, market: exchange([["lizard_skin", 20, 25]]) }), floor = worldOf({ gold: 5000, market: exchange([["lizard_skin", 20, 25]]) });
  const names = fx.characters.map((c) => c.name), steps = names.map((n) => rank(n, w).step), base = names.map((n) => rank(n, floor).step), o = offer(w);
  const ok = steps.every((s, i) => !s.toll?.gold && !s.withdraw?.gold && s.target === base[i].target) && o?.rule === 4 && /the day's gold: 20,000 of 20,000 spent/.test(o.why) && dayLeft!(w) === 0 && S.available("gold", w, "Fourth") === 0;
  return [ok, `${steps.map(said).join(" · ")}\n     the purchase: ${line(o)}`];
});
built("4. A: goldDay 0 — every step and line as with no sum at all", () => {
  const a = worldOf(), b = worldOf({ cap: 0, spent: 19_999 }), names = fx.characters.map((c) => c.name);
  const sa = names.map((n) => rank(n, a).step), sb = names.map((n) => rank(n, b).step);
  return [sa.every((s, i) => s.key === sb[i].key && s.why === sb[i].why && s.hours === sb[i].hours && JSON.stringify(s.withdraw) === JSON.stringify(sb[i].withdraw)) && (!refused || refused(sb[3], b) === undefined), sa.map(said).join(" · ")];
});
built("5. A: the count — a bid's lock its day, a same-day cancel back, a fill not again; a fare, a purchase, a rune; the raid's and an expansion's apart", () => {
  const sp = (what: string, q: number, x: Record<string, unknown> = {}) => ({ k: "spend", what, code: "gold", q, ...x });
  const recs = [
    sp("fare", 1000, { for: "pl:ach:master_miner:0@Fourth#1" }), sp("fare", 1000, { for: "pl:fallback:mining@Fourth#1" }),
    sp("market", 4375, { item: "lizard_skin", for: "pl:buy:lizard_skin@Second#1" }), sp("gold", 25_000, { item: "healing_rune" }), sp("expansion", 7000),
    { k: "market", what: "bid", gold: 15_700, code: "lizard_skin" }, { k: "market", what: "bid", gold: 6000, code: "hellhound_collar" }, { k: "market", what: "cancelled", gold: 15_700, same: true },
    { k: "market", what: "cancelled", gold: 9000 }, sp("market", 2669, { bid: true, item: "lizard_skin" }), { k: "spend", what: "coins", code: "tasks_coin", q: 24 },
    sp("fare", 5000, { for: "pl:raid:enchanted_fairy@First#1" }), sp("market", 300, { for: "pl:int:merchant:kit-egg12" }), sp("market", 100, { for: "pl:int:merchant:salmon0" }), sp("market", 900, { for: "pl:buy:jasper_crystal@Fourth#1", raid: true }),
  ];
  const d = G!.goldOfDay(recs), text = G!.goldLine(CAP, d);
  return [d.own === 2000 + 4375 + 25_000 + 6000 && d.raid === 6300 && d.by.fare === 2000 && d.by.market === 10_375 && d.by.gold === 25_000 && d.expansion === 7000 && d.by.expansion == null
    && text === "the day's gold: 37,375 of 20,000 — fares 2,000, the exchange 10,375, merchants 25,000; the raid 6,300; an expansion 7,000", `${JSON.stringify(d)}\n     ${text}`];
});
built("6. A: a bid — 100 skins at 158 are 63 with 10,000 left; nothing left, the line names the day", () => {
  const b6 = JSON.parse(readBids) as { world: World }, f = b6.world, ME = f.characters[0].account ?? "me";
  const book: MarketOrder[] = [{ id: "b1", code: "lizard_skin", price: 157, quantity: 14, account: "someone" }];
  const w = (spent?: number): World => ({ ...f, current: {}, blocked: {}, stages: f.stages!.map((s) => (s.name.startsWith("5") ? { ...s, bids: { lizard_skin: { max: 200 } } } : s)),
    config: { ...DEFAULTS, ...f.config, on: { ...DEFAULTS.on, ...f.config.on }, market: { day: 50_000, piece: 20_000 }, ...(spent != null ? { goldDay: CAP } : {}) } as World["config"],
    market: { orders: [], refs: {}, spent: 0, account: ME, buys: book }, ...(spent != null ? { spentDay: { day: new Date(f.now).toISOString().slice(0, 10), gold: spent } } : {}) });
  const who = M.buyer(w(), f.characters.map((c) => c.name))!.name, of = (x: World) => M.bidsOf(x, who).find((l) => l.code === "lizard_skin");
  const a = of(w()), b = of(w(10_000)), c = of(w(20_000)), t = (l?: M.BidLine): string => (l ? `${l.act ?? "-"} ×${l.units} at ${l.price}: ${l.why.slice(0, 110)}` : "no line");
  return [a?.act === "place" && a.units === 100 && b?.act === "place" && b.units === 63 && b.price === 158 && !c?.act && /the day's gold: 20,000 of 20,000 spent/.test(c?.why ?? ""), `no ceiling: ${t(a)}\n     10,000 left: ${t(b)}\n     none left: ${t(c)}`];
});
built("7. A, 095 F: an expansion stands outside the day's gold — bought with the ceiling reached, due and reserving by name short of gold, not due above its cap; a rune that does not pay names no day", () => {
  // the fixture's bank: 170 of 170 slots, nothing left to tidy, the next expansion 224,000
  const x = (gold: number, xcap: number): World => worldOf({ cap: CAP, spent: CAP, gold, xcap });
  const rich = x(229_000, 224_000), poor = x(100_000, 224_000), low = x(229_000, 120_000);
  const e0 = B.expansionOk(rich), e1 = B.expansionOk(poor), d1 = B.expansionDue(poor), res = P.reservesOf(poor).find((r) => r.gold === 224_000), e2 = B.expansionOk(low), d2 = B.expansionDue(low);
  const sp = (what: string, q: number) => ({ k: "spend", what, code: "gold", q }), before = G!.goldOfDay([sp("fare", 2000)]), after = G!.goldOfDay([sp("fare", 2000), sp("expansion", 224_000)]);
  const price = C.runeOffer()!.price, r = (cap: number, spent: number) => C.runePays(worldOf({ cap, spent, gold: 200_000, norune: true }), "Third");
  const eok = e0.ok && !e1.ok && /under the floor/.test(e1.why ?? "") && d1.gold === 224_000 && /^due: /.test(d1.why) && !!res && !e2.ok && /above the cap of 120,000/.test(e2.why ?? "") && d2.gold === 0 && /^not due — above its cap of 120,000$/.test(d2.why) && after.own === before.own && after.expansion === 224_000;
  const r0 = r(0, 0), r1 = r(price + 5000, 0), r2 = r(price + 5000, 6000);
  return [eok && [r0, r1, r2].every((r) => !r.pays && !/day's gold/.test(r.why)) && r0.why === r2.why,
    `the day's 20,000 spent, the cap 224,000: 229,000 banked — ${e0.ok ? "bought" : e0.why}; 100,000 — ${e1.why}; ${d1.why}; reserved: ${res?.name ?? "nothing"} · the cap 120,000: ${d2.why}\n     the day's own sum with it bought: ${before.own} → ${after.own}, an expansion ${after.expansion}\n     rune ${price}: no ceiling ${r0.pays ? "pays" : r0.why.slice(0, 60)} · room ${r1.pays ? "pays" : r1.why.slice(0, 60)} · 6,000 spent: ${r2.why}`];
});
built("8. A: the raid at its pull, the ceiling reached — party, sets, take, way in and the kit's purchases as with goldDay 0", () => {
  const pull = fx.raids!.enchanted_fairy.next - 5 * 60_000, names = fx.characters.map((c) => c.name);
  const read = (o: O) => { const w = worldOf({ ...o, now: pull }); return JSON.stringify([P.raidChoice(w, "First"), P.raidChoice(w, "Fifth"), M.kitBuy(w, names), M.stockBuy(w, names), rank("First", w).step, rank("Fifth", w).step]); };
  const a = read({}), b = read({ cap: CAP, spent: CAP }), fa = read({ bank: { enchanted_potion: 0 }, raidGold: 60_000, gold: 80_000 }), fb = read({ bank: { enchanted_potion: 0 }, raidGold: 60_000, gold: 80_000, cap: CAP, spent: CAP });
  const pc = JSON.parse(a)[0] as P.PartyChoice | null, pf = JSON.parse(fa)[0] as P.PartyChoice | null;
  const mk = exchange([["lizard_skin", 20, 25]]), w = worldOf({ cap: CAP, spent: CAP, market: mk });
  const kit = offer(w, { ...SKIN, key: "kit:lizard_skin", kit: true, via: ["offer:kit:enchanted_fairy:snakeskin_armor"] }), plain = offer(w);
  return [a === b && fa === fb && !!pc && pc.target === "raid:enchanted_fairy" && !pc.waits && !!pf && pf.members.every((m) => m.toll?.gold === 5000) && !pf.waits && kit?.rule === 0 && kit.raid === true && plain?.rule === 4,
    `by the potion: ${pc ? `${pc.members.map((m) => m.name).join(", ")}, ${pc.kills} fights${pc.waits ? `, waits: ${pc.waits}` : ""}` : "no party"} — ${a === b ? "the same" : "DIFFERS"} with the ceiling reached\n     by the fare: ${pf ? `${pf.members.map((m) => `${m.name} ${m.toll?.gold}`).join(", ")}${pf.waits ? `, waits: ${pf.waits}` : ""}` : "no party"} — ${fa === fb ? "the same" : "DIFFERS"}\n     the kit's purchase: ${line(kit)} · a plain one: ${line(plain)}`];
});
built("9. A: what the ceiling leaves — the others' gold in flight, not a raid's; a way back held counted once", () => {
  const st = (o: Partial<Step>): Step => ({ key: "x", target: "x", character: "x", as: "supply", work: { kind: "gather", resource: "adamantite_rocks", drop: "adamantite_ore" }, units: 1, hours: 1, score: 0, why: "", ...o } as Step);
  const toll = { gold: 2000, keys: {}, carried: {}, sec: 0, via: ["overworld:2,16"] };
  const w = worldOf({ cap: CAP, spent: 3000, current: {
    Second: st({ withdraw: { gold: 2000 }, toll }), // at the bank, its trip decided: 2,000 still to leave
    Third: st({ work: { kind: "buy", code: "egg", npc: "grand_exchange", currency: "gold", price: 10, raid: true }, withdraw: { gold: 700 } }), // the raid's: outside
    First: st({ withdraw: { gold: 15_000 }, party: { key: "p", boss: "pixie", leader: "First", avg: 50, p: 1, turns: 1, members: [], raid: { code: "enchanted_fairy", opens: 0, ends: 0 } } }), // the raid's entry: outside
    Fourth: st({ withdraw: { gold: 2000 }, toll }) }, at: { Fourth: { ...ROCKS, gold: 1000 } } }); // on the island, its way in paid (in the 3,000), the way back in its pocket
  const h = R.homed(w), held = h.wayHeld ?? {};
  return [held.Fourth === 1000 && dayLeft!(h, "Fifth") === CAP - 3000 - 2000 - 1000 && dayLeft!(h, "Second") === CAP - 3000 - 1000 && S.available("gold", h, "Fifth") === Math.min(dayLeft!(h, "Fifth"), fx.bankGold - 5000 - 2000 - 700 - 15_000 - 2000),
    `held ${JSON.stringify(held)} · left for Fifth ${dayLeft!(h, "Fifth")} (20,000 − 3,000 spent − Second's 2,000 − Fourth's way back 1,000) · for Second ${dayLeft!(h, "Second")}`];
});
{
  // 10: the runtime's sum from the day's journal — a fresh module's first read is a restart's
  const files = new Map<string, string>(), t0 = Date.parse(`${DAY}T10:00:00Z`), real = Date.now;
  fileSinks({ append: (p, s) => void files.set(p, (files.get(p) ?? "") + s), replace: (p, s) => void files.set(p, String(s)), exists: (p) => files.has(p), read: (p) => files.get(p) }, "logs");
  const rec = (t: string, x: Record<string, unknown>): string => JSON.stringify({ t: `${DAY}T${t}Z`, run: "a", ...x }) + "\n";
  files.set(`logs/journal/${DAY}.jsonl`, rec("00:10:00", { k: "boot" }) + rec("00:10:52", { k: "spend", what: "fare", code: "gold", q: 1000, for: "pl:ach:master_miner:0@Fourth#5" }) + rec("00:32:11", { k: "market", what: "bid", gold: 15_700 })
    + rec("01:00:00", { k: "spend", what: "market", code: "gold", q: 500, for: "pl:int:merchant:kit-egg3" }) + rec("02:00:00", { k: "spend", what: "market", code: "gold", q: 2669, bid: true }));
  built("10. A: the sum after a restart in the middle of the day, a record after it, and none at 00:00 UTC; another day's sum bounds nothing", () => {
    Date.now = () => t0;
    try {
      const a = SM.dayGold!(t0);
      journal("boot", {});
      journal("spend", { who: "Second", what: "fare", code: "gold", q: 1000, for: "pl:mat:x@Second#1" });
      const b = SM.dayGold!(t0), c = SM.dayGold!(t0 + 14 * 3_600_000);
      const next = worldOf({ cap: CAP, spent: 19_000, now: Date.parse(`${DAY}T00:00:00Z`) + 86_400_000 + 1000 });
      const stale: World = { ...next, spentDay: { day: DAY, gold: 19_000 } };
      return [a.own === 16_700 && a.raid === 500 && b.own === 17_700 && b.by.fare === 2000 && c.own === 0 && c.raid === 0 && c.day !== a.day && dayLeft!(stale) === CAP && dayLeft!(next) === 1000,
        `read at 10:00: ${JSON.stringify(a)} · after one more fare: ${b.own} · at 00:00: ${JSON.stringify(c)} · a World of the next day with yesterday's 19,000: ${dayLeft!(stale)} left`];
    } finally { Date.now = real; }
  });
}

// ── B ──
built("11. B: Second's fallback node is no paid one (the maples, not the palms); the palms for an objective keep their 2,000", () => {
  const w = R.homed(worldOf({ gph: GPH })), second = w.characters.find((c) => c.name === "Second")!;
  const fb = pickNode("woodcutting", 50, second, w, true), palm = R.nearestSpot(R.placeOf(second), "resource", "palm_tree", w, "Second"), obj = rank("Second", worldOf({ gph: GPH }));
  const palms = [...obj.objectives].find((c) => c.target.key === "ach:master_lumberjack:0");
  return [!!fb && !fb.toll?.gold && fb.resource !== "palm_tree" && palm?.toll?.gold === 2000 && palms?.step.toll?.gold === 2000,
    `the fallback: ${fb?.resource}${fb?.toll ? ` toll ${fb.toll.gold}` : ""} · the palms' way: toll ${palm?.toll?.gold} · the objective: ${palms ? said(palms.step) : "no candidate"}`];
});
built("12. B: the four master_ off the list — nobody's step pays a fare", () => {
  const w = worldOf({ masters: false, gph: GPH }), steps = fx.characters.map((c) => rank(c.name, w).step);
  return [steps.every((s) => !s.toll?.gold && !s.withdraw?.gold), steps.map(said).join(" · ")];
});
built("13. B: Fourth on the island, its way back held, the master_ off — its step as at its bank, no toll, with the ceiling reached too", () => {
  const isle = { at: { Fourth: { ...ROCKS, gold: 1000 } }, masters: false, gph: GPH }, a = rank("Fourth", worldOf(isle)).step, home = rank("Fourth", worldOf({ masters: false, gph: GPH })).step, c = rank("Fourth", worldOf({ ...isle, cap: CAP, spent: CAP })).step;
  return [a.target === home.target && !a.toll && a.hours > home.hours && c.target === a.target && !c.toll, `on the island: ${said(a)} · at the bank: ${said(home)} · the ceiling reached: ${said(c)}`];
});

built("14. B: First's standing task behind a fare — cancelled for a coin, no fare paid; no coin: no candidate", () => {
  const w0 = worldOf({ gph: GPH }), first = R.homed(w0).characters.find((c) => c.name === "First")!;
  const m = [...catalog().monsters.values()].filter((x) => x.type !== "boss" && x.type !== "raid_boss").find((x) => !!R.nearestSpot(R.placeOf(first), "monster", x.code, w0, "First")?.toll?.gold && R.admitted(first, w0, x.code));
  if (!m) return [false, "no monster behind a fare First is admitted to on this World"];
  const hold = (w: World): World => ({ ...w, characters: w.characters.map((c) => (c.name === "First" ? ({ ...c, task: m.code, task_type: "monsters", task_progress: 0, task_total: 5 } as Character) : c)) });
  const a = rank("First", hold(worldOf({ gph: GPH, bank: { tasks_coin: 9 } }))).step, b = rank("First", hold(worldOf({ gph: GPH, bank: { tasks_coin: 0 } }))).step;
  return [a.target === "src:tasks_coin" && a.work.kind === "task" && !a.toll && /is behind a fare, which the standing task does not pay/.test(a.why) && !b.toll?.gold && !(b.work.kind === "kill" && b.work.monster === m.code),
    `${m.name}, a coin banked: ${said(a)} — ${a.why.slice(0, 190)}
     no coin: ${said(b)}`];
});

let failed = 0;
for (const [name, ok, detail] of cases.sort((a, b) => parseInt(a[0]) - parseInt(b[0]))) { if (!ok) failed++; console.log(`${ok ? "ok  " : "FAIL"} ${name}\n     ${detail}`); }
console.log(failed ? `check-goldday: ${failed} of ${cases.length} failed` : `check-goldday: ${cases.length} cases ok`);
process.exit(failed ? 1 : 0);
