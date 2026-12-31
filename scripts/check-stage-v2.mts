// S10-19: the plan file's second reading (`"v": 2`; plan/planner/stage.ts, docs/season10/plan-file.md part C). Made-up worlds of the
// core (pure, no harness) from the live World of 16:35 UTC on 11-27 (scripts/fixtures/world-2026-11-27-1635.json: First and Fifth,
// the fighters, at combat 31; Third gearcrafting 30, cooking 39; Fourth combat 25) under this tree's DEFAULTS:
//   1. the parse: the design's example opening.json (docs/season10/plan) — four stages, two lines after them, `from` kept, the budget
//      and a line's noCookAhead read (S10-20: check-budget 5), nothing left out; a v1 file names the v2 fields and is read as before; a `v` that is neither 2
//      nor none does not parse; the second example, to-35.json: its `done` line in force until lich_please is done, its skip line;
//   2. the stage in force and the lines over it at given levels (opening.json): the first stage whose `until` has not come, none past
//      the last; a line in force until its own `until`;
//   3. a line over the stage: a map key or a number wins, a list adds, the earlier line over the later;
//   4. each kind of `until`: every fighter's level, a skill's highest, a hero's combat, an achievement done, codes held;
//   5. a stage and a line with no `until` (or one of no kind) are named and left out; an empty v2 file is no stage;
//   6. `skip` over `pieces`, `train` and `achievements`: off the merged lists, no objective ("skipped by a line");
//   7. the five preferences, v2 beside the same stage read as v1: every open achievement an objective, `crafts` a floor, `fishing`
//      holds no cook, a slot with no listed piece in reach is the engine's, a list of recipes none can be made is the picker's;
//   8. the ratio (S10-21): 1 for every set while a v2 stage's `pieces` stands (a piece off it, or none in reach, too), 0.85 with no list in force.
// node --import tsx scripts/check-stage-v2.mts
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { catalog, loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { candidatesOf, ratioOf } from "../src/plan/planner/gear";
import { noHunt } from "../src/plan/planner/pick";
import { parseStages, reached, stageOf } from "../src/plan/planner/stage";
import { isDone, targetsOf, unhandledOf } from "../src/plan/planner/targets";
import { craftTarget, trainPick } from "../src/plan/planner/train";
import type { Character } from "../src/types/api";
import type { Stage, Until, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const lx = (JSON.parse(await readFile("scripts/fixtures/world-2026-11-27-1635.json", "utf8")) as { world: World }).world;
const HEROES = lx.characters.map((c) => c.name);
const worldOf = (stages?: Stage[], patch: Record<string, Partial<Character>> = {}): World => ({
  ...lx, current: {}, bankSlots: undefined, ...(stages ? { stages } : {}),
  characters: lx.characters.map((c) => ({ ...c, ...patch[c.name] }) as Character),
  config: { ...DEFAULTS, ...lx.config, on: { ...DEFAULTS.on, ...lx.config.on } } as World["config"],
});
const fighters = (level: number, more: Partial<Character> = {}): Record<string, Partial<Character>> => ({ First: { level, ...more }, Fifth: { level, ...more } });
const v2 = (o: Record<string, unknown>): string => JSON.stringify({ v: 2, ...o });
const parse = (text: string) => parseStages(text, HEROES);
const cases: [string, boolean, string][] = [];
const j = (x: unknown): string => JSON.stringify(x);

// 1. the parse
const opening = parse(await readFile("docs/season10/plan/opening.json", "utf8"));
{
  const v1 = parse(JSON.stringify({ lines: [], budget: {}, stages: [{ name: "a", fighters: 10, until: { level: 10 }, from: "x", skip: ["novice"], pieces: ["copper_helmet"] }, { name: "b", fighters: 20 }] }));
  let bad = "";
  try { parse(JSON.stringify({ v: 3, stages: [] })); } catch (e) { bad = (e as Error).message; }
  cases.push(["1. the parse: opening.json's four stages and two lines, `from` kept, the budget and the line's noCookAhead read; v1 names the v2 fields; v 3 refused",
    opening.stages.length === 6 && opening.stages.slice(4).every((s) => s.line) && opening.stages.slice(0, 4).every((s) => !s.line && !!s.until && s.from?.startsWith("book "))
      && j(opening.unknown) === j([]) && !!opening.budget && j(opening.stages.find((s) => s.name === "line 1")?.noCookAhead) === j(["cooked_gudgeon"]) && opening.stages[0].fighters === 10
      && v1.stages.length === 2 && !v1.stages[0].until && !v1.stages[0].skip && j(v1.stages[0].pieces) === j(["copper_helmet"])
      && ["lines (a v2 field)", "budget (a v2 field)", "a: until (a v2 field)", "a: from (a v2 field)", "a: skip (a v2 field)"].every((u) => v1.unknown.includes(u)) && bad.startsWith("v 3"),
    `opening: ${opening.stages.map((s) => `${s.name}${s.line ? " (line)" : ""}`).join(", ")}; left out: ${opening.unknown.join("; ")} · v1 left out: ${v1.unknown.join("; ")} · v 3: ${bad}`]);
}

// 1b. the second example, to-35.json
{
  const p = parse(await readFile("docs/season10/plan/to-35.json", "utf8"));
  const lich = (done: boolean): World => { const w = worldOf(p.stages, fighters(31)); return { ...w, achievements: w.achievements.filter((a) => a.code !== "lich_please").concat([{ code: "lich_please", points: 0, objectives: [{ type: "combat_kill", target: "lich", progress: done ? 1 : 0, total: 1 }], completed_at: done ? new Date(w.now).toISOString() : null } as unknown as World["achievements"][number]]) }; };
  const open = stageOf(lich(false)), done = stageOf(lich(true));
  cases.push(["1b. to-35.json: the lich's line in force until lich_please is done (its pieces and achievement added), the skip line to the cap",
    j(p.unknown) === j([]) && open?.name === "1: fighters to 35" && open.pieces?.includes("obsidian_helmet") === true && open.achievements?.[0] === "lich_please" && open.achievements.includes("ecologist")
      && j(open.skip) === j(["making_a_nether_portal", "palm_paradise", "tasks_coins_fan"]) && done?.name === open.name && !done.pieces?.includes("obsidian_helmet") && !done.achievements?.includes("lich_please") && !!done.skip,
    `left out: ${p.unknown.join("; ")} · open: ${j(open?.pieces)} ${j(open?.achievements)} skip ${j(open?.skip)} · done: ${j(done?.pieces)} ${j(done?.achievements)}`]);
}

// 2. the stage in force and the lines over it (opening.json; every cook under 20 keeps line 1, the cooking line, in force)
{
  const cook = (n: number): Record<string, Partial<Character>> => Object.fromEntries(HEROES.map((h) => [h, { cooking_level: n }]));
  const at = (level: number, cooking = 10): Stage | undefined => stageOf(worldOf(opening.stages, { ...cook(cooking), ...fighters(level, { cooking_level: cooking }) }));
  const s5 = at(5), s15 = at(15), s22 = at(22), s30 = at(30), s30c = at(30, 25);
  cases.push(["2. in force: to 10 at 5 with the skip; to 20 at 15, amateur_miner off its list; to 25 at 22, the skip ended; at 30 the cooking line alone; none once it ends too",
    s5?.name === "to 10" && s5.v === 2 && j(s5.skip) === j(["amateur_miner"]) && s15?.name === "to 20" && j(s15.achievements) === j(["king_of_the_forest", "slimed_to_none"])
      && s22?.name === "to 25" && !s22.skip && s30?.name === "lines" && !s30.pieces && !s30.achievements && s30c === undefined,
    `5: ${s5?.name} skip ${j(s5?.skip)} · 15: ${s15?.name} ${j(s15?.achievements)} · 22: ${s22?.name} skip ${j(s22?.skip)} · 30: ${s30?.name ?? "none"} · 30, cooks at 25: ${s30c?.name ?? "none"}`]);
}

// 3. a line over the stage
{
  const p = parse(v2({ stages: [{ name: "s", until: { level: 50 }, crafts: { gearcrafting: 10, weaponcrafting: 10 }, pieces: ["copper_helmet"], short: 2 }],
    lines: [{ until: { level: 50 }, crafts: { gearcrafting: 20 }, pieces: ["iron_sword"], short: 5 }, { until: { level: 50 }, crafts: { gearcrafting: 30, jewelrycrafting: 15 }, pieces: ["copper_boots", "iron_sword"], short: 9 }] }));
  const s = stageOf(worldOf(p.stages));
  cases.push(["3. a key or a number of a line wins, a list adds, the earlier line wins",
    s?.name === "s" && j(s.crafts) === j({ gearcrafting: 20, weaponcrafting: 10, jewelrycrafting: 15 }) && s.short === 5 && j([...s.pieces!].sort()) === j(["copper_boots", "copper_helmet", "iron_sword"]) && !p.unknown.length,
    `${j(s?.crafts)} · short ${s?.short} · pieces ${j(s?.pieces)} · left out: ${p.unknown.join("; ") || "none"}`]);
}

// 4. each kind of until, on the fixture as it is
{
  const w = worldOf();
  const done = w.achievements.find((a) => isDone(a))!, open = w.achievements.find((a) => !isDone(a))!;
  const first = w.characters.find((c) => c.name === "First")!, worn = first.weapon_slot;
  const wornN = (w.bank.find((b) => b.code === worn)?.quantity ?? 0) + w.characters.filter((c) => c.weapon_slot === worn).length + w.characters.reduce((t, c) => t + (c.inventory ?? []).reduce((u, x) => u + (x.code === worn ? x.quantity : 0), 0), 0);
  const banked = w.bank.find((b) => b.quantity > 1 && b.code !== worn)!;
  const cookTop = Math.max(...w.characters.map((c) => c.cooking_level));
  const rows: [Until, boolean][] = [
    [{ level: 31 }, true], [{ level: 32 }, false], [{ level: cookTop, skill: "cooking" }, true], [{ level: cookTop + 1, skill: "cooking" }, false],
    [{ level: 25, hero: "Fourth" }, true], [{ level: 26, hero: "Fourth" }, false], [{ done: done.code }, true], [{ done: open.code }, false],
    [{ held: { [banked.code]: banked.quantity } }, true], [{ held: { [banked.code]: banked.quantity + 1 } }, false], [{ held: { [worn]: wornN } }, true], [{ held: { [worn]: wornN + 1 } }, false],
  ];
  const got = rows.map(([u, want]) => [u, reached(u, w), want] as const);
  // and each kind through the parser: a known code and name, a skill, one key of the three
  const kinds = parse(v2({ stages: [{ name: "a", until: { level: 10, skill: "cooking" } }, { name: "b", until: { level: 10, hero: "Fourth" } }, { name: "c", until: { done: open.code } }, { name: "d", until: { held: { [banked.code]: 2 } } }] }));
  cases.push(["4. each kind of until: every fighter's level, a skill's highest, a hero's combat (a worker's level counts for no fighter), done, held (banked, in bags and worn)",
    got.every(([, r, want]) => r === want) && kinds.stages.length === 4 && !kinds.unknown.length,
    got.map(([u, r, want]) => `${j(u)} ${r}${r === want ? "" : ` (want ${want})`}`).join("; ") + ` · parsed ${kinds.stages.length} of 4`]);
}

// 5. no until, an until of no kind, an empty file
{
  const p = parse(v2({ stages: [{ name: "s1", until: { level: 10 } }, { name: "s2", pieces: ["copper_helmet"] }, { name: "s3", fighters: 20, until: { level: 20 } }, { name: "s4", until: { level: 20 }, skip: ["novice"] }],
    lines: [{ pieces: ["iron_sword"] }, { until: { level: 0 } }, { until: { done: "no_such_achievement" } }, { until: { held: { iron_sword: 1 }, level: 5 } }, { until: { level: 5, skill: "combat" } }, { until: { level: 5, hero: "Nobody" } }] }));
  const empty = parse(v2({ stages: [] }));
  const want = ["s2: no until: left out", "s3: fighters (v2 reads until)", "s4: skip (a line's only)", "line 1: no until: left out", "line 2: until {\"level\":0} (not a level, done or held): left out",
    "line 3: until {\"done\":\"no_such_achievement\"} (not a level, done or held): left out", "line 4: until {\"held\":{\"iron_sword\":1},\"level\":5} (not a level, done or held): left out",
    "line 5: until {\"level\":5,\"skill\":\"combat\"} (not a level, done or held): left out", "line 6: until {\"level\":5,\"hero\":\"Nobody\"} (not a level, done or held): left out"];
  cases.push(["5. a stage or a line with no until, or one of no kind, is named and left out; an empty v2 file is no stage",
    j(p.stages.map((s) => s.name)) === j(["s1", "s3", "s4"]) && !p.stages[2].skip && want.every((u) => p.unknown.includes(u)) && p.unknown.length === want.length && !empty.stages.length && stageOf(worldOf(empty.stages)) === undefined,
    `kept ${p.stages.map((s) => s.name).join(", ")}; left out: ${p.unknown.join("; ")}; empty: ${empty.stages.length} stages`]);
}

// 6. skip over pieces, train and achievements
const w0 = worldOf();
const opens = w0.achievements.filter((a) => !isDone(a) && targetsOf(w0).some((t) => t.achievement === a.code)).map((a) => a.code);
{
  const [a1, a2] = opens;
  const recipes = [...catalog().items.values()].filter((i) => i.craft?.skill === "gearcrafting" && i.craft.level <= 5).map((i) => i.code).slice(0, 2);
  const file = (skip?: string[]): Stage[] => parse(v2({ stages: [{ name: "s", until: { level: 50 }, pieces: ["copper_ring", "iron_sword"], achievements: [a1, a2], train: { gearcrafting: recipes } }],
    lines: skip ? [{ until: { level: 50 }, skip }] : [] })).stages;
  const w = worldOf(file(["iron_sword", recipes[0], a1])), s = stageOf(w);
  const un = unhandledOf(w).find((u) => u.achievement === a1);
  cases.push(["6. skip: the piece off `pieces`, the recipe off `train`, the achievement off `achievements` and no objective",
    j(s?.pieces) === j(["copper_ring"]) && j(s?.train) === j({ gearcrafting: [recipes[1]] }) && j(s?.achievements) === j([a2]) && !targetsOf(w).some((t) => t.achievement === a1) && un?.why === "skipped by a line"
      && targetsOf(worldOf(file())).some((t) => t.achievement === a1),
    `pieces ${j(s?.pieces)} · train ${j(s?.train)} · achievements ${j(s?.achievements)} · ${a1}: ${un?.why ?? "an objective"}`]);
}

// 7. the five preferences: the same stage read as v2 and as v1
{
  const as = (version: 1 | 2, st: Record<string, unknown>): Stage[] => parse(version === 2 ? v2({ stages: [{ name: "s", until: { level: 50 }, ...st }] }) : JSON.stringify({ stages: [{ name: "s", fighters: 50, ...st }] })).stages;
  const ach = { achievements: [opens[0]] };
  const t2 = targetsOf(worldOf(as(2, ach))).filter((t) => t.achievement).length, t1 = targetsOf(worldOf(as(1, ach))).filter((t) => t.achievement).length, t0 = targetsOf(w0).filter((t) => t.achievement).length;
  const cr = { crafts: { gearcrafting: 5, jewelrycrafting: 45 } }, c2 = worldOf(as(2, cr)), c1 = worldOf(as(1, cr));
  const fish = { gathering: { fishing: 50 } }, cookOf = w0.characters.find((c) => noHunt(c, worldOf(as(1, fish))));
  const helm = [...catalog().items.values()].find((i) => i.type === "helmet" && i.level > 40)!.code; // nobody of 31 wears it
  const slot = { pieces: [helm] }, f0 = candidatesOf(w0.characters[0], w0).fight, f2 = candidatesOf(w0.characters[0], worldOf(as(2, slot))).fight, f1 = candidatesOf(w0.characters[0], worldOf(as(1, slot))).fight;
  const third = w0.characters.find((c) => c.name === "Third")!;
  const mk = (code: string, version: 1 | 2) => trainPick("gearcrafting", third, worldOf(as(version, { train: { gearcrafting: [code] } })));
  const none = [...catalog().items.values()].filter((i) => i.craft?.skill === "gearcrafting" && i.craft.level <= third.gearcrafting_level).map((i) => i.code).find((c) => !!mk(c, 1)?.waits);
  const p0 = trainPick("gearcrafting", third, w0), p2 = none ? mk(none, 2) : undefined, p1 = none ? mk(none, 1) : undefined;
  cases.push(["7. preferences: every open achievement an objective (v1: the listed); crafts a floor (v1: the number, 0 unnamed); fishing holds no cook; an empty slot of the list the engine's; a list none can be made the picker's",
    t2 === t0 && t1 < t0 && craftTarget(c2, "gearcrafting") === craftTarget(w0, "gearcrafting") && craftTarget(c2, "jewelrycrafting") === 45 && craftTarget(c2, "weaponcrafting") === craftTarget(w0, "weaponcrafting")
      && craftTarget(c1, "gearcrafting") === 5 && craftTarget(c1, "weaponcrafting") === 0 && !!cookOf && !noHunt(cookOf, worldOf(as(2, fish)))
      && j([...f2].sort()) === j([...f0].sort()) && f0.length > 0 && !f1.length && !!none && p2?.code === p0?.code && !p2?.waits && p1?.code === none,
    `objectives v2 ${t2} · v1 ${t1} · none ${t0}; craftTarget v2 gear ${craftTarget(c2, "gearcrafting")} jewel ${craftTarget(c2, "jewelrycrafting")} weapon ${craftTarget(c2, "weaponcrafting")} (none ${craftTarget(w0, "gearcrafting")}/${craftTarget(w0, "weaponcrafting")}), v1 ${craftTarget(c1, "gearcrafting")}/${craftTarget(c1, "weaponcrafting")}; `
      + `the cook held: v1 ${cookOf?.name ?? "nobody"}, v2 ${cookOf && noHunt(cookOf, worldOf(as(2, fish))) ? "held" : "free"}; First's candidates with ${helm}: v2 ${f2.length}, none ${f0.length}, v1 ${f1.length}; `
      + `train on ${none ?? "?"}: v2 ${p2?.code ?? "none"}, none ${p0?.code ?? "none"}, v1 ${p1?.code ?? "none"}${p1?.waits ? ` (waits: ${p1.waits})` : ""}`]);
}

// 8. the ratio: a set with a piece off the list is weighed at 1 (ratioOf takes no set); none in force, none listed, past the last until: 0.85
{
  const helm = [...catalog().items.values()].find((i) => i.type === "helmet" && i.level > 40)!.code; // out of reach of every hero at 31
  const r = (text: string, level = 31): number => ratioOf(worldOf(parse(text).stages, fighters(level)));
  const rows: [string, number, number][] = [
    ["v2 list", r(v2({ stages: [{ name: "s", until: { level: 50 }, pieces: [helm] }] })), 1],
    ["v2 no list", r(v2({ stages: [{ name: "s", until: { level: 50 }, crafts: { gearcrafting: 5 } }] })), 0.85],
    ["v2 past its until", r(v2({ stages: [{ name: "s", until: { level: 30 }, pieces: [helm] }] })), 0.85],
    ["v2 list a skip emptied", r(v2({ stages: [{ name: "s", until: { level: 50 }, pieces: [helm] }], lines: [{ until: { level: 50 }, skip: [helm] }] })), 0.85],
    ["v1 list", r(JSON.stringify({ stages: [{ name: "s", fighters: 50, pieces: [helm] }] })), 1],
    ["no file", ratioOf(worldOf()), 0.85],
  ];
  cases.push(["8. the ratio: 1 under a v2 list for every set; 0.85 with no list, one a skip emptied, past the last until, with no file; a v1 list 1 as before",
    rows.every(([, got, want]) => got === want), rows.map(([n, got, want]) => `${n} ${got}${got === want ? "" : ` (want ${want})`}`).join("; ")]);
}

let bad = 0;
for (const [name, ok, detail] of cases) { console.log(`${ok ? "ok  " : "FAIL"} ${name}\n     ${detail}`); if (!ok) bad++; }
console.log(bad ? `${bad} of ${cases.length} cases failed` : `OK (${cases.length} cases)`);
process.exit(bad ? 1 : 0);
