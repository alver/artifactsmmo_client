// Task 132 (B, D): two parties at one raid in one window on the mock service — the stage lists the God of the Sun (behind its key's door),
// which opens 30 minutes after the start with a pool of 700,000. Ann, Ben and Cy run one party's raid step (Ann leads), Dee and Eve another
// (Dee leads), as state/planner.ts writes them (each party its own key; the fight item with the window; each take its entry's key and its
// ways back — Ann 2, Ben 1, Cy 1, Dee 2, Eve 2 —, the bank's seven: an entry each, then a key from the bank a way back); both stand on
// the Sun's tile before the opening and fight from it. Dee's party (forced): a loss — Dee and Eve rest (the fake's 40 min at 12,000 HP)
// and walk in again on the bank's last two —, a win, a loss: no key left in a bag or the bank, so that party ends alone (no block); Ann's
// goes on winning until the pool is empty and ends with the window. The window's tally counts both parties'
// fights and wins and the two parties, the entries by key member by member. D: the rewards claimed before the window's read (another read
// of the pending items, the claim at once) — the window's `raid` record counts the claim's coins and bags.
// Red on 1117d91 for D (the record's coins 0) and the tally's parties.
import { scenario } from "../harness/index.mts";
import { insertItem, queues, startQueue } from "../../src/state/queue";
import { planner, setPlannerConfig } from "../../src/state/planner";
import { loadPendingRewards } from "../../src/state/sync";
import { setStageText } from "../../src/state/stage";
import { plannerOn } from "../../src/state/store";
import type { QueueItem } from "../../src/plan/queue";

const A = ["Ann", "Ben", "Cy"], B = ["Dee", "Eve"], NAMES = [...A, ...B], KEY = "sonnengott_key";
const tough = { level: 50, max_hp: 12_000, hp: 12_000, attack_water: 300, dmg: 50, res_fire: 80, x: 4, y: 1, gold: 1_000 }; // on the bank; a pair passes the gate
const take: Record<string, number> = { Ann: 2, Ben: 1, Cy: 1, Dee: 2, Eve: 2 };
await scenario(
  {
    characters: NAMES.map((name) => ({ name, ...tough })),
    gold: 100_000,
    bank: { [KEY]: 7 },
    raid: { code: "god_of_the_sun", monster: "sonnengott", opensIn: 30, hours: 12, total: 700_000, late: true }, // no rewards' time read: the window's read waits 15 min
    setup: () => setStageText(JSON.stringify({ stages: [{ name: "s", fighters: 50, party: { raids: ["god_of_the_sun"] } }] })),
    limits: { actions: 900, minutes: 420 },
  },
  async (t) => {
    const r = t.world.raid!;
    const win = { result: "win" as const, turns: 100, dmg: 20_000 }, loss = { result: "loss" as const, turns: 60, dmg: 5_000 };
    t.world.forceFight("Ann", ...Array.from({ length: 40 }, () => win));
    t.world.forceFight("Dee", loss, win, loss);
    const raid = { code: "god_of_the_sun", opens: r.opens, ends: r.ends, gold: 0 };
    for (const [lead, members] of [["Ann", A], ["Dee", B]] as const) {
      const party = { key: `raid:god_of_the_sun@${lead}#1`, leader: lead, members: [...members], p: 0.9, turns: 100, raid };
      for (const n of members) {
        const key = `pl:raid:god_of_the_sun@${n}#1`;
        const items: QueueItem[] = [
          { id: `${key}:1`, kind: "fight", monster: "sonnengott", times: 0, done: 0, take: { [KEY]: take[n] }, party },
          { id: `${key}:2`, kind: "deposit-all" },
        ];
        items.forEach((it, i) => insertItem(n, it, i));
        startQueue(n);
      }
    }
    plannerOn.value = Object.fromEntries(NAMES.map((n) => [n, true])); // owned once queued
    await t.run({ until: () => NAMES.every((n) => !queues.value[n]?.items.some((it) => it.kind === "fight")) });
    await t.run({ minutes: 1 }); // the dev log's buffer
    const recs = t.journal("party") as unknown as { t: string; key: string; result: string }[];
    const of = (lead: string) => recs.filter((x) => x.key === `raid:god_of_the_sun@${lead}#1`);
    t.eq(of("Dee").map((x) => x.result), ["loss", "win", "loss"], "Dee's party: a loss (back in on the spares), a win, a loss");
    t.ok(of("Ann").length >= 30 && of("Ann").every((x) => x.result === "win"), `Ann's party won until the pool was empty (${of("Ann").length} fights)`);
    const opening = (x: { t: string }): number => Date.parse(x.t) - r.opens;
    t.ok(Math.abs(opening(of("Ann")[0])) < 5_000 && Math.abs(opening(of("Dee")[0])) < 5_000 && of("Ann").at(-1)!.t > of("Dee").at(-1)!.t, `both fought at the opening (+${opening(of("Ann")[0])} ms, +${opening(of("Dee")[0])} ms); Ann's went on after Dee's ended`);
    const fights = t.calls("fight");
    t.ok(fights.filter((c) => c.code === 200).every((c) => (c.who === "Ann" && JSON.stringify((c.body as { participants?: string[] }).participants) === '["Ben","Cy"]') || (c.who === "Dee" && JSON.stringify((c.body as { participants?: string[] }).participants) === '["Eve"]')), "each leader fights with its own party");
    t.ok(t.devlog().some((l) => /the party vs Sonnengott ends: no Sonnengott Key in the bank for (Dee|Eve)'s way back in/.test(l)), "Dee's party, no key left, ends alone and says why");
    t.ok(t.devlog().some((l) => /the party vs Sonnengott ends: the raid's window is over/.test(l)), "Ann's ends with the window (the pool empty)");
    const spent = t.journal("spend").filter((x) => x.what === "key" && x.code === KEY);
    t.eq(NAMES.map((n) => spent.filter((x) => x.who === n).length), [1, 1, 1, 2, 2], "the keys spent member by member: an entry each, Dee and Eve a way back each");
    const tally = Object.values(JSON.parse(localStorage.getItem("ammo:v1:raids") ?? "{}") as Record<string, { code: string; fights: number; won: number; lost: number; parties?: string[]; ways?: Record<string, number> }>).find((x) => x.code === "god_of_the_sun");
    t.ok(tally?.fights === of("Ann").length + 3 && tally.won === of("Ann").length + 1 && tally.lost === 2 && tally.parties?.length === 2 && tally.ways?.[KEY] === 7, `the window's tally: both parties' fights and wins, two parties, seven entries by key: ${JSON.stringify(tally)}`);
    t.ok(!Object.keys(planner.value.blocked).some((k) => k.startsWith("kill:sonnengott@") || k.startsWith("raid:god_of_the_sun@")), "no block");
    // D: another read of the pending items before the window's own, the claim at once — the window's record counts what it took
    await loadPendingRewards();
    setPlannerConfig({ on: Object.fromEntries(NAMES.map((n) => [n, true])) });
    await t.run({ until: () => t.journal("raid").some((x) => x.what === "window"), minutes: 180 });
    const claim = t.journal("ach").find((x) => typeof x.claim === "string" && x.claim.startsWith("Raid god_of_the_sun rewards - ")), w = t.journal("raid").find((x) => x.what === "window")!;
    const got = (claim?.items ?? {}) as Record<string, number>;
    t.ok(!!claim && Date.parse(String(claim.t)) < Date.parse(String(w.t)), `claimed before the window's record: ${claim?.claim}`);
    t.eq([w.coins, w.bags, w.parties], [got.enchanted_coin ?? 0, got.small_bag_of_gold ?? 0, 2], "the window's record counts the claim's coins and bags, and its two parties");
    t.ok((w.coins as number) > 0, `coins in the record: ${w.coins}`);
  },
);
