// Task 134 (A): a party is free at the raid's pull — on the mock service the stage lists the Enchanted Fairy, opening 20 minutes after
// the start (its pull, the opening less PULL_SEC, at 10 minutes), its pool 20,000. Three parties of its split run their raid steps as
// state/planner.ts writes them (the fight item with the window and the purse, a fare a member): Ann + Ben, Dee + Eve, Gus + Hal.
// Eve, the second party's worker, first crafts the 200 Cooked Salmon the planner would have given it ten minutes before the pull, as A
// cuts the step (decide.ts cutBy: its reset and walk whole) — its calls end by the pull, and both parties stand on the tile at the opening
// and fight from it (Ann's and Dee's forced wins of 10,000 empty the pool). Hal, of the third party, is in 500 uncut runs (as before 134; its step's stall bound hours away): Gus
// waits on the tile, the window closes on it ("the raid's window is over (finished_success)") — Gus's and Hal's steps end with no unit,
// no block and no strike. Red on b99e17a: cutBy absent; Gus's and Hal's ends blocked 6 h.
import { scenario } from "../harness/index.mts";
import { world } from "../harness/fake.mts";
import { insertItem, queues, startQueue } from "../../src/state/queue";
import { planner } from "../../src/state/planner";
import { setStageText } from "../../src/state/stage";
import { plannerOn } from "../../src/state/store";
import { cutBy } from "../../src/plan/planner/decide";
import { PULL_SEC } from "../../src/plan/planner/party";
import type { QueueItem } from "../../src/plan/queue";
import type { Running, Step } from "../../src/plan/planner/types";

const P = [["Ann", "Ben"], ["Dee", "Eve"], ["Gus", "Hal"]], NAMES = P.flat(), FAIRY = "enchanted_fairy";
const tough = { level: 40, max_hp: 6_000, hp: 6_000, attack_earth: 200, dmg: 50, res_air: 80, x: 4, y: 1, gold: 5_000, cooking_level: 50, utility1_slot: "greater_health_potion", utility1_slot_quantity: 10 }; // on the bank
// Eve's step as the planner priced it at the start, ten minutes before the pull: 200 runs at CRAFT_SEC and a minute of reset and walk
const FIXED = 60, step200 = { key: "mat:cooked_salmon@Eve#1", target: "mat:cooked_salmon", character: "Eve", as: "supply", work: { kind: "craft", code: "cooked_salmon" }, units: 200, hours: (200 * 5 + FIXED) / 3600, score: 0, why: "", withdraw: { salmon: 200 } } as unknown as Step;
const cut = cutBy(step200, PULL_SEC, FIXED)!;
await scenario(
  {
    planner: { on: { Gus: true, Hal: true } },
    characters: NAMES.map((name) => ({ name, ...tough })),
    gold: 100_000,
    bank: { salmon: 700 },
    raid: { code: FAIRY, monster: "pixie", opensIn: 20, hours: 6, total: 20_000 },
    setup: () => {
      setStageText(JSON.stringify({ stages: [{ name: "s", fighters: 50, party: { raids: [FAIRY] } }] }));
      const r = world.raid!, now = Date.now(), raid = { code: FAIRY, opens: r.opens, ends: r.ends, gold: 30_000 }, current: Record<string, Running> = {};
      for (const ms of P) {
        const party = { key: `raid:${FAIRY}@${ms[0]}#1`, leader: ms[0], members: ms, p: 0.9, turns: 100, raid };
        for (const n of ms) {
          const key = `raid:${FAIRY}@${n}#1`;
          const before: QueueItem[] = n === "Eve" ? [{ id: "pl:mat:cooked_salmon@Eve#1:0", kind: "craft", code: "cooked_salmon", quantity: cut.units, done: 0 }, { id: "pl:mat:cooked_salmon@Eve#1:1", kind: "deposit-all" }]
            : n === "Hal" ? [{ id: `pl:${key}:0`, kind: "craft", code: "cooked_salmon", quantity: 500, done: 0 }, { id: `pl:${key}:0b`, kind: "deposit-all" }] : [];
          const items: QueueItem[] = [...before, { id: `pl:${key}:1`, kind: "fight", monster: "pixie", times: 0, done: 0, take: { gold: 5_000, greater_health_potion: 10 }, party }, { id: `pl:${key}:2`, kind: "deposit-all" }];
          items.forEach((it, i) => insertItem(n, it, i));
          if (n === "Gus" || n === "Hal") current[n] = { step: { key, target: `raid:${FAIRY}`, character: n, as: "objective", work: { kind: "kill", monster: "pixie" }, units: 1, hours: 2, score: 0, why: "the raid (check)", party } as unknown as Step, startedAt: now, n: 2, run: 0, progress: 0, movedAt: 0, units: 0 };
        }
      }
      planner.value = { ...planner.value, current };
    },
    limits: { actions: 900, minutes: 120 },
  },
  async (t) => {
    const r = t.world.raid!, win = { result: "win" as const, turns: 100, dmg: 10_000, used: { greater_health_potion: 1 } };
    t.world.forceFight("Ann", win);
    t.world.forceFight("Dee", win);
    for (const n of NAMES.filter((x) => x !== "Gus" && x !== "Hal")) startQueue(n);
    plannerOn.value = { ...plannerOn.value, ...Object.fromEntries(NAMES.map((n) => [n, true])) }; // owned once queued
    await t.run({ until: () => ["Gus", "Hal"].every((n) => !queues.value[n]?.items.some((it) => it.kind === "fight")) && t.journal("end").filter((x) => String(x.key).startsWith(`raid:${FAIRY}@`)).length >= 2, minutes: 90 });
    await t.run({ minutes: 1 }); // the dev log's buffer
    const crafts = t.calls("crafting", "Eve").filter((c) => c.code === 200); // the pull: the opening (+20 min) less PULL_SEC, +10 min
    const ends = crafts.map((c) => c.t + 5_000 * Number((c.body as { quantity: number }).quantity));
    t.ok(cut.units < 200 && crafts.length >= 1 && ends.every((e) => e <= 10 * 60_000), `Eve's craft cut to ${cut.units} of 200; its calls end by the pull (+${ends.map((e) => Math.round(e / 1000)).join(", ")} s of 600)`);
    const recs = t.journal("party") as unknown as { t: string; key: string; members: { name: string; at: { x: number; y: number } }[] }[];
    const first = (lead: string) => recs.find((x) => x.key === `raid:${FAIRY}@${lead}#1`);
    const opening = (x?: { t: string }): number => (x ? Date.parse(x.t) - r.opens : NaN);
    t.ok([first("Ann"), first("Dee")].every((x) => !!x && Math.abs(opening(x)) < 5_000 && x.members.every((m) => m.at.x === -4 && m.at.y === 10)), `both parties fought at the opening from the tile (+${opening(first("Ann"))} ms, +${opening(first("Dee"))} ms)`);
    t.ok(!first("Gus"), "the third party never fought (Hal in its craft)");
    t.ok(t.devlog().some((l) => /the party vs Pixie ends: the raid's window is over/.test(l) && l.includes("Gus")), "Gus's party ended with the window");
    const blocked = Object.keys(planner.value.blocked).filter((k) => k.startsWith(`raid:${FAIRY}@`) || k.startsWith("kill:pixie@"));
    t.eq(blocked, [], "no block for the window that closed on a waiting party");
    t.ok(!planner.value.strikes[`raid:${FAIRY}`], "no strike");
    t.ok(t.devlog().some((l) => /raid:enchanted_fairy@Gus#1 ended: ended empty: the raid's window is over .* — not blocked: the raid's window closed/.test(l)), "its line says so");
  },
);
