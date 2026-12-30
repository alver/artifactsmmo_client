// The bank's slots (task 015). Pure.
//
// A slot is a code, whatever the quantity; a stack the bank holds needs none. Free slots are a fact of the World
// (settled point 2: World.bankSlots, the codes world.bank holds, World.nextExpansion — the runtime's World only; the
// forward model has none, so nothing here fires there).
//   - Outdated gear is recycled a code at a time (settled point 3), as a planned step that goes before any other while
//     fewer than TIDY_BELOW slots are free, one character at a time (settled point 4; decide.ts rank).
//   - With fewer than EXPAND_BELOW free and nothing left to tidy, the runtime buys one expansion if the price is at most
//     config.expansionCap and the bank keeps GOLD_FLOOR after it (settled point 5; state/planner.ts bankCheck).
//   - With no slot, nothing to tidy and no purchase possible, a step that would bring a code the bank does not hold is no
//     candidate (bankStuck, newCodes; decide.ts).
//   - Task 063: with no slot free, a bagful the bank refuses is crafted where it is into a product the bank holds (bagStep);
//     a marked code with no way out is deleted (deleteStep) — only under Alex's mark.
//   - Task 101: stage.json's `drop` replaces the marks (World.drop, stage.ts dropOf): a code on it is destroyed, a gear code recycled
//     where somebody that is on may; never sold; kept while a need of the decision asks it (decide.ts rank's `asked`).

import { catalog, item, itemName, itemUses, monster as monsterOf, npc as npcOf, resource as resourceOf } from "../../catalog";
import { npcForSell } from "../acquire";
import { SPENDS, before, expansionCapOf, freeKept, goldFloor, offOrder, orderOf } from "./budget";
import { jobGear } from "../jobgear";
import { CRAFT_SEC, recycleReturn } from "../xp";
import { GATHER_LANES, GEAR_CRAFT } from "./config";
import { levelOf, perOf, stepSec } from "./cost";
import { baseParents } from "./consumables";
import { possibleMembers } from "./events";
import { bidPlace, bidsOf, buyer } from "./market";
import { isOn } from "./gates";
import { gearPieces } from "./gear";
import { monsterName, pickMonster } from "./pick";
import { fightRec, nearestSpot, placeOf } from "./reach";
import { crafterOf, fights, roleOf, rolesFor } from "./roles";
import { available, poolBank, reserved } from "./stock";
import { mayCraft, supplyNeeds } from "./supply";
import { bankAsk, dropOf, raidPieces, stageOf, stagesAhead } from "./stage";
import { sourceFor, targetsOf } from "./targets";
import { SALMON, salmonStock } from "./train";
import { DUST, FRAGMENT, starPlan } from "./star";
import { heldOf, orderKept } from "./party";
import { GEAR_SLOTS, slotCode } from "../../types/api";
import type { Character } from "../../types/api";
import type { Lane, Step, World } from "./types";

/** Settled point 4: a tidy step goes before any other while fewer than this many slots are free (a guess of the chat; task
 *  041, C: 15 → 40 — with 19 free it never ran). */
export const TIDY_BELOW = 40;
/** Task 041 (B.1): the cut starts while the bank's stones make at least this many of the listed products together. */
export const CUT_MIN = 6;
/** Settled point 5: below this many free slots, with nothing left to tidy, one expansion is bought (a guess of the chat). */
export const EXPAND_BELOW = 10;
/** Settled point 3: gear is outdated this many levels below the lowest combat level of the characters that are on. */
export const TIDY_MARGIN = 10;

/** The item types that are gear here: what goes into a weapon (tools too), shield, helmet, body, legs, boots, ring or
 *  amulet slot — never an artifact, a rune, a bag or a utility. */
const GEAR = ["weapon", "shield", "helmet", "body_armor", "leg_armor", "boots", "ring", "amulet"];
export const isGear = (code: string): boolean => GEAR.includes(item(code)?.type ?? "");

/** The codes the bank holds: its used slots. */
export const usedSlots = (world: World): number => new Set(world.bank.filter((b) => b.quantity > 1e-9).map((b) => b.code)).size;
/** Free slots; undefined where the World has no slots (the forward model). */
export const freeSlots = (world: World): number | undefined => (world.bankSlots == null ? undefined : world.bankSlots - usedSlots(world));

/** Task 101: Alex's marks (config.letGo) — none once the stage carries a `drop` field, an empty one too. */
export const letGoOf = (world: World): string[] => (world.drop ? [] : world.config.letGo ?? []);

/** Task 062: gear the tidy keeps by Alex's word whatever its level (docs/decisions.md, 11-28); his mark lets it go. */
const KEPT: Record<string, string> = { wolf_ears: "Alex keeps it (11-28: a wisdom piece)" };

/** One gear code of the bank and the verdict of settled point 3. */
export interface Verdict {
  code: string;
  level: number;
  type: string;
  bank: number;             // copies in the bank
  worn: string[];           // who wears one
  outdated: boolean;        // it goes, and has a way out (`way` recycle or sell)
  why: string;              // "outdated", "marked", or the clause that keeps it
  way?: "recycle" | "sell" | "none"; // task 062: how it goes — recycled (`by`), sold (`buyer`), or no way out
  marked?: boolean;         // task 062: on config.letGo
  drop?: boolean;           // task 101: on the stage's drop (dropOf)
  by?: string;              // who recycles it: the lane's crafter first (supply.ts mayCraft)
  buyer?: string;           // task 062: the merchant that buys it for gold (acquire.ts npcForSell)
  back: [string, number][]; // the units expected back for every copy (xp.ts recycleReturn, spread by the recipe)
  added: string[];          // what comes back that the bank holds no stack of
}

/** Task 062 (B.5): the pieces the current stage and every later one list — the planning chat's word on what is worn. Task 083
 *  (B): `raid` — their `party.raidPieces` instead. */
function stagedPieces(world: World, raid = false): Set<string> {
  return new Set(stagesAhead(world).flatMap((s) => (raid ? s.party?.raidPieces : s.pieces) ?? []));
}

const picksMemo = new Map<string, Map<string, string>>();
/**
 * Every code a solve the planner makes today picks, with the first solve that picks it: each character's XP pick, the
 * monsters of the open kill objectives and of the open src: kills (characters up to ten levels below the monster),
 * the events it can be a member of (events.ts possibleMembers), the tool of every gathering lane. Memoised on the
 * characters' levels, the bank's gear and the monsters asked about (the solves themselves are reach.ts's caches).
 */
function solvePicks(world: World, name: string): Map<string, string> {
  const on = world.characters.filter((c) => isOn(c.name, world));
  const kills = new Map<string, string>();
  for (const t of targetsOf(world, true)) {
    if (t.achievement && t.work.kind === "kill" && t.left > 0 && !t.gates.some((g) => g.kind === "event") && !kills.has(t.work.monster)) kills.set(t.work.monster, t.achievement);
  }
  for (const s of supplyNeeds(world, name, baseParents(world, name), () => 0)) {
    const src = s.kind === "src" ? sourceFor(s.code) : undefined;
    if (src && typeof src !== "string" && src.work.kind === "kill" && !src.gates.some((g) => g.kind === "event") && !kills.has(src.work.monster)) kills.set(src.work.monster, `src:${s.code}`);
  }
  const gear = world.bank.filter((b) => isGear(b.code)).map((b) => `${b.code}:${Math.floor(b.quantity)}`).sort().join(",");
  // task 083 (B): the raid's pieces are out of every pool (decide.ts setPoolOut): the solves read them
  const k = `${on.map((c) => `${c.name}:${c.level}:${GEAR_SLOTS.map((g) => slotCode(c, g)).join("/")}`).join(";")}|${gear}|${[...kills.keys()].sort().join(",")}|${world.config.events ?? 1}|${raidPieces(world).join(",")}`;
  const hit = picksMemo.get(k);
  if (hit) return hit;
  const out = new Map<string, string>();
  const add = (set: Partial<Record<string, string>> | undefined, why: string): void => {
    for (const c of Object.values(set ?? {})) if (c && !out.has(c)) out.set(c, why);
  };
  const events = [...catalog().events.values()].filter((ev) => ev.content.type === "monster");
  for (const ch of on) {
    const p = pickMonster(ch, world, new Set());
    if (p) add(fightRec(ch, world, p.monster)?.slots, `${ch.name}'s XP pick (${monsterName(p.monster)})`);
    for (const [m, what] of kills) {
      const mon = monsterOf(m);
      if (mon && mon.level <= ch.level + 10) add(fightRec(ch, world, m)?.slots, `${what} (${monsterName(m)}) for ${ch.name}`);
    }
    for (const ev of events) if (possibleMembers(ev, world).some((x) => x.name === ch.name)) add(fightRec(ch, world, ev.content.code)?.slots, `event ${ev.code} for ${ch.name}`);
    for (const lane of GATHER_LANES) add({ weapon: jobGear(ch, poolBank(world, ch.name), { kind: "gather", skill: lane })?.weapon }, `${ch.name}'s ${lane} tool`);
  }
  if (picksMemo.size >= 16) picksMemo.clear();
  picksMemo.set(k, out);
  return out;
}

const verdictMemo = new WeakMap<World, Map<string, Verdict[]>>();
/**
 * Settled point 3: every gear code in the bank, outdated or kept, with the clause that decided. Task 062: it goes when all
 * of: its level is at least TIDY_MARGIN below the lowest combat level of the fighters that are on (task 052; with no fighter
 * on, of everyone that is on); nobody wears it, no running step's `wear` names it; Alex does not keep it (KEPT); no recipe
 * uses it; no open objective's inputs, bill or gear piece asks for it; no stage from the current one on lists it (task 083: in
 * `pieces` or `party.raidPieces`); no solve the planner makes today picks it (solvePicks); recycled, what comes back is held by the bank, or the codes that bring a
 * new one free more slots than they add, together. Whatever it is made of: recycled by somebody that is on, else sold to
 * the merchant that buys it, else no way out (`way`). A marked code (config.letGo) goes whatever the clauses say (the copies
 * a running step holds wait: tidyStep, soldKept). Memoised per World and name.
 */
export function tidyVerdicts(world: World, name = ""): Verdict[] {
  let byName = verdictMemo.get(world);
  if (!byName) verdictMemo.set(world, (byName = new Map()));
  const hit = byName.get(name);
  if (hit) return hit;
  const on = world.characters.filter((c) => isOn(c.name, world));
  // task 052: the margin is the fighters' (the workers do not level combat); with none on, everyone's
  const ring = on.filter((c) => fights(c.name, world));
  const minCombat = on.length ? Math.min(...(ring.length ? ring : on).map((c) => c.level)) : -Infinity;
  const held = new Set(world.bank.filter((b) => b.quantity > 1e-9).map((b) => b.code));
  const inputs = new Set(targetsOf(world, true).flatMap((t) => (t.achievement ? (t.inputs ?? []).map((i) => i.code) : [])));
  const bills = new Set(baseParents(world, name).flatMap((p) => p.demand.map(([c]) => c)));
  const pieces = gearPieces(world, name);
  const staged = stagedPieces(world), raid = stagedPieces(world, true);
  const letGo = new Set(letGoOf(world)), drop = dropOf(world);
  const out: Verdict[] = [];
  const pending: Verdict[] = [];
  const marked: Verdict[] = [];
  for (const b of world.bank) {
    if (b.quantity < 1 || !isGear(b.code)) continue;
    const it = item(b.code)!;
    const r = it.craft;
    const v: Verdict = {
      code: b.code, level: it.level, type: it.type, bank: Math.floor(b.quantity), outdated: false, why: "", back: [], added: [],
      worn: world.characters.filter((c) => GEAR_SLOTS.some((g) => slotCode(c, g) === b.code)).map((c) => c.name),
      ...(letGo.has(b.code) ? { marked: true } : {}), ...(drop?.has(b.code) ? { drop: true } : {}), buyer: npcForSell(b.code)?.code,
    };
    const kept = (why: string): void => void out.push({ ...v, why });
    // task 062 (C): no recipe, not recyclable or nobody on to recycle it — it goes all the same, by sale
    if (r && it.recyclable) {
      const n = r.items.reduce((s, g) => s + g.quantity, 0);
      v.back = r.items.map((g) => [g.code, (v.bank * recycleReturn(n) * g.quantity) / n]);
      v.added = r.items.filter((g) => !held.has(g.code)).map((g) => g.code);
      const lane = r.skill as Lane;
      v.by = [crafterOf(lane, world), ...on.map((c) => c.name)].find((x): x is string => !!x && isOn(x, world) && mayCraft(lane, r.level, x, world));
    }
    const step = Object.values(world.current).find((s) => s && Object.values(s.wear ?? {}).includes(b.code));
    const uses = itemUses(b.code).recipes;
    // task 062 (D): a mark lets every banked copy go whatever the clauses say; the copies a running step holds (its `withdraw`,
    // a `wear` its character does not own yet: stock.ts reserved) wait for its end — the tidy takes a code whose copies are free
    // task 101: a code of the stage's drop likewise
    if (v.marked || v.drop) marked.push(v);
    else if (it.level > minCombat - TIDY_MARGIN) kept(`the level margin (level ${it.level}; the lowest fighter's combat level is ${minCombat})`);
    else if (v.worn.length) kept(`worn (${v.worn.join(", ")})`);
    else if (step) kept(`a running step wears it (${step.key})`);
    else if (KEPT[b.code]) kept(KEPT[b.code]);
    else if (uses.length) kept(`an ingredient (${uses.map((u) => itemName(u.code)).slice(0, 3).join(", ")}${uses.length > 3 ? ", …" : ""})`);
    else if (inputs.has(b.code) || bills.has(b.code) || pieces.has(b.code)) kept("an open objective or bill asks for it");
    else if (staged.has(b.code)) kept("a stage lists it (stage.json pieces)");
    else if (raid.has(b.code)) kept("the raid's pieces (stage.json party.raidPieces)");
    else pending.push(v);
  }
  // the solves only when something is left to ask about (the dearest clause)
  const picks = pending.length ? solvePicks(world, name) : new Map<string, string>();
  const left = pending.filter((v) => {
    const s = picks.get(v.code);
    if (s) out.push({ ...v, why: `in a solve: ${s}` });
    return !s;
  });
  const goes = (v: Verdict, why: string): Verdict => {
    const way = v.by ? "recycle" : v.buyer ? "sell" : "none";
    return { ...v, why, way, outdated: way !== "none" };
  };
  // what comes back of a recycling: codes that bring a new one go only when they free more slots than they add, together
  const adding = left.filter((v) => v.by && v.added.length);
  const net = adding.length > new Set(adding.flatMap((v) => v.added)).size;
  for (const v of left) {
    if (v.by && v.added.length && !net) out.push({ ...v, why: `what comes back needs a new slot (${v.added.map(itemName).join(", ")})` });
    else out.push(goes(v, "outdated"));
  }
  // task 101: a drop code is recycled by somebody that is on, else destroyed (deleteStep) — never sold
  for (const v of marked) out.push(v.drop ? { ...v, why: v.by ? "drop" : "drop; nobody recycles it", way: v.by ? "recycle" : "none", outdated: !!v.by } : goes(v, "marked"));
  out.sort((a, b) => a.level - b.level || (a.code < b.code ? -1 : 1));
  byName.set(name, out);
  return out;
}

/** What `qty` copies give back, as the why says it: "22 Copper Bar". */
export const backText = (back: [string, number][]): string => back.map(([c, q]) => `${Math.round(q)} ${itemName(c)}`).join(", ");

/**
 * Settled point 4: the tidy step of `name` — the outdated codes it may recycle, of one workshop, at most three (a step
 * holds four items: a recycle of every copy of each, the deposit; compile.ts: no reset); every copy reserved like any
 * withdrawal. Undefined while TIDY_BELOW or more slots are free, while another character's tidy step runs, or when it may
 * recycle nothing (task 027b: a fighter only the pieces of the gear craft it holds).
 */
// Task 101: `asked` — the units a need of the decision asks of a drop code (decide.ts): such a code is kept.
export function tidyStep(world: World, name: string, asked?: Map<string, number>): Step | undefined {
  const free = freeSlots(world);
  if (free == null) return undefined;
  if (Object.entries(world.current).some(([n, s]) => n !== name && s?.as === "tidy")) return undefined;
  const ch = world.characters.find((c) => c.name === name);
  if (!ch) return undefined;
  const blocked = (key: string): boolean => (world.blocked[`${key}@${name}`]?.until ?? 0) > world.now;
  const sell = world.sell ?? {};
  const mine = tidyVerdicts(world, name).filter((v) => {
    // task 062 (D): a marked code at any number of free slots, the others under TIDY_BELOW
    if (v.way !== "recycle" || (free >= freeKept(world, TIDY_BELOW) && !v.marked && !v.drop) || (v.drop && (asked?.get(v.code) ?? 0) > 0)) return false;
    const r = item(v.code)!.craft!;
    // task 027b: a fighter recycles only pieces of the gear craft it holds
    return mayCraft(r.skill as Lane, r.level, name, world) && (roleOf(name, world) !== "fighter" || GEAR_CRAFT.includes(r.skill as Lane)) && available(v.code, world, name) >= v.bank && !blocked(`tidy:${v.code}`);
  }).sort((a, b) => Number(a.code in sell) - Number(b.code in sell)); // task 062 (B): the sell list's codes last — they wait for a buyer while slots allow
  if (!mine.length) return undefined;
  const skill = item(mine[0].code)!.craft!.skill;
  const codes = mine.filter((v) => item(v.code)!.craft!.skill === skill).slice(0, 3);
  const spot = nearestSpot(placeOf(ch), "workshop", skill, world);
  if (!spot) return undefined;
  const copies = codes.reduce((s, v) => s + v.bank, 0);
  const last = world.current[name];
  const target = `tidy:${codes[0].code}`;
  const n = last?.target === target ? Number(last.key.split("#").pop()) + 1 : 1;
  const slots = world.bankSlots!;
  const why = `${codes.map((v) => `${itemName(v.code)} ×${v.bank}${v.marked ? " (marked)" : v.drop ? " (drop)" : ""}`).join(" and ")} recycled: frees ${codes.length} bank slot${codes.length > 1 ? "s" : ""} (${free} → ${free + codes.length} free of ${slots}), ${codes.map((v) => backText(v.back)).join(", ")} back`;
  return {
    key: `${target}@${name}#${n}`, target, character: name, as: "tidy",
    work: { kind: "recycle", codes: Object.fromEntries(codes.map((v) => [v.code, v.bank])) },
    units: copies, hours: (stepSec(spot.place, placeOf(ch)) + copies * CRAFT_SEC) / 3600, score: 0,
    why: `tidy: ${why}`, place: spot.place, withdraw: Object.fromEntries(codes.map((v) => [v.code, v.bank])),
  };
}

/**
 * Task 063 (E): Alex's mark deletes — the marked codes (config.letGo) with no way out (a gear code: tidyVerdicts' "none", nobody
 * that is on recycles it and no merchant buys it; any other code: no merchant buys it), every banked copy free to `name`
 * (stock.ts available: never what a running step holds; a worn copy is no banked one), deleted with the game's `delete` a bagful
 * at a time (queue.ts "delete"); up to three codes, the most copies first. A step of the tidy's rank (decide.ts) and `as` "tidy",
 * so one at a time with the tidy's and "something is left to tidy" while it runs. Nothing unmarked is ever deleted. Undefined
 * where the World has no slots (the forward model). Task 101: with the stage's `drop` its codes instead (dropOf), whatever a merchant
 * pays — a gear code nobody that is on recycles, any other code —, but a code a need of the decision asks (`asked`, decide.ts).
 */
export function deleteStep(world: World, name: string, asked?: Map<string, number>): Step | undefined {
  const drop = dropOf(world), list = drop ? [...drop] : letGoOf(world);
  if (freeSlots(world) == null || !list.length) return undefined;
  if (Object.entries(world.current).some(([n, s]) => n !== name && s?.as === "tidy")) return undefined;
  const ch = world.characters.find((c) => c.name === name);
  if (!ch) return undefined;
  const vs = new Map(tidyVerdicts(world, name).map((v) => [v.code, v]));
  const blocked = (code: string): boolean => (world.blocked[`delete:${code}@${name}`]?.until ?? 0) > world.now;
  const codes = list
    .filter((c) => (isGear(c) ? vs.get(c)?.way === "none" : !!drop || !npcForSell(c)) && !blocked(c) && !((asked?.get(c) ?? 0) > 0))
    .map((c): [string, number] => [c, Math.floor(available(c, world, name) + 1e-9)])
    .filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))
    .slice(0, 3);
  if (!codes.length) return undefined;
  const copies = codes.reduce((s, [, n]) => s + n, 0);
  const bagfuls = codes.reduce((s, [, n]) => s + Math.ceil(n / Math.max(1, ch.inventory_max_items)), 0);
  const target = `delete:${codes[0][0]}`, last = world.current[name];
  const n = last?.target === target ? Number(last.key.split("#").pop()) + 1 : 1;
  const free = freeSlots(world)!;
  return {
    key: `${target}@${name}#${n}`, target, character: name, as: "tidy",
    work: { kind: "delete", codes: Object.fromEntries(codes) },
    units: copies, hours: (stepSec(undefined, placeOf(ch), bagfuls) + bagfuls * DELETE_SEC) / 3600, score: 0,
    why: `tidy: ${drop ? `${codes.map(([c, q]) => `${itemName(c)} ×${q} (${isGear(c) ? "drop; nobody recycles it" : "drop"})`).join(" and ")} deleted` : `${codes.map(([c, q]) => `${itemName(c)} ×${q}`).join(" and ")} deleted (marked; no recycler, no buyer)`}: frees ${codes.length} bank slot${codes.length > 1 ? "s" : ""} (${free} → ${free + codes.length} free of ${world.bankSlots})`,
    withdraw: Object.fromEntries(codes),
  };
}
/** Task 063 (E): a `delete` call's cooldown. Task 065 (D): measured 3 s whatever the quantity — the runner's next action 3.08–3.2 s
 *  after each of the 18 deletes of 12-01 11:52–12:08 UTC (7 to 201 units; logs/raw/2026-12-01/), its tick included. */
const DELETE_SEC = 3;

/**
 * Task 063 (B): a bagful the bank refuses, worked where it is — with no slot free, a code of `name`'s bag the bank holds no stack
 * of, at least half the bag (the cook's fish, the miner's ore), that it may craft (at its level, from the bag alone) into a product
 * the bank holds a stack of: that craft is its next step, every run the bag makes, the most runs first; no withdrawal and no reset
 * (compile.ts), the product banked. Undefined with a slot free, in the forward model, or with no such craft (a `noslot` end then
 * waits: state/planner.ts).
 */
export function bagStep(world: World, name: string): Step | undefined {
  const free = freeSlots(world);
  const ch = world.characters.find((c) => c.name === name);
  if (free == null || free > 0 || !ch) return undefined;
  const held = new Set(world.bank.filter((b) => b.quantity > 1e-9).map((b) => b.code));
  const bag = new Map<string, number>();
  for (const s of ch.inventory ?? []) if (s.code && s.quantity > 0) bag.set(s.code, (bag.get(s.code) ?? 0) + s.quantity);
  const blocked = (key: string): boolean => (world.blocked[`${key}@${name}`]?.until ?? 0) > world.now;
  let best: { src: string; code: string; skill: string; per: number; runs: number } | undefined;
  for (const [src, q] of bag) {
    if (held.has(src) || q < ch.inventory_max_items / 2) continue;
    for (const u of itemUses(src).recipes) {
      const r = item(u.code)?.craft;
      if (!r || !held.has(u.code) || levelOf(ch, r.skill as Lane) < r.level || blocked(`bag:${u.code}`)) continue;
      const runs = Math.min(...r.items.map((g) => Math.floor((bag.get(g.code) ?? 0) / g.quantity)));
      if (runs >= 1 && (!best || runs > best.runs || (runs === best.runs && u.code < best.code))) best = { src, code: u.code, skill: r.skill, per: Math.max(1, r.quantity), runs };
    }
  }
  const spot = best && nearestSpot(placeOf(ch), "workshop", best.skill, world);
  if (!best || !spot) return undefined;
  const units = best.runs * best.per, target = `bag:${best.code}`, last = world.current[name];
  const n = last?.target === target ? Number(last.key.split("#").pop()) + 1 : 1;
  return {
    key: `${target}@${name}#${n}`, target, character: name, as: "bag",
    work: { kind: "craft", code: best.code }, units, hours: (stepSec(spot.place, placeOf(ch)) + best.runs * CRAFT_SEC) / 3600, score: 0,
    why: `bag: ${bag.get(best.src)} ${itemName(best.src)} in ${name}'s bag, which the full bank has no slot for: ${units} ${itemName(best.code)} made where it stands, banked — the bag free again`,
    place: spot.place,
  };
}

/** Task 016, settled point 12: "something is left to tidy" is "somebody that is on has a tidy step" — the question tidyStep
 *  asks (its own verdicts, what it may recycle, the copies the others did not reserve, its blocks), not tidyVerdicts
 *  without a name, which can call a code outdated that no character's step takes (state/planner.ts bankCheck). */
// Task 017, settled point 13: a tidy step in flight counts too — tidyStep gives nobody a step while another's runs, so
// during a character's last tidy step the others' codes would read as nothing left and an expansion be bought early.
export const tidyLeft = (world: World): boolean =>
  world.characters.some((c) => isOn(c.name, world) && (world.current[c.name]?.as === "tidy" || !!tidyStep(world, c.name)));

/** Task 041 (A.3): why the merchants keep a gear code of the sell list — a running step's `wear` names it, or a solve of today
 *  picks it (the tidy's own test: solvePicks); undefined: it may be sold. Task 062 (D): a marked code, gear or not, only
 *  while a running step holds banked copies of it (its `withdraw`, a `wear` its character does not own yet: stock.ts reserved).
 *  Task 101: a code of the stage's drop is never sold — it is destroyed. */
export function soldKept(world: World, code: string): string | undefined {
  if ((code === DUST || code === FRAGMENT) && starPlan(world)) return "the New Year's Star's, while stars are short"; // task 124: never the 600 gold
  if (dropOf(world)?.has(code)) return "the stage's drop: destroyed, never sold";
  if (code === SALMON && salmonStock(world)) return "the salmon's stock for the raid's way in"; // task 076 (A)
  if (letGoOf(world).includes(code)) return (reserved(world).get(code) ?? 0) > 0 ? "a running step holds it" : undefined;
  if (!isGear(code)) return undefined;
  const step = Object.values(world.current).find((s) => s && Object.values(s.wear ?? {}).includes(code));
  if (step) return `a running step wears it (${step.key})`;
  const s = solvePicks(world, "").get(code);
  return s && `in a solve: ${s}`;
}

/** Task 062 (C, D): the codes the merchants sell whole (kept at 0, MIN_SALE holding none back) — the outdated gear nobody
 *  that is on may recycle, and every marked code but the gear somebody recycles (the tidy's). */
export function letGoSales(world: World): string[] {
  const vs = tidyVerdicts(world);
  const recycled = new Set(vs.filter((v) => v.way === "recycle").map((v) => v.code));
  return [...new Set([...vs.filter((v) => v.way === "sell").map((v) => v.code), ...letGoOf(world).filter((c) => !recycled.has(c))])]; // task 101: a drop code's way is never "sell"
}

/** Task 062 (D): a bank code's fate as the Bank tab says it (state/planner.ts bankView): `text` "goes: recycled by …",
 *  "goes: sold to … at its next visit", "kept: <clause>" or "no way out"; `uses` the recipes that use it, `top` their highest
 *  level. Task 101: with the stage's `drop` the text names the list that decides — "goes: destroyed (drop)", "goes: recycled by
 *  Second (drop)", "kept: a need asks 128 (on drop)" (`asked`: decide.ts rank's, the last decisions'), "goes: 12 sold to … (sell)",
 *  "offered on the exchange from 200 (offers)". */
export interface Fate { go: "recycle" | "sell" | "kept" | "none" | "delete"; text: string; uses: number; top: number }
/** Task 125 (E): every code of the recipe tree of a piece the stage lists that the fleet holds none of (banked, in a bag or worn) — the
 *  drop keeps them (the orc skins of a Fire Shield nobody has). */
/** Task 125 (B, E): a record kept a day — the entries asked within 24 h of `now` (the runtime's drop asks and brews: PlannerState). */
export const KEPT_MS = 864e5;
export const keptDay = <T extends { at: number }>(m: Record<string, T> | undefined, now: number): Record<string, T> => Object.fromEntries(Object.entries(m ?? {}).filter(([, x]) => x.at > now - KEPT_MS));
/** Task 125 (B, E): `m` with this decision's entries stamped `now`, the ones older than a day dropped. */
export const keepDay = <T extends object>(m: Record<string, T & { at: number }> | undefined, asked: Record<string, T>, now: number): Record<string, T & { at: number }> =>
  ({ ...keptDay(m, now), ...Object.fromEntries(Object.entries(asked).map(([k, x]) => [k, { ...x, at: now }])) });
export function unmadeLeaves(world: World): Set<string> {
  const out = new Set<string>();
  const walk = (c: string, d: number): void => { for (const g of item(c)?.craft?.items ?? []) if (d < 8 && !out.has(g.code)) { out.add(g.code); walk(g.code, d + 1); } };
  for (const p of stageOf(world)?.pieces ?? []) { const h = heldOf(world, p); if (h.bank + h.bags + h.worn < 1) walk(p, 0); }
  return out;
}
export function bankFates(world: World, asked?: Map<string, number>): Record<string, Fate> {
  const vs = new Map(tidyVerdicts(world).map((v) => [v.code, v]));
  const letGo = new Set(letGoOf(world)), drop = dropOf(world), offers = drop ? stageOf(world)?.offers ?? {} : {}, unmade = drop ? unmadeLeaves(world) : new Set<string>();
  // shortcut: every gold buyer of today's catalog is an event's merchant (the merchants' order); a standing one would sell now
  const sold = (code: string, n?: number): string | undefined => {
    const b = npcForSell(code);
    return b && `goes: ${n != null ? `${n} ` : ""}sold to ${npcOf(b.code)?.name ?? b.code} at its next visit`;
  };
  const out: Record<string, Fate> = {};
  for (const b of world.bank) {
    if (b.quantity <= 1e-9) continue;
    const rs = itemUses(b.code).recipes;
    const f = { uses: rs.length, top: Math.max(0, ...rs.map((r) => item(r.code)?.craft?.level ?? 0)) };
    const v = vs.get(b.code), keep = world.sell?.[b.code], ask = asked?.get(b.code) ?? 0, offer = offers[b.code];
    const text = (go: Fate["go"], t: string): Fate => ({ go, text: t, ...f });
    if (drop?.has(b.code)) out[b.code] = ask > 0 ? text("kept", `kept: a need asks ${Math.ceil(ask - 1e-9).toLocaleString("en-US")} (on drop)`) : unmade.has(b.code) ? text("kept", "kept: a listed piece nobody has made asks it (on drop)") : v?.way === "recycle" ? text("recycle", `goes: recycled by ${v.by} (drop)`) : text("delete", "goes: destroyed (drop)");
    // task 063 (E): a marked code with no way out is deleted (deleteStep); an unmarked one is only named
    else if (v) out[b.code] = v.way === "recycle" ? text("recycle", `goes: recycled by ${v.by}`) : v.way === "sell" ? text("sell", sold(b.code)!) : v.way === "none" ? (v.marked ? text("delete", "goes: deleted") : text("none", "no way out")) : text("kept", `kept: ${v.why}`);
    else if (letGo.has(b.code)) out[b.code] = sold(b.code) ? text("sell", sold(b.code)!) : text("delete", "goes: deleted");
    else if (offer) out[b.code] = text("sell", `offered on the exchange from ${offer.min.toLocaleString("en-US")}${offer.keep ? `, ${offer.keep} kept` : ""} (offers)`);
    else if (keep != null && b.quantity > keep && sold(b.code)) out[b.code] = text("sell", `${sold(b.code, Math.floor(b.quantity - keep))!}${drop ? " (sell)" : ""}`);
    else out[b.code] = text("kept", `kept: ${rs.length ? `used by ${rs.length} recipe${rs.length === 1 ? "" : "s"} up to level ${f.top}` : "used by no recipe"}`);
  }
  return out;
}

/**
 * Task 041 (B): the cut — the listed products of one material (World.cut: a gem is 24 stones) made from the bank's stock by
 * the mining lane's holder, else by the first character that is on and has a recipe's level; one character at a time. It
 * starts while the bank's stones make at least CUT_MIN of them together and goes on, step after step, until no whole batch
 * is left (the next step of a character whose last step cut); the remainder stays. At most three products a step (four
 * items: a craft of each, the deposit; compile.ts: no reset), the most first, of one workshop; the stones reserved like any
 * withdrawal. No objective, training or need: decide.ts ranks it right after the tidy. Undefined without World.cut (the
 * forward model has none).
 */
export function cutStep(world: World, name: string): Step | undefined {
  if (!world.cut?.length || Object.entries(world.current).some(([n, s]) => n !== name && s?.as === "cut")) return undefined;
  const on = world.characters.filter((c) => isOn(c.name, world));
  const recipes = world.cut.flatMap((code) => { const r = item(code)?.craft; return r?.items.length === 1 ? [{ code, r, stone: r.items[0] }] : []; });
  const may = (c: Character, r: { skill: string; level: number }): boolean => levelOf(c, r.skill as Lane) >= r.level;
  const holder = on.find((c) => rolesFor(world)[c.name]?.includes("mining"));
  const who = [holder, ...on].find((c): c is Character => !!c && recipes.some((x) => may(c, x.r)));
  if (!who || who.name !== name) return undefined;
  const blocked = (code: string): boolean => (world.blocked[`cut:${code}@${name}`]?.until ?? 0) > world.now;
  const lots = recipes.map((x) => ({ ...x, n: Math.floor(available(x.stone.code, world, name) / x.stone.quantity) }))
    .filter((x) => x.n > 0 && may(who, x.r) && !blocked(x.code))
    .sort((a, b) => b.n - a.n);
  const last = world.current[name];
  const total = lots.reduce((s, x) => s + x.n, 0);
  if (!total || (total < CUT_MIN && last?.as !== "cut")) return undefined;
  const mine = lots.filter((x) => x.r.skill === lots[0].r.skill).slice(0, 3);
  const spot = nearestSpot(placeOf(who), "workshop", lots[0].r.skill, world);
  if (!spot) return undefined;
  const gems = mine.reduce((s, x) => s + x.n, 0);
  // the craft item takes a bagful of stones at a time: a round trip bank ↔ workshop each
  const trips = mine.reduce((s, x) => s + Math.ceil(x.n / Math.max(1, Math.floor(who.inventory_max_items / x.stone.quantity))), 0);
  const target = `cut:${mine[0].code}`;
  const k = last?.target === target ? Number(last.key.split("#").pop()) + 1 : 1;
  const left = mine.map((x) => `${Math.floor(available(x.stone.code, world, name) - x.n * x.stone.quantity)} ${itemName(x.stone.code)}`);
  return {
    key: `${target}@${name}#${k}`, target, character: name, as: "cut",
    work: { kind: "craft", code: mine[0].code, codes: Object.fromEntries(mine.map((x) => [x.code, x.n])) },
    units: gems, hours: (stepSec(spot.place, placeOf(who), trips) + gems * CRAFT_SEC) / 3600, score: 0,
    why: `cut: ${mine.map((x) => `${x.n} ${itemName(x.code)} of ${x.n * x.stone.quantity} ${itemName(x.stone.code)}`).join(", ")} — ${trips} trip${trips === 1 ? "" : "s"} bank ↔ workshop; the remainder stays (${left.join(", ")})`,
    place: spot.place, withdraw: Object.fromEntries(mine.map((x) => [x.stone.code, x.n * x.stone.quantity])),
  };
}

/** Settled point 5: whether the next expansion may be bought — at most config.expansionCap, the bank keeping GOLD_FLOOR. Task 089
 *  (A.5, Alex 12-06: the skins first): from what the bids placed now leave (market.ts bidsOf, by the nearest free worker). Task 095
 *  (F; Alex, 12-08): it stands outside the day's gold, as the raid does — bound by its cap and the floor alone. */
export function expansionOk(world: World): { ok: boolean; price: number; why?: string } {
  const price = world.nextExpansion ?? Infinity;
  // S10-20: off the budget's order none is bought; on it, no cap of its own and the due gold of the channels before `bank` kept, the
  // bids among them only where their channel is (spends: an expansion)
  const off = offOrder(world, SPENDS["an expansion"]), ord = orderOf(world);
  if (off) return { ok: false, price, why: off };
  const cap = expansionCapOf(world);
  if (!(price <= cap)) return { ok: false, price, why: `above the cap of ${cap.toLocaleString("en-US")}` };
  const by = buyer(world, world.characters.filter((c) => !world.away?.[c.name] && !world.current[c.name]?.party).map((c) => c.name)) ?? world.characters.find((c) => isOn(c.name, world));
  const first = (code: string): boolean => !ord || before(world, "bank").includes(SPENDS[bidPlace(code)]);
  const bids = by ? bidsOf(world, by.name).reduce((t, b) => t + ((b.act === "place" || b.act === "raise") && first(b.code) ? b.gold : 0), 0) : 0;
  const kept = ord ? orderKept(world, "bank") : [], held = kept.reduce((t, r) => t + r.gold, 0), floor = goldFloor(world);
  const left = world.bankGold - bids - held - price, after = `${bids ? ` after the bids' ${bids.toLocaleString("en-US")}` : ""}${held ? ` keeping ${kept.map((r) => `${r.name} (${r.gold.toLocaleString("en-US")})`).join(", ")}` : ""}`;
  if (left < floor) return { ok: false, price, why: `the bank would keep ${left.toLocaleString("en-US")} gold${after}, under the floor of ${floor.toLocaleString("en-US")}` };
  return { ok: true, price };
}

const dueMemo = new WeakMap<World, { gold: number; why: string }>();
const keptMemo = new WeakMap<World, World>();
/** Task 097: the World the due question asks its tidy part on — the expansion's price kept aside by definition (`dueKept`), so
 *  the question never asks itself (a verdict asks the needs, a need its quote, the quote the reserves, the reserves whether the
 *  expansion is due). One per World: its memos are its own. */
const dueKept = (world: World): World => {
  let w = keptMemo.get(world);
  if (!w) keptMemo.set(world, (w = { ...world, dueKept: true }));
  return w;
};
/** Task 089 (C): the expansion's reserve stands only while the expansion would be bought but for the gold — under EXPAND_BELOW
 *  free slots, nothing left to tidy (asked with its price kept aside: dueKept), its price at most the cap: `gold` its price,
 *  else 0 and `why` it is not due. Memoised per World (tidyLeft asks every character's tidy step). Task 102 (C): while the bank has
 *  fewer slots than the stage's `bank` asks (stage.ts bankAsk) it is due at any number of free slots, whatever is left to tidy. */
export function expansionDue(world: World): { gold: number; why: string } {
  let d = dueMemo.get(world);
  if (d) return d;
  // S10-20: a budget's `free` for EXPAND_BELOW; with its order no cap, and off it never due
  const price = world.nextExpansion, cap = expansionCapOf(world), free = freeSlots(world), ask = bankAsk(world), off = offOrder(world, "bank");
  const under = Number.isFinite(cap) ? `, under its cap of ${cap.toLocaleString("en-US")}` : "";
  d = price == null || free == null ? { gold: 0, why: "no bank read" }
    : off ? { gold: 0, why: `not due — ${off}` }
    : !(price <= cap) ? { gold: 0, why: `not due — above its cap of ${cap.toLocaleString("en-US")}` }
    : ask != null ? { gold: price, why: `due: the stage asks ${ask} slots (${world.bankSlots} now)${under}` }
    : free >= freeKept(world, EXPAND_BELOW) ? { gold: 0, why: `not due — ${free} slots free` }
    : !world.dueKept && tidyLeft(dueKept(world)) ? { gold: 0, why: "not due — something is left to tidy" }
    : { gold: price, why: `due: ${free} slots free, nothing to tidy${under}` };
  dueMemo.set(world, d);
  return d;
}

/** Task 063 (F): the Season card's word on the next expansion — why it is not bought (over the cap, under the gold floor,
 *  something left to tidy), else when it is (state/planner.ts bankBuy). */
export function expansionLine(world: World): string {
  const e = expansionOk(world);
  if (!e.ok) return `the next is not bought: ${e.why}`;
  const ask = bankAsk(world); // task 102 (C)
  if (ask != null) return `the next is bought now — due: the stage asks ${ask} slots (${world.bankSlots} now)`;
  if (tidyLeft(world)) return "the next is not bought: something is left to tidy";
  return (freeSlots(world) ?? Infinity) < freeKept(world, EXPAND_BELOW) ? "the next is bought now" : `the next is bought below ${freeKept(world, EXPAND_BELOW)} free slots`;
}

/** Settled point 5: no slot free, nothing left to tidy, no purchase possible — the bank takes no new code. */
export function bankStuck(world: World, name = ""): boolean {
  const free = freeSlots(world);
  if (free == null || free > 0) return false;
  return !tidyVerdicts(world, name).some((v) => v.way === "recycle") && !expansionOk(world).ok; // a sale waits for a merchant
}

/** The codes a step would bring that the bank holds no stack of: a craft's or a buy's product, a kill's or a gather's
 *  drops of which its chunk expects one unit at least. */
export function newCodes(step: Step, world: World): string[] {
  const held = new Set(world.bank.filter((b) => b.quantity > 1e-9).map((b) => b.code));
  const w = step.work;
  const expect = (drops: { code: string; rate: number; min_quantity: number; max_quantity: number }[], actions: number): string[] =>
    drops.filter((d) => (actions * (d.min_quantity + d.max_quantity)) / 2 / d.rate >= 1).map((d) => d.code);
  const actions = step.as === "supply" ? step.units : step.units * (w.kind === "kill" || w.kind === "gather" ? perOf(w) : 1);
  const out = w.kind === "kill" ? expect(monsterOf(w.monster)?.drops ?? [], actions)
    : w.kind === "gather" ? expect(resourceOf(w.resource)?.drops ?? [], actions)
    : w.kind === "craft" || w.kind === "buy" ? [w.code]
    : [];
  return out.filter((c) => !held.has(c));
}
