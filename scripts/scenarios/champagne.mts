// Task 144: the Champagne on the fake — bought for Star Dust at the Nomadic Merchant, drunk where the stage's `alone` names it. First (50)
// in mithril hunts Owlbears for a listed objective (100% on the fake with a bottle or without: the solve takes one, it shaves the fight); Second, a worker with a bag of 233; five New Year's Stars held (no star
// trip for the dust), 100 Star Dust banked, no bottle; the stage carries `alone.owlbear` naming the Champagne and
// `"merchant": { "champagne": { "count": 60, "keep": 0 } }`.
//   - before the visit First's owlbear steps take no bottle (none banked): it fights without, nobody waits for the merchant;
//   - the Nomadic Merchant comes: the nearest free hero buys the 60 in one trip (the stage's interrupt: the dust withdrawn, the bottles
//     bought and banked), no gold spent; the dust falls by 60;
//   - First's next owlbear step takes bottles and drinks one a fight.
// The sandwarden of the task's proof is not played here: on the fake Fifth of the 12-30 snapshot passes it at 43% (its stats recomputed
// by the fake), no step goes there; check-champagne 3 holds its step on the snapshot itself.
// On 9701c32 nobody buys a bottle (the merchant's order buys for gold only).   npm run check -- champagne
import { achievement, merchantEvent, scenario } from "../harness/index.mts";
import { T0 } from "../harness/clock.mts";
import { setStageText } from "../../src/state/stage";

const C = "champagne", DUST = "star_dust", MIN = 60_000;
const MITHRIL = ["mithril_sword", "mithril_helm", "mithril_platebody", "mithril_platelegs", "mithril_boots", "mithril_shield"];
const stage = { stages: [{ name: "5", fighters: 50, achievements: ["closing_the_gate"], alone: { owlbear: [C] }, merchant: { [C]: { count: 60, keep: 0 } } }] };

await scenario(
  {
    planner: { on: { First: true, Second: true } },
    characters: [{ name: "First", level: 50, x: 4, y: 1, artifact1_slot: "novice_guide" }, { name: "Second", level: 30, x: 4, y: 1, inventory_max_items: 233 }],
    achievements: [achievement("closing_the_gate", 5, ["combat_kill", "owlbear", 400])],
    setup: () => setStageText(JSON.stringify(stage)),
    bank: { ...Object.fromEntries(MITHRIL.map((c) => [c, 1])), [DUST]: 100, new_year_star: 5 },
    gold: 20_000,
    limits: { actions: 6000, minutes: 300 },
  },
  async (t) => {
    const steps = () => t.journal("step").filter((r) => r.who === "First" && String(r.key).startsWith("ach:closing_the_gate"));
    const take = (r: Record<string, unknown> | undefined): Record<string, number> => ((r?.wd ?? {}) as Record<string, number>);
    await t.run({ until: () => t.calls("fight", "First").length >= 3 || Date.now() > T0 + 30 * MIN });
    t.ok(steps().length > 0 && !steps().some((r) => C in take(r)) && t.calls("fight", "First").length >= 3, `before the visit First fights its owlbear steps without a bottle (none banked): ${steps().map((r) => `${String(r.key)} ${JSON.stringify(take(r))}`).join("; ")}`);
    const dust0 = t.bank(DUST);
    t.world.events.push(merchantEvent("nomadic_merchant", 3, 1, 120));
    const buys = () => t.calls("npc/buy").filter((c) => c.code === 200 && (c.body as { code: string }).code === C);
    const bought = (): number => buys().reduce((s, c) => s + (c.body as { quantity: number }).quantity, 0);
    await t.run({ until: () => (bought() >= 60 && t.bank(C) >= 60) || Date.now() > T0 + 120 * MIN });
    const who = [...new Set(buys().map((c) => c.who))];
    const bag = who.length ? t.world.chars.get(who[0])!.inventory_max_items : 0, trips = new Set(t.journal("event").filter((r) => String(r.verdict).includes("Champagne")).map((r) => r.key)).size;
    t.ok(bought() === 60 && who.length === 1 && t.bank(C) === 60 && trips === 1 && buys().length === Math.ceil(60 / Math.floor(bag / 2)), `the merchant comes: ${who.join(", ") || "nobody"} buys ${bought()} in one trip, ${buys().length} batch(es) of its ${bag}-item bag, ${t.bank(C)} banked`);
    t.eq(t.bank(DUST), dust0 - 60, "the dust falls by the bottles bought");
    t.eq(t.journal("spend").filter((r) => JSON.stringify(r).includes(C)).length, 0, "no gold spent on them");
    t.ok(t.journal("event").some((r) => String(r.verdict).includes("buy 60 Champagne for 60 Star Dust")), `the order's line: ${String(t.journal("event").find((r) => String(r.verdict).includes("Champagne"))?.verdict)}`);
    // First's next owlbear step: its take holds bottles, each fight drinks one
    const n0 = steps().length;
    await t.run({ until: () => steps().slice(n0).some((r) => C in take(r)) || Date.now() > T0 + 200 * MIN });
    const s1 = steps().slice(n0).find((r) => C in take(r));
    t.ok(!!s1, `First's next owlbear step takes bottles: ${s1 ? `${String(s1.key)} ${JSON.stringify(take(s1))}` : "none"}`);
    const first = () => t.world.chars.get("First")! as unknown as Record<string, unknown> & { inventory?: { code: string; quantity: number }[] };
    const held = (): number => t.bank(C) + (first().inventory ?? []).reduce((s, x) => s + (x.code === C ? x.quantity : 0), 0) + ["utility1", "utility2"].reduce((s, g) => s + (first()[`${g}_slot`] === C ? Number(first()[`${g}_slot_quantity`]) : 0), 0);
    const f0 = t.calls("fight", "First").length, h0 = held();
    await t.run({ until: () => t.calls("fight", "First").length >= f0 + 5 || Date.now() > T0 + 280 * MIN });
    const fights = t.calls("fight", "First").length - f0;
    t.ok(fights >= 5 && h0 - held() === fights, `one a fight: ${fights} fights, ${h0 - held()} bottles drunk`);
    t.ok(!["First", "Second"].some((n) => t.q(n).items.some((it) => it.error)), "nothing paused");
  },
);
