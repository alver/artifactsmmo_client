// Task 133 (B): a buy behind a paid way, on the fake — Pat at the mainland's bank buys 10 Sandwhisper Keys (5 coins each) at the
// Sandwhisper Trader of the island (the boat: 1,000 gold each way): the step's items as compile.ts writes them for a tolled trade —
// [withdraw gold (the fare), withdraw the coins, buy, deposit-all]. The gold item takes the fare into the pocket at the bank (a
// withdraw item took items only); the buy sails with it, buys, and the deposit-all banks the keys, the way back's fare kept.
// On f0ee498: the gold item throws ("bank has no Gold left") and the queue pauses.
//   npm run check -- buy-behind-fare
import { scenario } from "../harness/index.mts";

await scenario(
  {
    characters: [{ name: "Pat", x: 4, y: 1 }], // the mainland's bank
    gold: 5_000,
    bank: { sandwhisper_coin: 50 },
    limits: { actions: 60, minutes: 30 },
  },
  async (t) => {
    t.queue("Pat", [
      { kind: "withdraw", code: "gold", quantity: 2_000 },
      { kind: "withdraw", code: "sandwhisper_coin", quantity: 50 },
      { kind: "buy", code: "sandwhisper_key", quantity: 10, npc: "sandwhisper_trader" },
      { kind: "deposit-all" },
    ]);
    await t.run();

    t.eq(t.q("Pat").items.length, 0, "the queue ran to the end");
    const calls = t.calls().map((c) => c.action);
    t.eq(calls.indexOf("bank/withdraw/gold") >= 0 && calls.indexOf("bank/withdraw/gold") < calls.indexOf("npc/buy"), true, `the fare withdrawn before the buy: ${calls.join(", ")}`);
    t.eq(t.calls("npc/buy").map((c) => c.body), [{ code: "sandwhisper_key", quantity: 10 }], "ten keys bought at the trader");
    t.eq(t.inv("Pat", "sandwhisper_coin") + t.bank("sandwhisper_coin"), 0, "the coins spent");
    t.eq(t.bank("sandwhisper_key") + t.inv("Pat", "sandwhisper_key"), 10, "the keys held");
    const pocket = t.world.chars.get("Pat")!.gold;
    t.ok(t.world.gold + pocket >= 5_000 - 2_000, `no more than the boat's two fares spent: bank ${t.world.gold}, pocket ${pocket}`);
  },
);
