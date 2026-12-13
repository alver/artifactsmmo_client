// Task 107 (B): a worker's free hours fight, on the fake. First (combat 50, mining 41, the fighter) and Second (combat 40,
// woodcutting 50, weaponcrafting 45 one run from 46, the craft's holder; no mining), stage 5 naming weaponcrafting 46 and its
// recipe, the Mithril Axe (`train`), and woodcutting 50: the axe's drops banked for a run, no Mithril Bar, no ore (cap-gather's
// World), Second's set of the copy of 12-13 in the bank. While First mines and smelts the bars, nothing asks Second's Maple Wood: its free hours fight — its XP pick alone (rule
// `lone`: "worker, its free hours: combat 40 → 50: …"), its set from the bank, banked after; once the bars are banked it takes its
// craft's batch (rule `train`) and crafts the axe. On d8c15d3 Second gathers its Maple Wood (the fallback) until the batch.
// npm run check -- free-hours-fight
import { readFileSync } from "node:fs";
import { scenario } from "../harness/index.mts";
import { setStageText } from "../../src/state/stage";

const XP45 = (JSON.parse(readFileSync("public/data/atlas.json", "utf8")) as { xpNeeded: number[] }).xpNeeded[45] - 100;

await scenario(
  {
    planner: { on: { First: true, Second: true } },
    characters: [{ name: "First", level: 50, mining_level: 41, x: 4, y: 1 }, { name: "Second", level: 40, woodcutting_level: 50, weaponcrafting_level: 45, weaponcrafting_xp: XP45, x: 4, y: 1 }, { name: "Third", level: 36, cooking_level: 50, fishing_level: 50, x: 4, y: 1 }], // Third off: the kitchen's lanes are its
    setup: () => {
      setStageText(JSON.stringify({ stages: [{ name: "5", fighters: 50, crafts: { weaponcrafting: 46 }, gathering: { woodcutting: 50 }, achievements: ["secure_the_island"], train: { weaponcrafting: ["mithril_axe"] } }] })); // a list: no lumberjack objective asks the wood
    },
    // the axe's drops, and Second's set of the copy of 12-13 in the bank (it stands bare)
    bank: { owlbear_claw: 3, wolfrider_ponytail: 3, dark_essence: 3, vampire_tooth: 3, elderwood_staff: 1, slime_shield: 1, jester_hat: 1, cultist_cloak: 1, mithril_platelegs: 1, gold_boots: 1, mithril_ring: 1, ring_of_the_adept: 1, masterful_necklace: 1, healing_rune: 1, mithril_sword: 1 },
    limits: { actions: 3000, minutes: 480 },
  },
  async (t) => {
    const axed = (): boolean => t.calls("crafting", "Second").some((c) => c.code === 200 && (c.body as { code: string }).code === "mithril_axe");
    await t.run({ until: axed, minutes: 460 });
    const steps = t.journal("step").filter((r) => r.who === "Second"), lone = steps.filter((r) => r.rule === "lone");
    const fights = t.calls("fight", "Second").filter((c) => c.code === 200).length, wood = t.calls("gathering", "Second").filter((c) => c.code === 200).length;
    const banked = t.calls("bank/deposit/item", "Second").filter((c) => c.code === 200).length, worn = t.calls("equip", "Second").filter((c) => c.code === 200).length;
    const batch = steps.findIndex((r) => r.rule === "train");
    t.ok(lone.length >= 1 && lone.every((r) => /^worker, its free hours: combat 40 → 50: .+; nothing asks its Maple Wood/.test(String(r.why))), `Second's lone fights: ${lone.length} — ${String(lone[0]?.why).slice(0, 150)}`);
    // its first decision may find its pieces in First's running step: a bag of wood first, then the fights
    t.ok(fights >= 1 && worn >= 1, `Second wore ${worn} pieces from the bank and fought ${fights} times (${wood} wood gathered before)`);
    t.ok(banked >= 1, `Second banked after its fights (${banked} deposits)`);
    t.ok(batch > steps.findIndex((r) => r.rule === "lone") && axed(), `then its craft's batch from the bank: ${String(steps[batch]?.why).slice(0, 110)}; the axe crafted`);
  },
);
