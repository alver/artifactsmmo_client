// Task 039c (A.3), task 073 (C): a lost boss fight is an outcome of the party's step, as a raid's — Ann leads Ben and Cy against
// the lich (as party-step), the first fight is lost (forced): every member wakes at (0, 0), takes its next entry's lich tomb key
// from the bank, walks back through the keyed transition and the party fights on: the step's three wins, the boss blocked for
// nobody, the record says the loss. On 5cc8f79 (072) the loss ended the step for all with the lich blocked for each.
import { scenario } from "../harness/index.mts";
import { insertItem, queues, startQueue } from "../../src/state/queue";
import { plannerOn } from "../../src/state/store";
import { setFightBlocks } from "../../src/state/exec";
import type { QueueItem } from "../../src/plan/queue";

const NAMES = ["Ann", "Ben", "Cy"];
const strong = { level: 40, max_hp: 4_000, hp: 4_000, attack_fire: 300, dmg: 50, res_fire: 40, res_earth: 40, x: 4, y: 1 };
const party = { key: "party:lich@Ann#1", leader: "Ann", members: NAMES, p: 0.99, turns: 67 };
await scenario(
  {
    characters: NAMES.map((name) => ({ name, ...strong })),
    bank: { lich_tomb_key: 10 },
    limits: { actions: 500, minutes: 180 },
  },
  async (t) => {
    // the runner's blocks as it writes them (the planner's hook writes only for owned characters: plannerOn follows its config)
    const blocks: string[] = [];
    setFightBlocks((name, monster) => void blocks.push(`${name} ${monster}`), () => undefined);
    t.world.forceFight("Ann", { result: "loss", turns: 80 }, { result: "win", turns: 60 }, { result: "win", turns: 60 }, { result: "win", turns: 60 });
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
    t.eq((t.journal("party") as unknown as { result: string }[]).map((r) => r.result), ["loss", "win", "win", "win"], "the loss, then the party goes in again: three wins");
    t.eq(t.calls("fight").length, 4, "four fights, the leader's");
    t.eq(NAMES.map((n) => t.calls("transition", n).filter((c) => c.code === 200).length >= 2), [true, true, true], "each member went through the keyed transition again");
    t.eq(t.bank("lich_tomb_key"), 4, "a key a member for each entry: 3 + 3 from the bank");
    t.eq(blocks, [], "the lich is blocked for nobody");
    t.ok(t.devlog().some((l) => /the party: lost a fight vs Lich \(1 of 1; forecast \d+%, won 0 of 1\) — back in, fight on/.test(l)), "the loss's line: back in, fight on");
  },
);
