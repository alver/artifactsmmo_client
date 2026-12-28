// Task 137 (B): a free hero drinks a listed objective's teleport potions, on the fake. Second (combat 50, woodcutting 50: a capped worker
// nothing else takes), stage 5 listing art_of_teleportation alone (Recall Potion 0 of 100, the other three done), 100 Recall banked: its
// drink step (rule `drink`: "worker, at the cap: drink: …") — a bagful withdrawn, then one `use` a call, each landing it on the Spawn
// (0, 0), the next used from there. Halfway the fake refuses a use on the landing tile (490: the game's documents name no such refusal):
// one line, then a tile off between two. A hundred uses in all, the hero on the landing, none left in its bag or the bank; the echoes
// count the row (no achievements read waited for) and no second drink step follows. On 47b320a nobody drinks. npm run check -- teleport-use
import { scenario } from "../harness/index.mts";
import { setStageText } from "../../src/state/stage";

const RECALL = "recall_potion", done = (target: string) => ({ type: "use", target, progress: 100, total: 100 });
await scenario(
  {
    planner: { on: { Second: true } },
    characters: [{ name: "Second", level: 50, woodcutting_level: 50, x: 4, y: 1 }, { name: "Third", level: 36, cooking_level: 50, fishing_level: 50, x: 4, y: 1 }], // on the bank; Third: the kitchen's lanes are its
    achievements: [{ code: "art_of_teleportation", name: "Art of teleportation", description: "", points: 2, objectives: [{ type: "use", target: RECALL, progress: 0, total: 100 }, done("forest_bank_potion"), done("enchanted_potion"), done("sandwhisper_potion")], rewards: { gold: 2000, items: null }, completed_at: null }] as never,
    setup: () => {
      setStageText(JSON.stringify({ stages: [{ name: "5", fighters: 50, gathering: { woodcutting: 50 }, achievements: ["art_of_teleportation"] }] }));
    },
    bank: { [RECALL]: 100 },
    limits: { actions: 600, minutes: 120 },
  },
  async (t) => {
    const uses = () => t.calls("use", "Second").filter((c) => c.code === 200);
    await t.run({ until: () => uses().length >= 50, minutes: 40 });
    t.world.useLandingRefused = true;
    await t.run({ until: () => uses().length >= 100 || t.q("Second").items.some((i) => i.error), minutes: 60 });
    const c0 = t.world.chars.get("Second")!, at = [c0.x, c0.y, t.inv("Second", RECALL), t.bank(RECALL)]; // at the hundredth use
    await t.run({ minutes: 3 }); // the step's end and the next decision
    const all = t.calls("use", "Second"), refused = all.filter((c) => c.code === 490), after = t.calls(undefined, "Second").filter((c) => c.t > (refused[0]?.t ?? Infinity));
    const moves = after.filter((c) => c.action === "move" && c.code === 200).length;
    const steps = t.journal("step").filter((r) => r.who === "Second" && r.rule === "drink");
    t.ok(steps.length === 1 && /^worker, at the cap: drink: art_of_teleportation: Recall Potion ×100 to use/.test(String(steps[0].why)), `one drink step: ${steps.length} — ${String(steps[0]?.why).slice(0, 120)}`);
    t.eq([uses().length, all.every((c) => (c.body as { code: string; quantity: number }).code === RECALL && (c.body as { quantity: number }).quantity === 1)], [100, true], "a hundred uses, one a call");
    t.ok(refused.length === 1 && moves >= 49, `the landing refused once (${refused.length}), then a tile off between two (${moves} moves after it)`);
    t.ok(t.devlog().some((l) => l.includes("the game refuses a use on its landing tile")), "its line");
    t.eq(at, [0, 0, 0, 0], "on the landing at the last use, none left in its bag or the bank");
    t.ok(t.journal("end").some((r) => r.who === "Second" && r.key === "ach:art_of_teleportation:0@Second#1" && r.how === "done"), "the step ended done");
    t.ok(!t.q("Second").items.some((i) => i.error), "nothing paused");
  },
);
