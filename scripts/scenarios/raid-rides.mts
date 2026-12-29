// Task 082 (B, C): what rides into a raid, and the potions gone are not the brake's — on the mock service, Thursday's trio
// (scripts/fixtures/raid-2026-12-03.json: First, Fifth and Fourth at their base stats in the kept plan's sets; Fifth's Greater
// Health off) on the bank, the Enchanted Fairy opening 20 minutes after the start. Each runs the raid's step as state/planner.ts
// writes it: the reset, the party's fight item (the window, the purse, a fare a member), the deposit. First's take is 400 Greater
// Health and 40 Health Boost in a bag of 420: its reset wears 100 and carries 300. First fights (forced) wins that drink 22
// Greater Health and a boost each: on the tile, between fights, the slot is topped up from the bag each time it falls under 50
// (`equip` with a quantity); when what rides no longer pays a fight the leader's gate falls under the floor while the same sets
// with their stacks whole pass — the step ends for all with "the kit: N Greater Health Potion left, a fight drinks M", no block.
// On 5f40c55 (081) the reset's equip of 400 is refused (484) and the queue pauses.
import { readFile } from "node:fs/promises";
import { scenario } from "../harness/index.mts";
import { insertItem, queues, startQueue } from "../../src/state/queue";
import { planner } from "../../src/state/planner";
import { setStageText } from "../../src/state/stage";
import { plannerOn } from "../../src/state/store";
import type { EffectiveStats } from "../../src/sim/types";
import type { QueueItem } from "../../src/plan/queue";

const thu = JSON.parse(await readFile("scripts/fixtures/raid-2026-12-03.json", "utf8")) as { members: { name: string; level: number; base: EffectiveStats; slots: Record<string, string> }[] };
const GHP = "greater_health_potion", BOOST = "health_boost_potion", SPLASH = "health_splash_potion";
const NAMES = thu.members.map((m) => m.name);
/** A member at its base stats wearing its set (the fake adds each piece's stats); the utility slots as the step's take wears them. */
const charOf = (m: (typeof thu.members)[number]) => {
  const { hp, ...stats } = m.base;
  const slots = Object.fromEntries(Object.entries(m.slots).filter(([g]) => !g.startsWith("utility")).map(([g, c]) => [`${g}_slot`, c]));
  const splash = Object.entries(m.slots).find(([, c]) => c === SPLASH)?.[0];
  return { name: m.name, level: m.level, ...stats, max_hp: hp, threat: 0, x: 4, y: 1, gold: 5_000, ...slots, ...(splash ? { [`${splash}_slot`]: SPLASH, [`${splash}_slot_quantity`]: 100 } : {}), ...(m.name === "First" ? { inventory_max_items: 420 } : {}) };
};
const wearOf = (m: (typeof thu.members)[number]): Record<string, string> => Object.fromEntries(Object.entries(m.slots).filter(([g]) => !g.startsWith("utility")));
const takeOf = (name: string): Record<string, number> => ({ gold: 5_000, ...(name === "First" ? { [GHP]: 400, [BOOST]: 40 } : { [SPLASH]: 100 }) });
await scenario(
  {
    characters: thu.members.map(charOf),
    bank: { [GHP]: 400, [BOOST]: 40 },
    gold: 100_000,
    raid: { code: "enchanted_fairy", monster: "pixie", opensIn: 20, hours: 6, total: 10_000_000 },
    setup: () => setStageText(JSON.stringify({ stages: [{ name: "s", fighters: 50, party: { raids: ["enchanted_fairy"] } }] })),
    limits: { actions: 800, minutes: 300 },
  },
  async (t) => {
    const r = t.world.raid!;
    const win = { result: "win" as const, turns: 100, dmg: 10_000, used: { [GHP]: 22, [BOOST]: 1 } };
    t.world.forceFight("First", ...Array.from({ length: 30 }, () => win));
    const party = { key: "raid:enchanted_fairy@First#1", leader: "First", members: NAMES, p: 0.99, turns: 100, raid: { code: "enchanted_fairy", opens: r.opens, ends: r.ends, gold: 30_000 } };
    for (const m of thu.members) {
      const key = `pl:raid:enchanted_fairy@${m.name}#1`, wear = wearOf(m);
      const items: QueueItem[] = [
        { id: `${key}:0`, kind: "gear", job: { kind: "fight", monster: "pixie" }, reset: true, wear },
        { id: `${key}:1`, kind: "fight", monster: "pixie", times: 0, done: 0, gear: true, take: takeOf(m.name), wear, party },
        { id: `${key}:2`, kind: "deposit-all" },
      ];
      items.forEach((it, i) => insertItem(m.name, it, i));
      startQueue(m.name);
    }
    plannerOn.value = Object.fromEntries(NAMES.map((n) => [n, true])); // owned once queued
    await t.run({ until: () => NAMES.every((n) => !queues.value[n]?.items.some((it) => it.kind === "fight")) });
    await t.run({ minutes: 1 }); // the dev log's buffer (task 139: the members leave their fight item within a tick of its end)
    type Rec = { result: string; members: { name: string; before: Record<string, number>; after: Record<string, number> }[] };
    const recs = t.journal("party") as unknown as Rec[], first = (x: Rec) => x.members.find((m) => m.name === "First")!;
    const equips = t.calls("equip", "First").filter((c) => c.code === 200).map((c) => (c.body as { code: string; quantity?: number }[])).flat().filter((e) => e.code === GHP);
    const tops = equips.slice(1);
    t.ok(equips[0]?.quantity === 100 && recs.length > 0 && first(recs[0]).before[GHP] === 100, `the reset wears 100 of the 400 (${JSON.stringify(equips[0])}; the first fight's stack ${recs[0] ? first(recs[0]).before[GHP] : "—"})`);
    t.ok(tops.length >= 4 && recs.every((x) => (first(x).before[GHP] ?? 0) >= 50 || x === recs.at(-1) || x === recs.at(-2) || x === recs.at(-3)), `the slot topped up from the bag between fights: ${tops.map((e) => e.quantity).join(", ")}; stacks before each fight ${recs.map((x) => first(x).before[GHP] ?? 0).join(", ")}`);
    const drunk = recs.reduce((s, x) => s + (first(x).before[GHP] ?? 0) - (first(x).after[GHP] ?? 0), 0);
    t.ok(recs.every((x) => x.result === "win") && recs.length >= 17 && recs.length <= 18 && drunk === 22 * recs.length, `the entry capped by the 400: ${recs.length} fights drank ${drunk}`);
    const end = t.devlog().find((l) => /the party vs Pixie ends: /.test(l)) ?? "";
    t.ok(/the party vs Pixie ends: forecast \d+% at the gate, below the floor \d+% — the kit: \d+ Greater Health Potion left, a fight drinks \d+/.test(end), `the end's why names the kit: ${end.slice(end.indexOf("ends:"))}`);
    t.ok(!Object.keys(planner.value.blocked).some((k) => k.startsWith("kill:pixie@")) && !t.journal("block").length, "no block when the potions end");
    t.ok(NAMES.every((n) => !queues.value[n]?.items.some((it) => it.id.startsWith("pl:raid:") && it.kind !== "deposit-all")), `the raid's fight ended for all, each member at its deposit or past it: ${NAMES.map((n) => `${n} ${queues.value[n]?.items[0]?.id ?? "idle"}`).join(", ")}`);
  },
);
