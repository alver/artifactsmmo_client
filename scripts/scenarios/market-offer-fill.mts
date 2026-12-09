// Task 100: an offer sold into buy orders, end to end on the fake. Pia (a worker) and 50 Iron Bars banked that nothing asks; the stage
// lists `offers` iron_bar at least 200. Two accounts bid for iron: 30 at 210 and 40 at 205; one more at 190 (under the min); another sells
// at 242, the week's trades went at 249. Pia's step `offer:iron_bar` withdraws the 50 bars and sells them at the exchange into the buy
// orders, the highest first — 30 at 210, then 20 at 205 (the book read again before each) — the gold in her pocket at once: 10,400 gold
// banked by the step's deposit-all; two `filled into` records, no sell order of ours, none at 190. Its gold is no income (the step's
// meter). On e3ee883 (098) nothing is sold. npm run check -- market-offer-fill
import { scenario } from "../harness/index.mts";
import { T0 } from "../harness/clock.mts";
import { setStageText } from "../../src/state/stage";

const iso = (h: number): string => new Date(T0 - h * 3_600_000).toISOString();
const GOLD = 100_000, IRON = "iron_bar";
await scenario(
  {
    planner: { on: { Pia: true }, roles: { Pia: { role: "worker", gather: ["woodcutting"] } } },
    characters: [{ name: "Pia", level: 10, x: 4, y: 1 }],
    bank: { [IRON]: 50 },
    gold: GOLD,
    setup: () => setStageText(JSON.stringify({ stages: [{ name: "s", fighters: 50, offers: { [IRON]: { min: 200 } } }] })),
    limits: { actions: 2000, minutes: 120 },
  },
  async (t) => {
    t.world.ge.push(
      { id: "a1", type: "sell", account: "someone", code: IRON, quantity: 37, price: 242, created_at: iso(30) },
      { id: "b210", type: "buy", account: "someone", code: IRON, quantity: 30, price: 210, created_at: iso(20) },
      { id: "b205", type: "buy", account: "else", code: IRON, quantity: 40, price: 205, created_at: iso(10) },
      { id: "b190", type: "buy", account: "else", code: IRON, quantity: 50, price: 190, created_at: iso(5) },
    );
    t.world.geHistory[IRON] = [3, 2, 1].map((h) => ({ order_id: `h${h}`, seller: "someone", buyer: "else", code: IRON, quantity: 4, price: 249, sold_at: iso(h * 24) }));
    await t.run({ until: () => t.calls("grandexchange/fill", "Pia").length > 1 });
    await t.run({ minutes: 20 });
    const end = t.journal("end").find((r) => String(r.target ?? r.key ?? "").startsWith("offer:"));
    t.eq(t.calls("grandexchange/fill", "Pia").map((c) => c.body), [{ id: "b210", quantity: 30 }, { id: "b205", quantity: 20 }], "into the buy orders, the highest first: 30 at 210, 20 at 205");
    t.eq(t.journal("market").map((r) => [r.what, r.units, r.price, r.gold, r.order]), [["filled into", 30, 210, 6_300, "b210"], ["filled into", 20, 205, 4_100, "b205"]], "two `filled into` records");
    t.eq([t.calls("grandexchange/create_sell_order").length, t.world.ge.filter((o) => o.account === "harness").length], [0, 0], "no sell order of ours");
    t.eq([t.world.gold, t.world.chars.get("Pia")!.gold, t.bank(IRON)], [GOLD + 10_400, 0, 0], "10,400 gold in the bank at the step's end, no bar left");
    t.eq([t.world.ge.find((o) => o.id === "b205")?.quantity, t.world.ge.find((o) => o.id === "b190")?.quantity], [20, 50], "20 left of the 205 order, none sold at 190");
    t.ok(!!end && !(Number((end.m as { gin?: number } | undefined)?.gin) > 0), `the step's meter counts no income (${JSON.stringify(end?.m ?? null).slice(0, 160)})`);
  },
);
