// Task 077 (A): a fighter at the level cap stays a fighter — on the live World of 18:48 UTC on 12-02
// (scripts/fixtures/world-2026-12-02-1848.json: First 47 and Fifth 46; Second weaponcrafting 32, Third gearcrafting 36,
// Fourth jewelrycrafting 37; stage 5's lists of 12-02 17:00) with First and Fifth at combat 50 as the cap leaves them (XP 0,
// max HP +5 a level, the Amulet of the Grand Master banked), stage 5 in force, the open tools made, nothing running:
//   1. stage 5 with tasks_coins_fan and making_a_nether_portal listed beside its own: the free pass of a capped fighter has a
//      gather, a smelt (a mat: craft) and a filler among its candidates — the fighter takes none: its step is a kill or its
//      task, its why "fighter, at the cap: …";
//   2. a training's kill leaf a worker is also admitted to (gearcrafting's, the kit's gate: the Demoniac Dust and the Owlbear
//      Hair none banked, the kit's other drops and 500 coins banked; the picker on Gold Platelegs, the Rat's hide) → the capped
//      fighter takes it (rule `kit`), no worker's candidate is a kill of that monster;
//   3. the listed pieces short of coins only (their drops banked, no coin; crafted_with_honor off the list) → the fighter's step
//      is its task, for a piece (rule `kit`);
//   4. nothing asked (no piece, no achievement listed, the crafts at their levels) → its task (rule `task`), the standing work;
//   5. First at 49 decides as below the cap (no `cap`, an old rule), and with no fight admitted (the floor above 1) the free
//      pass "fighter, no fight admitted: …";
//   6. both fighters at 49, TRAIN_HUNT off: case 2's training kill is a worker's candidate, no fighter's step;
//   7. (B) Third 100 XP from gearcrafting 37, the picker on one Gold Helm, 7 Gold Bars banked: the training asks 8 (one run's,
//      not 8 less recycling's expected return), so the miner smelts the 8th (074's road stood 13 days on that run).
//   8. (C) the Mithril Ring on sale (5 at 20,000, a reference of 5 trades), 100,000 gold: its crafter makes it within the stage's
//      jewelrycrafting 50, its Dark Essence has no source of ours yet — no bought candidate, no purchase.
// On 7d6d959 (076) cases 1–4, 7 and 8 fail, 5 and 6 hold. node --import tsx scripts/check-cap.mts [debug]
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { atlas, loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { rank } from "../src/plan/planner/decide";
import { admitted } from "../src/plan/planner/reach";
import { trainParents } from "../src/plan/planner/train";
import { candidatesOf } from "../src/plan/planner/gear";
import type { Ranking } from "../src/plan/planner/decide";
import type { Character } from "../src/types/api";
import type { Stage, World } from "../src/plan/planner/types";
import { toolsMade } from "./tools-made.mts";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-02-1848.json", "utf8")) as { world: World }).world;
const debug = process.argv[2] === "debug";
type O = { level?: number; bank?: Record<string, number>; stage?: (s: Stage) => Stage; config?: Partial<World["config"]> };
const worldOf = (o: O = {}): World => {
  const L = o.level ?? 50;
  const characters = fx.characters.map((c) => (c.name === "First" || c.name === "Fifth" ? { ...c, level: L, xp: 0, max_hp: c.max_hp + 5 * (L - c.level), hp: c.max_hp + 5 * (L - c.level) } : c) as Character);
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
  const kinds = all(free).map((c) => c.step.work.kind), gather = kinds.includes("gather"), smelt = all(free).some((c) => c.target.key.startsWith("mat:") && c.step.work.kind === "craft"), filler = free.fillers.length > 0;
  show("First (free pass)", free); show("First", r);
  const none = (x: Ranking): boolean => !all(x).some((c) => c.step.work.kind === "gather" || c.target.key.startsWith("mat:") || c.target.filler);
  cases.push(["1. a capped fighter with a gather, a smelt and a filler in its free pass takes none", gather && smelt && filler && fighting(r) && fighting(f) && none(r) && none(f),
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
  const w = imp({ bank: { demoniac_dust: 200, owlbear_hair: 200, tasks_coin: 0 }, stage: (s) => ({ ...s, achievements: (s.achievements ?? []).filter((a) => a !== "crafted_with_honor") }) }), r = rank("First", w);
  show("First", r);
  cases.push(["3. a listed piece short of coins only: its task, for the piece", r.step.target === "src:tasks_coin" && r.step.reason?.rule === "kit" && fighting(r) && /coins: [\d.]+ short for (?!crafted)/.test(r.step.why),
    said(r)]);
}
{
  const w = worldOf({ stage: (s) => ({ ...s, pieces: [], achievements: [], crafts: { weaponcrafting: 32, gearcrafting: 36, jewelrycrafting: 37 }, gathering: {} }) }), r = rank("First", w);
  show("First", r);
  cases.push(["4. nothing asked: its task, the standing work", r.step.reason?.rule === "task" && fighting(r) && /its monsters task, the standing work/.test(r.step.why), said(r)]);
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
  const r = rank("Fourth", w), leaf = r.supply.find((c) => c.target.key === "mat:gold_bar");
  cases.push(["7. B: a level's last run asks a run's materials: 8 Gold Bars with 7 banked — the 8th smelted", /Gold Helm ×1/.test(par?.label ?? "") && bars >= 8 && !!leaf,
    `${third.gearcrafting_level} (${xp} XP): ${par?.label ?? "no training"}, gold bars asked ${bars}; Fourth's gold bar leaf: ${leaf ? leaf.step.why.slice(0, 90) : "none"} · Fourth ${said(r)}`]);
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

let failed = 0;
for (const [name, pass, s] of cases) { console.log(`${pass ? "ok  " : "FAIL"} ${name}: ${s}`); if (!pass) failed++; }
console.log(failed ? `check-cap: ${failed} of ${cases.length} failed` : `check-cap: ${cases.length} cases ok`);
process.exit(failed ? 1 : 0);
