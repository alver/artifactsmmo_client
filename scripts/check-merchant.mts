// Task 049: bought where gold is faster; the kitchen's order — on the zero-call service's World of 09:34 UTC on 11-29
// (scripts/fixtures/world-2026-11-29-0934.json: 14 pieces of obsidian and 3 bars banked, 36,549 gold, stage 2), every
// character on, World.merchants as the runtime gives it (an income of 1,700 gold an hour, the Gemstone Merchant's mean gap):
//   1. listed pieces short of obsidian, the Gemstone Merchant up, the gold banked → its order buys the short amount within the
//      budgets, nobody hunts the Imp; the purchase banked, the bars and the piece follow (no candidate waits for it);
//   2. the merchant not up and buying faster (a 5 h gap against ~20 h at the Imp) → nobody hunts, the page's needs say
//      "buy: Gemstone Merchant, not up"; the demon's hour still counts its obsidian;
//   3. buying slower (a small income with the bank's gold at its floor) → hunted as today; the day's budget spent → no buy,
//      hunted; task 050 (C.1): a 30 h wait with the gold banked → nobody hunts (the wait is not counted: bought at the next visit);
//   4. the cooking holder with the cook ahead due and a piece's materials banked → the piece, then the cook;
//   5. noCookAhead names chicken and gudgeon → not cooked, beef and shrimp are; the field left out → chicken is cooked.
// On da45f10 cases 1, 2, 4 and 5 fail; 3 held on both (049's verdict; task 050 turned its 30 h wait into a purchase). node --import tsx scripts/check-merchant.mts
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { rank } from "../src/plan/planner/decide";
import { eventMembers, eventOf, spawnOf } from "../src/plan/planner/events";
import { needsOf } from "../src/plan/planner/needs";
import { baseParents } from "../src/plan/planner/consumables";
import * as supply from "../src/plan/planner/supply";
import { merchantOrder } from "../src/plan/events";
import type { ActiveEvent } from "../src/types/api";
import type { Step, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-11-29-0934.json", "utf8")) as { world: World }).world;
const ALL = ["First", "Second", "Third", "Fourth", "Fifth"];
const RAW = ["raw_rat_meat", "apple", "egg", "trout", "raw_wolf_meat", "milk_bucket", "raw_beef", "shrimp", "raw_chicken", "gudgeon", "bass", "raw_porkchop", "raw_hellhound_meat"];
const GAP = 30.2 * 3600; // the Gemstone Merchant's mean gap of 6 visits, 11-22 to 11-28 (the journal)
type M = { income: number; gaps: Record<string, number>; spent: number };
function worldOf(o: { bank?: Record<string, number>; gold?: number; merchants?: Partial<M>; up?: boolean; noCookAhead?: string[] } = {}): World {
  const ev = eventOf("gemstone_merchant")!, t = ev.maps[0];
  const shop = { name: ev.name, code: ev.code, map: { x: t.x, y: t.y, layer: t.layer, interactions: { content: { type: "npc", code: ev.content.code } } }, expiration: new Date(fx.now + 3600e3).toISOString(), created_at: new Date(fx.now).toISOString() } as unknown as ActiveEvent;
  return {
    ...fx, current: {}, blocked: {}, bags: undefined, bankGold: o.gold ?? fx.bankGold, events: o.up ? [...fx.events, shop] : fx.events,
    bank: [...fx.bank.filter((b) => !(b.code in (o.bank ?? {}))), ...Object.entries(o.bank ?? {}).filter(([, q]) => q > 0).map(([code, quantity]) => ({ code, quantity }))],
    config: { ...fx.config, on: Object.fromEntries(ALL.map((n) => [n, true])) },
    merchants: { income: 1700, gaps: { gemstone_merchant: GAP }, spent: 0, ...o.merchants },
    ...(o.noCookAhead ? { noCookAhead: o.noCookAhead } : {}),
  } as World;
}
const said = (s: Step): string => `${s.reason?.rule} ${s.target}${s.work.kind === "kill" ? ` (${s.work.monster})` : ""} ×${s.units}`;
/** Every candidate of every character that hunts obsidian (a src: leaf of it). */
const hunts = (w: World): string[] => ALL.flatMap((n) => rank(n, w).supply.filter((c) => c.target.key === "src:piece_of_obsidian").map((c) => `${n} ${said(c.step)}`));
const buysOf = (w: World): { code: string; qty: number; price: number }[] => (supply as { npcBuys?: typeof supply.npcBuys }).npcBuys?.(w, baseParents(w, ""), "gemstone_merchant") ?? [];
const obsidian = (w: World) => needsOf(w).flatMap((r) => r.short.filter((s) => s.code === "piece_of_obsidian").map((s) => ({ piece: r.code, ...s })));
const cases: [string, boolean, string][] = [];

// ── 1. the merchant up, the gold banked → bought within the budgets, nobody hunts, the piece follows ──
{
  const w = worldOf({ up: true });
  const buys = buysOf(w), n = buys.find((b) => b.code === "piece_of_obsidian")?.qty ?? 0;
  const o = merchantOrder("gemstone_merchant", w.bank, w.bankGold, w.characters, {}, () => false, Infinity, [], buys);
  const item = o?.items.find((it) => it.kind === "buy" && it.code === "piece_of_obsidian");
  const qty = item?.kind === "buy" ? item.quantity : 0;
  const shorts = obsidian(w), short = shorts.reduce((s, x) => s + x.qty, 0);
  const within = qty * 350 <= 25_000 && qty * 350 <= w.bankGold - 20_000 && shorts.every((x) => x.qty * 350 <= 10_000);
  const h = hunts(w);
  // the purchase banked (the gold paid): the bars and the pieces follow — nothing waits for the merchant, nobody hunts
  // task 062: a roomy bank — with the obsidian banked the tidy (the rare ingredients' pieces) would go first, and it is not this case
  const after = { ...worldOf({ up: true, bank: { piece_of_obsidian: 14 + qty }, gold: w.bankGold - qty * 350 }), bankSlots: undefined };
  const chain = ALL.flatMap((n2) => rank(n2, after).supply.filter((c) => c.target.key === "mat:obsidian_bar" || c.target.key.startsWith("gear:")).map((c) => `${n2} ${c.target.key}`));
  cases.push(["1. the merchant up, the gold banked → its order buys the short amount within the budgets, nobody hunts the Imp, the bars and the piece follow",
    qty > 0 && qty === n && qty === short && within && !h.length && !buysOf(after).length && chain.some((c) => c.endsWith("mat:obsidian_bar")) && !hunts(after).length,
    `order: ${o?.text ?? "none"}; short ${short} (${shorts.map((x) => `${x.piece} ${x.qty}`).join(", ")}); hunts: ${h.join(", ") || "none"}; after: ${chain.slice(0, 6).join(", ") || "nothing"}`]);
}

// ── 2. not up, buying faster → nobody hunts, the needs say "buy: …, not up"; the demon's hour counts the obsidian ──
{
  const w = worldOf({ merchants: { gaps: { gemstone_merchant: 5 * 3600 } } });
  const h = hunts(w), s = obsidian(w);
  const b = s.find((x) => x.buy)?.buy;
  const e = spawnOf(eventOf("portal_demon")!, w.now)!;
  const p = eventMembers(e, { ...w, events: [e] });
  cases.push(["2. not up, buying faster → nobody hunts, the needs say buy (the merchant, not up, the price, who goes, both times); the demon's hour counts its obsidian",
    !h.length && !!b && b.name === "Gemstone Merchant" && !b.up && b.price === 350 && !!(b as { who?: string }).who && b.buyH <= b.huntH && /Piece of Obsidian/.test(p.line) && p.members.length > 0,
    `hunts: ${h.join(", ") || "none"}; needs: ${s.map((x) => `${x.piece} ${x.qty} ${x.buy ? `buy ${x.buy.up ? "up" : "not up"}, ${x.buy.qty} at ${x.buy.price}, ${(x.buy as { who?: string }).who}, ${x.buy.buyH.toFixed(1)} h against ${x.buy.huntH.toFixed(1)} h` : x.source}`).join("; ")}; demon: ${p.line.slice(0, 260)}`]);
}

// ── 3. buying slower → hunted; the day's budget spent → no buy, hunted ──
{
  const poor = worldOf({ up: true, gold: 20_000, merchants: { income: 100 } }), slow = worldOf(), spent = worldOf({ up: true, merchants: { spent: 25_000 } });
  const [a, b, c] = [hunts(poor), hunts(slow), hunts(spent)];
  cases.push(["3. buying slower (a small income, the gold at its floor) → hunted; a 30 h wait, the gold banked → nobody hunts (task 050); the day's budget spent → no buy, hunted",
    a.length > 0 && !b.length && c.length > 0 && !buysOf(poor).length && !buysOf(spent).length,
    `poor: ${a[0] ?? "nobody"}; a 30 h wait: ${b[0] ?? "nobody"}; spent: ${c[0] ?? "nobody"}, buys ${JSON.stringify(buysOf(spent))}`]);
}

// ── 4. the cooking holder: a piece's materials banked → the piece before the cook ahead, then the cook ──
{
  // task 054: a roomy bank — with 17 slots free the tidy goes first once the piece is made (the solves that kept the Hard Leather
  // Pants moved with the walls' sets), and the tidy is not what this case tests (052's rule for the mechanism checks)
  const roomy = (w: World): World => ({ ...w, bankSlots: undefined });
  const piece = rank("Third", roomy(worldOf({ bank: { obsidian_bar: 6, piece_of_obsidian: 0 } }))).step;
  const made = piece.work.kind === "craft" ? piece.work.code : "";
  const then = rank("Third", roomy(worldOf({ bank: { obsidian_bar: 0, piece_of_obsidian: 0, ...(made ? { [made]: 1 } : {}) } }))).step;
  cases.push(["4. the cooking holder, the cook ahead due and a piece's materials banked → the piece, then the cook",
    piece.target.startsWith("gear:") && /a piece first/.test(piece.why) && then.reason?.rule === "cook",
    `first: ${said(piece)} — ${piece.why.slice(0, 120)}; then: ${said(then)} — ${then.why.slice(0, 120)}`]);
}

// ── 5. noCookAhead: chicken and gudgeon stay raw, beef and shrimp are cooked; the field left out → chicken cooked ──
{
  const only = (raw: Record<string, number>) => ({ bank: { ...Object.fromEntries(RAW.map((c) => [c, 0])), ...raw } });
  const NO = ["cooked_chicken", "cooked_gudgeon"];
  const cheap = rank("Third", worldOf({ ...only({ raw_chicken: 2936, gudgeon: 2193 }), noCookAhead: NO })).step;
  const rich = rank("Third", worldOf({ ...only({ raw_beef: 1542, shrimp: 1720, raw_chicken: 2936, gudgeon: 2193 }), noCookAhead: NO })).step;
  const all = rank("Third", worldOf(only({ raw_chicken: 2936, gudgeon: 2193 }))).step;
  cases.push(["5. noCookAhead names chicken and gudgeon → not cooked, beef and shrimp are; the field left out → chicken cooked",
    cheap.reason?.rule !== "cook" && rich.reason?.rule === "cook" && ["mat:cooked_beef", "mat:cooked_shrimp"].includes(rich.target) && all.reason?.rule === "cook" && all.target === "mat:cooked_chicken",
    `chicken and gudgeon only: ${said(cheap)}; with beef and shrimp: ${said(rich)}; no field: ${said(all)}`]);
}

let bad = 0;
for (const [name, ok, detail] of cases) { console.log(`${ok ? "ok  " : "FAIL"} ${name}
     ${detail}`); if (!ok) bad++; }
console.log(bad ? `${bad} of ${cases.length} cases failed` : `OK (${cases.length} cases)`);
process.exit(bad ? 1 : 0);
