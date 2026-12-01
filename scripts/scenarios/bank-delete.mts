// Task 063 (E): the mark deletes. Alex marked Raw Chicken (config.letGo); nobody buys it and no recipe makes it, so it has no way
// out. Pia (owned, a bag of 108 places) takes the delete step, a step of the tidy's rank: at the bank a bagful withdrawn, deleted
// with the game's `delete`, again until the bank holds none — 250 in three bagfuls, a `delete` record each (who, code, quantity).
// The cooked chicken beside it, unmarked, stays. On 49bdb38 a marked code with no way out waited in the bank for ever.
import { planLines, scenario } from "../harness/index.mts";

await scenario(
  {
    planner: { on: { Pia: true }, letGo: ["raw_chicken"] },
    characters: [{ name: "Pia", level: 5, x: 4, y: 1 }], // on the bank
    bank: { raw_chicken: 250, cooked_chicken: 20, copper_dagger: 1 },
    limits: { actions: 200, minutes: 30 },
  },
  async (t) => {
    await t.run({ until: () => t.bank("raw_chicken") === 0 && t.inv("Pia", "raw_chicken") === 0, minutes: 20 });
    await t.run({ minutes: 1 });
    const dels = t.calls("delete", "Pia");
    t.eq(dels.map((c) => c.body), [{ code: "raw_chicken", quantity: 108 }, { code: "raw_chicken", quantity: 108 }, { code: "raw_chicken", quantity: 34 }], "a bagful at a time");
    t.eq([t.bank("raw_chicken"), t.inv("Pia", "raw_chicken"), t.bank("cooked_chicken")], [0, 0, 20], "none left; the unmarked stays");
    t.eq(t.journal("delete").map((r) => [r.who, r.code, r.quantity]), [["Pia", "raw_chicken", 108], ["Pia", "raw_chicken", 108], ["Pia", "raw_chicken", 34]], "a delete record each");
    t.ok(planLines(t, "Pia").some((l) => l.startsWith("delete:raw_chicken@Pia#1 (tidy, 250 units")), `the step: ${planLines(t, "Pia")[0]}`);
    t.ok(!t.q("Pia").items.some((i) => i.error), "nothing paused");
  },
);
