// Task 106b (D): two fortnights from the copy, 14 days — (1) 105's road as the stage stands (forward.mts, no plan); (2) the 50s'
// hours to the farmed boss first, a third in turn (Second, Fourth, Third: each to 50, one at a time, B's road with the priestess
// first — docs/strategy/106b/road.mts), the trainings' kills and the task behind it: the forward model with the party's members
// off for its hours (forward.mts --plan: the model has no farmed boss), each worker set to 50 at its segment's end; the party's
// own yield counted by hand over B's fights (blood_of_the_cursed at the first win, elementary_book at the 30th page, the potions,
// its gold at the catalog's min–max mean a member a win). Every number says which gave it: (m) the model, (h) the hand count.
//   --plan-out <file>: write (2)'s segments from B's road (road.mts --json) and stop.
//   node --import tsx docs/strategy/106b/fortnight.mts --road <road.json> --plan-out <plan.json>
//   node --import tsx docs/strategy/106b/fortnight.mts --road <road.json> --base <road-base.jsonl> --party <road-d2.jsonl>
import { readFileSync, writeFileSync } from "node:fs";
(globalThis as { localStorage?: unknown }).localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 };
const { setDataReader } = await import("../../../src/catalog/load");
const { loadCatalog, monster: monsterOf } = await import("../../../src/catalog");
setDataReader(async (n) => JSON.parse(readFileSync(`public/data/${n}.json`, "utf8")));
await loadCatalog();
const arg = (k: string): string | undefined => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
type Run = { names: string[]; workers: { name: string; h50?: number }[]; h: number; wins: Record<string, number>; hours: Record<string, number>; pots: Record<string, number>; food: number; pagesAt?: number; pages: number };
const road = JSON.parse(readFileSync(arg("--road")!, "utf8")) as { t: string; runs: Run[] };
const ORDER = ["Second", "Fourth", "Third"];
const turns = ORDER.map((n) => road.runs.find((r) => r.names.length === 3 && r.names[0] === "First" && r.names[1] === "Fifth" && r.names[2] === n)!);
const segs: { h: number; off: string[]; set: Record<string, { level: number; xp: number }> }[] = [];
let at = 0;
for (const [i, r] of turns.entries()) { at += r.h; segs.push({ h: Math.round(at * 10) / 10, off: ["First", "Fifth", ORDER[i]], set: { [ORDER[i]]: { level: 50, xp: 0 } } }); }
if (arg("--plan-out")) { writeFileSync(arg("--plan-out")!, JSON.stringify(segs, null, 1) + "\n"); console.log(JSON.stringify(segs)); process.exit(0); }

const load = (f: string): any[] => readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
const base = load(arg("--base")!), party = load(arg("--party")!);
const T0 = Date.parse(road.t), DAY = 864e5;
const fmt = (x: number, d = 0): string => x.toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d });
const say = (s = ""): void => console.log(s);
// (2)'s hand count: the party's points and yield, hour by hour from the start
const hand: { t: number; code: string; points: number }[] = [{ t: T0, code: "blood_of_the_cursed", points: 3 }];
let h0 = 0, pagesDone = false;
const pots: Record<string, number> = {};
let wins = 0, gold = 0;
for (const r of turns) {
  // shortcut: the 30th page is placed only inside a run that reaches 30 alone (B's runs each do: 25–31 h of rosenblood)
  if (!pagesDone && r.pagesAt != null) { hand.push({ t: T0 + (h0 + r.pagesAt) * 3.6e6, code: "elementary_book", points: 4 }); pagesDone = true; }
  h0 += r.h;
  for (const [c, q] of Object.entries(r.pots)) pots[c] = (pots[c] ?? 0) + q;
  for (const [b, w] of Object.entries(r.wins)) { const m = monsterOf(b)!; wins += w; gold += w * 3 * (((m as { min_gold?: number }).min_gold ?? 0) + ((m as { max_gold?: number }).max_gold ?? 0)) / 2; }
}
const days = base.filter((r) => r.k === "day").map((r) => r.day as string);
const ptsOn = (recs: any[], d: string): number => recs.find((r) => r.k === "day" && r.day === d)?.points ?? NaN;
const handOn = (d: string): number => hand.filter((x) => x.t < Date.parse(d) + DAY).reduce((t, x) => t + x.points, 0);
const doneOf = (recs: any[]) => recs.find((r) => r.k === "done");
const b1 = doneOf(base), p2 = doneOf(party);
const hoursBy = (recs: any[], who: string[]): string => {
  const by = new Map<string, number>();
  for (const s of recs) if (s.k === "step" && who.includes(s.who)) by.set(s.rule ?? "?", (by.get(s.rule ?? "?") ?? 0) + s.hours);
  return [...by].filter(([, h]) => h >= 0.5).sort((a, b) => b[1] - a[1]).map(([k, h]) => `${k} ${fmt(h)}`).join(", ");
};
const craftDay = (recs: any[], lane: string): string => recs.find((r) => r.k === "day" && r.crafts?.[lane] >= 50)?.day ?? "not by the end";
const lv = (d: any): string => Object.entries<number[]>(d.levels).map(([n, l]) => `${n} ${l[0]}`).join(", ");

say("# 106b D — two fortnights, 12-13 → 12-27");
say("");
say(`Written by \`docs/strategy/106b/fortnight.mts\` from the forward model's two runs of 14 days from the copy taken ${road.t.slice(0, 16)}Z (\`forward.mts\`: (1) the stage as it stands; (2) \`--plan\` with the segments below) and B's road (\`road.mts --boss goblin_priestess,rosenblood\`). **(m)**: the forward model gave it; **(h)**: a hand count over B's fights (the model has no farmed boss). Neither counts the raid, the market, the merchants or the offerings (the forward model's rule).`);
say("");
say(`(2)'s segments — the party first, the 50s and the worker off in the model for its hours, the worker set to 50 at the end: ${segs.map((s, i) => `${ORDER[i]} to ${fmt(s.h, 1)} h (${new Date(T0 + s.h * 3.6e6).toISOString().slice(5, 16)}Z; ${Object.entries(turns[i].hours).map(([b, h]) => `${b} ${fmt(h, 1)} h`).join(", ")})`).join(" → ")}.`);
say("");
say("| | (1) 105's road as it stands | (2) the party first, a third in turn |");
say("|---|---|---|");
say(`| points by day's end | ${days.map((d) => `${d.slice(5)} ${ptsOn(base, d)}`).join(", ")} (m) | ${days.map((d) => `${d.slice(5)} ${ptsOn(party, d) + handOn(d)}`).join(", ")} (m + h) |`);
say(`| completed | ${b1.completed.map((c: any) => `${c.code} ${c.at.slice(5, 10)}`).join(", ")} (m) | ${p2.completed.map((c: any) => `${c.code} ${c.at.slice(5, 10)}`).join(", ") || "—"} (m); ${hand.map((x) => `${x.code} ${new Date(x.t).toISOString().slice(5, 10)}`).join(", ")} (h) |`);
say(`| points on 12-27 | ${b1.points} (m) | ${p2.points + hand.reduce((t, x) => t + x.points, 0)} (${p2.points} m + ${hand.reduce((t, x) => t + x.points, 0)} h) |`);
say(`| combat on 12-27 | ${lv(b1)} (m) | ${lv(p2)} (h: the segments' ends) |`);
say(`| crafts at 50 (wc · gc · jc) | ${["weaponcrafting", "gearcrafting", "jewelrycrafting"].map((l) => craftDay(base, l)).join(" · ")}; 12-27: ${Object.values(b1.crafts).join("/")} (m) | ${["weaponcrafting", "gearcrafting", "jewelrycrafting"].map((l) => craftDay(party, l)).join(" · ")}; 12-27: ${Object.values(p2.crafts).join("/")} (m) |`);
say(`| bank gold 12-27 | ${fmt(b1.gold)} (m) | ${fmt(p2.gold)} (m) + ${fmt(gold)} the party's kills (h) |`);
say(`| tasks coins 12-27 | ${fmt(b1.coins)} (m) | ${fmt(p2.coins)} (m) |`);
say(`| the 50s' hours by rule | ${hoursBy(base, ["First", "Fifth"])} (m) | the party ${fmt(segs.at(-1)!.h * 2)} (h); ${hoursBy(party, ["First", "Fifth"])} (m) |`);
say(`| the workers' hours by rule | ${hoursBy(base, ORDER)} (m) | the party ${fmt(segs.at(-1)!.h)} (h); ${hoursBy(party, ORDER)} (m) |`);
say(`| the party's wins · potions | — | ${fmt(wins)} wins; ${Object.entries(pots).filter(([, q]) => q >= 0.5).map(([c, q]) => `${fmt(q)} ${c.replace(/_potion$/, "")}`).join(", ")} (h; beyond the bank's stock at their chain: road.md) — the model brews none of them, so neither column counts their hours |`);
// "Beside": the party in First's task hours of (1) only — one 50 and two workers (B's together runs), then the third left with two
// 50s — the trainings' kills and the crafts as in (1); the dates those hours are reached (m: the task steps; h: B's hours).
const firstTask = base.filter((r) => r.k === "step" && r.who === "First" && r.rule === "task").sort((a, b) => a.end - b.end);
const when = (h: number): string => { let t = 0; for (const s of firstTask) { t += s.hours; if (t >= h) return new Date(s.end).toISOString().slice(5, 16) + "Z"; } return `not by 12-27 (${fmt(t)} h of task)`; };
const pair = road.runs.find((r) => r.names.join("+") === "First+Second+Fourth");
const thirdAlone = turns[2];
if (pair) {
  say("");
  say(`**Beside** (h over (1)'s steps): the party in First's task hours only (${fmt(firstTask.reduce((t, s) => t + s.hours, 0))} h in (1)), the trainings' kills and Fifth as in (1). First + Second + Fourth (B, the priestess first): ${fmt(pair.h, 1)} h — Second and Fourth at 50 by ${when(pair.h)}; then First, Fifth and Third (B: ${fmt(thirdAlone.h, 1)} h, both 50s, Fifth's task hours beside First's): Third at 50 by ${when(pair.h + thirdAlone.h)} on First's alone. The crafts' dates and the points of (1) stand; the tasks coins of those hours are not earned (not counted); the potions: ${Object.entries(pair.pots).filter(([, q]) => q >= 0.5).map(([c, q]) => `${fmt(q)} ${c.replace(/_potion$/, "")}`).join(", ")} for the pair's road (h).`);
}
