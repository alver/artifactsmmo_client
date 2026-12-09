// Task 098 (C): a party ended with a reason keeps it — on the mock service, the planner on for Ann, Ben and Cy, each re-attached
// at boot to the raid's step it was running (its Running and its items as state/planner.ts writes them: the party's fight item
// with the raid's window, the purse at 0, then the deposit). No Enchanted Potion in a bag or in the bank and no gold for the fare:
// runParty ends the party for all at once, no block of its own — "the raid's purse is spent: 0 of 0 gold in entries, 15,000 more
// to go back in". Each member's step ended with no unit: its `end` record and its block's why carry that reason ("ended empty:
// the raid's purse is spent: …"), and the third strike's block for everyone says it too. On 23dcbac the three say "ended empty".
import { scenario } from "../harness/index.mts";
import { world } from "../harness/fake.mts";
import { insertItem } from "../../src/state/queue";
import { planner } from "../../src/state/planner";
import { setStageText } from "../../src/state/stage";
import type { QueueItem } from "../../src/plan/queue";
import type { Running, Step } from "../../src/plan/planner/types";

const NAMES = ["Ann", "Ben", "Cy"], TARGET = "raid:enchanted_fairy";
const tough = { level: 40, max_hp: 6_000, hp: 6_000, attack_earth: 200, dmg: 50, res_air: 80, x: 4, y: 1, gold: 0 }; // on the bank
const WHY = "the raid's purse is spent: 0 of 0 gold in entries, 15,000 more to go back in";
await scenario(
  {
    planner: { on: Object.fromEntries(NAMES.map((n) => [n, true])) },
    characters: NAMES.map((name) => ({ name, ...tough })),
    gold: 100_000,
    raid: { code: "enchanted_fairy", monster: "pixie", opensIn: 15, hours: 6, total: 1_200_000 },
    setup: () => {
      setStageText(JSON.stringify({ stages: [{ name: "s", fighters: 50, party: { raids: ["enchanted_fairy"] } }] }));
      const r = world.raid!, now = Date.now();
      const party = { key: `${TARGET}@Ann#1`, leader: "Ann", members: NAMES, p: 0.9, turns: 100, raid: { code: "enchanted_fairy", opens: r.opens, ends: r.ends, gold: 0 } };
      const current: Record<string, Running> = {};
      for (const n of NAMES) {
        const key = `${TARGET}@${n}#1`;
        const items: QueueItem[] = [
          { id: `pl:${key}:0`, kind: "fight", monster: "pixie", times: 0, done: 0, party },
          { id: `pl:${key}:1`, kind: "deposit-all" },
        ];
        items.forEach((it, i) => insertItem(n, it, i));
        const step = { key, target: TARGET, character: n, as: "objective", work: { kind: "kill", monster: "pixie" }, units: 10, hours: 0.6, score: 0, why: "the raid (check)" } as Step;
        current[n] = { step, startedAt: now, n: items.length, run: 0, progress: 0, movedAt: 0, units: 0 };
      }
      planner.value = { ...planner.value, current };
    },
    limits: { actions: 300, minutes: 120 },
  },
  async (t) => {
    const blocks = (): Record<string, unknown>[] => t.journal("block").filter((x) => x.target === TARGET);
    await t.run({ until: () => blocks().length >= 3, minutes: 30 });
    await t.run({ minutes: 1 }); // the dev log's buffer
    t.ok(t.devlog().some((l) => l.includes(`the party vs Pixie ends: ${WHY}`)), "the party ended for all with its reason");
    const ends = t.journal("end").filter((x) => String(x.key).startsWith(`${TARGET}@`));
    t.eq(ends.map((x) => [x.how, x.why]), NAMES.map(() => ["empty", `ended empty: ${WHY}`]), "each member's `end` record carries the party's reason");
    t.eq(blocks().map((x) => x.why), NAMES.map(() => `ended empty: ${WHY}`), "each block's why carries it");
    const all = planner.value.blocked[`${TARGET}@Ann`]?.why;
    t.eq(all, `ended empty: ${WHY} (three times running)`, "the third strike's block for everyone says it");
    t.eq(t.calls("fight").length, 0, "nobody fought");
  },
);
