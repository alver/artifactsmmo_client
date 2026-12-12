// Task 102 (C): the bank's slots by the stage's word. 26 of 50 slots free, the next expansion 224,000 under a cap of 250,000, 344,365
// gold banked (the live numbers of 12-12 but the slots). With no `bank` field nothing is bought (26 free is no need: EXPAND_BELOW 10);
// the stage asking 70 slots, the planner's bank interrupt buys one at 26 free — the line names the stage —, the slots +20 read back;
// at 70 the next (448,000) is above the cap: nothing more is bought, the Season card's line says why.
import { scenario } from "../harness/index.mts";
import { bankDetails } from "../../src/state/store";
import { bankBuy } from "../../src/state/planner";
import { setStageText } from "../../src/state/stage";

const CODES = ["birch_wood", "coal", "iron_ore", "spruce_wood", "sunflower", "nettle_leaf", "algae", "shrimp", "gudgeon", "trout", "feather", "cowhide", "wool", "raw_chicken", "raw_beef", "egg", "milk_bucket", "mushroom", "apple", "sap", "shell", "ash_wood", "copper_bar", "copper_ore"];
const stage = (bank?: { slots: number }): string => JSON.stringify({ stages: [{ name: "s", fighters: 50 }], ...(bank ? { bank } : {}) });

await scenario(
  {
    planner: { on: { Pia: true }, expansionCap: 250_000 },
    characters: [{ name: "Pia", level: 5, x: 4, y: 1 }], // on the bank
    bank: Object.fromEntries(CODES.map((c) => [c, 5])),
    slots: 50, // 24 codes: 26 free
    nextExpansion: 224_000,
    ladder: [448_000],
    gold: 344_365,
    limits: { actions: 600, minutes: 120 },
  },
  async (t) => {
    setStageText(stage());
    await t.run({ minutes: 12 }); // two five-minute ticks
    t.eq(t.calls("bank/buy_expansion").length, 0, "no `bank` field: nothing bought at 26 free");
    setStageText(stage({ slots: 70 }));
    await t.run({ until: () => t.calls("bank/buy_expansion").length > 0, minutes: 10 });
    await t.run({ minutes: 1 }); // the read of /my/bank after it
    t.eq(t.calls("bank/buy_expansion").map((c) => c.who), ["Pia"], "the stage asks 70 slots: one expansion bought at 26 free, by Pia");
    t.eq([t.world.slots, bankDetails.value?.slots, bankDetails.value?.next_expansion_cost], [70, 70, 448_000], "+20 slots, read back with the next price");
    const lines = t.devlog().filter((l) => l.includes("plan: bank"));
    t.ok(lines.some((l) => l.includes("the stage asks 70 slots (50 now): Pia buys an expansion for 224,000 gold")), `the decision's line names the stage: ${lines.join(" | ")}`);
    t.ok(lines.some((l) => l.includes("Pia bought a bank expansion for 224,000 gold: slots 50 → 70, the next costs 448,000")), "the purchase's line");
    await t.run({ minutes: 12 });
    t.eq(t.calls("bank/buy_expansion").length, 1, "at 70 slots nothing more is bought");
    t.eq(bankBuy.value, "the next is not bought: above the cap of 250,000", "the Season card's line: the next above the cap");
    t.ok(t.q("Pia").running && !t.q("Pia").items.some((i) => i.error), "nobody paused");
  },
);
