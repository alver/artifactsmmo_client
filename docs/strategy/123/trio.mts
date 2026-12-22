// Task 123 (proof 2): Rosenblood's trio (and pairs) on a World copy with the rune and the artifacts banked — each member's set as its step
// wears it (decide.ts wornAs), p, seconds a win, potions a win. No request, no storage.
//   node --import tsx docs/strategy/123/trio.mts D:/Temp/ammo-123/world.json
import { readFileSync } from "node:fs";
(globalThis as { localStorage?: unknown }).localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 };
(globalThis as { fetch: unknown }).fetch = () => Promise.reject(new Error("no request"));
const { setDataReader } = await import("../../../src/catalog/load");
const { loadCatalog } = await import("../../../src/catalog");
const { loadAtlas } = await import("../../../src/catalog/atlas");
const { partyPlan, partyCycle } = await import("../../../src/plan/planner/party");
const { wornAs } = await import("../../../src/plan/planner/decide");
const { DEFAULTS } = await import("../../../src/plan/planner/config");
setDataReader(async (n: string) => JSON.parse(readFileSync(`public/data/${n}.json`, "utf8")));
await loadCatalog(); await loadAtlas();
const w = JSON.parse(readFileSync(process.argv[2], "utf8")).world;
w.config = { ...DEFAULTS, ...w.config, on: { ...DEFAULTS.on, ...w.config.on } }; w.current = {};
const put = (add: Record<string, number>): any => ({ ...w, bank: [...w.bank.filter((b: any) => !(b.code in add)), ...Object.entries(add).map(([code, q]) => ({ code, quantity: (w.bank.find((b: any) => b.code === code)?.quantity ?? 0) + q }))] });
const SEEDS: [string, Record<string, number>][] = [["as banked", {}], ["+ life_crystal ×1", { life_crystal: 1 }], ["+ enchanted_rune ×1", { enchanted_rune: 1 }], ["+ altar_totem ×3", { altar_totem: 3 }], ["+ all", { life_crystal: 1, enchanted_rune: 1, altar_totem: 3 }]];
for (const names of [["First", "Second", "Fourth"], ["First", "Fifth"]]) for (const [t, add] of SEEDS) {
  const W = put(add), p = partyPlan(W, names, "rosenblood", {}, "held");
  if (!p) { console.log(names.join("+"), t, "no plan"); continue; }
  console.log(`${names.join("+")} ${t}: p ${(100 * p.p).toFixed(1)}%, a win every ${Math.round(partyCycle(W, p))} s, admitted ${p.admitted}`);
  for (const m of p.members) { const wear = wornAs(W.characters.find((c: any) => c.name === m.name), m.slots); console.log(`   ${m.name}: ${wear.weapon} rune ${wear.rune ?? "-"} artifacts ${Object.entries(wear).filter(([k]) => k.startsWith("artifact")).map(([, c]) => c).join(",") || "as worn"} | potions a win ${JSON.stringify(Object.fromEntries(Object.entries(m.use).filter(([, q]) => (q as number) > 0).map(([c, q]) => [c, +(q as number).toFixed(2)])))}`); }
}
