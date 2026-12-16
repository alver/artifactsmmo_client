// Task 117: a listed objective near its end goes ahead of a training's need; an island gather priced as it is played — on the live
// World of 12-16 16:24 UTC (scripts/fixtures/world-2026-12-16-1624.json: secure_the_island done, the island's bank at (−2, 19) open;
// Fourth (mining 50) at the mainland's mines on the ring's need, master_miner 1,443 Adamantite Ore short, 4,507 ore and 27 Alexandrite
// Stones banked; Third on the island; First and Fifth 50, the farm's thirds Second and Fourth), nothing running but where a case says:
// A. the price —
//   1. master_miner for Fourth from home: within 15% of the journal's 10.8 h with the island's bank open; with it shut, the round trip a
//      bag (fare as hours) as before — the open price under a quarter of the shut one;
// B. rule `short` ahead of `need` (C's materials taken out of the bank: no ore, no stones) —
//   2. no field: `need`;
//   3. "short": 12 — master_miner, rule `short`, the why "worker, done within 12 h (the stage's short): objective: Master Miner: 1443 …";
//   4. "short": 8 — `need`;
//   5. a batch from the bank open (the ring's materials banked), "short": 12 — the batch (rule `train`);
//   6. Third at home, "short": 48 (master_fisherman ~38 h): the day's offerings due — they first (rule `fed`); the cooked stock under the
//      fighters' day — the cook; neither — master_fisherman under `short`;
//   7. a stage listing only a kill objective, "short": 10000 — no `short` (master_miner listed beside it: `short`); task 118 (C): the portal,
//      a `config.ts FILLER` code, listed — no filler, `short` takes it; Second, master_lumberjack not listed — no `short` (listed: `short`);
//   8. "short": "x" — left out, the reader's warning;
// C. a craft the bank feeds in part (no field: master_miner outside 6 h) —
//   9. 4,507 ore, no stones: adamantite_mastery under `short`, "450 of 500 Adamantite Bar from the bank now", nothing sourced;
//  10. 450 bars made (450 of 500, 7 ore left): no such step;
//  11. another's step in flight withdrawing 2,000 ore: "250 of 500";
//  12. the 27 stones: shining_secrets' first Alexandrite, 24 stones taken, the three left stay;
// D. `isle` for a listed objective's gather leaf —
//  13. master_miner done, Fourth on the island (1,000 gold in its pocket), the second gem's stones short: `isle` on the stones' leaf, no
//      toll, the place on the island;
//  14. the island's bank shut — no stay; shining_secrets off the list — no stay;
//  15. the same, the alchemy lane Fourth's (the test's: alchemy 50): `isle` on the leaf; the day's offerings due: it sails home for them;
// E. the farm's pull (the bank's Fire Res Potions enough for the farm) —
//  16. 12-15's case: Fourth on the island on its sailed step (rule `today`, toll 2,000): not pulled — "Fourth is behind a fare
//      (master_miner)"; Fourth at home on `need`: pulled as before; the raid's party and kit read the same in both;
// F. 17. the Magic Apparition of 12-14 14:37 UTC on the copy of 14:06 (scripts/fixtures/world-2026-12-14-1406.json), the farm's step
//      running (First, Second, Fourth in Rosenblood's, `farm`): Second is the spawn's member; on its trip the farm does not pull it back.
// On 6501311 (the start) cases 1, 3, 6, 7, 8, 9, 11, 12, 13, 15 and 16 fail (D:/Temp/ammo-117/red-check-near-end.txt); 17 (F) holds there too.
// npm run check -- check-near-end
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { rank } from "../src/plan/planner/decide";
import { achHours } from "../src/plan/planner/bundle";
import { eventMembers, eventOf, spawnOf } from "../src/plan/planner/events";
import { kitWhy, partyWants } from "../src/plan/planner/party";
import { parseStages } from "../src/plan/planner/stage";
import * as C from "../src/plan/planner/consumables";
import type { Character } from "../src/types/api";
import type { Stage, Step, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const load = async (f: string): Promise<World> => (JSON.parse(await readFile(`scripts/fixtures/${f}`, "utf8")) as { world: World }).world;
const fx = await load("world-2026-12-16-1624.json");
const HOME = { x: 4, y: 1, layer: "overworld" }, ROCKS = { x: -5, y: 18, layer: "underground" };
type At = { x: number; y: number; layer: string; gold?: number };
type O = { stage?: (s: Stage) => Stage; at?: Record<string, At>; bank?: Record<string, number>; done?: string[]; progress?: Record<string, number>; shut?: boolean; current?: World["current"]; offer?: boolean; base?: World };
/** The fixture: `stage` stage 5 changed, `at` a character's tile and pocket, `bank` codes set, `done` achievements done, `progress` an
 *  achievement's one objective's progress, `shut` the island's bank (secure_the_island not done), `current` the steps in flight
 *  (none else), `offer` the day's alchemy offerings due; the stocks of two passes. */
const worldOf = (o: O = {}): World => {
  const b0 = o.base ?? fx;
  const characters = b0.characters.map((c) => { const a = o.at?.[c.name]; return a ? ({ ...c, x: a.x, y: a.y, layer: a.layer, ...(a.gold != null ? { gold: a.gold } : {}) } as Character) : c; });
  const bank = b0.bank.filter((b) => !(b.code in (o.bank ?? {})));
  for (const [code, quantity] of Object.entries(o.bank ?? {})) if (quantity > 0) bank.push({ code, quantity });
  const achievements = b0.achievements.map((a) =>
    o.done?.includes(a.code) ? { ...a, completed_at: new Date(b0.now).toISOString(), objectives: a.objectives.map((x) => ({ ...x, progress: x.total })) }
    : o.shut && a.code === "secure_the_island" ? { ...a, completed_at: null, objectives: a.objectives.map((x) => ({ ...x, progress: 0 })) }
    : o.progress?.[a.code] != null ? { ...a, objectives: a.objectives.map((x) => ({ ...x, progress: o.progress![a.code] })) } : a);
  let w: World = { ...b0, characters, bank, achievements, current: o.current ?? {}, blocked: {}, events: [], stocks: undefined, away: undefined, inside: undefined, market: undefined,
    ...(o.offer ? { offerings: [{ code: "health_potion", quantity: 20, name: "Fourth" }] } : { offerings: undefined }),
    stages: b0.stages!.map((s) => (s.name.startsWith("5") && o.stage ? o.stage(s) : s)), config: { ...DEFAULTS, ...b0.config, on: { ...DEFAULTS.on, ...b0.config.on } } as World["config"] };
  for (let i = 0; i < 2; i++) w = { ...w, stocks: C.stocksOf(w) };
  return w;
};
const short = (h: unknown) => (s: Stage): Stage => ({ ...s, short: h } as Stage);
const said = (s: Step): string => `${s.character} [${s.reason?.rule}] ${s.target} ×${s.units} ${s.hours.toFixed(2)} h${s.toll ? ` toll ${s.toll.gold}` : ""}${s.withdraw ? ` takes ${JSON.stringify(s.withdraw)}` : ""} — ${s.why.slice(0, 200)}`;
const step = (n: string, w: World): Step => rank(n, w).step;
const onIsle = (p?: { x: number; y: number }): boolean => !!p && p.x < 0 && p.y >= 17;
const cases: [string, boolean, string][] = [];
const NO_C = { adamantite_ore: 0, alexandrite_stone: 0 };

// ── A ──
{
  const open = achHours("master_miner", "Fourth", worldOf()), shut = achHours("master_miner", "Fourth", worldOf({ shut: true }));
  cases.push(["1. A: master_miner from home — within 15% of 10.8 h with the island's bank open; shut, the round trip a bag as before", Math.abs(open - 10.8) <= 0.15 * 10.8 && shut > 4 * open,
    `bank open ${open.toFixed(1)} h · shut ${shut.toFixed(1)} h (the journal: 10.8 h)`]);
}
// ── B ──
{
  const none = step("Fourth", worldOf({ bank: NO_C })), s12 = step("Fourth", worldOf({ bank: NO_C, stage: short(12) })), s8 = step("Fourth", worldOf({ bank: NO_C, stage: short(8) }));
  cases.push(["2. B: no field — `need`", none.reason?.rule === "need", said(none)]);
  cases.push(["3. B: \"short\": 12 — master_miner under `short`, the why's window", s12.reason?.rule === "short" && s12.target === "ach:master_miner:0" && /^worker, done within 12 h \(the stage's short\): objective: Master Miner: 1443 Adamantite Ore left, \+2 pts in ~\d/.test(s12.why), said(s12)]);
  cases.push(["4. B: \"short\": 8 — `need`", s8.reason?.rule === "need", said(s8)]);
  const ring = { mithril_bar: 400, lizard_eye: 100, wolfrider_hair: 150, dark_essence: 150, bat_heart: 200 };
  const bt = step("Fourth", worldOf({ bank: { ...NO_C, ...ring }, stage: short(12) }));
  cases.push(["5. B: a batch from the bank open, \"short\": 12 — the batch first", bt.reason?.rule === "train", said(bt)]);
}
{
  // catch_and_cook done (its 3.9 h are inside any window); the cook: Second's own raw meat, the fixture's (rule `cook`, the stock first)
  const at = { Third: { ...HOME, gold: 0 } }, s = short(48), done = ["catch_and_cook"], raw = { raw_hellhound_meat: 0 };
  const off = step("Third", worldOf({ at, stage: s, done, offer: true, bank: { ...raw, cooked_salmon: 30000 } })), cook = step("Third", worldOf({ at, stage: s, done })), sh = step("Third", worldOf({ at, stage: s, done, bank: { ...raw, cooked_salmon: 30000 } }));
  cases.push(["6. B: Third at home, \"short\": 48 — the offerings first, the cook first, else master_fisherman under `short`",
    off.reason?.rule === "fed" && /^worker, the day's offerings: /.test(off.why) && cook.reason?.rule === "cook" && sh.reason?.rule === "short" && sh.target === "ach:master_fisherman:0", `${said(off)}\n     ${said(cook)}\n     ${said(sh)}`]);
}
{
  const only = (codes: string[]) => (s: Stage): Stage => ({ ...s, short: 10000, achievements: codes });
  const f = step("Fourth", worldOf({ bank: NO_C, stage: only(["take_her_down", "secure_the_island"]) }));
  const fm = step("Fourth", worldOf({ bank: NO_C, stage: only(["take_her_down", "secure_the_island", "master_miner"]) }));
  const fp = step("Fourth", worldOf({ bank: NO_C, stage: only(["making_a_nether_portal", "take_her_down", "secure_the_island"]) }));
  const at = { Second: { ...HOME, gold: 0 } };
  const sec = step("Second", worldOf({ at, stage: short(10000) })), secL = step("Second", worldOf({ at, stage: (s) => ({ ...s, short: 10000, achievements: [...(s.achievements ?? []), "master_lumberjack"] }) }));
  cases.push(["7. B: a kill objective, an objective the stage does not list — no candidate of `short`; listed, it is; 118 C: a listed filler code is one",
    f.reason?.rule !== "short" && fm.reason?.rule === "short" && fm.target === "ach:master_miner:0" && fp.reason?.rule === "short" && fp.target === "ach:making_a_nether_portal:0" && !(sec.reason?.rule === "short" && sec.target.startsWith("ach:master_lumberjack")) && secL.reason?.rule === "short" && secL.target === "ach:master_lumberjack:0",
    `Take Her Down: ${said(f)}\n     with master_miner: ${said(fm)}\n     the portal listed: ${said(fp)}\n     Second, unlisted: ${said(sec)}\n     listed: ${said(secL)}`]);
}
{
  const text = JSON.stringify({ stages: [{ name: "5", fighters: 50, short: "x" }, { name: "6", fighters: 50, short: 12 }] }), p = parseStages(text);
  cases.push(["8. B: \"short\": \"x\" — left out, the reader's warning", p.stages[0].short == null && p.unknown.includes("5: short (not hours from 0 up)") && p.stages[1].short === 12, `${JSON.stringify(p.stages.map((s) => s.short ?? null))} · ${p.unknown.join("; ")}`]);
}
// ── C ──
{
  const a = step("Fourth", worldOf({ bank: { alexandrite_stone: 0 } }));
  cases.push(["9. C: 4,507 ore — adamantite_mastery under `short`, 450 of 500 from the bank, nothing sourced", a.reason?.rule === "short" && a.target === "ach:adamantite_mastery:0" && /: Adamantite Mastery: 450 of 500 Adamantite Bar from the bank now, /.test(a.why) && !a.sources?.length && a.units <= 450 && a.withdraw?.adamantite_ore === 10 * a.units, said(a)]);
  const b = step("Fourth", worldOf({ bank: { alexandrite_stone: 0, adamantite_ore: 7, adamantite_bar: 450 }, progress: { adamantite_mastery: 450 } }));
  cases.push(["10. C: 450 bars made, 7 ore left — no such step (the 50 left inside 6 h: the objective's own step, sourced)", !/from the bank now/.test(b.why), said(b)]);
  const fly = { ...step("Fifth", worldOf()), withdraw: { adamantite_ore: 2000 } } as Step;
  const c = step("Fourth", worldOf({ bank: { alexandrite_stone: 0 }, current: { Fifth: fly } }));
  cases.push(["11. C: another's step in flight takes 2,000 ore — only what it leaves: 250 of 500", c.reason?.rule === "short" && /: 250 of 500 Adamantite Bar from the bank now, /.test(c.why) && c.units <= 250, said(c)]);
  const d = step("Fourth", worldOf());
  cases.push(["12. C: the 27 stones — the first Alexandrite, 24 taken, the three left stay", d.reason?.rule === "short" && d.target === "ach:shining_secrets:0" && d.units === 1 && d.withdraw?.alexandrite_stone === 24 && /: Shining Secrets: 1 of 2 Alexandrite from the bank now, /.test(d.why), said(d)]);
}
// ── D ──
{
  const at = { Fourth: { ...ROCKS, gold: 1000 } };
  const a = step("Fourth", worldOf({ at, done: ["master_miner"] }));
  cases.push(["13. D: master_miner done, Fourth on the island, the second gem's stones short — `isle` on the stones' leaf, no fare", a.reason?.rule === "isle" && a.target === "src:alexandrite_stone" && !a.toll && onIsle(a.place) && /^worker, on the island: supply: Alexandrite Stone: .*; stays on the island: /.test(a.why), said(a)]);
  const b = step("Fourth", worldOf({ at, done: ["master_miner"], shut: true })), c = step("Fourth", worldOf({ at, done: ["master_miner"], stage: (s) => ({ ...s, achievements: (s.achievements ?? []).filter((x) => x !== "shining_secrets") }) }));
  cases.push(["14. D: the island's bank shut — no stay; shining_secrets off the list — no stay", b.reason?.rule !== "isle" && c.reason?.rule !== "isle", `${said(b)}\n     ${said(c)}`]);
}
{
  // the day's offerings made Fourth's: the alchemy lane its own (alchemy 50, Third's 1) — dated work of the stones' holder
  const alch = (w: World): World => ({ ...w, characters: w.characters.map((c) => (c.name === "Fourth" ? { ...c, alchemy_level: 50 } : c.name === "Third" ? { ...c, alchemy_level: 1 } : c)) });
  const at = { Fourth: { ...ROCKS, gold: 1000 } }, a = step("Fourth", alch(worldOf({ at, done: ["master_miner"] }))), b = step("Fourth", alch(worldOf({ at, done: ["master_miner"], offer: true })));
  cases.push(["15. D: the same, the alchemy lane Fourth's — `isle` on the stones' leaf; the day's offerings due: it sails home for them",
    a.reason?.rule === "isle" && a.target === "src:alexandrite_stone" && b.reason?.rule === "fed" && /^worker, the day's offerings: /.test(b.why) && !onIsle(b.place), `${said(a)}\n     ${said(b)}`]);
}
// ── E ──
{
  const pots = { fire_res_potion: 200 };
  const sail = step("Fourth", worldOf({ bank: { ...NO_C, ...pots }, stage: (s) => ({ ...s, achievements: (s.achievements ?? []).filter((x) => x !== "adamantite_mastery" && x !== "shining_secrets") }) }));
  // its sailed step as 12-15's: master_miner the one work of a stage that lists it alone (no craft trained) — today's rule, the fare paid
  const flown = step("Fourth", worldOf({ bank: { ...NO_C, ...pots }, stage: (s) => ({ ...s, achievements: ["master_miner", "secure_the_island"], crafts: {}, train: undefined }) }));
  const isle = worldOf({ bank: pots, at: { Fourth: { ...ROCKS, gold: 1000 } }, current: { Fourth: flown } }), home = worldOf({ bank: pots, current: { Fourth: sail } });
  const fi = step("First", isle), fh = step("First", home);
  const inFarm = (s: Step): boolean => !!s.party?.farm && s.party.members.some((m) => m.name === "Fourth");
  const raid = (w: World): string => `${JSON.stringify(partyWants(w) ?? null)} · ${kitWhy(w, "enchanted_fairy")}`;
  cases.push(["16. E: 12-15's case — Fourth on its sailed step is not pulled, said; at home on `need`, pulled as before; the raid's read the same",
    flown.reason?.rule === "today" && flown.toll?.gold === 2000 && !inFarm(fi) && /Fourth is behind a fare \(master_miner\)/.test(fi.why) && sail.reason?.rule === "need" && fh.reason?.rule === "farm" && inFarm(fh) && raid(isle) === raid(home),
    `Fourth's sailed step: ${said(flown)}\n     First, Fourth so: ${said(fi)} …${fi.why.slice(200)}\n     Fourth at home: ${said(sail)}\n     First: ${said(fh)}\n     the raid: ${raid(isle).slice(0, 200)}`]);
}
// ── F ──
{
  const fy = await load("world-2026-12-14-1406.json"), ev = eventOf("magic_apparition")!, t = Date.parse("2026-12-14T14:37:00Z");
  const e = spawnOf(ev, t)!;
  const farm = (n: string): Step => ({ key: `party:rosenblood@${n}#1`, target: "party:rosenblood", character: n, as: "objective", work: { kind: "kill", monster: "rosenblood" }, units: 29, hours: 1.5, score: 0, why: "fighter, at the cap: the farm: Rosenblood", reason: { rule: "farm" }, party: { key: "party:rosenblood@First#1", boss: "rosenblood", leader: "First", avg: 46, p: 0.94, turns: 70, members: ["First", "Second", "Fourth"].map((name) => ({ name, wear: {}, withdraw: {} })), farm: true } }) as Step;
  const current = { First: farm("First"), Second: farm("Second"), Fourth: farm("Fourth") };
  const w = { ...worldOf({ base: fy, current }), now: t, events: [e] };
  const p = eventMembers(e, w), member = p.members.some((m) => m.name === "Second");
  const after = step("First", { ...w, current: { First: farm("First"), Fourth: farm("Fourth") }, away: { Second: "an event's trip" } });
  cases.push(["17. F: the Magic Apparition of 12-14 14:37, the farm's step running — Second is the spawn's member; on its trip the farm does not pull it back",
    member && !/in a party's step/.test(p.line) && !(after.party?.members ?? []).some((m) => m.name === "Second"), `${p.line.slice(p.line.indexOf("members:"), p.line.indexOf("members:") + 400)}\n     First, Second away: ${said(after)}`]);
}

let failed = 0;
for (const [name, ok, detail] of cases.sort((a, b) => parseInt(a[0]) - parseInt(b[0]))) { if (!ok) failed++; console.log(`${ok ? "ok  " : "FAIL"} ${name}\n     ${detail}`); }
console.log(failed ? `check-near-end: ${failed} of ${cases.length} failed` : `check-near-end: ${cases.length} cases ok`);
process.exit(failed ? 1 : 0);
