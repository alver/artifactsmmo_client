// Task 050: the cook's next food, no hunt while gold buys, the kitchen's ask — on the zero-call service's World of 09:34 UTC on
// 11-29 (scripts/fixtures/world-2026-11-29-0934.json: 14 pieces of obsidian and 3 bars banked, 36,549 gold, stage 2), every
// character on, World.merchants as the runtime gives it (1,700 gold an hour, the Gemstone Merchant every 30.2 h):
//   B. mat:cheese blocked for Third (11-29: 46 refused crafts, 047's guard), milk, raw beef and shrimp banked, the cook ahead due →
//      Third's step is Cooked Beef (on 763d580 the cook took cheese or nothing: no cook step at all);
//   C. the Gemstone Merchant not up (its last visit 20 h ago, every 30.2 h), the gold banked, a listed piece short of obsidian →
//      nobody hunts the Imp, the card says "buy: Gemstone Merchant (event), not up, last came …, every 30.2 h"; the bank's gold
//      at its floor and an income of 100 an hour → hunted;
//   D. raw chicken and gudgeon the bank's only raw, noCookAhead naming their foods → the kitchen's ask asks for Cooked Trout.
// The A part (a craft fits what it makes) is the scenarios craft-fits-products and craft-full-twice.
// On 763d580 B, C and D fail. node --import tsx scripts/check-cheese.mts
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { rank } from "../src/plan/planner/decide";
import { eventOf } from "../src/plan/planner/events";
import { needsOf } from "../src/plan/planner/needs";
import { fedNeed } from "../src/plan/planner/consumables";
import { setStageNeeds, setStageText, stageTick } from "../src/state/stage";
import type { Step, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-11-29-0934.json", "utf8")) as { world: World }).world;
const ALL = ["First", "Second", "Third", "Fourth", "Fifth"];
const RAW = ["raw_rat_meat", "apple", "egg", "trout", "raw_wolf_meat", "milk_bucket", "raw_beef", "shrimp", "raw_chicken", "gudgeon", "bass", "raw_porkchop", "raw_hellhound_meat"];
const LAST = fx.now - 20 * 3600e3; // the Gemstone Merchant's last visit, 20 h before the World
type M = { income: number; gaps: Record<string, number>; spent: number; last: Record<string, number> };
function worldOf(o: { bank?: Record<string, number>; gold?: number; merchants?: Partial<M>; noCookAhead?: string[]; blocked?: World["blocked"] } = {}): World {
  return {
    ...fx, current: {}, blocked: o.blocked ?? {}, bags: undefined, bankGold: o.gold ?? fx.bankGold,
    bank: [...fx.bank.filter((b) => !(b.code in (o.bank ?? {}))), ...Object.entries(o.bank ?? {}).filter(([, q]) => q > 0).map(([code, quantity]) => ({ code, quantity }))],
    config: { ...fx.config, on: Object.fromEntries(ALL.map((n) => [n, true])) },
    merchants: { income: 1700, gaps: { gemstone_merchant: 30.2 * 3600 }, spent: 0, last: { gemstone_merchant: LAST }, ...o.merchants },
    ...(o.noCookAhead ? { noCookAhead: o.noCookAhead } : {}),
  } as World;
}
const only = (raw: Record<string, number>): Record<string, number> => ({ ...Object.fromEntries(RAW.map((c) => [c, 0])), ...raw });
const said = (s: Step): string => `${s.reason?.rule} ${s.target}${s.work.kind === "kill" ? ` (${s.work.monster})` : ""} ×${s.units}`;
const hunts = (w: World): string[] => ALL.flatMap((n) => rank(n, w).supply.filter((c) => c.target.key === "src:piece_of_obsidian").map((c) => `${n} ${said(c.step)}`));
const cases: [string, boolean, string][] = [];

// ── B. the cook's next food: mat:cheese blocked → Cooked Beef ──
{
  const bank = only({ milk_bucket: 1222, raw_beef: 1542, shrimp: 1720 });
  const free = rank("Third", worldOf({ bank })).step;
  const blocked = rank("Third", worldOf({ bank, blocked: { "mat:cheese@Third": { until: fx.now + 6 * 3600e3, why: "stalled: its counter still for 37 min" } } })).step;
  cases.push(["B. mat:cheese blocked, milk, raw beef and shrimp banked, the cook ahead due → the cook's step is Cooked Beef",
    free.reason?.rule === "cook" && free.target === "mat:cheese" && blocked.reason?.rule === "cook" && blocked.target === "mat:cooked_beef",
    `not blocked: ${said(free)}; cheese blocked: ${said(blocked)} — ${blocked.why.slice(0, 160)}`]);
}

// ── C. no hunt while gold buys: not up, the gold banked → bought at the next visit; the card says its last visit ──
{
  const w = worldOf();
  const h = hunts(w);
  const short = needsOf(w).flatMap((r) => r.short.filter((s) => s.code === "piece_of_obsidian").map((s) => ({ piece: r.code, ...s })));
  setStageText(JSON.stringify({ stages: fx.stages }), fx.now);
  setStageNeeds(needsOf(w), w.now);
  const card = (stageTick(w)?.pieces ?? []).map((p) => `${p.code}: ${p.waits}`).filter((x) => /Piece of Obsidian/.test(x));
  const when = new Date(LAST).toISOString().slice(5, 16).replace("T", " ");
  const poor = worldOf({ gold: 20_000, merchants: { income: 100 } }), hp = hunts(poor);
  cases.push(["C. the Gemstone Merchant not up, the gold banked, a listed piece short of obsidian → nobody hunts the Imp, the card says buy, not up, its last visit and gap; little gold, a small income → hunted",
    !!eventOf("gemstone_merchant") && !h.length && short.length > 0 && short.every((s) => s.buy && !s.buy.up && s.buy.buyH === 0)
      && card.length > 0 && card.every((c) => c.includes(`buy: Gemstone Merchant (event), not up, last came ${when} UTC, every 30.2 h`)) && hp.length > 0,
    `hunts: ${h.join(", ") || "none"}; card: ${card.join(" | ").slice(0, 400)}; poor: ${hp[0] ?? "nobody"}`]);
}

// ── D. the kitchen's ask: chicken and gudgeon in noCookAhead are no food to wait for → trout asked ──
{
  const w = worldOf({ bank: only({ raw_chicken: 2936, gudgeon: 2193 }), noCookAhead: ["cooked_chicken", "cooked_gudgeon"] });
  const n = fedNeed(w);
  cases.push(["D. raw chicken and gudgeon the bank's only raw, noCookAhead naming their foods → the kitchen's ask asks for Cooked Trout",
    n?.code === "cooked_trout" && n.units > 0,
    n ? `ask: ${n.code ?? "none"} ×${n.units} — ${n.why}` : "no ask"]);
}

let bad = 0;
for (const [name, ok, detail] of cases) { console.log(`${ok ? "ok  " : "FAIL"} ${name}
     ${detail}`); if (!ok) bad++; }
console.log(bad ? `${bad} of ${cases.length} cases failed` : `OK (${cases.length} cases)`);
process.exit(bad ? 1 : 0);
