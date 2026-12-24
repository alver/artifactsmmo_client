// Task 125: the farm plays again, the kitchen leaves the potions' raw, a belt once begun is filled — on the live copy of 12-22 12:55 UTC
// (scripts/fixtures/copy-2026-12-22-1255.json: Second fells maple, Third gathers cactus, Fifth fights wolves, each in a Cultist Cloak, none
// banked; First and Fourth hold none; three Mithril Platebodies, three Stormforged Armors and a Lizard Skin Armor banked):
//   1. (A.2) each gatherer in a cloak at its next reset — Second's and Third's gathers (jobGear) — wears another body piece that does
//      as well (a banked Mithril Platebody); with those resets done (two cloaks banked, the sets booked) the farm plays at Fifth's
//      decision: Rosenblood, Fifth (its own cloak, its wolves' set keeps it) + Second + Fourth;
//   2. (B) 124 eggs banked, the Sandwarden's belt's Enhanced Health brew closed this decision but open within the day (World.brews: 98
//      asked, 7 held): the kitchen's Fried Eggs take only what is over the brew's 46 eggs — 39 runs, not 62; with no brew kept, 62;
//   3. (C, task 130 A) a belt begun at the Sandwarden (Greater + Small Health, World.stocks the pass before's) gives way only to one that
//      brings its kills sooner by more than the making of what it holds: with 40 each held, to Greater + Minor (none held: 2.2 h against
//      6.0 h, its own 1.35 h); with 400 each too (2.3 h against 5.5 h, its own 2.2 h: the Small Health's trips behind the fare); with the
//      Minor held, Greater + Minor;
//   4. (E) a drop code's ask kept a day (bank.ts keepDay, the runtime's PlannerState.dropAsked): an hour on it stands, 25 h on it is gone.
// On 89b1d64: 1 (the sets keep the cloaks: no farm), 2 (62 runs), 3 (Greater + Minor) and 4 (no keepDay) fail. On 8e99888 (129): 3 (40 each: kept).
//   npm run check -- check-farm-raw
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { catalog, loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { jobGear } from "../src/plan/jobgear";
import { partyChoice } from "../src/plan/planner/party";
import * as C from "../src/plan/planner/consumables";
import * as B from "../src/plan/planner/bank";
import type { Character } from "../src/types/api";
import type { World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/copy-2026-12-22-1255.json", "utf8")) as { world: World }).world;
const W = (o: Partial<World> = {}, bank: Record<string, number> = {}): World => ({
  ...fx, config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"], ...o,
  bank: [...(o.bank ?? fx.bank).filter((b) => !(b.code in bank)), ...Object.entries(bank).filter(([, q]) => q > 0).map(([code, quantity]) => ({ code, quantity }))],
} as World);
const cases: [string, boolean, string][] = [];
const CLOAK = "cultist_cloak";

{ // 1
  const w = W(), ch = (n: string): Character => w.characters.find((c) => c.name === n)!;
  const sets: Record<string, string | undefined> = {
    Second: jobGear(ch("Second"), w.bank, { kind: "gather", skill: "woodcutting" })?.body_armor,
    Third: jobGear(ch("Third"), w.bank, { kind: "gather", skill: "alchemy" })?.body_armor,
  };
  // the resets: each gatherer takes its new body piece from the bank and banks its cloak; its running step books its new set
  const bank = new Map(w.bank.map((b) => [b.code, b.quantity]));
  const characters = w.characters.map((c) => {
    const to = sets[c.name];
    if (!to || to === c.body_armor_slot) return c;
    bank.set(c.body_armor_slot, (bank.get(c.body_armor_slot) ?? 0) + 1);
    bank.set(to, (bank.get(to) ?? 0) - 1);
    return { ...c, body_armor_slot: to };
  });
  const current = Object.fromEntries(Object.entries(w.current).map(([n, s]) => [n, s && sets[n] && s.wear?.body_armor ? { ...s, wear: { ...s.wear, body_armor: sets[n]! } } : s]));
  const after = W({ characters, current, bank: [...bank].filter(([, q]) => q > 0).map(([code, quantity]) => ({ code, quantity })) });
  const pc = partyChoice(after, "Fifth");
  const members = pc?.plan.members.map((x) => x.name).join(",");
  cases.push(["1. the cloaks: each gatherer's next set does without it; then the farm plays with the fighter that wears its own",
    Object.values(sets).every((b) => !!b && b !== CLOAK) && (bank.get(CLOAK) ?? 0) === 2 && !!pc?.farm && !pc.waits && pc.boss === "rosenblood" && members === "Fifth,Second,Fourth" && pc.plan.admitted,
    `sets ${JSON.stringify(sets)}; cloaks banked ${bank.get(CLOAK) ?? 0}; the farm: ${pc ? `${pc.boss} ${members} p ${(100 * pc.plan.p).toFixed(1)}%${pc.waits ? `, waits: ${pc.waits}` : ""}` : "none"}`]);
}
{ // 2
  const raws = new Set<string>();
  for (const it of catalog().items.values()) if (it.craft?.skill === "cooking") for (const g of it.craft.items) raws.add(g.code);
  const kitchen = (brews?: World["brews"]): World => W({ current: {}, own: undefined, noCookAhead: ["cooked_chicken", "cooked_gudgeon"], brews, bank: [...fx.bank.filter((b) => !raws.has(b.code)), { code: "egg", quantity: 124 }] });
  const flicker = C.stockCook(kitchen({ "stock:enhanced_health_potion": { code: "enhanced_health_potion", q: 98 } }), "Third"), none = C.stockCook(kitchen(), "Third");
  cases.push(["2. the eggs of a brew whose parent flickered: kept for it, the kitchen cooks what is over",
    flicker?.code === "fried_eggs" && flicker.runs === 39 && none?.code === "fried_eggs" && none.runs === 62, `kept: ${JSON.stringify(flicker)} · none kept: ${JSON.stringify(none)}`]);
}
{ // 3
  const stock = (codes: string[]): World["stocks"] => Object.fromEntries(codes.map((c) => [c, { want: 98, monsters: ["sandwarden"], hunters: { sandwarden: "Fifth" }, steps: { sandwarden: 8 } }]));
  const belt = (w: World): string => C.eventStocks(w).filter((s) => s.belt && !s.event && s.monster === "sandwarden").map((s) => s.code).sort().join("+");
  const begun = belt(W({ current: {}, stocks: stock(["greater_health_potion", "small_health_potion"]) }, { greater_health_potion: 40, small_health_potion: 40, minor_health_potion: 0 }));
  const sooner = belt(W({ current: {}, stocks: stock(["greater_health_potion", "small_health_potion"]) }, { greater_health_potion: 300, small_health_potion: 40, minor_health_potion: 300 }));
  // task 130 (A): its want held (400 each) too — the Small Health's trips behind the fare (2,822 s a kill against 1,148) outrun its making
  const full = belt(W({ current: {}, stocks: stock(["greater_health_potion", "small_health_potion"]) }, { greater_health_potion: 400, small_health_potion: 400, minor_health_potion: 0 }));
  cases.push(["3. a belt begun gives way to one sooner by more than its own making: 40 each, 400 each and the Minor held — Greater + Minor", begun === "greater_health_potion+minor_health_potion" && full === "greater_health_potion+minor_health_potion" && sooner === "greater_health_potion+minor_health_potion", `40 each: ${begun} · 400 each: ${full} · minor held: ${sooner}`]);
}
{ // 4
  const keepDay = (B as Record<string, unknown>).keepDay as typeof B.keepDay | undefined, keptDay = (B as Record<string, unknown>).keptDay as typeof B.keptDay | undefined;
  const t0 = fx.now, m = keepDay?.(undefined, { gold_bar: { n: 128 } }, t0);
  const hour = keptDay?.(keepDay?.(m, {}, t0 + 36e5), t0 + 36e5), day = keptDay?.(m, t0 + 25 * 36e5);
  cases.push(["4. a drop code asked an hour ago stays asked; a day on, not", hour?.gold_bar?.n === 128 && !!day && !day.gold_bar, `an hour: ${JSON.stringify(hour)} · 25 h: ${JSON.stringify(day)}`]);
}

let failed = 0;
for (const [name, ok, detail] of cases) {
  if (!ok) failed++;
  console.log(`${ok ? "ok  " : "FAIL"} ${name}\n     ${detail}`);
}
console.log(`check-farm-raw: ${cases.length - failed} of ${cases.length} cases ok`);
process.exit(failed ? 1 : 0);
