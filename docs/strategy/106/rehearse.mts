// Task 106 (E): the proposed list's rehearsal against the stage as it stands — the forward roads of road.mts (21 days from the copy):
// road-base (the stage as it stands), road-e-list (the proposal; the lumberjack's two listed at the island bank's opening, OPEN), its
// variants road-e-nodusk and road-e-noportal, and B's upper bound road-b-all (every listing of B from the start, nothing of C) with
// road-o-all (the same, the island's listed at the opening). The points by day, the day each craft reaches 50, each character's hours
// by rule, the gold the day spends (World.spentDay: the purse a day's ceiling reads, the fares in it) and the fares by day against
// config.goldDay, the tasks coins banked at each day's end.   node --import tsx docs/strategy/106/rehearse.mts --roads <dir> > docs/strategy/106/rehearse.md
import { existsSync, readFileSync } from "node:fs";
const arg = (k: string): string | undefined => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const ROADS = arg("--roads") ?? "D:/Temp/ammo-106";
const snap = JSON.parse(readFileSync("docs/strategy/106/world.json", "utf8"));
const CEIL: number = snap.world.config.goldDay ?? 30000;
const read = (v: string): any[] => (existsSync(`${ROADS}/road-${v}.jsonl`) ? readFileSync(`${ROADS}/road-${v}.jsonl`, "utf8").trim().split("\n").map((l) => JSON.parse(l)) : []);
const RUNS: [string, string][] = [
  ["base", "the stage as it stands"],
  ["e-late", "**the proposal**: blood_of_the_cursed, master_miner, adamantite_mastery, shining_secrets, making_a_nether_portal now; master_lumberjack, palm_paradise once the island's bank is open and weaponcrafting is 50 (OPEN_WHEN)"],
  ["e-nodusk", "the same, the lumberjack's two at the bank's opening (OPEN)"],
  ["e-list", "e-nodusk with the_worm_turns listed too"],
  ["e-noportal", "e-list less making_a_nether_portal"],
  ["e-nowood", "the proposal less the lumberjack's two"],
  ["e-noblood", "the island's alone: the miner's three now, the lumberjack's two at the opening"],
  ["b-all", "every listing of B from the start, nothing of C: the free hands' upper bound"],
  ["o-all", "every listing of B, the island's at the bank's opening"],
];
const SOME = ["base", "e-late", "e-nodusk", "b-all", "o-all"];
const R = Object.fromEntries(RUNS.map(([v]) => [v, read(v)]));
const g = (x: number): string => Math.round(x).toLocaleString("en-US");
const dd = (t: number | undefined): string => (t ? new Date(t).toISOString().slice(5, 16).replace("T", " ") : "—");
const days = R.base.filter((r) => r.k === "day").map((r) => r.day as string);
const at50 = (L: any[], lane: string): number | undefined => { const r = L.find((x) => x.k === "crafts" && x.crafts[lane] >= 50); return r ? Date.parse(r.t) : undefined; };
const LANES: [string, string][] = [["gearcrafting", "gear"], ["weaponcrafting", "weapon"], ["jewelrycrafting", "jewel"]];
const o: string[] = [];
o.push("# 106 E — the list's rehearsal", "");
o.push(`Written by \`docs/strategy/106/rehearse.mts\` from the forward roads of \`road.mts\` on the live World of ${snap.t} (\`world.json\`), 21 days each (no market, merchants, offerings or raid in the model). The runs: ${RUNS.map(([v, l]) => `\`${v}\` — ${l}`).join("; ")}. **gold a day**: the day's spend as the purse counts it (\`World.spentDay\`: the steps' purchases and fares), against the day's ceiling ${g(CEIL)} (\`config.goldDay\`); **fares**: the boat's and the tolls' gold the steps paid that day; **coins**: the tasks coins banked at the day's end.`, "");
o.push("## E.1 The points by day", "", `| day | ${RUNS.map(([v]) => v).join(" | ")} |`, `|---|${RUNS.map(() => "---").join("|")}|`);
for (const d of days) o.push(`| ${d.slice(5)} | ${RUNS.map(([v]) => R[v].find((r) => r.k === "day" && r.day === d)?.points ?? "—").join(" | ")} |`);
o.push("", "## E.2 The crafts at 50, the completions", "", "| run | gear · weapon · jewel at 50 (hours against base) | completed in 21 days |", "|---|---|---|");
for (const [v] of RUNS) {
  const L = R[v];
  if (!L.length) { o.push(`| ${v} | (no road) | |`); continue; }
  const cr = LANES.map(([l]) => { const a = at50(L, l), b = at50(R.base, l); return `${dd(a)}${a && b && v !== "base" ? ` (${a - b >= 0 ? "+" : ""}${((a - b) / 3.6e6).toFixed(0)})` : ""}`; }).join(" · ");
  o.push(`| ${v} | ${cr} | ${(L.find((r) => r.k === "done")?.completed ?? []).map((c: any) => `${c.code} ${dd(c.at)}`).join(", ")} |`);
}
o.push("", "## E.3 Each character's hours by rule (21 days)", "");
const WHO = ["First", "Fifth", "Second", "Third", "Fourth"];
o.push(`| run | ${WHO.join(" | ")} |`, `|---|${WHO.map(() => "---").join("|")}|`);
for (const v of SOME) {
  const by: Record<string, Record<string, number>> = {};
  for (const s of R[v]) if (s.k === "step" && s.hours > 0) (by[s.who] ??= {})[s.rule ?? "event"] = (by[s.who][s.rule ?? "event"] ?? 0) + s.hours;
  for (const e of R[v]) if (e.k === "ev" && e.hours > 0) (by[e.who] ??= {}).event = (by[e.who].event ?? 0) + e.hours;
  o.push(`| ${v} | ${WHO.map((w) => Object.entries(by[w] ?? {}).sort((a, b) => b[1] - a[1]).filter(([, h]) => h >= 0.5).map(([k, h]) => `${k} ${h.toFixed(0)}`).join(", ")).join(" | ")} |`);
}
o.push("", "## E.4 The gold a day against the ceiling, the fares, the tasks coins", "", `| day | ${SOME.map((v) => `${v}: spent · fares · coins`).join(" | ")} |`, `|---|${SOME.map(() => "---").join("|")}|`);
const spent = (L: any[], d: string): number => Math.max(0, ...L.filter((s) => s.k === "step" && s.spentDay?.day === d).map((s) => s.spentDay.gold));
const fares = (L: any[], d: string): number => L.filter((s) => s.k === "step" && s.fare > 0 && new Date(s.end).toISOString().slice(0, 10) === d).reduce((t, s) => t + s.fare, 0);
for (const d of days) o.push(`| ${d.slice(5)} | ${SOME.map((v) => { const L = R[v]; if (!L.length) return "—"; const sp = spent(L, d); return `${sp > CEIL ? "**" : ""}${g(sp)}${sp > CEIL ? "**" : ""} · ${g(fares(L, d))} · ${g(L.find((r) => r.k === "day" && r.day === d)?.coins ?? 0)}`; }).join(" | ")} |`);
o.push("", `Over the 21 days: ${RUNS.filter(([v]) => R[v].length).map(([v]) => `${v} spent ${g(days.reduce((t, d) => t + spent(R[v], d), 0))}, fares ${g(days.reduce((t, d) => t + fares(R[v], d), 0))}`).join("; ")}. A day above ${g(CEIL)} in bold.`);
console.log(o.join("\n"));
