// Task 063 (A): a refused piece in the bag stops no step. The bank is full (slots = its codes); Bea carries three pieces the bank
// holds no stack of (a Copper Helmet, Copper Boots, a Copper Ring: what a gear swap leaves behind) in a bag of 108 places, and
// crafts 150 Cooked Chicken from the bank's raw chicken, a product the bank holds a stack of. A batch of a whole bag (108 runs)
// does not fit beside the three pieces: on 49bdb38 the item ended "bank full — … the bag is full and the bank has no slot for …"
// before its first run (12-01 02:17:33, Third's Apple Pie). Now the batch is the room the bag has beside them: the 150 are made
// and banked, the three pieces are offered to the bank again at every deposit and stay in the bag, nothing pauses.
import { scenario } from "../harness/index.mts";

const BANK = { raw_chicken: 200, cooked_chicken: 5, copper_ore: 50, ash_wood: 5 };

await scenario(
  {
    characters: [{ name: "Bea", level: 5, x: 4, y: 1, bag: { copper_helmet: 1, copper_boots: 1, copper_ring: 1 } }], // on the bank
    bank: BANK,
    slots: Object.keys(BANK).length, // full
    limits: { actions: 200, minutes: 60 },
  },
  async (t) => {
    t.queue("Bea", [{ kind: "craft", code: "cooked_chicken", quantity: 150, done: 0 }, { kind: "deposit-all" }]);
    await t.run();
    t.eq(t.q("Bea"), { items: [], running: false }, "the queue ran to the end: the craft was not ended by the bank");
    t.eq(t.calls("crafting", "Bea").reduce((s, c) => s + ((c.body as { quantity: number }).quantity ?? 0), 0), 150, "150 crafted");
    t.eq([t.bank("cooked_chicken"), t.bank("raw_chicken")], [155, 50], "the product banked, the raw taken");
    t.eq([t.inv("Bea", "copper_helmet"), t.inv("Bea", "copper_boots"), t.inv("Bea", "copper_ring")], [1, 1, 1], "the three pieces still aboard");
    t.ok(!t.calls("bank/deposit/item", "Bea").some((c) => JSON.stringify(c.body).includes("copper_helmet")), "never offered to a bank the engine knows full (no 462)");
  },
);
