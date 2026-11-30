// The journal's parsing and sums, shared by its reader (scripts/journal.mts) and the digest (scripts/digest.mts, task 058).
// Read-only: the files of a journal directory (docs/journal.md), their records, a step's end, the meter's sums.

import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

export type Rec = { t: string; run: string; k: string } & Record<string, any>;

/** The meter's groups, in the reader's order (docs/journal.md "The meter"). */
export const GROUPS = ["fight", "rest", "eat", "bank", "walk", "gear", "gather", "craft", "trade", "task", "other", "wait"];

export const dayOf = (t: number): string => new Date(t).toISOString().slice(0, 10);

/** The day files of `dir` (`<YYYY-MM-DD>.jsonl`) from day `a` to day `b`, both included, in order; throws when `dir` is none. */
export const journalFiles = (dir: string, a: string, b: string): string[] =>
  readdirSync(dir).filter((f) => /^\d{4}-\d\d-\d\d\.jsonl$/.test(f) && f.slice(0, 10) >= a && f.slice(0, 10) <= b).sort();

/** The records of `names` (files of `dir`) timed inside [from, to], in file order. A line that is not JSON — the torn last
 *  line of a file the service is writing — is skipped and counted in `bad`. */
export function readJournal(dir: string, names: string[], from: number, to: number): { recs: Rec[]; bad: number } {
  const recs: Rec[] = [];
  let bad = 0;
  for (const f of names) for (const l of readFileSync(path.join(dir, f), "utf8").split("\n")) {
    if (!l.trim()) continue;
    try {
      const r = JSON.parse(l) as Rec;
      const t = Date.parse(r.t);
      if (t >= from && t <= to) recs.push(r);
    } catch {
      bad++;
    }
  }
  return { recs, bad };
}

/** Each step's end. A key comes back (`#n` counts the consecutive chunks of a target): an end belongs to the latest step of
 *  its key before it that has no end yet, of its own run — or of an earlier run when it is partial (re-attached at a boot). */
export function pairEnds(recs: Rec[]): { endOf: Map<Rec, Rec>; ended: Set<Rec> } {
  const endOf = new Map<Rec, Rec>();
  const ended = new Set<Rec>();
  const stepsR = recs.filter((r) => r.k === "step").reverse();
  for (const e of recs.filter((r) => r.k === "end")) {
    const s = stepsR.find((x) => x.key === e.key && x.who === e.who && x.t <= e.t && !endOf.has(x) && (x.run === e.run || e.partial));
    if (s) { endOf.set(s, e); ended.add(e); }
  }
  return { endOf, ended };
}

export interface MeterSum { s: number; by: Record<string, number>; xp: Record<string, number>; won: number; lost: number; gin: number; gout: number }
/** The meters (`m`) of ends and interrupts' ends summed, in their order: seconds, seconds by group, XP by skill, fights, gold. */
export function sumMeters(rs: Rec[]): MeterSum {
  const sum: MeterSum = { s: 0, by: Object.fromEntries(GROUPS.map((g) => [g, 0])), xp: {}, won: 0, lost: 0, gin: 0, gout: 0 };
  for (const r of rs) {
    if (!r.m) continue;
    sum.s += r.m.s;
    for (const g of GROUPS) sum.by[g] += r.m.by?.[g] ?? 0;
    for (const [k, v] of Object.entries((r.m.xp ?? {}) as Record<string, number>)) sum.xp[k] = (sum.xp[k] ?? 0) + v;
    sum.won += r.m.won ?? 0;
    sum.lost += r.m.lost ?? 0;
    sum.gin += r.m.gin ?? 0;
    sum.gout += r.m.gout ?? 0;
  }
  return sum;
}
