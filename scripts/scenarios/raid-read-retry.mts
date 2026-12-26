// Task 134 (D): the boot's raid read refused — on the mock service the stage lists the Enchanted Fairy (opening in 5 hours) and the
// first GET /raids/enchanted_fairy answers 429 (as the public bucket answered the Sun's at 12-26 15:30:43, 200 ms after the Fairy's):
// the raid is read again within a minute (not at the hour's poll), the planner's World has it, and the poll is back to its pace (no
// read a minute after). Red on b99e17a: the next read an hour later.
import { scenario } from "../harness/index.mts";
import { world } from "../harness/fake.mts";
import { raids } from "../../src/state/raids";
import { setStageText } from "../../src/state/stage";

await scenario(
  {
    characters: [{ name: "Ann", level: 40, x: 4, y: 1 }],
    raid: { code: "enchanted_fairy", monster: "pixie", opensIn: 300, hours: 6, total: 40_000 },
    setup: () => {
      setStageText(JSON.stringify({ stages: [{ name: "s", fighters: 50, party: { raids: ["enchanted_fairy"] } }] }));
      world.readFail["/raids/enchanted_fairy"] = 1;
    },
    limits: { actions: 50, minutes: 30 },
  },
  async (t) => {
    const t0 = Date.now();
    await t.run({ until: () => !!raids.value.enchanted_fairy, minutes: 3 });
    const at = Date.now() - t0;
    await t.run({ minutes: 1 }); // the dev log's buffer
    t.ok(t.devlog().some((l) => l.includes("raids: /raids/enchanted_fairy answered 429 — not read yet")), "the boot's read refused (429), said");
    t.ok(!!raids.value.enchanted_fairy && at <= 65_000, `read again within a minute: ${Math.round(at / 1000)} s after the refusal`);
    const n = t.world.raidReads;
    await t.run({ minutes: 10 });
    t.eq(t.world.raidReads, n, "then at the poll's pace: no read ten minutes on (the opening hours away)");
  },
);
