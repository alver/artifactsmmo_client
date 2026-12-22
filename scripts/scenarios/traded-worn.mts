// A listed rune and a listed artifact as pieces of a fighter's set, on the fake: First (50) in mithril hunts Dryads for a listed
// objective (closing_the_gate's counter, its monster the Dryad here); the stage lists the Life Crystal (24 shards at the Archaeologist)
// and the Enchanted Rune (150 Enchanted Coins at the Beastmaster). The bank holds 24 shards, 160 coins, Enchanted Potions (the way
// to the Dryads) and one banked artifact, the Altar Totem, that nobody trades for.
//   - Second (a worker) trades each at its NPC once, banks it; the 10 coins left stay, no gold is spent;
//   - First takes them from the bank at a reset and wears them: the rune in its slot, the artifacts in artifact slots, the pinned Novice
//     Guide left on; its next Dryads are fought in them.
// On d8ee112: neither is asked, nothing is traded.
//   npm run check -- traded-worn
import { achievement, scenario } from "../harness/index.mts";
import { setStageText } from "../../src/state/stage";
import { slotCode } from "../../src/types/api";

const MITHRIL = ["mithril_sword", "mithril_helm", "mithril_platebody", "mithril_platelegs", "mithril_boots", "mithril_shield"];
await scenario(
  {
    planner: { on: { First: true, Second: true } },
    characters: [{ name: "First", level: 50, x: 4, y: 1, artifact1_slot: "novice_guide" }, { name: "Second", level: 30, x: 4, y: 1, weaponcrafting_level: 50, gearcrafting_level: 50, jewelrycrafting_level: 50 }],
    achievements: [achievement("closing_the_gate", 5, ["combat_kill", "dryad", 400])],
    setup: () => setStageText(JSON.stringify({ stages: [{ name: "5", fighters: 50, achievements: ["closing_the_gate"], pieces: ["life_crystal", "enchanted_rune", "altar_totem"] }] })),
    bank: { ...Object.fromEntries(MITHRIL.map((c) => [c, 1])), life_crystal_shard: 24, enchanted_coin: 160, enchanted_potion: 3, altar_totem: 1 },
    gold: 20_000,
    limits: { actions: 6000, minutes: 300 },
  },
  async (t) => {
    const first = () => t.world.chars.get("First")!;
    const worn = (): string[] => [1, 2, 3].map((i) => slotCode(first(), `artifact${i}` as "artifact1"));
    await t.run({ until: () => slotCode(first(), "rune") === "enchanted_rune" && worn().includes("life_crystal") });
    const from = t.calls("fight", "First").length;
    await t.run({ minutes: 20 });
    const buys = t.calls("npc/buy").map((c) => [c.who, (c.body as { code: string }).code, (c.body as { quantity: number }).quantity]);
    t.eq(buys.sort((a, b) => String(a[1]).localeCompare(String(b[1]))), [["Second", "enchanted_rune", 1], ["Second", "life_crystal", 1]], "each traded once, by the worker");
    t.eq(slotCode(first(), "rune"), "enchanted_rune", "the rune worn");
    t.eq(worn().sort(), ["altar_totem", "life_crystal", "novice_guide"], "the traded and the banked artifact worn, the pinned one left on");
    t.eq([t.bank("enchanted_coin"), t.bank("life_crystal_shard")], [10, 0], "the trades' price and no more: 10 coins left");
    t.eq(t.journal("spend").filter((r) => r.what === "gold").length, 0, "no gold spent");
    t.ok(t.calls("fight", "First").length > from, `First fights on in them: ${t.calls("fight", "First").length - from} more`);
    t.ok(!["First", "Second"].some((n) => t.q(n).items.some((it) => it.error)), "nothing paused");
  },
);
