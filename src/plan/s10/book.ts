// S10-08 (docs/arch/s10.md): phase 1's season book, a typed constant. The milestones are the fighters' combat levels; one is done
// when every fighter of the shape that is on stands there, and the first not done is the current one. The shape is the World's
// own (`config.roles`, read through roles.ts), so day0.mts' shapes play as they are.
// Phase 4 makes this `book.json` (design.md part 4): a milestone's `done` from the closed set of conditions, the shape and each
// milestone's changes to it, the party's bosses and raids, `rules[]` (when, until, does, why, owner), `exclude` and `first`.

import { isOn } from "../planner/gates";
import { roleOf } from "../planner/roles";
import type { Character } from "../../types/api";
import type { World } from "../planner/types";

export interface Milestone { id: string; level: number }
export interface Book {
  milestones: Milestone[];
  /** W (design.md § 11): a level goal (a fighter's combat to the milestone, a holder's lane) is worth this many points against
   *  the achievements' — and every leaf it roots scores today's score × W. */
  weight: number;
  /** The shape's role as a weight, never a ban: work outside it (a fighter's gather or craft, a worker's kill) × this. */
  role: number;
  /** S10-11 (L): while the 1st fighter stands within this many levels of the milestone after the current one, that milestone's
   *  wall is unrolled ahead (walls.ts). */
  ahead: number;
}

export const BOOK: Book = { milestones: [10, 20, 25, 30, 35, 40, 45, 50].map((level) => ({ id: `combat:${level}`, level })), weight: 4, role: 0.5, ahead: 10 };

/** The shape's fighters that are on. */
export const fightersOf = (world: World): Character[] => world.characters.filter((c) => isOn(c.name, world) && roleOf(c.name, world) === "fighter");
/** The current milestone: the first a fighter of the shape stands under (none: all done, or no fighter). */
export const milestoneOf = (world: World, book: Book): Milestone | undefined => {
  const fs = fightersOf(world);
  return book.milestones.find((m) => fs.some((c) => c.level < m.level));
};
