// Task 048 (A.2): a member stays until the event ends or its demand is covered. Three lizard fighters, 200 bandit lizard kills
// wanted: the members go; mid-trip the achievement is read done, and the next poll ends the trips — the reset and the fight
// go, the way back (tripOf's last item) stays — while the camp is still up.
import { achievement, eventLines, fieldEvent, lizardSet, scenario } from "../harness/index.mts";
import { refreshAchievements } from "../../src/state/planner";

const NAMES = ["Ann", "Ben", "Cat"];
const camp = fieldEvent("bandit_camp", { type: "monster", code: "bandit_lizard" }, 4, 5, 5, 60); // up from 5 to 65 min
const chickens = achievement("made_up_chickens", 2, ["combat_kill", "chicken", 2000]);

await scenario(
  {
    planner: { on: { Ann: true, Ben: true, Cat: true } },
    characters: NAMES.map((name) => ({ name, level: 40, x: 4, y: 1 })),
    bank: lizardSet(3),
    achievements: [chickens, achievement("made_up_lizards", 3, ["combat_kill", "bandit_lizard", 200])],
    limits: { actions: 5000, minutes: 60 },
  },
  async (t) => {
    await t.run({ minutes: 4 });
    t.world.events.push(camp);
    const trip = (n: string) => t.q(n).items.filter((it) => it.id.startsWith("pl:int:event:"));
    await t.run({ until: () => NAMES.some((n) => trip(n).some((it) => it.kind === "fight")) });
    await t.run({ minutes: 3 });
    const went = NAMES.filter((n) => trip(n).some((it) => it.kind === "fight"));
    t.ok(went.length > 0, `members on the trip: ${went.join(", ")}`);
    t.world.achievements = [chickens, { ...achievement("made_up_lizards", 3, ["combat_kill", "bandit_lizard", 200, 200]), completed_at: new Date().toISOString() }];
    await refreshAchievements();
    await t.run({ minutes: 3 });
    // the trip's reset and fight gone; its way back (a reset to the step's set) may still run — task 090: a fighter that fought on its
    // HP in hand heals before its swap (exec.ts recoverFirst)
    const left = NAMES.filter((n) => trip(n).some((it) => it.kind === "fight" || (it.kind === "gear" && it.job?.kind === "fight" && it.job.monster === "bandit_lizard")));
    t.eq(left, [], "no member's trip fights on once its demand is covered");
    t.ok(eventLines(t).some((l) => l.includes("its demand is covered, the trips end")), `the line: ${eventLines(t).at(-1)}`);
    t.ok(t.world.events.some((e) => Date.parse(e.expiration) > Date.now()), "the camp is still up");
  },
);
