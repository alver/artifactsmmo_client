// Task 100: an offer of a listed code, end to end on the fake. Pia (a worker) and 50 Iron Bars banked that nothing asks; the stage lists
// `offers` iron_bar at least 200. Another account sells 37 at 242; the bars' trades of the week went at 249. No buy order stands.
//   1. Pia's first decision has no reference yet: it asks for one (the history read once) and offers nothing. Then her market rule's
//      step `offer:iron_bar`: deposit-all, the 50 bars withdrawn, the code's orders read again at the exchange, one sell order of 50 at
//      241 (one under the ask 242, under the reference 249), deposit-all; a `market` `offer` record; ours on the page.
//   2. Another account buys 20 of it: the next market read sees ours at 30 — a `sold` record (20 at 241, 4,820 gold), the pending items
//      read once, the claim interrupt claims the gold and banks it; ours stands for 30, no second order.
//   3. It buys the other 30: sold out — a `sold` record, the gold claimed and banked; nothing of ours on the book.
// A sale's gold is no income: no step's meter counts it. On e3ee883 (098) nothing is offered. npm run check -- market-offer
import { scenario } from "../harness/index.mts";
import { T0 } from "../harness/clock.mts";
import { geSold } from "../harness/fake.mts";
import { setStageText } from "../../src/state/stage";
import { marketState } from "../../src/state/market";

const iso = (h: number): string => new Date(T0 - h * 3_600_000).toISOString();
const GOLD = 100_000, IRON = "iron_bar";
await scenario(
  {
    planner: { on: { Pia: true }, roles: { Pia: { role: "worker", gather: ["woodcutting"] } } },
    characters: [{ name: "Pia", level: 10, x: 4, y: 1 }],
    bank: { [IRON]: 50 },
    gold: GOLD,
    setup: () => setStageText(JSON.stringify({ stages: [{ name: "s", fighters: 50, offers: { [IRON]: { min: 200 } } }] })),
    limits: { actions: 3000, minutes: 300 },
  },
  async (t) => {
    t.world.ge.push({ id: "a1", type: "sell", account: "someone", code: IRON, quantity: 37, price: 242, created_at: iso(30) });
    t.world.geHistory[IRON] = [3, 2, 1].map((h) => ({ order_id: `h${h}`, seller: "someone", buyer: "else", code: IRON, quantity: 4, price: 249, sold_at: iso(h * 24) }));
    const offers = () => t.calls("grandexchange/create_sell_order", "Pia");
    await t.run({ until: () => offers().length > 0 });
    await t.run({ minutes: 1 });
    const placed = marketState.value.offers;
    geSold("offer1", 20);
    await t.run({ until: () => t.calls("bank/deposit/gold", "Pia").some((c) => (c.body as { quantity: number }).quantity === 4_820) });
    const after = marketState.value.offers;
    geSold("offer1", 30);
    await t.run({ until: () => t.world.gold >= GOLD + 12_050 });
    await t.run({ minutes: 15 });
    const m = t.journal("market").map((r) => [r.what, r.code, r.units, r.price, r.gold ?? null, r.order ?? null]);
    t.eq(t.world.geHistoryReads, [IRON], "the reference read once");
    t.eq(offers().map((c) => c.body), [{ code: IRON, quantity: 50, price: 241 }], "one sell order: 50 at 241 (one under the ask 242, under the reference 249)");
    t.eq(t.calls("bank/withdraw/item", "Pia").map((c) => c.body), [[{ code: IRON, quantity: 50 }]], "the 50 bars withdrawn once");
    t.eq(m, [["offer", IRON, 50, 241, 12_050, "offer1"], ["sold", IRON, 20, 241, 4_820, "offer1"], ["sold", IRON, 30, 241, 7_230, "offer1"]], "the `market` records: offer, sold 20, sold 30");
    t.eq([placed?.map((o) => [o.code, o.units, o.price]), after?.map((o) => [o.code, o.units, o.price]), marketState.value.offers], [[[IRON, 50, 241]], [[IRON, 30, 241]], undefined], "ours on the page: ×50, then ×30, then none");
    t.eq(t.journal("ach").filter((r) => r.who === "Pia" && r.gold).map((r) => r.gold), [4_820, 7_230], "each sale's gold claimed");
    t.eq([t.world.gold, t.world.chars.get("Pia")!.gold, t.bank(IRON), t.world.ge.filter((o) => o.account === "harness").length], [GOLD + 12_050, 0, 0, 0], "12,050 gold banked, no bar left, nothing of ours on the book");
    const gin = [...t.journal("end"), ...t.journal("int-end")].reduce((s, r) => s + (Number((r.m as { gin?: number } | undefined)?.gin) || 0), 0);
    t.eq(gin, 0, "no step's meter counts a sale's gold as income");
  },
);
