// A fight lost behind a fare, on the fake: First (50, the live copy of 12-21's gear and potions) hunts the Sandwarden of Sandwhisper
// Isle (1,000 gold each way) for a listed objective, its belt banked, Third its brewer — several kills a trip (check-traded's 5).
//   - the first fight of a trip lost: First wakes at (0, 0) with the way back's fare alone, the item is skipped, the step ends with no
//     kill — a loss, not an empty end: `end` with how "lost", its line, no `block` record, no strike; the next step sails again;
//   - three trips lost in a row at a forecast near 100%: the fight's own brake ends it (the count goes on from trip to trip) — the
//     Sandwarden blocked for First for 24 h, "forecast …, won 0 of 3".
// An end empty with no fight keeps its block: planner-ends-empty.
// On d8ee112 (the live block of 12-22 06:31): "ended empty: … no sandwarden reachable" — the target blocked 6 h after one loss.
//   npm run check -- loss-behind-fare
import { readFileSync } from "node:fs";
import { achievement, planLines, scenario } from "../harness/index.mts";
import { setStageText } from "../../src/state/stage";
import { planner } from "../../src/state/planner";
import type { World } from "../../src/plan/planner/types";

const fx = (JSON.parse(readFileSync("scripts/fixtures/copy-2026-12-21-1435.json", "utf8")) as { world: World }).world;
// the fake adds the worn gear's effects to a character's fields: its stats are left to the fake (as island-again)
const STATS = /^(max_hp|hp|haste|critical_strike|wisdom|prospecting|initiative|speed|inventory_max_items|attack_\w+|dmg(_\w+)?|res_\w+)$/;
const characters = fx.characters.filter((c) => ["First", "Third"].includes(c.name)).map((c) => ({ ...Object.fromEntries(Object.entries(c).filter(([k]) => !STATS.test(k) && k !== "inventory" && k !== "cooldown_expiration")), x: 4, y: 1, layer: "overworld", name: c.name }));
const bank = { ...Object.fromEntries(fx.bank.filter((b) => b.quantity >= 1 && b.code !== "feather").map((b) => [b.code, Math.floor(b.quantity)])), greater_health_potion: 900, minor_health_potion: 400, small_health_potion: 400, tasks_coin: 20, mithril_platebody: 1, mithril_boots: 1, healing_rune: 1 };

await scenario(
  {
    planner: { on: { First: true, Third: true } },
    characters,
    gold: 400_000, // the way back of a bagful of losses at the forecast (reach.ts strands)
    achievements: [achievement("closing_the_gate", 4, ["combat_kill", "sandwarden", 60])],
    setup: () => setStageText(JSON.stringify({ stages: [{ name: "5", fighters: 50, achievements: ["closing_the_gate"], alone: { sandwarden: ["greater_health_potion"] } }] })),
    bank,
    bounces: true,
    limits: { actions: 1500, minutes: 150 },
  },
  async (t) => {
    const ends = () => t.journal("end").filter((r) => r.who === "First" && String(r.key).startsWith("ach:closing_the_gate"));
    const steps = () => t.journal("step").filter((r) => r.who === "First" && String(r.key).startsWith("ach:closing_the_gate"));
    const blocks = () => t.journal("block").filter((r) => r.who === "First");
    t.world.forceFight("First", { result: "loss", turns: 40 });
    await t.run({ until: () => ends().length > 0 });
    t.ok(Number(steps()[0].units) >= 3, `several kills a trip: ${steps()[0].units}`);
    const e = ends()[0];
    t.eq([e.how, e.units], ["lost", 0], `the trip a loss, not an empty end: ${JSON.stringify(e).slice(0, 260)}`);
    t.eq([blocks().length, planner.value.blocked["ach:closing_the_gate:0@First"]], [0, undefined], "no block of the target");
    // the next trip sails again; a win then a loss is a step like any other
    t.world.forceFight("First", { result: "loss", turns: 40 }, { result: "loss", turns: 40 });
    await t.run({ until: () => blocks().length > 0 || steps().length > 4 });
    t.eq(ends().slice(0, 3).map((r) => r.how), ["lost", "lost", "braked"], "the second trip lost too, the third the brake's");
    const b = blocks()[0];
    t.ok(b && /sandwarden/.test(JSON.stringify(b)) && /won 0 of 3/.test(String(b.why)), `the brake on the third loss, over the trips: ${JSON.stringify(b)}`);
    t.eq(t.calls("fight", "First").filter((c) => c.note === "loss").length, 3, "three losses, no fourth trip");
    t.ok(planLines(t, "First").filter((l) => /ended with its fights lost.* — not blocked: the brake judges it/.test(l)).length === 2, "its line says so, once a lost trip");
    t.ok(!t.q("First").items.some((it) => it.error) && t.q("First").running, "nothing paused, First plays on");
  },
);
