// Task 030 (D.1): weapons before potions — a worker's tier (1) in two halves (decide.ts, GEAR_FIRST / config.gearFirst), on
// one World: the World of 11-26 played 8.38 h with `pick` (scripts/fixtures/world-gear-first.json). There Second holds a
// training's leaf (Hardwood Plank for its Battlestaffs) and a road consumables need (Algae: its Health Potion for Fifth's road,
// scored by its best parent, a kill objective's Water Boost Potion), and Fourth holds the food of Fifth's XP pick (Cooked Trout,
// the Rat) and a potion of a later road monster (Earth Boost Potion, the Owlbear). A candidate is taken away by a block
// (`world.blocked`, a World's own state):
//   1. a training's leaf and a road consumables need both open → `all`: the leaf; `off`: 2d3f66e's choice (the Algae);
//   2. its own craft under the target, the bank not covering a batch (its (1a) leaves blocked) → `all`: the train step (task 063,
//      D2: one run covered — three Wolf Bones banked — for no train step is planned without one);
//   3. (1a) empty (the train step blocked too) → `all`: the consumables need, its own rule (`need-cons`);
//   4. `pick`: the pick's food ranks with the gear work ((1a), `need`), the later monster's potion after it ((1b)); `all`: both (1b).
// Task 061: fishing is its holder's alone, so Second holds the lane here (its algae) and Fourth's (1b) step is no algae.
// On 2d3f66e every case fails. node --import tsx scripts/check-gear-first.mts
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { rank } from "../src/plan/planner/decide";
import type { Candidate } from "../src/plan/planner/decide";
import type { Step, World } from "../src/plan/planner/types";
import { toolsMade } from "./tools-made.mts"; // task 046: the open tools made — what this check tests is not the tool rule
import { shortOff } from "./short-off.mts"; // task 117: Cabinet Maker's planks and the Diamonds the bank ends now (rule `short`) — not this check's rule
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();

const fx = JSON.parse(await readFile("scripts/fixtures/world-gear-first.json", "utf8")) as { world: World };
const COIN_MATS = ["jasper_crystal", "magical_cure", "astralyte_crystal", "prime_fabric"];
const of = (gearFirst: string, blocks: string[] = [], add: Record<string, number> = {}): World => shortOff(toolsMade({
  // task 078: what this check tests is not the coin recipes (a craft trains on a cure or a crystal) — no cure or crystal banked
  ...fx.world, bank: [...fx.world.bank.filter((b) => !(b.code in add) && !COIN_MATS.includes(b.code)), ...Object.entries(add).map(([code, quantity]) => ({ code, quantity }))], potions: [], /* task 045 (D): 030's boosts are solo needs here — a stage list that keeps none (044's solo pools) */ characters: fx.world.characters.map((c) => ({ ...c, bag_slot: "satchel" })), // task 044: a bag each (the bag need is check-wears')
  // task 031: 030's potions and roles; task 061: fishing is its holder's alone — Second holds it here (its algae in 030's World)
  config: { ...fx.world.config, gearFirst, potions: true, kitchen: false, roles: { ...fx.world.config.roles, Second: { role: "worker", craft: ["weaponcrafting"], gather: ["woodcutting", "fishing"] } } } as World["config"],
  blocked: { ...fx.world.blocked, ...Object.fromEntries(blocks.map((k) => [k, { until: fx.world.now + 3.6e6, why: "check" }])) },
}), ["Second", "Fourth"]);
const cands = (r: ReturnType<typeof rank>): Candidate[] => [...r.objectives, ...r.levels, ...r.supply];
const said = (s: Step): string => `${s.target} [${s.reason?.rule}] — ${s.why.slice(0, 110)}`;
const cases: [string, boolean, string][] = [];

// ── 1, 2, 3: Second ──
{
  const off = rank("Second", of("off")).step;
  const ra = rank("Second", of("all"));
  const leaves = cands(ra).filter((c) => c.need && c.train).map((c) => c.target.key);
  cases.push(["1. a training's leaf and a road consumables need open → all: the leaf; off: 2d3f66e's choice", off.target === "src:algae" && off.reason?.rule === "need" && leaves.includes(ra.step.target) && ra.step.reason?.rule === "need",
    `off ${said(off)} | all ${said(ra.step)} | the training's leaves ${leaves.join(", ") || "none"}`]);
  const own = "lvl:weaponcrafting:35@Second";
  const gear = cands(ra).filter((c) => c.need && c.gear).map((c) => `${c.target.key}@Second`);
  const run = { wolf_bone: 3 }; // task 063 (D2): a run the bank covers
  const s2 = rank("Second", of("all", gear, run)).step, o2 = rank("Second", of("off", gear, run)).step;
  cases.push(["2. its own craft under the target, the bank short of a batch, (1a)'s leaves blocked → all: the train step", gear.length > 0 && s2.key.startsWith(own) && s2.work.kind === "train" && s2.reason?.rule === "need" && o2.target === "src:algae",
    `blocked ${gear.join(", ") || "none"} | all ${said(s2)} | off ${said(o2)}`]);
  const s3 = rank("Second", of("all", [...gear, own])).step;
  cases.push(["3. (1a) empty → all: the consumables need (rule need-cons)", s3.target === "src:algae" && s3.reason?.rule === "need-cons" && s3.why.startsWith("worker, a need (consumables)"), `all ${said(s3)}`]);
}

// ── 4: Fourth ──
{
  const rp = rank("Fourth", of("pick")), ra = rank("Fourth", of("all"));
  const find = (r: ReturnType<typeof rank>, key: string): Candidate | undefined => cands(r).find((c) => c.target.key === key);
  const trout = find(rp, "mat:cooked_trout"), later = find(rp, "src:yellow_slimeball");
  const blocks = [...cands(rp).filter((c) => c.need && c.gear && c.target.key !== "mat:cooked_trout").map((c) => `${c.target.key}@Fourth`), "lvl:jewelrycrafting:35@Fourth"];
  const sp = rank("Fourth", of("pick", blocks)).step, sa = rank("Fourth", of("all", blocks)).step;
  cases.push(["4. pick: the pick's food ranks with the gear work (1a), the later monster's potion after it (1b)",
    !!trout?.gear && !!later && !later.gear && !find(ra, "mat:cooked_trout")?.gear && sp.target === "mat:cooked_trout" && sp.reason?.rule === "need" && sa.reason?.rule === "need-cons", // task 061: Fourth fishes no algae; the trout in (1b)
    `pick: Cooked Trout (${trout?.step.parent}) (1a) ${!!trout?.gear}, Yellow Slimeball (${later?.step.parent}) (1a) ${!!later?.gear}; all: Cooked Trout (1a) ${!!find(ra, "mat:cooked_trout")?.gear} | (1a)'s gear blocked: pick ${said(sp)} | all ${said(sa)}`]);
}

let bad = 0;
for (const [why, ok, detail] of cases) {
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "FAIL"} ${why}\n       ${detail}`);
}
console.log(bad ? `FAILED (${bad} of ${cases.length})` : `OK (${cases.length} cases)`);
process.exit(bad ? 1 : 0);
