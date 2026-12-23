// Task 112 (A): a party at an event's boss, on the fake. First and Fifth (the 50s) at the mainland's bank and Fourth (the stage's third)
// on the island, as on the live copy of 12-14 21:10 UTC (scripts/fixtures/world-2026-12-14-2110.json: their levels and the bank as it
// was); a stage that lists master_miner (Fourth's island bags: rule `isle`, as live) and the_worm_turns (the Duskworm's kill) with `party.third` [Second, Fourth] (Second off); secure_the_island done
// (the island's bank open). An Out Of The Ground spawns (the Duskworm at (-1, 19) underground, on the island):
//   1. the event's order: the trio's trip — First and Fifth sail (a fare each way, from their take), Fourth walks from the island; the
//      leader fights with `participants` once every member stands on the tile; one win (a `party` record) and every trip ends: home;
//   2. the demand covered: at the next spawn nobody goes ("nobody needs it");
//   3. a loss: the achievement open again, a spawn, a lost fight — every member wakes on the mainland with the way back's fare alone,
//      each trip ends as a loss, and the party sails once more ("its second trip (after a loss)"); a second loss ends its spawn;
//   4. a member's meter (D): its fights metered as its own under its trip's bucket.
// Task 127: the bank's coins at COIN_FLOOR, so no standing task is given back and Fifth keeps its Cyclops task (18 of 382) as before:
// with 87 coins it gives it back (1.6 h left), takes Chicken, and the pair Fourth + Fifth passes alone (91.3%).
// On f0d441b: "a boss: group work" — nobody goes.  npm run check -- party-at-event
import { readFileSync } from "node:fs";
import { achievement, fieldEvent, scenario } from "../harness/index.mts";
import { T0 } from "../harness/clock.mts";
import { setStageText } from "../../src/state/stage";
import type { ActiveEvent, Character } from "../../src/types/api";
import type { World } from "../../src/plan/planner/types";

const fx = (JSON.parse(readFileSync("scripts/fixtures/world-2026-12-14-2110.json", "utf8")) as { world: World }).world;
const EV = "out_of_the_ground", MIN = 60_000, ON = ["First", "Fourth", "Fifth"];
const STATS = /^(max_hp|hp|haste|critical_strike|wisdom|prospecting|initiative|speed|inventory_max_items|attack_\w+|dmg(_\w+)?|res_\w+)$/;
const at: Record<string, { x: number; y: number; layer: string; gold: number }> = { First: { x: 4, y: 1, layer: "overworld", gold: 0 }, Fifth: { x: 4, y: 1, layer: "overworld", gold: 0 }, Fourth: { x: -2, y: 19, layer: "overworld", gold: 1000 } };
const characters = fx.characters.filter((c) => ON.includes(c.name)).map((c) => ({ ...Object.fromEntries(Object.entries(c).filter(([k]) => !STATS.test(k) && k !== "inventory" && k !== "cooldown_expiration")), ...at[c.name], cooldown: 0 }) as unknown as Partial<Character> & { name: string });
const bank: Record<string, number> = Object.fromEntries(fx.bank.filter((b) => b.quantity >= 1).map((b) => [b.code, Math.floor(b.quantity)]));
bank.tasks_coin = 5; // task 127: COIN_FLOOR — no cancel of a standing task (the draws are check-draw's); Fifth keeps its Cyclops task as before
const stage = { stages: [{ name: "5", fighters: 50, achievements: ["master_miner", "the_worm_turns"], party: { third: ["Second", "Fourth"], raidThird: "Fourth" } }], potions: fx.potions };
// the fake's achievements: the_worm_turns counts First's won party fights after `counted` (the game's do)
let counted = 0, won = (): number => 0;
const done = (a: ReturnType<typeof achievement>): ReturnType<typeof achievement> => (a.objectives.every((o) => o.progress >= o.total) ? { ...a, completed_at: new Date(T0).toISOString() } : a);
const achs = () => [achievement("secure_the_island", 3, ["combat_kill", "sea_marauder", 50, 50]), achievement("master_miner", 2, ["gathering", "adamantite_ore", 6000, 3174]), achievement("the_worm_turns", 3, ["combat_kill", "duskworm", 1, Math.min(1, won())])].map(done);
// the spawn's map is the mine's tile (-1, 19) underground with its content: its transition stays (the way out, to (-3, 19))
const mine = (JSON.parse(readFileSync("public/data/maps.json", "utf8")) as { x: number; y: number; layer: string; map_id: number; interactions: { transition: unknown } }[]).find((t) => t.x === -1 && t.y === 19 && t.layer === "underground")!;
const spawn = (from: number): ActiveEvent => { const e = fieldEvent(EV, { type: "monster", code: "duskworm" }, -1, 19, from, 60); return { ...e, map: { ...e.map, map_id: mine.map_id, layer: "underground", interactions: { ...e.map.interactions, transition: mine.interactions.transition } } as ActiveEvent["map"] }; };

await scenario(
  {
    planner: { on: Object.fromEntries(ON.map((n) => [n, true])) },
    characters,
    gold: fx.bankGold,
    setup: () => setStageText(JSON.stringify(stage)),
    bank,
    achievements: achs(),
    bounces: true,
    limits: { actions: 12000, minutes: 420 },
  },
  async (t) => {
    won = (): number => t.calls("fight", "First").filter((c) => c.note === "win" && c.t >= counted && !!(c.body as { participants?: string[] })?.participants?.length).length;
    Object.defineProperty(t.world, "achievements", { configurable: true, get: achs, set: () => {} });
    const trip = (n: string) => t.q(n).items.filter((it) => it.id.startsWith("pl:int:event:"));
    const item = (n: string) => trip(n).find((it) => it.kind === "fight") as { take?: Record<string, number>; party?: { leader: string; members: string[] }; times: number; id: string } | undefined;
    const lines = (s: string): string[] => t.devlog().filter((l) => l.includes(s));
    const evLine = (): string => String(t.journal("event").filter((r) => r.code === EV).at(-1)?.line ?? "");
    const fares = (n: string) => t.journal("spend").filter((r) => r.who === n && r.what === "fare");
    await t.run({ minutes: 3 });
    // 1. the event's order
    const a = Date.now() - T0;
    t.world.events.push(spawn(a / MIN));
    await t.run({ until: () => ON.every((n) => !!item(n)) || Date.now() - T0 > a + 6 * MIN });
    const it = Object.fromEntries(ON.map((n) => [n, item(n)]));
    t.ok(ON.every((n) => it[n]?.party?.leader === "First" && it[n]?.party?.members.join(",") === "First,Fourth,Fifth" && it[n]?.times === 1), `1. the trio's trip, First leads, one win: ${ON.map((n) => `${n} ${JSON.stringify(it[n]?.party?.members)} ×${it[n]?.times}`).join("; ")}`);
    t.ok(it.First?.take?.gold === 2000 && it.Fifth?.take?.gold === 2000 && !it.Fourth?.take?.gold, `1. the fares of two: ${ON.map((n) => `${n} ${JSON.stringify(it[n]?.take)}`).join("; ")}`);
    t.ok(ON.every((n) => Object.keys(it[n]?.take ?? {}).some((c) => c.endsWith("_potion"))), "1. each its belt from the party's pool");
    t.world.forceFight("First", { result: "win", turns: 80, hpLost: 300 });
    await t.run({ until: () => (ON.every((n) => !trip(n).length) && t.journal("party").length > 0) || Date.now() - T0 > a + 50 * MIN });
    const p1 = t.journal("party")[0] as { result?: string; members?: { name: string }[] } | undefined;
    t.eq([p1?.result, p1?.members?.map((m) => m.name).join(",")], ["win", "First,Fourth,Fifth"], "1. one win, a `party` record of the three");
    t.eq(t.calls("fight").filter((c) => (c.body as { participants?: string[] })?.participants?.length).map((c) => [c.who, (c.body as { participants: string[] }).participants.join(",")]), [["First", "Fourth,Fifth"]], "1. the leader fought once with participants");
    t.ok(fares("First").length >= 1 && fares("Fifth").length >= 1 && !fares("Fourth").length, `1. First and Fifth sailed (${fares("First").length + fares("Fifth").length} fares), Fourth walked`);
    t.ok(ON.every((n) => !trip(n).length), "1. every trip ended: home");
    // 4. (D) the members' meters: the fight under each one's trip's bucket (the `int-end` record), no member's wait above its fight
    const ends = t.journal("int-end").filter((r) => r.cls === "event") as unknown as { who: string; m?: { by: Record<string, number>; won?: number } }[];
    const fightOf = (n: string): number => ends.filter((r) => r.who === n).reduce((s, r) => s + (r.m?.by.fight ?? 0), 0);
    t.ok(ON.every((n) => fightOf(n) >= 160 && ends.some((r) => r.who === n && r.m?.won === 1)), `4. each member's fight metered as its own: ${ON.map((n) => `${n} ${fightOf(n)} s`).join(", ")}`);
    // 2. the demand covered: the next spawn asks nobody
    await t.run({ minutes: 20 });
    const b = Date.now() - T0;
    t.world.events.push(spawn(b / MIN));
    await t.run({ minutes: 6 });
    t.ok(/nobody needs it/.test(evLine()) && ON.every((n) => !trip(n).length), `2. covered: ${evLine().slice(evLine().indexOf(" — ") + 3, evLine().indexOf(" — ") + 90)}`);
    // 3. a loss: open again; a lost fight wakes all on the mainland, the trips end as losses, the party sails once more
    counted = Date.now() - T0 + T0;
    await t.run({ minutes: 60 });
    const c = Date.now() - T0;
    t.world.events.push(spawn(c / MIN));
    await t.run({ until: () => ON.every((n) => !!item(n)) || Date.now() - T0 > c + 8 * MIN });
    t.world.forceFight("First", { result: "loss", turns: 60, hpLost: 9999 });
    await t.run({ until: () => lines("its second trip (after a loss): ").length > 0 || Date.now() - T0 > c + 40 * MIN });
    const again = lines("its second trip (after a loss): ")[0] ?? "";
    t.ok(/First \(its second trip \(after a loss\): leads: ≈1 win/.test(again) && /Fourth \(its second trip \(after a loss\): the third/.test(again), `3. after a loss the party sails once more — ${again.slice(again.indexOf("members:"), again.indexOf("members:") + 260)}`);
    await t.run({ until: () => ON.every((n) => !!item(n)) || Date.now() - T0 > c + 44 * MIN });
    t.world.forceFight("First", { result: "loss", turns: 60, hpLost: 9999 });
    await t.run({ until: () => /its trip to this spawn ended early/.test(evLine()) || Date.now() - T0 > c + 61 * MIN });
    t.ok(/First — its trip to this spawn ended early/.test(evLine()), `3. a second loss ends its spawn — ${evLine().slice(evLine().indexOf("not:"), evLine().indexOf("not:") + 140)}`);
    t.eq(t.journal("block").filter((r) => String(r.target).includes("duskworm")).length, 0, "no block of the Duskworm");
    t.ok(!ON.some((n) => t.q(n).items.some((x) => x.error)), "nothing paused");
  },
);
