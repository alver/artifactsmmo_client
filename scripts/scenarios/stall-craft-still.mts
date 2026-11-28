// Task 047 (A.3): the guard stays. The craft step of stall-bagful whose craft never lands — the game answers "in cooldown" for
// 50 minutes (499, injected) — is still ended and blocked as stalled, at its new bound: two of its longest calls with their trip
// as the planner prices them (154 runs at 5 s, the walk bank ↔ workshop), no longer 20 minutes.
import { achievement, scenario } from "../harness/index.mts";
import { planner } from "../../src/state/planner";
import { callSec } from "../../src/plan/planner/cost";
import { characters } from "../../src/state/store";

await scenario(
  {
    planner: { on: { Cook: true } },
    characters: [{ name: "Cook", level: 28, x: 4, y: 1, cooking_level: 30, artifact1_slot: "altar_doll" }], // a bag of 154
    bank: { trout: 462 },
    achievements: [achievement("made_up_trout", 5, ["crafting", "cooked_trout", 462])],
    limits: { actions: 400, minutes: 180 },
  },
  async (t) => {
    t.world.fault({ who: "Cook", action: "crafting", n: 100, code: 499, message: "The character is in cooldown: 3000.00 seconds left." });
    await t.run({ until: () => !!planner.value.current.Cook });
    const r = planner.value.current.Cook!;
    await t.run({ until: () => t.journal("end").length > 0 });
    const end = t.journal("end")[0];
    const bound = 2 * callSec(r.step, characters.value.Cook!) / 60;
    t.ok(bound > (2 * 154 * 5) / 60 && bound < (2 * (154 * 5 + 120)) / 60, `the bound: two calls of 154 runs with their trip, ${bound.toFixed(1)} min`);
    const b = planner.value.blocked[`${r.step.target}@Cook`];
    const min = Number(/^stalled: its counter still for (\d+) min/.exec(b?.why ?? "")?.[1]);
    t.ok(end.how === "blocked" && min >= bound - 0.5 && min <= bound + 6, `ended as stalled at its bound: ${b?.why}`);
    t.eq(t.calls("crafting", "Cook").filter((c) => c.code === 200).length, 0, "no craft landed");
  },
);
