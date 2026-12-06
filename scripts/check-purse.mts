// Task 084: gold — the purse served by worth (A), a coin material's price at the cap (B), the floor 5,000 and the reserves by name
// (C) — on the live World of 12:40 UTC on 12-04 (scripts/fixtures/world-2026-12-04-1240.json: First 50, Fifth 49 here at 50 so
// stage 5 and its `buy` are in force, the bank's 13 coins, the aura rune's second held, no Cultist Cloak, the next expansion over its
// cap) with a made-up exchange, the day's purse and a purchase's cap Alex's (50,000 and 20,000) but where a case says so:
//   A. two admitted lines and a purse that pays one (9,000 above the floor; First off, so the coins are priced as any coin):
//      Lizard Skin ×25 at 175 for the Elderwood Staff's training and Jasper Crystal ×3 at 5,000 for the Greater Dreadful Staff's —
//      the better a gold (the skin) is bought whichever was seen first, the crystal waits with the why naming it; alone, each is
//      bought;
//   B. the Jasper line ×3 at 5,000 (its parent's chain 130 h, the bank's coins at the floor): First at the cap on, its task's
//      measured take 30 a day — refused, the coins are First's ("the 24 coins short are First's task …"); no capped fighter on —
//      bought as any; First on and a bill waiting on the crystal alone (its chain its own) — bought, the why says the take is not
//      within it;
//   C. 26,725 gold, nothing reserved — 21,725 spendable (a piece at 21,725 bought, at 21,726 refused under the floor); a Cultist
//      Cloak banked — the rings' 40,000 named and kept (`reservesOf`), a Lizard Skin order refused by that reserve, the rings
//      themselves bought beside it; the aura rune's second copy wanted — its gold named and kept as before; the others' fares paid
//      from above 5,000 (5,000 of them in flight: 16,725 spendable).
// Task 086: the floor on worth, 0.5 h a 1,000 gold (a stage's `worthFloor`), on the same World (no capped fighter's take, so the
// coins are priced as any coin; income 1,440 an hour):
//   D. Jasper Crystal ×3 at 5,000 (2.3 h saved, 0.15 h a 1,000 gold) wanted, the why naming the floor; Lizard Skin ×25 at 175 bought;
//      Cyclops Eye ×75 at 68 (about 0.29) wanted; a piece with no chain of ours bought; the jasper as the raid's kit (the Snakeskin Armor's)
//      bought with the window 20 h off, wanted 60 h off; the jasper the last leaf the Snakeskin Armor's bill lacks (`lastOf`) bought,
//      the why naming the piece — not with the capes short too; `worthFloor` 0 on every stage — everything bought as on 084.
// On 3b09079 (083) A, B and C fail; on 75e63ac (084) D. node --import tsx scripts/check-purse.mts
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import * as M from "../src/plan/planner/market";
import * as P from "../src/plan/planner/party";
import { available } from "../src/plan/planner/stock";
import { chAt } from "../src/plan/planner/reach";
import type { MarketNeed, Offer } from "../src/plan/planner/market";
import type { Parent } from "../src/plan/planner/supply";
import type { BankItem } from "../src/types/api";
import type { MarketRef, Step, World } from "../src/plan/planner/types";
const { marketOffers } = M;
const lastOf = (M as Record<string, unknown>).lastOf as typeof M.lastOf | undefined; // 75e63ac has none
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-04-1240.json", "utf8")) as { world: World }).world;
const trades = (price: number, n = 18): MarketRef => ({ price, n, from: "trades" });
type O = { gold: number; bank?: Record<string, number>; off?: string[]; coins?: Record<string, number>; income?: number; piece?: number; current?: World["current"]; orders: [string, number, number][]; refs: Record<string, MarketRef>; floor?: number };
/** The fixture with an exchange: `orders` [code, ask, units] of another account, `refs` by code; the bank's gold and codes as given;
 *  `floor` every stage's `worthFloor` (task 086). */
const worldOf = (o: O): World => {
  const bank: BankItem[] = fx.bank.filter((b) => !(b.code in (o.bank ?? {})));
  for (const [code, quantity] of Object.entries(o.bank ?? {})) if (quantity > 0) bank.push({ code, quantity });
  const on = { ...DEFAULTS.on, ...fx.config.on, ...Object.fromEntries((o.off ?? []).map((n) => [n, false])) };
  return {
    ...fx, bank, bankGold: o.gold, ...(o.floor != null ? { stages: fx.stages!.map((s) => ({ ...s, worthFloor: o.floor })) } : {}), current: o.current ?? {}, blocked: {}, characters: fx.characters.map((c) => (c.name === "Fifth" ? chAt(c, 50) : c)),
    config: { ...DEFAULTS, ...fx.config, on, market: { day: 50_000, piece: o.piece ?? 20_000 } } as World["config"],
    merchants: { ...fx.merchants!, income: o.income ?? fx.merchants!.income, coins: o.coins ?? {} },
    market: { orders: o.orders.map(([code, price, quantity], i) => ({ id: `o${i}:${code}`, code, price, quantity, account: "someone" })), refs: o.refs, spent: 0, account: fx.characters[0].account },
  };
};
const TRAIN = ["train:weaponcrafting"];
const JASPER: MarketNeed = { key: "mat:jasper_crystal", code: "jasper_crystal", units: 3, label: "weaponcrafting 35 → 36 (Greater Dreadful Staff ×30)", fit: 0.2, any: 0.2, via: TRAIN, chain: 130 };
const SKIN: MarketNeed = { key: "src:lizard_skin", code: "lizard_skin", units: 25, label: "weaponcrafting 35 → 36 (Elderwood Staff ×13)", fit: 0.1, any: 0.1, via: TRAIN, chain: 40 };
const EXCHANGE = { orders: [["jasper_crystal", 5000, 3], ["lizard_skin", 175, 25]] as [string, number, number][], refs: { jasper_crystal: trades(5000), lizard_skin: trades(175) } };
const of = (xs: Offer[], code: string): Offer | undefined => xs.find((x) => x.code === code);
const said = (x?: Offer): string => (x ? `rule ${x.rule}: ${x.why}` : "no line");
const cases: [string, boolean, string][] = [];
const BUYER = "Fourth";
// task 089 (C): the reserves that hold gold (a line of 0 gold says why one does not: an expansion not due)
const reservesOf = (w: World): P.Reserve[] => (((P as Record<string, unknown>).reservesOf as typeof P.reservesOf | undefined)?.(w) ?? []).filter((r) => r.gold > 0); // 3b09079 has none

// ── A. the purse served by worth ──
{
  // income 3,000 an hour: a crystal's 5,000 gold (1.7 h) beats its 8 coins' chain (4 h) — both pass rule 2; 9,000 above the floor
  // pays the skin's 4,375 or one crystal, not both
  const w = worldOf({ gold: 14_000, off: ["First"], income: 3000, bank: { tasks_coin: 5 }, ...EXCHANGE });
  const ab = marketOffers(w, BUYER, [JASPER, SKIN]), ba = marketOffers(w, BUYER, [SKIN, JASPER]);
  const j1 = marketOffers(w, BUYER, [JASPER])[0], s1 = marketOffers(w, BUYER, [SKIN])[0];
  const ok = [ab, ba].every((xs) => of(xs, "lizard_skin")?.rule === 0 && of(xs, "jasper_crystal")?.rule === 4 && /the purse serves first Lizard Skin ×25 at 175/.test(of(xs, "jasper_crystal")!.why)) && j1?.rule === 0 && s1?.rule === 0;
  cases.push(["A. two admitted lines, a purse that pays one: the better a gold bought whichever came first, the other wanted naming it; alone, each bought", ok,
    `crystal first: ${said(of(ab, "lizard_skin"))} | ${said(of(ab, "jasper_crystal"))} · skin first: crystal rule ${of(ba, "jasper_crystal")?.rule} · alone: crystal rule ${j1?.rule}, skin rule ${s1?.rule}`]);
}
// ── B. a coin material at the cap ──
{
  const at = (o: Partial<O>, need = JASPER): Offer | undefined => marketOffers(worldOf({ gold: 40_000, income: 1550, bank: { tasks_coin: 5 }, coins: { First: 30 }, ...EXCHANGE, ...o }), BUYER, [need])[0];
  // Fifth (at 50 here) off: First the one capped fighter on
  // the crystal alone with the floor on worth off (task 086: under it, only the last leaf of a listed piece is bought — D.6)
  const on = at({ off: ["Fifth"] }), off = at({ off: ["First", "Fifth"] }), alone = at({ off: ["Fifth"], floor: 0 }, { ...JASPER, chain: 0 });
  const ok = on?.rule === 2 && /the 24 coins short are First's task \(30 a day\), within the [\d.]+ h its other leaves take\) — more than to make/.test(on.why)
    && off?.rule === 0 && !/coins/.test(off.why) && alone?.rule === 0 && /the 24 coins short: First's task \(30 a day\), not within the 0\.0 h/.test(alone.why);
  cases.push(["B. Jasper ×3 at 5,000: refused while First at the cap is on and its take comes in time; no capped fighter — bought; the crystal alone — bought", ok,
    `First on: ${said(on)} · no capped fighter on: ${said(off)} · the crystal alone: ${said(alone)}`]);
}
// ── D. the floor on worth (task 086) ──
{
  const H = 3_600_000, CYCLOPS: MarketNeed = { key: "src:cyclops_eye", code: "cyclops_eye", units: 75, label: "weaponcrafting 35 → 36 (Greater Dreadful Staff)", fit: 0.1, any: 0.1, via: TRAIN, chain: 60 };
  const PLATE: MarketNeed = { key: "gear:gold_platelegs", code: "gold_platelegs", units: 1, label: "a piece", fit: 1, any: 1, bought: true };
  const RAID = { ...JASPER, key: "mat:jasper_crystal", via: ["offer:kit:enchanted_fairy:snakeskin_armor"], label: "the raid's kit: Snakeskin Armor ×1" };
  const D0 = { gold: 60_000, income: 1440, bank: { tasks_coin: 5, snakeskin: 2, skeleton_bone: 5, full_moon_vampire_cape: 4 }, coins: {}, piece: 30_000,
    orders: [...EXCHANGE.orders, ["cyclops_eye", 68, 75], ["gold_platelegs", 9_000, 1]] as [string, number, number][], refs: { ...EXCHANGE.refs, cyclops_eye: trades(68), gold_platelegs: trades(9_000, 5) } };
  const wAt = (o: Partial<O> = {}, raidIn = 60): World => { const w = worldOf({ ...D0, ...o }); return { ...w, raids: { enchanted_fairy: { ...w.raids!.enchanted_fairy, status: "finished_success", next: w.now + raidIn * H } } }; };
  const one = (w: World, n: MarketNeed): Offer | undefined => marketOffers(w, BUYER, [n])[0];
  const w = wAt(), j = one(w, JASPER), s = one(w, SKIN), c = one(w, CYCLOPS), p = one(w, PLATE);
  const floorWhy = (x?: Offer): boolean => x?.rule === 4 && /wanted \([\d.]+ h it would save\): saves 0\.\d+ h a 1,000 gold, under the floor on worth \(0\.5\)$/.test(x.why);
  cases.push(["D.1 Jasper ×3 at 5,000 under 0.5 h a 1,000 gold: wanted, the why naming the floor on worth", floorWhy(j) && M.worth(j!) * 1000 < 0.5, said(j)]);
  cases.push(["D.2 Lizard Skin ×25 at 175 over it: bought", s?.rule === 0 && M.worth(s) * 1000 >= 0.5, `${said(s)} (${(M.worth(s!) * 1000).toFixed(2)} h a 1,000 gold)`]);
  cases.push(["D.3 Cyclops Eye under it: wanted", floorWhy(c), said(c)]);
  cases.push(["D.4 a piece with no chain of ours: bought as before", p?.rule === 0, said(p)]);
  const k20 = one(wAt({}, 20), RAID), k60 = one(w, RAID);
  cases.push(["D.5 the jasper as the raid's kit: bought with the window 20 h off (the why says the floor is not asked), wanted 60 h off", k20?.rule === 0 && /under the floor on worth \(0\.5\): the raid's kit, its window within 36 h$/.test(k20.why) && floorWhy(k60), `20 h: ${said(k20)} · 60 h: ${said(k60)}`]);
  const armour: Parent = { key: "offer:kit:enchanted_fairy:snakeskin_armor", label: "the raid's kit: Snakeskin Armor ×1", points: 0, fit: 0, any: 0, hours: 0, demand: [["snakeskin_armor", 1]], made: true };
  const lastW = lastOf?.(w, BUYER, "jasper_crystal", 1, [armour]), capes = lastOf?.(wAt({ bank: { ...D0.bank, full_moon_vampire_cape: 0 } }), BUYER, "jasper_crystal", 1, [armour]);
  const jl = one(w, { ...RAID, units: 1, last: lastW } as MarketNeed);
  cases.push(["D.6 the jasper the last leaf the Snakeskin Armor's bill lacks: bought, the why naming the piece; not with the capes short", lastW === "snakeskin_armor" && capes === undefined && jl?.rule === 0 && /under the floor on worth \(0\.5\): the last the Snakeskin Armor's bill lacks$/.test(jl.why),
    `lastOf ${lastW} · capes short ${capes} · ${said(jl)}`]);
  const w0 = wAt({ floor: 0 }), all = [JASPER, SKIN, CYCLOPS, PLATE, RAID].map((n) => one(w0, n));
  cases.push(["D.7 `worthFloor` 0 on every stage: everything bought as on 084", all.every((x) => x?.rule === 0), all.map((x) => `${x?.code} rule ${x?.rule}`).join(", ")]);
}
// ── C. the floor 5,000 and the reserves by name ──
{
  const piece = (ask: number): Offer | undefined => marketOffers(worldOf({ gold: 26_725, piece: 30_000, orders: [["gold_platelegs", ask, 1]], refs: { gold_platelegs: trades(ask, 5) } }), BUYER, [{ key: "gear:gold_platelegs", code: "gold_platelegs", units: 1, label: "a piece", fit: 1, any: 1, bought: true }])[0];
  const w0 = worldOf({ gold: 26_725, ...EXCHANGE }), p0 = piece(21_725), p1 = piece(21_726);
  const ok0 = !reservesOf(w0).length && available("gold", w0, BUYER) === 21_725 && p0?.rule === 0 && p1?.rule === 4 && /would go under the floor \(5,000\) with the fares/.test(p1.why);
  cases.push(["C.1 26,725 gold, nothing reserved: 21,725 spendable", ok0, `reserves ${JSON.stringify(reservesOf(w0))} · at 21,725 ${said(p0)} · at 21,726 ${said(p1)}`]);
  const cloak = { gold: 26_725, bank: { cultist_cloak: 1 }, orders: [...EXCHANGE.orders, ["mithril_ring", 20_000, 5]] as [string, number, number][], refs: EXCHANGE.refs };
  const w1 = worldOf(cloak), r1 = reservesOf(w1), skin = marketOffers(w1, BUYER, [SKIN])[0];
  const ring = marketOffers(w1, "First", [{ key: "gear:mithril_ring", code: "mithril_ring", units: 2, label: "the stage's rings", fit: 1, any: 1, bought: true }])[0];
  const ok1 = r1.length === 1 && r1[0].gold === 40_000 && /^Mithril Ring ×2$/.test(r1[0].name) && skin?.rule === 4 && /would not cover the reserve: Mithril Ring ×2 \(40,000: the stage's purchase, a Cultist Cloak held\)/.test(skin.why) && !/floor/.test(skin.why) && ring?.rule === 0 && ring.units === 1;
  cases.push(["C.2 a Cultist Cloak held: the rings' 40,000 named and kept, a Lizard Skin order refused by that reserve; the rings bought beside it", ok1,
    `reserves ${r1.map((r) => `${r.name} ${r.gold} (${r.why})`).join("; ")} · skin ${said(skin)} · ring ${said(ring)} ×${ring?.units}`]);
  const w2 = worldOf({ gold: 26_725, bank: { healing_aura_rune: 0 }, ...EXCHANGE }), r2 = reservesOf(w2), skin2 = marketOffers(w2, BUYER, [SKIN])[0];
  const ok2 = r2.length === 1 && /^Healing Aura Rune ×1$/.test(r2[0].name) && skin2?.rule === 4 && /would not cover the reserve: Healing Aura Rune ×1 \([\d,]+: the party's rune: the stage lists 2\)/.test(skin2.why);
  cases.push(["C.3 the aura rune's second copy wanted: its gold named and kept as before", ok2, `reserves ${r2.map((r) => `${r.name} ${r.gold}`).join("; ")} · skin ${said(skin2)}`]);
  const fare = { Second: { key: "x@Second#1", target: "src:x", character: "Second", as: "supply", work: { kind: "gather", resource: "ash_tree", drop: "ash_wood" }, units: 1, hours: 1, score: 0, why: "", withdraw: { gold: 5000 } } as unknown as Step };
  const w3 = worldOf({ gold: 26_725, current: fare, ...EXCHANGE });
  const at3 = (ask: number): Offer | undefined => marketOffers(worldOf({ gold: 26_725, piece: 30_000, current: fare, orders: [["gold_platelegs", ask, 1]], refs: { gold_platelegs: trades(ask, 5) } }), BUYER, [{ key: "gear:gold_platelegs", code: "gold_platelegs", units: 1, label: "a piece", fit: 1, any: 1, bought: true }])[0];
  const q0 = at3(16_725), q1 = at3(16_726);
  cases.push(["C.4 the others' fares paid from above 5,000: 16,725 spendable with 5,000 in flight", available("gold", w3, BUYER) === 16_725 && q0?.rule === 0 && q1?.rule === 4 && /under the floor \(5,000\) with the fares/.test(q1.why),
    `available ${available("gold", w3, BUYER)} · at 16,725 ${said(q0)} · at 16,726 ${said(q1)}`]);
}

// ── E. task 089 (C): a reserve holds only its own — on the live World of 10:27 UTC on 12-06 (world-2026-12-06-1027.json: 124,179
// gold, 15 slots free, the next expansion 224,000, 14 Enchanted Potions banked; the raid's window open in E.1–E3, its next opening
// 10.5 h ahead in E.2's kit) ──
{
  const f6 = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-06-1027.json", "utf8")) as { world: World }).world;
  const used6 = new Set(f6.bank.filter((b) => b.quantity > 0).map((b) => b.code)).size, now = f6.now, r = f6.raids!.enchanted_fairy;
  const open = { enchanted_fairy: { ...r, status: "active", start: now - 600_000, end: now + 12 * 3600e3 - 600_000, left: 900_000, total: 1_200_000, next: now + 86_400_000 - 600_000, spent: 0 } };
  type E = { cap: number; free?: number; potions?: number; raidGold?: number; open?: boolean; bids?: boolean };
  const w6 = (o: E): World => ({
    ...f6, current: {}, blocked: {}, bankSlots: o.free != null ? used6 + o.free : f6.bankSlots,
    bank: o.potions != null ? f6.bank.map((b) => (b.code === "enchanted_potion" ? { ...b, quantity: o.potions! } : b)) : f6.bank,
    stages: o.bids ? f6.stages!.map((s) => (s.name.startsWith("5") ? { ...s, bids: { lizard_skin: { max: 200 } } } : s)) : f6.stages,
    config: { ...DEFAULTS, ...f6.config, on: { ...DEFAULTS.on, ...f6.config.on }, market: { day: 50_000, piece: 20_000 }, expansionCap: o.cap, raidGold: o.raidGold ?? 0 } as World["config"],
    market: { orders: [{ id: "a1", code: "lizard_skin", price: 175, quantity: 25, account: "someone" }, { id: "a2", code: "egg", price: 15, quantity: 100, account: "someone" }], refs: { lizard_skin: trades(175), egg: trades(15) }, spent: 0, account: f6.characters[0].account, buys: [{ id: "b1", code: "lizard_skin", price: 157, quantity: 14, account: "someone" }] },
    ...(o.open ? { raids: open as World["raids"] } : {}),
  });
  const SKIN6: MarketNeed = { key: "src:lizard_skin", code: "lizard_skin", units: 25, label: "weaponcrafting 36 → 37 (Elderwood Staff ×7)", fit: 0.1, any: 0.1, via: TRAIN, chain: 40 };
  const EGG: MarketNeed = { key: "kit:egg", code: "egg", units: 100, label: "the raid's kit: Egg for Greater Health Potion", fit: 0, any: 0, kit: true, via: ["offer:kit:enchanted_fairy:greater_health_potion"] };
  const lines = (w: World): string => JSON.stringify(marketOffers(w, BUYER, [SKIN6, JASPER]).map((x) => [x.code, x.rule, x.units, x.why]));
  const raid = (w: World): string => { const c = P.raidChoice(w, "First"); return c ? `${c.members.map((m) => m.name).join(", ")}: ${c.kills} fights${c.waits ? `, waits: ${c.waits}` : ""}` : "no raid"; };
  const a = w6({ cap: 250_000, open: true }), a0 = w6({ cap: 112_000, open: true }), zero = (((P as Record<string, unknown>).reservesOf as typeof P.reservesOf | undefined)?.(a) ?? []).find((x) => x.name === "the next bank expansion");
  cases.push(["E.1 the cap 250,000, 15 slots free, 124,179 gold: no reserve (its line: not due), the market's lines as with the cap at 112,000, the raid's step taken", !reservesOf(a).length && !!zero?.why.includes("not due — 15 slots free") && lines(a) === lines(a0) && /First, Fifth, Fourth: \d+ fights$/.test(raid(a)),
    `reserves ${JSON.stringify(reservesOf(a))} · its line ${zero?.why} · the lines ${lines(a) === lines(a0) ? "the same" : `${lines(a)} vs ${lines(a0)}`} · raid ${raid(a)}`]);
  const b = w6({ cap: 250_000, free: 8, open: true, bids: true }), rb = reservesOf(b), sk = marketOffers(b, BUYER, [SKIN6])[0], bid = ((M as Record<string, unknown>).bidsOf as typeof M.bidsOf | undefined)?.(b, BUYER)?.find((l) => l.code === "lizard_skin");
  const kitW = w6({ cap: 250_000, free: 8 }), egg = marketOffers(kitW, BUYER, [EGG])[0];
  cases.push(["E.2 8 slots free, nothing to tidy: the reserve named; a fair purchase refused by it; a bid placed; the raid's kit inside 36 h bought; the raid's step (0-gold entry) taken", rb.length === 1 && rb[0].gold === 224_000 && sk?.rule === 4 && /the next bank expansion \(224,000: due/.test(sk.why) && bid?.act === "place" && egg?.rule === 0 && /First, Fifth, Fourth: \d+ fights$/.test(raid(b)),
    `reserves ${rb.map((x) => `${x.name} ${x.gold} (${x.why})`).join("; ")} · skin ${said(sk)} · bid ${bid ? `${bid.act} ×${bid.units} at ${bid.price}` : "none"} · egg ${said(egg)} · raid ${raid(b)}`]);
  const c = w6({ cap: 250_000, free: 8, open: true, potions: 0, raidGold: 15_000 });
  cases.push(["E.3 no Enchanted Potion, the entry a 5,000 toll a member, the bank's free gold short: the raid waits", /waits: .*the raid's entry takes 15,000 gold; the bank frees -/.test(raid(c)), raid(c)]);
}

let failed = 0;
for (const [name, pass, s] of cases) { console.log(`${pass ? "ok  " : "FAIL"} ${name}: ${s}`); if (!pass) failed++; }
console.log(failed ? `check-purse: ${failed} of ${cases.length} failed` : `check-purse: ${cases.length} cases ok`);
process.exit(failed ? 1 : 0);
