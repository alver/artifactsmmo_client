// S10-03 (F): the stage's lists. The stage file is read at boot (the first read: nothing to compare), then again as it was (no
// record), then with one achievement added to the stage's list: one `stage` record — its field, the code added, nothing removed —
// and a raw line. Then the stage's `short` set: one record from → to. The stage in force (`stage` with `name`) is another kind of line.
import { scenario } from "../harness/index.mts";
import { setStageText } from "../../src/state/stage";

const file = (achievements: string[], short?: number): string => JSON.stringify({ stages: [{ name: "1: to 50", fighters: 50, achievements, ...(short != null ? { short } : {}) }], drop: ["cowhide"] });
await scenario(
  {
    planner: { on: { Pia: true } },
    characters: [{ name: "Pia", level: 10, x: 4, y: 1 }],
    setup: () => setStageText(file(["intermediate_alchemist"])),
    limits: { actions: 400, minutes: 30 },
  },
  async (t) => {
    const lists = (): ReturnType<typeof t.journal> => t.journal("stage").filter((r) => "field" in r);
    setStageText(file(["intermediate_alchemist"]));
    t.eq(lists().length, 0, "the same file read again: no record");
    setStageText(file(["intermediate_alchemist", "amateur_alchemist"]));
    t.eq(lists().map((r) => ({ field: r.field, added: r.added, removed: r.removed })), [{ field: "1: to 50 · achievements", added: ["amateur_alchemist"], removed: undefined }], "one code added: one record with that code");
    setStageText(file(["intermediate_alchemist", "amateur_alchemist"], 4));
    t.eq(lists().slice(1).map((r) => [r.field, r.from, r.to]), [["1: to 50 · short", null, 4]], "a number set: from → to");
    await t.run({ minutes: 2 });
    t.ok(t.devlog().some((l) => l.includes("stage: 1: to 50 · achievements changed +amateur_alchemist")), "a raw line");
    t.eq(lists().length, 2, "no record more while the file stands");
  },
);
