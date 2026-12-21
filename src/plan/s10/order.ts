// S10-08 (docs/arch/s10.md): the choice. Every open leaf of the decision's goals is a candidate for this character where it may
// do it — its levels, the gates (gates.ts met, through the builders), the fight admitted at the floor (reach.ts admitted,
// pickSource, pickMonster), no kill of no combat XP for a fighter under the cap (`noXp`) — with no role filter but one: a
// gathering lane's gathers and recipes are its owner's (roles.ts crafterOf; P2, `fleet.lane-owner`).
// The score is today's (docs/arch/planner/core.md): points × fit ÷ hours against the deadline, a parent's score on its leaves
// (NEED_RATIO and the chunk inside gear.ts and the builders), +10% for the target of its last step; then × W (the book's
// weight) for a leaf a level goal roots, × the book's role weight for work outside the shape's role. The order: a real
// candidate that fits, a filler that fits, a real one by points an hour, a filler by points an hour; ties to the key.
// Left out (the core returns no candidate of them): the market (none in the forward model), parties, raids, events' trips (an
// event-gated leaf is the interrupt's), offerings.
// S10-10: the walls' chains (walls.ts) — a set's pieces and a craft level's training as parents of supply, the craft levels as
// level candidates of their holders, each at its root's pooled score; the role's weight is 1 under a fighter's combat goal (P2:
// a holder that fights trains at full weight); the roads' food sized to the milestone (consParents' horizon).
// S10-11: a look-ahead's root (walls.ts) takes W as a level goal does; tasks as a source — an achievement's task steps (the
// Tasks Trader's gate at its chain's score where a chain waits on it), coins a bill lacks as the held monsters task's kills
// (decide.ts coinCandFor: tasks.ts monstersTask, startVisit, cancelOf), the trade paid in coins a buy step. A fighter with an XP
// pick takes neither a task step nor a task's kills of no XP (`noXp`).

import { achievement as achievementOf, item, itemName, resource as resourceOf } from "../../catalog";
import { CRAFT_SEC } from "../xp";
import { CHUNK_SEC, GATHER_LANES, GEAR_CRAFT } from "../planner/config";
import { achHours, bundleOf, bundleScore } from "../planner/bundle";
import { baseParents, consParents, gearWorld } from "../planner/consumables";
import { craftTrips, hoursToLevel, levelOf, perOf, stepSec } from "../planner/cost";
import { CUTS, chunk, coinCandFor, fightPlanFor, noXp, planLevel, planObjective, stepOfFor } from "../planner/decide";
import type { Plan } from "../planner/decide";
import { gearPieces } from "../planner/gear";
import { monsterName, pickSource } from "../planner/pick";
import { admitted, nearestSpot, placeOf } from "../planner/reach";
import { crafterOf, roleOf, rolesFor } from "../planner/roles";
import { billOf, feedable, recipeDemand, supplyNeeds } from "../planner/supply";
import type { Parent, SupplyNeed } from "../planner/supply";
import { sourceFor, targetsOf } from "../planner/targets";
import { trainParents, trainPlan } from "../planner/train";
import { atlas } from "../../catalog/atlas";
import { levelGoals, rootOf } from "./goals";
import { chainsOf } from "./walls";
import type { Book } from "./book";
import type { Answer, Candidate, Lane, Reason, Target, Work, World } from "../planner/types";

export interface Cand extends Candidate { serves: string; filler?: boolean }
type Parts = Omit<Reason, "rule" | "role" | "next">;
const fmt = (h: number): string => (!Number.isFinite(h) ? "∞" : h < 10 ? h.toFixed(1) : String(Math.round(h)));
const parts = (goal: string, because: string[], note = ""): Parts => ({ goal, because, limits: note ? [note.replace(/^; /, "")] : [] });

/** Every candidate of `name`'s decision, and the leaves of supply it opened (the bank's tidy reads their asks). */
export function candidatesOf(name: string, world: World, book: Book, cutOff: (target: string, by: string, c?: { fit: number; any: number }) => void): { cands: Cand[]; leaves: SupplyNeed[] } {
  const ch = world.characters.find((c) => c.name === name)!;
  const calH = Math.max(0, (Date.parse(world.config.deadline) - world.now) / 3.6e6);
  const last = world.current[name];
  const others = Object.entries(world.current).filter(([n, s]) => n !== name && s).map(([, s]) => s!);
  const inFlight = (key: string): number => others.reduce((t, s) => t + (s.target === key && s.as !== "level" && s.as !== "fallback" ? s.units : 0), 0);
  // the others' src: steps in actions of the static source (supplyNeeds' unit), as rank counts them
  const srcInFlight = (key: string): number => {
    const st = key.startsWith("src:") ? sourceFor(key.slice(4)) : undefined;
    if (!st || typeof st === "string") return inFlight(key);
    return others.reduce((t, s) => t + (s.target === key && s.as !== "level" && s.as !== "fallback" ? (s.units / perOf(s.work)) * perOf(st.work) : 0), 0);
  };
  const blocked = (key: string): boolean => (world.blocked[`${key}@${name}`]?.until ?? 0) > world.now;
  const blockBy = (key: string): string => (world.blocked[`${key}@${name}`]?.why === "flapping" ? CUTS.brake : CUTS.block);
  const stepOf = stepOfFor(name, last), fightPlan = fightPlanFor(world, ch);
  const goals = levelGoals(world, book);
  const role = roleOf(name, world), lanes = rolesFor(world)[name] ?? ["combat"];
  const cap = atlas()?.xpNeeded.length ?? Infinity;
  const laneOf = (w: Work): string | undefined => (w.kind === "gather" ? resourceOf(w.resource)?.skill : w.kind === "craft" ? item(w.code)?.craft?.skill : undefined);
  /** A gathering lane's work by another than its owner. */
  const notMine = (w: Work): boolean => { const l = laneOf(w), o = l && GATHER_LANES.includes(l as Lane) ? crafterOf(l, world) : undefined; return !!o && o !== name; };
  const chains = chainsOf(world, book);
  /** The root a walls' node serves in this decision: this fighter's own where it is one of them, else the one of least hours. */
  const rootIn = (rs: string[]): string => rs.find((r) => r.split(":")[1] === name) ?? rs[0];
  /** The weight of a candidate: W where a level goal roots it, the role's where its work is outside the shape's role (but under a
   *  fighter's combat goal: 1), the last target's +10%. */
  const weight = (serves: string, w: Work, key: string): number =>
    (goals.has(serves) || chains.ids.has(serves) ? book.weight : 1) * (((role === "fighter" && w.kind !== "kill") || (role === "worker" && w.kind === "kill")) && !/^lvl:[^:]+:combat:/.test(serves) ? book.role : 1) * (last?.target === key ? 1.1 : 1);
  const bonus = new Set(targetsOf(world, true).flatMap((t) => (t.work.kind === "kill" ? [t.work.monster] : [])));
  const planned = new Map<Lane, ReturnType<typeof planLevel>>(); // a lane's level work, planned once a decision
  // a gear craft's level as planLevel plans it, its training's kills priced at whoever hunts them (P2; train.ts `any`)
  const plan = (lane: Lane): ReturnType<typeof planLevel> => { if (!GEAR_CRAFT.includes(lane)) return planLevel(lane, ch, world, bonus); const t = trainPlan(lane, ch, world, true); return t && { work: t.work, units: t.units, hours: t.hours, place: t.place, withdraw: t.withdraw, what: t.what, covered: t.covered }; };
  const planOf = (lane: Lane): ReturnType<typeof planLevel> => (planned.has(lane) ? planned.get(lane) : planned.set(lane, plan(lane)).get(lane));
  /** A kill of no combat XP, by a fighter under the cap while it has an XP pick (rank's guard: at a wall, with no pick, none). */
  const picks = role === "fighter" && ch.level < cap && planOf("combat")?.work.kind === "kill";
  const guard = (w: Work): boolean => picks && (w.kind === "task" || noXp(ch, w)); // a task's kills are not its pick
  const cands: Cand[] = [];
  const push = (t: Target, p: Plan & { wear?: Record<string, string> }, as: Answer, fit: number, any: number, serves: string, why: string, pt: Parts, extra: Partial<Cand> = {}, parent?: string): void =>
    void cands.push({ target: t, step: stepOf(t, p, as, fit, why, parent ? { parent } : {}, pt), fit, any, serves, ...extra });

  // the achievements' objectives (a filler's: `none:filler` where it is taken)
  for (const t of targetsOf(world, true)) {
    if (!t.achievement || t.gates.some((g) => g.kind === "event")) continue;
    if (blocked(t.key)) { cutOff(t.key, blockBy(t.key)); continue; }
    if (notMine(t.work)) { cutOff(t.key, "lane"); continue; }
    if (guard(t.work)) { cutOff(t.key, CUTS.noXp); continue; }
    const left = t.left - inFlight(t.key);
    if (left <= 0) continue;
    const p0 = planObjective(t, ch, world, left);
    if (!p0 || (t.work.kind === "kill" && !admitted(ch, world, t.work.monster))) continue;
    const h = achHours(t.achievement, name, world), gate = chains.gates.find((g) => g.key === `ach:${t.achievement}`);
    let serves = `ach:${t.achievement}`;
    const k = weight(serves, p0.work, t.key);
    let any = ((t.points * (world.config.weight[t.achievement] ?? 1)) / Math.max(h, 0.01)) * k, fit = h <= calH ? any : 0;
    if (gate) { // the Tasks Trader's gate of a chain: the chain's score where it beats its own
      const s = rootIn(gate.roots), kg = weight(s, p0.work, t.key);
      if (gate.any * kg > any) { serves = s; any = gate.any * kg; fit = gate.fit * kg; }
    }
    const p = fightPlan(p0, t.work.kind === "kill" ? perOf(t.work) : 1, fit, any, left);
    if (!p || (t.filler && p.toll?.gold)) continue;
    const goal = `${achievementOf(t.achievement)?.name ?? t.achievement}: ${left} left`;
    push(t, p, t.filler ? "filler" : "objective", fit, any, serves, `${goal}, +${t.points} pts in ~${fmt(h)} h; ${p.units} now (${fmt(p.hours)} h)${p.note}`, parts(goal, [`+${t.points} pts in ~${fmt(h)} h`, `${p.units} now (${fmt(p.hours)} h)`], p.note), t.filler ? { filler: true } : {});
  }

  // a lane's level: the best of the reasons asking it (a level goal, a bundle of achievements, a piece's or a chain's craft level)
  const levels = new Map<string, Cand>();
  const levelCand = (lane: Lane, to: number, fit0: number, any0: number, serves: string, said: string): void => {
    const key = `lvl:${lane}:${to}`;
    if (blocked(key)) return cutOff(key, blockBy(key), { fit: fit0, any: any0 });
    let p0 = planOf(lane);
    if (!p0) return;
    if (notMine(p0.work)) return cutOff(key, "lane", { fit: fit0, any: any0 });
    const k = weight(serves, p0.work, key), fit = fit0 * k, any = any0 * k;
    const had = levels.get(key);
    if (had && (had.fit > fit || (had.fit === fit && had.any >= any))) return;
    let p = fightPlan(p0, 1, fit, any, Infinity);
    if (!p && lane === "combat") p = (p0 = planLevel(lane, ch, gearWorld(world), bonus)) && fightPlan(p0, 1, fit, any, Infinity); // the pick's potions held for better works
    if (!p0 || !p) return;
    const t: Target = { key, points: 0, work: { kind: "level", lane, to }, left: 1, gates: [], filler: false };
    const goal = `${lane} ${levelOf(ch, lane)} → ${to}`;
    levels.set(key, { target: t, step: stepOf(t, p, "level", fit, `${goal} for ${said}; ${p0.what}, ${p.units} now (${fmt(p.hours)} h)${p.note}`, {}, parts(goal, [said, p0.what, `${p.units} now (${fmt(p.hours)} h)`], p.note)), fit, any, serves });
  };
  // its level goals: one goal worth W points (× in weight()), over its hours — pro rata where a wall comes first
  for (const g of goals.values()) {
    if (g.who !== name) continue;
    const L = levelOf(ch, g.lane);
    let to = L, h = 0;
    for (; to < g.to; to++) { const x = hoursToLevel(g.lane, to, to + 1, world, ch); if (!Number.isFinite(x)) break; h += x; }
    if (to === L) continue; // a wall here: phase 2's
    const any = (to - L) / (g.to - L) / Math.max(h, 0.01);
    levelCand(g.lane, g.to, h <= calH ? any : 0, any, g.id, `${g.id}: W ${book.weight} pts${to < g.to ? ` × ${to - L}/${g.to - L} levels (a wall at ${to})` : ""} in ~${fmt(h)} h`);
  }
  // the walls' craft levels this character holds: at their roots' pooled score
  for (const l of chains.levels) if (l.who === name) levelCand(l.lane, l.to, l.fit, l.any, rootIn(l.roots), `the set past the wall of ${l.roots.join(", ")} (${fmt(l.hours)} h pooled)`);
  // each lane's bundle: the achievements behind its next gate (rule 3)
  for (const lane of lanes) {
    const b = bundleOf(lane, name, world);
    if (!b || !Number.isFinite(b.hGate)) continue;
    const s = bundleScore(b, b.hGate, calH), top = [...b.behind].sort((x, y) => y.points - x.points || (x.code < y.code ? -1 : 1))[0];
    levelCand(lane, b.wall ?? b.next, s.fit, s.any, top ? `ach:${top.code}` : `none:lvl:${lane}`, `+${s.points} pts behind it (${b.behind.map((x) => x.code).join(", ")})`);
  }

  // supply: the objectives' bills, the pieces of gear by need and of the walls' sets, the consumables, the walls' trainings — their leaves.
  // A piece both gear by need and a wall's set ask is the better-scored parent's: a wall seen ahead never takes a piece from the
  // road that needs it now
  const base = baseParents(world, name), wOf = (serves: string): number => (goals.has(serves) || chains.ids.has(serves) ? book.weight : 1);
  const mine = new Set(chains.pieces.filter((c) => { const b = base.find((p) => p.key === c.key); return !b || c.any * book.weight >= b.any * wOf(rootOf(b.key, name, world, goals, chains.to)); }).map((c) => c.key));
  const walled = chains.pieces.filter((p) => mine.has(p.key)).flatMap((p): (Parent & { code: string })[] => {
    const qty = p.copies - inFlight(p.key) - (world.bags?.[p.code] ?? 0), n = Math.ceil(qty - 1e-9);
    if (n < 1) return [];
    const demand: [string, number][] = item(p.code)?.craft ? recipeDemand(p.code, n) : [[p.code, n]]; // a drop: its kills
    return [{ code: p.code, key: p.key, label: `${itemName(p.code)} ×${n} for the wall of ${p.roots.join(", ")}`, points: p.points, fit: p.fit, any: p.any, hours: p.hours, demand, gated: billOf(world, name, demand).gated, copies: n }];
  });
  const train = (lane: Lane) => { const l = chains.levels.find((x) => x.lane === lane); return l && { target: l.to, score: { points: l.points, fit: l.fit, any: l.any } }; };
  const parents = [...base.filter((p) => !mine.has(p.key)), ...walled, ...consParents(world, name, chains.to), ...trainParents(world, name, calH, train)].filter((p) => !p.waits?.length);
  const leaves = supplyNeeds(world, name, parents, srcInFlight, true);
  const roots = new Map<string, string>();
  const rootFor = (key: string): string => roots.get(key) ?? roots.set(key, chains.roots.has(key) && (!key.startsWith("gear:") || mine.has(key)) ? rootIn(chains.roots.get(key)!) : rootOf(key, name, world, goals, chains.to)).get(key)!;
  const coinCand = coinCandFor(world, ch, last, () => ({}));
  for (const s of leaves) {
    if (s.gates.some((g) => g.kind === "event")) continue;
    const par = s.parent, serves = rootFor(par.key);
    if (blocked(s.key)) { cutOff(s.key, blockBy(s.key), par); continue; }
    const t: Target = { key: s.key, points: 0, work: s.work, left: s.short, gates: s.gates, filler: false };
    if (s.code === "tasks_coin") { // the held monsters task's kills, or a visit to take one (its score × the weight, not × 1.1 twice)
      const c = coinCand(s.short, par, t, s.via);
      if (!c) continue;
      if (guard(c.step.work)) { cutOff(s.key, CUTS.noXp, par); continue; }
      const k = weight(serves, c.step.work, s.key) / (last?.target === s.key ? 1.1 : 1);
      cands.push({ ...c, fit: c.fit * k, any: c.any * k, step: { ...c.step, score: c.step.score * k }, serves });
      continue;
    }
    let p: (Plan & { wear?: Record<string, string> }) | undefined, note = "", k = 1;
    if (s.kind === "src") {
      const src = pickSource(s.code, ch, world);
      if (!src) continue;
      if (notMine(src.work)) { cutOff(s.key, "lane", par); continue; }
      if (guard(src.work)) { cutOff(s.key, CUTS.noXp, par); continue; }
      k = weight(serves, src.work, s.key);
      const acts = Math.ceil((s.short / perOf(s.work)) * src.per - 1e-9); // short is in actions of the static source
      const c = chunk(src.work, src.sec, acts, world, src, ch, 1);
      const f = c && fightPlan(c, 1, par.fit * k, par.any * k, acts);
      if (!f) continue;
      p = f;
      note = `${f.note}; ${src.work.kind === "gather" ? resourceOf(src.work.resource)?.name ?? src.work.resource : monsterName(src.work.monster)}`;
    } else if (s.work.kind === "buy") {
      const w = s.work, spot = nearestSpot(placeOf(ch), "npc", w.npc, world);
      const n = Math.min(Math.ceil(s.short - 1e-9), feedable(s.code, world, name), Math.floor(ch.inventory_max_items / (w.price + 1)));
      if (spot && n >= 1) p = { work: w, units: n, hours: (5 + stepSec(spot.place, placeOf(ch))) / 3600, place: spot.place, withdraw: { [w.currency]: n * w.price } };
      k = weight(serves, w, s.key);
    } else {
      const r = item(s.code)?.craft, spot = r && nearestSpot(placeOf(ch), "workshop", r.skill, world);
      if (!r || !spot || levelOf(ch, r.skill as Lane) < r.level) continue;
      if (notMine(s.work)) { cutOff(s.key, "lane", par); continue; }
      const q = Math.max(1, r.quantity), runs = Math.min(Math.ceil(s.short / q - 1e-9), feedable(s.code, world, name), Math.floor(CHUNK_SEC / CRAFT_SEC));
      if (runs >= 1) p = { work: s.work, units: runs * q, hours: (runs * CRAFT_SEC + stepSec(spot.place, placeOf(ch), craftTrips(s.code, runs, world, ch))) / 3600, place: spot.place, withdraw: Object.fromEntries(recipeDemand(s.code, runs)) };
      k = weight(serves, s.work, s.key);
    }
    if (!p) continue;
    const goal = `${itemName(s.code)}: ${fmt(s.short)} short`;
    push(t, p, "supply", par.fit * k, par.any * k, serves, `${goal} for ${par.label} (+${par.points} pts, chain ~${fmt(par.hours)} h); ${p.units} now (${fmt(p.hours)} h)${note}`, parts(goal, [`for ${par.label}: +${par.points} pts, chain ~${fmt(par.hours)} h`, `${p.units} now (${fmt(p.hours)} h)`], note), {}, par.key);
  }
  // the pieces themselves: made by whoever has the craft's level (P2); a holder under it levels the craft for the piece
  const pieces: [string, number, boolean][] = [...[...gearPieces(world, name)].filter(([code]) => !mine.has(`gear:${code}`)).map(([code, piece]): [string, number, boolean] => [code, [...piece.copies.values()].reduce((s, x) => s + x, 0), !!piece.bought]),
    ...chains.pieces.filter((p) => mine.has(p.key)).map((p): [string, number, boolean] => [p.code, p.copies, false])];
  for (const [code, copies, bought] of pieces) {
    const key = `gear:${code}`, par = parents.find((x) => x.key === key), r = item(code)?.craft;
    const qty = copies - inFlight(key) - (world.bags?.[code] ?? 0);
    if (bought || !par || !r || qty <= 0) continue;
    const serves = rootFor(key);
    if (levelOf(ch, r.skill as Lane) < r.level) {
      if (crafterOf(r.skill, world) === name) levelCand(r.skill as Lane, r.level, par.fit, par.any, serves, `${itemName(code)} ×${Math.ceil(qty)} (${par.label})`);
      continue;
    }
    const spot = nearestSpot(placeOf(ch), "workshop", r.skill, world), runs = Math.min(Math.ceil(qty - 1e-9), feedable(code, world, name));
    if (blocked(key)) { cutOff(key, blockBy(key), par); continue; }
    if (!spot || runs < 1) continue;
    const w: Work = { kind: "craft", code }, k = weight(serves, w, key);
    const t: Target = { key, points: 0, work: w, left: qty, gates: [], filler: false };
    const p: Plan = { work: w, units: runs, hours: (runs * CRAFT_SEC + stepSec(spot.place, placeOf(ch), craftTrips(code, runs, world, ch))) / 3600, place: spot.place, withdraw: Object.fromEntries(recipeDemand(code, runs)) };
    const goal = `${itemName(code)} ×${Math.ceil(qty)}`;
    push(t, p, "supply", par.fit * k, par.any * k, serves, `gear: ${goal} for ${par.label}; ${runs} now`, parts(goal, [par.label, `${runs} now`]), {}, key);
  }
  // a chain's craft whose level nobody that may craft it has: the level, for its lane's holder (task 012's rule)
  for (const par of parents) for (const g of par.gated ?? []) {
    if (Number.isFinite(g.hours) && lanes.includes(g.lane)) levelCand(g.lane, g.level, par.fit, par.any, rootFor(par.key), `${itemName(g.code)} in the chain of ${par.label}`);
  }
  return { cands: [...cands, ...levels.values()], leaves };
}

/** The order: a real candidate that fits, a filler that fits, a real one by points an hour, a filler by points an hour. */
export function choose(cands: Cand[]): { c: Cand; tier: string } | undefined {
  const by = (k: "fit" | "any") => (a: Cand, b: Cand): number => b[k] - a[k] || (a.target.key < b.target.key ? -1 : a.target.key > b.target.key ? 1 : 0);
  const top = (pool: Cand[], k: "fit" | "any"): Cand | undefined => pool.filter((c) => c[k] > 0).sort(by(k))[0];
  const real = cands.filter((c) => !c.filler), fill = cands.filter((c) => c.filler);
  for (const [pool, k, tier] of [[real, "fit", "fits"], [fill, "fit", "filler"], [real, "any", "points an hour"], [fill, "any", "filler, points an hour"]] as const) {
    const c = top(pool, k);
    if (c) return { c, tier };
  }
  return undefined;
}
