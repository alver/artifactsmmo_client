// Events in the planner (task 013; docs/design/planner.md F.2). Pure.
//
// Event work has one writer: for a live spawn of a monster or resource event, eventMembers(event, world) decides who
// goes (settled points 1–4) and the runtime (src/state/eventorders.ts) puts an `event` interrupt ahead of each member's
// step: [bank reset into the set for the work, fight or gather with times 0, deposit-all] (tripOf). A target with an
// event gate is never a step (decide.ts rank()).
//
// A spawn counts when its content serves open demand (eventDemand): an open objective whose work is to kill the
// event's monster (kills, or a drop of it) or to gather a drop of its node, and what an open parent's bill is short of
// of an event-only material whose source is this content. XP alone is none. One action serves every demand at once, so
// a spawn's demand in actions is the largest of them.
//
// In the score an event is a calendar, not a wall (settled point 7): calendar() = the spawns needed (actions ÷ the
// actions all members bring a spawn) × the mean time between spawns (gapSec). The same function prices an event
// achievement in its bundle (bundle.ts, membersAt), an event-only material in a bill (supply.ts, materialCal), the
// runtime's "can still pay" (eventDemand, possibleMembers) and the forward model's share (sharesOf, forward.ts).

import { achievement, catalog, item, itemName, monster as monsterOf, resource as resourceOf, tileAt } from "../../catalog";
import type { GameEvent } from "../../catalog";
import { jobGear, ownedQtyOf } from "../jobgear";
import { DATED_X, EVENT_MIN_SEC, EVENT_SEEN_SEC, MARGIN, SPAWN_LOG, STEP_BANK_SEC } from "./config";
import { actionSec, killWalk, levelOf, perOf } from "./cost";
import { memberWear, wornAs } from "./decide";
import { isOn, raidOpen } from "./gates";
import { atlas } from "../../catalog/atlas";
import { gearPieces, pieceParent } from "./gear";
import { CITY, bankSec, chAt, fareWay, fightRec, homeBankOf, homed, mayOf, openOf, placeOf, planRec, admitted, stayOf, tollOf, travel, wayBack, waySec, winLevel, admits, winSecOf, withToll } from "./reach";
import { crafterOf, roleOf, rolesFor } from "./roles";
import { aloneOf, gateRank, stageCraft, stageOf, stageTrain, thirdOf, thirdsOf } from "./stage";
import { aloneKept, bagIn, keyWants, partyCycle, potsWhy, raidKept, smallestParty } from "./party";
import type { PartyPlan } from "./party";
import { kitSoon } from "./market";
import { trainLanes, trainParents, trainRoad } from "./train";
import { available, dayLine, poolBank, reserved, unbound } from "./stock";
import { offOrder } from "./budget";
import { STACK, bagFood, bagKills, brewedPlan, foodRoom, foodsTake, memberFood, overStack, potionSet, stockHours, takeOf, useOf, useOfSet } from "./consumables";

/** Task 014: a member's potions are the event's reserve, made before the trip — free inside the hour. */
const FREE_POTION = (): number => 0;
import { objectiveParents, supplyNeeds } from "./supply";
import { perUnit, sourceFor, spawnTargets, targetsOf, unhandledOf } from "./targets";
import type { Parent } from "./supply";
import type { PartyItem, QueueItemInput } from "../queue";
import type { ActiveEvent, Character } from "../../types/api";
import type { Lane, Place, Step, Target, Toll, Work, World } from "./types";

export interface Content { type: "monster" | "resource"; code: string }
/** A member of a spawn: seconds an action at the content (a kill: the fight, healing and walks, its potions brewed
 *  before the trip — free inside the hour, settled point 3; a gather: actionSec), from `level` (a monster won later). */
export interface Member { name: string; sec: number; level?: number }

const evOn = (world: World): boolean => !!(world.config.events ?? 1);
const pkey = (p: Place): string => `${p.layer}:${p.x},${p.y}`;

/** The event of events.json by code. */
export const eventOf = (code: string): GameEvent | undefined => catalog().events.get(code);
/** A monster or resource event's content (merchants have none here: settled point 10). */
export const contentOf = (ev: GameEvent): Content | undefined =>
  ev.content.type === "monster" || ev.content.type === "resource" ? { type: ev.content.type, code: ev.content.code } : undefined;
/** The event whose gate a target carries, with its content (a merchant's: none). */
export function eventGateOf(t: Pick<Target, "gates">): { ev: GameEvent; content: Content } | undefined {
  for (const g of t.gates) {
    if (g.kind !== "event") continue;
    const ev = eventOf(g.code), content = ev && contentOf(ev);
    if (ev && content) return { ev, content };
  }
  return undefined;
}

/** Settled point 7: the mean seconds between two spawns of an event (config.ts SPAWN_LOG). */
export const gapSec = (ev: GameEvent): number => (ev.rate + ev.duration) * 60 * SPAWN_LOG;

/** The event's tiles a free route reaches from `from`. */
const tilesOf = (ev: GameEvent, from: Place = CITY): Place[] =>
  ev.maps.map((m) => ({ x: m.x, y: m.y, layer: m.layer })).filter((p) => travel(from, p) != null);

/** Task 095 (E2): an event behind a fare — no free route reaches any of its tiles, gold fares alone open the way to these (the
 *  island's boat). Its trip is taken only for a listed objective's item (demandOf, membersOf). */
export const fareTiles = (ev: GameEvent): Place[] => (tilesOf(ev).length ? [] : ev.maps.map((m) => ({ x: m.x, y: m.y, layer: m.layer })).filter((p) => !!fareWay(CITY, p)));
/** The walk from the bank a tile's trip starts at to the tile, through its fares. */
const fareWalk = (p: Place): number => { const b = homeBankOf(p); return (b && fareWay(b, p)?.sec) ?? Infinity; };

/** Seconds a member works a spawn, in expectation: the duration less half a poll, the reset's bank moves and the walks
 *  (to the bank, and from it to the nearest of the event's tiles). Task 095 (E2): `fare` — an event behind a fare by its paid way.
 *  shortcut: both walks are taken as the tile's own walk to its nearest bank; upgrade if members come from far away */
export function usableSec(ev: GameEvent, fare = false): number {
  const free = tilesOf(ev);
  const walk = free.length ? Math.min(...free.map((p) => bankSec(p))) : fare ? Math.min(...fareTiles(ev).map(fareWalk)) : Infinity;
  return Number.isFinite(walk) ? Math.max(0, ev.duration * 60 - EVENT_SEEN_SEC - STEP_BANK_SEC - 2 * walk) : 0;
}

/** Seconds one action at the content takes this character (∞: no win as config.risk asks); `level` for a monster it wins
 *  only later (the planning-grade solve there, reach.ts winLevel). */
export function contentSec(c: Content, ch: Character, world: World, level = ch.level, trip = false): number {
  if (c.type === "resource") return actionSec({ kind: "gather", resource: c.code, drop: "" }, ch, world);
  const at = level === ch.level ? ch : chAt(ch, level);
  const r = at === ch ? ((trip ? tripWin(ch, world, c.code) : admitted(ch, world, c.code, "full")) ? fightRec(ch, world, c.code) : undefined) : planRec(at, world, c.code);
  if (!r || !admits(r, world)) return Infinity;
  // task 095 (E2): a trip behind a fare — its seconds a kill carry no fare (a loss ends the trip; the trip's walk is the way's)
  if (trip) return winSecOf(r, world, ch.name, c.code, FREE_POTION, undefined, wayBack(world, ch.name, c.code)?.sec ?? 0);
  // task 014: the potions a member drinks are the event's reserve, made before the trip (free inside the hour); its food is eaten
  return winSecOf(r, world, ch.name, c.code, FREE_POTION) + killWalk(ch, world, c.code);
}

/** Task 095 (E2): the verdict of a trip behind a fare — reach.ts admitted with no fare kept for losses: a lost fight wakes on the
 *  mainland with the way back's fare alone and the runner sails only with both (loopkit.ts mayFor), so the trip ends there and
 *  nobody is stranded. (`strands` budgets a bag of kills' losses: 1,217 Sea Marauder kills.) */
export const tripWin = (ch: Character, world: World, monster: string): boolean => admitted(ch, world, monster, "trip");

const possibleMemo = new WeakMap<World, Map<string, Member[]>>();
/** Settled point 4: everybody that is on who can ever be a member of the event's spawns — a node: its skill met or the
 *  lane's role held; a monster (no boss): won safely now or within ten levels (reach.ts winLevel); a route from the city
 *  to one of its tiles. Nobody with config.events 0. Memoised per World. */
export function possibleMembers(ev: GameEvent, world: World, fare = false): Member[] {
  let byCode = possibleMemo.get(world);
  if (!byCode) possibleMemo.set(world, (byCode = new Map()));
  // task 095 (E2): `fare` — an event behind a fare has members by its paid way (a listed objective's item asks them)
  const paid = fare && !tilesOf(ev).length && fareTiles(ev).length > 0, key = paid ? `${ev.code}|fare` : ev.code;
  const hit = byCode.get(key);
  if (hit) return hit;
  const out: Member[] = [];
  const c = contentOf(ev);
  const fw = (world.config.consumables ?? 1) ? openOf(world) : world;
  if (c && evOn(world) && (tilesOf(ev).length || paid) && c.type === "monster" && monsterOf(c.code)?.type === "boss") out.push(...bossMembers(c.code, fw));
  else if (c && evOn(world) && (tilesOf(ev).length || paid)) {
    for (const ch of world.characters) {
      if (!isOn(ch.name, world)) continue;
      if (c.type === "resource") {
        const r = resourceOf(c.code), lane = r?.skill as Lane;
        if (r && (levelOf(ch, lane) >= r.level || rolesFor(world)[ch.name]?.includes(lane))) out.push({ name: ch.name, sec: contentSec(c, ch, world) });
        continue;
      }
      const m = monsterOf(c.code);
      if (!m || m.type === "boss" || m.type === "raid_boss" || m.level > ch.level + 20) continue; // ten levels up and ten more: no win
      // task 014 (consumables 1): whether it can ever be a member is judged on the fleet's gear (reach.ts openOf)
      // task 095 (E2): behind a fare the trip's verdict (tripWin: no fare kept for a bag of losses)
      let at = paid ? (tripWin(ch, fw, m.code) ? ch.level : undefined) : winLevel(ch, fw, m.code, true); // task 136 (A): the full solve
      let sec = at == null ? Infinity : contentSec(c, ch, fw, at, paid);
      // task 014, settled point 7: a member with the potions its reserve would hold — the potion set at its level now
      // (consumables.ts potionSet, on the fleet's gear: reach.ts openOf); the spawn itself still asks for an admitted win from
      // the pool (eventMembers)
      // task 079 (A): and a fighter at the cap with the potions the fleet brews for it (the event's stock: consumables.ts eventStocks)
      const top = ch.level >= (atlas()?.xpNeeded.length ?? Infinity) && roleOf(ch.name, world) === "fighter";
      const r = !Number.isFinite(sec) && (world.config.consumables ?? 1) ? potionSet(ch, world, m.code, true) ?? (top ? brewedPlan(ch, world, m.code, true)?.r : undefined) : undefined;
      if (r) { at = ch.level; sec = winSecOf(r, world, ch.name, m.code, FREE_POTION) + killWalk(ch, world, m.code); }
      if (Number.isFinite(sec)) out.push({ name: ch.name, sec, level: at });
    }
  }
  byCode.set(key, out);
  return out;
}

/** Task 112 (A): who can ever fight a boss's spawn — the event's party (eventParty) on the fleet's gear, each member bringing its
 *  share of a win a cycle (the calendar sums the members: a win every partyCycle). */
function bossMembers(boss: string, fw: World): Member[] {
  const chs = fw.characters.filter((c) => isOn(c.name, fw) && (roleOf(c.name, fw) === "fighter" || partyThirds(fw).includes(c.name)));
  const plan = eventParty(fw, boss, chs, partyThirds(fw));
  if (!plan) return [];
  const cyc = partyCycle(fw, plan);
  return plan.members.map((x) => ({ name: x.name, sec: cyc * plan.members.length, level: x.level }));
}
/** Task 112 (A): the stage's thirds — `party.third` as a list or a name, and the raid's third. */
const partyThirds = (world: World): string[] => [...new Set([...thirdsOf(world), thirdOf(world)].filter((n): n is string => !!n))];
/** Task 112 (A): the event's party at a boss — the fighters of `chs` and one third, `thirds` tried in their order, in what they hold
 *  (smallestParty "held": the bank's potions and runes, nothing bought), admitted at the floor; with no third the fighters alone.
 *  Undefined: none passes. */
function eventParty(world: World, boss: string, chs: Character[], thirds: string[]): PartyPlan | undefined {
  const fighters = chs.filter((c) => roleOf(c.name, world) === "fighter"), ths = thirds.filter((n) => chs.some((c) => c.name === n));
  for (const t of ths.length ? ths : [""]) {
    const set = chs.filter((c) => fighters.includes(c) || c.name === t); // in the World's order, as every party's members are solved
    const plan = set.length >= 2 ? smallestParty(world, boss, set, false, "held") : undefined;
    if (plan?.admitted) return plan;
  }
  return undefined;
}

/** Settled point 7, a bundle's members: at `level` of `lane`, the role holders of a gathering lane, the fighters whose
 *  pool wins the monster safely by `level` (winLevel) — the characters that are on. */
export function membersAt(ev: GameEvent, lane: Lane, level: number, world: World): Member[] {
  const c = contentOf(ev);
  if (!c) return [];
  return possibleMembers(ev, world, true).filter((m) => (c.type === "resource" ? !!rolesFor(world)[m.name]?.includes(lane) : (m.level ?? Infinity) <= level));
}

export interface Calendar { spawns: number; hours: number; perSpawn: number; charH: number; members: number }
/** Settled point 7: `actions` at the event's content with these members — the spawns needed (whole spawns), the
 *  calendar hours (× the mean time between spawns), the actions all of them bring a spawn, and the character-hours they
 *  spend there (the exact share of spawns × each member's usable seconds). ∞ with nobody. */
export function calendar(ev: GameEvent, actions: number, members: Member[], fare = false): Calendar {
  const use = usableSec(ev, fare);
  const perSpawn = members.reduce((s, m) => s + use / m.sec, 0);
  if (actions <= 1e-9) return { spawns: 0, hours: 0, perSpawn, charH: 0, members: members.length };
  if (!(perSpawn > 0)) return { spawns: Infinity, hours: Infinity, perSpawn: 0, charH: Infinity, members: 0 };
  const exact = actions / perSpawn;
  const spawns = Math.ceil(exact - 1e-9);
  return { spawns, hours: (spawns * gapSec(ev)) / 3600, perSpawn, charH: (exact * members.length * use) / 3600, members: members.length };
}

/** A target's event work: its event, content and actions left at that content. */
export function eventWork(t: Target): { ev: GameEvent; content: Content; actions: number } | undefined {
  const e = eventGateOf(t);
  return e && { ...e, actions: t.left * perOf(t.work) };
}

/** An event's drop behind a fare that a bill may count on: its monster is one the stage's `alone` names, so a hero sails for it with that
 *  belt as for a listed objective's kills — the fare is its way (supply.ts billOf leaves its layer gate out). */
export function paidDrop(ev: GameEvent, world: World): boolean {
  const c = contentOf(ev);
  return c?.type === "monster" && !!stageOf(world)?.alone?.[c.code] && fareTiles(ev).length > 0;
}
/** Settled point 7, a bill: `qty` of an event-only material at its source's content, with everybody that can ever be a
 *  member (supply.ts billOf). ∞ hours: nobody can. */
export function materialCal(code: string, qty: number, world: World): { event: string; hours: number; spawns: number } {
  const s = sourceFor(code);
  const e = typeof s === "string" ? undefined : eventGateOf(s);
  if (typeof s === "string" || !e) return { event: "?", hours: Infinity, spawns: Infinity };
  const paid = paidDrop(e.ev, world), c = calendar(e.ev, qty * perOf(s.work), possibleMembers(e.ev, world, paid), paid);
  return { event: e.ev.code, hours: c.hours, spawns: c.spawns };
}

// ── the demand of a spawn (settled point 2) ──────────────────────────────────

export interface DemandItem {
  what: string;       // "100 Bandit Lizard kills", "6 Lizard Skin"
  for: string;        // the achievement, or the parent's label
  key: string;        // the target's key, or the parent's
  actions: number;    // at this content
  points: number;
  hours: number;      // the achievement's calendar with everybody (the parent's whole chain)
  fits: boolean;      // settled point 4: it completes by the deadline
  train?: boolean;    // task 066 (A): a training's alone — its members are the workers
  gate?: boolean;     // task 079 (A): a gating training's (the craft level an asked piece waits on)
  piece?: boolean;    // task 088: a listed piece's drop (stage.json `pieces`) — at the cap the workers go for it as for a training's
  spawns: number;     // the spawns it needs with everybody
  whole?: number;     // task 141 (A): a listed objective's row whole, in actions here (its objective's total × the row's objectives)
}
export interface Demand { items: DemandItem[]; actions: number; score: number; expected: number }

const unitOf = (c: Content, w: Work): string =>
  w.kind === "kill" && !w.drop ? `${monsterOf(c.code)?.name ?? c.code} kills` : itemName(w.kind === "kill" || w.kind === "gather" ? w.drop ?? "" : "");

const matMemo = new WeakMap<World, Map<string, ReturnType<typeof supplyNeeds>>>();
/** The open parents' leaves (rank()'s parents: the objective parents, the gear pieces; the stage's trainings are trainRoads') —
 *  task 093 (A): a monster's stock reads them too (consumables.ts eventStocks). Memoised per World and name. */
export function openLeaves(world: World, name: string): ReturnType<typeof supplyNeeds> {
  let byName = matMemo.get(world);
  if (!byName) matMemo.set(world, (byName = new Map()));
  let out = byName.get(name);
  if (!out) {
    const calH = Math.max(0, (Date.parse(world.config.deadline) - world.now) / 3.6e6);
    const parents: Parent[] = [...objectiveParents(world, name, calH)];
    const others = Object.entries(world.current).filter(([n, s]) => n !== name && s).map(([, s]) => s!);
    for (const [code, p] of gearPieces(world, name)) {
      const qty = [...p.copies.values()].reduce((s, x) => s + x, 0) - others.reduce((t, s) => t + (s.target === `gear:${code}` ? s.units : 0), 0) - (world.bags?.[code] ?? 0); // task 063 (D.3)
      if (qty > 0) parents.push(pieceParent(code, p, qty, world, name));
    }
    byName.set(name, (out = supplyNeeds(world, name, parents, () => 0)));
  }
  return out;
}
/** The open parents' event-only materials short — task 048 (A.1): and every material a listed piece is short of (an event's
 *  content may drop it too: the demon's obsidian). */
function materialNeeds(world: World, name: string): ReturnType<typeof supplyNeeds> {
  const listed = new Set(stageOf(world)?.pieces ?? []);
  return openLeaves(world, name).filter((s) => s.kind === "src" && (s.gates.some((g) => g.kind === "event") || s.via.some((k) => k.startsWith("gear:") && listed.has(k.slice(5)))));
}

interface TrainRoad { lane: Lane; h: Character; L: number; to: number; gate?: string; points: number; hours: number; listed?: true }
const roadMemo = new WeakMap<World, Map<string, TrainRoad[]>>();
/** Task 066 (A), 078 (B): the stage's trainings under its numbers whose holder is on — to the gate (the craft level an asked
 *  piece, made, not bought, waits on: the road to it, not the level in hand) or, a training parent with no gate, the level in
 *  hand; task 105 (C): a lane the stage's `train` names, no gate, to the stage's number (`listed`), a parent now or not.
 *  Memoised per World and name. */
function trainRoads(world: World, name: string): TrainRoad[] {
  let byName = roadMemo.get(world);
  if (!byName) roadMemo.set(world, (byName = new Map()));
  let out = byName.get(name);
  if (out) return out;
  out = [];
  const calH = Math.max(0, (Date.parse(world.config.deadline) - world.now) / 3.6e6);
  let pars: Parent[] | undefined;
  for (const lane of trainLanes(world)) {
    const st = stageCraft(world, lane), h = world.characters.find((c) => c.name === crafterOf(lane, world));
    if (st == null || !h || !isOn(h.name, world) || !roleOf(h.name, world)) continue;
    const L = levelOf(h, lane);
    if (L >= st) continue; // a lane at its number asks nothing
    const asks = [...gearPieces(world, name)].filter(([code, p]) => { const r = p.bought ? undefined : item(code)?.craft; return !!r && r.skill === lane && r.level > L && r.level <= st; });
    if (asks.length) {
      const to = Math.min(...asks.map(([code]) => item(code)!.craft!.level)), at = asks.filter(([code]) => item(code)!.craft!.level === to);
      out.push({ lane, h, L, to, gate: at.map(([c]) => itemName(c)).join(", "), points: Math.max(...at.map(([, p]) => p.best.points)), hours: 0 });
      continue;
    }
    const par = (pars ??= trainParents(world, name, calH)).find((p) => p.key === `train:${lane}`);
    // task 105 (C): the stage's word — its drop to the number, not the level in hand (a level waiting for the drop has no parent)
    if (stageTrain(world, lane, L)) out.push({ lane, h, L, to: st, points: par?.points ?? 0, hours: par?.hours ?? 0, listed: true });
    else if (par) out.push({ lane, h, L, to: L + 1, points: par.points, hours: par.hours });
  }
  byName.set(name, out);
  return out;
}

/**
 * Settled point 2: the open demand a spawn of this event serves, at its content, and settled point 4: which of it can
 * still pay — the achievement completes by the deadline at this event's calendar with everybody that can ever be a
 * member (and its other event objectives at theirs; an unhandled objective never completes); a material's parent fits
 * the deadline with its calendar in its hours. `name`: the deciding character of a forward model (its gear needs are
 * memoised), "" for the fleet.
 */
const demandMemo = new WeakMap<World, Map<string, Demand>>();
export function eventDemand(ev: GameEvent, world: World, name = ""): Demand {
  // task 014: memoised per World, name and event (the consumables' event work and the forward model's shares both ask)
  let byKey = demandMemo.get(world);
  if (!byKey) demandMemo.set(world, (byKey = new Map()));
  const k = `${name}|${ev.code}`;
  let d = byKey.get(k);
  if (!d) byKey.set(k, (d = demandOf(ev, world, name)));
  return d;
}
function demandOf(ev: GameEvent, world: World, name: string): Demand {
  const c = contentOf(ev);
  const calH = Math.max(0, (Date.parse(world.config.deadline) - world.now) / 3.6e6);
  const expected = (calH * 3600) / gapSec(ev);
  const out: Demand = { items: [], actions: 0, score: 0, expected };
  if (!c || !evOn(world)) return out;
  const m = c.type === "monster" ? monsterOf(c.code) : undefined;
  const r = c.type === "resource" ? resourceOf(c.code) : undefined;
  const drops = m?.drops ?? r?.drops ?? [];
  let mem: Member[] | undefined; // solved only when something is demanded
  const members = (): Member[] => (mem ??= possibleMembers(ev, world));
  // task 135 (A): the stage's `spawns` (off its `achievements`) are demand here as a listed objective's item, and nowhere else
  const sp = spawnTargets(world), spawn = new Set(sp.targets);
  const targets = [...targetsOf(world), ...sp.targets];
  const unhandled = new Set([...unhandledOf(world), ...sp.unhandled].filter((u) => u.why !== "not in the stage").map((u) => u.achievement));
  const behind = fareTiles(ev).length > 0;
  /** Every other event objective of the achievement fits at its own event. */
  const othersFit = (t: Target): boolean => targets.every((o) => {
    if (o === t || o.achievement !== t.achievement || !o.gates.some((g) => g.kind === "event")) return true;
    const w = eventWork(o);
    return !!w && !o.gates.some((g) => g.kind === "layer" || g.kind === "group") && calendar(w.ev, w.actions, possibleMembers(w.ev, world)).hours <= calH;
  });
  for (const t of targets) {
    if (!t.achievement) continue;
    const w = t.work;
    const per =
      w.kind === "kill" && m && w.monster === m.code && !w.drop ? 1
      : w.kind === "kill" && m && w.drop && drops.some((d) => d.code === w.drop) ? perUnit(drops, w.drop)
      : w.kind === "gather" && r && drops.some((d) => d.code === w.drop) ? perUnit(drops, w.drop)
      : 0;
    if (!per || !Number.isFinite(per)) continue;
    const actions = t.left * per;
    // task 095 (E2): an objective's item at an event behind a fare — its members come by the paid way, its layer gate is that fare
    const cal = behind ? calendar(ev, actions, possibleMembers(ev, world, true), true) : calendar(ev, actions, members());
    // task 112 (A): a boss's group gate is the event's party (membersOf)
    const fits = cal.hours <= calH && !unhandled.has(t.achievement) && !t.gates.some((g) => (g.kind === "layer" && !behind) || (g.kind === "group" && m?.type !== "boss")) && othersFit(t);
    const pts = t.points * (world.config.weight[t.achievement] ?? 1);
    const row = achievement(t.achievement), total = row?.objectives[t.objective ?? 0]?.total ?? 0;
    out.items.push({ what: `${t.left} ${unitOf(c, w)}`, for: spawn.has(t) ? `${t.achievement} (spawns)` : t.achievement, key: t.key, actions, points: pts, hours: cal.hours, fits, spawns: cal.spawns, ...(total > 0 ? { whole: per * total * row!.objectives.length } : {}) });
  }
  const listed = new Set(stageOf(world)?.pieces ?? []); // task 048 (A.1)
  for (const s of materialNeeds(world, name)) {
    const sw = s.work;
    // an event-only material at its own content; task 048 (A.1): a listed piece's material this content drops too, its
    // short (in actions of its static source) turned into actions here
    const own = (sw.kind === "kill" && sw.monster === c.code) || (sw.kind === "gather" && sw.resource === c.code);
    const per = own ? perOf(sw) : drops.some((x) => x.code === s.code) ? perUnit(drops, s.code) : 0;
    if (!per || !Number.isFinite(per)) continue;
    const items = s.short / perOf(sw), actions = items * per;
    const cal = paidDrop(ev, world) ? calendar(ev, actions, possibleMembers(ev, world, true), true) : calendar(ev, actions, members());
    // task 048: every piece it is for; task 066 (A): and every training
    const more = s.via.filter((k) => k !== s.parent.key && /^(gear|train):/.test(k)).map((k) => (k.startsWith("gear:") ? itemName(k.slice(5)) : k.slice(6)));
    const train = s.via.every((k) => k.startsWith("train:")), piece = s.via.some((k) => k.startsWith("gear:") && listed.has(k.slice(5)));
    // task 048: a listed piece is the stage's call; task 066 (A): a training under the stage's number too
    out.items.push({ what: `${Math.ceil(items - 1e-9)} ${itemName(s.code)}`, for: `${s.parent.label}${more.length ? ` and ${more.join(", ")}` : ""}`, key: s.parent.key, actions, points: s.parent.points, hours: s.parent.hours, fits: s.parent.fit > 0 || listed.has(s.parent.key.slice(5)) || s.via.some((k) => k.startsWith("train:")), spawns: cal.spawns, ...(train ? { train } : {}), ...(piece ? { piece } : {}) });
  }
  // task 066 (A): what a training under the stage's number is short of of this content's drop, on the recipe its picker takes
  // among those using it with the spawn up (train.ts trainRoad); task 078 (B): a gating training's to the gate, not the level in
  // hand — the drop for the runs to the craft level an asked piece waits on; the bank's off. A training is the stage's call.
  const roads = drops.length ? trainRoads(world, name) : [];
  for (const t of roads.filter((x) => !x.listed)) for (const d of drops) {
    const road = trainRoad(t.lane, t.h, world, t.to, d.code), per = perUnit(drops, d.code);
    if (!road?.qty || !Number.isFinite(per)) continue;
    // task 079 (C): its calendar (possibleMembers' solves) only when its hours or spawns are read — the forward model's shares read
    // the actions alone; a training always fits
    const actions = road.qty * per, gate = t.gate;
    let cal: Calendar | undefined;
    const calOf = (): Calendar => (cal ??= calendar(ev, actions, members()));
    out.items.push({ what: `${road.qty} ${itemName(d.code)}`, for: `${t.lane} ${t.L} → ${t.to}${gate ? ` for the ${gate}` : ""} (${itemName(road.code)} ×${road.runs})`, key: `train:${t.lane}`, actions, points: t.points, get hours() { return gate ? Math.max(calOf().hours, 0.01) : t.hours; }, fits: true, get spawns() { return calOf().spawns; }, train: true, ...(gate ? { gate: true } : {}) });
  }
  // task 105 (C): the listed lanes on one drop add up — each to the stage's number on its recipe that takes the drop, the bank's
  // units once, given in the list's order (stage.ts gateRank): "430 Lizard Eye for jewelrycrafting 41 → 50 (Mithril Ring ×272),
  // gearcrafting 48 → 50 covered by the bank"
  for (const d of drops) {
    const per = perUnit(drops, d.code);
    const rs = Number.isFinite(per) ? roads.filter((x) => x.listed).flatMap((t) => { const r = trainRoad(t.lane, t.h, world, t.to, d.code); return r?.need ? [{ t, r }] : []; }) : [];
    if (!rs.length) continue;
    rs.sort((a, b) => gateRank(world, b.t.lane, 1) - gateRank(world, a.t.lane, 1) || (a.t.lane < b.t.lane ? -1 : 1));
    let bank = available(d.code, world, rs[0].t.h.name);
    const parts = rs.map((x) => { const short = Math.max(0, x.r.need - bank); bank = Math.max(0, bank - x.r.need); return { ...x, short }; });
    const qty = parts.reduce((s, x) => s + x.short, 0);
    if (qty < 1) continue;
    const actions = qty * per, lane = (x: (typeof parts)[number]): string => `${x.t.lane} ${x.t.L} → ${x.t.to}`;
    let cal: Calendar | undefined;
    const calOf = (): Calendar => (cal ??= calendar(ev, actions, members()));
    const why = [...parts.filter((x) => x.short > 0).map((x) => `${lane(x)} (${itemName(x.r.code)} ×${x.r.runs})`), ...parts.filter((x) => !x.short).map((x) => `${lane(x)} covered by the bank`)].join(", ");
    const hours = Math.max(...parts.map((x) => x.t.hours));
    out.items.push({ what: `${qty} ${itemName(d.code)}`, for: why, key: `train:${parts.find((x) => x.short > 0)!.t.lane}`, actions, points: Math.max(...parts.map((x) => x.t.points)), hours, fits: true, get spawns() { return calOf().spawns; }, train: true });
  }
  for (const i of out.items) if (i.fits) out.actions = Math.max(out.actions, i.actions);
  // task 079 (C): the score (each fitting item's points ÷ its hours) when it is read
  let score: number | undefined;
  return Object.defineProperty(out, "score", { enumerable: true, get: () => (score ??= out.items.reduce((s, i) => (i.fits ? Math.max(s, i.points / Math.max(0.01, i.hours)) : s), 0)) });
}

// ── who goes to a spawn (settled point 3) ────────────────────────────────────

/** A member with the actions it brings in the `use` seconds of the spawn it works and its set; any other owned character
 *  with why not (the line's words). */
export interface Verdict { name: string; member: boolean; why: string; actions?: number; use?: number; set?: Record<string, string>; perKill?: Record<string, number>; take?: Record<string, number>; /** Task 095 (E2): the trip's fares (in `take` too). */ fare?: number; /** Task 112 (A): a boss's spawn — the party the member fights in (its fight item's), its average level. */ party?: PartyItem & { avg: number }; /** Task 141 (B): the kills its claim on the stock pays (its next trips). */ next?: number }
export interface EventPlan {
  key: string;        // code@created_at, as state/events.ts eventKey
  code: string;
  content: Content;
  at: Place;
  until: number;
  demand: Demand;
  members: Verdict[]; // the members in the order chosen (one already on the trip first)
  others: Verdict[];  // every other owned character, with why not
  line: string;       // the dev log's `plan: event …` line (settled point 6)
}

/** Task 141 (A): what `n` actions at a spawn are worth — each fitting row's points × the share of its whole they bring (a listed
 *  objective's: its objective's total, one of the row's objectives; any other item's whole is what it asks), summed: one action serves
 *  every row at once. */
export const worthOf = (d: Demand, n: number): number =>
  d.items.reduce((s, i) => (i.fits && i.actions > 0 ? s + (i.points * Math.min(n, i.actions)) / (i.whole ?? i.actions) : s), 0);
/** Task 141 (A): where each hero stands — the spawn whose plan holds it (its trip, or an earlier plan of the pass), what it still brings
 *  there (`n` actions, `worth`), whether a boss's party holds it; `to`: the later spawn it leaves for. */
export type Stand = Record<string, { key: string; n: number; worth: number; party?: boolean; to?: string }>;
const createdOf = (key: string): number => Date.parse(key.slice(key.indexOf("@") + 1));
const unitAt = (key: string): string => (eventOf(key.split("@")[0])?.content.type === "resource" ? "gathers" : "kills");
const fw3 = (x: number): string => x.toFixed(3);

const bankMemo = new Map<string, { place: Place; sec: number } | null>();
/** The bank nearest a place by a free route (the island's conditional bank is never taken, as reach.ts bankSec). */
function nearestBank(p: Place): { place: Place; sec: number } | undefined {
  const k = pkey(p);
  let b = bankMemo.get(k);
  if (b === undefined) {
    b = null;
    for (const t of catalog().maps) {
      if (t.interactions?.content?.type !== "bank" || t.access?.type === "conditional") continue;
      const place = { x: t.x, y: t.y, layer: t.layer }, sec = travel(p, place);
      if (sec != null && (!b || sec < b.sec)) b = { place, sec };
    }
    if (bankMemo.size > 5000) bankMemo.clear();
    bankMemo.set(k, b);
  }
  return b ?? undefined;
}
/** The trip's way in: to the nearest bank (the reset), then from it to the tile — by a free route; task 095 (E2), `paid` (the
 *  demand holds a listed objective's item): else by the route a tolled step takes (reach.ts mayOf: both fares inside the gold
 *  budget and what is left of the day's gold), its round trip's toll with it. `why`: no way, as the line says it. */
function wayTo(ch: Character, tile: Place, world: World, paid: boolean): { sec: number; toll?: Toll } | { why: string } {
  // task 095 (E3): a character on the tile's side with that side's bank open (the island's) comes by its free route
  const stay = stayOf(world, ch.name), near = stay && travel(stay.bank, tile);
  if (stay && near != null) return { sec: stay.sec + near };
  const b = nearestBank(placeOf(ch));
  const leg = b && travel(b.place, tile);
  if (b && leg != null) return { sec: waySec(ch) + b.sec + leg }; // task 094 (A): the way back it still walks (reach.ts homed)
  const fare = b && paid ? fareWay(b.place, tile) : undefined;
  if (!b || !fare) return { why: "no free route to the tile" };
  const sec = travel(b.place, tile, mayOf(world, ch.name)), toll = sec != null ? tollOf(tile, world, ch.name) : undefined;
  if (sec != null && toll?.via.length) return { sec: waySec(ch) + b.sec + sec, toll };
  const both = fare.gold + (fareWay(tile, b.place)?.gold ?? 0);
  return { why: `the fare ${gold(both)}: ${travel(b.place, tile, mayOf(unbound(world), ch.name)) != null ? dayLine(world, ch.name) : offOrder(world, "fares") ?? `the gold budget (${gold(available("gold", world, ch.name))}) does not cover it`}` };
}
const gold = (n: number): string => Math.round(n).toLocaleString("en-US");

/** The set a member's trip wears (decide.ts wearOf's slots): the fight solve's, or the gather argmax. */
function setOf(c: Content, ch: Character, world: World): Record<string, string> {
  const set = c.type === "monster" ? fightRec(ch, world, c.code)?.slots : jobGear(ch, poolBank(world, ch.name), { kind: "gather", skill: resourceOf(c.code)?.skill ?? "" });
  return wornAs(ch, set ?? {}, world);
}
/** The world with a member's set out of the others' pool (its step underneath waits: its own reservations stay). Task 023,
 *  settled point 2 (d): the set is booked beside the step underneath's `wear`, never over it (the trip's reset banks the
 *  step's pieces, its way back wears them again) — a code as many times as the more of the two wears it; the take less what
 *  the member holds already (its reset banks its bag and worn stacks first). */
function withSet(world: World, ch: Character, set: Record<string, string>, take?: Record<string, number>): World {
  const name = ch.name, cur = world.current[name];
  const stub = { key: `event@${name}`, target: "event", character: name, as: "fallback", work: { kind: "task" }, units: 0, hours: 0, score: 0, why: "" } as Step;
  const count = (m: Record<string, string>): Map<string, number> => { const n = new Map<string, number>(); for (const c of Object.values(m)) n.set(c, (n.get(c) ?? 0) + 1); return n; };
  const under = count(cur?.wear ?? {}), trip = count(set);
  const wear: Record<string, string> = { ...(cur?.wear ?? {}) };
  for (const [c, n] of trip) for (let i = under.get(c) ?? 0; i < n; i++) wear[`event:${c}:${i}`] = c;
  const held = ownedQtyOf(ch, []);
  const left = take && Object.fromEntries(Object.entries(take).map(([c, q]) => [c, q - (held.get(c) ?? 0)]).filter(([, q]) => (q as number) > 0));
  return { ...world, current: { ...world.current, [name]: { ...(cur ?? stub), wear, ...(left ? { withdraw: { ...(cur?.withdraw ?? {}), ...left } } : {}) } } };
}

const isCons = (c: string): boolean => ["utility", "consumable"].includes(item(c)?.type ?? "");
const stockMemo = new WeakMap<World, Map<string, World>>();
/**
 * Task 023, settled point 2 (c): the World a member's set, kills and take are solved on — the stock its take may draw after
 * its reset: of a potion or a food, what the bank holds less the others' reservations (stock.ts available, the members
 * before it included), plus its own bag and worn stacks (the reset banks them first, then withdraws); its gear, the pool the
 * members before it left (stock.ts poolBank). `own`: a member already on its trip — what it carries (its take while its
 * reset is still to run, else what it holds), no bank: no second take inside a spawn. The World itself when that changes
 * nothing a solve reads (the forward model: no bags, no worn stacks — only a potion all reserved by the others differs).
 * Task 103 (B): `keep` — of the bank's stock, what a listed raid's next window keeps (party.ts aloneKept): the take plans above it.
 */
function stockWorld(w: World, ch: Character, own?: Record<string, number>, keep?: Map<string, number>): World {
  let m = stockMemo.get(w);
  if (!m) stockMemo.set(w, (m = new Map()));
  const fromBank = !own;
  const k = `${ch.name}|${own ? JSON.stringify(own) : ""}|${keep?.size ? JSON.stringify([...keep]) : ""}`;
  const hit = m.get(k);
  if (hit) return hit;
  const held = own ? new Map(Object.entries(own)) : ownedQtyOf(ch, []);
  const stock = (c: string): number => (fromBank ? Math.max(0, available(c, w, ch.name) - (keep?.get(c) ?? 0)) : 0) + (isCons(c) ? (held.get(c) ?? 0) : 0);
  const pool = poolBank(w, ch.name);
  const codes = new Set([...w.bank.map((b) => b.code), ...held.keys()].filter(isCons));
  // the World itself reads the bank's stock (available) for a take and a food, the pool (poolBank keeps a reserved potion)
  // for a potion: it differs with a consumable in the bag or a worn stack, or a pool potion the others reserved whole
  const differs = !fromBank || [...held].some(([c, q]) => isCons(c) && q > 0) || [...codes].some((c) => item(c)?.type === "utility" && pool.some((b) => b.code === c) && !(stock(c) > 0))
    || [...(keep ?? [])].some(([c, q]) => q > 0 && available(c, w, ch.name) > 0);
  let out = w;
  if (differs) {
    const bank = pool.filter((b) => !isCons(b.code));
    for (const c of codes) if (stock(c) > 0) bank.push({ code: c, quantity: stock(c) });
    // the reservations are off the bank already: none left to take off twice (the gold budget keeps the others' off)
    out = { ...w, bank, current: {}, bankGold: Math.max(0, w.bankGold - (reserved(w, ch.name).get("gold") ?? 0)) };
  }
  m.set(k, out);
  return out;
}
/** Task 023, settled point 2 (c): the kills a member's consumables pay for at its forecast's use a kill (useOf), MARGIN kept —
 *  as consumables.ts fightTake caps a fight step's. ∞: it uses none. */
/** Task 048 (A.2): its potions only — short of food a member rests, it still goes (11-29: First's take emptied the trout and
 *  Fifth, admitted at the demon, was "its stacks buy 0 kills"). */
/** What rides in a trip's bag beside its take: its keys and its carried way in. */
const ridesOf = (toll?: Toll): number => Object.values({ ...toll?.keys, ...toll?.carried }).reduce((t, q) => t + q, 0);
const paidKills = (perKill: Record<string, number> | undefined, stock: (c: string) => number): number =>
  Object.entries(perKill ?? {}).filter(([c]) => item(c)?.type === "utility").reduce((k, [c, u]) => Math.min(k, Math.floor(stock(c) / (u * MARGIN) + 1e-9)), Infinity);
/** A member whose stacks pay for fewer kills is none (decide.ts SLIVER: a kill step's sliver, the same 5). */
const SLIVER = 5;

const fmtUntil = (ms: number): string => new Date(ms).toISOString().slice(11, 16);
const f0 = (x: number): string => (!Number.isFinite(x) ? "∞" : String(Math.round(x)));

/**
 * Settled points 1–4: who goes to this live spawn. Every owned character that is on and is not `busy` (the runtime's:
 * "group", "offering" after 22:00 UTC, or another spawn's key — its trip), meets the content's gate (an admitted win from its
 * pool by admitted, the node's skill level; a boss is nobody's), reaches the tile by a free route with EVENT_MIN_SEC of
 * it left after the walk and the bank reset; chosen one at a time, the one that brings the most actions first, each on
 * the pool less the sets of the members already chosen, while the demand left is more than the members so far bring.
 * A character `busy` with this spawn's key is on the trip already: it counts with what is left of the hour; one `busy`
 * with "done:<this key>" came back from it early and is not sent again. `demand` may be passed in (the forward model
 * computes it on its own World).
 */
export function eventMembers(e: ActiveEvent, world: World, busy: Record<string, string> = {}, demand?: Demand, trips: Trips = {}): EventPlan {
  return membersOf(e, world, busy, demand, trips).plan;
}
/** Task 023, settled point 2 (d): a member already on a spawn's trip — the set and the take its trip carries, and whether its
 *  reset is still to run (it has not withdrawn them yet) — the runtime's queue: state/eventorders.ts. */
export type Trips = Record<string, { wear?: Record<string, string>; take?: Record<string, number>; reset?: boolean; /** Task 141 (A): no later spawn
 *  takes it off this trip (its offering queued after 22:00 UTC, a group fight). */ hold?: boolean; /** Task 141 (A): the spawns it left for a
 *  later one — not sent there again. */ left?: string[] }>;
/** eventMembers, and the World with its members' sets and takes booked (eventPlans hands it to the next spawn). */
function membersOf(e: ActiveEvent, world: World, busy: Record<string, string>, demand: Demand | undefined, trips: Trips, stand?: Stand): { plan: EventPlan; world: World } {
  const keep = aloneKept(world, e.map.interactions?.content?.code ?? ""); // task 103 (B): the raid's next window, out of the stage's `alone` potions
  world = homed(world); // task 094 (A): a character behind a fare with the way back in its pocket is judged from its bank (walkTo)
  const key = `${e.code}@${e.created_at}`;
  const ev = eventOf(e.code);
  const cc = e.map.interactions?.content;
  const content: Content = { type: cc?.type === "resource" ? "resource" : "monster", code: cc?.code ?? "" };
  const at: Place = { x: e.map.x, y: e.map.y, layer: e.map.layer ?? "overworld" };
  const until = Date.parse(e.expiration);
  const d = demand ?? (ev ? eventDemand(ev, world) : { items: [], actions: 0, score: 0, expected: 0 });
  const owned = world.characters.filter((ch) => isOn(ch.name, world));
  const members: Verdict[] = [], others: Verdict[] = [];
  const unit = content.type === "monster" ? "kills" : "gathers";
  const head = `event ${e.code} at (${at.x}, ${at.y}) until ${fmtUntil(until)}Z`;
  const what = (i: DemandItem): string => `${i.what} for ${i.for} (${f0(i.actions)} ${unit})`;
  const done = (why: string): { plan: EventPlan; world: World } => {
    for (const ch of owned) others.push({ name: ch.name, member: false, why });
    return { plan: { key, code: e.code, content, at, until, demand: d, members, others, line: `${head} — ${why}` }, world };
  };
  if (!ev || (cc?.type !== "monster" && cc?.type !== "resource")) return done("not a monster or resource event");
  if (!d.items.length) return done("nobody needs it: no open objective kills or gathers its content, no open parent is short of its drops");
  const fit = d.items.filter((i) => i.fits);
  const late = d.items.filter((i) => !i.fits).map((i) => `${what(i)} does not fit (${f0(i.spawns)} spawns needed, ${d.expected.toFixed(1)} expected by the deadline)`);
  if (!fit.length) return done(`does not fit: ${late.join("; ")}`);
  const workers = fit.every((i) => i.train); // task 066 (A): a training's demand alone — no fighter below the cap goes for it
  // task 078 (B): at the cap the fighters are the members — a worker only where no capped fighter that is on is admitted to the
  // monster and reaches its tile (the hunter's rule, decide.ts); task 079 (B): and is free to come — on this trip or on none, in
  // no party's or raid's step, not held by a listed raid open or opening before the spawn ends
  const cap = atlas()?.xpNeeded.length ?? Infinity, capped = (c: Character): boolean => c.level >= cap && roleOf(c.name, world) === "fighter";
  // shortcut: a listed raid read, open or opening before the spawn ends, holds every capped fighter, its plan not asked; upgrade if
  // a raid stands unplayed in its window
  const due = (stageOf(world)?.party?.raids ?? []).map((r) => world.raids?.[r]).find((x) => !!x && (raidOpen(x, world.now) || (x.next > world.now && x.next < until)));
  const raidDue = !!due;
  // task 110 (A.1): the farm's step holds no member here (it takes a spawn's order, farm.md), after a restart as before one
  const inParty = (c: Character): boolean => { const p = world.current[c.name]?.party; return !!p && !p.farm; };
  const free = (c: Character): boolean => { const b = busy[c.name], to = stand?.[c.name]?.to; return (!to || to === key) && (!b || b === key || b.startsWith("again:") || (b.startsWith("done:") && b !== `done:${key}`)) && !inParty(c) && !raidDue; };
  // task 095 (E2): a listed objective's item pays the fare of a spawn behind one (wayTo); its verdict there is the trip's (tripWin) —
  // a listed piece's drop too, of a monster the stage's `alone` names
  const paid = fit.some((i) => i.key.startsWith("ach:") || (i.piece && !!stageOf(world)?.alone?.[content.code]));
  const wins = (c: Character, w: World, toll?: Toll): boolean => (toll ? tripWin(c, w, content.code) : admitted(c, w, content.code, "full"));
  const hunter = content.type === "monster" && owned.some((c) => { const way = wayTo(c, at, world, paid); return capped(c) && free(c) && !("why" in way) && wins(c, world, way.toll); });
  // task 088: at the cap a member of a party's step, or of the listed raid due before the spawn ends (the 50s, the third), stays,
  // and so does a worker on dated work (the raid's kit inside RAID_SOON_H, a spawn's stock)
  const third = thirdOf(world), top = owned.some(capped);
  const holdOf = (c: Character): string | undefined => {
    const s = world.current[c.name];
    if (s?.party && inParty(c)) return `in ${s.party.raid ? "the raid's" : "a party's"} step`;
    if (due && (capped(c) || c.name === third)) return `the raid's member: ${due.code} ${raidOpen(due, world.now) ? "is open" : `opens at ${fmtUntil(due.next)}Z`}`;
    // task 130 (C): a capped member on the raid's dated work (its keys or kit inside RAID_SOON_H) stays unless the hours left to the window
    // less the stay hold DATED_X times what the need still asks: the keys short, their belt's hours (stockHours); a kit's leaf, its step's
    // shortcut: a kit leaf's need is its step in hand, not the leaf's whole short; upgrade if a kit kill ever stays at a spawn it misses
    const r = capped(c) && s?.parent && kitSoon(world, s.parent) ? world.raids?.[s.parent.split(":")[2]] : undefined;
    if (r && s) {
      const kw = keyWants(world).find((k) => s.parent === `offer:kit:${k.raid}:${k.key}`), left = (r.next - world.now) / 3.6e6;
      const need = kw?.monster ? stockHours(world, kw.monster, kw.kills) : s.hours, what = kw ? `keys (${kw.held} of ${kw.want}` : "kit (";
      if (left - (until - world.now) / 3.6e6 < DATED_X * need) return `the ${r.code.replace(/_/g, " ")}'s ${what}${kw ? ", " : ""}the window in ${Math.round(left)} h)`;
    }
    if (roleOf(c.name, world) !== "worker" || !s?.parent) return undefined;
    return s.parent.startsWith("stock:") ? "on a spawn's stock (dated)" : kitSoon(world, s.parent) ? "on the raid's kit (dated)" : undefined;
  };

  let left = d.actions;
  // seconds of the spawn each candidate would work; task 095 (E2): its trip's toll; task 141 (A): `from`, the earlier spawn it stands at
  type Cand0 = { ch: Character; sec: number; toll?: Toll; from?: Stand[string] };
  const rest: Cand0[] = [];
  const after: Cand0[] = []; // task 088: the workers under the hunter, chosen after the fighters
  const HUNTER = "a worker: a fighter at the cap is admitted (the hunter)";
  const onTrip: Character[] = [];
  const boss = content.type === "monster" && monsterOf(content.code)?.type === "boss", cands: { ch: Character; sec: number; toll?: Toll }[] = [];
  // task 108 (E): back from this spawn because its stacks ended ("again:<key>:<trips>") — a candidate again, for SLIVER kills at least;
  // task 110 (A.3): or because a lost fight ended it ("again:<key>:<trips>:loss")
  const again = new Map<string, number>(), afterLoss = new Set<string>();
  for (const ch of owned) {
    const ag = busy[ch.name]?.startsWith(`again:${key}:`) ? /:(\d+)(:loss)?$/.exec(busy[ch.name]!) : null, a = ag ? Number(ag[1]) : 0;
    if (a) again.set(ch.name, a);
    if (ag?.[2]) afterLoss.add(ch.name);
    // task 141 (A): a hero bound for a later spawn is that spawn's; one on an earlier spawn's trip (or in its plan of this pass) is a
    // candidate here (no boss's party: the runner ends it for all without it), taken where it brings more here than there (below)
    const st = stand?.[ch.name];
    if (trips[ch.name]?.left?.includes(key)) { others.push({ name: ch.name, member: false, why: "it left this spawn for a later one" }); continue; }
    if (st?.to && st.to !== key) { others.push({ name: ch.name, member: false, why: st.key === key ? `leaves for ${st.to.split("@")[0]} (worth more there)` : `on the trip to ${st.to.split("@")[0]}` }); continue; }
    const from = !boss && st && !st.party && !trips[ch.name]?.hold && st.key !== key && (busy[ch.name] === st.key || st.to === key) && createdOf(st.key) < createdOf(key) ? st : undefined;
    const b = a || from || ((busy[ch.name]?.startsWith("done:") || busy[ch.name]?.startsWith("again:")) && busy[ch.name] !== `done:${key}`) ? undefined : busy[ch.name]; // done elsewhere: free here
    if (b === `done:${key}`) { others.push({ name: ch.name, member: false, why: "its trip to this spawn ended early" }); continue; }
    if (b === key) { onTrip.push(ch); continue; }
    if (b === "group") { others.push({ name: ch.name, member: false, why: "in a group fight" }); continue; }
    if (b === "offering") { others.push({ name: ch.name, member: false, why: "its offering first (after 22:00 UTC)" }); continue; }
    if (b) { others.push({ name: ch.name, member: false, why: `on the trip to ${b.split("@")[0]}` }); continue; }
    const hold = top ? holdOf(ch) : undefined;
    if (hold) { others.push({ name: ch.name, member: false, why: hold }); continue; }
    if (workers && roleOf(ch.name, world) === "fighter" && !capped(ch)) { others.push({ name: ch.name, member: false, why: "a fighter: the demand is a training's" }); continue; }
    // task 112 (A): a boss's spawn is its party's (bossParty, below)
    if (boss) { const way = wayTo(ch, at, world, paid); if ("why" in way) others.push({ name: ch.name, member: false, why: way.why }); else cands.push({ ch, sec: way.sec, ...(way.toll ? { toll: way.toll } : {}) }); continue; }
    if (content.type === "monster" && monsterOf(content.code)?.type === "raid_boss") { others.push({ name: ch.name, member: false, why: "a boss: group work" }); continue; }
    if (content.type === "resource") {
      const r = resourceOf(content.code)!, lv = levelOf(ch, r.skill as Lane);
      if (lv < r.level) { others.push({ name: ch.name, member: false, why: `gate: ${r.skill} ${lv} < ${r.level}` }); continue; }
    }
    const way = wayTo(ch, at, world, paid);
    if ("why" in way) { others.push({ name: ch.name, member: false, why: way.why }); continue; }
    const sec = (until - world.now) / 1000 - way.sec - STEP_BANK_SEC;
    if (sec < EVENT_MIN_SEC) { others.push({ name: ch.name, member: false, why: `too far: ${Math.max(0, Math.floor(sec / 60))} min would be left` }); continue; }
    (hunter && roleOf(ch.name, world) === "worker" ? after : rest).push({ ch, sec, ...(way.toll ? { toll: way.toll } : {}), ...(from ? { from } : {}) });
  }
  if (boss) {
    // task 110 (A.3): a member back from its trip after a loss sails once more — its line says so
    const nth = (n: string): string => (again.has(n) ? `its ${["second", "third"][again.get(n)! - 1] ?? `trip ${again.get(n)! + 1}`}${again.get(n)! > 2 ? "" : " trip"}${afterLoss.has(n) ? " (after a loss)" : ""}: ` : "");
    const r = bossParty(world, key, content.code, at, until, d, cands, onTrip, others, nth);
    const line = `${head} — demand: ${fit.map(what).join("; ")}${late.length ? `; ${late.join("; ")}` : ""} → ${f0(d.actions)} ${unit}; ${r.head}members: ${r.members.map((m) => `${m.name} (${m.why})`).join(", ") || "none"}${others.length ? `; not: ${others.map((o) => `${o.name} — ${o.why}`).join(", ")}` : ""}`;
    return { plan: { key, code: e.code, content, at, until, demand: d, members: r.members, others, line }, world: r.world };
  }
  let w = world;
  const capOn = !!(world.config.tolls ?? 1);
  // task 141 (B): a member's whole time is a claim on the stock — the potions of the kills its spawn's time holds past its take (its next
  // trips); a member dearer a kill (more potions a kill) takes only what the claims of the cheaper ones leave
  const claims: { name: string; per: number; pots: Record<string, number> }[] = [];
  const perOfKill = (pk?: Record<string, number>): number => Object.entries(pk ?? {}).reduce((t, [c, u]) => t + (item(c)?.type === "utility" ? u : 0), 0);
  // `held`: what of a potion the stock still holds for it (the claims of the cheaper members and its own take off); `kills`: what the
  // claim pays; `book`: false — read, not claimed
  const claim = (name: string, pk: Record<string, number>, kills: number, held: (c: string) => number, book = true): { pots: Record<string, number>; kills: number } => {
    const pots: Record<string, number> = Object.fromEntries(Object.entries(takeOf(pk, kills) ?? {}).filter(([c]) => item(c)?.type === "utility").map(([c, q]) => [c, Math.min(q, Math.floor(Math.max(0, held(c)) + 1e-9))]).filter(([, q]) => (q as number) > 0));
    if (book && Object.keys(pots).length) claims.push({ name, per: perOfKill(pk), pots });
    const paid = Object.entries(pk).filter(([c, u]) => item(c)?.type === "utility" && u > 0).reduce((k, [c, u]) => Math.min(k, (pots[c] ?? 0) / (u * MARGIN)), Infinity);
    return { pots, kills: Number.isFinite(paid) ? Math.min(Math.max(0, kills), paid) : 0 };
  };
  /** The World less the claims of the members no dearer a kill than `per`. */
  const less = (wb: World, per = Infinity): World => {
    const off = new Map<string, number>();
    for (const c of claims) if (c.per <= per + 1e-9) for (const [k, q] of Object.entries(c.pots)) off.set(k, (off.get(k) ?? 0) + q);
    return off.size ? { ...wb, bank: wb.bank.map((b) => ({ ...b, quantity: b.quantity - (off.get(b.code) ?? 0) })).filter((b) => b.quantity > 0) } : wb;
  };
  const named = (p: Record<string, number>): string => Object.entries(p).map(([c, q]) => `${q} ${itemName(c)}`).join(" and ");
  // task 023, settled point 2 (d): a member already on the trip holds its set and its take, or takes them at its reset — none
  // of it is anyone else's (the 06:00 UTC trip of 11-22: Third's reset had not withdrawn the one Tromatising Mask by the next
  // poll, which booked it for Second as well)
  for (const ch of onTrip) w = withSet(w, ch, trips[ch.name]?.wear ?? {}, trips[ch.name]?.reset ? trips[ch.name]?.take : undefined);
  const rows = onTrip.map((ch) => {
    // (c): what it carries pays for its kills — its take while its reset is still to run, else what it holds; no second take
    const t = trips[ch.name];
    const own: Record<string, number> = t?.reset ? { ...t.take } : Object.fromEntries([...ownedQtyOf(ch, [])].filter(([c]) => isCons(c)));
    const use = Math.max(0, (until - world.now) / 1000);
    const wm = content.type === "monster" ? stockWorld(w, ch, own) : w;
    const sec = contentSec(content, ch, wm, ch.level, !Number.isFinite(bankSec(at))); // task 095 (E2): behind a fare, the trip's verdict
    const time = Number.isFinite(sec) ? use / sec : 0;
    // task 025: the use of the very set its trip wears (with its potions), where the trip names one — a fresh solve may drift
    const tripSet = t?.wear ? [...new Set([...Object.values(t.wear), ...Object.keys(own).filter((c) => item(c)?.type === "utility")])] : undefined;
    const foodCode = Object.keys(own).find((c) => item(c)?.type === "consumable");
    const perKill = content.type !== "monster" ? undefined : tripSet ? useOfSet(wm, ch, content.code, tripSet, foodCode) : useOf(wm, ch, content.code);
    const paid = capOn && content.type === "monster" ? paidKills(perKill, (c) => own[c] ?? 0) : Infinity;
    return { ch, sec, time, perKill, paid, n: Math.min(time, paid), kept: { pots: {}, kills: 0 } as ReturnType<typeof claim> };
  });
  // task 141 (B): the rest of each one's time — its next trips' potions — a claim on the stock, the fewest potions a kill first, never
  // past what the demand still asks
  // shortcut: behind a fare one more trip at most (its kills before a loss, sailed once more after one); upgrade if a fare trip ends dry often
  let open = d.actions - rows.reduce((t, r) => t + r.n, 0);
  const behind = !Number.isFinite(bankSec(at));
  for (const r of [...rows].sort((a, b) => perOfKill(a.perKill) - perOfKill(b.perKill))) {
    const k = Math.min(r.time - r.n, open, behind ? r.n : Infinity);
    if (r.paid < r.time && r.perKill && k > 0) { r.kept = claim(r.ch.name, r.perKill, k, (c) => available(c, less(w), r.ch.name) - (keep.get(c) ?? 0)); open -= k; }
  }
  for (const { ch, sec, time, paid, n, kept } of rows) {
    members.push({ name: ch.name, member: true, why: `on the trip, ≈${f0(n)} ${unit} left${paid < time ? ` (its stacks buy ${f0(paid)}${Object.keys(kept.pots).length ? `; the bank keeps ${named(kept.pots)} for its next trips` : ""})` : ""}`, actions: n, use: Number.isFinite(sec) ? n * sec : 0, ...(kept.kills > 0 ? { next: kept.kills } : {}) });
    left -= n;
  }
  // one at a time: the most actions first — task 023 (c): the actions its stacks pay for — on the pool the members before it left
  type Pick = { i: number; n: number; s: number; time: number; paid: number; wm: World; perKill?: Record<string, number>; cap: (c: string) => number };
  const gate = new Map<string, string>();
  const sliver = world.config.sliver ?? SLIVER;
  // task 014, settled point 7: the trip's reset takes what the hour drinks and eats (its set's potions, its pool's food)
  // task 017, settled point 13: what the trip plans is what the bank holds for it — the stock this member may take (the
  // others' running steps and the members before it off), a potion one stack, the food in the bag's room (foodsTake; task 129); the
  // full moon trip of 01:12 UTC on 11-21 planned 100 + 100 potions and 72 trout of a bank that held 54, 0 and 9
  // task 023 (c): its kills are what the spawn's time gives and its take pays for, the lesser (consumables.ts fightTake)
  const onOf = (x: Cand0, i: number, wm: World): Pick | undefined => {
    const s = contentSec(content, x.ch, wm, x.ch.level, !!x.toll);
    if (!Number.isFinite(s)) return undefined;
    const perKill = content.type === "monster" ? useOf(wm, x.ch, content.code) : undefined;
    // task 136 (B): a potion past a slot's stack too — a stack worn, the rest in the bag beside what rides and the drops (foodRoom)
    const cap = (c: string): number => Math.floor(Math.min(available(c, wm, x.ch.name), item(c)?.type === "utility" ? Infinity : x.ch.inventory_max_items / 2) + 1e-9);
    // its food a kill beside them, as much as the stock holds (short of food it still goes and rests: task 048)
    const use = Object.entries(perKill ?? {}), rides = ridesOf(x.toll), held = capOn ? paidKills(perKill, cap) : Infinity;
    const bf = content.type === "monster" ? bagFood(wm, x.ch, content.code) : { perWin: 0, held: 0 }, eats = (k: number): number => Math.min(bf.perWin * k * MARGIN, bf.held);
    const time = x.sec / s, paid = !capOn ? Infinity : bagKills(Math.min(held, paidKills(perKill, () => STACK)), held, (k) => overStack(use, k) + eats(k) <= foodRoom(x.ch.inventory_max_items, content.code, k, rides));
    // task 095 (E2): behind a fare a lost fight ends the trip (tripWin) — the kills before the first loss, in expectation
    const pw = x.toll && content.type === "monster" ? fightRec(x.ch, wm, content.code)?.p ?? 1 : 1, most = Math.min(time, paid);
    return { i, n: pw < 1 ? Math.min(most, (pw * (1 - pw ** most)) / (1 - pw)) : most, s, time, paid, wm, perKill, cap };
  };
  // task 110 (B): a capped fighter's first trip whose stacks end its kills before the spawn's time — its second is counted before a worker
  const firsts: { x: Cand0; b: Pick; take: Record<string, number> }[] = [];
  let seconds = 0, afterF = false;
  for (const pool of [rest, after]) {
    if (pool === after && after.length) {
      // task 110 (B): the fighters' second trips first (events' `again:`: on the bank its first take left, in the time after it;
      // shortcut: the walk home between the trips is not counted, as the forward model's; a fighter already on its trip gets none)
      for (const f of firsts) {
        const took = f.take, w1: World = { ...w, bank: w.bank.map((b) => ({ ...b, quantity: b.quantity - (took[b.code] ?? 0) })).filter((b) => b.quantity > 0) };
        const p2 = onOf({ ...f.x, sec: f.x.sec - f.b.n * f.b.s }, 0, content.type === "monster" ? stockWorld(w1, f.x.ch, undefined, keep) : w1);
        if (!p2 || p2.paid < sliver || p2.n < sliver || left <= 1e-9) continue;
        // task 141 (B): its potions are its claim's, kept at its pick
        left -= p2.n;
        seconds += p2.n;
      }
      // task 088: the workers under the hunter come where all the fighters leave is a training's or a listed piece's drop, while it
      // exceeds what the members bring; task 110 (B): or a listed objective's item (the island's kills, the emperor's shards)
      const brought = d.actions - left, open = fit.filter((i) => i.actions > brought + 1e-9);
      const held = !open.length && seconds ? `not needed: the fighters bring the demand, their second trips counted (≈${f0(seconds)} ${unit})` : HUNTER;
      if (!open.length || !open.every((i) => i.train || i.piece || i.key.startsWith("ach:"))) { for (const x of after.splice(0)) others.push({ name: x.ch.name, member: false, why: held }); break; }
      left = Math.max(...open.map((i) => i.actions)) - brought;
      afterF = true;
    }
    while (pool.length && left > 1e-9) {
      let best: Pick | undefined;
      const wl = less(w);
      pool.forEach((x, i) => {
        // (c): the set, its kills and its take from one stock — what the take may draw after the reset; task 141 (B): less the claims
        // of the members no dearer a kill (its own a kill read on them all first)
        const sw = (wb: World): World => (content.type === "monster" ? stockWorld(wb, x.ch, undefined, keep) : wb);
        const wm0 = sw(wl);
        const on = (wm: World): Pick | undefined => onOf(x, i, wm);
        // task 095 (E2): the fare inside the gold budget the members before it left
        if (x.toll && available("gold", w, x.ch.name) < x.toll.gold) return void gate.set(x.ch.name, `the fare ${gold(x.toll.gold)}: ${travel(placeOf(x.ch), at, mayOf(unbound(w), x.ch.name)) != null ? dayLine(w, x.ch.name) : offOrder(w, "fares") ?? `the gold budget (${gold(available("gold", w, x.ch.name))}) does not cover it`} after the members before it`);
        let p = on(wm0);
        // task 141 (B): no win on the stock less every claim — read its own potions a kill on the whole, then the claims no dearer
        if (!p && claims.length) { const q = on(sw(w)); p = q && on(sw(less(w, perOfKill(q.perKill)))); }
        // task 103 (B): where the raid's next window keeps the stage's `alone` potions, the line says so
        const kept = [...keep].filter(([c, q]) => q > 0 && available(c, w, x.ch.name) > 0).map(([c, q]) => `${itemName(c)}: ${Math.floor(available(c, w, x.ch.name))} held, the raid's next window keeps ${q}`);
        if (!p) return void gate.set(x.ch.name, `${members.length ? "gate: no admitted win on the pool the members before it left" : "gate: no admitted win"}${kept.length ? ` above the raid's window (${kept.join("; ")})` : ""}`);
        gate.delete(x.ch.name);
        const per = perOfKill(p.perKill);
        if (claims.some((c) => c.per > per + 1e-9)) p = on(sw(less(w, per))) ?? p;
        // task 079 (A): a potion whose stack (or stock) ends its kills before the spawn's time is left out where the set still wins
        // without it and kills more — the spawn's count is the stock's, not a stack's
        for (let q = p; q.paid < q.time;) {
          const c = Object.entries(q.perKill ?? {}).filter(([k]) => item(k)?.type === "utility").sort(([a, u], [b, v]) => q.cap(a) / u - q.cap(b) / v)[0]?.[0];
          const r = c ? on({ ...q.wm, bank: q.wm.bank.filter((b) => b.code !== c) }) : undefined;
          if (!r || (r.perKill?.[c!] ?? 0) > 0) break; // not admitted without it, or it is its own (worn): it stays
          if (r.n > p.n + 1e-9) p = r;
          q = r;
        }
        // task 141 (B): where its stock ends either one's kills before the spawn's time, the fewest potions a kill first
        const bound = (q: Pick): boolean => capOn && q.paid < q.time && perOfKill(q.perKill) > 0, pp = perOfKill(p.perKill), pb = best ? perOfKill(best.perKill) : 0;
        if (!best || (best && (bound(p) || bound(best)) && Math.abs(pp - pb) > 1e-9 ? pp < pb : p.n > best.n + 1e-9 || (Math.abs(p.n - best.n) <= 1e-9 && x.ch.name < pool[best.i].ch.name))) best = p;
      });
      if (!best) break;
      const b = best as Pick;
      const x = pool.splice(b.i, 1)[0];
      const trip = again.get(x.ch.name), nth = trip ? `its ${["second", "third"][trip - 1] ?? `trip ${trip + 1}`}${trip > 2 ? "" : " trip"}${afterLoss.has(x.ch.name) ? " (after a loss)" : ""}` : "";
      // task 141 (B): the claims before it, named where they leave it under the sliver
      const before = [...new Set(claims.filter((c) => c.per <= perOfKill(b.perKill) + 1e-9).map((c) => c.name))];
      if (b.paid < sliver) { others.push({ name: x.ch.name, member: false, why: `${trip ? `${nth}: ` : ""}its stacks buy ${f0(b.paid)} ${unit}${before.length ? ` (the stock after the whole time of ${before.join(" and ")}: fewer potions a kill)` : ""}` }); continue; }
      if (trip && b.n < sliver) { others.push({ name: x.ch.name, member: false, why: `${nth}: ≈${f0(b.n)} ${unit} in the spawn's time` }); continue; }
      const want = takeOf(b.perKill, b.n);
      const take0 = want && capOn ? Object.fromEntries(Object.entries(want).map(([c, q]) => [c, Math.min(q, b.cap(c))]).filter(([, q]) => (q as number) > 0)) : want;
      // task 141 (B): the rest of its time — its next trips' potions — a claim on the stock before any member dearer a kill
      const next = (book: boolean): ReturnType<typeof claim> => (capOn && content.type === "monster" && b.paid < b.time && b.perKill ? claim(x.ch.name, b.perKill, Math.min(b.time - b.n, left - b.n, x.toll ? b.n : Infinity), (c) => b.cap(c) - (take0?.[c] ?? 0), book) : { pots: {}, kills: 0 });
      // task 141 (A): off another spawn's trip only where what it brings here (its whole time) is worth more than what it still brings there
      const here = x.from ? worthOf(d, b.n + next(false).kills) : 0, was = x.from?.key.split("@")[0], there = x.from ? `≈${f0(x.from.n)} ${unitAt(x.from.key)} worth ${fw3(x.from.worth)}` : "";
      if (x.from && !(here > x.from.worth + 1e-9)) { others.push({ name: x.ch.name, member: false, why: `on the trip to ${was} (worth more there: ${there}; here ≈${f0(b.n)} ${unit} worth ${fw3(here)})` }); continue; }
      const set = setOf(content, x.ch, b.wm);
      // task 087 (B): its food from every food the stock holds that a fight's loss covers, the best heal first; task 129 (B): in the bag's
      // room after its keys and carried way in and the drops of its kills; task 090 (B): foodsTake's alone (a worker's capped at the
      // stock over the fighters' day: none under it)
      // task 136 (B): and its potions past a stack
      const rides = ridesOf(x.toll) + Object.entries(take0 ?? {}).reduce((t, [c, q]) => t + (item(c)?.type === "utility" ? Math.max(0, (q as number) - STACK) : 0), 0);
      const fed = content.type === "monster" && capOn, foods = fed ? foodsTake(b.wm, x.ch, content.code, b.n, rides) : {};
      const pots = take0 && Object.fromEntries(Object.entries(take0).filter(([c]) => !(fed && item(c)?.type === "consumable")));
      const take1 = fed ? { ...pots, ...foods } : take0;
      // task 095 (E2): the trip withdraws its toll and carries it (the reset takes the fares, tripOf's fight item keeps them)
      const fares = x.toll ? { ...(x.toll.gold ? { gold: x.toll.gold } : {}), ...x.toll.keys, ...x.toll.carried } : undefined;
      const take = fares ? { ...take1, ...fares } : take1;
      const use = b.n * b.s;
      const kept = next(true);
      const capped = b.paid < b.time ? ` (its stacks buy ${f0(b.paid)}; the spawn's time ${f0(b.time)}${Object.keys(kept.pots).length ? `; the bank keeps ${named(kept.pots)} for its next trips` : ""})` : "";
      const word = aloneOf(world, content.code); // task 103 (A): a potion the stage's `alone` frees for this monster is named so
      const carried = take1 && Object.keys(take1).length ? ` with ${Object.entries(take1).map(([c, q]) => `${q} ${itemName(c)}${word.includes(c) ? ` (the stage's word for the ${monsterOf(content.code)?.name ?? content.code})` : ""}`).join(" and ")}` : "";
      // task 110 (B): a worker under the hunter says it comes after the fighters (their second trips counted)
      const afterWhy = afterF ? `after the fighters${seconds ? ` (their second trips ≈${f0(seconds)} ${unit})` : ""}: ` : "";
      members.push({ name: x.ch.name, member: true, why: `${afterWhy}${x.from ? `leaves ${was} (there ${there}, here worth ${fw3(here)}): ` : ""}${trip ? `${nth}: ` : ""}≈${f0(b.n)} ${unit} in ${Math.round(use / 60)} min${carried}${capped}${x.toll?.gold ? `; the fare ${gold(x.toll.gold)}` : ""}`, actions: b.n, use, set, perKill: b.perKill, take, ...(x.toll?.gold ? { fare: x.toll.gold } : {}), ...(kept.kills > 0 ? { next: kept.kills } : {}) });
      left -= b.n;
      w = withSet(w, x.ch, set, take);
      if (pool === rest && !trip && b.paid < b.time) firsts.push({ x, b, take: take ?? {} });
    }
  }
  for (const x of [...rest, ...after]) others.push({ name: x.ch.name, member: false, why: gate.get(x.ch.name) ?? "not needed: the members bring the demand" });
  const line = `${head} — demand: ${fit.map(what).join("; ")}${late.length ? `; ${late.join("; ")}` : ""} → ${f0(d.actions)} ${unit}; members: ${members.map((m) => `${m.name} (${m.why})`).join(", ") || "none"}${others.length ? `; not: ${others.map((o) => `${o.name} — ${o.why}`).join(", ")}` : ""}`;
  return { plan: { key, code: e.code, content, at, until, demand: d, members, others, line }, world: less(w) };
}

type Cand = { ch: Character; sec: number; toll?: Toll };
/**
 * Task 112 (A): a boss's spawn that a listed objective asks (its kill, a drop of it; a listed piece's leaf) — the party at its tile as
 * an event's order. Its members: the fighters free to come and one third of the stage's (`party.third`, the raid's third), the one
 * reached without a fare first (Fourth on the island), in what they hold (eventParty: admitted at the floor, nothing bought). Inside
 * the spawn's time: the slowest member's way (the sails; each fare inside the day's gold, the members before it counted), the
 * reset's bank moves and one win's seconds. Its wins: the demand left, what the time leaves and what the potions pay (a boss's
 * party's rule: the stock its wearers share, a listed raid's window kept, a stack a wearer). A party already on its trip is left as
 * it is. Each member's share is a party step's (party.ts partyChoice): its set, its potions over the wins, the food its loss
 * covers and its fare; its fight item carries the party (`party`).
 */
function bossParty(world: World, key: string, boss: string, at: Place, until: number, d: Demand, cands: Cand[], onTrip: Character[], others: Verdict[], nth: (n: string) => string = () => ""): { members: Verdict[]; world: World; head: string } {
  const asks = d.items.filter((i) => i.fits && (i.key.startsWith("ach:") || i.piece));
  const none = (why: (x: Cand) => string): { members: Verdict[]; world: World; head: string } => { for (const x of cands) others.push({ name: x.ch.name, member: false, why: why(x) }); return { members: [], world, head: "" }; };
  if (!asks.length) return none(() => "a boss: group work");
  if (onTrip.length) return { ...none(() => "not needed: the party is on its trip"), members: onTrip.map((ch) => ({ name: ch.name, member: true, why: "on the party's trip" })) };
  const of = (n: string): Cand => cands.find((x) => x.ch.name === n)!;
  // a third reached without a fare first (on the boss's side: Fourth on the island), then the nearest
  const thirds = partyThirds(world).filter((n) => cands.some((x) => x.ch.name === n)).sort((a, b) => +!!of(a).toll - +!!of(b).toll || of(a).sec - of(b).sec);
  const out = new Map<string, string>(); // a member its fare keeps out, why
  for (;;) {
    const pool = cands.filter((x) => !out.has(x.ch.name)).map((x) => x.ch);
    const plan = eventParty(world, boss, pool, thirds.filter((n) => !out.has(n)));
    if (!plan) return none((x) => out.get(x.ch.name) ?? `a boss: no party of ${pool.map((c) => c.name).join(", ") || "nobody"} passes the floor in what it holds`);
    const xs = plan.members.map((x) => of(x.name)), names = plan.members.map((x) => x.name), not = (x: Cand): string => out.get(x.ch.name) ?? `not in the party (${names.join(", ")})`;
    const cycle = partyCycle(world, plan), left = (until - world.now) / 1000 - Math.max(...xs.map((x) => x.sec)) - STEP_BANK_SEC;
    if (left < cycle) return none((x) => (names.includes(x.ch.name) ? `too far: ${Math.max(0, Math.floor(left / 60))} min would be left, a win takes ${Math.ceil(cycle / 60)}` : not(x)));
    // its wins: the demand left, the time, and what the potions pay (the stock its wearers share, a raid's window kept, a stack each)
    const kept = raidKept(world), drunk = (c: string): number => plan.members.reduce((t, x) => t + (x.use[c] ?? 0), 0);
    const pool0 = (c: string, n: string): number => Math.max(0, available(c, world, n) - (kept.get(c) ?? 0));
    let kills = Math.min(Math.ceil(Math.max(...asks.map((i) => i.actions)) - 1e-9), Math.floor(left / cycle));
    for (const x of plan.members) for (const [c, u] of Object.entries(x.use)) if (u > 0) kills = Math.min(kills, Math.floor(pool0(c, x.name) / (drunk(c) * MARGIN)), Math.floor(STACK / (u * MARGIN)));
    if (kills < 1) {
      const dry = [...new Set(plan.members.flatMap((x) => Object.keys(x.use).filter((c) => x.use[c] > 0)))].map((c) => `${gold(pool0(c, names[0]))} ${itemName(c)} held, a win drinks ${drunk(c).toFixed(1)}`);
      return none((x) => (names.includes(x.ch.name) ? `the party's potions pay no win: ${dry.join(", ")}` : not(x)));
    }
    const avg = Math.floor(plan.members.reduce((t, x) => t + x.level, 0) / plan.members.length);
    // task 139 (B): each member's potions a fight in the plan (the runner's top-up line)
    const party: PartyItem & { avg: number } = { key: `event:${key}`, leader: names[0], members: names, p: plan.p, turns: plan.turns, avg, use: Object.fromEntries(plan.members.map((x) => [x.name, Object.fromEntries(Object.entries(x.use).filter(([, u]) => u > 0).map(([c, u]) => [c, Math.round(u * 100) / 100]))])) };
    let w = world;
    const members: Verdict[] = [];
    for (const [i, x] of plan.members.entries()) {
      const c = xs[i].ch, toll = xs[i].toll, f = memberFood(w, c.name, x.lost); // task 139 (B): a member struck now and then holds food too
      // the sails: its fare inside the day's gold the members before it left
      if (toll?.gold && available("gold", w, c.name) < toll.gold) { out.set(c.name, `the fare ${gold(toll.gold)}: ${travel(placeOf(c), at, mayOf(unbound(w), c.name)) != null ? dayLine(w, c.name) : offOrder(w, "fares") ?? `the gold budget (${gold(available("gold", w, c.name))}) does not cover it`} after the members before it`); break; }
      const potions = Object.fromEntries(Object.entries(x.use).filter(([, u]) => u > 0).map(([code, u]) => [code, Math.min(STACK, Math.max(0, Math.floor(available(code, w, c.name) - (kept.get(code) ?? 0))), Math.ceil(u * kills * MARGIN))]));
      const food = f && x.lost > 0 ? Math.min(kills * Math.ceil(x.lost / f.hp - 1e-9), Math.floor(bagIn(c, x.slots) / 2), Math.floor(available(f.code, w, c.name))) : 0; // task 139 (B): a meal's whole units
      const wear = memberWear(c, x.slots, w);
      const take = withToll({ ...potions, ...(food > 0 ? { [f!.code]: food } : {}) }, toll, wear) ?? {};
      const carried = Object.entries(take).filter(([code]) => code !== "gold" && !toll?.keys[code] && !toll?.carried[code]).map(([code, q]) => `${q} ${itemName(code)}`);
      const role = nth(c.name) + (i === 0 ? `leads: ≈${kills} win${kills === 1 ? "" : "s"} in ${Math.round((kills * cycle) / 60)} min` : partyThirds(world).includes(c.name) ? `the third${toll ? "" : ", no fare"}` : "a fighter");
      members.push({ name: c.name, member: true, why: `${role}${carried.length ? `, with ${carried.join(" and ")}` : ""}${toll?.gold ? `; the fare ${gold(toll.gold)}` : ""}`, actions: kills, use: kills * cycle, set: wear, perKill: Object.fromEntries(Object.entries(x.use).filter(([, u]) => u > 0)), take, ...(toll?.gold ? { fare: toll.gold } : {}), party });
      w = withSet(w, c, wear, take);
    }
    if (members.length < plan.members.length) continue; // a fare short: the party again without that member
    for (const x of cands) if (!names.includes(x.ch.name)) others.push({ name: x.ch.name, member: false, why: not(x) });
    const floor = world.config.risk.minWin;
    return { members, world: w, head: `the party: ${names.join(", ")} — ${Math.round(plan.p * 1000) / 10}% (the floor ${Math.round(floor * 100)}%), a win ${Math.round(cycle)} s; ${potsWhy(world, plan)}; ` };
  }
}

/** Task 048 (A.4): who would go to the event's spawn — its live spawn, else one assumed live now (sharesOf's) — by the rule of
 *  settled point 3, and whether it is up (the Stage card's "event: Portal (Demon), not up; would go: …"). */
export function wouldGo(ev: GameEvent, world: World): { up: boolean; who: string[] } {
  const live = world.events.find((e) => e.code === ev.code);
  const e = live ?? spawnOf(ev, world.now);
  if (!e) return { up: false, who: [] };
  return { up: !!live, who: eventMembers(e, live ? world : { ...world, events: [...world.events, e] }).members.map((m) => m.name) };
}

const onlyMemo = new WeakMap<World, Map<string, string>>();
/** Who is the only one that can go to a live spawn a listed objective or a listed piece asks — without that hero it has no member:
 *  name → "the Magic Apparition's only member until 15:37Z". The farm and a party's step leave it there (party.ts); a listed raid
 *  does not ask. Whatever step runs now: one on dated work (a spawn's stock) goes there after it, not to the farm. A spawn to come holds nobody: the game gives no time for one, and its order takes a member of the farm.
 *  shortcut: a member whose trip there ended early (two losses) stays held to the spawn's end, an hour at most; upgrade if it costs a farm. */
export function onlyMembers(world: World): Map<string, string> {
  let out = onlyMemo.get(world);
  if (out) return out;
  onlyMemo.set(world, (out = new Map()));
  const idle: World = { ...world, current: {} };
  for (const e of world.events) {
    const ev = eventOf(e.code), key = `${e.code}@${e.created_at}`;
    if (!ev || !["monster", "resource"].includes(e.map.interactions?.content?.type ?? "") || !(Date.parse(e.expiration) > world.now)) continue;
    const d = eventDemand(ev, world);
    if (!d.items.some((i) => i.fits && (i.key.startsWith("ach:") || i.piece))) continue;
    const m = eventMembers(e, idle, {}, d).members;
    if (m.length === 1 && !eventMembers(e, idle, { [m[0].name]: `done:${key}` }, d).members.length) out.set(m[0].name, `the ${ev.name}'s only member until ${fmtUntil(Date.parse(e.expiration))}Z`);
  }
  return out;
}

/** Settled point 3, two spawns at once: the demand with the better score takes its members first. Task 141 (A): then a later spawn
 *  takes a hero off an earlier one's trip (or plan) where it brings more there (membersOf's `stand`); the spawn it leaves is planned
 *  again without it. */
export function eventPlans(events: ActiveEvent[], world: World, busy: Record<string, string> = {}, trips: Trips = {}): EventPlan[] {
  const field = events.filter((e) => ["monster", "resource"].includes(e.map.interactions?.content?.type ?? "") && Date.parse(e.expiration) > world.now);
  const scored = field.map((e) => { const ev = eventOf(e.code); return { e, d: ev ? eventDemand(ev, world) : undefined }; })
    .sort((a, b) => (b.d?.score ?? 0) - (a.d?.score ?? 0) || (a.e.code < b.e.code ? -1 : a.e.code > b.e.code ? 1 : 0));
  const pass = (stand?: Stand): { out: EventPlan[]; moved: [string, string][] } => {
    const taken = { ...busy }, out: EventPlan[] = [], moved: [string, string][] = [];
    let w = world; // task 023, settled point 2 (d): the next spawn's members plan on what this one's left
    for (const { e, d } of scored) {
      const r = membersOf(e, w, taken, d, trips, stand);
      w = r.world;
      for (const m of r.plan.members) {
        if (out.some((p) => p.key === taken[m.name] && p.members.some((x) => x.name === m.name))) moved.push([m.name, r.plan.key]); // off an earlier plan of the pass
        taken[m.name] = r.plan.key;
      }
      out.push(r.plan);
    }
    return { out, moved };
  };
  let r = pass();
  const stand: Stand = {};
  // what it still brings where it stands: its whole time there, its next trips' claim too
  for (const p of r.out) for (const m of p.members) { const n = (m.actions ?? 0) + (m.next ?? 0); stand[m.name] = { key: p.key, n, worth: worthOf(p.demand, n), ...(m.party ? { party: true } : {}) }; }
  // only where a later spawn that needs something stands beside an earlier one holding a member
  if (!r.out.some((p) => p.demand.items.some((i) => i.fits) && Object.values(stand).some((s) => createdOf(s.key) < createdOf(p.key)))) return r.out;
  for (let i = 0; i < field.length + 3; i++) {
    r = pass(stand);
    const moved = r.moved.filter(([n, k]) => stand[n].to !== k);
    if (!moved.length) break;
    for (const [n, k] of moved) stand[n] = { ...stand[n], to: k };
  }
  return r.out;
}

/** Settled point 5: a member's trip — a bank reset into the set for the work, the work until the tile disappears (times
 *  0: the missing map target skips it), everything banked: `back`, the step underneath's own bank reset (it banks the
 *  drops too and puts the step's set back on — a craft item has no gear self-heal and resumed in the trip's set, the
 *  event-fleet-monster scenario), else deposit-all. */
export function tripOf(c: Content, back?: QueueItemInput, take?: Record<string, number>, wear?: Record<string, string>, party?: PartyItem, wins = 0): QueueItemInput[] {
  const end: QueueItemInput = back ?? { kind: "deposit-all" };
  // task 017, settled point 13: the member's planned set is the trip's (`wear`, the executor's own solve only as a fallback)
  const w = wear && Object.keys(wear).length ? { wear } : {};
  // task 112 (A): a boss's spawn — the party's fight item, its wins (each counted on every member's: state/queue.ts runParty)
  const pi = party ? { party: { key: party.key, leader: party.leader, members: party.members, p: party.p, turns: party.turns } } : {};
  if (c.type === "monster") return [{ kind: "gear", job: { kind: "fight", monster: c.code }, reset: true, ...w }, { kind: "fight", monster: c.code, times: party ? wins : 0, done: 0, gear: true, take: take ?? {}, ...w, ...pi }, end];
  const r = resourceOf(c.code);
  const drop = [...(r?.drops ?? [])].sort((a, b) => a.rate - b.rate)[0]?.code ?? c.code;
  return [{ kind: "gear", job: { kind: "gather", skill: r?.skill ?? "" }, reset: true }, { kind: "gather", code: drop, resource: c.code, times: 0, done: 0, gear: true }, end];
}

// ── the forward model (settled point 8) ──────────────────────────────────────

/** An event a character attends while its step runs: the share of its time, seconds an action, the demand's actions. */
export interface Share { code: string; content: Content; share: number; sec: number; actions: number; perKill?: Record<string, number>; /** Task 095 (E2): a spawn's fares, gold a second of its work. */ fare?: number; /** Task 112 (A): a boss's spawn — its party (the leader counts the wins). */ party?: PartyItem & { avg: number } }

/** A spawn of the event assumed live now at its first tile the city reaches (task 095, E2: by gold fares where no free route does),
 *  seen half a poll late. */
export function spawnOf(ev: GameEvent, now: number): ActiveEvent | undefined {
  const c = contentOf(ev), p = tilesOf(ev)[0] ?? fareTiles(ev)[0];
  const tile = p && tileAt(p.x, p.y, p.layer);
  if (!c || !tile) return undefined;
  const created = new Date(now).toISOString();
  return { name: ev.name, code: ev.code, map: { ...tile, interactions: { content: { type: c.type, code: c.code }, transition: null } }, previous_map: tile, duration: ev.duration, expiration: new Date(now + (ev.duration * 60 - EVENT_SEEN_SEC) * 1000).toISOString(), created_at: created } as ActiveEvent;
}

/**
 * Settled point 8: the events this character attends by expectation while the step it decides runs — per event code
 * with open demand that can still pay, the rule of settled point 3 on this World with the spawn assumed live (no dice):
 * a member gives the share usable seconds ÷ the mean seconds between spawns of its time. None with config.events 0.
 */
export function sharesOf(name: string, world: World): Share[] {
  if (!evOn(world) || !isOn(name, world)) return [];
  const out: Share[] = [];
  for (const ev of catalog().events.values()) {
    const c = contentOf(ev);
    if (!c) continue;
    // task 112 (A): a boss's spawn has a party's members only — a fighter or a third of the stage's
    if (c.type === "monster" && monsterOf(c.code)?.type === "boss" && roleOf(name, world) !== "fighter" && !partyThirds(world).includes(name)) continue;
    const d = eventDemand(ev, world, name);
    if (!(d.actions > 0)) continue;
    const e = spawnOf(ev, world.now);
    if (!e) continue;
    const w: World = { ...world, events: [...world.events, e] };
    const all = eventMembers(e, w, {}, d), me = all.members.find((m) => m.name === name);
    if (!me?.actions || !me.use) continue;
    // task 108 (E): its stacks ended its trip before the spawn — a second trip for what the spawn's time left, the stock after its first
    // take and the demand the members left pay (alone a candidate; SLIVER kills at least: eventMembers)
    // shortcut: the walk home between the trips is not counted, only the second trip's way out; upgrade if a spawn's road needs it
    let { actions, use, fare = 0 } = me;
    const left = d.actions - all.members.reduce((t, m) => t + (m.actions ?? 0), 0);
    if (!me.party && /its stacks buy/.test(me.why) && left >= 1) {
      const key = `${e.code}@${e.created_at}`, took = me.take ?? {};
      const w2: World = { ...w, now: w.now + me.use * 1000, bank: w.bank.map((b) => ({ ...b, quantity: b.quantity - (took[b.code] ?? 0) })).filter((b) => b.quantity > 0) };
      const busy = Object.fromEntries(world.characters.map((ch) => [ch.name, ch.name === name ? `again:${key}:1` : `done:${key}`]));
      const me2 = eventMembers(e, w2, busy, { ...d, actions: left }).members.find((m) => m.name === name);
      if (me2?.actions && me2.use) { actions += me2.actions; use += me2.use; fare += me2.fare ?? 0; }
    }
    out.push({ code: ev.code, content: c, share: use / gapSec(ev), sec: use / actions, actions: d.actions, perKill: me.perKill, ...(fare ? { fare: fare / use } : {}), ...(me.party ? { party: me.party } : {}) });
  }
  return out;
}

/** The step under the shares takes that much longer: its work `hours`, plus per share its time while its demand lasts
 *  (the uncapped event time is hours × share ÷ (1 − Σ shares)). */
export function stretch(hours: number, shares: Share[]): { hours: number; events: { code: string; share: number; actions: number; hours: number; perKill?: Record<string, number>; fare?: number; party?: Share["party"] }[] } {
  const S = shares.reduce((s, x) => s + x.share, 0);
  if (!shares.length) return { hours, events: [] };
  const free = Math.max(1e-6, 1 - S);
  const events = shares.map((x) => {
    const actions = Math.min(x.actions, (hours * 3600 * x.share) / free / x.sec);
    return { code: x.code, share: x.share, actions, hours: (actions * x.sec) / 3600, perKill: x.perKill, ...(x.fare ? { fare: x.fare * actions * x.sec } : {}), ...(x.party ? { party: x.party } : {}) }; // task 095 (E2): the fares of the spawns' share it worked
  });
  return { hours: hours + events.reduce((s, x) => s + x.hours, 0), events };
}

/** The event's work as a step the forward model applies (advance): its actions, no hours (the step under it carries them). */
export function eventStep(name: string, code: string, actions: number, perKill?: Record<string, number>, fare = 0, party?: Share["party"]): Step | undefined {
  const ev = eventOf(code), c = ev && contentOf(ev);
  if (!c) return undefined;
  const work: Work = c.type === "monster" ? { kind: "kill", monster: c.code } : { kind: "gather", resource: c.code, drop: "" };
  // task 014: what the hour drinks and eats leaves the bank with the trip (forward.ts drinksOf)
  const withdraw = takeOf(perKill, actions);
  // task 095 (E2): and its trips' fares (forward.ts advance pays a step's toll, the day's gold counts it)
  // task 112 (A): a boss's spawn is a party's fight — its wins, drops and gold on the leader's step, every member's XP at the average
  const ps = party ? { party: { key: party.key, boss: c.code, leader: party.leader, avg: party.avg, p: party.p, turns: party.turns, members: [] } } : {};
  return { key: `event:${code}@${name}`, target: `event:${code}`, character: name, as: "supply", work, units: actions, hours: 0, score: 0, why: "event", ...(withdraw ? { withdraw } : {}), ...(fare > 0 ? { toll: { gold: fare, keys: {}, carried: {}, sec: 0, via: ["fare"] } } : {}), ...ps };
}

/** Whether any open objective or bill waits for an event's spawns (the poll's 2 minutes, settled point 6): an open
 *  target with an event gate, or a material of one's recipe. Cheap: no bill is opened. */
export function eventDemandOpen(world: World): boolean {
  if (!evOn(world)) return false;
  return [...targetsOf(world), ...spawnTargets(world).targets].some((t) => !!eventGateOf(t) || (t.inputs ?? []).some((i) => !!eventGateOf(i)));
}
