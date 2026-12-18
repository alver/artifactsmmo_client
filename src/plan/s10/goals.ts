// S10-08 (docs/arch/s10.md): the goals of a decision and the root a piece of work serves (P5). Pure on a World.
// - Level goals: each fighter of the shape under the current milestone, its combat to it (`lvl:First:combat:30`); each lane's
//   holder (roles.ts crafterOf: one owner a lane) but a gear craft's, the lane to season 9's craftTarget (WORKER_CRAFT and the
//   top fighter + 5). A level goal is one goal worth the book's weight W in points (order.ts). S10-10: a gear craft's level is
//   never a root of its own — a wall's chain asks it, at its root's score (walls.ts).
// - Achievement goals: every open one (targets.ts targetsOf(world, true)), `ach:<code>`, its points and achHours (bundle.ts).
// - A parent of supply roots where its work does: an objective's achievement; a gear piece's or a consumable's best need — a
//   road (`lvl:<lane>:<gate>` of a character) is that character's level goal, else the achievements behind that gate; a
//   training its holder's lane goal. Anything else is `none:<key>`.

import { bundleOf } from "../planner/bundle";
import { CRAFT_LANES, GATHER_LANES, GEAR_CRAFT } from "../planner/config";
import { consumableNeeds } from "../planner/consumables";
import { levelOf } from "../planner/cost";
import { isOn } from "../planner/gates";
import { gearPieces } from "../planner/gear";
import { crafterOf } from "../planner/roles";
import { craftTarget } from "../planner/train";
import { fightersOf, milestoneOf } from "./book";
import type { Book } from "./book";
import type { Lane, World } from "../planner/types";

export interface LevelGoal { id: string; who: string; lane: Lane; to: number }

const memo = new WeakMap<World, Map<Book, Map<string, LevelGoal>>>();
/** Every level goal of the World, by id. Memoised per World and book. */
export function levelGoals(world: World, book: Book): Map<string, LevelGoal> {
  let byBook = memo.get(world);
  if (!byBook) memo.set(world, (byBook = new Map()));
  let out = byBook.get(book);
  if (out) return out;
  out = new Map();
  const add = (who: string, lane: Lane, to: number): void => void out!.set(`lvl:${who}:${lane}:${to}`, { id: `lvl:${who}:${lane}:${to}`, who, lane, to });
  const m = milestoneOf(world, book);
  for (const c of fightersOf(world)) if (m && c.level < m.level) add(c.name, "combat", m.level);
  for (const lane of [...CRAFT_LANES, ...GATHER_LANES].filter((l) => !GEAR_CRAFT.includes(l))) {
    const h = world.characters.find((c) => c.name === crafterOf(lane, world));
    const to = craftTarget(world, lane);
    if (h && isOn(h.name, world) && levelOf(h, lane) < to) add(h.name, lane, to);
  }
  byBook.set(book, out);
  return out;
}

/** The goal a road of `who` (`lvl:<lane>:<n>`) or an objective's key roots in. */
function needRoot(who: string, key: string, world: World, goals: Map<string, LevelGoal>): string {
  const [kind, a] = key.split(":");
  if (kind === "ach") return `ach:${a}`;
  if (kind !== "lvl") return `none:${key}`;
  const g = [...goals.values()].find((x) => x.who === who && x.lane === a);
  if (g) return g.id;
  const top = [...(bundleOf(a as Lane, who, world)?.behind ?? [])].sort((x, y) => y.points - x.points || (x.code < y.code ? -1 : 1))[0];
  return top ? `ach:${top.code}` : `none:${key}`;
}

/** The root goal a parent of supply serves, for the decision of `name` (its gear and consumable needs are that decision's; `to`,
 *  the roads' food horizon, as order.ts asks them). */
export function rootOf(key: string, name: string, world: World, goals: Map<string, LevelGoal>, to?: number): string {
  if (key.startsWith("ach:")) return `ach:${key.split(":")[1]}`;
  if (key.startsWith("gear:")) {
    const p = gearPieces(world, name).get(key.slice(5));
    return p ? needRoot(p.best.for, p.best.key, world, goals) : `none:${key}`;
  }
  if (key.startsWith("cons:")) {
    const n = consumableNeeds(world, name, to).find((x) => x.key === key);
    return n ? needRoot(n.for[0], n.workKey, world, goals) : `none:${key}`;
  }
  if (key.startsWith("train:")) {
    const lane = key.slice(6), h = crafterOf(lane, world);
    return h ? needRoot(h, `lvl:${lane}:0`, world, goals) : `none:${key}`;
  }
  return `none:${key}`;
}
