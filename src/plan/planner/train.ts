// Task 029: the fleet levels the crafts — a training's materials are everybody's work. Pure.
//   A.1 a gear craft (GEAR_CRAFT) whose holder — a worker that is on — stands under the target (craftTarget: the highest
//       fighter's level + 5, down to a multiple of 5, at least WORKER_CRAFT, at most the level cap) has its next level as a
//       parent of supply (`train:<lane>`): the picked recipe's materials for the runs that level still takes, recycling's
//       return off. Its leaves are needs of the fighters' road (decide.ts: a worker's first tier; a fighter's kill, A.3).
//   A.2 one picker (trainPick) names the recipe for the parent, the train step and so the loop (the step's `code`, which the
//       train item crafts): XP an hour, a material at the seconds of whoever supplies it under this task (supplierSec: a
//       fighter's kill, the lane holder's gather, the bank's stock free), recycling's return off. A recipe whose batch the
//       bank covers goes first, so a batch's banked materials are used before the choice moves; while the holder runs a
//       train step every other character supplies that step's recipe (trainParents' `fixed`); the choice moves only between
//       steps, as the stock moves.
//   A.5 the train step (trainPlan) is `runs` of that recipe to the end of its level: what the bank covers when that is a
//       batch or more — the crafts alone; else the level, the bank's part free and the rest at the crafter's own sourcing
//       (the loop's sourceOne). Its hours are that.
// The score of a training parent is no new term: the best of the lane's rule-3 level candidate (the bundle up to its gate,
// bundle.ts) and the gear needs whose pieces ask a level of that craft above the holder's (gear.ts) — both are the scores a
// level candidate of that lane carries today. None: no parent (the worker's third tier, craft ahead, still trains it).
// Task 043 (B; Alex, 11-28: alchemy to 40): with the stage naming alchemy (stage.ts alchemyStaged) it is trained as a gear
// craft is, to the stage's number — brewed in bulk from the bank, the board's way: the recipe whose whole chain (its plants
// gathered by the holder, a drop by a worker's kill, else bought: supplierSec, billOf) gives the most XP an hour; among those
// within a tenth of it, one whose potion the fleet will use (stage.ts usedPotions: stage.json's `potions`, task 045). Its products are banked, never recycled (a party's
// potions); its parent is the holder's alone (its plants are the holder's to gather). decide.ts planLevel gathers instead only
// where a node beats the brewing.

import { catalog, item, itemName, monster as monsterOf, resource as resourceOf } from "../../catalog";
import { GEAR_SLOTS, slotCode } from "../../types/api";
import { atlas } from "../../catalog/atlas";
import { CRAFT_SEC, spentShare, trainRecycles } from "../xp";
import { CHUNK_SEC, GATHER_LANES, GEAR_CRAFT, RAID_WAYS, SALMON_STOCK, TRAIN_HUNT } from "./config";
import { aloneKept, brewerOf, farmKeys, farmPotions, heldOf, keyWants, kitPieces, kitPotions, raidStock } from "./party";
import type { KeyWant } from "./party";
import { bestOrder } from "./market";
import { bossWorld, eventStocks } from "./consumables";
import { alchemyStaged, gateRank, stageCraft, stageOf, stageTrain, trainOf, usedPotions } from "./stage";
import { actionSec, levelOf, stepSec } from "./cost";
import { bundleOf, bundleScore } from "./bundle";
import { gearPieces } from "./gear";
import { isOn, met } from "./gates";
import { admitted, craftWisdom, keyInto, nearestSpot, placeOf, staticTiles, teleportsInto, toolCut } from "./reach";
import { crafterOf, roleOf, rolesFor } from "./roles";
import { available } from "./stock";
import { billOf, fleetSec } from "./supply";
import { sourceFor } from "./targets";
import type { Gated, Parent } from "./supply";
import { craftXpOf } from "./xp";
import type { Character } from "../../types/api";
import type { Gate, Lane, Place, Work, World } from "./types";

/** Task 027 (decision 66): the least level a worker's gear craft is led to ahead of the fighters. */
export const WORKER_CRAFT = 30;
/** Task 095 (D): the score of a training the stage's `train` names when nothing else scores it — under every need with points. */
const LISTED_SCORE = 1e-6;
/** One run of a training: the craft and the recycle (one action each, the log's ~5 s); a banked product (a potion) the craft. */
const runSec = (code: string, listed = false): number => (trainRecycles(code, listed) ? 2 : 1) * CRAFT_SEC;
/** Task 043 (B.1): the lanes trained to a number — the gear crafts, and alchemy where the stage names it. */
export const trainLanes = (world: World): Lane[] => (alchemyStaged(world) ? [...GEAR_CRAFT, "alchemy"] : GEAR_CRAFT);

/** Task 027e (B.3), task 029 (A.6): the level the gear crafts are led to — the tier the fighters wear next. Task 036 (A.1):
 *  with a stage that names crafts, the stage's number for `lane` (0: not named, not trained — stage.ts stageCraft). */
export function craftTarget(world: World, lane?: Lane): number {
  const st = lane ? stageCraft(world, lane) : undefined;
  if (st != null && (lane === "alchemy" || stageOf(world)?.v !== 2)) return st;
  const cap = atlas()?.xpNeeded.length ?? Infinity;
  const top = Math.max(0, ...world.characters.filter((c) => isOn(c.name, world) && roleOf(c.name, world) === "fighter").map((c) => c.level));
  return Math.max(st ?? 0, Math.min(cap, Math.max(WORKER_CRAFT, Math.floor((top + 5) / 5) * 5))); // S10-19 (B): a v2 gear craft's number, a floor
}

const supMemo = new WeakMap<World, Map<string, number>>();
/** A.2: a training's field action at the seconds of whoever supplies it under this task — a kill at the quickest hunter that
 *  is on, admitted and reaches it, a gather at its lane's holder; else the fleet's (supply.ts fleetSec). Task 036 (B.1; 033b:
 *  with TRAIN_HUNT off no fighter hunts a training's kill): the hunters are the workers (the fighters with TRAIN_HUNT, A.3), and
 *  a kill none of them makes has no fleet price — billOf prices the drop at its fair ask inside the purse (market.ts
 *  marketQuote), else the recipe is no candidate and the picker takes its next. A World whose characters hold no role: as
 *  before. Task 077 (A): a kill a fighter at the cap that is on is admitted to and reaches is its alone, at its seconds.
 *  S10-10: `any` — a kill at whoever hunts it, whatever its role (season 10's P2). */
export function supplierSec(w: Work, gates: Gate[], world: World, any = false): number {
  let m = supMemo.get(world);
  if (!m) supMemo.set(world, (m = new Map()));
  const k = `${any ? "*" : ""}${w.kind === "kill" ? `kill:${w.monster}` : w.kind === "gather" ? `gather:${w.resource}` : JSON.stringify(w)}`;
  let s = m.get(k);
  if (s != null) return s;
  s = Infinity;
  const may = (c: Character): boolean => isOn(c.name, world) && gates.every((g) => g.kind === "win" || met(g, c, world));
  const roles = world.characters.some((c) => roleOf(c.name, world));
  if (w.kind === "kill") {
    const hunter = (world.config.trainHunt ?? TRAIN_HUNT) ? "fighter" : "worker", bw = bossWorld(world, w.monster), cap = atlas()?.xpNeeded.length ?? Infinity;
    const hunts = (c: Character): boolean => may(c) && admitted(c, bw, w.monster) && !!nearestSpot(placeOf(c), "monster", w.monster, world, c.name);
    // task 077 (A): a kill a fighter at the cap is admitted to is its (the workers leave it) — priced at its seconds
    const top = world.characters.filter((c) => c.level >= cap && roleOf(c.name, world) === "fighter" && hunts(c));
    for (const c of top.length ? top : world.characters.filter((c) => (any || roleOf(c.name, world) === hunter) && hunts(c))) s = Math.min(s, actionSec(w, c, world));
  } else if (w.kind === "gather") {
    const lane = resourceOf(w.resource)?.skill as Lane | undefined;
    const h = world.characters.find((c) => isOn(c.name, world) && !!lane && (rolesFor(world)[c.name] ?? []).includes(lane));
    if (h && may(h)) s = actionSec(w, h, world);
  }
  if (!Number.isFinite(s) && (w.kind !== "kill" || !roles)) s = fleetSec(w, gates, world);
  m.set(k, s);
  return s;
}

/** The crafter's own seconds for a field action of its loop (sourceOne: a gather it meets, a hunt it is admitted to), else ∞. */
const ownSec = (ch: Character) => (w: Work, gates: Gate[], world: World): number =>
  gates.every((g) => g.kind === "win" || met(g, ch, world)) && (w.kind !== "kill" || admitted(ch, world, w.monster)) ? actionSec(w, ch, world) : Infinity;

export interface TrainPick {
  lane: Lane; code: string;
  L: number;                  // the level trained
  xp: number;                 // XP a run at L
  runs: number;               // the runs left in the level (the XP left ÷ xp)
  batch: number;              // the loop's batch: half a bag of direct materials (queue.ts batchRuns)
  covered: number;            // runs the bank covers now (direct materials, for the crafter); a batch of them (or the level's
                              // last runs) is "covered": the crafts alone
  demand: [string, number][]; // the level's materials, recycling's return off
  hours: number;              // the level at the suppliers' seconds, the bank free, with its runs
  gated: Gated[];
  listed?: true;              // task 095 (D): a recipe the stage's `train` names — recycled where the game recycles it
  waits?: string;             // task 095 (D): none of the list can be made now — the first's, and what it waits for
  keep?: number;              // task 095 (D): a tool's copies the fleet holds before any is recycled (one for its lane's holder)
}

const heldMemo = new WeakMap<World, Map<Lane, Map<string, number>>>();
/** Task 105 (D): what the listed trainings before `lane` on the stage's gateOrder (stage.ts gateRank: they rank above it) take of the
 *  bank in their level in hand — their picker's materials, recycling's return off. A listed lane's train step counts the bank less
 *  it: the axe's step leaves the ring's Dark Essence, the ring's the platelegs' Lizard Eyes. Memoised per World. */
function heldBefore(lane: Lane, world: World): Map<string, number> {
  let m = heldMemo.get(world);
  if (!m) heldMemo.set(world, (m = new Map()));
  let out = m.get(lane);
  if (out) return out;
  m.set(lane, (out = new Map()));
  const train = stageOf(world)?.train, r = gateRank(world, lane, 1);
  if (!train?.[lane]) return out;
  for (const l of GEAR_CRAFT) {
    const h = world.characters.find((c) => c.name === crafterOf(l, world));
    if (l === lane || !train[l] || gateRank(world, l, 1) <= r || !h || !isOn(h.name, world) || levelOf(h, l) >= craftTarget(world, l) || !stageTrain(world, l, levelOf(h, l))) continue;
    for (const [c, q] of trainPick(l, h, world)?.demand ?? []) out.set(c, (out.get(c) ?? 0) + q);
  }
  return out;
}
/** The bank's units of `code` a `lane` train step may take: the bank as the crafter may plan with it, less heldBefore's. S10-19 (B):
 *  `hold` false — a v2 craft whose list does not stand (trainPick's second pass, its pick off the list) holds nothing back, as with none. */
const freeOf = (code: string, lane: Lane, ch: Character, world: World, hold = true): number => Math.max(0, available(code, world, ch.name) - (hold ? heldBefore(lane, world).get(code) ?? 0 : 0));

const pickMemo = new WeakMap<World, Map<string, TrainPick | null>>();
/** A.2: the recipe `ch` trains `lane` on now (or `fixed`, a running step's), the bank as the crafter may plan with it. Task 078
 *  (B): `only` — among the recipes that take that material, its event taken as up (an event's drop at its spawn: trainRoad).
 *  S10-10: `any` — its kills priced at whoever hunts them (supplierSec's `any`). */
export function trainPick(lane: Lane, ch: Character, world: World, fixed?: string, only?: string, any = false): TrainPick | undefined {
  let memo = pickMemo.get(world);
  if (!memo) pickMemo.set(world, (memo = new Map()));
  const key = `${lane}|${ch.name}|${fixed ?? ""}|${only ?? ""}${any ? "|*" : ""}`;
  const hit = memo.get(key);
  if (hit !== undefined) return hit ?? undefined;
  const L = levelOf(ch, lane);
  const left = Math.max(1, (atlas()?.xpNeeded[L] ?? 0) - (((ch as unknown as Record<string, number>)[`${lane}_xp`]) ?? 0));
  type C = TrainPick & { n: number; rate: number };
  const cands: C[] = [];
  const W = craftWisdom(ch, world, lane); // task 091 (B): a run's XP in the craft's set
  // task 095 (D): the stage's `train` names the recipes — its candidates are the list's, whatever trainRecycles says of them
  let list = only ? stageTrain(world, lane, L) : trainOf(world, lane, L), listed = !!list; // S10-19 (B): a material's pick, the list that stands
  let first: C | undefined; // the first of the list that cannot be made now (its bill out or with no price)
  // S10-19 (B): a v2 list prefers — with none of it to be made now, a second pass is the picker's own, as with no list
  for (let pass = 0; pass < 2; pass++) {
  for (const it of catalog().items.values()) {
    const r = it.craft;
    if (!r || r.skill !== lane || r.level > L || (fixed && it.code !== fixed) || (only && !r.items.some((g) => g.code === only)) || (list && !list.includes(it.code))) continue;
    const xp = craftXpOf(it.code, L, W);
    // the loop recycles its product where the game does: of common stuff, or (task 078, A) holding a coin's material — a cure,
    // a crystal, a fabric, its coins the capped fighters' tasks' (xp.ts trainRecycles); a product of other rare stuff (a gem
    // alone) is no training. Task 043: a potion is banked, never recycled — the training's product is the party's stock
    const recycled = trainRecycles(it.code, listed);
    if (!(xp > 0) || (!recycled && lane !== "alchemy" && !listed)) continue;
    const n = r.items.reduce((s, g) => s + g.quantity, 0);
    const runs = Math.ceil(left / xp - 1e-9);
    // task 095 (D): a listed tool — a copy for its lane's holder first: one is banked before any is recycled while the fleet holds none
    const toolLane = listed && it.subtype === "tool" ? GATHER_LANES.find((l) => toolCut(it.code, l) > 0) : undefined;
    const keep = toolLane && !world.bank.some((b) => b.code === it.code && b.quantity > 0) && !(world.bags?.[it.code] ?? 0) && !world.characters.some((c) => (rolesFor(world)[c.name] ?? []).includes(toolLane) && GEAR_SLOTS.some((g) => slotCode(c, g) === it.code)) ? 1 : 0;
    // recycling hands back a share of the materials (random units: by expectation); a rare one (the coin's) counted as spent
    // task 077 (B): at least one run's — the return comes after the craft (the last run of a level asked 7 of the 8 bars it takes:
    // no train step, no leaf, 13 days in 074's road)
    const demand = r.items.map((g): [string, number] => [g.code, Math.max(g.quantity, Math.ceil(g.quantity * runs * spentShare(it.code, g.code, listed) - 1e-9)) + keep * g.quantity]);
    const bill = billOf(world, ch.name, demand, new Map(), true, any ? (w, g, wd) => supplierSec(w, g, wd, true) : supplierSec);
    const hours = bill.hours + (runs * runSec(it.code, listed)) / 3600;
    const covered = Math.min(...r.items.map((g) => Math.floor(freeOf(g.code, lane, ch, world, pass === 0) / g.quantity + 1e-9)));
    const batch = Math.max(1, Math.floor(ch.inventory_max_items / 2 / Math.max(1, n)));
    const mark = { ...(listed ? { listed: true as const } : {}), ...(keep ? { keep } : {}) };
    if (bill.out.length || !Number.isFinite(bill.hours)) {
      // task 095 (D): none of the list can be made now — the first's materials stay the training's leaves; no recipe off the list
      if (list && !only && (!first || list.indexOf(it.code) < list.indexOf(first.code))) first = { lane, code: it.code, L, xp, runs, batch, covered, demand, hours, gated: bill.gated, ...mark, waits: waitsOf(r, bill.out, ch, world), n, rate: 0 };
      continue;
    }
    // task 063 (D1): a material that is an event's drop is to be had only while its event is up or the bank covers the batch
    // (the Gold Sword's Demon Horn) — else the recipe is no candidate and the picker takes its next
    if (r.items.some((g) => { const s = sourceFor(g.code); return g.code !== only && typeof s !== "string" && s.gates.some((x) => x.kind === "event" && !met(x, ch, world)) && available(g.code, world, ch.name) < g.quantity * Math.min(batch, runs) - 1e-9; })) continue;
    cands.push({ lane, code: it.code, L, xp, runs, batch, covered, demand, hours, gated: bill.gated, ...mark, n, rate: (runs * xp) / Math.max(hours, 1e-9) });
  }
  if (cands.length || !list || only || stageOf(world)?.v !== 2) break;
  list = undefined; listed = false;
  }
  if (!cands.length && first && listed) cands.push(first); // S10-19 (B): a v2 list dropped — the picker's own, none
  const cov = (x: C): boolean => x.covered >= Math.min(x.batch, x.runs);
  const better = (c: C, b: C | undefined): boolean => !b ? true
    : cov(c) !== cov(b) ? cov(c)
    : c.rate > b.rate || (c.rate === b.rate && (c.n < b.n || (c.n === b.n && c.code < b.code)));
  let best = cands.reduce<C | undefined>((b, c) => (better(c, b) ? c : b), undefined);
  // task 043 (B.3): among the recipes within a tenth of the best (as the bank covers them), one whose potion the fleet will use
  const USED = new Set(usedPotions(world)); // task 045 (D): stage.json's `potions`
  const used = best && !USED.has(best.code) ? cands.filter((c) => USED.has(c.code) && cov(c) === cov(best!) && c.rate >= 0.9 * best!.rate).reduce<C | undefined>((b, c) => (better(c, b) ? c : b), undefined) : undefined;
  best = used ?? best;
  const out = best ? (({ n, rate, ...p }) => p)(best) : undefined;
  memo.set(key, out ?? null);
  return out;
}

/** Task 095 (D): what a listed recipe that cannot be made now waits for — each direct material a run lacks in the bank with its
 *  source and what stands before it: "Dark Essence 0 of 3: the Cultist Alchemist, another layer". */
function waitsOf(r: { items: { code: string; quantity: number }[] }, out: string[], ch: Character, world: World): string {
  const short = r.items.filter((g) => available(g.code, world, ch.name) < g.quantity - 1e-9).map((g) => {
    const s = sourceFor(g.code), why = out.find((o) => o.startsWith(`${itemName(g.code)}: `))?.slice(itemName(g.code).length + 2);
    const from = typeof s === "string" ? "" : s.work.kind === "kill" ? `the ${monsterOf(s.work.monster)?.name ?? s.work.monster}` : s.work.kind === "gather" ? `the ${resourceOf(s.work.resource)?.name ?? s.work.resource}` : "";
    return `${itemName(g.code)} ${Math.floor(available(g.code, world, ch.name))} of ${g.quantity}${from || why ? `: ${[from, why].filter(Boolean).join(", ")}` : ""}`;
  });
  return short.join("; ") || out.join("; ") || "no price for its materials";
}

const gatesMemo = new WeakMap<World, Map<Lane, { holder: string; level: number; gate: number; pieces: string[] }>>();
/** Task 087 (C): the crafts the current stage's `gateOrder` lists that stand under a gate — a listed piece (`pieces`) the craft
 *  makes waits on a level above its holder's, up to the stage's number (the gate: the lowest such level) — in the list's order.
 *  Empty without a list. Memoised per World. */
export function stageGates(world: World): Map<Lane, { holder: string; level: number; gate: number; pieces: string[] }> {
  let out = gatesMemo.get(world);
  if (out) return out;
  gatesMemo.set(world, (out = new Map()));
  const st = stageOf(world);
  for (const lane of (st?.gateOrder ?? []) as Lane[]) {
    const h = world.characters.find((c) => c.name === crafterOf(lane, world));
    if (!h) continue;
    const L = levelOf(h, lane), top = stageCraft(world, lane) ?? 0;
    const ps = (st!.pieces ?? []).filter((c) => { const r = item(c)?.craft; return r?.skill === lane && r.level > L && r.level <= top; });
    if (ps.length) out.set(lane, { holder: h.name, level: L, gate: Math.min(...ps.map((c) => item(c)!.craft!.level)), pieces: ps });
  }
  return out;
}
/** Task 087 (C): the gate in hand — the first of stageGates: its holder, level, the gate, and the runs of the picker's recipe to it
 *  (its XP a run at the holder's level: shortcut, a recipe's XP a run moves little within ten levels). The Stage card's skills row
 *  (state/stage.ts). */
export function gateInHand(world: World): { lane: Lane; holder: string; level: number; gate: number; runs?: number } | undefined {
  const [lane, g] = [...stageGates(world)][0] ?? [];
  const h = lane && world.characters.find((c) => c.name === g!.holder);
  if (!lane || !g || !h) return undefined;
  const need = atlas()?.xpNeeded ?? [];
  let xp = -(((h as unknown as Record<string, number>)[`${lane}_xp`]) ?? 0);
  for (let l = g.level; l < g.gate; l++) xp += need[l] ?? 0;
  const p = trainPick(lane, h, world);
  return { lane, holder: g.holder, level: g.level, gate: g.gate, ...(p ? { runs: Math.ceil(Math.max(0, xp) / p.xp - 1e-9) } : {}) };
}

/** Task 095 (D): the Stage card's craft row where the stage's `train` names the craft's recipes — "40 → 41: Mithril Platelegs ×8
 *  (1658 XP a run)", or, none of the list to be made now, "40 → 41: Mithril Pickaxe — Dark Essence 0 of 3: the Cultist Alchemist,
 *  another layer". Undefined: no list in force, no holder on, or the craft at its number. */
export function trainLine(world: World, lane: Lane): string | undefined {
  const h = world.characters.find((c) => c.name === crafterOf(lane, world));
  if (!h || !isOn(h.name, world) || !stageTrain(world, lane, levelOf(h, lane)) || levelOf(h, lane) >= craftTarget(world, lane)) return undefined;
  const p = trainPick(lane, h, world);
  return p ? `${p.L} → ${p.L + 1}: ${itemName(p.code)}${p.waits ? ` — ${p.waits}` : ` ×${p.runs} (${p.xp} XP a run)`}` : `${levelOf(h, lane)} → ${levelOf(h, lane) + 1}: ${eventWait(lane, h, world) ?? "none of the stage's recipes gives XP"}`;
}
/** Task 104 (A.1): a listed recipe that gives XP but is no candidate for an event's drop short of a batch (trainPick, task 063 D1: the
 *  Mithril Platelegs' Lizard Eye, the Bandit Camp's) — "Mithril Platelegs (1604 XP a run) — Lizard Eye 1 of 10 for a batch: the
 *  Bandit Camp's drop, waits for its spawn"; undefined: none such. */
function eventWait(lane: Lane, h: Character, world: World): string | undefined {
  const L = levelOf(h, lane), W = craftWisdom(h, world, lane);
  const left = Math.max(1, (atlas()?.xpNeeded[L] ?? 0) - (((h as unknown as Record<string, number>)[`${lane}_xp`]) ?? 0));
  for (const code of stageTrain(world, lane, L) ?? []) {
    const r = item(code)?.craft, xp = craftXpOf(code, L, W);
    if (!r || r.level > L || !(xp > 0)) continue;
    const runs = Math.min(Math.max(1, Math.floor(h.inventory_max_items / 2 / Math.max(1, r.items.reduce((t, g) => t + g.quantity, 0)))), Math.ceil(left / xp - 1e-9));
    for (const g of r.items) {
      const s = sourceFor(g.code), ev = typeof s === "string" ? undefined : s.gates.find((x) => x.kind === "event" && !met(x, h, world));
      const have = Math.floor(available(g.code, world, h.name) + 1e-9);
      if (ev?.kind === "event" && have < g.quantity * runs) return `${itemName(code)} (${xp} XP a run) — ${itemName(g.code)} ${have} of ${g.quantity * runs} for a batch: the ${catalog().events.get(ev.code)?.name ?? ev.code}'s drop, waits for its spawn`;
    }
  }
  return undefined;
}

/** Task 093 (B): a piece one gate ahead — its craft level is the gate in hand (stageGates' first: its lane, at the gate's level),
 *  its holder under it: "gearcrafting 39 → 40 in hand"; else undefined. */
export function oneGateAhead(world: World, code: string): string | undefined {
  const r = item(code)?.craft, [lane, g] = [...stageGates(world)][0] ?? [];
  return r && lane && g && r.skill === lane && r.level === g.gate && g.level < g.gate ? `${lane} ${g.level} → ${g.gate} in hand` : undefined;
}

const takesMemo = new Map<Lane, Set<string>>();
/** The direct materials of a lane's recipes (static per catalog). */
const takes = (lane: Lane): Set<string> => {
  let s = takesMemo.get(lane);
  if (!s) takesMemo.set(lane, (s = new Set([...catalog().items.values()].flatMap((it) => (it.craft?.skill === lane ? it.craft.items.map((g) => g.code) : [])))));
  return s;
};
/** Task 066 (A), 078 (B): a training's road at an event's spawn — `drop` for the runs from the holder's level to `to` on the
 *  recipe its picker takes among those that use it (the spawn up), recycling's return off: `need`, and `qty` the bank's off. */
export function trainRoad(lane: Lane, h: Character, world: World, to: number, drop: string): { code: string; runs: number; qty: number; need: number } | undefined {
  if (!takes(lane).has(drop)) return undefined; // no recipe of the lane takes it: no pick to ask (most of an event's drops)
  const p = trainPick(lane, h, world, undefined, drop);
  const g = p && item(p.code)?.craft?.items.find((x) => x.code === drop);
  if (!p || !g) return undefined;
  const need = atlas()?.xpNeeded ?? [];
  let runs = p.runs;
  const W = craftWisdom(h, world, lane);
  for (let l = p.L + 1; l < to; l++) {
    const xp = craftXpOf(p.code, l, W);
    if (!(xp > 0)) break; // outleveled by 10: no XP past it
    runs += Math.ceil((need[l] ?? 0) / xp - 1e-9);
  }
  const units = Math.ceil(g.quantity * runs * spentShare(p.code, drop, p.listed) - 1e-9);
  return { code: p.code, runs, need: units, qty: Math.max(0, Math.ceil(units - available(drop, world, h.name) - 1e-9)) };
}

/** Task 045 (C.2): the day's alchemy offerings the others cannot brew themselves (World.offerings) — a need of the alchemy
 *  holder for the day's round: their potions, the bank's first (billOf), brewed by it into the bank, where the offering takes
 *  them (state/queue.ts offeringBank). No points: a worker's rule `fed` takes it by its key (decide.ts). */
export function offeringParents(world: World, name: string): Parent[] {
  const h = world.characters.find((c) => c.name === name);
  if (!h || !world.offerings?.length || crafterOf("alchemy", world) !== name) return [];
  const asks = world.offerings.filter((o) => (item(o.code)?.craft?.level ?? Infinity) <= levelOf(h, "alchemy"));
  const demand = new Map<string, number>();
  for (const o of asks) demand.set(o.code, (demand.get(o.code) ?? 0) + o.quantity);
  return demand.size ? [{ key: "offer:alchemy", label: `the day's alchemy offerings (${asks.map((o) => `${o.quantity} ${itemName(o.code)} for ${o.name}`).join(", ")})`, points: 0, fit: 0, any: 0, hours: 0, demand: [...demand] }] : [];
}

/** Task 072 (B): the raid's way in — while a listed raid the service has read is reached by an item's teleport (reach.ts
 *  teleportsInto: the Enchanted Potion), that item is the need of the highest alchemy that is on and meets its recipe (a tie by
 *  name): the stock of two windows (RAID_WAYS each: an entry and a way back a member) and one for the gatherer's next trip, the
 *  bank's and the bags' first (billOf). It opens under RAID_WAYS + 1 held and, its step in flight, stays open to the stock.
 *  No points: the worker's rule `fed` takes it as the offerings' (its key `offer:raid:<code>`); the forward model has no raids. */
export function raidWayParents(world: World, name: string): Parent[] {
  const out: Parent[] = [];
  for (const code of stageOf(world)?.party?.raids ?? []) {
    const raid = world.raids?.[code], tile = staticTiles("raid", code)[0];
    if (!raid || !tile) continue;
    for (const tp of teleportsInto({ x: tile.x, y: tile.y, layer: tile.layer })) {
      const r = item(tp.code)?.craft;
      if (r?.skill !== "alchemy") continue;
      const brewer = world.characters.filter((c) => isOn(c.name, world) && levelOf(c, "alchemy") >= r.level).sort((a, b) => levelOf(b, "alchemy") - levelOf(a, "alchemy") || (a.name < b.name ? -1 : 1))[0];
      if (brewer?.name !== name) continue;
      const key = `offer:raid:${code}`, stock = 2 * RAID_WAYS + 1;
      const held = world.bank.reduce((t, b) => t + (b.code === tp.code ? b.quantity : 0), 0) + (world.bags?.[tp.code] ?? 0) + world.characters.reduce((t, c) => t + (c.inventory ?? []).reduce((u, x) => u + (x.code === tp.code ? x.quantity : 0), 0), 0);
      if (!(held < RAID_WAYS + 1 || (world.current[name]?.parent === key && held < stock))) continue;
      const open = raid.status === "active" && (raid.end ?? Infinity) > world.now, at = open ? raid.start ?? world.now : raid.next;
      out.push({ key, label: `the raid's way in: ${itemName(tp.code)} for the ${code.replace(/_/g, " ")} — ${held} held of ${stock} (two windows of ${RAID_WAYS} and the gatherer's next trip), for the window ${open ? "open now" : `of ${new Date(at).toISOString().slice(5, 16).replace("T", " ")}Z`}`, points: 0, fit: 0, any: 0, hours: 0, demand: [[tp.code, stock]], made: true });
    }
  }
  return out;
}

/** Task 102 (B): the raid's way in to the deadline — per listed raid reached by a brewed item's teleport (the Enchanted Potion), the
 *  windows from its next opening to `config.deadline` at the raids' read's period (the next opening less the last instance's start),
 *  RAID_WAYS each, less the potions held: `leaves` the units of each ingredient of its recipe they take (the mushroom), less none
 *  held of it (the caller counts the bank's). Empty with no period (no instance read) or no raids (the forward model). */
export function wayAhead(world: World): { windows: number; leaves: Map<string, number> } {
  const leaves = new Map<string, number>();
  let windows = 0;
  for (const code of stageOf(world)?.party?.raids ?? []) {
    const raid = world.raids?.[code], tile = staticTiles("raid", code)[0], period = raid && raid.start != null ? raid.next - raid.start : NaN;
    if (!raid || !tile || !(period > 0) || !Number.isFinite(raid.next)) continue;
    const n = Math.max(0, Math.ceil((Date.parse(world.config.deadline) - raid.next) / period - 1e-9));
    for (const tp of teleportsInto({ x: tile.x, y: tile.y, layer: tile.layer })) {
      const r = item(tp.code)?.craft;
      if (r?.skill !== "alchemy") continue;
      const held = world.bank.reduce((t, b) => t + (b.code === tp.code ? b.quantity : 0), 0) + (world.bags?.[tp.code] ?? 0) + world.characters.reduce((t, c) => t + (c.inventory ?? []).reduce((u, x) => u + (x.code === tp.code ? x.quantity : 0), 0), 0);
      const runs = Math.ceil(Math.max(0, n * RAID_WAYS - held) / Math.max(1, r.quantity) - 1e-9);
      windows = Math.max(windows, n);
      for (const g of r.items) leaves.set(g.code, (leaves.get(g.code) ?? 0) + runs * g.quantity);
    }
  }
  return { windows, leaves };
}

export const SALMON = "salmon";
/** Task 076 (A): the salmon's stock — while a listed raid the service has read is reached by an item brewed of salmon (the
 *  Enchanted Potion) and nobody that is on fishes it (the salmon spot's level; from then on it is fished for the need, 072), the
 *  bank keeps SALMON_STOCK: under half of it (or `open`: wanted since then, until whole) the difference is wanted on the exchange
 *  (market.ts stockBuy), whether the potion's need is open or not. Undefined: no stock. */
export function salmonStock(world: World, open = false): { held: number; want: number } | undefined {
  if (world.characters.some((c) => isOn(c.name, world) && levelOf(c, "fishing") >= (resourceOf("salmon_spot")?.level ?? 40))) return undefined;
  const way = (stageOf(world)?.party?.raids ?? []).some((code) => {
    const t = staticTiles("raid", code)[0];
    return !!world.raids?.[code] && !!t && teleportsInto({ x: t.x, y: t.y, layer: t.layer }).some((tp) => item(tp.code)?.craft?.items.some((x) => x.code === SALMON));
  });
  if (!way) return undefined;
  const held = world.bank.reduce((t, b) => t + (b.code === SALMON ? b.quantity : 0), 0);
  return { held, want: held < SALMON_STOCK && (open || held < SALMON_STOCK / 2) ? SALMON_STOCK - held : 0 };
}

/** Task 073 (A): the raid's kit — while a listed raid the service has read has a kit plan (party.ts raidKit: the runes held and
 *  listed, the bank's potions and each potion the fleet brews now as if a window's worth were held), each potion of it the fleet
 *  brews is the brewer's need (party.ts kitPotions: the highest alchemy that is on and meets its recipe), a parent of every worker
 *  that is on — the brew is the brewer's (supply.ts mayCraft), a drop a worker's kill (never a fighter's; the cooking holder's rule
 *  and one hunter a drop stand, decide.ts). Its stock: a window's worth (party.ts raidStock's fights × its units a fight, wearer by wearer)
 *  less the bank's, the bags' and what is worn. Task 082 (B): open whenever the stock is short of the whole — the next window can
 *  be the next evening, and a window drinks half of it.
 *  Made by its recipe; nothing bought (decide.ts: a potion's need); no points — the worker's rule `fed` takes it as the way in's
 *  (its key `offer:kit:<raid>:<potion>`); the forward model has no raids. */
/** Task 084 (D): a fighter at the level cap (the atlas's xpNeeded length) — the hunter of the kit's kills. */
export const atCap = (name: string, world: World): boolean => roleOf(name, world) === "fighter" && (world.characters.find((c) => c.name === name)?.level ?? 0) >= (atlas()?.xpNeeded.length ?? Infinity);
const huntersMemo = new WeakMap<World, Map<string, Character[]>>();
/** Task 077 (A), 084 (D), 091 (A): the hunters of a kill — the fighters at the cap that are on, free (in no party step, on no
 *  spawn's trip: World.away), admitted to it and reaching it. A worker takes no kill leaf of a capped fighter's rules they are
 *  admitted to (decide.ts), and a train step sources none (trainPlan). Memoised per World. */
export function capHunters(world: World, monster: string): Character[] {
  let m = huntersMemo.get(world);
  if (!m) huntersMemo.set(world, (m = new Map()));
  let out = m.get(monster);
  if (!out) {
    const cap = atlas()?.xpNeeded.length ?? Infinity;
    m.set(monster, (out = world.characters.filter((c) => c.level >= cap && isOn(c.name, world) && roleOf(c.name, world) === "fighter" && !world.current[c.name]?.party && !world.away?.[c.name] && admitted(c, world, monster) && !!nearestSpot(placeOf(c), "monster", monster, world, c.name))));
  }
  return out;
}
/** Task 130 (B): a leaf of a kit potion's recipe tree that cannot be had before the raid's window — none held, none on sale, its every tile
 *  behind the raid's keyed door while a trip there is cut (decide.ts CUTS.keys, task 131 (D): the keys held after the trip's key short of
 *  an entry a member): the Lava Fish of the Sun's Enhanced Health Splash. Undefined: every leaf can be had. */
function kitWait(world: World, raid: string, code: string, kw: KeyWant | undefined, depth = 0): string | undefined {
  if (!kw || kw.held - 1 >= kw.members) return undefined; // task 131 (D): decide.ts CUTS.keys — a trip leaves an entry for every member
  const r = item(code)?.craft;
  if (r) return depth < 6 ? r.items.map((g) => kitWait(world, raid, g.code, kw, depth + 1)).find((x) => !!x) : undefined;
  const h = heldOf(world, code), s = sourceFor(code);
  if (h.bank + h.bags > 0 || typeof s === "string" || (world.market && bestOrder(world, code))) return undefined;
  const tiles = s.work.kind === "gather" ? staticTiles("resource", s.work.resource) : s.work.kind === "kill" ? staticTiles("monster", s.work.monster) : [];
  return tiles.length && tiles.every((t) => keyInto({ x: t.x, y: t.y, layer: t.layer }) === kw.key) ? code : undefined;
}
/** Task 130 (B): kitWait for a listed raid's kit potion, its keys read (market.ts kitBuy: the waiting potion's leaves are not bought). */
export const kitWaits = (world: World, raid: string, code: string): string | undefined => kitWait(world, raid, code, keyWants(world).find((k) => k.raid === raid));
export function raidKitParents(world: World, name: string): Parent[] {
  const out: Parent[] = [];
  if (!isOn(name, world) || !(roleOf(name, world) === "worker" || atCap(name, world))) return out; // task 084 (D): a capped fighter's kills too
  for (const code of stageOf(world)?.party?.raids ?? []) {
    const raid = world.raids?.[code];
    if (!raid) continue;
    const open = raid.status === "active" && (raid.end ?? Infinity) > world.now, at = open ? raid.start ?? world.now : raid.next;
    // task 128 (B): the belt of its keys' kills (a kill's belt whose asks are this raid's keys alone) is its kit too — dated, by key: each
    // potion of it on top of what the raid's next window keeps (party.ts aloneKept: the belt counts above it)
    const kw = keyWants(world).find((k) => k.raid === code), belts = new Map<string, number>();
    if (kw?.monster) for (const s of eventStocks(world)) if (!s.event && s.belt && s.monster === kw.monster && s.asks.length && s.asks.every((a) => a.key === `offer:kit:${code}:${kw.key}`)) belts.set(s.code, (belts.get(s.code) ?? 0) + s.want);
    const keep = kw?.monster ? aloneKept(world, kw.monster) : new Map<string, number>();
    const beltWhy = (b: number): string => (b ? `; the keys' belt ${b}` : "");
    for (const k of kitPotions(world, code)) {
      if (!k.brewer) continue; // the raid's why names it (party.ts kitWhy)
      if (kitWait(world, code, k.code, kw)) continue; // task 130 (B): none of its leaves asked for this window (the coconuts wait for the Lava Fish)
      const b = belts.get(k.code) ?? 0, want = b ? Math.max(k.want, keep.get(k.code) ?? 0) + b : k.want;
      belts.delete(k.code);
      const key = `offer:kit:${code}:${k.code}`, held = k.held.bank + k.held.bags + k.held.worn;
      if (held >= want) continue;
      out.push({ key, label: `the raid's kit: ${itemName(k.code)} ×${want - held} for the ${code.replace(/_/g, " ")}, brewed by ${k.brewer} — ${held} held of ${want} (${raidStock(world, code).why}${k.why ? `; ${k.why}` : ""}${beltWhy(b)}), for the window ${open ? "open now" : `of ${new Date(at).toISOString().slice(5, 16).replace("T", " ")}Z`}`, points: 0, fit: 0, any: 0, hours: 0, demand: [[k.code, want - k.held.worn]], made: true });
    }
    for (const [c, b] of belts) {
      const brewer = brewerOf(world, c), h = heldOf(world, c), held = h.bank + h.bags + h.worn, want = (keep.get(c) ?? 0) + b;
      if (!brewer || held >= want) continue;
      out.push({ key: `offer:kit:${code}:${c}`, label: `the raid's kit: ${itemName(c)} ×${want - held} for the ${code.replace(/_/g, " ")}, brewed by ${brewer} — ${held} held of ${want} (the keys' belt ${b}), for the window ${open ? "open now" : `of ${new Date(at).toISOString().slice(5, 16).replace("T", " ")}Z`}`, points: 0, fit: 0, any: 0, hours: 0, demand: [[c, want - h.worn]], made: true });
    }
    // task 083 (B): the stage's raid pieces the kit plan wears and the fleet lacks, made by their crafter
    for (const k of kitPieces(world, code)) {
      const held = k.held.bank + k.held.bags + k.held.worn;
      if (!k.maker || held >= k.want) continue; // the raid's why names it (party.ts kitWhy)
      out.push({ key: `offer:kit:${code}:${k.code}`, label: `the raid's kit: ${itemName(k.code)} ×${k.want - held} for the ${code.replace(/_/g, " ")}, made by ${k.maker} — ${held} held of ${k.want}, for the window ${open ? "open now" : `of ${new Date(at).toISOString().slice(5, 16).replace("T", " ")}Z`}`, points: 0, fit: 0, any: 0, hours: 0, demand: [[k.code, k.want - k.held.worn]], made: true });
    }
    // task 128 (B): the keys of its way in short of its next window — hunted (no `made`): the kill of the monster that drops it, a capped
    // fighter's (rule `kit`), dated as the kit; no kill past the keys short
    for (const k of keyWants(world)) {
      if (k.raid !== code || k.held >= k.want) continue;
      out.push({ key: `offer:kit:${code}:${k.key}`, label: `the raid's way in: ${itemName(k.key)} ×${k.want - k.held} for the ${code.replace(/_/g, " ")} — ${k.held} held of ${k.want} (an entry and ${k.spare} way${k.spare > 1 ? "s" : ""} back for each of ${k.members}), for the window ${open ? "open now" : `of ${new Date(at).toISOString().slice(5, 16).replace("T", " ")}Z`}`, points: 0, fit: 0, any: 0, hours: 0, demand: [[k.key, k.want]] });
    }
  }
  return out;
}

/** Task 107 (D): the farm's potions (party.ts farmPotions), a parent of every worker that is on — the brew is its brewer's (supply.ts
 *  mayCraft), task 125 (A.3): its leaves any worker's (the Maple Sap of the Fire Res Potion from its tree, by the woodcutter) — not
 *  dated: the worker's rule `farm-kit`, in what the kitchen and its other rules leave (key `farm:<boss>:<potion>`). */
export function farmKitParents(world: World, name: string): Parent[] {
  if (!isOn(name, world) || roleOf(name, world) !== "worker") return [];
  const out: Parent[] = farmPotions(world).filter((k) => !!k.brewer && k.held.bank + k.held.bags + k.held.worn < k.want).map((k) => {
    const held = k.held.bank + k.held.bags + k.held.worn;
    return { key: `farm:${k.boss}:${k.code}`, label: `the farm's potions: ${itemName(k.code)} ×${k.want - held} for the ${k.boss.replace(/_/g, " ")}, brewed by ${k.brewer} — ${held} held of ${k.want} (a day's wins, the raid's window and a spawn's stock kept first)`, points: 0, fit: 0, any: 0, hours: 0, demand: [[k.code, k.want - k.held.worn]], made: true };
  });
  // task 133 (B): its door's keys for a day's stays, bought at their trader (the Sandwhisper Key for 5 coins), never hunted
  const k = farmKeys(world);
  if (k && k.held < k.want) out.push({ key: `farm:${k.boss}:${k.code}`, label: `the farm's way in: ${itemName(k.code)} ×${k.want - k.held} for the ${k.boss.replace(/_/g, " ")} — ${k.held} held of ${k.want} (a day's stays, an entry for each of ${k.members})`, points: 0, fit: 0, any: 0, hours: 0, demand: [[k.code, k.want]], trade: true });
  return out;
}

/** A.1: the training parents — a gear craft's next level where its holder (a worker that is on; task 039b, A.2: or a fighter,
 *  which trains only a batch the bank covers — its materials stay the workers' needs) stands under the target. S10-10: `by` —
 *  the caller's target and score for a lane (season 10's walls), its kills priced at whoever hunts them (trainPick's `any`); a
 *  lane it gives none has no parent. Absent: craftTarget and trainScore, as before. */
export function trainParents(world: World, name: string, calH: number, by?: (lane: Lane) => { target: number; score: { points: number; fit: number; any: number } } | undefined): Parent[] {
  const out: Parent[] = [];
  for (const lane of trainLanes(world)) {
    const given = by?.(lane);
    if (by && !given) continue;
    const target = given?.target ?? craftTarget(world, lane);
    const holder = crafterOf(lane, world);
    const h = holder ? world.characters.find((c) => c.name === holder) : undefined;
    if (!h || !isOn(h.name, world) || !roleOf(h.name, world) || levelOf(h, lane) >= target) continue;
    // task 043 (B.2): alchemy's plants are its holder's to gather — its training is the holder's parent alone
    // shortcut: a kill drop of the chain is hunted by the holder too, though priced at the quickest worker; upgrade if a recipe
    // under the stage's number asks a drop the holder is not admitted to
    if (lane === "alchemy" && h.name !== name) continue;
    // A.2: while the holder runs a train step, the fleet supplies that step's recipe, for what is left of the level after it
    // (for the deciding holder `current` is its last step: a fresh pick)
    const run = h.name !== name ? world.current[h.name] : undefined;
    const fixed = run?.work.kind === "train" && run.work.lane === lane && run.work.code ? run.work.code : undefined;
    const p = (fixed && trainPick(lane, h, world, fixed, undefined, !!by)) || trainPick(lane, h, world, undefined, undefined, !!by);
    if (!p) continue;
    const s = given?.score ?? trainScore(lane, h, world, calH, name);
    if (!(s.any > 0)) continue;
    const runs = p.runs - (fixed === p.code && run?.work.kind === "train" ? run.units : 0);
    if (runs < 1) continue; // the running step makes the level
    const demand = p.demand.map(([c, q]): [string, number] => [c, Math.ceil((q * runs) / p.runs - 1e-9)]);
    out.push({ key: `train:${lane}`, label: `${lane} ${p.L} → ${p.L + 1} (${itemName(p.code)} ×${runs})`, points: s.points, fit: s.fit, any: s.any, hours: p.hours, demand, gated: p.gated });
  }
  return out;
}

/** Task 105 (D): a listed training's kills ahead — for a lane the stage's `train` names whose holder (on) stands two levels or more
 *  under the number, the kill drops (no event's) of the levels after the one in hand on its picked recipe, to the number, recycling's
 *  return off: one parent `next:<lane>` for them all, a capped fighter's (rule `train-ahead`, decide.ts), on the bank its other
 *  parents leave; its score the listed floor (the stage's gateOrder first among them). */
const nextMemo = new WeakMap<World, Parent[]>();
export function nextParents(world: World): Parent[] {
  const hit = nextMemo.get(world);
  if (hit) return hit;
  const out: Parent[] = [], need = atlas()?.xpNeeded ?? [];
  nextMemo.set(world, out);
  for (const lane of GEAR_CRAFT) {
    const h = world.characters.find((c) => c.name === crafterOf(lane, world)), st = craftTarget(world, lane);
    if (!h || !isOn(h.name, world) || !roleOf(h.name, world) || levelOf(h, lane) + 1 >= st || !stageTrain(world, lane, levelOf(h, lane))) continue;
    const p = trainPick(lane, h, world), r = p && item(p.code)?.craft;
    if (!p || !r) continue;
    const W = craftWisdom(h, world, lane);
    let runs = 0, to = p.L + 1;
    for (let l = p.L + 1; l < st; l++) {
      const xp = craftXpOf(p.code, l, W);
      if (!(xp > 0)) break; // outleveled by 10: no XP past it
      runs += Math.ceil((need[l] ?? 0) / xp - 1e-9);
      to = l + 1;
    }
    const kills = r.items.filter((g) => { const s = sourceFor(g.code); return typeof s !== "string" && s.work.kind === "kill" && !s.gates.some((x) => x.kind === "event"); });
    if (runs < 1 || !kills.length) continue;
    const s = LISTED_SCORE * gateRank(world, lane, 1), demand = kills.map((g): [string, number] => [g.code, Math.ceil(g.quantity * runs * spentShare(p.code, g.code, p.listed) - 1e-9)]);
    out.push({ key: `next:${lane}`, label: `${lane} ${p.L + 1} → ${to} (${itemName(p.code)} ×${runs})`, points: 0, fit: s, any: s, hours: billOf(world, h.name, demand, new Map(demand.map(([c]) => [c, 0])), true, supplierSec).hours, demand }); // the levels' kills, the bank aside
  }
  return out;
}

/** The score a training carries — no new term, the best of the scores today's candidates carry: a fighter's road (rule 3's
 *  combat level candidate: the bundle up to its next gate — A.1: the training's leaves are needs of that road), the lane's own
 *  level candidate (its bundle), a gear need whose piece asks a level of this craft above the holder's. */
function trainScore(lane: Lane, h: Character, world: World, calH: number, name: string): { points: number; fit: number; any: number } {
  let best = { points: 0, fit: 0, any: 0 };
  const take = (s: { points: number; fit: number; any: number }): void => { if (s.fit > best.fit || (s.fit === best.fit && s.any > best.any)) best = { points: s.points, fit: s.fit, any: s.any }; };
  for (const [who, l] of [...world.characters.filter((c) => isOn(c.name, world) && roleOf(c.name, world) === "fighter").map((c): [string, Lane] => [c.name, "combat"]), [h.name, lane] as [string, Lane]]) {
    const b = bundleOf(l, who, world);
    if (b && Number.isFinite(b.hGate)) take(bundleScore(b, b.hGate, calH));
  }
  // task 087 (C): a craft the stage's gateOrder puts under a gate (stageGates) carries the best of the asked pieces' scores — the
  // list is the stage's call, its listed piece asked or not
  const gate = stageGates(world).has(lane);
  for (const [code, piece] of gearPieces(world, name)) {
    const r = piece.bought ? undefined : item(code)?.craft; // task 032c: a bought piece asks no craft level
    if (gate || (r?.skill === lane && r.level > levelOf(h, lane))) take(piece.best);
  }
  // task 095 (D): a craft the stage's `train` names is trained on the stage's word — with no score above (past the gates no piece
  // waits on its level) its parent stands on a floor under every scored need, the stage's gateOrder first among such trainings
  if (!(best.any > 0) && stageTrain(world, lane, levelOf(h, lane))) { const s = LISTED_SCORE * gateRank(world, lane, 1); best = { points: 0, fit: s, any: s }; }
  return best;
}

export interface TrainPlan { work: Work & { kind: "train" }; units: number; hours: number; place: Place; withdraw: Record<string, number>; covered: boolean; what: string }
/** A.4, A.5: the crafter's train step — `runs` of the picked recipe, within its level: what the bank covers when that is a
 *  batch or more (the crafts and a bank trip a batch), else a chunk (about CHUNK_SEC): the runs the bank covers free and those
 *  whose materials the crafter sources itself in the rest, at its own seconds (the loop's sourceOne) — so the fleet goes on
 *  supplying the rest of the level. Undefined: no recipe, no run the bank covers (task 063), or a shortfall the crafter cannot
 *  source itself (the fleet's). S10-10: `any`, trainPick's. */
export function trainPlan(lane: Lane, ch: Character, world: World, any = false): TrainPlan | undefined {
  const p = trainPick(lane, ch, world, undefined, undefined, any);
  const here = placeOf(ch), spot = nearestSpot(here, "workshop", lane, world);
  // task 063 (D2): no train step without a run the bank covers — the supply is the fleet's (the training parent's leaves), and
  // the holder takes the training at its next decision once a run is covered
  if (!p || !spot || p.covered < 1) return undefined;
  const r = item(p.code)!.craft!, hold = stageOf(world)?.v !== 2 || !!p.listed; // S10-19 (B): freeOf's hold
  const covered = p.covered >= Math.min(p.batch, p.runs); // a batch, or every run the level still takes
  let runs = covered ? Math.min(p.runs, p.covered) : p.runs, own = 0;
  // task 091 (A): a kill a capped fighter is the hunter of (capHunters: on, free, admitted, reaching) is never sourced inside the
  // step — the drop stays the training's kill leaf, the hunter's; a direct material of such a drop (or one craft above it) counts
  // the bank's units alone. No hunter: the crafter sources it itself, as before
  const hunted = new Map<string, string>(); // code → its hunter
  let free = Math.min(p.covered, p.runs);
  if (!covered) {
    // the level's shortfall at the crafter's own seconds (the bank free), an average a sourced run
    const b = billOf(world, ch.name, p.demand, new Map(), true, ownSec(ch));
    if (b.out.length || !Number.isFinite(b.hours)) return undefined;
    // the why names the quickest of them (then by name)
    for (const l of b.leaves.values()) {
      if (l.kind !== "src" || l.work.kind !== "kill") continue;
      const h = capHunters(world, l.work.monster).map((c) => ({ c, s: actionSec(l.work, c, world) })).sort((x, y) => x.s - y.s || (x.c.name < y.c.name ? -1 : 1))[0];
      if (h) hunted.set(l.code, h.c.name);
    }
    const theirs = (code: string): boolean => hunted.has(code) || !!item(code)?.craft?.items.some((g) => hunted.has(g.code));
    const cap = Math.min(p.runs, ...r.items.filter((g) => theirs(g.code)).map((g) => Math.floor(freeOf(g.code, lane, ch, world, hold) / g.quantity + 1e-9)));
    // the sourced runs' seconds without the hunter's kills (their drops come from the bank)
    const mine = hunted.size ? billOf(world, ch.name, p.demand.filter(([c]) => !theirs(c)), new Map(), true, ownSec(ch)) : b;
    const per = (mine.hours * 3600) / Math.max(1, p.runs - free);
    // task 078 (A): a trade (the Tasks Trader's cure) and its coins are never sourced inside the loop — the fleet's: the runs the
    // bank covers alone
    const fleet = [...b.leaves.values()].some((l) => l.key === "src:tasks_coin" || l.work.kind === "buy");
    runs = fleet ? free : Math.min(cap, Math.max(1, free + Math.floor(CHUNK_SEC / Math.max(per + runSec(p.code, p.listed), 1e-6))));
    free = Math.min(free, runs);
    own = ((runs - free) * per) / 3600;
  }
  const trips = Math.ceil(runs / p.batch);
  const hours = own + (runs * runSec(p.code, p.listed) + stepSec(spot.place, here, trips)) / 3600;
  const withdraw = Object.fromEntries(r.items.map((g): [string, number] => [g.code, Math.min(Math.floor(freeOf(g.code, lane, ch, world, hold) + 1e-9), g.quantity * runs)]).filter(([, q]) => q > 0));
  const by = [...new Set(hunted.values())].join(", ");
  const how = covered ? ", a batch from the bank" : runs > free ? ", the bank's part free, the rest sourced itself" : ", the bank's part";
  return {
    // task 091 (A): `fleet` — the codes the loop never sources (the hunter's); B: `xph` — the level's XP an hour (the swap's price)
    work: { kind: "train", lane, code: p.code, runs, ...(hunted.size ? { fleet: [...hunted.keys()].sort() } : {}), xph: Math.round((p.runs * p.xp) / Math.max(p.hours, 1e-9)), ...(p.listed ? { listed: true } : {}), ...(p.keep ? { keep: p.keep } : {}) }, units: runs, hours, place: spot.place, withdraw, covered,
    what: `${itemName(p.code)} ×${runs} (${p.xp} XP a run)${how}${hunted.size ? `; ${[...hunted.keys()].sort().map(itemName).join(", ")}: the hunter's (${by})` : ""}`,
  };
}
