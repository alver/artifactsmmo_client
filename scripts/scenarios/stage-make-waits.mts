// Task 138 (B, C): `stage-make`'s piece without the `bids` line, on the fake. The same two workers, bill and Enchanter Pants ×2, but no
// `bids.full_moon_vampire_cape`; two capes banked of the four, and the cape on `offers` (at least 45; another account sells 10 at 60, the
// week's trades at 55). The Full Moon down: the pants wait for it — no cape bought, no plank made, no pants — and the two capes banked
// are not offered, the line saying why ("not offered — a need asks 2"); the needs' row (the Stage card's) names the Full Moon. On
// e273f5e the field is not read, and the two capes are offered (a piece that waits held no unit back). npm run check -- stage-make-waits
import { scenario } from "../harness/index.mts";
import { T0 } from "../harness/clock.mts";
import { setStageText } from "../../src/state/stage";
import { marketState } from "../../src/state/market";
import { worldOf } from "../../src/state/planner";
import { needsOf } from "../../src/plan/planner/needs";

const CAPE = "full_moon_vampire_cape", PANTS = "enchanter_pants";
const iso = (h: number): string => new Date(T0 - h * 3_600_000).toISOString();

await scenario(
  {
    planner: { on: { Second: true, Third: true } },
    characters: [{ name: "Second", level: 40, woodcutting_level: 40, x: 4, y: 1 }, { name: "Third", level: 40, gearcrafting_level: 40, x: 4, y: 1 }],
    setup: () => {
      setStageText(JSON.stringify({ stages: [{ name: "5", fighters: 50, pieces: [PANTS], make: { [PANTS]: { count: 2 } }, offers: { [CAPE]: { min: 45 } } }] }));
    },
    bank: { dead_wood: 64, magic_wood: 96, demon_horn: 4, cursed_book: 6, owlbear_claw: 8, prime_fabric: 2, [CAPE]: 2 },
    gold: 50_000,
    limits: { actions: 1500, minutes: 300 },
  },
  async (t) => {
    t.world.ge.push({ id: "c1", type: "sell", account: "someone", code: CAPE, quantity: 10, price: 60, created_at: iso(30) });
    t.world.geHistory[CAPE] = [3, 2, 1].map((h) => ({ order_id: `h${h}`, seller: "someone", buyer: "else", code: CAPE, quantity: 4, price: 55, sold_at: iso(h * 24) }));
    let line: string | undefined;
    await t.run({ until: () => !!(line = marketState.value.offerLines?.find((l) => l.startsWith("Full Moon Vampire Cape: "))), minutes: 120 });
    await t.run({ minutes: 180 });
    t.eq(t.calls("grandexchange/buy").length, 0, "no cape bought: the line lists no bid");
    t.eq(t.calls("grandexchange/create_sell_order").filter((c) => JSON.stringify(c.body).includes(CAPE)).length, 0, "the two capes not offered");
    t.ok(!!line && line.endsWith("not offered — a need asks 2"), `the offer's line: ${line}`);
    const crafted = t.calls("crafting").filter((c) => c.code === 200).map((c) => (c.body as { code: string }).code);
    t.ok(!crafted.includes("magical_plank") && !crafted.includes(PANTS), `the pants wait for the Full Moon: no plank, no pants (${[...new Set(crafted)].join(", ") || "nothing crafted"})`);
    t.eq(t.bank(CAPE), 2, "the two capes kept in the bank");
    // it says so: the needs' row the Stage card shows — asked for the stage's make, short of the Full Moon's capes, the event down
    const row = needsOf(worldOf(Date.now())).find((r) => r.code === PANTS), cape = row?.short.find((x) => x.code === CAPE);
    t.ok(!!row && row.for.includes("the stage's make ×2") && cape?.qty === 2 && cape.event?.name === "Full Moon" && !cape.event.up, `the needs' row: ${row?.for.join(", ")} — ${row?.short.map((x) => `${x.qty} ${x.code}${x.event ? ` (${x.event.name}, ${x.event.up ? "up" : "not up"})` : ""}`).join("; ")}`);
  },
);
