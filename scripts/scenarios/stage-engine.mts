// S10-07: stage.json's `engine`, the core that decides (plan/planner/road.ts CORES; state/stage.ts reads it, planner.ts start
// calls it). A probe core, season 9's rank counted, stands for a second one. Absent: s9 decides; "s9": s9; "bogus": s9, with
// one line on the Stage card and one `defect` record a read (not one a decision); "probe" set while a step runs: the step in
// flight runs as issued (no decision at the change, its end not dropped), and the next decision is the probe's.
import { scenario } from "../harness/index.mts";
import { setStageText, stageView } from "../../src/state/stage";
import { CORES } from "../../src/plan/planner/road";
import { rank } from "../../src/plan/planner/decide";

const calls: string[] = [];
CORES.probe = (name, world, free, asCap) => (calls.push(name), rank(name, world, free, asCap));
const file = (engine?: string): string => JSON.stringify({ ...(engine != null ? { engine } : {}), stages: [{ name: "1: to 50", fighters: 50 }] });
await scenario(
  {
    planner: { on: { Pia: true } },
    characters: [{ name: "Pia", level: 10, x: 4, y: 1 }],
    setup: () => setStageText(file()),
    limits: { actions: 1200, minutes: 600 }, // a fallback step is ~170 gathers, 1.5 h
  },
  async (t) => {
    const steps = (): ReturnType<typeof t.journal> => t.journal("step").filter((r) => r.who === "Pia");
    const defects = (): ReturnType<typeof t.journal> => t.journal("defect").filter((r) => String(r.what).includes("engine"));
    const nextStep = async (): Promise<void> => { const n = steps().length; await t.run({ until: () => steps().length > n }); };
    await nextStep();
    t.eq(calls.length, 0, "no engine: s9 decides, not the probe");
    setStageText(file("s9"));
    await nextStep();
    t.eq(calls.length, 0, "engine s9: s9 decides");
    setStageText(file("bogus"));
    t.eq(defects().map((r) => r.what), ["stage.json engine bogus: not a core, s9 plays"], "a name that is no core: one defect record at the read");
    await nextStep();
    t.eq(calls.length, 0, "engine bogus: s9 decides");
    t.eq(defects().length, 1, "one defect record a read, not one a decision");
    t.ok(stageView.value?.file.unknown.includes("engine bogus (not a core: s9 plays)"), `the Stage card's line: ${JSON.stringify(stageView.value?.file.unknown)}`);
    t.ok(t.devlog().some((l) => l.includes("stage: stage.json read — 1 stages, engine bogus") && l.includes("left out: engine bogus (not a core: s9 plays)")), "the read's raw line names it");
    setStageText(file("bogus"));
    t.eq(defects().length, 2, "read again: one record more");
    // a change while a step runs
    const inFlight = steps().at(-1)!.key as string;
    t.ok(t.q("Pia").items.length > 0, "a step is in flight at the change");
    setStageText(file("probe"));
    t.eq(calls.length, 0, "the change makes no decision");
    t.eq(defects().length, 2, "a core's name: no defect record");
    await nextStep();
    const ended = t.journal("end").find((r) => r.who === "Pia" && r.key === inFlight);
    t.ok(!!ended && !ended.dropped, `the step in flight ended as issued: ${JSON.stringify(ended)}`);
    t.ok(calls.length >= 1 && calls.every((n) => n === "Pia"), `the next decision is the probe's: ${calls.length} calls`);
    t.eq(stageView.value?.file.unknown ?? [], [], "the card's line gone with the name");
  },
);
