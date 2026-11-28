// Task 047 (A.1, A.2), task 047b (A.1): Third's mat:cooked_trout of 11-28 — a craft step of three bagfuls whose call cools down
// 693 s (154 trout a call, 5 s a unit less the altar doll's 10%), the bank holding exactly the step's 462 trout. The service
// restarts in the middle of the second call's cooldown, just after the 5-minute tick counted it. 047b: the call is counted at
// its echo, so after the boot the runner waits the cooldown out (a 499), banks the bagful it finds and makes the third and last
// call: done at 462 of 462 with 462 trout used, no block. On 4fa5579 the step was ended "stalled: its counter still"; on
// ca18220 (047: the call counted after its cooldown, lost at the restart) it ended "no Trout (need 1) … in bag + bank" at 308.
import { achievement, scenario } from "../harness/index.mts";
import { T0 } from "../harness/clock.mts";
import { planner } from "../../src/state/planner";

interface Carry { key: string; target: string }

await scenario(
  {
    planner: { on: { Cook: true } },
    characters: [{ name: "Cook", level: 28, x: 4, y: 1, cooking_level: 30, artifact1_slot: "altar_doll" }], // a bag of 154
    bank: { trout: 462 }, // exactly the step's units
    achievements: [achievement("made_up_trout", 5, ["crafting", "cooked_trout", 462])],
    limits: { actions: 400, minutes: 180 },
  },
  async (t) => {
    if (t.boot === 1) {
      await t.run({ until: () => t.calls("crafting", "Cook").length >= 2 });
      const r = planner.value.current.Cook!;
      t.eq([r.step.target, r.step.work.kind, r.step.units], ["ach:made_up_trout:0", "craft", 462], "a craft step of three bagfuls");
      const [a, b] = t.calls("crafting", "Cook");
      t.eq([a.body, b.body], [{ code: "cooked_trout", quantity: 154 }, { code: "cooked_trout", quantity: 154 }], "a bagful a call");
      const next = t.calls(undefined, "Cook").find((c) => c.t > a.t)!;
      t.ok(next.t - a.t >= 693_000 && next.t - a.t < 700_000, `the call cools down 693 s (${((next.t - a.t) / 1000).toFixed(0)} s to the next action)`);
      // the middle of the second cooldown, just after the 5-minute tick counted it (a look's running time is counted at the next
      // look: what the last look saw before a restart is lost, so restart where it saw the most — 11-28: 5 of 5 min counted)
      await t.run({ until: () => planner.value.current.Cook!.run - planner.value.current.Cook!.movedAt >= 300 });
      const into = (Date.now() - (b.t + T0)) / 1000;
      t.ok(into > 60 && into < 600, `restarted ${into.toFixed(0)} s into the second call's 693 s`);
      return t.restart({ key: r.step.key, target: r.step.target } satisfies Carry);
    }
    const c = t.carried as Carry;
    t.eq(planner.value.current.Cook?.step.key, c.key, "the step re-attached");
    await t.run({ until: () => t.journal("end").length > 0 });
    const end = t.journal("end")[0];
    t.eq([end.key, end.how, end.units], [c.key, "done", 462], "the step ran to its end, done at 462 of 462");
    t.eq([t.calls("crafting", "Cook").length, t.bank("trout"), t.bank("cooked_trout") + t.inv("Cook", "cooked_trout")], [3, 0, 462], "three calls, the 462 trout used, 462 cooked (bank and bag)");
    t.eq(t.journal("block"), [], "no block");
    t.ok(!planner.value.blocked[`${c.target}@Cook`] && !planner.value.strikes[c.target], "the target is not blocked and has no strike");
  },
);
