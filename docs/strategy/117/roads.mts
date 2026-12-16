// Task 117 (G), from 116's roads.mts: road.mts's forward runs (14 days from the copy, D:/Temp/ammo-117/world.json, 116 F's two lines at their
// days: OPENS) side by side — the start's commit against this task with the stage's `short` 6, 12 and 24: the points by date, the miner's
// three and the other codes' dates, the crafts' days of 50, Fourth's hours by rule, the fares, the farm's wins.
//   node --import tsx docs/strategy/117/roads.mts D:/Temp/ammo-117 start,s6,s12,s24 > docs/strategy/117/road.md
import { existsSync, readFileSync } from "node:fs";
const [dir, list] = process.argv.slice(2);
const V = list.split(",");
const read = (v: string): any[] => (existsSync(`${dir}/road-${v}.jsonl`) ? readFileSync(`${dir}/road-${v}.jsonl`, "utf8").trim().split("\n").map((l) => JSON.parse(l)) : []);
const R = Object.fromEntries(V.map((v) => [v, read(v)]));
const LABEL: Record<string, string> = { start: "the start's commit (6501311)", s6: "this task, `\"short\": 6`", s12: "this task, `\"short\": 12`", s24: "this task, `\"short\": 24`" };
const DATES = ["2026-12-16", "2026-12-17", "2026-12-18", "2026-12-19", "2026-12-20", "2026-12-22", "2026-12-24", "2026-12-27", "2026-12-29"];
const MINER = ["master_miner", "adamantite_mastery", "shining_secrets"];
const CODES = [...MINER, "master_fisherman", "catch_and_cook", "master_lumberjack", "palm_paradise", "master_alchemist", "the_worm_turns"];
const d = (t: number | string | undefined): string => (t ? new Date(t).toISOString().slice(5, 16).replace("T", " ") : "—");
const g = (x: number): string => Math.round(x).toLocaleString("en-US");
const doneAt = (L: any[], c: string): string | undefined => L.find((r) => r.k === "done")?.completed?.find((x: any) => x.code === c)?.at;
const o: string[] = [];
o.push("# 117 G — the road for the stage's `short`, 14 days from the copy", "");
o.push("Written by `docs/strategy/117/roads.mts` from `road.mts`'s forward runs (116's road: no market, no merchants, no live events, no raid; every step in flight seeded) on the World of the copy (16:24 UTC 12-16, the stage as it stands), 116 F's two lines at their days (`OPENS`: master_lumberjack and palm_paradise once Second stands at combat 50, master_alchemist once master_fisherman and catch_and_cook are done). A day's points are those at its end (UTC).", "");
o.push(`| road | ${DATES.map((x) => x.slice(5)).join(" | ")} | done (steps, s) |`, `|---|${DATES.map(() => "---").join("|")}|---|`);
for (const v of V) {
  const L = R[v]; if (!L.length) continue;
  const pts = (day: string): string => String(L.find((r) => r.k === "day" && r.day === day)?.points ?? "—");
  const done = L.find((r) => r.k === "done");
  o.push(`| ${LABEL[v] ?? v} | ${DATES.map(pts).join(" | ")} | ${done ? `${done.start} → **${done.points}** (${g(done.steps)}, ${g(done.sec)} s)` : "running"} |`);
}
o.push("", "## When each code completes", "", `| code | ${V.join(" | ")} |`, `|---|${V.map(() => "---").join("|")}|`);
for (const c of CODES) o.push(`| ${c} | ${V.map((v) => d(doneAt(R[v], c))).join(" | ")} |`);
const others = new Set<string>();
for (const v of V) for (const x of R[v].find((r) => r.k === "done")?.completed ?? []) if (!CODES.includes(x.code)) others.add(x.code);
for (const c of others) o.push(`| ${c} | ${V.map((v) => d(doneAt(R[v], c))).join(" | ")} |`);
o.push("", "## The crafts at 50, Fourth's hours, the fares, the farm", "");
const LANES = ["gearcrafting", "weaponcrafting", "jewelrycrafting"];
const at50 = (L: any[], lane: string): string => d(L.find((r) => r.k === "crafts" && r.crafts[lane] >= 50)?.t);
const hoursBy = (L: any[], who: string): string => {
  const by: Record<string, number> = {};
  for (const s of L) if (s.k === "step" && s.who === who && s.hours > 0) { const c = s.rule === "today" || s.rule === "isle" || s.rule === "short" ? `${s.rule}:${String(s.target ?? "").replace(/^(ach|src):/, "").replace(/:\d+$/, "")}` : s.rule ?? "?"; by[c] = (by[c] ?? 0) + s.hours; }
  return Object.entries(by).sort((a, b) => b[1] - a[1]).filter(([, h]) => h >= 2).map(([k, h]) => `${k} ${h.toFixed(0)}`).join(", ");
};
const fares = (L: any[], who?: string): number => L.filter((r) => r.k === "step" && r.fare > 0 && (!who || r.who === who)).reduce((t, r) => t + r.fare, 0);
const farm = (L: any[]): string => { const s = L.filter((r) => r.k === "step" && r.farm && r.lead === r.who); return `${s.length} steps, ${g(s.reduce((t, r) => t + (r.units ?? 0), 0))} wins`; };
o.push(`| road | ${LANES.map((l) => l.replace("crafting", "")).join(" · ")} at 50 | fares (Fourth's) | the farm (its leader's steps) | Fourth's hours by rule (≥ 2) |`, "|---|---|---|---|---|");
for (const v of V) { const L = R[v]; if (!L.length) continue; o.push(`| ${v} | ${LANES.map((l) => at50(L, l)).join(" · ")} | ${g(fares(L))} (${g(fares(L, "Fourth"))}) | ${farm(L)} | ${hoursBy(L, "Fourth")} |`); }
o.push("", "Fourth's hours by rule over the 14 days (`short:<code>`, `isle:<code>`, `today:<code>`: the steps of that rule on that target; `need`, `farm`, `fallback`, … as `decide.ts ORDER` names them).");
console.log(o.join("\n"));
