// Task 115 (E): hours.md from hours.mts's runs (lone.Third 0, 2, 4, 8, 24): Third's combat level by date and its day of 50, its lone
// and fishing hours a day; the fighters' and the thirds' rest hours a day (the steps' estimates); the crafts' dates at 50; the
// points; the day the fisherman's two (master_fisherman, catch_and_cook) complete.
//   node --import tsx docs/strategy/115/table.mts <dir with run-<h>.jsonl> <out.md>
import { readFileSync, writeFileSync } from "node:fs";
const [dir, out] = process.argv.slice(2);
const atlas = JSON.parse(readFileSync("public/data/atlas.json", "utf8")) as { xpNeeded: number[] };
const HS = [0, 2, 4, 8, 24], DAY = 864e5, day = (t: number): string => new Date(t).toISOString().slice(5, 10);
type Rec = Record<string, any>;
const runs = HS.map((h) => ({ h, recs: readFileSync(`${dir}/run-${h}.jsonl`, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l) as Rec) }));
const FIGHTERS = ["First", "Fifth"], THIRDS = ["Second", "Fourth"];
const rows: string[] = [], byDay: string[] = [];
let days: string[] = [];
for (const { h, recs } of runs) {
  const steps = recs.filter((r) => r.k === "step"), ds = recs.filter((r) => r.k === "day"), done = recs.find((r) => r.k === "done")!;
  days = ds.map((d) => d.day.slice(5));
  const n = ds.length;
  // Third: its level by date; its day of 50 (past the run: its XP a day over the run's last 3 days)
  const lv = ds.map((d) => d.levels.Third[0]), xpTotal = (L: number, x: number): number => atlas.xpNeeded.slice(0, L).reduce((t, v) => t + v, 0) + x;
  const at50 = ds.find((d) => d.levels.Third[0] >= 50)?.day.slice(5);
  const last = ds[n - 1], back = ds[Math.max(0, n - 4)], rate = (xpTotal(last.levels.Third[0], last.thirdXp) - xpTotal(back.levels.Third[0], back.thirdXp)) / Math.max(1, n - 1 - Math.max(0, n - 4));
  const left = xpTotal(50, 0) - xpTotal(last.levels.Third[0], last.thirdXp);
  const day50 = at50 ?? (rate > 0 ? day(Date.parse(`${last.day}T00:00:00Z`) + DAY * (1 + left / rate)) : "—");
  // hours a day by the day a step ends
  const sum = (f: (r: Rec) => number): number => steps.reduce((t, r) => t + f(r), 0) / n;
  const third = (rule: (r: Rec) => boolean): number => sum((r) => (r.who === "Third" && rule(r) ? r.hours : 0));
  const rest = (names: string[]): number => sum((r) => names.reduce((t, nm) => t + (r.rest?.[nm] ?? 0), 0) / 3600) / names.length;
  const isFish = (r: Rec): boolean => r.kind === "gather" && ["salmon", "swordfish", "bass", "trout", "shrimp", "gudgeon"].includes(r.code);
  const craft50 = (k: string): string => ds.find((d) => d.crafts[k] >= 50)?.day.slice(5) ?? "—";
  const fish2 = ["master_fisherman", "catch_and_cook"].map((c) => done.completed.find((x: Rec) => x.code === c)?.at.slice(5, 10) ?? "—").join(" / ");
  const pts = [0, 3, 6, 9, n - 1].map((i) => ds[Math.min(i, n - 1)]?.points).join(" · ");
  rows.push(`| ${h} | ${lv[0]} → ${lv[n - 1]} (${day50}) | ${third((r) => r.rule === "lone").toFixed(1)} · ${third(isFish).toFixed(1)} | ${rest(FIGHTERS).toFixed(1)} · ${rest(THIRDS).toFixed(1)} · ${rest(["Third"]).toFixed(1)} | ${craft50("weaponcrafting")} / ${craft50("gearcrafting")} / ${craft50("jewelrycrafting")} | ${pts} → ${done.points} | ${fish2} | ${Math.round(done.sec)} |`);
  byDay.push(`| ${h} | ${lv.join(" ")} |`);
}
const md = `# 115 — the cook's lone hours: the forward model from the copy, 14 days

Written by \`docs/strategy/115/table.mts\` over \`docs/strategy/115/hours.mts\`'s runs from the World of the copy of 12-16 12:36 UTC
(\`docs/strategy/110/mkworld.mts\`; Third on the island on Master Fisherman, 6,000 Swordfish), the stage as it stands with
\`lone.Third\` 0, 2, 4, 8 and 24. The model: no market, raid, interrupt or \`World.own\`; a step's rest estimated at its decision
(its fights' HP lost less the food it takes, at 1% of the max HP a second; a party's from its plan); hours a day over the run's ${days.length} days.

| lone h | Third's combat (its day of 50) | Third h a day: lone · fishing | rest h a day: fighters (each) · thirds (each) · Third | crafts at 50 w / g / j | points ${[0, 3, 6, 9].map((i) => days[i]).join(" · ")} · ${days[days.length - 1]} → end | fisherman's two | s |
|---|---|---|---|---|---|---|---|
${rows.join("\n")}

Third's combat level at each day's end (${days[0]} … ${days[days.length - 1]}):

| lone h | levels |
|---|---|
${byDay.join("\n")}
`;
writeFileSync(out, md);
console.log(md);
