// Task 044 (B.1, B.2): with 20 small pearls in the bank and a perfect pearl wanted, the planner buys one at the archaeologist
// (6, 13) as a trade for an item is bought — the currency withdrawn, the pearl bought, banked — through the merchant interrupt,
// once; the fighter's next kill step wears it in the doll's slot (the pearl before the doll), while a gather keeps the doll.
// First (a fighter of DEFAULTS' roles, combat 22, iron gear in the bank, novice_guide, altar_doll and lost_world_map worn, as
// the fleet's five) and 24 small pearls: one pearl bought, 4 small pearls left, worn by a fight item.
import { achievement, scenario } from "../harness/index.mts";
import { slotCode } from "../../src/types/api";
import type { Character } from "../../src/types/api";

const arts = (c: Character): string[] => (["artifact1", "artifact2", "artifact3"] as const).map((g) => slotCode(c, g));

await scenario(
  {
    planner: { on: { First: true } },
    characters: [{ name: "First", level: 22, x: 4, y: 1, artifact1_slot: "novice_guide", artifact2_slot: "altar_doll", artifact3_slot: "lost_world_map" }],
    bank: { iron_sword: 1, iron_helm: 1, iron_armor: 1, iron_legs_armor: 1, iron_boots: 1, iron_ring: 2, life_amulet: 1, small_pearls: 24 },
    achievements: [achievement("made_up_ore", 2, ["gathering", "copper_ore", 400])],
    limits: { actions: 4000, minutes: 300 },
  },
  async (t) => {
    const first = (): Character => t.world.chars.get("First")!;
    const head = (): string => t.q("First").items[0]?.kind ?? "";
    await t.run({ until: () => arts(first()).includes("perfect_pearl") || t.calls("npc/buy", "First").length > 1 });
    t.eq(t.calls("npc/buy", "First").map((c) => c.body), [{ code: "perfect_pearl", quantity: 1 }], "one perfect pearl bought, once");
    t.eq(t.world.bank.get("small_pearls") ?? 0, 4, "20 small pearls paid, 4 left in the bank");
    t.eq(arts(first()), ["novice_guide", "perfect_pearl", "lost_world_map"], "…and worn in the doll's slot");
    t.ok(["gear", "fight"].includes(head()) && t.q("First").items.some((it) => it.kind === "fight"), `…by a kill step (its reset or fight item: the head is ${head()})`);
  },
);
