// Task 120 (B.2): a target whose scoring throws is left out of the decision, and named. Pia (no role, level 10, mining 10) has
// two objectives, the Chicken Hunt's kills and the Ore Digger's iron; the stored config's weight throws when the Ore Digger's is
// read (injected), which only that target's scoring does. Pia's decision is taken without it — the Chicken Hunt's kills — and one
// `defect` record names it (who, the target, the message, the stack) with a raw line; its next decisions within the hour write
// none. On d9ab650 the throw left the decision: no step, a `nostep` at each try.
import { achievement, planLines, scenario } from "../harness/index.mts";
import { planner } from "../../src/state/planner";

const weight = new Proxy({}, { get: (_o, k) => { if (k === "ore_digger") throw new Error("injected: the Ore Digger's weight"); return undefined; } }) as Record<string, number>;

await scenario(
  {
    planner: { on: { Pia: true }, weight },
    characters: [{ name: "Pia", level: 10, x: 4, y: 1, mining_level: 10 }], // on the bank
    bank: { copper_dagger: 1 },
    achievements: [achievement("chicken_hunt", 5, ["combat_kill", "chicken", 40]), achievement("ore_digger", 3, ["gathering", "iron_ore", 50])],
    limits: { actions: 400, minutes: 60 },
  },
  async (t) => {
    await t.run({ until: () => t.calls("fight", "Pia").length >= 3 });
    const s = planner.value.current.Pia?.step;
    t.eq([s?.target, s?.as], ["ach:chicken_hunt:0", "objective"], `the decision taken without the Ore Digger: ${s?.key}`);
    const d = t.journal("defect");
    t.eq(d.map((r) => [r.who, r.target, r.what]), [["Pia", "ach:ore_digger:0", "ach:ore_digger:0: Error: injected: the Ore Digger's weight"]], "one defect record names the target");
    t.ok(Array.isArray(d[0]?.stack) && /rank \(src\/plan\/planner\/decide\.ts/.test(d[0].stack.join(" ")), `with its stack: ${JSON.stringify(d[0]?.stack?.slice(0, 3))}`);
    t.ok(planLines(t, "Pia").some((l) => l.startsWith("defect: ach:ore_digger:0 threw — Error: injected: the Ore Digger's weight")), "and a raw line");
    t.eq(t.journal("nostep").length, 0, "no nostep");
    // the next decisions (the hunt's next chunks) meet the same throw: within the hour no second record
    await t.run({ until: () => t.journal("step").length >= 2, minutes: 40 });
    t.ok(t.journal("step").length >= 2 && t.journal("defect").length === 1, `${t.journal("step").length} decisions, one defect record`);
  },
);
