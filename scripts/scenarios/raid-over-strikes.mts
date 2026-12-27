// Task 134 (A): a raid's step that ended because its window closed is no block and no strike — at boot the blocks of 12-26 21:08 UTC
// (Third's and Fifth's "ended empty: the raid's window is over (567)", 6 h; Fifth's raid at 2 strikes) are dropped and the strikes are 0,
// one run out too (its strikes stay otherwise: tonight's first real block would be a third, the Fairy blocked for every hero); another
// target's block and strikes stand. Red on b99e17a: the blocks and the strikes stand.
import { scenario } from "../harness/index.mts";
import { planner } from "../../src/state/planner";

const WHY = "ended empty: the raid's window is over (567)";
await scenario(
  {
    planner: { on: { Ann: true } },
    characters: [{ name: "Ann", level: 40, x: 4, y: 1 }],
    setup: () => {
      const now = Date.now();
      planner.value = {
        ...planner.value,
        blocked: {
          "raid:enchanted_fairy@Ann": { until: now + 3 * 3_600_000, why: WHY },
          "raid:god_of_the_sun@Ann": { until: now - 60_000, why: WHY }, // run out
          "gear:copper_ring@Ann": { until: now + 3 * 3_600_000, why: "ended empty: no Copper Bar in bag + bank" },
        },
        strikes: { "raid:enchanted_fairy": 2, "raid:god_of_the_sun": 2, "gear:copper_ring": 1 },
      };
    },
    limits: { actions: 200, minutes: 5 },
  },
  async (t) => {
    await t.run({ minutes: 1 });
    t.ok(!planner.value.blocked["raid:enchanted_fairy@Ann"], "the window-over block dropped at boot");
    t.eq([planner.value.strikes["raid:enchanted_fairy"] ?? 0, planner.value.strikes["raid:god_of_the_sun"] ?? 0], [0, 0], "its strikes 0, the run-out block's too");
    t.ok(!!planner.value.blocked["gear:copper_ring@Ann"] && planner.value.strikes["gear:copper_ring"] === 1, "another target's block and strikes stand");
  },
);
