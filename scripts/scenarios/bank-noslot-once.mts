// Task 063 (C): a `noslot` end is taken once. Pia (owned, level 1, no role, no achievement) carries a bag full of copper ore (100
// of 100 places) the full bank holds no stack of, and nothing it may craft the ore into is banked: its fallback's gather ends at
// once, "the bank had no slot". On 49bdb38 the same step was decided again and again inside a second — six starts, `flapping`,
// the ceiling, `spinning` (12-01 03:12, Third's 145 fallback:fishing starts in nine minutes). Now the step that ended `noslot` is
// no candidate for Pia for ten minutes (or until the bank's codes or its bag change): within ten minutes of the fake's time each
// of its fallbacks starts once, with one raw line and one `end` record each; no flap, no brake, no block, no strike; past ten
// minutes it is tried again.
import { planLines, scenario } from "../harness/index.mts";
import { planner } from "../../src/state/planner";

const BANK = { ash_wood: 5, sunflower: 5, gudgeon: 5, feather: 5 };

await scenario(
  {
    planner: { on: { Pia: true } },
    characters: [{ name: "Pia", level: 1, x: 4, y: 1, bag: { copper_ore: 100 } }], // on the bank
    bank: BANK,
    slots: Object.keys(BANK).length, // full
    limits: { actions: 400, minutes: 60 },
  },
  async (t) => {
    const starts = (target: string): number => planLines(t, "Pia").filter((l) => new RegExp(`^${target}@Pia#\\d+ \\(`).test(l)).length;
    await t.run({ until: () => planLines(t, "Pia").some((l) => l.includes("ended with no unit")) });
    const t0 = Date.now();
    await t.run({ minutes: 9 });
    const lines = planLines(t, "Pia");
    const keys = lines.filter((l) => /^fallback:[a-z]+@Pia#\d+ \(/.test(l)).map((l) => l.split(" ")[0]);
    const targets = [...new Set(keys.map((k) => k.split("@")[0]))];
    t.ok(targets.length > 0 && targets.every((x) => starts(x) === 1), `within ten minutes each fallback started once: ${keys.join(", ")}`);
    t.eq(lines.filter((l) => l.includes("ended with no unit")).length, keys.length, "one raw line an end");
    t.eq(t.journal().filter((r) => r.k === "end" && r.how === "noslot").length, keys.length, "one end record each, `noslot`");
    t.ok(!lines.some((l) => /flapping|spinning|^blocked/.test(l)), `no flap, no brake, no ceiling, no block: ${lines.filter((l) => /flapping|spinning|^blocked/.test(l)).join(" | ")}`);
    t.eq(Object.values(planner.value.strikes).filter((n) => n > 0).length, 0, "no strike");
    t.ok(t.calls("gathering", "Pia").length === 0, "nothing gathered: the bag has no room");
    await t.run({ until: () => starts("fallback:mining") >= 2, minutes: 5 });
    t.ok(starts("fallback:mining") === 2 && Date.now() - t0 >= 9 * 60_000, `past ten minutes it is tried again (${Math.round((Date.now() - t0) / 60_000)} min)`);
  },
);
