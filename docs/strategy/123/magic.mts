// Task 123 (E): Fourth's woodcutting 29 → 35, and the magic tree's counters with one gatherer and with two
import { readFileSync } from "node:fs";
(globalThis as any).localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 };
const R = "file:///g:/alex/projects/artifactsmmo/";
const { setDataReader } = await import(R + "src/catalog/load.ts"); const C = await import(R + "src/catalog/index.ts"); const { loadAtlas } = await import(R + "src/catalog/atlas.ts");
const { DEFAULTS } = await import(R + "src/plan/planner/config.ts"); const E = await import(R + "src/plan/planner/events.ts"); const { hoursTo } = await import(R + "src/plan/planner/xpsource.ts").catch(() => ({ hoursTo: undefined })) as any; const Pk = await import(R + "src/plan/planner/pick.ts");
setDataReader(async (n: string) => JSON.parse(readFileSync(`g:/alex/projects/artifactsmmo/public/data/${n}.json`, "utf8"))); await C.loadCatalog(); await loadAtlas();
const w = JSON.parse(readFileSync("D:/Temp/ammo-123/world.json", "utf8")).world; w.config = { ...DEFAULTS, ...w.config, on: { ...DEFAULTS.on, ...w.config.on } };
console.log("deadline", w.config.deadline, "calH", ((Date.parse(w.config.deadline) - w.now) / 3.6e6).toFixed(0), "roles", JSON.stringify(w.config.roles));
for (const n of ["magic_lumberjack", "magic_harvester"]) console.log(n, JSON.stringify(w.achievements.find((a: any) => a.code === n)?.objectives));
const ev = E.eventOf("magic_apparition"); console.log("gap h", (E.gapSec(ev) / 3600).toFixed(1), "expected", (((Date.parse(w.config.deadline) - w.now) / 1000) / E.gapSec(ev)).toFixed(1));
const two = { ...w, characters: w.characters.map((c: any) => (c.name === "Fourth" ? { ...c, woodcutting_level: 35 } : c)) };
for (const [t, W] of [["one", w], ["two", two]] as const) { const m = E.possibleMembers(ev, W); console.log(t, m.map((x: any) => `${x.name} ${x.sec.toFixed(1)} s`).join(", "), JSON.stringify(E.eventDemand(ev, W).items.map((i: any) => [i.what, i.for, Math.round(i.actions), i.spawns, Math.round(i.hours), i.fits]))); console.log("  live:", E.eventPlans([E.spawnOf(ev, w.now)], W)[0].line.slice(0, 700)); }
const f = w.characters.find((c: any) => c.name === "Fourth");
for (let L = 29; L < 35; L++) { const ch = { ...f, woodcutting_level: L, woodcutting_xp: L === f.woodcutting_level ? f.woodcutting_xp : 0 }; const p = Pk.pickNode?.("woodcutting", L, ch, w, true); console.log(L, JSON.stringify(p && { r: p.resource, sec: +p.sec.toFixed(1), xp: p.xp }), "max", L === 29 ? `${f.woodcutting_xp}/${f.woodcutting_max_xp}` : ""); }
