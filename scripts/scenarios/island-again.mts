// Task 110 (A.2, A.3, A.4, A.6): a spawn used whole, on the fake. Fourth (the worker that won 8 of 8 on 12-14) and Third (the brewer:
// a potion has its chain's price) as on the live copy of 12-14 09:41 UTC (scripts/fixtures/world-2026-12-14-0941.json: their levels,
// the bank as it was — 593 Greater Health), no capped fighter on, a stage that lists secure_the_island (18 of 50: 32 left) with
// `alone: { sea_marauder: [greater_health_potion] }`. One Attacking The Island of an hour, behind the boat. The fake's achievements
// count the Sea Marauder fights Fourth wins (the game's do; the fake's do not by themselves).
//   A.2 — Fourth's trip replayed: 8 wins drink its take down to 6 Greater Health and 1 of its other potion (on 12-14 a Fire Res; on the
//         fake a Small Health) (forced fights, the potions drunk as
//         given); the gate then refuses the worn stacks, the same set with its take whole passes: "ran dry after 8 fights vs Sea
//         Marauder: its stacks no longer pay a fight (…)", no `block` record — and it is a candidate again: "its second trip: …";
//   A.4 — the demand counted as made: 24 after its 8 wins (the read's 32 less the echoes), and a trip's end asks an achievements read,
//         at most six an hour but the forced;
//   A.3 — its second trip ends in a loss (it wakes on the mainland, the trip skips): "its third trip (after a loss): …", the fare
//         paid again inside the day's gold; a second loss ends its spawn ("its trip to this spawn ended early");
//   A.6 — after each loss the reset rests before it unequips: no 483.
// A second spawn with 5 kills left: its trip's wins cover them — "its demand is covered, the trips end: Fourth", nobody is sent.
// A third, its achievement open again: Fourth's attack gone after its reset (its set fails with its take whole) — the gate's block
// stands, 24 h: "forecast 0% at the gate with its take whole vs Sea Marauder, …".
// On c879541: the gate's "forecast …% at the gate … — the item ends, Sea Marauder blocked", no second trip, the demand stays 32, a
// loss is no candidate. npm run check -- island-again
import { readFileSync } from "node:fs";
import { achievement, fieldEvent, scenario } from "../harness/index.mts";
import { T0 } from "../harness/clock.mts";
import { setStageText } from "../../src/state/stage";
import { worldOf } from "../../src/state/planner";
import { eventDemand, eventOf } from "../../src/plan/planner/events";
import type { Character } from "../../src/types/api";
import type { World } from "../../src/plan/planner/types";

const fx = (JSON.parse(readFileSync("scripts/fixtures/world-2026-12-14-0941.json", "utf8")) as { world: World }).world;
const GH = "greater_health_potion", ISLE = "attacking_the_island", MIN = 60_000;
// the fake adds the worn gear's effects to a character's fields: its stats are left to the fake (the naked base and the gear)
const STATS = /^(max_hp|hp|haste|critical_strike|wisdom|prospecting|initiative|speed|inventory_max_items|attack_\w+|dmg(_\w+)?|res_\w+)$/;
const characters = fx.characters.filter((c) => ["Third", "Fourth"].includes(c.name)).map((c) => ({ ...Object.fromEntries(Object.entries(c).filter(([k]) => !STATS.test(k) && k !== "inventory" && k !== "cooldown_expiration")), x: 4, y: 1, layer: "overworld", gold: 0, cooldown: 0 }) as unknown as Partial<Character> & { name: string });
const bank: Record<string, number> = Object.fromEntries(fx.bank.filter((b) => b.quantity >= 1).map((b) => [b.code, Math.floor(b.quantity)]));
const stage = { stages: [{ name: "5", fighters: 50, achievements: ["secure_the_island"], alone: { sea_marauder: [GH] } }], potions: fx.potions };

await scenario(
  {
    planner: { on: { Third: true, Fourth: true } },
    characters,
    gold: fx.bankGold,
    achievements: [achievement("secure_the_island", 3, ["combat_kill", "sea_marauder", 50, 18])],
    setup: () => setStageText(JSON.stringify(stage)),
    bank,
    bounces: true,
    limits: { actions: 8000, minutes: 260 },
  },
  async (t) => {
    // the fake's achievements count Fourth's Sea Marauder wins (from `base`), as the game's do
    let base = 18;
    const wins = (from = 0): number => t.calls("fight", "Fourth").filter((c) => c.note === "win" && c.t >= from).length;
    let counted = 0;
    Object.defineProperty(t.world, "achievements", { configurable: true, get: () => [achievement("secure_the_island", 3, ["combat_kill", "sea_marauder", 50, Math.min(50, base + wins(counted))])], set: () => {} });
    const reads: number[] = [], push = t.world.reads.push.bind(t.world.reads);
    t.world.reads.push = (...p: string[]): number => { for (const x of p) if (/\/achievements$/.test(x)) reads.push(Date.now()); return push(...p); };
    const trip = (n: string) => t.q(n).items.filter((it) => it.id.startsWith("pl:int:event:"));
    const fight = () => trip("Fourth").find((it) => it.kind === "fight") as { take?: Record<string, number>; id: string } | undefined;
    const lines = (s: string): string[] => t.devlog().filter((l) => l.includes(s));
    const demand = (): number => eventDemand(eventOf(ISLE)!, worldOf(Date.now())).actions;
    const fares = () => t.journal("spend").filter((r) => r.who === "Fourth" && r.what === "fare");
    await t.run({ minutes: 3 });
    const a = Date.now() - T0;
    t.world.events.push(fieldEvent(ISLE, { type: "monster", code: "sea_marauder" }, -4, 17, a / MIN, 60));
    await t.run({ until: () => !!fight() || Date.now() - T0 > a + 8 * MIN });
    const take = fight()?.take ?? {}, other = Object.keys(take).find((c) => c !== GH && c.endsWith("_potion")) ?? "";
    t.ok((take[GH] ?? 0) > 6 && (take[other] ?? 0) >= 2, `Fourth's first trip takes Greater Health and another potion: ${JSON.stringify(take)}`);
    // A.2: 8 wins drink the take down to 6 Greater Health and 1 Fire Res (forced fights, the potions as given)
    const per = (q: number, keep: number, i: number): number => Math.floor((q - keep) / 8) + (i === 7 ? (q - keep) % 8 : 0);
    t.world.forceFight("Fourth", ...Array.from({ length: 8 }, (_, i) => ({ result: "win" as const, turns: 30, used: { [GH]: per(take[GH], 6, i), [other]: per(take[other], 1, i) } })));
    await t.run({ until: () => lines("ran dry after").length > 0 || lines("blocked for Fourth").length > 0 || Date.now() - T0 > a + 30 * MIN });
    const dry = lines("ran dry after")[0] ?? "", blocks = t.journal("block").filter((r) => r.who === "Fourth");
    t.ok(/ran dry after 8 fights vs Sea Marauder: its stacks no longer pay a fight \(6 Greater Health Potion, 1 [A-Z][a-z]+ [A-Za-z ]+ left\)/.test(dry), `A.2: the short stack is dry — ${dry.slice(dry.indexOf("ran dry"))}`);
    t.eq(blocks.length, 0, "A.2: no block record");
    t.eq(wins(), 8, "8 wins on the first trip");
    // A.4: the demand counted as made — the read's 32 less the 8 echoed wins (the trip's end asked a read: it says 26 = 18 + 8 too)
    await t.run({ minutes: 1 });
    t.eq(demand(), 24, "A.4: the demand is 24 after 8 wins");
    // the second trip: a candidate again, its line "its second trip"
    await t.run({ until: () => lines("its second trip: ").length > 0 || Date.now() - T0 > a + 40 * MIN });
    const second = lines("its second trip: ")[0] ?? "";
    t.ok(/Fourth \(its second trip: ≈\d+ kills in \d+ min with /.test(second), `A.2: a candidate again — ${second.slice(second.indexOf("Fourth (its second"), second.indexOf("Fourth (its second") + 160)}`);
    await t.run({ until: () => !!fight() || Date.now() - T0 > a + 42 * MIN });
    // A.3: its second trip — a win, then a loss: it wakes on the mainland, the trip ends; a third trip after the loss
    t.world.forceFight("Fourth", { result: "win", turns: 20, used: { [GH]: 5 } }, { result: "loss", turns: 40, used: { [GH]: 13 } });
    await t.run({ until: () => lines("its third trip (after a loss): ").length > 0 || lines("its trip to this spawn ended early").length > 0 || Date.now() - T0 > a + 55 * MIN });
    const third = lines("its third trip (after a loss): ")[0] ?? "";
    t.ok(/Fourth \(its third trip \(after a loss\): ≈\d+ kills in \d+ min with .*; the fare 2,000\)/.test(third), `A.3: after a loss, once more — ${third.slice(third.indexOf("Fourth (its third"), third.indexOf("Fourth (its third") + 170)}`);
    await t.run({ until: () => !!fight() || Date.now() - T0 > a + 57 * MIN });
    t.world.forceFight("Fourth", { result: "loss", turns: 40, used: { [GH]: 13 } });
    await t.run({ until: () => Date.now() - T0 > a + 61 * MIN && !trip("Fourth").length });
    const after = t.journal("event").filter((r) => r.code === ISLE).map((r) => String(r.line)).at(-1) ?? "";
    t.ok(/Fourth — its trip to this spawn ended early/.test(after) || !lines("its fourth trip").length, `A.3: a second loss ends its spawn — ${after.slice(after.indexOf("not:"), after.indexOf("not:") + 120) || "no fourth trip"}`);
    t.ok(fares().length >= 4, `A.3: a fare each sailing (${fares().map((r) => r.q).join(", ")})`);
    t.eq(t.calls("unequip", "Fourth").filter((c) => c.code === 483).length, 0, "A.6: after a loss the reset rests before it unequips — no 483");
    t.eq(t.journal("block").filter((r) => r.who === "Fourth").length, 0, "no block of the Sea Marauder at all");
    // A.4: a trip's end asked an achievements read, six an hour at most (the boot's forced aside)
    const hour = (i: number): number => reads.filter((x) => x > reads[i] - 3.6e6 && x <= reads[i]).length;
    t.ok(reads.length >= 3 && reads.every((_, i) => hour(i) <= 7), `A.4: reads at the trips' ends: ${reads.length} (${reads.map((x) => Math.round((x - T0) / MIN)).join(", ")} min), at most ${Math.max(...reads.map((_, i) => hour(i)))} in an hour`);
    // a second spawn with 5 left: the trip's wins cover it — the trips end, nobody is sent
    counted = Date.now() - T0; base = 45;
    await t.run({ minutes: 40 });
    const b = Date.now() - T0;
    t.world.events.push(fieldEvent(ISLE, { type: "monster", code: "sea_marauder" }, -4, 17, b / MIN, 60));
    await t.run({ until: () => !!fight() || Date.now() - T0 > b + 8 * MIN });
    t.world.forceFight("Fourth", ...Array.from({ length: 5 }, () => ({ result: "win" as const, turns: 20, used: { [GH]: 4 } })));
    await t.run({ until: () => lines("its demand is covered, the trips end").length > 0 || Date.now() - T0 > b + 30 * MIN });
    const covered = lines("its demand is covered, the trips end")[0] ?? "";
    t.ok(/event attacking_the_island — its demand is covered, the trips end: Fourth/.test(covered), `A.4: covered — ${covered.slice(covered.indexOf("event "))}`);
    await t.run({ minutes: 6 });
    t.ok(!trip("Fourth").some((it) => it.kind === "fight"), "nobody is sent: Fourth's fight item is gone");
    t.ok(!t.q("Fourth").items.some((it) => it.error), "nothing paused");
    // a set that fails with its take whole: the gate's block stands, 24 h
    counted = Date.now() - T0; base = 18;
    await t.run({ minutes: 30 });
    const c = Date.now() - T0;
    t.world.events.push(fieldEvent(ISLE, { type: "monster", code: "sea_marauder" }, -4, 17, c / MIN, 60));
    await t.run({ until: () => !!fight() || Date.now() - T0 > c + 8 * MIN });
    await t.run({ until: () => t.q("Fourth").items[0]?.id === fight()?.id || Date.now() - T0 > c + 20 * MIN });
    const fo = t.world.chars.get("Fourth") as unknown as Record<string, number>;
    for (const k of ["attack_fire", "attack_earth", "attack_water", "attack_air", "dmg", "dmg_fire", "dmg_earth", "dmg_water", "dmg_air"]) fo[k] = 0;
    await t.run({ until: () => t.journal("block").some((r) => r.who === "Fourth") || Date.now() - T0 > c + 30 * MIN });
    const blk = t.journal("block").find((r) => r.who === "Fourth");
    t.ok(/^forecast 0% at the gate with its take whole vs Sea Marauder, below the floor 75%$/.test(String(blk?.why)) && Date.parse(String(blk?.until)) - Date.parse(String(blk?.t)) === 24 * 3.6e6, `A.2: a set that fails whole still blocks 24 h — ${String(blk?.why)} until ${String(blk?.until)}`);
    const cut = (s: string, k: string, n = 150): string => s.slice(s.indexOf(k), s.indexOf(k) + n);
    console.log(`island-again: ${cut(dry, "ran dry", 170)} | ${cut(second, "Fourth (its second")} | ${cut(third, "Fourth (its third")} | demand 24 after 8 wins; ${reads.length} achievements reads; fares ${fares().map((r) => r.q).join(", ")} | ${cut(covered, "event ", 90)} | block: ${String(blk?.why)}`);
  },
);
