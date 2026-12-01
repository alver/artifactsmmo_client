// Task 065 (A): the exchange buys where gold is faster — rule 2 prices a purchase's gold at the fleet's measured income
// (World.merchants, state/income.ts) and buys when those hours with the trip are no more than the own chain's (MARKET_PAYS 1).
// On the live World of 12-01 12:52 UTC (scripts/fixtures/world-2026-12-01-1252.json, its config under this tree's DEFAULTS;
// income 2,207 gold an hour) with a made-up Grand Exchange — task 066: Skeleton Bone at 10, the gearcrafting training's leaf
// since the Royal Skeleton Armor trains (it was Snake Hide at 5, the Snakeskin Legs Armor's):
//   1. Skeleton Bone at 10 (the gate's bones, Second's skeleton hunt) → a worker's step
//      is `buy:skeleton_bone`, its why says both sides ("… gold is N h with the trip against N h to make");
//   2. the same ask above 1.25 × the reference → refused (rule 3), no buy step;
//   3. the day's purse spent (49,998 of 50,000) → wanted (rule 4), no buy step (10 left would buy 2 units: a batch is cut);
//   4. a food's raw on sale (Trout at 1, faster than fishing) → never bought (rule 1);
//   5. no World.merchants (or an income of 0) → goldPerHour: Skeleton Bone refused by rule 2, as before ("420 gold is 1.4 h …").
// On 0a2d060 rule 2 reads goldPerHour and half the own chain: case 1 fails (and 2–4, which reach rule 2 first).
//   node --import tsx scripts/check-exchange.mts
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { rank } from "../src/plan/planner/decide";
import { marketOffers } from "../src/plan/planner/market";
import type { Offer } from "../src/plan/planner/market";
import type { Market, MarketRef, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = JSON.parse(await readFile("scripts/fixtures/world-2026-12-01-1252.json", "utf8")) as { world: World };
const config = { ...DEFAULTS, ...fx.world.config, on: { ...DEFAULTS.on, ...fx.world.config.on } } as World["config"];
// the live bank (130,456 gold) less the floor (20,000) and the due expansion (112,000 under a cap of 112,000) leaves rule 4 no
// purse: the cases that are not about the purse give the bank 200,000
const w0: World = { ...fx.world, config, bankGold: 200_000 };
const WORKERS = ["Second", "Third", "Fourth"];
const trades = (price: number, n = 20): MarketRef => ({ price, n, from: "trades" });
const of = (orders: [string, number, number][], refs: Record<string, MarketRef>, extra: Partial<Market> = {}, w: World = w0): World =>
  ({ ...w, market: { orders: orders.map(([code, price, quantity], i) => ({ id: `o${i}`, code, price, quantity, account: "TheCarriedOne" })), refs, spent: 0, account: "someone", ...extra } });
const hide = (w: World): { who: string; o?: Offer; step: string; rule?: string }[] => WORKERS.map((n) => {
  const r = rank(n, w);
  return { who: n, o: r.market?.find((x) => x.code === "skeleton_bone"), step: r.step.target, rule: r.step.reason?.rule };
});
const said = (xs: ReturnType<typeof hide>): string => xs.map((x) => `${x.who}: ${x.step} [${x.rule}]${x.o ? ` — rule ${x.o.rule}: ${x.o.why}` : ""}`).join(" · ");
const HIDES: [string, number, number][] = [["skeleton_bone", 10, 100], ["skeleton_bone", 10, 100]];
const cases: [string, boolean, string][] = [];

// ── 1. Skeleton Bone at 10, a reference of 10 ──
{
  const xs = hide(of(HIDES, { skeleton_bone: trades(10) }));
  const buy = xs.find((x) => x.step === "buy:skeleton_bone");
  const ok = !!buy && buy.rule === "market" && /gold is [\d.]+ h with the trip against [\d.]+ h to make/.test(buy.o?.why ?? "") && buy.o?.rule === 0;
  cases.push(["1. Skeleton Bone at 10 → a worker buys it, the why with both sides", ok, said(xs)]);
}
// ── 2. the ask above 1.25 × the reference ──
{
  const xs = hide(of(HIDES, { skeleton_bone: trades(3) }));
  const ok = xs.every((x) => x.step !== "buy:skeleton_bone") && xs.some((x) => x.o?.rule === 3 && /above 1.25 × 3/.test(x.o.why));
  cases.push(["2. an ask above 1.25 × the reference → refused (rule 3)", ok, said(xs)]);
}
// ── 3. the day's purse spent ──
{
  const xs = hide(of(HIDES, { skeleton_bone: trades(10) }, { spent: 49_998 }));
  const ok = xs.every((x) => x.step !== "buy:skeleton_bone") && xs.some((x) => x.o?.rule === 4 && /wanted/.test(x.o.why));
  cases.push(["3. the day's gold spent (49,998 of 50,000: not one unit left) → wanted (rule 4)", ok, said(xs)]);
}
// ── 4. a food's raw (no food need on this World — potions off, food hunted by nobody: the need handed over as rank() would) ──
{
  const w = of([["trout", 1, 100]], { trout: trades(1) });
  const vs = marketOffers(w, "Third", [{ key: "src:trout", code: "trout", units: 50, label: "Cooked Trout for First", fit: 1, any: 1, cons: true }]);
  const ok = vs.length === 1 && vs[0].rule === 1 && vs[0].buyH < vs[0].ownH;
  cases.push(["4. a food's raw on sale (Trout at 1, faster than fishing) → never bought (rule 1)", ok, vs.map((o) => `${o.why} (${o.buyH.toFixed(2)} h against ${o.ownH.toFixed(2)} h)`).join(" · ") || "no verdict on trout"]);
}
// ── 5. no merchants; an income of 0 ──
{
  const none = hide(of(HIDES, { skeleton_bone: trades(10) }, {}, { ...w0, merchants: undefined }));
  const zero = hide(of(HIDES, { skeleton_bone: trades(10) }, {}, { ...w0, merchants: { ...w0.merchants!, income: 0 } }));
  const refused = (xs: ReturnType<typeof hide>): boolean => xs.every((x) => x.step !== "buy:skeleton_bone") && xs.some((x) => x.o?.rule === 2);
  cases.push(["5. no World.merchants, or an income of 0 → goldPerHour: refused by rule 2, as before", refused(none) && refused(zero), `${said(none)} ‖ income 0: ${said(zero)}`]);
}

let bad = 0;
for (const [name, ok, detail] of cases) {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}\n     ${detail}`);
  if (!ok) bad++;
}
console.log(bad ? `${bad} of ${cases.length} cases failed` : `OK (${cases.length} cases)`);
process.exit(bad ? 1 : 0);
