// Task 045 (C.1, C.2): an offering left open at the day's round is tried again that day once its item is in the bank. 11-28:
// four alchemy offerings "can't get 10× Minor Health Potion" (a craft offering, the character's alchemy under the recipe's
// 20) and three combat ones asked at 00:05 for 6 owlbear hair the fighters dropped later that night. Here Pia (combat 10,
// alchemy 5, owned) has both open: its round at boot skips both (no owlbear it can beat, no potion it can brew). Half an hour
// later a fighter's deposit and the alchemy holder's brew put 6 Owlbear Hair and 10 Minor Health Potions in the bank: the
// next five-minute tick issues the offering again for those two categories, and Pia takes both from the bank — the potion
// too, though its offering is a craft (a potion is no gear: queue.ts offeringBank) — and completes both. On 23a495e
// (044) nothing tries again: the scenario ends with both open.
import { achievement, planLines, scenario } from "../harness/index.mts";
import { bankItems } from "../../src/state/store";

const combat = { id: "off-c", category: "combat", type: "monster" as const, level_min: 1, level_max: 10, requirement: { code: "owlbear_hair", quantity: 6 }, favor: { target_type: "monster" as const, target_code: "owlbear", xp_multiplier: 1.5, drop_multiplier: 1.5 } };
const alchemy = { id: "off-a", category: "alchemy", type: "craft" as const, level_min: 1, level_max: 10, requirement: { code: "minor_health_potion", quantity: 10 }, favor: { target_type: "craft" as const, target_code: "minor_health_potion", xp_multiplier: 1.5, drop_multiplier: 1.5 } };

await scenario(
  {
    planner: { on: { Pia: true } },
    characters: [{ name: "Pia", level: 10, alchemy_level: 5, x: 4, y: 1 }],
    bank: { feather: 2 },
    achievements: [achievement("made_up_open", 1, ["combat_kill", "ogre", 1])], // nothing it can do: the fallback
    offerings: [combat, alchemy],
    limits: { actions: 600, minutes: 120 },
  },
  async (t) => {
    const status = (c: string): string | undefined => t.world.altar.get("Pia")?.find((s) => s.category === c)?.status;
    await t.run({ minutes: 30 });
    const skipped = t.devlog().filter((l) => l.includes("Pia queue: skipped today's"));
    t.ok(skipped.some((l) => l.includes("combat offering")) && skipped.some((l) => l.includes("alchemy offering")), `the round at boot skips both: ${skipped.map((l) => l.slice(l.indexOf("skipped"))).join(" | ")}`);
    t.ok(!planLines(t, "Pia").some((l) => l.startsWith("offering tried again")), "nothing in the bank: not tried again");

    // a fighter's deposit and the alchemy holder's brew: the bank's echo
    for (const [code, n] of [["owlbear_hair", 6], ["minor_health_potion", 10]] as const) t.world.bank.set(code, n);
    bankItems.value = [...bankItems.value, { code: "owlbear_hair", quantity: 6 }, { code: "minor_health_potion", quantity: 10 }];
    await t.run({ until: () => status("combat") === "completed" && status("alchemy") === "completed", minutes: 30 });
    const again = planLines(t, "Pia").filter((l) => l.startsWith("offering tried again"));
    t.eq(again, ["offering tried again: combat, alchemy — its item is in the bank"], "the next tick tries both again, once");
    t.eq([status("combat"), status("alchemy")], ["completed", "completed"], "both completed from the bank");
    t.ok(t.calls("bank/withdraw/item", "Pia").some((c) => (c.body as { code: string }[]).some((x) => x.code === "minor_health_potion")), "the potions withdrawn from the bank (a craft offering's potion)");
    t.eq(t.world.bank.get("owlbear_hair") ?? 0, 0, "the hair given");
  },
);
