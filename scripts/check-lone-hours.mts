// Task 115: the cook's lone hours — the stage's `lone` ({ "<worker>": <hours a UTC day> }) opens a named worker's lone fight in its
// fallback's place though its fallback's product is asked, until its lone steps of the UTC day (World.lone) have run that many hours;
// then the fallback as today. On the live copy of 12-13 12:57 UTC (scripts/fixtures/world-2026-12-13-1257.json) with Third's raw
// cooked and the spawn's stock laid in (check-free-hours case 2: Third at home, fishing at the stage's number, its Salmon the
// fighters' Cooked Salmon, nothing dated):
//   1. no field, and { Third: 0 }: the fallback, as today;
//   2. { Third: 4 }, 0 h run today: the lone fight, its why "…; its Salmon asked (… banked); …; 0 of 4 h today (the stage's lone)";
//   3. 3.5 h run: a step of half an hour at most; 4 h run: the fallback, "…; its lone hours are spent (4 of 4 h today)"; 4 h run
//      yesterday (past 00:00 UTC): the lone fight again;
//   4. a cook step (its raw in the bank), dated work (the spawn's stock to brew), the island (check-island case 14's World): that
//      step, not the lone fight;
//   5. Third at combat 50: the capped kill rules in the same place ("worker, at the cap: …; 0 of 4 h today (the stage's lone)"),
//      cut inside the same count, spent at 4 h;
//   6. { Second: 2 }: Second's own test opens its lone fight with no count (its step as with no field); Second's and Fourth's steps
//      the same with { Third: 4 } as with none;
//   7. the reader: a value that is no number from 0 up named and left out ("5: lone.Fifth (not a number)"); a name that is no worker
//      that is on, the Stage card's line ("…: lone.First (not a worker)");
//   8. the forward model counts its own (advance): a lone step's hours at its end, one ending past 00:00 UTC its part after it, the
//      next decision's why the count; a fallback step none.
// On 9a055ef cases 2, 3, 5, 7 and 8 fail. node --import tsx scripts/check-lone-hours.mts
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { rank } from "../src/plan/planner/decide";
import { advance } from "../src/plan/planner/forward";
import * as C from "../src/plan/planner/consumables";
import * as S from "../src/plan/planner/stage";
import type { Character } from "../src/types/api";
import type { Step, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const load = async (f: string): Promise<World> => (JSON.parse(await readFile(`scripts/fixtures/${f}`, "utf8")) as { world: World }).world;
const fx = await load("world-2026-12-13-1257.json");
const cfg = (w: World): World["config"] => ({ ...DEFAULTS, ...w.config, on: { ...DEFAULTS.on, ...w.config.on } }) as World["config"];
const day = (t: number): string => new Date(t).toISOString().slice(0, 10);
type O = { bank?: Record<string, number>; set?: Record<string, Partial<Character>>; lone?: Record<string, number> | null; ran?: number; ranDay?: string };
const worldOf = (w0: World, o: O = {}): World => {
  const bank = w0.bank.filter((b) => !(b.code in (o.bank ?? {})));
  for (const [code, quantity] of Object.entries(o.bank ?? {})) if (quantity > 0) bank.push({ code, quantity });
  return {
    ...w0, bank, characters: w0.characters.map((c) => ({ ...c, ...(o.set?.[c.name] ?? {}) }) as Character), config: cfg(w0),
    stages: w0.stages!.map((s) => (o.lone ? { ...s, lone: o.lone } : s)),
    ...(o.ran != null ? { lone: { day: o.ranDay ?? day(w0.now), sec: { Third: o.ran } } } : {}),
  } as World;
};
const home = { bank: { salmon: 0, small_health_potion: 200 } }; // check-free-hours case 2: its raw cooked, the spawn's stock laid in
const said = (s: Step): string => `[${s.reason?.rule}] ${s.target} ${s.units} (${(s.hours * 60).toFixed(0)} min) — ${s.why.slice(0, 330)}`;
const cases: [string, boolean, string][] = [];
const third = (o: O): Step => rank("Third", worldOf(fx, { ...home, ...o })).step;
const LONE = /^worker, its free hours: combat 36 → 50: .+ XP a kill .*; its Salmon asked \([\d,]+ banked\); .*; 0 of 4 h today \(the stage's lone\)/;

{
  const a = third({}), b = third({ lone: { Third: 0 } });
  cases.push(["1. no field, and { Third: 0 }: the fallback, as today", a.reason?.rule === "fallback" && a.target === "fallback:fishing" && /Salmon at fishing 50/.test(a.why) && b.why === a.why && b.reason?.rule === "fallback", `${said(a)}\n     ${said(b)}`]);
}
{
  const s = third({ lone: { Third: 4 } });
  cases.push(["2. { Third: 4 }, 0 h run today: the lone fight, its why's count; a chunk of at most what is left", s.reason?.rule === "lone" && s.work.kind === "kill" && s.target === "lvl:combat:37" && LONE.test(s.why) && s.hours <= 4 && !s.withdraw?.gold && !s.toll, said(s)]);
}
{
  const a = third({ lone: { Third: 4 }, ran: 3.5 * 3600 }), b = third({ lone: { Third: 4 }, ran: 4 * 3600 }), c = third({ lone: { Third: 4 }, ran: 4 * 3600, ranDay: day(fx.now - 864e5) });
  const full = third({ lone: { Third: 4 } });
  cases.push(["3. 3.5 h run: a step of half an hour at most; 4 h: the fallback, said; past 00:00 UTC: the lone fight again",
    a.reason?.rule === "lone" && a.hours <= 0.5 + 1e-9 && a.units < full.units && /; 3\.5 of 4 h today \(the stage's lone\)/.test(a.why)
      && b.reason?.rule === "fallback" && /Salmon at fishing 50, .*; its lone hours are spent \(4 of 4 h today\)$/.test(b.why)
      && c.reason?.rule === "lone" && c.why === full.why,
    `${said(a)}\n     ${said(b)}\n     ${said(c)}`]);
}
{
  const cook = rank("Third", worldOf(fx, { bank: { small_health_potion: 200 }, lone: { Third: 4 } })).step; // its raw in the bank
  const dated = rank("Third", { ...worldOf(fx, { ...home, lone: { Third: 4 } }), offerings: [{ code: "health_potion", quantity: 20, name: "Fourth" }] }).step; // the day's offerings
  // check-island case 14: on the island, its bank open, a listed objective's gather there, the cooked stock over half the day
  const f104 = await load("world-2026-12-12-2240.json"), BANK = { x: -2, y: 19, layer: "overworld" };
  let w: World = { ...f104, characters: f104.characters.map((c) => (c.name === "Third" ? ({ ...c, ...BANK, gold: 1000 } as Character) : c)),
    bank: [...f104.bank.filter((b) => b.code !== "cooked_salmon"), { code: "cooked_salmon", quantity: 3000 }],
    achievements: f104.achievements.map((a) => (a.code === "secure_the_island" ? { ...a, completed_at: new Date(f104.now).toISOString(), objectives: a.objectives.map((x) => ({ ...x, progress: x.total })) } : a)),
    current: {}, blocked: {}, events: [], stocks: undefined, config: cfg(f104),
    stages: f104.stages!.map((s) => (s.name.startsWith("5") ? { ...s, achievements: [...(s.achievements ?? []), "master_fisherman"], lone: { Third: 4 } } : { ...s, lone: { Third: 4 } })) };
  for (let i = 0; i < 2; i++) w = { ...w, stocks: C.stocksOf(w) };
  const isle = rank("Third", w).step;
  cases.push(["4. a cook step, dated work, the island: that step, not the lone fight",
    cook.reason?.rule === "cook" && dated.reason?.rule === "fed" && /^worker, the day's offerings: /.test(dated.why) && isle.reason?.rule === "isle",
    `${said(cook)}\n     ${said(dated)}\n     ${said(isle)}`]);
}
{
  const at50 = { Third: { level: 50, xp: 0, max_xp: 56000 } };
  const a = third({ set: at50, lone: { Third: 4 } }), b = third({ set: at50, lone: { Third: 4 }, ran: 3.5 * 3600 }), c = third({ set: at50, lone: { Third: 4 }, ran: 4 * 3600 }), d = third({ set: at50 });
  const capped = (s: Step): boolean => ["kit", "objective", "train-kill", "ahead", "train-ahead"].includes(s.reason?.rule ?? "") && s.work.kind === "kill" && /^worker, at the cap: /.test(s.why);
  cases.push(["5. Third at 50: the capped kill rules in the same place, inside the same count",
    capped(a) && /; 0 of 4 h today \(the stage's lone\); wins /.test(a.why) && a.hours > 0.5 && capped(b) && b.hours <= 0.5 + 1e-9 && /; 3\.5 of 4 h today \(the stage's lone\)/.test(b.why)
      && c.reason?.rule === "fallback" && /its lone hours are spent \(4 of 4 h today\)$/.test(c.why) && d.reason?.rule === "fallback",
    `${said(a)}\n     ${said(b)}\n     ${said(c)}\n     no field: ${said(d)}`]);
}
{
  const s0 = rank("Second", worldOf(fx, home)).step, s2 = rank("Second", worldOf(fx, { ...home, lone: { Second: 2 } })).step, s3 = rank("Second", worldOf(fx, { ...home, lone: { Third: 4 } })).step;
  const f0 = rank("Fourth", worldOf(fx, home)).step, f3 = rank("Fourth", worldOf(fx, { ...home, lone: { Third: 4 } })).step;
  cases.push(["6. { Second: 2 }: Second's own test, no count; Second and Fourth the same with { Third: 4 }",
    s0.reason?.rule === "lone" && s2.why === s0.why && s2.units === s0.units && !/the stage's lone/.test(s2.why) && s3.why === s0.why && f3.why === f0.why && f3.target === f0.target,
    `${said(s2)}\n     Fourth: ${said(f3)}`]);
}
{
  const p = S.parseStages(JSON.stringify({ stages: [{ name: "5", fighters: 50, lone: { Third: 4, Fifth: "x", Second: -1 } }] }));
  const w = worldOf(fx, { ...home, lone: { Third: 4, First: 2 } }), off = (S as { loneOff?: (w: World) => string[] }).loneOff?.(w) ?? [];
  cases.push(["7. the reader: a value no number from 0 up left out and named; a name that is no worker that is on, the card's line",
    JSON.stringify(p.stages[0].lone) === JSON.stringify({ Third: 4 }) && p.unknown.includes("5: lone.Fifth (not a number)") && p.unknown.includes("5: lone.Second (not a number)") && off.length === 1 && /: lone\.First \(not a worker\)$/.test(off[0]),
    `lone ${JSON.stringify(p.stages[0].lone)}; ${p.unknown.join(", ")}; card: ${off.join(", ")}`]);
}
{
  // the forward model counts its own (forward.ts advance): a lone step at its end; one that ends past 00:00 UTC its part after it (to its end: the day's offerings
  // the model plays at midnight in it)
  const w = worldOf(fx, { ...home, lone: { Third: 4 } }), s = rank("Third", w).step, fb = third({});
  const at = (t: number): World => ({ ...w, now: t, clock: { ...w.clock, Third: t } }), ran = (x: World): number => x.lone?.sec.Third ?? 0;
  const a = advance(at(w.now), s), end = a.clock!.Third, mid = Date.parse(day(w.now)) + 864e5, b = advance(at(mid - s.hours * 3600e3 + 600e3), s), c = advance(at(w.now), fb);
  const next = rank("Third", { ...a, now: end, current: {} }).step;
  cases.push(["8. the forward model counts its own: a lone step at its end, the part past 00:00 UTC; a fallback none",
    Math.abs(ran(a) - s.hours * 3600) < 1 && a.lone?.day === day(end) && b.lone?.day === day(mid) && Math.abs(ran(b) - Math.min(s.hours * 3600, (b.clock!.Third - mid) / 1000)) < 1 && ran(b) < s.hours * 3600 && !c.lone
      && new RegExp(`; ${Math.round(s.hours * 10) / 10} of 4 h today \\(the stage's lone\\)`).test(next.why),
    `${(ran(a) / 3600).toFixed(2)} h after a step of ${s.hours.toFixed(2)} h; ending 10 min of its work past 00:00 UTC: ${(ran(b) / 3600).toFixed(2)} h on ${b.lone?.day}; the next: ${said(next)}`]);
}

let bad = 0;
for (const [name, ok, detail] of cases) { if (!ok) bad++; console.log(`${ok ? "ok  " : "FAIL"} ${name}\n     ${detail}`); }
console.log(bad ? `check-lone-hours: ${bad} of ${cases.length} failed` : `check-lone-hours: ${cases.length} cases ok`);
process.exit(bad ? 1 : 0);
