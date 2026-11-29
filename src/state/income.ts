// Task 049: what a purchase from an event's merchant is judged on (World.merchants, supply.ts billOf) — read from the journal:
//   the fleet's gold an hour as the meter reads it: every `end` and `int-end` record's gold in (`m.gin`) over the last 24 h;
//   each event's mean gap between visits: its `event` records' keys (code@created_at), (last − first) ÷ (visits − 1), two
//   visits at least.
// Hydrated at boot from every journal day (src/server/main.ts, beside last24, before any record of the run), then fed as
// records are written. Server-only; the harness's records feed it too.

import { journalDay, journalDays, onRecord } from "../lib/journal";
import type { Rec } from "../lib/journal";

const DAY = 864e5;
const gin: { t: number; g: number }[] = [];
const visits = new Map<string, Set<number>>(); // event code → its spawns' created_at

function take(r: Rec): void {
  const t = Date.parse(String(r.t));
  if ((r.k === "end" || r.k === "int-end") && Number.isFinite(t)) {
    const g = Number((r.m as { gin?: number } | undefined)?.gin) || 0;
    if (g > 0) gin.push({ t, g });
  }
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

/** The fleet's gold an hour over the 24 h before `now`, each event's mean gap between visits (seconds) and its last visit (ms). */
export function incomeOf(now: number): { income: number; gaps: Record<string, number>; last: Record<string, number> } {
  while (gin.length && gin[0].t <= now - DAY) gin.shift(); // records arrive in time order; the hydrated days are oldest first
  const income = gin.reduce((s, x) => s + (x.t <= now ? x.g : 0), 0) / 24;
  const gaps: Record<string, number> = {}, last: Record<string, number> = {};
  for (const [code, set] of visits) {
    const ts = [...set].sort((a, b) => a - b);
    last[code] = ts[ts.length - 1];
    if (ts.length >= 2) gaps[code] = (ts[ts.length - 1] - ts[0]) / (ts.length - 1) / 1000;
  }
  return { income, gaps, last };
}
