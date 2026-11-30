// Task 057 (B): a 598 at the altar is any item's 598 (runLoop): the offering looks for its tile again; a second in a row
// skips it and the queue goes on. Pia's accept answers 598 once: accepted on the second look and completed, no pause. Ann's
// answers 598 twice: the offering is skipped and her next item (a gather) runs. Before 057 the 598 paused the queue.
import { scenario } from "../harness/index.mts";
import { log } from "../../src/state/store";

const favor = { target_type: "monster" as const, target_code: "chicken", xp_multiplier: 1.5, drop_multiplier: 1.5 };
const offer = { id: "off-1", category: "combat", type: "monster" as const, level_min: 1, level_max: 10, requirement: { code: "feather", quantity: 2 }, favor };
const MSG = "Seasonal Altar not found on this map.";

await scenario(
  {
    expect598: true, // the altar's answer, on purpose
    characters: [{ name: "Pia", level: 10, x: 4, y: 1, bag: { feather: 2 } }, { name: "Ann", level: 10, x: 4, y: 1, bag: { feather: 2 } }],
    offerings: [offer],
    limits: { actions: 200, minutes: 60 },
  },
  async (t) => {
    t.world.fault({ who: "Pia", action: "offering/accept", n: 1, code: 598, message: MSG });
    t.world.fault({ who: "Ann", action: "offering/accept", n: 2, code: 598, message: MSG });
    for (const name of ["Pia", "Ann"]) t.queue(name, [{ kind: "offering" }, { kind: "gather", code: "copper_ore", resource: "copper_rocks", times: 1, done: 0 }]);
    await t.run();
    const altar = (who: string): [string, number | string][] => t.calls(undefined, who).filter((c) => c.action.startsWith("offering")).map((c) => [c.action, c.code]);

    t.eq(altar("Pia"), [["offering/accept", 598], ["offering/accept", 200], ["offering", 200]], "Pia: one 598, looked again, accepted and completed");
    t.eq(t.world.altar.get("Pia")?.[0]?.status, "completed", "Pia's offering is completed");
    t.ok(log.value.some((e) => e.character === "Pia" && e.text.includes(`${MSG} (code 598) — looking again`)), "Pia: the log says it looks again");

    t.eq(altar("Ann"), [["offering/accept", 598], ["offering/accept", 598]], "Ann: two 598 in a row, no third call");
    t.ok(log.value.some((e) => e.character === "Ann" && e.text.includes("twice in a row (code 598)")), "Ann: the offering skipped, the log says why");

    for (const name of ["Pia", "Ann"]) {
      t.eq(t.q(name), { items: [], running: false }, `${name}: the queue ran to its end`);
      t.eq(t.inv(name, "copper_ore"), 1, `${name}: the gather after the offering ran`);
    }
    t.ok(!log.value.some((e) => /queue paused|network trouble/.test(e.text)), "never paused, never held as network trouble");
  },
);
