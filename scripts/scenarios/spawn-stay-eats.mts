// Task 129 (B, proof 2): the efreet portal's hour with the food banked, on the fake — Fifth of the copy of 12-24 11:05 (its gear worn;
// scripts/fixtures/copy-2026-12-24-1105.json), the bank's 3,544 Cooked Chicken and 821 Cooked Hellhound Meat, the workers' own credits of
// that copy (2,868 chicken and 941 meat: Second's and Fourth's, at the cap, the fleet's; Third's, 277 of the meat, its own), the stage's
// `alone.efreet_sultan` none (the morning of 12-24: no potion), the portal up for an hour. Fifth's take holds the meat its stay's losses
// ask, in the bag's room after the drops; its rest is under a tenth of its trip's seconds (65 kills, no rest).
// On 1114e37 the credits leave the trip no food: 11 kills, 3,127 s of rest.
//   npm run check -- spawn-stay-eats
import { readFileSync } from "node:fs";
import { fieldEvent, scenario } from "../harness/index.mts";
import { setStageText } from "../../src/state/stage";
import { planner } from "../../src/state/planner";
import type { World } from "../../src/plan/planner/types";

const fx = (JSON.parse(readFileSync("scripts/fixtures/copy-2026-12-24-1105.json", "utf8")) as { world: World }).world;
// the fake adds the worn gear's effects to the fields given: its stats and its bag left out (scenarios.md)
const STAT = /^(max_hp|hp|attack_|dmg|res_|critical_strike|haste|wisdom|prospecting|initiative|inventory|cooldown)/;
const fifth = Object.fromEntries(Object.entries(fx.characters.find((c) => c.name === "Fifth")!).filter(([k]) => !STAT.test(k)));
const ach = fx.achievements.find((a) => a.code === "closing_the_gate")!;
const portal = fieldEvent("portal_efreet_sultan", { type: "monster", code: "efreet_sultan" }, -4, 6, 2, 60);

await scenario(
  {
    planner: { on: { First: false, Second: false, Third: false, Fourth: false, Fifth: true }, roles: fx.config.roles },
    characters: [{ ...fifth, name: "Fifth", x: 4, y: 1, layer: "overworld" }, { name: "Second", level: 50, x: 4, y: 1 }, { name: "Third", level: 44, x: 4, y: 1 }, { name: "Fourth", level: 50, x: 4, y: 1 }],
    setup: () => {
      setStageText(JSON.stringify({ stages: [{ name: "5", fighters: 50, achievements: ["closing_the_gate"], alone: { efreet_sultan: [] } }] }));
      planner.value = { ...planner.value, own: { Second: { cooked_hellhound_meat: 132, cooked_chicken: 426 }, Third: { cooked_chicken: 1288, cooked_hellhound_meat: 277 }, Fourth: { cooked_chicken: 1154, cooked_hellhound_meat: 532 } } };
    },
    achievements: [ach],
    events: [portal],
    bank: { cooked_chicken: 3544, cooked_hellhound_meat: 821 },
    limits: { actions: 3000, minutes: 120 },
  },
  async (t) => {
    const end = (): Record<string, unknown> | undefined => t.journal("int-end").find((r) => r.who === "Fifth" && r.cls === "event");
    await t.run({ until: () => !!end(), minutes: 100 });
    const e = end() as { m?: { s: number; by: Record<string, number>; won?: number; wd?: Record<string, number>; used?: Record<string, number> } } | undefined;
    const ev = t.journal("event").find((r) => String(r.code) === "portal_efreet_sultan") as { members?: { who: string; take?: Record<string, number> }[] } | undefined;
    const take = ev?.members?.find((m) => m.who === "Fifth")?.take ?? {};
    const s = e?.m?.s ?? 0, rest = e?.m?.by.rest ?? 0;
    console.log(`Fifth at the portal: ${e?.m?.won ?? 0} kills in ${Math.round(s)} s — fight ${Math.round(e?.m?.by.fight ?? 0)} s, rest ${Math.round(rest)} s, eat ${Math.round(e?.m?.by.eat ?? 0)} s; take ${JSON.stringify(take)}; ate ${JSON.stringify(e?.m?.used ?? {})}`);
    t.ok((take.cooked_hellhound_meat ?? 0) > 0, `Fifth's take holds the hellhound meat: ${JSON.stringify(take)}`);
    t.ok((e?.m?.won ?? 0) >= 50, `its kills counted: ${e?.m?.won ?? 0} (11 on 1114e37)`);
    t.ok(!!e && rest < s / 10, `rest ${Math.round(rest)} s of the trip's ${Math.round(s)} s (fight ${Math.round(e?.m?.by.fight ?? 0)} s, eat ${Math.round(e?.m?.by.eat ?? 0)} s), ${e?.m?.won ?? 0} kills, ate ${JSON.stringify(e?.m?.used ?? {})}`);
  },
);
