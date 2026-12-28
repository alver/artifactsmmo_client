// Task 138 (B, C): a listed piece the stage's `make` asks, end to end on the fake. Second (woodcutting 40, the lane's holder) and Third
// (gearcrafting 40, the craft's holder); stage 5 lists Enchanter Pants with `make: { count: 2 }` and nothing else asks it. Its bill: 16
// Magical Planks (their Dead Wood and Magic Wood banked), 4 Full Moon Vampire Capes — the Full Moon's drop, the event down — and the
// rest banked. `bids.full_moon_vampire_cape` { max 100, count 4 }: 10 on sale at 60. The capes are bought once (4 units, by the market
// rule), the planks made from the bank, two pants crafted by Third and banked (the workers' gathers then wear them, as any banked
// piece), and none made past the count. On e273f5e nothing happens: the field is not read (and the piece would wait for the Full
// Moon). npm run check -- stage-make
import { scenario, planLines } from "../harness/index.mts";
import { T0 } from "../harness/clock.mts";
import { setStageText } from "../../src/state/stage";
import { slotCode } from "../../src/types/api";

const CAPE = "full_moon_vampire_cape", PANTS = "enchanter_pants";
const iso = (h: number): string => new Date(T0 - h * 3_600_000).toISOString();
const made = (t: { calls: (a?: string, w?: string) => { code: unknown; body: unknown }[] }, code: string): number =>
  t.calls("crafting").filter((c) => c.code === 200 && (c.body as { code: string }).code === code).reduce((n, c) => n + Number((c.body as { quantity?: number }).quantity ?? 1), 0);

await scenario(
  {
    planner: { on: { Second: true, Third: true } },
    characters: [{ name: "Second", level: 40, woodcutting_level: 40, x: 4, y: 1 }, { name: "Third", level: 40, gearcrafting_level: 40, x: 4, y: 1 }],
    setup: () => {
      setStageText(JSON.stringify({ stages: [{ name: "5", fighters: 50, pieces: [PANTS], make: { [PANTS]: { count: 2 } }, bids: { [CAPE]: { max: 100, count: 4 } } }] }));
    },
    bank: { dead_wood: 64, magic_wood: 96, demon_horn: 4, cursed_book: 6, owlbear_claw: 8, prime_fabric: 2 },
    gold: 50_000, // over the floor and the next expansion
    limits: { actions: 1500, minutes: 300 },
  },
  async (t) => {
    t.world.ge.push({ id: "c1", type: "sell", account: "someone", code: CAPE, quantity: 10, price: 60, created_at: iso(30) });
    const held = (): number => t.bank(PANTS) + [...t.world.chars.values()].filter((c) => slotCode(c, "leg_armor") === PANTS).length;
    await t.run({ until: () => made(t, PANTS) >= 2, minutes: 240 });
    await t.run({ minutes: 30 }); // none past the count
    const buy = planLines(t, "Second").concat(planLines(t, "Third")).find((l) => l.startsWith(`buy:${CAPE}@`));
    t.ok(!!buy && buy.includes("the stage's bids line, at most 100 each"), `a buy step of the market rule: ${buy?.slice(0, 200)}`);
    t.eq(t.calls("grandexchange/buy").filter((c) => c.code === 200).map((c) => c.body), [{ id: "c1", quantity: 4 }], "the capes bought once, 4 units");
    t.eq(made(t, "magical_plank"), 16, "16 planks made from the bank");
    t.eq([made(t, PANTS), t.calls("crafting", "Third").filter((c) => c.code === 200 && (c.body as { code: string }).code === PANTS).length > 0], [2, true], "two pants crafted, by Third");
    // the made piece is banked; a solve then takes it as any banked piece (here the workers' gathers wear them)
    t.eq([held(), made(t, PANTS)], [2, 2], "both held (banked or worn), none made past the count");
    t.eq(t.world.ge[0]?.quantity, 6, "the order holds 6 more");
  },
);
