// Task 117 (B): the workers' rule `short` stands ahead of the needs — a check whose World holds an objective near its end (an older
// fixture's achievement the bank ends now, `wholeNow`: Cabinet Maker's planks, the Diamonds) and whose cases test the rules below it
// takes it away: each named worker's `short` targets blocked (`world.blocked`, as a refused step blocks them), one rank at a time,
// until its step is another rule's.
import { rank } from "../src/plan/planner/decide";
import type { World } from "../src/plan/planner/types";

export function shortOff(world: World, names: string[]): World {
  let w = world;
  for (const n of names) for (let i = 0; i < 8; i++) {
    const s = rank(n, w).step;
    if (s.reason?.rule !== "short") break;
    w = { ...w, blocked: { ...w.blocked, [`${s.target}@${n}`]: { until: w.now + 864e5, why: "check: not this check's rule (task 117's short)" } } };
  }
  return w;
}
