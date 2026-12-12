// Task 094: a worker behind a paid way decides as at its bank; a place behind an achievement waits for it; the solve with a piece
// worn — on the live World of 12-08 09:49 UTC (scripts/fixtures/world-2026-12-08-0949.json: Second at the island's palms, Fourth at
// its boat, 1,000 gold in each pocket; the bank full, 170 codes of 170 slots; First and Fifth 50), nothing running:
// A. a worker behind the island's boat, the way back in its pocket —
//   1. Fourth at the Adamantite (−5, 18 underground), its bag full, a slot free: the piece it makes at the bank (the Royal Skeleton
//      Rings for First, rule `fed`), the same step as at the city's bank with its bag empty;
//   2. Second at the palms: the Astralyte Crystals of the Mithril Sword, as at the bank;
//   3. the step's hours carry the walk back (more than at the bank, by minutes), and no toll: the fare is its pocket's;
//   4. the copy as it is (no slot free: a new code is no candidate) — nothing better open: the island's bag as before (rule `today`,
//      the round trip's 2,000 gold), and no bag of gathers is 0 hours;
//   5. an empty pocket and no step in flight: no way back paid — no craft or purchase candidate from there (as on the start's commit);
//   6. the road from that World: each worker's first step is its decision's, no gather step of 0 hours, the Diamonds crafted and
//      Diamond In The Sky counted; a step in flight half done ends at half its hours, not at once;
//   7. a spawn on free tiles (the Cultist Emperor's, the strange rocks'): the island's workers are judged by the usual rules,
//      never "no free route to the tile";
//   8. the diamonds: from the island Fourth holds the objective's two crafts; the waiting list says "in reach", not "does not fit";
//   9. the needs name what the road makes for a wearer (the Mithril Sword and the rings for First), and the Stage card's rows ask.
// B. a place behind an achievement —
//  10. a scratch stage listing blood_of_the_cursed, a cloak banked, clean_the_lab 0 of 100: no party to Rosenblood, no rune and no
//      stock asked for it, its tile no place; the fighters' why and the waiting list say "waits for clean_the_lab (0 of 100)";
//  11. clean_the_lab done: the party's first kill at Rosenblood;
//  12. the island's bank is no reset's with secure_the_island done or not.
// C. 13. the solve with a piece worn: 093's World, the pair of Mithril Platelegs banked against worn by both fighters (put on as the
//      forward model wears a set: the stats follow the gear) — one set, one p (83%) for Fifth. Green on the start's commit too:
//      093's "worn: 0%" World had the slot renamed on a character whose totals did not carry the piece.
// D. task 104 (C): the island in runs — on the live World of 12-12 22:40 UTC (scripts/fixtures/world-2026-12-12-2240.json), the
//    Master Fisherman listed, Third (fishing and alchemy 50) at the island's bank (−2, 19) after a bag, 1,000 gold in its pocket:
//  14. secure_the_island done, the cooked stock between half and the whole of the fighters' burn of a day (3,000 Cooked Salmon): its
//      next bag is taken on the island with no fare between (rule `isle`, no toll, the place there), the why "stays on the island: …";
//  15. the cooked stock under COOK_HOME (the bank's own, 303k of 1,778k): it sails — the cook, "sails home: the cooked stock 303k under
//      889k", the way back the pocket's one fare;
//  16. an alchemy offering due: it sails — the day's offerings (rule `fed`);
//  17. the bank not open: as on the start's commit — the cook ahead (rule `cook`), and with the cooked stock above the day the bag a
//      round trip (2,000 gold);
//  18. on the mainland with the bank open: the objective's step takes both fares once (the way in, the way back for the pocket).
// On 819d3f9 cases 1–4 and 6–10 fail (D:/Temp/ammo-094/red-check-island.txt); on 5df7f45 cases 14 and 15 (D:/Temp/ammo-104/red-check-island.txt).
// npm run check -- check-island
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { catalog, loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { rank } from "../src/plan/planner/decide";
import { eventMembers, spawnOf } from "../src/plan/planner/events";
import { waitingOf, wear } from "../src/plan/planner/forward";
import { needsOf } from "../src/plan/planner/needs";
import { partyWants } from "../src/plan/planner/party";
import { leftOf, road } from "../src/plan/planner/road";
import * as C from "../src/plan/planner/consumables";
import * as R from "../src/plan/planner/reach";
import { setStageNeeds, setStageText, stageTick } from "../src/state/stage";
import type { RoadLine } from "../src/plan/planner/road";
import type { Character } from "../src/types/api";
import type { Running, Stage, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-08-0949.json", "utf8")) as { world: World }).world;
const HOME = { x: 4, y: 1, layer: "overworld" }, ROCKS = { x: -5, y: 18, layer: "underground" };
type O = { slots?: number | null; at?: Record<string, { x: number; y: number; layer: string; empty?: boolean; gold?: number }>; bank?: Record<string, number>; stage?: (s: Stage) => Stage; done?: string[] };
/** The fixture, nothing running: `slots` the bank's (null: none, the forward model's), `at` a character's tile (`empty`: its bag,
 *  `gold`: its pocket), `bank` codes set, `stage` stage 5 changed, `done` achievements done; the stocks of two passes. */
const worldOf = (o: O = {}): World => {
  const characters = fx.characters.map((c) => { const a = o.at?.[c.name]; return a ? ({ ...c, x: a.x, y: a.y, layer: a.layer, ...(a.gold != null ? { gold: a.gold } : {}), ...(a.empty ? { inventory: c.inventory.map((s) => ({ ...s, code: "", quantity: 0 })) } : {}) } as Character) : c; });
  const bank = fx.bank.filter((b) => !(b.code in (o.bank ?? {})));
  for (const [code, quantity] of Object.entries(o.bank ?? {})) if (quantity > 0) bank.push({ code, quantity });
  const achievements = fx.achievements.map((a) => (o.done?.includes(a.code) ? { ...a, completed_at: new Date(fx.now).toISOString(), objectives: a.objectives.map((x) => ({ ...x, progress: x.total })) } : a));
  let w: World = { ...fx, characters, bank, achievements, current: {}, blocked: {}, events: [], stocks: undefined, ...(o.slots === null ? { bankSlots: undefined, nextExpansion: undefined } : o.slots ? { bankSlots: o.slots } : {}),
    stages: fx.stages!.map((s) => (s.name.startsWith("5") && o.stage ? o.stage(s) : s)), config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"] };
  for (let i = 0; i < 2; i++) w = { ...w, stocks: C.stocksOf(w) };
  return w;
};
const said = (s: { character: string; target: string; hours: number; why: string; reason?: { rule: string }; toll?: { gold: number } }): string => `${s.character} [${s.reason?.rule}] ${s.target} ${s.hours.toFixed(3)} h${s.toll ? ` toll ${s.toll.gold}` : ""} — ${s.why.slice(0, 150)}`;
const cases: [string, boolean, string][] = [];
const FREE = 180;

// ── A ──
const isle = worldOf({ slots: FREE, at: { Fourth: ROCKS } }), bankW = worldOf({ slots: FREE, at: { Fourth: { ...HOME, empty: true }, Second: { ...HOME, empty: true } } });
const f4 = rank("Fourth", isle), f4b = rank("Fourth", bankW), s2 = rank("Second", isle), s2b = rank("Second", bankW);
cases.push(["1. A: Fourth at the Adamantite, its bag full — the rings for First, the step it takes at its bank", f4.step.target === "gear:royal_skeleton_ring" && f4.step.reason?.rule === "fed" && f4.step.for === "First" && f4b.step.target === f4.step.target && f4b.step.reason?.rule === "fed" && f4b.step.units === f4.step.units,
  `${said(f4.step)}\n     at the bank: ${said(f4b.step)}`]);
cases.push(["2. A: Second at the palms — the sword's Astralyte Crystals, as at its bank", s2.step.target === "mat:astralyte_crystal" && s2.step.reason?.rule === "fed" && s2b.step.target === s2.step.target && s2b.step.reason?.rule === "fed" && s2b.step.units === s2.step.units,
  `${said(s2.step)}\n     at the bank: ${said(s2b.step)}`]);
{
  const d4 = (f4.step.hours - f4b.step.hours) * 3600, d2 = (s2.step.hours - s2b.step.hours) * 3600;
  cases.push(["3. A: the step's hours carry the walk back, no toll — the fare is its pocket's", d4 > 20 && d4 < 300 && d2 > 20 && d2 < 300 && !f4.step.toll && !s2.step.toll && !f4.step.withdraw?.gold && !s2.step.withdraw?.gold, `Fourth +${Math.round(d4)} s, Second +${Math.round(d2)} s over the bank's; withdraws ${JSON.stringify(f4.step.withdraw)} · ${JSON.stringify(s2.step.withdraw)}`]);
}
{
  const full = worldOf({ at: { Fourth: ROCKS } }), a = rank("Fourth", full).step, b = rank("Second", full).step;
  const bag = (s: typeof a, t: string): boolean => s.target === t && s.reason?.rule === "today" && s.toll?.gold === 2000 && s.work.kind === "gather" && s.hours > 1 && s.hours < 3;
  cases.push(["4. A: no slot free (the copy) — nothing better open: the island's bag as before, and no bag of 0 hours", bag(a, "ach:master_miner:0") && bag(b, "ach:master_lumberjack:0"), `${said(a)}\n     ${said(b)}`]);
}
{
  const poor = worldOf({ slots: FREE, at: { Fourth: { ...ROCKS, gold: 0 } } }), r = rank("Fourth", poor);
  cases.push(["5. A: an empty pocket, no step in flight — no way back paid: no craft or purchase from there", !r.supply.some((c) => c.step.work.kind === "craft" || c.step.work.kind === "buy") && !r.objectives.some((c) => c.step.work.kind === "craft"), `${said(r.step)} · ${r.supply.length} supply candidates`]);
}
{
  const rw = worldOf({ slots: null, at: { Fourth: ROCKS } }), lines: RoadLine[] = [];
  const t0 = Date.now();
  road({ ...rw, market: undefined }, {}, rw.now + 3.6e6, (l) => void lines.push(l));
  const next = lines.find((l) => l.k === "next") as Extract<RoadLine, { k: "next" }>, done = lines.find((l) => l.k === "done") as Extract<RoadLine, { k: "done" }>;
  const firsts = ["Second", "Fourth"].map((n) => [n, next.next[n][0]?.key.split("@")[0], rank(n, { ...rw, market: undefined }).step.target] as const);
  const zero = Object.values(next.next).flat().filter((s) => /^(objective|level|fallback)/.test(s.as) && /Ore|Wood/.test(s.text) && s.hours < 0.01);
  const dia = done.completed.find((c) => c.code === "diamond_in_the_sky");
  const fly = rank("Fourth", worldOf({ at: { Fourth: ROCKS } })).step, half = leftOf({ step: fly, startedAt: 0, n: 1, run: 0, progress: 0, movedAt: 0, units: Math.floor(fly.units / 2) } as Running);
  cases.push(["6. A: the road — each worker's first step is its decision's; no bag of 0 hours; the Diamonds crafted and counted; a step in flight ends at its estimate", firsts.every(([, a, b]) => a === b) && !zero.length && !!dia && half.hours > 0.5,
    `${firsts.map(([n, a, b]) => `${n}: the road ${a}, its decision ${b}`).join(" · ")}\n     ${["Second", "Fourth"].map((n) => `${n}: ${next.next[n].map((s) => `${s.text} (${s.hours.toFixed(2)} h)`).join(" → ")}`).join("\n     ")}\n     diamond_in_the_sky ${dia ? `done ${new Date(dia.at).toISOString().slice(11, 16)}` : "not done"}; a bag half done: ${half.hours.toFixed(2)} h left of ${fly.hours.toFixed(2)} (${Math.round((Date.now() - t0) / 1000)} s)`]);
  // 9: the needs of that road, and the Stage card's rows
  const needs = needsOf({ ...rw, market: undefined }), row = (c: string) => needs.find((r) => r.code === c && r.kind === "gear");
  setStageText(JSON.stringify({ stages: rw.stages }), rw.now);
  setStageNeeds(needs, rw.now);
  const card = stageTick(rw, [], [], [])?.pieces ?? [], cr = (c: string) => card.find((p) => p.code === c);
  setStageNeeds(undefined);
  cases.push(["9. A: the needs name what the road makes for a wearer, and the Stage card's rows ask", !!row("mithril_sword")?.for.includes("First") && !!row("royal_skeleton_ring")?.for.includes("First") && !!cr("mithril_sword")?.asked.includes("First") && !!cr("royal_skeleton_ring")?.asked.includes("First") && !/not asked/.test(cr("mithril_sword")!.waits),
    `needs: ${needs.map((r) => `${r.code} ×${r.qty} for ${r.for.join(", ")}`).join("; ") || "none"}\n     card: Mithril Sword asked ${cr("mithril_sword")?.asked.join(", ") || "-"} — ${cr("mithril_sword")?.waits}; Royal Skeleton Ring asked ${cr("royal_skeleton_ring")?.asked.join(", ") || "-"} — ${cr("royal_skeleton_ring")?.waits}`]);
}
{
  const out: string[] = [];
  let ok = true;
  for (const code of ["cult_of_darkness", "strange_apparition"]) {
    const ev = catalog().events.get(code)!, e = spawnOf(ev, isle.now)!;
    const p = eventMembers(e, { ...isle, events: [e] });
    for (const n of ["Second", "Fourth"]) { const v = [...p.members, ...p.others].find((x) => x.name === n); if (!v || /no free route/.test(v.why ?? "")) ok = false; out.push(`${code} ${n}: ${v ? (v.member ? "a member" : `not — ${v.why}`) : "no verdict"}`); }
  }
  cases.push(["7. A: a spawn on free tiles judges the island's workers by the usual rules, never \"no free route\"", ok, out.join(" · ")]);
}
{
  const d = f4.objectives.find((c) => c.target.key === "ach:diamond_in_the_sky:0"), w = waitingOf(isle).find((x) => x.achievement === "diamond_in_the_sky");
  cases.push(["8. A: the diamonds — the objective's two crafts are Fourth's from the island; the waiting list: in reach", d?.step.work.kind === "craft" && d.step.units === 2 && w?.waits === "in reach", `candidate: ${d ? `${d.step.units} × ${d.step.work.kind} (${d.step.hours.toFixed(3)} h)` : "none"} · waiting: ${w?.waits}`]);
}

// ── B ──
const listing = (s: Stage): Stage => ({ ...s, achievements: [...(s.achievements ?? []), "blood_of_the_cursed"] });
{
  const w = worldOf({ slots: FREE, bank: { cultist_cloak: 1 }, stage: listing }), steps = ["First", "Fifth"].map((n) => rank(n, w).step);
  const wl = waitingOf(w).find((x) => x.achievement === "blood_of_the_cursed"), wants = partyWants(w);
  const spot = R.nearestSpot(R.placeOf(w.characters[0]), "monster", "rosenblood", w, "First");
  const stock = C.eventStocks(w).filter((s) => s.monster === "rosenblood");
  const line = "the party (Rosenblood) waits for clean_the_lab (0 of 100)";
  cases.push(["10. B: Rosenblood, a cloak banked, clean_the_lab short — no party, no rune, no stock, no place; the why and the waiting list say what it waits for",
    steps.every((s) => s.party?.boss !== "rosenblood" && s.why.includes(line)) && wl?.waits === "waits for clean_the_lab (0 of 100)" && wants?.boss !== "rosenblood" && !stock.length && !spot,
    `${steps.map((s) => `${s.character} [${s.reason?.rule}] ${s.target}${s.party ? ` party ${s.party.boss}` : ""}: …${s.why.slice(s.why.indexOf("the party (Rosen") >= 0 ? s.why.indexOf("the party (Rosen") : s.why.length - 60).slice(0, 70)}`).join("\n     ")}\n     waiting: ${wl?.waits} · wanted runes for: ${wants?.boss ?? "no boss"} · its tile: ${spot ? "a place" : "no place"}`]);
  const open = worldOf({ slots: FREE, bank: { cultist_cloak: 1 }, stage: listing, done: ["clean_the_lab"] }), s = rank("First", open).step;
  cases.push(["11. B: clean_the_lab done — the party's first kill at Rosenblood", s.party?.boss === "rosenblood" && s.reason?.rule === "party", said(s)]);
}
{
  const isleAt = { x: -3, y: 20, layer: "overworld" }, b = R.homeBankOf(isleAt);
  cases.push(["12. B: the island's bank is no reset's", !!b && !(b.x === -2 && b.y === 19) && !Number.isFinite(R.bankSec(isleAt)), `the reset's bank from the palms: (${b?.x}, ${b?.y}) ${b?.layer}; by a free route: ${R.bankSec(isleAt)}`]);
}

// ── C ──
{
  const f93 = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-07-1325.json", "utf8")) as { world: World }).world;
  const base: World = { ...f93, bank: [...f93.bank.filter((b) => b.code !== "mithril_platelegs"), { code: "mithril_platelegs", quantity: 2 }], current: {}, blocked: {}, events: [], stocks: undefined, config: { ...DEFAULTS, ...f93.config, on: { ...DEFAULTS.on, ...f93.config.on } } as World["config"] };
  const SL = ["weapon", "rune", "shield", "helmet", "body_armor", "leg_armor", "boots", "ring1", "ring2", "amulet"];
  let worn = base;
  for (const n of ["First", "Fifth"]) { const c = worn.characters.find((x) => x.name === n) as unknown as Record<string, string>; worn = wear(worn, { character: n, wear: { ...Object.fromEntries(SL.map((g) => [g, c[`${g}_slot`]]).filter(([, x]) => x)), leg_armor: "mithril_platelegs" } } as never); }
  const rec = (w: World) => R.fightRec(w.characters.find((c) => c.name === "Fifth")!, C.gearWorld(w), "hellhound");
  const a = rec(base), b = rec(worn), set = (r: typeof a): string => [...(r?.codes ?? [])].sort().join(",");
  cases.push(["13. C: the platelegs banked against worn — one set, one p", !!a && !!b && set(a) === set(b) && a.p === b.p && Math.abs(a.p - 0.833) < 0.01 && worn.characters.find((c) => c.name === "Fifth")!.leg_armor_slot === "mithril_platelegs",
    `banked ${a ? `${(a.p * 100).toFixed(1)}%` : "none"} · worn ${b ? `${(b.p * 100).toFixed(1)}%` : "none"} · ${set(a) === set(b) ? "the same set" : `sets differ: ${set(a)} | ${set(b)}`}`]);
}

// ── D (task 104, C) ──
{
  const f104 = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-12-2240.json", "utf8")) as { world: World }).world;
  const MASTERS = ["master_fisherman"], BANK = { x: -2, y: 19, layer: "overworld" };
  const isleOf = (o: { cooked?: number; shut?: boolean; at?: { x: number; y: number; layer: string }; offer?: boolean } = {}): World => {
    const characters = f104.characters.map((c) => (c.name === "Third" ? ({ ...c, ...(o.at ?? BANK), gold: 1000 } as Character) : c));
    const bank = f104.bank.filter((b) => !(o.cooked != null && b.code === "cooked_salmon"));
    if (o.cooked) bank.push({ code: "cooked_salmon", quantity: o.cooked });
    const achievements = f104.achievements.map((a) => (a.code === "secure_the_island" && !o.shut ? { ...a, completed_at: new Date(f104.now).toISOString(), objectives: a.objectives.map((x) => ({ ...x, progress: x.total })) } : a));
    let w: World = { ...f104, characters, bank, achievements, current: {}, blocked: {}, events: [], stocks: undefined, ...(o.offer ? { offerings: [{ code: "health_potion", quantity: 20, name: "Fourth" }] } : {}),
      stages: f104.stages!.map((s) => (s.name.startsWith("5") ? { ...s, achievements: [...(s.achievements ?? []), ...MASTERS] } : s)), config: { ...DEFAULTS, ...f104.config, on: { ...DEFAULTS.on, ...f104.config.on } } as World["config"] };
    for (let i = 0; i < 2; i++) w = { ...w, stocks: C.stocksOf(w) };
    return w;
  };
  const third = (w: World) => rank("Third", w).step, isle = (p?: { x: number; y: number }): boolean => !!p && p.x < 0 && p.y >= 17;
  const show = (s: { reason?: { rule?: string }; target: string; toll?: { gold?: number }; why: string }): string => `[${s.reason?.rule}] ${s.target} toll ${s.toll?.gold ?? 0}: ${s.why.slice(0, 230)}`;
  const a = third(isleOf({ cooked: 3000 }));
  cases.push(["14. D: the island's bank open, a listed objective's gather there, the cooked stock over half the day: the next bag on the island, no fare", a.reason?.rule === "isle" && !a.toll && isle(a.place) && a.work.kind === "gather" && /^worker, on the island: .*; stays on the island: \d+k of \d+k HP cooked, the next offering \d\d:\d\dZ$/.test(a.why), show(a)]);
  const b = third(isleOf());
  cases.push(["15. D: the cooked stock under COOK_HOME: it sails home to cook, the pocket's one fare", b.reason?.rule === "cook" && !b.toll && !isle(b.place) && /; sails home: the cooked stock \d+k under \d+k$/.test(b.why), show(b)]);
  const c = third(isleOf({ cooked: 3000, offer: true }));
  cases.push(["16. D: an offering due: it sails", c.reason?.rule === "fed" && /^worker, the day's offerings: /.test(c.why) && !isle(c.place), show(c)]);
  const d = third(isleOf({ cooked: 3000, shut: true })), e = third(isleOf({ cooked: 6000, shut: true }));
  cases.push(["17. D: the bank not open: as before — the cook ahead; above the day, the bag a round trip", d.reason?.rule === "cook" && !/sails home/.test(d.why) && e.reason?.rule === "today" && e.toll?.gold === 2000 && isle(e.place), `${show(d)} · ${show(e)}`]);
  const m = third(isleOf({ cooked: 6000, at: HOME }));
  cases.push(["18. D: from the mainland, the bank open: the way in and the way back once", m.reason?.rule === "today" && m.toll?.gold === 2000 && isle(m.place), show(m)]);
}

let failed = 0;
for (const [name, ok, detail] of cases.sort((a, b) => parseInt(a[0]) - parseInt(b[0]))) { if (!ok) failed++; console.log(`${ok ? "ok  " : "FAIL"} ${name}\n     ${detail}`); }
console.log(failed ? `check-island: ${failed} of ${cases.length} failed` : `check-island: ${cases.length} cases ok`);
process.exit(failed ? 1 : 0);
