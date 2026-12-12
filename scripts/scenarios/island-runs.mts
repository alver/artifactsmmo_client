// Task 104 (C): the island in runs, on the fake. secure_the_island done (the island's bank at (−2, 19) open); Third (fishing and cooking
// 50, a 30-item bag) at the mainland's bank; First, a fighter at the cap, whose burn of a day the journal read as 1,000 Cooked Salmon eaten
// (400k HP: an `end` record at the start); the bank 750 Cooked Salmon (300k cooked: under the day, over COOK_HOME's half); Master
// Fisherman listed, the account's made 45 Swordfish — three bags — on the island's swordfish spot, which here yields a raw salmon with
// each swordfish (a stand-in for the raw the fighters' kills bank while the cook is out: the cook ahead's work). Third sails out (the way
// in paid, the way back in its pocket), fishes a bag, banks it at the island's bank and stays (rule `isle`: "… stays on the island: 300k
// of 400k HP cooked …") for the second and the third; the objective read done, it sails home on its pocket's fare and cooks (the cook
// ahead). Two fares in all. On 5df7f45 the cook ahead calls it home after every bag: each bag a round trip. npm run check -- island-runs
import { achievement, scenario } from "../harness/index.mts";
import { setStageText } from "../../src/state/stage";
import { refreshAchievements } from "../../src/state/planner";
import { journal } from "../../src/lib/journal";

const secure = { ...achievement("secure_the_island", 3, ["combat_kill", "sea_marauder", 50, 50]), completed_at: "2026-01-15T11:00:00.000Z" };
const fish = (n: number) => ({ ...achievement("master_fisherman", 2, ["gathering", "swordfish", 45, Math.min(45, n)]), completed_at: n >= 45 ? new Date().toISOString() : null });
const BAG = 30, PER = 15, MIN = 60_000; // a bag: 15 swordfish and 15 salmon

await scenario(
  {
    planner: { on: { First: true, Third: true } },
    characters: [{ name: "First", level: 50, x: 4, y: 1 }, { name: "Third", level: 20, fishing_level: 50, cooking_level: 50, x: 4, y: 1, inventory_max_items: BAG, gold: 0 }],
    bank: { cooked_salmon: 750 },
    gold: 100_000,
    achievements: [secure, fish(0)],
    setup: () => {
      setStageText(JSON.stringify({ stages: [{ name: "5", fighters: 50, achievements: ["master_fisherman", "secure_the_island"], gathering: { fishing: 50 } }] }));
      journal("end", { who: "First", key: "src:tasks_coin@First#1", units: 1, of: 1, how: "done", m: { s: 3600, by: {}, used: { cooked_salmon: 1000 } } }); // the day's burn as read
    },
    limits: { actions: 3000, minutes: 360 },
  },
  async (t) => {
    t.world.yields.set("swordfish_spot", [{ code: "swordfish", quantity: 1 }, { code: "salmon", quantity: 1 }]);
    const fares = (): number => t.journal("spend").filter((r) => r.who === "Third" && r.what === "fare").reduce((s, r) => s + r.q, 0);
    const caught = (): number => t.calls("bank/deposit/item", "Third").filter((c) => c.code === 200).flatMap((c) => c.body as { code: string; quantity: number }[]).filter((x) => x.code === "swordfish").reduce((s, x) => s + x.quantity, 0);
    for (let k = 1; k <= 3; k++) {
      await t.run({ until: () => caught() >= k * PER || Date.now() > 300 * MIN + Date.parse("2026-01-15T12:00:00Z") });
      t.world.achievements = [secure, fish(caught())];
      await refreshAchievements();
    }
    const done = Date.now();
    const cooked = (): boolean => t.calls("crafting", "Third").some((c) => c.code === 200 && c.t > done - Date.parse("2026-01-15T12:00:00Z") && /^cooked_/.test((c.body as { code: string }).code));
    await t.run({ until: cooked, minutes: 60 });
    const steps = t.journal("step").filter((r) => r.who === "Third");
    const stays = steps.filter((r) => r.rule === "isle");
    const sails = t.calls("transition", "Third").filter((c) => c.code === 200).length;
    const isleBank = t.calls("bank/deposit/item", "Third").filter((c) => c.code === 200 && JSON.stringify(c.body).includes("swordfish")).length;
    t.ok(caught() >= 3 * PER && isleBank >= 3, `three bags banked: ${caught()} Swordfish in ${isleBank} deposits`);
    t.ok(stays.length >= 2 && stays.every((r) => /; stays on the island: 300k of 400k HP cooked, the next offering \d\d:\d\dZ$/.test(String(r.why))), `the second and third bags on the island (rule isle ×${stays.length}): ${String(stays[0]?.why).slice(-80)}`);
    t.eq(fares(), 2000, "two fares in all: the way in, the way home");
    t.eq(sails, 2, "two sails: out once, home once");
    t.ok(cooked(), "home, it cooks (the cook ahead)");
  },
);
