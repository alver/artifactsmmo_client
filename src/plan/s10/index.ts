// S10-08 (docs/arch/s10.md): season 10's core, phase 1 — `rank10(name, world)`, a World in, a Ranking out (types.ts Core;
// road.ts CORES registers it as `s10`). Pure: it imports src/plan/planner/*, src/plan/* and src/catalog, nothing of src/state/.
// In order: the mechanics rank runs before any rule (bank.ts: the bag, the tidy and the delete, the cut); the candidates and the
// choice (order.ts), else the fallback; then the step as rank finishes it (the set worn, the fight's verdict on it, the bag and
// the artifacts, the pieces handed over, the way back), its `reason.serves` the root goal (P5), `beat` and `cut` as rank fills them.
// S10-10: a walled hero (a fighter at its wall, walls.ts) takes its own chain's work first, then another root's, then the rest;
// its fallback is never in a lane another owns and serves `none:wall`. `Ranking.waits`: what the walls' chains cut (P7).
// S10-11: a task step (an achievement's, not a coin leaf's) is cancelled at the master first where tasks.ts cancelOf says so,
// as rank does.

import { item, itemName } from "../../catalog";
import { PINNED_ARTIFACTS } from "../jobgear";
import { GATHER_LANES } from "../planner/config";
import { bagStep, bankStuck, cutStep, deleteStep, newCodes, tidyStep } from "../planner/bank";
import { consFree } from "../planner/consumables";
import { levelOf, perOf } from "../planner/cost";
import { chunk, cutsOf, fightPlanFor, planLevel, wearOf } from "../planner/decide";
import { pickNode } from "../planner/pick";
import { fightRec, homed, stayOf, travel, verdictOf, waySec } from "../planner/reach";
import { crafterOf, roleOf, rolesFor } from "../planner/roles";
import { dropOf } from "../planner/stage";
import { available } from "../planner/stock";
import { cancelOf, taskText, visitSec } from "../planner/tasks";
import { kitOf } from "../planner/wears";
import { GEAR_SLOTS, slotCode } from "../../types/api";
import { BOOK } from "./book";
import { candidatesOf, choose } from "./order";
import { chainsOf } from "./walls";
import type { Book } from "./book";
import type { Cand } from "./order";
import type { Beat, Core, Cut, Lane, Ranking, Reason, Rule, Step, World } from "../planner/types";

const score4 = (c: { fit: number; any: number }): number => Number((c.fit > 0 ? c.fit : c.any).toPrecision(4));

/** No candidate: a chunk of its own gathering lanes (one it owns), else its combat pick, else a lane nobody owns, else (not
 *  `walled`) any lane — `none:fallback`, a walled hero's `none:wall`. */
function fallback(name: string, world: World, walled: boolean): Step {
  const ch = world.characters.find((c) => c.name === name)!;
  const own = GATHER_LANES.filter((l) => crafterOf(l, world) === name).sort((a, b) => levelOf(ch, b) - levelOf(ch, a));
  const fight = fightPlanFor(world, ch);
  for (const lane of [...own, "combat" as Lane]) {
    const p0 = planLevel(lane, ch, world, new Set()), p = p0 && fight(p0, 1, 0, 0, Infinity);
    if (p0 && p) return fallStep(name, world, lane, p, p0.what);
  }
  for (const lane of [...GATHER_LANES.filter((l) => !crafterOf(l, world)), ...(walled ? [] : GATHER_LANES)]) { // shortcut: a lane another owns, but for a walled hero — upgrade if this is ever taken
    const n = pickNode(lane, levelOf(ch, lane), ch, world, true), w = n && { kind: "gather" as const, resource: n.resource, drop: n.drop };
    const c = n && w && chunk(w, n.sec * perOf(w), Infinity, world, n, ch);
    if (c) return fallStep(name, world, lane, c, itemName(n.drop));
  }
  throw new Error(`${name} has no candidate and no fallback`);
}
function fallStep(name: string, world: World, lane: Lane, p: { work: Step["work"]; units: number; hours: number; place?: Step["place"]; until?: number; withdraw?: Record<string, number>; wear?: Record<string, string> }, what: string): Step {
  const key = `fallback:${lane}`, last = world.current[name], n = last?.target === key ? Number(last.key.split("#").pop()) + 1 : 1;
  return { key: `${key}@${name}#${n}`, target: key, character: name, as: "fallback", work: p.work, units: p.units, hours: p.hours, score: 0, place: p.place, until: p.until, ...(p.withdraw ? { withdraw: p.withdraw } : {}), ...(p.wear ? { wear: p.wear } : {}),
    why: `fallback (nothing scores for ${name}): ${what}, ${p.units} now`, reason: { rule: "fallback", goal: `${lane} ${levelOf(world.characters.find((c) => c.name === name)!, lane)}`, because: ["nothing scores", what], limits: [] } };
}

/** The core for a book (day0.mts' `--w` plays another weight). */
export const rankOf = (book: Book): Core => (name: string, live: World): Ranking => {
  const world = homed(live); // a character behind a paid way decides as at the bank its reset goes to (rank's)
  const ch = world.characters.find((c) => c.name === name);
  if (!ch) throw new Error(`no character ${name}`);
  const lanes = rolesFor(world)[name] ?? ["combat"], realRole = roleOf(name, world);
  const empty = { objectives: [], levels: [], supply: [], fillers: [], lanes };
  const mech = (s: Step | undefined, rule: Rule, goal: string, cause: string, asked?: Record<string, number>): Ranking | undefined =>
    s && { step: { ...s, reason: { ...(realRole ? { role: realRole } : {}), rule, goal, because: [s.why.replace(/^\w+: /, "")], limits: [], serves: `none:${cause}` } }, ...empty, ...(asked ? { asked } : {}) };
  const bag = mech(bagStep(world, name), "bag", "the bag free again", "bank");
  if (bag) return bag;
  // a code of the stage's drop is kept while a need of this decision asks it: then the tidy waits for the candidates (rank's)
  const dropping = [...(dropOf(world) ?? [])].filter((c) => available(c, world, name) >= 1);
  const now = dropping.length ? undefined : mech(tidyStep(world, name) ?? deleteStep(world, name), "tidy", "free bank slots", "tidy") ?? mech(cutStep(world, name), "cut", "the bank's stones cut", "cut");
  if (now) return now;
  const cuts = new Map<string, Cut>();
  const cutOff = (target: string, by: string, c?: { fit: number; any: number }): void => void (cuts.has(target) || cuts.set(target, { target, by, ...(c ? { score: score4(c) } : {}) }));
  const { cands, leaves } = candidatesOf(name, world, book, cutOff);
  if (dropping.length) {
    const asked = new Map(dropping.map((c): [string, number] => [c, leaves.filter((l) => l.code === c).reduce((t, l) => t + l.short, 0)]));
    const askedR = Object.fromEntries([...asked].filter(([, n]) => n > 0));
    const t = mech(tidyStep(world, name, asked) ?? deleteStep(world, name, asked), "tidy", "free bank slots", "tidy", askedR) ?? mech(cutStep(world, name), "cut", "the bank's stones cut", "cut", askedR);
    if (t) return t;
  }
  // no slot, nothing to tidy: a step that would bring a new code is no candidate (rank's)
  const stuck = bankStuck(world, name);
  const pool = stuck ? cands.filter((c) => !newCodes(c.step, world).length) : cands;
  // a walled hero: its own chain's work, then another fighter's road's, then the rest
  const chains = chainsOf(world, book), own = chains.walled.get(name);
  const pick = (own && (choose(pool.filter((c) => c.serves === own)) ?? choose(pool.filter((c) => /^lvl:[^:]+:combat:/.test(c.serves))))) || choose(pool);
  let step: Step = pick ? { ...pick.c.step, why: `${pick.tier}: ${pick.c.step.as}: ${pick.c.step.why}` } : fallback(name, world, !!own);
  const serves = !pick ? (own ? "none:wall" : "none:fallback") : pick.c.filler ? "none:filler" : pick.c.serves;
  if (step.work.kind === "task" && step.as !== "supply") { // rank's: a task worked on purpose, cancelled first where rule 4 says so
    const why = cancelOf(ch, world), sec = why ? visitSec(ch, world, ch.task) : Infinity;
    if (why && Number.isFinite(sec)) step = { ...step, hours: step.hours + sec / 3600, visit: { at: "start", cancel: ch.task }, why: `${step.why}; task: cancels ${taskText(ch)} for a coin first (${why})` };
  }
  // the step as rank finishes it: the set worn, the verdict on it with its potions, the bag and the artifacts, the hand, the way back
  const wear = step.wear ?? wearOf(step.work, ch, world);
  const pinned = GEAR_SLOTS.map((g) => slotCode(ch, g)).filter((c): c is string => !!c && PINNED_ARTIFACTS.has(c));
  const noTake = !(world.config.consumables ?? 1) || consFree(world);
  const monster = step.work.kind === "kill" ? step.work.monster : "";
  const pots = !monster ? [] : noTake ? (["utility1", "utility2"] as const).map((g) => fightRec(ch, world, monster)?.slots[g]).filter((c): c is string => !!c) : Object.keys(step.withdraw ?? {}).filter((c) => item(c)?.type === "utility");
  const kills = !monster ? 0 : step.as === "supply" ? step.units : step.units * perOf(step.work);
  const fight = monster ? verdictOf(ch, world, monster, [...Object.values(wear ?? {}), ...pinned, ...pots], noTake ? undefined : { withdraw: step.withdraw, kills }) : undefined;
  const won = fight ? `wins ${Math.round(fight.p * 100)}% of fights, ${Math.round(fight.sec)} s a win` : "";
  const below = pool.filter((c) => c.any > 0 && c.target.key !== step.target).sort((a, b) => Number(b.fit > 0) - Number(a.fit > 0) || (b.fit > 0 ? b.fit - a.fit : b.any - a.any) || (a.target.key < b.target.key ? -1 : 1)).slice(0, 3);
  const base = step.reason ?? { goal: step.target, because: [], limits: [] };
  const reason: Reason = { ...base, ...(realRole ? { role: realRole } : {}), rule: pick ? "today" : "fallback", because: [...base.because, ...(won ? [won] : [])], ...(below.length ? { next: below.map((c) => ({ text: `${c.step.as}: ${c.step.reason?.goal ?? c.target.key}`, score: c.fit > 0 ? c.fit : c.any, fits: c.fit > 0 })) } : {}), serves };
  const beat = below.map((c): Beat => ({ target: c.target.key, score: score4(c) }));
  const worn = wear && monster ? { ...wear, ...kitOf(ch, world, wear) } : wear;
  const off = [...new Set((world.hand ?? []).filter((h) => h.from === name || (!h.from && realRole === "worker" && !GEAR_SLOTS.some((g) => slotCode(ch, g) === h.code))).map((h) => h.code))];
  const stay = stayOf(world, name), way = step.toll?.gold || (!!stay && !!step.place && travel(stay.at, step.place) != null) ? 0 : waySec(ch) / 3600;
  step = { ...step, ...(way ? { hours: step.hours + way } : {}), why: `${step.why}${won ? `; ${won}` : ""}; serves ${serves}`, ...(worn ? { wear: worn } : {}), ...(fight ? { fight } : {}), ...(off.length ? { off } : {}), reason };
  const of = (as: string): Cand[] => cands.filter((c) => c.step.as === as);
  return { step, objectives: of("objective"), levels: of("level"), supply: of("supply"), fillers: of("filler"), lanes, ...(beat.length ? { beat } : {}), ...cutsOf([...cuts.values()]), ...(chains.waits.length ? { waits: chains.waits } : {}) };
};

export { BOOK } from "./book";
/** Season 10's core at the book's weight. */
export const rank10: Core = rankOf(BOOK);
