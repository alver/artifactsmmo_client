// Task 096 (A, B): a day's gold on the fake. Jo (woodcutting 50, a 30-item bag, no role) has one open objective, palm wood, which
// grows only on Sandwhisper Isle (1,000 gold each way); the bank holds 50,000 gold and config.goldDay is 3,000. The first bag
// is taken (its round trip's 2,000 fits the day): the way in paid, the way back's 1,000 in Jo's pocket. The next bag's round
// trip does not fit what is left (3,000 less the fare paid and the way back held): it is refused and the line of the step taken
// says so, once in the journal (`goldday`); Jo sails home on the fare it holds and works on where no gold is asked — its
// fallback, which pays no fare (B). The day's fares stay 2,000 of the 3,000. The first decision after 00:00 UTC takes the palms
// again. On 833fa9e Jo takes a bag after a bag, a fare each way. npm run check -- gold-day
import { achievement, scenario } from "../harness/index.mts";
import { T0 } from "../harness/clock.mts";
import { marketState } from "../../src/state/market";

const MIDNIGHT = T0 + 12 * 3_600_000; // the fake's clock starts at 12:00 UTC
await scenario(
  {
    planner: { on: { Jo: true }, goldDay: 3000 },
    characters: [{ name: "Jo", level: 20, woodcutting_level: 50, x: 4, y: 1, inventory_max_items: 30, gold: 0 }],
    gold: 50_000,
    achievements: [achievement("made_up_palm", 5, ["gathering", "palm_wood", 2000])],
    limits: { actions: 6000, minutes: 900 },
  },
  async (t) => {
    t.world.yields.set("palm_tree", [{ code: "palm_wood", quantity: 1 }]);
    const fares = (from: number, to: number): number => t.journal("spend").filter((r) => r.what === "fare" && Date.parse(r.t) >= from && Date.parse(r.t) < to).reduce((s, r) => s + r.q, 0);
    const steps = (from: number, to: number) => t.journal("step").filter((r) => r.who === "Jo" && Date.parse(r.t) >= from && Date.parse(r.t) < to);
    await t.run({ until: () => Date.now() >= MIDNIGHT - 10 * 60_000 });
    const day1 = steps(0, MIDNIGHT);
    t.eq(String(day1[0]?.target), "ach:made_up_palm:0", "the first step is the island's bag: its 2,000 fit the day's 3,000");
    t.eq(fares(0, MIDNIGHT), 2000, "the day's fares: the way in and the way back of one trip, no more");
    const said = day1.find((s) => /the day's gold: /.test(String(s.why)));
    t.ok(!!said && /the day's gold: 2,000 of 3,000 spent — not taken: ach:made_up_palm:0 \(2,000 gold\)/.test(String(said.why)), `the step taken in its place says why: ${String(said?.why).slice(-110)}`);
    t.ok(day1.length >= 3 && day1.slice(1).every((s) => String(s.target).startsWith("fallback:") && !s.wd?.gold), `free work goes on, no gold on any later step: ${day1.slice(1, 5).map((s) => s.target).join(", ")} … (${day1.length} steps)`);
    const reached = t.journal("goldday");
    t.eq([reached.length, reached[0]?.cap, /ach:made_up_palm:0 \(2,000 gold\)/.test(String(reached[0]?.first))], [1, 3000, true], "one `goldday` record: the ceiling, the first candidate refused");
    t.eq([marketState.value.gold?.own, marketState.value.gold?.by.fare, marketState.value.gold?.raid], [2000, 2000, 0], "the synced day's gold: 2,000 of fares, nothing of a raid");
    // across 00:00 UTC: the sum starts from none and the first gold step is taken
    await t.run({ until: () => steps(MIDNIGHT, Infinity).some((s) => s.target === "ach:made_up_palm:0") && fares(MIDNIGHT, Infinity) >= 1000 });
    t.eq(String(steps(MIDNIGHT, Infinity)[0]?.target), "ach:made_up_palm:0", "the first decision after 00:00 UTC takes the palms");
    t.ok(fares(MIDNIGHT, Infinity) <= 3000 && t.journal("goldday").filter((r) => Date.parse(r.t) < MIDNIGHT).length === 1, `the new day's fares so far: ${fares(MIDNIGHT, Infinity)}`);
    t.ok(!t.q("Jo").items.some((it) => it.error), "nothing paused");
  },
);
