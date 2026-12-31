// S10-22: the plan's view of a World for a `"v": 2` file (plan/planner/view.ts, docs/arch/planner/stage-v2.md), on made-up worlds of
// the core (pure, no harness): the live World of 16:35 UTC on 11-27 (scripts/fixtures/world-2026-11-27-1635.json: First and Fifth, the
// fighters, at combat 31; Third gearcrafting 30) and, for the order, 12-08's (world-2026-12-08-0949.json: 170 codes in 170 slots, nothing
// to tidy, the next expansion 224,000):
//   1. each kind of `until` with how far: every fighter's level, a skill's highest, a hero's combat, an achievement done, codes held;
//   2. the stage in force (its place, its `from`) and past the last stage: none, the engine's own road; a v1 file: no view;
//   3. a line that wins a key (with both values), one that adds to a list, a `skip`, an earlier line's key standing over a later's;
//   4. a slot and a craft set aside (since the World's time), kept since then by the next view, narrowed again: the changes say each,
//      with the hours it stood; a line that ends; the base names what stands set aside;
//   5. the budget: a line's key over the top's (named), a key left out the engine's own, the day's sum against `day`, the free slots;
//   6. the order's due gold: an expansion due, and a piece on sale (the ring of check-budget 2) waiting behind it by name — the view's
//      `keeps` for pieces names what the market's line says;
//   7. a re-read that changes the budget and adds a line (stage.ts stageChanges): a record each.
// npm run check -- check-plan-view
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { catalog, loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { candidatesOf } from "../src/plan/planner/gear";
import { stocksOf } from "../src/plan/planner/consumables";
import { marketOffers, type MarketNeed } from "../src/plan/planner/market";
import { parseStages, stageChanges } from "../src/plan/planner/stage";
import { trainPick } from "../src/plan/planner/train";
import { planChanges, planView, untilText } from "../src/plan/planner/view";
import type { Character } from "../src/types/api";
import type { Stage, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const lx = (JSON.parse(await readFile("scripts/fixtures/world-2026-11-27-1635.json", "utf8")) as { world: World }).world;
const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-08-0949.json", "utf8")) as { world: World }).world;
const HEROES = lx.characters.map((c) => c.name), H = 36e5;
const worldOf = (stages?: Stage[], patch: Record<string, Partial<Character>> = {}, more: Partial<World> = {}): World => ({
  ...lx, current: {}, bankSlots: undefined, ...(stages ? { stages } : {}),
  characters: lx.characters.map((c) => ({ ...c, ...patch[c.name] }) as Character),
  config: { ...DEFAULTS, ...lx.config, on: { ...DEFAULTS.on, ...lx.config.on } } as World["config"], ...more,
});
const v2 = (o: Record<string, unknown>): ReturnType<typeof parseStages> => parseStages(JSON.stringify({ v: 2, ...o }), HEROES);
const j = (x: unknown): string => JSON.stringify(x);
const cases: [string, boolean, string][] = [];
const built = (name: string, f: () => [boolean, string]): void => { try { const [ok, d] = f(); cases.push([name, ok, d]); } catch (e) { cases.push([name, false, `not built: ${(e as Error).stack?.slice(0, 400)}`]); } };
const w0 = worldOf();
const ach = w0.achievements.find((a) => a.objectives.length && a.objectives[0].total > 1 && !a.completed_at)!;
const ring = w0.bank.find((b) => b.code === "copper_ring") ?? w0.bank.find((b) => b.quantity > 0)!;

// ── 1 ──
built("1. each kind of until with how far: every fighter, a skill's highest, a hero's combat, an achievement done, codes held", () => {
  const got = [untilText({ level: 35 }, w0), untilText({ level: 40, skill: "gearcrafting" }, w0), untilText({ level: 30, hero: "Fourth" }, w0), untilText({ done: ach.code }, w0), untilText({ held: { [ring.code]: 999 } }, w0)];
  const prog = ach.objectives.reduce((s, o) => s + Math.min(o.progress, o.total), 0), tot = ach.objectives.reduce((s, o) => s + o.total, 0);
  const want = ["every fighter at 35: First 31, Fifth 31", "the fleet's highest gearcrafting at 40: Third 30", "Fourth's combat at 30: 25", `${ach.code} done: ${prog.toLocaleString("en-US")} of ${tot.toLocaleString("en-US")}`];
  return [want.every((x, i) => got[i] === x) && got[4].startsWith(`held: ${catalog().items.get(ring.code)!.name} `) && got[4].endsWith(" of 999"), got.join(" · ")];
});

// ── 2 ──
built("2. the stage in force (its place, its from); past the last stage none; a v1 file has no view", () => {
  const p = v2({ stages: [{ name: "to 30", until: { level: 30 } }, { name: "to 35", from: "book 12-31: the board", until: { level: 35 } }, { name: "to 40", until: { level: 40 } }] });
  const a = planView(worldOf(p.stages)), past = planView(worldOf(p.stages, { First: { level: 40 }, Fifth: { level: 41 } }));
  const v1 = planView(worldOf(parseStages(JSON.stringify({ stages: [{ name: "s", fighters: 35 }] }), HEROES).stages));
  return [j(a?.stage) === j({ name: "to 35", place: 2, of: 3, from: "book 12-31: the board", until: "every fighter at 35: First 31, Fifth 31" }) && past?.stage === null && !!past && v1 === undefined,
    `in force: ${j(a?.stage)} · past the last: ${j(past?.stage)} · v1: ${j(v1)}`];
});

// ── 3 ──
built("3. a line wins a key (both values), adds to a list, skips; an earlier line's key stands over a later's", () => {
  const p = v2({ stages: [{ name: "s", until: { level: 50 }, crafts: { gearcrafting: 30 }, pieces: ["copper_ring"], achievements: [ach.code] }],
    lines: [{ from: "chat 12-31: the gate", until: { level: 40 }, crafts: { gearcrafting: 40 }, pieces: ["iron_ring"], skip: [ach.code] }, { until: { level: 45 }, crafts: { gearcrafting: 35, weaponcrafting: 20 } }] });
  const v = planView(worldOf(p.stages)), [l1, l2] = v?.lines ?? [];
  return [l1?.on === true && l1.from === "chat 12-31: the gate" && j(l1.lays) === j(["crafts.gearcrafting 40 over 30", "adds to pieces: iron_ring", `skip: ${ach.code}`])
    && l2?.name === "line 2" && j(l2.lays) === j(["crafts.gearcrafting 35 over 30 (line 1's stands)", "crafts.weaponcrafting 20"]) && l2.until === "every fighter at 45: First 31, Fifth 31",
    `line 1: ${j(l1)} · line 2: ${j(l2)}`];
});

// ── 4 ──
built("4. a slot and a craft set aside, since kept, narrowed again with the hours; a line ends; the base names what stands", () => {
  const helm = [...catalog().items.values()].find((i) => i.type === "helmet" && i.level > 40)!.code; // nobody of 31 wears it
  const near = candidatesOf(w0.characters.find((c) => c.name === "First")!, w0).fight.find((c) => catalog().items.get(c)?.type === "helmet")!; // a helmet in reach
  const third = w0.characters.find((c) => c.name === "Third")!;
  const none = [...catalog().items.values()].filter((i) => i.craft?.skill === "gearcrafting" && i.craft.level <= third.gearcrafting_level).map((i) => i.code)
    .find((c) => !!trainPick("gearcrafting", third, worldOf(parseStages(JSON.stringify({ stages: [{ name: "s", fighters: 50, train: { gearcrafting: [c] } }] }), HEROES).stages))?.waits)!; // v1: the list's own pick waits
  const made = trainPick("gearcrafting", third, w0)!.code;
  const file = (pieces: string[], train: string[]): Stage[] => v2({ stages: [{ name: "s", until: { level: 50 }, pieces, train: { gearcrafting: train } }], lines: [{ until: { level: 35 }, crafts: { gearcrafting: 31 } }] }).stages;
  const a = worldOf(file([helm], [none])), b = { ...worldOf(file([helm], [none])), now: a.now + 2 * H };
  const c = { ...worldOf(file([helm, near], [none, made]), { First: { level: 35 }, Fifth: { level: 36 } }), now: a.now + 6 * H };
  const va = planView(a)!, vb = planView(b, va)!, vc = planView(c, vb)!;
  const base = planChanges(undefined, va, a.now), ab = planChanges(va, vb, b.now), bc = planChanges(vb, vc, c.now);
  const keys = va.aside.map((x) => x.key);
  return [j(keys) === j(["pieces · helmet", "train · gearcrafting"]) && va.aside[0].what === "nothing listed in reach for First, Fifth: the engine's own" && va.aside[1].what === "nothing of the list to be made now: the engine's own"
    && vb.aside.every((x) => x.since === a.now) && !vc.aside.length && j(base) === j([{ aside: "pieces · helmet", what: va.aside[0].what }, { aside: "train · gearcrafting", what: va.aside[1].what }]) && !ab.length
    && j(bc) === j([{ line: "line 1", until: "every fighter at 35: First 35, Fifth 36", ended: true }, { narrowed: "pieces · helmet", hours: 6 }, { narrowed: "train · gearcrafting", hours: 6 }]),
    `${helm} listed: ${j(va.aside)} · 2 h later: ${j(ab)} · with ${near} and ${made} listed, 35·36, 6 h: ${j(bc)}`];
});

// ── 5 ──
built("5. the budget: a line's key over the top's, named; a key left out the engine's own; the day's sum against `day`; the free slots", () => {
  const p = v2({ budget: { reserve: 5000, day: 30000, order: ["bank", "pieces"] }, stages: [{ name: "s", until: { level: 50 } }], lines: [{ from: "chat: a raid day", until: { level: 40 }, budget: { day: 50000 } }] });
  const w = worldOf(p.stages, {}, { budget: p.budget, bankSlots: 200, spentDay: { day: new Date(lx.now).toISOString().slice(0, 10), gold: 3700 } });
  const b = planView(w)?.budget, k = Object.fromEntries((b?.keys ?? []).map((x) => [x.key, x]));
  const l = planView(w)?.lines[0];
  return [j(k.day) === j({ key: "day", value: "50,000", line: "line 1" }) && j(k.reserve) === j({ key: "reserve", value: "5,000" }) && k.piece?.own === true && k.free?.own === true && k.free.value === "40"
    && j(b?.day) === j({ sum: 3700, cap: 50000 }) && b?.free.kept === 40 && b.free.free === 200 - new Set(lx.bank.map((x) => x.code)).size && l?.lays.includes("budget.day 50,000 over 30,000") === true,
    `keys ${j(b?.keys)} · day ${j(b?.day)} · free ${j(b?.free)} · the line lays ${j(l?.lays)}`];
});

// ── 6 ──
built("6. the order's due gold: an expansion due, a piece on sale waiting behind it by name", () => {
  const p = v2({ budget: { order: ["bank", "pieces"] }, stages: [{ name: "s", until: { level: 99 } }] });
  const home = { x: 4, y: 1, layer: "overworld" }, market = { orders: [{ id: "o0:iron_ring", code: "iron_ring", price: 2000, quantity: 5, account: "someone" }], refs: { iron_ring: { price: 2000, n: 18, from: "trades" } }, spent: 0, account: fx.characters[0].account ?? "me" };
  let w = { ...fx, bankGold: 230_000, current: {}, blocked: {}, events: [], stocks: undefined, stages: p.stages, budget: p.budget, market, // check-budget 2's World: the two off the island
    characters: fx.characters.map((c) => ({ ...c, ...(c.name === "Second" || c.name === "Fourth" ? home : {}) })), config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on }, goldDay: 0 } } as unknown as World;
  for (let i = 0; i < 2; i++) w = { ...w, stocks: stocksOf(w) };
  const ring: MarketNeed = { key: "gear:iron_ring", code: "iron_ring", units: 1, label: "a piece nobody of ours makes", fit: 0.1, any: 0.1, bought: true };
  const o = planView(w)?.budget?.order ?? [], r = marketOffers(w, "Fourth", [ring])[0];
  return [j(o[0]) === j({ channel: "bank", due: 224000, lines: ["the next bank expansion 224,000"], keeps: [] }) && j(o[1]) === j({ channel: "pieces", due: 0, lines: [], keeps: ["the next bank expansion 224,000"] })
    && r?.rule === 4 && /would not cover the reserve: the next bank expansion/.test(r.why),
    `${j(o)} · the ring: ${r ? `rule ${r.rule}: ${r.why.slice(0, 160)}` : "no line"}`];
});

// ── 7 ──
built("7. a re-read that changes the budget and adds a line: a `budget` record (the kept key from → to) and a `stages` one (the line added)", () => {
  const a = v2({ budget: { reserve: 5000, day: 0 }, stages: [{ name: "s", until: { level: 50 } }] });
  const b = v2({ budget: { reserve: 5000, day: 30000 }, stages: [{ name: "s", until: { level: 50 } }], lines: [{ until: { level: 40 }, budget: { day: 50000 } }] });
  const c = stageChanges(a, b);
  return [j(c) === j([{ field: "budget", from: { day: 0 }, to: { day: 30000 } }, { field: "stages", added: ["line 1"] }]), j(c)];
});

let bad = 0;
for (const [name, ok, detail] of cases) { console.log(`${ok ? "ok  " : "FAIL"} ${name}\n     ${detail}`); if (!ok) bad++; }
console.log(bad ? `${bad} of ${cases.length} cases failed` : `OK (${cases.length} cases)`);
process.exit(bad ? 1 : 0);
