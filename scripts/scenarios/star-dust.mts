// The Shattered Star (task 124) on the fake: First (50) in mithril hunts Dryads for a listed objective; the stage lists the New Year's Star;
// the bank holds 517 Star Dust and a fragment. Second (a worker, a bag of 233):
//   - trades the dust at the Archaeologist as it comes, a bagful a trip — two fragments, two, one: 17 dust left;
//   - with six fragments banked, the star; First takes it from the bank at its next reset and fights on in it, the pinned Novice Guide
//     left on; no gold spent, nothing paused.
// On 7e434e4 nobody trades: the dust lies in the bank.
//   npm run check -- star-dust
import { achievement, scenario } from "../harness/index.mts";
import { setStageText } from "../../src/state/stage";
import { slotCode } from "../../src/types/api";

const MITHRIL = ["mithril_sword", "mithril_helm", "mithril_platebody", "mithril_platelegs", "mithril_boots", "mithril_shield"];
await scenario(
  {
    planner: { on: { First: true, Second: true } },
    characters: [{ name: "First", level: 50, x: 4, y: 1, artifact1_slot: "novice_guide" }, { name: "Second", level: 30, x: 4, y: 1, inventory_max_items: 233 }],
    achievements: [achievement("closing_the_gate", 5, ["combat_kill", "dryad", 400])],
    setup: () => setStageText(JSON.stringify({ stages: [{ name: "5", fighters: 50, achievements: ["closing_the_gate"], pieces: ["new_year_star"] }] })),
    bank: { ...Object.fromEntries(MITHRIL.map((c) => [c, 1])), star_dust: 517, star_fragment: 1, enchanted_potion: 3 },
    gold: 20_000,
    limits: { actions: 6000, minutes: 300 },
  },
  async (t) => {
    const first = () => t.world.chars.get("First")!;
    const worn = (): string[] => [1, 2, 3].map((i) => slotCode(first(), `artifact${i}` as "artifact1"));
    await t.run({ until: () => worn().includes("new_year_star") });
    const from = t.calls("fight", "First").length;
    await t.run({ minutes: 20 });
    const buys = t.calls("npc/buy").map((c) => [c.who, (c.body as { code: string }).code, (c.body as { quantity: number }).quantity]).filter(([, code]) => String(code).includes("star"));
    t.eq(buys, [["Second", "star_fragment", 2], ["Second", "star_fragment", 2], ["Second", "star_fragment", 1], ["Second", "new_year_star", 1]], "a bagful of dust a trip, then the star of six");
    t.eq([t.bank("star_dust"), t.bank("star_fragment"), t.bank("new_year_star")], [17, 0, 0], "the dust's remainder banked, the fragments spent, the star worn");
    t.eq(worn().filter(Boolean).sort(), ["new_year_star", "novice_guide"], "First wears the star, the pinned one left on");
    t.eq(t.journal("spend").filter((r) => JSON.stringify(r).includes("star")).length, 0, "no gold spent on the star");
    t.ok(t.calls("fight", "First").length > from, `First fights on in it: ${t.calls("fight", "First").length - from} more`);
    t.ok(!["First", "Second"].some((n) => t.q(n).items.some((it) => it.error)), "nothing paused");
  },
);
