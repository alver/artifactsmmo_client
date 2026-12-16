// Task 118: the portal's obsidian — a merchant's purchase named by the stage, outside the day's gold — on the live World of 12-16 20:29
// UTC (scripts/fixtures/world-2026-12-16-2029.json: 410,059 gold banked, 154 Pieces of Obsidian and 12 bars, making_a_nether_portal 109 of
// 250, the Gemstone Merchant every 27.7 h, Fourth's bag 217), nothing running, stage 5 with making_a_nether_portal listed and
// `"merchant": { "piece_of_obsidian": { "for": "making_a_nether_portal", "max": 350, "gold": 150000 } }`, goldDay 30,000 with 9,080 spent;
// the merchants' order as state/eventorders.ts makes it (the bank's gold less the reserves but its own, the stage's purchases first):
//   1. the Gemstone Merchant up: the order buys 410 (143,500) in the trips Fourth's bag asks; the day's own sum and what is left of the
//      day do not move; the line shows it apart;
//   2. no merchant up: no decision of the five holds a kill, gather, purchase or bid of the piece; Fourth smelts what the bank feeds
//      under `short`; the reserve's line names the Gemstone Merchant, its last visit and its gap; the 143,500 reserved by name — an
//      exchange purchase that needs them waits, the backpacks still fit;
//   3. "max": 349 — nothing bought, said; "gold": 120000 — nothing bought, said; nobody hunts it;
//   4. 105,000 banked (100,000 above the floor and the reserves): the units that fit, the rest wanted;
//   5. the 410 banked: no purchase, the 141 bars smelted under `short`; done, the line is inert;
//   6. listed with no `merchant` line: the bill's hunters named; the code off the list and no line: the five decisions as the stage
//      without either (the same on the start's commit: its red run);
//   7. goldDay 0: the same purchase; a `for` the stage does not list: nothing bought, the reader's line;
//   8. a code no event's merchant sells for gold, a `max` that is no number: left out, the warnings.
// On 0419705 (the start) all eight fail (D:/Temp/ammo-118/red-check-stage-merchant.txt); 6's second half (the five decisions off the list)
// reads the same there.
// npm run check -- check-stage-merchant
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { rank } from "../src/plan/planner/decide";
import { dayLeft } from "../src/plan/planner/stock";
import { reservedGold, reservesOf } from "../src/plan/planner/party";
import { isOn } from "../src/plan/planner/gates";
import { parseStages } from "../src/plan/planner/stage";
import * as S from "../src/plan/planner/supply";
import * as M from "../src/plan/planner/market";
import { baseParents } from "../src/plan/planner/consumables";
import { merchantOrder } from "../src/plan/events";
import { goldLine, goldOfDay } from "../src/lib/goldday";
import type { MarketNeed } from "../src/plan/planner/market";
import type { Stage, Step, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-16-2029.json", "utf8")) as { world: World }).world;
const DAY = new Date(fx.now).toISOString().slice(0, 10), PORTAL = "making_a_nether_portal", PIECE = "piece_of_obsidian";
const LINE = { [PIECE]: { for: PORTAL, max: 350, gold: 150_000 } };
type O = { gold?: number; cap?: number; bank?: Record<string, number>; line?: Stage["merchant"] | null; list?: boolean; up?: string; progress?: number; market?: World["market"] };
/** The fixture: stage 5 lists the portal (`list` false: not) with `line` (null: none), `up` an event's merchant up, `progress` the
 *  portal's, `bank` codes set. */
const worldOf = (o: O = {}): World => {
  const line = o.line === undefined ? LINE : o.line ?? undefined;
  const stages = fx.stages!.map((s) => (s.name.startsWith("5") ? { ...s, achievements: [...(s.achievements ?? []), ...(o.list === false ? [] : [PORTAL])], merchant: line } : s));
  const ev = o.up ? [{ name: o.up, code: o.up, map: { x: 0, y: 0, layer: "overworld", interactions: { content: { type: "npc", code: o.up } } }, previous_map: {}, duration: 90, expiration: new Date(fx.now + 3.6e6).toISOString(), created_at: new Date(fx.now).toISOString() }] : [];
  return {
    ...fx, current: {}, blocked: {}, events: ev as unknown as World["events"], bankGold: o.gold ?? fx.bankGold, spentDay: { day: DAY, gold: 9_080 }, stages, market: o.market,
    bank: [...fx.bank.filter((b) => !(b.code in (o.bank ?? {}))), ...Object.entries(o.bank ?? {}).filter(([, q]) => q > 0).map(([code, quantity]) => ({ code, quantity }))],
    achievements: fx.achievements.map((a) => (a.code === PORTAL && o.progress != null ? { ...a, ...(o.progress >= 250 ? { completed_at: new Date(fx.now).toISOString() } : {}), objectives: a.objectives.map((x) => ({ ...x, progress: o.progress! })) } : a)),
    config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on }, goldDay: o.cap ?? 30_000 } as World["config"],
  } as World;
};
/** A stage file of stage 5 alone as the fixture holds it, `s5` its fields replaced (stage.ts parseStages reads it). */
const file5 = (s5: Record<string, unknown>): string => { const s = fx.stages!.find((x) => x.name.startsWith("5"))!; return JSON.stringify({ stages: [{ name: s.name, fighters: s.fighters, achievements: s.achievements, ...s5 }] }); };
/** The stage's purchases (supply.ts namedBuys; on the start's commit none: its caller had no such line). */
const namedOf = (w: World): ReturnType<typeof S.namedBuys> => (S.namedBuys ? S.namedBuys(w) : { buys: [], out: [] });
const on = (w: World) => w.characters.filter((c) => isOn(c.name, w));
/** The merchants' order as orderFor makes it: the stage's purchases first, the bank's gold less the reserves but this merchant's own. */
const order = (w: World, npc = "gemstone_merchant", bag = 217) => merchantOrder(npc, w.bank, w.bankGold - reservedGold(w, npc), w.characters, {}, () => false, bag, on(w),
  [...namedOf(w).buys.filter((b) => b.npc === npc).map((b) => ({ code: b.code, qty: b.qty, price: b.price, outside: true as const })), ...S.npcBuys(w, baseParents(w, ""), npc)], [], dayLeft(w));
const items = (o: ReturnType<typeof order>): string => (o?.stage ?? []).map((it) => (it.kind === "buy" ? `buy ${it.quantity}` : it.kind)).join(", ");
const bought = (o: ReturnType<typeof order>): number => (o?.stage ?? []).reduce((t, it) => t + (it.kind === "buy" && it.code === PIECE ? it.quantity : 0), 0);
const NAMES = ["First", "Second", "Third", "Fourth", "Fifth"];
const said = (s: Step): string => `${s.character} [${s.reason?.rule}] ${s.target} ×${s.units} — ${s.why.slice(0, 150)}`;
/** A step that hunts, gathers, buys or bids for the piece. */
const touches = (s: Step): boolean => s.target.includes(PIECE) || JSON.stringify(s.work).includes(PIECE) || (s.sources ?? []).some((x) => x.code === PIECE) || /supply: Piece of Obsidian/.test(s.why);
const g = (n: number): string => Math.round(n).toLocaleString("en-US");
const cases: [string, boolean, string][] = [];
const built = (name: string, f: () => [boolean, string]): void => { try { const [ok, d] = f(); cases.push([name, ok, d]); } catch (e) { cases.push([name, false, `not built: ${(e as Error).message.slice(0, 200)}`]); } };
const reserveLine = (w: World): string => reservesOf(w).filter((r) => r.npc || r.name === "the stage's purchase").map((r) => `${r.name} ${g(r.gold)} (${r.why})`).join("; ") || "none";

built("1. the Gemstone Merchant up: the order buys 410 (143,500) in the trips Fourth's bag (217) asks; the day's own sum and what is left of it do not move; the line shows it apart", () => {
  const w = worldOf({ up: "gemstone_merchant" }), o = order(w), n = bought(o);
  const before = [{ k: "spend", what: "fare", code: "gold", q: 9_080 }];
  const recs = (o?.stage ?? []).flatMap((it, i) => (it.kind === "buy" ? [{ k: "spend", what: "gold", code: "gold", q: it.quantity * 350, item: PIECE, for: `pl:int:merchant:stage:gemstone_merchant:${i}` }] : []));
  const d0 = goldOfDay(before), d1 = goldOfDay([...before, ...recs]), left1 = dayLeft({ ...w, spentDay: { day: DAY, gold: d1.own } });
  const text = goldLine(30_000, d1);
  return [n === 410 && items(o) === "deposit-all, buy 217, deposit-all, buy 193, deposit-all" && /buy 410 Piece of Obsidian/.test(o?.text ?? "") && d1.own === d0.own && d1.stage === 143_500 && left1 === dayLeft(w) && dayLeft(w) === 20_920 && /; the stage's purchase 143,500$/.test(text),
    `order: ${o?.text ?? "none"} — ${items(o)}\n     the day's own ${g(d0.own)} → ${g(d1.own)}, left ${g(dayLeft(w))} → ${g(left1)}; ${text}`];
});
built("2. no merchant up: none of the five hunts, gathers, buys or bids for the piece; Fourth smelts what the bank feeds under `short`; the reserve names the merchant, its last visit and its gap; an exchange purchase behind it waits, the backpacks fit", () => {
  const w = worldOf(), steps = NAMES.map((n) => rank(n, w).step), four = steps[3];
  const r = reservesOf(w).find((x) => x.npc === "gemstone_merchant");
  // 148,600 banked: 100 above the floor and the reserve — 25 skins at 175 (4,375) wait behind it; with 143,500 more they are bought
  const SKIN: MarketNeed = { key: "gear:made_up", code: "lizard_skin", units: 25, label: "a piece nobody of ours makes", fit: 0.1, any: 0.1, bought: true };
  const mk = (gold: number): World => worldOf({ gold, cap: 0, market: { orders: [{ id: "o1", code: "lizard_skin", price: 175, quantity: 25, account: "someone" }], refs: { lizard_skin: { price: 175, n: 9, from: "trades" } }, spent: 0, account: fx.characters[0].account ?? "me" } as World["market"] });
  const buy = M.marketOffers(mk(148_600), "Fourth", [SKIN])[0], free = M.marketOffers(mk(148_600 + 143_500), "Fourth", [SKIN])[0];
  const packs = order(w, "nomadic_merchant", 213);
  return [steps.every((s) => !touches(s)) && four.reason?.rule === "short" && four.target === `ach:${PORTAL}:0` && four.units === 38 && !four.sources && four.withdraw?.[PIECE] === 152
    && r?.gold === 143_500 && /Gemstone Merchant \(not up, last came \d\d-\d\d \d\d:\d\d UTC, every 27\.7 h\), 410 at 350/.test(r.why)
    && buy?.rule === 4 && /Piece of Obsidian ×410/.test(buy.why) && free?.rule === 0 && free.units === 25 && /buy 2 Backpack/.test(packs?.text ?? ""),
    `${steps.map(said).join("\n     ")} (takes ${JSON.stringify(four.withdraw)})\n     reserved: ${reserveLine(w)}\n     the exchange: ${buy ? `rule ${buy.rule}: ${buy.why.slice(0, 170)}` : "no line"} (with 143,500 more: rule ${free?.rule}, ×${free?.units})\n     the Nomadic Merchant: ${packs?.text ?? "none"}`];
});
built("3. \"max\": 349 — nothing bought, said; \"gold\": 120000 — nothing bought, said; nobody hunts it", () => {
  const a = worldOf({ up: "gemstone_merchant", line: { [PIECE]: { ...LINE[PIECE], max: 349 } } }), b = worldOf({ up: "gemstone_merchant", line: { [PIECE]: { ...LINE[PIECE], gold: 120_000 } } });
  const sa = NAMES.map((n) => rank(n, a).step), sb = NAMES.map((n) => rank(n, b).step);
  return [bought(order(a)) === 0 && bought(order(b)) === 0 && /sells it at 350, above the stage's 349/.test(reserveLine(a)) && /410 at 350, 143,500 above the stage's 120,000/.test(reserveLine(b)) && [...sa, ...sb].every((s) => !touches(s)),
    `max 349: order ${order(a)?.text ?? "none"}; ${reserveLine(a)}\n     gold 120,000: order ${order(b)?.text ?? "none"}; ${reserveLine(b)}\n     hunted by nobody: ${[...sa, ...sb].filter(touches).map(said).join("; ") || "yes"}`];
});
built("4. 105,000 banked (100,000 above the floor and the reserves): the units that fit — 285 —, the rest at the next visit", () => {
  const w = worldOf({ up: "gemstone_merchant", gold: 105_000 }), o = order(w), after = worldOf({ gold: 5_250, bank: { [PIECE]: 154 + bought(o) } });
  return [bought(o) === 285 && items(o) === "deposit-all, buy 217, deposit-all, buy 68, deposit-all" && namedOf(after).buys[0]?.qty === 125,
    `order: ${o?.text ?? "none"} — ${items(o)}; after it: ${reserveLine(after)}`];
});
built("5. the 410 banked: no purchase, the 141 bars smelted under `short`; done, the line is inert", () => {
  const w = worldOf({ up: "gemstone_merchant", bank: { [PIECE]: 564 } }), four = rank("Fourth", w).step, done = worldOf({ up: "gemstone_merchant", progress: 250, bank: { [PIECE]: 0, obsidian_bar: 153 } });
  return [bought(order(w)) === 0 && !namedOf(w).buys.length && four.reason?.rule === "short" && four.target === `ach:${PORTAL}:0` && /141 Obsidian Bar left/.test(four.why) && reserveLine(done) === "none" && bought(order(done)) === 0,
    `order: ${order(w)?.text ?? "none"}; ${said(four)}\n     done: order ${order(done)?.text ?? "none"}, reserved ${reserveLine(done)}`];
});
built("6. listed with no `merchant` line: the bill hunted (its own step sources the imps); the code off the list and no line: the five decisions as with neither", () => {
  const w = worldOf({ line: null }), c = rank("Fourth", w).objectives.find((x) => x.target.key === `ach:${PORTAL}:0`), src = c?.step.sources?.find((x) => x.code === PIECE);
  const off = worldOf({ line: null, list: false }), none = { ...off, stages: fx.stages };
  const a = NAMES.map((n) => said(rank(n, off).step)), b = NAMES.map((n) => said(rank(n, none).step));
  return [src?.work.kind === "kill" && JSON.stringify(a) === JSON.stringify(b),
    `Fourth's portal: ${c ? `${said(c.step)}; sources ${JSON.stringify(c.step.sources)}` : "no candidate"}\n     off the list: ${a.join("\n     ")}\n     ${JSON.stringify(a) === JSON.stringify(b) ? "the same" : `DIFFERS: ${b.join(" | ")}`} with the stage as stored`];
});
built("7. goldDay 0: the same purchase; a `for` the stage does not list: nothing bought, the reader's line", () => {
  const w = worldOf({ up: "gemstone_merchant", cap: 0 });
  const p = parseStages(file5({ merchant: LINE })), st = p.stages.find((s) => s.name.startsWith("5"));
  return [bought(order(w)) === 410 && !st?.merchant && p.unknown.some((u) => /merchant\.piece_of_obsidian \(making_a_nether_portal not on the stage's achievements\)/.test(u)),
    `goldDay 0: ${order(w)?.text ?? "none"}; not listed: ${p.unknown.filter((u) => u.includes("merchant")).join("; ") || "no line"}`];
});
built("8. a code no event's merchant sells for gold, a `max` that is no number: left out, the warnings", () => {
  const s5 = fx.stages!.find((x) => x.name.startsWith("5"))!;
  const p = parseStages(file5({ achievements: [...(s5.achievements ?? []), PORTAL], merchant: { obsidian_bar: LINE[PIECE], [PIECE]: { ...LINE[PIECE], max: "350" }, copper_ore: { ...LINE[PIECE], for: "no_such" } } })), st = p.stages.find((s) => s.name.startsWith("5")), u = p.unknown.filter((x) => x.includes("merchant"));
  return [!st?.merchant && u.length === 3 && u.some((x) => /merchant\.obsidian_bar \(no event's merchant sells it for gold\)/.test(x)) && u.some((x) => /merchant\.piece_of_obsidian \(`max` not a price\)/.test(x)),
    u.join("; ") || "no line"];
});

let bad = 0;
for (const [name, ok, detail] of cases) { console.log(`${ok ? "ok  " : "FAIL"} ${name}\n     ${detail}`); if (!ok) bad++; }
console.log(bad ? `${bad} of ${cases.length} cases failed` : `OK (${cases.length} cases)`);
process.exit(bad ? 1 : 0);
