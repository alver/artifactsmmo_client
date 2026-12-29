// Task 139 (B): a boss's party between two wins (the farm's step) — on the mock service Ann (the tank: a ring of threat), Ben and Cy
// stand at the lich (its tile behind the tomb's door), each with Cooked Trout in its take, and win six forced fights of 67 turns (134 s
// of cooldown each): Ann ends each at half her HP, Ben loses 900 in every second fight. Between two fights no rest, no call into a
// cooldown, each member's call one `use` at most and the next fight within 4 s of the cooldown's end where one went out, within 1 s
// where none did — the seconds a win: 134 and at most one call. Each `party` record says its wait.
// Red on 2ff5cf8 (138): two `use` calls a meal (the units under the deficit, then one for the rest), the leader looking every 5 s.
import { scenario } from "../harness/index.mts";
import { insertItem, queues, startQueue } from "../../src/state/queue";
import { plannerOn } from "../../src/state/store";
import type { QueueItem } from "../../src/plan/queue";

const NAMES = ["Ann", "Ben", "Cy"], TROUT = "cooked_trout", CYCLE = 134_000;
const strong = { level: 40, max_hp: 4_000, hp: 4_000, attack_fire: 300, dmg: 50, res_fire: 40, res_earth: 40, x: 9, y: 8, layer: "underground", bag: { [TROUT]: 60 } };
await scenario(
  {
    characters: NAMES.map((name) => ({ name, ...strong, ...(name === "Ann" ? { threat: 50 } : {}) })),
    bank: { lich_tomb_key: 10 },
    limits: { actions: 400, minutes: 60 },
  },
  async (t) => {
    t.world.forceFight("Ann", ...Array.from({ length: 6 }, (_, k) => ({ result: "win" as const, turns: 67, hpLost: { Ann: 2_000, ...(k % 2 ? { Ben: 900 } : {}) } })));
    const party = { key: "party:lich@Ann#1", leader: "Ann", members: NAMES, p: 0.99, turns: 67 };
    for (const n of NAMES) {
      const key = `pl:party:lich@${n}#1`;
      const items: QueueItem[] = [{ id: `${key}:1`, kind: "fight", monster: "lich", times: 6, done: 0, take: { [TROUT]: 60 }, party }, { id: `${key}:2`, kind: "deposit-all" }];
      items.forEach((it, i) => insertItem(n, it, i));
      startQueue(n);
    }
    plannerOn.value = Object.fromEntries(NAMES.map((n) => [n, true])); // owned once queued
    await t.run({ until: () => NAMES.every((n) => !queues.value[n]?.items.some((it) => it.kind === "fight")) });
    const fights = t.calls("fight", "Ann").filter((c) => c.code === 200);
    t.ok(fights.length === 6, `six wins (${fights.length})`);
    const gaps = fights.slice(1).map((f, k) => {
      const between = t.calls().filter((c) => NAMES.includes(c.who) && c.t > fights[k].t && c.t < f.t);
      return { gap: f.t - (fights[k].t + CYCLE), n: between.length, most: Math.max(0, ...NAMES.map((n) => between.filter((c) => c.who === n).length)), what: between.map((c) => `${c.who} ${c.action}${c.action === "use" ? ` ×${(c.body as { quantity: number }).quantity}` : ""}${c.code !== 200 ? ` (${c.code})` : ""}`).join(", ") };
    });
    t.ok(gaps.every((g) => g.gap >= 0 && g.gap <= (g.n ? 4_000 : 1_000) && g.most <= 1 && !/rest|\(499\)/.test(g.what)), `each next fight within 1 s of the cooldown's end, 4 s where one call each went out: ${gaps.map((g) => `+${(g.gap / 1000).toFixed(1)} s (${g.what || "none"})`).join("; ")}`);
    const sec = (fights.at(-1)!.t - fights[0].t) / 1000 / (fights.length - 1);
    t.ok(sec <= 138, `the seconds a win: ${sec.toFixed(1)} (the cooldown 134)`);
    const recs = t.journal("party") as unknown as { wait?: { s: number } }[];
    t.ok(recs.slice(1).every((x, k) => !!x.wait && Math.abs(x.wait.s - gaps[k].gap / 1000) <= 0.5), `each party record says its wait: ${recs.map((x) => x.wait?.s ?? "—").join(", ")}`);
  },
);
