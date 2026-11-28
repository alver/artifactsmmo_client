// Task 047b (A.1): a restart inside a recycle's cooldown. A recycle item of 40 Copper Daggers — the bank holds exactly 40, one
// call of 200 s — and the service restarts 100 s into it. The call is counted at its echo, so the item is done after the boot:
// one call, no second withdrawal, no error. On ca18220 the call was lost: the item found no dagger in hand or bank and paused
// ("nothing left to recycle") — a tidy step ended in an error.
import { scenario } from "../harness/index.mts";

await scenario(
  {
    characters: [{ name: "Rex", level: 10, x: 4, y: 1, weaponcrafting_level: 10 }], // not the planner's: the harness queues
    bank: { copper_dagger: 40 },
    limits: { actions: 60, minutes: 30 },
  },
  async (t) => {
    if (t.boot === 1) {
      t.queue("Rex", [{ kind: "recycle", code: "copper_dagger", quantity: 40, done: 0 }]);
      await t.run({ until: () => t.calls("recycling", "Rex").length > 0 });
      await t.run({ minutes: 100 / 60 }); // inside the 200 s cooldown
      return t.restart();
    }
    await t.run();
    const q = t.q("Rex");
    t.eq([q.items.length, q.items[0]?.error ?? null], [0, null], "the item is done after the boot, no error");
    t.eq(t.calls("recycling", "Rex").map((c) => (c.body as { quantity: number }).quantity), [40], "one call of 40, none again");
    t.eq([t.bank("copper_dagger"), t.calls("bank/withdraw/item", "Rex").length], [0, 1], "one withdrawal, the 40 recycled");
  },
);
