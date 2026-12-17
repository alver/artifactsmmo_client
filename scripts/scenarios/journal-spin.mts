// S10-03 (G): a loop no meter sees. Pia's queue (no planner) withdraws one Copper Ore and deposits it again, 30 times running: the
// same two actions with no unit of its own. The meter writes one `spin` record (who, the two actions, n 20) and its raw line, once
// for the loop; nothing stops it — every pair is done. A queue with a gather between the pairs writes none.
import { scenario } from "../harness/index.mts";

await scenario(
  {
    characters: [{ name: "Pia", level: 10, x: 4, y: 1 }], // on the bank
    bank: { copper_ore: 5 },
    bounces: true, // the loop itself: a withdrawal put straight back
    limits: { actions: 200, minutes: 60 },
  },
  async (t) => {
    t.queue("Pia", Array.from({ length: 30 }, () => [{ kind: "withdraw" as const, code: "copper_ore", quantity: 1 }, { kind: "deposit-all" as const }]).flat());
    await t.run();
    const spins = t.journal("spin");
    t.eq([t.calls("bank/withdraw/item", "Pia").length, t.calls("bank/deposit/item", "Pia").length], [30, 30], "the loop runs whole: nothing stops it");
    t.eq(spins.length, 1, "one spin record for the loop");
    t.eq([spins[0]?.who, spins[0]?.actions, spins[0]?.n], ["Pia", ["deposit_item", "withdraw_item"], 20], `the record: ${JSON.stringify(spins[0])}`);
    t.ok(t.devlog().filter((l) => l.includes("spin Pia: deposit_item / withdraw_item ×20")).length === 1, "and one raw line");
    // a unit between the pairs breaks the loop
    t.queue("Pia", Array.from({ length: 12 }, () => [{ kind: "withdraw" as const, code: "copper_ore", quantity: 1 }, { kind: "deposit-all" as const }, { kind: "gather" as const, code: "copper_ore", resource: "copper_rocks", times: 1, done: 0 }]).flat());
    await t.run();
    t.eq(t.journal("spin").length, 1, "a gather between the pairs: no second spin");
  },
);
