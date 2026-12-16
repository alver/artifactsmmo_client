// Task 117 (from 116 B, C): the live planner's next decision for each hero on the copy's World (scripts/fixtures/world-2026-12-16-1624.json) under a scratch stage — `decide.ts
// decide` as the runtime calls it at a step's end (the deciding hero's step in flight taken out, the others' kept), and what each
// event merchant would be asked for at its next visit (`supply.ts npcBuys` over `consumables.ts baseParents`, as
// state/eventorders.ts orders it). --config <json>: config keys replaced. --stage <json>: a patch of stage 5 (`add` appended to its achievements; any other field
// replaces stage 5's). --who a,b: the heroes (default all). Prints JSON lines {who, rule, key, why} and {npc, buys}.
//   node --import tsx docs/strategy/117/probe.mts [--stage '<json>'] [--who Fourth]
import { readFileSync } from "node:fs";
(globalThis as { localStorage?: unknown }).localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 };
(globalThis as { fetch: unknown }).fetch = () => Promise.reject(new Error("no request"));
const { setDataReader } = await import("../../../src/catalog/load");
const { loadCatalog } = await import("../../../src/catalog");
const { loadAtlas } = await import("../../../src/catalog/atlas");
const { DEFAULTS } = await import("../../../src/plan/planner/config");
const { decide } = await import("../../../src/plan/planner/decide");
const { npcBuys } = await import("../../../src/plan/planner/supply");
const { baseParents } = await import("../../../src/plan/planner/consumables");
import type { World } from "../../../src/plan/planner/types";
setDataReader(async (n: string) => JSON.parse(readFileSync(`public/data/${n}.json`, "utf8")));
await loadCatalog(); await loadAtlas();
const arg = (k: string): string | undefined => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const snap = JSON.parse(readFileSync(arg("--world") ?? "scripts/fixtures/world-2026-12-16-1624.json", "utf8"));
const w0 = snap.world as World;
const patch = arg("--stage") ? JSON.parse(arg("--stage")!) : undefined;
const stages = w0.stages!.map((s) => (s.name.startsWith("5") && patch ? { ...s, ...patch, add: undefined, achievements: [...(s.achievements ?? []), ...(patch.add ?? [])] } : s));
// --config <json>: config keys over the World's (the scratch service's stored config; e.g. a FILLER without a code, a purse)
const cfg = arg("--config") ? JSON.parse(arg("--config")!) : {};
const W: World = { ...w0, stages, config: { ...DEFAULTS, ...w0.config, on: { ...DEFAULTS.on, ...w0.config.on }, ...cfg } as World["config"] };
const who = arg("--who")?.split(",") ?? W.characters.map((c) => c.name);
for (const n of who) {
  const current = { ...W.current }; delete current[n];
  try {
    const s = decide(n, { ...W, current });
    console.log(JSON.stringify({ who: n, rule: s.reason?.rule, key: s.key, units: s.units, h: Math.round(s.hours * 100) / 100, why: s.why }));
  } catch (e) { console.log(JSON.stringify({ who: n, error: String(e) })); }
}
if (!process.argv.includes("--no-npc")) for (const npc of ["gemstone_merchant", "herbal_merchant", "timber_merchant", "fish_merchant", "nomadic_merchant"]) console.log(JSON.stringify({ npc, buys: npcBuys(W, baseParents(W, ""), npc) }));
