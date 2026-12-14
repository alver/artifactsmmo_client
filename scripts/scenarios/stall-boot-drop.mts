// Task 047 (B): what is already blocked. A block that stands at boot with a why that begins "stalled: its counter still" on a
// target whose work is a craft — Third's mat:cooked_trout of 11-28, two strikes, one more ends the cooking for the fleet until
// midnight — is dropped, named in the raw log, and its target's strikes set to 0; so is the "three times running" block a
// gear piece's stall wrote for everyone. A level step's stall, a kill step's stall, a fight's block and a craft's block that has
// run out by the boot (its strikes too) stay as they are. Task 052: a brake block the floor would not write now (won 49 of 52)
// is dropped too; one below the floor (won 2 of 6) stays. Task 110 (A.2): a gate's block written before a short stack ended an item dry
// (the gate's why alone, a potion in its set: 12-14's Sea Marauder) is dropped; one "with its take whole" and one with no potion stay.
import { scenario } from "../harness/index.mts";
import { planner } from "../../src/state/planner";

const H = 3_600_000;
const STALL = "stalled: its counter still for 20 min of running (63 min in all)";

await scenario(
  {
    characters: [{ name: "Pia", level: 10, x: 4, y: 1 }, { name: "Bob", level: 10, x: 4, y: 1 }], // nobody on: nothing decides
    limits: { actions: 50, minutes: 10 },
  },
  async (t) => {
    if (t.boot === 1) {
      const now = Date.now();
      planner.value = {
        ...planner.value,
        blocked: {
          "mat:cooked_trout@Pia": { until: now + 5 * H, why: STALL },
          "gear:copper_dagger@Pia": { until: now + 2 * H, why: `${STALL} (three times running)`, levels: {} },
          "gear:copper_dagger@Bob": { until: now + 2 * H, why: `${STALL} (three times running)`, levels: {} },
          "lvl:cooking:25@Pia": { until: now + 5 * H, why: "stalled: no XP, kill, gather or craft of its own for 61 min of running (61 min in all)" },
          "src:feather@Pia": { until: now + 5 * H, why: STALL },
          "kill:chicken@Pia": { until: now + 20 * H, why: "forecast 75%, won 0 of 3" },
          "kill:goblin_guard@Bob": { until: now + 20 * H, why: "forecast 76%, won 2 of 6" },
          "kill:cursed_tree@Bob": { until: now + 20 * H, why: "forecast 99%, won 49 of 52" },
          "mat:copper_bar@Pia": { until: now - 60_000, why: STALL },
          "kill:sea_marauder@Bob": { until: now + 20 * H, why: "forecast 0% at the gate vs Sea Marauder, below the floor 75%", set: "bloodblade,greater_health_potion,mithril_helm", level: 10 },
          "kill:wolf@Pia": { until: now + 20 * H, why: "forecast 40% at the gate with its take whole vs Wolf, below the floor 75%", set: "copper_dagger,small_health_potion", level: 10 },
          "kill:cow@Pia": { until: now + 20 * H, why: "forecast 60% at the gate vs Cow, below the floor 75%", set: "copper_dagger", level: 10 },
        },
        strikes: { "mat:cooked_trout": 2, "lvl:cooking:25": 1, "src:feather": 1, "mat:copper_bar": 2 },
      };
      return t.restart();
    }
    t.eq(Object.keys(planner.value.blocked).sort(), ["kill:chicken@Pia", "kill:cow@Pia", "kill:goblin_guard@Bob", "kill:wolf@Pia", "lvl:cooking:25@Pia", "mat:copper_bar@Pia", "src:feather@Pia"], "the crafts' stall blocks dropped, the others kept; task 052: the brake's block above the floor (49 of 52) dropped, 2 of 6 kept; task 110: the short stack's gate block dropped, the take-whole and the potionless kept");
    t.eq(planner.value.strikes, { "mat:cooked_trout": 0, "lvl:cooking:25": 1, "src:feather": 1, "mat:copper_bar": 2, "gear:copper_dagger": 0 }, "the strikes go with the block; a block run out keeps its strikes");
    await t.run({ minutes: 1 }); // the dev log flushes
    const lines = t.devlog().filter((l) => l.includes("dropped at boot"));
    t.eq(lines.map((l) => l.split("plan: block of ")[1]?.split(" ")[0]).sort(), ["gear:copper_dagger@Bob", "gear:copper_dagger@Pia", "kill:cursed_tree@Bob", "kill:sea_marauder@Bob", "mat:cooked_trout@Pia"], "each named in the raw log");
    t.ok(lines.some((l) => l.includes("plan: block of kill:sea_marauder@Bob dropped at boot — a short stack, no verdict on the monster (forecast 0% at the gate vs Sea Marauder, below the floor 75%)")), "the short stack's line");
  },
);
