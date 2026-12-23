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

// ── S10-03 (A): the meter across a restart ───────────────────────────────────
/** The bucket a meter's record belongs to (docs/journal.md "The meter"): a step's `pl:<key>`, an interrupt's `pl:int:<cls>:<what>`. */
export const bucketOf = (r: Rec): string => (r.k === "int-end" || r.k === "int" ? `pl:int:${r.cls}:${r.what}` : `pl:${r.key}`);
const r1 = (x: number): number => Math.round(x * 10) / 10;
/** Two meters summed, in meterCut's shape: each number, and each number of each map. */
export function addMeter(a: Record<string, any>, b: Record<string, any> | undefined): Record<string, any> {
  const out: Record<string, any> = { ...a };
  for (const [k, v] of Object.entries(b ?? {})) {
    if (typeof v === "number") out[k] = r1((out[k] ?? 0) + v);
    else if (v && typeof v === "object") out[k] = Object.entries(v as Record<string, number>).reduce((o, [x, n]) => ({ ...o, [x]: r1((o[x] ?? 0) + n) }), { ...(out[k] ?? {}) } as Record<string, number>);
  }
  return out;
}
/**
 * S10-03 (A): the meters' records with what a restart lost put back — an `end`'s (an `int-end`'s) meter plus, for each earlier run
 * inside its span (an end's `wall`; an interrupt's from its `int` record), that run's last `tick` of its bucket. The digest and
 * `scripts/season/hours.mts` read the meters through it. A record with nothing to add is the same object; a summed one is a copy with
 * `ticks`, how many were added.
 */
export function withTicks(recs: Rec[]): Rec[] {
  const ticks = new Map<string, Rec[]>(), ints = new Map<string, number[]>();
  for (const r of recs) {
    if (r.k === "tick") { const k = `${r.who}|${r.key}`; (ticks.get(k) ?? ticks.set(k, []).get(k)!).push(r); }
    if (r.k === "int") { const k = `${r.who}|${bucketOf(r)}`; (ints.get(k) ?? ints.set(k, []).get(k)!).push(Date.parse(r.t)); }
  }
  if (!ticks.size) return recs;
  return recs.map((r) => {
    if (r.k !== "end" && r.k !== "int-end") return r;
    const k = `${r.who}|${bucketOf(r)}`, ts = ticks.get(k);
    if (!ts) return r;
    const b = Date.parse(r.t), a = r.k === "end" ? b - (r.wall ?? 0) * 1000 : Math.min(b - (r.s ?? 0) * 1000, ...(ints.get(k) ?? []).filter((t) => t <= b).slice(-1));
    const last = new Map<string, Rec>(); // run → its last tick inside the span (the file's order)
    for (const x of ts) { const t = Date.parse(x.t); if (x.run !== r.run && t >= a && t <= b) last.set(x.run, x); }
    if (!last.size) return r;
    let m: Record<string, any> = r.m ?? { s: 0, by: {}, n: {} };
    for (const x of last.values()) m = addMeter(m, x.m);
    return { ...r, m, ticks: last.size };
  });
}

/** S10-03: the stage records of every day of `dir` (the stage in force a day's reader needs may be days old): the lines alone parsed. */
export function stageRecords(dir: string): Rec[] {
  const out: Rec[] = [];
  for (const f of journalFiles(dir, "0000", "9999")) for (const l of readFileSync(path.join(dir, f), "utf8").split("\n")) {
    if (!l.includes('"k":"stage"')) continue;
    try { out.push(JSON.parse(l) as Rec); } catch { /* torn */ }
  }
  return out;
}

// ── S10-01 (B), moved by S10-03 (H.1): what a step's metered hours moved ─────
/** The rules of decide.ts ORDER whose own text is a need of a level or of a listed objective (a piece, a tool, a training,
 *  the kit, the kitchen, a bought need, a boss); the others (fallback, today, task, free, lone, craft-ahead, short, xp-pick, the
 *  tidy) move something asked only by their XP or a listed objective. */
export const NEED_RULES = new Set(["first", "market", "party", "wall", "forging", "need-kill", "train-kill", "train", "kit", "objective", "farm",
  "ahead", "gate-gather", "train-gather", "train-ahead", "isle", "cook", "gate", "tool", "fed", "need", "need-cons", "farm-kit"]);
export const SKILLS = ["combat", "mining", "woodcutting", "fishing", "weaponcrafting", "gearcrafting", "jewelrycrafting", "cooking", "alchemy"];
/** A step's target as a head names it: its `#n` and a source's count left out. */
export const normTarget = (t: string): string => t.replace(/#\d+$/, "").replace(/:\d+$/, (m) => (/^(ach|lvl):/.test(t) ? m : ""));
/** What the classification reads of a day's World: each hero's levels, the roles, the stages; task 127 (D): whether an achievement
 *  of tasks done (tasks_coins_fan) is open. */
export interface WorldLite { lv: Record<string, Record<string, number>>; roles: Record<string, any>; stages?: any[]; tasks?: boolean }
export const liteOf = (w: any): WorldLite => ({ lv: Object.fromEntries((w?.characters ?? []).map((c: any) => [c.name, Object.fromEntries(SKILLS.map((s) => [s, s === "combat" ? c.level : c[`${s}_level`]]))])), roles: w?.config?.roles ?? {}, stages: w?.stages,
  tasks: (w?.achievements ?? []).some((a: any) => !a.completed_at && (a.objectives ?? []).some((o: any) => o.type === "task")) });
/**
 * The classification of S10-01: a meter's hours are `level` (XP in a skill the stage in force asked of that hero: a fighter's combat under
 * the stage's `fighters`, a lane's skill under its `crafts`/`gathering` number; with no stage, combat and the hero's lanes; a worker's
 * `lone` step its combat), `objective` (a listed achievement its target or its why names; with no stage, any), `need` (a rule of
 * NEED_RULES, the offerings' supply excepted) or `none`. `recs`: the `level` and `stage` records (a stage record with a `field` is a
 * list's change, not the stage in force); `worldOf(day)`: the World in force on a day; `nextStages(day)`: the stages of the day after's
 * World (a list written during a day is in the next day's World).
 */
export function classifier(recs: Rec[], worldOf: (day: string) => WorldLite | undefined, nextStages: (day: string) => any[] | undefined) {
  const levels = new Map<string, [number, number][]>();
  for (const r of recs) if (r.k === "level") { const k = `${r.who}:${r.skill}`; if (!levels.has(k)) levels.set(k, []); levels.get(k)!.push([Date.parse(r.t), r.lv]); }
  const levelAt = (who: string, skill: string, t: number): number => {
    let lv = worldOf(dayOf(t))?.lv[who]?.[skill] ?? 0;
    for (const [x, l] of levels.get(`${who}:${skill}`) ?? []) if (x <= t && l > lv) lv = l;
    return lv;
  };
  const stageRecs = recs.filter((r) => r.k === "stage" && !("field" in r)).map((r) => [Date.parse(r.t), r.name as string | null] as const);
  const stageAt = (t: number): any => {
    let name: string | null | undefined;
    for (const [x, n] of stageRecs) if (x <= t) name = n;
    if (!name) return undefined;
    const st = worldOf(dayOf(t))?.stages ?? [];
    return st.find((s: any) => s.name === name) ?? st.find((s: any) => String(s.name).split(":")[0] === name!.split(":")[0]);
  };
  const askedOf = (who: string, t: number): Set<string> => {
    const st = stageAt(t), role = worldOf(dayOf(t))?.roles?.[who] ?? {}, lanes: string[] = [...(role.craft ?? []), ...(role.gather ?? [])];
    if (!st) return new Set(["combat", ...lanes]);
    const out = new Set<string>();
    if (role.role === "fighter" && levelAt(who, "combat", t) < (st.fighters ?? 0)) out.add("combat");
    for (const s of lanes) { const n = st.crafts?.[s] ?? st.gathering?.[s]; if (n && levelAt(who, s, t) < n) out.add(s); }
    return out;
  };
  const listedAt = (t: number): string[] | undefined => {
    const st = stageAt(t);
    if (!st) return undefined;
    const next = nextStages(dayOf(t));
    const same = (x: any): boolean => String(x.name).split(":")[0] === String(st.name).split(":")[0];
    return [...new Set([...(st.achievements ?? []), ...(next?.find(same)?.achievements ?? [])])];
  };
  /** What a step moved: an asked level's XP, a listed objective (its target, or a listed code its why names), a need by its rule's own
   *  text; else nothing asked. A worker's `lone` step asks its combat (Alex, 12-13 and 12-16). */
  const classOf = (rule: string, target: string, why: string, xp: Record<string, number>, who: string, t: number, as = ""): string => {
    const asked = askedOf(who, t);
    if (rule === "lone") asked.add("combat");
    if ([...asked].some((s) => (xp[s] ?? 0) > 0)) return "level";
    const listed = listedAt(t), code = /^ach:([^:]+)/.exec(target)?.[1];
    if (code && (!listed || listed.includes(code))) return "objective";
    if (listed?.some((c) => new RegExp(`\\b${c}\\b`).test(why))) return "objective";
    if (NEED_RULES.has(rule) && !(rule === "fed" && /offerings/.test(why))) return "need";
    // a why with no role (before task 028) names no rule: a supply is its parent's need
    if (rule === "other" && as === "supply" && !/offerings/.test(why)) return "need";
    // task 127 (D): a task's kills and visits move tasks_coins_fan's count while it is open (shortcut: the day's World says so — a counter
    // done during a day counts that day's tasks too)
    if (target.startsWith("src:tasks_coin") && worldOf(dayOf(t))?.tasks) return "objective";
    return "none";
  };
  return { levelAt, stageAt, askedOf, listedAt, classOf };
}
