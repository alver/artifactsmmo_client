// Task 048: the demon's hour, fed fighters, the workers in their lanes — on the zero-call service's World of 09:34 UTC on 11-29
// (scripts/fixtures/world-2026-11-29-0934.json: First at combat 39, Fifth at 37, stage 2, nothing running), every character on:
//   A1. the portal up, a listed piece short of obsidian alone (the gold shield, the cloak and the skirt in the bank, no obsidian) → the
//       admitted go, First at combat 41 (0 XP at the demon) among them, the verdict names the obsidian and the helmet; every
//       listed piece in the bank (and the crafts at the stage's numbers: task 078, a training's horns are its demand) →
//       today's verdict, "nobody needs it";
//   A2. the Stage card's needs: the gold shield's horns name the event, not up, and who would go; the conjurer cloak is asked;
//   A3. the cloak waits for the horns: no candidate serves it; with 8 horns in the bank its other materials are candidates;
//   B1. one drop, two workers (the Imp's obsidian, the bank's pieces out: Second about 96 s a win, Fourth about 200 s) → Second hunts, Fourth does
//       not; Fourth's lanes at the stage's levels → it may; Second's kill step of N kills runs N × its own seconds a win;
//   B2. the cooking holder (Third, fishing 23 of the stage's 40), no food in the bank, a drop it is admitted to → no kill
//       candidate; in its fishing's turn (task 061: a turn each by the chunk) its step the fishing lane;
//   C1. the cooked stock under the fighters' burn, raw beef, shrimp and chicken in the bank, First's fight step running with a
//       full take → Third's step the cook, the most healing (beef or shrimp);
//   C2. a worker's fight step (the Imp's obsidian): the cooked stock under the burn → sent with no food; over it → with its share.
// On 69df3d4 every case but A1's second half fails. node --import tsx scripts/check-demon.mts
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { itemName, loadCatalog, monster, resource } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { fightXp } from "../src/plan/xp";
import { rank } from "../src/plan/planner/decide";
import { eventMembers, eventOf, spawnOf } from "../src/plan/planner/events";
import { needsOf } from "../src/plan/planner/needs";
import { roleOf } from "../src/plan/planner/roles";
import { pickSource } from "../src/plan/planner/pick";
import { CHUNK_SEC } from "../src/plan/planner/config";
import type { Character } from "../src/types/api";
import type { Step, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-11-29-0934.json", "utf8")) as { world: World }).world;
const ALL = ["First", "Second", "Third", "Fourth", "Fifth"];
const COOKED = new Set(["cooked_rat_meat", "apple_pie", "cooked_trout", "cooked_wolf_meat", "cheese", "cooked_beef", "cooked_shrimp", "cooked_chicken", "cooked_gudgeon", "cooked_bass", "cooked_porkchop", "fried_eggs", "cookie"]);
const RAW = new Set(["raw_rat_meat", "apple", "egg", "trout", "raw_wolf_meat", "milk_bucket", "raw_beef", "shrimp", "raw_chicken", "gudgeon", "bass", "raw_porkchop"]);
function worldOf(o: { bank?: Record<string, number>; patch?: Record<string, Partial<Character>>; current?: World["current"]; noFood?: boolean; noRaw?: boolean } = {}): World {
  const out = (c: string): boolean => (!!o.noFood && COOKED.has(c)) || (!!o.noRaw && RAW.has(c)) || c in (o.bank ?? {});
  return {
    ...fx, current: o.current ?? {}, blocked: {}, bags: undefined, bankSlots: undefined, // task 052: a roomy bank — the tidy (the fighters' margin outdates level-20 gear) is not what this check tests
    bank: [...fx.bank.filter((b) => !out(b.code)), ...Object.entries(o.bank ?? {}).filter(([, q]) => q > 0).map(([code, quantity]) => ({ code, quantity }))],
    characters: fx.characters.map((c) => ({ ...c, ...o.patch?.[c.name] }) as Character),
    config: { ...fx.config, on: Object.fromEntries(ALL.map((n) => [n, true])) },
  };
}
const ch = (w: World, n: string): Character => w.characters.find((c) => c.name === n)!;
const mon = (s: Step | undefined): string | undefined => (s?.work.kind === "kill" ? s.work.monster : undefined);
const said = (s: Step): string => `${s.reason?.rule} ${s.target}${mon(s) ? ` (${mon(s)})` : ""} ×${s.units} ${(s.hours).toFixed(2)} h ${JSON.stringify(s.withdraw ?? {})}`;
const cases: [string, boolean, string][] = [];
const demon = eventOf("portal_demon")!, dm = monster("demon")!;
const live = (w: World) => { const e = spawnOf(demon, w.now)!; return { e, w: { ...w, events: [e] } as World }; };
// task 054: a wall's set by the hours it saves asks Fifth's wall at 44 here (the Cursed Tree: a Greater Dreadful Staff and a Conjurer
// Skirt), a step of minutes ahead of the work A3, B1 and C2 test — banked there, the wall asks nothing
const WALL44 = { greater_dreadful_staff: 1, conjurer_skirt: 1 };

// ── A1. the portal up: a listed piece short of obsidian alone → the admitted go, a fighter at 0 XP among them ──
{
  const held = { gold_shield: 1, conjurer_cloak: 1, conjurer_skirt: 1, piece_of_obsidian: 0, obsidian_bar: 0 };
  const a = live(worldOf({ bank: held, patch: { First: { level: 41 } } }));
  const p = eventMembers(a.e, a.w);
  const zero = p.members.filter((m) => roleOf(m.name, a.w) === "fighter" && fightXp(dm.level, dm.hp, dm.type, ch(a.w, m.name).level) <= 0).map((m) => m.name);
  cases.push(["A1. the portal up, a listed piece short of obsidian → the admitted go, a fighter at 0 XP among them, the verdict names the piece",
    zero.includes("First") && /Piece of Obsidian/.test(p.line) && /Obsidian Helmet/.test(p.line), `0 XP: ${zero.join(", ") || "none"}; ${p.line.slice(0, 600)}`]);
  // task 078: the stage's trainings at their numbers here — their horns (train.ts trainRoad) are the event's demand otherwise
  const b0 = live(worldOf({ bank: { ...held, obsidian_helmet: 2, gold_helm: 2, flying_boots: 2, greater_dreadful_staff: 2 }, patch: { First: { level: 41 } } }));
  const b = { ...b0, w: { ...b0.w, stages: b0.w.stages?.map((s) => ({ ...s, crafts: Object.fromEntries(Object.keys(s.crafts ?? {}).map((l) => [l, 1])) })) } };
  const q = eventMembers(b.e, b.w);
  cases.push(["A1. every listed piece in the bank → today's verdict", !q.members.length && /nobody needs it/.test(q.line), q.line.slice(0, 300)]);
}

// ── A2. the Stage card: the horns name the event and who would go; the cloak is asked ──
{
  const rows = needsOf(worldOf());
  const horn = rows.find((r) => r.code === "gold_shield")?.short.find((s) => s.code === "demon_horn");
  const cloak = rows.find((r) => r.code === "conjurer_cloak");
  cases.push(["A2. the gold shield's horns: event, not up, who would go; the cloak asked",
    horn?.event?.name === "Portal (Demon)" && horn.event.up === false && horn.event.who.length > 0 && !!cloak && cloak.for.length > 0,
    `horns: ${JSON.stringify(horn)}; cloak: ${cloak ? `for ${cloak.for.join(", ")}, ${cloak.work}` : "not asked"}`]);
}

// ── A3. the cloak waits for the horns ──
{
  const serves = (w: World): string[] => ALL.flatMap((n) => rank(n, w).supply.filter((c) => c.step.parent === "gear:conjurer_cloak").map((c) => `${n} ${c.target.key}`));
  const before = serves(worldOf({ bank: WALL44 })), after = serves(worldOf({ bank: { ...WALL44, demon_horn: 8 } }));
  cases.push(["A3. the cloak's other materials wait for its horns; with 8 horns in the bank they are candidates", !before.length && after.length > 0,
    `without horns: ${before.join(", ") || "none"}; with 8: ${after.join(", ") || "none"}`]);
}

// ── B1. one hunter a drop ──
{
  const w = worldOf({ bank: { ...WALL44, piece_of_obsidian: 0 } }); // the helmet short of obsidian, as on 11-28 (14 pieces cover it today)
  const hunts = (n: string, wx: World): boolean => rank(n, wx).supply.some((c) => c.target.key === "src:piece_of_obsidian" && mon(c.step) === "imp");
  const sec = (n: string, wx: World): number => { const s = pickSource("piece_of_obsidian", ch(wx, n), wx); return s ? s.sec : NaN; };
  const w2 = worldOf({ bank: { ...WALL44, piece_of_obsidian: 0 }, patch: { Fourth: { mining_level: 40, jewelrycrafting_level: 30 } } });
  const s = rank("Second", w).step, unit = (s.hours * 3600) / Math.max(1, s.units), own = s.fight?.sec ?? NaN;
  cases.push(["B1. one drop, two workers → the faster hunts, the slower not; at the stage's levels the slower may",
    hunts("Second", w) && !hunts("Fourth", w) && hunts("Fourth", w2) && sec("Second", w) < sec("Fourth", w),
    `Second ${Math.round(sec("Second", w))} s a kill, hunts ${hunts("Second", w)}; Fourth ${Math.round(sec("Fourth", w))} s, hunts ${hunts("Fourth", w)}; Fourth at mining 40: hunts ${hunts("Fourth", w2)}`]);
  cases.push(["B1. a worker's kill step of N kills is priced N × its own seconds a win", mon(s) === "imp" && Math.abs(unit - own) <= 0.15 * own,
    `Second: ${said(s)} — ${Math.round(unit)} s a kill planned, ${Math.round(own)} s a win by its verdict (the measured Imp: ${Math.round(fx.costs["kill:imp"]?.sec ?? NaN)} s)`]);
}

// ── B2. the cooking holder does not hunt ──
{
  // task 061 (B): its lanes take a turn each by the chunk — three clocks a chunk apart, one of them its fishing's turn
  const w = worldOf({ noFood: true, noRaw: true }), slot = Math.floor(w.now / (CHUNK_SEC * 1000));
  const rs = [0, 1, 2].map((k) => rank("Third", { ...w, now: (slot + k) * CHUNK_SEC * 1000 + 60_000 }));
  const kills = rs.flatMap((r) => r.supply.filter((c) => c.step.work.kind === "kill").map((c) => c.target.key));
  const isFish = (x: Step): boolean => x.work.kind === "gather" && resource(x.work.resource)?.skill === "fishing";
  const s = rs.map((r) => r.step).find(isFish) ?? rs[0].step;
  cases.push(["B2. the cooking holder, fishing under the stage's, no food in the bank → no kill; in its fishing's turn its step the fishing lane",
    !kills.length && isFish(s) && s.reason?.rule === "fed", `Third: ${rs.map((r) => said(r.step)).join(" | ")}; its kill candidates: ${kills.join(", ") || "none"}; ${s.why.slice(0, 200)}`]);
}

// ── C1. the cook runs ahead ──
{
  const base = worldOf({ noFood: true, noRaw: true, bank: { cooked_wolf_meat: 300, raw_beef: 500, shrimp: 500, raw_chicken: 500 } });
  const first = rank("First", base).step;
  const w = { ...base, current: { First: first } } as World;
  // task 053: a wall's piece whose materials the bank holds goes first (049's "a piece first": Fifth's Gold Platelegs at 44); the
  // cook is the step after it
  const s0 = rank("Third", w).step;
  const s = s0.reason?.rule === "fed" && s0.target.startsWith("gear:") ? rank("Third", { ...w, blocked: { ...w.blocked, [`${s0.target}@Third`]: { until: w.now + 3.6e6, why: "check" } } }).step : s0;
  cases.push(["C1. the cooked stock under the fighters' burn, raw in the bank → the cook's next step is the cook, the most healing",
    s.reason?.rule === "cook" && ["mat:cooked_beef", "mat:cooked_shrimp"].includes(s.target) && (first.withdraw?.cooked_wolf_meat ?? 0) > 0,
    `First running: ${said(first)}; Third: ${said(s)}; ${s.why.slice(0, 200)}`]);
}

// ── C2. a worker's food: none under the burn, its share over it ──
{
  const food = (s: Step): string[] => Object.keys(s.withdraw ?? {}).filter((c) => COOKED.has(c));
  const under = rank("Second", worldOf({ bank: { ...WALL44, piece_of_obsidian: 0 } })).step, over = rank("Second", worldOf({ bank: { ...WALL44, piece_of_obsidian: 0, cooked_beef: 30_000 } })).step; // task 129 (B): over the fighters' day (was 3,000: over their 3 h)
  cases.push(["C2. a worker's fight: the cooked stock under the burn → no food; over it → its share",
    mon(under) === "imp" && !food(under).length && mon(over) === "imp" && food(over).length > 0,
    `under: ${said(under)}; over: ${said(over)} (${food(over).map(itemName).join(", ") || "no food"})`]);
}

let bad = 0;
for (const [name, ok, detail] of cases) { console.log(`${ok ? "ok  " : "FAIL"} ${name}
     ${detail}`); if (!ok) bad++; }
console.log(bad ? `${bad} of ${cases.length} cases failed` : `OK (${cases.length} cases)`);
process.exit(bad ? 1 : 0);
