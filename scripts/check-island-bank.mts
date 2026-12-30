// Task 095 (E2, E3): an event behind a fare has members; the island's bank is a bank once secure_the_island is done — on the live
// World of 12-08 15:07 UTC (scripts/fixtures/world-2026-12-08-1507.json: First and Fifth 50, 35,269 gold; Greater Health 758
// banked, the party's by the stage's `potions`; Minor Health 3), nothing running, the clock at 12-09 07:00 UTC (no raid near).
// E2 — a spawn of attacking_the_island at (−4, 17), behind the boat (1,000 gold each way):
//   1. secure_the_island not listed: "nobody needs it", as on the start's commit;
//   2. listed, the copy as it is: nobody of ours wins the Sea Marauder (0% on the gear and on what we brew) — "does not fit … ∞
//      spawns", and the fight's line says what it waits for, never silent;
//   3. listed, the Greater Health not the party's (a scratch `potions`) and the Minor Health banked: the demand fits, Fifth and
//      First are the members by the paid way, each trip's take holds the fare (gold 2,000) and its line says "; the fare 2,000";
//      the trip compiles with the fares in the fight item's take; a spawn's stock is asked for it as for any event's monster;
//   4. the bank's gold under the fare: no member, "the fare 2,000: the gold budget (1,000) does not cover it"; the day's gold
//      reached: "the fare 2,000: the day's gold: … spent";
//   5. the day's gold leaving one fare: one member, the other refused after it;
//   6. the forward model's share of such a spawn carries its fares (events.ts sharesOf, eventStep's toll).
// E3 — the four master_ listed (a scratch stage), Second at the palms and Fourth at the Adamantite, 1,000 gold in each pocket:
//   7. secure_the_island not done: Fourth's Adamantite bag is the round trip's (toll 2,000), as on the start's commit, and the
//      island's bank is nobody's;
//   8. done: the bank at (−2, 19) is open to who stands on the island (reach.ts stayOf) — Fourth's Adamantite step carries no toll
//      and no gold, its hours less the boat, and the achievement's hours fall;
//   9. done, from the mainland: the step withdraws both fares (the way in and the way back its pocket keeps), once;
//  10. done, a mainland step from the island (Second's piece or tidy): no toll on it — it sails home on the pocket's fare, the
//      walk back in its hours, the fare held counted in the day's gold (World.wayHeld);
//  11. done, the masters off the list: the fallback from the island is the island's node, no fare; from the mainland it stays
//      on the mainland (096 B);
//  12. the forward model: a tolled island step with the bank open leaves the character on the island, the way back's fare in its
//      pocket, the day's sum up by the way in alone; its next island step pays nothing.
// On bab16f3 cases 3–6, 8, 11 and 12 fail (D:/Temp/ammo-095/red-check-island-bank.txt).
// Task 108 (E), on the live copy of 12-14 09:41 UTC (scripts/fixtures/world-2026-12-14-0941.json: 593 Greater Health banked, the
// stage's `alone` for the Sea Marauder, 32 of secure_the_island's 50 kills left), an Attacking The Island spawn of an hour:
//  13. its first trips (First, Fifth: their stacks buy ≈8 kills each); 22 min in (task 110 A.4: the demand less their kills), both back because their stacks ended
//      (`again:<key>:1`): each goes again, "its second trip: ≈N kills in M min with …"; the two trips pay the 32 kills, and the
//      Greater Health left stays above what the raid's next window keeps;
//  14. a trip ended otherwise (a loss, removed: `done:<key>`) — not sent again, "its trip to this spawn ended early";
//  15. a trip running (`busy` its key, its reset still to run) — no second take: "on the trip, ≈N kills left" on its own take;
//  16. the day's gold short of the fare — no second trip, the line names the day's gold;
//  17. the forward model: a member's kills a spawn count its second trip (events.ts sharesOf), more than one stack's.
// Task 136 (B): First's and Fifth's bags at 30 in 13–17 — a take past a slot's stack rides in the bag, and a bag of 233 carries the 32
// kills on the first trips (First 257, Fifth 186 Greater Health): no second trip to test.
// Task 141 (B): 3 banks 600 Minor Health — Fifth's next trip is a claim on the stock before First (fewer potions a kill), and 300 left
// First "its stacks buy 3 kills"; the case's subject is the paid way of both.
// On 92cd44b cases 13, 16 and 17 fail (D:/Temp/ammo-108/red-island-bank.txt). npm run check -- check-island-bank
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { catalog, loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { rank } from "../src/plan/planner/decide";
import * as E from "../src/plan/planner/events";
import * as F from "../src/plan/planner/forward";
import * as C from "../src/plan/planner/consumables";
import * as R from "../src/plan/planner/reach";
import * as P from "../src/plan/planner/party";
import type { ActiveEvent, Character } from "../src/types/api";
import type { Stage, Step, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-08-1507.json", "utf8")) as { world: World }).world;
const NOW = Date.parse("2026-12-09T07:00:00Z"), ISLE = "attacking_the_island", ACH = "secure_the_island";
const MASTERS = ["master_miner", "master_lumberjack", "master_fisherman", "master_alchemist"];
type At = { x: number; y: number; layer: string; gold?: number };
type O = { list?: string[]; done?: boolean; gold?: number; spent?: number; goldDay?: number; nogh?: boolean; bank?: Record<string, number>; at?: Record<string, At>; spawn?: boolean };
/** The isle's spawn, built by hand (the start's commit has no spawnOf for a tile no free route reaches). */
const spawn = (now: number): ActiveEvent => {
  const ev = catalog().events.get(ISLE)!, m = ev.maps[0];
  return { name: ev.name, code: ISLE, map: { map_id: 0, name: ev.name, skin: "", x: m.x, y: m.y, layer: m.layer, access: { type: "standard", conditions: [] }, interactions: { content: ev.content, transition: null } }, previous_map: { x: m.x, y: m.y, layer: m.layer, interactions: { content: null, transition: null } }, duration: ev.duration, expiration: new Date(now + 55 * 60_000).toISOString(), created_at: new Date(now - 5 * 60_000).toISOString() } as unknown as ActiveEvent;
};
const worldOf = (o: O = {}): World => {
  const bank = fx.bank.filter((b) => !(b.code in (o.bank ?? {})));
  for (const [code, quantity] of Object.entries(o.bank ?? {})) if (quantity > 0) bank.push({ code, quantity });
  const characters = fx.characters.map((c) => { const a = o.at?.[c.name]; return a ? ({ ...c, x: a.x, y: a.y, layer: a.layer, ...(a.gold != null ? { gold: a.gold } : {}) } as Character) : c; });
  const achievements = fx.achievements.map((a) => (o.done && a.code === ACH ? { ...a, completed_at: new Date(NOW).toISOString(), objectives: a.objectives.map((x) => ({ ...x, progress: x.total })) } : a));
  let w: World = { ...fx, now: NOW, characters, bank, achievements, bankGold: o.gold ?? fx.bankGold, current: {}, blocked: {}, events: o.spawn ? [spawn(NOW)] : [], stocks: undefined, bankSlots: 180,
    spentDay: o.goldDay ? { day: new Date(NOW).toISOString().slice(0, 10), gold: o.spent ?? 0 } : undefined,
    ...(o.nogh ? { potions: (fx.potions ?? []).filter((c) => c !== "greater_health_potion") } : {}),
    stages: fx.stages!.map((s): Stage => (s.name.startsWith("5") && o.list ? { ...s, achievements: [...(s.achievements ?? []), ...o.list] } : s)), config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on }, goldDay: o.goldDay ?? 0 } as World["config"] };
  for (let i = 0; i < 2; i++) w = { ...w, stocks: C.stocksOf(w) };
  return w;
};
const plan = (w: World) => E.eventMembers(w.events.find((e) => e.code === ISLE)!, w);
const tail = (line: string): string => line.slice(line.indexOf(" — ") + 3, line.indexOf(" — ") + 420);
const cases: [string, boolean, string][] = [];
const ev = catalog().events.get(ISLE)!;

// ── E2 ──
{
  const p = plan(worldOf({ spawn: true }));
  cases.push(["1. E2: not listed — nobody needs it", !p.members.length && p.line.includes("nobody needs it: no open objective"), tail(p.line)]);
}
{
  const w = worldOf({ spawn: true, list: [ACH] }), p = plan(w), waits = C.eventWaits(w).find((x) => x.event === ISLE);
  const ps = ["First", "Fifth"].map((n) => R.fightRec(w.characters.find((c) => c.name === n)!, w, "sea_marauder")?.p ?? 0);
  cases.push(["2. E2: listed, the copy as it is — nobody of ours wins: it does not fit, and the fight's line says what it waits for", !p.members.length && /does not fit: 50 Sea Marauder kills/.test(p.line) && ps.every((x) => x < 0.75) && /the Sea Marauder waits for: /.test(waits?.line ?? ""),
    `${tail(p.line)}\n     First ${Math.round(ps[0] * 100)}%, Fifth ${Math.round(ps[1] * 100)}% — ${waits?.line ?? "no line"}`]);
}
const WIN: O = { spawn: true, list: [ACH], nogh: true, bank: { minor_health_potion: 300 }, goldDay: 20000 };
{
  const w = worldOf({ ...WIN, bank: { minor_health_potion: 600 } }), p = plan(w), d = E.eventDemand(ev, w); // task 141 (B): a stock that pays Fifth's next trip and First's first
  const poss = (E.possibleMembers as (e: typeof ev, w: World, fare?: boolean) => { name: string }[])(ev, w, true).map((m) => m.name);
  const mem = p.members.map((m) => m.name).sort(), fares = p.members.map((m) => m.take?.gold ?? 0);
  const f5 = p.members.find((m) => m.name === "Fifth"), items = f5 ? E.tripOf(p.content, undefined, f5.take, f5.set) : [];
  const fight = items.find((it) => it.kind === "fight") as { take?: Record<string, number> } | undefined;
  const stock = C.eventStocks(w).filter((s) => s.event === ISLE).map((s) => `${s.code} ${s.held.bank} of ${s.want}`);
  cases.push(["3. E2: listed and won (the Greater Health free, the Minor Health banked) — Fifth and First by the paid way, the fare in the take and the line", d.items.some((i) => i.key.startsWith("ach:") && i.fits) && JSON.stringify(mem) === JSON.stringify(["Fifth", "First"]) && fares.every((g) => g === 2000) && p.members.every((m) => m.why.endsWith("; the fare 2,000"))
    && ["First", "Fifth"].every((n) => poss.includes(n)) && fight?.take?.gold === 2000 && stock.length > 0,
    `${tail(p.line)}\n     the fight item's take ${JSON.stringify(fight?.take)} · stock: ${stock.join(", ") || "none"} · can ever be members: ${poss.join(", ")}`]);
}
{
  const low = plan(worldOf({ ...WIN, goldDay: 0, gold: 6000 })), day = plan(worldOf({ ...WIN, spent: 19000 }));
  const why = (p: ReturnType<typeof plan>): string => p.others.find((o) => o.name === "First")?.why ?? "";
  cases.push(["4. E2: the gold under the fare — none, and the line says so; the day's gold reached — the same, naming the day", !low.members.length && /^the fare 2,000: the gold budget \(1,000\) does not cover it/.test(why(low)) && !day.members.length && /^the fare 2,000: the day's gold: [\d,]+ of 20,000 spent/.test(why(day)),
    `6,000 banked: First — ${why(low)}\n     19,000 of the day's 20,000 spent: First — ${why(day)}`]);
}
{
  const p = plan(worldOf({ ...WIN, spent: 17000 })), no = p.others.find((o) => /after the members before it/.test(o.why));
  cases.push(["5. E2: the day's gold leaves one fare — one member, the other refused after it", p.members.length === 1 && p.members[0].take?.gold === 2000 && !!no && ["First", "Fifth"].includes(no.name),
    `members: ${p.members.map((m) => m.name).join(", ")} · ${no?.name} — ${no?.why}`]);
}
{
  const w = worldOf({ ...WIN, spawn: false }), sh = E.sharesOf("Fifth", w).find((s) => s.code === ISLE) as ({ fare?: number; sec: number; actions: number } | undefined);
  const st = sh && E.stretch(1, [sh as never]).events[0] as { actions: number; perKill?: Record<string, number>; fare?: number } | undefined;
  const step = st && (E.eventStep as (n: string, c: string, a: number, pk?: Record<string, number>, fare?: number) => Step | undefined)("Fifth", ISLE, st.actions, st.perKill, st.fare);
  cases.push(["6. E2: the forward model's share of the spawn carries its fares", !!sh?.fare && sh.fare > 0 && (step?.toll?.gold ?? 0) > 0,
    sh ? `a second of the spawn's work is ${sh.fare?.toFixed(2)} gold of fares; an hour's step under it attends ${st?.actions.toFixed(2)} kills, toll ${Math.round(step?.toll?.gold ?? 0)}` : "no share"]);
}

// ── E3 ──
const PALMS: At = { x: -3, y: 20, layer: "overworld", gold: 1000 }, ROCKS: At = { x: -5, y: 18, layer: "underground", gold: 1000 }, HOME: At = { x: 4, y: 1, layer: "overworld", gold: 0 };
const ON = { Second: PALMS, Fourth: ROCKS };
const said = (s: Step): string => `${s.character} [${s.reason?.rule}] ${s.target} ${s.hours.toFixed(2)} h, toll ${s.toll?.gold ?? 0}, gold ${s.withdraw?.gold ?? 0} — ${s.why.slice(0, 130)}`;
const stay = (w: World, n: string): { bank: { x: number; y: number } } | undefined => (R as { stayOf?: (w: World, n: string) => { bank: { x: number; y: number } } | undefined }).stayOf?.(w, n);
{
  const w = worldOf({ list: MASTERS, at: ON }), s = rank("Fourth", w).step;
  cases.push(["7. E3: not done — Fourth's Adamantite bag is the round trip's 2,000, the island's bank nobody's", s.target === "ach:master_miner:0" && s.toll?.gold === 2000 && s.withdraw?.gold === 2000 && !stay(w, "Fourth"), said(s)]);
}
{
  const w = worldOf({ list: MASTERS, at: ON, done: true }), w0 = worldOf({ list: MASTERS, at: ON }), s = rank("Fourth", w).step, s0 = rank("Fourth", w0).step, b = stay(w, "Fourth")?.bank;
  const hrs = (x: Step): number => Number(/in ~(\d+) h/.exec(x.why)?.[1] ?? NaN);
  cases.push(["8. E3: done — Fourth's Adamantite step carries no toll and no gold, its bank (−2, 19); the achievement's hours fall", s.target === "ach:master_miner:0" && !s.toll && !s.withdraw?.gold && b?.x === -2 && b.y === 19 && !/round trip/.test(s.why) && hrs(s) < hrs(s0) / 2,
    `${said(s)}\n     its bank (${b?.x}, ${b?.y}); Master Miner in ~${hrs(s)} h against ~${hrs(s0)} h with the bank closed`]);
}
{
  const w = worldOf({ list: MASTERS, at: { Second: HOME, Fourth: HOME }, done: true }), s = rank("Fourth", w).step;
  cases.push(["9. E3: done, from the mainland — the step withdraws both fares, the way back's for the pocket", s.target === "ach:master_miner:0" && s.toll?.gold === 2000 && s.withdraw?.gold === 2000, said(s)]);
}
{
  const w = worldOf({ list: MASTERS, at: ON, done: true, bank: { cyclops_eye: 40, dead_wood_plank: 80, lizard_skin: 300 } }), r = rank("Second", w), s = r.step, held = R.homed(w).wayHeld?.Second;
  const main = !!s.place && R.travel({ x: 4, y: 1, layer: "overworld" }, s.place) != null;
  cases.push(["10. E3: done, a mainland step from the island — no toll on it, the pocket's fare held and counted", main && !s.toll && !s.withdraw?.gold && held === 1000, `${said(s)}\n     the way back held: ${held}`]);
}
{
  const isle = rank("Fourth", worldOf({ at: ON, done: true })).step, home = rank("Fourth", worldOf({ at: { Second: HOME, Fourth: HOME }, done: true })).step;
  const onIsle = (s: Step): boolean => !!s.place && R.travel({ x: 4, y: 1, layer: "overworld" }, s.place) == null;
  // task 107 (B): from the mainland its free hours fight (rule lone) where its fallback stood; from the island no fight behind the fare
  cases.push(["11. E3: done, the masters off — the fallback from the island is the island's node, free; from the mainland, a mainland step (107: its lone fight)", isle.reason?.rule === "fallback" && onIsle(isle) && !isle.toll && (home.reason?.rule === "fallback" || home.reason?.rule === "lone") && !onIsle(home) && !home.toll,
    `${said(isle)}\n     ${said(home)}`]);
}
{
  const w0 = worldOf({ list: MASTERS, at: { Second: HOME, Fourth: HOME }, done: true, goldDay: 20000 }), s = rank("Fourth", w0).step;
  const w1 = F.advance({ ...w0, current: { Fourth: s } }, s), c = w1.characters.find((x) => x.name === "Fourth")!, s2 = rank("Fourth", { ...w1, current: {} }).step;
  cases.push(["12. E3: the forward model — the island step leaves it on the island, the way back in its pocket; the next bag pays nothing", s.toll?.gold === 2000 && R.travel({ x: 4, y: 1, layer: "overworld" }, R.placeOf(c)) == null && c.gold === 1000 && w1.spentDay?.gold === 1000 && w1.bankGold === w0.bankGold - 2000 && s2.target === "ach:master_miner:0" && !s2.toll,
    `after the step: Fourth at (${c.x}, ${c.y}) ${(c as { layer?: string }).layer}, pocket ${c.gold}, the day's sum ${w1.spentDay?.gold}, the bank ${w0.bankGold} → ${w1.bankGold}\n     next: ${said(s2)}`]);
}

// ── task 108 (E): a second trip inside a spawn — the live copy of 12-14 09:41 ──
{
  const fy = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-14-0941.json", "utf8")) as { world: World }).world;
  const T = fy.now, e = { ...spawn(T), expiration: new Date(T + 60 * 60_000).toISOString(), created_at: new Date(T).toISOString() } as ActiveEvent, key = `${ISLE}@${e.created_at}`;
  // task 136 (B): a bag of 30 — no room past a slot's stack, so a stack still ends a trip (in a bag of 233 the first trips bring the 32)
  const characters = fy.characters.map((c) => (["First", "Fifth"].includes(c.name) ? { ...c, inventory_max_items: 30 } : c));
  const base = { ...fy, characters, current: {}, blocked: {}, events: [e], config: { ...DEFAULTS, ...fy.config, on: { ...DEFAULTS.on, ...fy.config.on } } } as World;
  const gh = (w: World): number => w.bank.find((b) => b.code === "greater_health_potion")?.quantity ?? 0;
  const kills = (p: ReturnType<typeof E.eventMembers>): number => p.members.reduce((t, m) => t + (m.actions ?? 0), 0);
  const p1 = E.eventMembers(e, base), took: Record<string, number> = {};
  for (const m of p1.members) for (const [c, q] of Object.entries(m.take ?? {})) took[c] = (took[c] ?? 0) + q;
  // task 110 (A.4): the demand counted as made — the read's progress plus the first trips' kills
  const won = Math.floor(kills(p1)), achievements = base.achievements.map((a) => (a.code === ACH ? { ...a, objectives: a.objectives.map((x) => ({ ...x, progress: x.progress + won })) } : a));
  const later = (o: Partial<World> = {}): World => ({ ...base, now: T + 22 * 60_000, achievements, bank: base.bank.map((b) => ({ ...b, quantity: b.quantity - (took[b.code] ?? 0) })).filter((b) => b.quantity > 0), ...o });
  const again = Object.fromEntries(["First", "Fifth"].map((n) => [n, `again:${key}:1`]));
  const w2 = later(), p2 = E.eventMembers(e, w2, again);
  const keep = (P as { aloneKept?: (w: World, m: string) => Map<string, number> }).aloneKept?.(w2, "sea_marauder").get("greater_health_potion") ?? 0;
  const took2 = p2.members.reduce((t, m) => t + (m.take?.greater_health_potion ?? 0), 0);
  cases.push(["13. E: back because their stacks ended, each goes again — its second trip, said; the two trips pay the 32 kills", p1.members.length === 2 && p2.members.length === 2 && p2.members.every((m) => /^its second trip: ≈\d+ kills in \d+ min with /.test(m.why)) && kills(p1) + kills(p2) >= 32 && gh(w2) - took2 >= keep,
    `first trips: ${kills(p1).toFixed(1)} kills (${p1.members.map((m) => `${m.name} ${m.take?.greater_health_potion ?? 0} GH`).join(", ")}); 22 min in: ${p2.members.map((m) => `${m.name} — ${m.why.slice(0, 120)}`).join(" | ")}\n     ${(kills(p1) + kills(p2)).toFixed(1)} kills of 32 left; Greater Health ${gh(base)} → ${gh(w2) - took2} after both trips, the raid's next window keeps ${keep}`]);
  const p3 = E.eventMembers(e, w2, Object.fromEntries(["First", "Fifth"].map((n) => [n, `done:${key}`])));
  const back = p3.others.filter((o) => ["First", "Fifth"].includes(o.name));
  cases.push(["14. E: a trip ended otherwise (a loss, removed) — not sent again, as before", back.length === 2 && back.every((o) => o.why === "its trip to this spawn ended early") && !p3.members.some((m) => ["First", "Fifth"].includes(m.name)), back.map((o) => `${o.name} — ${o.why}`).join("; ")]);
  const p4 = E.eventMembers(e, w2, { First: key, Fifth: key }, undefined, { First: { wear: p1.members.find((m) => m.name === "First")?.set, take: p1.members.find((m) => m.name === "First")?.take, reset: true } });
  cases.push(["15. E: a trip running — no second take: on the trip", p4.members.find((m) => m.name === "First")?.why.startsWith("on the trip, ≈") === true && !p4.members.find((m) => m.name === "First")?.take, p4.members.map((m) => `${m.name}: ${m.why}`).join(" | ")]);
  const p5 = E.eventMembers(e, later({ config: { ...w2.config, goldDay: 20000 }, spentDay: { day: new Date(T).toISOString().slice(0, 10), gold: 19500 } }), again);
  const w5 = p5.others.find((o) => o.name === "First")?.why ?? "";
  cases.push(["16. E: the day's gold short of the fare — no second trip, the line says the day's gold", !p5.members.length && /^the fare 2,000: the day's gold: [\d,]+ of 20,000 spent/.test(w5), `First — ${w5}`]);
  const sh = E.sharesOf("First", { ...base, events: [] }).find((x) => x.code === ISLE) as { share: number; sec: number } | undefined;
  const per = sh ? (sh.share * E.gapSec(catalog().events.get(ISLE)!)) / sh.sec : 0, one = p1.members.find((m) => m.name === "First")?.actions ?? 0;
  cases.push(["17. E: the forward model's kills a spawn count the second trip", per > 1.5 * one, `First: ${per.toFixed(1)} kills a spawn in the model (its first trip ${one.toFixed(1)})`]);
}

let failed = 0;
for (const [name, ok, detail] of cases) { if (!ok) failed++; console.log(`${ok ? "ok  " : "FAIL"} ${name}\n     ${detail}`); }
console.log(failed ? `check-island-bank: ${failed} of ${cases.length} failed` : `check-island-bank: ${cases.length} cases ok`);
process.exit(failed ? 1 : 0);
