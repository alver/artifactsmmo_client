// Task 095 (E2, E3): the island on the fake. First (combat 50, the fighter; a set in the bank that wins the Sea Marauder with no
// potion, salmon to eat) and Jo (woodcutting 50, a 30-item bag, no role) with two open achievements: secure_the_island (50 Sea Marauder kills —
// the monster of the event Attacking The Island, behind the boat: 1,000 gold each way) and palm wood, which grows on the island
// alone. The spawns are half an hour long. At each, First is the member by the paid way: its trip's reset withdraws the fare
// (2,000 gold: the way in, the way back in its pocket), it sails, fights until the spawn ends and sails home on the pocket's fare
// — two fare records a trip. Meanwhile each of Jo's bags is a round trip to the mainland's bank (a fare each way). The scenario
// counts the kills into the account's achievement after every spawn (the fake does not); at 50 the achievement is read done, the
// trips end, and from Jo's next reset the island's bank at (−2, 19) is its bank: its bags are banked there, the way back's fare
// stays in its pocket through every deposit, and no fare is paid any more.
// On bab16f3 the spawn has nobody ("does not fit … ∞ spawns") and Jo pays a fare each way for every bag. npm run check -- island-secured
import { achievement, fieldEvent, scenario } from "../harness/index.mts";
import { T0 } from "../harness/clock.mts";
import { refreshAchievements } from "../../src/state/planner";

const SET = { desert_whip: 1, greater_healing_rune: 1, adamantite_shield: 1, desert_wrap: 1, sonnengott_cloak: 1, medic_skirt: 1, adamantite_boots: 1, mithril_ring: 2, dust_amulet: 1, altar_totem: 1, life_crystal: 1, sandwhisper_codex: 1, sandwhisper_bag: 1 };
const palms = achievement("made_up_palm", 5, ["gathering", "palm_wood", 5000]);
const secure = (kills: number) => ({ ...achievement("secure_the_island", 3, ["combat_kill", "sea_marauder", 50, Math.min(50, kills)]), completed_at: kills >= 50 ? new Date().toISOString() : null });
const MIN = 60_000, UP = 30;

await scenario(
  {
    planner: { on: { First: true, Jo: true } },
    characters: [{ name: "First", level: 50, x: 4, y: 1 }, { name: "Jo", level: 20, woodcutting_level: 50, x: 4, y: 1, inventory_max_items: 30, gold: 0 }],
    bank: { ...SET, cooked_salmon: 600 },
    gold: 100_000,
    achievements: [secure(0), palms],
    limits: { actions: 12_000, minutes: 480 },
  },
  async (t) => {
    t.world.yields.set("palm_tree", [{ code: "palm_wood", quantity: 1 }]);
    const fares = (who: string, from = 0, to = Infinity): number => t.journal("spend").filter((r) => r.who === who && r.what === "fare" && Date.parse(r.t) >= from && Date.parse(r.t) < to).reduce((s, r) => s + r.q, 0);
    const trip = (n: string) => t.q(n).items.filter((it) => it.id.startsWith("pl:int:event:"));
    let kills = 0, spawns = 0, firstLine = "", firstTake: Record<string, number> | undefined;
    await t.run({ minutes: 3 });
    while (kills < 50 && spawns < 5) {
      const from = (Date.now() - T0) / MIN, a = Date.now(), b = a + UP * MIN;
      t.world.events.push(fieldEvent("attacking_the_island", { type: "monster", code: "sea_marauder" }, -4, 17, from, UP));
      spawns++;
      await t.run({ until: () => trip("First").some((it) => it.kind === "fight") || Date.now() > a + 8 * MIN });
      const fight = trip("First").find((it) => it.kind === "fight");
      if (spawns === 1) firstTake = fight?.kind === "fight" ? fight.take : undefined;
      await t.run({ until: () => Date.now() > b && !trip("First").length });
      // its kills there: the fights it won between its sail in and its sail out
      const tr = t.calls("transition", "First").filter((c) => c.code === 200 && c.t >= a - T0), inn = tr.at(-2)?.t ?? Infinity, out = tr.at(-1)?.t ?? Infinity;
      const won = t.calls("fight", "First").filter((c) => c.note === "win" && c.t > inn && c.t < out).length;
      t.ok(won > 0, `spawn ${spawns}: First fought on the island (${won} kills between its two sails)`);
      t.eq(fares("First", a), 2000, `spawn ${spawns}: First's trip paid one fare each way`);
      kills += won;
      t.world.achievements = [secure(kills), palms];
      await refreshAchievements();
      await t.run({ minutes: 2 });
    }
    firstLine = String(t.journal("event").find((r) => String(r.line).includes("members: First"))?.line ?? "");
    t.ok(/First \(≈\d+ kills in \d+ min[^)]*; the fare 2,000\)/.test(firstLine), `the member's line names the fare: ${firstLine.slice(firstLine.indexOf("members:"), firstLine.indexOf("members:") + 140)}`);
    t.eq(firstTake?.gold, 2000, "the trip's fight item carries the fares in its take");
    t.ok(kills >= 50 && spawns >= 2, `50 kills over ${spawns} spawns (${kills} counted)`);
    const paidBefore = fares("Jo");
    t.ok(paidBefore >= 4000, `before the bank opens every bag of Jo's is a round trip: ${paidBefore} gold of fares`);
    // secure_the_island read done: the island's bank is a bank for who stands there
    const done = Date.now(), wood0 = t.bank("palm_wood");
    await t.run({ until: () => t.bank("palm_wood") >= wood0 + 150 || Date.now() > done + 150 * MIN });
    const jo = t.world.chars.get("Jo")!, after = fares("Jo", done);
    const free = t.journal("step").filter((r) => r.who === "Jo" && Date.parse(r.t) > done && !r.wd?.gold && !/round trip/.test(String(r.why)));
    t.ok(t.bank("palm_wood") >= wood0 + 150, `Jo banked ${t.bank("palm_wood") - wood0} palm wood since the read`);
    t.ok(after <= 2000, `with at most the fares of the trip it was on (${after} gold since the read; ${paidBefore} before)`);
    t.ok(free.length >= 1, `its steps from the island carry no toll: ${String(free[0]?.why).slice(0, 110)}`);
    const since = Date.parse(String(free[0]?.t)) - T0, banked = t.calls("bank/deposit/item", "Jo").filter((c) => c.code === 200 && c.t > since).length, sails = t.calls("transition", "Jo").filter((c) => c.code === 200 && c.t > since).length;
    t.ok(banked >= 3 && sails <= 1, `from then ${banked} bags banked with ${sails} sail${sails === 1 ? "" : "s"} (the island's bank)`);
    t.ok(jo.x < 1 && jo.y >= 17 && jo.gold === 1000, `Jo stands on the island (${jo.x}, ${jo.y}), the way back's fare in its pocket (${jo.gold})`);
    t.ok(!trip("First").some((it) => it.kind === "fight"), "First's trips are over: the demand is covered");
    t.ok(!t.q("Jo").items.some((it) => it.error) && !t.q("First").items.some((it) => it.error), "nothing paused");
  },
);
