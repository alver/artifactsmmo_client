// Task 117 (A–D): a listed objective near its end, on the fake. secure_the_island done (the island's bank at (−2, 19) open); Fourth (mining
// 50, a 30-item bag, an empty pocket) at the mainland's bank; the stage's "short": 12 lists master_miner (10 Adamantite Ore left),
// shining_secrets (2 Alexandrite, 24 stones a gem) and adamantite_mastery (8 bars left); the bank 50 ore and 10 Alexandrite Stones; the
// island's Adamantite Rocks yield an ore and a stone a gather (a stand-in for the stones' rare drop). Fourth sails once (the way in paid,
// the way back in its pocket: rule `short`, master_miner in ~0.2 h), mines its ore, banked at the island's bank, and master_miner read done
// stays (rule `isle`) for the stones the second gem lacks (`isle` on the stones' leaf), sails home on its pocket's fare, smelts the eight bars and
// cuts the two Alexandrite from the bank (rule `short`). Two fares in all.
// On 6501311 (D:/Temp/ammo-117/red-island-near-end.txt) master_miner done, Fourth sails home with the stones short: the gems wait and it
// trains fishing (craft-ahead).
// npm run check -- island-near-end
import { achievement, scenario } from "../harness/index.mts";
import { setStageText } from "../../src/state/stage";
import { refreshAchievements } from "../../src/state/planner";

const T0 = Date.parse("2026-01-15T12:00:00Z"), MIN = 60_000;
const secure = { ...achievement("secure_the_island", 3, ["combat_kill", "sea_marauder", 50, 50]), completed_at: "2026-01-15T11:00:00.000Z" };
const read = (code: string, points: number, type: string, target: string, total: number, progress: number) =>
  ({ ...achievement(code, points, [type, target, total, Math.min(total, progress)]), completed_at: progress >= total ? new Date().toISOString() : null });

await scenario(
  {
    planner: { on: { Fourth: true } },
    characters: [{ name: "Fourth", level: 42, mining_level: 50, x: 4, y: 1, inventory_max_items: 30, gold: 0 }],
    bank: { adamantite_ore: 50, alexandrite_stone: 10 },
    gold: 100_000,
    achievements: [secure, read("master_miner", 2, "gathering", "adamantite_ore", 6000, 5990), read("shining_secrets", 3, "crafting", "alexandrite", 2, 0), read("adamantite_mastery", 1, "crafting", "adamantite_bar", 500, 492)],
    setup: () => setStageText(JSON.stringify({ stages: [{ name: "5", fighters: 50, short: 12, achievements: ["master_miner", "shining_secrets", "adamantite_mastery", "secure_the_island"] }] })),
    limits: { actions: 3000, minutes: 480 },
  },
  async (t) => {
    t.world.yields.set("adamantite_rocks", [{ code: "adamantite_ore", quantity: 1 }, { code: "alexandrite_stone", quantity: 1 }]);
    const banked = (code: string): number => t.calls("bank/deposit/item", "Fourth").filter((c) => c.code === 200).flatMap((c) => c.body as { code: string; quantity: number }[]).filter((x) => x.code === code).reduce((s, x) => s + x.quantity, 0);
    const made = (code: string): number => t.calls("crafting", "Fourth").filter((c) => c.code === 200 && (c.body as { code: string }).code === code).reduce((s, c) => s + ((c.body as { quantity?: number }).quantity ?? 1), 0);
    const ach = (): void => {
      t.world.achievements = [secure, read("master_miner", 2, "gathering", "adamantite_ore", 6000, 5990 + banked("adamantite_ore")), read("shining_secrets", 3, "crafting", "alexandrite", 2, made("alexandrite")), read("adamantite_mastery", 1, "crafting", "adamantite_bar", 500, 492 + made("adamantite_bar"))];
    };
    const late = (): boolean => Date.now() > T0 + 450 * MIN;
    // the fake's counters kept as the game keeps them; the planner's read forced at each objective's end
    const upTo = async (done: () => boolean): Promise<void> => { await t.run({ until: () => (ach(), done() || late()) }); await refreshAchievements(); };
    await upTo(() => banked("adamantite_ore") >= 10);
    await upTo(() => made("alexandrite") >= 2 && made("adamantite_bar") >= 8);
    const steps = t.journal("step").filter((r) => r.who === "Fourth");
    const fares = t.journal("spend").filter((r) => r.who === "Fourth" && r.what === "fare").reduce((s, r) => s + Number(r.q), 0);
    const isle = steps.filter((r) => r.rule === "isle"), stones = isle.filter((r) => String(r.key).startsWith("src:alexandrite_stone@"));
    const first = steps[0], cut = steps.find((r) => String(r.key).startsWith("ach:shining_secrets:"));
    t.ok(first?.rule === "short" && /^worker, done within 12 h \(the stage's short\): objective: Master Miner: 10 Adamantite Ore left, /.test(String(first.why)), `the first step: master_miner under the stage's short — ${String(first?.why).slice(0, 120)}`);
    t.ok(stones.length >= 1 && /^worker, on the island: supply: Alexandrite Stone: /.test(String(stones[0].why)), `master_miner done, it stays for the stones (the leaf ×${stones.length}): ${String(stones[0]?.why).slice(0, 110)}`);
    t.ok(made("alexandrite") === 2 && cut?.rule === "short", `the two Alexandrite cut at home (rule ${cut?.rule}): ${String(cut?.why).slice(0, 120)}`);
    t.ok(made("adamantite_bar") >= 8 && steps.some((r) => r.rule === "short" && /Adamantite Mastery: \d+ (of \d+ Adamantite Bar from the bank now|Adamantite Bar left)/.test(String(r.why))), `the bars smelted from the bank: ${made("adamantite_bar")}`);
    t.eq(fares, 2000, "two fares in all: the way in, the way home");
  },
);
