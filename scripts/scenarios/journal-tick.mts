// S10-03 (A): the meter across a restart. Pia's 40-kill chicken step: its first eight fights last 150 turns (300 s each), the rest the
// fake's own. Every 15 minutes of the step a `tick` writes its meter so far: two in the first run (at 15 and 30 min). The engine is
// killed at minute 35 (harness restart(): mid-action, nothing unwound); the second run re-attaches the step, writes its own tick 15
// min after its boot, and the end is `partial`, its meter only this run's. The reader (scripts/journal-read.mts withTicks) adds the
// first run's last tick: the sum's fights are the step's 40 within one action, its seconds the step's wall less what came after that
// tick (one fight at most).
import { achievement, scenario } from "../harness/index.mts";
import { planner } from "../../src/state/planner";
import { withTicks } from "../journal-read.mts";
import type { Rec } from "../harness/index.mts";

interface Carry { key: string; ticks: Rec[]; fights: number; start: number; run: string }
const MIN = 60_000;
await scenario(
  {
    planner: { on: { Pia: true } },
    characters: [{ name: "Pia", level: 10, x: 4, y: 1 }],
    bank: { copper_dagger: 1 },
    achievements: [achievement("chicken_hunt", 5, ["combat_kill", "chicken", 40])],
    limits: { actions: 400, minutes: 180 },
  },
  async (t) => {
    if (t.boot === 1) {
      t.world.forceFight("Pia", ...Array.from({ length: 8 }, () => ({ result: "win" as const, turns: 150 })));
      await t.run({ until: () => !!t.journal("step")[0] });
      const step = t.journal("step")[0], start = Date.parse(step.t);
      await t.run({ until: () => Date.now() >= start + 35 * MIN });
      const ticks = t.journal("tick").filter((r) => r.key === `pl:${step.key}`);
      t.eq(ticks.length, 2, `two ticks in 35 minutes: ${ticks.map((r) => `${Math.round((Date.parse(r.t) - start) / MIN)} min, ${r.m.n.fight} fights`).join("; ")}`);
      t.ok(ticks.every((r, i) => Math.abs(Date.parse(r.t) - start - 15 * (i + 1) * MIN) <= MIN), "at 15 and 30 minutes of the step");
      return t.restart({ key: step.key, ticks, fights: t.calls("fight", "Pia").length, start, run: step.run } satisfies Carry);
    }
    const c = t.carried as Carry;
    await t.run({ until: () => t.journal("end").some((e) => e.key === c.key) });
    const end = t.journal("end").find((e) => e.key === c.key)!;
    t.ok(end.partial === true && end.units === 40, `the end is partial, the step's 40 kills: ${JSON.stringify({ ...end, m: undefined })}`);
    const whole = withTicks([...c.ticks, ...t.journal()]).find((r) => r.k === "end" && r.key === c.key)!;
    const fights = c.fights + t.calls("fight", "Pia").length; // the fake's calls of the step, both runs
    t.eq(whole.ticks, 1, "the reader adds one tick: the first run's last");
    t.ok(whole.m.n.fight >= 39 && whole.m.n.fight <= 40 && end.m.n.fight < 40, `the sum's fights: ${whole.m.n.fight} (the tick's ${c.ticks[1].m.n.fight} + the end's ${end.m.n.fight}) of the step's ${fights}`);
    t.ok(end.wall - whole.m.s >= 0 && end.wall - whole.m.s <= 300 + 70, `the sum's seconds ${whole.m.s} of the wall's ${end.wall}: short of it by what came after the tick (${Math.round(end.wall - whole.m.s)} s)`);
    t.ok(planner.value.current.Pia?.step.key !== c.key, "the next step runs");
  },
);
