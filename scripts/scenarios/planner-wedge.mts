// Task 120 (C): the watchdog. Pia and Ben gather (their fallbacks); then each queue's head becomes a craft that waits for ore
// nobody brings (a pipelined craft's `wait`: no action, no stall — the item is not the step's) and the fleet stands while the
// game answers. 20 minutes after the last action the minute's look writes one `wedge` record (each hero, since when) and calls
// the service's exit with WEDGE_EXIT (4; scripts/serve.mjs restarts it); never before, and once. On d9ab650: no record, no exit.
import { scenario } from "../harness/index.mts";
import { WEDGE_EXIT, setWedgeExit } from "../../src/state/planner";

const exits: number[] = [];
setWedgeExit((code) => void exits.push(code));
const NAMES = ["Pia", "Ben"];

await scenario(
  {
    planner: { on: { Pia: true, Ben: true } },
    characters: NAMES.map((name) => ({ name, level: 10, x: 4, y: 1, mining_level: 10 })), // on the bank
    limits: { actions: 200, minutes: 60 },
  },
  async (t) => {
    await t.run({ until: () => NAMES.every((n) => t.calls("gathering", n).length >= 2) });
    for (const n of NAMES) t.insert(n, { kind: "craft", code: "copper_bar", quantity: 1, done: 0, wait: true });
    await t.run({ until: () => NAMES.every((n) => /^waiting for/.test(t.q(n).note ?? "")), minutes: 2 });
    const last = Date.now(), n0 = t.calls().length;
    await t.run({ minutes: 19 });
    t.eq([t.calls().length - n0, t.journal("wedge").length, exits], [0, 0, []], "19 minutes standing: no action, no wedge yet");
    await t.run({ minutes: 2 });
    const w = t.journal("wedge");
    t.eq([w.length, exits], [1, [WEDGE_EXIT]], `past 20 minutes: one wedge record, the exit ${WEDGE_EXIT}`);
    t.eq((w[0]?.who ?? []).map((x: { who: string }) => x.who), NAMES, "it names who stood");
    t.ok((w[0]?.who ?? []).every((x: { since: string }) => Math.abs(Date.parse(x.since) - last) < 60_000), `since their last action: ${JSON.stringify(w[0]?.who)}`);
    t.ok(t.devlog().some((l) => l.includes("server wedged — no owned hero acted for 20 min")), "and a raw line");
    await t.run({ minutes: 3 });
    t.eq([t.journal("wedge").length, exits.length], [1, 1], "once");
  },
);
