// Task 118: the stage's purchase with its merchant up at the boot — the order waits for the first achievements read (before it no
// listed objective is known, and a spawn judged "nothing to do" is not looked at again), then the errand buys. Fourth alone (a 100-item bag),
// the stage lists making_a_nether_portal (109 of 250) with its `merchant` line, 154 pieces and 400,000 gold banked, the Gemstone Merchant
// up from the start. Fourth smelts the bank's 38 bars first; the order waits for that step's end and its read (the shortfall moves while it
// runs), then the errand buys the 410 in five buys under the stage's interrupt, within the visit.
// Without the wait (eventorders.ts orderFor's `sells` test taken out: D:/Temp/ammo-118/red-stage-merchant-boot.txt) the spawn is "nothing
// to do" at the boot and nothing is bought.
// npm run check -- stage-merchant-boot
import { achievement, merchantEvent, scenario } from "../harness/index.mts";
import { T0 } from "../harness/clock.mts";
import { setStageText } from "../../src/state/stage";

const portal = (made: number) => achievement("making_a_nether_portal", 2, ["crafting", "obsidian_bar", 250, 109 + made]);

await scenario(
  {
    planner: { on: { Fourth: true } },
    characters: [{ name: "Fourth", level: 42, mining_level: 50, x: 4, y: 1, inventory_max_items: 100, gold: 0 }],
    bank: { piece_of_obsidian: 154 },
    gold: 400_000,
    events: [merchantEvent("gemstone_merchant", 6, -1, 90)],
    achievements: [portal(0)],
    setup: () => setStageText(JSON.stringify({ stages: [{ name: "5", fighters: 50, achievements: ["making_a_nether_portal"], merchant: { piece_of_obsidian: { for: "making_a_nether_portal", max: 350, gold: 150_000 } } }] })),
    limits: { actions: 600, minutes: 120 },
  },
  async (t) => {
    const made = (): number => t.calls("crafting", "Fourth").filter((c) => c.code === 200 && (c.body as { code: string }).code === "obsidian_bar").reduce((s, c) => s + ((c.body as { quantity?: number }).quantity ?? 1), 0);
    const buys = () => t.calls("npc/buy", "Fourth").filter((c) => c.code === 200).map((c) => (c.body as { quantity: number }).quantity);
    // the fake's counter kept as the game keeps it (the planner reads it at the smelt's end)
    await t.run({ until: () => (void (t.world.achievements = [portal(made())]), buys().reduce((s, q) => s + q, 0) >= 410 || Date.now() >= T0 + 85 * 60_000) });
    const ev = t.journal("event").filter((r) => r.code === "gemstone_merchant");
    t.eq(buys(), [100, 100, 100, 100, 10], "the 410 bought within the visit");
    t.ok(ev.length >= 1 && ev.every((r) => r.verdict !== "nothing to do") && /Fourth: buy 410 Piece of Obsidian/.test(String(ev.at(-1)?.verdict)), `the spawn's verdict: ${ev.map((r) => r.verdict).join(" → ")}`);
  },
);
