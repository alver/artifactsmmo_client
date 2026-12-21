// Task 120 (B.2, B.3): the decision throws outside any one target — 12-21 07:32–12:38 UTC every decision threw "Maximum call
// stack size exceeded" and no hero acted for three hours. Here the stored config's deadline throws when it is read (injected:
// its toString), so every decision throws before any target is scored. Pia (no role, mining 10) takes the fallback's gather,
// Ben (a fighter, a chicken monsters task held) its monsters task: each step's why "fallback after a defect: injected: …", one
// `defect` record a hero (target "the decision") with its stack; no `nostep`. A timer that reads the deadline too throws inside
// its own catch: a `server` record "timer …" once an hour, and the rest of the heartbeat and the minute run (the status is
// written every minute). On d9ab650: no step for either, a `nostep` each decision.
import { planLines, scenario } from "../harness/index.mts";
import { planner, setPlannerConfig } from "../../src/state/planner";

const deadline = { toString: (): string => { throw new Error("injected: the deadline"); } } as unknown as string;

await scenario(
  {
    planner: { on: { Pia: true, Ben: true }, roles: { Ben: { role: "fighter" } } },
    characters: [
      { name: "Pia", level: 10, x: 4, y: 1, mining_level: 10 }, // on the bank
      { name: "Ben", level: 20, x: 4, y: 1, weapon_slot: "copper_dagger", task: "chicken", task_type: "monsters", task_progress: 0, task_total: 60 },
    ],
    setup: () => setPlannerConfig({ deadline }),
    limits: { actions: 400, minutes: 30 },
  },
  async (t) => {
    await t.run({ until: () => t.calls("gathering", "Pia").length >= 2 && t.calls("fight", "Ben").length >= 2, minutes: 20 });
    const pia = planner.value.current.Pia?.step, ben = planner.value.current.Ben?.step;
    t.eq([pia?.as, pia?.target, pia?.reason?.rule], ["fallback", "fallback:mining", "fallback"], "Pia: the fallback's gather");
    t.eq([ben?.target, ben?.work.kind, ben?.reason?.rule], ["src:tasks_coin", "kill", "fallback"], "Ben: its monsters task's kills");
    for (const s of [pia, ben]) t.ok(!!s?.why.startsWith("fallback after a defect: injected: the deadline; "), `the why says so: ${s?.why.slice(0, 90)}`);
    t.ok(t.calls("gathering", "Pia").length >= 2 && t.calls("fight", "Ben").length >= 2, "both act");
    const d = t.journal("defect");
    t.eq(d.map((r) => [r.who, r.target]).sort(), [["Ben", "the decision"], ["Pia", "the decision"]], "one defect record a hero");
    t.ok(d.every((r) => Array.isArray(r.stack) && r.stack.length > 3 && /src\/plan\/planner\//.test(r.stack.join(" "))), `each with its stack: ${JSON.stringify(d[0]?.stack?.slice(0, 3))}`);
    t.eq(t.journal("nostep").length, 0, "no nostep");
    t.ok(planLines(t, "Pia").some((l) => l.startsWith("defect: the decision threw — Error: injected: the deadline")), "the raw line");
    await t.run({ minutes: 12 }); // two heartbeats, twelve minutes
    t.ok(!!planner.value.current.Pia && !planner.value.current.Pia.over && t.calls("gathering", "Pia").length > 10, "Pia gathers on");
    // B.3: the timers that read the deadline catch their own throw — a line an hour; the minute's status is written all along
    const timers = t.journal("server").filter((r) => String(r.what).startsWith("timer "));
    t.ok(timers.every((r) => Array.isArray(r.stack)) && new Set(timers.map((r) => r.what)).size === timers.length, `a timer's record once an hour, with its stack: ${timers.map((r) => r.what).join(", ") || "none"}`);
    t.eq(t.journal("server").filter((r) => !String(r.what).startsWith("timer ")).length, 0, "nothing uncaught");
  },
);
