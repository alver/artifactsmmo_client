// S10-22: the plan's view of a World, for a `"v": 2` file (docs/arch/planner/stage-v2.md) — the stage in force with its `until` and
// how far, each line and what it lays over the stage, what the lists set aside (a slot of `pieces` with nothing listed in reach, a
// craft of `train` with nothing of it to be made: the engine's own there), and the budget in force. And the changes between two
// views: the service's `stage` records (state/stage.ts), a day-0 run's lines (scripts/season/day0.mts). Pure; a v1 file has none.

import { item, itemName } from "../../catalog";
import { TIDY_BELOW, freeSlots } from "./bank";
import { CHANNELS, budgetOf, dayCap, freeKept, goldFloor, orderOf, pieceGold, worthOf, type Budget } from "./budget";
import { levelOf } from "./cost";
import { candidatesOf } from "./gear";
import { dueOf, heldOf, orderKept } from "./party";
import { crafterOf, roleOfCh } from "./roles";
import { reached, stageOf, stageTrain, trainOf } from "./stage";
import type { Lane, Stage, Until, World } from "./types";

export interface PlanView {
  /** The stage in force (null: past the last, `none` says so); `place` among the stages, 1 the first. */
  stage: { name: string; place: number; of: number; from?: string; until: string } | null;
  /** Past the last stage: "no stage: the engine's own road". */
  none?: string;
  /** Every line of the file, in force or ended: its `until` with how far, and what it lays over the stage. */
  lines: { name: string; from?: string; until: string; on: boolean; lays: string[] }[];
  /** A slot or a craft the lists set aside, and since when (the World's time it was first seen so). */
  aside: { key: string; what: string; since: number }[];
  budget?: BudgetView;
}
export interface BudgetView {
  /** Each key in force (`line`: the line that gave it; `own`: left out, the engine's number). */
  keys: { key: keyof Budget; value: string; line?: string; own?: true }[];
  /** The day's sum against `day` (0: no ceiling). */
  day: { sum: number; cap: number };
  free: { free?: number; kept: number };
  /** The bank's gold above the reserve. */
  above: number;
  /** Each channel of the order: its due gold and lines; `keeps`, the due lines before it that its purchase keeps (waits behind). */
  order: { channel: string; due: number; lines: string[]; keeps: string[] }[];
}

const g = (n: number): string => Math.round(n).toLocaleString("en-US");
const dayOf = (t: number): string => new Date(t).toISOString().slice(0, 10);
const fmt = (v: unknown): string => (typeof v === "string" ? v : typeof v === "number" ? g(v) : JSON.stringify(v));

/** An `until` with how far: "every fighter at 20: First 17, Fifth 16". */
export function untilText(u: Until, world: World): string {
  if ("done" in u) {
    const a = world.achievements.find((x) => x.code === u.done), os = a?.objectives ?? [];
    return `${u.done} done: ${g(os.reduce((s, o) => s + Math.min(o.progress, o.total), 0))} of ${g(os.reduce((s, o) => s + o.total, 0))}`;
  }
  if ("held" in u) return `held: ${Object.entries(u.held).map(([c, n]) => { const h = heldOf(world, c); return `${itemName(c)} ${g(h.bank + h.bags + h.worn)} of ${g(n)}`; }).join(", ")}`;
  if (u.hero) return `${u.hero}'s combat at ${u.level}: ${world.characters.find((c) => c.name === u.hero)?.level ?? 0}`;
  if (u.skill) {
    const best = [...world.characters].sort((a, b) => levelOf(b, u.skill as Lane) - levelOf(a, u.skill as Lane))[0];
    return `the fleet's highest ${u.skill} at ${u.level}: ${best ? `${best.name} ${levelOf(best, u.skill as Lane)}` : "nobody"}`;
  }
  const fs = world.characters.filter((c) => roleOfCh(c, world.config) === "fighter");
  return `every fighter at ${u.level}: ${fs.map((c) => `${c.name} ${c.level}`).join(", ") || "no fighter"}`;
}

const SKIPPED = new Set(["name", "fighters", "until", "from", "line", "skip", "budget"]);
/** What a line lays over the stage: a key it wins, with both values (an earlier line's standing: said); a list it adds to; its skip. */
function laysOf(l: Stage, st: Stage | undefined, earlier: Stage[], top: Budget | undefined): string[] {
  const out: string[] = [];
  const by = (k: string, kk?: string): string | undefined => earlier.find((e) => { const v = (e as unknown as Record<string, unknown>)[k]; return kk == null ? v != null : !!v && typeof v === "object" && kk in v; })?.name;
  const win = (path: string, v: unknown, base: unknown, k: string, kk?: string): void => {
    const e = by(k, kk);
    out.push(`${path} ${fmt(v)}${base !== undefined ? ` over ${fmt(base)}` : ""}${e ? ` (${e}'s stands)` : ""}`);
  };
  for (const [k, x] of Object.entries(l)) {
    if (SKIPPED.has(k)) continue;
    const base = (st as unknown as Record<string, unknown> | undefined)?.[k];
    if (Array.isArray(x)) out.push(`adds to ${k}: ${x.join(", ")}`);
    else if (x && typeof x === "object") for (const [kk, v] of Object.entries(x)) win(`${k}.${kk}`, v, (base as Record<string, unknown> | undefined)?.[kk], k, kk);
    else win(k, x, base, k);
  }
  for (const [kk, v] of Object.entries(l.budget ?? {})) win(`budget.${kk}`, Array.isArray(v) ? v.join(" › ") : v, ((t) => (Array.isArray(t) ? t.join(" › ") : t))(top?.[kk as keyof Budget]), "budget", kk);
  if (l.skip?.length) out.push(`skip: ${l.skip.join(", ")}`);
  return out;
}

/** The plan's view of a World (undefined: no v2 file). `prev`, the view before it, keeps each row's `since`; `budget` false leaves the
 *  budget's block out (a day-0 run's changes do not read it). */
export function planView(world: World, prev?: PlanView, budget = true): PlanView | undefined {
  const ss = world.stages;
  if (!ss?.length || !ss[0].until) return undefined;
  const stages = ss.filter((x) => !x.line), lines = ss.filter((x) => x.line);
  const i = stages.findIndex((x) => !reached(x.until!, world)), st = i < 0 ? undefined : stages[i];
  const on = lines.filter((x) => !reached(x.until!, world));
  const cur = stageOf(world);
  const aside: PlanView["aside"] = [];
  const since = (key: string): number => prev?.aside.find((a) => a.key === key)?.since ?? world.now;
  if (cur?.pieces?.length) {
    const who = new Map<string, string[]>();
    for (const c of world.characters) if (world.config.on[c.name] && roleOfCh(c, world.config) === "fighter") for (const t of candidatesOf(c, world).aside) who.set(t, [...(who.get(t) ?? []), c.name]);
    // a rune or an artifact is a candidate only from the list (gear.ts candidatesOf): none off it either
    for (const [t, ns] of [...who].sort(([a], [b]) => (a < b ? -1 : 1))) aside.push({ key: `pieces · ${t}`, what: `nothing listed in reach for ${ns.join(", ")}: ${t === "rune" || t === "artifact" ? "none off the list either" : "the engine's own"}`, since: since(`pieces · ${t}`) });
  }
  for (const lane of Object.keys(cur?.train ?? {}) as Lane[]) {
    const h = world.characters.find((c) => c.name === crafterOf(lane, world)), L = h ? levelOf(h, lane) : 0;
    if (h && stageTrain(world, lane, L)) continue;
    const first = Math.min(...cur!.train![lane]!.map((c) => item(c)?.craft?.level ?? Infinity));
    const why = !h ? "no holder" : !trainOf(world, lane, L) ? `the list from ${lane} ${first}, ${h.name} at ${L}` : "nothing of the list to be made now";
    aside.push({ key: `train · ${lane}`, what: `${why}: the engine's own`, since: since(`train · ${lane}`) });
  }
  return {
    stage: st ? { name: st.name, place: i + 1, of: stages.length, ...(st.from ? { from: st.from } : {}), until: untilText(st.until!, world) } : null,
    ...(st ? {} : { none: "no stage: the engine's own road" }),
    lines: lines.map((l) => ({ name: l.name, ...(l.from ? { from: l.from } : {}), until: untilText(l.until!, world), on: on.includes(l), lays: laysOf(l, st, on.includes(l) ? on.slice(0, on.indexOf(l)) : [], world.budget) })), // an ended line holds nothing over another
    aside,
    ...((b) => (b ? { budget: b } : {}))(budget ? budgetView(world, on) : undefined),
  };
}

/** The budget in force (undefined: none). */
function budgetView(world: World, on: Stage[]): BudgetView | undefined {
  const b = budgetOf(world);
  if (!b) return undefined;
  const own: Record<keyof Budget, () => string> = {
    reserve: () => g(goldFloor(world)), day: () => g(dayCap(world)), piece: () => g(pieceGold(world)), worth: () => String(worthOf(world)),
    free: () => String(freeKept(world, TIDY_BELOW)), order: () => "none: the reserves by name",
  };
  const keys = (["reserve", "day", "piece", "worth", "free", "order"] as const).map((k): BudgetView["keys"][number] => {
    if (b[k] == null) return { key: k, value: own[k](), own: true };
    const line = on.find((l) => l.budget?.[k] != null)?.name;
    return { key: k, value: k === "order" ? b.order!.join(" › ") : k === "worth" || k === "free" ? String(b[k]) : g(b[k] as number), ...(line ? { line } : {}) };
  });
  const ord = (orderOf(world) ?? []).filter((c) => CHANNELS.includes(c));
  const due = ord.map((c) => ({ channel: c, rs: dueOf(world, c).filter((r) => r.gold > 0) }));
  return {
    keys,
    day: { sum: world.spentDay?.day === dayOf(world.now) ? world.spentDay.gold : 0, cap: dayCap(world) },
    free: { ...((f) => (f != null ? { free: f } : {}))(freeSlots(world)), kept: freeKept(world, TIDY_BELOW) },
    above: world.bankGold - goldFloor(world),
    order: due.map(({ channel, rs }) => ({ channel, due: rs.reduce((t, r) => t + r.gold, 0), lines: rs.map((r) => `${r.name} ${g(r.gold)}`), keeps: orderKept(world, channel).map((r) => `${r.name} ${g(r.gold)}`) })),
  };
}

/** A change between two views — the `stage` record's fields (docs/journal.md): a line ended (or in force again), a slot or a craft set
 *  aside, or narrowed again with the hours it stood. The stage in force's own change is stageTick's (state/stage.ts). With no `a`, the
 *  base: what stands set aside. */
export type PlanChange =
  | { line: string; from?: string; until: string; ended: boolean }
  | { aside: string; what: string }
  | { narrowed: string; hours: number };
export function planChanges(a: PlanView | undefined, b: PlanView, now: number): PlanChange[] {
  const out: PlanChange[] = [];
  for (const l of b.lines) {
    const o = a?.lines.find((x) => x.name === l.name);
    if (o && o.on !== l.on) out.push({ line: l.name, ...(l.from ? { from: l.from } : {}), until: l.until, ended: !l.on });
  }
  for (const r of b.aside) if (!a?.aside.some((x) => x.key === r.key)) out.push({ aside: r.key, what: r.what });
  for (const r of a?.aside ?? []) if (!b.aside.some((x) => x.key === r.key)) out.push({ narrowed: r.key, hours: Math.round(((now - r.since) / 36e5) * 10) / 10 });
  return out;
}
