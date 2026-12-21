// Task 122 (D): the efreet alone on the copy — each capped fighter's set (reach.ts fightRec) on the World of world.json with the chat's lines
// (LIST, as decide.mts) and the bank seeded (BANK): p, the potions a win, the slots. No request, no storage.
//   LIST=... BANK=... node --import tsx docs/strategy/122/efreet.mts D:/Temp/ammo-122/world.json [monster]
import { readFileSync } from "node:fs";
(globalThis as { localStorage?: unknown }).localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 };
(globalThis as { fetch: unknown }).fetch = () => Promise.reject(new Error("no request"));
const { setDataReader } = await import("../../../src/catalog/load");
const { loadCatalog } = await import("../../../src/catalog");
const { loadAtlas } = await import("../../../src/catalog/atlas");
const { fightRec, admits, admitted } = await import("../../../src/plan/planner/reach");
const { DEFAULTS } = await import("../../../src/plan/planner/config");
setDataReader(async (n: string) => JSON.parse(readFileSync(`public/data/${n}.json`, "utf8")));
await loadCatalog(); await loadAtlas();
const w = JSON.parse(readFileSync(process.argv[2], "utf8")).world;
w.config = { ...DEFAULTS, ...w.config, on: { ...DEFAULTS.on, ...w.config.on } };
const patch = process.env.LIST ? JSON.parse(readFileSync(process.env.LIST, "utf8")) : undefined;
if (patch) w.stages = w.stages.map((s: any) => (s.name.startsWith("5") ? { ...s, ...patch, achievements: [...new Set([...(s.achievements ?? []), ...(patch.achievements ?? [])])], pieces: [...new Set([...(s.pieces ?? []), ...(patch.pieces ?? [])])], alone: { ...(s.alone ?? {}), ...(patch.alone ?? {}) } } : s));
if (process.env.BANK) for (const [c, q] of Object.entries<number>(JSON.parse(readFileSync(process.env.BANK, "utf8")))) { const b = w.bank.find((x: any) => x.code === c); if (b) b.quantity += q; else w.bank.push({ code: c, quantity: q }); }
const m = process.argv[3] ?? "efreet_sultan";
for (const ch of w.characters.filter((c: any) => c.level >= 50)) {
  const r = fightRec(ch, w, m);
  console.log(`${ch.name} at ${m}: p ${r ? (100 * r.p).toFixed(1) : "-"}% admits ${r ? admits(r, w) : false} admitted ${admitted(ch, w, m)} used ${JSON.stringify(r?.forecast.used)} codes ${r?.codes.join(",")}`);
}
