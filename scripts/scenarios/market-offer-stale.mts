// Task 102 (D): a stale offer steps down, end to end on the fake. Pia (a worker) and 20 Iron Bars banked that nothing asks; the stage lists
// `offers` iron_bar at least 200. Ours stands from before: 30 at 240, placed 49 h ago, no unit sold since (no `sold` record). Another account
// sells 37 at 242; the week's trades went at 249 — today's rule gives 241, above ours, so the step goes 10% under: 216.
//   1. Pia's market step `offer:iron_bar`: deposit-all, ours taken back at the exchange (30 back to the bag, a `market` `taken back`
//      record), deposit-all (banked), the 50 withdrawn and one sell order of 50 at 216; a `market` `offer` record. One step, one order.
//   2. Another account buys the 50: a `sold` record, the gold claimed and banked; nothing of ours on the book, nothing taken back again.
import { scenario } from "../harness/index.mts";
import { T0 } from "../harness/clock.mts";
import { geSold } from "../harness/fake.mts";
import { setStageText } from "../../src/state/stage";

const iso = (h: number): string => new Date(T0 - h * 3_600_000).toISOString();
const GOLD = 100_000, IRON = "iron_bar";
await scenario(
  {
    planner: { on: { Pia: true }, roles: { Pia: { role: "worker", gather: ["woodcutting"] } } },
    characters: [{ name: "Pia", level: 10, x: 4, y: 1 }],
    bank: { [IRON]: 20 },
    gold: GOLD,
    setup: () => setStageText(JSON.stringify({ stages: [{ name: "s", fighters: 50, offers: { [IRON]: { min: 200 } } }] })),
    limits: { actions: 3000, minutes: 300 },
  },
  async (t) => {
    t.world.ge.push({ id: "old1", type: "sell", account: "harness", code: IRON, quantity: 30, price: 240, created_at: iso(49) });
    t.world.ge.push({ id: "a1", type: "sell", account: "someone", code: IRON, quantity: 37, price: 242, created_at: iso(30) });
    t.world.geHistory[IRON] = [3, 2, 1].map((h) => ({ order_id: `h${h}`, seller: "someone", buyer: "else", code: IRON, quantity: 4, price: 249, sold_at: iso(h * 24) }));
    const offers = () => t.calls("grandexchange/create_sell_order", "Pia");
    await t.run({ until: () => offers().length > 0 });
    await t.run({ minutes: 1 });
    const sold = offers()[0] && t.world.ge.find((o) => o.account === "harness" && o.type === "sell");
    if (sold) geSold(sold.id, sold.quantity);
    await t.run({ until: () => t.world.gold >= GOLD + 50 * 216 });
    await t.run({ minutes: 70 }); // past the hour: no second step
    const m = t.journal("market").map((r) => [r.what, r.code, r.units, r.price, r.order ?? null]);
    t.eq(t.calls("grandexchange/cancel", "Pia").map((c) => c.body), [{ id: "old1" }], "ours taken back once");
    t.eq(offers().map((c) => c.body), [{ code: IRON, quantity: 50, price: 216 }], "one sell order: the 30 back and the 20 banked, 50 at 216 (10% under ours: today's rule gives 241)");
    t.eq(m, [["taken back", IRON, 30, 240, "old1"], ["offer", IRON, 50, 216, sold?.id ?? "?"], ["sold", IRON, 50, 216, sold?.id ?? "?"]], "the `market` records: taken back, offer, sold");
    t.ok(t.calls("bank/deposit/item", "Pia").some((c) => JSON.stringify(c.body).includes(`"code":"${IRON}","quantity":30`)), "the 30 taken back banked before the new order");
    t.eq([t.world.gold, t.bank(IRON), t.world.ge.filter((o) => o.account === "harness").length], [GOLD + 10_800, 0, 0], "10,800 gold banked, no bar left, nothing of ours on the book");
    t.ok(t.q("Pia").running && !t.q("Pia").items.some((i) => i.error), "nobody paused");
  },
);
