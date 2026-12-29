// Task 071 (A, E, F): the raids the stages list (`party.raids`): read, their windows tallied, their rewards claimed. Server-owned.
// The read (A): GET /raids/<code> — public (api/client.ts publicGet: no token, the docs' data bucket, never the account's) — at
// boot, once a day, and from 30 minutes before `next_start_at` every 5 minutes until the instance has ended; a code a stage
// lists and nobody read yet is read within the hour. Kept (`raids`, synced; the runtime's World.raids, planner.ts worldOf): the
// boss, the next opening, the window's length and weekdays, the instance's status, start, end and pool left, the rewards. A
// `raid` journal record (`what` "status") at a process's first read and at each change of status. The forward model has none: the outlook plays no raid.
// The window (E, F): a raid party's fights and entries (queue.ts runParty: raidFight, raidEntry, raidOut), persisted under
// ammo:v1:raids — its tolls are the window's spent purse (World.raids[code].spent, config.raidGold). After the instance's end
// one pending-items read (at rewards_distributed_at, else 15 minutes after the end; once more an hour later if nothing came):
// the planner's claim interrupt claims them, a bag of gold is opened as the bags are (queue.ts), the coins are banked and
// nothing spends or sells them; then the window's `raid` record (`what` "window"): fights, won, lost, the damage, each member's
// XP, the potions, the tolls' gold, the coins and bags come.

import { signal } from "@preact/signals";
import { publicGet } from "../api/client";
import { devlog } from "../lib/devlog";
import { guarded, journal, journalDay, journalDays, onRecord } from "../lib/journal";
import type { Rec } from "../lib/journal";
import { IS_SERVER } from "../lib/remote";
import { pendingRewards } from "./store";
import type { Raid } from "../plan/planner/types";

/** A raid as last read: the World's fields, its name and weekdays, the rewards, the instance's real end and the rewards' time. */
export interface RaidView extends Raid { name?: string; weekdays?: string[]; rewards?: unknown; ended?: number; distributed?: number; at: number }
/** The raids read, by code (synced: the Season card's line). */
export const raids = signal<Record<string, RaidView>>({});

/** One window of ours: its fights, the damage, each member's XP, the potions, the entries' fares, who stands inside now. */
export interface RaidWindow { code: string; start: number; fights: number; won: number; lost: number; dmg: number; xp: Record<string, number>; potions: Record<string, number>; tolls: number; inside: string[]; reads?: number; done?: boolean; ways?: Record<string, number>; /** Task 132 (B): the parties' keys that fought. */ parties?: string[]; /** Task 132 (D): its rewards claimed before the read. */ claimed?: Record<string, number>; /** Task 139 (B): the seconds its parties' fights waited past the slowest member's cooldown (the first: past the opening), and each party's cycle with no wait (its call to the slowest cooldown's end). */ waited?: number; cycles?: Record<string, number> }

const MIN = 60_000, HOT_MS = 5 * MIN, AHEAD_MS = 30 * MIN, DAY_MS = 24 * 60 * MIN, IDLE_MS = 60 * MIN;
/** Task 134 (D): a read that failed is read again within RETRY_MS, RETRIES times, then as `due` says; one poll's reads READ_GAP_MS apart. */
const RETRY_MS = MIN, RETRIES = 3, READ_GAP_MS = 2_000;
const KEY = "ammo:v1:raids";
const iso = (t: number | undefined): string | undefined => (t == null || !Number.isFinite(t) ? undefined : new Date(t).toISOString());
function load(): Record<string, RaidWindow> {
  try {
    return (JSON.parse(localStorage.getItem(KEY) || "{}") as Record<string, RaidWindow>) ?? {};
  } catch {
    return {};
  }
}
const windows: Record<string, RaidWindow> = IS_SERVER ? load() : {};
function save(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(windows));
  } catch {
    /* quota / unavailable — non-fatal */
  }
}
const windowOf = (code: string, start: number): RaidWindow =>
  (windows[`${code}@${start}`] ??= { code, start, fights: 0, won: 0, lost: 0, dmg: 0, xp: {}, potions: {}, tolls: 0, inside: [] });
const add = (to: Record<string, number>, from: Record<string, number>): void => { for (const [k, v] of Object.entries(from)) to[k] = (to[k] ?? 0) + v; };

/** A raid party's fight (queue.ts runParty): won or lost, the party's damage, each member's XP and potions drunk. */
export function raidFight(code: string, start: number, f: { won: boolean; dmg: number; xp: Record<string, number>; potions: Record<string, number>; party?: string; wait?: number; cycle?: number }): void {
  const w = windowOf(code, start);
  w.fights++;
  if (f.wait != null) w.waited = Math.round(((w.waited ?? 0) + f.wait) * 10) / 10; // task 139 (B)
  if (f.cycle && f.party) (w.cycles ??= {})[f.party] = f.cycle;
  if (f.party && !(w.parties ??= []).includes(f.party)) w.parties.push(f.party); // task 132 (B)
  if (f.won) w.won++; else w.lost++;
  w.dmg += f.dmg;
  add(w.xp, f.xp);
  add(w.potions, f.potions);
  save();
}
/** A member onto the raid's tile from outside: an entry, its fare the window's (once until raidOut); task 072 (C): or the item
 *  whose teleport took it in (`way`: the Enchanted Potion), counted apart. */
export function raidEntry(code: string, start: number, name: string, fare: number, way?: string): void {
  const w = windowOf(code, start);
  if (w.inside.includes(name)) return;
  w.inside.push(name);
  if (way) add((w.ways ??= {}), { [way]: 1 });
  else w.tolls += fare;
  save();
}
/** Members out of the raid's tiles (a loss wakes them at (0, 0)): their next way in is an entry again. */
export function raidOut(code: string, start: number, names: string[]): void {
  const w = windowOf(code, start);
  w.inside = w.inside.filter((n) => !names.includes(n));
  save();
}
/** The gold this window's entries took so far (the purse's spent part: config.raidGold). */
export const raidSpent = (code: string, start: number | undefined): number => (start == null ? 0 : windows[`${code}@${start}`]?.tolls ?? 0);
/** Task 071 (A): the World's raids — the reads with this window's spent purse; undefined when nothing was read. */
export function raidsOfWorld(): Record<string, Raid> | undefined {
  const rs = Object.values(raids.peek());
  if (!rs.length) return undefined;
  return Object.fromEntries(rs.map(({ name: _n, weekdays: _w, rewards: _r, distributed: _d, at: _a, ...r }) => [r.code, { ...r, spent: raidSpent(r.code, r.start), ...(playedOf(r.code).length ? { played: playedOf(r.code) } : {}), ...(drankOf(r.code).length ? { drank: drankOf(r.code) } : {}) }]));
}

/** Task 089 (B): our played windows by code — the journal's `raid` `window` records (every day read once, then as they are
 *  written): `start` → its fights a party (task 132 B: over its `parties`) and (task 131 D) the potions it drank. The World's `played` and `drank`: the last three, oldest first. */
let played: Map<string, Map<string, { fights: number; potions?: Record<string, number> }>> | undefined;
const takeWindow = (r: Rec): void => {
  if (r.k !== "raid" || r.what !== "window" || typeof r.code !== "string") return;
  let m = played!.get(r.code);
  if (!m) played!.set(r.code, (m = new Map()));
  const k = Math.max(1, Number(r.parties) || 1); // task 132 (B): a party's share of the window — its fights and the potions it drank
  m.set(String(r.start), { fights: Math.ceil((Number(r.fights) || 0) / k), ...(r.potions && typeof r.potions === "object" ? { potions: Object.fromEntries(Object.entries(r.potions as Record<string, number>).map(([c, q]) => [c, q / k])) } : {}) });
};
function windowsOf(code: string): { fights: number; potions?: Record<string, number> }[] {
  if (!played) {
    played = new Map();
    for (const d of journalDays()) for (const r of journalDay(d)) takeWindow(r);
    onRecord(takeWindow);
  }
  return [...(played.get(code) ?? [])].sort(([a], [b]) => (a < b ? -1 : 1)).slice(-3).map(([, w]) => w);
}
const playedOf = (code: string): number[] => windowsOf(code).map((w) => w.fights);
/** Task 131 (D): the potions of the last three windows that recorded them (a window of no fight drank none: it is not one of them). */
const drankOf = (code: string): { fights: number; potions: Record<string, number> }[] => windowsOf(code).filter((w) => w.fights > 0 && !!w.potions).map((w) => ({ fights: w.fights, potions: w.potions! }));

// ── the read ──

let codesOf: () => string[] = () => [];
let loadPending: () => Promise<void> = async () => {};
let timer: ReturnType<typeof setTimeout> | undefined;
const failed = new Map<string, number>(); // task 134 (D): a code's reads failed in a row
const rewardTimers = new Map<string, ReturnType<typeof setTimeout>>();

/** Around an opening: from 30 minutes before it to the instance's end, a read every 5 minutes. */
const hot = (r: RaidView, now: number): boolean => r.status === "active" || (now >= r.next - AHEAD_MS && now < r.next + r.hours * 60 * MIN);
const due = (r: RaidView | undefined, now: number): boolean => !r || now - r.at >= DAY_MS || (hot(r, now) && now - r.at >= HOT_MS - 5_000);

/** One read of a raid: kept, a `raid` record at a change of status, and an ended instance of ours gets its rewards' reads. False: it
 *  failed (the last read kept). */
export async function readRaid(code: string): Promise<boolean> {
  const res = await publicGet(`/raids/${code}`);
  let d: any;
  try {
    d = res.status === 200 ? JSON.parse(new TextDecoder().decode(res.body)).data : undefined;
  } catch {
    d = undefined;
  }
  if (!d?.monster) {
    devlog(`raids: /raids/${code} answered ${res.status || "nothing"} — ${raids.peek()[code] ? "the last read kept" : "not read yet"}`);
    return false;
  }
  const inst = d.active_instance ?? d.latest_instance, now = Date.now(), t = (s: unknown): number | undefined => (typeof s === "string" ? Date.parse(s) : undefined);
  const v: RaidView = {
    code, monster: d.monster, next: t(d.next_start_at) ?? Infinity, hours: d.schedule?.duration_hours ?? 12, name: d.name, weekdays: d.schedule?.weekdays, rewards: d.rewards, at: now,
    ...(inst ? { status: inst.status, start: t(inst.starts_at), end: t(inst.ends_at), left: inst.remaining_hp, total: inst.total_hp, ended: t(inst.ended_at), distributed: t(inst.rewards_distributed_at) } : {}),
  };
  const prev = raids.peek()[code];
  raids.value = { ...raids.peek(), [code]: v };
  if (!prev || prev.status !== v.status || prev.start !== v.start) {
    journal("raid", { what: "status", code, status: v.status ?? null, start: iso(v.start), end: iso(v.ended ?? v.end), left: v.left, total: v.total, next: iso(v.next) });
    devlog(`raids: ${code} — ${v.status ?? "no instance"}${v.left != null ? `, ${v.left.toLocaleString("en-US")} of ${(v.total ?? 0).toLocaleString("en-US")} left` : ""}; next opening ${iso(v.next)}`);
  }
  if (v.status !== "active" && v.start != null) rewardsDue(code, v);
  return true;
}

async function poll(): Promise<void> {
  if (timer) clearTimeout(timer);
  timer = undefined;
  let wait = HOT_MS; // task 120 (B.3): a read that threw is tried again in five minutes, a line an hour — never the last one
  await guarded("the raids' read", async () => {
    const now = Date.now();
    let n = 0;
    for (const code of failed.keys()) if (!codesOf().includes(code)) failed.delete(code);
    for (const code of [...new Set(codesOf())]) {
      const f = failed.get(code) ?? 0;
      if (!due(raids.peek()[code], now) && !(f > 0 && f < RETRIES)) continue;
      if (n++) await new Promise((r) => setTimeout(r, READ_GAP_MS)); // task 134 (D): a boot's reads do not answer each other's 429
      if (await readRaid(code)) failed.delete(code); else failed.set(code, f + 1);
    }
    const t = Date.now(), rs = codesOf().map((c) => raids.peek()[c]).filter((r): r is RaidView => !!r);
    wait = rs.some((r) => hot(r, t)) ? HOT_MS : Math.min(IDLE_MS, ...rs.map((r) => Math.max(10_000, r.next - AHEAD_MS - t)));
    if ([...failed.values()].some((f) => f < RETRIES)) wait = Math.min(wait, RETRY_MS);
  });
  timer = setTimeout(() => void poll(), wait);
}

/** The raids' read: at once (the boot's), then as `due` says. `codes`: the raids the stages list; `pending`: the account's
 *  pending-items read (sync.ts loadPendingRewards). Server only, started once. */
export function startRaids(codes: () => string[], pending: () => Promise<void>): void {
  codesOf = codes;
  loadPending = pending;
  if (!timer) void poll();
}

// ── the rewards (F) ──

/** An ended instance with a window of ours: its pending-items read at rewards_distributed_at, else 15 minutes after the end. */
function rewardsDue(code: string, v: RaidView): void {
  const key = `${code}@${v.start}`, w = windows[key];
  if (!w || w.done || rewardTimers.has(key)) return;
  const at = (v.distributed ?? (v.ended ?? v.end ?? Date.now()) + 15 * MIN) + (w.reads ? 60 * MIN : 0);
  rewardTimers.set(key, setTimeout(() => void rewardsRead(key), Math.max(0, at - Date.now())));
}
/** Task 132 (D): a claim of a raid's rewards ("Raid God of the Sun rewards - 2026-12-25 21:00 UTC", the claim's `ach` record) before
 *  the window's read — its items are the window's; after the read its rows were counted pending. */
const takeClaim = (r: Rec): void => {
  const at = r.k === "ach" && typeof r.claim === "string" && r.claim.startsWith("Raid ") ? / - (\d{4}-\d\d-\d\d) (\d\d:\d\d) UTC$/.exec(r.claim) : null;
  const t = at ? Date.parse(`${at[1]}T${at[2]}:00Z`) : NaN, named = (x: RaidWindow): boolean => [x.code, raids.peek()[x.code]?.name].some((n) => !!n && String(r.claim).includes(n));
  const w = at && Object.values(windows).filter((x) => Math.abs(x.start - t) < 60_000 && !x.done).sort((a, b) => Number(named(b)) - Number(named(a)))[0]; // the row names the minute and the raid
  if (!w || !r.items || typeof r.items !== "object") return;
  add((w.claimed ??= {}), r.items as Record<string, number>);
  save();
  const v = raids.peek()[w.code];
  if (v) rewardsDue(w.code, v);
};
if (IS_SERVER) onRecord(takeClaim);
/** The pending-items read after a window: the coins and bags come → the window's `raid` record; nothing → once more an hour
 *  later, then the record with what came. */
async function rewardsRead(key: string): Promise<void> {
  rewardTimers.delete(key);
  const w = windows[key];
  if (!w || w.done) return;
  await loadPending();
  w.reads = (w.reads ?? 0) + 1;
  const COINS = ["enchanted_coin", "sonnengott_coin"], BAGS = ["small_bag_of_gold", "bag_of_gold"]; // task 128: the Fairy's and the Sun's
  const rows = pendingRewards.peek().filter((p) => p.items.some((x) => COINS.includes(x.code) || BAGS.includes(x.code)));
  // task 132 (D): and what a claim took before this read (claimed)
  const count = (c: string): number => rows.reduce((t, p) => t + p.items.reduce((s, x) => s + (x.code === c ? x.quantity : 0), 0), 0) + (w.claimed?.[c] ?? 0);
  if (!rows.length && !w.claimed && w.reads < 2) {
    save();
    const r = raids.peek()[w.code];
    if (r) rewardsDue(w.code, r);
    return;
  }
  w.done = true;
  save();
  // task 139 (B): the fights a loop with no wait fits — each party's first call at the opening, the next at its cycle, to the pool's end
  const end = raids.peek()[w.code]?.ended, fit = end && w.cycles ? Object.values(w.cycles).reduce((t, c) => t + Math.floor((end - w.start) / 1000 / c) + 1, 0) : undefined;
  journal("raid", { what: "window", code: w.code, start: iso(w.start), fights: w.fights, won: w.won, lost: w.lost, dmg: w.dmg, xp: w.xp, potions: w.potions, tolls: w.tolls, ...(w.ways ? { ways: w.ways } : {}), ...((w.parties?.length ?? 0) > 1 ? { parties: w.parties!.length } : {}), ...(w.waited != null ? { waited: w.waited } : {}), ...(fit ? { fit } : {}), coins: COINS.reduce((t, c) => t + count(c), 0), bags: BAGS.reduce((t, c) => t + count(c), 0) });
  devlog(`raids: ${w.code}'s window of ${iso(w.start)} — ${w.won} of ${w.fights} fights won, ${w.dmg.toLocaleString("en-US")} damage, ${w.tolls.toLocaleString("en-US")} gold in tolls, ${COINS.reduce((t, c) => t + count(c), 0)} coins to claim`);
}
