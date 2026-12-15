// Task 113: a backpack for the fighters too, bought outside the day's gold — on the live World of 12-14 14:06 UTC
// (scripts/fixtures/world-2026-12-14-1406.json: all five on, First and Fifth in satchels, the three workers in backpacks, no backpack
// banked, the maps all held), nothing running, the Nomadic Merchant's order as state/eventorders.ts makes it (the bank's gold less
// the reserves by name, the characters that are on, the day's ceiling left as `spend`), nothing sold, goldDay 30,000 with 3,700 spent:
//   1. 297,000 banked: 2 Backpacks (100,000); the day's sum does not move, what is left of the day is as before it;
//   2. 60,000 banked: 1 (the floor kept), the second waits for the next visit;
//   3. a reserve by name leaves under 50,000 — an expansion due (the stage's bank 210 at 190 slots, the next 224,000), a stage's buy
//      whose `when` is held (8 Mithril Rings asked, 6 held, a Cultist Cloak held: 40,000) —: none; the same gold with no reserve buys one;
//   4. goldDay 0: the same two;
//   5. one backpack banked, both fighters lacking: one kill step's `wear` names it, the other's (its pool after the first's booking) not.
// On ea8735a 1–4 fail (the wishlist wished none for a fighter and spent inside the day's 26,300); 5 holds on both (wears.ts lacking).
// npm run check -- check-backpack
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { rank } from "../src/plan/planner/decide";
import { dayLeft } from "../src/plan/planner/stock";
import { reservedGold } from "../src/plan/planner/party";
import { isOn } from "../src/plan/planner/gates";
import { merchantOrder } from "../src/plan/events";
import { goldOfDay } from "../src/lib/goldday";
import type { Step, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-14-1406.json", "utf8")) as { world: World }).world;
const DAY = new Date(fx.now).toISOString().slice(0, 10);
type O = { gold?: number; cap?: number; bank?: Record<string, number>; patch?: Partial<World>; current?: World["current"] };
const worldOf = (o: O = {}): World => ({
  ...fx, current: o.current ?? {}, blocked: {}, events: [], bankGold: o.gold ?? fx.bankGold, spentDay: { day: DAY, gold: 3_700 },
  bank: [...fx.bank.filter((b) => !(b.code in (o.bank ?? {}))), ...Object.entries(o.bank ?? {}).filter(([, q]) => q > 0).map(([code, quantity]) => ({ code, quantity }))],
  config: { ...DEFAULTS, ...fx.config, goldDay: o.cap ?? 30_000 } as World["config"], ...o.patch,
} as World);
/** The merchant's order as orderFor makes it (nothing sold, no letGo, no planner's purchase). */
const order = (w: World) => merchantOrder("nomadic_merchant", w.bank, w.bankGold - reservedGold(w), w.characters, {}, () => false, 213, w.characters.filter((c) => isOn(c.name, w)), [], [], dayLeft(w));
const packs = (w: World): number => (order(w)?.items ?? []).reduce((t, it) => t + (it.kind === "buy" && it.code === "backpack" ? it.quantity : 0), 0);
const g = (n: number): string => Math.round(n).toLocaleString("en-US");
const cases: [string, boolean, string][] = [];
const built = (name: string, f: () => [boolean, string]): void => { try { const [ok, d] = f(); cases.push([name, ok, d]); } catch (e) { cases.push([name, false, `not built: ${(e as Error).message.slice(0, 160)}`]); } };

built("1. 297,000 banked: the order buys 2 Backpacks (100,000); the day's sum does not move, what is left of the day is as before it", () => {
  const w = worldOf({ gold: 297_000 }), o = order(w), n = packs(w);
  // the day's records: the 3,700 spent, then the purchase's echo (one npc/buy of the whole quantity: one `spend` record)
  const before = [{ k: "spend", what: "fare", code: "gold", q: 3_700 }], after = [...before, { k: "spend", what: "gold", code: "gold", q: n * 50_000, item: "backpack", for: "pl:int:merchant:nomadic_merchant:0" }];
  const d0 = goldOfDay(before), d1 = goldOfDay(after) as ReturnType<typeof goldOfDay> & { backpack?: number };
  const left1 = dayLeft({ ...w, spentDay: { day: DAY, gold: d1.own } });
  return [n === 2 && d1.own === d0.own && d1.backpack === 100_000 && left1 === dayLeft(w) && dayLeft(w) === 26_300,
    `order: ${o?.text ?? "none"}; the day's own ${g(d0.own)} → ${g(d1.own)}, a backpack ${g(d1.backpack ?? 0)}; left of the day ${g(dayLeft(w))} → ${g(left1)}; reserved ${g(reservedGold(w))}`];
});
built("2. 60,000 banked: it buys 1 (the floor kept); the second waits for the next visit", () => {
  const w = worldOf({ gold: 60_000 });
  return [packs(w) === 1, `order: ${order(w)?.text ?? "none"}`];
});
built("3. a reserve by name leaves under 50,000 — an expansion due, a stage's buy whose `when` is held: none bought; the same gold with no reserve: one", () => {
  const due = worldOf({ gold: 260_000, patch: { bankTo: 210, nextExpansion: 224_000 } as Partial<World> });
  // the stage asks 8 Mithril Rings (6 held) while a Cultist Cloak is held (one banked, two worn): 2 at its max of 20,000 reserved
  const rings = (gold: number, count: number) => worldOf({ gold, patch: { stages: fx.stages!.map((s) => (s.buy?.mithril_ring ? { ...s, buy: { ...s.buy, mithril_ring: { ...s.buy.mithril_ring, count } } } : s)) } });
  const r = reservedGold(rings(0, 8)), ring = rings(r + 5_000 + 49_000, 8), none = rings(r + 5_000 + 49_000, 2);
  return [reservedGold(due) >= 224_000 && packs(due) === 0 && r === 40_000 && packs(ring) === 0 && reservedGold(none) === 0 && packs(none) === 1,
    `the expansion due: reserved ${g(reservedGold(due))}, ${g(due.bankGold)} banked, order ${order(due)?.text ?? "none"}; the stage's rings: reserved ${g(r)}, ${g(ring.bankGold)} banked, order ${order(ring)?.text ?? "none"}; the same gold, no reserve: ${order(none)?.text ?? "none"}`];
});
built("4. goldDay 0: the same two, their gold counted apart", () => {
  const w = worldOf({ gold: 297_000, cap: 0 }), d = goldOfDay([{ k: "spend", what: "gold", code: "gold", q: 100_000, item: "backpack" }]) as ReturnType<typeof goldOfDay> & { backpack?: number };
  return [packs(w) === 2 && d.own === 0 && d.backpack === 100_000, `order: ${order(w)?.text ?? "none"}; the day's own ${g(d.own)}, a backpack ${g(d.backpack ?? 0)}`];
});
built("5. one backpack banked, both fighters lacking: one kill step's `wear` names it, the other's does not", () => {
  /** `name`'s steps down its order, each taken blocked in turn, to its first kill step (at most 20). */
  const kill = (name: string, w: World): Step => {
    const blocked: World["blocked"] = {};
    for (let i = 0; ; i++) {
      const s = rank(name, { ...w, blocked }).step;
      if (s.work.kind === "kill" || i >= 20 || s.as === "fallback") return s;
      blocked[`${s.target}@${name}`] = { until: fx.now + 864e5, why: "check" };
    }
  };
  const w = worldOf({ bank: { backpack: 1 } }), first = kill("First", w), fifth = kill("Fifth", { ...w, current: { First: first } });
  const alone = kill("Fifth", w);
  return [first.work.kind === "kill" && first.wear?.bag === "backpack" && fifth.work.kind === "kill" && fifth.wear?.bag !== "backpack" && alone.wear?.bag === "backpack",
    `First ${first.target}: bag ${first.wear?.bag ?? "-"}; Fifth after it ${fifth.target}: bag ${fifth.wear?.bag ?? "-"}; Fifth alone: bag ${alone.wear?.bag ?? "-"}`];
});

let bad = 0;
for (const [name, ok, detail] of cases) { console.log(`${ok ? "ok  " : "FAIL"} ${name}\n     ${detail}`); if (!ok) bad++; }
console.log(bad ? `${bad} of ${cases.length} cases failed` : `OK (${cases.length} cases)`);
process.exit(bad ? 1 : 0);
