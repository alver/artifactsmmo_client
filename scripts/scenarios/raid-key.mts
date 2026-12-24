// Task 128 (A): the raid behind a key on the mock service — the stage lists the God of the Sun, which opens 30 minutes after the start;
// its tiles stand behind a transition that costs a Sonnengott Key a character. Ann, Ben and Cy run the raid's step as state/planner.ts
// writes it (the party's fight item with the window, each take its entry's key and its ways back — Ann 2, Ben 1, Cy 1 —, no gold; then
// the deposit), three keys in the bank, Ann's two and Ben's one in their bags. Cy takes its entry's key from the bank; each walks
// through the keyed transition (a key spent, a `spend` record with its step) and stands on the Sun's tile before the opening; Ann
// fights (forced): a loss — every member wakes at (0, 0); Ann walks in on its bag's spare, Ben and Cy take the bank's last two —, a
// win, a loss again: no key in a bag, none in the bank, so the step ends for all with the why, no block, nothing withdrawn and put
// back. No gold moves; the window's tally counts six entries by key, no tolls. Red on ab09b4e: the runner took no key for a raid (a boss's alone) — no entry, no fight.
import { scenario } from "../harness/index.mts";
import { insertItem, queues, startQueue } from "../../src/state/queue";
import { planner } from "../../src/state/planner";
import { setStageText } from "../../src/state/stage";
import { plannerOn } from "../../src/state/store";
import type { QueueItem } from "../../src/plan/queue";

const NAMES = ["Ann", "Ben", "Cy"], KEY = "sonnengott_key";
const bag = (n: number) => [{ slot: 1, code: KEY, quantity: n }];
const tough = { level: 50, max_hp: 6_000, hp: 6_000, attack_water: 300, dmg: 50, res_fire: 80, x: 4, y: 1, gold: 1_000 }; // on the bank
const keys: Record<string, number> = { Ann: 2, Ben: 1, Cy: 0 }, take: Record<string, number> = { Ann: 2, Ben: 1, Cy: 1 };
await scenario(
  {
    characters: NAMES.map((name) => ({ name, ...tough, ...(keys[name] ? { inventory: bag(keys[name]) } : {}) })),
    gold: 100_000,
    bank: { [KEY]: 3 },
    raid: { code: "god_of_the_sun", monster: "sonnengott", opensIn: 30, hours: 12, total: 2_000_000 },
    setup: () => setStageText(JSON.stringify({ stages: [{ name: "s", fighters: 50, party: { raids: ["god_of_the_sun"] } }] })),
    limits: { actions: 400, minutes: 300 },
  },
  async (t) => {
    const r = t.world.raid!;
    const win = { result: "win" as const, turns: 100, dmg: 20_000 }, loss = { result: "loss" as const, turns: 60, dmg: 5_000 };
    t.world.forceFight("Ann", loss, win, loss, win);
    const party = { key: "raid:god_of_the_sun@Ann#1", leader: "Ann", members: NAMES, p: 0.9, turns: 100, raid: { code: "god_of_the_sun", opens: r.opens, ends: r.ends, gold: 0 } };
    for (const n of NAMES) {
      const key = `pl:raid:god_of_the_sun@${n}#1`;
      const items: QueueItem[] = [
        { id: `${key}:1`, kind: "fight", monster: "sonnengott", times: 0, done: 0, take: { [KEY]: take[n] }, party },
        { id: `${key}:2`, kind: "deposit-all" },
      ];
      items.forEach((it, i) => insertItem(n, it, i));
      startQueue(n);
    }
    plannerOn.value = Object.fromEntries(NAMES.map((n) => [n, true])); // owned once queued: a block would be written for them
    await t.run({ until: () => NAMES.every((n) => !queues.value[n]?.items.some((it) => it.kind === "fight")) });
    await t.run({ minutes: 1 }); // the dev log's buffer
    const recs = t.journal("party") as unknown as { result: string; members: { at: { x: number; y: number; layer?: string } }[] }[];
    t.eq(recs.map((x) => x.result), ["loss", "win", "loss"], "a loss (back in on the keys), a win, a loss: the step went on after the first");
    t.ok(recs[1].members.every((m) => m.at.x === 7 && m.at.y === 1 && m.at.layer === "underground"), "back on the Sun's tile (7, 1) after the loss: the win's record");
    const spent = t.journal("spend").filter((x) => x.what === "key" && x.code === KEY);
    t.ok(spent.length >= 6 && spent.every((x) => x.via === "underground:7,3" && String(x.for).startsWith("pl:raid:god_of_the_sun@")), `each entry a key at the keyed transition, with its step (${spent.length}: ${NAMES.map((n) => spent.filter((x) => x.who === n).length).join(", ")})`);
    const fights = t.calls("fight");
    t.ok(fights[0].code === 200 && fights[0].t >= 30 * 60_000 - 2_000, `the first fight at the opening (+${Math.round(fights[0].t / 60_000)} min)`);
    const keyOut = (n: string, before = Infinity) => t.calls("bank/withdraw/item", n).filter((c) => c.code === 200 && c.t < before && JSON.stringify(c.body).includes(KEY)).length;
    t.eq(NAMES.map((n) => keyOut(n, fights[0].t)), [0, 0, 1], "the entry: Ann and Ben on the keys in their bags, Cy took its own from the bank");
    t.eq(NAMES.map((n) => keyOut(n)), [0, 1, 2], "after the first loss Ann walked in on its bag's spare, Ben and Cy took the bank's last two");
    t.eq(t.bank(KEY), 0, "the three banked keys spent; after the second loss none is left — and none withdrawn and put back");
    t.ok(t.devlog().some((l) => /the party vs Sonnengott ends: no Sonnengott Key in the bank for (Ann|Ben|Cy)'s way back in/.test(l)), "none left: the step ends for all and says why");
    // the window's tally (raids.ts raidEntry, persisted under ammo:v1:raids): six entries by key, none by the fare
    const tally = Object.values(JSON.parse(localStorage.getItem("ammo:v1:raids") ?? "{}") as Record<string, { code: string; ways?: Record<string, number>; tolls: number }>).find((x) => x.code === "god_of_the_sun");
    t.ok(tally?.ways?.[KEY] === 6 && tally.tolls === 0, `the window counts six entries by key, no tolls: ${JSON.stringify({ ways: tally?.ways, tolls: tally?.tolls })}`);
    t.ok(!Object.keys(planner.value.blocked).some((k) => k.startsWith("kill:sonnengott@") || k.startsWith("raid:god_of_the_sun@")), "no block");
    t.eq(NAMES.map((n) => t.calls("bank/withdraw/gold", n).length), [0, 0, 0], "no gold fetched");
    t.eq(t.world.gold + NAMES.reduce((g, n) => g + t.world.chars.get(n)!.gold, 0), 103_000, "no gold spent (the deposit banks the bags' gold)");
  },
);
