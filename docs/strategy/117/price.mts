// Task 117 (A): what an island gather's price is made of, on the copy's World (scripts/fixtures/world-2026-12-16-1624.json) — per achievement and the character
// that plays it: the objective's units left, `bundle.ts achHours`, and one action's parts: the cooldown (the measured mean where
// n ≥ 3, else the estimate: the docs' cooldown × the tool's cut × GATHER_LOG), the paid way's seconds and its fare as hours, each
// shared over a bag (`cost.ts walkPerAction`'s terms), and the island bank's round trip a bag. --bank shut: secure_the_island
// taken back (the island's bank shut); --home: the characters on the island put at their mainland bank. 116 F's two codes are listed on stage 5. Prints a markdown table.
//   node --import tsx docs/strategy/117/price.mts [--world <file>] [--bank shut] [--home]
import { readFileSync } from "node:fs";
(globalThis as { localStorage?: unknown }).localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 };
(globalThis as { fetch: unknown }).fetch = () => Promise.reject(new Error("no request"));
const { setDataReader } = await import("../../../src/catalog/load");
const { loadCatalog, resource } = await import("../../../src/catalog");
const { loadAtlas } = await import("../../../src/catalog/atlas");
const { DEFAULTS, GATHER_LOG } = await import("../../../src/plan/planner/config");
const { achHours } = await import("../../../src/plan/planner/bundle");
const { actionSec, bagActions, fareSec } = await import("../../../src/plan/planner/cost");
const { targetsOf } = await import("../../../src/plan/planner/targets");
const { homed, homeBankOf, nearestSpot, placeOf, gatherCut, bankSec, bankSecOf, openBanks, stayOf } = await import("../../../src/plan/planner/reach");
const { gatherSec } = await import("../../../src/plan/xp");
import type { World } from "../../../src/plan/planner/types";
setDataReader(async (n: string) => JSON.parse(readFileSync(`public/data/${n}.json`, "utf8")));
await loadCatalog(); await loadAtlas();
const arg = (k: string): string | undefined => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const w0 = JSON.parse(readFileSync(arg("--world") ?? "scripts/fixtures/world-2026-12-16-1624.json", "utf8")).world as World;
const shut = arg("--bank") === "shut";
const achievements = shut ? w0.achievements.map((a) => (a.code === "secure_the_island" ? { ...a, completed_at: null, objectives: a.objectives.map((o) => ({ ...o, progress: 0 })) } : a)) : w0.achievements;
// 116 F's two lines listed (the lumberjack's and the alchemist's are not on stage 5 yet): their prices read as they will
const stages = w0.stages!.map((s) => (s.name.startsWith("5") ? { ...s, achievements: [...new Set([...(s.achievements ?? []), "master_lumberjack", "master_alchemist"])] } : s));
// --home: every character on the island stands at the mainland bank its reset goes to (the price from home)
const characters = process.argv.includes("--home") ? w0.characters.map((c) => { const p = placeOf(c), b = Number.isFinite(bankSec(p)) ? undefined : homeBankOf(p); return b ? { ...c, x: b.x, y: b.y, layer: b.layer } : c; }) : w0.characters;
const W = homed({ ...w0, characters, achievements, stages, config: { ...DEFAULTS, ...w0.config, on: { ...DEFAULTS.on, ...w0.config.on } } as World["config"] } as World);
const ROWS: [string, string][] = [["master_miner", "Fourth"], ["master_fisherman", "Third"], ["master_lumberjack", "Second"], ["master_alchemist", "Third"]];
console.log(`island bank: ${openBanks(W).length ? "open" : "shut"}\n`);
console.log("| achievement | who | left | cooldown s | way s / bag | fare h / bag | island bank s / bag | bag | an action s | achHours h |");
console.log("|---|---|---|---|---|---|---|---|---|---|");
for (const [code, who] of ROWS) {
  const ch = W.characters.find((c) => c.name === who)!;
  for (const t of targetsOf(W).filter((x) => x.achievement === code && x.work.kind === "gather")) {
    const w = t.work as { kind: "gather"; resource: string };
    const r = resource(w.resource)!;
    const m = W.costs[`gather:${w.resource}`];
    const cd = m && m.n >= 3 ? m.sec : gatherSec(r.level) * (1 - gatherCut(ch, W, r.skill)) * GATHER_LOG;
    const spot = nearestSpot(placeOf(ch), "resource", w.resource, W, who);
    const bag = bagActions(ch, w);
    const isle = spot ? bankSecOf(spot.place, W) : NaN;
    console.log(`| ${code} | ${who}${stayOf(W, who) ? " (island)" : ""} | ${t.left} | ${cd.toFixed(1)}${m && m.n >= 3 ? ` (n ${m.n})` : " (est.)"} | ${spot?.toll ? Math.round(spot.toll.sec) : 0} | ${spot?.toll ? (fareSec(spot.toll.gold, W) / 3600).toFixed(2) : 0} | ${Number.isFinite(isle) ? Math.round(2 * isle) : "—"} | ${bag} | ${actionSec(w, ch, W).toFixed(1)} | ${achHours(code, who, W).toFixed(1)} |`);
  }
}
