// Task 050 (A.1): a craft fits what it makes. Cheese is 1 Milk Bucket → 2 cheese: 763d580 withdrew a bagful of milk (191), asked
// for 191 crafts and the game answered 497 (it checks the bag after the craft: 382 cheese) — the bank trip and the same craft
// again every 38 s on 11-29. Now a run takes the room of its products: at most 95 milk a trip in a bag of 191, every craft lands.
import { achievement, scenario } from "../harness/index.mts";

await scenario(
  {
    planner: { on: { Cook: true } },
    characters: [{ name: "Cook", level: 28, x: 4, y: 1, cooking_level: 30, inventory_max_items: 191 }],
    bank: { milk_bucket: 382 },
    achievements: [achievement("made_up_cheese", 5, ["crafting", "cheese", 764])],
    limits: { actions: 200, minutes: 180 },
  },
  async (t) => {
    await t.run({ until: () => t.journal("end").length > 0 });
    const crafts = t.calls("crafting", "Cook");
    const runs = crafts.map((c) => (c.body as { quantity: number }).quantity);
    t.eq(crafts.filter((c) => c.code !== 200).length, 0, `every craft lands (${crafts.map((c) => c.code).join(", ")})`);
    t.ok(runs.length > 0 && runs.every((n) => n <= 95), `at most 95 milk a craft in a bag of 191: ${runs.join(", ")}`);
    const made = t.bank("cheese") + t.inv("Cook", "cheese");
    t.eq(made, 2 * runs.reduce((s, n) => s + n, 0), `cheese made: ${made}`);
  },
);
