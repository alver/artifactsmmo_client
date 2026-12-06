// Task 053: the wall ahead — on the zero-call service's World of 10:08 UTC on 11-30 (scripts/fixtures/world-2026-11-30-1008.json:
// First 42, Fifth 41, both roads ending at 45 for want of an XP source, stage 3 with the board's wolfrider set listed), every
// character on:
//   1. (A) three levels under the wall, each fighter's wall at 45 is a need now (the Goblin Guard; task 054: with the set that saves
//      most after its G — the axe now the wall at 46's), ahead
//      of every other need of its road; with the Gemstone Merchant up its order buys the axe's obsidian, nobody hunts it, and the
//      fighters keep their XP picks;
//   2. (B) two walls in a row: the wall at 46 (the Goblin Wolfrider) is a need too, and the road's line names both walls;
//   3. (C) First at 45, its wall's piece waiting: it works the piece's leaf (rule `wall`; task 090: the wall's set at the new
//      price, its Stormforged Armor's coins at its task — was the Imp's obsidian at 0 XP), the workers hunt nothing for it;
//   4. a stage with no pieces: no wall is solved;
//   5. First's wall set made and banked, First still at 42: the wall at 45 asks nothing (what it holds opens it — the road's
//      capped solve may still leave the banked axe out), the wall at 46 is still asked (task 090: the wall's sets banked as it asks
//      them, at most three rounds — the search's least sets, at the new price a second set pays its G: the Ancient Jean).
// On be54218 cases 1–3 and 5 fail. node --import tsx scripts/check-wall.mts
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { eventOf } from "../src/plan/planner/events";
import { decide, rank } from "../src/plan/planner/decide";
import { gearNeeds } from "../src/plan/planner/gear";
import { needsOf } from "../src/plan/planner/needs";
import { baseParents } from "../src/plan/planner/consumables";
import { npcBuys } from "../src/plan/planner/supply";
import { chAt } from "../src/plan/planner/reach";
import { bankPlus } from "../src/plan/planner/forward";
import type { ActiveEvent } from "../src/types/api";
import type { Step, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-11-30-1008.json", "utf8")) as { world: World }).world;
const ALL = ["First", "Second", "Third", "Fourth", "Fifth"], FIGHTERS = ["First", "Fifth"], WORKERS = ["Second", "Third", "Fourth"];
function worldOf(o: { up?: boolean; levels?: Record<string, number>; stages?: World["stages"] } = {}): World {
  const ev = eventOf("gemstone_merchant")!, t = ev.maps[0];
  const shop = { name: ev.name, code: ev.code, map: { x: t.x, y: t.y, layer: t.layer, interactions: { content: { type: "npc", code: ev.content.code } } }, expiration: new Date(fx.now + 3600e3).toISOString(), created_at: new Date(fx.now).toISOString() } as unknown as ActiveEvent;
  return {
    ...fx, current: {}, events: o.up ? [...fx.events, shop] : fx.events, ...(o.stages ? { stages: o.stages } : {}),
    characters: fx.characters.map((c) => (o.levels?.[c.name] ? chAt(c, o.levels[c.name]) : c)),
    config: { ...fx.config, on: Object.fromEntries(ALL.map((n) => [n, true])) },
  } as World;
}
const said = (s: Step): string => `${s.reason?.rule} ${s.target}${s.work.kind === "kill" ? ` (${s.work.monster})` : ""} ×${s.units}`;
const roadNeeds = (w: World, who: string) => gearNeeds(w).needs.filter((n) => n.for === who && n.key.startsWith("lvl:combat:"));
// task 063 (D1): `axe` — only the hunts for the pieces' obsidian; weaponcrafting's training asks its own since no demon is up (its
// Gold Sword's horn gone, the Obsidian Battleaxe picked)
const hunts = (w: World, names: string[], axe = false): string[] => names.flatMap((n) => rank(n, w).supply.filter((c) => c.target.key === "src:piece_of_obsidian" && !(axe && c.step.parent?.startsWith("train:"))).map((c) => `${n} ${said(c.step)}`));
const cases: [string, boolean, string][] = [];

// ── 1. A: the wall at 45 seen from 42 and 41 — a need now, ahead of the road's other needs; the merchant buys its obsidian ──
{
  const w = worldOf({ up: true });
  // task 054: the wall's set by the hours it saves — the Goblin Guard with the Jester Hat, Stormforged Armor and Ancient Jean; the
  // axe is the wall at 46's (053: the least G, the axe at 45)
  const walls = FIGHTERS.map((f) => ({ f, wall: roadNeeds(w, f).find((n) => n.work.startsWith("the wall at 45: the Goblin Guard opens with")), rest: roadNeeds(w, f).filter((n) => !n.work.startsWith("the wall at")) }));
  const ahead = walls.every((x) => x.wall && x.rest.every((n) => x.wall!.fit > n.fit && x.wall!.any > n.any));
  const axe = needsOf(w).find((r) => r.code === "obsidian_battleaxe" && r.kind === "gear");
  const short = axe?.short.find((s) => s.code === "piece_of_obsidian");
  const order = npcBuys(w, baseParents(w, ""), "gemstone_merchant").find((b) => b.code === "piece_of_obsidian")?.qty ?? 0;
  const h = hunts(w, ALL, true), steps = FIGHTERS.map((f) => decide(f, w));
  cases.push(["1. (A) three levels under the wall: each fighter's wall at 45 is a need now, ahead of its road's other needs; the merchant up buys the axe's obsidian, nobody hunts it, the fighters keep their XP picks",
    ahead && !!axe && FIGHTERS.every((f) => axe.for.includes(f)) && !!short?.buy && order >= short.qty && !h.length && steps.every((s) => s.reason?.rule === "xp-pick"),
    `${walls.map((x) => `${x.f}: ${x.wall ? `${x.wall.work} (fit ${x.wall.fit.toPrecision(3)}, G ${x.wall.G.toFixed(1)} h)` : "no wall need"}; others ${x.rest.map((n) => `${[...n.pieces.keys()].join("+")} ${n.fit.toPrecision(3)}`).join(", ") || "none"}`).join(" | ")}; the axe asked by ${axe?.for.join(", ") || "nobody"}, ${short ? `${short.qty} obsidian short` : "no obsidian short"}; the order ${order}; hunts ${h.join(", ") || "none"}; ${steps.map((s) => `${s.character} ${said(s)}`).join(", ")}`]);
}

// ── 2. B: the next wall, with the first's set counted — a need too; the road's line names both ──
{
  const w = worldOf();
  const ws = roadNeeds(w, "Fifth").filter((n) => n.work.startsWith("the wall at"));
  const lv = rank("Fifth", w).levels.find((c) => c.target.key.startsWith("lvl:combat:"));
  const line = lv?.step.why ?? "";
  cases.push(["2. (B) two walls in a row: Fifth's walls at 45 and 46 are needs, the second the Goblin Wolfrider; its road line names both",
    ws.some((n) => n.work.startsWith("the wall at 45:")) && ws.some((n) => n.work.startsWith("the wall at 46: the Goblin Wolfrider")) && /the walls ahead, asked: 45: .*; 46: the Goblin Wolfrider/.test(line),
    `${ws.map((n) => `${n.work} (G ${n.G.toFixed(1)} h, fit ${n.fit.toPrecision(3)})`).join("; ") || "no wall need"}; line: ${line.slice(0, 420)}`]);
}

// ── 3. C: First at 45 — its wall's piece waits for the merchant: it hunts the piece's drop, the workers do not ──
{
  const w = worldOf({ levels: { First: 45 } });
  const s = decide("First", w), h = hunts(w, WORKERS);
  cases.push(["3. (C) First at its wall (45), its piece waiting: First works the piece's leaf, the workers do not",
    s.reason?.rule === "wall" && s.target.startsWith("src:") && /^fighter, at its wall \(45\)/.test(s.why) && !h.length,
    `First: ${said(s)} — ${s.why.slice(0, 240)}; the workers' hunts: ${h.join(", ") || "none"}`]);
}

// ── 4. a stage with no pieces: nothing is solved ──
{
  const w = worldOf({ stages: fx.stages?.map(({ pieces: _, ...st }) => st) });
  const ws = FIGHTERS.flatMap((f) => roadNeeds(w, f)).filter((n) => n.work.startsWith("the wall at"));
  cases.push(["4. a stage with no pieces: no wall need", !ws.length, ws.map((n) => `${n.for}: ${n.work}`).join("; ") || "none"]);
}

// ── 5. the set made, the fighter still below the wall: nothing asked there, the next wall still is ──
{
  const w0 = worldOf(), set = roadNeeds(w0, "First").find((n) => n.work.startsWith("the wall at 45:"))?.pieces ?? new Map<string, number>();
  let w = { ...w0, bank: bankPlus(w0.bank, set) };
  for (let i = 0; i < 2; i++) { const more = roadNeeds(w, "First").find((n) => n.work.startsWith("the wall at 45:"))?.pieces; if (!more?.size) break; for (const [c, q] of more) set.set(c, (set.get(c) ?? 0) + q); w = { ...w, bank: bankPlus(w.bank, more) }; }
  const ws = roadNeeds(w, "First").filter((n) => n.work.startsWith("the wall at"));
  const line = rank("First", w).levels.find((c) => c.target.key.startsWith("lvl:combat:"))?.step.why ?? "";
  cases.push(["5. First's wall-45 set banked, First at 42: the wall at 45 asks nothing, the wall at 46 still does",
    set.size > 0 && !ws.some((n) => n.work.startsWith("the wall at 45:")) && ws.some((n) => n.work.startsWith("the wall at 46:")),
    `banked ${[...set].map(([c, n]) => `${c}×${n}`).join(", ")}; walls asked: ${ws.map((n) => n.work).join("; ") || "none"}; line: ${line.replace(/^.*?(its road ends|the walls ahead)/, "$1").slice(0, 300)}`]);
}

let bad = 0;
for (const [name, ok, detail] of cases) { console.log(`${ok ? "ok  " : "FAIL"} ${name}
     ${detail}`); if (!ok) bad++; }
console.log(bad ? `${bad} of ${cases.length} cases failed` : `OK (${cases.length} cases)`);
process.exit(bad ? 1 : 0);
