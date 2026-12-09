// Task 100 (rule 6): an offer the exchange refuses — never a loop, never a wait. Pia's world as in market-offer (50 Iron Bars banked, the
// stage's `offers` iron_bar at least 200, another's ask 242, the week's trades at 249); the game answers her first `create_sell_order`
// 433. The step ends: one `market` `not offered` record with the game's code, no block (no strike), the bars back in the bank by the
// step's deposit-all (a bounce, expected); nothing offered for the bars for 6 hours, then the order is placed. npm run check --
// market-offer-refused
import { scenario } from "../harness/index.mts";
import { T0 } from "../harness/clock.mts";
import { setStageText } from "../../src/state/stage";

const iso = (h: number): string => new Date(T0 - h * 3_600_000).toISOString();
const IRON = "iron_bar";
await scenario(
  {
    planner: { on: { Pia: true }, roles: { Pia: { role: "worker", gather: ["woodcutting"] } } },
    characters: [{ name: "Pia", level: 10, x: 4, y: 1 }],
    bank: { [IRON]: 50 },
    gold: 100_000,
    bounces: true, // the refused order's bars go back to the bank
    setup: () => setStageText(JSON.stringify({ stages: [{ name: "s", fighters: 50, offers: { [IRON]: { min: 200 } } }] })),
    limits: { actions: 4000, minutes: 720 },
  },
  async (t) => {
    t.world.ge.push({ id: "a1", type: "sell", account: "someone", code: IRON, quantity: 37, price: 242, created_at: iso(30) });
    t.world.geHistory[IRON] = [3, 2, 1].map((h) => ({ order_id: `h${h}`, seller: "someone", buyer: "else", code: IRON, quantity: 4, price: 249, sold_at: iso(h * 24) }));
    t.world.fault({ who: "Pia", action: "grandexchange/create_sell_order", n: 1, code: 433, message: "You cannot create more than 100 orders at the same time." });
    const tries = () => t.calls("grandexchange/create_sell_order", "Pia");
    await t.run({ until: () => tries().length > 0 });
    const refused = tries()[0].t;
    await t.run({ until: () => tries().length > 1 });
    await t.run({ minutes: 5 });
    t.eq(t.journal("market").filter((r) => r.what === "not offered").map((r) => [r.code, r.units, r.status]), [[IRON, 50, 433]], "one `not offered` record with the game's code");
    t.eq(t.journal("block").filter((r) => String(r.target).startsWith("offer:")).length, 0, "no block, no strike");
    t.ok(tries()[1].t - refused >= 6 * 3_600_000, `the next offer ${((tries()[1].t - refused) / 3_600_000).toFixed(2)} h after the refusal (6 h at least)`);
    t.eq([tries().map((c) => c.code), t.world.ge.filter((o) => o.account === "harness").map((o) => [o.code, o.quantity, o.price])], [[433, 200], [[IRON, 50, 241]]], "then placed: 50 at 241");
    t.eq(t.bank(IRON), 0, "no bar left in the bank");
  },
);
