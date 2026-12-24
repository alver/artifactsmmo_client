// Task 027d: tasks and coins (pure; Alex, 2026-11-24: coins are no limit — they are earned by doing tasks).
//   1. A fighter holds a monsters task: its kill step starts at the monsters master when it holds none or a finished one
//      (complete, accept; an items task is cancelled there for a bank coin). Its kills count for the held task whatever the
//      fight is for (the game's rule); of near-equal fights the task's (decide.ts: the task's monster joins pickMonster's
//      `bonus`). A worker holds none by this rule.
//   2. Coins a need's bill lacks are a supply leaf, `src:tasks_coin` (supply.ts billOf), for a fighter: kills of its held
//      task's monster, a chunk at a time; the step that finishes the task turns it in (decide.ts).
//      Task 033 (A.2): a fighter's only where its held task's monster is its XP pick (the ×1.25 of the held task: the coins
//      ride on the pick), else a worker's — one that holds no task takes one at the master for it.
//   3. A task worked on purpose (src:tasks_coin, the filler) is cancelled at the master before the work when the character
//      is not admitted to its monster or its hours left exceed a fresh draw's hours plus one coin's (`cancelOf`); task 127 (A):
//      a fresh draw's hours count that a bad draw is given back (`drawHours`).
//   4. The forward model has no dice: a draw is the pool in a fixed rotation at its mean quantity (`drawOf`).
// The draw's pool is the game's rule as read here: docs/api/openapi.json states none for `task/new` ("Accepting a new task.");
// a task has a `level` (TaskFullSchema) and `/tasks/list` filters by `max_level`, so a draw is any monsters task at or below
// the character's combat level — the World of 11-24 agrees (Second at combat 26 holds Yellow Slime, a level-2 task).

import { catalog, item, monster as monsterOf, task as taskOf } from "../../catalog";
import { codeSec, levelOf } from "./cost";
import { admitted, bankSec, fightRec, nearestSpot, placeOf, winSecOf } from "./reach";
import { CRAFT_SEC } from "../xp";
import { available, reserved } from "./stock";
import { COIN_FLOOR } from "./config";
import { MIN_COOLDOWN } from "../../sim/cost";
import type { Character } from "../../types/api";
import type { Task } from "../../types/catalog";
import type { Lane, Step, World } from "./types";

/** The monsters task a character works now: held, of monsters, not finished. */
export const monstersTask = (ch: Character): string | undefined =>
  ch.task && ch.task_type === "monsters" && ch.task_progress < ch.task_total ? ch.task : undefined;

/** The tasks coins a task pays (public/data/tasks.json). */
export const coinsOf = (code: string): number => taskOf(code)?.rewards.items.find((i) => i.code === "tasks_coin")?.quantity ?? 0;

/** "37 of 212 Spider (monsters)" — the held task as a why says it. */
export const taskText = (ch: Character): string =>
  `${ch.task_progress} of ${ch.task_total} ${ch.task_type === "monsters" ? monsterOf(ch.task)?.name ?? ch.task : ch.task}${ch.task_type === "items" ? " (items)" : ""}`;

const pools = new Map<number, Task[]>();
/** The monsters tasks a draw may give at this combat level, by level then code (the forward model's rotation). */
function poolOf(level: number): Task[] {
  let p = pools.get(level);
  if (!p) pools.set(level, (p = [...catalog().tasks.values()].filter((t) => t.type === "monsters" && t.level <= level).sort((a, b) => a.level - b.level || (a.code < b.code ? -1 : 1))));
  return p;
}
const meanQty = (t: Task): number => Math.round((t.min_quantity + t.max_quantity) / 2);

/** The forward model's draw (no dice): the fleet's n-th draw (World.drawn) takes the pool's task at the fraction n × 0.618…
 *  (mod 1) of the way through it, at its mean quantity — a Weyl sequence, so the draws spread over the pool's levels as random
 *  ones do (walked in order, the dear level-35 to 40 tasks came one after another and each was cancelled). */
export function drawOf(level: number, n: number): { code: string; total: number } | undefined {
  const p = poolOf(level);
  const t = p[Math.floor(((n * 0.6180339887498949) % 1) * p.length)];
  return t && { code: t.code, total: meanQty(t) };
}

/** A coin in the bank pays a cancel (the dead-end cancel's rule: any coin; COIN_FLOOR keeps coins from purchases). */
const coinIn = (world: World): boolean => world.bank.some((b) => b.code === "tasks_coin" && b.quantity >= 1);
/** Task 127 (A): the coin a rule-4 cancel spends — `keep` undefined (a need's coins short: its own supply step), any in the bank;
 *  else (the standing work, the filler) one above COIN_FLOOR and the `keep` coins the decision's needs ask (stock.ts available), as
 *  a worker's dead task's (decide.ts rule `task`): the draws never eat a listed piece's coins. */
export const coinFor = (ch: Character, world: World, keep?: number): boolean => (keep == null ? coinIn(world) : available("tasks_coin", world, ch.name) - keep >= 1);

/**
 * What a visit to the tasks master does before a fighter's kill step: nothing (it works an unfinished monsters task), turn
 * a finished one in and take another (`{}`), or cancel an items task for a bank coin and take a monsters one; with no coin
 * in the bank an items task stays (undefined: no visit). Task 033 (A.2): the callers decide who visits — a fighter's kill
 * step, and the coins' step of whoever holds them (decide.ts coinCand: a worker's too).
 */
export function startVisit(ch: Character, world: World): { cancel?: string } | undefined {
  if (monstersTask(ch)) return undefined;
  if (!ch.task || ch.task_progress >= ch.task_total) return {};
  return ch.task_type === "items" && coinIn(world) ? { cancel: ch.task } : undefined;
}

/** The seconds a visit adds to a step: from where the character stands to the monsters master (by way of the items master
 *  when it cancels an items task), then to the bank its reset starts at, instead of straight to that bank — and its actions
 *  (a turn-in or a cancel, the accept) at the game's least cooldown each. */
export function visitSec(ch: Character, world: World, cancel?: string): number {
  const here = placeOf(ch);
  const items = cancel && ch.task_type === "items" ? nearestSpot(here, "tasks_master", "items", world, ch.name) : undefined;
  const m = nearestSpot(items?.place ?? here, "tasks_master", "monsters", world, ch.name);
  if (!m) return Infinity;
  return Math.max(0, (items?.sec ?? 0) + m.sec + bankSec(m.place) - bankSec(here)) + MIN_COOLDOWN * (ch.task ? 2 : 1);
}

/** Hours of `n` kills of a monster by this character: its expected seconds a win (∞: not admitted). */
function killH(ch: Character, world: World, monster: string, n: number): number {
  const r = admitted(ch, world, monster) ? fightRec(ch, world, monster) : undefined;
  return r ? (n * winSecOf(r, world, ch.name, monster)) / 3600 : Infinity;
}

/** Task 127 (A): a fresh draw's hours V, a bad draw given back as rule 4 gives it back — V = the pool's mean of min(its hours,
 *  a coin's + V), each task at its mean quantity and this character's seconds a win, one it is not admitted to given back. Of the
 *  hours sorted, keeping the k shortest gives V_k = (their sum + (n − k) coins) ÷ k; V is the least V_k (there each kept draw is
 *  at most a coin + V and each given back over it: the rule's own fixed point). ∞: no draw it is admitted to. */
function drawHours(ch: Character, world: World, coinH: number): number {
  const p = poolOf(ch.level), hs = p.map((t) => killH(ch, world, t.code, meanQty(t))).filter(Number.isFinite).sort((a, b) => a - b);
  let v = Infinity, sum = 0;
  for (const [k, h] of hs.entries()) v = Math.min(v, ((sum += h) + (p.length - k - 1) * coinH) / (k + 1));
  return v;
}

/**
 * Rule 4: why a task worked on purpose (src:tasks_coin, the filler) is cancelled at the master before the work — the
 * character is not admitted to its monster, or its hours left exceed a fresh draw's hours plus one coin's hours
 * (codeSec's tasks coin). Undefined: kept — no task, a finished one, no coin for it (`coinFor`), or no draw it is admitted to.
 * A held task nobody works is never asked.
 */
export function cancelOf(ch: Character, world: World, keep?: number): string | undefined {
  return coinFor(ch, world, keep) ? giveBack(ch, world) : undefined;
}
/** Task 127 (A): where only the coins keep a task rule 4 gives back, the line that says so. */
export function coinsKeep(ch: Character, world: World, keep: number): string | undefined {
  const why = coinFor(ch, world, keep) ? undefined : giveBack(ch, world), n = world.bank.reduce((t, b) => t + (b.code === "tasks_coin" ? b.quantity : 0), 0);
  const held = reserved(world, ch.name).get("tasks_coin") ?? 0;
  return why && `kept though ${why}: the coins are kept (${n} banked: ${COIN_FLOOR} the floor, ${keep} the needs ask${held ? `, ${held} the others' steps hold` : ""})`;
}
function giveBack(ch: Character, world: World): string | undefined {
  if (!ch.task || ch.task_progress >= ch.task_total) return undefined;
  const coinH = codeSec("tasks_coin", ch, world) / 3600;
  const fresh = drawHours(ch, world, coinH);
  if (!Number.isFinite(fresh)) return undefined;
  const left = ch.task_total - ch.task_progress;
  if (ch.task_type === "monsters" && !admitted(ch, world, ch.task)) return `not admitted to ${monsterOf(ch.task)?.name ?? ch.task}`;
  const h = ch.task_type === "monsters" ? killH(ch, world, ch.task, left) : (left * codeSec(ch.task, ch, world)) / 3600;
  return h > fresh + coinH ? `${h.toFixed(1)} h left, a fresh draw ${fresh.toFixed(1)} h + a coin ${coinH.toFixed(1)} h` : undefined;
}

/** Task 125 (D): the most tasks a worker's rule `task` cancels in a UTC day (then the fallback). */
export const MAX_CANCELS = 3;
/** Task 125 (D): the tasks `name` cancelled on the World's UTC day (World.cancels). */
export const cancelsOf = (world: World, name: string): number => (world.cancels?.day === new Date(world.now).toISOString().slice(0, 10) ? world.cancels.by[name] ?? 0 : 0);
/** Task 125 (D): the World with a cancel of `name` at `t` counted (the forward model's). */
export function withCancel(world: World, name: string, t: number): World {
  const day = new Date(t).toISOString().slice(0, 10), by = world.cancels?.day === day ? world.cancels.by : {};
  return { ...world, cancels: { day, by: { ...by, [name]: (by[name] ?? 0) + 1 } } };
}

/** What the others' running src:tasks_coin steps bank: the coins of each task such a step turns in. */
export const coinsInFlight = (others: Step[]): number =>
  others.reduce((t, s) => t + (s.target === "src:tasks_coin" && s.visit?.at === "end" && s.work.kind === "kill" ? coinsOf(s.work.monster) : 0), 0);

/** The forward model's visit: a finished task turned in (its coins to the bank, `done`), `cancel` cancelled for a coin, and a
 *  monsters task drawn when none is held (`take`). Changes `ch`; returns the bank's coins, the tasks done and the draws taken. */
export function playVisit(ch: Character, drawn: number, cancel?: string, take = true): { coins: number; done: number; drawn: number } {
  let coins = 0, done = 0;
  if (ch.task && ch.task_progress >= ch.task_total) { coins += coinsOf(ch.task); done++; ch.task = ""; }
  else if (cancel && ch.task === cancel) { coins--; ch.task = ""; }
  if (!ch.task && take) {
    const d = drawOf(ch.level, drawn);
    if (d) { Object.assign(ch, { task: d.code, task_type: "monsters", task_progress: 0, task_total: d.total }); drawn++; }
  }
  return { coins, done, drawn };
}

// ── task 129 (A): items tasks from the bank ──────────────────────────────────

const itemPools = new Map<string, Task[]>();
/** Task 129 (A): the items tasks a draw may give `ch` — guess (the game's docs state none for `task/new` at the items master): each items
 *  task of public/data/tasks.json whose `skill` the character holds at the task's `level` or above, as a monsters draw is one at or below
 *  its combat level. By level then code. */
export function itemsPool(ch: Character): Task[] {
  const skills = ["mining", "woodcutting", "fishing", "alchemy", "cooking"] as Lane[], k = skills.map((l) => levelOf(ch, l)).join(",");
  let p = itemPools.get(k);
  if (!p) itemPools.set(k, (p = [...catalog().tasks.values()].filter((t) => t.type === "items" && !!t.skill && levelOf(ch, t.skill as Lane) >= t.level).sort((a, b) => a.level - b.level || (a.code < b.code ? -1 : 1))));
  return p;
}

/** Task 129 (A): whether an items task's code is made in its one craft — a plank or a bar (woodcutting's, mining's), of a lane the worker holds
 *  at the recipe's level: nothing is cooked or brewed inside an item. */
export const itemsMade = (ch: Character, code: string, lanes: string[]): boolean => {
  const r = item(code)?.craft;
  return !!r && r.items.length > 0 && (r.skill === "woodcutting" || r.skill === "mining") && lanes.includes(r.skill) && levelOf(ch, r.skill as Lane) >= r.level;
};
/** Task 129 (A): the units of each code of `ch`'s items pool the bank fills — the code itself, then its one craft (itemsMade) from the bank's
 *  materials, what the craft may make written into `make` — each above `kept` (what the needs and the stage keep; the floors and the others' steps are `available`'s). A material shared by
 *  two codes counts for each: a step works one task at a time. */
export function itemsFill(ch: Character, world: World, lanes: string[], kept: (code: string) => number, make: Record<string, number> = {}): Record<string, number> {
  const free = (c: string): number => Math.max(0, Math.floor(available(c, world, ch.name) - kept(c) + 1e-9));
  const out: Record<string, number> = {};
  for (const t of itemsPool(ch)) {
    const r = item(t.code)?.craft;
    const made = r && itemsMade(ch, t.code, lanes) ? Math.min(...r.items.map((g) => Math.floor(free(g.code) / g.quantity))) * Math.max(1, r.quantity) : 0;
    const n = free(t.code) + made;
    if (n >= 1) out[t.code] = n;
    if (made >= 1) make[t.code] = made; // what its craft may make: the free materials, no more
  }
  return out;
}

/** Task 129 (A): `ch`'s items tasks as the bank fills them (`fill`) — `share`: the pool's draws it fills at their mean quantity; `sec`: a task
 *  done, its bagfuls (a withdrawal, the walk to the items master and back, the trade; a craft's runs and the workshop's walk) and its
 *  turn-in and next draw, plus the draws given back ((1 − share) ÷ share a task: a coin fetched, the cancel and the next draw), else the
 *  measured mean (`task:items`, cost.ts) where three steps ran; `coins`: a task's coins less the draws given back. */
export function itemsRate(ch: Character, world: World, fill: Record<string, number>): { share: number; sec: number; coins: number; filled: Task[] } {
  const pool = itemsPool(ch), filled = pool.filter((t) => (fill[t.code] ?? 0) >= meanQty(t)), share = pool.length ? filled.length / pool.length : 0;
  const m = nearestSpot(placeOf(ch), "tasks_master", "items", world, ch.name), walk = m ? bankSec(m.place) : Infinity;
  if (!filled.length || !Number.isFinite(walk)) return { share: 0, sec: Infinity, coins: 0, filled };
  const room = Math.max(1, ch.inventory_max_items - 1), back = (1 - share) / share;
  const one = (t: Task): number => {
    const q = meanQty(t), r = item(t.code)?.craft, stock = Math.min(q, Math.max(0, available(t.code, world, ch.name))), runs = Math.ceil(Math.max(0, q - stock) / Math.max(1, r?.quantity ?? 1));
    const mats = stock + runs * (r?.items.reduce((u, g) => u + g.quantity, 0) ?? 0), shop = runs && r ? 2 * (nearestSpot(m!.place, "workshop", r.skill, world, ch.name)?.sec ?? walk) : 0;
    return Math.ceil(mats / room) * (2 * walk + 2 * MIN_COOLDOWN) + runs * CRAFT_SEC + shop + 2 * MIN_COOLDOWN;
  };
  const est = filled.reduce((u, t) => u + one(t), 0) / filled.length + back * (2 * walk + 3 * MIN_COOLDOWN);
  const c = world.costs["task:items"];
  return { share, sec: c && c.n >= 3 ? c.sec : est, coins: filled.reduce((u, t) => u + coinsOf(t.code), 0) / filled.length - back, filled };
}

/** Task 129 (A): the hours a monsters task takes `ch` — a fresh draw's (drawHours, a bad draw given back for a coin). */
export const monstersHours = (ch: Character, world: World): number => drawHours(ch, world, codeSec("tasks_coin", ch, world) / 3600);
/** Task 129 (A): the hours of the kills left of the held monsters task (∞: none held, or not admitted). */
export const heldHours = (ch: Character, world: World): number => (monstersTask(ch) ? killH(ch, world, ch.task, ch.task_total - ch.task_progress) : Infinity);
