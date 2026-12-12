// Task 104 (B): a capped fighter gathers for a listed training before its task, on the fake. First (combat 50, mining 41, the fighter)
// and Second (weaponcrafting 45, one run from 46, the craft's holder; no mining), stage 5 naming weaponcrafting 46 and its recipe, the
// Mithril Axe (`train`): the axe's drops banked for a run, no Mithril Bar, no ore. First mines the Mithril Ore the run asks (rule
// `train-gather`: "fighter, at the cap: a training's gather: …") — two runs' worth: the first axe is kept for its lane's holder —, banks
// it, smelts the bars; then it takes its monsters task (rule `task`) and Second crafts the axe from the bank (the fake's craft gives no
// XP: the level is not asserted). On 5df7f45 First takes its task at once and nobody mines. npm run check -- cap-gather
import { readFileSync } from "node:fs";
import { scenario } from "../harness/index.mts";
import { setStageText } from "../../src/state/stage";

// one run from 46: the level's XP less a run's
const XP45 = (JSON.parse(readFileSync("public/data/atlas.json", "utf8")) as { xpNeeded: number[] }).xpNeeded[45] - 100;

await scenario(
  {
    planner: { on: { First: true, Second: true } },
    characters: [{ name: "First", level: 50, mining_level: 41, x: 4, y: 1 }, { name: "Second", level: 40, weaponcrafting_level: 45, weaponcrafting_xp: XP45, x: 4, y: 1 }],
    setup: () => {
      setStageText(JSON.stringify({ stages: [{ name: "5", fighters: 50, crafts: { weaponcrafting: 46 }, train: { weaponcrafting: ["mithril_axe"] } }] }));
    },
    bank: { owlbear_claw: 3, wolfrider_ponytail: 3, dark_essence: 3, vampire_tooth: 3 },
    limits: { actions: 1500, minutes: 240 },
  },
  async (t) => {
    const axed = (): boolean => t.calls("crafting", "Second").some((c) => c.code === 200 && (c.body as { code: string }).code === "mithril_axe");
    await t.run({ until: () => t.journal("step").some((r) => r.who === "First" && r.rule === "task") && axed(), minutes: 220 });
    const steps = t.journal("step").filter((r) => r.who === "First"), firstTask = steps.findIndex((r) => r.rule === "task");
    const gathers = steps.slice(0, firstTask).filter((r) => r.rule === "train-gather");
    const mined = t.calls("gathering", "First").filter((c) => c.code === 200).length;
    const smelt = t.calls("crafting", "First").filter((c) => c.code === 200 && (c.body as { code: string }).code === "mithril_bar").reduce((n, c) => n + Number((c.body as { quantity?: number }).quantity ?? 1), 0);
    const banked = t.calls("bank/deposit/item", "First").filter((c) => c.code === 200 && JSON.stringify(c.body).includes("mithril_")).length;
    t.ok(gathers.length >= 1 && gathers.every((r) => String(r.why).startsWith("fighter, at the cap: a training's gather: ")), `First's steps before its task: ${gathers.length} a training's gather — ${String(gathers[0]?.why).slice(0, 130)}`);
    t.ok(mined >= 160 && smelt >= 16, `First mined ${mined} Mithril Ore and smelted ${smelt} bars (a run asks 8; the kept axe's 8 more)`);
    t.ok(banked >= 1, `First banked what it gathered (${banked} deposits of ore or bars)`);
    t.ok(axed(), "Second crafted the axe from the bank");
    t.ok(firstTask > 0 && /^fighter, at the cap: its task: /.test(String(steps[firstTask].why)), `then its task: ${String(steps[firstTask]?.why).slice(0, 110)}`);
  },
);
