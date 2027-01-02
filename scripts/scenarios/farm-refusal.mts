// Task 147 (B, C): a farm party's gate refuses — on the fake. The five as on the 00:00 snapshot of 01-02
// (scripts/fixtures/world-2027-01-02-0000.json: their levels, gear and the bank; the stat fields left to the fake's gear), on the bank, the
// planner on for all; the stage as it stood (the Sandwhisper Empress farmed with its thirds Second and Fourth) less its `alone` lines; no raid
// read (no kit); the farm's potions banked (2,000 Air Res, Fire Res, Health Boost; 150 Health Splash and 200 of each of its leaves: a chunk of a few kills, a bag with room for food), the stage's
// drop codes gone, 1,000 Cheese (the party's food). Once the farm's step is written the floor is raised to 99.9% for its first fight: the gate refuses, its members are
// blocked on their sets; the floor back at 75%, the next decision takes another plan (the search skips the blocked sets) or waits, the
// farm's potions are worked meanwhile, and the farm plays again within the hour of the fake's clock, not a day later.
// Red on 0fd9d99 (147's start): the block holds its members out of the boss whatever they wear: no farm for 24 h, its potions asked of nobody.
//   npm run check -- farm-refusal
import { readFileSync } from "node:fs";
import { scenario } from "../harness/index.mts";
import { setStageText } from "../../src/state/stage";
import { planner, setPlannerConfig } from "../../src/state/planner";
import { fightSig } from "../../src/plan/bis";
import { item } from "../../src/catalog";
import type { Character } from "../../src/types/api";
import type { World } from "../../src/plan/planner/types";

const fx = (JSON.parse(readFileSync("scripts/fixtures/world-2027-01-02-0000.json", "utf8")) as { world: World }).world;
const HS = "health_splash_potion", NAMES = fx.characters.map((c) => c.name);
const STATS = /^(max_hp|hp|haste|critical_strike|wisdom|prospecting|initiative|speed|inventory_max_items|attack_\w+|dmg(_\w+)?|res_\w+)$/;
const characters = fx.characters.map((c) => ({ ...Object.fromEntries(Object.entries(c).filter(([k]) => !STATS.test(k) && k !== "inventory" && k !== "cooldown_expiration" && !/^utility\d_slot(_quantity)?$/.test(k))), x: 4, y: 1, layer: "overworld", cooldown: 0 }) as unknown as Partial<Character> & { name: string });
const SET: Record<string, number> = { cheese: 1000, [HS]: 150, sunflower: 200, nettle_leaf: 200, algae: 200, air_res_potion: 2000, fire_res_potion: 2000, health_boost_potion: 2000 };
const bank: Record<string, number> = Object.fromEntries([...fx.bank.filter((b) => b.quantity >= 1 && !(b.code in SET) && !(fx.drop ?? []).includes(b.code)).map((b) => [b.code, Math.floor(b.quantity)] as const), ...Object.entries(SET).filter(([, q]) => q > 0)]);
const risk = fx.config.risk as object;

await scenario(
  {
    planner: { ...fx.config, on: Object.fromEntries(NAMES.map((n) => [n, true])) },
    bounces: true, // a reset reads the bank of the moment (docs/arch/gear.md)
    characters,
    gold: fx.bankGold,
    bank,
    achievements: fx.achievements,
    setup: () => setStageText(JSON.stringify({ stages: fx.stages!.map((x) => ({ ...x, alone: {} })), potions: fx.potions })),
    limits: { actions: 12000, minutes: 300 },
  },
  async (t) => {
    const party = () => t.calls("fight").filter((c) => c.code === 200 && !!(c.body as { participants?: string[] })?.participants?.length);
    const blocks = () => (t.journal("block") as unknown as { who: string; target: string; set?: string }[]).filter((b) => b.target === "kill:sandwhisper_empress");
    // the floor raised once the farm's step is written: its first gate refuses (before a meal: a take of one food unit eaten is "ran dry", no block)
    const chunk = (): { who: string; units: number } | undefined => (t.journal("step") as unknown as { who: string; units: number; rule?: string }[]).filter((r) => r.rule === "farm").at(-1);
    await t.run({ until: () => !!chunk(), minutes: 180 });
    t.ok(!!chunk(), `the farm's step (${chunk()?.who ?? "none"}, ${chunk()?.units ?? 0} kills)`);
    setPlannerConfig({ risk: { ...risk, minWin: 0.999 } });
    await t.run({ until: () => blocks().length > 0, minutes: 30 });
    setPlannerConfig({ risk: { ...risk, minWin: 0.75 } });
    const refused = blocks(), t0 = t.calls().at(-1)?.t ?? 0;
    t.ok(refused.length === 3 && refused.every((b) => !!b.set), `the gate refuses: its three members blocked on their sets (${refused.map((b) => b.who).join(", ")})`);
    await t.run({ until: () => party().some((c) => c.t > t0), minutes: 60 });
    const again = party().find((c) => c.t > t0);
    const recs = t.journal(), from = recs.findIndex((r) => r.k === "block" && r.target === "kill:sandwhisper_empress");
    // the replay's sets (its step records: the set worn and the potions taken): a member blocked plays another set
    const replay = recs.slice(from).filter((r) => r.k === "step" && r.rule === "farm").map((r) => ({ who: r.who as string, sig: fightSig([...Object.values((r.wear ?? {}) as Record<string, string>), ...Object.keys((r.wd ?? {}) as Record<string, number>).filter((c) => item(c)?.type === "utility")]) }));
    const same = replay.filter((x) => refused.some((b) => b.who === x.who && b.set === x.sig));
    const kit = recs.slice(from).filter((r) => r.k === "step" && (r.rule === "farm-kit" || /^mat:health_splash_potion|^src:(sunflower|nettle_leaf|algae)$/.test(r.target)));
    const brews = t.calls("crafting").filter((c) => c.code === 200 && (c.body as { code: string }).code === HS && c.t >= t0);
    console.log(`refused at ${Math.round(t0 / 60000)} min by ${refused.map((b) => `${b.who} [${b.set}]`).join("; ")} | again at ${again ? Math.round((again.t - t0) / 60000) : "-"} min after, ${(again?.body as { participants?: string[] } | undefined)?.participants?.join(", ") ?? ""} | the farm's potions meanwhile: ${kit.map((r) => `${r.who} ${r.target}`).join(", ") || "none"}; brews ${brews.length}; splash: bank ${t.bank(HS)}, ${NAMES.map((n) => `${n} ${t.inv(n, HS)}`).join(", ")}; the farm's sets ${JSON.stringify((planner.value.farmSets?.sandwhisper_empress ?? []).map((x) => x.members.join("+")))}; blocked ${Object.keys(planner.value.blocked).filter((k) => k.includes("empress")).join(", ")}`);
    t.ok(!!again, `the farm plays again within the hour (${again ? Math.round((again.t - t0) / 60000) : "no"} min after the refusal)`);
    t.ok(replay.length > 0 && !same.length, `the replay's members on sets not blocked (${replay.map((x) => x.who).join(", ")}${same.length ? `; on the blocked set: ${same.map((x) => x.who).join(", ")}` : ""})`);
    t.ok(kit.length > 0 && brews.length > 0, `the farm's potions worked and brewed meanwhile (${kit.length} steps, ${brews.length} brews)`);
  },
);
