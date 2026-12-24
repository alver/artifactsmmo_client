// Task 077 (A): a fighter at the level cap stays a fighter — on the live World of 18:48 UTC on 12-02
// (scripts/fixtures/world-2026-12-02-1848.json: First 47 and Fifth 46; Second weaponcrafting 32, Third gearcrafting 36,
// Fourth jewelrycrafting 37; stage 5's lists of 12-02 17:00) with First and Fifth at combat 50 as the cap leaves them (XP 0,
// max HP +5 a level, the Amulet of the Grand Master banked), stage 5 in force, the open tools made, nothing running:
//   1. stage 5 with tasks_coins_fan and making_a_nether_portal listed beside its own: the free pass of a capped fighter has a
//      gather, a smelt (a mat: craft) and one of the two (config.ts FILLER's; task 118: listed, no filler — an objective) among its
//      candidates — the fighter takes none: its step is a kill or its task, its why "fighter, at the cap: …";
//   2. a training's kill leaf a worker is also admitted to (gearcrafting's, the kit's gate: the Demoniac Dust and the Owlbear
//      Hair none banked, the kit's other drops and 500 coins banked; the picker on Gold Platelegs, the Rat's hide) → the capped
//      fighter takes it (rule `kit`), no worker's candidate is a kill of that monster;
//   3. the listed pieces short of coins only (their drops banked, no coin; crafted_with_honor off the list), their craft levels
//      standing (weaponcrafting and gearcrafting 40: below them a piece asks only its gate, task 080) → the fighter's step is its
//      task, for a piece (rule `kit`);
//   4. nothing asked (no piece, no achievement listed, the crafts at their levels) → its task (rule `task`), the standing work;
//      4b (task 112) its task 224.59 of 225 (the forward model's expectation) → one kill, turned in;
//   5. First at 49 decides as below the cap (no `cap`, an old rule), and with no fight admitted (the floor above 1) the free
//      pass "fighter, no fight admitted: …";
//   6. both fighters at 49, TRAIN_HUNT off: case 2's training kill is a worker's candidate, no fighter's step;
//   7. (B) Third 100 XP from gearcrafting 37, the picker on one Gold Helm, 7 Gold Bars banked: the training asks 8 (one run's,
//      not 8 less recycling's expected return), so the miner smelts the 8th (074's road stood 13 days on that run).
//   8. (C) the Mithril Ring on sale (5 at 20,000, a reference of 5 trades), 100,000 gold: its crafter makes it within the stage's
//      jewelrycrafting 50, its Dark Essence has no source of ours yet — no bought candidate, no purchase.
// Task 078 (the cap's hours), on the same World with the swords listed (bloodblade, mithril_sword: weaponcrafting 40 gates them):
//   9. (A) weaponcrafting 32, coins and the Tasks Trader's crystals and cures banked, no Demon Horn or Lizard Skin, no event up →
//      the holder's train step is a coin recipe (one holding a cure, a crystal, a fabric or a piece made of one);
//  10. (A) none banked, crafted_with_honor off the list → the training's coins are a capped fighter's leaf, no worker's;
//  11. (A) an event's batch banked (20 Demon Horns, the Gold Sword's other materials) beside the coins → the event recipe;
//  12. (B) the Portal (Demon) up → the capped fighters are its first members; the demand is the road to the gate (the horns for
//      weaponcrafting 32 → 40), not the level in hand — a training's, so the workers follow them (task 088, check-cap-spawn);
//  13. (C) the platelegs' gearcrafting 36 → 40 short of gold alone, nothing above (the kit's drops banked, no coin asked) → a
//      capped fighter mines or smelts it (rule `gate-gather`), no worker has a gold leaf;
//  14. at 49 as before: the Portal's members are workers, no fighter; the gold is a worker's leaf, no fighter gathers.
// Task 104 (B): a capped fighter gathers for a listed training before its task — on the live World of 12-12 22:40 UTC
// (scripts/fixtures/world-2026-12-12-2240.json: First mining 39, Fifth 41; Second weaponcrafting 45 on the stage's Mithril Pickaxe and
// Axe, Fourth (mining 50) on its Mithril Ore, 205 ore and 42 Dark Essence banked; the steps in flight as copied):
//  15. Fifth: no kill of rules 1–4a open — a training's gather (rule `train-gather`): the banked ore smelted into Mithril Bars; with no
//      ore banked the Mithril Ore ("… Mithril Ore: N actions short for weaponcrafting 45 → 46 …"); a training's kill open (no Dark
//      Essence banked) — the kill (rule `train-kill`), as before; First (mining 39) no gather (task 105, D: the kills ahead, rule
//      `train-ahead`; its task before); weaponcrafting 50 — its task;
//      the workers' steps as on 5df7f45.
// Task 105 (D): a listed training's kills ahead — on the live copy of 12-13 08:35 UTC (scripts/fixtures/world-2026-12-13-0835.json:
// gearcrafting 48, jewelrycrafting 41, weaponcrafting 46 listed; 3 Mithril Bars banked):
//  16. the three levels in hand's kills banked → First: a training's kill ahead (rule `train-ahead`): "… Demoniac Dust: N actions short
//      for gearcrafting 49 → 50 (Mithril Platelegs ×N) …" (the gateOrder's first); as copied (Dark Essence short) the training's kill
//      (rule `train-kill`); the three crafts at 50 — its task;
//  17. the shared drop: 400 bars banked — the axe's step took 21 of the 22 Dark Essence the ring's level in hand holds; it counts the
//      bank less it (no axe step), the ring's ×6 and the platelegs' ×27 as before.
// On 7d6d959 (076) cases 1–4, 7 and 8 fail, 5 and 6 hold; on 3e16867 (077) cases 9, 10, 12 and 13 fail; on 5df7f45 case 15; on df060f7
// (104) cases 16 and 17.
// node --import tsx scripts/check-cap.mts [debug]
// Task 110 (C): a worker at the cap — on the live copy of 12-14 14:06 UTC (scripts/fixtures/world-2026-12-14-1406.json: First and
// Fifth 50, Second 43, the copy's steps in flight), Second at combat 50 as the cap leaves it:
//  18. a worker's rules first: First's and Fifth's steps decided, the cook ahead due — the stage set's piece the bank feeds (rule
//      `fed`); with the copy's steps in flight
//      (First on the Bat Hearts, rule train-ahead) — "worker, at the cap: a training's kill ahead: …" on First's leaf, its short
//      counting First's step; the Bat Hearts covered: the Dark Essence — First carries the bank's Cultist Cloak, Second its own,
//      and Fifth has no way into the alchemist's house (stands outside);
//  19. the farm with a listed drop open (life_lover's shards at the lich), Fourth away: Second at 50 is the farm's third;
//  20. Second at 43 decides as on c879541 (its free hours: lone, lvl:combat:44, 58 now).
// On c879541 cases 18 and 19 fail.
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { atlas, loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { rank } from "../src/plan/planner/decide";
import { admitted } from "../src/plan/planner/reach";
import * as R from "../src/plan/planner/reach";
import * as C from "../src/plan/planner/consumables";
import * as P from "../src/plan/planner/party";
import { trainParents, trainPick, trainPlan } from "../src/plan/planner/train";
import { eventMembers, eventOf, spawnOf } from "../src/plan/planner/events";
import { item } from "../src/catalog";
import { candidatesOf } from "../src/plan/planner/gear";
import type { Ranking } from "../src/plan/planner/decide";
import type { Character } from "../src/types/api";
import type { Stage, Step, World } from "../src/plan/planner/types";
import { toolsMade } from "./tools-made.mts";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-02-1848.json", "utf8")) as { world: World }).world;
const debug = process.argv[2] === "debug";
type O = { level?: number; bank?: Record<string, number>; stage?: (s: Stage) => Stage; config?: Partial<World["config"]>; skill?: Record<string, Record<string, number>> };
const worldOf = (o: O = {}): World => {
  const L = o.level ?? 50;
  const characters = fx.characters.map((c0) => {
    const c = { ...c0, ...Object.fromEntries(Object.entries(o.skill?.[c0.name] ?? {}).map(([k, v]) => [`${k}_level`, v])) }; // task 080: a craft level set
    return (c.name === "First" || c.name === "Fifth" ? { ...c, level: L, xp: 0, max_hp: c.max_hp + 5 * (L - c.level), hp: c.max_hp + 5 * (L - c.level) } : c) as Character;
  });
  const want: Record<string, number> = { amulet_of_the_grand_master: 5, ...o.bank };
  const bank = fx.bank.map((b) => ({ ...b, quantity: want[b.code] ?? b.quantity })).filter((b) => b.quantity > 0);
  for (const [code, quantity] of Object.entries(want)) if (quantity > 0 && !bank.some((b) => b.code === code)) bank.push({ code, quantity });
  const stages = fx.stages!.map((s) => (s.name.startsWith("5") && o.stage ? o.stage(s) : s));
  return toolsMade({ ...fx, characters, bank, stages, current: {}, blocked: {}, config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on }, ...o.config } as World["config"] });
};
const admittedBy = (w: World, m: string): string[] => w.characters.filter((c) => ["Second", "Third", "Fourth"].includes(c.name) && !!m && admitted(c, w, m)).map((c) => c.name);
const all = (r: Ranking) => [...r.objectives, ...r.levels, ...r.supply, ...r.fillers];
const said = (r: Ranking): string => `[${r.step.reason?.rule}${r.step.reason?.cap ? ", cap" : ""}] ${r.step.target} — ${r.step.why.slice(0, 150)}`;
const show = (n: string, r: Ranking): void => { if (debug) { console.log(`  ${n}: ${said(r)}`); for (const c of all(r).slice(0, 40)) console.log(`     ${c.target.key} ${c.step.work.kind}${"monster" in c.step.work ? " " + c.step.work.monster : ""} fit ${c.fit.toExponential(2)} any ${c.any.toExponential(2)}${c.staged ? " staged" : ""}${c.gate ? " gate" : ""}${c.train ? " train" : ""}${c.tool ? " tool" : ""}`); } };
const fighting = (r: Ranking): boolean => (r.step.work.kind === "kill" || r.step.work.kind === "task") && r.step.why.startsWith("fighter, at the cap: ");
const cases: [string, boolean, string][] = [];
const KIT_BANKED = { goblin_tooth: 200, goblin_guard_foot: 200, wolfrider_hair: 200, wolfrider_ponytail: 200, goblin_eye: 200, broken_sword: 20, bat_heart: 200, bat_wing: 200, owlbear_hair: 200, owlbear_claw: 200, vampire_tooth: 200, cyclops_eye: 200, lizard_eye: 200, lizard_skin: 200, orc_bone: 200, orc_skin: 200, hellhound_hair: 200, hellhound_collar: 200, corrupted_stone: 200, echoless_bat_wing: 200, dark_essence: 200, demoniac_dust: 200, imp_tail: 400 };

{
  const w = worldOf({ stage: (s) => ({ ...s, achievements: [...(s.achievements ?? []), "tasks_coins_fan", "making_a_nether_portal"] }) });
  const free = rank("First", w, true), r = rank("First", w), f = rank("Fifth", w);
  const kinds = all(free).map((c) => c.step.work.kind), gather = kinds.includes("gather"), smelt = all(free).some((c) => c.target.key.startsWith("mat:") && c.step.work.kind === "craft"), FILL = /^ach:(tasks_coins_fan|making_a_nether_portal):/, filler = all(free).some((c) => c.target.filler || FILL.test(c.target.key));
  show("First (free pass)", free); show("First", r);
  // task 078 (C): but the gate's gathers (a listed piece's, a gating training's ore and bars)
  const none = (x: Ranking): boolean => !all(x).some((c) => ((c.step.work.kind === "gather" || c.target.key.startsWith("mat:")) && !c.gate && !c.staged) || c.target.filler || FILL.test(c.target.key));
  const works = (x: Ranking): boolean => fighting(x) || (x.step.reason?.rule === "gate-gather" && x.step.why.startsWith("fighter, at the cap: the gate's gather: "));
  cases.push(["1. a capped fighter with a gather, a smelt and a filler in its free pass takes none but the gate's", gather && smelt && filler && works(r) && works(f) && none(r) && none(f),
    `free pass: gather ${gather}, smelt ${smelt}, filler ${filler} · First ${said(r)} · Fifth ${said(f)}`]);
}
const imp = (o: O = {}): World => worldOf({ ...o, bank: { ...KIT_BANKED, demoniac_dust: 0, owlbear_hair: 0, tasks_coin: 500, ...o.bank } });
{
  const w = imp(), r = rank("First", w), workers = ["Second", "Third", "Fourth"].map((n) => [n, rank(n, w)] as const);
  show("First", r);
  for (const [n, x] of workers) show(n, x);
  const m = r.step.work.kind === "kill" ? r.step.work.monster : "", by = admittedBy(w, m);
  const wk = workers.filter(([, x]) => all(x).some((c) => c.step.work.kind === "kill" && c.step.work.monster === m)).map(([n]) => n);
  cases.push(["2. a training's kill a worker is admitted to: the capped fighter takes it, no worker", !!r.step.parent?.startsWith("train:") && r.step.work.kind === "kill" && r.step.reason?.rule === "kit" && fighting(r) && by.length > 0 && !wk.length,
    `First ${said(r)} · workers admitted to it: ${by.join(", ") || "none"}; with a kill of it: ${wk.join(", ") || "none"}`]);
}
{
  const w = imp({ bank: { demoniac_dust: 200, owlbear_hair: 200, tasks_coin: 0 }, stage: (s) => ({ ...s, achievements: (s.achievements ?? []).filter((a) => a !== "crafted_with_honor") }), skill: { Second: { weaponcrafting: 40 }, Third: { gearcrafting: 40 } } }), r = rank("First", w);
  show("First", r);
  cases.push(["3. a listed piece short of coins only: its task, for the piece", r.step.target === "src:tasks_coin" && r.step.reason?.rule === "kit" && fighting(r) && /coins: [\d.]+ short for (?!crafted)/.test(r.step.why),
    said(r)]);
}
{
  const w = worldOf({ stage: (s) => ({ ...s, pieces: [], achievements: [], crafts: { weaponcrafting: 32, gearcrafting: 36, jewelrycrafting: 37 }, gathering: {} }) }), r = rank("First", w);
  show("First", r);
  cases.push(["4. nothing asked: its task, the standing work", r.step.reason?.rule === "task" && fighting(r) && /its monsters task, the standing work/.test(r.step.why), said(r)]);
  // task 112: the forward model counts a drop's kills by expectation — a task 0.41 kill short is one kill and its turn-in (112 C's worm
  // road: First and Fifth at 224.6 of 225 mined their fallback for 11 days)
  const f = { ...w, characters: w.characters.map((c) => (c.name === "First" ? { ...c, task: "chicken", task_type: "monsters", task_total: 225, task_progress: 224.59 } : c)) }, r2 = rank("First", f);
  show("First, 0.41 kill short", r2);
  cases.push(["4b. a task a fraction of a kill short (the model's): one kill, turned in", r2.step.reason?.rule === "task" && r2.step.units === 1 && /turned in at the master/.test(r2.step.why), said(r2)]);
}
{
  const a = rank("First", imp({ level: 49 })), b = rank("First", imp({ level: 49, config: { risk: { ...DEFAULTS.risk, ...fx.config.risk, minWin: 1.01 } } as Partial<World["config"]> }));
  show("First at 49", a); show("First, nothing admitted", b);
  const old = ["first", "market", "party", "wall", "forging", "need-kill", "train-kill", "train", "xp-pick"];
  cases.push(["5. at 49 below the cap's order; with no fight admitted the free pass", !a.step.reason?.cap && old.includes(a.step.reason?.rule ?? "") && a.step.why.startsWith("fighter") && !a.step.why.startsWith("fighter, at the cap")
    && b.step.reason?.rule === "free" && b.step.why.startsWith("fighter, no fight admitted: "), `49: ${said(a)} · none admitted: ${said(b)}`]);
}
{
  const w = imp({ level: 49 }), fs = ["First", "Fifth"].map((n) => rank(n, w)), ws = ["Second", "Third", "Fourth"].map((n) => [n, rank(n, w)] as const);
  for (const [n, x] of ws) show(n, x);
  const tk = ws.flatMap(([n, x]) => all(x).filter((c) => c.step.work.kind === "kill" && !!c.train).map((c) => `${n} ${c.target.key}`)), keys = tk.map((x) => x.split(" ")[1]);
  cases.push(["6. at 49, TRAIN_HUNT off: a training's kill a worker's candidate, no fighter's step", !!tk.length && fs.every((x) => !keys.includes(x.step.target) && !x.step.parent?.startsWith("train:")),
    `workers' training kills: ${tk.join(", ") || "none"} · First ${said(fs[0])} · Fifth ${said(fs[1])}`]);
}

{
  // task 077 (B): the level's last run — gearcrafting one run from 37 (Third), the picker on the Gold Helm (its drops banked, 2
  // Demon Horns, 7 Gold Bars, gold ore to smelt): the training asks at least one run's 8 bars, and the miner's leaf smelts the 8th
  const third = fx.characters.find((c) => c.name === "Third")!, xp = (atlas()!.xpNeeded[36] ?? 0) - 100;
  const w0 = worldOf({ bank: { ...KIT_BANKED, gold_bar: 7, demon_horn: 2, gold_ore: 200, skeleton_armor: 0, skeleton_pants: 0, skeleton_helmet: 0, lizard_eye: 0, vermin_leather: 0, full_moon_vampire_cape: 0 } });
  const w = { ...w0, characters: w0.characters.map((c) => (c.name === "Third" ? { ...c, gearcrafting_xp: xp } as Character : c)) };
  const calH = Math.max(0, (Date.parse(w.config.deadline) - w.now) / 3.6e6);
  const par = trainParents(w, "Fourth", calH).find((p) => p.key === "train:gearcrafting"), bars = par?.demand.find(([c]) => c === "gold_bar")?.[1] ?? 0;
  // task 078 (C): the gate's smelt is a capped fighter's now (First at 50), else the miner's
  const r = rank("Fourth", w), leaf = ["Fourth", "First"].map((n) => rank(n, w).supply.find((c) => c.target.key === "mat:gold_bar")).find(Boolean);
  cases.push(["7. B: a level's last run asks a run's materials: 8 Gold Bars with 7 banked — the 8th smelted", /Gold Helm ×1/.test(par?.label ?? "") && bars >= 8 && !!leaf,
    `${third.gearcrafting_level} (${xp} XP): ${par?.label ?? "no training"}, gold bars asked ${bars}; the gold bar leaf: ${leaf ? leaf.step.why.slice(0, 90) : "none"} · Fourth ${said(r)}`]);
}

{
  // task 077 (C): the market reads "cannot make" — the Mithril Ring (jewelrycrafting 40, the stage's number 50, Fourth its
  // crafter; its Dark Essence nobody of ours sources yet) on sale 5 at 20,000 with a reference of 5 trades, 100,000 gold banked:
  // no bought candidate — a piece the fleet's crafter makes within the stage's number is made, never bought (Alex, 11-30)
  const w0 = worldOf({ bank: { tasks_coin: 500 } });
  const w: World = { ...w0, bankGold: 100_000, market: { orders: [{ id: "r0", code: "mithril_ring", price: 20_000, quantity: 5, account: "someone" }], refs: { mithril_ring: { price: 20_000, n: 5, from: "trades" } }, spent: 0, account: "us" } };
  const c = candidatesOf(w.characters.find((x) => x.name === "First")!, w), rej = c.rejected.find((x) => x.piece === "mithril_ring");
  const offers = rank("First", w).market?.filter((o) => o.code === "mithril_ring") ?? [];
  cases.push(["8. C: a piece its crafter makes within the stage's number is never a bought candidate (the Mithril Ring)", !c.bought.has("mithril_ring") && !!rej && !offers.some((o) => o.rule === 0),
    `bought: ${[...c.bought].join(", ") || "none"} · the ring: ${rej?.why ?? "not rejected"} · offers ${offers.map((o) => `rule ${o.rule}`).join(", ") || "none"}`]);
}

// task 078: the swords listed (weaponcrafting 40 gates them), the events' drops and the coin materials as each case says
const SWORDS = (s: Stage): Stage => ({ ...s, pieces: ["bloodblade", "mithril_sword"] });
const NO_HONOR = (s: Stage): Stage => ({ ...SWORDS(s), achievements: (s.achievements ?? []).filter((a) => a !== "crafted_with_honor") });
const coinRecipe = (code?: string): boolean => !!code && !!item(code)?.craft?.items.some((g) => ["jasper_crystal", "magical_cure", "astralyte_crystal", "prime_fabric", "dreadful_staff"].includes(g.code));
const second = (w: World): Character => w.characters.find((c) => c.name === "Second")!;
const NONE = { demon_horn: 0, lizard_skin: 0, tasks_coin: 0, jasper_crystal: 0, magical_cure: 0, astralyte_crystal: 0, dreadful_staff: 0 };
{
  const w = worldOf({ bank: { ...NONE, tasks_coin: 200, jasper_crystal: 20, magical_cure: 20, astralyte_crystal: 20 }, stage: SWORDS });
  const t = trainPlan("weaponcrafting", second(w), w), r = rank("Second", w);
  show("Second", r);
  cases.push(["9. A: coins and their crystals banked, no event's drop: the holder's train step is a coin recipe", coinRecipe(t?.work.code) && r.step.work.kind === "train" && coinRecipe(r.step.work.code),
    `train step: ${t ? t.what : "none"} · Second ${said(r)}`]);
}
{
  const w = worldOf({ bank: NONE, stage: NO_HONOR });
  const f = rank("First", w), coin = f.supply.find((c) => c.target.key === "src:tasks_coin"), ws = ["Second", "Third", "Fourth"].filter((n) => rank(n, w).supply.some((c) => c.target.key === "src:tasks_coin"));
  show("First", f);
  const calH = Math.max(0, (Date.parse(w.config.deadline) - w.now) / 3.6e6), par = trainParents(w, "First", calH).find((p) => p.key === "train:weaponcrafting");
  const pick = trainPick("weaponcrafting", second(w), w)?.code;
  cases.push(["10. A: none banked: the training's coins are a capped fighter's leaf, no worker's", !!par && coinRecipe(pick) && !!coin?.gate && /^fighter, at the cap: /.test(f.step.why) && !ws.length,
    `the training: ${par?.label ?? "none"} · First's coins: ${coin ? `${coin.gate ? "the gate's" : "not the training's"}, ${coin.step.why.slice(0, 60)}` : "none"} · workers with coins: ${ws.join(", ") || "none"} · First ${said(f)}`]);
}
{
  const w = worldOf({ bank: { demon_horn: 20, gold_bar: 80, red_cloth: 40, dead_wood_plank: 40, imp_tail: 40, tasks_coin: 200, jasper_crystal: 20, magical_cure: 20 }, stage: SWORDS });
  const t = trainPlan("weaponcrafting", second(w), w);
  cases.push(["11. A: an event's batch banked beside the coins: the event recipe", !!t && !coinRecipe(t.work.code) && !!item(t.work.code ?? "")?.craft?.items.some((g) => g.code === "demon_horn"), `train step: ${t ? t.what : "none"}`]);
}
const portal = (w: World) => { const e = spawnOf(eventOf("portal_demon")!, w.now)!; return eventMembers(e, { ...w, events: [...w.events, e] }); };
{
  const p = portal(worldOf({ bank: NONE, stage: NO_HONOR })), m = p.members.map((x) => x.name);
  const road = p.demand.items.find((i) => i.key === "train:weaponcrafting" && / → 40 /.test(i.for));
  const level = Math.max(0, ...p.demand.items.filter((i) => i.key === "train:weaponcrafting" && i !== road).map((i) => i.actions));
  const firstW = m.findIndex((n) => n !== "First" && n !== "Fifth");
  cases.push(["12. B: the Portal up: the capped fighters its first members, the workers after them; the demand the road to the gate", m.indexOf("First") >= 0 && m.indexOf("Fifth") >= 0 && firstW === 2 && !!road && road.actions > level && p.demand.actions >= road.actions,
    p.line.slice(p.line.indexOf("demand:"), p.line.indexOf("demand:") + 420)]);
}
const GOLD_GATE = (s: Stage): Stage => ({ ...s, pieces: ["mithril_platelegs"], achievements: ["cult_destroyer"], crafts: { weaponcrafting: 32, gearcrafting: 40, jewelrycrafting: 37 } });
const goldBank = { ...KIT_BANKED, tasks_coin: 0, magical_cure: 0, jasper_crystal: 0, gold_bar: 0, gold_ore: 0, red_cloth: 200, skeleton_armor: 20 };
const gold = (r: Ranking): boolean => all(r).some((c) => c.target.key === "src:gold_ore" || c.target.key === "mat:gold_bar");
{
  const w = worldOf({ bank: goldBank, stage: GOLD_GATE });
  const f = rank("First", w), ws = ["Second", "Third", "Fourth"].filter((n) => gold(rank(n, w)));
  show("First", f);
  cases.push(["13. C: the gate's gold short, nothing above: the capped fighter mines it, no worker's leaf", f.step.reason?.rule === "gate-gather" && /^fighter, at the cap: the gate's gather: /.test(f.step.why) && ["src:gold_ore", "mat:gold_bar"].includes(f.step.target) && !ws.length,
    `First ${said(f)} · workers with a gold leaf: ${ws.join(", ") || "none"}`]);
}
{
  const p = portal(worldOf({ level: 49, bank: NONE, stage: NO_HONOR })), m = p.members.map((x) => x.name);
  const g = worldOf({ level: 49, bank: goldBank, stage: GOLD_GATE }), fs = ["First", "Fifth"].map((n) => rank(n, g)), ws = ["Second", "Third", "Fourth"].filter((n) => gold(rank(n, g)));
  cases.push(["14. at 49 as before: the Portal's members workers, no fighter; the gold a worker's leaf, no fighter gathers", m.length > 0 && !m.includes("First") && !m.includes("Fifth") && ws.length > 0 && fs.every((x) => x.step.work.kind !== "gather" && !x.step.target.startsWith("mat:")),
    `Portal: ${m.join(", ") || "none"} · workers with a gold leaf: ${ws.join(", ") || "none"} · First ${said(fs[0])}`]);
}

{
  // task 104 (B): the live copy of 12-12 22:40, its steps in flight; the workers' steps as recorded on 5df7f45
  const f104 = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-12-2240.json", "utf8")) as { world: World }).world;
  const at = (o: { bank?: Record<string, number>; skill?: Record<string, Record<string, number>> } = {}): World => {
    const bank = f104.bank.filter((b) => !(b.code in (o.bank ?? {})));
    for (const [code, quantity] of Object.entries(o.bank ?? {})) if (quantity > 0) bank.push({ code, quantity });
    const characters = f104.characters.map((c) => ({ ...c, ...Object.fromEntries(Object.entries(o.skill?.[c.name] ?? {}).map(([k, v]) => [`${k}_level`, v])) }) as Character);
    return { ...f104, bank, characters, config: { ...DEFAULTS, ...f104.config, on: { ...DEFAULTS.on, ...f104.config.on } } as World["config"] };
  };
  const tg = /^fighter, at the cap: a training's gather: supply: Mithril (Bar: \d+ short|Ore: \d+ actions short) for weaponcrafting 45 → 46 /;
  const w = at(), fifth = rank("Fifth", w), bare = rank("Fifth", at({ bank: { mithril_ore: 0 } })), kill = rank("Fifth", at({ bank: { dark_essence: 0 } }));
  const first = rank("First", w), done = rank("Fifth", at({ skill: { Second: { weaponcrafting: 50 } } }));
  const WORKERS: Record<string, string> = {
    // task 107 (B): its fallback is its lone fight now (check-free-hours); 108 (D.2): sent with no food, what the exchange holds for it;
    // task 129 (B): its rest says the stock is the fighters' day's (it read "no food in the bank" on a World the worker's share had emptied)
    Second: "[lone] lvl:combat:41 — worker, its free hours: combat 40 → 50: Goblin Guard, 123 XP a kill (1.41 XP/s), 62 now (1.5 h) with 8 Small Health Potion from the bank; rests (the bank's cooked food is the fighters': 279k HP against their day's 1778k); nothing asks its Maple Wood (25,019 banked); fed from the cooked stock above the fighters' day: 0k of 279k HP; no food on the exchange under 0.03 gold a HP; wins 100% of fights, 87 s a win",
    Third: "[cook] mat:cooked_salmon — worker, the stock first: supply: the kitchen: Cooked Salmon ×213 from the bank's raw — the fighters' burn of a day 1778k HP, 279k cooked; 213 made now (0.3 h)",
    Fourth: "[need] src:mithril_ore — worker, a need: supply: Mithril Ore: 805 actions short for weaponcrafting 45 → 46 (Mithril Axe ×16) (+0 pts, chain ~5.2 h); Mithril Rocks: 34 mining XP a gather, the lane's best; 249 gathers now (1.5 h)",
  };
  const moved = Object.entries(WORKERS).filter(([n, x]) => { const r = rank(n, w).step; return `[${r.reason?.rule}] ${r.target} — ${r.why}` !== x; }).map(([n]) => n);
  for (const [n, r] of [["Fifth", fifth], ["Fifth, no ore", bare], ["Fifth, no essence", kill], ["First", first], ["Fifth, weaponcrafting 50", done]] as const) show(n, r);
  cases.push(["15. B: a capped fighter's gather for a listed training before its task; a training's kill first; no skill, no training: its task", fifth.step.reason?.rule === "train-gather" && tg.test(fifth.step.why) && fifth.step.target === "mat:mithril_bar"
    && bare.step.reason?.rule === "train-gather" && bare.step.target === "src:mithril_ore" && bare.step.work.kind === "gather" && tg.test(bare.step.why)
    && kill.step.reason?.rule === "train-kill" && kill.step.work.kind === "kill" && first.step.reason?.rule === "train-ahead" && done.step.reason?.rule === "task" && !moved.length,
    `Fifth ${said(fifth)} · no ore: ${said(bare)} · no essence: ${said(kill)} · First ${said(first)} · weaponcrafting 50: ${said(done)} · workers moved: ${moved.join(", ") || "none"}`]);
}

{
  // task 105 (D): a listed training's kills ahead — the live copy of 12-13 08:35 UTC (Third gearcrafting 48 on the platelegs, Fourth
  // jewelrycrafting 41 on the ring, Second weaponcrafting 46 on the axe; 3 Mithril Bars banked), nothing running
  const f105 = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-13-0835.json", "utf8")) as { world: World }).world;
  const at = (o: { bank?: Record<string, number>; skill?: Record<string, Record<string, number>> } = {}): World => {
    const bank = f105.bank.filter((b) => !(b.code in (o.bank ?? {})));
    for (const [code, quantity] of Object.entries(o.bank ?? {})) if (quantity > 0) bank.push({ code, quantity });
    const characters = f105.characters.map((c) => ({ ...c, ...Object.fromEntries(Object.entries(o.skill?.[c.name] ?? {}).map(([k, v]) => [`${k}_level`, v])) }) as Character);
    return { ...f105, bank, characters, current: {}, config: { ...DEFAULTS, ...f105.config, on: { ...DEFAULTS.on, ...f105.config.on } } as World["config"] };
  };
  const HAND = { dark_essence: 130, bat_heart: 80, vampire_tooth: 160 }; // the three levels in hand's kills covered
  const ahead = rank("First", at({ bank: HAND })), open = rank("First", at()), done = rank("First", at({ bank: HAND, skill: { Second: { weaponcrafting: 50 }, Third: { gearcrafting: 50 }, Fourth: { jewelrycrafting: 50 } } }));
  for (const [n, r] of [["First, the levels in hand covered", ahead], ["First, as copied", open], ["First, the crafts at 50", done]] as const) show(n, r);
  cases.push(["16. D: the level in hand's kills covered — a training's kill ahead (the gateOrder's first); a kill of rules 1–4c open — that kill; the crafts at their number — the task",
    ahead.step.reason?.rule === "train-ahead" && /^fighter, at the cap: a training's kill ahead: supply: Demoniac Dust: \d+ actions short for gearcrafting 49 → 50 \(Mithril Platelegs ×\d+\)/.test(ahead.step.why) && ahead.step.work.kind === "kill"
    && open.step.reason?.rule === "train-kill" && done.step.reason?.rule === "task",
    `covered: ${said(ahead)} · as copied: ${said(open)} · at 50: ${said(done)}`]);
  // the shared drop: with the bars banked the axe's step took 21 of the 22 Dark Essence the ring's level in hand holds (gateOrder: the
  // ring above the axe); the step counts the bank less it — the ring's batch and the platelegs' as before
  const bars = at({ bank: { mithril_bar: 400 } }), sec = rank("Second", bars), four = rank("Fourth", bars);
  const ring = trainPlan("jewelrycrafting", bars.characters.find((c) => c.name === "Fourth")!, bars), legs = trainPlan("gearcrafting", bars.characters.find((c) => c.name === "Third")!, bars);
  cases.push(["17. D: one drop on two listed recipes — the axe's step leaves the Dark Essence the ring's level in hand holds; the ring's and the platelegs' batches as before",
    sec.step.work.kind !== "train" && four.step.work.kind === "train" && ring?.work.runs === 6 && legs?.work.runs === 27,
    `Second ${said(sec)} · Fourth ${said(four)} · the ring ${ring?.what ?? "none"} · the platelegs ${legs?.what ?? "none"}`]);
}

// ── task 110 (C): a worker at the cap ──
{
  const f110 = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-14-1406.json", "utf8")) as { world: World }).world;
  const base = (o: Partial<World> = {}): World => { let w = { ...f110, config: { ...DEFAULTS, ...f110.config, on: { ...DEFAULTS.on, ...f110.config.on } }, ...o } as World; for (let i = 0; i < 2; i++) w = { ...w, stocks: C.stocksOf(w) }; return w; };
  const at50 = f110.characters.map((c) => (c.name === "Second" ? { ...c, level: 50, xp: 0, max_xp: 56000 } : c));
  const but = (w: World, n: string): World => ({ ...w, current: Object.fromEntries(Object.entries(w.current).filter(([k]) => k !== n)) });
  const short = (s: Step): number => Number(/: (\d+) actions short/.exec(s.why)?.[1] ?? NaN);
  const w0 = base({ characters: at50, current: {} }), f0 = rank("First", w0).step, w1 = { ...w0, current: { First: f0 } }, w2 = { ...w1, current: { ...w1.current, Fifth: rank("Fifth", w1).step } };
  const idle = rank("Second", w2).step;
  const live = base({ characters: at50 }), first = live.current.First!, sec = rank("Second", but(live, "Second")).step;
  const bats = base({ characters: at50, current: {}, bank: [...f110.bank.filter((b) => b.code !== "bat_heart"), { code: "bat_heart", quantity: 20000 }] });
  const fd = rank("First", bats).step, bw = { ...bats, current: { First: fd } }, sd = rank("Second", bw, false, true).capKill?.step;
  const fifth = R.nearestSpot(R.placeOf(bw.characters.find((c) => c.name === "Fifth")!), "monster", "cultist_alchemist", sd ? { ...bw, current: { ...bw.current, Second: sd } } : bw, "Fifth");
  cases.push(["18. C: Second at 50 — its own lane's work first; then the capped fighter's kill rules on First's leaf; the alchemist's cloaks: Fifth outside",
    idle.reason?.role === "worker" && idle.reason?.rule === "fed" && !/at the cap/.test(idle.why) && sec.reason?.rule === "train-ahead" && /^worker, at the cap: a training's kill ahead: /.test(sec.why) && sec.target === first.target && short(sec) < short({ why: first.why } as Step)
    && fd.target === "src:dark_essence" && sd?.target === "src:dark_essence" && fd.toll?.carried?.cultist_cloak === 1 && sd?.toll?.carried?.cultist_cloak === 1 && !fifth,
    `its own first: ${said({ step: idle } as never)} · beside First (${first.target}, ${short({ why: first.why } as Step)} short): ${said({ step: sec } as never)} · the alchemist: First ${fd.target} cloak ${fd.toll?.carried?.cultist_cloak ?? 0}, Second ${sd?.target} cloak ${sd?.toll?.carried?.cultist_cloak ?? 0}, Fifth ${fifth ? "in" : "outside"}`]);
  const pc = P.partyChoice(base({ characters: at50, current: {}, away: { Fourth: "event" } }), "First");
  cases.push(["19. C: the farm with a listed drop open, Fourth away — Second at 50 is its third", !!pc?.farm?.drop && !!pc.members.some((m) => m.name === "Second"),
    pc ? `${pc.boss}: ${pc.members.map((m) => m.name).join(", ")} (drop open: ${pc.farm?.drop ?? "none"}${pc.waits ? `; waits: ${pc.waits}` : ""})` : "no party"]);
  const low = rank("Second", but(base(), "Second")).step;
  cases.push(["20. C: Second at 43 decides as on c879541 — lone, lvl:combat:44, 58 now", low.reason?.rule === "lone" && low.target === "lvl:combat:44" && low.units === 58, said({ step: low } as never)]);
}

let failed = 0;
for (const [name, pass, s] of cases) { console.log(`${pass ? "ok  " : "FAIL"} ${name}: ${s}`); if (!pass) failed++; }
console.log(failed ? `check-cap: ${failed} of ${cases.length} failed` : `check-cap: ${cases.length} cases ok`);
process.exit(failed ? 1 : 0);
