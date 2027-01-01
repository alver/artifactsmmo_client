// Task 146 (A): the farm waiting on its potions, one leaf at nil — on the fake. The five as on the 00:00 snapshot of 01-01
// (scripts/fixtures/world-2027-01-01-0000.json: their levels, gear and the bank; the stat fields left to the fake's gear), on the bank, the
// planner on for all; the stage as it stood (the Sandwhisper Empress farmed with its thirds) less its `alone` lines (no belt holds First's rule
// `kit` above the farm). No raid read (no kit); the farm's other potions
// banked whole (2,000 Air Res, Fire Res, Health Boost), no Health Splash, the stage's drop codes gone; of the splash's leaves 600 Nettle Leaf and
// 600 Algae banked (a few hundred brews, far under the farm's day), no Sunflower. Each worker's first leaf of the splash is the Sunflower (the
// leaf that bounds the brew; the Nettle next once the Sunflower pays more brews), none the Algae; Third brews the splash as the banked leaves
// pay a batch; the farm's party fights once a win's potions are held.
// Red on 2f0f73f: the leaves go by key (the Algae, then the Nettle, to the end of the farm's shortfall), no Sunflower is gathered, nothing is
// brewed and the farm never starts.  npm run check -- farm-leaf-nil
import { readFileSync } from "node:fs";
import { scenario } from "../harness/index.mts";
import { setStageText } from "../../src/state/stage";
import type { Character } from "../../src/types/api";
import type { World } from "../../src/plan/planner/types";

const fx = (JSON.parse(readFileSync("scripts/fixtures/world-2027-01-01-0000.json", "utf8")) as { world: World }).world;
const HS = "health_splash_potion", NAMES = fx.characters.map((c) => c.name);
const STATS = /^(max_hp|hp|haste|critical_strike|wisdom|prospecting|initiative|speed|inventory_max_items|attack_\w+|dmg(_\w+)?|res_\w+)$/;
const characters = fx.characters.map((c) => ({ ...Object.fromEntries(Object.entries(c).filter(([k]) => !STATS.test(k) && k !== "inventory" && k !== "cooldown_expiration" && !/^utility\d_slot(_quantity)?$/.test(k))), x: 4, y: 1, layer: "overworld", cooldown: 0 }) as unknown as Partial<Character> & { name: string });
const SET: Record<string, number> = { [HS]: 0, sunflower: 0, nettle_leaf: 600, algae: 600, air_res_potion: 2000, fire_res_potion: 2000, health_boost_potion: 2000 };
const bank: Record<string, number> = Object.fromEntries([...fx.bank.filter((b) => b.quantity >= 1 && !(b.code in SET) && !(fx.drop ?? []).includes(b.code)).map((b) => [b.code, Math.floor(b.quantity)] as const), ...Object.entries(SET).filter(([, q]) => q > 0)]);
const gathered = (t: { calls: (a?: string, w?: string) => { who: string; code: unknown; t: number }[] }, who: string) => t.calls("gathering", who).filter((c) => c.code === 200);

await scenario(
  {
    planner: { ...fx.config, on: Object.fromEntries(NAMES.map((n) => [n, true])) },
    bounces: true,
    characters,
    gold: fx.bankGold,
    bank,
    achievements: fx.achievements,
    setup: () => setStageText(JSON.stringify({ stages: fx.stages!.map((x) => ({ ...x, alone: {} })), potions: fx.potions })),
    limits: { actions: 20000, minutes: 240 },
  },
  async (t) => {
    const party = () => t.calls("fight").filter((c) => c.code === 200 && !!(c.body as { participants?: string[] })?.participants?.length);
    await t.run({ until: () => party().length > 0, minutes: 230 });
    const brews = t.calls("crafting").filter((c) => c.code === 200 && (c.body as { code: string }).code === HS);
    const trace = ["Second", "Third", "Fourth"].map((n) => `${n}: ${gathered(t, n).length} gathers`).join(", ");
    console.log(`${trace} | brews ${brews.map((c) => `${c.who} ${Number((c.body as { quantity?: number }).quantity ?? 1)} at ${Math.round(c.t / 60000)} min`).join(", ")} | party's first fight ${party()[0] ? Math.round(party()[0].t / 60000) : "-"} min | bank sunflower ${t.bank("sunflower")} nettle ${t.bank("nettle_leaf")} algae ${t.bank("algae")} splash ${t.bank(HS)}`);
    const sun = t.journal("step").filter((r) => ["Second", "Third", "Fourth"].includes((r as { who: string }).who) && /^src:(sunflower|nettle_leaf|algae)$/.test((r as { target: string }).target)) as unknown as { who: string; target: string; t: string }[];
    const first = ["Second", "Third", "Fourth"].map((n) => sun.find((r) => r.who === n)).filter((r) => !!r);
    t.ok(first.length > 0 && first.every((r) => r!.target === "src:sunflower") && !sun.some((r) => r.target === "src:algae"), `each worker's first splash leaf the Sunflower, no Algae (${sun.map((r) => `${r.who} ${r.target}`).join(", ")})`);
    t.ok(brews.length > 0 && brews.every((c) => c.who === "Third"), `Third brews the splash (${brews.length} brews)`);
    t.ok(party().length > 0 && brews.length > 0 && party()[0].t > brews[0].t, "the farm's party fights once the splash is brewed");
  },
);
