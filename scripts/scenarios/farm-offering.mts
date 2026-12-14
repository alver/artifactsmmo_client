// Task 108 (B): a member inside an interrupt is waited for, its time not the step's. Ann leads Ben and Cy at the lich (the farm's
// step, owned by the planner: seeded as it begins one, re-attached at the second boot) while the day's offerings hold Ben and Cy —
// interrupts of different lengths (here 40 and 80 chicken fights, about 4 and 8 min). Ann and the others wait at the boss; the
// leader's stall clock stands while a member it waits for is inside its interrupt (its `end` record's `ran` leaves the wait out);
// no stall, no block; the party fights its three wins once Cy is back, and every step ends done.
import { scenario } from "../harness/index.mts";
import { planner } from "../../src/state/planner";
import { characters } from "../../src/state/store";
import { insertItem, queues } from "../../src/state/queue";
import { itemsOf } from "../../src/plan/planner/compile";
import type { PartyStep, Step } from "../../src/plan/planner/types";

const NAMES = ["Ann", "Ben", "Cy"];
const LONG: Record<string, number> = { Ben: 40, Cy: 80 }; // the offerings' fights
const strong = { level: 40, max_hp: 4_000, hp: 4_000, attack_fire: 300, dmg: 50, res_fire: 40, res_earth: 40, x: 4, y: 1 }; // on the bank

await scenario(
  {
    characters: NAMES.map((name) => ({ name, ...strong })),
    bank: { lich_tomb_key: 10, cooked_trout: 50 },
    limits: { actions: 800, minutes: 60 },
  },
  async (t) => {
    if (t.boot === 1) {
      const now = Date.now(), current: typeof planner.value.current = {};
      const party: PartyStep = { key: "party:lich@Ann#1", boss: "lich", leader: "Ann", avg: 40, p: 0.99, turns: 67, farm: true, members: NAMES.map((n) => ({ name: n, wear: {}, withdraw: { lich_tomb_key: 1 } })) };
      for (const n of NAMES) {
        const step: Step = { key: `party:lich@${n}#1`, target: "party:lich", character: n, as: "objective", work: { kind: "kill", monster: "lich" }, units: 3, hours: 0.5, score: 0, why: "the farm", withdraw: { lich_tomb_key: 1 }, party };
        const items = itemsOf(step, characters.value[n]!);
        current[n] = { step, startedAt: now, n: items.length, run: 0, progress: 0, movedAt: 0, units: 0 };
        if (LONG[n]) insertItem(n, { id: "pl:int:offering:2026-01-15:0", kind: "fight", monster: "chicken", times: LONG[n], done: 0 }, 0);
        for (const it of items) insertItem(n, it, queues.value[n]?.items.length ?? 0);
      }
      planner.value = { ...planner.value, config: { ...planner.value.config, on: Object.fromEntries(NAMES.map((n) => [n, true])) }, current };
      return t.restart();
    }
    t.world.forceFight("Ann", ...Array.from({ length: 3 }, () => ({ result: "win" as const, turns: 67, hpLost: 300 })));
    const over = (n: string): boolean => { const r = planner.value.current[n]; return !r || !!r.over || r.step.key !== `party:lich@${n}#1`; };
    await t.run({ until: () => NAMES.every(over), minutes: 50 });
    const ends = t.journal("end") as unknown as { who: string; key: string; how: string; units: number; wall: number; ran: number }[];
    const mine = NAMES.map((n) => ends.find((r) => r.who === n && r.key === `party:lich@${n}#1`));
    const ints = (t.journal("int-end") as unknown as { who: string; cls: string; s: number }[]).filter((r) => r.cls === "offering" && LONG[r.who]);
    t.eq(ints.map((r) => r.who).sort(), ["Ben", "Cy"], "both offerings ran to their end");
    t.ok(ints.every((r) => r.s < 600) && Math.max(...ints.map((r) => r.s)) - Math.min(...ints.map((r) => r.s)) > 120, `of different lengths, both under 10 min: ${ints.map((r) => `${r.who} ${r.s} s`).join(", ")}`);
    t.eq(mine.map((r) => [r?.how, r?.units]), [["done", 3], ["done", 3], ["done", 3]], "every step ends done, its three wins made");
    const fights = t.calls("fight", "Ann").filter((c) => (c.body as { participants?: string[] }).participants?.length);
    const cyBack = Math.max(...ints.map((r) => r.s)) * 1000;
    t.ok(fights.length === 3 && fights.every((c) => c.t >= cyBack - 5_000), `the party fights once the last is back (${fights.map((c) => Math.round(c.t / 1000)).join(", ")} s; Cy back at ~${Math.round(cyBack / 1000)} s)`);
    t.ok(mine[0]!.wall - mine[0]!.ran > 300, `the leader's stall clock stood while Cy was inside (wall ${mine[0]!.wall} s, ran ${mine[0]!.ran} s)`);
    t.eq(Object.keys(planner.value.blocked).filter((k) => k.includes("lich")), [], "no block, no stall");
    t.eq(t.journal("block").length, 0, "no `block` record");
  },
);
