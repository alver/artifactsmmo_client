// Task 063 (D2): a training that waits for the fleet's material is not blocked. Pia (owned, weaponcrafting 20) runs the train
// step of five Battlestaffs from the bank only while the bank holds none of their materials — they went between the decision and
// the craft. The train item ends ("… — the fleet supplies it", train-bank-only) and the step with no unit: on 49bdb38 that wrote
// "blocked lvl:weaponcrafting:21 6 h — ended empty: …" and a strike (12-01 05:54, Third's Snakeskin Legs Armor; a third strike
// ends the craft for everyone until midnight). Now no block and no strike; and a block of this kind standing at boot (Bob's) is
// dropped, with its strikes, named in the raw log.
import { planLines, scenario } from "../harness/index.mts";
import { planner } from "../../src/state/planner";
import { insertItem } from "../../src/state/queue";
import type { Step } from "../../src/plan/planner/types";

const H = 3_600_000;
const KEY = "lvl:weaponcrafting:21@Pia#1";
const WAIT = "ended empty: Train Weaponcrafting: Snakeskin Legs Armor ×24 — Snakeskin: none in the bank, and Bob cannot get it itself — the fleet supplies it";

await scenario(
  {
    characters: [{ name: "Pia", level: 28, x: 4, y: 1, weaponcrafting_level: 20 }, { name: "Bob", level: 10, x: 4, y: 1 }], // nobody on yet
    bank: { cooked_trout: 200, copper_dagger: 1 }, // none of a Battlestaff's materials: they went
    limits: { actions: 200, minutes: 30 },
  },
  async (t) => {
    if (t.boot === 1) {
      const now = Date.now();
      const step: Step = {
        key: KEY, target: "lvl:weaponcrafting:21", character: "Pia", as: "level", work: { kind: "train", lane: "weaponcrafting", code: "battlestaff", runs: 5, bank: true },
        units: 5, hours: 0.1, score: 0, why: "a batch from the bank",
      };
      planner.value = {
        ...planner.value,
        config: { ...planner.value.config, on: { Pia: true } },
        current: { Pia: { step, startedAt: now, n: 1, run: 0, progress: 0, movedAt: 0, units: 0 } },
        blocked: { "lvl:gearcrafting:36@Bob": { until: now + 5 * H, why: WAIT }, "lvl:gearcrafting:30@Bob": { until: now + 5 * H, why: "ended empty" } },
        strikes: { "lvl:gearcrafting:36": 2, "lvl:gearcrafting:30": 1 },
      };
      insertItem("Pia", { id: `pl:${KEY}:0`, kind: "train", skill: "weaponcrafting", toLevel: 0, levels: 1, gear: true, code: "battlestaff", runs: 5, done: 0, bank: true }, 0);
      return t.restart();
    }
    t.eq(Object.keys(planner.value.blocked), ["lvl:gearcrafting:30@Bob"], "the fleet's wait standing at boot dropped; another empty end stays");
    t.eq(planner.value.strikes["lvl:gearcrafting:36"], 0, "its strikes with it");
    await t.run({ until: () => planLines(t, "Pia").some((l) => l.startsWith(`${KEY} ended`)), minutes: 10 });
    await t.run({ minutes: 1 });
    const lines = planLines(t, "Pia");
    t.ok(lines.some((l) => l.startsWith(`${KEY} ended with no unit`) && l.includes("the fleet supplies it") && l.endsWith("not blocked")), `one line says so: ${lines.filter((l) => l.startsWith(KEY)).join(" | ")}`);
    t.ok(!lines.some((l) => l.startsWith("blocked lvl:weaponcrafting:21")), "no block");
    t.eq([planner.value.blocked["lvl:weaponcrafting:21@Pia"], planner.value.strikes["lvl:weaponcrafting:21"] ?? 0], [undefined, 0], "no block, no strike");
    t.eq(t.journal("end").filter((r) => r.key === KEY).map((r) => r.how), ["empty"], "its end record: empty");
    t.ok(t.devlog().some((l) => l.includes("plan: block of lvl:gearcrafting:36@Bob dropped at boot")), "the dropped block named in the raw log");
  },
);
