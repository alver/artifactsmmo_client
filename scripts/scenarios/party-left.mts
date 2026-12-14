// Task 108 (A): a party's break that is no verdict blocks no boss. Four trios, owned by the planner, each running a farm step at
// the lich (seeded as the planner begins one: its Running and its items, re-attached at the second boot), the journal's three
// breaks replayed beside the two that still block:
//   A — the raid's window (12-13 20:53): the leader's step is dropped by the planner (here its hand-back: the raid's pull's path,
//       endRecord's why) after the first fight: A2 and A3 end "A1 left the party — handed back", no `kill:` block, no 6 h block;
//   B — the stall on Second's offering (12-14 01:16): B2 is inside a long offering interrupt when the step begins — the leader's
//       stall clock stands still, and after 10 min the step ends for all "B2 left the party — inside its offerings for 10 min",
//       no block of any kind (on 92cd44b: the 20-min stall, `party:lich@B1` 6 h and `kill:lich` ×3 for 24 h);
//   C — the empty end at the cloak (12-14 05:10): C1 cannot come (its way in short: here the lich's key, there the cloak) — its
//       item is skipped, its step ends empty with no 6 h block, C2 and C3 end "C1 left the party — its step ended (empty: …)";
//   D — the gate under the floor still blocks: three weak members, `kill:lich` for each for 24 h (the brake: party-brake).
import { scenario } from "../harness/index.mts";
import { planner, setPlannerConfig } from "../../src/state/planner";
import { characters } from "../../src/state/store";
import { insertItem, queues } from "../../src/state/queue";
import { itemsOf } from "../../src/plan/planner/compile";
import type { PartyStep, Step } from "../../src/plan/planner/types";

const TRIOS = ["A", "B", "C", "D"].map((t) => [1, 2, 3].map((i) => `${t}${i}`));
const ALL = TRIOS.flat();
const strong = { level: 40, max_hp: 4_000, hp: 4_000, attack_fire: 300, dmg: 50, res_fire: 40, res_earth: 40, x: 4, y: 1 }; // on the bank
const weak = { level: 10, x: 4, y: 1 };
const on = (off: string[] = []): Record<string, boolean> => Object.fromEntries(ALL.map((n) => [n, !off.includes(n)]));
/** Its seeded party step is over (a new step began, or none could be decided). */
const over = (n: string): boolean => { const r = planner.value.current[n]; return !r || !!r.over || r.step.key !== `party:lich@${n}#1`; };

await scenario(
  {
    characters: ALL.map((name) => ({ name, ...(name.startsWith("D") ? weak : strong) })),
    bank: { lich_tomb_key: 40, cooked_trout: 200 },
    limits: { actions: 3_000, minutes: 60 },
    bounces: true, // C2 and C3 bank the key their reset took: C1's leaving ends the step before they use it
  },
  async (t) => {
    if (t.boot === 1) {
      const now = Date.now(), current: typeof planner.value.current = {};
      for (const names of TRIOS) {
        const lead = names[0], take = (n: string): Record<string, number> => (n === "C1" ? {} : { lich_tomb_key: 1 }); // C1: its way in short
        const party: PartyStep = { key: `party:lich@${lead}#1`, boss: "lich", leader: lead, avg: 40, p: 0.99, turns: 67, farm: true, members: names.map((n) => ({ name: n, wear: {}, withdraw: take(n) })) };
        for (const n of names) {
          const step: Step = { key: `party:lich@${n}#1`, target: "party:lich", character: n, as: "objective", work: { kind: "kill", monster: "lich" }, units: 3, hours: 0.5, score: 0, why: "the farm", withdraw: take(n), party };
          const items = itemsOf(step, characters.value[n]!);
          current[n] = { step, startedAt: now, n: items.length, run: 0, progress: 0, movedAt: 0, units: 0 };
          // B2: inside a long interrupt of the day's offerings (here 300 chicken fights) when the step begins
          if (n === "B2") insertItem(n, { id: "pl:int:offering:2026-01-15:0", kind: "fight", monster: "chicken", times: 300, done: 0 }, 0);
          for (const it of items) insertItem(n, it, queues.value[n]?.items.length ?? 0);
        }
      }
      planner.value = { ...planner.value, config: { ...planner.value.config, on: on() }, current };
      return t.restart();
    }
    t.world.forceFight("A1", { result: "win", turns: 67, hpLost: 300 });
    const kill = (n: string): string | undefined => planner.value.blocked[`kill:lich@${n}`]?.why;
    const six = (n: string): string | undefined => planner.value.blocked[`party:lich@${n}`]?.why;
    // A: after the leader's first fight its step is dropped (the planner hands it back)
    await t.run({ until: () => t.calls("fight", "A1").length >= 1 });
    setPlannerConfig({ on: on(["A1"]) });
    await t.run({ until: () => ["A2", "A3", "B1", "B3", "C1", "C2", "C3", "D1", "D2", "D3"].every(over), minutes: 30 });
    await t.run({ minutes: 1 }); // the dev log flushes
    // each member's `end` record keeps the party's why (an empty end's too)
    const endOf = (n: string): string => String((t.journal("end") as unknown as { who: string; key: string; why?: string }[]).find((r) => r.who === n && r.key === `party:lich@${n}#1`)?.why ?? "");
    t.ok(["A2", "A3"].every((n) => /^A1 left the party — handed back$/.test(endOf(n))), `A: the step ends for all with the member's why: ${endOf("A2")}`);
    t.ok(["B1", "B3"].every((n) => /B2 left the party — inside its offerings for 10 min$/.test(endOf(n))), `B: the wait for a member inside its offerings ends at 10 min: ${endOf("B1")}`);
    t.ok(["C2", "C3"].every((n) => /C1 left the party — its step ended \(empty: ended empty: .* is not reachable from /.test(endOf(n))), `C: a member that could not come: ${endOf("C2").slice(0, 200)}`);
    t.eq(["A", "B", "C"].flatMap((x) => [1, 2, 3].map((i) => `${x}${i}`)).flatMap((n) => [kill(n), six(n)].filter(Boolean).map((w) => `${n}: ${w}`)), [], "A, B, C: no `kill:` block, no 6 h block of the party");
    t.eq(planner.value.strikes["party:lich"] ?? 0, 0, "no strike");
    t.ok(/is not reachable from/.test(endOf("C1")), `C1's own end names what held it: ${endOf("C1").slice(0, 160)}`);
    const d = ["D1", "D2", "D3"].map((n) => planner.value.blocked[`kill:lich@${n}`]);
    t.ok(d.every((b) => !!b && /^forecast \d+% at the gate, below the floor \d+%$/.test(b.why) && b.until - Date.now() > 23 * 3_600_000), `D: the gate under the floor blocks the lich for each, 24 h: ${d.map((b) => b?.why).join(" | ")}`);
  },
);
