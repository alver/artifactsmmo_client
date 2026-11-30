// Task 052 (B; Alex, 11-30): the bags of gold and gems are opened at once. The bank has held two Small Bags of Gold since 11-25
// and a Small Bag of Gems since 11-29, two slots of a bank with five free; nothing used them. Ann carries a Small Bag of Gold
// and some ore and banks her bag: the bag of gold is used before the deposit (its 1,000 gold into the pocket), the ore goes
// in, then — riding on that visit, no step and no walk of its own — the bank's bags are taken and used, and the pocket's 3,000
// gold go the way pocket gold goes (into the bank). A `bag` record a use. On 79644a3 the bag went into the bank with the ore.
import { scenario } from "../harness/index.mts";

await scenario(
  {
    characters: [{ name: "Ann", level: 10, x: 4, y: 1, bag: { small_bag_of_gold: 1, copper_ore: 5 } }], // on the bank
    bank: { small_bag_of_gold: 2, small_bag_of_gems: 1 },
    limits: { actions: 30, minutes: 10 },
  },
  async (t) => {
    const gold0 = t.world.gold;
    t.queue("Ann", [{ kind: "deposit-all" }]);
    await t.run();
    const calls = t.calls(undefined, "Ann").map((c) => `${c.action} ${JSON.stringify(c.body)}`);
    t.eq(calls, [
      `use {"code":"small_bag_of_gold","quantity":1}`,
      `bank/deposit/item [{"code":"copper_ore","quantity":5}]`,
      `bank/withdraw/item [{"code":"small_bag_of_gold","quantity":2},{"code":"small_bag_of_gems","quantity":1}]`,
      `use {"code":"small_bag_of_gold","quantity":2}`,
      `use {"code":"small_bag_of_gems","quantity":1}`,
      `bank/deposit/gold {"quantity":3000}`,
    ], "the bag's bag used before the deposit, the bank's bags taken and used on the same visit, the gold banked");
    t.eq([t.bank("small_bag_of_gold"), t.bank("small_bag_of_gems"), t.inv("Ann", "small_bag_of_gold"), t.world.gold - gold0], [0, 0, 0, 3000], "no bag left anywhere, 3,000 gold more in the bank");
    t.eq(t.journal("bag").map((r) => [r.code, r.n, r.gold ?? r.gems]), [["small_bag_of_gold", 1, 1000], ["small_bag_of_gold", 2, 2000], ["small_bag_of_gems", 1, 25]], "a `bag` record a use: the code, the count, the gold or gems");
  },
);
