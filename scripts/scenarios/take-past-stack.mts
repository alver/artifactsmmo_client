// Task 136 (B): a take past a slot's stack — one stack worn, the rest in the bag, put on as the worn stack drains, no bank trip inside
// the trip. Pia's step at the green slime takes 300 Small Health Potion for 30 fights that drink 9 each (forced): its reset wears 100 and
// puts 200 in the bag (a bag of 300: room for the drops), the fight item tops the slot up from the bag between fights, all 30 are
// fought without a bank visit, and the next step's reset banks the 30 left. On 2c7b2c7 the fight item never tops up: after the
// stack's 11 fights the gate refuses the empty slot and the item ends dry ("its stacks no longer pay a fight").
import { scenario } from "../harness/index.mts";
import { insertItem, queues, startQueue } from "../../src/state/queue";
import { characters, plannerOn } from "../../src/state/store";
import type { QueueItem } from "../../src/plan/queue";

const POT = "small_health_potion", N = 30;
await scenario(
  {
    characters: [{ name: "Pia", level: 10, x: 4, y: 1, alchemy_level: 5 }], // on the bank
    bank: { copper_dagger: 1, [POT]: 400 },
    limits: { actions: 600, minutes: 240 },
  },
  async (t) => {
    const p = t.world.chars.get("Pia")!;
    p.inventory_max_items = 300;
    characters.value = { ...characters.value, Pia: { ...characters.value.Pia!, inventory_max_items: 300 } };
    t.world.forceFight("Pia", ...Array.from({ length: N }, () => ({ result: "win" as const, used: { [POT]: 9 }, hpLost: 20 })));
    const key = "pl:ach:made_up_slimes:0@Pia#1", wear = { weapon: "copper_dagger" };
    const items: QueueItem[] = [
      { id: `${key}:0`, kind: "gear", job: { kind: "fight", monster: "green_slime" }, reset: true, wear },
      { id: `${key}:1`, kind: "fight", monster: "green_slime", times: N, done: 0, gear: true, take: { [POT]: 300 }, wear },
      { id: "pl:next@Pia#2:0", kind: "gear", job: { kind: "gather", skill: "mining" }, reset: true },
    ];
    items.forEach((it, i) => insertItem("Pia", it, i));
    startQueue("Pia");
    plannerOn.value = { Pia: true }; // owned once queued
    await t.run({ until: () => !queues.value.Pia?.items.length });
    await t.run({ minutes: 1 });
    const fights = t.calls("fight", "Pia"), first = t.world.trace.indexOf(fights[0]), last = t.world.trace.indexOf(fights.at(-1)!);
    const wd = t.calls("bank/withdraw/item", "Pia").filter((c) => c.code === 200);
    const before = wd.filter((c) => t.world.trace.indexOf(c) < first).flatMap((c) => c.body as { code: string; quantity: number }[]).filter((x) => x.code === POT).reduce((s, x) => s + x.quantity, 0);
    const inside = wd.filter((c) => { const i = t.world.trace.indexOf(c); return i > first && i < last; });
    const tops = t.calls("equip", "Pia").filter((c) => { const i = t.world.trace.indexOf(c); return i > first && i < last; });
    t.eq(fights.filter((c) => c.code === 200).length, N, `all ${N} fights fought (a stack's are 11)`);
    t.eq(before, 300, "the reset took the 300: a stack worn, 200 in the bag");
    t.ok(tops.length >= 2 && tops.every((c) => (c.body as { code: string }[]).every((x) => x.code === POT)), `the slot topped up from the bag between fights: ${tops.length} equips`);
    t.eq(inside.length, 0, "no bank withdrawal inside the trip");
    t.ok(!t.calls("fight", "Pia").some((c) => c.code === 497), "no fight refused for a full bag: the drops had their room");
    t.eq(t.world.bank.get(POT) ?? 0, 400 - 9 * N, `the ${300 - 9 * N} left banked at the next reset`);
    t.ok(!t.devlog().some((l) => l.includes("ran dry")), "the item did not end dry");
  },
);
