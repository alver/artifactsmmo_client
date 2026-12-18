// S10-10 (docs/arch/s10.md; design.md part 12): the walls. A fighter's level goal whose road meets a level with no XP source on
// its set before the milestone (a wall) is unrolled into its chain, four steps, once a World:
//   1. the set past the wall — gear.ts wallRoad on the director's pool (poolOf: every wearable of level ≤ the milestone − 5, a
//      monster's drop included, priced at its kills), the least G + H1, H1 the road to the milestone with it;
//   2. each crafted piece's craft level for its lane's holder (`lvl:<holder>:<craft>:<level>`), the highest a lane asks;
//   3. that level's training (train.ts trainPick, through trainParents' target and score: order.ts);
//   4. the materials: the pieces' bills and the training's (supply.ts leaves), a drop's kills.
// The score is the root's: its points (one goal, × W in order.ts) over G + H1, handed down as supply.ts hands a parent's score to
// its leaves. Pooled: a node under roots r1…rn scores n ÷ (its own hours once + each root's hours less its own); one root: 1 ÷
// (G + H1). A craft level is never a root of its own (goals.ts).
// A piece of the pool the fleet cannot make (its G ∞ alone) leaves the pool before the set is solved, so wallRoad takes the
// next set without it, and the cut is named: a drop whose monster nobody that is on wins (its kill waits on a level — the
// walled fighter's own, a cycle) `wait:cycle:<piece>:<monster>`; a material out of reach (a trade behind a gate, an event's,
// a source behind another wall: deeper than the four steps) `wait:depth:<code>`.

import { catalog, item } from "../../catalog";
import { SLOTS_FOR_TYPE } from "../../types/api";
import { hoursToLevel, levelOf } from "../planner/cost";
import { makeHours, wallRoad } from "../planner/gear";
import type { Wall } from "../planner/gear";
import { crafterOf } from "../planner/roles";
import { billOf, fleetSec, recipeDemand } from "../planner/supply";
import { sourceFor } from "../planner/targets";
import { milestoneOf } from "./book";
import type { Book } from "./book";
import { levelGoals } from "./goals";
import type { Character } from "../../types/api";
import type { Lane, World } from "../planner/types";

const pools = new Map<number, string[]>();
/** The director's pool: every wearable of level ≤ `level` with a recipe or a monster's drop — no tool, bag, rune, artifact or
 *  potion. The catalog's alone, so one array a level (the solves' keys hold across Worlds). */
export function poolOf(level: number): string[] {
  let p = pools.get(level);
  if (!p) {
    p = [...catalog().items.values()].filter((it) => SLOTS_FOR_TYPE[it.type] && !["utility", "bag", "rune", "artifact"].includes(it.type) && it.subtype !== "tool" && it.level <= level
      && (it.craft || (() => { const s = sourceFor(it.code); return typeof s !== "string" && s.work.kind === "kill"; })())).map((it) => it.code).sort();
    pools.set(level, p);
  }
  return p;
}

/** The first level from the fighter's own to `to` with no XP source on its set, if any. */
export function wallOf(ch: Character, to: number, world: World): number | undefined {
  for (let l = ch.level; l < to; l++) if (!Number.isFinite(hoursToLevel("combat", l, l + 1, world, ch))) return l;
  return undefined;
}

/** What a piece out of reach waits for: a drop's kill (a cycle), else the first material or craft level of its bill out of reach. */
function waitOf(code: string, ch: Character, world: World): string {
  const s = sourceFor(code);
  if (!item(code)?.craft && typeof s !== "string" && s.work.kind === "kill") return `wait:cycle:${code}:${s.work.monster}`;
  const bill = billOf(world, ch.name, item(code)?.craft ? recipeDemand(code, 1) : [[code, 1]]);
  const out = bill.out[0]?.split(":")[0]; // "Jasper Crystal: the trader is behind …" — the material by its name
  const deep = (out && [...catalog().items.values()].find((it) => it.name === out)?.code) || ([...bill.leaves.values()].find((l) => l.kind === "src" && !Number.isFinite(fleetSec(l.work, l.gates, world)))?.code ?? bill.gated.find((g) => !Number.isFinite(g.hours))?.code);
  return `wait:depth:${deep ?? code}`;
}

/** One root's chain: the set past its wall on `pool` less what the fleet cannot make (cut, named in `waits`), H1 the road to
 *  `to` with it. No set: none, and the waits. */
export function chainOf(ch: Character, to: number, world: World, pool: string[]): { wall?: Wall; H1: number; waits: string[] } {
  const waits = new Set<string>();
  const p = pool.filter((c) => Number.isFinite(makeHours(new Map([[c, 1]]), ch, world, true).G) || void waits.add(waitOf(c, ch, world)));
  const r = wallRoad(ch, world, p, to), w0 = r?.walls[0];
  if (!r || !w0?.monster || !w0.pieces.size || !Number.isFinite(w0.G)) return { H1: Infinity, waits: [...waits] };
  let H1 = 0, pace = Infinity; // the road from the fighter's level to `to` with the set; past the set's end at the pace before
  for (let l = ch.level; l < to; l++) { const h = r.road[l - ch.level]; if (h != null && Number.isFinite(h)) pace = h; H1 += h != null && Number.isFinite(h) ? h : pace; }
  return { wall: w0, H1, waits: [...waits] };
}

/** A node of the chains, scored for its roots (pooled): `roots` all of them, the one of least hours first. */
export interface Link { key: string; roots: string[]; points: number; fit: number; any: number; hours: number }
export interface Chains {
  /** a fighter standing at its wall → its level goal (a walled hero, index.ts) */
  walled: Map<string, string>;
  /** a craft level a set asks, the highest of its lane, with its training's node (`train:<lane>`) */
  levels: (Link & { who: string; lane: Lane; to: number })[];
  /** the sets' pieces (`gear:<code>`), their copies over the roots */
  pieces: (Link & { code: string; copies: number })[];
  /** a node's key (`gear:<code>`, `train:<lane>`) → the roots it serves, the one of least hours first */
  roots: Map<string, string[]>;
  waits: string[];
  /** the milestone: what the roads' food is sized to */
  to?: number;
}

/** The pooled score of a node over the roots that ask it: n ÷ (its own hours once + Σ each root's hours less its own). */
export function pooled(rs: { T: number; own: number }[], calH: number): { points: number; fit: number; any: number; hours: number } {
  const hours = Math.max(0, ...rs.map((r) => r.own)) + rs.reduce((t, r) => t + Math.max(0, r.T - r.own), 0);
  const any = rs.length / Math.max(hours, 0.01);
  return { points: rs.length, fit: hours <= calH ? any : 0, any, hours };
}

const memo = new WeakMap<World, Map<Book, Chains>>();
/** The chains of the World's level goals at their walls. Memoised per World and book. */
export function chainsOf(world: World, book: Book): Chains {
  let byBook = memo.get(world);
  if (!byBook) memo.set(world, (byBook = new Map()));
  const hit = byBook.get(book);
  if (hit) return hit;
  const m = milestoneOf(world, book);
  const out: Chains = { walled: new Map(), levels: [], pieces: [], roots: new Map(), waits: [], ...(m ? { to: m.level } : {}) };
  byBook.set(book, out);
  if (!m) return out;
  const pool = poolOf(m.level - 5), calH = Math.max(0, (Date.parse(world.config.deadline) - world.now) / 3.6e6);
  const roots: { id: string; T: number; nodes: Map<string, number> }[] = [];
  const copies = new Map<string, number>(), lanes = new Map<string, { who: string; lane: Lane; to: number }>();
  for (const g of levelGoals(world, book).values()) {
    if (g.lane !== "combat") continue;
    const ch = world.characters.find((c) => c.name === g.who)!, at = wallOf(ch, g.to, world);
    if (at == null) continue;
    if (at === ch.level) out.walled.set(ch.name, g.id);
    const c = chainOf(ch, g.to, world, pool);
    out.waits.push(...c.waits.filter((x) => !out.waits.includes(x)));
    if (!c.wall) continue;
    const nodes = new Map<string, number>(); // node → its own hours for this root
    for (const [code, n] of c.wall.pieces) {
      copies.set(code, (copies.get(code) ?? 0) + n);
      nodes.set(`gear:${code}`, makeHours(new Map([[code, n]]), ch, world, true).G);
      const r = item(code)?.craft, h = r && world.characters.find((x) => x.name === crafterOf(r.skill, world));
      if (!r || !h || levelOf(h, r.skill as Lane) >= r.level) continue;
      const k = `train:${r.skill}`, hours = hoursToLevel(r.skill as Lane, levelOf(h, r.skill as Lane), r.level, world, h);
      if (hours > (nodes.get(k) ?? -1)) nodes.set(k, hours);
      const l = lanes.get(r.skill);
      if (!l || l.to < r.level) lanes.set(r.skill, { who: h.name, lane: r.skill as Lane, to: r.level });
    }
    roots.push({ id: g.id, T: c.wall.G + c.H1, nodes });
  }
  const link = (key: string): Link | undefined => {
    const rs = roots.filter((r) => r.nodes.has(key)).sort((a, b) => a.T - b.T || (a.id < b.id ? -1 : 1));
    if (!rs.length) return undefined;
    out.roots.set(key, rs.map((r) => r.id));
    return { key, roots: rs.map((r) => r.id), ...pooled(rs.map((r) => ({ T: r.T, own: r.nodes.get(key)! })), calH) };
  };
  for (const [code, n] of copies) { const s = link(`gear:${code}`); if (s) out.pieces.push({ ...s, code, copies: n }); }
  for (const l of lanes.values()) { const s = link(`train:${l.lane}`); if (s) out.levels.push({ ...s, ...l }); }
  return out;
}
