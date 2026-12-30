// Task 023, settled point 2 (c): an event member's kills are the lesser of what the spawn's time gives and what its take
// pays for. Report 022, section 2: the eight trips of 11-22 that fought were planned for about 289 kills and made 92, each
// drinking its whole take in 8–13 fights and ending "ran dry" — so fewer members were sent than the demand needed. Here the
// full moon vampire wants 20 kills; Ann, Bob and Cid (combat 30, a steel battleaxe each) win it only with health potions, at
// about 12 a kill, and the bank holds 200 — task 136 (B): a stack worn and the rest in the bag, so the stock, not a stack, ends her
// kills: Ann goes for the 13 the 200 buy of the 35 the hour gives (188 taken), and the 12 left buy Bob and Cid no kill — no member,
// one trip; task 141 (B): the 12 are Ann's next trips' (a claim on the stock), and Bob and Cid stop at the gate on what is left. The line states those numbers. (Before 136 a stack bought 6: Ann 6, Bob 6, Cid's 26 one kill.)
import { achievement, eventLines, fieldEvent, scenario } from "../harness/index.mts";

const spawn = fieldEvent("full_moon", { type: "monster", code: "full_moon_vampire" }, 10, 8, 5); // up from 5 to 65 min

await scenario(
  {
    planner: { on: { Ann: true, Bob: true, Cid: true } },
    // task 025: alchemy 30 — the health potion's chain is finite only for a fleet that can brew it (∞ otherwise: never drunk)
    characters: ["Ann", "Bob", "Cid"].map((name) => ({ name, level: 30, x: 4, y: 1, alchemy_level: 30 })),
    bank: { steel_battleaxe: 3, health_potion: 200 },
    achievements: [achievement("made_up_ore", 2, ["gathering", "copper_ore", 1200]), achievement("made_up_vampires", 3, ["combat_kill", "full_moon_vampire", 20])],
    limits: { actions: 3000, minutes: 60 },
  },
  async (t) => {
    await t.run({ minutes: 4 });
    t.world.events.push(spawn);
    await t.run({ until: () => eventLines(t).length > 0 });
    await t.run({ minutes: 1 });
    const line = eventLines(t)[0] ?? "";
    // task 141 (B): the stock's last potions are Ann's next trips' (a claim before Bob and Cid), so they stop at the gate
    t.ok(/members: Ann \(≈13 kills in \d+ min with 188 Health Potion \(its stacks buy 13; the spawn's time 35; the bank keeps \d+ Health Potion for its next trips\)\)/.test(line), `Ann goes for the 13 kills the stock buys, past a stack: ${line}`);
    const none = (n: string): boolean => line.includes(`${n} — its stacks buy 0 kills`) || line.includes(`${n} — gate: no admitted win on the pool the members before it left`);
    t.ok(none("Bob") && none("Cid"), "what Ann leaves buys Bob and Cid no kill: no member");
    const trips = ["Ann", "Bob", "Cid"].map((n) => t.q(n).items.filter((it) => it.id.startsWith("pl:int:event:")).length > 0);
    t.eq(trips, [true, false, false], "one trip");
  },
);
