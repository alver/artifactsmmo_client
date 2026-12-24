// Task 129 (A, proof 1): items tasks from the bank, on the fake. Second (combat 50, woodcutting 50, alchemy 40, the only worker; nothing
// asks its Maple Wood), tasks_coins_fan open (672 of 1,000), the bank: 1,000 Maple Wood, 4,000 Glowstem Leaf (an input of the stage's
// Greater Health Potion), 500 Palm Wood (all of it the stage's `taskKeep`), 9 tasks coins (COIN_FLOOR 5: four to give draws back). The
// items master's draws: Maple Wood ×150, Gudgeon ×100, Glowstem Leaf ×150, Palm Wood ×150, Maple Wood ×200. Rule `task` takes them:
// the wood withdrawn, traded at the items master, the task turned in and the next taken; the Gudgeon (the bank holds none), the
// Glowstem (never traded) and the Palm Wood (kept) given back for a coin each, never traded; the second Maple Wood traded and turned in.
// On 1114e37 Second takes a monsters task at the monsters master (rule `task`'s monsters task) and trades nothing.
//   npm run check -- items-task
import { achievement, scenario } from "../harness/index.mts";
import { setStageText } from "../../src/state/stage";

await scenario(
  {
    // Third and Fourth off: the other lanes are theirs (roles.ts rolesOf gives a lane nobody pins to a worker)
    planner: { on: { First: false, Second: true, Third: false, Fourth: false, Fifth: false }, roles: { Second: { role: "worker", craft: ["weaponcrafting"], gather: ["woodcutting"] }, Third: { role: "worker", craft: ["gearcrafting", "cooking"], gather: ["fishing"] }, Fourth: { role: "worker", craft: ["jewelrycrafting"], gather: ["mining"] } } },
    characters: [{ name: "Second", level: 50, woodcutting_level: 50, weaponcrafting_level: 50, alchemy_level: 40, x: 4, y: 1 }, { name: "Third", level: 44, x: 4, y: 1 }, { name: "Fourth", level: 50, x: 4, y: 1 }], // on the bank
    setup: () => {
      setStageText(JSON.stringify({ potions: ["greater_health_potion"], taskKeep: { palm_wood: 500 }, stages: [{ name: "5", fighters: 50, crafts: { weaponcrafting: 50 }, gathering: { woodcutting: 50 }, achievements: ["secure_the_island"] }] }));
    },
    achievements: [achievement("tasks_coins_fan", 5, ["task", null, 1000, 672])],
    bank: { maple_wood: 1000, glowstem_leaf: 4000, palm_wood: 500, tasks_coin: 9 },
    itemDraws: [{ code: "maple_wood", total: 150 }, { code: "gudgeon", total: 100 }, { code: "glowstem_leaf", total: 150 }, { code: "palm_wood", total: 150 }, { code: "maple_wood", total: 200 }],
    limits: { actions: 1500, minutes: 240 },
  },
  async (t) => {
    const done = (): number => t.calls("task/complete", "Second").filter((c) => c.code === 200).length;
    await t.run({ until: () => done() >= 2, minutes: 200 });
    const trades = t.calls("task/trade", "Second").filter((c) => c.code === 200).map((c) => (c.body as { code: string; quantity: number }));
    const cancels = t.calls("task/cancel", "Second").filter((c) => c.code === 200).length;
    const steps = t.journal("step").filter((r) => r.who === "Second" && r.rule === "task");
    t.ok(steps.length >= 1 && /^worker, its free hours: items tasks from the bank: \d+ now/.test(String(steps[0]?.why)), `rule task, items from the bank: ${String(steps[0]?.why).slice(0, 220)}`);
    t.eq([...new Set(trades.map((x) => x.code))], ["maple_wood"], "only the Maple Wood is traded");
    t.eq(trades.reduce((s, x) => s + x.quantity, 0), 350, "150 and 200 Maple Wood traded");
    t.eq(done(), 2, "both Maple Wood tasks turned in");
    t.eq(cancels, 3, "the Gudgeon, the Glowstem Leaf and the Palm Wood given back for a coin each");
    t.eq([t.bank("glowstem_leaf"), t.bank("palm_wood"), t.bank("maple_wood")], [4000, 500, 650], "the Glowstem Leaf and the kept Palm Wood stay; 350 Maple Wood left the bank");
    t.ok(t.calls("task/new", "Second").filter((c) => c.code === 200).length >= 5, "a task taken after each turn-in and give-back");
    t.eq(t.world.chars.get("Second")!.task_type === "monsters", false, "no monsters task taken");
  },
);
