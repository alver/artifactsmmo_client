// Task 118 (proof 3): the merchants' order as state/eventorders.ts orderFor builds it, on the copy's World (D:/Temp/ammo-118/world.json) under the
// scratch stage (D:/Temp/ammo-118/patch.json: stage 5 lists making_a_nether_portal with its `merchant` line) — the event's merchant up at its
// tile, every character that is on free (the zero-call service pauses every queue on its first refused move, so nobody is free there: 113's way),
// the World's sell list, the kept and let-go codes, the bank's gold less the reserves but the merchant's own, the stage's purchases first. Runs
// in either tree (the start's has no namedBuys: none).
//   node --import tsx docs/strategy/118/order.mts [gemstone_merchant]
import { readFileSync } from "node:fs";
(globalThis as { localStorage?: unknown }).localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 };
(globalThis as { fetch: unknown }).fetch = () => Promise.reject(new Error("no request"));
const { setDataReader } = await import("../../../src/catalog/load");
const { loadCatalog } = await import("../../../src/catalog");
const { loadAtlas } = await import("../../../src/catalog/atlas");
const { DEFAULTS } = await import("../../../src/plan/planner/config");
const S = await import("../../../src/plan/planner/supply");
const { baseParents } = await import("../../../src/plan/planner/consumables");
const { reservedGold, reservesOf } = await import("../../../src/plan/planner/party");
const { dayLeft } = await import("../../../src/plan/planner/stock");
const { isOn } = await import("../../../src/plan/planner/gates");
const { letGoSales, soldKept } = await import("../../../src/plan/planner/bank");
const { pearlKept } = await import("../../../src/plan/planner/wears");
const { merchantOrder } = await import("../../../src/plan/events");
const { eventOf } = await import("../../../src/plan/planner/events");
import type { World } from "../../../src/plan/planner/types";
setDataReader(async (n: string) => JSON.parse(readFileSync(`public/data/${n}.json`, "utf8")));
await loadCatalog(); await loadAtlas();
const npc = process.argv[2] ?? "gemstone_merchant";
const w0 = JSON.parse(readFileSync("D:/Temp/ammo-118/world.json", "utf8")).world as World, patch = JSON.parse(readFileSync("D:/Temp/ammo-118/patch.json", "utf8"));
const tile = eventOf(npc)!.maps[0];
const w: World = { ...w0, current: {}, events: [{ code: npc, map: { x: tile.x, y: tile.y } }] as unknown as World["events"], stages: w0.stages!.map((s) => (s.name.startsWith("5") ? { ...s, ...patch } : s)), config: { ...DEFAULTS, ...w0.config, on: { ...DEFAULTS.on, ...w0.config.on } } as World["config"] };
const on = w.characters.filter((c) => isOn(c.name, w)), near = [...on].sort((a, b) => Math.abs(a.x - tile.x) + Math.abs(a.y - tile.y) - (Math.abs(b.x - tile.x) + Math.abs(b.y - tile.y)))[0];
const keep = (code: string): boolean => !!soldKept(w, code) || (!w.config.letGo?.includes(code) && pearlKept(w, code));
const named = (S.namedBuys ? S.namedBuys(w).buys : []).filter((b) => b.npc === npc).map((b) => ({ code: b.code, qty: b.qty, price: b.price, outside: true as const }));
const o = merchantOrder(npc, w.bank, w.bankGold - reservedGold(w, npc), w.characters, w.sell, keep, near.inventory_max_items, on, [...named, ...S.npcBuys(w, baseParents(w, ""), npc)], letGoSales(w), dayLeft(w));
console.log(`${npc}: ${near.name} (bag ${near.inventory_max_items}): ${o?.text ?? "nothing to do"}`);
if (o?.stage) console.log(`  the stage's interrupt: ${o.stage.map((it) => (it.kind === "buy" ? `buy ${it.quantity}` : it.kind)).join(", ")}`);
console.log(`  reserved: ${reservesOf(w).map((r) => `${r.name} ${r.gold} (${r.why})`).join("; ") || "none"}`);
console.log(`  the day's left ${dayLeft(w)}, the bank ${w.bankGold}`);
