// Task 071 (B, D, E, F): a raid's window on the mock service — the stage lists the Enchanted Fairy, which opens 20 minutes after
// the start with a pool of 40,000. Ann, Ben and Cy run the raid's step as state/planner.ts writes it (the party's fight item with
// the raid's window and purse, a fare a member, Greater Health worn; then the deposit): each walks to the Beastmaster, pays the
// 5,000-gold transition and stands on (−4, 10); no fight before the opening; from it Ann fights with `participants` [Ben, Cy]
// (forced): a win, a loss — every member wakes at (0, 0), fetches its fare from the bank and walks in again (the window's purse:
// 30,000 of 30,000) — then wins until the pool is empty; the next ends the step for all, no block. Each fight is a `party` record
// with its damage (from the XP) and each member's potion stacks before and after. After the instance's end its rewards are read
// once (the three still in the party: no claim), claimed by the planner's heartbeat once they are switched on after it (8 coins,
// a small bag of gold) and the bag opened; the window's `raid` record: fights, won, lost, the damage,
// the XP, the potions, the tolls, the coins.
import { scenario } from "../harness/index.mts";
import { insertItem, queues, startQueue } from "../../src/state/queue";
import { planner, setPlannerConfig } from "../../src/state/planner";
import { setStageText } from "../../src/state/stage";
import { plannerOn } from "../../src/state/store";
import type { QueueItem } from "../../src/plan/queue";

const NAMES = ["Ann", "Ben", "Cy"];
const tough = { level: 40, max_hp: 6_000, hp: 6_000, attack_earth: 200, dmg: 50, res_air: 80, x: 4, y: 1, gold: 5_000, utility1_slot: "greater_health_potion", utility1_slot_quantity: 10 }; // on the bank
await scenario(
  {
    characters: NAMES.map((name) => ({ name, ...tough })),
    gold: 100_000,
    raid: { code: "enchanted_fairy", monster: "pixie", opensIn: 20, hours: 6, total: 40_000 },
    setup: () => setStageText(JSON.stringify({ stages: [{ name: "s", fighters: 50, party: { raids: ["enchanted_fairy"] } }] })),
    limits: { actions: 600, minutes: 360 },
  },
  async (t) => {
    const r = t.world.raid!;
    const win = { result: "win" as const, turns: 100, dmg: 10_000, used: { greater_health_potion: 1 } };
    t.world.forceFight("Ann", win, { result: "loss", turns: 60, dmg: 2_000, used: { greater_health_potion: 1 } }, win, win, win, win);
    const party = { key: "raid:enchanted_fairy@Ann#1", leader: "Ann", members: NAMES, p: 0.9, turns: 100, raid: { code: "enchanted_fairy", opens: r.opens, ends: r.ends, gold: 30_000 } };
    for (const n of NAMES) {
      const key = `pl:raid:enchanted_fairy@${n}#1`;
      const items: QueueItem[] = [
        { id: `${key}:1`, kind: "fight", monster: "pixie", times: 0, done: 0, take: { gold: 5_000, greater_health_potion: 10 }, party },
        { id: `${key}:2`, kind: "deposit-all" },
      ];
      items.forEach((it, i) => insertItem(n, it, i));
      startQueue(n);
    }
    plannerOn.value = Object.fromEntries(NAMES.map((n) => [n, true])); // owned once queued: the claim interrupt is the planner's
    await t.run({ until: () => NAMES.every((n) => !queues.value[n]?.items.some((it) => it.kind === "fight")) });
    await t.run({ minutes: 1 }); // the dev log's buffer (task 139: the members leave their fight item within a tick of its end)
    const fights = t.calls("fight"), firstFight = fights[0];
    t.ok(fights.length >= 5 && fights.every((c) => c.who === "Ann" && JSON.stringify((c.body as { participants?: string[] }).participants) === '["Ben","Cy"]'), `the leader fights with participants (${fights.length} fights)`);
    const recs = t.journal("party") as unknown as { result: string; raid?: string; dmg?: number; members: { name: string; at: { x: number; y: number }; before: Record<string, number>; after: Record<string, number> }[] }[];
    t.eq(recs.map((x) => x.result), ["win", "loss", "win", "win", "win"], "the fights as forced: a loss among them, the step went on");
    t.ok(firstFight.code === 200 && firstFight.t >= 20 * 60_000 - 2_000 && recs[0].members.every((m) => m.at.x === -4 && m.at.y === 10), `the first fight at the opening (+${Math.round(firstFight.t / 60_000)} min), from (−4, 10), the three on the tile`);
    t.ok(t.calls("fight").every((c) => c.code !== 567 || c === fights.at(-1)), "no 567 before the opening: the party waited on the tile");
    t.ok(recs.every((x) => x.raid === "enchanted_fairy" && (x.result === "loss" || Math.abs((x.dmg ?? 0) - 10_000) <= 15)), `each record has the raid and its damage from the XP: ${recs.map((x) => x.dmg).join(", ")}`);
    t.ok(recs[0].members.every((m) => m.before.greater_health_potion === 10 && m.after.greater_health_potion === 9), `the record's stacks before and after: ${JSON.stringify(recs[0].members.map((m) => [m.before, m.after]))}`);
    t.eq(NAMES.map((n) => t.calls("transition", n).filter((c) => c.code === 200).length), [2, 2, 2], "each member paid the toll twice: the way in, and again after the loss");
    t.eq(NAMES.map((n) => t.calls("bank/withdraw/gold", n).length), [1, 1, 1], "each fetched its fare from the bank after the loss");
    t.ok(!Object.keys(planner.value.blocked).some((k) => k.startsWith("kill:pixie@")), "the pool empty ends the step: no block");
    t.ok(t.devlog().some((l) => /the party vs Pixie ends: the raid's window is over/.test(l)), "the step ended for all with the window");
    // F: the rewards — read after the end; the planner (switched on, its heartbeat running) claims them once the party is over
    setPlannerConfig({ on: Object.fromEntries(NAMES.map((n) => [n, true])) });
    await t.run({ until: () => t.bank("enchanted_coin") > 0 && t.journal("raid").some((x) => x.what === "window"), minutes: 120 });
    const w = t.journal("raid").find((x) => x.what === "window")!;
    t.eq([w.fights, w.won, w.lost, w.dmg, w.tolls, w.coins, w.bags], [5, 4, 1, 40_000, 30_000, 8, 1], "the window's record: fights, won, lost, the damage of the won fights (from the XP), the tolls' gold, the coins and bags");
    t.ok(Object.keys(w.xp).length === 3 && (w.potions.greater_health_potion ?? 0) === 15, `the record's XP and potions: ${JSON.stringify(w.xp)} ${JSON.stringify(w.potions)}`);
    t.eq([t.bank("enchanted_coin"), t.bank("small_bag_of_gold")], [8, 0], "the coins banked, the bag of gold opened");
    t.ok(t.journal("bag").some((x) => x.code === "small_bag_of_gold"), "a `bag` record");
    t.ok(t.journal("raid").filter((x) => x.what === "status").map((x) => x.status).join(",").includes("active"), `the status records: ${t.journal("raid").filter((x) => x.what === "status").map((x) => x.status).join(",")}`);
  },
);
