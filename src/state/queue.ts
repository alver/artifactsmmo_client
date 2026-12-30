// The plan queue: a per-character list of actions (fight ×N / gather ×N /
// craft ×N / withdraw / …) executed one item after another, top to bottom.
// Task 018: its writer is the planner (state/planner.ts: a step appended to an
// empty queue, and interrupt()); task 028 deleted the Group fight fold's `prepare`
// (queuePrepare). The tab edits nothing.
//
// PRESENCE in the signal does NOT mean running — the queue is a persistent
// document; a `running` flag inside the entry marks execution.
// Every item's completion condition is checked BEFORE
// acting, so items are skip-if-satisfied and a reload resumes mid-item (fight
// 7/20 stays 7/20 — progress lives on the item and every increment goes
// through the signal).
//
// Failure semantics: the queue PAUSES — the failed item stays at the head with
// an error note and `running` drops to false (the planner removes a paused
// interrupt and blocks a paused step).
//
// Same no-poll contract as every runner: paced purely by action-echo cooldowns.

import { effect, signal } from "@preact/signals";
import { IS_SERVER } from "../lib/remote";
import * as actions from "../api/actions";
import { ApiError, GAME_CODES, api } from "../api/client";
import { catalog, item as itemOf, itemName, monster as monsterOf, resource as resourceOf } from "../catalog";
import { npcForSell } from "../plan/acquire";
import { RESET_UTILITY_STRIP, combatArtifact, ownedFightForecast, stripAllMap, withOff } from "../plan/jobgear";
import { QUEUE_KINDS, queueItemText } from "../plan/queue";
import { CRAFT_SEC, FIGHT_SEC, autoRecyclable, craftXp, gatherSec, raidDamage, recycleReturn, trainRecycles, wisdomOf } from "../plan/xp";
import { GOLD_FLOOR } from "../plan/events";
import { raidEntry, raidFight, raidOut, raidSpent, raids, readRaid } from "./raids";
import { cooldownLeft, gameNow, titleCase } from "../lib/util";
import { partyNeed as needOf, partyRate, tankOf } from "../sim/monte";
import { SHORT_STACK, currentFighter } from "../sim/stats";
import { CRAFT_TRAIN_SKILLS, bankDetails, bankItems, characters, isOwned, pendingRewards, pushLog, skillKey } from "./store";
import { devlog } from "../lib/devlog";
import { journal, notIncome } from "../lib/journal";
import { BankFullError, NoRouteError, bankQty, besideOf, deposit, depositAll, fareBack, fareInto, isAt, isInventoryFull, missingText, moveTo, nearest, nearestBank, noSlotFor, placeOf, sleep, step, teleportFor, waitCooldown, walkTo, wayBackFare } from "./loopkit";
import { keyInto, landingOf, teleportsInto } from "../plan/planner/reach";
import { bankOff, blockFight, brakeWhy, braking, echo, healOnce, craftableTimes, desiredForJob, fightBlocked, fightRound, fightSetFor, foodInHand, freeQty, freeSpace, gateP, gearSwapStep, goToMaster, invCount, invQty, minWinNow, provisionPotions, recoverFirst, runStep, stackCaps, otherCargo, unpinned } from "./exec";
import { categoryLevel, loadOfferings, offeringMayTake, offeringSlots, todayOfferings } from "./offerings";
import { bidGone, bidOf, bidPlaced, bidsFor, dropOrder, isOurs, sellGone, sellOf, sellPlaced, setBook, soldFrom } from "./market";
import { offerPrice, stepDown } from "../plan/planner/market";
import type { FightTally, StepCtx } from "./exec";
import type { QueueItem } from "../plan/queue";
import type { AcquisitionStep, GearJob } from "../plan/types";
import { FREE, route, travelSec } from "../plan/route";
import { MARGIN, STEP_BANK_SEC } from "../plan/planner/config";
import type { Place } from "../plan/route";
import { GEAR_SLOTS, slotCode, slotQuantity } from "../types/api";
import type { BankDetails, BankItem, Character, CharacterOfferings, GearSlot, OfferingFavor, SeasonalOffering } from "../types/api";
import type { CraftRecipe, DropRate, Monster, Resource } from "../types/catalog";
import type { FightForecast } from "../sim/combat";

export interface QueueState {
  items: QueueItem[];
  running: boolean;
  note?: string; // live status of the head item while running
}

const STORE_KEY = "ammo:v1:queue";
// Task 018, settled point 9: what only the deleted writers wrote — these kinds, a `train` of combat or a gathering skill
// or with `for`, the 🔁 flag — is dropped at load; sync.ts boot() writes one raw line for each (the log has no sink yet).
const GONE_KINDS = ["move", "rest", "accept-task", "work-task", "deliver", "turn-in", "prepare"]; // task 028: prepare
// task 043 (B): the planner's train item levels alchemy too (brewed in bulk to the stage's number) — a workshop skill here
const isCraftSkill = (skill: string): boolean => skill === "alchemy" || CRAFT_TRAIN_SKILLS.some(([k]) => k === skill);
const goneTrain = (it: QueueItem): boolean => it.kind === "train" && (!!it.for || !isCraftSkill(it.skill));
export const droppedAtLoad: string[] = [];
function loadStored(): Record<string, QueueState> {
  try {
    const raw = (JSON.parse(localStorage.getItem(STORE_KEY) || "{}") as Record<string, QueueState>) || {};
    const out: Record<string, QueueState> = {};
    for (const [name, q] of Object.entries(raw)) {
      if (!q || !Array.isArray(q.items)) continue; // unknown shape — drop, never crash resume
      const { repeat, ...rest } = q as QueueState & { repeat?: boolean };
      if (repeat) droppedAtLoad.push(`${name}'s queue: the 🔁 repeat flag`);
      for (const it of q.items) if (it && (GONE_KINDS.includes(it.kind) || goneTrain(it))) droppedAtLoad.push(`${name}'s queue: [${it.id}] ${it.kind}${it.kind === "train" ? ` ${it.skill}${it.for ? ` for ${it.for}` : ""}` : ""}`);
      out[name] = { ...rest, items: q.items.filter((it) => it && QUEUE_KINDS.includes(it.kind) && !goneTrain(it)), running: !!q.running };
    }
    return out;
  } catch {
    return {};
  }
}

/**
 * Per-character queues, keyed by name. Hydrated from localStorage at load so
 * queues (and mid-item progress) survive a reload; running ones are re-launched
 * by resumeQueue() after the boot sync.
 */
// The tab never hydrates or persists: its copy is a mirror fed by state/synced.ts.
export const queues = signal<Record<string, QueueState>>(IS_SERVER ? loadStored() : {});
const stopFlags = new Set<string>();
// Names with a runLoop alive RIGHT NOW (in-memory twin of `running`). The two
// differ while a stopped loop drains its final action: `running` is already
// false (persisted, so a reload can't resurrect the queue) but the loop still
// lives until the action's cooldown ends.
const liveLoops = new Set<string>();

// Mirror to localStorage on every change (edits AND per-action progress).
if (IS_SERVER) effect(() => {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(queues.value));
  } catch {
    /* quota / unavailable — non-fatal */
  }
});

function setQueue(name: string, patch: Partial<QueueState>): void {
  const cur = queues.value[name];
  if (!cur) return;
  // Dev forensics: the note stream is the runner's narration — one line per change.
  if ("note" in patch && patch.note !== cur.note && patch.note) devlog(`note ${name}: ${patch.note}`);
  queues.value = { ...queues.value, [name]: { ...cur, ...patch } };
}

/** The runner's own item patch — no head lock (the runner must update progress). */
function patchItem(name: string, id: string, patch: Partial<QueueItem>): void {
  const cur = queues.value[name];
  if (!cur) return;
  setQueue(name, { items: cur.items.map((it) => (it.id === id ? ({ ...it, ...patch } as QueueItem) : it)) });
}

/** The ops below refuse a character the planner owns; the planner writes through insertItem, dropItem,
 *  runQueue, haltQueue and resetQueue. None of them is exposed to the tab (task 028: queuePrepare is gone). */
function refused(name: string): boolean {
  if (!isOwned(name)) return false;
  pushLog({ ts: Date.now(), character: name, action: "queue", text: "the planner owns this queue — not changed", kind: "bad" });
  return true;
}

/** Append (or insert at `index`) an item; creates the character's queue lazily. The harness's. */
export function addItem(name: string, item: QueueItem, index?: number): void {
  if (refused(name)) return;
  const cur = queues.value[name] ?? { items: [], running: false };
  const items = [...cur.items];
  const at = index == null ? items.length : Math.max(cur.running ? 1 : 0, Math.min(index, items.length));
  items.splice(at, 0, item);
  queues.value = { ...queues.value, [name]: { ...cur, items } };
}

/** The planner's: drop one of ITS items even while it is the running head — the
 *  loop re-reads the head every step, and a finished step's slice is id-guarded. */
export function dropItem(name: string, id: string): void {
  const cur = queues.value[name];
  if (cur) setQueue(name, { items: cur.items.filter((it) => it.id !== id) });
}

/** The planner's insert, even AHEAD of the running head (its steps and interrupts; the harness's hand-written
 *  queues) — same safety as dropItem. Creates the queue lazily. */
export function insertItem(name: string, item: QueueItem, index: number): void {
  const cur = queues.value[name] ?? { items: [], running: false };
  queues.value = { ...queues.value, [name]: { ...cur, items: [...cur.items.slice(0, index), item, ...cur.items.slice(index)] } };
}

/** The planner's take-over and hand-back (state/planner.ts): keep only the items `keep` accepts. Not exposed. */
export function resetQueue(name: string, keep: (it: QueueItem) => boolean): void {
  const cur = queues.value[name];
  if (cur) setQueue(name, { items: cur.items.filter(keep), note: undefined });
}

// ── The runner ───────────────────────────────────────────────────────────────

const log = (name: string, text: string, kind: "ok" | "bad" | "info" = "info"): void =>
  pushLog({ ts: Date.now(), character: name, action: "queue", text, kind });

/** Task 016: per character, the offering categories its `offering` item skipped today and why (the item keeps only the
 *  category) — the planner's `int-end` of an offering interrupt says it. */
export const offeringSkips = new Map<string, { day: string; why: Record<string, string> }>();

/**
 * Complete an item WITHOUT acting because its map target doesn't exist right
 * now — time-limited event tiles come and go, so a vanished target skips the
 * item (visible in the log) instead of pausing the whole queue.
 */
function skipItem(name: string, it: QueueItem, why: string): true {
  log(name, `skipped: ${queueItemText(it)} — ${why}`, "info");
  return true;
}

const skillLevel = (ch: Character, skill: string): number =>
  (ch as unknown as Record<string, number>)[skillKey(skill, "level")] ?? 0;

/** The place an item pins (x, y): a pair saved before layers were stored is on the overworld. */
const pinnedAt = (it: { x?: number; y?: number; layer?: string }): Place | undefined =>
  it.x != null && it.y != null ? { x: it.x, y: it.y, layer: it.layer ?? "overworld" } : undefined;

/** Task 014: the consumables an owned step planned — a planner fight item's `take`; for a planner gear item, the take of
 *  the fight item right behind it (a step's reset, a trip's reset, a trip's way back into its step). Undefined: not
 *  the planner's (a character it does not own never carries one), and today's provisioning applies. */
function takeOf(name: string, it: QueueItem): Record<string, number> | undefined {
  if (it.kind === "fight" || it.kind === "gather") return it.take;
  if (it.kind !== "gear" || !it.id.startsWith("pl:")) return undefined;
  const items = queues.value[name]?.items ?? [];
  const next = items[items.findIndex((x) => x.id === it.id) + 1];
  // task 017: a gather item's take is its toll
  return (next?.kind === "fight" || next?.kind === "gather") && next.id.startsWith("pl:") ? next.take : undefined;
}
/** Task 129 (B): a stay — a fight item on a spawn's trip, a party's, or one whose take holds a toll (a tolled trip); for a gear item, the
 *  fight item right behind it. Its food is the plan's whole take (sized in the bag's room after the drops), topped back up at a bank-off,
 *  and a deficit no unit fits is topped off before a fight that needs full HP. */
function stayOf(name: string, it: QueueItem): boolean {
  const items = queues.value[name]?.items ?? [];
  const f = it.kind === "gear" && it.id.startsWith("pl:") ? items[items.findIndex((x) => x.id === it.id) + 1] : it;
  return f?.kind === "fight" && f.id.startsWith("pl:") && (f.id.startsWith("pl:int:event:") || !!f.party || !!f.stay || Object.keys(f.take ?? {}).some((c) => !eaten(c)));
}
/** Task 017: a take's consumables (potions and food) — not a toll's gold, keys or carried item; task 072 (C): nor a teleport,
 *  the way in a toll takes as a key. */
const eaten = (c: string): boolean => c !== "gold" && ["utility", "consumable"].includes(itemOf(c)?.type ?? "") && !itemOf(c)?.effects?.some((e) => e.code === "teleport");
/** A potion's units in the utility slots. */
const wornQty = (ch: Character, c: string): number => (["utility1", "utility2"] as const).reduce((t, g) => t + (slotCode(ch, g) === c ? slotQuantity(ch, g) : 0), 0);
/** Task 014, settled point 5: a planned potion is all drunk, or the planned food all eaten. */
function ranDry(ch: Character, take: Record<string, number>): boolean {
  return Object.keys(take).filter(eaten).some((c) => invQty(ch, c) + wornQty(ch, c) === 0);
}
/** Task 108 (E), 110 (A.3): how each spawn trip ended — "dry" (its stacks ended, or no longer pay a fight) or "loss" (a lost fight
 *  behind a fare): `<name>|<spawn key>` → the ends in order; eventorders.ts sends such a member again while the spawn and the
 *  stock pay, once after a loss. */
export const tripEnds = new Map<string, ("dry" | "loss")[]>();
const tripEnd = (name: string, id: string, how: "dry" | "loss"): void => {
  const k = /^pl:int:event:(.+):\d+$/.exec(id)?.[1];
  if (k) tripEnds.set(`${name}|${k}`, [...(tripEnds.get(`${name}|${k}`) ?? []), how]);
};
/** Task 110 (A.3): the fight item whose last fight was lost, by character ("" after a win). */
const lostLast = new Map<string, string>();
/** Task 110 (A.2): the take's stacks in hand no longer pay a fight — the gate refuses the worn set as it stands while the same set
 *  with its take's potions whole passes (a set that fails whole is the gate's verdict and blocks). */
function shortOf(ch: Character, take: Record<string, number>, m: Monster): string | undefined {
  if (gateP(withStacks(ch, take), m, true) < minWinNow()) return undefined;
  const left = Object.keys(take).filter((c) => itemOf(c)?.type === "utility").map((c) => `${wornQty(ch, c) + invQty(ch, c)} ${itemName(c)}`);
  return `its stacks no longer pay a fight (${left.join(", ") || "none"} left)`;
}
/** Task 082 (B): the party items whose top-up the game refused (the slot rides as it is); task 136 (B): a fight item's too. */
const noTopUp = new Set<string>();
/** Task 139 (B): the party items topped up under SHORT_STACK again — a slot kept at the next fight's drink left the gate under the floor. */
const fullTop = new Set<string>();
/** Task 139 (B): a party member's top-up line — its own item's potions a fight in the plan, else (an older item, fullTop) SHORT_STACK. */
const topLine = (x: QueueItem, name: string): Record<string, number> | undefined => (fullTop.has(x.id) || x.kind !== "fight" ? undefined : x.party?.use?.[name]);
/** Task 082 (B): a take's potion whose slot is under SHORT_STACK (it might not pay the next fight) or empty, with units in the bag:
 *  the slot topped up from the bag, to a stack at most. Task 139 (B): a party's member — under what the next fight drinks in its plan
 *  (`use`: units a fight, MARGIN kept), not under SHORT_STACK. */
function topUp(ch: Character, take: Record<string, number> | undefined, use?: Record<string, number>): { code: string; slot: GearSlot; quantity: number } | undefined {
  for (const c of Object.keys(take ?? {})) {
    const bag = invQty(ch, c);
    if (bag < 1 || itemOf(c)?.type !== "utility") continue;
    const slot = (["utility1", "utility2"] as const).find((g) => slotCode(ch, g) === c) ?? (["utility1", "utility2"] as const).find((g) => !slotCode(ch, g));
    const have = slot && slotCode(ch, slot) === c ? slotQuantity(ch, slot) : 0;
    const line = use ? Math.min(100, Math.max(1, Math.ceil((use[c] ?? 0) * MARGIN - 1e-9))) : SHORT_STACK; // a slot holds 100 at most
    if (slot && have < line) return { code: c, slot, quantity: Math.min(bag, 100 - have) };
  }
  return undefined;
}

const offPlan = new Set<string>(); // the items whose planned set could not be worn (one raw line each)
/**
 * Task 017, settled point 13: the set a planner's fight item (and its reset) wears is the one its step planned — `wear`
 * and the planned potions in the utility slots — never a fresh solve on the bank of the moment (11-21 11:47 UTC: First's
 * reset solved again and wore a battlestaff and a mushmush jacket against its step's steel battleaxe and iron armor).
 * A piece nowhere to be had (worn, in the bag or in the bank) falls back to the executor's own solve, with one raw line.
 */
function plannedSet(name: string, ch: Character, it: QueueItem & { wear?: Record<string, string> }, take: Record<string, number> | undefined): Partial<Record<GearSlot, string>> | undefined {
  if (!it.wear || !Object.keys(it.wear).length) return undefined;
  const have = (c: string): number => invQty(ch, c) + bankQty(c) + GEAR_SLOTS.filter((g) => slotCode(ch, g) === c).length;
  // task 044 (A.1, B.2): the step's bag and artifacts are worn where they are to be had — another took the bank's copy: the slot
  // is left as it is, never the set given up (they do not move the fight); a combat artifact is a piece of the set
  const kit = (g: string, c: string): boolean => g === "bag" || (g.startsWith("artifact") && !combatArtifact(c));
  const wear = Object.fromEntries(Object.entries(it.wear).filter(([g, c]) => c === "" || !kit(g, c) || have(c) > 0)); // "": a strip (task 142)
  const want = new Map<string, number>();
  for (const [g, c] of Object.entries(wear)) if (!kit(g, c)) want.set(c, (want.get(c) ?? 0) + 1);
  const missing = [...want].filter(([c, n]) => have(c) < n).map(([c]) => c);
  if (missing.length) {
    const stepOf = it.id.slice(0, it.id.lastIndexOf(":")); // one line a step (its reset and its fight item)
    if (!offPlan.has(stepOf)) { offPlan.add(stepOf); devlog(`plan ${name}: the planned set needs ${missing.map(itemName).join(", ")}, which the bank no longer holds — ${stepOf} wears the executor's own solve`); }
    return undefined;
  }
  const pots = Object.keys(take ?? {}).filter((c) => itemOf(c)?.type === "utility");
  return { ...(wear as Partial<Record<GearSlot, string>>), utility1: pots[0] ?? "", utility2: pots[1] ?? "" };
}

/** Task 142 (D): a mid-job swap where its job's XP is not asked leaves the artifacts as they are — they change at a reset, never by a
 *  trip of their own (a star another hero's reset banked): a step's items after their reset, a task loop's, a train loop's and an
 *  offering's gathers and crafts. A fight without a reset of its own (a train loop's hunt, an offering's) still wears its set: the
 *  gate judges the worn one. */
const midJob = <T extends Partial<Record<GearSlot, string>> | undefined>(name: string, job: GearJob, d: T): T =>
  d && unpinned(name, job) ? (Object.fromEntries(Object.entries(d).filter(([g]) => !g.startsWith("artifact"))) as T) : d;

/** Task 142 (D): a reset's set, held through its ticks (its item, its job) — a solve again between its withdrawals (an artifact
 *  another hero's reset banked, a booking let go) would bank what it just took — while every piece it names is worn, in the bag
 *  or banked (a raced one solves again). One a hero; in memory: a restart solves once more. */
const resetHeld = new Map<string, { key: string; desired: Partial<Record<GearSlot, string>> | undefined }>();
function heldSet(name: string, ch: Character, key: string, fresh: Partial<Record<GearSlot, string>> | undefined): Partial<Record<GearSlot, string>> | undefined {
  const h = resetHeld.get(name);
  const had = (c: string | undefined): boolean => !c || invQty(ch, c) > 0 || bankQty(c) > 0 || GEAR_SLOTS.some((g) => slotCode(ch, g) === c);
  if (h?.key === key && Object.values(h.desired ?? {}).every(had)) return h.desired;
  resetHeld.set(name, { key, desired: fresh });
  return fresh;
}

function keepOf(it: QueueItem, ch: Character): string[] | undefined {
  const base =
    it.kind === "fight" || it.kind === "gear" ? it.keep
    // The task deliverable and its recipe materials are working stock — neither
    // an overflow bank-off nor the job-start gear reset may stash them.
    : it.kind === "task-loop" || it.kind === "task-bank" ? (ch.task ? [ch.task, ...(itemOf(ch.task)?.craft?.items.map((g) => g.code) ?? [])] : undefined)
    // A withdrawal/sale/recycle protects its own item — otherwise an overflow
    // bank-off would deposit exactly what was just withdrawn and the item would
    // spin forever.
    : it.kind === "withdraw" || it.kind === "sell" || it.kind === "recycle" ? [it.code]
    : it.kind === "train" ? trainKeep(ch, it)
    : it.kind === "offering" ? offeringKeep(ch, it)
    : undefined;
  // Task 014: an owned step's reset keeps exactly the food it planned (the next reset banks what is left). Task 017,
  // settled point 6: the keys and the carried item of a trip ride the keep list of its reset and its field item
  const take = it.kind === "gear" ? takeOf(ch.name, it) : undefined;
  if (take) return [...(base ?? []), ...Object.keys(take).filter((c) => c !== "gold" && itemOf(c)?.type !== "utility")];
  const toll = (it.kind === "fight" || it.kind === "gather") && it.take ? Object.keys(it.take).filter((c) => c !== "gold" && !eaten(c)) : [];
  if (toll.length && it.kind === "gather") return [...(base ?? []), ...toll];
  const withToll = (k: string[] | undefined): string[] | undefined => (toll.length ? [...(k ?? []), ...toll] : k);
  // Carried between-fight food is working stock too — a loot bank-off or the
  // job-start gear reset must not stash the fighter's rations.
  if (it.kind === "fight" || it.kind === "task-loop" || it.kind === "offering" || (it.kind === "gear" && it.job?.kind === "fight") || (it.kind === "train" && (it.skill === "combat" || isOwned(ch.name)))) {
    // task 087 (B): and every food in hand the item's take names (a spawn's take carries several)
    // task 136 (B): and its potions past a slot's stack, in the bag until the worn stack drains
    const foods = [...new Set([foodInHand(ch)?.code, ...(it.kind === "fight" && it.take ? Object.keys(it.take).filter((c) => ["consumable", "utility"].includes(itemOf(c)?.type ?? "") && invQty(ch, c) > 0) : [])].filter((c): c is string => !!c))];
    if (foods.length) return withToll([...(base ?? []), ...foods]);
  }
  return withToll(base);
}

function ctxOf(name: string, ch: Character, it: QueueItem): StepCtx {
  // Persisted queues from before food became a boolean may carry an old
  // FoodSpec object here — any non-false value means "keep fed".
  // task 014: an owned step's fight item (`take`) eats what its reset took and never provisions more
  // task 023: an owned character's offering and task fights eat what is in hand and rest — nothing is cooked or gathered
  // inside a fight its step did not plan (task 014's rule)
  // task 029 (A.4): an owned character's train loop hunts eat what the bank holds (exec.ts provisionFood: the bank only) — and
  // (B.1) its potions and food never take more than the bag holds beside its batch (`room`)
  const ownTrain = it.kind === "train" && isCraftSkill(it.skill) && isOwned(name);
  const fed = it.kind === "fight" ? !it.take && it.food !== false : it.kind === "task-loop" || it.kind === "offering" ? !isOwned(name) : it.kind === "train" && (it.skill === "combat" || ownTrain) ? true : undefined;
  return {
    ...(ownTrain ? { room: trainRoom(ch, it as Extract<QueueItem, { kind: "train" }>) } : {}),
    keep: keepOf(it, ch),
    gold: (it.kind === "fight" || it.kind === "gather") ? it.take?.gold : undefined, // task 017: the fares stay in the pocket
    // task 129 (B): a stay's food topped back up at a bank-off, and a deficit no unit fits topped off
    ...(it.kind === "fight" && it.take && stayOf(name, it) ? { stay: true, refill: Object.fromEntries(Object.entries(it.take).filter(([c]) => itemOf(c)?.effects?.some((e) => e.code === "heal"))) } : {}),
    food: fed,
    fightsLeft:
      it.kind === "fight" ? (it.times > 0 ? Math.max(1, it.times - it.done) : 50)
      : it.kind === "task-loop" ? Math.max(1, ch.task_total - ch.task_progress)
      : it.kind === "offering" ? 20 // a handful of drops — sizes one food restock
      : it.kind === "train" && (it.skill === "combat" || ownTrain) ? 50 // task 029: sizes a train hunt's food (the room caps it)
      : undefined,
    note: (text) => setQueue(name, { note: text }),
  };
}

/**
 * Run ONE action of the head item. Returns true when the item is complete
 * (the completion condition is always checked first, so a satisfied item is
 * skipped and a reload never repeats finished work). Throws on failure — the
 * loop pauses the queue with the message.
 */
async function runItem(name: string, ch: Character, it: QueueItem): Promise<boolean> {
  const ctx = ctxOf(name, ch, it);
  switch (it.kind) {
    case "withdraw": {
      // task 133 (B): gold for a fare (a buy behind a paid way: the island's trader) — into the pocket at the nearest bank
      if (it.code === "gold") {
        const short = it.quantity - ch.gold;
        if (short <= 0) return true;
        const bank = pinnedAt(it) ?? nearestBank(ch);
        if (!bank) return skipItem(name, it, "no bank on the map");
        if (!isAt(ch, bank)) { ctx.note("→ bank (gold for a fare)"); await moveTo(name, bank); return false; }
        if ((bankDetails.value?.gold ?? 0) < short) return skipItem(name, it, `the bank holds ${bankDetails.value?.gold ?? 0} gold of the ${short} the fare needs`);
        ctx.note("withdraw gold for a fare");
        await step(name, () => actions.withdrawGold(name, short));
        return false;
      }
      const missing = it.quantity - invQty(ch, it.code);
      if (missing <= 0) return true;
      // The bag is a hard limit: a full inventory holding nothing BUT this item
      // can't take more — that is as done as the withdrawal can get. (A bag full
      // of other stuff instead falls through to runStep, whose bank-off clears
      // it while `keep` protects what was already withdrawn.)
      if (freeSpace(ch) === 0 && !(ch.inventory ?? []).some((sl) => sl.code && sl.quantity > 0 && sl.code !== it.code)) return true;
      // Clamp to live bank stock — runStep corrects the local signal after a
      // raced withdrawal, so an empty read here is authoritative, not stale.
      const banked = bankQty(it.code);
      if (banked <= 0) throw new Error(`bank has no ${itemName(it.code)} left`);
      const bank = pinnedAt(it) ?? nearestBank(ch);
      if (!bank) return skipItem(name, it, "no bank on the map");
      await runStep(name, ch, { kind: "withdraw", code: it.code, quantity: Math.min(missing, banked), at: bank }, ctx);
      return false;
    }
    case "buy": {
      // Done only once the purchase is recorded on the item (by id, the moment
      // npc/buy succeeds — see runStep). Checked first: a step result thrown
      // away because the head changed under it, or a restart before the item
      // is removed, must not buy twice. One buy call covers the whole quantity.
      if (it.bought) return true;
      const tile = pinnedAt(it) ?? (it.npc ? nearest("npc", it.npc, ch) : undefined);
      if (!tile) return skipItem(name, it, it.npc ? missingText("npc", it.npc, ch) : "no shop on the map (event over?)");
      const s: AcquisitionStep = { kind: "buy", code: it.code, quantity: it.quantity, npc: it.npc ?? "", cost: 0, at: tile };
      await runStep(name, ch, s, { ...ctx, bought: () => patchItem(name, it.id, { bought: true }) });
      return false; // this tick may have been the gold withdrawal; the next one sees `bought`
    }
    case "ge-buy": {
      // Task 032 (B.5): one purchase on the Grand Exchange. Done once bought (recorded before the cooldown, checked first) or
      // ended by the market's answer; the step's deposit-all brings the goods and any gold back to the bank.
      if (it.bought != null || it.ended) return true;
      const end = (why: string): true => {
        patchItem(name, it.id, { ended: why });
        dropOrder(it.order); // no decision takes it again before the next read
        log(name, `market: ${itemName(it.code)} not bought — ${why}`, "info");
        journal("market", { what: "not bought", who: name, code: it.code, order: it.order, price: it.price, why });
        return true;
      };
      const total = it.price * it.quantity;
      if (ch.gold < total) { // exactly price × quantity from the bank (the step's first deposit-all emptied the pocket)
        const bank = nearestBank(ch);
        if (!bank) return skipItem(name, it, "no bank on the map");
        if (!isAt(ch, bank)) { ctx.note("→ bank (gold for the market)"); await moveTo(name, bank); return false; }
        if ((bankDetails.value?.gold ?? 0) < total - ch.gold) return end(`the bank holds ${bankDetails.value?.gold ?? 0} gold of the ${total - ch.gold} it needs`);
        ctx.note("withdraw gold for the market");
        await step(name, () => actions.withdrawGold(name, total - ch.gold));
        return false;
      }
      const ge = nearest("grand_exchange", "grand_exchange", ch);
      if (!ge) return skipItem(name, it, "no Grand Exchange on the map");
      if (!isAt(ch, ge)) { ctx.note("→ Grand Exchange"); await moveTo(name, ge); return false; }
      // the order read again by its id: bought only at the planned price, at most what it still holds
      let o: { code: string; price: number; quantity: number };
      try {
        o = await api<{ code: string; price: number; quantity: number }>(`/grandexchange/orders/${it.order}`);
      } catch (e) {
        if (e instanceof ApiError && e.code === 404) return end("the order is gone");
        throw e;
      }
      if (o.code !== it.code || o.price !== it.price) return end(`the order asks ${o.price} now, ${it.price} was planned`);
      const q = Math.min(it.quantity, o.quantity, freeSpace(ch)); // what the order still holds, what the bag takes
      if (q < 1) return end("no room in the bag");
      ctx.note(`buy ${q} ${itemName(it.code)} at ${it.price}`);
      try {
        await step(name, async () => {
          const r = await actions.geBuy(name, it.order, q);
          patchItem(name, it.id, { bought: q }); // before the cooldown: a restart inside it must not buy again
          soldFrom(it.order, o.quantity - q);
          const paid = (r as { order?: { total_price?: number } }).order?.total_price ?? q * it.price;
          journal("spend", { who: name, what: "market", code: "gold", q: paid, for: it.id.slice(0, it.id.lastIndexOf(":")), item: it.code, units: q, price: it.price, ...(it.ref != null ? { ref: it.ref } : {}), order: it.order, ...(it.raid ? { raid: true } : {}) });
          devlog(`market: ${name} bought ${q} ${it.code} at ${it.price} (order ${it.order}${it.ref != null ? `, reference ${it.ref}` : ""}) for ${paid} gold`);
          log(name, `market: bought ${q}× ${itemName(it.code)} at ${it.price.toLocaleString("en-US")} gold`, "ok");
        });
      } catch (e) {
        if (e instanceof ApiError && [404, 434, 435, 436].includes(e.code)) return end(`the exchange answered ${e.code} (${e.message})`);
        throw e;
      }
      return false;
    }
    case "ge-bid": {
      // Task 089 (A.6, A.7): a buy order — ours taken back first (`cancel`), then placed (`quantity` at `price`; 0: the cancel alone).
      // Done once placed, taken back alone, or ended; the step's deposit-all banks the gold that came back. Refused or failing: a
      // `market` record `not placed` with the game's code, no strike, the code not bid for again for BID_HOLD_H (state/market.ts).
      if (it.placed || it.ended || (it.quantity < 1 && (it.cancelled || !it.cancel))) return true;
      const end = (why: string, status?: number): true => {
        patchItem(name, it.id, { ended: why });
        log(name, `market: a bid for ${itemName(it.code)} not placed — ${why}`, "info");
        journal("market", { what: "not placed", who: name, code: it.code, units: it.quantity, price: it.price, ...(status != null ? { status } : {}), why });
        return true;
      };
      const total = it.price * it.quantity;
      if (it.quantity > 0 && ch.gold < total) { // exactly price × quantity from the bank (the step's first deposit-all emptied the pocket)
        const bank = nearestBank(ch);
        if (!bank) return skipItem(name, it, "no bank on the map");
        if (!isAt(ch, bank)) { ctx.note("→ bank (gold for a bid)"); await moveTo(name, bank); return false; }
        if ((bankDetails.value?.gold ?? 0) < total - ch.gold) return end(`the bank holds ${bankDetails.value?.gold ?? 0} gold of the ${total - ch.gold} it needs`);
        ctx.note("withdraw gold for a bid");
        await step(name, () => actions.withdrawGold(name, total - ch.gold));
        return false;
      }
      const ge = nearest("grand_exchange", "grand_exchange", ch);
      if (!ge) return skipItem(name, it, "no Grand Exchange on the map");
      if (!isAt(ch, ge)) { ctx.note("→ Grand Exchange"); await moveTo(name, ge); return false; }
      if (it.cancel && !it.cancelled) {
        const kept = bidOf(it.cancel);
        ctx.note(`take back the bid for ${itemName(it.code)}`);
        try {
          await step(name, async () => {
            const r = (await actions.geCancel(name, it.cancel!)) as { order?: { quantity?: number; price?: number; total_price?: number } };
            patchItem(name, it.id, { cancelled: true }); // before the cooldown: a restart inside it must not cancel again
            bidGone(it.cancel!);
            const units = r.order?.quantity ?? kept?.quantity ?? 0, price = r.order?.price ?? kept?.price ?? 0, gold = r.order?.total_price ?? units * price;
            const same = kept?.at != null && new Date(kept.at).toISOString().slice(0, 10) === new Date().toISOString().slice(0, 10);
            journal("market", { what: "cancelled", who: name, code: it.code, order: it.cancel, units, price, gold, ...(same ? { same: true } : {}), why: it.quantity ? `raised to ${it.price}` : it.why ?? "the need has closed" });
            log(name, `market: took back the bid for ${units}× ${itemName(it.code)} at ${price.toLocaleString("en-US")} gold`, "ok");
          });
        } catch (e) {
          if (!(e instanceof ApiError)) throw e;
          if (e.code === 404) { patchItem(name, it.id, { cancelled: true }); bidGone(it.cancel); return false; } // gone already: filled
          return end(`the exchange answered ${e.code} to the cancel (${e.message})`, e.code);
        }
        return false;
      }
      // the code's buy orders read again: another's bid above ours now (under the max) — not placed, the decision prices anew
      try {
        const book = await api<Array<{ id: string; code: string; price: number; quantity: number; account?: string | null; created_at?: string }>>(`/grandexchange/orders?code=${it.code}&type=buy&size=100`);
        setBook(it.code, book);
        const best = Math.max(0, ...book.filter((o) => o.code === it.code && !bidOf(o.id)).map((o) => o.price));
        if (best > it.price && it.price < it.max) { patchItem(name, it.id, { ended: `another's bid at ${best} now` }); log(name, `market: a bid for ${itemName(it.code)} not placed — another's bid at ${best} now, ${it.price} planned`, "info"); return true; }
      } catch (e) {
        if (!(e instanceof ApiError)) throw e;
        return end(`the book's read answered ${e.code} (${e.message})`, e.code);
      }
      ctx.note(`bid ${it.quantity} ${itemName(it.code)} at ${it.price}`);
      try {
        await step(name, async () => {
          const r = (await actions.geBid(name, it.code, it.quantity, it.price)) as { order?: { id?: string; quantity?: number; price?: number; total_price?: number; created_at?: string } };
          const id = r.order?.id ?? "?";
          patchItem(name, it.id, { placed: id }); // before the cooldown: a restart inside it must not place again
          bidPlaced({ id, code: it.code, price: it.price, quantity: it.quantity, at: Date.parse(r.order?.created_at ?? "") || Date.now() });
          journal("market", { what: "bid", who: name, code: it.code, units: it.quantity, price: it.price, gold: r.order?.total_price ?? total, order: id, for: it.id.slice(0, it.id.lastIndexOf(":")), ...(it.why ? { why: it.why } : {}) });
          devlog(`market: ${name} placed a bid — ${it.quantity} ${it.code} at ${it.price} (order ${id}), ${total} gold locked`);
          log(name, `market: a bid — ${it.quantity}× ${itemName(it.code)} at ${it.price.toLocaleString("en-US")} gold`, "ok");
        });
      } catch (e) {
        if (!(e instanceof ApiError)) throw e;
        return end(`the exchange answered ${e.code} (${e.message})`, e.code);
      }
      return false;
    }
    case "ge-sell": {
      // Task 100: an offer — the units withdrawn at the bank; at the exchange the code's orders read again: another's buy order at `min`
      // or more filled (the highest first, at most its units and 100 a call: the gold in the pocket at once, the step's deposit-all
      // banks it), else one sell order at the price priced anew from that read. Refused or failing: a `market` record `not offered` with
      // the game's code, no strike, the code not offered again for BID_HOLD_H (state/market.ts); the rest banked by the deposit-all.
      const left = it.quantity - it.done;
      if (it.placed || it.ended || (left < 1 && (it.cancelled || !it.cancel))) return true;
      const end = (why: string, status?: number): true => {
        patchItem(name, it.id, { ended: why });
        log(name, `market: ${itemName(it.code)} not offered — ${why}`, "info");
        journal("market", { what: "not offered", who: name, code: it.code, units: left, min: it.min, ...(status != null ? { status } : {}), why });
        return true;
      };
      // task 102 (D): a stale order of ours taken back — its units come back to the bag (the next deposit-all banks them); gone already:
      // sold out since the read, the next order offers what the bank holds
      if (it.cancel && !it.cancelled) {
        const ge = nearest("grand_exchange", "grand_exchange", ch);
        if (!ge) return skipItem(name, it, "no Grand Exchange on the map");
        if (!isAt(ch, ge)) { ctx.note("→ Grand Exchange"); await moveTo(name, ge); return false; }
        const kept = sellOf(it.cancel);
        ctx.note(`take back the offer of ${itemName(it.code)}`);
        try {
          await step(name, async () => {
            const r = (await actions.geCancel(name, it.cancel!)) as { order?: { quantity?: number; price?: number } };
            patchItem(name, it.id, { cancelled: true }); // before the cooldown: a restart inside it must not take back again
            sellGone(it.cancel!);
            const units = r.order?.quantity ?? kept?.quantity ?? 0, price = r.order?.price ?? kept?.price ?? 0;
            if (kept && kept.quantity > units) journal("market", { what: "sold", code: it.code, units: kept.quantity - units, price: kept.price, gold: (kept.quantity - units) * kept.price, order: it.cancel, left: units });
            journal("market", { what: "taken back", who: name, code: it.code, units, price, order: it.cancel, ...(it.why ? { why: it.why } : {}) });
            log(name, `market: took back the offer of ${units}× ${itemName(it.code)} at ${price.toLocaleString("en-US")} gold`, "ok");
          });
        } catch (e) {
          if (!(e instanceof ApiError)) throw e;
          if (e.code === 404) { patchItem(name, it.id, { cancelled: true }); sellGone(it.cancel); return false; } // gone already: sold out
          return end(`the exchange answered ${e.code} to the take-back (${e.message})`, e.code);
        }
        return false;
      }
      const held = invQty(ch, it.code);
      if (held < left && bankQty(it.code) > 0 && freeSpace(ch) > 0) {
        const bank = nearestBank(ch);
        if (!bank) return skipItem(name, it, "no bank on the map");
        ctx.note(`withdraw ${itemName(it.code)} to offer`);
        await runStep(name, ch, { kind: "withdraw", code: it.code, quantity: Math.min(left - held, bankQty(it.code), freeSpace(ch)), at: bank }, ctx);
        return false;
      }
      const units = Math.min(left, held);
      if (units < 1) return end(`the bank holds no ${itemName(it.code)}`);
      const ge = nearest("grand_exchange", "grand_exchange", ch);
      if (!ge) return skipItem(name, it, "no Grand Exchange on the map");
      if (!isAt(ch, ge)) { ctx.note("→ Grand Exchange"); await moveTo(name, ge); return false; }
      let book: Array<{ id: string; type: "sell" | "buy"; code: string; price: number; quantity: number; account?: string | null }>;
      try {
        book = await api<typeof book>(`/grandexchange/orders?code=${it.code}&size=100`);
      } catch (e) {
        if (!(e instanceof ApiError)) throw e;
        return end(`the book's read answered ${e.code} (${e.message})`, e.code);
      }
      const mine = book.filter((o) => o.code === it.code && isOurs(o.account));
      const into = book.filter((o) => o.type === "buy" && o.code === it.code && o.price >= it.min && o.quantity > 0 && !mine.includes(o)).sort((a, b) => b.price - a.price || (a.id < b.id ? -1 : 1))[0];
      try {
        if (into) {
          const q = Math.min(units, into.quantity, 100);
          ctx.note(`sell ${q} ${itemName(it.code)} into a buy order at ${into.price}`);
          await step(name, async () => {
            const r = (await actions.geFill(name, into.id, q)) as { order?: { total_price?: number } };
            patchItem(name, it.id, { done: it.done + q }); // before the cooldown: a restart inside it must not sell again
            const gold = r.order?.total_price ?? q * into.price;
            journal("market", { what: "filled into", who: name, code: it.code, units: q, price: into.price, gold, order: into.id });
            devlog(`market: ${name} sold ${q} ${it.code} into a buy order at ${into.price} (order ${into.id}) for ${gold} gold`);
            log(name, `market: sold ${q}× ${itemName(it.code)} into a buy order at ${into.price.toLocaleString("en-US")} gold`, "ok");
          });
          return false;
        }
        // fills only: the rest banked — none sold at all, the buy order gone since the read: a record (the hold), never a loop
        if (!it.price) { if (!it.done) return end(`no buy order at ${it.min} or more now`); patchItem(name, it.id, { ended: "no buy order at the min now; no sell order planned" }); return true; }
        if (mine.some((o) => o.type === "sell")) return end("one of ours stands for it already");
        const ask = Math.min(...book.filter((o) => o.type === "sell" && o.code === it.code && o.quantity > 0 && !mine.includes(o)).map((o) => o.price));
        // task 102 (D): a stale order's next one goes under ours (stepDown); at its min, at the min
        const p = offerPrice(Number.isFinite(ask) ? ask : undefined, it.ref, it.min), price = it.under != null ? stepDown(p, it.under, it.min) ?? Math.max(it.min, it.under) : p;
        if (price == null) return end("no ask and no reference");
        ctx.note(`offer ${units} ${itemName(it.code)} at ${price}`);
        await step(name, async () => {
          const r = (await actions.geSell(name, it.code, units, price)) as { order?: { id?: string; total_price?: number; created_at?: string } };
          const id = r.order?.id ?? "?";
          patchItem(name, it.id, { placed: id, done: it.done + units }); // before the cooldown: a restart inside it must not offer again
          sellPlaced({ id, code: it.code, price, quantity: units, at: Date.parse(r.order?.created_at ?? "") || Date.now() }); // task 102: its age
          journal("market", { what: "offer", who: name, code: it.code, units, price, gold: units * price, order: id, for: it.id.slice(0, it.id.lastIndexOf(":")), ...(it.why ? { why: it.why } : {}) });
          devlog(`market: ${name} offered ${units} ${it.code} at ${price} (order ${id})`);
          log(name, `market: offered ${itemName(it.code)} ×${units} at ${price.toLocaleString("en-US")}`, "ok");
        });
      } catch (e) {
        if (!(e instanceof ApiError)) throw e;
        return end(`the exchange answered ${e.code} (${e.message})`, e.code);
      }
      return false;
    }
    case "sell": {
      const left = it.quantity - it.done;
      if (left <= 0) return true;
      const held = invQty(ch, it.code);
      if (held > 0) {
        const seller = it.npc ?? npcForSell(it.code)?.code;
        const tile = pinnedAt(it) ?? (seller ? nearest("npc", seller, ch) : undefined);
        if (!tile) return skipItem(name, it, seller ? missingText("npc", seller, ch) : `no merchant buys ${itemName(it.code)}`);
        if (!isAt(ch, tile)) { ctx.note("→ merchant"); await moveTo(name, tile); return false; }
        const qty = Math.min(held, left);
        ctx.note(`sell ${itemName(it.code)}`);
        await step(name, async () => {
          const r = await actions.npcSell(name, it.code, qty);
          // task 041 (A.5): a sale is a `sale` record, as a purchase is a `spend` one
          journal("sale", { who: name, npc: seller, code: it.code, q: qty, gold: (r as { transaction?: { total_price?: number } }).transaction?.total_price, for: it.id.slice(0, it.id.lastIndexOf(":")) });
          patchItem(name, it.id, { done: it.done + qty }); // task 047b: at the echo — lost, the bank's kept units would be sold too
        });
        return false;
      }
      // Hand empty — pull more stock from the bank, one bag-sized piece at a time.
      const banked = bankQty(it.code);
      if (banked > 0) {
        if (freeSpace(ch) === 0) { await bankOff(name, [it.code], ctx.note); return false; } // bag full of other stuff
        const bank = nearestBank(ch);
        if (!bank) return skipItem(name, it, "no bank on the map");
        await runStep(name, ch, { kind: "withdraw", code: it.code, quantity: Math.min(banked, left, freeSpace(ch)), at: bank }, ctx);
        return false;
      }
      if (it.partial) return true;
      throw new Error(`nothing left to sell — no ${itemName(it.code)} in hand or bank`);
    }
    case "recycle": {
      const left = it.quantity - it.done;
      if (left <= 0) return true;
      const held = invQty(ch, it.code);
      if (held > 0) {
        const skill = it.skill ?? itemOf(it.code)?.craft?.skill;
        const tile = pinnedAt(it) ?? (skill ? nearest("workshop", skill, ch) : undefined);
        if (!tile) return skipItem(name, it, `no workshop recycles ${itemName(it.code)}`);
        if (!isAt(ch, tile)) { ctx.note("→ workshop"); await moveTo(name, tile); return false; }
        const qty = Math.min(held, left);
        ctx.note(`recycle ${itemName(it.code)}`);
        // task 047b: counted at the echo — a restart inside the cooldown would recycle the step's copies again, or end it short
        await step(name, async () => { await actions.recycle(name, it.code, qty); patchItem(name, it.id, { done: it.done + qty }); });
        return false;
      }
      // Hand empty — pull more stock from the bank, one bag-sized piece at a time.
      const banked = bankQty(it.code);
      if (banked > 0) {
        if (freeSpace(ch) === 0) { await bankOff(name, [it.code], ctx.note); return false; } // bag full of other stuff
        const bank = nearestBank(ch);
        if (!bank) return skipItem(name, it, "no bank on the map");
        await runStep(name, ch, { kind: "withdraw", code: it.code, quantity: Math.min(banked, left, freeSpace(ch)), at: bank }, ctx);
        return false;
      }
      throw new Error(`nothing left to recycle — no ${itemName(it.code)} in hand or bank`);
    }
    case "delete": {
      // task 063 (E): a marked code with no way out, for good — the bag's copies deleted (counted at the echo, as a recycle's),
      // then the next bagful withdrawn; the bank holding none ends it. Only the planner's step writes it, only for a marked code.
      const left = it.quantity - it.done;
      if (left <= 0) return true;
      const held = invQty(ch, it.code);
      if (held > 0) {
        const qty = Math.min(held, left);
        ctx.note(`delete ${itemName(it.code)}`);
        await step(name, async () => {
          await actions.deleteItem(name, it.code, qty);
          patchItem(name, it.id, { done: it.done + qty });
          journal("delete", { who: name, code: it.code, quantity: qty });
        });
        return false;
      }
      const banked = bankQty(it.code);
      if (banked <= 0) return true;
      if (freeSpace(ch) === 0) { await bankOff(name, [it.code], ctx.note); return false; } // bag full of other stuff
      const bank = nearestBank(ch);
      if (!bank) return skipItem(name, it, "no bank on the map");
      await runStep(name, ch, { kind: "withdraw", code: it.code, quantity: Math.min(banked, left, freeSpace(ch)), at: bank }, ctx);
      return false;
    }
    case "use": {
      // task 137 (B): a listed objective's teleport potions — the bag's used one a call (counted at the echo, which lands it: the next is used
      // from there), then the next bagful withdrawn; the bank holding none ends it. A use refused on the landing tile (490): a tile off between
      // two (`off`); another refusal of the use's own (its item, its conditions) is one line and ends it, the bag banked at the next reset.
      const left = it.quantity - it.done;
      if (left <= 0) return true;
      if (invQty(ch, it.code) > 0) {
        const to = landingOf(it.code), off = it.off && to && isAt(ch, to) ? besideOf(to, ch) : undefined, back = to ? fareBack(to) : 0;
        // a landing behind a paid way (the Sandwhisper's: the island, the boat 1,000 each way) — the way back's fare in the pocket first, as
        // the island's own workers hold it (no deposit sweeps it there: wayBackFare)
        if (back > ch.gold) {
          const bank = nearestBank(ch), short = back - ch.gold;
          if (!bank) return skipItem(name, it, "no bank on the map");
          if (!isAt(ch, bank)) { ctx.note("→ bank (gold for the way back)"); await moveTo(name, bank); return false; }
          if ((bankDetails.value?.gold ?? 0) < short) return skipItem(name, it, `the bank holds ${bankDetails.value?.gold ?? 0} gold of the ${short} the way back from ${itemName(it.code)}'s landing needs`);
          ctx.note("withdraw gold for the way back");
          await step(name, () => actions.withdrawGold(name, short));
          return false;
        }
        if (it.off && to && isAt(ch, to)) {
          if (!off) return skipItem(name, it, `the game refuses a use on the landing tile and no tile beside it is reached`);
          ctx.note("a tile off the landing"); await moveTo(name, off); return false;
        }
        ctx.note(`use ${itemName(it.code)}`);
        try {
          await step(name, async () => { await actions.use(name, it.code, 1); patchItem(name, it.id, { done: it.done + 1 }); });
        } catch (e) {
          if (!(e instanceof ApiError) || ![404, 476, 478, 490, 496].includes(e.code)) throw e;
          if (e.code === 490 && !it.off) { log(name, `${itemName(it.code)}: the game refuses a use on its landing tile (${e.message}) — a tile off between two`, "info"); patchItem(name, it.id, { off: true }); return false; }
          return skipItem(name, it, `the game refused the use of ${itemName(it.code)}: ${e.code} ${e.message}`);
        }
        echo("use", it.code);
        return false;
      }
      const banked = bankQty(it.code);
      if (banked <= 0) return true;
      if (freeSpace(ch) === 0) { await bankOff(name, [it.code], ctx.note); return false; } // bag full of other stuff
      const bank = nearestBank(ch);
      if (!bank) return skipItem(name, it, "no bank on the map");
      await runStep(name, ch, { kind: "withdraw", code: it.code, quantity: Math.min(banked, left, freeSpace(ch)), at: bank }, ctx);
      return false;
    }
    case "gather": {
      if (it.times > 0 && it.done >= it.times) return true; // times 0 = forever
      const tile = pinnedAt(it) ?? nearest("resource", it.resource, ch);
      if (!tile) return skipItem(name, it, missingText("resource", it.resource, ch));
      // Bank-gear self-heal: keep the best gathering set the bank holds on
      // (memoized per bank reference — free when nothing changed).
      if (it.gear) {
        const skill = resourceOf(it.resource)?.skill;
        const job: GearJob = { kind: "gather", skill: skill ?? "" }, desired = skill ? midJob(name, job, desiredForJob(name, ch, job)) : undefined;
        if (desired && (await gearSwapStep(name, ch, desired, ctx)) === "acted") return false;
      }
      const s: AcquisitionStep = { kind: "gather", code: it.code, quantity: Math.max(1, it.times - it.done), resource: it.resource, level: 0, at: tile };
      const r = await runStep(name, ch, s, ctx);
      if (r.did === "acted") patchItem(name, it.id, { done: it.done + 1 });
      return false;
    }
    case "craft": {
      const infinite = it.quantity === 0; // 0 = ∞: craft while the bank can feed the recipe
      if (!infinite && it.done >= it.quantity) return true;
      // already have them; task 063 (D.3): said, so a planner step that made none ends with its reason (a piece the bank refused)
      if (!infinite && it.done === 0 && invQty(ch, it.code) >= it.quantity) return skipItem(name, it, `${name}'s bag holds ${invQty(ch, it.code)} already${noSlotFor([it.code]).length ? " (the bank has no slot for it)" : ""}`);
      const recipe = itemOf(it.code)?.craft;
      if (infinite && !recipe) throw new Error(`${itemName(it.code)} has no recipe`);
      const per = Math.max(1, recipe?.quantity ?? 1);
      // The working batch, in recipe runs: finite = whatever is left; ∞ = a
      // bagful of materials (the withdraw → craft → deposit cycle per bagful).
      const matsPerRun = Math.max(1, (recipe?.items ?? []).reduce((sum, g) => sum + g.quantity, 0));
      // task 050 (A.1): the bag holds what the run makes — the game checks it after the craft (a full bag of trout cooks, 191
      // milk → 382 cheese is a 497), so a run takes the room of its materials or its products, the more; after a 497 with only
      // its materials in the bag (`full`), of both (A.2)
      const room = it.full ? matsPerRun + per : Math.max(matsPerRun, per);
      // task 063 (A): what the bank has no slot for rides along (a swap's pieces) — the batch is the room the bag has beside it,
      // not a whole bag; only a bag with no room for one run and nothing bankable ends the item (bankOff's BankFullError)
      const aboard = noSlotFor((ch.inventory ?? []).filter((s) => s.code && s.quantity > 0 && !recipe?.items.some((g) => g.code === s.code)).map((s) => s.code));
      const refused = (ch.inventory ?? []).reduce((t, s) => t + (s.code && aboard.includes(s.code) ? s.quantity : 0), 0);
      const bagTimes = Math.max(1, Math.floor((ch.inventory_max_items - refused) / room));
      const wantTimes = infinite ? bagTimes : Math.ceil((it.quantity - it.done) / per);
      const left = wantTimes * per;
      // Materials ran out mid-chain: pull the next batch from the bank, clamped
      // to what hand + bank can still supply. In ∞ mode an empty bank is the
      // finish line — deposit the produce, then the item completes.
      if (recipe && craftableTimes(ch, it.code, left) <= 0) {
        const supplyTimes = Math.min(wantTimes, ...recipe.items.map((g) => Math.floor((invQty(ch, g.code) + bankQty(g.code)) / g.quantity)));
        if (infinite && supplyTimes <= 0) {
          if (it.done <= 0) throw new Error(`no materials for ${itemName(it.code)} in the bank`);
          if (invCount(ch) > 0) { await bankOff(name, undefined, ctx.note); return false; }
          return true;
        }
        // A finite order with zero feasible runs: fail NOW, naming the missing
        // ingredient — don't withdraw the ingredients that do exist only to be
        // rejected at the workshop.
        if (!infinite && supplyTimes <= 0) {
          const short = recipe.items
            .filter((g) => Math.floor((invQty(ch, g.code) + bankQty(g.code)) / g.quantity) <= 0)
            .map((g) => `${itemName(g.code)} (need ${g.quantity})`);
          if (it.wait) {
            // Pipelined craft (the deleted hive's `wait`): the producers are still
            // filling the bank — hold and look again. A stop stays responsive
            // through the 1 s slices.
            ctx.note(`waiting for ${short.join(", ")}`);
            for (let i = 0; i < 15 && !stopFlags.has(name); i++) await sleep(1000);
            return false;
          }
          throw new Error(`no ${short.join(", ")} for ${itemName(it.code)} in bag + bank`);
        }
        const batch = Math.max(1, Math.min(supplyTimes, bagTimes));
        const ing = recipe.items.find((g) => g.quantity * batch > invQty(ch, g.code) && bankQty(g.code) > 0);
        if (ing) {
          // The whole batch (every ingredient) must fit in the bag — deposit
          // the produce and leftovers first, then withdraw fresh.
          const needTotal = recipe.items.reduce((sum, g) => sum + Math.max(0, g.quantity * batch - invQty(ch, g.code)), 0);
          if (needTotal > freeSpace(ch)) {
            if (invCount(ch) === 0) throw new Error(`one ${itemName(it.code)} batch doesn't fit the bag`);
            await bankOff(name, undefined, ctx.note);
            return false;
          }
          const bank = nearestBank(ch);
          if (!bank) return skipItem(name, it, "no bank on the map");
          const qty = Math.min(ing.quantity * batch - invQty(ch, ing.code), bankQty(ing.code));
          await runStep(name, ch, { kind: "withdraw", code: ing.code, quantity: qty, at: bank }, ctx);
          return false;
        }
      }
      const skill = it.skill ?? recipe?.skill;
      const tile = pinnedAt(it) ?? (skill ? nearest("workshop", skill, ch) : undefined);
      if (!tile) return skipItem(name, it, `no workshop for ${itemName(it.code)}`);
      const s: AcquisitionStep = { kind: "craft", code: it.code, quantity: left, skill: skill ?? "", level: 0, at: tile };
      try {
        await runStep(name, ch, s, { ...ctx, crafted: (n) => patchItem(name, it.id, { done: it.done + n }) }); // task 047b: at the echo
      } catch (e) {
        // task 050 (A.2): a 497 with only its materials in the bag is never repeated as it was — runLoop banks the bag and the
        // batch is re-sized (`full`); a second ends the item paused, so the planner blocks the step at once
        const cur = characters.value[name] ?? ch;
        if (!isInventoryFull(e) || !recipe || !cur.inventory.every((x) => !x.code || recipe.items.some((g) => g.code === x.code))) throw e;
        if (it.full) throw new Error(`${itemName(it.code)}: the inventory is full again with only its materials in the bag (497)`);
        patchItem(name, it.id, { full: true });
        throw e;
      }
      return false;
    }
    case "train": {
      const who = it.for ? characters.value[it.for] : ch; // a helper's target is the crafter's level
      if (!who) return skipItem(name, it, `no character ${it.for}`);
      const lv = skillLevel(who, it.skill);
      if (it.levels && it.from == null) { patchItem(name, it.id, { from: lv }); return false; }
      // task 029: the planner's runs are made — the last batch's products recycled first (runTrainCraft's first move)
      if (it.runs && (it.done ?? 0) >= it.runs) return !(trainSpare(ch, it) > 0) || runTrainCraft(name, ch, it, ctx);
      const target = it.levels ? (it.from ?? lv) + it.levels : it.toLevel;
      if (target > 0 && lv >= target) return true;
      return runTrainCraft(name, ch, it, ctx);
    }
    case "fight": {
      if (it.times > 0 && it.done >= it.times) return true; // times 0 = forever
      const m = monsterOf(it.monster);
      // task 071 (B): a raid's tile is its raid's — the static one (the toll's way in is runParty's: a fare after a loss); task 073
      // (C): a party's boss with no route now (a loss spent its key) its static one too — runParty takes the next key from the bank
      const tile = m ? (it.party?.raid ? catalog().maps.find((t) => t.interactions?.content?.type === "raid" && t.interactions.content.code === it.party!.raid!.code) : nearest("monster", it.monster, ch) ?? (it.party ? catalog().maps.find((t) => t.interactions?.content?.type === "monster" && t.interactions.content.code === it.monster) : undefined)) : undefined;
      if (!m || !tile) {
        // task 110 (A.3): behind a fare a lost fight wakes on the mainland with the way back's fare alone — the trip ended by the loss
        if (lostLast.get(name) === it.id) {
          tripEnd(name, it.id, "loss");
          keepTally(name, it.id, it.monster);
        }
        return skipItem(name, it, missingText(it.party?.raid ? "raid" : "monster", it.party?.raid?.code ?? it.monster, ch));
      }
      if (it.party) return runParty(name, ch, it, m, tile, ctx); // task 039c: a boss fought by the party
      // Bank-gear self-heal: when something better landed in the bank, detour
      // and swap (memoized per bank reference — free when nothing changed).
      // Planned-but-unowned utility potions get brewed (provisionPotions).
      if (await recoverFirst(name, ch, ctx)) return false; // task 025: at 1 HP after a loss no piece comes off (483)
      if (it.gear) {
        const desired = plannedSet(name, ch, it, it.take) ?? desiredForJob(name, ch, { kind: "fight", monster: it.monster }, it.take);
        // task 014, settled points 1 and 4: an owned step's utility slots are its reset's — a round never refills them
        // from the bank, and nothing is brewed (provisionPotions is for the items the planner does not write)
        const round = midJob(name, { kind: "fight", monster: it.monster }, it.take && desired ? Object.fromEntries(Object.entries(desired).filter(([g]) => !g.startsWith("utility"))) : desired);
        if (round && (await gearSwapStep(name, ch, round, ctx)) === "acted") return false;
        if (!it.take && desired && (await provisionPotions(name, ch, desired, ctx)) === "acted") return false;
      }
      // task 136 (B): a take past a slot's stack rides in the bag — put on as the worn stack drains, no bank trip (runParty's topUp)
      const top = it.take && !noTopUp.has(it.id) ? topUp(ch, it.take) : undefined;
      if (top) {
        ctx.note(`top up ${itemName(top.code)} ×${top.quantity} from the bag`);
        try {
          await step(name, () => actions.equip(name, top.code, top.slot, top.quantity));
        } catch (e) {
          if (!(e instanceof ApiError) || isOutage(e) || e.code === 486) throw e; // an outage and a 486 are held and retried (runLoop)
          noTopUp.add(it.id);
          log(name, `the game refused to top up ${itemName(top.code)} from the bag (${e.code}): the slot rides as it is`, "bad");
        }
        return false;
      }
      ctx.note(`fighting ${it.done + 1}${it.times > 0 ? `/${it.times}` : ""}`);
      const out = await fightRound(name, ch, m, tile, tripTally(name, it.id, it.monster), ctx);
      // task 014, settled point 5: running dry is the end of the step, not a failure; task 110 (A.2): so is a stack too short for one
      // more fight where the same set with its take whole passes (12-14: Fourth's 6 Greater Health of 92, "forecast 0% at the gate")
      const dry = out === "no-win" && it.take ? (ranDry(ch, it.take) ? "its potions or food are gone" : shortOf(ch, it.take, m)) : undefined;
      if (dry) {
        log(name, `ran dry after ${it.done} fights vs ${m.name}: ${dry} and the fresh forecast is no win — the step ends`, "info");
        tripEnd(name, it.id, "dry"); // task 108 (E)
        if (lostLast.get(name) === it.id) keepTally(name, it.id, it.monster);
        return true;
      }
      // task 025, settled point 2: a refusal at the gate or the brake ends the item and blocks the monster for this character
      // (until its set or level changes or 24 h pass) — no pause, no strike
      if (out === "no-win") return refusedFight(name, ch, m, it.take);
      if (out === "brake") return braked(name, m);
      if (out === "won") patchItem(name, it.id, { done: it.done + 1 });
      if (out === "won" && it.id.startsWith("pl:int:event:")) echo("combat_kill", m.code); // task 110 (A.4): the demand counted as made
      if (out === "lost") log(name, lostLine(name, it.id), "bad");
      if (out === "won" || out === "lost") lostLast.set(name, out === "lost" ? it.id : "");
      return false;
    }
    case "deposit-all": {
      // done: nothing in the bag the bank has a slot for (task 015, settled point 1: the rest stays) and pockets empty
      const codes = (ch.inventory ?? []).filter((s) => s.code && s.quantity > 0).map((s) => s.code);
      if (noSlotFor(codes).length === codes.length && ch.gold <= wayBackFare(ch)) return true; // task 095 (E3): the way back's fare stays
      const bank = nearestBank(ch);
      if (!bank) return skipItem(name, it, "no bank on the map");
      ctx.note("→ bank (deposit)");
      if (await moveTo(name, bank)) await depositAll(name);
      return false;
    }
    case "gear": {
      const take = takeOf(name, it);
      const desired = it.desired ?? plannedSet(name, ch, it, take) ?? (it.job ? desiredForJob(name, ch, it.job, take) : undefined);
      if (it.reset) {
        // Full bank reset. Fight jobs always get a set (best-effort when no
        // winnable one exists) — desired is only missing for an UNKNOWN
        // monster, and stripping naked for that would be pointless.
        if (!desired && it.job?.kind === "fight") {
          throw new Error(`can't plan gear vs ${monsterOf(it.job.monster)?.name ?? it.job.monster} — unknown monster`);
        }
        if (ch.hp < ch.max_hp / 4 && (await recoverFirst(name, ch, ctx))) return false; // task 110 (A.6): after a loss it rests before it unequips (483)
        // Utility strip as an UNDERLAY: a fight set's potion picks override it.
        // task 065 (B): a worn piece handed to a fighter (`off`) is banked here, whatever the job's own solve would keep
        const total = withOff(ch, { ...RESET_UTILITY_STRIP, ...(heldSet(name, ch, it.id, desired) ?? stripAllMap()) }, it.off);
        // task 142 (D): a worn wisdom artifact leaves only here, at the reset's bank visit, where the job's XP is not asked
        if ((await gearSwapStep(name, ch, total, ctx, { reset: true, utility: take, gold: take?.gold, unpin: !!it.job && unpinned(name, it.job) })) === "acted") return false;
        // task 014, settled point 4: an owned step's reset puts exactly its planned potions on (utility, above) and its
        // planned food into the bag — task 015, settled point 7: never more than half the bag, whatever the item says (task 029, B.3);
        // task 129 (B): a stay's whole take (the plan sized it in the bag's room after the drops)
        // task 098 (B): the toll first — what the member cannot fight without: its way in and back (a teleport), its key, a carried
        // item — then the potions and the food; a withdrawal keeps a unit of room, so a bag short of the plan costs the last
        // potions and never fills (a full bag fights nothing)
        const stay = stayOf(name, it);
        for (const [code, q] of Object.entries(take ?? {}).sort((a, b) => +eaten(a[0]) - +eaten(b[0]))) {
          if (code === "gold") {
            // task 017, settled point 6: the trip's fares into the pocket (the swap above left them there); a bank that
            // cannot pay them is no pause — the field item finds no route and ends with one line
            const short = q - ch.gold, bank = nearestBank(ch);
            if (short > 0 && bank && (bankDetails.value?.gold ?? 0) >= short) {
              if (!isAt(ch, bank)) { await moveTo(name, bank); return false; }
              ctx.note("withdraw the fares");
              await step(name, () => actions.withdrawGold(name, short));
              return false;
            }
            continue;
          }
          // task 082 (B): a potion's take past its slot's stack rides in the bag (runParty tops the slot up from it)
          const short = itemOf(code)?.type === "utility" ? q - wornQty(ch, code) - invQty(ch, code) : (stay ? q : Math.min(q, Math.floor(ch.inventory_max_items / 2))) - invQty(ch, code), banked = bankQty(code), bank = nearestBank(ch);
          if (short > 0 && banked > 0 && freeSpace(ch) > 1 && bank) {
            await runStep(name, ch, { kind: "withdraw", code, quantity: Math.min(short, banked, freeSpace(ch) - 1), at: bank }, ctx);
            return false;
          }
        }
        return true;
      }
      if (!desired) return true; // no set for this job (unknown monster / job "none") — keep current
      return (await gearSwapStep(name, ch, desired, ctx)) === "done";
    }
    case "claim": {
      // A reward that does not fit the bag answers 497: runLoop's full-bag path banks the bag, then this goes on.
      const row = pendingRewards.value[0];
      const got = (it.got ?? []).filter((c) => (c === "gold" ? ch.gold - wayBackFare(ch) : invQty(ch, c)) > 0); // task 095 (E3): the way back's fare stays
      if (!row && !got.length) return true;
      const bank = nearestBank(ch);
      if (!bank) return skipItem(name, it, "no bank on the map");
      if (!isAt(ch, bank)) { ctx.note("→ bank to claim rewards"); await moveTo(name, bank); return false; }
      if (row) {
        ctx.note(`claim: ${row.description}`);
        if (row.source === "grand_exchange" && row.gold) notIncome(`claim_item/${row.id}`); // task 100: a sold order's gold is no income
        await step(name, () => actions.claimItem(name, row.id));
        patchItem(name, it.id, { got: [...new Set([...(it.got ?? []), ...row.items.map((x) => x.code), ...(row.gold ? ["gold"] : [])])] });
        const what = row.items.map((x) => `${x.quantity}× ${x.code}${itemOf(x.code)?.subtype === "bag" ? ` (${(itemOf(x.code)?.effects ?? []).map((e) => `${e.code} ${e.value} each`).join(", ")})` : ""}`);
        devlog(`claim ${name}: ${row.description} — ${[...what, ...(row.gold ? [`${row.gold} gold`] : [])].join(", ") || "nothing"}`);
        journal("ach", { claim: row.description, who: name, items: Object.fromEntries(row.items.map((x) => [x.code, x.quantity])), gold: row.gold || undefined });
        // task 089 (A.6, A.8): a bid's fill — the units the order filled, at its price: a `filled` record and its `spend` (the gold was
        // locked, so counted in the day it was placed: `bid` keeps it out of the day's purse again)
        if (row.source === "grand_exchange") for (const x of row.items) {
          const o = bidOf(row.source_id) ?? bidsFor(x.code)[0], gold = o ? o.price * x.quantity : undefined;
          journal("market", { what: "filled", who: name, code: x.code, units: x.quantity, ...(o ? { price: o.price, gold, order: o.id } : {}), pending: row.id });
          if (o) journal("spend", { who: name, what: "market", code: "gold", q: gold, item: x.code, units: x.quantity, price: o.price, order: o.id, bid: true });
          devlog(`market: ${name} claimed a fill — ${x.quantity} ${x.code}${o ? ` at ${o.price} (order ${o.id})` : ""}`);
        }
        log(name, `claimed ${row.description}`, "ok");
        return false;
      }
      const items = got.filter((c) => c !== "gold").map((code) => ({ code, quantity: invQty(ch, code) }));
      ctx.note("deposit what was claimed");
      // task 015: a code the bank has no slot for stays in the bag, and the claim no longer waits for it
      const left = items.length ? await deposit(name, items) : (await step(name, () => actions.depositGold(name, ch.gold - wayBackFare(ch))), []);
      if (left.length) patchItem(name, it.id, { got: (it.got ?? []).filter((c) => !left.includes(c)) });
      return false;
    }
    case "expand": {
      // Task 015, settled point 5: one bank expansion. Done once bought (recorded before the cooldown, checked first).
      if (it.bought) return true;
      const bank = nearestBank(ch);
      if (!bank) return skipItem(name, it, "no bank on the map");
      if (!isAt(ch, bank)) { ctx.note("→ bank to buy an expansion"); await moveTo(name, bank); return false; }
      const d = bankDetails.value;
      const price = d?.next_expansion_cost ?? it.price;
      if (price > it.price) return skipItem(name, it, `the next expansion costs ${price.toLocaleString("en-US")} gold, ${it.price.toLocaleString("en-US")} was agreed`);
      // the game takes the price from the character's gold (docs/api/openapi.json: 492 "the character does not have enough gold")
      if (ch.gold < price) {
        const missing = price - ch.gold;
        if ((d?.gold ?? 0) < missing) throw new Error(`not enough gold in the bank for a bank expansion (${price.toLocaleString("en-US")})`);
        ctx.note("withdraw gold");
        await step(name, () => actions.withdrawGold(name, missing));
        return false;
      }
      ctx.note("buy a bank expansion");
      let paid = price;
      await step(name, async () => {
        const r = await actions.buyExpansion(name);
        patchItem(name, it.id, { bought: true }); // before the cooldown: a restart inside it must not buy again
        paid = (r as { transaction?: { price?: number } }).transaction?.price ?? price;
      });
      // the echo carries no bank details: one read of them (a purchase is rare); unread, the slots +20 and the price doubled
      // (the ladder the log shows: 7,000 → 14,000 → 28,000)
      const local = d && { ...d, slots: d.slots + 20, expansions: d.expansions + 1, next_expansion_cost: 2 * paid };
      bankDetails.value = await api<BankDetails>("/my/bank").catch(() => local ?? null);
      const after = bankDetails.value;
      const text = `bought a bank expansion for ${paid.toLocaleString("en-US")} gold: slots ${d?.slots ?? "?"} → ${after?.slots ?? "?"}, the next costs ${after?.next_expansion_cost?.toLocaleString("en-US") ?? "?"}`;
      devlog(`plan: bank — ${name} ${text}`);
      journal("bank", { what: "bought", who: name, price: paid, slots: [d?.slots, after?.slots], next: after?.next_expansion_cost, gold: after?.gold });
      log(name, text, "ok");
      return false;
    }
    case "offering":
      return runOffering(name, ch, it, ctx);
    case "task-loop": {
      // accept → work → turn in, repeated. One completed task = one `done`.
      if (it.times > 0 && it.done >= it.times) return true; // times 0 = forever
      if (!ch.task) {
        const at = await goToMaster(name, ch, it.master, ctx.note);
        if (at === "missing") return skipItem(name, it, `no ${it.master} tasks master on the map`);
        if (at === "there") {
          ctx.note(`task ${it.done + 1}${it.times > 0 ? `/${it.times}` : ""}: accepting`);
          await step(name, () => actions.taskNew(name));
        }
        return false; // the echo sets ch.task → next tick starts working it
      }
      // Turn-in is checked BEFORE the work engine (which treats a finished
      // task as "item complete") — completing here is what advances the loop.
      if (ch.task_total - ch.task_progress <= 0) {
        const at = await goToMaster(name, ch, ch.task_type === "items" ? "items" : "monsters", ctx.note);
        if (at === "missing") return skipItem(name, it, "no tasks master on the map");
        if (at === "there") {
          ctx.note("turning in the task");
          await step(name, () => actions.taskComplete(name));
          patchItem(name, it.id, { done: it.done + 1 });
          log(name, `task ${it.done + 1}${it.times > 0 ? `/${it.times}` : ""} turned in — rewards collected`, "ok");
        }
        return false;
      }
      return runWorkTask(name, ch, it, ctx);
    }
    case "task-visit": {
      // Task 027d: one visit to the tasks master — a finished task turned in, the step's cancel while it is the task held,
      // a monsters task taken when none is held; done once it holds an unfinished task
      if (it.done) return true;
      const finished = !!ch.task && ch.task_progress >= ch.task_total;
      if (finished || !ch.task) {
        const type = finished && ch.task_type === "items" ? "items" : "monsters";
        const at = await goToMaster(name, ch, type, ctx.note);
        if (at === "missing") return skipItem(name, it, `no ${type} tasks master on the map`);
        if (at === "there") {
          ctx.note(finished ? "turning in the task" : "taking a monsters task");
          if (finished) log(name, `task ${ch.task} turned in — rewards collected`, "ok");
          await step(name, () => (finished ? actions.taskComplete(name) : actions.taskNew(name)));
        }
        return false;
      }
      if (it.cancel && ch.task === it.cancel) {
        const r = await cancelTask(name, ch, ctx, "the plan's visit");
        if (r !== "done") { log(name, `task ${ch.task} kept — ${r} to cancel it`, "bad"); patchItem(name, it.id, { cancel: undefined }); }
        return false;
      }
      patchItem(name, it.id, { done: 1 });
      return true;
    }
    case "task-bank":
      return runTaskBank(name, ch, it, ctx);
  }
}

/** Task 129 (A): one action of the planner's items tasks from the bank (plan/queue.ts `task-bank`). A finished task turned in at its master,
 *  an items task taken at the items master; the held monsters task the step names given back for a coin; an items task `fill` holds units
 *  of: its units in the bag traded at the items master once they make its count (or fill the bag), else a withdrawal of it, else its
 *  recipe's materials withdrawn and crafted at the workshop — `fill` counting down what the bank may still give; one it does not hold
 *  enough of given back for a coin while `coins` last. A monsters task the step does not name, or no coin, ends the item. */
async function runTaskBank(name: string, ch: Character, it: Extract<QueueItem, { kind: "task-bank" }>, ctx: StepCtx): Promise<boolean> {
  if (it.done >= it.times) return true;
  const fin = !!ch.task && ch.task_progress >= ch.task_total;
  if (fin || !ch.task) {
    const type = fin && ch.task_type === "monsters" ? "monsters" : "items";
    const at = await goToMaster(name, ch, type, ctx.note);
    if (at === "missing") return skipItem(name, it, `no ${type} tasks master on the map`);
    if (at === "there") {
      ctx.note(fin ? "turning in the task" : "taking an items task");
      if (fin) log(name, `task ${ch.task} turned in — rewards collected`, "ok");
      await step(name, () => (fin ? actions.taskComplete(name) : actions.taskNew(name)));
      if (fin) patchItem(name, it.id, { done: it.done + 1 });
    }
    return false;
  }
  const giveBack = async (why: string): Promise<boolean> => {
    if (it.coins < 1) { log(name, `task ${ch.task} kept — no coin left to give it back (${why})`, "info"); return true; }
    const r = await cancelTask(name, ch, ctx, why);
    if (r !== "done") { log(name, `task ${ch.task} kept — ${r} to cancel it`, "bad"); return true; }
    patchItem(name, it.id, { coins: it.coins - 1, cancel: undefined });
    return false;
  };
  if (ch.task_type !== "items") return it.cancel === ch.task ? giveBack("an items task gives more") : true;
  const code = ch.task, left = ch.task_total - ch.task_progress, held = invQty(ch, code), fill = it.fill[code] ?? 0;
  // `fill` counts down what is traded (the bag's units are part of it: a spawn's reset that banks them takes nothing off)
  if (fill < left) return giveBack(`the bank does not fill ${itemName(code)}`);
  if (held >= left || (held > 0 && freeSpace(ch) <= 1)) {
    await handOver(name, ch, it, ctx);
    const traded = (characters.value[name]?.task === code ? characters.value[name]!.task_progress : ch.task_total) - ch.task_progress;
    if (traded > 0) patchItem(name, it.id, { fill: { ...it.fill, [code]: Math.max(0, fill - traded) } });
    return false;
  }
  const bank = nearestBank(ch), need = Math.min(left, fill) - held;
  if (!bank) return skipItem(name, it, "no bank on the map");
  // its one craft (the plan's `make`: the plank, the bar, at most what the free materials make) from the materials in the bag first —
  // it makes the room it took
  const made = it.make?.[code] ?? 0, r = made >= 1 ? itemOf(code)?.craft : undefined, per = Math.max(1, r?.quantity ?? 1), can = Math.min(need, made);
  if (r && craftableTimes(ch, code, can) >= 1) {
    const shop = nearest("workshop", r.skill, ch);
    if (!shop) return skipItem(name, it, `no ${r.skill} workshop on the map`);
    ctx.note(`task: craft ${itemName(code)}`);
    const before = invQty(ch, code);
    await runStep(name, ch, { kind: "craft", code, quantity: craftableTimes(ch, code, can) * per, skill: r.skill, level: 0, at: shop }, ctx);
    const got = invQty(characters.value[name] ?? ch, code) - before;
    if (got > 0) patchItem(name, it.id, { make: { ...it.make, [code]: Math.max(0, made - got) } });
    return false;
  }
  if (freeSpace(ch) <= 1) { await bankOff(name, [code], ctx.note); return false; }
  const n = Math.min(need, bankQty(code), freeSpace(ch) - 1);
  if (n > 0) {
    ctx.note(`task: withdraw ${itemName(code)}`);
    await runStep(name, ch, { kind: "withdraw", code, quantity: n, at: bank }, ctx);
    return false;
  }
  if (!r) return giveBack(`the bank holds no ${itemName(code)}`);
  // the materials of whole runs in the room the bag has (the materials in hand count), one at a time
  const mats = Math.max(1, r.items.reduce((t, g) => t + g.quantity, 0)), want = Math.ceil(can / per);
  const runs = Math.min(want, Math.floor((freeSpace(ch) - 1 + r.items.reduce((t, g) => t + Math.min(invQty(ch, g.code), g.quantity * want), 0)) / mats));
  const short = runs >= 1 ? r.items.find((g) => invQty(ch, g.code) < g.quantity * runs) : undefined;
  const q = short ? Math.min(short.quantity * runs - invQty(ch, short.code), bankQty(short.code), freeSpace(ch) - 1) : 0;
  if (!short || q < 1) return giveBack(`the bank holds no ${itemName(short?.code ?? r.items[0]?.code ?? code)} for ${itemName(code)}`);
  ctx.note(`task: withdraw ${itemName(short.code)} for ${itemName(code)}`);
  await runStep(name, ch, { kind: "withdraw", code: short.code, quantity: q, at: bank }, ctx);
  return false;
}

// ── work-task: work the current task in the field, no bank stock ─────────────

/**
 * How to obtain an item IN THE FIELD (no bank, no shops) with the character's
 * current skills: gather it directly, craft it from gatherable materials, or
 * fight the monster that drops it. Deterministic sources win — gather first
 * (surest drop, then lowest resource level), then craft, then the easiest
 * monster. All current item tasks resolve to gather or a one-level craft whose
 * ingredients are gathered; fight is the forward-compatible fallback.
 */
type FieldSource =
  | { how: "gather"; res: Resource }
  | { how: "craft"; recipe: CraftRecipe }
  | { how: "fight"; mon: Monster };

function fieldSource(ch: Character, code: string): FieldSource | undefined {
  const rateOf = (drops: DropRate[]): number => drops.find((d) => d.code === code)?.rate ?? Infinity;
  const res = [...catalog().resources.values()]
    .filter((r) => r.drops.some((d) => d.code === code) && skillLevel(ch, r.skill) >= r.level)
    .sort((a, b) => rateOf(a.drops) - rateOf(b.drops) || a.level - b.level)[0];
  if (res) return { how: "gather", res };
  const recipe = itemOf(code)?.craft;
  if (recipe && skillLevel(ch, recipe.skill) >= recipe.level) return { how: "craft", recipe };
  const mon = [...catalog().monsters.values()]
    .filter((m) => m.drops.some((d) => d.code === code))
    .sort((a, b) => rateOf(a.drops) - rateOf(b.drops) || a.level - b.level)[0];
  if (mon) return { how: "fight", mon };
  return undefined;
}

// ── Skill training (the `train` item) ────────────────────────────────────────


/** Per-round gather-set self-heal for a `gear` train item (as the gather item does). True ⇒ tick spent. */
async function gatherGear(name: string, ch: Character, it: Extract<QueueItem, { kind: "train" }>, skill: string, ctx: StepCtx): Promise<boolean> {
  if (!it.gear) return false;
  const desired = midJob(name, { kind: "gather", skill }, desiredForJob(name, ch, { kind: "gather", skill }));
  return !!desired && (await gearSwapStep(name, ch, desired, ctx)) === "acted";
}

/** Before a train craft: wear the best `<skill>_crafting` tool owned — weapon slot only, so it
 *  ping-pongs with the gathering tool as a bag-only equip (trainKeep holds both). True ⇒ tick spent. */
async function craftGear(name: string, ch: Character, it: Extract<QueueItem, { kind: "train" }>, skill: string, ctx: StepCtx): Promise<boolean> {
  if (!it.gear) return false;
  const tool = desiredForJob(name, ch, { kind: "craft", skill })?.weapon;
  return !!tool && itemOf(tool)?.subtype === "tool" && (await gearSwapStep(name, ch, { weapon: tool }, ctx)) === "acted";
}

/** Task 091 (B): before a batch's craft, the craft's set (jobGear's: wisdom and the cut) where the loop has hunted or gathered in
 *  another — when the XP its wisdom adds to the batch (xp.ts craftXp × the wisdom gained ÷ 1000, the runs of the batch) pays the
 *  swap's seconds (the detour by the bank and its moves, STEP_BANK_SEC) at the level's XP an hour (the planner's `xph`); else
 *  nothing (the tool alone, craftGear). The swap's equip comes last in the differ, so a swap begun goes on to the set and what
 *  it took out is worn — never a bounce. The recycle wears whatever is on. True ⇒ tick spent. */
async function craftSet(name: string, ch: Character, it: Extract<QueueItem, { kind: "train" }>, recipe: CraftRecipe, runs: number, ctx: StepCtx): Promise<boolean> {
  if (!it.gear || !it.xph) return false;
  const desired = midJob(name, { kind: "craft", skill: recipe.skill }, desiredForJob(name, ch, { kind: "craft", skill: recipe.skill }));
  if (!desired) return false;
  const want = wisdomOf(Object.values(desired).filter((c): c is string => !!c)), worn = wisdomOf(GEAR_SLOTS.map((g) => slotCode(ch, g)).filter((c): c is string => !!c));
  if (want <= worn) return false;
  const gain = (runs * craftXp(recipe.level, skillLevel(ch, recipe.skill), recipe.items.reduce((t, g) => t + g.quantity, 0)) * (want - worn)) / 1000;
  const here = placeOf(ch), bank = nearestBank(ch), shop = nearest("workshop", recipe.skill, ch);
  const leg = (a: Place, b: Place): number => { const l = route(a, b, FREE); return l ? travelSec(l) : Infinity; };
  const sec = bank && shop ? leg(here, bank) + leg(bank, shop) - leg(here, shop) + STEP_BANK_SEC : Infinity;
  if (!(gain * 3600 >= sec * it.xph)) return false;
  return (await gearSwapStep(name, ch, desired, ctx)) === "acted";
}

/** Before a drop fight: wear the set of the one verdict vs the monster (exec.ts fightSetFor; task 023: for an owned
 *  character no brew set, its stacks capped at what the bank may give it). True ⇒ tick spent. */
async function fightGear(name: string, ch: Character, it: Extract<QueueItem, { kind: "train" }>, monster: string, ctx: StepCtx): Promise<boolean> {
  if (!it.gear) return false;
  const desired = desiredForJob(name, ch, { kind: "fight", monster }); // its artifacts too: the gate judges the worn set (no midJob)
  // task 029 (B.1): never more than the bag holds beside the batch (Fourth's 100 + 18 potions and 16 bars of 11-25: "inventory
  // full of protected working stock")
  const caps = stackCaps(name, ch, desired), room = ctx.room;
  const utility = caps && room != null ? Object.fromEntries(Object.entries(caps).map(([c, q]) => [c, Math.min(q, room)])) : caps;
  return !!desired && (await gearSwapStep(name, ch, desired, ctx, { utility })) === "acted";
}

/** The forecast of the bank's best set vs the monster — a BIS solve, memoized per bank reference (a character the planner
 *  does not own). */
const forecastMemo = new Map<string, { bank: BankItem[]; level: number; forecast?: FightForecast }>();
function forecastVs(ch: Character, monster: string): FightForecast | undefined {
  const key = `${ch.name}|${monster}`;
  const m = forecastMemo.get(key);
  if (m && m.bank === bankItems.value && m.level === ch.level) return m.forecast;
  const forecast = ownedFightForecast(ch, bankItems.value, monster);
  forecastMemo.set(key, { bank: bankItems.value, level: ch.level, forecast });
  return forecast;
}
/** Task 023, settled point 2: for an owned character the verdict of the very set its fight will wear (exec.ts
 *  fightSetFor) — what picks a train loop's recipe or accepts an offering is what the gate admits. */
const canBeat = (ch: Character, monster: string): boolean => {
  if (!isOwned(ch.name)) return !!forecastVs(ch, monster)?.win;
  // task 025: the one verdict — the set's rolled win rate at the floor, and no block of the monster for this set and level
  const v = fightSetFor(ch.name, ch, monster);
  return (v.p ?? 0) >= minWinNow() && !fightBlocked(ch.name, ch, monster, Object.values(v.desired ?? {}).filter((c): c is string => !!c));
};
/** Seconds a drop fight costs: for an owned character its verdict's (the fight, the rest back to full, the potions — task
 *  023: Third's 102 skeleton fights of 11-23 cost 79 s each, two thirds of it rest, against FIGHT_SEC's 40), else FIGHT_SEC. */
const huntSec = (ch: Character, monster: string): number => (isOwned(ch.name) ? fightSetFor(ch.name, ch, monster).sec ?? FIGHT_SEC : FIGHT_SEC);

/** Actions (gathers or fights) per unit dropped: "1 in N" rate ÷ mean quantity. */
const dropRate = (src: { drops: DropRate[] }, code: string): number => {
  const d = src.drops.find((d) => d.code === code)!;
  return d.rate / ((d.min_quantity + d.max_quantity) / 2);
};

/**
 * Seconds of someone's time per unit of `code` produced in the field by the
 * best of `by`: a gather, a one-deep smelt of gathers, or a winnable drop fight.
 * Infinity = nobody in `by` can (the sourceOne vocabulary, exactly).
 */
function unitSec(by: Character[], code: string): number {
  let best = Infinity;
  for (const ch of by) {
    const src = fieldSource(ch, code);
    if (!src) continue;
    let s = Infinity;
    if (src.how === "gather") s = gatherSec(src.res.level) * dropRate(src.res, code);
    else if (src.how === "craft") {
      const subs = src.recipe.items.map((g) => ({ g, src: fieldSource(ch, g.code) }));
      if (subs.every((x) => x.src?.how === "gather")) {
        const raw = subs.reduce((t, x) => { const r = (x.src as { res: Resource }).res; return t + x.g.quantity * gatherSec(r.level) * dropRate(r, x.g.code); }, 0);
        s = (raw + CRAFT_SEC) / Math.max(1, src.recipe.quantity);
      }
    } else if (canBeat(ch, src.mon.code)) s = huntSec(ch, src.mon.code) * dropRate(src.mon, code);
    best = Math.min(best, s);
  }
  return best;
}

/**
 * Units of `code` the team can draw on without field work: bank + every team
 * bag, plus one-deep raw stock (banked ore → bars) at the recipe's yield when
 * someone on the team can refine it — the same one level sourceOne crafts.
 * shortcut: raw shared by two ingredients counts for both; fine for ranking.
 */
function stockOf(code: string, team: Character[]): number {
  const held = (c: string): number => bankQty(c) + team.reduce((t, m) => t + invQty(m, c), 0);
  const r = itemOf(code)?.craft;
  const refinable = !!r?.items.length && team.some((m) => skillLevel(m, r.skill) >= r.level);
  const raw = refinable ? Math.min(...r!.items.map((g) => Math.floor(held(g.code) / g.quantity))) * Math.max(1, r!.quantity) : 0;
  return held(code) + raw;
}

/**
 * The recipe to train a workshop skill on right now: the best XP per
 * fleet-second (plan/xp.ts — tier base by ITEM level, √ingredients, zero once
 * outleveled by 10+) among recipes `by` (crafter + helpers) can feed in the
 * field; a drop-only or bank-only ingredient counts as free while bag + bank
 * cover a run (batchRuns caps the batch at that stock). Recycling hands back
 * floor((n−1)/5)+1 random units — only for products of common stuff
 * (autoRecyclable); a rare-ingredient product is banked at full material cost.
 * Re-picked every tick, so stock running out simply moves the loop on to the
 * next recipe.
 */
function trainRecipe(ch: Character, skill: string, by: Character[] = [ch]): { code: string; recipe: CraftRecipe; xp: number } | undefined {
  const lv = skillLevel(ch, skill);
  let best: { code: string; recipe: CraftRecipe; xp: number; rate: number; n: number } | undefined;
  for (const it of catalog().items.values()) {
    const r = it.craft;
    if (!r || r.skill !== skill || r.level > lv) continue;
    const n = r.items.reduce((s, g) => s + g.quantity, 0);
    const xp = craftXp(r.level, lv, n);
    if (!xp) continue;
    // Stock on hand is already paid for: over one batch, only the runs it can't
    // cover cost field time (1,595 banked spruce wood sat idle while the loop
    // gathered fresh ash for the recipe that was cheapest from scratch).
    const horizon = Math.max(1, Math.floor(ch.inventory_max_items / 2 / Math.max(1, n)));
    let mats = 0;
    for (const g of r.items) {
      const u = unitSec(by, g.code);
      if (u < Infinity) mats += (u * g.quantity * Math.max(0, horizon - Math.floor(stockOf(g.code, by) / g.quantity))) / horizon;
      else if (invQty(ch, g.code) + bankQty(g.code) < g.quantity) { mats = Infinity; break; }
    }
    if (mats === Infinity) continue;
    const sec = CRAFT_SEC + mats * (autoRecyclable(it.code) ? 1 - recycleReturn(n) / n : 1);
    const rate = xp / sec;
    if (!best || rate > best.rate || (rate === best.rate && n < best.n)) best = { code: it.code, recipe: r, xp, rate, n };
  }
  return best;
}

/** Task 029 (A.2): the recipe the loop crafts — the planner's (`code`: the one picker's, plan/planner/train.ts), else its own. */
function loopPick(ch: Character, it: Extract<QueueItem, { kind: "train" }>, by: Character[]): { code: string; recipe: CraftRecipe; xp: number } | undefined {
  const r = it.code ? itemOf(it.code)?.craft : undefined;
  if (it.code && r) return { code: it.code, recipe: r, xp: craftXp(r.level, skillLevel(ch, it.skill), r.items.reduce((s, g) => s + g.quantity, 0)) };
  return trainRecipe(ch, it.skill, by);
}

/** Task 029 (B.1): what a train loop's hunt may put in the bag of each of its potions and of its food — a third each of the
 *  bag less the batch's direct materials and a set's pieces (12). */
function trainRoom(ch: Character, it: Extract<QueueItem, { kind: "train" }>): number {
  const pick = loopPick(ch, it, [ch]);
  const batch = pick ? batchRuns(ch, pick.recipe, [ch]) * Math.max(1, pick.recipe.items.reduce((s, g) => s + g.quantity, 0)) : 0;
  return Math.max(0, Math.floor((ch.inventory_max_items - batch - 12) / 3));
}

/** Characters whose RUNNING queue head is "help `crafter` train `skill`". */
const helpersOf = (crafter: string, skill: string): Character[] =>
  Object.entries(queues.value).flatMap(([n, q]) => {
    const h = q.items[0];
    return q.running && h?.kind === "train" && h.for === crafter && h.skill === skill && characters.value[n] ? [characters.value[n]] : [];
  });

/** The crafter's current pick, fed by itself plus its helpers. */
const trainPick = (crafter: Character, skill: string) => trainRecipe(crafter, skill, [crafter, ...helpersOf(crafter.name, skill)]);

/** Recipe runs per batch: half a bag of DIRECT materials (6 bars per axe, not
 *  60 ore — sourceOne stages a sub-craft through the other half); an ingredient
 *  nobody can produce caps it at what bag + bank hold. */
function batchRuns(ch: Character, recipe: CraftRecipe, by: Character[]): number {
  const matsPerRun = Math.max(1, recipe.items.reduce((s, g) => s + g.quantity, 0));
  let runs = Math.max(1, Math.floor(ch.inventory_max_items / 2 / matsPerRun));
  for (const g of recipe.items) if (unitSec(by, g.code) === Infinity) runs = Math.min(runs, Math.floor((invQty(ch, g.code) + bankQty(g.code)) / g.quantity));
  return Math.max(1, runs);
}

/** Working stock of a workshop-skill train: the recipe's materials and their
 *  one-deep sub-materials — never the product, which gets recycled or banked.
 *  A helper keeps its tools and the raw material it is refining; everything it
 *  makes is FOR the bank. */
function trainKeep(ch: Character, it: Extract<QueueItem, { kind: "train" }>): string[] | undefined {
  if (!isCraftSkill(it.skill)) return undefined;
  const by = [ch, ...helpersOf(ch.name, it.skill)];
  const pick = it.for ? undefined : loopPick(ch, it, by);
  const runs = pick ? batchRuns(ch, pick.recipe, by) : 0;
  // Spare tools ride in the bag (never the product itself — it must recycle/bank)
  // so the gather ↔ craft tool swap never costs a bank trip.
  const tools = it.gear ? (ch.inventory ?? []).filter((s) => s.code && s.code !== pick?.code && itemOf(s.code)?.subtype === "tool").map((s) => s.code) : [];
  // A helper delivers what it makes, but the raw material it refines on the way
  // (ore → bars) is working stock: a full-bag bank-off must not deposit it only
  // for the next tick to withdraw it again. Never a code the recipe takes
  // directly — that one IS the delivery.
  const crafter = it.for ? characters.value[it.for] : undefined;
  const direct = (crafter && trainPick(crafter, it.skill)?.recipe.items) || [];
  const refining = direct.flatMap((g) => {
    const src = fieldSource(ch, g.code);
    return src?.how === "craft" ? src.recipe.items.map((s) => s.code).filter((c) => !direct.some((d) => d.code === c)) : [];
  });
  return [
    ...refining,
    ...(pick?.recipe.items.flatMap((g) => {
      const src = fieldSource(ch, g.code);
      // Sub-materials (ore) are working stock only while the batch's bars aren't
      // covered by bag + bank — otherwise they're dead weight on a hunt.
      const covered = invQty(ch, g.code) + bankQty(g.code) >= g.quantity * runs;
      return [g.code, ...(src?.how === "craft" && !covered ? src.recipe.items.map((s) => s.code) : [])];
    }) ?? []),
    ...tools,
  ];
}

/** Task 095 (D): the products in the bag a train loop recycles (or banks off) — all but a listed tool's copy for its lane's holder
 *  (`keep`, less what the bank holds): that one stays in the bag for the next reset to bank. */
const trainSpare = (ch: Character, it: Extract<QueueItem, { kind: "train" }>): number =>
  it.code ? invQty(ch, it.code) - Math.max(0, (it.keep ?? 0) - bankQty(it.code)) : 0;

/** Task 063 (D2): the train item's end when its material is the fleet's to supply — the planner writes no block for it. */
export const FLEET_SUPPLIES = "the fleet supplies it";

/**
 * One tick of workshop-skill training, a self-contained loop: source a
 * half-bag batch of materials (bank → one-deep sub-craft → gather / fight) →
 * craft → recycle the product (materials come back) or bank it → repeat.
 * Every tick re-derives its state from bag + bank, so a reload resumes
 * anywhere. Helpers (`train … for me` on other queues) stock the bank; an
 * ingredient only THEY can produce is waited for, not paused on.
 */
async function runTrainCraft(name: string, ch: Character, it: Extract<QueueItem, { kind: "train" }>, ctx: StepCtx): Promise<boolean> {
  const by = [ch, ...helpersOf(name, it.skill)];
  const pick = loopPick(ch, it, by);
  if (!pick) throw new Error(`no ${titleCase(it.skill)} recipe this character can feed at Lv ${skillLevel(ch, it.skill)}`);
  const { code, recipe, xp } = pick;
  // 1. Product in hand → recycle it (materials come back), else bank it (not
  //    recyclable, or made of something rare — recycling would mostly lose it).
  //    Task 078 (A): a run's product holding a coin's material is recycled too (xp.ts trainRecycles).
  //    Task 095 (D): a recipe the stage's `train` names is recycled wherever the game recycles it (`listed`); a tool's first copy kept.
  const made = it.code ? trainSpare(ch, it) : invQty(ch, code);
  if (made > 0) {
    if (!trainRecycles(code, !!it.listed)) { await bankOff(name, ctx.keep, ctx.note); return false; }
    const t = nearest("workshop", recipe.skill, ch);
    if (!t) throw new Error(`no ${recipe.skill} workshop on the map`);
    if (!isAt(ch, t)) { ctx.note("→ workshop"); await moveTo(name, t); return false; }
    ctx.note(`train ${titleCase(it.skill)}: recycle ${itemName(code)}`);
    await step(name, () => actions.recycle(name, code, made));
    return false;
  }
  // 2. The batch's materials in hand (or a full bag with at least one run) → craft.
  const per = Math.max(1, recipe.quantity);
  const runs = Math.max(1, Math.min(batchRuns(ch, recipe, by), it.runs ? it.runs - (it.done ?? 0) : Infinity)); // task 029: the step's runs
  const can = craftableTimes(ch, code, runs * per);
  if (can >= runs || (can > 0 && freeSpace(ch) === 0)) {
    const t = nearest("workshop", recipe.skill, ch);
    if (!t) throw new Error(`no ${recipe.skill} workshop on the map`);
    if (await craftSet(name, ch, it, recipe, can, ctx)) return false; // task 091 (B): the craft's set where it pays
    if (await craftGear(name, ch, it, recipe.skill, ctx)) return false;
    ctx.note(`train ${titleCase(it.skill)}: craft ${itemName(code)} ×${can} (+${xp} xp each)`);
    // task 047b: the runs at the echo — lost, a batch from the bank could come up short at the step's end
    await runStep(name, ch, { kind: "craft", code, quantity: can * per, skill: recipe.skill, level: 0, at: t }, { ...ctx, crafted: (n) => it.runs && patchItem(name, it.id, { done: (it.done ?? 0) + Math.round(n / per) }) });
    return false;
  }
  // 3. Source a short ingredient — one this character can get itself first (a
  //    full bag of other stuff banks off first; a bag full of our own staged
  //    materials goes on to the sub-craft); helper-only ones are waited for.
  // task 027f: the gear its hunt's swap just withdrew to wear is not "other stuff" — the swap equips it next (exec.ts toWear)
  if (freeSpace(ch) === 0 && otherCargo(name, ch, ctx.keep)) {
    await bankOff(name, ctx.keep, ctx.note);
    return false;
  }
  const shorts = recipe.items.filter((g) => invQty(ch, g.code) < g.quantity * runs);
  // task 039b (A.2): a fighter's batch comes from the bank only — it never gathers or hunts for it
  // task 091 (A): a code the planner named the fleet's (`fleet`: a capped fighter's kill) is never sourced here — the bank's or none
  const own = shorts.find((g) => bankQty(g.code) > 0 || (!it.bank && !it.fleet?.includes(g.code) && unitSec([ch], g.code) < Infinity));
  if (!own && by.length > 1) {
    ctx.note(`train ${titleCase(it.skill)}: waiting for ${itemName(shorts[0].code)} from helpers`);
    for (let i = 0; i < 15 && !stopFlags.has(name); i++) await sleep(1000);
    return false;
  }
  // task 029 (A.4): the planner's recipe — an ingredient the bank lacks and the crafter cannot get itself is the fleet's work: the
  // item ends (the planner decides again; the fleet supplies it), never a pause
  if (!own && it.code) return skipItem(name, it, `${itemName(shorts[0].code)}: none in the bank, and ${name} ${it.bank ? "trains from the bank only" : "cannot get it itself"} — ${FLEET_SUPPLIES}`);
  const short = own ?? shorts[0];
  return sourceOne(name, ch, it, short.code, short.quantity * runs - invQty(ch, short.code), ctx, true);
}

/** Get `need` more of `code` into the bag, one action: withdraw bank stock
 *  (unless `fromBank` is off — a helper produces for the bank), else gather it,
 *  else hunt the monster that drops it, else (one level deep) craft it from
 *  gathered/banked materials — raw stock is always fair game, so a helper
 *  refines banked ore instead of mining more. */
async function sourceOne(
  name: string,
  ch: Character,
  it: Extract<QueueItem, { kind: "train" }>,
  code: string,
  need: number,
  ctx: StepCtx,
  deep: boolean,
  fromBank = true,
): Promise<boolean> {
  const label = it.for ? `help ${it.for}` : `train ${titleCase(it.skill)}`;
  const banked = fromBank ? bankQty(code) : 0;
  if (banked > 0 && freeSpace(ch) > 0) {
    const bank = nearestBank(ch);
    if (!bank) return skipItem(name, it, "no bank on the map");
    await runStep(name, ch, { kind: "withdraw", code, quantity: Math.min(need, banked, freeSpace(ch)), at: bank }, ctx);
    return false;
  }
  // task 091 (A): a code the planner named the fleet's (a capped fighter's kill) is never sourced inside the loop
  if (it.fleet?.includes(code)) return skipItem(name, it, `${itemName(code)}: none in the bank, and the hunter's — ${FLEET_SUPPLIES}`);
  const src = fieldSource(ch, code);
  if (src?.how === "gather") {
    const tile = nearest("resource", src.res.code, ch);
    if (!tile) return skipItem(name, it, missingText("resource", src.res.code, ch));
    if (await gatherGear(name, ch, it, src.res.skill, ctx)) return false;
    ctx.note(`${label}: gather ${itemName(code)} ${invQty(ch, code)}/${invQty(ch, code) + need}`);
    await runStep(name, ch, { kind: "gather", code, quantity: 1, resource: src.res.code, level: 0, at: tile }, ctx);
    return false;
  }
  if (src?.how === "fight") {
    const tile = nearest("monster", src.mon.code, ch);
    if (!tile) return skipItem(name, it, missingText("monster", src.mon.code, ch));
    if (await recoverFirst(name, ch, ctx)) return false;
    if (await fightGear(name, ch, it, src.mon.code, ctx)) return false;
    ctx.note(`${label}: hunt ${src.mon.name} for ${itemName(code)} ${invQty(ch, code)}/${invQty(ch, code) + need}`);
    const out = await fightRound(name, ch, src.mon, tile, S(name, `${it.id}|${src.mon.code}`), ctx);
    // task 025: the gate or the brake blocks the monster; canBeat reads the block, so the next pick is another recipe
    if (out === "no-win") { refusedFight(name, ch, src.mon); return false; }
    if (out === "brake") { braked(name, src.mon); return false; }
    if (out === "lost") log(name, lostLine(name, `${it.id}|${src.mon.code}`), "bad");
    return false;
  }
  if (src?.how === "craft" && deep) {
    const sub = src.recipe;
    // Stage through the bag: only as many sub-runs as their missing raw
    // materials fit in free space (48 bars = 480 ore arrive a bagful at a time).
    let runs = Math.ceil(need / Math.max(1, sub.quantity));
    const missing = (r: number): number => sub.items.reduce((t, g) => t + Math.max(0, g.quantity * r - invQty(ch, g.code)), 0);
    while (runs > 1 && missing(runs) > freeSpace(ch)) runs--;
    const can = craftableTimes(ch, code, need);
    if (can >= runs || (can > 0 && freeSpace(ch) === 0)) {
      const t = nearest("workshop", sub.skill, ch);
      if (!t) throw new Error(`no ${sub.skill} workshop on the map`);
      if (await craftGear(name, ch, it, sub.skill, ctx)) return false;
      ctx.note(`${label}: craft ${itemName(code)}`);
      await runStep(name, ch, { kind: "craft", code, quantity: need, skill: sub.skill, level: 0, at: t }, ctx);
      return false;
    }
    const short = sub.items.find((g) => invQty(ch, g.code) < g.quantity * runs)!;
    return sourceOne(name, ch, it, short.code, short.quantity * runs - invQty(ch, short.code), ctx, false);
  }
  throw new Error(`no way to get ${itemName(code)} (skill too low?)`);
}

/**
 * Gear leg of a work-task tick. The FIRST time a given task is worked, wear
 * the phase's job set via a full bank reset (the standard job start — deposit
 * everything incl. gold, strip utilities; ctx.keep protects the deliverable
 * and its materials, and `geared` remembers the task so a reload doesn't
 * repeat it). Afterwards the usual per-round self-heal swap keeps the set
 * current. True ⇒ the tick was spent on gear.
 */
async function taskGear(
  name: string,
  ch: Character,
  it: Extract<QueueItem, { kind: "work-task" | "task-loop" }>,
  job: GearJob,
  ctx: StepCtx,
): Promise<boolean> {
  if (!it.gear) return false;
  const reset = it.geared !== ch.task;
  const desired = reset ? heldSet(name, ch, `${it.id}|${JSON.stringify(job)}`, desiredForJob(name, ch, job)) : desiredForJob(name, ch, job);
  const utility = job.kind === "fight" ? stackCaps(name, ch, desired) : undefined; // task 023: an owned fighter's stacks
  if (reset) {
    // Utility strip as an UNDERLAY: a fight set's potion picks override it.
    const total = { ...RESET_UTILITY_STRIP, ...(desired ?? stripAllMap()) };
    if ((await gearSwapStep(name, ch, total, ctx, { reset: true, utility, unpin: unpinned(name, job) })) === "acted") return true;
    patchItem(name, it.id, { geared: ch.task });
    return true; // converged — acquiring starts next tick
  }
  if (!desired) return false;
  if ((await gearSwapStep(name, ch, midJob(name, job, desired), ctx, { utility })) === "acted") return true;
  // Fight-job sets may plan brewable potions in; non-fight sets have no
  // utility wants, so this is a cheap no-op for them. Task 023: never for an owned character (task 014's rule).
  return job.kind === "fight" && !isOwned(name) && (await provisionPotions(name, ch, desired, ctx)) === "acted";
}

/** Hand the deliverable in hand to the items master (bagfuls, never via the bank). */
async function handOver(name: string, ch: Character, it: QueueItem, ctx: StepCtx): Promise<boolean> {
  const at = await goToMaster(name, ch, "items", ctx.note);
  if (at === "missing") return skipItem(name, it, "no items tasks master on the map");
  if (at === "there") {
    ctx.note(`deliver ${itemName(ch.task)}`);
    const remaining = Math.max(0, ch.task_total - ch.task_progress);
    await step(name, () => actions.taskTrade(name, ch.task, Math.min(invQty(ch, ch.task), remaining)));
  }
  return false;
}

/**
 * Dead-end fallback for the current task — the field can't produce it (skill
 * too low, no winnable set). An items task hands over BANK stock first (the
 * one case task stock may come from the bank: it's that or a paused queue),
 * then the task is cancelled for a tasks coin, fetched from the bank when not
 * in hand. Only with no coin anywhere does the queue pause with `why`.
 */
async function giveUpTask(
  name: string,
  ch: Character,
  it: Extract<QueueItem, { kind: "work-task" | "task-loop" }>,
  ctx: StepCtx,
  why: string,
): Promise<boolean> {
  const remaining = Math.max(0, ch.task_total - ch.task_progress);
  if (ch.task_type === "items") {
    const held = invQty(ch, ch.task);
    const banked = bankQty(ch.task);
    if (held > 0 && (banked === 0 || freeSpace(ch) === 0)) return handOver(name, ch, it, ctx);
    if (banked > 0) {
      if (freeSpace(ch) === 0) { await bankOff(name, keepOf(it, ch), ctx.note); return false; }
      const bank = nearestBank(ch);
      if (!bank) return skipItem(name, it, "no bank on the map");
      ctx.note(`${itemName(ch.task)}: not producible in the field — using bank stock`);
      const s: AcquisitionStep = { kind: "withdraw", code: ch.task, quantity: Math.min(banked, remaining - held, freeSpace(ch)), at: bank };
      await runStep(name, ch, s, ctx);
      return false;
    }
  }
  const r = await cancelTask(name, ch, ctx, why);
  if (r === "no master") return skipItem(name, it, "no tasks master on the map");
  if (r === "no coin") throw new Error(`${why} — and no tasks coin to cancel the task`);
  if (r === "no bank") throw new Error(`${why} — and no bank to fetch a tasks coin from`);
  return false; // the echo clears ch.task → a loop accepts the next one
}

/** Cancel the held task for a tasks coin — the coin from the bag, else fetched from the bank. Coin fetch, walk and cancel
 *  in ONE call — every leg of both walks too: a "no-win" verdict only exists on the monster tile, so returning between
 *  steps walked straight back there (and the swap's bag sweep, since removed, stowed the coin) — a livelock that never
 *  cancelled. Giving up on a task (giveUpTask) and a planned visit (task 027d, `task-visit`) share it. */
async function cancelTask(name: string, ch: Character, ctx: StepCtx, why: string): Promise<"done" | "no master" | "no coin" | "no bank"> {
  const master = nearest("tasks_master", ch.task_type === "items" ? "items" : "monsters", ch);
  if (!master) return "no master";
  if (invQty(ch, "tasks_coin") <= 0) {
    if (bankQty("tasks_coin") <= 0) return "no coin";
    const bank = nearestBank(ch);
    if (!bank) return "no bank";
    ctx.note("fetching a tasks coin to cancel the task");
    await walkTo(name, bank);
    await runStep(name, ch, { kind: "withdraw", code: "tasks_coin", quantity: 1, at: bank }, ctx);
  }
  ctx.note("→ tasks master");
  await walkTo(name, master);
  ctx.note("cancelling the task");
  await step(name, () => actions.taskCancel(name));
  log(name, `task cancelled for a tasks coin — ${why}`, "bad");
  return "done";
}

/**
 * One action of a work-task item. Monsters task ⇒ fight the task monster
 * (fight-item rules). Items task ⇒ acquire ch.task in the field and hand
 * bagfuls straight to the items master — stock never moves through the bank;
 * the bank only hosts the gear reset/self-heal and the junk-overflow valve
 * (and the giveUpTask dead-end fallback).
 */
async function runWorkTask(
  name: string,
  ch: Character,
  it: Extract<QueueItem, { kind: "work-task" | "task-loop" }>,
  ctx: StepCtx,
): Promise<boolean> {
  if (!ch.task) return true; // nothing to work — accept-task comes first
  const remaining = Math.max(0, ch.task_total - ch.task_progress);
  if (remaining <= 0) return true; // done — a turn-in item collects the reward

  if (ch.task_type === "monsters") {
    const m = monsterOf(ch.task);
    const tile = m ? nearest("monster", ch.task, ch) : undefined;
    if (!m || !tile) throw new Error(missingText("monster", ch.task, ch));
    if (await recoverFirst(name, ch, ctx)) return false;
    if (await taskGear(name, ch, it, { kind: "fight", monster: ch.task }, ctx)) return false;
    ctx.note(`task ${ch.task_progress + 1}/${ch.task_total}: fight ${m.name}`);
    const out = await fightRound(name, ch, m, tile, S(name, `${it.id}|${m.code}`), ctx);
    if (out === "no-win") return giveUpTask(name, ch, it, ctx, gateWhy(ch, m));
    if (out === "brake") return giveUpTask(name, ch, it, ctx, `the brake vs ${m.name}: ${brakeWhy(S(name, `${it.id}|${m.code}`))}`);
    if (out === "lost") log(name, lostLine(name, `${it.id}|${m.code}`), "bad");
    return false;
  }
  if (ch.task_type !== "items") return true; // unknown task type — leave it be

  const held = invQty(ch, ch.task);
  if (held >= remaining) return handOver(name, ch, it, ctx); // enough in hand — hand it over

  const src = fieldSource(ch, ch.task);
  if (!src) return giveUpTask(name, ch, it, ctx, `no way to acquire ${itemName(ch.task)} in the field (skill too low?)`);

  if (src.how === "gather" || src.how === "fight") {
    // A full bag first hands over what it holds, then (all junk) banks off.
    if (freeSpace(ch) === 0) {
      if (held > 0) return handOver(name, ch, it, ctx);
      // task 027f: a bag full of working stock and the gear its swap just withdrew: the swap (taskGear) equips it next
      if (otherCargo(name, ch, keepOf(it, ch))) { await bankOff(name, keepOf(it, ch), ctx.note); return false; }
    }
    if (src.how === "gather") {
      const tile = nearest("resource", src.res.code, ch);
      if (!tile) throw new Error(missingText("resource", src.res.code, ch));
      if (await taskGear(name, ch, it, { kind: "gather", skill: src.res.skill }, ctx)) return false;
      ctx.note(`task ${held + ch.task_progress}/${ch.task_total}: gather ${itemName(ch.task)}`);
      await runStep(name, ch, { kind: "gather", code: ch.task, quantity: remaining - held, resource: src.res.code, level: 0, at: tile }, ctx);
      return false;
    }
    const tile = nearest("monster", src.mon.code, ch);
    if (!tile) throw new Error(missingText("monster", src.mon.code, ch));
    if (await recoverFirst(name, ch, ctx)) return false;
    if (await taskGear(name, ch, it, { kind: "fight", monster: src.mon.code }, ctx)) return false;
    ctx.note(`task ${held + ch.task_progress}/${ch.task_total}: hunt ${src.mon.name}`);
    const out = await fightRound(name, ch, src.mon, tile, S(name, `${it.id}|${src.mon.code}`), ctx);
    if (out === "no-win") return giveUpTask(name, ch, it, ctx, gateWhy(ch, src.mon));
    if (out === "brake") return giveUpTask(name, ch, it, ctx, `the brake vs ${src.mon.name}: ${brakeWhy(S(name, `${it.id}|${src.mon.code}`))}`);
    if (out === "lost") log(name, lostLine(name, `${it.id}|${src.mon.code}`), "bad");
    return false;
  }

  // Craft: gather a bag-sized batch of materials, craft it, repeat; the
  // produce goes to the master, never the bank. Gear stays on the gathering
  // set — the craft call itself doesn't warrant two swap trips per batch.
  const { recipe } = src;
  const per = Math.max(1, recipe.quantity);
  const matsPerRun = Math.max(1, recipe.items.reduce((s, g) => s + g.quantity, 0));
  const runsNeeded = Math.ceil((remaining - held) / per);
  // Materials already in hand that count toward the goal (capped at the goal).
  const matsHeld = recipe.items.reduce((s, g) => s + Math.min(invQty(ch, g.code), g.quantity * runsNeeded), 0);
  const batch = Math.max(1, Math.min(runsNeeded, Math.floor((freeSpace(ch) + matsHeld) / matsPerRun)));
  const missing = recipe.items.find((g) => invQty(ch, g.code) < g.quantity * batch);
  if (missing && freeSpace(ch) > 0) {
    const mat = fieldSource(ch, missing.code);
    if (mat?.how !== "gather") return giveUpTask(name, ch, it, ctx, `no way to gather ${itemName(missing.code)} (skill too low?)`);
    const tile = nearest("resource", mat.res.code, ch);
    if (!tile) throw new Error(missingText("resource", mat.res.code, ch));
    if (await taskGear(name, ch, it, { kind: "gather", skill: mat.res.skill }, ctx)) return false;
    ctx.note(`task: gather ${itemName(missing.code)} ${invQty(ch, missing.code)}/${missing.quantity * batch}`);
    await runStep(name, ch, { kind: "gather", code: missing.code, quantity: 1, resource: mat.res.code, level: 0, at: tile }, ctx);
    return false;
  }
  if (craftableTimes(ch, ch.task, remaining - held) > 0) {
    const tile = nearest("workshop", recipe.skill, ch);
    if (!tile) throw new Error(`no ${recipe.skill} workshop on the map`);
    ctx.note(`task: craft ${itemName(ch.task)}`);
    await runStep(name, ch, { kind: "craft", code: ch.task, quantity: remaining - held, skill: recipe.skill, level: 0, at: tile }, ctx);
    return false;
  }
  // Bag jammed with nothing craftable — deliver what's done, or dump the junk.
  if (held > 0) return handOver(name, ch, it, ctx);
  await bankOff(name, keepOf(it, ch), ctx.note);
  return false;
}

// ── offering: today's seasonal offerings at the Seasonal Altar ───────────────

type OfferingItem = Extract<QueueItem, { kind: "offering" }>;

/** After the offerings read answered 575 (no rotation — season over?): no re-read per tick. */
const offeringsUnavailable = new Map<string, number>();

/** Categories this item still works today (accepted or open, not skipped). */
function offeringWork(ch: Character, it: OfferingItem) {
  const st = todayOfferings(ch.name);
  if (!st) return { st, work: [] };
  const skip = it.day === st.date ? (it.skip ?? []) : [];
  return { st, skip, work: offeringSlots(ch, st).filter((s) => (s.status === "accepted" || s.status === "open") && !skip.includes(s.category)) };
}

/** Working stock: every owed requirement and its recipe tree (two levels, as obtainOffering goes). */
function offeringKeep(ch: Character, it: OfferingItem): string[] {
  const out: string[] = [];
  const add = (code: string, depth: number): void => {
    out.push(code);
    if (depth > 0) for (const g of itemOf(code)?.craft?.items ?? []) add(g.code, depth - 1);
  };
  for (const s of offeringWork(ch, it).work) if (s.requirement) add(s.requirement.code, 2);
  return out;
}

/** The favored target, when it yields `code` and the character can work it (×1.5 drops/xp there). */
function favorSource(ch: Character, code: string, f?: OfferingFavor): FieldSource | undefined {
  if (f?.target_type === "monster") {
    const mon = monsterOf(f.target_code);
    // Off the map (an event monster that isn't up) ⇒ fall back to another monster with the drop.
    return mon?.drops.some((d) => d.code === code) && nearest("monster", mon.code, ch) ? { how: "fight", mon } : undefined;
  }
  if (f?.target_type === "resource") {
    const res = resourceOf(f.target_code);
    return res?.drops.some((d) => d.code === code) && skillLevel(ch, res.skill) >= res.level ? { how: "gather", res } : undefined;
  }
  const recipe = f?.target_code === code ? itemOf(code)?.craft : undefined;
  return recipe && skillLevel(ch, recipe.skill) >= recipe.level ? { how: "craft", recipe } : undefined;
}

/**
 * One action toward `need` more `code` in the bag: bank stock (unless
 * `useBank` is off — a craft offering crafts its own product; banked gear is
 * the fleet's), else the favored target, else the usual field source —
 * gather, fight, or a craft whose short ingredient is sourced the same way
 * up to `depth` levels down. "dead" ⇒ no way to get it right now.
 */
async function obtainOffering(
  name: string,
  ch: Character,
  code: string,
  need: number,
  ctx: StepCtx,
  favor: OfferingFavor | undefined,
  depth: number,
  useBank: boolean,
): Promise<"acted" | "dead"> {
  // task 023, settled point 3: never a code the fleet's gear is made of that cannot be had again at will; the planner's
  // running steps' reservations stay in the bank (exec.ts freeQty)
  const banked = useBank && offeringMayTake(code) ? freeQty(name, code) : 0;
  if (banked > 0) {
    if (freeSpace(ch) === 0) { await bankOff(name, ctx.keep, ctx.note); return "acted"; }
    const bank = nearestBank(ch);
    if (!bank) return "dead";
    await runStep(name, ch, { kind: "withdraw", code, quantity: Math.min(need, banked, freeSpace(ch)), at: bank }, ctx);
    return "acted";
  }
  const src = favorSource(ch, code, favor) ?? fieldSource(ch, code);
  if (!src) return "dead";
  if (src.how === "craft") {
    const r = src.recipe;
    const runs = Math.ceil(need / Math.max(1, r.quantity));
    const can = craftableTimes(ch, code, need);
    // Everything in hand — or a full bag holding at least one run (stage it through).
    if (can >= runs || (can > 0 && freeSpace(ch) === 0)) {
      const t = nearest("workshop", r.skill, ch);
      if (!t) return "dead";
      ctx.note(`offering: craft ${itemName(code)}`);
      await runStep(name, ch, { kind: "craft", code, quantity: need, skill: r.skill, level: 0, at: t }, ctx);
      return "acted";
    }
    if (depth <= 0) return "dead";
    const short = r.items.find((g) => invQty(ch, g.code) < g.quantity * runs)!;
    return obtainOffering(name, ch, short.code, short.quantity * runs - invQty(ch, short.code), ctx, undefined, depth - 1, true);
  }
  const have = invQty(ch, code);
  if (src.how === "gather") {
    const tile = nearest("resource", src.res.code, ch);
    if (!tile) return "dead";
    const desired = midJob(name, { kind: "gather", skill: src.res.skill }, desiredForJob(name, ch, { kind: "gather", skill: src.res.skill }));
    if (desired && (await gearSwapStep(name, ch, desired, ctx)) === "acted") return "acted";
    ctx.note(`offering: gather ${itemName(code)} ${have}/${have + need}`);
    await runStep(name, ch, { kind: "gather", code, quantity: need, resource: src.res.code, level: 0, at: tile }, ctx);
    return "acted";
  }
  const tile = nearest("monster", src.mon.code, ch);
  if (!tile) return "dead";
  if (await recoverFirst(name, ch, ctx)) return "acted";
  const desired = desiredForJob(name, ch, { kind: "fight", monster: src.mon.code }); // its artifacts too: the gate judges the worn set
  if (desired && (await gearSwapStep(name, ch, desired, ctx, { utility: stackCaps(name, ch, desired) })) === "acted") return "acted";
  // task 023: nothing is brewed inside an owned character's fight (task 014's rule) — its set names no potion nobody has
  if (desired && !isOwned(name) && (await provisionPotions(name, ch, desired, ctx)) === "acted") return "acted";
  ctx.note(`offering: hunt ${src.mon.name} for ${itemName(code)} ${have}/${have + need}`);
  const out = await fightRound(name, ch, src.mon, tile, S(name, `offering|${src.mon.code}`), ctx);
  // task 025: the gate or the brake ends this category for the day (the brake blocks the monster too)
  if (out === "no-win") { refusedFight(name, ch, src.mon); return "dead"; }
  if (out === "brake") { braked(name, src.mon); return "dead"; }
  if (out === "lost") log(name, lostLine(name, `offering|${src.mon.code}`), "bad");
  return "acted";
}

/** Dry run of obtainOffering — same sources, no actions — so an offering is only accepted when it can be completed. */
export function canObtainOffering(ch: Character, code: string, need: number, favor: OfferingFavor | undefined, depth: number, useBank: boolean): boolean {
  if (need <= 0 || (useBank && offeringMayTake(code) && freeQty(ch.name, code) >= need)) return true;
  const src = favorSource(ch, code, favor) ?? fieldSource(ch, code);
  if (!src) return false;
  if (src.how === "gather") return !!nearest("resource", src.res.code, ch);
  if (src.how === "fight") return !!nearest("monster", src.mon.code, ch) && canBeat(ch, src.mon.code);
  const r = src.recipe;
  const runs = Math.ceil(need / Math.max(1, r.quantity));
  return !!nearest("workshop", r.skill, ch) && r.items.every((g) => {
    const short = g.quantity * runs - invQty(ch, g.code);
    return short <= 0 || (depth > 0 && canObtainOffering(ch, g.code, short, undefined, depth - 1, true));
  });
}

/**
 * The bracket to accept in a category: the character's own, else the next
 * lower one, first that canObtainOffering clears (the reward is a % of the
 * character's current level either way). Undefined ⇒ nothing completable.
 */
export function offeringPick(ch: Character, st: CharacterOfferings, category: string): SeasonalOffering | undefined {
  const lv = categoryLevel(ch, category);
  return st.offerings
    .filter((o) => o.category === category && o.level_min <= lv)
    .sort((a, b) => b.level_min - a.level_min)
    .find((o) => canObtainOffering(ch, o.requirement.code, o.requirement.quantity - invQty(ch, o.requirement.code), o.favor, 2, offeringBank(o.requirement.code, o.favor)));
}

/** Whether an offering may take its item from the bank: a craft offering never takes its product (banked gear is the fleet's)
 *  — task 045 (C.2): but a potion, which the alchemy holder brews for the day's round (plan/planner/train.ts offeringParents). */
export const offeringBank = (code: string, favor: OfferingFavor | undefined): boolean => favor?.target_type !== "craft" || itemOf(code)?.subtype === "potion";

/** Task 045 (C.1): today's categories not done whose item — the character's bracket or a lower one — the bank holds for it
 *  (freeQty, offeringMayTake, offeringBank): the day's round is tried again for them (state/planner.ts catchUpOfferings). */
export function offeringsBanked(ch: Character, st: CharacterOfferings): string[] {
  const banked = (code: string, quantity: number, favor: OfferingFavor | undefined): boolean => {
    const need = quantity - invQty(ch, code);
    return need <= 0 || (offeringBank(code, favor) && offeringMayTake(code) && freeQty(ch.name, code) >= need);
  };
  return offeringSlots(ch, st).filter((s) => s.status === "accepted" ? banked(s.requirement!.code, s.requirement!.quantity, s.favor)
    : s.status === "open" && st.offerings.some((o) => o.category === s.category && o.level_min <= categoryLevel(ch, s.category) && banked(o.requirement.code, o.requirement.quantity, o.favor)))
    .map((s) => s.category);
}

/**
 * One action of the offering item. Order: read today's state (once a day) →
 * at the altar, complete what the bag covers, accept every open category →
 * get the first owed requirement → back to the altar. Dead ends skip the
 * category for the day instead of pausing.
 */
async function runOffering(name: string, ch: Character, it: OfferingItem, ctx: StepCtx): Promise<boolean> {
  const { st, skip, work } = offeringWork(ch, it);
  if (!st) {
    if ((offeringsUnavailable.get(name) ?? 0) > Date.now()) return skipItem(name, it, "no seasonal offerings right now");
    ctx.note("reading today's offerings");
    try {
      await loadOfferings(name);
    } catch (e) {
      // 575 is the game saying "none today": the item is skipped for an hour (the error path would pause it).
      if (e instanceof ApiError && e.code === 575) {
        offeringsUnavailable.set(name, Date.now() + 3_600_000);
        return skipItem(name, it, "no seasonal offerings right now");
      }
      throw e;
    }
    return false;
  }
  const skipCategory = (category: string, why: string): false => {
    patchItem(name, it.id, { day: st.date, skip: [...(skip ?? []), category] });
    log(name, `skipped today's ${category} offering — ${why}`, "bad");
    const was = offeringSkips.get(name); // task 016: the offering interrupt's end says why
    offeringSkips.set(name, { day: st.date, why: { ...(was?.day === st.date ? was.why : {}), [category]: why } });
    return false;
  };

  if (!work.length) return true; // done for today

  const ready = work.find((s) => s.status === "accepted" && invQty(ch, s.requirement!.code) >= s.requirement!.quantity);
  const next = ready ?? work.find((s) => s.status === "open");
  if (next) {
    let id = next.id!;
    if (!ready) {
      const req = next.requirement!;
      const pick = offeringPick(ch, st, next.category);
      if (!pick) return skipCategory(next.category, `can't get ${req.quantity}× ${itemName(req.code)} or any lower bracket's item — not accepting it`);
      if (pick.id !== id) ctx.note(`${next.category}: can't get ${req.quantity}× ${itemName(req.code)} — taking the ${pick.level_min}–${pick.level_max} bracket (${pick.requirement.quantity}× ${itemName(pick.requirement.code)})`);
      id = pick.id;
    }
    const altar = nearest("seasonal_altar", null, ch);
    if (!altar) return skipItem(name, it, "no seasonal altar on the map");
    if (!isAt(ch, altar)) { ctx.note("→ seasonal altar"); await moveTo(name, altar); return false; }
    ctx.note(`${ready ? "complete" : "accept"} the ${next.category} offering`);
    try {
      await step(name, () => (ready ? actions.completeOffering(name, id) : actions.acceptOffering(name, id)));
    } catch (e) {
      if (!(e instanceof ApiError)) throw e;
      if (e.code === 575) return skipCategory(next.category, "not available for this character");
      // 574 already completed / 576 already chosen / 577 not accepted yet: the cached day is stale — re-read it.
      if (e.code === 574 || e.code === 576 || e.code === 577) { await loadOfferings(name); return false; }
      throw e;
    }
    if (ready) log(name, `${next.category} offering completed`, "ok");
    return false;
  }

  // Everything left is accepted and owes its requirement — work the first one.
  const s = work[0];
  const req = s.requirement!;
  const need = req.quantity - invQty(ch, req.code);
  const r = await obtainOffering(name, ch, req.code, need, ctx, s.favor, 2, offeringBank(req.code, s.favor));
  return r === "dead" ? skipCategory(s.category, `no way to get ${need}× ${itemName(req.code)}`) : false;
}

// Dev forensics: last head-item id per character, to log head transitions once.
const lastHead = new Map<string, string>();

// Task 025: one item's fights, losses and forecast (exec.ts FightTally, the brake's count) — per character, started again
// when the item (or the monster of a hunt) changes; in memory, so a restart counts afresh.
const tallies = new Map<string, FightTally>();
const S = (name: string, item: string): FightTally => {
  let s = tallies.get(name);
  if (!s || s.item !== item) { s = { item, fights: 0, losses: 0, pSum: 0 }; tallies.set(name, s); }
  return s;
};
/** An item that ends on a lost fight before its count is done — behind a paid way (no way back in), or its stacks dry after it: the
 *  fights' count goes on in the next item at that monster, so the brake judges the trips as it judges one item. In memory. */
const cutTally = new Map<string, FightTally & { monster: string }>();
const keepTally = (name: string, item: string, monster: string): void => {
  const t = tallies.get(name);
  if (t?.item === item) cutTally.set(name, { ...t, monster });
};
function tripTally(name: string, item: string, monster: string): FightTally {
  const s = S(name, item), c = cutTally.get(name);
  if (c && !s.fights && c.monster === monster) Object.assign(s, { fights: c.fights, losses: c.losses, pSum: c.pSum, missed: c.missed });
  cutTally.delete(name);
  return s;
}
/** The line a lost fight leaves: the step goes on (task 025). */
const lostLine = (name: string, item: string): string => { const t = S(name, item); return `lost a fight (${t.losses} of ${t.fights}; ${brakeWhy(t)}) — back, recover, fight on`; };
/** The gate's refusal as a why: the worn set's p against the floor. */
const gateWhy = (ch: Character, m: Monster): string => `forecast ${Math.round(100 * gateP(ch, m))}% at the gate vs ${m.name}, below the floor ${Math.round(100 * minWinNow())}%`;
/** Task 072 (C): how a member's way into the raid started — by its fare (0) or a teleport (−1); task 128 (A): or a key (its code); its
 *  entry counts it. */
const entryFare = new Map<string, number | string>();
/** Task 071 (E): a character on a restricted tile — inside a raid's tiles, which join only each other (its fare paid). */
const restricted = (ch: Character): boolean => catalog().maps.some((t) => t.x === ch.x && t.y === ch.y && t.layer === ((ch as { layer?: string }).layer ?? "overworld") && t.access?.type === "restricted");
/** Task 039c: a member's fight item of the party `key` (every member runs one). */
const partyItemOf = (name: string, key: string): Extract<QueueItem, { kind: "fight" }> | undefined =>
  queues.value[name]?.items.find((x): x is Extract<QueueItem, { kind: "fight" }> => x.kind === "fight" && x.party?.key === key);
/** Task 108 (A.1): why a member's step of the party `key` ended — the planner's end of it (state/planner.ts endRecord). */
const leftWhy = new Map<string, string>();
export const partyLeft = (key: string, name: string, why: string): void => void leftWhy.set(`${key}|${name}`, why);
/** Task 108 (A.1): a party's end that is no verdict on the boss — a member left it (its why says what took it). */
export const LEFT_PARTY = " left the party";
/** Task 134 (A): a raid step's end because its window closed — no block, no strike (state/planner.ts next). */
export const WINDOW_OVER = "the raid's window is over";
/** Task 108 (B): the interrupt at the head of a character's queue — what holds it ("its offerings", "an event's trip", …). */
const INSIDE: Record<string, string> = { offering: "its offerings", event: "an event's trip", merchant: "a merchant's errand", bank: "the bank's expansion", claim: "a claim", group: "a group" };
export const insideOf = (name: string): string | undefined => { const c = /^pl:int:([a-z]+):/.exec(queues.value[name]?.items[0]?.id ?? "")?.[1]; return c ? INSIDE[c] ?? c : undefined; };
/** Task 108 (B): a member inside an interrupt is waited for this long, then the step ends for all, no block (not the raid's). */
const INSIDE_WAIT_MS = 10 * 60_000;
const insideSince = new Map<string, number>();
const r3 = (x: number): number => Math.round(x * 1000) / 1000;

/**
 * Task 039c: a party's fight item — every member runs one under the party's key; the leader fights with `participants`. A tick:
 * the item done (its fights made — the leader counts them on every member's item —, or the party `ended`) → true; recover; the
 * planned set; heal to full (the food in hand, else rest); walk to the boss (the key the reset took opens its transition); then
 * a member waits, and the leader — once every member stands on the tile, healed and off cooldown — gates the party's forecast on
 * the sets as worn and fights. The gate below the floor ends the party for all (each member's item `ended`) with the boss
 * blocked for each, as a single fight's (exec.ts blockFight). Task 108 (A.1): a member gone (its item off its queue: its step
 * ended, dropped or taken over, its item skipped) or not on the tile after a won fight ends it for all with its why ("First
 * left the party — called to the raid (enchanted_fairy)") and no block; (B) one inside an interrupt is waited for
 * INSIDE_WAIT_MS, then the same (the raid's party waits: its window ends it); a full bag ends it without. Each fight is a
 * `party` record. Task 073 (C): a lost fight is an outcome, as a raid's — every member wakes at (0, 0) and goes in again, its
 * next entry's key from the bank (none there: the step ends, no block); play not credibly above the floor (exec.ts braking)
 * ends it with the boss blocked. A member that never comes otherwise is waited for — the planner's stall bound ends the step.
 */
/** S10-03 (E): a party member's wait on its fight item — seconds by the member waited for, and why (the longest's last reason). */
const partyWaits = new Map<string, { waited: Record<string, number>; why: Record<string, string> }>();
/** S10-03 (E): what a member waited in its party step (`partyKey`: the party's key), for its end record; forgotten once read. */
export function partyWaited(partyKey: string, name: string): { waited: Record<string, number>; for: string } | undefined {
  const w = partyWaits.get(`${partyKey}|${name}`);
  partyWaits.delete(`${partyKey}|${name}`);
  const top = w && Object.entries(w.waited).sort((a, b) => b[1] - a[1])[0];
  return top ? { waited: Object.fromEntries(Object.entries(w.waited).map(([n, s]) => [n, Math.round(s)])), for: w.why[top[0]] } : undefined;
}
/** Task 139 (B): the members that eat before the next fight (sim/monte.ts partyNeed: the tank whenever below full, the others where the
 *  party needs them) — each member's HP as the echoes left it, its stacks as worn, at the floor. */
function partyNeed(names: string[], m: Monster): Set<string> {
  const chs = names.map((n) => characters.value[n]).filter((c): c is Character => !!c);
  const members = chs.map((c) => ({ fighter: { ...currentFighter(c), ...(c.hp < c.max_hp ? { hp: c.hp } : {}) }, threat: (c as { threat?: number }).threat ?? 0 }));
  const need = needOf(members, m, minWinNow(), tankOf(members));
  return new Set([...need].map((i) => chs[i].name));
}
/** Task 139 (B): a party's clock between two fights (the game's) — `from`, the slowest member's cooldown end after its last fight —
 *  and each member's calls since: what it was, when it went out, when its cooldown ended. */
const partyClock = new Map<string, { from?: number; calls: { name: string; kind: string; at: number; end: number }[] }>();
async function partyCall(key: string, name: string, fn: () => Promise<string>): Promise<void> {
  const at = gameNow();
  let kind = "call";
  try { kind = await fn(); } finally {
    const end = Date.parse(characters.value[name]?.cooldown_expiration ?? "");
    (partyClock.get(key) ?? partyClock.set(key, { calls: [] }).get(key)!).calls.push({ name, kind, at, end: Number.isFinite(end) ? end : at });
  }
}
/** Task 139 (B): the seconds from `from` to the fight's call `now`, and what filled them — the calls of the member whose last call
 *  ended last (`who`), by kind; `lag` the rest (the leader's look, its tick, an answer's way). */
function waitOf(key: string, from: number | undefined, now: number): { s: number; who?: string; by: Record<string, number> } | undefined {
  if (from == null || now < from) return undefined;
  const calls = (partyClock.get(key)?.calls ?? []).filter((c) => c.end > from);
  const last = calls.reduce<(typeof calls)[number] | undefined>((a, c) => (!a || c.end > a.end ? c : a), undefined), by: Record<string, number> = {};
  for (const c of calls.filter((x) => x.name === last?.name)) by[c.kind] = (by[c.kind] ?? 0) + (Math.min(c.end, now) - Math.max(c.at, from)) / 1000;
  const s = (now - from) / 1000, lag = s - Object.values(by).reduce((t, x) => t + x, 0);
  return { s: r1(s), ...(last ? { who: last.name } : {}), by: { ...Object.fromEntries(Object.entries(by).map(([k, v]) => [k, r1(v)])), ...(lag >= 0.05 ? { lag: r1(lag) } : {}) } };
}
const r1 = (x: number): number => Math.round(x * 10) / 10;
async function runParty(name: string, ch: Character, it: Extract<QueueItem, { kind: "fight" }>, m: Monster, tile: Place, ctx: StepCtx): Promise<boolean> {
  const p = it.party!;
  if (it.ended || (it.times > 0 && it.done >= it.times)) return partyClock.delete(p.key), true;
  const mates = p.members.filter((n) => n !== name);
  const end = (why: string, block: boolean): true => {
    for (const n of p.members) {
      const x = n === name ? it : partyItemOf(n, p.key);
      if (x && !x.ended) patchItem(n, x.id, { ended: why });
      const c = characters.value[n];
      if (block && c) blockFight(n, c, m.code, why);
    }
    for (const n of p.members) log(n, `the party vs ${m.name} ends: ${why}`, block ? "bad" : "info"); // task 098 (C): each member's line — its end record's why
    partyClock.delete(p.key);
    return true;
  };
  // task 108 (A.1): a member gone (its step ended, dropped or taken, its item skipped) ends the step for all, no block of the boss
  const gone = mates.find((n) => !partyItemOf(n, p.key));
  if (gone) { const w = leftWhy.get(`${p.key}|${gone}`); return end(`${gone}${LEFT_PARTY}${w ? ` — ${w}` : ""}`, false); }
  // task 071 (B): a raid's window over — its end passed, or the read says its instance has ended: the step ends for all, no block
  const raid = p.raid, rr = raid && raids.value[raid.code];
  if (raid && (Date.now() >= raid.ends || (rr?.start === raid.opens && !!rr.status && rr.status !== "active"))) return end(`${WINDOW_OVER} (${rr?.status ?? "its end"})`, false);
  if (await recoverFirst(name, ch, ctx)) return false;
  if (it.gear) {
    const desired = plannedSet(name, ch, it, it.take);
    const round = midJob(name, { kind: "fight", monster: m.code }, desired && Object.fromEntries(Object.entries(desired).filter(([g]) => !g.startsWith("utility"))));
    if (round && (await gearSwapStep(name, ch, round, ctx)) === "acted") return false;
  }
  // task 139 (B): off the tile (its way in, a loss's (0, 0)) and before a raid's opening a member heals to full, in one `use` (no food:
  // a rest); on the tile, in the window, only what the next fight needs (partyNeed, below)
  const early = !!raid && gameNow() < raid.opens;
  if (ch.hp < ch.max_hp && (early || !isAt(ch, tile))) { await partyCall(p.key, name, () => healOnce(name, ch, foodInHand(ch), ctx.note, true, true)); return false; }
  if (invCount(ch) >= ch.inventory_max_items) return end(`${name}'s bag is full`, false);
  // task 072 (C): out of the raid's tiles (its entry, or a loss woke it at (0, 0)): its way in — a teleport in its bag (moveTo uses
  // it), else one from the bank
  const out = !!raid && !isAt(ch, tile) && !restricted(ch), tp = out ? teleportFor(ch, tile) : undefined;
  const banked = out && !tp ? teleportsInto(tile).find((t) => bankQty(t.code) > 0) : undefined;
  if (banked) {
    const bank = nearestBank(ch);
    if (!bank) return end("no bank for the raid's way in", false);
    if (!isAt(ch, bank)) { ctx.note(`→ bank (the raid's ${itemName(banked.code)})`); await partyCall(p.key, name, async () => { await moveTo(name, bank); return "way"; }); return false; }
    ctx.note(`withdraw the raid's ${itemName(banked.code)}`);
    await partyCall(p.key, name, async () => { await runStep(name, ch, { kind: "withdraw", code: banked.code, quantity: 1, at: bank }, ctx); return "way"; });
    return false;
  }
  // task 073 (C): a boss's loss woke the member at (0, 0) — its next entry's key (the take held one an entry) from the bank
  // task 112 (A): a fare's gold is no key (behind a fare a loss ends a spawn's party: below); task 128 (A): a raid behind a key the same
  // (the Sun's): a key in its bag walks in again, else one from the bank, none there: the step ends for all, no block
  const keyWay = (!raid || out) && !tp && !isAt(ch, tile) && !route(placeOf(ch), tile, FREE) ? Object.keys(it.take ?? {}).find((c) => c !== "gold" && catalog().maps.some((x) => x.interactions?.transition?.conditions?.some((k) => k.operator === "cost" && k.code === c))) : undefined;
  // the party's way back in at once (the fare's rule, below): every member outside with no key in its bag takes one from the bank — the
  // bank short of them all ends the step now, before a key is spent or withdrawn and put back (task 128)
  const need = keyWay ? p.members.filter((n) => { const c = characters.value[n]; return !!c && !isAt(c, tile) && !route(placeOf(c), tile, FREE) && invQty(c, keyWay) < 1; }).length : 0;
  if (keyWay && bankQty(keyWay) < need) return end(bankQty(keyWay) < 1 ? `no ${itemName(keyWay)} in the bank for ${name}'s way back in` : `${bankQty(keyWay)} ${itemName(keyWay)} in the bank for ${need} ways back in`, false);
  const key = keyWay && invQty(ch, keyWay) < 1 ? keyWay : undefined;
  if (key) {
    const bank = nearestBank(ch);
    if (!bank) return end(`no bank for ${name}'s ${itemName(key)}`, false);
    if (!isAt(ch, bank)) { ctx.note(`→ bank (the party's ${itemName(key)})`); await moveTo(name, bank); return false; }
    ctx.note(`withdraw the party's ${itemName(key)}`);
    await runStep(name, ch, { kind: "withdraw", code: key, quantity: 1, at: bank }, ctx);
    return false;
  }
  // by the fare (below), or a key — kept to the tile: behind its transition the walk is free; by a teleport the entry pays none
  if (out && !tp && (keyWay || typeof entryFare.get(name) !== "string")) entryFare.set(name, keyWay ?? 0);
  else if (tp) entryFare.set(name, -1);
  // task 071 (E): else with less than the fare: the fare from the bank, once the window's purse (config.raidGold) and the bank's
  // gold over its floor pay it; else the step ends for all, no block (task 072: the take holds no gold where it holds the potions)
  const fare = raid ? it.take?.gold || fareInto(tile) : 0;
  if (raid && fare > 0 && out && !tp && ch.gold < fare) {
    // the party's way back in at once: every member outside without its fare or a teleport in its bag
    const spent = raidSpent(raid.code, raid.opens), cap = raid.gold ?? 0;
    const outside = p.members.filter((n) => { const c = characters.value[n]; return !!c && !isAt(c, tile) && !restricted(c) && c.gold < fare && !teleportFor(c, tile); }).length;
    if (spent + fare * outside > cap) return end(`the raid's purse is spent: ${spent.toLocaleString("en-US")} of ${cap.toLocaleString("en-US")} gold in entries, ${(fare * outside).toLocaleString("en-US")} more to go back in`, false);
    if ((bankDetails.value?.gold ?? 0) - GOLD_FLOOR < fare - ch.gold) return end(`the bank cannot pay ${name}'s entry (${fare.toLocaleString("en-US")} gold over its floor)`, false);
    const bank = nearestBank(ch);
    if (!bank) return end("no bank for the raid's fare", false);
    if (!isAt(ch, bank)) { ctx.note("→ bank (the raid's fare)"); await moveTo(name, bank); return false; }
    ctx.note("withdraw the raid's fare");
    await step(name, () => actions.withdrawGold(name, fare - ch.gold));
    return false;
  }
  if (!isAt(ch, tile)) { ctx.note(`→ ${m.name} (the ${raid ? "raid" : "party"})`); await partyCall(p.key, name, async () => { await moveTo(name, tile); return "way"; }); return false; }
  // an entry, once until it leaves the raid's tiles; a key marker counts only where this tile stands behind that key (a step ended on its way)
  if (raid) { const e = entryFare.get(name), byKey = typeof e === "string" && keyInto(tile) === e; raidEntry(raid.code, raid.opens, name, e === -1 || byKey ? 0 : fare, e === -1 ? teleportsInto(tile)[0]?.code : byKey ? e : undefined); entryFare.delete(name); }
  // task 082 (B): between fights a slot that might not pay the next one is topped up from the bag (a take past a stack rides there);
  // the game refusing it, the slot rides as it is and the gate ends the entry when it no longer pays (kitShort: no block)
  // task 139 (B): on the tile each member's call goes out when its own cooldown ends — none into it (a 499)
  if (cooldownLeft(ch, Date.now()) > 0) { ctx.note("the party: its cooldown"); await waitCooldown(name, () => stopFlags.has(name)); return false; }
  // only what the next fight needs: a member partyNeed names eats, in one `use` (no food left: it rests)
  if (ch.hp < ch.max_hp && partyNeed(p.members, m).has(name)) { await partyCall(p.key, name, () => healOnce(name, ch, foodInHand(ch), ctx.note, true, true)); return false; }
  const top = noTopUp.has(it.id) ? undefined : topUp(ch, it.take, topLine(it, name));
  if (top) {
    ctx.note(`top up ${itemName(top.code)} ×${top.quantity} from the bag`);
    try {
      await partyCall(p.key, name, async () => { await step(name, () => actions.equip(name, top.code, top.slot, top.quantity)); return "top-up"; });
    } catch (e) {
      if (!(e instanceof ApiError)) throw e;
      noTopUp.add(it.id);
      log(name, `the game refused to top up ${itemName(top.code)} from the bag (${e.code}): the slot rides as it is`, "bad");
    }
    return false;
  }
  // task 139 (B): a member is ready on the tile, off cooldown, with no meal the party's need asks of it and no top-up due
  const ready = (n: string, need: Set<string>): boolean => { const c = characters.value[n], x = n === name ? it : partyItemOf(n, p.key); return !!c && isAt(c, tile) && (c.hp >= c.max_hp || !need.has(n)) && cooldownLeft(c, Date.now()) <= 0 && !(x && !noTopUp.has(x.id) && topUp(c, x.take, topLine(x, n))); };
  const notReady = (): string | undefined => { const need = partyNeed(p.members, m); return p.members.find((n) => !ready(n, need)); };
  const waitFor = p.leader !== name ? p.leader : notReady();
  if (waitFor === name) return false; // the leader's own call first, on its next tick
  // task 108 (B): a member inside an interrupt is waited for INSIDE_WAIT_MS (the raid's party: its window), then the step ends
  // task 112 (A): a spawn's party is itself an event's interrupt — a member at its own party's trip is not inside another
  const own = (n: string): boolean => { const id = partyItemOf(n, p.key)?.id ?? "", head = queues.value[n]?.items[0]?.id ?? ""; return id.startsWith("pl:int:") && head.slice(0, head.lastIndexOf(":")) === id.slice(0, id.lastIndexOf(":")); };
  const inside = waitFor && !own(waitFor) ? insideOf(waitFor) : undefined, wk = `${p.key}|${waitFor}`;
  if (!inside) insideSince.delete(wk);
  else if (!insideSince.has(wk)) insideSince.set(wk, Date.now());
  else if (!raid && Date.now() - insideSince.get(wk)! >= INSIDE_WAIT_MS) { insideSince.delete(wk); return end(`${waitFor}${LEFT_PARTY} — inside ${inside} for ${INSIDE_WAIT_MS / 60_000} min`, false); }
  if (waitFor) {
    // task 108 (A.2): what holds it, for the planner's stall line
    const what = inside ? `inside ${inside}` : p.leader === name ? queues.value[waitFor]?.note : undefined;
    ctx.note(`the party: waiting for ${waitFor}${p.leader === name ? "" : ` to fight ${m.name}`}${what ? ` (${what})` : ""}`);
    // task 139 (B): the leader looks again every 200 ms and fights the instant the last member is ready; a member waits for its fight
    const t0 = Date.now(), lead = p.leader === name;
    for (let i = 0; i < (lead ? 25 : 5) && !stopFlags.has(name) && (!lead || notReady()); i++) await sleep(lead ? 200 : 1000);
    const w = partyWaits.get(`${p.key}|${name}`) ?? { waited: {}, why: {} };
    w.waited[waitFor] = (w.waited[waitFor] ?? 0) + (Date.now() - t0) / 1000;
    w.why[waitFor] = what ?? (p.leader === name ? "not ready" : "the leader's fight");
    partyWaits.set(`${p.key}|${name}`, w);
    return false;
  }
  // task 071 (B): before the raid's opening the party waits on the tile (the game answers 567 until then); task 139 (B): its first call
  // at the opening's instant by the game's clock (gameNow: never early)
  if (raid && gameNow() < raid.opens) {
    ctx.note(`the raid: waiting for its opening at ${new Date(raid.opens).toISOString().slice(11, 16)} UTC`);
    await sleep(Math.min(5000, Math.max(0, raid.opens - gameNow())));
    return false;
  }
  // the leader: the party's forecast on the sets as worn, at the floor
  const gate = partyRate(p.members.map((n) => { const c = characters.value[n]!; return { fighter: currentFighter(c), threat: (c as { threat?: number }).threat ?? 0 }; }), m).p;
  if (gate < minWinNow()) {
    // task 139 (B): a slot kept at the next fight's drink can leave the gate under the floor (a stack under SHORT_STACK runs out in some
    // rolls) — such a member tops up under SHORT_STACK first; the step ends only where that does not lift it
    const refill = p.members.map((n) => n === name ? it : partyItemOf(n, p.key)).filter((x, i) => { const c = characters.value[p.members[i]]; return !!x && !!c && !fullTop.has(x.id) && !noTopUp.has(x.id) && !!topUp(c, x.take); });
    if (refill.length) { for (const x of refill) fullTop.add(x!.id); return false; }
    // a member whose planned potions or food are gone ran dry: the step ends, no block (a solo item's rule, ranDry)
    const dry = p.members.find((n) => { const x = n === name ? it : partyItemOf(n, p.key), c = characters.value[n]; return !!x?.take && !!c && ranDry(c, x.take); });
    const kit = !dry && raid ? kitShort(p.members.map((n) => ({ c: characters.value[n]!, take: (n === name ? it : partyItemOf(n, p.key))?.take })), m) : undefined;
    return end(`forecast ${Math.round(gate * 100)}% at the gate, below the floor ${Math.round(minWinNow() * 100)}%${dry ? ` — ${dry} ran dry` : kit ? ` — ${kit}` : ""}`, !dry && !kit);
  }
  ctx.note(`the ${raid ? "raid" : "party"} fights ${m.name} (${it.done + 1}${it.times > 0 ? `/${it.times}` : ""})`);
  // task 071 (D): each member's utility stacks before the fight (the `party` record's, beside the echo's after)
  const stacks = (n: string): Record<string, number> => { const c = characters.value[n]; return Object.fromEntries((["utility1", "utility2"] as const).map((g) => [slotCode(c!, g), slotQuantity(c!, g)] as const).filter(([code]) => !!code)) as Record<string, number>; };
  const before = Object.fromEntries(p.members.map((n) => [n, stacks(n)]));
  const avg = Math.floor(p.members.reduce((t, n) => t + (characters.value[n]?.level ?? 0), 0) / p.members.length);
  let r: Awaited<ReturnType<typeof actions.fight>>;
  const callAt = gameNow();
  try {
    r = await actions.fight(name, mates);
  } catch (e) {
    // task 071 (B): a 567 in the first two minutes of the window is a wait (the game's clock); later the window is over — task 139
    // (B): again a second later in its first 10 s, then every 5 s (at most 32 calls)
    if (!(raid && e instanceof ApiError && e.code === 567)) throw e;
    if (gameNow() < raid.opens + 2 * 60_000) { ctx.note("the raid: not open yet (567)"); await sleep(gameNow() < raid.opens + 10_000 ? 1000 : 5000); return false; }
    // the read first (task 134 A: the end blocks nothing) — no decision takes the raid again on a stale "active"; the read refused, the
    // game's 567 is the answer until the next read (its pool 0)
    const read = await readRaid(raid.code).catch(() => false), now = raids.peek()[raid.code];
    if (!read && now?.status === "active") raids.value = { ...raids.peek(), [raid.code]: { ...now, left: 0 } }; // the pool spent: not open (gates.ts raidOpen), still hot
    return end(`${WINDOW_OVER} (567)`, false);
  }
  const won = r.fight?.result === "win";
  // task 139 (B): the seconds since the slowest member's cooldown end (a raid's first fight: its opening), and the next fight's clock
  // a key comes back (a boss's step, a raid's next window): a raid's clock never before its opening, a boss's no older than 30 min
  const from0 = partyClock.get(p.key)?.from, from = raid ? Math.max(from0 ?? 0, raid.opens) : from0 != null && callAt - from0 < 30 * 60_000 ? from0 : undefined;
  const wait = waitOf(p.key, from, callAt);
  const cdEnd = Math.max(...p.members.map((n) => Date.parse(characters.value[n]?.cooldown_expiration ?? "") || 0));
  partyClock.set(p.key, { from: cdEnd || undefined, calls: [] });
  const mine = r.fight?.characters?.find((c) => c.character_name === name);
  const dmg = raid && mine ? raidDamage(mine.xp, m.level, avg, (characters.value[name] as { wisdom?: number } | undefined)?.wisdom ?? 0) : undefined;
  const after = Object.fromEntries(p.members.map((n) => [n, stacks(n)]));
  const drunk: Record<string, Record<string, number>> = {};
  for (const n of p.members) for (const [c, q] of Object.entries(before[n])) if (q - (after[n][c] ?? 0) > 0) (drunk[n] ??= {})[c] = q - (after[n][c] ?? 0);
  journal("party", {
    boss: m.code, key: p.key, p: r3(p.p), turns: Math.round(p.turns), gate: r3(gate), took: r.fight?.turns, result: r.fight?.result, ...(raid ? { raid: raid.code, dmg } : {}), ...(wait ? { wait } : {}),
    members: (r.fight?.characters ?? []).map((c) => { const a = characters.value[c.character_name]; return { name: c.character_name, xp: c.xp, gold: c.gold, drops: c.drops, hp: c.final_hp, cd: a?.cooldown, at: a ? { x: a.x, y: a.y, layer: (a as { layer?: string }).layer ?? "overworld" } : undefined, before: before[c.character_name], after: after[c.character_name] }; }),
  });
  if (raid) {
    raidFight(raid.code, raid.opens, { party: p.key, won, dmg: dmg ?? 0, wait: wait?.s, cycle: cdEnd ? r1((cdEnd - callAt) / 1000) : undefined, xp: Object.fromEntries((r.fight?.characters ?? []).map((c) => [c.character_name, c.xp])), potions: Object.values(drunk).reduce<Record<string, number>>((t, d) => { for (const [c, q] of Object.entries(d)) t[c] = (t[c] ?? 0) + q; return t; }, {}) });
    // task 071 (E): out of the tile after the fight (a loss wakes every member at (0, 0)): the next way in is an entry again
    raidOut(raid.code, raid.opens, p.members.filter((n) => { const c = characters.value[n]; return !c || !isAt(c, tile); }));
  }
  // task 071 (E), 073 (C): a loss is an outcome — the members go in again (the raid's way in, a boss's next entry's key); play not
  // credibly above the floor ends it, the boss blocked
  const t = S(name, it.id);
  t.fights++;
  t.pSum += gate;
  // task 112 (A): behind a fare a loss wakes every member on the mainland with the way back's fare alone — each item's tile is gone
  // then and its trip ends as a loss (the fight case: tripEnd), one sailing again (eventorders.ts)
  for (const n of p.members) { const x = n === name ? it : partyItemOf(n, p.key); if (x) lostLast.set(n, won ? "" : x.id); }
  if (won && it.id.startsWith("pl:int:event:")) echo("combat_kill", m.code); // task 112 (A): a spawn's demand counted as made (110 A.4)
  if (!won) {
    t.losses++;
    if (braking(t)) return end(`the brake vs ${m.name}: ${brakeWhy(t)}`, true);
    log(name, `the ${raid ? "raid" : "party"}: lost a fight vs ${m.name} (${t.losses} of ${t.fights}; ${brakeWhy(t)}) — back in, fight on`, "bad");
    return false;
  }
  for (const n of p.members) { const x = n === name ? it : partyItemOf(n, p.key); if (x) patchItem(n, x.id, { done: x.done + 1 }); }
  const away = p.members.find((n) => { const c = characters.value[n]; return !c || !isAt(c, tile); });
  if (away && !raid) return end(`${away}${LEFT_PARTY} — not on the tile after the fight`, false); // task 108 (A.1): no verdict on the boss
  await step(name, () => Promise.resolve()); // wait out the fight's cooldown
  return false;
}

/** Task 082 (C): a raid's gate under the floor where the same sets with their stacks whole pass — the potions that ride no longer
 *  pay a fight: "the kit: 12 Greater Health Potion left, a fight drinks 22" (the first worn stack short of what a fight drinks in
 *  that forecast); undefined where the sets fail with their stacks whole too (the brake's). */
function kitShort(members: { c: Character; take?: Record<string, number> }[], m: Monster): string | undefined {
  const whole = partyRate(members.map(({ c, take }) => ({ fighter: currentFighter(withStacks(c, take)), threat: (c as { threat?: number }).threat ?? 0 })), m);
  if (whole.p < minWinNow()) return undefined;
  for (const [i, { c }] of members.entries()) for (const [code, u] of Object.entries(whole.used[i])) {
    const left = wornQty(c, code), bag = invQty(c, code); // the bag's are worn first unless the game refused the top-up
    if (left < u) return `the kit: ${left} ${itemName(code)} left${bag ? ` (${bag} in the bag, not topped up)` : ""}, a fight drinks ${Math.round(u)}`;
  }
  return "the kit: its stacks run short";
}
/** Task 082 (C): a member with its take's potions worn whole — each worn stack at 100, an emptied slot given its potion back. */
function withStacks(c: Character, take: Record<string, number> | undefined): Character {
  const x = { ...c } as unknown as Record<string, unknown>;
  for (const code of Object.keys(take ?? {}).filter((k) => itemOf(k)?.type === "utility")) {
    const g = (["utility1", "utility2"] as const).find((s) => x[`${s}_slot`] === code) ?? (["utility1", "utility2"] as const).find((s) => !x[`${s}_slot`]);
    if (g) Object.assign(x, { [`${g}_slot`]: code, [`${g}_slot_quantity`]: 100 });
  }
  return x as unknown as Character;
}
/** Task 025: the gate refused — the monster is blocked for this character (exec.ts blockFight) and the item ends. Task 110 (A.2):
 *  an item with a take is refused only where its set fails with the take whole — the why says so (its p then). */
function refusedFight(name: string, ch: Character, m: Monster, take?: Record<string, number>): true {
  const why = take ? `${gateWhy(withStacks(ch, take), m).replace(" at the gate vs ", " at the gate with its take whole vs ")}` : gateWhy(ch, m);
  log(name, `${why} — the item ends, ${m.name} blocked for ${name}`, "bad");
  blockFight(name, ch, m.code, why);
  return true;
}
/** Task 025: the brake (exec.ts fightRound blocked the monster already) — the item ends. */
function braked(name: string, m: Monster): true {
  log(name, `the brake vs ${m.name}: play below the forecast — the item ends, ${m.name} blocked for ${name}`, "bad");
  return true;
}

// 486 "an action is already in progress": the server is still working on this
// character's previous call (seen on the retry after a 500). It means "wait,
// then look again", not "this item is broken" — but only so many times in a
// row, so a state that is really stuck still pauses. Task 138 (D): two minutes — on 12-28 the game's 500 on a fight held Fifth's
// action ~100 s, past six holds, and the pause blocked its target 6 h (an event's trip is dropped, a raid's step blocked the same way).
const BUSY_RETRIES = 24;
const BUSY_WAIT_S = 5;

// The codes ≥ 500 the game defines (client.ts GAME_CODES) take the ordinary error path; code 0 (the transport, a bad answer:
// the client gives up after its retries) and anything else ≥ 500 is an outage.
const isOutage = (e: unknown): boolean => e instanceof ApiError && (e.code === 0 || (e.code >= 500 && !GAME_CODES.has(e.code)));

/** The note of an outage hold — the planner does not count its time as the step's running seconds. */
export const OUTAGE_NOTE = "network trouble — waiting";

async function runLoop(name: string): Promise<void> {
  if (liveLoops.has(name)) return; // never two loops per character
  liveLoops.add(name);
  let busy = 0; // 486 answers in a row
  let lost: string | undefined; // the item whose last action answered 598
  try {
    while (!stopFlags.has(name)) {
      // Yield to the event loop every tick: no buggy path may spin the tab.
      await sleep(50);
      const q = queues.value[name];
      const ch = characters.value[name];
      if (!q?.running || !ch) return;
      const item = q.items[0];
      if (!item) {
        setQueue(name, { running: false, note: undefined });
        log(name, "queue complete", "ok");
        return;
      }
      if (lastHead.get(name) !== item.id) {
        lastHead.set(name, item.id);
        devlog(`head ${name}: [${item.id}] ${queueItemText(item)}`);
      }
      const finish = (): void => {
        const cur = queues.value[name];
        if (cur?.items[0]?.id === item.id) {
          setQueue(name, { items: cur.items.slice(1), note: undefined });
        }
        tallies.delete(name);
      };
      // Task 015, settled point 1: a bag full of codes the bank has no slot for ends the item — never a pause.
      const bankFull = (e: BankFullError): void => {
        log(name, `bank full — ${queueItemText(item)} ends: ${e.message}`, "bad");
        finish();
      };
      try {
        // No route to the item's place (a pinned x, y on a layer this character cannot reach): skipped like a vanished target.
        // 598 "… not found on this map" at action time is a vanished target too (an event tile gone between the look
        // and the action): the item runs once more and picks its tile again; a second 598 in a row skips it.
        let vanished = false;
        const done = await runItem(name, ch, item).catch((e) => {
          if (e instanceof NoRouteError) return skipItem(name, item, e.message);
          if (!(e instanceof ApiError) || e.code !== 598) return Promise.reject(e);
          vanished = true;
          if (lost === item.id) return skipItem(name, item, `${e.message} — twice in a row (code 598)`);
          lost = item.id;
          log(name, `${queueItemText(item)}: ${e.message} (code 598) — looking again`, "info");
          return false;
        });
        if (!vanished) lost = undefined;
        busy = 0;
        if (done) finish();
      } catch (e) {
        if (e instanceof BankFullError) { bankFull(e); continue; }
        if (isInventoryFull(e)) {
          try { await bankOff(name, keepOf(item, ch), (t) => setQueue(name, { note: t })); continue; } catch (e2) { if (e2 instanceof BankFullError) { bankFull(e2); continue; } /* else fall through to pause */ }
        }
        // Transient transport trouble (code 0: fetch kept failing / 429 storm
        // exhausted its retries) or a server-side outage (e.g. 500 "Fatal
        // error (Get User)"): never pause — hold a minute and try again, so a
        // blip doesn't strand the character. ⏹ stays responsive.
        if (isOutage(e)) {
          log(name, `network trouble — retrying in 60s (${(e as Error).message})`, "bad");
          setQueue(name, { note: OUTAGE_NOTE });
          const from = new Date().toISOString();
          for (let i = 0; i < 60 && !stopFlags.has(name); i++) await sleep(1000);
          journal("hold", { who: name, from, to: new Date().toISOString(), status: (e as ApiError).code }); // task 065 (C): the digest reads it
          continue;
        }
        const stillBusy = e instanceof ApiError && e.code === 486;
        if (stillBusy && ++busy <= BUSY_RETRIES) {
          setQueue(name, { note: "action in progress — waiting" });
          for (let i = 0; i < BUSY_WAIT_S && !stopFlags.has(name); i++) await sleep(1000);
          continue;
        }
        const msg = stillBusy ? `${(e as Error).message} (code 486, ${BUSY_RETRIES} retries)` : e instanceof ApiError ? `${e.message} (code ${e.code})` : (e as Error).message;
        patchItem(name, item.id, { error: msg });
        setQueue(name, { running: false, note: undefined });
        log(name, `queue paused — ${queueItemText(item)}: ${msg}`, "bad");
        journal("pause", { who: name, id: item.id, item: queueItemText(item), err: msg, code: e instanceof ApiError ? e.code : undefined });
        return;
      }
    }
  } finally {
    liveLoops.delete(name);
    stopFlags.delete(name);
    // Drop the running state (and any stale "stopping…" note) cleanly.
    const q = queues.value[name];
    if (q?.running || q?.note) setQueue(name, { running: false, note: undefined });
  }
}

/** Start executing the queue from its head (the harness's). */
export function startQueue(name: string): void {
  if (!refused(name)) runQueue(name);
}

/** startQueue without the owned-queue guard: the planner's own start (state/planner.ts). Not exposed. */
export function runQueue(name: string): void {
  const q = queues.value[name];
  if (!q) return;
  // ▶ pressed while the stopped loop is still draining its final action:
  // cancel the stop instead of launching a second loop — the live one carries on.
  if (liveLoops.has(name)) {
    if (stopFlags.has(name)) {
      stopFlags.delete(name);
      setQueue(name, { running: true, note: "running" });
      log(name, "stop cancelled — queue continues", "info");
    }
    return;
  }
  if (q.running) return;
  if (!q.items.length) { log(name, "queue is empty", "bad"); return; }
  if (!characters.value[name]) return;
  stopFlags.delete(name);
  tallies.delete(name);
  const head = q.items[0];
  const items = head?.error ? q.items.map((it) => (it.id === head.id ? { ...it, error: undefined } : it)) : q.items;
  queues.value = { ...queues.value, [name]: { ...q, items, running: true, note: "starting…" } };
  log(name, `queue started — ${q.items.length} item${q.items.length === 1 ? "" : "s"}`, "info");
  void runLoop(name);
}

/**
 * Stop the queue: the planner's take-over and hand-back. Not exposed. `running: false` is set (and persisted)
 * IMMEDIATELY so a reload can never resurrect a stopped queue; the live loop still finishes its in-flight action,
 * then exits via the flag (liveLoops covers the drain gap).
 */
export function haltQueue(name: string): void {
  if (!queues.value[name]?.running) return;
  stopFlags.add(name);
  setQueue(name, { running: false, note: undefined });
  log(name, "queue stopped — finishing the current action", "info");
}

/**
 * Re-launch queues that were running when the page unloaded. Call once after
 * the boot sync. A queue whose character is gone is demoted to stopped — the
 * ITEMS are always kept (the queue is a document, not just a job).
 */
export function resumeQueue(): void {
  for (const [name, q] of Object.entries(queues.value)) {
    if (!q.running || liveLoops.has(name)) continue;
    if (characters.value[name]) {
      stopFlags.delete(name);
      log(name, "queue resumed after reload", "info");
      void runLoop(name);
    } else {
      setQueue(name, { running: false, note: undefined });
    }
  }
}

// Dev-only: this module owns long-lived async runners. A hot swap would
// re-create the module state (queues signal, stopFlags, liveLoops) while the
// OLD runLoop kept executing against the old objects — a zombie runner the ⏹
// button can no longer reach. Force a full page reload instead.
if (import.meta.hot) import.meta.hot.accept(() => location.reload());

