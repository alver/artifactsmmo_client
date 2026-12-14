// Task 110 (the rehearsal's table, and D's): docs/strategy/110/rehearse.mts's runs side by side — the points by day, the crafts' days at
// 50, the five combat levels, the trainings' kill hours by character, Third's kitchen hours, the gold and the fares; with --use <label>
// against <label0>, the two `use` achievements' steps (hours by character), what they take from the trainings and the kitchen, the day
// each is done.
//   node --import tsx docs/strategy/110/table.mts <label>=<run.jsonl> … [--use <label> --vs <label0>]
import { readFileSync } from "node:fs";
type Rec = Record<string, any>;
const NAMES = ["First", "Second", "Third", "Fourth", "Fifth"], CRAFTS = ["weaponcrafting", "gearcrafting", "jewelrycrafting"];
const arg = (k: string): string | undefined => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const runs = process.argv.slice(2).filter((a) => a.includes("=")).map((a) => { const [label, file] = a.split("="); return { label, recs: readFileSync(file, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l) as Rec) }; });
const fmt = (x: number, d = 0): string => x.toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d });
const dd = (d: string): string => d.slice(5);
const steps = (r: { recs: Rec[] }): Rec[] => r.recs.filter((x) => x.k === "step");
const TRAIN = /for (weaponcrafting|gearcrafting|jewelrycrafting) \d+ → \d+/;
const trainH = (r: { recs: Rec[] }): Record<string, number> => Object.fromEntries(NAMES.map((n) => [n, steps(r).filter((s) => s.who === n && s.kind === "kill" && TRAIN.test(String(s.why))).reduce((t, s) => t + (s.hours || 0), 0)]));
const ringH = (r: { recs: Rec[] }): number => steps(r).filter((s) => s.kind === "kill" && /for jewelrycrafting \d+ → \d+/.test(String(s.why))).reduce((t, s) => t + (s.hours || 0), 0);
const kitchenH = (r: { recs: Rec[] }): number => steps(r).filter((s) => s.who === "Third" && s.rule === "cook").reduce((t, s) => t + (s.hours || 0), 0);
const fishH = (r: { recs: Rec[] }): number => steps(r).filter((s) => s.who === "Third" && s.resource && /_spot$/.test(String(s.resource))).reduce((t, s) => t + (s.hours || 0), 0);
const fares = (r: { recs: Rec[] }): number => steps(r).reduce((t, s) => t + (s.fare || 0), 0);

console.log(`| run | points 12-15 · 12-18 · 12-21 · 12-24 · 12-28 | crafts at 50 w / g / j (the ring's) | combat F/S/T/Fo/Fi at the end | trainings' kill h F/S/T/Fo/Fi (the ring's) | Third: kitchen h · fishing h | gold at the end · fares |\n|---|---|---|---|---|---|---|`);
for (const r of runs) {
  const days = r.recs.filter((x) => x.k === "day"), done = r.recs.find((x) => x.k === "done");
  const pts = (d: string): string => String(days.find((x) => x.day === d)?.points ?? (d > (days.at(-1)?.day ?? "") ? done?.points ?? "—" : "—"));
  const t = trainH(r);
  console.log(`| ${r.label} | ${["2026-12-15", "2026-12-18", "2026-12-21", "2026-12-24", "2026-12-28"].map(pts).join(" · ")} | ${CRAFTS.map((c) => { const d = days.find((x) => x.crafts[c] >= 50)?.day; return d ? dd(d) : `${done?.crafts?.[c] ?? "—"}`; }).join(" / ")} | ${done ? NAMES.map((n) => done.levels[n][0]).join("/") : "—"} | ${NAMES.map((n) => fmt(t[n])).join("/")} (${fmt(ringH(r))}) | ${fmt(kitchenH(r), 1)} · ${fmt(fishH(r), 1)} | ${done ? fmt(done.gold) : "—"} · ${fmt(fares(r))} |`);
}
console.log();
console.log(`| day | ${runs.map((r) => `${r.label}: points · combat F/S/T/Fo/Fi · crafts w/g/j · gold`).join(" | ")} |\n|---|${runs.map(() => "---").join("|")}|`);
const allDays = [...new Set(runs.flatMap((r) => r.recs.filter((x) => x.k === "day").map((x) => x.day as string)))].sort();
for (const day of allDays) console.log(`| ${dd(day)} | ${runs.map((r) => { const d = r.recs.find((x) => x.k === "day" && x.day === day); return d ? `${d.points} · ${NAMES.map((n) => d.levels[n]?.[0]).join("/")} · ${CRAFTS.map((c) => d.crafts[c]).join("/")} · ${fmt(d.gold)}` : "—"; }).join(" | ")} |`);
for (const r of runs) {
  const done = r.recs.find((x) => x.k === "done");
  console.log(`\n${r.label}: completed ${(done?.completed ?? []).map((c: Rec) => `${c.code} ${c.at.slice(5, 16).replace("T", " ")}`).join(", ")}`);
}

const U = arg("--use"), V = arg("--vs");
if (U && V) {
  const u = runs.find((r) => r.label === U)!, v = runs.find((r) => r.label === V)!;
  // a step for it: its why names it ("… short for gourmet_chef (+3 pts …", "the kitchen: … — for gourmet_chef: …", "… for 49 Corrupted Gem for eat_the_forbidden_fruit")
  const ACH: Record<string, RegExp> = { gourmet_chef: /for gourmet_chef\b/, eat_the_forbidden_fruit: /for eat_the_forbidden_fruit\b/ };
  const doneU = u.recs.find((x) => x.k === "done");
  console.log(`\n| achievement | done (${U}) | hours by character F/S/T/Fo/Fi | its steps |\n|---|---|---|---|`);
  for (const [a, re] of Object.entries(ACH)) {
    const ss = steps(u).filter((s) => re.test(String(s.why)));
    const h = Object.fromEntries(NAMES.map((n) => [n, ss.filter((s) => s.who === n).reduce((t, s) => t + (s.hours || 0), 0)]));
    const kinds = [...new Set(ss.map((s) => `${s.target}`))].slice(0, 8).join(", ");
    const at = (doneU?.completed ?? []).find((c: Rec) => c.code === a)?.at;
    console.log(`| ${a} | ${at ? at.slice(5, 16).replace("T", " ") : "not done"} | ${NAMES.map((n) => fmt(h[n], 1)).join("/")} | ${kinds} |`);
  }
  const tu = trainH(u), tv = trainH(v);
  console.log(`\n- the trainings' kill hours, ${U} − ${V}: ${NAMES.map((n) => `${n} ${fmt(tu[n] - tv[n], 1)}`).join(", ")} (the ring's ${fmt(ringH(u) - ringH(v), 1)})`);
  console.log(`- Third's kitchen, ${U} − ${V}: cooking ${fmt(kitchenH(u) - kitchenH(v), 1)} h, fishing ${fmt(fishH(u) - fishH(v), 1)} h`);
}
