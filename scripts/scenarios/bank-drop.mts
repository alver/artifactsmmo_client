// Task 101: the stage's `drop` list replaces Alex's marks. The stage drops Copper Ore, Cowhide and the Elderwood Staff; the bank holds
// Copper Ore ×5,526 (the Gemstone Merchant pays 1 a unit, and it is up), Cowhide ×215 (no buyer), two Elderwood Staffs (Pia, a worker,
// recycles them at weaponcrafting 30; what comes back the bank holds a stack of) and 40 Wool; Alex's marks (config.letGo) hold Wool and
// Copper Ore. Pia recycles the staffs (one recycle), then deletes the ore and the hides a bagful at a time (a `delete` record a call): at the
// end none of the three, nothing sold, three slots more; the Wool stays (the marks are not read — a line says so). On d9ccbcb (100)
// the drop is not read: the marked Copper Ore goes to the Gemstone Merchant, the marked Wool is deleted, the rest stays.
import { merchantEvent, planLines, scenario } from "../harness/index.mts";
import { setStageText } from "../../src/state/stage";

const STAGE = JSON.stringify({ stages: [{ name: "s", fighters: 50 }], drop: ["copper_ore", "cowhide", "elderwood_staff"] });
const BACK = { dead_wood_plank: 1, lizard_skin: 1, cyclops_eye: 1, red_cloth: 1, skeleton_skull: 1 }; // the staff's recipe: held, no new slot
await scenario(
  {
    // a worker of the woodcutting lane: no fighter's road asks the hides (a need that asks a code keeps it: check-drop), and her
    // fallback gathers no ore the list deletes
    planner: { on: { Pia: true }, letGo: ["wool", "copper_ore"], roles: { Pia: { role: "worker", gather: ["woodcutting"] } } },
    characters: [{ name: "Pia", level: 30, x: 4, y: 1, weaponcrafting_level: 30, bag_slot: "backpack" }], // on the bank; a bag worn: no Satchel asks the hides
    bank: { copper_ore: 5526, cowhide: 215, elderwood_staff: 2, wool: 40, ...BACK },
    gold: 50_000,
    events: [merchantEvent("gemstone_merchant", 6, -1, 240)],
    setup: () => setStageText(STAGE),
    limits: { actions: 400, minutes: 180 },
  },
  async (t) => {
    const gone = (): boolean => ["copper_ore", "cowhide", "elderwood_staff"].every((c) => t.bank(c) + t.inv("Pia", c) === 0);
    const codes0 = t.world.bank.size;
    setStageText(STAGE); // a read of the stage, as on a change of the file (the harness stores the marks after setup's read; live they come first)
    await t.run({ until: gone, minutes: 170 });
    await t.run({ minutes: 1 });
    const dels = t.calls("delete", "Pia"), recs = t.journal("delete");
    t.ok(gone(), `none of the three left: ore ${t.bank("copper_ore")}, hides ${t.bank("cowhide")}, staffs ${t.bank("elderwood_staff")}`);
    t.eq(recs.length, dels.length, "a delete record a call");
    t.eq(dels.reduce((s, c) => s + (c.body as { quantity: number }).quantity, 0), 5526 + 215, "every unit deleted");
    t.eq(t.calls("recycling", "Pia").map((c) => c.body), [{ code: "elderwood_staff", quantity: 2 }], "one recycle");
    t.eq(t.calls("npc/sell").length, 0, "nothing sold");
    t.eq(codes0 - t.world.bank.size, 3, "three slots more");
    t.eq(t.bank("wool"), 40, "the marked Wool stays");
    t.ok(t.devlog().some((l) => l.includes("config.letGo: 2 codes not read — the stage's drop decides")), "the marks are not read: the line");
    const plan = planLines(t, "Pia");
    t.ok(plan.some((l) => l.startsWith("tidy:elderwood_staff@Pia#1") && l.includes("Elderwood Staff ×2 (drop) recycled")), `the recycle: ${plan.find((l) => l.startsWith("tidy:"))}`);
    t.ok(plan.some((l) => l.startsWith("delete:copper_ore@Pia#1") && l.includes("Copper Ore ×5526 (drop) and Cowhide ×215 (drop) deleted")), `the delete: ${plan.find((l) => l.startsWith("delete:"))}`);
  },
);
