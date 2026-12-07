// Task 091 (B): a craft's XP by the set it is made in. The game's crafting XP is the docs' formula × (1 + 0.1% a point of the worn
// set's wisdom): the journal's train steps of 12-06/07 (their `end` records' XP) against each craft call's set, read from the raw
// log's equip lines (D:\Temp\ammo-091\xpfit.py) — [code, skill level, wisdom worn, runs] per call:
//   1. every step within 2% of xp.ts craftXpOf at the wisdom worn (no hunt in the step: the craft set's 305–445; after a hunt of
//      its own, the fight set's 125–155) — the model's figure without wisdom (870 an Elderwood Staff at 38) is 13–45% under;
//   2. on the live World of 12-07 10:06 (scripts/fixtures/world-2026-12-07-1006.json, nothing running) the craft set a holder's run
//      counts is jobGear's from its pool (reach.ts craftWisdom: Second 395, Third 445, Fourth 395), trainPick's XP a run is
//      craftXpOf at it, and the runs to weaponcrafting 39 and 40 shrink by its factor (on 2ce7bb0: 870 a run, 20 and 60 runs).
// On 2ce7bb0 (090) both fail: craftXpOf counts no wisdom. node --import tsx scripts/check-craft-xp.mts
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { atlas, loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { craftXpOf } from "../src/plan/planner/xp";
import * as R from "../src/plan/planner/reach";
import { trainPick } from "../src/plan/planner/train";
import type { World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

type Call = [code: string, level: number, wisdom: number, runs: number];
// the task's runs (logs/journal/2026-12-06.jsonl, 2026-12-07.jsonl: the step's start, who, the end record's XP, its craft calls)
const RUNS: [string, string, number, Call[]][] = [
  ["12-06 18:25", "Second", 6085, [["elderwood_staff", 36, 395, 5]]], // levelled to 37 at the call; the record's line after it
  ["12-06 18:28", "Second", 13304, [["gold_sword", 37, 395, 10], ["gold_sword", 37, 325, 1]]],
  ["12-06 19:35", "Second", 9232, [["elderwood_staff", 37, 325, 8]]],
  ["12-07 07:38", "Second", 9704, [["perfect_bow", 38, 395, 8]]],
  ["12-06 01:46", "Fourth", 10350, [["royal_skeleton_ring", 39, 325, 9]]],
  ["12-06 06:22", "Fourth", 4844, [["royal_skeleton_ring", 40, 395, 4]]],
  ["12-06 23:35", "Fourth", 7254, [["royal_skeleton_ring", 40, 395, 6]]],
  ["12-07 02:10", "Third", 3771, [["gold_helm", 38, 445, 3]]],
  ["12-07 07:45", "Third", 10056, [["gold_helm", 38, 445, 8]]],
  ["12-06 19:37", "Second", 9800, [["elderwood_staff", 37, 125, 5], ["elderwood_staff", 38, 125, 5]]], // after a hunt: the fight set
  ["12-07 07:58", "Second", 5020, [["elderwood_staff", 38, 155, 5]]],
];
const cases: [string, boolean, string][] = [];
{
  const rows = RUNS.map(([t, who, xp, calls]) => {
    const f = calls.reduce((s, [c, L, W, n]) => s + n * craftXpOf(c, L, W), 0), bare = calls.reduce((s, [c, L, , n]) => s + n * craftXpOf(c, L), 0);
    return { t, who, xp, f, bare, ok: Math.abs(f - xp) <= 0.02 * xp };
  });
  cases.push(["1. every step's XP within 2% of craftXpOf at the wisdom worn", rows.every((r) => r.ok),
    rows.map((r) => `${r.t} ${r.who} ${r.xp} → ${r.f} (${(((r.f - r.xp) / r.xp) * 100).toFixed(1)}%, no wisdom ×${(r.xp / r.bare).toFixed(2)})`).join(" · ")]);
}
{
  const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-07-1006.json", "utf8")) as { world: World }).world;
  const w: World = { ...fx, current: {}, market: undefined, config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"] };
  const wis = (R as Record<string, unknown>).craftWisdom as ((ch: World["characters"][number], w: World, s: string) => number) | undefined; // 2ce7bb0 has none
  const by = (n: string) => w.characters.find((c) => c.name === n)!;
  const W = Object.fromEntries([["Second", "weaponcrafting"], ["Third", "gearcrafting"], ["Fourth", "jewelrycrafting"]].map(([n, l]) => [n, wis?.(by(n), w, l) ?? 0]));
  const S = by("Second"), p = trainPick("weaponcrafting", S, w), need = atlas()!.xpNeeded;
  const to40 = p ? p.runs + Math.ceil(need[39] / craftXpOf(p.code, 39, W.Second) - 1e-9) : 0;
  const ok = W.Second === 395 && W.Third === 445 && W.Fourth === 395 && p?.code === "elderwood_staff" && p.xp === craftXpOf(p.code, 38, W.Second) && p.xp > 870 && p.runs < 20 && to40 < 60;
  cases.push(["2. the craft set's wisdom from the pool; trainPick's XP a run at it; the runs to 39 and 40 under 090's 20 and 60", ok,
    `wisdom ${JSON.stringify(W)} · ${p?.code} ${p?.xp} XP a run (no wisdom ${p ? craftXpOf(p.code, 38) : "-"}): ${p?.runs} runs to 39, ${to40} to 40`]);
}

let bad = 0;
for (const [name, ok, detail] of cases) {
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "FAIL"} ${name}\n     ${detail}`);
}
console.log(`\n${cases.length - bad} of ${cases.length} hold`);
process.exit(bad ? 1 : 0);
