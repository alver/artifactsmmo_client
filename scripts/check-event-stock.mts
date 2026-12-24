// Task 023, settled points 2 (c) and (d), on the recorded case: the bandit camp trip of 06:00 UTC on 11-22.
// scripts/fixtures/world-2026-11-22-0600.json holds the planner's World at the two polls that sent Third (06:00:05) and Second
// (06:02:07), rebuilt from logs/world/2026-11-22.json (00:00 UTC) with the raw log's bank moves and (un)equips, the journal's
// level-ups and step records, Third's bag (96 Minor Health Potion from its running potion step at 06:00; at 06:02 the gear
// its trip's reset had taken off and not banked yet) and the spawn; the journal's two lines beside them (7524933's core on
// the rebuilt Worlds gives the second line word for word, the first with 46 kills for 44).
// (c) one stock: a member's take names every consumable its set's forecast uses, holds no more of one than the stock its
//     take may draw (the bank and its own bag), and the kills its line states are what the take pays for (MARGIN kept).
// (d) no piece booked twice: at the second poll, Third on its trip with its reset still to run — no set names more copies of
//     a piece than the bank and the members hold (the one Tromatising Mask), no take more of a potion than is left.
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS, MARGIN } from "../src/plan/planner/config";
import { eventOf, eventPlans, spawnOf } from "../src/plan/planner/events";
import { foodRoom } from "../src/plan/planner/consumables";
import { item } from "../src/catalog";
import { carriedFood, healingFoods } from "../src/plan/consumables";
import type { Character } from "../src/types/api";
import type { Step } from "../src/plan/planner/types";
import { ownedQtyOf } from "../src/plan/jobgear";
import type { EventPlan } from "../src/plan/planner/events";
import type { World } from "../src/plan/planner/types";

setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas(); // task 087: the cap (the live World's 50s)
const VERBOSE = process.env.AMMO_CHECK_VERBOSE === "1";
const fx = JSON.parse(await readFile("scripts/fixtures/world-2026-11-22-0600.json", "utf8")) as { worlds: World[]; journal: string[] };
const [w1, w2] = fx.worlds;
let failed = 0;
const fail = (what: string): void => { failed++; console.log(`FAIL ${what}`); };
const bankOf = (w: World, c: string): number => w.bank.reduce((t, b) => t + (b.code === c ? b.quantity : 0), 0);
const heldOf = (w: World, name: string): Map<string, number> => ownedQtyOf(w.characters.find((c) => c.name === name)!, []);

/** (c) for every member chosen at this poll (on the trip already: its take is the trip's). */
function oneStock(p: EventPlan, w: World, when: string): void {
  for (const m of p.members) {
    if (!m.perKill) continue;
    for (const [c, u] of Object.entries(m.perKill)) {
      const q = m.take?.[c] ?? 0;
      if (u > 0 && !q) fail(`${when}: ${m.name}'s set drinks ${u.toFixed(1)} ${c} a kill, its take has none (${JSON.stringify(m.take)})`);
      const stock = bankOf(w, c) + (heldOf(w, m.name).get(c) ?? 0);
      if (q > stock) fail(`${when}: ${m.name}'s take of ${c} is ${q}, the bank and its bag hold ${stock}`);
      const pays = Math.floor(q / (u * MARGIN) + 1e-9);
      if ((m.actions ?? 0) > pays + 1e-9) fail(`${when}: ${m.name} is counted for ${(m.actions ?? 0).toFixed(1)} kills, its ${q} ${c} pay for ${pays}`);
    }
  }
}

const p1 = eventPlans(w1.events, w1, {})[0];
if (VERBOSE) console.log(`06:00:05 — ${p1.line}\n  journal: ${fx.journal[0]}`);
const third = p1.members.find((m) => m.name === "Third");
if (!third) fail(`06:00:05: Third is no member — ${p1.line}`);
oneStock(p1, w1, "06:00:05");

// 06:02:07: Third on the trip, its reset still to run (it withdrew its set and its take at 06:02:30)
const p2 = eventPlans(w2.events, w2, { Third: p1.key }, { Third: { wear: third?.set, take: third?.take, reset: true } })[0];
if (VERBOSE) console.log(`06:02:07 — ${p2.line}\n  journal: ${fx.journal[1]}`);
const sets = [third?.set ?? {}, ...p2.members.filter((m) => m.name !== "Third").map((m) => m.set ?? {})];
const names = ["Third", ...p2.members.filter((m) => m.name !== "Third").map((m) => m.name)];
const want = new Map<string, number>();
for (const s of sets) for (const c of Object.values(s)) want.set(c, (want.get(c) ?? 0) + 1);
for (const [c, n] of want) {
  const have = bankOf(w2, c) + names.reduce((t, name) => t + (heldOf(w2, name).get(c) ?? 0), 0);
  if (n > have) fail(`06:02:07: ${n} sets name ${c}, the bank and the members hold ${have}`);
}
const takes = [third?.take ?? {}, ...p2.members.filter((m) => m.name !== "Third").map((m) => m.take ?? {})];
for (const c of new Set(takes.flatMap((t) => Object.keys(t)))) {
  const n = takes.reduce((t, x) => t + (x[c] ?? 0), 0), have = bankOf(w2, c) + names.reduce((t, name) => t + (heldOf(w2, name).get(c) ?? 0), 0);
  if (n > have) fail(`06:02:07: the takes hold ${n} ${c}, the bank and the members ${have}`);
}
oneStock({ ...p2, members: p2.members.filter((m) => m.name !== "Third") }, w2, "06:02:07");
const onTrip = p2.members.find((m) => m.name === "Third");
if (!/on the trip, ≈\d+ kills left/.test(onTrip?.why ?? "")) fail(`06:02:07: Third is not counted on its trip — ${p2.line}`);
else if (third?.take && (onTrip?.actions ?? 0) > (third.actions ?? 0) + 1e-9) fail(`06:02:07: Third on its trip is counted for ${onTrip?.actions}, its take paid for ${third.actions}`);

// ── task 087 (B): a member's food at the Corrupted Ogre's spawn, on the live World of 12-05 11:19 UTC
// (scripts/fixtures/world-2026-12-05-1119.json; First and Fifth at 50, their ogre fight loses 213 HP of 1,255):
//   B1. 16 Cooked Wolf Meat, 7 Cooked Beef, 2 Cheese and 200 Cooked Bass banked — the 50s take every food, the best heal first, the
//       bag's room after the drops of its kills at most (task 129; half a bag before): task 090, a fight on the HP in hand eats any food as its deficit grows — the bass (300) first, though a fight
//       loses 213 (on 089 none: a fight never covered it);
//   B2. no weapon in the pool (a fight loses 377 HP), 200 Cooked Bass banked, First's step underneath reserving 100 — First's take
//       is bass, up to its bag's room (its own step's reservation is its own);
//   B3. no food banked — both 50s still go; First rests, Fifth takes the 60 Cooked Bass of its own bag (task 090: any food);
//   B4. the executor eats the best food in hand a deficit covers (plan/consumables.ts carriedFood): 213 → wolf meat, 377 → bass.
const live = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-05-1119.json", "utf8")) as { world: World }).world;
const FOODS = new Set(healingFoods(live.characters[0]).map((f) => f.it.code));
const liveOf = (food: Record<string, number>, o: { noWeapon?: boolean; current?: World["current"] } = {}): World => {
  const weapon = (c: string): boolean => item(c)?.type === "weapon";
  const bank = live.bank.filter((b) => !FOODS.has(b.code) && !(o.noWeapon && weapon(b.code))).concat(Object.entries(food).map(([code, quantity]) => ({ code, quantity })));
  const characters = o.noWeapon ? live.characters.map((c) => (weapon(c.weapon_slot) ? { ...c, weapon_slot: "" } : c)) : live.characters;
  return { ...live, bank, characters, current: o.current ?? {}, market: undefined, events: [], config: { ...DEFAULTS, ...live.config, on: { ...DEFAULTS.on, ...live.config.on } } as World["config"] };
};
const ogre = (w: World): EventPlan => { const e = spawnOf(eventOf("corrupted_ogre")!, w.now)!; return eventPlans([e], { ...w, events: [e] }, {})[0]; };
const foodsOf = (m: EventPlan["members"][number]): [string, number][] => Object.entries(m.take ?? {}).filter(([c]) => FOODS.has(c));
const FIFTIES = ["First", "Fifth"];
const room = (m: EventPlan["members"][number]): number => foodRoom(live.characters.find((c) => c.name === m.name)!.inventory_max_items, "corrupted_ogre", m.actions ?? 0);
{
  const p = ogre(liveOf({ cooked_wolf_meat: 16, cooked_beef: 7, cheese: 2, cooked_bass: 200 })), taken = new Map<string, number>(), fifties = p.members.filter((m) => FIFTIES.includes(m.name));
  for (const m of fifties) for (const [c, q] of foodsOf(m)) taken.set(c, (taken.get(c) ?? 0) + q);
  const ok = (taken.get("cooked_bass") ?? 0) > 0 && fifties.every((m) => foodsOf(m)[0]?.[0] === "cooked_bass")
    && fifties.every((m) => foodsOf(m).reduce((t, [, q]) => t + q, 0) <= room(m) && foodsOf(m).every(([c], i, a) => !i || (item(a[i - 1][0])?.effects?.find((e) => e.code === "heal")?.value ?? 0) >= (item(c)?.effects?.find((e) => e.code === "heal")?.value ?? 0)));
  if (!ok) fail(`B1: the 50s take every food, the best heal first (the bass), the bag's room at most — ${p.line.slice(p.line.indexOf("members:"))}`);
  else if (VERBOSE) console.log(`B1 — ${p.line.slice(p.line.indexOf("members:"), p.line.indexOf("members:") + 220)}`);
}
{
  const STEP = { key: "src:wolf_bone@First#1", target: "src:wolf_bone", character: "First", as: "supply", work: { kind: "kill", monster: "wolf" }, units: 100, hours: 1, score: 0, why: "", withdraw: { cooked_bass: 100 } } as unknown as Step;
  const p = ogre(liveOf({ cooked_bass: 200 }, { noWeapon: true, current: { First: STEP } })), first = p.members.find((m) => m.name === "First");
  const bass = first?.take?.cooked_bass ?? 0;
  if (!(first && bass > 0 && bass <= room(first) && /Cooked Bass/.test(first.why ?? ""))) fail(`B2: First's take is bass up to its bag's room (${first && room(first)}) — ${p.line.slice(p.line.indexOf("members:"))}`);
  else if (VERBOSE) console.log(`B2 — ${p.line.slice(p.line.indexOf("members:"), p.line.indexOf("members:") + 220)}`);
}
{
  const p = ogre(liveOf({}));
  const own = (n: string): number => live.characters.find((c) => c.name === n)!.inventory.reduce((t, s) => t + (s.code === "cooked_bass" ? s.quantity : 0), 0);
  const ok = FIFTIES.every((n) => p.members.some((m) => m.name === n)) && p.members.filter((m) => FIFTIES.includes(m.name)).every((m) => foodsOf(m).every(([c, q]) => c === "cooked_bass" && q <= own(m.name)))
    && !foodsOf(p.members.find((m) => m.name === "First")!).length && (p.members.find((m) => m.name === "Fifth")?.take?.cooked_bass ?? 0) > 0;
  if (!ok) fail(`B3: no food banked — both go, First rests, Fifth takes its own bag's bass: ${p.line.slice(p.line.indexOf("members:"))}`);
}
{
  const ch = { ...live.characters[0], inventory: [{ slot: 1, code: "cooked_bass", quantity: 10 }, { slot: 2, code: "cooked_wolf_meat", quantity: 10 }] } as Character;
  const at = (d: number): string => carriedFood(ch, undefined, d)?.code ?? "none";
  if (at(213) !== "cooked_wolf_meat" || at(377) !== "cooked_bass" || at(100) !== "none") fail(`B4: the executor's food a deficit covers: 213 → ${at(213)}, 377 → ${at(377)}, 100 → ${at(100)}`);
}

console.log(`06:00:05 — ${p1.members.map((m) => `${m.name} (${m.why})`).join(", ")}`);
console.log(`06:02:07 — ${p2.members.map((m) => `${m.name} (${m.why})`).join(", ")}; not: ${p2.others.map((o) => `${o.name} — ${o.why}`).join(", ")}`);
console.log(failed ? `FAILED (${failed})` : "OK");
process.exit(failed ? 1 : 0);
