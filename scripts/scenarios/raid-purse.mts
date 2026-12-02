// Task 071 (E): the window's purse spent — as raid-window, the raid's step with a purse of 20,000 (config.raidGold): the way in
// takes 15,000 (5,000 a member), the first fight is lost (forced) and every member wakes at (0, 0); going back in would take
// 15,000 more, over the purse: the step ends for all with the why, nobody fetches a fare, no block, one fight only.
import { scenario } from "../harness/index.mts";
import { insertItem, queues, startQueue } from "../../src/state/queue";
import { planner } from "../../src/state/planner";
import { plannerOn } from "../../src/state/store";
import type { QueueItem } from "../../src/plan/queue";

const NAMES = ["Ann", "Ben", "Cy"];
const tough = { level: 40, max_hp: 6_000, hp: 6_000, attack_earth: 200, dmg: 50, res_air: 80, x: 4, y: 1, gold: 5_000 }; // on the bank
await scenario(
  {
    characters: NAMES.map((name) => ({ name, ...tough })),
    gold: 100_000,
    raid: { code: "enchanted_fairy", monster: "pixie", opensIn: 10, hours: 6, total: 1_200_000 },
    limits: { actions: 200, minutes: 240 },
  },
  async (t) => {
    const r = t.world.raid!;
    t.world.forceFight("Ann", { result: "loss", turns: 60, dmg: 2_000 }, { result: "win", turns: 100, dmg: 10_000 });
    const party = { key: "raid:enchanted_fairy@Ann#1", leader: "Ann", members: NAMES, p: 0.9, turns: 100, raid: { code: "enchanted_fairy", opens: r.opens, ends: r.ends, gold: 20_000 } };
    for (const n of NAMES) {
      const key = `pl:raid:enchanted_fairy@${n}#1`;
      const items: QueueItem[] = [
        { id: `${key}:1`, kind: "fight", monster: "pixie", times: 0, done: 0, take: { gold: 5_000 }, party },
        { id: `${key}:2`, kind: "deposit-all" },
      ];
      items.forEach((it, i) => insertItem(n, it, i));
      startQueue(n);
    }
    plannerOn.value = Object.fromEntries(NAMES.map((n) => [n, true])); // owned once queued: a block would be written for them
    await t.run({ until: () => NAMES.every((n) => !queues.value[n]?.items.some((it) => it.kind === "fight")) });
    await t.run({ minutes: 1 }); // the dev log's buffer
    t.eq(t.calls("fight").map((c) => c.note), ["loss"], "one fight, lost");
    t.eq(NAMES.map((n) => [t.calls("transition", n).filter((c) => c.code === 200).length, t.calls("bank/withdraw/gold", n).length]), [[1, 0], [1, 0], [1, 0]], "the way in once; nobody fetches a fare to go back in");
    t.ok(t.devlog().some((l) => l.includes("the party vs Pixie ends: the raid's purse is spent: 15,000 of 20,000 gold in entries, 15,000 more to go back in")), "the step ends for all and says why");
    t.ok(!Object.keys(planner.value.blocked).some((k) => k.startsWith("kill:pixie@")), "no block");
  },
);
