// Task 050 (A.2): a craft answered 497 while the bag holds only its own materials is never repeated as it was. The game answers
// the cheese craft 497 twice (injected): the first banks the bag and the batch is re-sized to the room of its materials and its
// products together (63 milk in a bag of 191); the second ends the step blocked at once — not after the stall guard's minutes.
import { achievement, scenario } from "../harness/index.mts";
import { planner } from "../../src/state/planner";

await scenario(
  {
    planner: { on: { Cook: true } },
    characters: [{ name: "Cook", level: 28, x: 4, y: 1, cooking_level: 30, inventory_max_items: 191 }],
    bank: { milk_bucket: 382 },
    achievements: [achievement("made_up_cheese", 5, ["crafting", "cheese", 764])],
    limits: { actions: 200, minutes: 180 },
    bounces: true, // the milk withdrawn for a craft the game refuses goes back to the bank
  },
  async (t) => {
    t.world.fault({ who: "Cook", action: "crafting", n: 2, code: 497, message: "The character's inventory is full." });
    await t.run({ until: () => Object.keys(planner.value.blocked).some((k) => k.endsWith("@Cook")) });
    const crafts = t.calls("crafting", "Cook");
    const runs = crafts.map((c) => (c.body as { quantity: number }).quantity);
    t.eq(crafts.map((c) => c.code), [497, 497], "two crafts, both refused");
    t.ok(runs[0] <= 95 && runs[1] <= 63 && runs[1] < runs[0], `re-sized once: ${runs.join(" → ")} milk`);
    const [key, b] = Object.entries(planner.value.blocked).find(([k]) => k.endsWith("@Cook"))!;
    t.ok(key.startsWith("ach:") || key.startsWith("mat:"), `the step's target blocked: ${key}`);
    t.ok(/497/.test(b.why), `blocked for the second 497: ${b.why}`);
    const end = t.journal("end")[0] as { how?: string; ran?: number } | undefined;
    t.ok(end?.how === "blocked" && (end.ran ?? Infinity) < 300, `the step ended blocked at once: ${end?.how} after ${end?.ran} s`);
  },
);
