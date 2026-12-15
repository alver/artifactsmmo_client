// Task 103: the Sea Marauder fought alone on the party's Greater Health, by the stage's word, on the fake. First, Third (the brewer:
// a potion has its chain's price) and Fifth as on the live World of 12-12 21:20 UTC (scripts/fixtures/world-2026-12-12-2120.json:
// their levels and worn sets, the bank as it was — 746 Greater Health, no Minor Health), a stage that lists secure_the_island and
// carries `alone: { sea_marauder: [greater_health_potion] }` (the Greater Health stays on `potions`: the party's everywhere else).
// One spawn of Attacking The Island, an hour, behind the boat (1,000 gold each way). First and Fifth are its members by the paid
// way, the Greater Health named by the stage's word: each trip's reset withdraws the fare and its take, sails, and fights there (the
// fake's fights: simulate(), rolled, the potions it drinks). A member that loses wakes on the mainland: its trip ends — one fare paid
// that sailing, the way back's 1,000 banked again; task 110 (A.3): it sails once more only as "its second trip (after a loss)", while
// the spawn's time and the stock pay; one that fights to the trip's end sails home on the
// pocket's fare with its bag — two fare records, two more for its second trip where its stacks ended first (108 E). Where neither
// loses on its own, Fifth's third fight there is lost. On this World (task 112) First fights to its stacks' end, home, and sails once
// more; Fifth's third is lost (the fake's one random source follows Third's work too, which the island's belt moved: on f0d441b First
// lost its first fight). The Greater Health drunk is within what the takes planned.
// On 5f3d4f1 nobody goes (the Greater Health is the party's: "does not fit"). npm run check -- island-alone
import { readFileSync } from "node:fs";
import { achievement, fieldEvent, scenario } from "../harness/index.mts";
import { T0 } from "../harness/clock.mts";
import { setStageText } from "../../src/state/stage";
import type { Character } from "../../src/types/api";
import type { World } from "../../src/plan/planner/types";

const fx = (JSON.parse(readFileSync("scripts/fixtures/world-2026-12-12-2120.json", "utf8")) as { world: World }).world;
const NAMES = ["First", "Fifth"], GH = "greater_health_potion", MIN = 60_000;
// the fake adds the worn gear's effects to a character's fields: its stats are left to the fake (the naked base and the gear)
const STATS = /^(max_hp|hp|haste|critical_strike|wisdom|prospecting|initiative|speed|inventory_max_items|attack_\w+|dmg(_\w+)?|res_\w+)$/;
const characters = fx.characters.filter((c) => [...NAMES, "Third"].includes(c.name)).map((c) => ({ ...Object.fromEntries(Object.entries(c).filter(([k]) => !STATS.test(k) && k !== "inventory" && k !== "cooldown_expiration")), x: 4, y: 1, layer: "overworld", gold: 0, cooldown: 0 }) as unknown as Partial<Character> & { name: string });
const bank: Record<string, number> = Object.fromEntries(fx.bank.filter((b) => b.quantity >= 1).map((b) => [b.code, Math.floor(b.quantity)]));
const stage = { stages: [{ name: "5", fighters: 50, achievements: ["secure_the_island"], alone: { sea_marauder: [GH] } }], potions: fx.potions };

await scenario(
  {
    planner: { on: { First: true, Third: true, Fifth: true } }, // Third: the brewer, so a potion has its chain's price
    characters,
    gold: fx.bankGold,
    achievements: [achievement("secure_the_island", 3, ["combat_kill", "sea_marauder", 50])],
    setup: () => setStageText(JSON.stringify(stage)),
    bank,
    bounces: true,
    limits: { actions: 6000, minutes: 200 },
  },
  async (t) => {
    const trip = (n: string) => t.q(n).items.filter((it) => it.id.startsWith("pl:int:event:"));
    const fares = (who: string) => t.journal("spend").filter((r) => r.who === who && r.what === "fare");
    const at = (who: string, from: number) => t.calls("fight", who).filter((c) => c.t >= from);
    await t.run({ minutes: 3 });
    const a = Date.now() - T0, gh0 = t.bank(GH), drops0 = t.bank("marauder_hand") + t.bank("sandwhisper_coin");
    t.world.events.push(fieldEvent("attacking_the_island", { type: "monster", code: "sea_marauder" }, -4, 17, a / MIN, 60));
    // both trips written: their fight items' takes are the plans'
    await t.run({ until: () => NAMES.every((n) => trip(n).some((it) => it.kind === "fight")) || Date.now() - T0 > a + 8 * MIN });
    const take = (n: string) => (trip(n).find((it) => it.kind === "fight") as { take?: Record<string, number> } | undefined)?.take ?? {};
    const takes = Object.fromEntries(NAMES.map((n) => [n, take(n)]));
    const ev = t.journal("event").find((r) => r.code === "attacking_the_island" && Array.isArray(r.members) && r.members.length) as { line?: string; members?: { who: string; why: string }[] } | undefined;
    const why = (n: string): string => ev?.members?.find((m) => m.who === n)?.why ?? "";
    t.ok(NAMES.every((n) => /^≈\d+ kills in \d+ min with /.test(why(n)) && why(n).includes(" Greater Health Potion (the stage's word for the Sea Marauder)") && why(n).endsWith("; the fare 2,000")),
      `both members by the paid way, the Greater Health named by the stage's word: ${NAMES.map((n) => `${n} (${why(n)})`).join(", ")}`);
    t.ok(NAMES.every((n) => takes[n][GH] > 0 && takes[n].gold === 2000), `each take holds Greater Health and the fare: ${JSON.stringify(takes)}`);
    // each trip: the walk to the boat (2, 16), the sail in, then the first loss there or the sail out
    const boat = (c: { body: unknown }): boolean => { const b = c.body as { x?: number; y?: number }; return b.x === 2 && b.y === 16; };
    const sails = (n: string): number[] => { const d = t.calls("move", n).find((c) => c.t >= a && boat(c))?.t ?? Infinity; return t.calls("transition", n).filter((c) => c.code === 200 && c.t > d).map((c) => c.t); };
    const lossOf = (n: string) => { const [inn = Infinity, out = Infinity] = sails(n); const l = at(n, inn).find((c) => c.note !== "win"); return l && l.t < out ? l : undefined; };
    // a lost fight ends the trip: the fake's fights are simulate()'s, rolled; where neither member loses on its own, Fifth's third there is lost
    await t.run({ until: () => NAMES.some((n) => !!lossOf(n)) || !trip("Fifth").length || at("Fifth", sails("Fifth")[0] ?? Infinity).filter((c) => c.note === "win").length >= 2 });
    const forced = !NAMES.some((n) => !!lossOf(n)) && trip("Fifth").length > 0;
    if (forced) t.world.forceFight("Fifth", { result: "loss" });
    await t.run({ until: () => !NAMES.some((n) => trip(n).length) && Date.now() - T0 > a + 61 * MIN });
    const said: string[] = [];
    let kills = 0, ended = 0, home = 0;
    for (const n of NAMES) {
      const [inn = Infinity, out = Infinity] = sails(n), lost = lossOf(n), won = at(n, inn).filter((c) => c.note === "win" && c.t < (lost?.t ?? out)).length;
      kills += won;
      if (lost) {
        ended++;
        const back = t.calls("bank/deposit/gold", n).find((c) => c.code === 200 && c.t > lost.t);
        const again = t.calls("move", n).find((c) => c.t > lost.t && boat(c))?.t ?? Infinity;
        t.ok(again === Infinity || t.devlog().some((l) => l.includes(`${n} (its second trip (after a loss): `)), `${n}: its trip ends at its loss — it walks to the boat again only as its second trip after the loss`);
        t.eq(fares(n).filter((r) => Date.parse(String(r.t)) - T0 < again).length, 1, `${n}: the way in alone paid on that sailing (${fares(n).map((r) => r.q).join(", ")})`);
        t.ok((back?.body as { quantity?: number } | undefined)?.quantity === 1000, `${n}: the way back's 1,000 unspent, banked again (${JSON.stringify(back?.body)})`);
        said.push(`${n} ${won} kills, then lost${forced && n === "Fifth" ? " (forced)" : ""}: one fare, 1,000 banked again`);
      } else {
        home++;
        const deps = t.calls("bank/deposit/item", n).filter((c) => c.code === 200 && c.t > out);
        t.ok(won > 0 && out < Infinity, `${n}: ${won} kills between its two sails`);
        // task 112: a member whose stacks end before the spawn does sails again (108 E: "its second trip: …") — a round trip a sailing
        const trips = 1 + (t.devlog().some((l) => l.includes(`${n} (its second trip: `)) ? 1 : 0);
        t.eq(fares(n).reduce((x, r) => x + r.q, 0), 2000 * trips, `${n}: one fare each way a sailing (${trips})`);
        t.eq(fares(n).length, 2 * trips, `${n}: two fare records a sailing`);
        t.ok(deps.length >= 1, `${n}: home with its bag (${deps.length} deposits on the mainland)`);
        said.push(`${n} ${won} kills to the trip's end: two fares, home with its bag${trips > 1 ? ", then its second trip (dry)" : ""}`);
      }
    }
    const drops = t.bank("marauder_hand") + t.bank("sandwhisper_coin") - drops0;
    // task 110 (A.3): a second sailing after a loss draws on the fake's one random source, so the other member's rolls move too: both
    // may lose (the sail home stays island-secured's and island-again's)
    t.ok(ended >= 1 && ended + home === 2, `a trip ended by a loss (${ended}), the other's ${home ? "fought to its end" : "too"}`);
    // the potions drunk against the plans'
    // task 110 (A.3): a second trip after a loss takes its own — the Greater Health its resets withdrew after the first sailings
    const firstSail = Math.min(...NAMES.map((n) => sails(n)[0] ?? Infinity));
    const seconds = NAMES.flatMap((n) => t.calls("bank/withdraw/item", n).filter((c) => c.code === 200 && c.t > firstSail).flatMap((c) => (c.body as { code: string; quantity: number }[]).filter((x) => x.code === GH).map((x) => x.quantity)));
    const drunk = gh0 - t.bank(GH), planned = (takes.First[GH] ?? 0) + (takes.Fifth[GH] ?? 0) + seconds.reduce((x, q) => x + q, 0);
    t.ok(drunk > 0 && drunk <= planned, `Greater Health drunk ${drunk} of ${planned} taken (First ${takes.First[GH]}, Fifth ${takes.Fifth[GH]}); ${t.bank(GH)} left`);
    t.ok(!NAMES.some((n) => t.q(n).items.some((it) => it.error)), "nothing paused");
    console.log(`island-alone: ${said.join("; ")} — ${kills} kills (the lines: ${NAMES.map((n) => `${n} ${why(n).split(" with ")[0]}`).join(", ")}); Greater Health drunk ${drunk} of ${planned} taken, ${t.bank(GH)} left; ${drops} drops banked`);
  },
);
