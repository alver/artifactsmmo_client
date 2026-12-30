// Task 088: at the cap the workers go to a training's spawn beside the fighters — on the live World of 12-06 10:27 UTC
// (scripts/fixtures/world-2026-12-06-1027.json: First and Fifth 50, three minutes after the Bandit Camp of 09:24, whose plan sent
// the two 50s for 273 of 3,880 kills and kept every worker out as "the hunter"), a Bandit Camp up, nothing running:
//   1. the demand (the weaponcrafting training's skins to the gate, ~3,700 kills): First and Fifth first, then the workers free to
//      come, the most actions first, each with its kills;
//   2. 20 kills asked: the fighters alone, no worker ("a worker: a fighter at the cap is admitted (the hunter)");
//   3. Third on the raid's kit's step (no Greater Health banked, the raid's window within 36 h): it stays and the line says why;
//      Second and Fourth go;
//   4. the listed raid opening before the spawn ends: its members stay — the 50s (as on 087) and its third (Fourth) — the other
//      workers go;
//   5. a Cult of Darkness spawn: the members as on 087 (pinned: 40febf8 on this World);
//   6. a World below the cap (scripts/fixtures/world-2026-12-03-0000.json: First 47, Fifth 46), a Bandit Camp and a Portal up:
//      every member as on 087 (pinned; task 090, a fight on the HP in hand eating its loss's share of a unit: Second's camp kills
//      77 → 154, the Portal's Third 100 → 110 and its second member Fourth (110) for Second (64); task 091, a craft's XP in its set:
//      the smaller demand needs no Fourth).
// On 40febf8 (087) cases 1, 3 and 4 fail; 2, 5 and 6 hold.
// Task 110: a worker under the hunter says "after the fighters" (case 1); the emperor's spawn took the workers after the fighters too
// (its_malefic: Fourth after First and Fifth, case 5 — task 136: Fifth's take past a stack leaves Fourth none). On the live copy of 12-14 09:41 (scripts/fixtures/world-2026-12-14-0941.json),
// an Attacking The Island spawn (13:03–14:03 UTC, 32 of secure_the_island's kills left):
//   7. A.1 — 13:04:50, the farm's step re-attached (First, Second, Fifth in Rosenblood's, `farm`): First and Fifth are members, the
//      worker Second not needed (task 136: the first trips past a stack bring the 32) (on c879541: "in a party's step" for all three);
//   8. B — 13:28:04, 22 of the 32 won since the read: First on its second trip, Fourth back dry, Fifth back after a loss — "demand: 10",
//      Fifth's second trip (after a loss) brings it, no worker (before task 136: Fourth after the fighters, Third held by the gate);
//  10. A.3 — the same, after Fifth's loss: the day's gold short of the fare — none, the line names the day's gold; its brake's block at
//      the Sea Marauder — none;
//   9. B — the emperor's spawn on today's World (scripts/fixtures/world-2026-12-14-1406.json, its_malefic 12 of 24): Fifth and First,
//      then Second after the fighters.
// On c879541 cases 1, 5, 7, 8, 9 and 10 fail.
// Task 135 (A): a stage's `spawns` — on the 00:00 snapshot of 12-27 (scripts/fixtures/world-2026-12-27-0000.json: draconic_harvest open,
// red_dragon_scale 0 of 100, on no list), one Altar Totem banked (with none nobody of ours is admitted to the Red Dragon):
//  11. `spawns: ["draconic_harvest"]`, off `achievements`: the Red Dragon's spawn has members (Fifth) and its line names the row
//      ("for draconic_harvest (spawns)"); its belt is asked (consumables.ts eventStocks: the `alone` potions);
//  12. the decisions on that World (each hero's step, the gear needs) hold no step, parent or need for it outside the spawn;
//  13. the same World without `spawns`: "nobody needs it";
//  14. a code on both lists: no spawn target, the spawn's demand and every hero's step as the listed one alone.
// On ba4d576 case 11 fails (the key is dropped unread: "nobody needs it"); 12–14 hold (nothing asks the row anywhere).
// Task 136 (A): on the same snapshot with no totem (the look loses the Red Dragon for all five, the full solve wins: First 99.3%):
//  15. the look loses (planRec), the full solve wins — First admitted (plain and "full": `alone` names the dragon), with its line;
//  16. the floor at 0.99: every hero whose full solve is under it (the workers) stays out, "gate: no admitted win…".
// Task 136 (B): 5, 7 and 8 re-pinned — a take past a stack: the emperor's Fifth 36 kills on 222 Minor Health (Fourth none left), the
// island's first trips bring its 32 and Fifth's second trip its 10 (no worker). On 2c7b2c7 case 15 fails (nobody is a member).
// node --import tsx scripts/check-cap-spawn.mts [debug]
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { eventStocks } from "../src/plan/planner/consumables";
import { rank } from "../src/plan/planner/decide";
import { eventDemand, eventMembers, eventOf, spawnOf } from "../src/plan/planner/events";
import { admitted, fightRec, planRec } from "../src/plan/planner/reach";
import { gearNeeds } from "../src/plan/planner/gear";
import { spawnTargets } from "../src/plan/planner/targets";
import type { EventPlan } from "../src/plan/planner/events";
import type { Step, World } from "../src/plan/planner/types";
import type { ActiveEvent } from "../src/types/api";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const debug = process.argv[2] === "debug";
const load = async (f: string): Promise<World> => (JSON.parse(await readFile(`scripts/fixtures/${f}`, "utf8")) as { world: World }).world;
const live = await load("world-2026-12-06-1027.json"), low = await load("world-2026-12-03-0000.json");
type O = { bank?: Record<string, number>; current?: World["current"]; raids?: World["raids"] };
const worldOf = (fx: World, o: O = {}): World => {
  const want = o.bank ?? {}, bank = fx.bank.filter((b) => !(b.code in want)).concat(Object.entries(want).filter(([, q]) => q > 0).map(([code, quantity]) => ({ code, quantity })));
  return { ...fx, bank, current: o.current ?? {}, raids: o.raids ?? fx.raids, market: undefined, config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"] };
};
const up = (w: World, code: string, small?: number): EventPlan => {
  const e = spawnOf(eventOf(code)!, w.now)!, we = { ...w, events: [...w.events, e] };
  if (small == null) return eventMembers(e, we);
  const d = eventDemand(eventOf(code)!, we), items = d.items.map((i) => ({ ...i, actions: Math.min(i.actions, small) }));
  return eventMembers(e, we, {}, { ...d, items, actions: Math.min(d.actions, small) });
};
const FIGHTERS = ["First", "Fifth"], WORKERS = ["Second", "Third", "Fourth"];
const names = (p: EventPlan): string[] => p.members.map((m) => m.name);
const why = (p: EventPlan, n: string): string => p.others.find((o) => o.name === n)?.why ?? "";
const kills = (p: EventPlan): string => p.members.map((m) => `${m.name} ${Math.round(m.actions ?? 0)}`).join(", ");
const tail = (p: EventPlan): string => p.line.slice(p.line.indexOf("members:"));
const cases: [string, boolean, string][] = [];

{
  const p = up(worldOf(live), "bandit_camp"), m = names(p), ws = p.members.filter((x) => WORKERS.includes(x.name));
  const firstW = m.findIndex((n) => WORKERS.includes(n)), fighters = m.filter((n) => FIGHTERS.includes(n));
  // the most actions first, each on the pool the members before it left: the first worker brings the most of the three
  const order = ws.every((x) => (x.actions ?? 0) <= (ws[0].actions ?? 0) + 1e-9);
  cases.push(["1. the camp's demand: First and Fifth first, then the workers free to come, the most actions first, each with its kills",
    fighters.length === 2 && firstW === 2 && ws.length === 3 && order && ws.every((x) => (x.actions ?? 0) >= 5 && /^after the fighters: ≈\d+ kills in \d+ min/.test(x.why)) && p.demand.actions > 1000,
    `demand ${Math.round(p.demand.actions)} kills · ${tail(p)}`]);
}
{
  const p = up(worldOf(live), "bandit_camp", 20), m = names(p);
  cases.push(["2. 20 kills asked: the fighters alone, no worker (the hunter)", m.length > 0 && m.every((n) => FIGHTERS.includes(n)) && WORKERS.every((n) => why(p, n) === "a worker: a fighter at the cap is admitted (the hunter)"), tail(p)]);
}
{
  const w0 = worldOf(live, { bank: { greater_health_potion: 0 } }), s = rank("Third", w0).step;
  const p = up(worldOf(live, { bank: { greater_health_potion: 0 }, current: { Third: s } }), "bandit_camp"), m = names(p);
  cases.push(["3. Third on the raid's kit's step: it stays, the line says why; Second and Fourth go",
    /^worker, the raid's kit: /.test(s.why) && !m.includes("Third") && /the raid's kit/.test(why(p, "Third")) && ["Second", "Fourth"].every((n) => m.includes(n)),
    `Third: [${s.reason?.rule}] ${s.target} parent ${s.parent} — ${s.why.slice(0, 100)} · ${tail(p)}`]);
}
{
  const r = live.raids!.enchanted_fairy, raids = { enchanted_fairy: { ...r, next: live.now + 30 * 60_000 } };
  const p = up(worldOf(live, { raids }), "bandit_camp"), m = names(p);
  cases.push(["4. the listed raid opening before the spawn ends: its members stay (the 50s, its third Fourth), the other workers go",
    !m.some((n) => FIGHTERS.includes(n)) && !m.includes("Fourth") && /the raid/.test(why(p, "Fourth")) && ["Second", "Third"].every((n) => m.includes(n)), tail(p)]);
}
// pinned: 40febf8 (087) on these Worlds — the members in order, their kills rounded
// task 136 (B): a take past a stack — Fifth's hour on 222 Minor Health (the stock's, not a stack's), and what is left buys Fourth none
const PIN_EMP = "Fifth 36, First 13"; // task 110 (B) was "Fifth 16, First 13, Fourth 9" (Fourth after the fighters)
// task 091 (B): the demand counts the trainings' runs in their craft sets' wisdom (×1.3–1.45 fewer): two members bring it, Fourth
// is "not needed" (090: Second 154, Third 151, Fourth 68 · Third 110, Fourth 110)
const PIN_LOW: Record<string, string> = { bandit_camp: "Second 153, Third 151", portal_demon: "Third 110" }; // task 142: Second 154 → 153 (its fight unpinned)
{
  const p = up(worldOf(live), "cult_of_darkness");
  cases.push(["5. a Cult of Darkness spawn: the members as on 087", kills(p) === PIN_EMP, `${kills(p) || "none"} (087: ${PIN_EMP}) · ${tail(p).slice(0, 300)}`]);
}
{
  const ps = Object.keys(PIN_LOW).map((c) => [c, up(worldOf(low), c)] as const);
  cases.push(["6. below the cap (12-03): every member as on 091", ps.every(([c, p]) => kills(p) === PIN_LOW[c]), ps.map(([c, p]) => `${c}: ${kills(p) || "none"} (091: ${PIN_LOW[c] || "none"})`).join(" · ")]);
  if (debug) for (const [, p] of ps) console.log(p.line);
}

// ── task 110 (A.1, B): the island's spawn of 12-14 13:03–14:03 UTC on the copy of 09:41; the emperor's on today's ──
{
  const fy = await load("world-2026-12-14-0941.json"), ISLE = "attacking_the_island";
  const ev = eventOf(ISLE)!, m0 = ev.maps[0], created = Date.parse("2026-12-14T13:03:04Z"), key = `${ISLE}@${new Date(created).toISOString()}`;
  const e = { name: ev.name, code: ISLE, map: { map_id: 0, name: ev.name, skin: "", x: m0.x, y: m0.y, layer: m0.layer, access: { type: "standard", conditions: [] }, interactions: { content: ev.content, transition: null } }, previous_map: { x: m0.x, y: m0.y, layer: m0.layer, interactions: { content: null, transition: null } }, duration: 60, expiration: new Date(created + 3.6e6).toISOString(), created_at: new Date(created).toISOString() } as unknown as ActiveEvent;
  const farm = (n: string): Step => ({ key: `party:rosenblood@${n}#1`, target: "party:rosenblood", character: n, as: "objective", work: { kind: "kill", monster: "rosenblood" }, units: 29, hours: 1.5, score: 0, why: "fighter, at the cap: the farm: Rosenblood", party: { key: "party:rosenblood@First#1", boss: "rosenblood", leader: "First", avg: 46, p: 0.94, turns: 70, members: ["First", "Fifth", "Second"].map((name) => ({ name, wear: {}, withdraw: {} })), farm: true } }) as Step;
  const at = (t: string, o: Partial<World> = {}): World => ({ ...worldOf(fy), now: Date.parse(t), events: [e], blocked: {}, ...o });
  const p7 = eventMembers(e, at("2026-12-14T13:04:50Z", { current: { First: farm("First"), Second: farm("Second"), Fifth: farm("Fifth") } }));
  cases.push(["7. A.1: 13:04:50, the farm's step re-attached — First and Fifth are members, Second not held by the farm",
    // task 136 (B): the first trips past a stack bring the 32 (First 23, Fifth 19) — Second is not needed, by the hunter's rule
    ["First", "Fifth"].every((n) => names(p7).includes(n)) && !/in a party's step/.test(p7.line) && !names(p7).includes("Second") && /^(not needed: |a worker: a fighter at the cap is admitted)/.test(why(p7, "Second")), tail(p7).slice(0, 520)]);
  const left = (q: number): number => fy.bank.find((b) => b.code === "greater_health_potion")!.quantity - q;
  const bank = fy.bank.map((b) => (b.code === "greater_health_potion" ? { ...b, quantity: left(94 + 92 + 70) } : b.code === "small_health_potion" ? { ...b, quantity: b.quantity - 73 } : b.code === "fire_res_potion" ? { ...b, quantity: b.quantity - 9 } : b));
  const ach = fy.achievements.map((a) => (a.code === "secure_the_island" ? { ...a, objectives: a.objectives.map((o) => ({ ...o, progress: 18 + 22 })) } : a));
  const p8 = eventMembers(e, at("2026-12-14T13:28:04Z", { bank, achievements: ach }), { First: key, Fourth: `again:${key}:1`, Fifth: `again:${key}:1:loss` }, undefined, { First: { take: { greater_health_potion: 89 }, reset: false } });
  const w8 = (n: string): string => p8.members.find((x) => x.name === n)?.why ?? "";
  // task 136 (B): Fifth's second trip past a stack brings the 10 alone — the workers are not needed (before: Fourth after the fighters)
  cases.push(["8. B: 13:28:04, 22 of 32 won — demand 10; Fifth's second trip after a loss brings it; no worker",
    /demand: 10 Sea Marauder kills/.test(p8.line) && /^its second trip \(after a loss\): ≈\d+ kills/.test(w8("Fifth")) && (p8.members.find((x) => x.name === "Fifth")?.actions ?? 0) >= 10 && !["Second", "Third", "Fourth"].some((n) => names(p8).includes(n)),
    tail(p8).slice(0, 700)]);
  const busy10 = { First: key, Fourth: `done:${key}`, Fifth: `again:${key}:1:loss` };
  const short = eventMembers(e, at("2026-12-14T13:28:04Z", { bank, achievements: ach, config: { ...worldOf(fy).config, goldDay: 20000 }, spentDay: { day: "2026-12-14", gold: 19500 } }), busy10, undefined, { First: { take: { greater_health_potion: 89 }, reset: false } });
  const brake = eventMembers(e, at("2026-12-14T13:28:04Z", { bank, achievements: ach, blocked: { "kill:sea_marauder@Fifth": { until: Date.parse("2026-12-15T13:28:04Z"), why: "forecast 94%, won 4 of 7" } } }), busy10, undefined, { First: { take: { greater_health_potion: 89 }, reset: false } });
  cases.push(["10. A.3: after a loss — the day's gold short: none, the line; its brake's block: none",
    !names(short).includes("Fifth") && /^the fare 2,000: the day's gold: [\d,]+ of 20,000 spent/.test(why(short, "Fifth")) && !names(brake).includes("Fifth"),
    `gold short: Fifth — ${why(short, "Fifth")} · braked: Fifth — ${why(brake, "Fifth") || "member"}`]);
  const today = await load("world-2026-12-14-1406.json"), p9 = up(worldOf(today), "cult_of_darkness");
  cases.push(["9. B: the emperor's spawn today — the fighters, then Second after the fighters", names(p9).slice(0, 2).sort().join() === "Fifth,First".split(",").sort().join() && /^after the fighters: /.test(p9.members.find((x) => x.name === "Second")?.why ?? ""),
    `${kills(p9)} · ${tail(p9).slice(0, 400)}`]);
}

// ── task 135 (A): a stage's `spawns` on the snapshot of 12-27 ──
{
  const dr = await load("world-2026-12-27-0000.json"), RD = "small_becomes_great", ROW = "draconic_harvest";
  // task 139 (C): the raids' kept potions as before its "one more" (each record one less) — the cases are the spawn's, not the window's
  const was = Object.fromEntries(Object.entries(dr.raids ?? {}).map(([k, r]) => [k, { ...r, ...(r.played ? { played: r.played.map((n) => Math.max(0, n - 1)) } : {}) }]));
  const at = (spawns?: string[], listed = false): World => {
    const w = worldOf(dr, { bank: { altar_totem: 1 }, raids: was });
    return { ...w, stages: w.stages!.map((s) => ({ ...s, ...(spawns ? { spawns } : {}), ...(listed ? { achievements: [...(s.achievements ?? []), ROW] } : {}) })) };
  };
  const w11 = at([ROW]), p11 = up(w11, RD), belt = eventStocks(w11).filter((s) => s.monster === "red_dragon");
  cases.push(["11. spawns, off achievements: the Red Dragon's spawn has members, its line names the row, its belt is asked",
    names(p11).includes("Fifth") && /for draconic_harvest \(spawns\)/.test(p11.line) && belt.length > 0 && belt.every((s) => s.want > 0),
    `${kills(p11) || "none"} · belt ${belt.map((s) => `${s.code} ${s.want}`).join(", ") || "none"} · ${p11.line.slice(0, 260)}`]);
  const of = (s: Step | undefined): string => `${s?.target ?? ""} ${s?.parent ?? ""}`;
  const heroes = w11.characters.map((c) => c.name), steps = heroes.map((n) => [n, rank(n, w11).step] as const);
  const needs = gearNeeds(w11).needs.filter((n) => n.key.startsWith(`ach:${ROW}:`));
  cases.push(["12. the decisions on that World: no step, parent or need for it outside the spawn",
    steps.every(([, s]) => !of(s).includes(`ach:${ROW}:`)) && !needs.length,
    `${steps.map(([n, s]) => `${n}: ${of(s).trim() || "none"}`).join(" · ")} · needs for it: ${needs.length}`]);
  const p13 = up(at(), RD);
  cases.push(["13. the same World without spawns: nobody needs it", /nobody needs it/.test(p13.line) && !p13.members.length, p13.line.slice(0, 200)]);
  const both = at([ROW], true), listed = at(undefined, true);
  const sig = (w: World): string => eventDemand(eventOf(RD)!, { ...w, events: [...w.events, spawnOf(eventOf(RD)!, w.now)!] }).items.map((i) => `${i.what} for ${i.for} ${i.fits}`).join("; ");
  const same = heroes.filter((n) => { const a = rank(n, both).step, b = rank(n, listed).step; return a?.key === b?.key && a?.why === b?.why; });
  cases.push(["14. a code on both lists: the listed one alone",
    !spawnTargets(both).targets.length && sig(both) === sig(listed) && !sig(both).includes("(spawns)") && same.length === heroes.length,
    `demand: ${sig(both)} · the same step: ${same.join(", ")}`]);
  // task 136 (A): no totem — the planning look loses the Red Dragon for every hero, the full solve wins; the spawn's demand asks the full one
  // task 142: Fifth off — with its three slots it comes first and takes the piece First's win needs (141's order), not the case's point
  const w15 = (() => { const w = worldOf(dr, { raids: was }); return { ...w, stages: w.stages!.map((s) => ({ ...s, spawns: [ROW] })) }; })(), w15f = { ...w15, config: { ...w15.config, on: { ...w15.config.on, Fifth: false } } } as World;
  const e15 = { ...w15, events: [...w15.events, spawnOf(eventOf(RD)!, w15.now)!] }, first = e15.characters.find((c) => c.name === "First")!;
  // the look itself (planRec) and the verdict: plain `admitted` and "full" alike — the stage's `alone` names the Red Dragon
  const p15 = up(w15f, RD), look = !!planRec(first, e15, "red_dragon")?.forecast.win, full = admitted(first, e15, "red_dragon", "full") && admitted(first, e15, "red_dragon");
  cases.push(["15. A: the look loses, the full solve wins — First admitted to the Red Dragon's spawn, its line names it",
    !look && full && names(p15).includes("First") && /members: First \(≈\d+ kills in \d+ min with /.test(p15.line),
    `look ${look}, full ${full} (p ${fightRec(first, e15, "red_dragon")?.p.toFixed(3)}) · ${kills(p15) || "none"} · ${tail(p15).slice(0, 220)} · ${tail(p15).match(/not: First[^,]*/)?.[0] ?? ""}`]);
  // a fight the full solve loses too stays out: the floor at 0.99 — the workers' full solves are under it (Second, Third, Fourth)
  const w16 = { ...w15, config: { ...w15.config, risk: { minWin: 0.99 } } } as World, e16 = { ...w16, events: e15.events }, p16 = up(w16, RD);
  const under = e16.characters.filter((c) => (fightRec(c, e16, "red_dragon")?.p ?? 0) < 0.99).map((c) => c.name);
  cases.push(["16. A: the full solve under the floor too — out, the gate's line", under.length > 0 && under.every((n) => !names(p16).includes(n) && /^gate: no admitted win/.test(why(p16, n))),
    `under 99%: ${under.join(", ")} · ${kills(p16) || "none"} · ${under.map((n) => `${n} — ${why(p16, n).slice(0, 60)}`).join("; ")}`]);
}

let failed = 0;
for (const [name, ok, detail] of cases) { if (!ok) failed++; console.log(`${ok ? "ok  " : "FAIL"} ${name}\n     ${detail}`); }
console.log(failed ? `check-cap-spawn: ${failed} of ${cases.length} failed` : `check-cap-spawn: ${cases.length} cases ok`);
process.exit(failed ? 1 : 0);
