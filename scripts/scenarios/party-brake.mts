// Task 073 (C): a boss's party under the brake's rule — Ann leads Ben and Cy against the lich (as party-loss), the forecast near
// a sure win, and the party loses three fights in a row (forced): the first two are outcomes (each member back in with a key from
// the bank), the third misses the forecast and is not credibly above the floor — the brake ends the step for all with the lich
// blocked for each member, its why naming forecast and observed. On 5cc8f79 (072) the first loss ended it.
import { scenario } from "../harness/index.mts";
import { insertItem, queues, startQueue } from "../../src/state/queue";
import { plannerOn } from "../../src/state/store";
import { setFightBlocks } from "../../src/state/exec";
import type { QueueItem } from "../../src/plan/queue";

const NAMES = ["Ann", "Ben", "Cy"];
const strong = { level: 40, max_hp: 4_000, hp: 4_000, attack_fire: 300, dmg: 50, res_fire: 40, res_earth: 40, x: 4, y: 1 };
const party = { key: "party:lich@Ann#1", leader: "Ann", members: NAMES, p: 0.99, turns: 67 };
const L = { result: "loss" as const, turns: 80 };
await scenario(
  {
    characters: NAMES.map((name) => ({ name, ...strong })),
    bank: { lich_tomb_key: 10 },
    limits: { actions: 500, minutes: 180 },
  },
  async (t) => {
    // the runner's blocks as it writes them (the planner's hook writes only for owned characters: plannerOn follows its config)
    const blocks: { name: string; monster: string; why: string }[] = [];
    setFightBlocks((name, monster, why) => void blocks.push({ name, monster, why }), () => undefined);
    t.world.forceFight("Ann", L, L, L, { result: "win", turns: 60 });
    for (const n of NAMES) {
      const key = `pl:party:lich@${n}#1`;
      const items: QueueItem[] = [
        { id: `${key}:0`, kind: "gear", job: { kind: "fight", monster: "lich" }, reset: true },
        { id: `${key}:1`, kind: "fight", monster: "lich", times: 3, done: 0, gear: true, take: { lich_tomb_key: 1 }, party },
        { id: `${key}:2`, kind: "deposit-all" },
      ];
      items.forEach((it, i) => insertItem(n, it, i));
      startQueue(n);
    }
    plannerOn.value = Object.fromEntries(NAMES.map((n) => [n, true])); // owned once queued (startQueue refuses an owned character)
    await t.run({ until: () => NAMES.every((n) => !queues.value[n]?.items.some((it) => it.kind === "fight")) });
    t.eq((t.journal("party") as unknown as { result: string }[]).map((r) => r.result), ["loss", "loss", "loss"], "three losses, no fourth fight");
    t.eq(blocks.map((b) => `${b.name} ${b.monster}`), ["Ann lich", "Ben lich", "Cy lich"], "the brake blocks the lich for each member");
    t.ok(blocks.every((b) => /^the brake vs Lich: forecast \d+%, won 0 of 3$/.test(b.why)), `the why names forecast and observed: ${blocks[0]?.why}`);
    t.eq(t.bank("lich_tomb_key"), 1, "a key a member for each of the three entries");
  },
);
