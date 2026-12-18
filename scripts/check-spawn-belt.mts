// Task 112 (B): a spawn's belt stocked for a listed count — on the live copy of 12-14 21:10 UTC (scripts/fixtures/world-2026-12-14-2110.json:
// First and Fifth 50, Third the alchemist at 50, no Minor or Enhanced Health Potion banked, 130 Health Boost), a scratch stage listing
// closing_the_gate and welcome_to_hell with 111 F's `alone` (the efreet's Enhanced Health, Health Boost and Minor Health):
//   1. the need: the efreet's belt — the `alone` potions of First's and Fifth's sets as solved with them held, its want the next hour of
//      both (First ~41, Fifth ~46 kills) and the count's whole; the line "a spawn's belt: Minor Health Potion ×N for the Efreet Sultan's
//      next hour (First 41, Fifth 46 kills) — M held";
//   2. its size by hours: that hour held, the want is an hour more; the count's whole held, no need (never past the count);
//   3. the brew and its leaves: Third brews it ("worker, a spawn's belt: …"); its leaves the workers' and a capped fighter's (the kit's);
//   4. after the raid's window and a day of the farm's potions: a raid kit's potion short, or the farm's day short — the belt waits;
//   5. the efreet's spawn after it (an hour's belt banked): First and Fifth go, each with its take — the kills a spawn;
//   6. unlisted (the stage as it stands): nothing laid up for the efreet.
// Task 119: the Goblin Priestess's bubble read as the game plays it (from her own first turn) lifts her farm: on this copy its day of
// Small Health Potion (1,127, 12 held) is short and the belt waits for it (case 4's rule) — Fourth's bag holds the farm's day.
// On f0d441b (111): 1, 2, 4 fail (an hour's stock of brewedPlan's potions: Health Boost and Health Potion, opened under half).
//   node --import tsx scripts/check-spawn-belt.mts
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { eventStockParents, eventStocks } from "../src/plan/planner/consumables";
import { rank } from "../src/plan/planner/decide";
import { eventMembers, eventOf, spawnOf } from "../src/plan/planner/events";
import { farmPotions } from "../src/plan/planner/party";
import { stageOf } from "../src/plan/planner/stage";
import type { World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-14-2110.json", "utf8")) as { world: World }).world;
const base: World = { ...fx, current: {}, away: undefined, inside: undefined, market: undefined, config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"] };
const st = stageOf(base)!;
const ALONE = { sea_marauder: ["greater_health_potion"], efreet_sultan: ["enhanced_health_potion", "health_boost_potion", "minor_health_potion"], grimlet: ["enhanced_health_potion", "health_boost_potion"] };
const W0: World = { ...base, stages: base.stages!.map((s) => (s.name === st.name ? { ...s, achievements: [...(s.achievements ?? []), "closing_the_gate", "welcome_to_hell"], alone: ALONE } : s)) };
const withBank = (w: World, add: Record<string, number>): World => ({ ...w, bank: [...w.bank.filter((b) => !(b.code in add)), ...Object.entries(add).filter(([, q]) => q > 0).map(([code, quantity]) => ({ code, quantity }))] });
// the farm's day held in Fourth's bag (twice over: the want moves with what is held), out of the efreet's solves of the bank
const W: World = { ...W0, characters: W0.characters.map((c) => (c.name === "Fourth" ? { ...c, inventory: [...c.inventory, ...farmPotions(W0).map((k, i) => ({ slot: 900 + i, code: k.code, quantity: 2 * k.want }))] } : c)) };
const belt = (w: World) => eventStocks(w).filter((s) => s.monster === "efreet_sultan");
const label = (w: World, code: string): string => eventStockParents(w, "Third").find((p) => p.key === `stock:${code}`)?.label ?? "";
const cases: [string, boolean, string][] = [];

const b0 = belt(W), minor = b0.find((s) => s.code === "minor_health_potion");
{
  const l = label(W, "minor_health_potion");
  const hour = minor?.belt?.hour ?? {};
  cases.push(["1. the need: the efreet's belt — its alone potions, the next hour of First and Fifth, the count's whole",
    !!minor && b0.every((s) => !!s.belt && ["enhanced_health_potion", "health_boost_potion", "minor_health_potion"].includes(s.code)) && Math.abs((hour.First ?? 0) - 40) < 5 && Math.abs((hour.Fifth ?? 0) - 46) < 5
      && minor.want < minor.belt!.count && /^a spawn's belt: Minor Health Potion ×\d+ for the Efreet Sultan's next hour \(First \d+, Fifth \d+ kills\) — 0 held; for /.test(l),
    `${b0.map((s) => `${s.code} want ${s.want} of ${s.belt?.count}`).join(", ")} | ${l.slice(0, 260)}`]);
}
{
  // the bank's units the raid's next window keeps (aloneKept) are none of the belt's: banked on top
  const keep = (code: string): number => W.bank.reduce((t, b) => t + (b.code === code ? b.quantity : 0), 0) - (b0.find((x) => x.code === code)?.held.bank ?? 0);
  const h1 = withBank(W, Object.fromEntries(b0.map((s) => [s.code, s.want + keep(s.code)]))), b1 = belt(h1);
  const two = b1.every((s) => { const s0 = b0.find((x) => x.code === s.code)!; return s.want === Math.min(s0.belt!.count, s0.want + s0.belt!.per); });
  // task 119: each code at its largest belt's count — the grimlet's Health Boost (1,160) stands above the efreet's (744) once the farm's day is held
  const most = (code: string): number => Math.max(...eventStocks(W).filter((x) => x.code === code && x.belt).map((x) => x.belt!.count));
  const full = withBank(W, Object.fromEntries(b0.map((s) => [s.code, most(s.code) + keep(s.code)]))), bf = belt(full);
  cases.push(["2. its size by hours: the next hour held → an hour more; the count held → no need", two && eventStockParents(full, "Third").every((p) => !b0.some((s) => p.key === `stock:${s.code}`)) && bf.every((s) => s.want === s.belt!.count),
    `held an hour: ${b1.map((s) => `${s.code} ${s.want}`).join(", ")}; held the count: ${bf.map((s) => `${s.code} want ${s.want}, held ${s.held.bank}`).join(", ")} — ${label(full, "minor_health_potion") || "no need"}`]);
}
{
  const s = rank("Third", W).step;
  const boosted = withBank(W, { health_boost_potion: 2_000 }), s2 = rank("Third", boosted).step;
  const leaves = ["First", "Fifth", "Second", "Fourth"].map((n) => [n, rank(n, withBank(boosted, { nettle_leaf: 0, algae: 0, sap: 0 })).step] as const).filter(([, x]) => /belt|stock:/.test(`${x?.why} ${x?.parent}`));
  cases.push(["3. the brew is Third's, its leaves the fleet's", /^worker, a spawn's belt: /.test(s?.why ?? "") && /^worker, a spawn's belt: /.test(s2?.why ?? "") && leaves.length > 0,
    `Third: ${s?.why?.slice(0, 160)} | then: ${s2?.why?.slice(0, 160)} | leaves: ${leaves.map(([n, x]) => `${n} ${x?.key} (${x?.reason?.rule})`).join("; ")}`]);
}
{
  const raid = { ...W, raids: W.raids, bank: W.bank.map((b) => (b.code === "health_splash_potion" ? { ...b, quantity: 10 } : b)) };
  const r = eventStockParents(raid, "Third").filter((p) => /belt/.test(p.label));
  cases.push(["4. after the raid's window: a raid kit's potion short → the belt waits", !r.length && eventStockParents(W, "Third").some((p) => /belt/.test(p.label)), `with 10 Health Splash banked: ${r.length} belt needs; on the copy: ${eventStockParents(W, "Third").filter((p) => /belt/.test(p.label)).length}`]);
}
{
  const banked = withBank(W, Object.fromEntries(b0.map((s) => [s.code, s.want])));
  const e = spawnOf(eventOf("portal_efreet_sultan")!, banked.now)!, p = eventMembers(e, { ...banked, events: [...banked.events, e] });
  const fighters = p.members.filter((m) => ["First", "Fifth"].includes(m.name));
  cases.push(["5. the efreet's spawn after it: First and Fifth go with the belt", fighters.length === 2 && fighters.every((m) => Object.keys(m.take ?? {}).some((c) => ["minor_health_potion", "enhanced_health_potion"].includes(c))),
    `${p.members.map((m) => `${m.name}: ${m.why}`).join(" | ").slice(0, 700)} — ${Math.round(p.members.reduce((t, m) => t + (m.actions ?? 0), 0))} kills this spawn`]);
}
{
  const s = eventStocks(base).filter((x) => x.monster === "efreet_sultan");
  cases.push(["6. unlisted: nothing laid up for the efreet", !s.length && !eventStockParents(base, "Third").some((p) => /Efreet/.test(p.label)), `${s.length} stocks; the stage's own: ${eventStocks(base).map((x) => `${x.monster} ${x.code} ${x.want}`).join(", ") || "none"}`]);
}

let failed = 0;
for (const [name, ok, detail] of cases) {
  if (!ok) failed++;
  console.log(`${ok ? "ok  " : "FAIL"} ${name}: ${detail}`);
}
console.log(`check-spawn-belt: ${cases.length - failed} of ${cases.length} cases ok`);
process.exit(failed ? 1 : 0);
