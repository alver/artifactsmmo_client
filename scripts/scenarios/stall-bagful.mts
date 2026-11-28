// Task 047 (A.2): the craft step of stall-bagful-restart with no restart — three bagfuls of 154 trout, a call each cooling down
// 693 s — runs to its end with no block.
import { achievement, scenario } from "../harness/index.mts";

await scenario(
  {
    planner: { on: { Cook: true } },
    characters: [{ name: "Cook", level: 28, x: 4, y: 1, cooking_level: 30, artifact1_slot: "altar_doll" }], // a bag of 154
    bank: { trout: 462 },
    achievements: [achievement("made_up_trout", 5, ["crafting", "cooked_trout", 462])],
    limits: { actions: 400, minutes: 180 },
  },
  async (t) => {
    await t.run({ until: () => t.journal("end").length > 0 });
    const end = t.journal("end")[0];
    t.eq(t.calls("crafting", "Cook").map((c) => (c.body as { quantity: number }).quantity), [154, 154, 154], "three bagfuls, a call each");
    t.eq([end.how, end.units], ["done", 462], "the step ran to its end, done");
    t.eq(t.journal("block"), [], "no block");
  },
);
