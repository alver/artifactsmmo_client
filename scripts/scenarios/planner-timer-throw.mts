// Task 120 (B.3): a timer's throw stops nothing else. 12-21 from 07:29 UTC a check of the five-minute heartbeat threw "Maximum
// call stack size exceeded" every five minutes, uncaught: the checks after it and the tick never ran. Here the stored config's
// expansion cap throws when it is compared (injected: its valueOf) and the bank is nearly full (8 of 18 slots free), so the bank's
// check throws at the boot and at every heartbeat. Each is caught in its own place: one `server` record "timer the bank's check"
// with its stack in the hour (the boot's and the heartbeats'), nothing uncaught; the checks after it run — a pending reward put
// in the bank's place after the boot is claimed by the heartbeat's claim check — and Pia works on. On d9ab650: an uncaught
// exception at the boot and at each heartbeat, and the reward is never claimed.
import { scenario } from "../harness/index.mts";
import { pendingRewards } from "../../src/state/store";

const expansionCap = { valueOf: (): number => { throw new Error("injected: the expansion cap"); } } as unknown as number;

await scenario(
  {
    planner: { on: { Pia: true }, expansionCap },
    characters: [{ name: "Pia", level: 10, x: 4, y: 1, mining_level: 10 }], // on the bank
    bank: { copper_ore: 50, ash_wood: 5, copper_bar: 5, ash_plank: 5, green_slimeball: 5, yellow_slimeball: 5, blue_slimeball: 5, red_slimeball: 5, gold_ore: 5, iron_bar: 5 },
    slots: 18, // 10 codes: 8 free
    gold: 100_000,
    limits: { actions: 400, minutes: 30 },
  },
  async (t) => {
    await t.run({ minutes: 1 });
    // a reward the game holds, read already (as after a party): only the heartbeat's claim check claims it
    const row = { id: "reward-1", account: "harness", source: "achievement", source_id: "chicken_hunt", description: "Chicken Hunt reward", gold: 0, items: [{ code: "copper_ore", quantity: 3 }], created_at: new Date().toISOString(), claimed_at: null };
    t.world.pending.push(row);
    pendingRewards.value = [row];
    await t.run({ until: () => t.calls("claim_item/reward-1").length > 0, minutes: 12 });
    t.ok(t.calls("claim_item/reward-1").length === 1, "the heartbeat's claim check ran after the bank's check threw: the reward is claimed");
    await t.run({ minutes: 6 }); // more heartbeats
    const timers = t.journal("server").filter((r) => r.what === "timer the bank's check");
    t.eq(timers.length, 1, `one record in the hour for the boot's and every heartbeat's throw: ${timers.length}`);
    t.ok(Array.isArray(timers[0]?.stack) && /src\/state\/planner\.ts/.test(timers[0].stack.join(" ")) && timers[0].err === "Error: injected: the expansion cap", `with its stack: ${JSON.stringify(timers[0]?.stack?.slice(0, 4))}`);
    t.eq(t.journal("server").filter((r) => !String(r.what).startsWith("timer ")).map((r) => r.what), [], "nothing uncaught");
    t.ok(t.devlog().filter((l) => l.includes("server timer the bank's check: Error: injected: the expansion cap")).length === 1, "one raw line");
    t.ok(t.calls().filter((c) => c.who === "Pia" && c.action === "gathering").length > 5, "Pia works on");
  },
);
