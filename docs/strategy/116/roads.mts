// Task 116 (E): the forward roads of road.mts (21 days from the copy, world.json) side by side — the points by date, the codes 116
// prices and when each completes, the crafts' 50s, the fares paid, and Third's, Second's and Fourth's hours by what took them.
//   node --import tsx docs/strategy/116/roads.mts D:/Temp/ammo-116 base,wood,wood50,alch,alch2,brew,f > docs/strategy/116/road.md
import { existsSync, readFileSync } from "node:fs";
const [dir, list] = process.argv.slice(2);
const V = list.split(",");
const read = (v: string): any[] => (existsSync(`${dir}/road-${v}.jsonl`) ? readFileSync(`${dir}/road-${v}.jsonl`, "utf8").trim().split("\n").map((l) => JSON.parse(l)) : []);
const R = Object.fromEntries(V.map((v) => [v, read(v)]));
const LABEL: Record<string, string> = {
  base: "the stage as it stands (12-16 14:35: `lone` {Third: 4})",
  wood: "+ master_lumberjack, palm_paradise now",
  wood50: "+ the same once Second is combat 50 (`OPEN_AT=Second:combat:50`)",
  alch: "+ master_alchemist now",
  alch2: "+ master_alchemist once master_fisherman and catch_and_cook are done (`OPENS`)",
  brew: "+ potion_brewer now",
  f: "F's lines (below)",
};
const DATES = ["2026-12-16", "2026-12-17", "2026-12-18", "2026-12-20", "2026-12-23", "2026-12-27", "2026-12-30", "2027-01-03", "2027-01-05"];
const CODES = ["master_miner", "adamantite_mastery", "shining_secrets", "master_fisherman", "catch_and_cook", "master_lumberjack", "palm_paradise", "master_alchemist", "potion_brewer", "the_worm_turns", "around_the_world", "making_a_nether_portal"];
const d = (t: number | string | undefined): string => (t ? new Date(t).toISOString().slice(5, 16).replace("T", " ") : "—");
const g = (x: number): string => Math.round(x).toLocaleString("en-US");
const o: string[] = [];
o.push("# 116 E — the road, 21 days from the copy", "");
o.push(`Written by \`docs/strategy/116/roads.mts\` from \`road.mts\`'s forward runs (106's model, 112's road: no market, no merchants, no live events, no raid; every step in flight seeded) on the World of \`world.json\` (14:25 UTC 12-16, the stage of 14:35). A day's points are those at its end (UTC).`, "");
o.push(`| road | ${DATES.map((x) => x.slice(5)).join(" | ")} | done (steps, s) |`, `|---|${DATES.map(() => "---").join("|")}|---|`);
for (const v of V) {
  const L = R[v]; if (!L.length) continue;
  const pts = (day: string): string => String(L.find((r) => r.k === "day" && r.day === day)?.points ?? "—");
  const done = L.find((r) => r.k === "done");
  o.push(`| ${v}: ${LABEL[v] ?? v} | ${DATES.map(pts).join(" | ")} | ${done ? `${done.start} → **${done.points}** (${g(done.steps)}, ${g(done.sec)} s)` : "running"} |`);
}
o.push("", "## When each code completes", "", `| code | ${V.join(" | ")} |`, `|---|${V.map(() => "---").join("|")}|`);
for (const c of CODES) o.push(`| ${c} | ${V.map((v) => d(R[v].find((r) => r.k === "done")?.completed?.find((x: any) => x.code === c)?.at)).join(" | ")} |`);
const others = new Set<string>();
for (const v of V) for (const x of R[v].find((r) => r.k === "done")?.completed ?? []) if (!CODES.includes(x.code)) others.add(x.code);
for (const c of others) o.push(`| ${c} | ${V.map((v) => d(R[v].find((r) => r.k === "done")?.completed?.find((x: any) => x.code === c)?.at)).join(" | ")} |`);
o.push("", "## The crafts at 50, the fares, the hands", "");
const at50 = (L: any[], lane: string): string => d(L.find((r) => r.k === "crafts" && r.crafts[lane] >= 50)?.t);
const lv50 = (L: any[], who: string, i: number): string => { const r = L.find((x) => x.k === "day" && x.levels?.[who]?.[i] >= 50); return r ? r.day.slice(5) : "—"; };
const LANES = ["gearcrafting", "weaponcrafting", "jewelrycrafting"];
const hoursBy = (L: any[], who: string): string => {
  const by: Record<string, number> = {};
  for (const s of L) if (s.k === "step" && s.who === who && s.hours > 0) { const c = s.rule === "today" || s.rule === "isle" || s.rule === "short" || s.rule === "objective" ? `${s.rule}:${String(s.target ?? "").replace(/^ach:/, "").replace(/:\d+$/, "")}` : s.rule ?? "?"; by[c] = (by[c] ?? 0) + s.hours; }
  return Object.entries(by).sort((a, b) => b[1] - a[1]).filter(([, h]) => h >= 3).map(([k, h]) => `${k} ${h.toFixed(0)}`).join(", ");
};
const fares = (L: any[]): number => L.filter((r) => r.k === "step" && r.fare > 0).reduce((t, r) => t + r.fare, 0);
o.push(`| road | ${LANES.map((l) => l.replace("crafting", "")).join(" · ")} at 50 | Second combat 50 | fares | Third's hours (≥ 3) | Second's hours (≥ 3) | Fourth's hours (≥ 3) |`, "|---|---|---|---|---|---|---|");
for (const v of V) { const L = R[v]; if (!L.length) continue; o.push(`| ${v} | ${LANES.map((l) => at50(L, l)).join(" · ")} | ${lv50(L, "Second", 0)} | ${g(fares(L))} | ${hoursBy(L, "Third")} | ${hoursBy(L, "Second")} | ${hoursBy(L, "Fourth")} |`); }
o.push("", "The hours by rule over the 21 days (`today:<code>`, `isle:<code>`: the listed objective's own steps; `lone`: the free hours' fight; `fallback`, `need`, `cook`, `farm`, … as `decide.ts ORDER` names them). `Second combat 50`: the first midnight it stands (the road's `levels`, combat first).");
// F: the stage's lines the chat would write (the `f` road plays both), and the rest's engine
o.push("", "## F — the stage's lines, in the order of their worth", "");
o.push("1. **12-17, when Second stands at combat 50** (the base road: 12-17 11:12) — +4 (master_lumberjack, palm_paradise) by 12-19 05:00; Second's 34 h on the island, its lone fights done first; weaponcrafting 50 +11 h (`wood50`), +19 h with line 2 (`f`). Listed now (`wood`) the points come 19 h sooner and Second's 50 two days later.", "", "```json", "{\"achievements\": [\"master_lumberjack\", \"palm_paradise\"]}", "```", "");
o.push("2. **Once master_fisherman and catch_and_cook are done** (the road: 12-18 21:00) — +2 (master_alchemist) by 12-20 12:30; Third's ~36 h on the island; its kitchen −5 to −9 h, its lone fights −8 to −9 h, jewelrycrafting 50 +12 to +18 h. Listed now the road is the same (`alch` = `alch2`), but a decision with both open picks the alchemist first (the probe and run `ma0u`: Third's `today` Torch Cactus over the Swordfish).", "", "```json", "{\"achievements\": [\"master_alchemist\"]}", "```", "");
o.push("Both (`f`): 96 → **135** on 01-05 against 129; 12-20 113 (base 107), 12-30 131 (125); the fares 97,009 against 77,852 in 21 days. The dates of the codes F does not touch move up to a day either way (the model's noise, 106 B): the miner's three 12-22 → 12-24 here, 12-21 → 12-22 in base.");
o.push("", "Not a line: the miner's three (listed; the engine, B's R1 and R2), the portal (Alex's gold and C.2), art_of_teleportation (the potion path and 19,400 gold), potion_brewer and magic_power (the Sun's key), carnivore and heartbound (the potions, the Duskworm's skins).");
console.log(o.join("\n"));
