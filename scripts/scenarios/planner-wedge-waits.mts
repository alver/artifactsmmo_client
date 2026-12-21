// Task 120 (C): a wait the code knows is no wedge. Pia (owned, level 1, no role, no achievement) carries a bag full of copper ore
// the full bank holds no stack of (bank-noslot-once's world): each fallback ends `noslot` at once and Pia waits for the bank — no
// action for well over 20 minutes while the game answers, and the watchdog neither writes a `wedge` record nor exits.
import { scenario } from "../harness/index.mts";
import { setWedgeExit } from "../../src/state/planner";

const exits: number[] = [];
setWedgeExit((code) => void exits.push(code));
const BANK = { ash_wood: 5, sunflower: 5, gudgeon: 5, feather: 5 };

await scenario(
  {
    planner: { on: { Pia: true } },
    characters: [{ name: "Pia", level: 1, x: 4, y: 1, bag: { copper_ore: 100 } }], // on the bank
    bank: BANK,
    slots: Object.keys(BANK).length, // full
    limits: { actions: 400, minutes: 60 },
  },
  async (t) => {
    await t.run({ minutes: 5 });
    const n0 = t.calls().length;
    await t.run({ minutes: 30 });
    t.ok(t.devlog().some((l) => l.includes("no step — Pia waits: ")), "Pia waits for the bank");
    t.eq(t.calls().filter((c) => c.who === "Pia" && !c.action.startsWith("offerings")).length - t.calls().slice(0, n0).filter((c) => c.who === "Pia" && !c.action.startsWith("offerings")).length, 0, "no action for 30 minutes");
    t.eq([t.journal("wedge").length, exits], [0, []], "a known wait: no wedge, no exit");
  },
);
