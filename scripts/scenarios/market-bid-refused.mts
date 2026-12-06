// Task 089 (A.7): a bid the exchange refuses — never a loop, never a wait. Pia's world as in market-bid (two Elderwood Staffs to the
// stage's weaponcrafting 40, skins listed at most 200, another's bid at 157); the game answers her first `create_buy_order` 433.
// The step ends: one `market` `not placed` record with the game's code, no block (no strike), her gold back in the bank by the
// step's deposit-all; no other bid for the skins for 6 hours, then the next one is placed. npm run check -- market-bid-refused
import { scenario } from "../harness/index.mts";
import { T0 } from "../harness/clock.mts";
import { setStageText } from "../../src/state/stage";

const GOLD = 100_000, SKIN = "lizard_skin";
await scenario(
  {
    planner: { on: { Pia: true }, roles: { Pia: { role: "worker", craft: ["weaponcrafting"], gather: ["woodcutting"] } } },
    characters: [{ name: "Pia", level: 10, x: 4, y: 1, weaponcrafting_level: 39, weaponcrafting_xp: 34_700 - 1_300 }],
    bank: { dead_wood_plank: 20, cyclops_eye: 20, red_cloth: 12, skeleton_skull: 12 },
    gold: GOLD,
    setup: () => setStageText(JSON.stringify({ stages: [{ name: "s", fighters: 50, crafts: { weaponcrafting: 40 }, bids: { [SKIN]: { max: 200 } } }] })),
    limits: { actions: 4000, minutes: 720 },
  },
  async (t) => {
    t.world.ge.push({ id: "o1", type: "buy", account: "someone", code: SKIN, quantity: 14, price: 157, created_at: new Date(T0 - 36e6).toISOString() });
    t.world.fault({ who: "Pia", action: "grandexchange/create_buy_order", n: 1, code: 433, message: "You cannot create more than 100 orders at the same time." });
    const tries = () => t.calls("grandexchange/create_buy_order", "Pia");
    await t.run({ until: () => tries().length > 0 });
    const refused = tries()[0].t;
    await t.run({ until: () => tries().length > 1 });
    await t.run({ minutes: 5 });
    const np = t.journal("market").filter((r) => r.what === "not placed");
    t.eq(np.map((r) => [r.code, r.units, r.price, r.status]), [[SKIN, 8, 158, 433]], "one `not placed` record with the game's code");
    t.eq(t.journal("block").filter((r) => String(r.target).startsWith("bid:")).length, 0, "no block, no strike");
    t.ok(tries()[1].t - refused >= 6 * 3_600_000, `the next bid ${((tries()[1].t - refused) / 3_600_000).toFixed(2)} h after the refusal (6 h at least)`);
    t.eq([tries().map((c) => c.code), t.world.ge.filter((o) => o.account === "harness").map((o) => [o.code, o.quantity, o.price])], [[433, 200], [[SKIN, 8, 158]]], "then placed: 8 at 158");
    t.eq(t.world.gold + t.world.chars.get("Pia")!.gold + 8 * 158, GOLD, "the refused bid's gold back; only the standing bid's locked");
  },
);
