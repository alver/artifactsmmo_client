// Task 125 (proof 2): the five decisions on a World copy (docs/strategy/121/world.mts), the farm and its potions. RESET=1: the three cloak
// wearers' next resets done first (their sets as jobGear / the fight verdict choose them). TREE=<file URL> for another tree. DBG=1: spots, pools.
//   node --import tsx docs/strategy/125/decisions.mts D:/Temp/ammo-125/world.json
// Task 125 (proof 2): the five decisions on the copy (each hero's own step dropped, the others' running as they are), and the farm.
import { readFileSync } from "node:fs";
(globalThis as any).localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 };
(globalThis as any).fetch = () => Promise.reject(new Error("no request"));
const R = process.env.TREE ?? "file:///g:/alex/projects/artifactsmmo";
const { setDataReader } = await import(`${R}/src/catalog/load.ts`);
const { loadCatalog } = await import(`${R}/src/catalog/index.ts`);
const { loadAtlas } = await import(`${R}/src/catalog/atlas.ts`);
const { DEFAULTS } = await import(`${R}/src/plan/planner/config.ts`);
const { rank } = await import(`${R}/src/plan/planner/decide.ts`);
const P = await import(`${R}/src/plan/planner/party.ts`);
const C = await import(`${R}/src/plan/planner/consumables.ts`);
setDataReader(async (n: string) => JSON.parse(readFileSync(`public/data/${n}.json`, "utf8")));
await loadCatalog(); await loadAtlas();
const f = JSON.parse(readFileSync(process.argv[2] ?? "D:/Temp/ammo-125/world.json", "utf8")), w = f.world;
w.config = { ...DEFAULTS, ...w.config, on: { ...DEFAULTS.on, ...w.config.on } };
if (process.env.RESET) { // the three cloak wearers' resets: each takes a banked Mithril Platebody, the cloak to the bank
  const { jobGear, ownedFightRec } = await import(`${R}/src/plan/jobgear.ts`);
  const b = (code: string, d: number) => { const x = w.bank.find((y: any) => y.code === code); if (x) x.quantity += d; else w.bank.push({ code, quantity: d }); };
  for (const [n, job] of [["Second", { kind: "gather", skill: "woodcutting" }], ["Third", { kind: "gather", skill: "alchemy" }], ["Fifth", { kind: "fight", monster: "wolf" }]] as const) {
    const c = w.characters.find((x: any) => x.name === n), set = job.kind === "fight" ? ownedFightRec(c, w.bank, job.monster, 0.75)?.slots : jobGear(c, w.bank, job);
    console.log(`${n}'s reset (${job.kind}): body ${set?.body_armor}`);
    if (set?.body_armor && set.body_armor !== c.body_armor_slot) { b(c.body_armor_slot, 1); b(set.body_armor, -1); c.body_armor_slot = set.body_armor; }
    const s = w.current[n]; if (s?.wear?.body_armor) s.wear = { ...s.wear, body_armor: set?.body_armor }; // its next step's set books it
  }
}
w.stocks = C.stocksOf(w);
for (const n of ["First", "Second", "Third", "Fourth", "Fifth"]) {
  const cur = { ...w.current }; delete cur[n];
  const t0 = performance.now(), r = rank(n, { ...w, current: cur });
  console.log(`${n} (${Math.round(performance.now() - t0) / 1000} s): [${r.step.reason?.rule}] ${r.step.key} ×${r.step.units} — ${String(r.step.why).slice(0, 700)}\n`);
}
if (process.env.DBG) { const { nearestSpot, placeOf } = await import(`${R}/src/plan/planner/reach.ts`); const { available } = await import(`${R}/src/plan/planner/stock.ts`);
  for (const c of w.characters) console.log("spot", c.name, c.body_armor_slot, !!nearestSpot(placeOf(c), "monster", "rosenblood", w, c.name), "bank cloaks for it", available("cultist_cloak", w, c.name), "current", w.current[c.name]?.reason?.rule, JSON.stringify(w.current[c.name]?.withdraw ?? {}));
  for (const t of [["First", "Second", "Fourth"], ["Fifth", "Second", "Fourth"]]) { const p = P.partyPlan(w, t, "rosenblood", {}, "held"); console.log(t.join("+"), p && `p ${(p.p * 100).toFixed(1)} adm ${p.admitted}`); } }
{ const pc = P.partyChoice(w, "First"); console.log("the farm (First):", pc ? `${pc.boss} ${pc.plan.members.map((x: any) => x.name).join("+")} p ${(pc.plan.p * 100).toFixed(1)}% ${pc.kills} kills, ${Math.round(pc.cycle)} s a win, ${P.potsWhy(w, pc.plan)}${pc.waits ? `; waits: ${pc.waits}` : ""}` : "none"); }
console.log("farmPotions:", JSON.stringify((P.farmPotions(w) as any[]).map((k) => `${k.code} ${k.held.bank}/${k.want} by ${k.brewer}`)));
console.log("brews:", JSON.stringify(C.brewsOf ? C.brewsOf(w) : "-"));
