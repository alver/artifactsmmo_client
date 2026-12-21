// S10-10 (docs/arch/s10.md; design.md part 12): the walls. A fighter's level goal whose road meets a level with no XP source on
// its set before the milestone (a wall) is unrolled into its chain, four steps, once a World:
//   1. the set past the wall — gear.ts wallRoad on the director's pool (poolOf: every wearable of level ≤ the milestone − 5, a
//      monster's drop included, priced at its kills), the least G + H1, H1 the road to the milestone with it;
//   2. each crafted piece's craft level for its lane's holder (`lvl:<holder>:<craft>:<level>`), the highest a lane asks;
//   3. that level's training (train.ts trainPick, through trainParents' target and score: order.ts);
//   4. the materials: the pieces' bills and the training's (supply.ts leaves), a drop's kills.
// S10-11, the price of a wall: a root waits the chain's G hours, each worth its goal's 1 ÷ H points (× W in order.ts), H the goal's
// hours from the wall at the better of its rate before the wall and with the set: P = G ÷ H points over G hours; a root t hours of
// its road from its wall, P × G ÷ (G + t). Pooled: a node scores the more of Σ P ÷ (its own hours once + Σ each root's G less its
// own) and each root's own rate. A craft level is never a root of its own (goals.ts).
// S10-11, the wall seen ahead: while the 1st fighter stands within the book's `ahead` levels of the milestone after the current
// one, each fighter with no wall before the current one is a root to it too (`lvl:<fighter>:combat:<next>`), priced as above.
// A piece of the pool the fleet cannot make (its G ∞ alone) leaves the pool before the set is solved, so wallRoad takes the
// next set without it, and the cut is named: a drop whose monster nobody that is on wins (its kill waits on a level — the
// walled fighter's own, a cycle) `wait:cycle:<piece>:<monster>`; a material out of reach (a trade behind a gate, an event's,
// a source behind another wall: deeper than the four steps) `wait:depth:<code>`. S10-11, tasks as a source: a piece behind the
// Tasks Trader's gate (an achievement of tasks alone, `tasks_farmer`) is solved on the World with the gate met, its G with the
// gate's tasks; that set is taken where it beats the set without, and the gate is a node of the chain (`ach:<code>`).

import { catalog, item } from "../../catalog";
import { atlas } from "../../catalog/atlas";
import { SLOTS_FOR_TYPE } from "../../types/api";
import { achHours } from "../planner/bundle";
import { hoursToLevel, levelOf } from "../planner/cost";
import { makeHours, wallRoad } from "../planner/gear";
import type { Wall } from "../planner/gear";
import { crafterOf } from "../planner/roles";
import { billOf, fleetSec, recipeDemand } from "../planner/supply";
import { isDone, placeGates, sourceFor } from "../planner/targets";
import { fightersOf, milestoneOf } from "./book";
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

/** S10-11: the achievements of tasks alone that gate a trade paid in tasks coins (the Tasks Trader's `tasks_farmer`), not done. */
function taskGates(world: World): string[] {
  const out = new Set<string>();
  for (const n of catalog().npcs.values()) {
    const g = (n.items ?? []).some((x) => x.currency === "tasks_coin" && x.buy_price != null) ? placeGates("npc", n.code) : [];
    for (const x of typeof g === "string" ? [] : g) {
      const a = x.kind === "achievement" ? world.achievements.find((y) => y.code === x.code) : undefined;
      if (a && !isDone(a) && a.objectives.every((o) => o.type === "task")) out.add(a.code);
    }
  }
  return [...out];
}
const metMemo = new WeakMap<World, World>();
/** The World with those gates met (their objectives at their totals): one a World, the solves' memos keyed on it. */
function gateMet(world: World, codes: string[]): World {
  let w = metMemo.get(world);
  if (!w) metMemo.set(world, (w = { ...world, achievements: world.achievements.map((a) => (codes.includes(a.code) ? { ...a, objectives: a.objectives.map((o) => ({ ...o, progress: o.total })) } : a)) }));
  return w;
}

/** One root's chain: its set past the wall, H1 the road from its level to `to` with it, t the road's hours to the wall (0: it
 *  stands there), H the goal's hours from the wall at the better of its rate before it and with the set; `world` the World the
 *  set was solved on (the gate met where it asks the Tasks Trader: `gates`, their hours `gateH`). */
export interface Chain { wall?: Wall; H1: number; t: number; H: number; waits: string[]; world: World; gates: string[]; gateH: number }
function solve(ch: Character, to: number, world: World, pool: string[]): Omit<Chain, "waits" | "gates" | "gateH"> | undefined {
  const r = wallRoad(ch, world, pool, to), w0 = r?.walls[0];
  if (!r || !w0?.monster || !w0.pieces.size || !Number.isFinite(w0.G)) return undefined;
  let H1 = 0, pace = Infinity, t = 0; // the road from the fighter's level to `to` with the set; past the set's end at the pace before
  for (let l = ch.level; l < to; l++) { const h = r.road[l - ch.level], x = h != null && Number.isFinite(h) ? (pace = h) : pace; H1 += x; if (l < w0.level) t += x; }
  // the rate before the wall: the XP an hour of the level under it, the goal's XP from the wall at it
  const xp = atlas()?.xpNeeded ?? [], below = w0.level - 1, hb = below < ch.level ? hoursToLevel("combat", below, w0.level, world, ch) : r.road[below - ch.level];
  let need = 0;
  for (let l = w0.level; l < to; l++) need += xp[l] ?? Infinity;
  const Hb = hb > 0 && Number.isFinite(hb) && (xp[below] ?? 0) > 0 ? (need * hb) / xp[below] : Infinity;
  return { wall: w0, H1, t, H: Math.min(H1 - t, Hb), world };
}
/** A pool less what the fleet cannot make: `p`, `more` what it makes with the Tasks Trader's gates `tg` met (on `wg`), `waits` the
 *  rest named. The fleet's, so judged once a World and pool, on its first fighter that is on (one pool array a level: poolOf). */
interface Makeable { p: string[]; more: string[]; tg: string[]; wg: World; waits: string[] }
const cutMemo = new WeakMap<World, Map<string[], Makeable>>();
function makeable(world: World, pool: string[]): Makeable {
  let byPool = cutMemo.get(world);
  if (!byPool) cutMemo.set(world, (byPool = new Map()));
  const hit = byPool.get(pool);
  if (hit) return hit;
  const ref = fightersOf(world)[0] ?? world.characters[0], cut: string[] = [];
  const p = pool.filter((c) => Number.isFinite(makeHours(new Map([[c, 1]]), ref, world, true).G) || void cut.push(c));
  const tg = cut.length ? taskGates(world) : [], wg = tg.length ? gateMet(world, tg) : world;
  const more = wg === world ? [] : cut.filter((c) => Number.isFinite(makeHours(new Map([[c, 1]]), ref, wg, true).G));
  const out = { p, more, tg, wg, waits: [...new Set(cut.filter((c) => !more.includes(c)).map((c) => waitOf(c, ref, wg)))] };
  byPool.set(pool, out);
  return out;
}
/** One root's chain on `pool` less what the fleet cannot make (cut, named in `waits`); no set: none, and the waits. */
export function chainOf(ch: Character, to: number, world: World, pool: string[]): Chain {
  const { p, more, tg, wg, waits } = makeable(world, pool);
  let best: Omit<Chain, "waits" | "gates" | "gateH"> | undefined = solve(ch, to, world, p), gates: string[] = [], gateH = 0;
  if (more.length) {
    const h = tg.reduce((s, a) => s + achHours(a, ch.name, world), 0), alt = solve(ch, to, wg, [...p, ...more]);
    if (alt?.wall && [...alt.wall.pieces.keys()].some((c) => more.includes(c)) && (!best?.wall || alt.wall.G + h + alt.H1 < best.wall.G + best.H1)) { best = alt; gates = tg; gateH = h; }
  }
  return best ? { ...best, waits, gates, gateH } : { H1: Infinity, t: Infinity, H: Infinity, waits, world, gates, gateH };
}

/** A node of the chains, scored for its roots (pooled): `roots` all of them, the one of least hours first. */
export interface Link { key: string; roots: string[]; points: number; fit: number; any: number; hours: number }
export interface Chains {
  /** a fighter standing at its wall → its root (its level goal, or its look-ahead's: a walled hero, index.ts) */
  walled: Map<string, string>;
  /** a craft level a set asks, the highest of its lane, with its training's node (`train:<lane>`) */
  levels: (Link & { who: string; lane: Lane; to: number })[];
  /** the sets' pieces (`gear:<code>`), their copies over the roots */
  pieces: (Link & { code: string; copies: number })[];
  /** the achievements of tasks a set's trade waits on (`ach:<code>`: the Tasks Trader's gate) */
  gates: Link[];
  /** a node's key (`gear:<code>`, `train:<lane>`, `ach:<code>`) → the roots it serves, the one of least hours first */
  roots: Map<string, string[]>;
  /** every root of a chain (a level goal at its wall, a look-ahead's `lvl:<fighter>:combat:<next>`) */
  ids: Set<string>;
  waits: string[];
  /** the milestone: what the roads' food is sized to */
  to?: number;
}

/** A root of a node: its chain's hours G, the hours t of its road to its wall, its goal's hours H past it, the node's own hours. */
export interface Root { G: number; t: number; H: number; own: number }
/** A root's rate: its goal's 1 ÷ H an hour while it waits, t hours off G ÷ (G + t) of it. */
export const rateOf = (r: Root): number => (r.t > 0 ? r.G / (r.G + r.t) : 1) / Math.max(r.H, 0.01);
/** The pooled score of a node over the roots that ask it: the more of Σ P ÷ (its own hours once + Σ each root's G less its own),
 *  P a root's G hours at its rate, and each root's own rate (a root far off never lowers a waiting one's). */
export function pooled(rs: Root[], calH: number): { points: number; fit: number; any: number; hours: number } {
  const hours = Math.max(0, ...rs.map((r) => r.own)) + rs.reduce((t, r) => t + Math.max(0, r.G - r.own), 0);
  const P = rs.reduce((t, r) => t + rateOf(r) * r.G, 0);
  const any = Math.max(P / Math.max(hours, 0.01), ...rs.map(rateOf));
  return { points: Number(P.toPrecision(3)), fit: hours <= calH ? any : 0, any, hours };
}

const memo = new WeakMap<World, Map<Book, Chains>>();
/** The chains of the World's level goals at their walls, and of the next milestone's seen ahead. Memoised per World and book. */
export function chainsOf(world: World, book: Book): Chains {
  let byBook = memo.get(world);
  if (!byBook) memo.set(world, (byBook = new Map()));
  const hit = byBook.get(book);
  if (hit) return hit;
  const m = milestoneOf(world, book);
  const out: Chains = { walled: new Map(), levels: [], pieces: [], gates: [], roots: new Map(), ids: new Set(), waits: [], ...(m ? { to: m.level } : {}) };
  byBook.set(book, out);
  if (!m) return out;
  const calH = Math.max(0, (Date.parse(world.config.deadline) - world.now) / 3.6e6);
  const roots: { id: string; G: number; t: number; H: number; nodes: Map<string, number> }[] = [];
  const copies = new Map<string, number>(), lanes = new Map<string, { who: string; lane: Lane; to: number }>();
  const root = (ch: Character, id: string, to: number, at: number, pool: string[]): void => {
    if (at === ch.level) out.walled.set(ch.name, id);
    const c = chainOf(ch, to, world, pool);
    out.waits.push(...c.waits.filter((x) => !out.waits.includes(x)));
    if (!c.wall) return;
    const nodes = new Map<string, number>(); // node → its own hours for this root
    for (const [code, n] of c.wall.pieces) {
      copies.set(code, (copies.get(code) ?? 0) + n);
      nodes.set(`gear:${code}`, makeHours(new Map([[code, n]]), ch, c.world, true).G);
      const r = item(code)?.craft, h = r && world.characters.find((x) => x.name === crafterOf(r.skill, world));
      if (!r || !h || levelOf(h, r.skill as Lane) >= r.level) continue;
      const k = `train:${r.skill}`, hours = hoursToLevel(r.skill as Lane, levelOf(h, r.skill as Lane), r.level, world, h);
      if (hours > (nodes.get(k) ?? -1)) nodes.set(k, hours);
      const l = lanes.get(r.skill);
      if (!l || l.to < r.level) lanes.set(r.skill, { who: h.name, lane: r.skill as Lane, to: r.level });
    }
    for (const a of c.gates) nodes.set(`ach:${a}`, achHours(a, ch.name, world));
    roots.push({ id, G: c.wall.G + c.gateH, t: c.t, H: c.H, nodes });
    out.ids.add(id);
  };
  // the current milestone's goals that meet a wall
  const pool = poolOf(m.level - 5);
  for (const g of levelGoals(world, book).values()) {
    if (g.lane !== "combat") continue;
    const ch = world.characters.find((c) => c.name === g.who)!, at = wallOf(ch, g.to, world);
    if (at != null) root(ch, g.id, g.to, at, pool);
  }
  // the next milestone's wall, seen ahead: every fighter with no wall before the current milestone
  const next = book.milestones[book.milestones.indexOf(m) + 1], fs = fightersOf(world);
  if (next && Math.max(...fs.map((c) => c.level)) >= next.level - book.ahead) {
    const pool2 = poolOf(next.level - 5);
    for (const ch of fs) {
      if (ch.level < m.level && wallOf(ch, m.level, world) != null) continue;
      const at = wallOf(ch, next.level, world);
      if (at != null) root(ch, `lvl:${ch.name}:combat:${next.level}`, next.level, at, pool2);
    }
  }
  const link = (key: string): Link | undefined => {
    const rs = roots.filter((r) => r.nodes.has(key)).sort((a, b) => a.G + a.t - (b.G + b.t) || (a.id < b.id ? -1 : 1));
    if (!rs.length) return undefined;
    out.roots.set(key, rs.map((r) => r.id));
    return { key, roots: rs.map((r) => r.id), ...pooled(rs.map((r) => ({ G: r.G, t: r.t, H: r.H, own: r.nodes.get(key)! })), calH) };
  };
  for (const [code, n] of copies) { const s = link(`gear:${code}`); if (s) out.pieces.push({ ...s, code, copies: n }); }
  for (const l of lanes.values()) { const s = link(`train:${l.lane}`); if (s) out.levels.push({ ...s, ...l }); }
  for (const k of new Set(roots.flatMap((r) => [...r.nodes.keys()].filter((x) => x.startsWith("ach:"))))) { const s = link(k); if (s) out.gates.push(s); }
  return out;
}
