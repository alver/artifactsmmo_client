// Task 091 (A): a training's kill is the hunter's inside the train step too, and a gather never holds a kill back. On the live World
// of 12-07 10:06 UTC (scripts/fixtures/world-2026-12-07-1006.json: Second weaponcrafting 38 on the Elderwood Staff, First and Fifth
// at the cap, gearcrafting first in stage 5's gateOrder), nothing running, the bank's Cyclops Eyes at 5 (one run's):
//   1. First free: Second's train step is the one run the bank covers — no hunt in it (`fleet`: the eye, "the hunter's (First)");
//      First's step is the eyes' kill (rule `kit`, the training's leaf); the why names the quicker capped fighter;
//   2. First and Fifth in a party's step: Second sources the eyes itself, as before (no `fleet`, more runs than the bank covers);
//   3. gearcrafting's gate with a kill leaf open (its Royal Skeleton Armor short of Wolf Bones): First takes it, the eyes wait;
//   4. gearcrafting's gate with only its gold ore open: the eyes go first; with the eyes banked, then the ore (rule `gate-gather`).
// On 2ce7bb0 (090) 1, 2 (the step sources the eyes, no `fleet`) and the first half of 4 (the ore holds the eyes back) fail.
// node --import tsx scripts/check-hunter.mts
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { rank } from "../src/plan/planner/decide";
import { trainPlan } from "../src/plan/planner/train";
import type { Step, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-07-1006.json", "utf8")) as { world: World }).world;
const party = (n: string): Step => ({ key: `raid:enchanted_fairy@${n}#1`, target: "raid:enchanted_fairy", character: n, as: "objective", work: { kind: "kill", monster: "pixie" }, units: 10, hours: 1, score: 0, why: "the raid", party: { key: "p", boss: "pixie", leader: "First", avg: 50, p: 1, turns: 10, members: [] } });
const worldOf = (bank: Record<string, number>, partied = false): World => ({
  ...fx, market: undefined, current: partied ? { First: party("First"), Fifth: party("Fifth") } : {},
  bank: fx.bank.filter((b) => !(b.code in bank)).concat(Object.entries(bank).filter(([, q]) => q > 0).map(([code, quantity]) => ({ code, quantity }))),
  config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"],
});
const EYES = { cyclops_eye: 5 };
const step = (w: World, n: string): Step => rank(n, w).step;
const said = (s: Step): string => `${s.character}: [${s.reason?.rule}] ${s.target} — ${s.why.slice(0, 140)}`;
const Second = (w: World) => w.characters.find((c) => c.name === "Second")!;
const fleet = (t?: { work: { fleet?: string[] } }): string[] => (t?.work as { fleet?: string[] } | undefined)?.fleet ?? [];
const cases: [string, boolean, string][] = [];

{
  const w = worldOf(EYES), t = trainPlan("weaponcrafting", Second(w), w), f = step(w, "First");
  cases.push(["1. First free: Second's train step is the one run the bank covers, the eyes the hunter's; First's step is the eyes' kill",
    t?.units === 1 && fleet(t).includes("cyclops_eye") && /Cyclops Eye: the hunter's \((First|Fifth)\)/.test(t.what) && f.target === "src:cyclops_eye" && f.reason?.rule === "kit",
    `train step: ${t?.what} [fleet ${fleet(t).join(",") || "-"}] · ${said(f)}`]);
}
{
  const w = worldOf(EYES, true), t = trainPlan("weaponcrafting", Second(w), w);
  cases.push(["2. First and Fifth in a party's step: Second sources the eyes itself", !!t && t.units > 1 && !fleet(t).length && /the rest sourced itself/.test(t.what), `train step: ${t?.what} [fleet ${fleet(t).join(",") || "-"}]`]);
}
{
  const w = worldOf({ ...EYES, vampire_tooth: 0, owlbear_claw: 0, full_moon_vampire_cape: 0 }), f = step(w, "First");
  cases.push(["3. gearcrafting's gate with a kill leaf open (Wolf Bones): First takes it, the eyes wait", f.target === "src:wolf_bone" && f.reason?.rule === "kit" && f.parent === "train:gearcrafting", said(f)]);
}
{
  const ORE = { obsidian_bar: 0, gold_bar: 0, gold_ore: 0, piece_of_obsidian: 0, obsidian_ore: 0 };
  const a = step(worldOf({ ...EYES, ...ORE }), "First"), b = step(worldOf({ cyclops_eye: 500, ...ORE }), "First");
  cases.push(["4. gearcrafting's gate with only its gold ore open: the eyes first; the eyes banked, then the ore",
    a.target === "src:cyclops_eye" && a.reason?.rule === "kit" && b.target === "src:gold_ore" && b.reason?.rule === "gate-gather", `${said(a)} · then ${said(b)}`]);
}

let bad = 0;
for (const [name, ok, detail] of cases) {
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "FAIL"} ${name}\n     ${detail}`);
}
console.log(`\n${cases.length - bad} of ${cases.length} hold`);
process.exit(bad ? 1 : 0);
