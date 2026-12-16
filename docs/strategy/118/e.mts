// Task 118 (E): the portal in the forward model — the copy's World (D:/Temp/ammo-118/world.json) under the scratch stage (patch.json) as road.ts
// hands it to the model (no market, no merchants, no offerings, no raids): the waiting list's row for the portal (forward.ts waitingOf: what the
// outlook shows), the stage's purchases the model sees (supply.ts namedBuys) and Fourth's first decision there.
//   node --import tsx docs/strategy/118/e.mts
import { readFileSync } from "node:fs";
(globalThis as { localStorage?: unknown }).localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 };
(globalThis as { fetch: unknown }).fetch = () => Promise.reject(new Error("no request"));
const { setDataReader } = await import("../../../src/catalog/load");
const { loadCatalog } = await import("../../../src/catalog");
const { loadAtlas } = await import("../../../src/catalog/atlas");
const { DEFAULTS } = await import("../../../src/plan/planner/config");
const { waitingOf } = await import("../../../src/plan/planner/forward");
const { namedBuys } = await import("../../../src/plan/planner/supply");
const { decide } = await import("../../../src/plan/planner/decide");
import type { World } from "../../../src/plan/planner/types";
setDataReader(async (n: string) => JSON.parse(readFileSync(`public/data/${n}.json`, "utf8")));
await loadCatalog(); await loadAtlas();
const w0 = JSON.parse(readFileSync("D:/Temp/ammo-118/world.json", "utf8")).world as World, patch = JSON.parse(readFileSync("D:/Temp/ammo-118/patch.json", "utf8"));
const live: World = { ...w0, current: {}, stages: w0.stages!.map((s) => (s.name.startsWith("5") ? { ...s, ...patch } : s)), config: { ...DEFAULTS, ...w0.config, on: { ...DEFAULTS.on, ...w0.config.on } } as World["config"] };
const model: World = { ...live, market: undefined, merchants: undefined, offerings: undefined, raids: undefined, bankSlots: undefined, nextExpansion: undefined };
for (const [name, w] of [["the runtime's World", live], ["the model's World", model]] as const) {
  const row = waitingOf(w).find((x) => x.achievement === "making_a_nether_portal"), nb = namedBuys(w), s = decide("Fourth", w);
  console.log(`${name}: waiting ${row ? `"${row.waits}"${row.why ? ` — ${row.why}` : ""}` : "none"}; namedBuys ${JSON.stringify({ buys: nb.buys.map((b) => `${b.qty} at ${b.price}`), out: nb.out })}\n  Fourth: [${s.reason?.rule}] ${s.key} — ${s.why.slice(0, 160)}`);
}
