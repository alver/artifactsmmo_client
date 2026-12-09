// Task 098 (B): a take never fills the bag — the raid's pull of 12-08 on the mock service. Thursday's trio
// (scripts/fixtures/raid-2026-12-03.json: base stats, the kept plan's sets) on the bank, the Enchanted Fairy opening 20 minutes
// after the start, the way in by the Enchanted Potion (no gold, the purse at 0). Fourth stands as on 12-08: a pickaxe in his hand,
// a bag of 207; his raid set holds the Obsidian Battleaxe (inventory_space −25) and his take is the one the planner made on
// 23dcbac — 302 Health Splash, 1 Greater Health, 2 Enchanted Potions — so 202 potions and the two ways in ride into a bag of 182.
// The reset wears the axe and a stack, takes the two Enchanted Potions first, then the splash the bag holds beside a unit of room
// (179 of the 202): Fourth walks in by his potion and the party fights. On 23dcbac the reset withdrew 182 splash, the Enchanted
// Potions no longer fitted and runParty ended the party for all: "Fourth's bag is full".
import { readFile } from "node:fs/promises";
import { scenario } from "../harness/index.mts";
import { insertItem, queues, startQueue } from "../../src/state/queue";
import { setStageText } from "../../src/state/stage";
import { characters, plannerOn } from "../../src/state/store";
import type { EffectiveStats } from "../../src/sim/types";
import type { QueueItem } from "../../src/plan/queue";

const thu = JSON.parse(await readFile("scripts/fixtures/raid-2026-12-03.json", "utf8")) as { members: { name: string; level: number; base: EffectiveStats; slots: Record<string, string> }[] };
const SPLASH = "health_splash_potion", GHP = "greater_health_potion", BOOST = "health_boost_potion", EP = "enchanted_potion", AXE = "obsidian_battleaxe";
const NAMES = thu.members.map((m) => m.name);
const wearOf = (m: (typeof thu.members)[number]): Record<string, string> => Object.fromEntries(Object.entries(m.slots).filter(([g]) => !g.startsWith("utility")));
/** A member at its base stats in its set (the fake adds each piece's stats), no potion worn; Fourth at 12-08's level, a pickaxe for the axe. */
const charOf = (m: (typeof thu.members)[number]) => {
  const { hp, ...stats } = m.base;
  const slots = Object.fromEntries(Object.entries(wearOf(m)).map(([g, c]) => [`${g}_slot`, m.name === "Fourth" && g === "weapon" ? "gold_pickaxe" : c]));
  return { name: m.name, level: m.name === "Fourth" ? 37 : m.level, ...stats, max_hp: hp, threat: 0, x: 4, y: 1, gold: 0, ...slots };
};
/** Fourth's take is 12-08's `wd`; the others their Thursday potions, a stack each (the leader's gate reads them), and the ways in. */
const takeOf = (name: string): Record<string, number> => (name === "Fourth" ? { [SPLASH]: 302, [GHP]: 1, [EP]: 2 } : name === "First" ? { [GHP]: 100, [BOOST]: 20, [EP]: 2 } : { [SPLASH]: 100, [EP]: 2 });
await scenario(
  {
    characters: thu.members.map(charOf),
    bank: { [SPLASH]: 500, [GHP]: 105, [BOOST]: 20, [EP]: 6, [AXE]: 1 },
    gold: 100_000,
    raid: { code: "enchanted_fairy", monster: "pixie", opensIn: 20, hours: 6, total: 10_000_000 },
    setup: () => setStageText(JSON.stringify({ stages: [{ name: "s", fighters: 50, party: { raids: ["enchanted_fairy"] } }] })),
    limits: { actions: 400, minutes: 240 },
  },
  async (t) => {
    const r = t.world.raid!;
    // Fourth's bag as on 12-08: 207 in his mining set, whatever the fake's level formula says
    const f = t.world.chars.get("Fourth")!;
    f.inventory_max_items = 207;
    characters.value = { ...characters.value, Fourth: { ...characters.value.Fourth!, inventory_max_items: 207 } };
    const win = { result: "win" as const, turns: 100, dmg: 10_000 }, loss = { result: "loss" as const, turns: 60, dmg: 2_000 };
    t.world.forceFight("First", win, win, loss, loss);
    const party = { key: "raid:enchanted_fairy@First#1", leader: "First", members: NAMES, p: 0.99, turns: 100, raid: { code: "enchanted_fairy", opens: r.opens, ends: r.ends, gold: 0 } };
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
    let atFight: { bag: number; held: number } | undefined;
    await t.run({ until: () => {
      if (!atFight && t.calls("fight", "First").length) { const c = characters.value.Fourth!; atFight = { bag: c.inventory_max_items, held: (c.inventory ?? []).reduce((s, x) => s + (x.code ? x.quantity : 0), 0) }; }
      return NAMES.every((n) => !queues.value[n]?.items.some((it) => it.kind === "fight"));
    } });
    await t.run({ minutes: 1 }); // the dev log's buffer
    const wd = t.calls("bank/withdraw/item", "Fourth").filter((c) => c.code === 200).flatMap((c) => c.body as { code: string; quantity: number }[]).filter((x) => [SPLASH, GHP, EP].includes(x.code)).map((x) => `${x.code} ×${x.quantity}`);
    t.eq(wd, [`${SPLASH} ×100`, `${GHP} ×1`, `${EP} ×2`, `${SPLASH} ×179`], "Fourth's take: the stacks with the set, the two ways in, then the splash the bag of 182 holds beside them and a unit of room (179 of the 202)");
    const ends = t.devlog().filter((l) => l.includes("the party vs Pixie ends: "));
    t.ok(!ends.some((l) => l.includes("bag is full")), `no end on a full bag: ${ends.map((l) => l.slice(l.indexOf("ends: "))).join(" | ") || "no end line"}`);
    const recs = t.journal("party") as unknown as { result: string; members: { name: string; at: { x: number; y: number } }[] }[];
    t.ok(recs.length === 4 && recs[0].members.some((m) => m.name === "Fourth" && m.at.x === -4 && m.at.y === 10), `the party walked in and fought: ${recs.map((x) => x.result).join(", ") || "no fight"}; Fourth on the tile at the first`);
    t.ok(atFight?.bag === 182 && atFight.held < atFight.bag, `at the first fight the axe is worn, his bag is 182 and has room: ${atFight?.held ?? "—"} of ${atFight?.bag ?? "—"}`);
    t.eq(t.calls("use", "Fourth").filter((c) => c.code === 200 && (c.body as { code?: string }).code === EP).length, 2, "Fourth used his entry's potion, and his way back after the loss");
  },
);
