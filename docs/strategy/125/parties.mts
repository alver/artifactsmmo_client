// Task 125 (A, say first): ADD={json} sets bank counts; NOCUR=1 nobody running.
// Task 125 (A, say first): each farm party asked on the copy, its plan, and what stops it.
import { readFileSync } from "node:fs";
(globalThis as any).localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 };
(globalThis as any).fetch = () => Promise.reject(new Error("no request"));
const R = process.env.TREE ?? "file:///g:/alex/projects/artifactsmmo";
const { setDataReader } = await import(`${R}/src/catalog/load.ts`);
const { loadCatalog, item } = await import(`${R}/src/catalog/index.ts`);
const { loadAtlas } = await import(`${R}/src/catalog/atlas.ts`);
const P = await import(`${R}/src/plan/planner/party.ts`);
const { thirdsOf } = await import(`${R}/src/plan/planner/stage.ts`);
const { DEFAULTS } = await import(`${R}/src/plan/planner/config.ts`);
const { nearestSpot, placeOf } = await import(`${R}/src/plan/planner/reach.ts`);
const { available } = await import(`${R}/src/plan/planner/stock.ts`);
setDataReader(async (n: string) => JSON.parse(readFileSync(`public/data/${n}.json`, "utf8")));
await loadCatalog(); await loadAtlas();
const w = JSON.parse(readFileSync(process.argv[2] ?? "D:/Temp/ammo-125/world.json", "utf8")).world;
w.config = { ...DEFAULTS, ...w.config, on: { ...DEFAULTS.on, ...w.config.on } };
if (process.env.NOCUR) w.current = {};
if (process.env.ADD) for (const [c, q] of Object.entries<number>(JSON.parse(process.env.ADD))) { const b = w.bank.find((x: any) => x.code === c); if (b) b.quantity += q; else w.bank.push({ code: c, quantity: q }); }
const pots = (u: Record<string, number>) => JSON.stringify(Object.fromEntries(Object.entries(u).filter(([, q]) => q > 0).map(([c, q]) => [c, +q.toFixed(2)])));
const roles = w.characters.map((c: any) => `${c.name} L${c.level} ${w.config.roles?.[c.name] ?? "?"} cloak:${c.cape_slot === "cultist_cloak" ? "worn" : (c.inventory ?? []).some((x: any) => x.code === "cultist_cloak") ? "bag" : "-"} step:${w.current[c.name]?.reason?.rule ?? "-"}`);
console.log("thirds", thirdsOf(w).join(","), "| bank cloaks", available("cultist_cloak", w, "First"), "|", roles.join(" | "));
for (const n of ["First", "Fifth"]) {
  const pc = P.partyChoice(w, n);
  console.log(`\n${n}: partyChoice → ${pc ? `${pc.boss} ${pc.plan.members.map((x: any) => x.name).join("+")} p ${(pc.plan.p * 100).toFixed(1)}% kills ${pc.kills} cycle ${Math.round(pc.cycle)} farm ${JSON.stringify(pc.farm)} waits: ${pc.waits ?? "-"}` : "none"}`);
  if (pc) for (const x of pc.plan.members) console.log(`   ${x.name} ${x.as} use ${pots(x.use)}`);
}
// farmPlan's tries, replicated: a capped fighter + two thirds, then two capped + a third
const cap = 50, th = thirdsOf(w), caps = ["First", "Fifth"];
const tries: string[][] = [...caps.flatMap((f) => th.flatMap((a: string, i: number) => th.slice(i + 1).map((b: string) => [f, a, b]))), ...caps.flatMap((f, i) => caps.slice(i + 1).flatMap((h) => th.map((t: string) => [f, h, t])))];
for (const t of tries) {
  const chs = t.map((n) => w.characters.find((c: any) => c.name === n));
  const avgL = Math.floor(chs.reduce((s: number, c: any) => s + c.level, 0) / 3);
  const tolls = chs.map((c: any) => nearestSpot(placeOf(c), "monster", "rosenblood", w, c.name)?.toll?.carried ?? null);
  const held = P.partyPlan(w, t, "rosenblood", {}, "held");
  const bare = P.partyPlan({ ...w, bank: w.bank.filter((b: any) => item(b.code)?.type !== "utility") }, t, "rosenblood", {}, "held");
  console.log(`\n${t.join("+")} avg ${avgL} under-cap ${chs.some((c: any) => c.level < cap)} carried ${JSON.stringify(tolls)}`);
  if (held) console.log(`   held: p ${(held.p * 100).toFixed(1)}% admitted ${held.admitted} cycle ${Math.round(P.partyCycle(w, held))} s | ${held.members.map((x: any) => `${x.name} ${pots(x.use)}`).join(" ")}`);
  if (bare) console.log(`   no potion: p ${(bare.p * 100).toFixed(1)}% admitted ${bare.admitted} cycle ${Math.round(P.partyCycle(w, bare))} s`);
}
console.log("\nfarmPotions", JSON.stringify(P.farmPotions(w).map((k: any) => ({ code: k.code, boss: k.boss, want: k.want, held: k.held.bank, brewer: k.brewer }))));
