// Task 123 (D): what tasks each of the five may draw and finish on the copy (D:/Temp/ammo-123/world.json): the pool at its combat level, won
// now, hours a task, the ones the cancel rule would drop at their mean quantity (`dead`); the held one; the items tasks gathered straight.
//   node --import tsx docs/strategy/123/tasks.mts
import { readFileSync } from "node:fs";
(globalThis as any).localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 };
const R = "file:///g:/alex/projects/artifactsmmo/";
const { setDataReader } = await import(R + "src/catalog/load.ts"); const C = await import(R + "src/catalog/index.ts"); const { loadAtlas } = await import(R + "src/catalog/atlas.ts");
const { DEFAULTS } = await import(R + "src/plan/planner/config.ts"); const Re = await import(R + "src/plan/planner/reach.ts"); const T = await import(R + "src/plan/planner/tasks.ts"); const { actionSec } = await import(R + "src/plan/planner/cost.ts"); const { sourceFor } = await import(R + "src/plan/planner/targets.ts").catch(() => ({ sourceFor: undefined })) as any;
setDataReader(async (n: string) => JSON.parse(readFileSync(`g:/alex/projects/artifactsmmo/public/data/${n}.json`, "utf8"))); await C.loadCatalog(); await loadAtlas();
const w = JSON.parse(readFileSync("D:/Temp/ammo-123/world.json", "utf8")).world; w.config = { ...DEFAULTS, ...w.config, on: { ...DEFAULTS.on, ...w.config.on } };
const all = [...C.catalog().tasks.values()] as any[];
console.log("tasks:", all.length, JSON.stringify(all.reduce((m, t) => ((m[t.type] = (m[t.type] ?? 0) + 1), m), {})), "sample", JSON.stringify(all[0]), JSON.stringify(all.find((t) => t.type === "items")));
for (const ch of w.characters) {
  const pool = all.filter((t) => t.type === "monsters" && t.level <= ch.level); let n = 0, hs = 0; const no: string[] = [];
  for (const t of pool) { const ok = Re.admitted(ch, w, t.code) && Re.nearestSpot(Re.placeOf(ch), "monster", t.code, w, ch.name); const r = ok && Re.fightRec(ch, w, t.code); const q = (t.min_quantity + t.max_quantity) / 2; if (!r) { no.push(t.code); continue; } n++; hs += (q * Re.winSecOf(r, w, ch.name, t.code)) / 3600; }
  const cancel = T.cancelOf(ch, w); const held = ch.task_type === "monsters" && ch.task ? Re.fightRec(ch, w, ch.task) : undefined;
  const heldH = held ? ((ch.task_total - ch.task_progress) * Re.winSecOf(held, w, ch.name, ch.task)) / 3600 : undefined;
  const each = pool.map((t) => { const ok = Re.admitted(ch, w, t.code) && Re.nearestSpot(Re.placeOf(ch), "monster", t.code, w, ch.name); const r = ok && Re.fightRec(ch, w, t.code); return r ? [t.code, (((t.min_quantity + t.max_quantity) / 2) * Re.winSecOf(r, w, ch.name, t.code)) / 3600] : undefined; }).filter(Boolean).sort((a: any, b: any) => a[1] - b[1]) as any[]; console.log(`   median ${each[each.length >> 1][1].toFixed(2)} h; under 1 h ${each.filter((x) => x[1] < 1).length}, 1–3 h ${each.filter((x) => x[1] >= 1 && x[1] < 3).length}, over: ${each.filter((x) => x[1] >= 3).map((x) => `${x[0]} ${x[1].toFixed(0)}`).join(", ")}`);
  const cw = { ...w, bank: [...w.bank.filter((b: any) => b.code !== "tasks_coin"), { code: "tasks_coin", quantity: 1 }] };
  const dead = pool.filter((t) => { const c = { ...ch, task: t.code, task_type: "monsters", task_progress: 0, task_total: Math.round((t.min_quantity + t.max_quantity) / 2) }; return !!T.cancelOf(c, { ...cw, characters: w.characters.map((x: any) => (x.name === ch.name ? c : x)) }) || !!Re.nearestSpot(Re.placeOf(ch), "monster", t.code, w, ch.name)?.toll?.gold; }).map((t) => t.code);
  console.log(`   dead ${dead.length} of ${pool.length}: ${dead.join(", ")}`);
  console.log(`${ch.name} L${ch.level}: monsters pool ${pool.length}, can win ${n}, mean ${(hs / n).toFixed(2)} h a task; not: ${no.join(",")} | held ${ch.task} ${ch.task_progress}/${ch.task_total} ${heldH?.toFixed(2)} h; cancel: ${cancel ?? "no"}`);
  const lanes = Object.fromEntries(["mining", "woodcutting", "fishing", "alchemy", "cooking", "weaponcrafting", "gearcrafting", "jewelrycrafting"].map((l) => [l, ch[`${l}_level`]]));
  const it = all.filter((t) => t.type === "items" && (t.skill ? lanes[t.skill] >= t.level : true)); const nodes = it.filter((t) => [...C.catalog().resources.values()].some((r: any) => r.drops.some((d: any) => d.code === t.code) && lanes[r.skill] >= r.level));
  const sec = nodes.map((t) => { const r: any = [...C.catalog().resources.values()].filter((r: any) => r.drops.some((d: any) => d.code === t.code) && lanes[r.skill] >= r.level).sort((a: any, b: any) => (a.drops.find((d: any) => d.code === t.code).rate) - (b.drops.find((d: any) => d.code === t.code).rate))[0]; const per = r.drops.find((d: any) => d.code === t.code).rate; return ((t.min_quantity + t.max_quantity) / 2) * per * actionSec({ kind: "gather", resource: r.code, drop: t.code }, ch, w) / 3600; });
  console.log(`   items pool by skill ${it.length}, gathered straight ${nodes.length}: mean ${(sec.reduce((a, b) => a + b, 0) / Math.max(1, sec.length)).toFixed(2)} h; in the bank whole: ${it.filter((t) => (w.bank.find((b: any) => b.code === t.code)?.quantity ?? 0) >= (t.min_quantity + t.max_quantity) / 2).map((t) => t.code).join(",")}`);
}
console.log("coins", w.bank.find((b: any) => b.code === "tasks_coin"));
