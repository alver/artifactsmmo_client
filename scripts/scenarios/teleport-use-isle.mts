// Task 137 (B, review): a teleport that lands behind a paid way, on the fake. Second (combat 50, woodcutting 50, nothing in its pocket),
// stage 5 listing art_of_teleportation alone (Sandwhisper Potion 90 of 100, the other three done), secure_the_island done, 10 Sandwhisper
// banked, 10,000 gold in the bank. Its drink step first puts the way back's fare in its pocket (the boat, 1,000: the island's own rule),
// then drinks the ten on the Sandwhisper Isle bank (−2, 19); the fare stays in its pocket there, and its next step runs: a worker on the
// island with its way back held works as at its bank (its fallback, the island's palms, banked there; `stayOf`). Without the fare it
// would stand there, every mainland step refused for no route. npm run check -- teleport-use-isle
import { achievement, scenario } from "../harness/index.mts";
import { setStageText } from "../../src/state/stage";

const SAND = "sandwhisper_potion", done = (target: string): [string, string, number, number] => ["use", target, 100, 100];
await scenario(
  {
    planner: { on: { Second: true } },
    characters: [{ name: "Second", level: 50, woodcutting_level: 50, gold: 0, x: 4, y: 1 }, { name: "Third", level: 36, cooking_level: 50, fishing_level: 50, x: 4, y: 1 }], // on the bank; Third: the kitchen's lanes are its
    gold: 10_000,
    achievements: [achievement("art_of_teleportation", 2, done("recall_potion"), done("forest_bank_potion"), done("enchanted_potion"), ["use", SAND, 100, 90]), { ...achievement("secure_the_island", 3, ["combat_kill", "sea_marauder", 50, 50]), completed_at: new Date().toISOString() }],
    setup: () => {
      setStageText(JSON.stringify({ stages: [{ name: "5", fighters: 50, gathering: { woodcutting: 50 }, achievements: ["art_of_teleportation"] }] }));
    },
    bank: { [SAND]: 10 },
    limits: { actions: 400, minutes: 90 },
  },
  async (t) => {
    const uses = () => t.calls("use", "Second").filter((c) => c.code === 200);
    await t.run({ until: () => uses().length >= 10 || t.q("Second").items.some((i) => i.error), minutes: 30 });
    const c0 = t.world.chars.get("Second")!, at = [c0.x, c0.y, c0.gold, t.inv("Second", SAND), t.bank(SAND)];
    const firstUse = uses()[0]?.t ?? Infinity, gold = t.calls("bank/withdraw/gold", "Second").filter((c) => c.code === 200);
    t.ok(gold.length === 1 && (gold[0].body as { quantity: number }).quantity === 1000 && gold[0].t < firstUse, `the fare withdrawn before the first use: ${JSON.stringify(gold.map((c) => c.body))}`);
    t.eq(at, [-2, 19, 1000, 0, 0], "ten drunk: on the island's bank, the fare in its pocket, none left");
    const last = uses()[9]?.t ?? Infinity;
    await t.run({ minutes: 20 });
    const after = t.calls("gathering", "Second").filter((c) => c.code === 200 && c.t > last).length, c1 = t.world.chars.get("Second")!;
    t.ok(after >= 1 && c1.gold >= 1000, `then its next step runs: ${after} gathers, ${c1.gold} gold in its pocket (the way back held)`);
    t.ok(!t.devlog().some((l) => l.includes("Second") && l.includes("skipped")), "no item skipped");
    t.ok(!t.q("Second").items.some((i) => i.error), "nothing paused");
  },
);
