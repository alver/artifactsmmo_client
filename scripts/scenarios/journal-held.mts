// S10-03 (C): a purchase held. gold-day's island (task 096): Jo's palm-wood objective asks a 2,000-gold round trip, the day's gold is
// 3,000; after the first trip every decision of the day refuses it (the line of the step taken says so). One `held` record a UTC day
// for it — who, the target, its gold, `by` goldDay, the why — not one a decision; the next day's first refusal writes the next.
import { achievement, scenario } from "../harness/index.mts";
import { T0 } from "../harness/clock.mts";

const MIDNIGHT = T0 + 12 * 3_600_000; // the fake's clock starts at 12:00 UTC
await scenario(
  {
    planner: { on: { Jo: true }, goldDay: 3000 },
    characters: [{ name: "Jo", level: 20, woodcutting_level: 50, x: 4, y: 1, inventory_max_items: 30, gold: 0 }],
    gold: 50_000,
    achievements: [achievement("made_up_palm", 5, ["gathering", "palm_wood", 2000])],
    limits: { actions: 6000, minutes: 1400 },
  },
  async (t) => {
    t.world.yields.set("palm_tree", [{ code: "palm_wood", quantity: 1 }]);
    const refusing = (from: number, to: number) => t.journal("step").filter((r) => /not taken: ach:made_up_palm:0/.test(String(r.why)) && Date.parse(r.t) >= from && Date.parse(r.t) < to);
    const helds = (from: number, to: number) => t.journal("held").filter((r) => Date.parse(r.t) >= from && Date.parse(r.t) < to);
    await t.run({ until: () => Date.now() >= MIDNIGHT - 10 * 60_000 });
    const h1 = helds(0, MIDNIGHT);
    t.ok(refusing(0, MIDNIGHT).length >= 3, `the day's decisions refuse it again and again: ${refusing(0, MIDNIGHT).length}`);
    t.eq(h1.map((r) => [r.who, r.code, r.gold, r.by]), [["Jo", "ach:made_up_palm:0", 2000, "goldDay"]], "one held record for the day");
    t.ok(/the day's gold: 2,000 of 3,000 spent — not taken/.test(String(h1[0]?.why)), `its why: ${h1[0]?.why}`);
    t.ok(h1.every((r) => Date.parse(r.t) <= Date.parse(refusing(0, MIDNIGHT)[0].t) + 1000), "written at the first refusal");
    await t.run({ until: () => refusing(MIDNIGHT, Infinity).length >= 2 });
    t.eq(helds(MIDNIGHT, Infinity).length, 1, `the next day: one more (${refusing(MIDNIGHT, Infinity).length} refusals)`);
  },
);
