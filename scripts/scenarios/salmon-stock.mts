// Task 076 (B): the salmon's stock bought at the first read of the exchange that shows it, on the mock service. The stage lists
// the Enchanted Fairy (its read: the raid opens in 10 hours); Pia, a worker (mining), runs a gather step; nobody fishes 40 and
// the bank holds no salmon, so 50 are wanted. No salmon is on sale at first: the page's line says so ("Salmon ×50 wanted: no
// sell order stands") and the salmon's reference is read ahead (5 trades at 2). Then an order of 100 at 2 is laid on the
// exchange between two reads: the next ten-minute read shows it, the next five-minute tick gives Pia the merchant interrupt
// [deposit-all, 50 bought at the exchange, deposit-all] — gold withdrawn exactly, a `spend` `market` record, 50 salmon banked,
// the line gone — and her gather step runs on after it, the same step. Once: 50 held, nothing more is bought.
// On 21c2871 (075) nothing is bought. npm run check -- salmon-stock
import { achievement, scenario } from "../harness/index.mts";
import { T0 } from "../harness/clock.mts";
import { marketState } from "../../src/state/market";
import { setStageText } from "../../src/state/stage";

const iso = (h: number): string => new Date(T0 - h * 3_600_000).toISOString();
await scenario(
  {
    planner: { on: { Pia: true }, roles: { Pia: { role: "worker", gather: ["mining"] } } },
    characters: [{ name: "Pia", level: 10, x: 4, y: 1 }],
    gold: 100_000, // over the floor (20,000) and the next expansion, which the purse keeps
    achievements: [achievement("made_up_ore", 2, ["gathering", "copper_ore", 400])],
    raid: { code: "enchanted_fairy", monster: "pixie", opensIn: 600, hours: 6 },
    setup: () => setStageText(JSON.stringify({ stages: [{ name: "s", fighters: 50, party: { raids: ["enchanted_fairy"] } }] })),
    limits: { actions: 2000, minutes: 120 },
  },
  async (t) => {
    t.world.geHistory.salmon = [4, 3, 2, 1, 0.5].map((h) => ({ order_id: `h${h}`, seller: "someone", buyer: "else", code: "salmon", quantity: 10, price: 2, sold_at: iso(h * 24) }));
    await t.run({ minutes: 12 }); // a read at the start and the tick at 5 and 10 minutes: no salmon on sale
    const before = marketState.value.stock;
    const step0 = t.q("Pia").items.find((it) => it.id.startsWith("pl:") && !it.id.startsWith("pl:int:"))?.id.replace(/:\d+$/, "");
    t.world.ge.push({ id: "o1", type: "sell", account: "someone", code: "salmon", quantity: 100, price: 2, created_at: iso(0) });
    const laid = Date.now() - T0;
    await t.run({ until: () => t.bank("salmon") >= 50 });
    await t.run({ minutes: 20 });
    const int = t.journal("int").filter((r) => String(r.what).startsWith("salmon"));
    const reads = [...t.files().files].filter(([p]) => p.startsWith("logs/market/")).flatMap(([, s]) => s.trimEnd().split("\n").map((l) => JSON.parse(l) as { t: string; c: Record<string, unknown> }));
    const shown = reads.map((r) => Date.parse(r.t) - T0).find((ms, i) => ms >= laid && !!reads[i].c.salmon);
    const at = Date.parse(int[0]?.t ?? "") - T0;
    t.eq(before, "Salmon ×50 wanted: no sell order stands", "before the order: the line on the page says why nothing is bought");
    t.eq(t.world.geHistoryReads, ["salmon"], "the salmon's reference read ahead, once");
    t.ok(int.length === 1 && int[0].who === "Pia" && int[0].cls === "merchant", `one merchant interrupt, Pia's: ${JSON.stringify(int)}`);
    t.ok(shown != null && at >= shown && at - shown <= 5 * 60_000, `on the tick after the read that showed it (laid +${Math.round(laid / 60_000)} min, shown +${Math.round((shown ?? NaN) / 60_000)}, the interrupt +${Math.round(at / 60_000)})`);
    t.eq(t.calls("grandexchange/buy", "Pia").map((c) => c.body), [{ id: "o1", quantity: 50 }], "50 bought from the order by its id, once");
    t.eq(t.calls("bank/withdraw/gold", "Pia").map((c) => c.body), [{ quantity: 100 }], "exactly price × quantity withdrawn");
    t.eq(t.journal("spend").map((r) => [r.who, r.what, r.q, r.item, r.units, r.price, r.ref, r.order]), [["Pia", "market", 100, "salmon", 50, 2, 2, "o1"]], "a `spend` `market` record");
    t.eq([t.bank("salmon"), t.world.ge[0]?.quantity], [50, 50], "50 salmon banked, the order holds 50 more");
    t.eq(marketState.value.stock, undefined, "the line gone: the stock held");
    const buyAt = t.calls("grandexchange/buy", "Pia")[0]?.t ?? Infinity;
    const after = t.calls("gathering", "Pia").filter((c) => c.t > buyAt);
    const step1 = t.q("Pia").items.find((it) => it.id.startsWith("pl:") && !it.id.startsWith("pl:int:"))?.id.replace(/:\d+$/, "");
    t.ok(!!step0 && after.length > 0 && step1 === step0, `the gather step ran on after it, the same step (${step0} → ${step1}, ${after.length} gathers after)`);
  },
);
