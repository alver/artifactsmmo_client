// Task 141 (A): a later spawn takes the hands worth more there. Five owned characters on a Bandit Camp's trip (50,000 lizard kills
// asked: each kill a sliver of its row), then seven minutes later a Strange Apparition (3,000 strange ore asked) that only the two at
// mining 35 can gather: those two leave the camp for the rocks, gather to the rocks' end, and nobody bounces — neither goes back to
// the camp while the rocks are up, and the three others fight on at the camp.
// On the start (23e5dfa) the rocks have no member: "on the trip to bandit_camp".
import { achievement, eventLines, fieldEvent, lizardSet, planLines, scenario } from "../harness/index.mts";

const NAMES = ["Ann", "Ben", "Cat", "Dan", "Eve"], MINERS = ["Ann", "Ben"];
const camp = fieldEvent("bandit_camp", { type: "monster", code: "bandit_lizard" }, 4, 5, 5, 60); // up from 5 to 65 min
const rocks = fieldEvent("strange_apparition", { type: "resource", code: "strange_rocks" }, -4, 12, 12, 40); // from 12 to 52 min

await scenario(
  {
    planner: { on: Object.fromEntries(NAMES.map((n) => [n, true])) },
    characters: NAMES.map((name) => ({ name, level: 40, mining_level: MINERS.includes(name) ? 35 : 20, x: 4, y: 1 })),
    bank: lizardSet(5),
    achievements: [achievement("made_up_chickens", 2, ["combat_kill", "chicken", 2000]), achievement("made_up_lizards", 3, ["combat_kill", "bandit_lizard", 50000]), achievement("made_up_strange", 2, ["gathering", "strange_ore", 3000])],
    limits: { actions: 12000, minutes: 90 },
  },
  async (t) => {
    await t.run({ minutes: 4 });
    t.world.events.push(camp);
    await t.run({ minutes: 8 });
    const tripTo = (n: string, code: string): boolean => t.q(n).items.some((it) => it.id.startsWith(`pl:int:event:${code}@`));
    t.eq(NAMES.filter((n) => tripTo(n, "bandit_camp")), NAMES, "all five on the camp's trip before the rocks");
    t.world.events.push(rocks);
    // every poll while the rocks are up: who is on which trip (a bounce would show a miner on the camp's trip again)
    const back = new Set<string>();
    await t.run({ until: () => { for (const n of MINERS) if (Date.now() > Date.parse(rocks.created_at) + 10 * 60_000 && Date.now() < Date.parse(rocks.expiration) && tripTo(n, "bandit_camp")) back.add(n); return Date.now() > Date.parse(rocks.expiration) + 3 * 60_000; } });
    const line = eventLines(t).find((l) => l.includes("event strange_apparition at")) ?? "";
    const left = eventLines(t).filter((l) => /strange_apparition — (Ann|Ben) leaves bandit_camp/.test(l));
    t.ok(MINERS.every((n) => line.includes(`${n} (leaves bandit_camp`)), `the miners leave the camp for the rocks — ${line.slice(line.indexOf("members:"), line.indexOf("members:") + 400)}`);
    const t0 = Date.parse(rocks.created_at) - Date.parse(camp.created_at) + 5 * 60_000, t1 = t0 + 40 * 60_000;
    const strange = (n: string): number => t.calls("gathering", n).filter((c) => c.t >= t0 && c.t <= t1).length;
    const last = (n: string): number => Math.max(0, ...t.calls("gathering", n).filter((c) => c.t <= t1).map((c) => c.t));
    t.ok(MINERS.every((n) => strange(n) > 20 && last(n) > t1 - 5 * 60_000), `they gather to the rocks' end (${MINERS.map((n) => `${n} ${strange(n)}, last at ${Math.round(last(n) / 60_000)} min`).join("; ")}; the rocks end at ${Math.round(t1 / 60_000)} min)`);
    t.eq(left.length, 2, `the runtime line: ${left[0] ?? "none"}`);
    t.eq([...back], [], "no miner back on the camp's trip while the rocks are up");
    const others = NAMES.filter((n) => !MINERS.includes(n));
    t.ok(others.every((n) => !planLines(t, n).some((l) => l.includes("strange_apparition")) && t.calls("fight", n).filter((c) => c.t >= t0 && c.t <= t1).length > 5), `the other three fight on at the camp (${others.map((n) => t.calls("fight", n).filter((c) => c.t >= t0 && c.t <= t1).length).join(", ")} fights)`);
    t.ok(t.bank("strange_ore") > 0, `the strange ore is in the bank (${t.bank("strange_ore")})`);
  },
);
