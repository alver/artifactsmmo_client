// Task 082 (C): the brake stays what 073 made it — on the mock service, Thursday's trio (scripts/fixtures/raid-2026-12-03.json, as
// raid-rides) with its potions in hand (First 100 Greater Health worn), the forecast a sure win, loses three raid fights in a row
// (forced): the first two are outcomes (each member wakes at (0, 0), takes an Enchanted Potion from the bank — as it went in — and is
// back on the tile), the third misses the forecast and is not credibly above the floor (BRAKE_LOSSES 3) — the brake ends the step for all
// with the Pixie blocked for each member, its why naming forecast and observed; the kit is not short, so no "the kit:" why.
// As on 5f40c55 (081).
import { readFile } from "node:fs/promises";
import { scenario } from "../harness/index.mts";
import { insertItem, queues, startQueue } from "../../src/state/queue";
import { planner } from "../../src/state/planner";
import { setStageText } from "../../src/state/stage";
import { plannerOn } from "../../src/state/store";
import type { EffectiveStats } from "../../src/sim/types";
import type { QueueItem } from "../../src/plan/queue";

const thu = JSON.parse(await readFile("scripts/fixtures/raid-2026-12-03.json", "utf8")) as { members: { name: string; level: number; base: EffectiveStats; slots: Record<string, string> }[] };
const GHP = "greater_health_potion", BOOST = "health_boost_potion", SPLASH = "health_splash_potion", EP = "enchanted_potion";
const NAMES = thu.members.map((m) => m.name);
const charOf = (m: (typeof thu.members)[number]) => {
  const { hp, ...stats } = m.base;
  const slots = Object.fromEntries(Object.entries(m.slots).filter(([g]) => !g.startsWith("utility")).map(([g, c]) => [`${g}_slot`, c]));
  const pots = m.name === "First" ? { utility1_slot: GHP, utility1_slot_quantity: 100, utility2_slot: BOOST, utility2_slot_quantity: 40 } : Object.fromEntries(Object.entries(m.slots).filter(([, c]) => c === SPLASH).flatMap(([g]) => [[`${g}_slot`, SPLASH], [`${g}_slot_quantity`, 100]]));
  return { name: m.name, level: m.level, ...stats, max_hp: hp, threat: 0, x: 4, y: 1, gold: 5_000, ...slots, ...pots };
};
const L = { result: "loss" as const, turns: 60, dmg: 3_000, used: { [GHP]: 22, [BOOST]: 1 } };
await scenario(
  {
    characters: thu.members.map(charOf),
    bank: { [EP]: 9 },
    gold: 100_000,
    raid: { code: "enchanted_fairy", monster: "pixie", opensIn: 20, hours: 6, total: 10_000_000 },
    setup: () => setStageText(JSON.stringify({ stages: [{ name: "s", fighters: 50, party: { raids: ["enchanted_fairy"] } }] })),
    limits: { actions: 500, minutes: 240 },
  },
  async (t) => {
    const r = t.world.raid!;
    t.world.forceFight("First", L, L, L, { result: "win", turns: 100, dmg: 10_000 });
    const party = { key: "raid:enchanted_fairy@First#1", leader: "First", members: NAMES, p: 0.99, turns: 100, raid: { code: "enchanted_fairy", opens: r.opens, ends: r.ends, gold: 30_000 } };
    for (const n of NAMES) {
      const key = `pl:raid:enchanted_fairy@${n}#1`;
      const take = { gold: 5_000, ...(n === "First" ? { [GHP]: 100, [BOOST]: 40 } : { [SPLASH]: 100 }) };
      const items: QueueItem[] = [
        { id: `${key}:1`, kind: "fight", monster: "pixie", times: 0, done: 0, take, party },
        { id: `${key}:2`, kind: "deposit-all" },
      ];
      items.forEach((it, i) => insertItem(n, it, i));
      startQueue(n);
    }
    plannerOn.value = Object.fromEntries(NAMES.map((n) => [n, true])); // owned once queued: the planner's hook writes the blocks
    await t.run({ until: () => NAMES.every((n) => !queues.value[n]?.items.some((it) => it.kind === "fight")) });
    t.eq((t.journal("party") as unknown as { result: string }[]).map((x) => x.result), ["loss", "loss", "loss"], "three losses, no fourth fight");
    t.eq(NAMES.map((n) => t.calls("use", n).filter((c) => c.code === 200).length), [3, 3, 3], "every member in by an Enchanted Potion from the bank: the way in and after each of the first two losses");
    t.eq(NAMES.filter((n) => (planner.value.blocked[`kill:pixie@${n}`]?.until ?? 0) > Date.now()), NAMES, "the brake blocks the Pixie for each member");
    const end = t.devlog().find((l) => /the party vs Pixie ends: /.test(l)) ?? "";
    t.ok(/ends: the brake vs Pixie: forecast \d+%, won 0 of 3$/.test(end), `the why names forecast and observed, no kit: ${end.slice(end.indexOf("ends:"))}`);
  },
);
