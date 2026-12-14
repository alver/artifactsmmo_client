// Task 109: the stage file's `priorities` while the service runs. Pia on the bank (a chicken hunt), Quinn on its fallback, 25 of 50 slots free, the stage
// asking 70 (an expansion due at any free slots), the next expansion 224,000, 344,365 gold banked; the stored config's cap 250,000. The field
// first: the cap 200,000, the floor 0.9, both played — the line names the stored keys not read, the executor's floor is 0.9, nothing is
// bought; setPlannerConfig of the cap is refused with that line, the stored config unchanged. The file changed: the cap 250,000, Quinn left
// off — one `config` record a changed key, Quinn handed back (its queue empty and stopped), the expansion bought by Pia at the next decision.
import { achievement, scenario } from "../harness/index.mts";
import { planner, setPlannerConfig } from "../../src/state/planner";
import { minWinNow } from "../../src/state/exec";
import { setStageText } from "../../src/state/stage";

const CODES = ["birch_wood", "coal", "iron_ore", "spruce_wood", "sunflower", "nettle_leaf", "algae", "shrimp", "gudgeon", "trout", "feather", "cowhide", "wool", "raw_chicken", "raw_beef", "egg", "milk_bucket", "mushroom", "apple", "sap", "shell", "ash_wood", "copper_bar", "copper_ore"];
const stage = (priorities: object): string => JSON.stringify({ stages: [{ name: "s", fighters: 50 }], bank: { slots: 70 }, priorities });

await scenario(
  {
    planner: { on: { Pia: true, Quinn: true }, expansionCap: 250_000 },
    characters: [{ name: "Pia", level: 5, x: 4, y: 1 }, { name: "Quinn", level: 10, x: 4, y: 1 }],
    bank: { ...Object.fromEntries(CODES.map((c) => [c, 5])), copper_dagger: 1 },
    achievements: [achievement("chicken_hunt", 5, ["combat_kill", "chicken", 400])],
    slots: 50, // 25 codes: 25 free
    nextExpansion: 224_000,
    ladder: [448_000],
    gold: 344_365,
    limits: { actions: 800, minutes: 120 },
  },
  async (t) => {
    setStageText(stage({ expansionCap: 200_000, minWin: 0.9, on: ["Pia", "Quinn"] }));
    t.eq(minWinNow(), 0.9, "the executor's floor is the field's");
    await t.run({ until: () => t.calls(undefined, "Quinn").length >= 5, minutes: 15 });
    t.ok(t.devlog().some((l) => l.endsWith("config.risk.minWin 0.75, config.expansionCap 250000, config.on First, Second, Third, Fourth, Fifth, Pia, Quinn not read — the stage's priorities decide")),
      `the read names the stored keys not read: ${t.devlog().filter((l) => l.includes("not read")).join(" | ")}`);
    t.eq(t.calls("bank/buy_expansion").length, 0, "the field's cap 200,000 under the price 224,000: nothing bought");

    setPlannerConfig({ expansionCap: 500_000 });
    t.eq(planner.value.config.expansionCap, 250_000, "setPlannerConfig of a held key refused: the stored cap unchanged");

    setStageText(stage({ expansionCap: 250_000, minWin: 0.9, on: ["Pia"] }));
    const recs = t.journal("config");
    t.eq(recs.filter((r) => r.key === "priorities.expansionCap").map((r) => [r.from, r.to, r.by]), [["200000", "250000", "stage.json"]], "one config record for the cap");
    t.eq(recs.filter((r) => r.key === "priorities.risk.minWin").length, 0, "none for the floor, unchanged");
    t.ok(recs.some((r) => r.who === "Quinn" && r.on === false), "Quinn switched off by the file: a config record");
    await t.run({ until: () => t.calls("bank/buy_expansion").length > 0, minutes: 10 });
    t.ok(t.devlog().some((l) => l.endsWith("config.expansionCap 500000 not read — the stage's priorities decide")), "the refusal's line");
    t.ok(t.devlog().some((l) => l.endsWith("config: priorities.expansionCap 200000 → 250000 (stage.json)")), "the change's raw line");
    t.eq(t.calls("bank/buy_expansion").map((c) => c.who), ["Pia"], "the next decision reads the new cap: the expansion bought by Pia");
    await t.run({ until: () => !t.q("Quinn").running, minutes: 2 });
    const acted = t.calls(undefined, "Quinn").length;
    await t.run({ minutes: 10 });
    t.eq(t.q("Quinn"), { items: [], running: false }, "Quinn handed back: its queue empty and stopped");
    t.eq(t.calls(undefined, "Quinn").length, acted, "and Quinn stands still");
  },
);
