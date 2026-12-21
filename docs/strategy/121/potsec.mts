// Task 121 (H): each restore and boost potion's recipe and its chain in seconds (xp.ts potionSec: the field and the craft, the alchemist at 50)
import { readFileSync } from "node:fs";
(globalThis as { localStorage?: unknown }).localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 };
const { setDataReader } = await import("../../../src/catalog/load");
const { loadCatalog, catalog } = await import("../../../src/catalog");
const { loadAtlas } = await import("../../../src/catalog/atlas");
const { potionSec } = await import("../../../src/plan/xp");
setDataReader(async (n: string) => JSON.parse(readFileSync(`G:/alex/projects/artifactsmmo/public/data/${n}.json`, "utf8")));
await loadCatalog(); await loadAtlas();
for (const it of catalog().items.values()) if (it.type === "utility" && it.craft) console.log(it.code, it.level, `${it.craft.skill} ${it.craft.level}: ${it.craft.items.map((i) => `${i.quantity} ${i.code}`).join(", ")} → ${it.craft.quantity}`, "|", it.effects.map((e) => `${e.code}:${e.value}`).join(" "), "| potionSec", Math.round(potionSec(it.code)));
const { fieldSec, CRAFT_SEC } = await import("../../../src/plan/xp");
const { item } = await import("../../../src/catalog");
console.log("CRAFT_SEC", CRAFT_SEC);
for (const p of ["enhanced_health_potion", "greater_health_potion", "health_splash_potion", "minor_health_potion", "health_boost_potion", "health_potion", "enhanced_health_splash_potion", "fire_res_potion"]) console.log(p, item(p)!.craft!.items.map((g) => `${g.quantity} ${g.code} ${Math.round(fieldSec(g.code, true))}s`).join(", "));
