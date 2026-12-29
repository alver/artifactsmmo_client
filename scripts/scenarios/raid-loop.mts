// Task 139 (B): a raid's window used whole — on the mock service two parties stand on the Enchanted Fairy's tile before its opening
// (scripts/fixtures/raid-2026-12-03.json: First, Fifth and Fourth at their base stats in their sets, First leads; Second and Third
// and Sixth copies of First, Fifth and Fourth, Second leads); the window is 818 s. Forced wins of 100 turns (200 s of cooldown each): each tank ends a
// fight at half its HP, Cooked Rat Meat in hand, its Greater Health and Health Boost worn; Fourth and Sixth, struck in every second fight
// (40% of their HP), hold Rat Meat too; the others' Health Splash drains 30 a fight from 100 — the plan's drink a fight is 30,
// so a slot of 40 still lasts the next fight. The
// fights' clock: each party's first call within 1 s of the opening; each next within 1 s of the slowest cooldown's end where no member
// calls between, within 4 s where some eat or top up (one call each, in the same breath); no rest; a top-up only under 36 (30 ×
// MARGIN); each party plays the five fights that fit (4 × 204 s ≤ 818). Each `party` record says its wait.
// Red on 2ff5cf8 (138): the first call on the waiting tick, two `use` calls a meal, the leader looking every 5 s, a top-up at 40.
import { readFile } from "node:fs/promises";
import { scenario } from "../harness/index.mts";
import { T0 } from "../harness/clock.mts";
import { insertItem, queues, startQueue } from "../../src/state/queue";
import { setStageText } from "../../src/state/stage";
import { plannerOn } from "../../src/state/store";
import type { EffectiveStats } from "../../src/sim/types";
import type { QueueItem } from "../../src/plan/queue";

type M = { name: string; level: number; base: EffectiveStats; slots: Record<string, string> };
const thu = JSON.parse(await readFile("scripts/fixtures/raid-2026-12-03.json", "utf8")) as { members: M[] };
const RAT = "cooked_rat_meat", SPLASH = "health_splash_potion", CYCLE = 200_000, WINDOW = 818;
const by = (n: string): M => thu.members.find((m) => m.name === n)!;
const A = [by("First"), by("Fifth"), by("Fourth")], B = [{ ...by("First"), name: "Second" }, { ...by("Fifth"), name: "Third" }, { ...by("Fourth"), name: "Sixth" }];
const ALL = [...A, ...B], NAMES = ALL.map((m) => m.name), DRINKS = new Set(["Fifth", "Third", "Fourth", "Sixth"]);
/** A member at its base stats wearing its set (the fake adds each piece's stats), on the Fairy's tile: the tank its Greater Health and
 *  Health Boost, the others their splash (Fifth's Greater Health off, as Thursday's kept plan), each at 100; a splash stack in the bag. */
const charOf = (m: M) => {
  const { hp, ...stats } = m.base;
  const slots = Object.fromEntries(Object.entries(m.slots).filter(([g]) => !g.startsWith("utility")).map(([g, c]) => [`${g}_slot`, c]));
  const pots = Object.entries(m.slots).filter(([g, c]) => g.startsWith("utility") && (DRINKS.has(m.name) ? c === SPLASH : true));
  return { name: m.name, level: m.level, ...stats, max_hp: hp, threat: 0, x: -4, y: 10, gold: 1_000, ...slots, ...Object.fromEntries(pots.flatMap(([g, c]) => [[`${g}_slot`, c], [`${g}_slot_quantity`, 100]])), bag: { [RAT]: 20, ...(DRINKS.has(m.name) ? { [SPLASH]: 100 } : {}) } };
};
await scenario(
  {
    characters: ALL.map(charOf),
    gold: 100_000,
    raid: { code: "enchanted_fairy", monster: "pixie", opensIn: 5, hours: WINDOW / 3600, total: 100_000_000 },
    setup: () => setStageText(JSON.stringify({ stages: [{ name: "s", fighters: 50, party: { raids: ["enchanted_fairy"] } }] })),
    limits: { actions: 600, minutes: 90 },
  },
  async (t) => {
    const r = t.world.raid!, max = (n: string): number => t.world.chars.get(n)!.max_hp;
    const win = (k: number, tank: string, struck: string) => ({ result: "win" as const, turns: 100, dmg: 1_000, used: { [SPLASH]: 30 }, hpLost: { [tank]: Math.round(max(tank) / 2), ...(k % 2 ? { [struck]: Math.round(0.4 * max(struck)) } : {}) } });
    t.world.forceFight("First", ...Array.from({ length: 8 }, (_, k) => win(k, "First", "Fourth")));
    t.world.forceFight("Second", ...Array.from({ length: 8 }, (_, k) => win(k, "Second", "Sixth")));
    const raid = { code: "enchanted_fairy", opens: r.opens, ends: r.ends, gold: 0 };
    for (const ms of [A, B]) {
      const lead = ms[0].name, members = ms.map((m) => m.name);
      const party = { key: `raid:enchanted_fairy@${lead}#1`, leader: lead, members, p: 0.99, turns: 100, raid, use: Object.fromEntries(members.filter((n) => DRINKS.has(n)).map((n) => [n, { [SPLASH]: 30 }])) };
      for (const n of members) {
        const key = `pl:raid:enchanted_fairy@${n}#1`;
        const items: QueueItem[] = [
          { id: `${key}:1`, kind: "fight", monster: "pixie", times: 0, done: 0, take: { [RAT]: 20, ...(DRINKS.has(n) ? { [SPLASH]: 200 } : {}) }, party },
          { id: `${key}:2`, kind: "deposit-all" },
        ];
        items.forEach((it, i) => insertItem(n, it, i));
        startQueue(n);
      }
    }
    plannerOn.value = Object.fromEntries(NAMES.map((n) => [n, true])); // owned once queued
    await t.run({ until: () => NAMES.every((n) => !queues.value[n]?.items.some((it) => it.kind === "fight")) });
    const at = (c: { t: number }): number => T0 + c.t; // a call's instant
    const inWindow = t.calls().filter((c) => at(c) >= r.opens - 60_000 && at(c) <= r.ends);
    type Rec = { key: string; wait?: { s: number; by: Record<string, number> }; members: { name: string; before: Record<string, number>; after: Record<string, number> }[] };
    const recs = t.journal("party") as unknown as Rec[];
    for (const ms of [A, B]) {
      const lead = ms[0].name, members = ms.map((m) => m.name);
      const fights = inWindow.filter((c) => c.action === "fight" && c.who === lead && c.code === 200);
      t.ok(fights.length === 5, `${lead}'s party plays the five fights that fit in ${WINDOW} s (${fights.length})`);
      const first = at(fights[0]) - r.opens;
      t.ok(first >= 0 && first <= 1_000, `${lead}'s first call ${first} ms after the opening`);
      const gaps = fights.slice(1).map((f, k) => {
        const between = inWindow.filter((c) => members.includes(c.who) && c.t > fights[k].t && c.t < f.t && c.action !== "fight");
        const calls = members.map((n) => between.filter((c) => c.who === n).length);
        return { gap: f.t - (fights[k].t + CYCLE), calls: between.length, most: Math.max(...calls), what: between.map((c) => `${c.who} ${c.action}`).join(", ") };
      });
      t.ok(gaps.every((g) => g.gap >= 0 && g.gap <= (g.calls ? 4_000 : 1_000) && g.most <= 1), `${lead}'s each next fight within 1 s of the cooldown's end, 4 s where one call each went out: ${gaps.map((g) => `+${(g.gap / 1000).toFixed(1)} s (${g.what || "none"})`).join("; ")}`);
      const mine = recs.filter((x) => x.key === `raid:enchanted_fairy@${lead}#1`);
      t.ok(mine.length === 5 && mine[0].wait!.s <= 1 && mine.slice(1).every((x, k) => !!x.wait && Math.abs(x.wait.s - gaps[k].gap / 1000) <= 0.5), `each party record says its wait: ${mine.map((x) => JSON.stringify(x.wait)).join(" ")}`);
      for (const n of members.filter((x) => DRINKS.has(x))) {
        const st = mine.map((x) => ({ b: x.members.find((y) => y.name === n)!.before[SPLASH] ?? 0, a: x.members.find((y) => y.name === n)!.after[SPLASH] ?? 0 }));
        t.ok(st.slice(1).every((s, k) => (st[k].a < 36 ? s.b > st[k].a : s.b === st[k].a)) && st.some((s) => s.b === 40), `${n}'s slot topped up only under 36 — a 40 rides into the next fight: ${st.map((s) => `${s.b}→${s.a}`).join(", ")}`);
      }
    }
    t.ok(!inWindow.some((c) => c.action === "rest" && NAMES.includes(c.who)), `no rest inside the window (${inWindow.filter((c) => c.action === "rest").map((c) => c.who).join(", ") || "none"})`);
    const uses = inWindow.filter((c) => c.action === "use" && NAMES.includes(c.who));
    t.ok(uses.length > 0 && uses.every((c) => (c.body as { code: string }).code === RAT), `the meals: ${uses.map((c) => `${c.who} ×${(c.body as { quantity: number }).quantity}`).join(", ")}`);
  },
);
