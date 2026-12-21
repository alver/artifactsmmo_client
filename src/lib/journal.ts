// The journal (task 016; the schema is docs/journal.md): what the planner decided and what each step did, one JSON
// record a line, written by the runtime at the moment the thing happens from what the engine knows then — never derived
// from the raw log. Beside it: the raw log in hourly files, a status file rewritten every minute, a World snapshot a day.
// Which file a line goes to is decided here (fileSinks): the service hands it the disk (src/server/main.ts), the harness
// a Map (scripts/harness/index.mts). Every write is caught: a write that fails is dropped, as devlog's is, and never
// breaks the runner. In the tab nothing is installed and nothing is written.
//
// The meter (settled point 4) sits in act() (src/api/actions.ts), the one place every action's echo passes. Per
// character, an action's slice runs from its request to the character's next request (or the cut); its echo's
// cooldown seconds go to the group of the cooldown's reason, the rest of the slice is `wait` (retries, an outage hold,
// the runtime's own time). A slice belongs to the bucket the runtime names at the request (setMeterKey: the head item's
// step or interrupt); meterCut hands a bucket over and forgets it. In memory only: a restart loses what was metered since the
// bucket's last `tick` (S10-03: meterPeek, written by the planner every 15 min).

import { RUN, devlog } from "./devlog";
import type { ActionResult, Character } from "../types/api";
import type { ItemStack } from "../types/catalog";

export type Rec = Record<string, unknown>;

// ── the writers ──────────────────────────────────────────────────────────────

interface Sinks {
  record?: (line: string, t: number) => void;
  status?: (json: string) => void;
  world?: (day: string, json: string) => void;
  hasWorld?: (day: string) => boolean;
  market?: (line: string, t: number) => void;
  leaders?: (rel: string, data: string | Uint8Array) => void;
  leadersDir?: () => string[];
  day?: (day: string) => string | undefined;
  days?: () => string[];
  marketDay?: (day: string) => string | undefined;
}
let sinks: Sinks = {};
const listeners: ((rec: Rec) => void)[] = [];
/** Task 028: hear every record as it is written (src/state/last24.ts), sinks or not — the harness's too. */
export const onRecord = (fn: (rec: Rec) => void): void => void listeners.push(fn);
/** Task 028: a day's journal file, its records (none without a disk that reads, or no file). */
export const journalDay = (day: string): Rec[] => linesOf(sinks.day, day);
/** Task 049: the days the journal holds a file of, oldest first (none without a disk that lists). */
export const journalDays = (): string[] => (sinks.days?.() ?? []).filter((f) => /^\d{4}-\d\d-\d\d\.jsonl$/.test(f)).map((f) => f.slice(0, 10)).sort();
/** Task 032: a day's market read lines (market/<day>.jsonl), none without a disk that reads or a file. */
export const marketDay = (day: string): Rec[] => linesOf(sinks.marketDay, day);
function linesOf(read: ((day: string) => string | undefined) | undefined, day: string): Rec[] {
  try {
    return (read?.(day) ?? "").split("\n").flatMap((l) => {
      try {
        return l ? [JSON.parse(l) as Rec] : [];
      } catch {
        return []; // a line cut by a crash
      }
    });
  } catch {
    return [];
  }
}
const last: Rec = {}; // the last `pause` and `server` record (the status shows them)
let info: { dev?: boolean; commit?: string; branch?: string; up: string } = { up: new Date().toISOString() };

/** The run's own facts for the boot record and the status: dev or prod, the commit the checkout stood on (main.ts). */
export const setRunInfo = (i: { dev?: boolean; commit?: string; branch?: string }): void => void (info = { ...info, ...i });
export const runInfo = (): typeof info => info;
export const lastRecords = (): Rec => last;

const held: { line: string; t: number }[] = [];
let booted = false;
/** One record: the time (ISO, UTC), the run id, the kind, the fields. A run's records start with its `boot` (the
 *  planner's resumePlanner): what comes before it (the offerings catch-up of resumeQueue) waits for it, 100 at most. */
export function journal(k: string, fields: Rec): void {
  const t = Date.now();
  const rec = { t: new Date(t).toISOString(), run: RUN, k, ...fields };
  if (k === "pause" || k === "server") last[k] = rec;
  for (const fn of listeners) {
    try {
      fn(rec);
    } catch {
      /* a listener's trouble is its own */
    }
  }
  if (!sinks.record) return;
  try {
    const line = JSON.stringify(rec);
    if (!booted && k !== "boot" && held.length < 100) return void held.push({ line, t });
    sinks.record(line, t);
    if (k === "boot") booted = true;
    for (const h of held.splice(0)) sinks.record(h.line, h.t);
  } catch {
    /* disk trouble — the journal must never break the runner */
  }
}

// ── task 120: a throw's stack once an hour, the timers' own catch ────────────

const HOUR_MS = 3_600_000;
const stacks = new Map<string, { at: number; n: number }>();
/** Task 120 (B.1): a throw's stack for its record — its frames (the project's paths cut to `src/…`) the first time `key` is seen in
 *  an hour, with `n` the repeats of `key` since the stack before; undefined inside the hour (the repeat counted). */
export function stackOnce(key: string, stack: string | undefined, now = Date.now()): { stack: string[]; n?: number } | undefined {
  const s = stacks.get(key);
  if (s && now - s.at < HOUR_MS) return void s.n++;
  stacks.set(key, { at: now, n: 0 });
  const frames = (stack ?? "").split("\n").filter((l) => /^\s+at /.test(l)).map((l) => l.trim().slice(3).replace(/[^\s(]*?[\\/](src|scripts|node_modules)[\\/]/, "$1/").replace(/\\/g, "/"));
  return { stack: frames, ...(s?.n ? { n: s.n } : {}) };
}
/** Task 120 (B.3): a timer's work (the event refresh's orders, the status, the market's and the raids' reads, the heartbeat's checks)
 *  with its own catch — a throw is a raw line and a `server` record ("timer <name>") with its stack once an hour, and stops nothing
 *  else. A sync `fn` runs at the call, as before. */
export async function guarded(name: string, fn: () => void | Promise<void>): Promise<void> {
  try {
    await fn();
  } catch (e) {
    const err = String(e), s = stackOnce(`timer|${name}|${err}`, (e as Error)?.stack);
    if (!s) return;
    devlog(`server timer ${name}: ${(e as Error)?.stack ?? err}${s.n ? `\n  (${s.n} more since the last line)` : ""}`);
    journal("server", { what: `timer ${name}`, err, ...s });
  }
}

const statusFields: Rec = {};
/** Task 019: a field another module keeps in the status (the outlook's, src/state/outlook.ts), written with the next one. */
export const statusField = (k: string, v: unknown): void => void (statusFields[k] = v);

/** The status file, rewritten whole. */
export function writeStatus(status: Rec): void {
  try {
    sinks.status?.(JSON.stringify({ ...status, ...statusFields }, null, 1));
  } catch {
    /* as above */
  }
}

/** The day's World snapshot, unless the day has one. True when it was written now. */
export function writeWorld(day: string, snapshot: () => Rec): boolean {
  try {
    if (!sinks.world || sinks.hasWorld?.(day)) return false;
    sinks.world(day, JSON.stringify(snapshot()));
    return true;
  } catch {
    return false;
  }
}

/** Task 017, settled point 14: one line of the market read (src/state/market.ts), into market/<day>.jsonl by its time. */
export function writeMarket(rec: Rec): void {
  try {
    sinks.market?.(JSON.stringify(rec), Date.parse(String(rec.t)) || Date.now());
  } catch {
    /* as above */
  }
}

/** Task 025: the leaders' daily read (src/state/leaders.ts) under leaders/ — a string is a line appended (requests.log),
 *  bytes are a body written whole, byte for byte (<stamp>/<file>). */
export function writeLeaders(rel: string, data: string | Uint8Array): void {
  try {
    sinks.leaders?.(rel, data);
  } catch {
    /* as above */
  }
}
/** Task 025: the names under leaders/ (the reads' stamped folders, requests.log, base, tables); undefined without a disk. */
export function leadersDir(): string[] | undefined {
  try {
    return sinks.leadersDir?.();
  } catch {
    return undefined;
  }
}

/** Where the files go: `append` adds to a file, `replace` writes a file whole (the service: a temporary file and a
 *  rename, so a reader never sees half a status), `exists` asks. Paths use "/" under `root`. */
export interface Disk {
  append(path: string, text: string): void;
  replace(path: string, text: string | Uint8Array): void;
  exists(path: string): boolean;
  /** Task 025: the names in a directory ([] when there is none). */
  list?(dir: string): string[];
  /** Task 028: a file's text (undefined when there is none). */
  read?(path: string): string | undefined;
}

const dayOf = (t: number): string => new Date(t).toISOString().slice(0, 10);
const STAMP = /^\d{4}-\d\d-\d\dT\d\d/;

/**
 * Settled point 1: every file of the journal under `root` (logs/), all in UTC — `journal/<day>.jsonl` by the record's
 * time, `status.json`, `world/<day>.json`, (task 017) `market/<day>.jsonl` by the line's time and (task 025) `leaders/`. Returns the raw log's sink for setDevlogSink: each line goes to
 * `raw/<day>/<HH>.log` by its own time stamp (a line without one — a stack's next line — goes with the line before), so
 * an hour's or a day's turn needs no timer: the first line of the new hour opens the new file.
 */
export function fileSinks(disk: Disk, root: string): (lines: string) => void {
  sinks = {
    record: (line, t) => disk.append(`${root}/journal/${dayOf(t)}.jsonl`, line + "\n"),
    status: (json) => disk.replace(`${root}/status.json`, json),
    world: (day, json) => disk.replace(`${root}/world/${day}.json`, json),
    hasWorld: (day) => disk.exists(`${root}/world/${day}.json`),
    market: (line, t) => disk.append(`${root}/market/${dayOf(t)}.jsonl`, line + "\n"),
    leaders: (rel, data) => (typeof data === "string" ? disk.append(`${root}/leaders/${rel}`, data) : disk.replace(`${root}/leaders/${rel}`, data)),
    leadersDir: disk.list && (() => disk.list!(`${root}/leaders`)),
    day: disk.read && ((day) => disk.read!(`${root}/journal/${day}.jsonl`)),
    days: disk.list && (() => disk.list!(`${root}/journal`)),
    marketDay: disk.read && ((day) => disk.read!(`${root}/market/${day}.jsonl`)),
  };
  return (lines) => {
    const byHour = new Map<string, string[]>();
    let hour = new Date().toISOString().slice(0, 13);
    for (const l of lines.split("\n")) {
      if (!l) continue;
      if (STAMP.test(l)) hour = l.slice(0, 13);
      (byHour.get(hour) ?? byHour.set(hour, []).get(hour)!).push(l);
    }
    for (const [h, ls] of byHour) disk.append(`${root}/raw/${h.slice(0, 10)}/${h.slice(11, 13)}.log`, ls.join("\n") + "\n");
  };
}

// ── the meter (settled point 4) ──────────────────────────────────────────────

/** The groups of docs/api/openapi.json's ActionType (a cooldown's `reason`); anything else is "other". */
const GROUP: Record<string, string> = {
  fight: "fight", raid_fight: "fight", multi_fight: "fight",
  rest: "rest", use: "eat",
  deposit_item: "bank", withdraw_item: "bank", deposit_gold: "bank", withdraw_gold: "bank", buy_bank_expansion: "bank",
  movement: "walk", transition: "walk",
  equip: "gear", unequip: "gear",
  gathering: "gather", crafting: "craft", recycling: "craft",
  buy_npc: "trade", sell_npc: "trade", buy_ge: "trade", sell_ge: "trade", create_buy_order_ge: "trade", fill_buy_order_ge: "trade", cancel_ge: "trade",
  task: "task",
};
export const GROUPS = ["fight", "rest", "eat", "bank", "walk", "gear", "gather", "craft", "trade", "task", "other", "wait"] as const;

/** What one bucket metered (docs/journal.md "the meter"). Empty fields are left out of a record. */
export interface Meter {
  s: number;                      // seconds metered: the slices, = Σ by (incl. wait)
  by: Record<string, number>;     // seconds by group, from the echoes' cooldowns; `wait` the rest
  n: Record<string, number>;      // actions by the cooldown's reason
  won?: number; lost?: number;    // fights
  xp?: Record<string, number>;    // by skill ("combat": the character's level)
  got?: Record<string, number>;   // fights' drops and gathers' items
  made?: Record<string, number>;  // what crafts made and recycling gave back
  used?: Record<string, number>;  // `use` (food)
  drunk?: Record<string, number>; // the worn utility stacks, before a fight less after it
  dep?: Record<string, number>;   // deposited, by code ("gold": gold)
  wd?: Record<string, number>;    // withdrawn, by code ("gold": gold)
  gin?: number; gout?: number;    // the character's gold in and out (bank gold moves are dep / wd)
}

const buckets = new Map<string, Map<string, Meter>>(); // character → bucket key → meter
const open = new Map<string, { key: string; at: number }>(); // character → its open slice
let keyOf: (name: string) => string = () => "";
/** The runtime names the bucket of an action at its request (src/state/planner.ts: the head item's step or interrupt). */
export const setMeterKey = (fn: (name: string) => string): void => void (keyOf = fn);

const bucket = (name: string, key: string): Meter => {
  let byKey = buckets.get(name);
  if (!byKey) buckets.set(name, (byKey = new Map()));
  let m = byKey.get(key);
  if (!m) byKey.set(key, (m = { s: 0, by: {}, n: {} }));
  return m;
};
const add = (o: Record<string, number>, k: string, v: number): void => void (o[k] = (o[k] ?? 0) + v);
const addTo = (m: Meter, f: "xp" | "got" | "made" | "used" | "drunk" | "dep" | "wd", k: string, v: number): void => {
  if (v) add((m[f] ??= {}), k, v);
};
function closeSlice(name: string, now: number): void {
  const o = open.get(name);
  if (!o) return;
  open.delete(name);
  bucket(name, o.key).s += Math.max(0, now - o.at) / 1000;
}

/** An action of `name` is about to be sent: the last slice ends, this one starts. Returns its bucket key. */
/** Task 120 (C): the time of each character's last action sent (a party mate's: its leader's), this process's — the watchdog reads it. */
export const actedAt = new Map<string, number>();
export function meterStart(name: string): string {
  const now = Date.now(), key = keyOf(name);
  actedAt.set(name, now);
  closeSlice(name, now);
  open.set(name, { key, at: now });
  return key;
}

/** Task 100: the exchange's sales are no income (state/income.ts: a one-off must not raise what a purchase may cost) — a fill of a buy
 *  order, and the claim of a sold order's gold (its `claim_item/<id>` named by the claim before it is sent). */
const sales = new Set<string>(["grandexchange/fill"]);
export const notIncome = (action: string): void => void sales.add(action);

const SKILLS = ["mining", "woodcutting", "fishing", "weaponcrafting", "gearcrafting", "jewelrycrafting", "cooking", "alchemy"];
const num = (c: Character, k: string): number => (c as unknown as Record<string, number>)[k] ?? 0;

/** The echo of an action meterStart started: its cooldown, its counts, and the character before and after it. A level
 *  passed is a `level` record (any character). */
export function meterEcho(name: string, key: string, action: string, body: unknown, prev: Character | undefined, data: ActionResult): void {
  const m = bucket(name, key);
  const reason = data.cooldown?.reason ?? action;
  add(m.by, GROUP[reason] ?? "other", data.cooldown?.total_seconds ?? 0);
  add(m.n, reason, 1);
  const after = data.character?.name === name ? data.character : data.characters?.find((c) => c.name === name);
  const stacks = (b: unknown): ItemStack[] => (Array.isArray(b) ? (b as ItemStack[]) : []);
  if (data.fight) {
    const me = data.fight.characters?.find((c) => c.character_name === name) ?? data.fight.characters?.[0];
    if (data.fight.result === "win") m.won = (m.won ?? 0) + 1;
    else m.lost = (m.lost ?? 0) + 1;
    for (const d of me?.drops ?? []) addTo(m, "got", d.code, d.quantity);
    if (prev && after) for (const g of ["utility1", "utility2"]) {
      const code = (prev as unknown as Record<string, string>)[`${g}_slot`];
      if (!code) continue;
      const before = num(prev, `${g}_slot_quantity`);
      const now = (after as unknown as Record<string, string>)[`${g}_slot`] === code ? num(after, `${g}_slot_quantity`) : 0;
      addTo(m, "drunk", code, Math.max(0, before - now));
    }
  }
  if (action === "gathering") for (const i of data.details?.items ?? []) addTo(m, "got", i.code, i.quantity);
  if (action === "crafting" || action === "recycling") for (const i of data.details?.items ?? []) addTo(m, "made", i.code, i.quantity);
  if (action === "use") addTo(m, "used", (body as ItemStack).code, (body as ItemStack).quantity ?? 1);
  if (action === "bank/deposit/item") for (const i of stacks(body)) addTo(m, "dep", i.code, i.quantity);
  if (action === "bank/withdraw/item") for (const i of stacks(body)) addTo(m, "wd", i.code, i.quantity);
  if (action === "bank/deposit/gold") addTo(m, "dep", "gold", (body as { quantity: number }).quantity);
  if (action === "bank/withdraw/gold") addTo(m, "wd", "gold", (body as { quantity: number }).quantity);
  spent(name, key, action, data, prev);
  spun(name, key, reason);
  if (!prev || !after) return;
  if ((!action.startsWith("bank/") || action === "bank/buy_expansion") && !sales.has(action)) {
    const d = after.gold - prev.gold;
    if (d > 0) m.gin = (m.gin ?? 0) + d;
    if (d < 0) m.gout = (m.gout ?? 0) - d;
  }
  for (const s of ["combat", ...SKILLS]) {
    const k = (f: string): string => (s === "combat" ? f : `${s}_${f}`);
    const L0 = num(prev, k("level")), L1 = num(after, k("level"));
    const xp = L1 === L0 ? num(after, k("xp")) - num(prev, k("xp")) : num(prev, k("max_xp")) - num(prev, k("xp")) + num(after, k("xp"));
    if (xp > 0) addTo(m, "xp", s, xp);
    if (L1 > L0) journal("level", { who: name, skill: s, lv: L1 });
  }
}

/**
 * Task 017, settled point 12: every unit spent is a `spend` record — a transition's fare (`fare`, gold) or key (`key`, the
 * code it consumed), a purchase paid in tasks coins (`coins`) or (task 021) in gold (`gold`: the merchant's maps, a shop's
 * buy), a bank expansion (`expansion`, gold), (task 072) an item's teleport used as a way in (`way`) — who, what, the code and quantity, and what for: the bucket the action
 * belongs to (the step's or interrupt's `pl:` key), and for a transition the tile it was taken on. From the echo alone (the
 * transition's own conditions, the purchase's transaction).
 */
function spent(name: string, key: string, action: string, data: ActionResult, prev: Character | undefined): void {
  const d = data as ActionResult & { transition?: { conditions?: { code: string; operator: string; value: number }[] }; transaction?: { code?: string; currency?: string; total_price?: number; price?: number }; item?: { code?: string; effects?: { code: string }[] } };
  const at = prev ? `${(prev as { layer?: string }).layer ?? "overworld"}:${prev.x},${prev.y}` : undefined;
  if (action === "transition") for (const c of d.transition?.conditions ?? []) {
    if (c.operator === "cost") journal("spend", { who: name, what: c.code === "gold" ? "fare" : "key", code: c.code, q: c.value, for: key || undefined, via: at });
  }
  // task 072 (C): an item's teleport used as the way in (the Enchanted Potion), where it was used
  if (action === "use" && d.item?.code && d.item.effects?.some((e) => e.code === "teleport")) journal("spend", { who: name, what: "way", code: d.item.code, q: 1, for: key || undefined, via: at });
  const cur = d.transaction?.currency;
  if (action === "npc/buy" && (cur === "tasks_coin" || cur === "gold")) journal("spend", { who: name, what: cur === "gold" ? "gold" : "coins", code: cur, q: d.transaction!.total_price, for: key || undefined, item: d.transaction!.code });
  if (action === "bank/buy_expansion") journal("spend", { who: name, what: "expansion", code: "gold", q: d.transaction?.price, for: key || undefined });
}

/** Task 027f: a bucket's own work so far, for the planner's stall check — its XP, fights, gathers and crafts (recycling too);
 *  read, not cut. The meter is this process's: a restart starts it again at 0. */
export function meterWork(name: string, key: string): number {
  const m = buckets.get(name)?.get(key);
  if (!m) return 0;
  return Object.values(m.xp ?? {}).reduce((s, x) => s + x, 0) + (m.won ?? 0) + (m.lost ?? 0) + (m.n.gathering ?? 0) + (m.n.crafting ?? 0) + (m.n.recycling ?? 0);
}

const r1 = (x: number): number => Math.round(x * 10) / 10;
/** A bucket's meter as a record says it, `extra` seconds of an open slice added: `wait` is the slices less the cooldowns. */
function shaped(m: Meter, extra: number): Meter {
  const busy = Object.values(m.by).reduce((s, v) => s + v, 0);
  // a cut inside a cooldown (a removed interrupt, a take-over): the slice is the cooldown, nothing waited
  const s = Math.max(m.s + extra, busy);
  const by: Record<string, number> = {};
  for (const g of GROUPS) if (g === "wait" ? s - busy > 0.05 : m.by[g]) by[g] = r1(g === "wait" ? s - busy : m.by[g]);
  return { ...m, s: r1(s), by };
}
/** A bucket's meter, closed: its open slice ends now, `wait` is the slices less the cooldowns. The bucket is forgotten. */
export function meterCut(name: string, key: string): Meter | undefined {
  if (open.get(name)?.key === key) closeSlice(name, Date.now());
  const m = buckets.get(name)?.get(key);
  if (!m) return undefined;
  buckets.get(name)!.delete(key);
  return shaped(m, 0);
}
/** S10-03 (A): a bucket's meter so far, in meterCut's shape (its open slice to now) — read, not cut, the bucket kept; a copy. */
export function meterPeek(name: string, key: string): Meter | undefined {
  const m = buckets.get(name)?.get(key), o = open.get(name);
  return m && (JSON.parse(JSON.stringify(shaped(m, o?.key === key ? Math.max(0, Date.now() - o.at) / 1000 : 0))) as Meter);
}

// ── S10-03 (G): a loop no meter sees ─────────────────────────────────────────
/** The actions that are a unit of a step's own (a fight, a gather, a craft, a recycle): an item that does one is no loop. */
const UNIT = new Set(["fight", "raid_fight", "multi_fight", "gathering", "crafting", "recycling"]);
export const SPIN_N = 20;
const spins = new Map<string, { key: string; last: string; prev?: string; len: number }>(); // character → its run of two actions
/** Two actions alternating SPIN_N times running in one bucket with no unit between them: one `spin` record and a raw line a loop. */
function spun(name: string, key: string, reason: string): void {
  const s = spins.get(name);
  if (!s || s.key !== key || UNIT.has(reason) || reason === s.last) return void spins.set(name, { key, last: reason, len: 1 });
  const len = reason === s.prev ? s.len + 1 : 2;
  spins.set(name, { key, last: reason, prev: s.last, len });
  if (len !== 2 * SPIN_N) return;
  const actions = [s.last, reason].sort();
  devlog(`spin ${name}: ${actions.join(" / ")} ×${SPIN_N} running with no unit${key ? ` (${key})` : ""} — nothing stops it here`);
  journal("spin", { who: name, key: key || undefined, actions, n: SPIN_N });
}
