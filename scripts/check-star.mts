// The Shattered Star (task 124) on the live copy of 12-22 10:56 UTC (scripts/fixtures/copy-2026-12-22-1056.json: 517 Star Dust banked, no
// fragment, no star), its stage 5 with `pieces` + `new_year_star`, no raid; the market's book of that minute for E:
//   1. the dust becomes fragments as it comes: Fourth (free, nearest) trades two a trip (a bagful: 100 dust a fragment in a bag of 225),
//      then two, then one — five, 17 dust left; 99 dust: no trip;
//   2. six fragments banked: the star (the six withdrawn, one bought);
//   3. five stars held, or a day past the event: no trip;
//   4. the Magic Apparition up, Second its only member: Second takes no trip, Fourth does;
//   5. a banked star: First's fight wears it; out of a worker's pool while a fighter lacks one, then the party's thirds' before Third's;
//   6. the star is no piece a need asks (the dust's own rule makes it), and the dust no field source (no table holds it);
//   7. E, `bids.star_dust` {max 50, count 600}: a bid one above another's 40, the count less the dust held; ours taken back when the
//      fragments held cover the stars short, and on the event's last day; never sold to the merchant while stars are short.
// On 7e434e4 none of it holds: no rule, no bid, the star asked by 123's trade.
//   npm run check -- check-star
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { stocksOf } from "../src/plan/planner/consumables";
import { rank } from "../src/plan/planner/decide";
import { eventOf, onlyMembers, spawnOf } from "../src/plan/planner/events";
import { gearPieces } from "../src/plan/planner/gear";
import { bidsOf } from "../src/plan/planner/market";
import { soldKept } from "../src/plan/planner/bank";
import { poolBank } from "../src/plan/planner/stock";
import { sourceFor } from "../src/plan/planner/targets";
import type { MarketOrder, Stage, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/copy-2026-12-22-1056.json", "utf8")) as { world: World }).world;
const withBank = (w: World, add: Record<string, number>): World => ({ ...w, bank: [...w.bank.filter((b) => !(b.code in add)), ...Object.entries(add).filter(([, q]) => q > 0).map(([code, quantity]) => ({ code, quantity }))] });
const who = (w: World, name: string, f: Record<string, unknown>): World => ({ ...w, characters: w.characters.map((c) => (c.name === name ? { ...c, ...f } : c)) });
const base: World = { ...fx, current: {}, blocked: {}, away: undefined, inside: undefined, bankSlots: 500, market: undefined, events: [], raids: undefined, raidPlans: undefined, config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"] };
const last = fx.stages!.at(-1)!;
const staged = (w: World, f: Partial<Stage>): World => ({ ...w, stages: w.stages!.map((s) => (s.name === last.name ? { ...s, bids: {}, offers: {}, party: { ...last.party!, raids: [] }, pieces: [...(last.pieces ?? []), "new_year_star"], ...f } as Stage : s)) });
const L = staged(base, {});
const passed = (w: World): World => ({ ...w, stocks: stocksOf(w) });
const step = (w: World, name: string) => rank(name, passed(w)).step;
const cases: [string, boolean, string][] = [];
const star = (s: ReturnType<typeof step>): string => (s.target.startsWith("star:") ? `${s.target} ×${s.units} ${JSON.stringify(s.withdraw)}` : `none (${s.key})`);

{
  const trips: string[] = [];
  let w = L, frags = 0, ok = true;
  for (const want of [2, 2, 1]) {
    const s = step(w, "Fourth");
    trips.push(star(s));
    ok &&= s.target === "star:star_fragment" && s.units === want && s.withdraw?.star_dust === 100 * want && s.reason?.rule === "star";
    frags += want;
    w = withBank(w, { star_dust: 517 - 100 * frags, star_fragment: frags });
  }
  const after = step(w, "Fourth"), few = step(withBank(L, { star_dust: 99 }), "Fourth");
  cases.push(["1. 517 dust: Fourth's trips for five fragments (2, 2, 1), then none; 99 dust: none", ok && !after.target.startsWith("star:") && !few.target.startsWith("star:"), `${trips.join(" → ")} | then ${star(after)} | 99: ${star(few)}`]);
}
{
  const s = step(withBank(L, { star_dust: 17, star_fragment: 6 }), "Fourth");
  cases.push(["2. six fragments banked: the star", s.target === "star:new_year_star" && s.units === 1 && s.withdraw?.star_fragment === 6 && s.work.kind === "buy" && s.work.currency === "star_fragment", `${star(s)} — ${s.why.slice(0, 220)}`]);
}
{
  const five = step(withBank(L, { new_year_star: 5 }), "Fourth"), late = step({ ...L, now: Date.parse("2027-01-18T12:00:00Z") }, "Fourth");
  cases.push(["3. five stars held, or a day past the event: no trip", !five.target.startsWith("star:") && !late.target.startsWith("star:"), `five: ${star(five)} | 01-18: ${star(late)}`]);
}
{
  const A = { ...staged(base, { achievements: [...(last.achievements ?? []), "magic_harvester"] }), events: [spawnOf(eventOf("magic_apparition")!, base.now)!] };
  const sec = step(A, "Second"), four = step(A, "Fourth");
  cases.push(["4. the Magic Apparition up, Second its only member: no trip for Second, Fourth's", onlyMembers(A).has("Second") && !sec.target.startsWith("star:") && four.target.startsWith("star:"), `${onlyMembers(A).get("Second")} | Second ${star(sec)} | Fourth ${star(four)}`]);
}
{
  const S = withBank(L, { new_year_star: 1, star_dust: 17 });
  const f = step(S, "First"), arts = Object.entries(f.wear ?? {}).filter(([g]) => g.startsWith("artifact")).map(([, c]) => c);
  const pool = (w: World, n: string): number => poolBank(w, n).reduce((t, b) => t + (b.code === "new_year_star" ? b.quantity : 0), 0);
  const held = who(who(S, "First", { artifact2_slot: "new_year_star" }), "Fifth", { artifact2_slot: "new_year_star" });
  cases.push(["5. a banked star: First's fight wears it; a worker's pool lacks it while a fighter does; then the thirds' before Third's",
    f.work.kind === "kill" && arts.includes("new_year_star") && pool(S, "Second") === 0 && pool(S, "First") === 1 && pool(held, "Second") === 1 && pool(held, "Third") === 0,
    `First ${f.key} wears ${arts.join(", ")} | pools: Second ${pool(S, "Second")}, First ${pool(S, "First")}; First and Fifth wearing: Second ${pool(held, "Second")}, Third ${pool(held, "Third")} (thirds ${JSON.stringify(last.party?.third)})`]);
}
{
  const g = gearPieces(withBank(L, { star_dust: 700, star_fragment: 6 }), "");
  cases.push(["6. the star no need's piece, the dust no field source", !g.has("new_year_star") && typeof sourceFor("star_dust") === "string", `asked: ${g.has("new_year_star")} | ${String(sourceFor("star_dust"))}`]);
}
{
  const E = (w: World): World => ({ ...staged(w, { bids: { star_dust: { max: 50, count: 600 } } }), market: fx.market });
  const placed = bidsOf(E(L), "Third").find((b) => b.code === "star_dust");
  const ours: MarketOrder = { id: "ours-dust", code: "star_dust", price: 41, quantity: 81, account: fx.market!.account!, at: base.now } as MarketOrder;
  const mine = (w: World): World => ({ ...w, market: { ...w.market!, buys: [...w.market!.buys!, ours] } });
  const covered = bidsOf(mine(E(withBank(L, { star_dust: 17, star_fragment: 30 }))), "Third").find((b) => b.code === "star_dust");
  const lastDay = bidsOf(mine({ ...E(L), now: Date.parse("2027-01-17T06:00:00Z") }), "Third").find((b) => b.code === "star_dust");
  cases.push(["7. E: a bid at 41 for 81 (600 less the 519 held); taken back when the fragments cover the stars, and on the last day; no merchant sale",
    placed?.act === "place" && placed.price === 41 && placed.units === 81 && covered?.act === "cancel" && lastDay?.act === "cancel" && !!soldKept(L, "star_fragment") && !!soldKept(L, "star_dust") && !soldKept(withBank(L, { new_year_star: 5 }), "star_fragment"),
    `${placed?.act} ${placed?.why} | covered: ${covered?.act} ${covered?.why} | 01-17: ${lastDay?.act} | merchant: ${soldKept(L, "star_fragment")}`]);
}

let failed = 0;
for (const [name, ok, detail] of cases) {
  if (!ok) failed++;
  console.log(`${ok ? "ok  " : "FAIL"} ${name}: ${detail}`);
}
console.log(`check-star: ${cases.length - failed} of ${cases.length} cases ok`);
process.exit(failed ? 1 : 0);
