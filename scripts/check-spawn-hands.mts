// Task 141: a spawn's hands — on the night of 12-30, from the 00:00 snapshot (scripts/fixtures/world-2026-12-30-0000.json) and the
// journal's event records (the spawns' tiles and times, the rows left, who was on which trip):
//   A. a later spawn takes a hero off an earlier spawn's trip where what it brings there is worth more (events.ts worthOf: each row's
//      points × the share of its whole it brings):
//   1. 05:07 — all five on the Corrupted Owlbear's trip, the Magic Apparition up: Second and Fourth are the tree's ("leaves
//      corrupted_owlbear …"), First, Third and Fifth the owlbear's; the owlbear's line says they are the tree's;
//   2. 07:51 — Fifth on the efreet's trip, the second apparition up (the efreet's `alone` potions banked, so the workers are admitted
//      there at 76.75% as Fourth was that night): Fourth is the tree's, not the efreet's (task 142: Second, its three slots worth more
//      at the efreet than a second hand's share at the tree, may stay there);
//  2b. 07:53 — Fourth on the efreet's trip by then (the night's poll after): it leaves the efreet's portal for the tree;
//   3. no ping-pong — 05:20, Second and Fourth on the tree's trip: the owlbear (the earlier spawn) does not take them back;
//  3b. a trip held (its offering queued after 22:00 UTC: Trips.hold) — Second stays at the owlbear; a spawn it left (Trips.left) —
//      Fourth not sent back to the owlbear once its tree trip is over;
//   4. the measure holds a hand where it stands — the owlbear's row weighted ×40: Second and Fourth stay "worth more there".
//   B. a potion-bound spawn's potions go to those who kill most on them (a member's whole time is a claim on the stock):
//   5. 08:42 — First and Fifth on the Red Dragon's trip with the night's takes, Second and Fourth at the tree, 282 Greater Health
//      above the raid's window (as the night's Third saw it): the bank keeps First's and Fifth's next trips, Third gets none (the
//      night: 208 for 9 kills);
//   6. 08:40 — nobody on the trip yet, 707 Greater Health above the raid's window: Fifth (the fewest potions a kill) and then First,
//      each with its next trips kept; nobody after them.
//   C. the Red Dragon's belt between spawns (the 00:00 snapshot, the Sun's kit short: Enhanced Health Splash 66 of 352):
//   7. First and Fifth hunt the eggs for the belt ("the kit's kill: … Egg … for a spawn's belt …"); Third's step is not the belt's
//      (the raid's kit first).
// On the start (23e5dfa) cases 1, 2, 2b, 3b, 4, 5, 6 and 7 fail (1, 2, 2b, 4: "on the trip to …", no measure; 5: Third takes 272 for 13
// kills; 6: no next trips kept; 7: First on its monsters task, Fifth on its bones); 3 holds (nothing took a hand off a trip).
// node --import tsx scripts/check-spawn-hands.mts [debug]
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog, tileAt } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { contentOf, eventOf, eventPlans } from "../src/plan/planner/events";
import { stocksOf } from "../src/plan/planner/consumables";
import { rank } from "../src/plan/planner/decide";
import type { EventPlan } from "../src/plan/planner/events";
import type { World } from "../src/plan/planner/types";
import type { ActiveEvent } from "../src/types/api";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const debug = process.argv[2] === "debug";
const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-30-0000.json", "utf8")) as { world: World }).world;
const spawn = (code: string, created: string, x: number, y: number): ActiveEvent => {
  const ev = eventOf(code)!, c = contentOf(ev)!, tile = tileAt(x, y)!;
  return { name: ev.name, code, map: { ...tile, interactions: { content: { type: c.type, code: c.code }, transition: null } }, previous_map: tile, duration: 60, expiration: new Date(Date.parse(created) + 3600e3).toISOString(), created_at: created } as ActiveEvent;
};
const keyOf = (e: ActiveEvent): string => `${e.code}@${e.created_at}`;
type O = { at: string; events: ActiveEvent[]; pos?: Record<string, [number, number]>; ach?: Record<string, number[]>; bank?: Record<string, number>; weight?: Record<string, number>; bags?: Record<string, Record<string, number>> };
const worldAt = (o: O): World => {
  const achievements = fx.achievements.map((a) => (o.ach?.[a.code] ? { ...a, objectives: a.objectives.map((x, i) => ({ ...x, progress: o.ach![a.code][i] ?? x.progress })) } : a));
  const characters = fx.characters.map((c) => ({ ...c, ...(o.pos?.[c.name] ? { x: o.pos[c.name][0], y: o.pos[c.name][1], layer: "overworld" } : {}), ...(o.bags?.[c.name] ? { inventory: Object.entries(o.bags[c.name]).map(([code, quantity], i) => ({ slot: i + 1, code, quantity })) } : {}) }));
  const want = o.bank ?? {}, bank = fx.bank.filter((b) => !(b.code in want)).concat(Object.entries(want).filter(([, q]) => q > 0).map(([code, quantity]) => ({ code, quantity })));
  return { ...fx, now: Date.parse(o.at), events: o.events, characters, achievements, bank, current: {}, market: undefined, config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on }, weight: { ...fx.config.weight, ...o.weight } } as World["config"] };
};
const names = (p?: EventPlan): string[] => (p?.members ?? []).map((m) => m.name).sort();
const why = (p: EventPlan | undefined, n: string): string => p?.members.find((m) => m.name === n)?.why ?? p?.others.find((o) => o.name === n)?.why ?? "";
const tail = (p?: EventPlan): string => (p ? p.line.slice(p.line.indexOf("members:")) : "none");
const cases: [string, boolean, string][] = [];
const check = (name: string, ok: boolean, detail: string): void => { cases.push([name, ok, detail]); if (debug) console.log(name, ok, detail); };

// ── A: the night's two apparitions ──
const owl = spawn("corrupted_owlbear", "2026-12-30T04:59:32.450Z", 10, 2), app1 = spawn("magic_apparition", "2026-12-30T05:06:12.686Z", -4, 14);
const ALL = ["First", "Second", "Third", "Fourth", "Fifth"];
const atOwl = Object.fromEntries(ALL.map((n) => [n, [10, 2]])) as Record<string, [number, number]>;
{
  const ps = eventPlans([owl, app1], worldAt({ at: "2026-12-30T05:07:13Z", events: [owl, app1], pos: atOwl }), Object.fromEntries(ALL.map((n) => [n, keyOf(owl)])));
  const a = ps.find((p) => p.code === "magic_apparition"), o = ps.find((p) => p.code === "corrupted_owlbear");
  check("1. 05:07 — Second and Fourth the tree's, the other three the owlbear's", names(a).join() === "Fourth,Second" && names(o).join() === "Fifth,First,Third" && /^leaves corrupted_owlbear \(there ≈\d+ kills worth [\d.]+, here worth [\d.]+\)/.test(why(a, "Second")) && /^(leaves for|on the trip to) magic_apparition/.test(why(o, "Fourth")), `tree: ${tail(a)} | owlbear: ${tail(o)}`);
}
{
  const efr = spawn("portal_efreet_sultan", "2026-12-30T07:19:35.691Z", -3, 11), app2 = spawn("magic_apparition", "2026-12-30T07:50:10.364Z", 9, 12);
  const w = worldAt({ at: "2026-12-30T07:51:11Z", events: [efr, app2], pos: { Fifth: [-3, 11], Second: [6, 12], Fourth: [7, 12] }, ach: { closing_the_gate: [500, 500, 401, 500] }, bank: { health_boost_potion: 1000, greater_health_potion: 3000, minor_health_potion: 3000, enhanced_health_potion: 3000 } });
  const ps = eventPlans([efr, app2], w, { Fifth: keyOf(efr) });
  const a = ps.find((p) => p.code === "magic_apparition"), e = ps.find((p) => p.code === "portal_efreet_sultan");
  // task 142: Second's three slots make its efreet kills worth more than a second hand's share at the tree — it stays there (A's measure)
  check("2. 07:51 — Fourth the tree's, not the efreet's", names(a).includes("Fourth") && (names(a).includes("Second") || names(e).includes("Second")) && !names(e).includes("Fourth") && names(e).includes("Fifth") && why(e, "Fourth").startsWith("leaves for magic_apparition"), `tree: ${tail(a)} | efreet: ${tail(e)} | Second at the tree: ${why(a, "Second")}`);
}
{
  const efr = spawn("portal_efreet_sultan", "2026-12-30T07:19:35.691Z", -3, 11), app2 = spawn("magic_apparition", "2026-12-30T07:50:10.364Z", 9, 12);
  const w = worldAt({ at: "2026-12-30T07:53:11Z", events: [efr, app2], pos: { Fifth: [-3, 11], Fourth: [-3, 11], Second: [9, 12] }, ach: { closing_the_gate: [500, 500, 401, 500] }, bank: { health_boost_potion: 1000, greater_health_potion: 3000, minor_health_potion: 3000, enhanced_health_potion: 3000 } });
  const ps = eventPlans([efr, app2], w, { Fifth: keyOf(efr), Fourth: keyOf(efr), Second: keyOf(app2) });
  const a = ps.find((p) => p.code === "magic_apparition"), e = ps.find((p) => p.code === "portal_efreet_sultan");
  check("2b. 07:53 — Fourth leaves the efreet's trip for the tree", names(a).includes("Fourth") && /^leaves portal_efreet_sultan \(there ≈\d+ kills worth [\d.]+, here worth [\d.]+\)/.test(why(a, "Fourth")) && !names(e).includes("Fourth"), `tree: ${tail(a)} | efreet: ${tail(e)}`);
}
{
  const busy = { First: keyOf(owl), Third: keyOf(owl), Fifth: keyOf(owl), Second: keyOf(app1), Fourth: keyOf(app1) };
  const ps = eventPlans([owl, app1], worldAt({ at: "2026-12-30T05:20:00Z", events: [owl, app1], pos: { ...atOwl, Second: [-4, 14], Fourth: [-4, 14] } }), busy);
  const a = ps.find((p) => p.code === "magic_apparition"), o = ps.find((p) => p.code === "corrupted_owlbear");
  check("3. no ping-pong — the owlbear does not take the tree's hands back", names(a).join() === "Fourth,Second" && names(o).join() === "Fifth,First,Third" && why(o, "Second") === "on the trip to magic_apparition", `tree: ${tail(a)} | owlbear: ${tail(o)}`);
}
{
  const ps = eventPlans([owl, app1], worldAt({ at: "2026-12-30T05:07:13Z", events: [owl, app1], pos: atOwl }), Object.fromEntries(ALL.map((n) => [n, keyOf(owl)])), { Second: { hold: true } });
  const a = ps.find((p) => p.code === "magic_apparition"), o = ps.find((p) => p.code === "corrupted_owlbear");
  const back = eventPlans([owl, app1], worldAt({ at: "2026-12-30T05:40:00Z", events: [owl, app1], pos: { ...atOwl, Fourth: [-4, 14] } }), { First: keyOf(owl), Second: keyOf(app1), Third: keyOf(owl), Fifth: keyOf(owl) }, { Fourth: { left: [keyOf(owl)] } });
  const ob = back.find((p) => p.code === "corrupted_owlbear");
  check("3b. a held trip stays; a spawn left is not sent to again", names(a).join() === "Fourth" && names(o).includes("Second") && !names(ob).includes("Fourth") && why(ob, "Fourth") === "it left this spawn for a later one", `tree: ${tail(a)} | owlbear: ${tail(o)} | 05:40 owlbear: ${tail(ob)}`);
}
{
  const ps = eventPlans([owl, app1], worldAt({ at: "2026-12-30T05:07:13Z", events: [owl, app1], pos: atOwl, weight: { corruption_eradicator: 40 } }), Object.fromEntries(ALL.map((n) => [n, keyOf(owl)])));
  const a = ps.find((p) => p.code === "magic_apparition"), o = ps.find((p) => p.code === "corrupted_owlbear");
  check("4. the owlbear's row ×40 — the two stay where they are worth more", !names(a).length && names(o).length === 5 && /^on the trip to corrupted_owlbear \(worth more there: ≈\d+ kills worth [\d.]+; here ≈\d+ gathers worth [\d.]+\)/.test(why(a, "Second")), `tree: ${tail(a)}`);
}

// ── B: the Red Dragon's potions ──
const rd = spawn("small_becomes_great", "2026-12-30T08:39:31.762Z", 7, 5), app2k = "magic_apparition@2026-12-30T07:50:10.364Z";
const KEEP = 276; // the raid's next window's Greater Health on this World (the night's 07:20 and 07:51 lines)
{
  const bags = { First: { fire_res_potion: 33, greater_health_potion: 260, cooked_rat_meat: 26, cooked_salmon: 39 }, Fifth: { fire_res_potion: 40, greater_health_potion: 239, cooked_rat_meat: 80 } };
  const w = worldAt({ at: "2026-12-30T08:42:13Z", events: [rd], pos: { First: [7, 5], Fifth: [7, 5] }, ach: { draconic_harvest: [147, 100, 2] }, bank: { greater_health_potion: KEEP + 282 }, bags });
  const [p] = eventPlans([rd], w, { First: keyOf(rd), Fifth: keyOf(rd), Second: app2k, Fourth: app2k });
  const kept = (n: string): number => Number(/the bank keeps (?:\d+ Fire Res Potion and )?(\d+) Greater Health Potion for its next trips/.exec(why(p, n))?.[1] ?? 0);
  check("5. 08:42 — First's and Fifth's next trips kept, Third none", names(p).join() === "Fifth,First" && kept("First") > 0 && kept("Fifth") > 0 && /^its stacks buy [0-4] kills \(the stock after the whole time of (Fifth and First|First and Fifth): fewer potions a kill\)/.test(why(p, "Third")), tail(p));
}
{
  const w = worldAt({ at: "2026-12-30T08:40:03Z", events: [rd], ach: { draconic_harvest: [147, 100, 2] }, bank: { greater_health_potion: KEEP + 707 } });
  const [p] = eventPlans([rd], w, {});
  const gh = (n: string): number => p.members.find((m) => m.name === n)?.take?.greater_health_potion ?? 0;
  const kept = (n: string): number => Number(/the bank keeps (?:\d+ Fire Res Potion and )?(\d+) Greater Health Potion for its next trips/.exec(why(p, n))?.[1] ?? 0);
  check("6. 08:40 — Fifth then First, each with its next trips kept, nobody after them", p.members.map((m) => m.name).join() === "Fifth,First" && kept("Fifth") > 0 && kept("First") > 0 && gh("First") + kept("First") + gh("Fifth") + kept("Fifth") <= 707 + 1, `${tail(p)} — Fifth ${gh("Fifth")} + ${kept("Fifth")}, First ${gh("First")} + ${kept("First")}`);
}

// ── C: the belt between spawns ──
{
  const w0 = worldAt({ at: "2026-12-30T10:00:00Z", events: [], ach: { draconic_harvest: [159, 100, 14] } }), w = { ...w0, stocks: stocksOf(w0) };
  const steps = Object.fromEntries(["First", "Third", "Fifth"].map((n) => [n, rank(n, w).step]));
  const egg = (n: string): boolean => steps[n]?.target === "src:egg" && /the kit's kill: .*Egg: .* for a spawn's belt: Greater Health Potion ×\d+ for the Red Dragon's next hour/.test(steps[n]?.why ?? "");
  check("7. C — First and Fifth hunt the belt's eggs, Third not on the belt", egg("First") && egg("Fifth") && !/spawn's belt/.test(steps.Third?.why ?? ""), Object.entries(steps).map(([n, st]) => `${n}: ${st?.key} — ${(st?.why ?? "").slice(0, 200)}`).join(" | "));
}

let failed = 0;
for (const [name, ok, detail] of cases) {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok && !debug ? "" : ` — ${detail}`}`);
  if (!ok) failed++;
}
console.log(failed ? `${failed} of ${cases.length} failed` : `all ${cases.length} ok`);
process.exit(failed ? 1 : 0);
