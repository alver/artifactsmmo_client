// The planner's runtime (task 008; docs/design/planner.md B.2, C, F.5, I.2). For every character that is on
// (config `on`, DEFAULTS + Alex's patch): decide(name, world) → itemsOf → the queue, watch the queue, decide again
// when the step ends, pauses, stalls or ends empty. It is the only automatic writer of an owned queue; anything
// that goes ahead of a step goes through interrupt(). Server-only like the queue: its own key ammo:v1:planner,
// hydrated before its persisting effect; resumePlanner() from boot()/login() after resumeQueue(). With nobody on
// it does nothing: no read, no timer, no write, no log line.
//
// The seam with runLoop (a start issued from inside an effect on `queues` is lost: startQueue returns while the
// ending loop is still in liveLoops). The effect here only schedules a microtask. (1) runLoop removes a step's last
// item while its loop is alive and `running` and then sleeps 50 ms: the tick runs before that timer, so the next
// step's items are in the queue when the loop looks again — no start needed. (2) When the decision first awaits an
// achievements read, the loop may run dry and exit; its exit (running:false → return → finally, liveLoops.delete)
// is one synchronous run, so a continuation after the await finds either the loop alive and running or gone, and
// runQueue launches a new one. (3) The 5-minute tick starts any owned queue that holds items and stands stopped.

import { batch, effect, signal, untracked } from "@preact/signals";
import { IS_SERVER } from "../lib/remote";
import { RUN, devlog } from "../lib/devlog";
import { actedAt, guarded, journal, lastRecords, meterCut, meterPeek, meterWork, runInfo, setMeterKey, stackOnce, writeStatus, writeWorld } from "../lib/journal";
import { achievements, achievementsError, bankDetails, bankItems, characterList, characters, isOwned, log as activity, offerings, pendingRewards, plannerOn, pushLog } from "./store";
import { FLEET_SUPPLIES, LEFT_PARTY, OUTAGE_NOTE, WINDOW_OVER, dropItem, insideOf, partyLeft, partyWaited, haltQueue, insertItem, offeringSkips, offeringsBanked, queues, resetQueue, runQueue } from "./queue";
import { categoryLevel, offeringSlots, todayOfferings } from "./offerings";
import { liveEvents } from "./events";
import { dayGold, dayRefused, marketOf, marketState, noteBids, noteOfferLines, noteOffers, noteReserves, spentToday, stockWanted, wantRefs } from "./market";
import { reservesOf } from "../plan/planner/party";
import { cancelDay, incomeOf, loneDay } from "./income";
import { bankToNow, budgetNow, cutNow, dropNow, engineNow, keepPlan, noCookAheadNow, potionsNow, sellNow, stageFile, stagePriorities, stageTick, stagesNow, taskKeepNow } from "./stage";
import { raidSpent, raids, raidsOfWorld } from "./raids";
import { aboveFloor, echoes, invCount, minWinNow, setFightBlocks, setMinWin, setStocks, setUseFirst } from "./exec";
import { bankQty, noSlotFor, setNoSlotHook } from "./loopkit";
import { DEFAULTS, FIGHT_BLOCK_MS } from "../plan/planner/config";
import { EXPAND_BELOW, TIDY_BELOW, bankFates, expansionLine, expansionOk, freeSlots, keepDay, keptDay, tidyLeft, tidyVerdicts, usedSlots, type Fate } from "../plan/planner/bank";
import { budgetOf, dayAll, dayCap, expansionCapOf, freeKept } from "../plan/planner/budget";
import { bankAsk, loneOf, lonePart, loneStep, stageChanges, stageOf, withPriorities, type Priorities } from "../plan/planner/stage";
import { bankSec, homed, minWinOf, placeOf, staticTiles } from "../plan/planner/reach";
import { RUNE, brewsOf, cookedOf, eventWaits, foodHp, pieceWaits, runeOffer, runePays, runesHeld, stocksOf, useFoods } from "../plan/planner/consumables";
import { farmBosses, farmSearch, partyRune, partyWants, raidChoice, raidKeep, raidSplitSearch } from "../plan/planner/party";
import { roleOf } from "../plan/planner/roles";
import { foodBuy, kitBuy, stockBuy } from "../plan/planner/market";
import { SALMON } from "../plan/planner/train";
import { PEARL, pearlBuy } from "../plan/planner/wears";
import { achievement as achievementOf, item as itemOf, itemName } from "../catalog";
import { callSec, costKey, levelHoursEstimate, levelOf, perOf, sample, unitSec } from "../plan/planner/cost";
import { BankWait, CUTS, cutsOf, defectStep, rank, refused } from "../plan/planner/decide";
import { itemsOf } from "../plan/planner/compile";
import { handOver } from "../plan/planner/gear";
import { CORES, coreOf, stepText } from "../plan/planner/road";
import { isDone, targetsOf } from "../plan/planner/targets";
import { queueItemText } from "../plan/queue";
import type { QueueItem, QueueItemInput } from "../plan/queue";
import type { AccountAchievement, Character } from "../types/api";
import type { Hand, Lane, PartyStep, PlannerConfig, PlannerState, Running, Step, World } from "../plan/planner/types";

// ── state ────────────────────────────────────────────────────────────────────

const KEY = "ammo:v1:planner";
const EMPTY: PlannerState = { current: {}, costs: {}, blocked: {}, strikes: {}, config: {}, achievementsAt: 0 };

function load(): PlannerState {
  try {
    // task 019: the hive's opt-out list (`optedOut`, read by nobody since 018) is dropped at load, without a line
    const { optedOut: _, ...st } = JSON.parse(localStorage.getItem(KEY) || "{}") as Partial<PlannerState> & { optedOut?: unknown };
    return { ...EMPTY, ...st };
  } catch {
    return EMPTY;
  }
}

// The tab never hydrates or persists: its copy is a mirror fed by state/synced.ts.
export const planner = signal<PlannerState>(IS_SERVER ? load() : EMPTY);
/** Task 062 (D): every bank code's fate (bank.ts bankFates), rebuilt with the status; the Bank tab shows it. */
export const bankView = signal<Record<string, Fate>>({});
/** Task 063 (F): the Season card's word on the next bank expansion (bank.ts expansionLine), rebuilt with bankView. */
export const bankBuy = signal<string>("");
/** Task 120 (C): an owned hero with no step for STOOD_MS — since when, and the last `nostep` or `defect` message (the status, the page). */
export const stood = signal<Record<string, { since: string; why?: string }>>({});
let saved = IS_SERVER ? localStorage.getItem(KEY) : null;
if (IS_SERVER) effect(() => {
  const s = JSON.stringify(planner.value);
  if (s === saved || (saved === null && s === JSON.stringify(EMPTY))) return; // nothing changed: nothing written
  try {
    localStorage.setItem(KEY, s);
    saved = s;
  } catch {
    /* quota / unavailable — non-fatal */
  }
});

/** The stored config: DEFAULTS with Alex's patch over them. */
const storedOf = (patch: Partial<PlannerConfig>): PlannerConfig => ({ ...DEFAULTS, ...patch, on: { ...DEFAULTS.on, ...patch.on } });
let merged: { patch: Partial<PlannerConfig>; pri: Priorities | null; cfg: PlannerConfig } | undefined;
/** The stored config with the stage's priorities over it (task 109: stage.ts withPriorities; read in an effect, a new field re-runs it) —
 *  one object per patch and field (targets.ts memoises on it). */
export function configOf(patch: Partial<PlannerConfig>): PlannerConfig {
  const pri = stagePriorities.value;
  if (merged?.patch !== patch || merged.pri !== pri) merged = { patch, pri, cfg: withPriorities(storedOf(patch), pri) };
  return merged.cfg;
}
effect(() => void (plannerOn.value = configOf(planner.value.config).on));
// task 025: the executor's gate admits a fight at the planner's floor (config.risk.minWin)
effect(() => setMinWin(minWinOf({ config: configOf(planner.value.config) } as World)));

/** Task 025, settled point 2: a fight block — the brake (play against the forecast) or a gate that refused — keyed
 *  `kill:<monster>@<name>`, for 24 h or until the set (its combat pieces) or the level changes (the core reads it: reach.ts
 *  braked; the executor: exec.ts fightBlocked). No strike: the old "not a safe win", three times running, is this rule now. */
const brakedSteps = new Map<string, string>(); // name → the why of a block written while its step ran (its end record)
if (IS_SERVER) setFightBlocks((name, monster, why, set, level) => {
  if (!isOwned(name)) return;
  const now = Date.now();
  const blocked = { ...planner.value.blocked };
  for (const [k, b] of Object.entries(blocked)) if (b.until <= now) delete blocked[k];
  blocked[`kill:${monster}@${name}`] = { until: now + FIGHT_BLOCK_MS, why, set, level };
  put({ blocked });
  if (planner.value.current[name] && !planner.value.current[name]!.over) brakedSteps.set(name, `${monster}: ${why}`);
  plog(name, `blocked ${monster} for ${name} 24 h or until its set or level changes — ${why}`);
  journal("block", { who: name, target: `kill:${monster}`, until: iso(now + FIGHT_BLOCK_MS), why, level, set });
}, (name, monster) => planner.value.blocked[`kill:${monster}@${name}`]);

const put = (patch: Partial<PlannerState>): void => void (planner.value = { ...planner.value, ...patch });
const setRunning = (name: string, r: Running | undefined): void => put({ current: { ...planner.value.current, [name]: r } });

const plog = (name: string, text: string): void => devlog(`plan ${name}: ${text}`);
const fmtH = (h: number): string => (h < 10 ? h.toFixed(1) : String(Math.round(h)));
const owned = (): string[] => Object.keys(characters.value).filter(isOwned);
/** Task 039c: a character in a party — its queue holds a party's fight item; it is given nothing else while it runs. */
const inParty = (name: string): boolean => (queues.value[name]?.items ?? []).some((it) => it.kind === "fight" && !!it.party);
/** Task 107 (C.4): a member of the farm's party — it takes a spawn's order (eventorders.ts busyOf leaves it free). */
const inFarm = (name: string): boolean => (queues.value[name]?.items ?? []).some((it) => it.kind === "fight" && !!it.party?.farm);
const isStepId = (id: string): boolean => id.startsWith("pl:") && !id.startsWith("pl:int:");
/** Task 110 (A.4): the spawns whose demand held a listed objective's item (eventorders.ts) — a trip's end there asks an achievements
 *  read (intsOver), inside READS_AN_HOUR. The last few, in insertion order. */
export const achSpawns = new Set<string>();
const stepItems =(name: string, key: string): QueueItem[] => (queues.value[name]?.items ?? []).filter((it) => it.id.startsWith(`pl:${key}:`));
const laneOf = (s: Step): Lane | undefined => (s.as === "level" ? (s.target.split(":")[1] as Lane) : undefined);

const NONE: AccountAchievement[] = [];
/** Task 065 (B): the last decision's handover (gear.ts handOver) — the Stage card's rows and the status's `stage` say it. */
let lastHand: Hand[] = [];
/** Task 065 (B): a decision's handover, read once on the live World without it (its gear needs) and put in the World rank()
 *  reads. */
function handNow(now: number): Hand[] {
  return (lastHand = handOver(worldOf(now)));
}

/** Task 080 (C): the events' stocks of the last decision's World — the next World's (World.stocks): no solve reads the demand. */
let lastStocks: World["stocks"];
/** The same object while the stocks are the same (the executor's fight sets are memoised on it). */
const keepStocks = (s: World["stocks"]): void => { if (JSON.stringify(s) !== JSON.stringify(lastStocks)) setStocks((lastStocks = s)); };
/** Task 087 (A): the last decision's events whose fight waits with nobody asking (consumables.ts eventWaits) — the Stage card's
 *  lines, and a `defect` record for each, one a UTC day an event. */
let lastWaits: { event: string; line: string }[] = [];
const waitsSaid = new Set<string>();
function keepWaits(ws: { event: string; monster: string; line: string }[]): void {
  lastWaits = ws.map(({ event, line }) => ({ event, line }));
  const day = new Date().toISOString().slice(0, 10);
  for (const w of ws) if (!waitsSaid.has(`${day}|${w.event}`)) {
    waitsSaid.add(`${day}|${w.event}`);
    journal("defect", { who: "", what: `event ${w.event}: ${w.line}` });
    plog("event", `defect: ${w.event} — ${w.line}`);
  }
}
/** Task 093 (D): the last decision's listed pieces that wait on a kill nobody of ours is admitted to (consumables.ts pieceWaits) —
 *  the Stage card's rows, and a `defect` record for each, one a UTC day a piece. */
let lastPieceWaits: { piece: string; line: string }[] = [];
const piecesSaid = new Set<string>();
function keepPieceWaits(ws: { piece: string; line: string }[]): void {
  lastPieceWaits = ws;
  const day = new Date().toISOString().slice(0, 10);
  for (const w of ws) if (!piecesSaid.has(`${day}|${w.piece}`)) {
    piecesSaid.add(`${day}|${w.piece}`);
    journal("defect", { who: "", what: `piece ${w.piece}: ${w.line}` });
    plog("stage", `defect: ${w.piece} — ${w.line}`);
  }
}
/** Task 110 (A.4, D.3): the read's progress plus what was echoed since it (exec.ts `echoes`: a spawn trip's won fights, a food eaten),
 *  so a live spawn's demand and a `use` count fall as the work is made; the same array while nothing new came (targets.ts memo). */
let echoMemo: { a: AccountAchievement[]; n: number; out: AccountAchievement[] } | undefined;
// task 110 (D.3): the executor's bite reads the listed open `use` foods of the World of now
if (IS_SERVER) setUseFirst(() => useFoods(worldOf(Date.now())));
function echoed(a: AccountAchievement[], since: number): AccountAchievement[] {
  while (echoes.length && echoes[0].at <= since) echoes.shift();
  if (!echoes.length) return a;
  if (echoMemo?.a === a && echoMemo.n === echoes.length) return echoMemo.out;
  const sum = (type: string, code: string | null): number => echoes.reduce((t, e) => t + (e.type === type && e.code === code ? e.n : 0), 0);
  const out = a.map((x) => x.completed_at || !x.objectives.some((o) => sum(o.type, o.target)) ? x : { ...x, objectives: x.objectives.map((o) => ({ ...o, progress: Math.min(o.total, o.progress + sum(o.type, o.target)) })) });
  echoMemo = { a, n: echoes.length, out };
  return out;
}
/** The snapshot decide() reads. `now` is the only clock the core sees. */
export function worldOf(now: number): World {
  const st = planner.value;
  const config = configOf(st.config);
  const current: World["current"] = {};
  // task 013, settled point 9: a running ach: step is in flight only for what it still has to do — the achievements read
  // already counts what it did (its counter is actions: a drop's fights, a gather's gathers)
  // task 029: a train step of a named recipe likewise (its runs: the fleet supplies what is left of the level after them)
  const left = (r: Running): Step => (r.step.target.startsWith("ach:") ? { ...r.step, units: Math.max(0, r.step.units - r.units / perOf(r.step.work)) }
    : r.step.work.kind === "train" && r.step.work.runs ? { ...r.step, units: Math.max(0, r.step.units - r.units) } : r.step);
  for (const [n, r] of Object.entries(st.current)) if (config.on[n] && r) current[n] = left(r);
  const w: World = {
    now, characters: characterList(), bank: bankItems.value, bankGold: bankDetails.value?.gold ?? 0,
    // task 063 (C): a `noslot` end's block holds while the bank's codes and the character's bag are what they were
    achievements: echoed(achievements.value ?? NONE, st.achievementsAt), events: liveEvents(), current, costs: st.costs, config,
    blocked: Object.values(st.blocked).some((b) => b.bank) ? Object.fromEntries(Object.entries(st.blocked).filter(([k, b]) => !b.bank || b.bank === bankSig(k.slice(k.lastIndexOf("@") + 1)))) : st.blocked,
    favors: favorsOf(now), bags: bagsOf(config),
    // task 015, settled point 2: the bank's slots and the next expansion's price
    bankSlots: bankDetails.value?.slots, nextExpansion: bankDetails.value?.next_expansion_cost,
    ...(st.hunted ? { hunted: st.hunted } : {}), // task 027
    ...((m) => (m ? { market: m } : {}))(marketOf(now)), // task 032: the last read's sell orders and the references
    ...((s) => (s ? { stages: s } : {}))(stagesNow()), // task 036: the plan's stages (stage.json, state/stage.ts)
    ...((c) => (c ? { cut: c } : {}))(cutNow()), // task 041: what the bank's stones are cut into (bank.ts cutStep)
    ...((s) => (s ? { sell: s } : {}))(sellNow()), // task 062: the sell list, which the tidy takes last (bank.ts tidyStep)
    ...((k) => (k ? { taskKeep: k } : {}))(taskKeepNow()), // task 129 (A): what an items task leaves in the bank
    ...((d) => (d ? { drop: d } : {}))(dropNow()), // task 101: the codes destroyed (bank.ts); with it the marks are not read
    ...((n) => (n != null ? { bankTo: n } : {}))(bankToNow()), // task 102 (C): the bank's slots the stage asks for (bank.ts expansionDue)
    ...((b) => (b ? { budget: b } : {}))(budgetNow()), // S10-20: a v2 file's budget (budget.ts budgetOf)
    ...((p) => (p ? { potions: p } : {}))(potionsNow()), // task 045 (D): the potions the fleet will use (stage.ts usedPotions)
    ...((o) => (o.length ? { offerings: o } : {}))(offeringAsks(config)), // task 045 (C.2): the alchemy offerings' potions
    merchants: { ...incomeOf(now), spent: spentToday(now) }, // task 049: the fleet's income, the merchants' visits, the day's purchases
    ...((a) => (Object.keys(a).length ? { away: a } : {}))(awayOf()), // task 084 (D): who a spawn's trip or a party holds now
    ...((i) => (Object.keys(i).length ? { inside: i } : {}))(Object.fromEntries(Object.keys(queues.value).flatMap((n) => { const x = insideOf(n); return x ? [[n, x]] : []; }))), // task 108 (B)
    ...((n) => (n ? { noCookAhead: n } : {}))(noCookAheadNow()), // task 049 (B.2): what the cook ahead does not make
    ...((r) => (r ? { raids: r } : {}))(raidsOfWorld()), // task 071 (A): the raids read, each with its window's spent purse
    ...(st.raidPlans ? { raidPlans: st.raidPlans } : {}), // task 075 (B): the raids' kept plans
    ...(st.raidSplits ? { raidSplits: st.raidSplits } : {}), // task 132 (B): the raids' settled splits
    ...(st.farmSets ? { farmSets: st.farmSets } : {}), // task 133 (B): the farm's kept sets
    ...(lastStocks ? { stocks: lastStocks } : {}), // task 080 (C)
    ...(st.own && Object.keys(st.own).length ? { own: st.own } : {}), // task 108 (D)
    ...((d) => (d.size ? { dropAsks: Object.fromEntries(d) } : {}))(dropAsked(now)), // task 108 (C), 125 (E): a decision of the last day keeps a drop code
    ...((b) => (b.length ? { brews: Object.fromEntries(b) } : {}))(Object.entries(keptDay(st.brews, now)).map(([k, x]) => [k, { code: x.code, q: x.q }])), // task 125 (B)
    lone: loneNow(now, st.current), // task 115: the day's lone seconds
    cancels: cancelDay(now), // task 125 (D): the day's cancels
  };
  // task 096 (A): the day's gold the ceiling bounds — the journal's sum (the raid's apart) and the way-back fares the pockets hold
  // S10-20: a v2 budget's day (dayCap) is one sum: the raid's, the backpacks' and the stage's purchases inside it, an expansion's apart
  if (!dayCap(w)) return w;
  const held = homed(w).wayHeld, d = dayGold(now);
  return { ...w, spentDay: { day: d.day, gold: dayAll(w) ? d.own + d.raid + d.backpack + d.stage : d.own }, ...(held ? { wayHeld: held } : {}) };
}

/** Task 115: the seconds each character's lone steps ran today — the journal's ended ones (income.ts loneDay) and the running one's
 *  seconds inside the day (its `run`, kept across a restart). */
function loneNow(now: number, current: PlannerState["current"]): NonNullable<World["lone"]> {
  const { day, sec } = loneDay(now);
  for (const [n, r] of Object.entries(current)) if (r && !r.over && loneStep(r.step.reason?.rule, r.step.why)) sec[n] = (sec[n] ?? 0) + lonePart(r.run, now);
  return { day, sec };
}

/** Task 045 (C.2): today's alchemy offerings an owned character cannot brew itself (its alchemy under the recipe's level): the
 *  accepted one's potion, else the lowest bracket's at its level (any bracket pays the same share of its level, runOffering
 *  falls back to it) — a need of the alchemy holder (train.ts offeringParents). From the day's cache: no read. */
function offeringAsks(config: PlannerConfig): NonNullable<World["offerings"]> {
  const out: NonNullable<World["offerings"]> = [];
  for (const [name, on] of Object.entries(config.on)) {
    const ch = characters.value[name], st = on ? todayOfferings(name) : undefined;
    const s = ch && st ? offeringSlots(ch, st).find((x) => x.category === "alchemy") : undefined;
    if (!ch || !st || !s) continue;
    const lv = categoryLevel(ch, "alchemy");
    const r = s.status === "accepted" ? s.requirement : s.status === "open" ? st.offerings.filter((o) => o.category === "alchemy" && o.level_min <= lv).sort((a, b) => a.level_min - b.level_min)[0]?.requirement : undefined;
    if (r && (itemOf(r.code)?.craft?.level ?? 0) > lv) out.push({ name, code: r.code, quantity: r.quantity });
  }
  return out;
}

/** Task 084 (D): who an interrupt holds now — a spawn's trip (`pl:int:event:<key>:…`) or a party (a group interrupt, a party's
 *  fight item), as eventorders.ts busyOf reads the queues. */
function awayOf(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [n, q] of Object.entries(queues.value)) {
    const it = q?.items.find((x) => x.id.startsWith("pl:int:event:") || x.id.startsWith("pl:int:group:") || (x.kind === "fight" && !!x.party));
    if (it) out[n] = it.id.startsWith("pl:int:event:") ? "an event" : "the party";
  }
  return out;
}

/** Task 014, settled point 9: what lies in the owned characters' bags beyond their own running steps' inputs (a step's
 *  withdrawal, its sources' and its recipe's materials, a buy's currency) — stock on its way: every step starts with a
 *  bank reset. The bills count it (supply.ts billOf); a craft's withdrawal and feedable stay the bank's. */
function bagsOf(config: PlannerConfig): Record<string, number> {
  const out: Record<string, number> = {};
  for (const ch of characterList()) {
    if (!config.on[ch.name]) continue;
    const r = planner.value.current[ch.name], s = r && !r.over ? r.step : undefined;
    const inputs = new Set<string>([...Object.keys(s?.withdraw ?? {}), ...(s?.sources ?? []).map((x) => x.code)]);
    if (s?.work.kind === "craft") for (const g of itemOf(s.work.code)?.craft?.items ?? []) inputs.add(g.code);
    if (s?.work.kind === "train" && s.work.code) for (const g of itemOf(s.work.code)?.craft?.items ?? []) inputs.add(g.code); // task 029: its batch
    if (s?.work.kind === "buy") inputs.add(s.work.currency);
    for (const it of ch.inventory ?? []) if (it.code && it.quantity > 0 && !inputs.has(it.code)) out[it.code] = (out[it.code] ?? 0) + it.quantity;
  }
  return out;
}

/** Task 010: each character's active favors, from today's offerings cache (never a read), until the favor's own
 *  expiry (the accept echo's favor_expires_at) or the day's reset. A completed offering's favor stays: the API
 *  document gives `active_favors` as "XP favors active for this character until reset". */
function favorsOf(now: number): NonNullable<World["favors"]> {
  const out: NonNullable<World["favors"]> = {};
  for (const [name, st] of Object.entries(offerings.value)) {
    if (!st || Date.parse(st.expires_at) <= now) continue;
    out[name] = st.active_favors.map((f) => {
      const sel = st.selected_offerings.find((s) => s.favor?.target_type === f.target_type && s.favor.target_code === f.target_code);
      return { type: f.target_type, code: f.target_code, xp: f.xp_multiplier, drop: f.drop_multiplier, until: Date.parse(sel?.expires_at ?? st.expires_at) };
    });
  }
  return out;
}

// ── the step loop ────────────────────────────────────────────────────────────

const busy = new Set<string>(); // a decision in flight (it may wait for an achievements read)
const starts = new Map<string, { at: number; target: string; key: string }[]>();
const lastSeen = new Map<string, { at: number; counting: boolean }>(); // in memory: a stopped service counts nothing
// The brake (task 010: per target). Different short steps in a row are work; the same target started again and again is
// flapping: its 7th start inside the window blocks that target. 20 starts of any kind block everything (the ceiling).
const BRAKE_N = 6;
const BRAKE_ALL = 20;
const BRAKE_WINDOW = 10 * 60_000;
const BRAKE_HOLD = 30 * 60_000;
const BLOCK_MS = 6 * 3_600_000; // guess: long enough for an event, a bank refill or a level to change things
const STALL_SEC = 20 * 60; // guess: max(20 min, 5 × the unit estimate) of running time without the counter moving
/** Task 027f: a level step stalls after this much running time without any work of its own (any XP, kill, gather or craft
 *  its items metered). Fourth's lvl:jewelrycrafting:25 ran 33 h of 5 × 4.6 h's bound without a unit, its counter moved by
 *  the XP of its interrupts. */
const LEVEL_STALL_SEC = 60 * 60;
/** This process's last look at a level step's metered work (the meter starts again at a restart: a boot's first look is a
 *  baseline, not a move — the clock, `run` and `movedAt`, is the step's own and summed over restarts). */
const lastWork = new Map<string, { key: string; w: number }>();
const SPIN_HOLD = 60_000; // task 017: a character whose steps end at once waits this long before the next decision
const holdUntil = new Map<string, number>();
const waiting = new Map<string, { until: number; sig: string }>(); // task 063 (C): a character with nothing but `noslot` ends left

/** Task 120 (B.2): a throw in a decision — a target's scoring (decide.ts rank's `defects`), the decision whole, its notes — a
 *  `defect` record (who, the target, the message, the stack) and a raw line, once an hour a hero and target (the repeats counted). */
function flaw(name: string, target: string, why: string, stack: string | undefined): void {
  lastTrouble.set(name, `${target}: ${why}`);
  const s = stackOnce(`defect|${name}|${target}`, stack);
  if (!s) return;
  journal("defect", { who: name, target, what: `${target}: ${why}`, ...s });
  plog(name, `defect: ${target} threw — ${why}${s.n ? ` (${s.n} more since the last line)` : ""}\n  ${s.stack.join("\n  ")}`);
}
/** No step: a bank wait (task 063 (C): the decision when it runs out) or a throw even the fallback after a defect met — a `nostep`
 *  record, its stack once an hour a message, and the next try within a minute (task 120 (B.2)). */
function noStep(name: string, e: unknown, now: number): void {
  if (e instanceof BankWait) {
    const until = Math.min(now + NOSLOT_MS, ...Object.entries(planner.value.blocked).filter(([k, b]) => b.bank && k.endsWith(`@${name}`)).map(([, b]) => b.until));
    waiting.set(name, { until, sig: bankSig(name) });
    setTimeout(scheduleTick, until - now + 1000); // the decision when the wait runs out, not at the next heartbeat
    journal("nostep", { who: name, why: e.message, until: iso(until) });
    return void plog(name, `no step — ${e.message} (${new Date(until).toISOString().slice(11, 16)}Z at the latest)`);
  }
  const why = (e as Error)?.message ?? String(e), s = stackOnce(`nostep|${why}`, (e as Error)?.stack);
  lastTrouble.set(name, why);
  journal("nostep", { who: name, why, ...s });
  plog(name, `no step — ${why}${s ? `\n  ${s.stack.join("\n  ")}` : ""}`);
  retry ??= setTimeout(() => { retry = undefined; scheduleTick(); }, 60_000); // the next queue change, or a minute: never the heartbeat's five
}
let retry: ReturnType<typeof setTimeout> | undefined; // one pending: a tick decides for every hero without a step

/** Decide for a character that has no step; its items go behind whatever is queued (interrupts), then run. */
function start(name: string): void {
  const ch = characters.value[name];
  if (!ch || !isOwned(name)) return;
  const cur = planner.value.current[name];
  if (cur && !cur.over && cur.step.party && stepItems(name, cur.step.key).length) return; // task 039c: pulled into a party meanwhile
  if (queues.value[name]?.items.some((it) => isStepId(it.id))) {
    journal("defect", { who: name, what: "a decision while a step item is queued — none made" });
    return void plog(name, "defect: a decision while a step item is queued — none made");
  }
  const now = Date.now();
  const recent = (starts.get(name) ?? []).filter((s) => now - s.at < BRAKE_WINDOW);
  // Task 017: a character whose every step ends at once (each item skipped: no route off a paid isle without the fare)
  // would be decided for again and again inside one second; past the ceiling it waits a minute, with one line.
  if ((holdUntil.get(name) ?? 0) > now) return;
  // task 063 (C): nothing but steps that ended `noslot` was left — no decision until the earliest of them runs out or the bank or
  // the bag changes
  const w = waiting.get(name);
  if (w && w.until > now && w.sig === bankSig(name)) return;
  waiting.delete(name);
  if (recent.length >= BRAKE_ALL && now - recent[recent.length - 1].at < 1000) {
    holdUntil.set(name, now + SPIN_HOLD);
    plog(name, `spinning — ${recent.length} starts in 10 min, the last ones ending at once; the next decision in a minute`);
    journal("flap", { who: name, n: recent.length, until: iso(now + SPIN_HOLD), spin: true });
    return;
  }
  decideHook(name);
  let step: Step;
  let items: QueueItem[];
  let offers: ReturnType<typeof rank>["market"]; // task 032: the market's verdicts of the decision taken
  let hand: Hand[] | undefined; // task 065 (B): read once a decision, at its first rank
  let said: Record<string, unknown> = {}; // S10-03 (B): what the decision taken refused — its step record's `beat`, `cut`, `cutTop`
  const decisionWorld = (): World => ({ ...worldOf(now), hand: (hand ??= handNow(now)) });
  const core = coreOf(engineNow()) ?? CORES.s9; // S10-07: the core stage.json names, read at each decision (a step in flight runs as issued)
  const choose = (): Step => {
    const w = decisionWorld(), r = core(name, w); offers = r.market;
    for (const d of r.defects ?? []) flaw(name, d.target, d.why, d.stack); // task 120 (B.2): a target whose scoring threw, left out
    // task 120 (B.2): the page's notes of the decision taken — a throw there is a defect, never the step's loss
    try { noteBids(r.bids); noteDropAsks(r.asked, now); noteBrews(brewsOf(w), now); noteOfferLines(r.sales); keepStocks(stocksOf(w)); keepWaits(eventWaits(w)); keepPieceWaits(pieceWaits(w)); noteReserves(reservesOf(w), w.nextExpansion); keepPlan(w); }
    catch (e) { flaw(name, "the decision's notes", String(e), (e as Error)?.stack); }
    // task 096 (A): never silent — the step the day's ceiling refused is named in the line of the one taken, and once a day in the journal
    const no = refused(r.step, w, core);
    if (no) dayRefused(dayCap(w), `${name}: ${no}`);
    const gold = no && /not taken: (\S+) \(/.exec(no)?.[1];
    const c = cutsOf([...(r.cutTop ?? []), ...(gold ? [{ target: gold, by: CUTS.goldDay }] : [])]);
    said = { beat: r.beat, cut: r.cut || gold ? { ...r.cut, ...(gold ? { [CUTS.goldDay]: 1 } : {}) } : undefined, cutTop: c.cutTop?.map(({ target, by }) => ({ target, by })) };
    return no ? { ...r.step, why: `${r.step.why}; ${no}` } : r.step;
  }; // task 084 (C): the reserves on the page; 087 (A): the waits; 093 (D): a piece's
  const hold = (keys: string[]): void => {
    const blocked = { ...planner.value.blocked };
    for (const k of keys) blocked[`${k}@${name}`] = { until: now + BRAKE_HOLD, why: "flapping" };
    put({ blocked });
  };
  try {
    if (recent.length >= BRAKE_ALL) {
      // The ceiling, for what nobody foresaw: everything this character could do now is blocked for 30 minutes, so
      // the rule gives the fallback.
      plog(name, `flapping — ${recent.length} starts in 10 min, every candidate blocked 30 min (${recent.map((s) => s.key).join(", ")})`);
      const r = core(name, decisionWorld());
      const all = [...r.objectives, ...r.levels, ...r.supply, ...r.fillers].map((c) => c.target.key);
      hold(all);
      journal("flap", { who: name, n: recent.length, until: iso(now + BRAKE_HOLD), keys: recent.map((s) => s.key), targets: all.length });
      recent.length = 0;
    }
    step = choose();
    // Per target: a target this character started BRAKE_N times inside the window is blocked and the decision made
    // again — three times at most in one start(); then whatever comes is taken.
    for (let i = 0; i < 3; i++) {
      const n = recent.filter((s) => s.target === step.target).length;
      if (n < BRAKE_N) break;
      plog(name, `flapping — ${step.target}: ${n} starts in 10 min, blocked 30 min`);
      journal("flap", { who: name, target: step.target, n, until: iso(now + BRAKE_HOLD) });
      hold([step.target]);
      step = choose();
    }
    items = itemsOf(step, ch);
  } catch (e) {
    if (e instanceof BankWait) return noStep(name, e, now);
    // task 120 (B.2): the decision threw outside any one target — a `defect` record with its stack, and the role's fallback (decide.ts
    // defectStep: a fighter's task, a worker's gather), its line "fallback after a defect: <message>"; it failing too: no step
    flaw(name, "the decision", String(e), (e as Error)?.stack);
    try {
      step = defectStep(name, decisionWorld(), (e as Error)?.message ?? String(e));
      items = itemsOf(step, ch);
      said = {};
    } catch (f) {
      return noStep(name, f, now);
    }
  }
  noteOffers(name, offers);
  starts.set(name, [...recent, { at: now, target: step.target, key: step.key }]);
  lastSeen.delete(name);
  begin(name, step, items, now, said);
  // task 039c: a party's step pulls its other members — each one's running step dropped, its share written under the party's key
  if (step.party) for (const m of step.party.members) if (m.name !== name) joinParty(m, step, now);
  statusNow();
}

/** A decided step into the character's queue: its Running, its items, the queue started, its raw line and `step` record. */
function begin(name: string, step: Step, items: QueueItem[], now: number, said: Record<string, unknown> = {}): void {
  const ch = characters.value[name]!;
  const prev = planner.value.current[name];
  const lane = laneOf(step);
  const run: Running = {
    step, startedAt: now, n: items.length, run: 0, progress: 0, movedAt: 0, units: 0,
    from: step.work.kind === "train" ? levelOf(ch, step.work.lane) : undefined,
    // consecutive level steps of one lane carry the level's running seconds on
    lv: lane ? (prev?.lv && prev.lv.lane === lane && laneOf(prev.step) === lane ? prev.lv : { lane, level: levelOf(ch, lane), run: 0, full: false }) : undefined,
  };
  batch(() => {
    setRunning(name, run);
    for (const it of items) insertItem(name, it, queues.value[name]?.items.length ?? 0);
  });
  // task 108 (D): the food of its own a step takes is no longer owed it (its next reset banks what it leaves: the common stock's)
  const mine = planner.value.own?.[name];
  if (mine && Object.keys(step.withdraw ?? {}).some((c) => mine[c])) {
    const left = Object.fromEntries(Object.entries(mine).map(([c, q]) => [c, q - Math.min(q, step.withdraw?.[c] ?? 0)]).filter(([, q]) => (q as number) > 0));
    put({ own: { ...planner.value.own, [name]: left } });
  }
  runQueue(name);
  plog(name, `${step.key} (${step.as}, ${step.units} units, ${fmtH(step.hours)} h) — ${step.why}`);
  journal("step", {
    who: name, key: step.key, target: step.target, as: step.as, rule: step.reason?.rule, work: step.work, units: step.units, h: Math.round(step.hours * 1000) / 1000,
    score: Number(step.score.toPrecision(4)), why: step.why, text: stepText(step, items), parent: step.parent, for: step.for, wd: some(step.withdraw), wear: some(step.wear), until: step.until && iso(step.until),
    ...(step.visit?.cancel ? { cancel: step.visit.cancel } : {}), // task 125 (D): the day's cancels (state/income.ts)
    ...said,
  });
}

/** Task 039c (A.1, A.3): a member pulled into a party — its running step's items dropped (an `end` record `dropped`), its share of
 *  the party (its set, food and key) its step, the party's key on its fight item; already in this party: nothing. */
function joinParty(m: PartyStep["members"][number], step: Step, now: number): void {
  const ch = characters.value[m.name];
  if (!ch || !isOwned(m.name)) return;
  const r = planner.value.current[m.name];
  if (r && !r.over) {
    if (r.step.party?.key === step.party!.key) return;
    for (const it of stepItems(m.name, r.step.key)) dropItem(m.name, it.id);
    setRunning(m.name, { ...r, over: true });
    endRecord(m.name, r, "dropped", `joins the party vs ${step.party!.boss}`);
    plog(m.name, `${r.step.key} dropped — joins the party vs ${step.party!.boss}`);
  }
  const ms: Step = { ...step, character: m.name, key: step.key.replace(`@${step.character}#`, `@${m.name}#`), wear: m.wear, withdraw: m.withdraw, toll: m.toll };
  begin(m.name, ms, itemsOf(ms, ch), now);
}

// ── task 016: the journal's records of a step's end and an interrupt's ──────

const iso = (t: number): string => new Date(t).toISOString();
const some = <T extends object>(o: T | undefined): T | undefined => (o && Object.keys(o).length ? o : undefined);
const reattached = new Set<string>(); // steps and interrupts re-attached at this boot: their end is partial (the meter is in memory)
/** The bucket of the meter an item's actions go to (lib/journal.ts): a step's `pl:<key>`, an interrupt's `pl:int:<cls>:<what>`. */
const bucketOf = (id: string | undefined): string => (id?.startsWith("pl:") ? id.slice(0, id.lastIndexOf(":")) : "");
if (IS_SERVER) setMeterKey((name) => bucketOf(queues.value[name]?.items[0]?.id));

/** Task 108 (D): a worker's own food (PlannerState.own, World.own) — `q` units of `code`, a raw counted as the food it cooks into. */
function credit(name: string, code: string, q: number, why: string): void {
  const c = foodHp(code) > 0 ? { code, per: 1 } : cookedOf(code), n = c ? Math.floor(q / c.per + 1e-9) : 0;
  if (!c || n < 1 || roleOf(name, worldOf(Date.now())) !== "worker") return;
  const mine = planner.value.own?.[name] ?? {};
  put({ own: { ...planner.value.own, [name]: { ...mine, [c.code]: (mine[c.code] ?? 0) + n } } });
  plog(name, `its own food: ${itemName(c.code)} +${n} (${why}), ${(mine[c.code] ?? 0) + n} owed it`);
  journal("own", { who: name, code: c.code, q: n, why, held: (mine[c.code] ?? 0) + n });
}

/** A step is over: units done of planned, the wall, running and planned seconds, how it ended, and what its own items did. */
function endRecord(name: string, r: Running, how: "done" | "blocked" | "empty" | "lost" | "noslot" | "dropped" | "gone" | "braked", why?: string): void {
  const now = Date.now();
  // task 108 (A.1): the party's other members say what took this one ("First left the party — called to the raid (…)")
  if (r.step.party) partyLeft(r.step.party.key, name, how === "dropped" && why ? why : `its step ended (${how}${why ? `: ${why}` : ""})`);
  const m = meterCut(name, `pl:${r.step.key}`);
  // task 025, settled point 2: a fight step's fights, wins and losses, the forecast's p and seconds a win beside the measured
  // ones (the step's running seconds a win, its walks and bank trips in)
  const won = m?.won ?? 0, lost = m?.lost ?? 0, f = r.step.fight;
  const fight = f || won || lost ? { fights: won + lost, wins: won, losses: lost, p: f ? Math.round(f.p * 1000) / 1000 : undefined, pWon: won + lost ? Math.round((1000 * won) / (won + lost)) / 1000 : undefined, sec: f ? Math.round(f.sec) : undefined, secWon: won ? Math.round(r.run / won) : undefined } : undefined;
  // task 108 (D.1): what a worker's lone kills drop that a cook of ours makes a food of is its own
  if (r.step.reason?.rule === "lone") for (const [code, q] of Object.entries(m?.got ?? {})) credit(name, code, q, "its lone kills' drops");
  // S10-03 (D): a kill step's rest and food — its seconds of rest, the units eaten, a food it was sent for that the bank lacked
  const short = Object.entries(r.step.withdraw ?? {}).find(([c, q]) => foodHp(c) > 0 && (m?.wd?.[c] ?? 0) < q && bankQty(c) < q - (m?.wd?.[c] ?? 0))?.[0];
  const fed = r.step.work.kind === "kill" && !r.step.party ? { rest: Math.round(m?.by.rest ?? 0), eat: Object.values(m?.used ?? {}).reduce((t, q) => t + q, 0), short } : undefined;
  ticked.delete(`${name}|pl:${r.step.key}`);
  journal("end", {
    who: name, key: r.step.key, units: r.units, of: r.step.units, wall: Math.round((now - r.startedAt) / 1000), ran: Math.round(r.run),
    plan: Math.round(r.step.hours * 3600), how, why, partial: reattached.delete(`pl:${r.step.key}`) || undefined, fight, m,
    fed, party: r.step.party ? partyWaited(r.step.party.key, name) : undefined, // S10-03 (E): a party member's wait
  });
  statusNow();
}

/** Interrupts issued and not over yet, per character (in memory; a restart registers the queued ones again, partial). */
const ints = new Map<string, Map<string, { cls: string; what: string; at: number; removed?: string }>>();
const intOf = (name: string): Map<string, { cls: string; what: string; at: number; removed?: string }> =>
  ints.get(name) ?? ints.set(name, new Map()).get(name)!;

/** An offering interrupt's end: the day's categories completed, and every other with the item's own reason. */
function offeringOutcome(name: string): { done: string[]; open: Record<string, string> } {
  const st = offerings.value[name];
  const sk = offeringSkips.get(name);
  const skips = sk && (!st || sk.day === st.date) ? sk.why : {};
  const done = st?.completed_categories ?? [];
  const open: Record<string, string> = {};
  for (const c of st ? ["combat", ...st.skills] : Object.keys(skips)) {
    if (done.includes(c)) continue;
    open[c] = skips[c] ?? (st?.selected_offerings.some((s) => s.category === c) ? "accepted, not completed" : "not accepted");
  }
  return { done, open };
}

/** Every interrupt of this character whose items are all gone: its `int-end` with its own meter. */
function intsOver(name: string): void {
  const mine = ints.get(name);
  if (!mine?.size) return;
  const items = queues.value[name]?.items ?? [];
  for (const [bucket, o] of mine) {
    if (items.some((it) => it.id.startsWith(`${bucket}:`))) continue;
    mine.delete(bucket);
    ticked.delete(`${name}|${bucket}`);
    const m = meterCut(name, bucket);
    journal("int-end", {
      who: name, cls: o.cls, what: o.what, how: o.removed ? "removed" : "done", why: o.removed, s: Math.round((Date.now() - o.at) / 1000),
      partial: reattached.delete(bucket) || undefined, off: o.cls === "offering" ? offeringOutcome(name) : undefined, m,
    });
    // task 108 (D.2): a food bought for a worker is its own — what the purchase banked of it (its cooked units, a raw's too)
    const fb = o.cls === "merchant" ? /^food-([^-]+)-([a-z0-9_]+?)\d+$/.exec(o.what) : undefined;
    if (fb && m?.dep?.[fb[2]]) credit(fb[1], fb[2], m.dep[fb[2]], "bought");
    if (o.cls === "event" && achSpawns.has(o.what)) void readAchievements(); // task 110 (A.4)
  }
}

// ── the status and the day's snapshot (settled points 5, 6) ─────────────────

let snapDay = "";
/** The status: the run, the account's points, the bank, per character its level, place, step, queue head; the blocks,
 *  the live events, the last pause or server record. Rewritten whole every minute and at every step and end. */
function statusNow(): void {
  if (!IS_SERVER) return;
  // task 063 (C), 065 (D): a `noslot` block whose bank or bag changed has lifted — off the stored list too (the Blocked card)
  const bl = planner.value.blocked, lifted = Object.keys(bl).filter((k) => bl[k].bank && bl[k].bank !== bankSig(k.slice(k.lastIndexOf("@") + 1)));
  if (lifted.length) put({ blocked: Object.fromEntries(Object.entries(bl).filter(([k]) => !lifted.includes(k))) });
  // task 017, settled point 13: a status that cannot be built is dropped like one that cannot be written
  try {
    statusOf();
  } catch {
    /* the next minute's goes through */
  }
}
function statusOf(): void {
  const now = Date.now(), st = planner.value, d = bankDetails.value, info = runInfo();
  const done = achievements.value?.filter(isDone);
  const codes = new Set(bankItems.value.map((b) => b.code)).size;
  const w = worldOf(now), stage = stageTick(w, lastHand, lastWaits, lastPieceWaits); // task 036: the Stage card, and a stage record when the current stage changes
  writeStatus({
    t: iso(now), run: RUN, commit: info.commit, branch: info.branch, dev: info.dev, up: info.up,
    points: done ? done.reduce((s, a) => s + a.points, 0) : null,
    bank: { codes, slots: d?.slots, free: d ? d.slots - codes : undefined, gold: d?.gold, next: d?.next_expansion_cost },
    chars: Object.fromEntries(characterList().map((ch) => {
      const q = queues.value[ch.name], head = q?.items[0], r = st.current[ch.name];
      return [ch.name, {
        owned: isOwned(ch.name), lv: ch.level,
        skills: Object.fromEntries(["mining", "woodcutting", "fishing", "weaponcrafting", "gearcrafting", "jewelrycrafting", "cooking", "alchemy"].map((s) => [s, (ch as unknown as Record<string, number>)[`${s}_level`]])),
        at: [ch.x, ch.y, (ch as { layer?: string }).layer ?? "overworld"], hp: [ch.hp, ch.max_hp],
        gold: ch.gold, // task 065 (C)
        step: r && !r.over ? { key: r.step.key, as: r.step.as, rule: r.step.reason?.rule, why: r.step.why, since: iso(r.startedAt), units: r.units, of: r.step.units, h: Math.round(r.step.hours * 1000) / 1000, ran: Math.round(r.run) } : null,
        head: head ? `[${head.id}] ${queueItemText(head)}` : null, note: q?.note ?? null, running: !!q?.running, error: head?.error ?? null,
        ...(stood.peek()[ch.name] ? { stood: stood.peek()[ch.name] } : {}), // task 120 (C): no step for 30 minutes — since when, the last message
      }];
    })),
    blocked: Object.entries(st.blocked).filter(([, b]) => b.until > now).map(([k, b]) => ({ k, until: iso(b.until), why: b.why })),
    events: liveEvents().map((e) => ({ code: e.code, at: [e.map.x, e.map.y, e.map.layer], until: e.expiration })),
    market: { ...marketState.value, budget: configOf(st.config).market }, // task 032 (B.7)
    // task 096 (A): the day's gold — the ceiling (0: none), the sum, what is left, the sum by kind, the raid's apart; S10-22: a v2 budget's
    // `day` written, its ceiling and one sum with the raid's, the backpacks' and the stage's inside it (`all`)
    gold: { day: ((all, d) => ((cap, spent) => ({ cap, spent, left: cap ? Math.max(0, cap - spent) : null, by: d.by, raid: d.raid, expansion: d.expansion, backpack: d.backpack, stage: d.stage, ...(all ? { all } : {}) }))(all ? budgetOf(w)!.day! : configOf(st.config).goldDay ?? 0, all ? d.own + d.raid + d.backpack + d.stage : d.own))(dayAll(w), dayGold(now)) },
    raids: Object.values(raids.value).map((r) => ({ code: r.code, next: iso(r.next), status: r.status ?? null, start: r.start != null ? iso(r.start) : null, end: r.end != null ? iso(r.ended ?? r.end) : null, left: r.left ?? null, total: r.total ?? null, spent: raidSpent(r.code, r.start) })), // task 071 (A)
    ...(stage ? { stage } : {}),
    last: lastRecords(),
  });
}

/** The World as decide() reads it, and the planner's own state — the start of any later replay. Never the token. */
const snapshotOf = (now: number): Record<string, unknown> => {
  const st = planner.value;
  return { t: iso(now), run: RUN, commit: runInfo().commit, world: worldOf(now), bankDetails: bankDetails.value, offerings: offerings.value, planner: { current: st.current, costs: st.costs, blocked: st.blocked, strikes: st.strikes, config: st.config, offered: st.offered, ...((p) => (p ? { priorities: p } : {}))(stagePriorities.peek()) } }; // task 109: npm run outlook reads them
};
/** The day's snapshot once a day: at the first minute after 00:00 UTC, and at boot when the day has none (after the
 *  first achievements read: the World is not whole without them). */
function snapshotDue(): void {
  const day = new Date().toISOString().slice(0, 10);
  if (snapDay === day || !achievements.value) return;
  snapDay = day;
  writeWorld(day, () => snapshotOf(Date.now()));
}
/** S10-03 (A): a `tick` — each running step's and open interrupt's meter so far, every METER_TICK_MS from its start (from the boot
 *  for one re-attached), none while it did no action since the last: a restart loses only what came after a bucket's last tick. */
const METER_TICK_MS = 15 * 60_000;
const ticked = new Map<string, { at: number; n: number }>(); // `<name>|<bucket>` → its last tick (or the last time nothing had changed)
let bootAt = 0;
function meterTicks(now: number): void {
  for (const name of owned()) {
    const r = planner.value.current[name];
    for (const [key, from] of [...(r && !r.over ? [[`pl:${r.step.key}`, r.startedAt] as const] : []), ...[...(ints.get(name) ?? [])].map(([b, o]) => [b, o.at] as const)]) {
      const k = `${name}|${key}`, last = ticked.get(k);
      if (now - (last?.at ?? Math.max(from, bootAt)) < METER_TICK_MS) continue;
      const m = meterPeek(name, key), n = m ? Object.values(m.n).reduce((t, x) => t + x, 0) : 0;
      ticked.set(k, { at: now, n });
      if (m && n !== (last?.n ?? 0)) journal("tick", { who: name, key, m });
    }
  }
}
function minute(): void {
  if (!owned().length) return;
  const now = Date.now();
  // task 120 (B.3): each its own catch, a line an hour; (C) the watchdog last
  void guarded("the meter's ticks", () => meterTicks(now));
  void guarded("the status", statusNow);
  void guarded("the bank's view", bankViewNow);
  void guarded("the day's snapshot", snapshotDue);
  void guarded("the watchdog", () => watchdog(now));
}

// ── task 120 (C): the watchdog ───────────────────────────────────────────────

/** No owned hero sent an action this long, the game answering and no known wait explaining it: the fleet is wedged. */
const WEDGE_MS = 20 * 60_000;
/** An owned hero with no step this long shows on the status and the page (`stood`). */
const STOOD_MS = 30 * 60_000;
/** The service's exit code for a wedge: scripts/serve.mjs restarts it with one line, "[serve] wedged — restarting". */
export const WEDGE_EXIT = 4;
let wedgeExit: (code: number) => void = () => {}; // the service's (main.ts: process.exit); the harness's records only
export const setWedgeExit = (fn: (code: number) => void): void => void (wedgeExit = fn);
let decideHook: (who: string) => void = () => {}; // task 126 (A.4): the service's beat (main.ts) names the hero a decision begins for
export const setDecideHook = (fn: (who: string) => void): void => void (decideHook = fn);
const freeSince = new Map<string, number>(); // an owned hero with no running step: since when (this process's)
const lastTrouble = new Map<string, string>(); // a hero's last `nostep` or `defect` message
let wedged = false;
/** The minute's look: the heroes with no step for STOOD_MS (`stood`); a wedge — no owned hero acted for WEDGE_MS (lib/journal.ts
 *  actedAt; since the boot at the most) while no queue holds for an outage, no hero's step is a raid's party (its window's wait) and not
 *  every hero waits for the bank (`noslot`) — a `wedge` record and the exit `WEDGE_EXIT`, once. */
function watchdog(now: number): void {
  const names = owned();
  for (const n of names) { const r = planner.value.current[n]; if (r && !r.over) freeSince.delete(n); else if (!freeSince.has(n)) freeSince.set(n, now); }
  for (const n of [...freeSince.keys()]) if (!names.includes(n)) freeSince.delete(n);
  const st = Object.fromEntries([...freeSince].filter(([, t]) => now - t >= STOOD_MS).map(([n, t]) => [n, { since: iso(t), ...(lastTrouble.has(n) ? { why: lastTrouble.get(n) } : {}) }]));
  if (JSON.stringify(st) !== JSON.stringify(stood.peek())) stood.value = st;
  if (wedged || !bootAt || !names.length) return;
  const at = (n: string): number => Math.max(actedAt.get(n) ?? 0, bootAt);
  if (names.some((n) => now - at(n) < WEDGE_MS)) return;
  if (names.some((n) => queues.value[n]?.note === OUTAGE_NOTE)) return; // the game does not answer: the runners hold
  if (names.some((n) => { const r = planner.value.current[n]; return !!r && !r.over && !!r.step.party?.raid; })) return; // a raid window's wait
  if (names.every((n) => (waiting.get(n)?.until ?? 0) > now)) return; // every hero waits for the bank
  wedged = true;
  const who = names.map((n) => ({ who: n, since: iso(at(n)), ...(lastTrouble.has(n) ? { last: lastTrouble.get(n) } : {}) }));
  journal("wedge", { who, exit: WEDGE_EXIT });
  devlog(`server wedged — no owned hero acted for ${WEDGE_MS / 60_000} min while the game answers: ${who.map((w) => `${w.who} since ${w.since.slice(11, 16)}Z${w.last ? ` (${w.last})` : ""}`).join("; ")} — exit ${WEDGE_EXIT}, to be restarted`);
  wedgeExit(WEDGE_EXIT);
}
/** Task 101: the drop codes a need of the decisions asks (decide.ts rank's `asked`) — the Bank tab's "kept: a need asks …"; task 125 (E):
 *  each code's last ask, kept a day after it (PlannerState.dropAsked: a restart loses none). */
function noteDropAsks(asked: Record<string, number> | undefined, now: number): void {
  if (asked && Object.keys(asked).length) put({ dropAsked: keepDay(planner.value.dropAsked, Object.fromEntries(Object.entries(asked).map(([c, n]) => [c, { n }])), now) });
}
function dropAsked(now = Date.now()): Map<string, number> {
  return new Map(Object.entries(keptDay(planner.value.dropAsked, now)).map(([c, x]) => [c, x.n]));
}
/** Task 125 (B): the brews a decision had open (consumables.ts brewsOf), each kept a day after the last one (PlannerState.brews). */
function noteBrews(brews: Record<string, { code: string; q: number }>, now: number): void {
  if (Object.keys(brews).length) put({ brews: keepDay(planner.value.brews, brews, now) });
}
/** Task 063 (E), 101: a `delete` item of a code no longer to delete — off the stage's drop, or with no drop field unmarked — is dropped
 *  at once. */
function dropDeletes(): void {
  const keep = new Set(dropNow() ?? configOf(planner.peek().config).letGo ?? []);
  for (const n of owned()) for (const it of queues.peek()[n]?.items ?? []) if (it.kind === "delete" && !keep.has(it.code)) dropItem(n, it.id);
}
// Task 101: with the stage's drop Alex's marks are not read — a line at boot and at each read of the stage; a code off the list (or
// the field gone: a code unmarked) stops its deletion at once
let stageWas: typeof stageFile.value | undefined; // S10-03 (F): the last good read of this run
if (IS_SERVER) effect(() => {
  const f = stageFile.value;
  if (f.at == null) return; // not read yet: a restart's delete item of a drop code waits for the list
  untracked(() => {
    // S10-03 (F): a list or a number of the stage file that a re-read changed — a `stage` record each (the boot's read is the first)
    if (stageWas && f.stages && !f.error) for (const c of stageChanges(stageWas, f)) { devlog(`stage: ${c.field} changed${c.added ? ` +${c.added.join(", ")}` : ""}${c.removed ? ` −${c.removed.join(", ")}` : ""}${c.to !== undefined ? ` ${JSON.stringify(c.from)} → ${JSON.stringify(c.to)}` : ""}`); journal("stage", { ...c }); }
    if (f.stages && !f.error) stageWas = f;
    const marks = configOf(planner.peek().config).letGo ?? [];
    if (f.drop && marks.length) devlog(`config.letGo: ${marks.length} code${marks.length === 1 ? "" : "s"} not read — the stage's drop decides`);
    dropDeletes();
    priRead();
  });
});

/** Task 109: the keys the stage's priorities may hold — the stored config's (or a patch's) value and the field's. */
const PRI_KEYS: [string, (c: Partial<PlannerConfig>) => unknown, (p: Priorities) => unknown][] = [
  ["risk.minWin", (c) => c.risk?.minWin, (p) => p.minWin],
  ["market.day", (c) => c.market?.day, (p) => p.market?.day],
  ["market.piece", (c) => c.market?.piece, (p) => p.market?.piece],
  ["goldDay", (c) => c.goldDay, (p) => p.goldDay],
  ["expansionCap", (c) => c.expansionCap, (p) => p.expansionCap],
  ["raidGold", (c) => c.raidGold, (p) => p.raidGold],
  ["on", (c) => c.on && Object.entries(c.on).map(([n, v]) => (v ? n : `${n} off`)).join(", "), (p) => p.on],
];
/** "config.goldDay 30000, config.on … not read — the stage's priorities decide": the keys of `c` (the stored config, a patch) the field holds. */
function notRead(c: Partial<PlannerConfig>, pri: Priorities | null): string | undefined {
  const held = PRI_KEYS.filter(([, get, of]) => pri && of(pri) != null && get(c) != null);
  return held.length ? `${held.map(([k, get]) => `config.${k} ${String(get(c))}`).join(", ")} not read — the stage's priorities decide` : undefined;
}
let priWas: Priorities | null | undefined; // undefined: the stage not read yet
/** Task 109: a read of the stage — the line naming the stored keys the priorities hold; after the first (the boot's), each key that changed
 *  a `config` record and a raw line ("priorities.goldDay 30000 → 25000 (stage.json)"), who is played followed (switchOn, handBack). At the
 *  boot's read, resumePlanner takes over whom the field plays; one the field leaves off is handed back if it holds the planner's items. */
function priRead(): void {
  const patch = planner.peek().config, pri = stagePriorities.peek(), stored = storedOf(patch), now = configOf(patch);
  const line = notRead(stored, pri);
  if (line) devlog(line);
  if (priWas === undefined) {
    const kept = (["first", "exclude", "weight"] as const).filter((k) => Object.keys(patch[k] ?? {}).length).map((k) => `config.${k} ${JSON.stringify(patch[k])}`);
    if (kept.length) devlog(`${kept.join(", ")} stored — still read; no control sets them now`);
    followOn(stored.on, true);
  } else {
    const was = withPriorities(stored, priWas);
    for (const [k, get, of] of PRI_KEYS) {
      const a = String(get(was)), b = String(get(now)), by = pri && of(pri) != null ? "stage.json" : "the stored config";
      if (a === b) continue;
      devlog(`config: priorities.${k} ${a} → ${b} (${by})`);
      journal("config", { key: `priorities.${k}`, from: a, to: b, by });
    }
    if (was.expansionCap !== now.expansionCap) bankViewNow(); // the Bank tab's and the Season card's word on the expansion at once
    followOn(was.on);
  }
  priWas = pri;
}
/** Task 062 (D): the Bank tab's verdicts (bank.ts bankFates: about a decision's cost), every minute and when a mark changes;
 *  sent only when they changed. */
function bankViewNow(): void {
  try {
    const world = worldOf(Date.now());
    const fates = bankFates(world, dropAsked());
    if (JSON.stringify(fates) !== JSON.stringify(bankView.peek())) bankView.value = fates;
    const line = bankDetails.value ? expansionLine(world) : "";
    if (line !== bankBuy.peek()) bankBuy.value = line;
  } catch {
    /* the next minute's goes through */
  }
}

/** The step's counter (the stall check) and its units done, from the queue and the character. */
function measure(r: Running, ch: Character): { counter: number; units: number } {
  const mine = stepItems(ch.name, r.step.key);
  const w = r.step.work;
  let counter = (r.n - mine.length) * 1e6; // a finished item is progress
  for (const it of mine) counter += ("done" in it ? it.done ?? 0 : 0) + ((it.kind === "buy" || it.kind === "ge-buy") && it.bought ? 1 : 0) + (it.kind === "ge-bid" && (it.placed || it.cancelled || it.ended) ? 1 : 0) + (it.kind === "ge-sell" && (it.placed || it.ended) ? 1 : 0);
  // A train step: every XP of the character, not only the lane's — sourcing a batch's materials gathers or hunts first.
  if (w.kind === "train") for (const [k, v] of Object.entries(ch)) if (k.endsWith("xp") && !k.endsWith("max_xp") && typeof v === "number") counter += v;
  // the step's last item that counts: a supply step ends in a deposit-all, which has none (task 009); task 027d: a visit to
  // the tasks master counts only in a step that is the visit alone
  const items = itemsOf(r.step, ch).filter((it) => it.kind !== "deposit-all");
  const counts = (items.filter((it) => it.kind !== "task-visit").pop() ?? items.pop())?.id;
  const last = mine.find((it) => it.id === counts);
  // task 017, settled point 13: a tidy step's units are the copies of all its codes (a finished recycle item: its quantity);
  // task 041: a cut step's, the gems of all its crafts
  // task 063: a delete step's, the copies deleted; a bag step's, its craft's products
  const tidy = r.step.as === "tidy" || r.step.as === "cut" || r.step.as === "bag" ? itemsOf(r.step, ch).reduce((s, it) => {
    if (it.kind !== "recycle" && it.kind !== "craft" && it.kind !== "delete") return s;
    const live = mine.find((x) => x.id === it.id);
    return s + (live?.kind === it.kind ? live.done : it.quantity);
  }, 0) : undefined;
  const units =
    w.kind === "train" && !w.runs ? (levelOf(ch, w.lane) > (r.from ?? Infinity) ? 1 : 0) // task 029: a named recipe's step counts its runs
    : tidy != null ? tidy
    : !last ? r.units
    : last.kind === "buy" ? (last.bought ? last.quantity : 0)
    : last.kind === "ge-buy" ? last.bought ?? 0 // task 032
    : last.kind === "ge-bid" ? (last.placed ? last.quantity : last.cancelled || last.ended ? 1 : 0) // task 089 (A.7): not placed is no strike — the code's hold is the market's
    : last.kind === "ge-sell" ? last.done || (last.ended ? 1 : 0) // task 100: not offered is no strike — the code's hold is the market's
    : "done" in last ? last.done ?? 0 : 0;
  return { counter, units: Math.max(r.units, units) };
}

/** Running seconds since the last look (when one of the step's own items was the head and the queue ran, not
 *  held for an outage), the counter, the units, and a level step's level-ups. */
function observe(name: string, r: Running, now: number): Running {
  const q = queues.value[name];
  const ch = characters.value[name]!;
  const head = q?.items[0];
  const seen = lastSeen.get(name);
  // task 108 (B): a party's step does not run its clock while a member it waits for is inside an interrupt
  const held = !!r.step.party?.members.some((m) => m.name !== name && !!insideOf(m.name));
  lastSeen.set(name, { at: now, counting: !!q?.running && !!head?.id.startsWith(`pl:${r.step.key}:`) && q.note !== OUTAGE_NOTE && !held });
  const dt = seen?.counting ? Math.max(0, (now - seen.at) / 1000) : 0;
  const { counter, units } = measure(r, ch);
  // task 027f, B.2: a level step's counter is the character's own work — its items' metered XP, kills, gathers, crafts
  let moved = counter !== r.progress;
  if (r.step.as === "level") {
    const w = meterWork(name, `pl:${r.step.key}`), seen = lastWork.get(name);
    moved = seen?.key === r.step.key && w > seen.w;
    lastWork.set(name, { key: r.step.key, w });
  }
  let next = r;
  if (dt || moved || counter !== r.progress || units !== r.units) next = { ...r, run: r.run + dt, units, progress: counter, ...(moved ? { movedAt: r.run + dt } : {}) };
  if (next.lv) {
    let lv = dt ? { ...next.lv, run: next.lv.run + dt } : next.lv;
    const L = levelOf(ch, lv.lane);
    if (L > lv.level) {
      if (lv.full && L === lv.level + 1) {
        const est = levelHoursEstimate(lv.lane, lv.level, worldOf(now), ch); // task 009: combat is priced per character
        addSample(name, `level:${lv.lane}:${lv.level}`, lv.run / 3600, 5, est, 3600); // one level is one whole sample
      }
      lv = { lane: lv.lane, level: L, run: 0, full: L === lv.level + 1 };
    }
    if (lv !== next.lv) next = { ...next, lv };
  }
  return next;
}

const slow = new Set<string>();
/** One measured cost (cost.ts sample(): an exponential mean, only from five units up), its dev-log line, and
 *  "slower than expected" the first time the mean passes twice the estimate. `toSec` turns the stored unit into seconds. */
function addSample(name: string, key: string, value: number, units: number, estimate: number, toSec: number): void {
  const costs = sample(planner.value.costs, key, value, units, Date.now());
  if (costs === planner.value.costs) return;
  put({ costs });
  const c = costs[key];
  plog(name, `sample ${key} ${Math.round(value * toSec)} s (n=${c.n}, estimate ${Math.round(estimate * toSec)} s)`);
  journal("sample", { who: name, key, s: Math.round(value * toSec), units, n: c.n, mean: Math.round(c.sec * toSec), est: Math.round(estimate * toSec) });
  if (c.sec > 2 * estimate && !slow.has(key)) {
    slow.add(key);
    devlog(`plan: slower than expected — ${key} ${Math.round(c.sec * toSec)} s against ${Math.round(estimate * toSec)} s`);
    journal("slow", { key, mean: Math.round(c.sec * toSec), est: Math.round(estimate * toSec) });
  }
}

/** A kill, gather, task or craft step's running seconds ÷ units done, against the model's own estimate. */
function stepSample(name: string, r: Running): void {
  const w = r.step.work;
  const key = costKey(w);
  if (!key || !(w.kind === "kill" || w.kind === "gather" || w.kind === "task" || w.kind === "craft")) return;
  const world = { ...worldOf(Date.now()), costs: {} }; // the estimate, not the measured mean
  const t = targetsOf(world).find((x) => x.key === r.step.target && x.work.kind === w.kind) ?? { work: w };
  addSample(name, key, r.run / Math.max(1, r.units), r.units, unitSec(t, characters.value[name]!, world) / perOf(w), 1);
}

/** The lanes whose level-up ends a long block of this target: its level gates, combat for an admitted win. */
function gateLanes(s: Step): Lane[] {
  if (s.target.startsWith("lvl:")) return [s.target.split(":")[1] as Lane];
  const t = targetsOf(worldOf(Date.now())).find((x) => x.key === s.target);
  return [...new Set((t?.gates ?? []).flatMap((g): Lane[] => (g.kind === "level" ? [g.lane] : g.kind === "win" ? ["combat"] : [])))];
}

/** C.4: the pair is blocked for 6 h; the third block in a row of a target blocks it for every owned character
 *  until the next UTC day or a level-up of a lane in its gates, whichever is first. */
function blockStep(name: string, s: Step, why: string): void {
  const now = Date.now();
  const blocked = { ...planner.value.blocked };
  for (const [k, b] of Object.entries(blocked)) if (b.until <= now) delete blocked[k];
  const n = (planner.value.strikes[s.target] ?? 0) + 1;
  if (n >= 3) {
    const until = new Date(now).setUTCHours(24, 0, 0, 0);
    const lanes = gateLanes(s);
    for (const o of owned()) blocked[`${s.target}@${o}`] = { until, why: `${why} (three times running)`, levels: Object.fromEntries(lanes.map((l) => [l, levelOf(characters.value[o]!, l)])) };
    plog(name, `blocked ${s.target} for everyone until ${new Date(until).toISOString().slice(0, 16)}Z or a level-up of ${lanes.join(", ") || "—"} — ${why} (three times running)`);
    journal("block", { who: name, target: s.target, key: s.key, all: true, until: iso(until), lanes, why, strikes: n });
  } else {
    blocked[`${s.target}@${name}`] = { until: now + BLOCK_MS, why };
    plog(name, `blocked ${s.target} 6 h — ${why}`);
    journal("block", { who: name, target: s.target, key: s.key, until: iso(now + BLOCK_MS), why, strikes: n });
  }
  put({ blocked, strikes: { ...planner.value.strikes, [s.target]: n >= 3 ? 0 : n } });
}

/** The skip line runLoop wrote for this character since `since` (skipItem), as " : <what — why>". */
function skipReason(name: string, since: number): string {
  const e = activity.value.find((x) => x.character === name && x.ts >= since && x.text.startsWith("skipped: "));
  return e ? `: ${e.text.slice("skipped: ".length)}` : "";
}

/** Task 098 (C): the reason runParty ended this character's party with since `since` (queue.ts: its end line, one a member). */
function partyEnd(name: string, since: number): string | undefined {
  const e = activity.value.find((x) => x.character === name && x.ts >= since && /^the party vs .+? ends: /.test(x.text));
  return e?.text.replace(/^the party vs .+? ends: /, "");
}

/** The step is over — its items are gone, or `block` says why it fails: block or sample it, read the
 *  achievements after an objective's or a filler's step, then decide again for this character only. */
async function next(name: string, block?: string): Promise<void> {
  busy.add(name);
  try {
    const r = planner.value.current[name];
    if (r && !r.over) {
      for (const it of stepItems(name, r.step.key)) dropItem(name, it.id);
      setRunning(name, { ...r, over: true });
      // task 015, settled point 1: a step that ended because the bank had no slot is not blocked for it; task 063 (C): it is
      // taken once — no candidate for NOSLOT_MS or until the bank's codes or its bag change, and no start for the brake
      const noSlot = !block && r.units === 0 && (noSlotAt.get(name) ?? 0) >= r.startedAt;
      if (noSlot) {
        put({ blocked: { ...planner.value.blocked, [`${r.step.target}@${name}`]: { until: Date.now() + NOSLOT_MS, why: "noslot: the bank had no slot", bank: bankSig(name) } } });
        starts.set(name, (starts.get(name) ?? []).filter((s) => s.key !== r.step.key));
        plog(name, `${r.step.key} ended with no unit — the bank had no slot; no candidate for ${NOSLOT_MS / 60_000} min or until the bank's codes or its bag change`);
      }
      // task 025: a step the brake or the gate ended has its monster blocked already (setFightBlocks) — not blocked again
      const brake = brakedSteps.get(name);
      brakedSteps.delete(name);
      // task 108 (A.2): a party's step that stalled waiting for a member names it and what held it (runParty's note)
      const wait = r.step.party && !brake && block?.startsWith("stalled:") ? /^the party: (waiting for .*)$/.exec(queues.value[name]?.note ?? "")?.[1] : undefined;
      if (wait) block = `${block} — ${wait}`;
      // a step whose only fights were lost (behind a paid way the item is skipped after the death: no way back in) is a loss, not an
      // empty end: no block and no strike — the fight's own brake judges it (queue.ts cutTally); a party's keeps its own rules (below)
      const met = meterPeek(name, `pl:${r.step.key}`), lost = !block && !noSlot && !brake && !r.step.party && r.units === 0 && (met?.lost ?? 0) > 0 && !met?.won;
      const empty = !block && !noSlot && !brake && !lost && r.units === 0;
      const ended = partyEnd(name, r.startedAt); // task 098 (C): a party's reason is kept — the record's why, an empty end's block
      const skip = skipReason(name, r.startedAt);
      if (empty) block = `ended empty${skip}${ended ? `: ${ended}` : ""}`;
      // …and that wait, or an end with no unit because a member left or could not come (its item skipped: no way to the boss), is
      // not the boss's fault: no block, no strike
      // task 134 (A): nor is a raid's step that ended because its window closed (its end passed, the pool empty: "… is over (567)")
      const over = empty && !!r.step.party?.raid && !!ended?.startsWith(WINDOW_OVER);
      const free = !!r.step.party && !brake && (!!wait || over || (empty && (!!ended?.includes(LEFT_PARTY) || / is not reachable from /.test(skip))));
      endRecord(name, r, noSlot ? "noslot" : brake && !block ? "braked" : lost ? "lost" : empty || (free && !r.units) ? "empty" : block && !free ? "blocked" : "done", block ?? brake ?? (lost ? `its only fights were lost${skip}` : ended));
      if (lost) plog(name, `${r.step.key} ended with its fights lost${skip} — not blocked: the brake judges it`);
      // task 063 (D2): a training whose material went between the decision and the craft waits for the fleet — no block, no strike
      if (empty && r.step.work.kind === "train" && block!.includes(FLEET_SUPPLIES)) {
        plog(name, `${r.step.key} ended with no unit${skipReason(name, r.startedAt)}; not blocked`);
        block = undefined;
      }
      // task 027: the kills of a sale's hunt (the golden egg's chickens), for its stop (supply.ts huntStop)
      const sold = r.units > 0 && r.step.work.kind === "kill" && r.step.target.startsWith("src:") ? r.step.target.slice(4) : "";
      if (sold && targetsOf(worldOf(Date.now())).some((t) => t.work.kind === "sell" && t.work.code === sold)) {
        put({ hunted: { ...planner.value.hunted, [sold]: (planner.value.hunted?.[sold] ?? 0) + r.units } });
        plog(name, `hunted ${sold}: ${planner.value.hunted![sold]} kills`);
      }
      if (block && free) plog(name, `${r.step.key} ended: ${block} — not blocked: ${over ? "the raid's window closed" : "a member, not the boss"}`);
      else if (block) blockStep(name, r.step, block);
      else if (!lost) {
        stepSample(name, r);
        if (planner.value.strikes[r.step.target]) put({ strikes: { ...planner.value.strikes, [r.step.target]: 0 } });
        if (r.step.as === "objective" || r.step.as === "filler") await readAchievements();
      }
    }
    start(name);
  } finally {
    busy.delete(name);
  }
}

// task 047 (A.2): and no shorter than two of the step's longest calls with their trip — a bagful's craft moves the counter once
const stallBound = (r: Running): number => {
  if (r.step.as === "level") return LEVEL_STALL_SEC;
  const ch = characters.value[r.step.character];
  return Math.max(STALL_SEC, (5 * r.step.hours * 3600) / Math.max(1, r.step.units), ch ? 2 * callSec(r.step, ch) : 0);
};
const stalled = (r: Running): boolean => r.run - r.movedAt > stallBound(r);
/** Task 027f, B.3: what stood still, and for how long (the block's why: its journal line and its dev-log line). */
const stallWhy = (r: Running): string =>
  `stalled: ${r.step.as === "level" ? "no XP, kill, gather or craft of its own" : "its counter still"} for ${Math.round((r.run - r.movedAt) / 60)} min of running (${Math.round(r.run / 60)} min in all)`;

/** Task 115: a lone step the stage's count governs (its why's "(the stage's lone)") whose day's seconds reached the stage's hours, a
 *  unit of its own done — it ends there, so the day's lone steps sum to the hours ± a kill (its chunk was cut to what was left by the
 *  model's seconds a kill, and the fights may run longer). */
function loneOut(name: string, r: Running, now: number): boolean {
  if (!r.units || !loneStep(r.step.reason?.rule, r.step.why) || !r.step.why.includes("(the stage's lone)")) return false;
  const w = worldOf(now), h = loneOf(w, name), ran = w.lone?.sec[name] ?? 0;
  if (ran < h * 3600) return false;
  plog(name, `${r.step.key}: its lone hours are spent (${Math.round(ran / 360) / 10} of ${h} h today) — the step ends`);
  return true;
}

let active = false; // someone is on and the runtime was started
let ready = false; // free characters may decide: the first achievements read came back, or five minutes passed
let tickQueued = false;
function scheduleTick(): void {
  if (tickQueued) return;
  tickQueued = true;
  queueMicrotask(() => {
    tickQueued = false;
    tick();
  });
}
// Every queue write (each action's echo) → one microtask tick, outside the effect: nothing it reads is tracked.
if (IS_SERVER) effect(() => {
  queues.value;
  if (active) scheduleTick();
});

function tick(): void {
  const now = Date.now();
  for (const name of owned()) {
    intsOver(name);
    if (busy.has(name)) continue;
    const q = queues.value[name];
    const head = q?.items[0];
    if (q && !q.running && head?.error && head.id.startsWith("pl:int:")) {
      // An interrupt that pauses is removed, not the step under it (settled point 7).
      plog(name, `interrupt removed — ${queueItemText(head)}: ${head.error}`);
      const o = ints.get(name)?.get(bucketOf(head.id));
      if (o) o.removed = `${queueItemText(head)}: ${head.error}`;
      dropItem(name, head.id);
      if (head.id.startsWith("pl:int:offering:")) offeringLater(name, now);
      runQueue(name);
      continue;
    }
    const r = planner.value.current[name];
    if (r && !r.over) {
      const o = observe(name, r, now);
      if (o !== r) setRunning(name, o);
      if (!stepItems(name, r.step.key).length) { if (ready) void next(name); }
      else if (q && !q.running && head?.error && head.id.startsWith(`pl:${r.step.key}:`)) void next(name, head.error);
      else if (stalled(o)) void next(name, stallWhy(o));
      else if (loneOut(name, o, now)) void next(name);
      continue;
    }
    if (ready) void next(name);
  }
}

// ── the 5-minute tick and the achievements reads ─────────────────────────────

const TICK_MS = 5 * 60_000;
const READS_AN_HOUR = 6; // whatever asks: a step's end, the tick (the boot read and its retries are forced)
const READ_EVERY = 30 * 60_000;
let lastRead = 0; // the last attempt
const readTimes: number[] = []; // attempts of the last hour
/** sync.ts's two reads, handed over by resumePlanner (sync.ts imports this module; no cycle, no dynamic import). */
export interface Reads { loadAchievements(): Promise<void>; loadPendingRewards(): Promise<void> }
let reads: Reads | undefined;

function heartbeat(): void {
  if (!owned().length) return void (active = false); // the last one was switched off: nothing runs any more
  setTimeout(heartbeat, TICK_MS);
  // a long block ends at a level-up of a lane in its gates
  const blocked = { ...planner.value.blocked };
  let freed = false;
  for (const [k, b] of Object.entries(blocked)) {
    const ch = characters.value[k.slice(k.lastIndexOf("@") + 1)];
    if (b.levels && ch && Object.entries(b.levels).some(([lane, L]) => levelOf(ch, lane as Lane) > L)) {
      delete blocked[k];
      freed = true;
    }
  }
  if (freed) put({ blocked });
  for (const name of owned()) {
    const q = queues.value[name];
    if (busy.has(name) || !q?.items.length || q.running || q.items[0].error) continue;
    plog(name, "queue found stopped — started"); // a defect when it shows in real play
    journal("stopped", { who: name, head: `[${q.items[0].id}] ${queueItemText(q.items[0])}` });
    runQueue(name);
  }
  if (Date.now() - lastRead >= READ_EVERY) void readAchievements();
  // task 120 (B.3): each check its own catch — a throw in one (12-21: the bank's check recursing every five minutes) stops no other, nor the tick
  for (const [what, fn] of [["the offerings", catchUpOfferings], ["the bank's check", bankCheck], ["the rune's check", runeCheck], ["the party's runes", partyRuneCheck],
    ["the salmon's stock", salmonCheck], ["the raid's kept plan", raidKeepCheck], ["the raid's split", raidSplitCheck], ["the farm's sets", farmSearchCheck], ["the raid's pull", raidPull], ["the claims", claimRewards], ["the pearl's check", pearlCheck], ["the tick", tick]] as [string, () => void][])
    void guarded(what, fn); // task 071 (F): the claims — a pending row read while its claimers were in a party (a raid's rewards) is claimed after it
}

/** Task 075 (B): the raids' kept plans — a listed raid's admitted plan in what is held kept in the planner's storage (party.ts
 *  raidKeep), one a raid, with its time while its sets do not change; one that can no longer be worn dropped with a raw line. */
function raidKeepCheck(): void {
  if (!stagesNow()?.some((st) => st.party?.raids?.length)) return;
  const k = raidKeep(worldOf(Date.now()));
  if (!k) return;
  for (const x of k.said) plog(x.name, x.text);
  put({ raidPlans: k.plans });
}

/** Task 132 (B): the raids' splits — on the five-minute tick each listed raid's best split is searched (party.ts raidSplitSearch: a few
 *  solves a call, each call on a World of now, the event loop free between) until none is left, then kept in the planner's storage
 *  (World.raidSplits) when it changed, with a raw line; one search at a time. The kept split plays meanwhile. */
let splitting = false;
async function raidSplitCheck(): Promise<void> {
  if (splitting || !stagesNow()?.some((st) => st.party?.raids?.length)) return;
  splitting = true;
  try {
    await new Promise((r) => setTimeout(r, 0)); // not inside the heartbeat's own run: its checks and the pull go first
    for (const code of [...new Set(stagesNow()!.flatMap((st) => st.party?.raids ?? []))]) {
      if (stageOf(worldOf(Date.now()))?.party?.raidParties === 1) break; // one party: nothing to search
      let a = raidSplitSearch(worldOf(Date.now()), code);
      for (let i = 0; i < 60 && a.pending; i++) { await new Promise((r) => setTimeout(r, 0)); a = raidSplitSearch(worldOf(Date.now()), code); }
      if (a.pending) continue;
      const had = planner.value.raidSplits?.[code], now = { parties: a.parties, kit: a.kit };
      if (JSON.stringify(had) === JSON.stringify(now)) continue;
      put({ raidSplits: { ...planner.value.raidSplits, [code]: now } });
      const say = (ps: string[][]): string => ps.map((p) => p.join(" + ")).join(" | ");
      if (a.parties[0]?.[0]) plog(a.parties[0][0], `the raid's split (${code}): ${say(a.parties)}${say(a.kit) !== say(a.parties) ? `; its kit for ${say(a.kit)}` : ""}`);
    }
  } finally {
    splitting = false;
  }
}

/** Task 133 (B): the farm's sets — on the five-minute tick each farm boss's sets are searched (party.ts farmSearch: FARM_MOVES ratings a
 *  call, each call on a World of now, the event loop free between) until none is left, then kept in the planner's storage
 *  (World.farmSets) when they changed, with a raw line; one search at a time, after the raids' split. The kept sets play meanwhile. */
let farming = false;
async function farmSearchCheck(): Promise<void> {
  if (farming) return;
  farming = true;
  try {
    // not inside the heartbeat's own run; task 147: after the raids' split, waited for (the tick starts the split first: returning on it, no
    // farm search ever ran while a raid was listed)
    do await new Promise((r) => setTimeout(r, 1000)); while (splitting);
    const bosses = farmBosses(worldOf(Date.now()));
    const kept = Object.fromEntries(Object.entries(planner.value.farmSets ?? {}).filter(([b]) => bosses.includes(b)));
    for (const boss of bosses) {
      let a = farmSearch(worldOf(Date.now()), boss);
      for (let i = 0; i < 200 && a.pending; i++) { await new Promise((r) => setTimeout(r, 0)); a = farmSearch(worldOf(Date.now()), boss); }
      if (a.pending) continue;
      if (a.sets.length) kept[boss] = a.sets; else delete kept[boss];
      if (JSON.stringify(a.sets) !== JSON.stringify(planner.value.farmSets?.[boss] ?? [])) plog(a.sets[0]?.members[0] ?? "First", `the farm's sets (${boss}): ${a.sets.map((x) => x.members.join(" + ")).join(" | ") || "none passes"}`);
    }
    if (JSON.stringify(kept) !== JSON.stringify(planner.value.farmSets ?? {})) put({ farmSets: Object.keys(kept).length ? kept : undefined });
  } finally {
    farming = false;
  }
}

/** Task 071 (B): the raid's pull — once a listed raid is open, or its pull has come (party.ts raidChoice: its members on its tile
 *  at the opening, the reset, the walk and the way in counted, PULL_SEC ahead), the first fighter of its party that does not run
 *  the raid's step has its running step dropped (an `end` record `dropped`) and decides again: the raid's step, which pulls the
 *  others as a party's does (joinParty). Task 132 (B): every party of the raid's split, a party of workers by its first member. */
function raidPull(): void {
  if (!stagesNow()?.some((st) => st.party?.raids?.length)) return;
  const world = worldOf(Date.now());
  if (!world.raids) return;
  const pulled = new Set<string>();
  for (const name of owned()) {
    if (busy.has(name) || pulled.has(name)) continue;
    const pc = raidChoice(world, name);
    if (!pc?.raid || pc.waits) continue;
    // a fighter of the party pulls it; a party of workers alone, its first member
    if (roleOf(name, world) !== "fighter" && (pc.members.some((m) => roleOf(m.name, world) === "fighter") || pc.members[0].name !== name)) continue;
    pc.members.forEach((m) => pulled.add(m.name));
    if (pc.members.some((m) => planner.value.current[m.name]?.step.party?.raid && !planner.value.current[m.name]?.over)) continue; // already pulled
    const cur = planner.value.current[name];
    if (cur && !cur.over) {
      for (const it of stepItems(name, cur.step.key)) dropItem(name, it.id);
      setRunning(name, { ...cur, over: true });
      endRecord(name, cur, "dropped", `called to the raid (${pc.raid.code})`);
      plog(name, `${cur.step.key} dropped — called to the raid (${pc.raid.code})`);
    }
    start(name);
  }
}

/** Task 025, settled point 5: the planner buys a healing rune for a character it pays for (consumables.ts runePays: its fight
 *  work at least 5% cheaper a win, or over the floor; inside Alex's 50,000 gold; the gold after it covering the floor, the
 *  fares and a due expansion) — the merchant interrupt, as the Lost World Maps were bought: walk to the Rune Vendor, buy one
 *  with the bank's gold (a `spend` record from the echo), wear it (a worn healing rune stays on: jobgear.ts PINNED_RUNE).
 *  One at a time; a character with a step that is no fight is asked too (the rune is for its fight work on the road). */
function runeCheck(): void {
  const names = owned().filter((n) => !inParty(n)); // task 039c
  if (!names.length || !bankDetails.value) return;
  if (names.some((n) => queues.value[n]?.items.some((it) => it.id.startsWith("pl:int:merchant:rune")))) return;
  const world = worldOf(Date.now());
  const offer = runeOffer();
  if (!offer) return;
  for (const name of names) {
    const v = runePays(world, name);
    if (!v.pays && v.why.startsWith("the day's gold")) dayRefused(dayCap(world), `${name}: a healing rune (${fmtG(offer.price)} gold) — ${v.why}`); // task 096 (A)
    if (!v.pays) continue;
    const tile = staticTiles("npc", offer.npc)[0];
    plog(name, `buys a healing rune for ${fmtG(offer.price)} gold — ${v.why}`);
    journal("rune", { who: name, price: offer.price, why: v.why, held: runesHeld(world) });
    interrupt(name, "merchant", [ // spends: a hero's rune
      { kind: "buy", code: RUNE, quantity: 1, npc: offer.npc, ...(tile ? { x: tile.x, y: tile.y, layer: tile.layer } : {}) },
      { kind: "gear", desired: { rune: RUNE } },
    ], `rune${runesHeld(world)}`);
    return;
  }
}

/** Task 070 (B): the party's rune — the member that wears it in the party's plan buys it from the merchant that sells it for
 *  gold once the bank frees its gold (party.ts partyRune: after the floor, the others' reservations and a due expansion; the
 *  second after the first): the merchant interrupt [buy it, bank it], a `rune` record with `code`; the party's step wears it from
 *  the bank. One at a time, a character in a party aside. Task 073 (B): the stage's listed runes too (party.ts listedRunes). */
let runesSaid: string | undefined;
function partyRuneCheck(): void {
  const names = owned().filter((n) => !inParty(n));
  if (!names.length || !bankDetails.value) return;
  if (owned().some((n) => queues.value[n]?.items.some((it) => it.id.startsWith("pl:int:merchant:party-rune")))) return;
  const world = worldOf(Date.now());
  // task 073 (B): the runes wanted (the stage's listed count first), a raw line each time they change
  const want = partyWants(world), said = want?.runes.map((x) => `${x.name} ${x.code}`).join(", ");
  if (want && said !== runesSaid) plog(want.runes[0].name, `the party's runes wanted — ${want.waits}`);
  runesSaid = said;
  const r = partyRune(world);
  if (!r || !names.includes(r.name)) return;
  const tile = staticTiles("npc", r.npc)[0], why = `the party: ${want?.waits ?? ""}`;
  plog(r.name, `buys a ${itemName(r.code)} for ${fmtG(r.price)} gold — ${why}`);
  journal("rune", { who: r.name, code: r.code, price: r.price, why, held: world.bank.reduce((t, b) => t + (b.code === r.code ? b.quantity : 0), 0) });
  interrupt(r.name, "merchant", [ // spends: the party's rune
    { kind: "buy", code: r.code, quantity: 1, npc: r.npc, ...(tile ? { x: tile.x, y: tile.y, layer: tile.layer } : {}) },
    { kind: "deposit-all" },
  ], `party-rune${world.bank.reduce((t, b) => t + (b.code === r.code ? b.quantity : 0), 0)}`);
}

/** Task 076 (B): the salmon's stock (market.ts stockBuy) bought at the first read of the exchange that shows an order the rules
 *  admit: on the five-minute tick, the merchant interrupt of the nearest worker that is on and in no party [deposit-all, the
 *  purchase at the exchange, deposit-all], one at a time; else the wanted line that says why (state/market.ts stockWanted). Its
 *  reference is read ahead while the stock is wanted (at most once an hour). Wanted once under half, it stays so until whole.
 *  Task 082 (D): the raid's kit the same way (market.ts kitBuy: its potions and their chain's leaves), after the salmon; the
 *  wanted lines of both on the page. */
let stockOpen = false;
function salmonCheck(): void {
  if (owned().some((n) => queues.value[n]?.items.some((it) => /^pl:int:merchant:(salmon|kit|food)/.test(it.id)))) return;
  const world = worldOf(Date.now()), names = owned().filter((n) => !inParty(n));
  const s = stockBuy(world, names, stockOpen), k = kitBuy(world, names), f = foodBuy(world, names); // task 108 (D.2): the food after them
  stockOpen = !!s?.want;
  wantRefs([...(stockOpen ? [SALMON] : []), ...(k?.refs ?? []), ...(f?.refs ?? [])]);
  stockWanted([s?.line, ...(k?.lines ?? []), ...(f?.lines ?? [])].filter(Boolean).join(" · ") || undefined);
  const held = (code: string): number => world.bank.reduce((t, b) => t + (b.code === code ? b.quantity : 0), 0);
  const buy = s?.who && s.offer ? { who: s.who, o: s.offer, what: "the salmon's stock", tag: `salmon${s.held}` } : k?.who && k.offer ? { who: k.who, o: k.offer, what: "the raid's kit", tag: `kit-${k.offer.code}${held(k.offer.code)}` }
    : f?.who && f.offer ? { who: f.who, o: f.offer, what: `food for ${f.eater}`, tag: `food-${f.eater}-${f.offer.code}${held(f.offer.code)}` } : undefined;
  if (!buy) return;
  const { who, o } = buy;
  plog(who, `buys for ${buy.what} — ${o.why}`);
  interrupt(who, "merchant", [
    { kind: "deposit-all" }, // spends: the raid's kit, the salmon's stock, food on the exchange, a potion on the exchange
    { kind: "ge-buy", code: o.code, quantity: o.units, order: o.order.id, price: o.ask, ...(o.ref ? { ref: o.ref.price } : {}) },
    { kind: "deposit-all" },
  ], buy.tag);
}

/** Task 044 (B.1): a perfect pearl bought as a trade for an item is (a step's `mat:` trade: the tasks trader's crystals) — the
 *  currency withdrawn, the pearl bought at the archaeologist, banked — while the bank holds its 20 small pearls and a pearl is
 *  wanted for a character that is on (wears.ts pearlBuy): the merchant interrupt of the first it is wanted for, a fighter first,
 *  one at a time. Its next kill step's reset wears it in the doll's place (wears.ts kitOf). */
function pearlCheck(): void {
  const names = owned().filter((n) => !inParty(n));
  if (!names.length || !bankDetails.value) return;
  if (names.some((n) => queues.value[n]?.items.some((it) => it.id.startsWith("pl:int:merchant:pearl")))) return;
  const world = worldOf(Date.now());
  const b = pearlBuy(world);
  if (!b || !names.includes(b.who)) return;
  const tile = staticTiles("npc", b.npc)[0];
  plog(b.who, `buys a perfect pearl for ${b.price} ${itemName(b.currency)} — ${b.why}`);
  interrupt(b.who, "merchant", [
    { kind: "withdraw", code: b.currency, quantity: b.price }, // spends: no gold (the small pearls)
    { kind: "buy", code: PEARL, quantity: 1, npc: b.npc, ...(tile ? { x: tile.x, y: tile.y, layer: tile.layer } : {}) },
    { kind: "deposit-all" },
  ], `pearl${world.bank.reduce((t, x) => t + (x.code === b.currency ? x.quantity : 0), 0)}`);
}

// ── the bank (task 015) ──────────────────────────────────────────────────────

const noSlotAt = new Map<string, number>(); // the last time the bank had no slot for a code this character carried
/** Task 063 (C): how long a step that ended `noslot` is no candidate for its character, at most (the task's ten minutes). */
const NOSLOT_MS = 10 * 60_000;
/** Task 063 (C): what a `noslot` end waits on, hashed — the bank's slots and codes, the character's bag codes the bank has no
 *  slot for and their quantities (a tool swap's bankable codes are no change). */
function bankSig(name: string): string {
  const inv = (characters.value[name]?.inventory ?? []).filter((s) => s.code && s.quantity > 0);
  const out = new Set(noSlotFor(inv.map((s) => s.code)));
  const text = `${bankDetails.value?.slots}|${[...new Set(bankItems.value.filter((b) => b.quantity > 0).map((b) => b.code))].sort().join(",")}|${inv.filter((s) => out.has(s.code)).map((s) => `${s.code}:${s.quantity}`).sort().join(",")}`;
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) | 0;
  return h.toString(36);
}
const said = new Map<string, number>(); // a bank line's key → when it was written (each at most once in its period)
const fmtG = (n: number): string => Math.round(n).toLocaleString("en-US");
/** One `plan: bank` line, at most once per `every` ms for the same `key`; the activity log too when `activityToo`. Task 016:
 *  its `bank` record, with the numbers apart. */
function bankLine(key: string, every: number, text: string, rec: Record<string, unknown>, activityToo = false): void {
  const now = Date.now();
  if (now - (said.get(key) ?? -Infinity) < every) return;
  said.set(key, now);
  devlog(`plan: bank — ${text}`);
  journal("bank", rec);
  if (activityToo) pushLog({ ts: now, character: "bank", action: "bank", text, kind: "info" });
}
/** The bank's numbers every `bank` record carries. */
const bankNums = (world: World): Record<string, unknown> => ({ used: usedSlots(world), slots: world.bankSlots, free: freeSlots(world), next: world.nextExpansion, gold: world.bankGold });

/** Settled point 1: the executor met a bank with no slot for these codes (any character); the planner answers at once. */
setNoSlotHook((name, codes) => {
  noSlotAt.set(name, Date.now());
  const d = bankDetails.value;
  const used = new Set(bankItems.value.map((b) => b.code)).size;
  bankLine(`refused:${name}:${[...codes].sort().join(",")}`, 3_600_000, `${name} could not bank ${codes.map((c) => itemName(c)).join(", ")}: no slot (${used} codes of ${d?.slots ?? "?"} slots) — kept in the bag`,
    { what: "refused", who: name, codes, used, slots: d?.slots });
  if (active) queueMicrotask(bankCheck);
});

/**
 * Settled points 4 and 5: the bank's state in one place. Below EXPAND_BELOW free with nothing left to tidy: one
 * expansion — the `bank` interrupt on the owned character with the shortest walk to a bank — when the price is at most
 * config.expansionCap and the bank keeps GOLD_FLOOR; otherwise one line a day says why (and the activity log). With no
 * slot, nothing to tidy and no purchase: once an hour, what is stuck. The tidy itself is a step (bank.ts tidyStep).
 */
let bankBooted = false;
function bankCheck(): void {
  const names = owned();
  if (!names.length || !bankDetails.value) return;
  const world = worldOf(Date.now());
  const free = freeSlots(world)!, slots = world.bankSlots!;
  if (!bankBooted) {
    bankBooted = true;
    const tidyAt = freeKept(world, TIDY_BELOW), out = free < tidyAt ? tidyVerdicts(world).filter((v) => v.outdated) : []; // S10-20: a budget's free
    devlog(`plan: bank — ${usedSlots(world)} of ${slots} slots used (${free} free), the next expansion ${fmtG(world.nextExpansion ?? 0)} gold, bank gold ${fmtG(world.bankGold)}; tidy below ${tidyAt} free, buy below ${freeKept(world, EXPAND_BELOW)} (cap ${fmtG(expansionCapOf(world))})${free < tidyAt ? `; outdated: ${out.length ? out.map((v) => `${itemName(v.code)} ×${v.bank}`).join(", ") : "none"}` : ""}`);
    journal("bank", { what: "boot", ...bankNums(world), cap: expansionCapOf(world), outdated: free < tidyAt ? Object.fromEntries(out.map((v) => [v.code, v.bank])) : undefined });
  }
  // task 102 (C): while the bank has fewer slots than the stage's `bank` asks, the next is due at any number free, whatever is left to tidy
  const ask = bankAsk(world), why = ask != null ? `the stage asks ${ask} slots (${slots} now)` : `${free} of ${slots} slots free and nothing left to tidy`;
  if (free >= freeKept(world, EXPAND_BELOW) && ask == null) return;
  if (names.some((n) => queues.value[n]?.items.some((it) => it.kind === "expand"))) return;
  // the tidy steps first: no expansion while somebody has one (task 016, settled point 12: what tidyStep asks, for the
  // characters that are on — the verdicts without a name could hold a code nobody's tidy step takes, and buy nothing ever)
  if (ask == null && tidyLeft(world)) return;
  const e = expansionOk(world);
  if (e.ok) {
    const who = names.filter((n) => !inParty(n)).sort((a, b) => bankSec(placeOf(characters.value[a]!)) - bankSec(placeOf(characters.value[b]!)) || (a < b ? -1 : 1))[0]; // task 039c
    if (!who) return;
    devlog(`plan: bank — ${why}: ${who} buys an expansion for ${fmtG(e.price)} gold (bank gold ${fmtG(world.bankGold)})`);
    journal("bank", { what: "buy", who, price: e.price, ...bankNums(world) }); // spends: an expansion
    interrupt(who, "bank", [{ kind: "expand", price: e.price }], `expand${bankDetails.value.expansions}`);
    return;
  }
  const day = new Date().toISOString().slice(0, 10);
  bankLine(`no-buy:${day}`, 24 * 3_600_000, `${why}; the next expansion costs ${fmtG(e.price)} gold: not bought (${e.why})`,
    { what: "no-buy", price: e.price, why: e.why, ...bankNums(world) }, true);
  if (free <= 0) {
    const bags = names.flatMap((n) => noSlotFor((characters.value[n]?.inventory ?? []).filter((s) => s.code && s.quantity > 0).map((s) => s.code)).map((c) => `${n}: ${itemName(c)}`));
    bankLine("stuck", 3_600_000, `no slot free, nothing to tidy, no expansion (${e.why}): a step that would bring a code the bank does not hold waits; nobody is paused${bags.length ? `; kept in bags: ${bags.join(", ")}` : ""}`,
      { what: "stuck", why: e.why, bags, ...bankNums(world) });
  }
}

let minuteTimer: ReturnType<typeof setInterval> | undefined;
function activate(): void {
  if (active) return;
  active = true;
  setTimeout(heartbeat, TICK_MS);
  minuteTimer ??= setInterval(minute, 60_000); // task 016: the status every minute, the day's snapshot (it does nothing with nobody on)
}

/** One achievements read (at most six an hour unless forced). A completion since the read before → one pending
 *  rewards read and a claim. False when nothing new came back. */
async function readAchievements(force = false): Promise<boolean> {
  const now = Date.now();
  while (readTimes.length && now - readTimes[0] >= 3_600_000) readTimes.shift();
  if (!reads || (!force && readTimes.length >= READS_AN_HOUR)) return false;
  lastRead = now;
  readTimes.push(now);
  const before = achievements.value;
  await reads.loadAchievements();
  const after = achievements.value;
  if (achievementsError.value || !after || after === before) {
    devlog(`plan: achievements read failed — ${achievementsError.value ?? "no answer"}`);
    return false;
  }
  put({ achievementsAt: Date.now() });
  const done = before ? after.filter((a) => isDone(a) && before.some((b) => b.code === a.code && !isDone(b))) : [];
  if (done.length) {
    devlog(`plan: completed ${done.map((a) => `${a.code} (+${a.points})`).join(", ")}`);
    const total = after.filter(isDone).reduce((s, a) => s + a.points, 0);
    for (const a of done) journal("ach", { code: a.code, pts: a.points, total, at: a.completed_at ?? undefined });
    await reads.loadPendingRewards();
    claimRewards();
  }
  return true;
}

let forcedAt = -Infinity;
/** Task 019: one forced read of the achievements, at most once a minute; a completion is claimed as after any read (the Roadmap's ↻ until
 *  task 109: the service's own now, not exposed). */
export async function refreshAchievements(): Promise<void> {
  if (Date.now() - forcedAt < 60_000) return;
  forcedAt = Date.now();
  await readAchievements(true);
}

/** Task 071 (F): after the raid's rewards read (raids.ts), its rows are claimed as an achievement's. */
export const claimPending = (): void => claimRewards();
/** A pending reward → one `claim` interrupt, on the owned character with the emptiest bag; one at a time. */
function claimRewards(): void {
  if (!pendingRewards.value.length) return;
  const names = owned().filter((n) => !inParty(n)); // task 039c
  if (names.some((n) => queues.value[n]?.items.some((it) => it.id.startsWith("pl:int:claim:")))) return;
  const who = names.sort((a, b) => invCount(characters.value[a]) - invCount(characters.value[b]))[0];
  if (who) interrupt(who, "claim", [{ kind: "claim" }], Date.now().toString(36));
}

// ── interrupt() ──────────────────────────────────────────────────────────────

/** Design C.3, highest first. `group` is reserved (stage 4). A step is never inserted ahead of anything. Task 015: `bank`
 *  (an expansion) after the two that a spawn's clock sets, before the offerings: a full bank stops every deposit. */
const CLASSES = ["group", "event", "merchant", "bank", "offering", "claim"] as const;
export type InterruptClass = (typeof CLASSES)[number];
const classOf = (id: string): number => CLASSES.indexOf(/^pl:int:([a-z]+):/.exec(id)?.[1] as InterruptClass);

/**
 * The only way anything gets ahead of an owned queue's head: `items` go in ahead of it, behind any interrupt of
 * the same or a higher class, with ids pl:int:<cls>:<what>:<i>. The step keeps its items, their progress and its
 * place. Idempotent per (cls, what). False for a character the planner does not own.
 */
export function interrupt(name: string, cls: InterruptClass, items: QueueItemInput[], what: string): boolean {
  if (!IS_SERVER || !isOwned(name) || !characters.value[name]) return false;
  if (cls !== "group" && inParty(name) && !(cls === "event" && inFarm(name))) return false; // task 039c (A.3): a member in a party is given nothing else; 107: but the farm's a spawn's order
  const prefix = `pl:int:${cls}:${what}:`;
  const q = queues.value[name] ?? { items: [], running: false };
  if (q.items.some((it) => it.id.startsWith(prefix))) return false;
  let at = 0;
  while (at < q.items.length && classOf(q.items[at].id) >= 0 && classOf(q.items[at].id) <= CLASSES.indexOf(cls)) at++;
  const out = items.map((it, i) => ({ ...it, id: `${prefix}${i}` }) as QueueItem);
  batch(() => out.forEach((it, i) => insertItem(name, it, at + i)));
  plog(name, `interrupt ${cls} — ${out.map(queueItemText).join(", ")}`);
  intOf(name).set(prefix.slice(0, -1), { cls, what, at: Date.now() });
  journal("int", { who: name, cls, what, items: out.map(queueItemText) });
  if (!queues.value[name]?.running) runQueue(name);
  return true;
}

// ── offerings (task 010, section 4) ──────────────────────────────────────────
// The planner owns the trigger for its characters, per character and offerings day (the date of the most recent 00:05
// UTC): the boot, a switch-on and the five-minute tick all go through catchUpOfferings (task 018: the old daily
// trigger, queue.ts scheduleOfferings, is gone), so a service down at 00:05, a stopped queue or a character switched
// on at noon loses nothing. An item with nothing left to do ends at once (runOffering). A removed offering interrupt
// comes back an hour later, at most three times a day.

const AGAIN_MS = 3_600_000;
const AGAIN_MAX = 3;
const offerDay = (now: number): string => new Date(now - 5 * 60_000).toISOString().slice(0, 10);
type Offered = NonNullable<PlannerState["offered"]>[string];
const putOffered = (name: string, o: Offered): void => put({ offered: { ...planner.value.offered, [name]: o } });

/** One offering interrupt for this character and today's offerings day, recorded: the catch-up (task 028: the panel's
 *  buttons are gone). False when one is already queued or the character is not owned. */
export function offeringsDue(name: string): boolean {
  if (!IS_SERVER || !isOwned(name) || !characters.value[name] || inParty(name)) return false; // task 039c: after the party
  const day = offerDay(Date.now());
  if (planner.value.offered?.[name]?.day !== day) putOffered(name, { day, n: 0 });
  return interrupt(name, "offering", [{ kind: "offering" }], day);
}

/** Every owned character without an offering interrupt for today gets one; a removed one is issued again when due. */
function catchUpOfferings(): void {
  const now = Date.now();
  const day = offerDay(now);
  for (const name of owned().filter((n) => !inParty(n))) {
    const o = planner.value.offered?.[name];
    if (o?.day !== day) offeringsDue(name);
    else if (o.again && o.again <= now) {
      putOffered(name, { day, n: o.n });
      plog(name, `offering interrupt issued again (${o.n} of ${AGAIN_MAX} today)`);
      interrupt(name, "offering", [{ kind: "offering" }], day);
    } else if (!o.again) retryOffering(name, day, o, now);
  }
}

/** Task 045 (C.1): an offering left open at the day's round is tried again that day once its item is in the bank (a brew of
 *  the alchemy holder, a drop the fighters bring: queue.ts offeringsBanked) — at most once an hour; the categories still out
 *  of reach stay skipped (the item's `skip`). Task 047b (B): the hour is a category's — every banked category not tried in
 *  the last hour goes in one interrupt, whatever else was tried (045's one `retry` counts for every category). */
function retryOffering(name: string, day: string, o: Offered, now: number): void {
  const ch = characters.value[name], st = todayOfferings(name);
  if (!ch || !st || queues.value[name]?.items.some((it) => it.kind === "offering")) return;
  const cats = offeringsBanked(ch, st).filter((c) => (o.retried?.[c] ?? o.retry ?? 0) + AGAIN_MS <= now);
  if (!cats.length) return;
  const skip = offeringSlots(ch, st).filter((s) => s.status !== "done" && !cats.includes(s.category)).map((s) => s.category);
  putOffered(name, { ...o, retried: { ...o.retried, ...Object.fromEntries(cats.map((c) => [c, now])) } });
  plog(name, `offering tried again: ${cats.join(", ")} — its item is in the bank`);
  interrupt(name, "offering", [{ kind: "offering", day: st.date, ...(skip.length ? { skip } : {}) }], day);
}

/** A paused offering interrupt was removed (an error at the altar): it comes back in an hour, three times a day at most. */
function offeringLater(name: string, now: number): void {
  const day = offerDay(now);
  const o = planner.value.offered?.[name];
  const n = o?.day === day ? o.n : 0;
  if (n >= AGAIN_MAX) return void plog(name, `offering interrupt not issued again — ${AGAIN_MAX} times today already`);
  putOffered(name, { day, n: n + 1, again: now + AGAIN_MS });
  plog(name, `offering interrupt comes back at ${new Date(now + AGAIN_MS).toISOString().slice(11, 16)}Z (${n + 1} of ${AGAIN_MAX} today)`);
}

// ── taking a character over, handing it back ─────────────────────────────────

/** Switched on: every queued item that is not the planner's goes (one dev-log line each), the queue stopped until
 *  the first step starts it. The in-flight action is not waited for: its result is id-guarded (runLoop ignores a
 *  finished step whose item is gone). */
function takeOver(name: string): string[] {
  const q = queues.value[name];
  if (q?.running) haltQueue(name);
  const dropped: string[] = [];
  for (const it of q?.items ?? []) if (!it.id.startsWith("pl:int:")) {
    plog(name, `took over — dropped [${it.id}] ${queueItemText(it)}`);
    dropped.push(`[${it.id}] ${queueItemText(it)}`);
  }
  resetQueue(name, (it) => it.id.startsWith("pl:int:"));
  return dropped;
}

/** Switched off: the planner's items go, the queue stays empty and stopped. */
function handBack(name: string): void {
  if (queues.value[name]?.running) haltQueue(name);
  resetQueue(name, (it) => !it.id.startsWith("pl:"));
  const st = planner.value;
  const r = st.current[name];
  if (r && !r.over) endRecord(name, r, "dropped", "handed back");
  ints.delete(name);
  put({ current: { ...st.current, [name]: undefined } });
  lastSeen.delete(name);
  starts.delete(name);
  plog(name, "handed back — the queue is empty and stopped; blocks and costs are kept");
}

function switchOn(name: string): void {
  activate();
  journal("config", { who: name, on: true, dropped: takeOver(name) });
  catchUpOfferings();
  busy.add(name);
  void (async () => {
    try {
      if (!achievements.value) await readAchievements(true);
      ready = true;
      start(name);
    } finally {
      busy.delete(name);
    }
  })();
}

/** The stored config, a patch over DEFAULTS (the scenarios' and checks'; no control of the page writes it since task 109). Task 109: a
 *  patch of a key the stage's priorities hold is refused with the line that says so. Switching a character on takes it over; off hands it
 *  back. */
export function setPlannerConfig(patch: Partial<PlannerConfig>): void {
  const st = planner.value, refused = notRead(patch, stagePriorities.peek());
  if (refused) return void devlog(refused);
  const was = configOf(st.config).on;
  put({ config: { ...st.config, ...patch, ...(patch.on ? { on: { ...st.config.on, ...patch.on } } : {}) } });
  journal("config", { patch });
  if (patch.letGo || patch.expansionCap != null) bankViewNow(); // task 062: the Bank tab's verdicts follow a mark at once (063: the cap's line too)
  // task 063 (E): a mark taken off stops the deletion of that code at once
  if (patch.letGo) dropDeletes();
  followOn(was);
}

/** Who the planner plays, against `was`: one switched on is taken over, one switched off handed back. At boot (`boot`, the stage's first
 *  read: before the sync) only a hand-back of one that holds the planner's items — resumePlanner takes over whom the config plays. */
function followOn(was: Record<string, boolean>, boot = false): void {
  const on = configOf(planner.value.config).on;
  for (const name of Object.keys(characters.value)) {
    if (!!on[name] === !!was[name]) continue;
    if (on[name]) { if (!boot) switchOn(name); }
    else if (!boot || queues.value[name]?.items.some((it) => it.id.startsWith("pl:")) || (planner.value.current[name] && !planner.value.current[name]!.over)) {
      handBack(name);
      journal("config", { who: name, on: false });
    }
  }
}

// ── boot ─────────────────────────────────────────────────────────────────────

/** A free character's first decision waits for the first achievements read (retried every minute), at most five minutes. */
async function bootRead(first: boolean): Promise<void> {
  const ok = await readAchievements(true);
  if (first) {
    await reads?.loadPendingRewards();
    void guarded("the claims", claimRewards); // task 120 (B.3): a throw here, as in the heartbeat, stops no first decision
  }
  if (ok) ready = true;
  else if (!ready) setTimeout(() => void bootRead(false), 60_000);
  if (ready) void guarded("the bank's check", bankCheck); // task 015: the bank's line at boot, and its answer
  if (ok) minute(); // task 016: the status, and the day's snapshot if the day has none
  scheduleTick();
}

/** Task 047 (B): a craft's block that stands at boot as "stalled: its counter still" was a bagful's cooldown across a restart, not
 *  a stall — dropped, with its target's strikes (a third ends the craft for the fleet until midnight). Every other block stays. */
function dropCraftStalls(now: number): void {
  const st = planner.value, blocked = { ...st.blocked }, strikes = { ...st.strikes };
  const crafts = (target: string): boolean => {
    const [kind, code, i] = target.split(":");
    return kind === "gear" || kind === "cut" || (kind === "mat" && !!itemOf(code)?.craft) || (kind === "ach" && achievementOf(code)?.objectives[Number(i)]?.type === "crafting");
  };
  for (const [k, b] of Object.entries(st.blocked)) {
    const target = k.slice(0, k.lastIndexOf("@"));
    const stall = b.why.startsWith("stalled: its counter still") && crafts(target);
    const fleet = b.why.includes(FLEET_SUPPLIES); // task 063 (D2): a training that waited for the fleet's material is no block
    if (b.until <= now || (!stall && !fleet)) continue;
    delete blocked[k];
    strikes[target] = 0;
    devlog(`plan: block of ${k} dropped at boot, its strikes 0 — ${stall ? "a bagful's cooldown across a restart, not a stall" : "a training waits for the fleet's material, no block"} (${b.why})`);
  }
  if (Object.keys(blocked).length !== Object.keys(st.blocked).length) put({ blocked, strikes });
}

/** Task 052: a brake block that stands at boot and that the brake would not write now — its tally credibly above the floor
 *  (exec.ts aboveFloor; Fifth's Cursed Tree of 11-30, "forecast 99%, won 49 of 52") — is dropped. A gate's block stays. */
function dropFloorBrakes(now: number): void {
  const blocked = { ...planner.value.blocked };
  for (const [k, b] of Object.entries(blocked)) {
    const m = /^forecast \d+%, won (\d+) of (\d+)$/.exec(b.why);
    if (!k.startsWith("kill:") || b.until <= now || !m || !aboveFloor(Number(m[2]), Number(m[2]) - Number(m[1]))) continue;
    delete blocked[k];
    devlog(`plan: block of ${k} dropped at boot — play above the floor ${Math.round(100 * minWinNow())}% (${b.why})`);
  }
  if (Object.keys(blocked).length !== Object.keys(planner.value.blocked).length) put({ blocked });
}

/** Task 110 (A.2): a gate's block written before a short stack ended an item dry — its why the gate's alone (not "with its take
 *  whole"), its set holding a potion (12-14: Fourth's and First's Sea Marauder, 6 and 5 Greater Health left) — is dropped.
 *  shortcut: an offering's or a hunt's gate block (no take) with a potion worn reads the same and goes too; it is written again at
 *  its next refusal. */
function dropShortStacks(now: number): void {
  const blocked = { ...planner.value.blocked };
  for (const [k, b] of Object.entries(blocked)) {
    if (!k.startsWith("kill:") || b.until <= now || !/^forecast \d+% at the gate vs .+, below the floor \d+%$/.test(b.why) || !(b.set ?? "").split(",").some((c) => itemOf(c)?.type === "utility")) continue;
    delete blocked[k];
    devlog(`plan: block of ${k} dropped at boot — a short stack, no verdict on the monster (${b.why})`);
  }
  if (Object.keys(blocked).length !== Object.keys(planner.value.blocked).length) put({ blocked });
}

/** Task 108 (A.3): a block a party's break wrote that was no verdict on the boss — a `kill:` block whose why is a member gone
 *  ("First is not in the party any more", the runner's before 108), a `party:` block of a stall (its counter stands only while
 *  the party waits for a member) or of an empty end because a member left or could not come — is dropped, its strikes 0; task 134
 *  (A): and a raid's empty end because its window closed, its strikes 0 though its block ran out. */
function dropPartyBlocks(now: number): void {
  const st = planner.value, blocked = { ...st.blocked }, strikes = { ...st.strikes };
  for (const [k, b] of Object.entries(st.blocked)) {
    const target = k.slice(0, k.lastIndexOf("@"));
    const gone = / is not in the party any more$/.test(b.why) || b.why.includes(LEFT_PARTY);
    const mine = target.startsWith("kill:") ? gone : target.startsWith("party:") && (b.why.startsWith("stalled:") || (b.why.startsWith("ended empty") && (gone || / is not reachable from /.test(b.why))));
    // task 134 (A): a raid's step that ended because its window closed is no block and no strike — its strikes go, the block run out too
    const over = target.startsWith("raid:") && b.why.startsWith("ended empty") && b.why.includes(WINDOW_OVER);
    if (over && strikes[target]) strikes[target] = 0;
    if (b.until <= now || !(mine || over)) continue;
    delete blocked[k];
    if (target.startsWith("party:")) strikes[target] = 0;
    devlog(`plan: block of ${k} dropped at boot — a party's break, no verdict on the boss (${b.why})`);
  }
  // task 134 (A): a raid's strikes with no block of it standing (run out and pruned: last window's) are 0 — no third strike tonight from them
  for (const t of Object.keys(strikes)) if (t.startsWith("raid:") && strikes[t] && !Object.keys(blocked).some((x) => x.startsWith(`${t}@`) && blocked[x].until > now)) strikes[t] = 0;
  if (Object.keys(blocked).length !== Object.keys(st.blocked).length || JSON.stringify(strikes) !== JSON.stringify(st.strikes)) put({ blocked, strikes });
}

/**
 * Called from boot()/login() after resumeQueue(). Per owned character: anything queued that
 * is not the planner's → taken over; the step's items still queued → re-attached (nothing written, the queue
 * started if it stands); otherwise the next decision follows the first achievements read.
 */
export function resumePlanner(r: Reads): void {
  reads = r;
  bootAt = Date.now();
  const names = owned();
  const info = runInfo();
  // task 016: the boot record, then what ended at this boot (its own records come after it)
  const chars: Record<string, Record<string, unknown>> = {};
  const after: (() => void)[] = [];
  if (names.length) activate();
  dropCraftStalls(Date.now());
  dropFloorBrakes(Date.now());
  dropShortStacks(Date.now());
  dropPartyBlocks(Date.now());
  for (const name of names) {
    const q = queues.value[name];
    const r = planner.value.current[name];
    const c: Record<string, unknown> = (chars[name] = {});
    if (q?.items.some((it) => !it.id.startsWith("pl:"))) c.took = takeOver(name);
    // the interrupts still queued go on: their int-end is partial (what ran before the restart was not metered here)
    for (const it of queues.value[name]?.items ?? []) {
      const m = /^pl:int:([a-z]+):(.+):\d+$/.exec(it.id), bucket = bucketOf(it.id);
      if (m && !intOf(name).has(bucket)) {
        intOf(name).set(bucket, { cls: m[1], what: m[2], at: Date.now() });
        reattached.add(bucket);
        ((c.ints ??= []) as string[]).push(bucket);
      }
    }
    if (r && !r.over && stepItems(name, r.step.key).length) {
      plog(name, `re-attached ${r.step.key}`);
      // task 047 (A.1): a restart is not standing still — an item's `done` lands after its call's cooldown, so the call in flight
      // is lost to the counter: its cooldown waited out and its work banked from the bag move nothing. The stall clock starts here.
      if (r.step.as !== "level") setRunning(name, { ...r, movedAt: r.run });
      c.step = r.step.key;
      reattached.add(`pl:${r.step.key}`);
      if (!queues.value[name]?.running) runQueue(name);
      continue;
    }
    for (const it of queues.value[name]?.items ?? []) if (isStepId(it.id)) dropItem(name, it.id); // a step nobody knows
    if (r && !r.over) {
      setRunning(name, { ...r, over: true }); // it ended while the service was down: no sample
      after.push(() => endRecord(name, r, c.took ? "dropped" : "gone", c.took ? "taken over at boot" : "its items were gone at boot"));
    }
    if (queues.value[name]?.items.length && !queues.value[name].running) runQueue(name); // interrupts run meanwhile
  }
  journal("boot", { dev: info.dev, commit: info.commit, branch: info.branch, chars });
  for (const f of after) f();
  if (!names.length) return;
  catchUpOfferings();
  setTimeout(() => {
    ready = true;
    scheduleTick();
  }, 5 * 60_000);
  void bootRead(true);
}

// A hot swap would double-register the module-level effects — reload instead (same as queue.ts).
if (import.meta.hot) import.meta.hot.accept(() => location.reload());

