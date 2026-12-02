// Task 072 (C): the raid's way in by the Enchanted Potion on the mock service — the stage lists the Enchanted Fairy, which opens
// 15 minutes after the start. Ann, Ben and Cy run the raid's step as state/planner.ts writes it at the pull (the party's fight
// item with the raid's window, the purse at 0 — config.raidGold's default —, each member's take an entry's potion and one way
// back, no gold; then the deposit), standing on the bank with the two potions in the bag: each `use`s one from where it stands
// (no Beastmaster, no transition), walks from (−5, 9) and stands on (−4, 10) before the opening; from it Ann fights (forced): a
// win, a loss — every member wakes at (0, 0) and `use`s its spare at once, back on the tile —, a win, a loss again: no spare in
// the bag, none in the bank and the purse at 0, so the step ends for all with the why, no block. Each potion used is a `spend`
// record `way` with the step's key; the window's tally counts the entries by potion, none by the fare.
import { scenario } from "../harness/index.mts";
import { insertItem, queues, startQueue } from "../../src/state/queue";
import { planner } from "../../src/state/planner";
import { setStageText } from "../../src/state/stage";
import { plannerOn } from "../../src/state/store";
import type { QueueItem } from "../../src/plan/queue";

const NAMES = ["Ann", "Ben", "Cy"];
const tough = { level: 40, max_hp: 6_000, hp: 6_000, attack_earth: 200, dmg: 50, res_air: 80, x: 4, y: 1, gold: 0, inventory: [{ slot: 1, code: "enchanted_potion", quantity: 2 }] }; // on the bank
await scenario(
  {
    characters: NAMES.map((name) => ({ name, ...tough })),
    gold: 100_000,
    raid: { code: "enchanted_fairy", monster: "pixie", opensIn: 15, hours: 6, total: 1_200_000 },
    setup: () => setStageText(JSON.stringify({ stages: [{ name: "s", fighters: 50, party: { raids: ["enchanted_fairy"] } }] })),
    limits: { actions: 300, minutes: 240 },
  },
  async (t) => {
    const r = t.world.raid!;
    const win = { result: "win" as const, turns: 100, dmg: 10_000 }, loss = { result: "loss" as const, turns: 60, dmg: 2_000 };
    t.world.forceFight("Ann", win, loss, win, loss, win);
    const party = { key: "raid:enchanted_fairy@Ann#1", leader: "Ann", members: NAMES, p: 0.9, turns: 100, raid: { code: "enchanted_fairy", opens: r.opens, ends: r.ends, gold: 0 } };
    for (const n of NAMES) {
      const key = `pl:raid:enchanted_fairy@${n}#1`;
      const items: QueueItem[] = [
        { id: `${key}:1`, kind: "fight", monster: "pixie", times: 0, done: 0, take: { enchanted_potion: 2 }, party },
        { id: `${key}:2`, kind: "deposit-all" },
      ];
      items.forEach((it, i) => insertItem(n, it, i));
      startQueue(n);
    }
    plannerOn.value = Object.fromEntries(NAMES.map((n) => [n, true])); // owned once queued: a block would be written for them
    await t.run({ until: () => NAMES.every((n) => !queues.value[n]?.items.some((it) => it.kind === "fight")) });
    await t.run({ minutes: 1 }); // the dev log's buffer
    const uses = NAMES.map((n) => t.calls("use", n).filter((c) => c.code === 200 && (c.body as { code?: string }).code === "enchanted_potion"));
    t.eq(uses.map((u) => u.length), [2, 2, 2], "each member used two potions: its entry, and its spare after the loss");
    t.ok(uses.every((u) => u[0].t < 15 * 60_000), `the three used their entry's potion before the opening (+${uses.map((u) => Math.round(u[0].t / 60_000)).join(", ")} min)`);
    t.eq(NAMES.map((n) => t.calls("transition", n).length), [0, 0, 0], "no transition: nobody took the Beastmaster's fare");
    const fights = t.calls("fight");
    t.ok(fights[0].code === 200 && fights[0].t >= 15 * 60_000 - 2_000, `the first fight at the opening (+${Math.round(fights[0].t / 60_000)} min)`);
    const recs = t.journal("party") as unknown as { result: string; members: { at: { x: number; y: number } }[] }[];
    t.eq(recs.map((x) => x.result), ["win", "loss", "win", "loss"], "a win, a loss (back in by the spare, the step went on), a win, a loss");
    t.ok(recs[0].members.every((m) => m.at.x === -4 && m.at.y === 10) && recs[2].members.every((m) => m.at.x === -4 && m.at.y === 10), "the three on (−4, 10) for the first fight and again after the loss");
    const spends = t.journal("spend").filter((x) => x.what === "way");
    t.ok(spends.length === 6 && spends.every((x) => x.code === "enchanted_potion" && x.q === 1 && String(x.for).startsWith("pl:raid:enchanted_fairy@")), `six \`spend\` records \`way\`, each with its step: ${JSON.stringify(spends[0])}`);
    t.ok(t.devlog().some((l) => l.includes("the party vs Pixie ends: the raid's purse is spent: 0 of 0 gold in entries, 15,000 more to go back in")), "no spare, none banked, the purse at 0: the step ends for all and says why");
    t.ok(!Object.keys(planner.value.blocked).some((k) => k.startsWith("kill:pixie@")), "no block");
    t.eq(NAMES.map((n) => t.calls("bank/withdraw/gold", n).length), [0, 0, 0], "no fare fetched");
  },
);
