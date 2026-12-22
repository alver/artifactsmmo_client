// Task 049: what a purchase from an event's merchant is judged on (World.merchants, supply.ts billOf) — read from the journal:
//   the fleet's gold an hour as the meter reads it: every `end` and `int-end` record's gold in (`m.gin`) over the last 24 h;
//   each event's mean gap between visits: its `event` records' keys (code@created_at), (last − first) ÷ (visits − 1), two
//   visits at least; task 084 (B): the tasks coins each character's steps banked over the last 24 h (`m.dep.tasks_coin`); task 090
//   (B): what each character healed over the last 24 h — its rest's seconds (`m.by.rest`) and the units it ate (`m.used`); task 115:
//   the seconds each character's lone steps ran (plan/planner/stage.ts loneStep: its `step` record's rule and why; the `end`'s `ran`);
//   task 125 (D): the tasks each character's steps cancelled (a `step` record's `cancel`).
// Hydrated at boot from every journal day (src/server/main.ts, beside last24, before any record of the run), then fed as
// records are written. Server-only; the harness's records feed it too.

import { journalDay, journalDays, onRecord } from "../lib/journal";
import type { Rec } from "../lib/journal";
import { lonePart, loneStep } from "../plan/planner/stage";

const DAY = 864e5;
const gin: { t: number; g: number }[] = [];
const coinsIn: { t: number; who: string; q: number }[] = []; // task 084 (B)
const healIn: { t: number; who: string; rest: number; used: Record<string, number> }[] = []; // task 090 (B)
const visits = new Map<string, Set<number>>(); // event code → its spawns' created_at
const loneKeys = new Set<string>(); // task 115: the keys of the lone steps decided and not ended yet
const loneIn: { t: number; who: string; ran: number }[] = [];
const cancelIn: { t: number; who: string }[] = []; // task 125 (D): the step records that cancel a task (`cancel`)

function take(r: Rec): void {
  const t = Date.parse(String(r.t));
  if ((r.k === "end" || r.k === "int-end") && Number.isFinite(t)) {
    const g = Number((r.m as { gin?: number } | undefined)?.gin) || 0;
    if (g > 0) gin.push({ t, g });
    const q = Number((r.m as { dep?: Record<string, number> } | undefined)?.dep?.tasks_coin) || 0;
    if (q > 0 && typeof r.who === "string") coinsIn.push({ t, who: r.who, q });
    const m = r.m as { by?: Record<string, number>; used?: Record<string, number> } | undefined;
    if (typeof r.who === "string" && ((m?.by?.rest ?? 0) > 0 || Object.keys(m?.used ?? {}).length)) healIn.push({ t, who: r.who, rest: Number(m?.by?.rest) || 0, used: m?.used ?? {} });
  }
  // task 115: a step's key is a lone step's until its end (a key may come back later under another rule)
  if (r.k === "step" && typeof r.key === "string") void (loneStep(r.rule, r.why) ? loneKeys.add(r.key) : loneKeys.delete(r.key));
  if (r.k === "end" && typeof r.key === "string" && loneKeys.delete(r.key) && typeof r.who === "string" && Number.isFinite(t)) loneIn.push({ t, who: r.who, ran: Number(r.ran) || 0 });
  if (r.k === "step" && typeof r.cancel === "string" && typeof r.who === "string" && Number.isFinite(t)) cancelIn.push({ t, who: r.who });
  if (r.k === "event" && typeof r.key === "string" && typeof r.code === "string") {
    const at = Date.parse(r.key.slice(r.key.indexOf("@") + 1));
    if (Number.isFinite(at)) (visits.get(r.code) ?? visits.set(r.code, new Set()).get(r.code)!).add(at);
  }
}
onRecord(take);

/** Every journal day read once (main.ts, before any record of the run). */
export function hydrateIncome(): void {
  for (const d of journalDays()) for (const r of journalDay(d)) take(r);
}

/** Task 115: the seconds each character's lone steps that ended on the UTC day of `now` ran inside it (World.lone; the running
 *  step's seconds are state/planner.ts worldOf's). */
export function loneDay(now: number): { day: string; sec: Record<string, number> } {
  while (loneIn.length && loneIn[0].t <= now - DAY) loneIn.shift();
  const day = new Date(now).toISOString().slice(0, 10), sec: Record<string, number> = {};
  for (const x of loneIn) if (x.t <= now && new Date(x.t).toISOString().slice(0, 10) === day) sec[x.who] = (sec[x.who] ?? 0) + lonePart(x.ran, x.t);
  return { day, sec };
}

/** Task 125 (D): the tasks each character's steps cancelled on the UTC day of `now` (World.cancels): its step records with a `cancel`. */
export function cancelDay(now: number): { day: string; by: Record<string, number> } {
  while (cancelIn.length && cancelIn[0].t <= now - DAY) cancelIn.shift();
  const day = new Date(now).toISOString().slice(0, 10), by: Record<string, number> = {};
  for (const x of cancelIn) if (x.t <= now && new Date(x.t).toISOString().slice(0, 10) === day) by[x.who] = (by[x.who] ?? 0) + 1;
  return { day, by };
}

/** The fleet's gold an hour over the 24 h before `now`, each event's mean gap between visits (seconds) and its last visit (ms);
 *  task 084 (B): the coins each character banked over those 24 h; task 090 (B): what each healed over them (its rest's seconds,
 *  the units it ate by code). */
export function incomeOf(now: number): { income: number; gaps: Record<string, number>; last: Record<string, number>; coins: Record<string, number>; heal: Record<string, { rest: number; used: Record<string, number> }> } {
  while (gin.length && gin[0].t <= now - DAY) gin.shift(); // records arrive in time order; the hydrated days are oldest first
  while (coinsIn.length && coinsIn[0].t <= now - DAY) coinsIn.shift();
  while (healIn.length && healIn[0].t <= now - DAY) healIn.shift();
  const heal: Record<string, { rest: number; used: Record<string, number> }> = {};
  for (const x of healIn) if (x.t <= now) {
    const h = (heal[x.who] ??= { rest: 0, used: {} });
    h.rest += x.rest;
    for (const [c, q] of Object.entries(x.used)) h.used[c] = (h.used[c] ?? 0) + (Number(q) || 0);
  }
  const income = gin.reduce((s, x) => s + (x.t <= now ? x.g : 0), 0) / 24;
  const coins: Record<string, number> = {};
  for (const x of coinsIn) if (x.t <= now) coins[x.who] = (coins[x.who] ?? 0) + x.q;
  const gaps: Record<string, number> = {}, last: Record<string, number> = {};
  for (const [code, set] of visits) {
    const ts = [...set].sort((a, b) => a - b);
    last[code] = ts[ts.length - 1];
    if (ts.length >= 2) gaps[code] = (ts[ts.length - 1] - ts[0]) / (ts.length - 1) / 1000;
  }
  return { income, gaps, last, coins, heal };
}
