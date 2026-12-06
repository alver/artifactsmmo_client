// Task 089 (A): a buy order for a training's event drop, end to end on the fake. Pia (a worker, the weaponcrafter) stands at
// weaponcrafting 39, two Elderwood Staffs (868 XP a run) under the stage's 40; the bank holds the staff's other materials and no
// Lizard Skin; the stage lists `bids` lizard_skin at most 200. Nobody sells skins; another account bids 157.
//   1. Pia's market rule places a bid — 8 skins (2 runs × 4) at 158 (one above 157): deposit-all, exactly 1,264 gold withdrawn,
//      the book read again at the exchange, `create_buy_order`, deposit-all; a `market` `bid` record.
//   2. Another account sells 4 into it: the next market read sees our order at 4, the pending items are read, the claim
//      interrupt claims them and banks them — a `filled` record, its `spend` (`bid`: not counted in the day's purse again).
//   3. Another account bids 170: four hours after ours it is raised — taken back (its 4 open units' gold back) and placed anew
//      for the 4 still wanted (8 less the 4 banked) at 171.
//   4. The need closes (Pia stands at 40): the bid is taken back, its gold back in the bank; nothing of ours stays on the book.
// On 1ea6eb3 (088) nothing is bid: the client has no buy order. npm run check -- market-bid
import { scenario } from "../harness/index.mts";
import { T0 } from "../harness/clock.mts";
import { geFill } from "../harness/fake.mts";
import { setStageText } from "../../src/state/stage";
import { marketState } from "../../src/state/market";

const iso = (h: number): string => new Date(T0 - h * 3_600_000).toISOString();
const GOLD = 100_000, SKIN = "lizard_skin";
await scenario(
  {
    planner: { on: { Pia: true }, roles: { Pia: { role: "worker", craft: ["weaponcrafting"], gather: ["woodcutting"] } } },
    characters: [{ name: "Pia", level: 10, x: 4, y: 1, weaponcrafting_level: 39, weaponcrafting_xp: 34_700 - 1_300 }],
    bank: { dead_wood_plank: 20, cyclops_eye: 20, red_cloth: 12, skeleton_skull: 12 },
    gold: GOLD,
    setup: () => setStageText(JSON.stringify({ stages: [{ name: "s", fighters: 50, crafts: { weaponcrafting: 40 }, bids: { [SKIN]: { max: 200 } } }] })),
    limits: { actions: 4000, minutes: 600 },
  },
  async (t) => {
    t.world.ge.push({ id: "o1", type: "buy", account: "someone", code: SKIN, quantity: 14, price: 157, created_at: iso(10) });
    const bids = () => t.calls("grandexchange/create_buy_order", "Pia");
    await t.run({ until: () => bids().length > 0 });
    const placed = Date.now();
    geFill("bid1", 4);
    await t.run({ until: () => t.bank(SKIN) >= 4 });
    const banked = Date.now();
    t.world.ge.push({ id: "o2", type: "buy", account: "someone", code: SKIN, quantity: 5, price: 170, created_at: iso(0) });
    await t.run({ until: () => bids().length > 1 });
    const raised = Date.now();
    t.world.chars.get("Pia")!.weaponcrafting_level = 40; // the gate reached (the fake has no XP): the engine sees it at Pia's next echo
    await t.run({ until: () => t.calls("grandexchange/cancel", "Pia").length > 1 });
    await t.run({ minutes: 10 });
    const m = t.journal("market").map((r) => [r.what, r.code, r.units, r.price, r.gold ?? null, r.order ?? null]);
    t.eq(bids().map((c) => c.body), [{ code: SKIN, quantity: 8, price: 158 }, { code: SKIN, quantity: 4, price: 171 }], "a bid of 8 at 158 (one above 157), then 4 at 171 (one above 170)");
    t.eq(t.calls("bank/withdraw/gold", "Pia").map((c) => c.body), [{ quantity: 1_264 }, { quantity: 684 }], "exactly price × quantity withdrawn each time");
    t.eq(m, [["bid", SKIN, 8, 158, 1_264, "bid1"], ["filled", SKIN, 4, 158, 632, "bid1"], ["cancelled", SKIN, 4, 158, 632, "bid1"], ["bid", SKIN, 4, 171, 684, "bid2"], ["cancelled", SKIN, 4, 171, 684, "bid2"]], "the `market` records: bid, filled, cancelled (raised), bid, cancelled (the need closed)");
    t.eq(t.journal("market").filter((r) => r.what === "cancelled").map((r) => r.why), ["raised to 171", "Lizard Skin: the need has closed — 4 held"], "each cancel says why");
    t.eq(t.journal("spend").filter((r) => r.what === "market").map((r) => [r.item, r.units, r.price, r.q, r.bid]), [[SKIN, 4, 158, 632, true]], "the fill's `spend`, marked as a bid's");
    t.ok(raised - placed >= 4 * 3_600_000, `raised no sooner than 4 h after it was placed (${((raised - placed) / 3_600_000).toFixed(1)} h; banked +${Math.round((banked - placed) / 60_000)} min)`);
    t.eq([t.bank(SKIN), t.world.ge.filter((o) => o.account === "harness").length], [4, 0], "4 skins banked, nothing of ours on the book");
    t.eq(t.world.gold + t.world.chars.get("Pia")!.gold, GOLD - 632, "the gold: only the 4 filled spent, the rest back");
    t.eq(marketState.value.bids, undefined, "no bid stands on the page");
  },
);
