// Task 082 (B, C): the game refuses to add to a worn stack (only play can tell; the fake adds as docs/api/openapi.json reads, so
// the refusal is a fault laid in) — as raid-rides, First's take 400 Greater Health (100 worn, 300 in the bag); after the first
// fight every `equip` of First's answers 491: the top-up is refused once, said in one line, and the slot rides as it is — no
// pause; when the worn stack no longer pays a fight the step ends for all as raid-rides' does, "the kit: 0 Greater Health Potion
// left (300 in the bag, not topped up), a fight drinks 24", no block. On 5f40c55 (081) the reset's equip of 400 is refused (484).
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
    await t.run({ until: () => t.journal("party").length >= 1 });
    t.world.fault({ who: "First", action: "equip", n: 50, code: 491, message: "The equipment slot is not empty." });
    await t.run({ until: () => NAMES.every((n) => !queues.value[n]?.items.some((it) => it.kind === "fight")) });
    await t.run({ minutes: 1 }); // the dev log's buffer (task 139: the members leave their fight item within a tick of its end)
    type Rec = { result: string; members: { name: string; before: Record<string, number>; after: Record<string, number> }[] };
    const recs = t.journal("party") as unknown as Rec[], first = (x: Rec) => x.members.find((m) => m.name === "First")!;
    const refused = t.calls("equip", "First").filter((c) => c.code === 491);
    t.ok(refused.length === 1 && t.devlog().some((l) => /the game refused to top up Greater Health Potion from the bag \(491\): the slot rides as it is/.test(l)), `the top-up refused once, said: ${refused.length} refusals`);
    t.ok(recs.length >= 4 && recs.every((x, k) => x.result === "win" && first(x).before[GHP] === 100 - 22 * k), `the slot rode as it was: ${recs.length} fights, stacks ${recs.map((x) => first(x).before[GHP]).join(", ")} → ${first(recs.at(-1)!).after[GHP] ?? 0}`);
    const end = t.devlog().find((l) => /the party vs Pixie ends: /.test(l)) ?? "";
    t.ok(/ends: forecast \d+% at the gate, below the floor \d+% — the kit: \d+ Greater Health Potion left \(300 in the bag, not topped up\), a fight drinks \d+/.test(end), `the end's why: ${end.slice(end.indexOf("ends:"))}`);
    t.ok(!Object.keys(planner.value.blocked).some((k) => k.startsWith("kill:pixie@")) && !t.journal("block").length && !t.journal("pause").length, "no block, no pause");
  },
);
