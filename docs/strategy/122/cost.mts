// Task 122: what a decision's stock plans cost on the copy — stockPlans and eventStocks on a fresh World (no memo), with and without the
// chat's lines (LIST as decide.mts). No request, no storage.
import { readFileSync } from "node:fs";
(globalThis as { localStorage?: unknown }).localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 };
(globalThis as { fetch: unknown }).fetch = () => Promise.reject(new Error("no request"));
const { setDataReader } = await import("../../../src/catalog/load");
const { loadCatalog } = await import("../../../src/catalog");
const { loadAtlas } = await import("../../../src/catalog/atlas");
const { stockPlans, eventStocks, stocksOf } = await import("../../../src/plan/planner/consumables");
const { rank } = await import("../../../src/plan/planner/decide");
const { DEFAULTS } = await import("../../../src/plan/planner/config");
setDataReader(async (n: string) => JSON.parse(readFileSync(`public/data/${n}.json`, "utf8")));
await loadCatalog(); await loadAtlas();
const w0 = JSON.parse(readFileSync(process.argv[2], "utf8")).world;
w0.config = { ...DEFAULTS, ...w0.config, on: { ...DEFAULTS.on, ...w0.config.on } };
w0.bank = w0.bank.filter((b: any) => b.code !== "feather");
const patch = process.env.LIST ? JSON.parse(readFileSync(process.env.LIST, "utf8")) : undefined;
if (patch) w0.stages = w0.stages.map((s: any) => (s.name.startsWith("5") ? { ...s, ...patch, achievements: [...new Set([...(s.achievements ?? []), ...(patch.achievements ?? [])])], pieces: [...new Set([...(s.pieces ?? []), ...(patch.pieces ?? [])])], alone: { ...(s.alone ?? {}), ...(patch.alone ?? {}) } } : s));
const w1 = { ...w0, stocks: stocksOf({ ...w0 }) };
for (let i = 0; i < 3; i++) {
  const w = { ...w1, now: w1.now + i * 60_000 };
  let t = performance.now(); stockPlans(w); const a = performance.now() - t;
  t = performance.now(); eventStocks(w); const b = performance.now() - t;
  t = performance.now(); rank("First", w); const c = performance.now() - t;
  t = performance.now(); rank("Third", w); const d = performance.now() - t;
  console.log(`pass ${i}: stockPlans ${a.toFixed(0)} ms, eventStocks ${b.toFixed(0)} ms, First ${c.toFixed(0)} ms, Third ${d.toFixed(0)} ms`);
}
