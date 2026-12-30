// S10-20: the plan file's budget (plan/planner/budget.ts, docs/arch/planner/budget.md) — a v2 file's `budget`, a line's over it. On
// the live World of 12-08 09:49 UTC (scripts/fixtures/world-2026-12-08-0949.json: 170 codes in 170 slots, nothing left to tidy, the
// next expansion 224,000, the raid of the enchanted fairy listed), the bank's 12-14 World (world-2026-12-14-1406.json: the fighters in
// satchels, the nomadic merchant's backpacks) and a made-up fighter of combat 26 on 11-21's (world-2026-11-21.json: its rune pays):
//   1. no budget: every reader gives today's number (the floor, the day, the exchange's day and piece, worth, the free slots, the raid's
//      purse, the expansion's cap), and a v2 file with no budget is no budget;
//   2. the order, the gold short: an expansion due and a piece on sale — ["bank", "pieces"] buys the expansion and the piece waits behind
//      it by name; ["pieces", "bank"] buys the piece; ["pieces"] buys no expansion and says why. A hero's rune against the raid's kit, both
//      ways: runes first, the kit waits behind the rune and the rune is bought; the raid first, the kit is bought and the rune waits
//      behind the kit (the raid's due on 12-08, its splash potions gone);
//   3. the day: one sum (a raid's steps in flight counted); a purchase cut to what is left; the raid's kit, a backpack and a `merchant`
//      line refused by it and said; an expansion bought with the day spent;
//   4. `free`, `reserve`, `piece`, `worth`: at 50 slots and `free` 10 the tidy works from the 41st code, and the expansion is due once
//      nothing is left to tidy; the reserve kept after an expansion; a purchase above `piece` refused, a line's code with its `max`
//      bought above it; a line under `worth` wanted, not bought;
//   5. a line's budget: its keys over the top's while it stands (its order whole), the top's again once its `until` has come; the
//      earlier of two lines wins; a line's `noCookAhead` adds and ends; the parser's words (a wrong kind, an unknown channel, a stage's
//      budget, v2's gold keys, `bank` and `worthFloor` named and not read; a v1 file names the budget); the examples parse whole;
//   6. the channels: every emitter of a gold purchase in src/ names its places, each a place of the table, every place named — and the
//      scan fails on an emitter that names none.
// npm run check -- check-budget
import { readFile, readdir } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { GOLD_FLOOR, merchantOrder } from "../src/plan/events";
import * as Bu from "../src/plan/planner/budget";
import * as B from "../src/plan/planner/bank";
import * as C from "../src/plan/planner/consumables";
import * as M from "../src/plan/planner/market";
import * as P from "../src/plan/planner/party";
import * as R from "../src/plan/planner/reach";
import * as S from "../src/plan/planner/stock";
import * as St from "../src/plan/planner/stage";
import { isOn } from "../src/plan/planner/gates";
import { GEAR_SLOTS } from "../src/types/api";
import type { MarketNeed, Offer } from "../src/plan/planner/market";
import type { Character } from "../src/types/api";
import type { MarketRef, Step, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-08-0949.json", "utf8")) as { world: World }).world;
const bk = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-14-1406.json", "utf8")) as { world: World }).world;
const v21 = (JSON.parse(await readFile("scripts/fixtures/world-2026-11-21.json", "utf8")) as { world: World }).world;
const NAMES = fx.characters.map((c) => c.name), DAY = (t: number): string => new Date(t).toISOString().slice(0, 10);
const HOME = { x: 4, y: 1, layer: "overworld" };
type O = { gold?: number; bank?: Record<string, number>; budget?: Bu.Budget; market?: World["market"]; now?: number; spent?: number; cap?: number; current?: World["current"]; slots?: number; next?: number; stages?: World["stages"]; norune?: boolean; gph?: number; noCookAhead?: string[] };
/** The 12-08 World, nothing running: `budget` World.budget, `cap` config.goldDay (0 unless given), `spent` the day's sum. */
const base = (o: O = {}): World => {
  const bank = [...fx.bank.filter((b) => !(b.code in (o.bank ?? {}))), ...Object.entries(o.bank ?? {}).filter(([, q]) => q > 0).map(([code, quantity]) => ({ code, quantity }))];
  const now = o.now ?? fx.now;
  let w = { ...fx, now, bank, bankGold: o.gold ?? fx.bankGold, current: o.current ?? {}, blocked: {}, events: [], stocks: undefined,
    characters: fx.characters.map((c) => ({ ...c, ...(c.name === "Second" || c.name === "Fourth" ? HOME : {}), ...(o.norune ? { rune_slot: "" } : {}) })), // the two off the island, at the city's bank
    config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on }, goldDay: o.cap ?? 0, ...(o.gph ? { goldPerHour: o.gph } : {}) }, ...(o.gph && fx.merchants ? { merchants: { ...fx.merchants, income: o.gph } } : {}),
    ...(o.budget ? { budget: o.budget } : {}), ...(o.market ? { market: o.market } : {}), ...(o.slots ? { bankSlots: o.slots } : {}), ...(o.next ? { nextExpansion: o.next } : {}),
    ...(o.stages ? { stages: o.stages } : {}), ...(o.noCookAhead ? { noCookAhead: o.noCookAhead } : {}),
    ...(o.spent != null ? { spentDay: { day: DAY(now), gold: o.spent } } : {}) } as World;
  for (let i = 0; i < 2; i++) w = { ...w, stocks: C.stocksOf(w) };
  return w;
};
const trades = (price: number): MarketRef => ({ price, n: 18, from: "trades" });
const exchange = (orders: [string, number, number][], w: World = fx): World["market"] => ({ orders: orders.map(([code, price, quantity], i) => ({ id: `o${i}:${code}`, code, price, quantity, account: "someone" })), refs: Object.fromEntries(orders.map(([c, p]) => [c, trades(p)])), spent: 0, account: w.characters[0].account ?? "me" });
const RING: MarketNeed = { key: "gear:iron_ring", code: "iron_ring", units: 1, label: "a piece nobody of ours makes", fit: 0.1, any: 0.1, bought: true };
const SKIN: MarketNeed = { key: "mat:lizard_skin", code: "lizard_skin", units: 25, label: "a leaf", fit: 0.1, any: 0.1, bought: true };
const KIT: MarketNeed = { ...SKIN, key: "kit:lizard_skin", kit: true, via: ["offer:kit:enchanted_fairy:snakeskin_armor"] };
const offer = (w: World, n: MarketNeed, who = "Fourth"): Offer | undefined => M.marketOffers(w, who, [n])[0];
const line = (o?: Offer): string => (o ? `rule ${o.rule}, ×${o.units} for ${o.gold}: ${o.why.slice(0, 170)}` : "no line");
const cases: [string, boolean, string][] = [];
const built = (name: string, f: () => [boolean, string]): void => { try { const [ok, d] = f(); cases.push([name, ok, d]); } catch (e) { cases.push([name, false, `not built: ${(e as Error).stack?.slice(0, 300)}`]); } };
const v2 = (o: Record<string, unknown>): ReturnType<typeof St.parseStages> => St.parseStages(JSON.stringify({ v: 2, stages: [{ name: "s", until: { level: 99 } }], ...o }), NAMES);
const UNTIL = "piece_of_obsidian"; // a code nobody holds on 12-08 once the bank's are gone: a line until one is banked

// ── 1 ──
built("1. no budget: every reader gives today's number; a v2 file with no budget is none", () => {
  const w = base({ cap: 12_345 }), p = v2({}), wv = base({ cap: 12_345, stages: p.stages });
  const nums = (x: World) => [Bu.budgetOf(x), Bu.goldFloor(x), Bu.dayCap(x), Bu.dayAll(x), Bu.marketDay(x), Bu.pieceGold(x), Bu.pieceAt(x), Bu.worthOf(x), Bu.freeKept(x, B.TIDY_BELOW), Bu.freeKept(x, B.EXPAND_BELOW), Bu.raidPurse(x), Bu.expansionCapOf(x), Bu.orderOf(x), S.unbound(x).dayLifted];
  const today = [undefined, GOLD_FLOOR, 12_345, false, 50_000, 20_000, Infinity, St.stageOf(w)?.worthFloor ?? 0.5, 40, 10, w.config.raidGold ?? 0, w.config.expansionCap, undefined, undefined];
  return [JSON.stringify(nums(w)) === JSON.stringify(today) && JSON.stringify(nums(wv).slice(0, 7)) === JSON.stringify(today.slice(0, 7)) && p.budget === undefined, `v1: ${JSON.stringify(nums(w))}\n     v2 no budget: ${JSON.stringify(nums(wv))}`];
});

// ── 2 ──
built("2. the order: an expansion due and a piece on sale, the gold short — bank first buys it and the piece waits by name; pieces first buys the piece; pieces alone buys no expansion and says why", () => {
  // 230,000 banked: the expansion (224,000) keeps the floor alone, not with the ring (2,000)
  const w = (order: Bu.Channel[]) => base({ gold: 230_000, market: exchange([["iron_ring", 2000, 5]]), budget: { order } });
  const a = w(["bank", "pieces"]), b = w(["pieces", "bank"]), c = w(["pieces"]);
  const ea = B.expansionOk(a), ra = offer(a, RING), rb = offer(b, RING), ec = B.expansionOk(c), dc = B.expansionDue(c);
  return [ea.ok && B.expansionDue(a).gold === 224_000 && ra?.rule === 4 && /would not cover the reserve: the next bank expansion \(224,000: due: 0 slots free, nothing to tidy\)/.test(ra.why)
    && rb?.rule === 0 && !ec.ok && ec.why === "bank: off the budget's order" && dc.gold === 0 && dc.why === "not due — bank: off the budget's order",
    `["bank","pieces"]: the expansion ${ea.ok ? "is bought" : ea.why}; the ring: ${line(ra)}\n     ["pieces","bank"]: the ring: ${line(rb)}\n     ["pieces"]: the expansion: ${ec.why}; ${dc.why}`];
});
/** Task 025's made-up fighter of combat 26 on 11-21 (check-verdict 5): its iron set banked, its rune pays. */
const hero = (): Character => {
  const c: Record<string, unknown> = { ...v21.characters[0], name: "Second", level: 26, max_hp: 245, hp: 245, initiative: 100, x: 4, y: 1, layer: "overworld", inventory: [] };
  for (const s of ["attack_fire", "attack_earth", "attack_water", "attack_air", "dmg", "dmg_fire", "dmg_earth", "dmg_water", "dmg_air", "res_fire", "res_earth", "res_water", "res_air", "critical_strike", "haste", "wisdom", "prospecting"]) c[s] = 0;
  for (const g of GEAR_SLOTS) c[`${g}_slot`] = "";
  c.utility1_slot_quantity = 0; c.utility2_slot_quantity = 0;
  return c as unknown as Character;
};
/** The hero alone on 11-21, its iron set banked, 15,300 gold, a skin on sale at 400, `budget` its budget. */
const heroWorld = (budget: Bu.Budget): World => ({ ...v21, characters: [hero()], bank: Object.entries({ iron_sword: 1, iron_helm: 1, iron_armor: 1, iron_legs_armor: 1, iron_boots: 1, iron_ring: 2, life_amulet: 1 }).map(([code, quantity]) => ({ code, quantity })), bankGold: 15_300,
  current: {}, blocked: {}, bags: {}, bankSlots: undefined, nextExpansion: undefined, config: { ...DEFAULTS, ...v21.config, on: { Second: true } }, market: exchange([["lizard_skin", 400, 25]], v21), budget } as World);
built("2. the order: a hero's rune against the raid's kit, both ways — runes first, the kit waits behind the rune and the rune is bought; the raid first, the kit is bought and the rune waits behind the kit", () => {
  // 15,300 banked: the floor, the rune's 10,000 and 300 — under one skin of the kit at 400
  const hw = (order: Bu.Channel[]): World => heroWorld({ order });
  const ra = hw(["runes", "raid"]), rb = hw(["raid", "runes"]), ka = offer(ra, KIT, "Second"), kb = offer(rb, KIT, "Second"), va = C.runePays(ra, "Second");
  // 12-08, the raid's splash potions gone (475 short, on sale at 100: 47,500 due), 16,000 banked: a rune fits alone
  const pull = fx.raids!.enchanted_fairy.next - 5 * 60_000;
  const fw = (order: Bu.Channel[]) => base({ now: pull, gold: 16_000, bank: { health_splash_potion: 0 }, market: exchange([["health_splash_potion", 100, 1000]]), budget: { order }, norune: true, gph: 1_000_000 }); // gold at next to nothing: rule 2 passes
  const fa = fw(["runes", "raid"]), fb = fw(["raid", "runes"]), due = P.orderKept(fb, "runes"), ta = C.runePays(fa, "Third"), tb = C.runePays(fb, "Third"), kit = M.kitBuy(fb, NAMES);
  return [ka?.rule === 4 && /would not cover the reserve: Healing Rune for Second \(10,000: a hero's rune: /.test(ka.why) && va.pays && kb?.rule === 0 && kb.units === 25
    && due[0]?.name === "the raid's kit" && due[0].gold === 47_500 && !tb.pays && /would not cover the reserves: the raid's kit \(47,500\)/.test(tb.why) && !/reserves|floor/.test(ta.why) && kit?.offer?.rule === 0,
    `11-21, runes first: the kit: ${line(ka)}; the rune: ${va.pays ? "bought" : va.why} (${va.why.slice(0, 80)})\n     raid first: the kit: ${line(kb)}
     12-08, raid first: kept ${due.map((r) => `${r.name} ${r.gold}`).join(", ")}; Third's rune: ${tb.why}; the kit: ${kit?.offer ? line(kit.offer) : kit?.lines.join("; ")}\n     runes first: Third's rune: ${ta.why}`];
});

built("2. the order: runes before the raid at its pull — the party's runes and the raid's purse each ask the other's due gold, and both answer (the second review's endless recursion)", () => {
  const w = base({ now: fx.raids!.enchanted_fairy.next - 5 * 60_000, gold: 300_000, norune: true, budget: { order: ["bank", "runes", "raid", "pieces", "materials", "food", "fares"] } });
  const pw = P.partyWants(w), rc = P.raidChoice(w, "First"), once = S.raidWorld(S.raidWorld(w)) === S.raidWorld(w);
  return [!!pw && pw.free === 300_000 - 5000 - 224_000 && once, `the party's runes: ${pw?.waits ?? "none"} · the raid for First: ${rc ? rc.target : "none"} · raidWorld once: ${once}`];
});

// ── 3 ──
const st = (o: Partial<Step>): Step => ({ key: "x", target: "x", character: "x", as: "supply", work: { kind: "gather", resource: "adamantite_rocks", drop: "adamantite_ore" }, units: 1, hours: 1, score: 0, why: "", ...o } as Step);
built("3. the day: one sum — the raid's steps in flight counted; a purchase cut to what is left; the raid's kit refused and said; an expansion bought with the day spent", () => {
  const flying: World["current"] = {
    First: st({ withdraw: { gold: 15_000 }, party: { key: "p", boss: "pixie", leader: "First", avg: 50, p: 1, turns: 1, members: [], raid: { code: "enchanted_fairy", opens: 0, ends: 0 } } }),
    Third: st({ work: { kind: "buy", code: "egg", npc: "grand_exchange", currency: "gold", price: 10, raid: true }, withdraw: { gold: 700 } }) };
  const v1 = S.dayLeft(base({ cap: 20_000, current: flying }), "Fifth"), v2d = S.dayLeft(base({ budget: { day: 20_000 }, current: flying }), "Fifth");
  const mk = exchange([["lizard_skin", 100, 25]]), cut = offer(base({ budget: { day: 20_000 }, spent: 19_000, market: mk }), SKIN);
  const kit1 = offer(base({ cap: 20_000, spent: 20_000, market: mk }), KIT), kit2 = offer(base({ budget: { day: 20_000 }, spent: 20_000, market: mk }), KIT);
  const ex = base({ gold: 230_000, budget: { day: 20_000, order: ["bank", "pieces"] }, spent: 20_000 }), e = B.expansionOk(ex);
  return [v1 === 20_000 && v2d === 20_000 - 15_700 && cut?.rule === 0 && cut.units === 10 && cut.gold === 1000 && kit1?.rule === 0 && kit1.raid === true
    && kit2?.rule === 4 && /the day's gold: 20,000 of 20,000 spent/.test(kit2.why) && e.ok && S.dayLeft(ex) === 0,
    `left for Fifth with a raid's entry (15,000) and a kit's purchase (700) in flight: v1 ${v1}, the budget's day ${v2d}\n     19,000 of 20,000 spent: ${line(cut)}
     the kit, 20,000 spent: no budget ${line(kit1)} · the budget's day ${line(kit2)}\n     the expansion, the day spent: ${e.ok ? "bought" : e.why}`];
});
built("3. the day: a backpack and a `merchant` line refused by it and said in the order's text; off the order said; with room on the order bought (party.ts merchantPurse)", () => {
  const w = (budget?: Bu.Budget): World => ({ ...bk, current: {}, blocked: {}, events: [], bankGold: 297_000, spentDay: { day: DAY(bk.now), gold: 3_700 }, config: { ...DEFAULTS, ...bk.config, goldDay: budget ? 0 : 30_000 } as World["config"], ...(budget ? { budget } : {}) } as World);
  // as state/eventorders.ts orders it: party.ts merchantPurse reads the bank's gold and the budget's options
  const order = (x: World) => { const mp = P.merchantPurse(x, x.bankGold, "nomadic_merchant"); return merchantOrder("nomadic_merchant", x.bank, mp.gold, x.characters, {}, () => false, 213, x.characters.filter((c) => isOn(c.name, x)),
    [{ code: "piece_of_obsidian", qty: 100, price: 350, outside: true }, { code: "golden_shrimp", qty: 1, price: 100 }], [], S.dayLeft(x), mp.opts); };
  const a = order(w()), b = order(w({ day: 30_000 })), c = order(w({ order: ["materials"] })), d = order(w({ order: ["pieces", "materials"], day: 140_000 }));
  const packs = (o: ReturnType<typeof order>): number => (o?.items ?? []).reduce((t, it) => t + (it.kind === "buy" && it.code === "backpack" ? it.quantity : 0), 0);
  const obs = (o: ReturnType<typeof order>): number => (o?.stage ?? []).reduce((t, it) => t + (it.kind === "buy" ? it.quantity : 0), 0);
  return [packs(a) === 2 && obs(a) === 100 && packs(b) === 0 && obs(b) === 75 && /not bought: 25 Piece of Obsidian: the day's gold: 3,700 of 30,000 spent/.test(b?.text ?? "") && /not bought: 2 Backpack: the day's gold: 3,700 of 30,000 spent/.test(b?.text ?? "")
    && packs(c) === 0 && /not bought: 2 Backpack: pieces: off the budget's order/.test(c?.text ?? "") && packs(d) === 2,
    `no budget (goldDay 30,000, outside it): ${a?.text}\n     the budget's day 30,000: ${b?.text}\n     order ["materials"]: ${c?.text}\n     order ["pieces", "materials"], day 140,000: ${d?.text}`];
});
built("4. no price, no purchase: a v2 bids line with no max and no reference places no bid; a rune above `piece` keeps no gold; with `fares` off the order the raid's fare still opens its way; free 0 named", () => {
  const p = v2({ stages: [{ name: "s", until: { level: 99 }, bids: { lizard_skin: {} } }] }), w = base({ stages: p.stages, market: { ...exchange([])!, refs: { lizard_skin: null } } });
  const bid = M.bidsOf(w, "Fourth").find((l) => l.code === "lizard_skin");
  const kept = (piece?: number) => P.orderKept(heroWorld({ order: ["runes", "raid"], ...(piece ? { piece } : {}) }), "raid").filter((r) => r.channel === "runes").length;
  const fw = base({ budget: { order: ["raid"] } }), fo = base({ budget: { order: ["raid", "fares"] } });
  const raidOpens = R.mayOf(S.raidWorld(fw), "First") !== R.mayOf(fw, "First") && R.mayOf(S.raidWorld(fw), "First") === R.mayOf(fo, "First");
  const u: string[] = [], free0 = Bu.parseBudget({ free: 0 }, "", u);
  return [!p.unknown.length && !bid?.act && /no max and no reference — no price/.test(bid?.why ?? "") && kept() === 1 && kept(5000) === 0 && raidOpens && free0?.free == null && u[0] === "budget.free 0 (not a whole number from 1)",
    `the bid: ${bid ? `${bid.act ?? "-"} ×${bid.units} at ${bid.price}: ${bid.why}` : "no line"}\n     Second's rune kept before the raid: ${kept()} line with no piece, ${kept(5000)} at piece 5,000\n     fares off: the raid's way ${raidOpens ? "opens as with fares on" : "DIFFERS"} · ${u.join("; ")}`];
});

// ── 4 ──
built("4. free 10 at 50 slots: the tidy works from the 41st code; the expansion is due once nothing is left to tidy", () => {
  const old = { copper_dagger: 2, copper_helmet: 2 }, others = fx.bank.filter((b) => !(b.code in old)).map((b) => b.code);
  const w = (codes: number, tidy: boolean, budget?: Bu.Budget): World => {
    const keep = new Set(others.slice(0, codes - (tidy ? 2 : 0))), bank = Object.fromEntries(fx.bank.filter((b) => !keep.has(b.code)).map((b) => [b.code, 0]));
    return base({ bank: { ...bank, ...(tidy ? old : {}) }, slots: 50, next: 28_000, gold: 200_000, ...(budget ? { budget } : {}) });
  };
  const F = { free: 10 }, w41 = w(41, true, F), w40 = w(40, true, F), who = NAMES.find((n) => B.tidyStep(w41, n));
  const done = w(41, false, F), d41 = B.expansionDue(w41), dd = B.expansionDue(done), v1 = w(40, true);
  return [B.usedSlots(w41) === 41 && B.usedSlots(w40) === 40 && !!who && !B.tidyStep(w40, who) && !!B.tidyStep(v1, who) && d41.why === "not due — something is left to tidy" && dd.gold === 28_000 && B.expansionDue(w(40, false, F)).gold === 0,
    `41 codes: ${who ? `${who} tidies (${B.tidyStep(w41, who)!.why.slice(0, 80)})` : "nobody tidies"}; 40 codes: ${who && B.tidyStep(w40, who) ? "tidies" : "no tidy"} (no budget, 40 codes: ${who && B.tidyStep(v1, who) ? "tidies, TIDY_BELOW 40" : "none"})
     the expansion at 41 codes: ${d41.why}; nothing left to tidy: ${dd.why}; at 40: ${B.expansionDue(w(40, false, F)).why}`];
});
built("4. the reserve kept after an expansion; a purchase above `piece` refused, a line's code with its `max` bought above it; a line under `worth` wanted", () => {
  const x = (gold: number) => B.expansionOk(base({ gold, budget: { reserve: 50_000, order: ["bank"] } }));
  const r1 = x(224_000 + 49_000), r2 = x(224_000 + 50_000);
  const mk = exchange([["iron_ring", 2000, 5]]), when = fx.bank[0].code;
  const p1 = offer(base({ market: mk, budget: { piece: 1000 } }), RING);
  const line2 = v2({ stages: [{ name: "s", until: { level: 99 }, buy: { iron_ring: { count: 1, max: 3000, when } } }] }), p2 = offer(base({ market: mk, budget: { piece: 1000 }, stages: line2.stages }), RING);
  const SK: MarketNeed = { ...SKIN, bought: undefined, key: "mat:lizard_skin" }, sk = exchange([["lizard_skin", 20, 25]]);
  const o1 = offer(base({ market: sk, gph: 1_000_000, budget: { worth: 1000 } }), SK), o0 = offer(base({ market: sk, gph: 1_000_000, budget: { worth: 0 } }), SK);
  return [!r1.ok && /under the floor of 50,000/.test(r1.why ?? "") && r2.ok && p1?.rule === 4 && /a purchase at most 1,000/.test(p1.why) && p2?.rule === 0 && p2.gold === 2000 && /the stage's purchase, at most 3,000/.test(p2.why)
    && o1?.rule === 4 && /under the floor on worth \(1000\)/.test(o1.why) && o0?.rule === 0,
    `the reserve 50,000: 273,000 banked ${r1.ok ? "bought" : r1.why}; 274,000 ${r2.ok ? "bought" : r2.why}\n     piece 1,000: ${line(p1)}\n     the line's iron ring at most 3,000: ${line(p2)} (${line2.unknown.join("; ") || "parsed whole"})
     worth 1000: ${line(o1)}\n     worth 0: ${line(o0)}`];
});

// ── 5 ──
built("5. a line's budget: its keys over the top's while it stands, its order whole; the top's once its until has come; the earlier of two lines wins; its noCookAhead adds and ends", () => {
  const top = { piece: 1000, day: 7000, order: ["bank", "pieces"] };
  const p = v2({ budget: top, noCookAhead: ["cooked_chicken"], lines: [{ from: "chat", until: { held: { [UNTIL]: 1 } }, budget: { piece: 5000, order: ["food"] }, noCookAhead: ["cooked_gudgeon"] }, { from: "chat", until: { level: 99 }, budget: { piece: 9000, worth: 2 } }] });
  const at = (held: number) => base({ stages: p.stages, budget: p.budget, noCookAhead: p.noCookAhead, bank: { [UNTIL]: held } });
  const on = at(0), off = at(1), bon = Bu.budgetOf(on), boff = Bu.budgetOf(off);
  return [!p.unknown.length && JSON.stringify(bon) === JSON.stringify({ piece: 5000, day: 7000, order: ["food"], worth: 2 }) && JSON.stringify(boff) === JSON.stringify({ piece: 9000, day: 7000, order: ["bank", "pieces"], worth: 2 })
    && JSON.stringify(St.noCookOf(on)) === JSON.stringify(["cooked_chicken", "cooked_gudgeon"]) && JSON.stringify(St.noCookOf(off)) === JSON.stringify(["cooked_chicken"]) && Bu.pieceGold(on) === 5000 && Bu.dayCap(on) === 7000,
    `in force: ${JSON.stringify(bon)} · noCookAhead ${JSON.stringify(St.noCookOf(on))}\n     the first line ended: ${JSON.stringify(boff)} · noCookAhead ${JSON.stringify(St.noCookOf(off))}${p.unknown.length ? `\n     left out: ${p.unknown.join("; ")}` : ""}`];
});
{
  const p = v2({ budget: { day: "x", order: ["bank", "gold", "bank"], extra: 1, worth: 0.5 }, priorities: { goldDay: 30_000, market: { day: 1 }, expansionCap: 1, raidGold: 1, minWin: 0.8 }, bank: { slots: 90 }, stages: [{ name: "s", until: { level: 99 }, worthFloor: 0.3, budget: { day: 1 }, noCookAhead: ["cooked_chicken"] }] });
  const v1p = St.parseStages(JSON.stringify({ budget: { day: 1 }, stages: [{ name: "s", fighters: 10 }] }), NAMES);
  const ex = await Promise.all(["opening", "to-35"].map(async (f) => { const t = await readFile(`docs/season10/plan/${f}.json`, "utf8"); return { f, p: St.parseStages(t, NAMES), raw: JSON.parse(t).budget }; }));
  const want = ["budget.day \"x\" (not a whole number from 0)", "budget.order \"gold\" (not a channel)", "budget.order \"bank\" (twice)", "budget.extra (unknown key)", "s: budget (a line's only)", "s: noCookAhead (a line's only)", "s: worthFloor (v2 reads budget.worth)",
    "priorities: goldDay (v2 reads budget)", "priorities: market (v2 reads budget)", "priorities: expansionCap (v2 reads budget)", "priorities: raidGold (v2 reads budget)", "bank (v2 reads budget.free)"];
  const ok = want.every((x) => p.unknown.includes(x)) && JSON.stringify(p.budget) === JSON.stringify({ order: ["bank"], worth: 0.5 }) && JSON.stringify(p.priorities) === JSON.stringify({ minWin: 0.8 }) && !p.bank && p.stages[0].worthFloor == null && !p.stages[0].budget
    && v1p.unknown.includes("budget (a v2 field)") && !v1p.budget && ex.every((e) => !e.p.unknown.length && JSON.stringify(e.p.budget) === JSON.stringify(e.raw));
  cases.push(["5. the parser: a wrong kind, an unknown channel, a stage's budget, v2's gold keys, bank and worthFloor named and not read; v1 names the budget; the examples parse whole", ok,
    `${p.unknown.join("; ")} → ${JSON.stringify(p.budget)}, priorities ${JSON.stringify(p.priorities)}\n     v1: ${v1p.unknown.join("; ")}\n     ${ex.map((e) => `${e.f}: ${e.p.unknown.join("; ") || "nothing left out"}, ${JSON.stringify(e.p.budget)}`).join("\n     ")}`]);
}

// ── 6 ──
/** The emitters of a gold purchase in `text` (a queue item that may spend gold, a step's toll) and the places each names. */
const EMIT = /\{ kind: "(?:buy|ge-buy|ge-bid|expand)", |export function withToll\(/;
function scan(file: string, text: string): { bad: string[]; named: Set<string> } {
  const ls = text.split("\n"), bad: string[] = [], named = new Set<string>();
  const placesOf = (l: string): string[] | undefined => { const m = /spends: (.+)/.exec(l); return m ? m[1].split(/\(|\)| — |\*\//)[0].split(", ").map((x) => x.trim()) : undefined; };
  ls.forEach((l, i) => {
    for (const p of placesOf(l) ?? []) { if (p.startsWith("no gold")) continue; named.add(p); if (!(p in Bu.SPENDS)) bad.push(`${file}:${i + 1}: "${p}" is no place of the table`); }
    if (EMIT.test(l) && ![l, ls[i - 1] ?? "", ls[i - 2] ?? ""].some((x) => placesOf(x))) bad.push(`${file}:${i + 1}: an emitter that names no place`);
  });
  return { bad, named };
}
{
  const files: string[] = [];
  const walk = async (d: string): Promise<void> => { for (const e of await readdir(d, { withFileTypes: true })) { const p = `${d}/${e.name}`; if (e.isDirectory()) await walk(p); else if (/\.tsx?$/.test(e.name)) files.push(p); } };
  await walk("src");
  const bad: string[] = [], named = new Set<string>();
  for (const f of files) { const r = scan(f, await readFile(f, "utf8")); bad.push(...r.bad); r.named.forEach((p) => named.add(p)); }
  const unnamed = Object.keys(Bu.SPENDS).filter((p) => !named.has(p));
  const self = scan("made-up.ts", "  items.push({ kind: \"buy\", code, quantity: 1, npc });\n"), selfOk = scan("made-up.ts", "  items.push({ kind: \"buy\", code, quantity: 1, npc }); // spends: a merchant's material\n");
  cases.push(["6. the channels: every emitter of a gold purchase names its places, each in the table, every place named; an emitter naming none fails", !bad.length && !unnamed.length && self.bad.length === 1 && !selfOk.bad.length,
    `${files.length} files; ${bad.join("; ") || "every emitter names its places"}; ${unnamed.length ? `named nowhere: ${unnamed.join(", ")}` : `the ${Object.keys(Bu.SPENDS).length} places named`}; the made-up emitter: ${self.bad.join("; ")}`]);
}

let failed = 0;
for (const [name, ok, detail] of cases.sort((a, b) => parseInt(a[0]) - parseInt(b[0]))) { if (!ok) failed++; console.log(`${ok ? "ok  " : "FAIL"} ${name}\n     ${detail}`); }
console.log(failed ? `check-budget: ${failed} of ${cases.length} failed` : `check-budget: ${cases.length} cases ok`);
process.exit(failed ? 1 : 0);
