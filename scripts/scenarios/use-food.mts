// Task 110 (D): the foods an achievement asks, on the fake. A stage that lists gourmet_chef (Fish Soup 0 of 300, Mushroom Soup 296 of
// 300). Third (the kitchen: cooking 50, on) with 3 Milk Buckets, 3 Salmon and 3 Trout banked: its step cooks the Fish Soup for the
// objective — "the kitchen: Fish Soup ×9 from the bank's raw — for gourmet_chef: 300 to eat, 0 held". First (off: a fight item of its
// own, 6 chicken fights, each losing 300 HP — forced) with 8 Mushroom Soup (220 HP) and 10 Cooked Shrimp (150 HP) in its bag: at a
// deficit of 300 the shrimp would heal more (2 × 150), but the listed soup goes first — one a fight; the `use` echoes count it
// (the World's Mushroom Soup 296 → 300: the objective done, not read yet), and from then the shrimp is eaten.
// On c879541 no kitchen step for it, and the shrimp from the first fight. npm run check -- use-food
import { achievement, scenario } from "../harness/index.mts";
import { setStageText } from "../../src/state/stage";
import { worldOf } from "../../src/state/planner";
import { targetsOf } from "../../src/plan/planner/targets";

const stage = { stages: [{ name: "5", fighters: 50, achievements: ["gourmet_chef"] }] };

await scenario(
  {
    planner: { on: { First: false, Third: true } },
    characters: [
      { name: "First", level: 50, x: 0, y: 1, weapon_slot: "iron_sword", bag: { mushroom_soup: 8, cooked_shrimp: 10 } },
      { name: "Third", level: 36, cooking_level: 50, fishing_level: 50, x: 4, y: 1 },
    ],
    bank: { milk_bucket: 3, salmon: 3, trout: 3 },
    achievements: [achievement("gourmet_chef", 3, ["use", "fish_soup", 300], ["use", "mushroom_soup", 300, 296])],
    setup: () => setStageText(JSON.stringify(stage)),
    bounces: true,
    limits: { actions: 600, minutes: 40 },
  },
  async (t) => {
    await t.run({ minutes: 2 });
    const cook = t.journal("step").find((r) => r.who === "Third" && r.target === "mat:fish_soup");
    t.ok(/the kitchen: Fish Soup ×9 from the bank's raw — for gourmet_chef: 300 to eat, 0 held/.test(String(cook?.why)) && cook?.rule === "cook", `Third cooks the listed soup: [${String(cook?.rule)}] ${String(cook?.why).slice(0, 140)}`);
    t.world.forceFight("First", ...Array.from({ length: 6 }, () => ({ result: "win" as const, turns: 10, hpLost: 300 })));
    t.queue("First", [{ kind: "fight", monster: "chicken", times: 6, done: 0 }]);
    await t.run({ until: () => !t.q("First").items.length });
    const uses = t.calls("use", "First").filter((c) => c.code === 200).map((c) => (c.body as { code: string; quantity: number }).code);
    const left = targetsOf(worldOf(Date.now())).find((x) => x.work.kind === "use" && x.work.code === "mushroom_soup");
    t.eq(uses.slice(0, 4), ["mushroom_soup", "mushroom_soup", "mushroom_soup", "mushroom_soup"], "the listed soup first, one a fight, though the shrimp heals more");
    t.ok(!left, `the echoes count it: the Mushroom Soup's objective done in the World (${left ? `${left.left} left` : "none left"})`);
    t.ok(uses.length >= 5 && uses.slice(4).every((c) => c === "cooked_shrimp"), `then the shrimp: ${uses.join(", ")}`);
    console.log(`use-food: ${String(cook?.why).slice(0, 120)} · First ate ${uses.join(", ")}`);
  },
);
