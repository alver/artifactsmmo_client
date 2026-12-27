// Task 134 (A): a raid's step that ended because its window closed is no block and no strike — at a boot of 12-27 the blocks of 12-26
// 21:08 UTC ("ended empty: the raid's window is over (567)", 6 h) have run out (the Fairy's still stored) or been pruned (the Sun's: its
// strikes alone are left), with 2 strikes each (Fifth's): both strikes are 0 — saved though no block is deleted — so tonight's first real
// block is no third strike (the Fairy blocked for every hero); another target's block and strikes stand. Red on b99e17a: the strikes stand.
import { scenario } from "../harness/index.mts";
import { planner } from "../../src/state/planner";

await scenario(
  {
    planner: { on: { Ann: true } },
    characters: [{ name: "Ann", level: 40, x: 4, y: 1 }],
    setup: () => {
      const now = Date.now();
      planner.value = {
        ...planner.value,
        blocked: {
          "raid:enchanted_fairy@Ann": { until: now - 60_000, why: "ended empty: the raid's window is over (567)" }, // run out
          "gear:copper_ring@Ann": { until: now + 3 * 3_600_000, why: "ended empty: no Copper Bar in bag + bank" },
        },
        strikes: { "raid:enchanted_fairy": 2, "raid:god_of_the_sun": 2, "gear:copper_ring": 1 }, // the Sun's block pruned
      };
    },
    limits: { actions: 200, minutes: 5 },
  },
  async (t) => {
    await t.run({ minutes: 1 });
    t.eq([planner.value.strikes["raid:enchanted_fairy"] ?? 0, planner.value.strikes["raid:god_of_the_sun"] ?? 0], [0, 0], "the raids' strikes 0: the run-out block's and the pruned one's");
    t.ok(!!planner.value.blocked["gear:copper_ring@Ann"] && planner.value.strikes["gear:copper_ring"] === 1, "another target's block and strikes stand");
  },
);
