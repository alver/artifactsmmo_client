// Task 129 (A, proof 1): items tasks at COIN_FLOOR, on the fake — items-task's World with 5 tasks coins in the bank (COIN_FLOOR: none to give
// a draw back): no items task is drawn; rule `task` takes its monsters task as before ("holds no task, takes a monsters task at the master").
//   npm run check -- items-task-floor
import { achievement, scenario } from "../harness/index.mts";
import { setStageText } from "../../src/state/stage";

await scenario(
  {
    // Third and Fourth off: the other lanes are theirs (roles.ts rolesOf gives a lane nobody pins to a worker)
    planner: { on: { First: false, Second: true, Third: false, Fourth: false, Fifth: false }, roles: { Second: { role: "worker", craft: ["weaponcrafting"], gather: ["woodcutting"] }, Third: { role: "worker", craft: ["gearcrafting", "cooking"], gather: ["fishing"] }, Fourth: { role: "worker", craft: ["jewelrycrafting"], gather: ["mining"] } } },
    characters: [{ name: "Second", level: 50, woodcutting_level: 50, weaponcrafting_level: 50, alchemy_level: 40, x: 4, y: 1 }, { name: "Third", level: 44, x: 4, y: 1 }, { name: "Fourth", level: 50, x: 4, y: 1 }],
    setup: () => {
      setStageText(JSON.stringify({ potions: ["greater_health_potion"], stages: [{ name: "5", fighters: 50, crafts: { weaponcrafting: 50 }, gathering: { woodcutting: 50 }, achievements: ["secure_the_island"] }] }));
    },
    achievements: [achievement("tasks_coins_fan", 5, ["task", null, 1000, 672])],
    bank: { maple_wood: 1000, tasks_coin: 5 },
    itemDraws: [{ code: "maple_wood", total: 150 }],
    draws: [{ code: "chicken", total: 50 }],
    limits: { actions: 300, minutes: 60 },
  },
  async (t) => {
    await t.run({ until: () => !!t.world.chars.get("Second")!.task, minutes: 40 });
    const s = t.journal("step").find((r) => r.who === "Second" && r.rule === "task");
    t.ok(!!s && /its monsters task.*holds no task, takes a monsters task at the master/.test(String(s.why)), `rule task, its monsters task: ${String(s?.why).slice(0, 160)}`);
    t.eq([t.world.chars.get("Second")!.task, t.world.chars.get("Second")!.task_type], ["chicken", "monsters"], "a monsters task taken at the monsters master");
    t.eq(t.calls("task/cancel", "Second").length + t.calls("task/trade", "Second").length, 0, "no cancel, no trade");
    t.eq(t.bank("tasks_coin"), 5, "the floor's coins stay");
  },
);
