// Task 047b (A.1): stall-bagful-restart with a bagful more in the bank than the step's 462 trout. The restart in the middle of the
// second call's cooldown loses nothing, so no bagful beyond the plan is made: three calls, the fourth bagful left in the bank.
// On ca18220 the lost call was made again: four calls, 616 trout used for a step of 462.
import { achievement, scenario } from "../harness/index.mts";

await scenario(
  {
    planner: { on: { Cook: true } },
    characters: [{ name: "Cook", level: 28, x: 4, y: 1, cooking_level: 30, artifact1_slot: "altar_doll" }], // a bag of 154
    bank: { trout: 616 },
    achievements: [achievement("made_up_trout", 5, ["crafting", "cooked_trout", 462])],
    limits: { actions: 400, minutes: 180 },
  },
  async (t) => {
    if (t.boot === 1) {
      await t.run({ until: () => t.calls("crafting", "Cook").length >= 2 });
      await t.run({ minutes: 5 }); // the middle of the second cooldown (693 s)
      return t.restart();
    }
    await t.run({ until: () => t.journal("end").length > 0 });
    const end = t.journal("end")[0];
    t.eq([end.how, end.units], ["done", 462], "the step ran to its end, done");
    t.eq([t.calls("crafting", "Cook").length, t.bank("trout"), t.bank("cooked_trout") + t.inv("Cook", "cooked_trout")], [3, 154, 462], "three calls, no bagful beyond the plan (bank and bag)");
  },
);
