// Task 118: the portal's obsidian on the fake — a merchant's purchase named by the stage, outside the day's gold. Fourth (mining 50, a
// 100-item bag, an empty pocket) alone; the stage lists making_a_nether_portal (109 of 250 Obsidian Bars) with "short": 12 and
// `"merchant": { "piece_of_obsidian": { "for": "making_a_nether_portal", "max": 350, "gold": 150000 } }`; the bank 154 Pieces of Obsidian
// and 400,000 gold; goldDay 30,000. The Gemstone Merchant comes on the second day (00:30 UTC). Before it nobody hunts the piece: Fourth
// smelts the 38 bars the bank feeds (rule `short`), then its free work. At the visit the errand buys the 410 in the trips its bag asks
// (100, 100, 100, 100, 10, the bag banked between), one purchase's `spend` records apart from the day's gold (the day's own sum 0, the
// stage's purchase 143,500); Fourth smelts the 103 bars left and the portal is done (+2).
// On 0419705 (D:/Temp/ammo-118/red-stage-merchant.txt) the portal is a filler: Fourth trains fishing from the first step, smelts no bar,
// and the run reaches its 900 minutes before the 38 bars.
// npm run check -- stage-merchant
import { achievement, merchantEvent, scenario } from "../harness/index.mts";
import { T0 } from "../harness/clock.mts";
import { setStageText } from "../../src/state/stage";
import { refreshAchievements } from "../../src/state/planner";
import { marketState } from "../../src/state/market";

const MIN = 60_000, MIDNIGHT = T0 + 12 * 60 * MIN; // the fake's clock starts at 12:00 UTC
const iso = (t: number): string => new Date(t).toISOString();
const GEM = { ...merchantEvent("gemstone_merchant", 6, -1), created_at: iso(MIDNIGHT + 30 * MIN), expiration: iso(MIDNIGHT + 120 * MIN), duration: 90 };
const portal = (made: number) => ({ ...achievement("making_a_nether_portal", 2, ["crafting", "obsidian_bar", 250, Math.min(250, 109 + made)]), completed_at: 109 + made >= 250 ? new Date().toISOString() : null });

await scenario(
  {
    planner: { on: { Fourth: true }, goldDay: 30_000 },
    characters: [{ name: "Fourth", level: 42, mining_level: 50, x: 4, y: 1, inventory_max_items: 100, gold: 0 }],
    bank: { piece_of_obsidian: 154 },
    gold: 400_000,
    achievements: [portal(0)],
    setup: () => setStageText(JSON.stringify({ stages: [{ name: "5", fighters: 50, short: 12, achievements: ["making_a_nether_portal"], merchant: { piece_of_obsidian: { for: "making_a_nether_portal", max: 350, gold: 150_000 } } }] })),
    limits: { actions: 6000, minutes: 900 },
  },
  async (t) => {
    const made = (): number => t.calls("crafting", "Fourth").filter((c) => c.code === 200 && (c.body as { code: string }).code === "obsidian_bar").reduce((s, c) => s + ((c.body as { quantity?: number }).quantity ?? 1), 0);
    const buys = () => t.calls("npc/buy", "Fourth").filter((c) => c.code === 200).map((c) => (c.body as { quantity: number }).quantity);
    const ach = (): void => void (t.world.achievements = [portal(made())]);
    await t.run({ until: () => (ach(), made() >= 38 && Date.now() >= T0 + 30 * MIN) });
    await refreshAchievements();
    await t.run({ until: () => (ach(), Date.now() >= MIDNIGHT + 30 * MIN) });
    t.world.events.push(GEM); // the fake serves a spawn from the moment it is pushed
    const steps = t.journal("step").filter((r) => r.who === "Fourth"), first = steps[0];
    t.ok(first?.rule === "short" && String(first.target) === "ach:making_a_nether_portal:0" && first.units === 38, `the first step: the 38 bars the bank feeds, rule ${first?.rule} ×${first?.units} — ${String(first?.why).slice(0, 110)}`);
    t.ok(!steps.some((r) => String(r.target).includes("piece_of_obsidian")) && !t.calls("fight").length && !buys().length, `before the visit nobody hunts or buys the piece (${steps.length} steps, ${t.calls("fight").length} fights, ${buys().length} purchases; made ${made()})`);
    await t.run({ until: () => (ach(), buys().reduce((s, q) => s + q, 0) >= 410 && !t.q("Fourth").items.some((it) => it.id.startsWith("pl:int:merchant:"))) });
    t.eq(buys(), [100, 100, 100, 100, 10], "the errand buys the 410 in the trips its 100-item bag asks");
    const spend = t.journal("spend").filter((r) => r.what === "gold" && r.item === "piece_of_obsidian");
    t.ok(spend.length === 5 && spend.every((r) => /^pl:int:merchant:stage:/.test(String(r.for))) && spend.reduce((s, r) => s + Number(r.q), 0) === 143_500, `its \`spend\` records under the stage's interrupt: ${spend.map((r) => r.q).join(", ")} (${String(spend[0]?.for)})`);
    const g = marketState.value.gold as { own: number; stage?: number } | undefined;
    t.eq([g?.own, g?.stage], [0, 143_500], "the day's gold: its own sum 0, the stage's purchase 143,500 apart");
    t.ok(t.journal("event").some((r) => /Fourth: buy 410 Piece of Obsidian/.test(String(r.verdict))), `the order's line: ${String(t.journal("event").at(-1)?.verdict)}`);
    await t.run({ until: () => (ach(), made() >= 141) });
    await refreshAchievements();
    t.eq(made(), 141, "Fourth smelts the 141 bars: the portal is done (+2)");
    t.ok(!t.calls("fight").length && !t.q("Fourth").items.some((it) => it.error), "no fight at all (no imp hunted); nothing paused");
  },
);
