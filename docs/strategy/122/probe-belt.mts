// Task 122 (A): the belt's set at a monster always up, solved on the belt's bank (consumables.ts standPlan's way) for the World of
// world.json with LIST/BANK as decide.mts: p, the potions a win, and the potions' prices. No request, no storage.
import { readFileSync } from "node:fs";
(globalThis as { localStorage?: unknown }).localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 };
(globalThis as { fetch: unknown }).fetch = () => Promise.reject(new Error("no request"));
const { setDataReader } = await import("../../../src/catalog/load");
const { loadCatalog, item } = await import("../../../src/catalog");
const { loadAtlas } = await import("../../../src/catalog/atlas");
const { fightRec, admits, potionPrice } = await import("../../../src/plan/planner/reach");
const { stockPlans } = await import("../../../src/plan/planner/consumables");
const { DEFAULTS } = await import("../../../src/plan/planner/config");
setDataReader(async (n: string) => JSON.parse(readFileSync(`public/data/${n}.json`, "utf8")));
await loadCatalog(); await loadAtlas();
const w = JSON.parse(readFileSync(process.argv[2], "utf8")).world;
w.config = { ...DEFAULTS, ...w.config, on: { ...DEFAULTS.on, ...w.config.on } };
const patch = process.env.LIST ? JSON.parse(readFileSync(process.env.LIST, "utf8")) : undefined;
if (patch) w.stages = w.stages.map((s: any) => (s.name.startsWith("5") ? { ...s, ...patch, achievements: [...new Set([...(s.achievements ?? []), ...(patch.achievements ?? [])])], pieces: [...new Set([...(s.pieces ?? []), ...(patch.pieces ?? [])])], alone: { ...(s.alone ?? {}), ...(patch.alone ?? {}) } } : s));
if (process.env.BANK) for (const [c, q] of Object.entries<number>(JSON.parse(readFileSync(process.env.BANK, "utf8")))) { const b = w.bank.find((x: any) => x.code === c); if (b) b.quantity += q; else w.bank.push({ code: c, quantity: q }); }
w.bank = w.bank.filter((b: any) => b.quantity > 0 && b.code !== "feather");
const m = process.argv[3] ?? "dusk_beetle", ch = w.characters.find((c: any) => c.name === (process.argv[4] ?? "First"));
const cands = ["greater_health_potion", "health_boost_potion", "minor_health_potion", "small_health_potion", "health_potion", "enhanced_health_potion"];
const bw = { ...w, bank: [...w.bank.filter((b: any) => item(b.code)?.type !== "utility"), ...cands.map((code) => ({ code, quantity: 10_000 }))] };
const r = fightRec(ch, bw, m), pr = potionPrice(bw, ch.name).price;
console.log(`${ch.name} at ${m}: p ${(100 * (r?.p ?? 0)).toFixed(1)} admits ${admits(r, bw)} used ${JSON.stringify(r?.forecast.used)} | prices ${cands.map((c) => `${c} ${Math.round(pr(c))}`).join(", ")}`);
console.log("stockPlans", JSON.stringify([...stockPlans(w)]));
