// node --import tsx scripts/season/hours.mts [--from <day>] [--to <day>] [--out <dir>] [--full <dir>]
//
// S10-01 (docs/season10/README.md): where the hero-hours went. Reads `logs/journal/*.jsonl`, `logs/world/*.json`,
// `logs/digest/days.json` and the digest's day files (their outage line), `logs/board/roads/{ours,bands}.csv` and the
// catalog in `public/data/`, all in place; writes `<out>/hours.md`, `<out>/hours.json`, `<out>/never.md` and, with the
// ledger `<out>/rules.json` there, `<out>/cost.md` (default `docs/season10/own`). `--full <dir>` (outside the repo) adds
// `heads.json`, every rule and target a hero-day. No request, no `.env`, nothing under `logs/` or `.ammo/` written; no clock
// but the newest journal record's (two runs on the same logs give the same bytes); a torn last line is skipped.
//
// A hero-day is its UTC day inside the journal (the first record to the newest), split once:
// down (no run covers it: the digest's `down`, else the journal's runs) · the game's outages (`hold` records, else the
// digest's raw-log spans) · interrupts by class (their meters) · a step's metered hours by the meter's groups (an outage's
// time taken out of `wait`) · not metered: inside a step (the decision's moment, a restart's partial meter), a step whose
// end never came (lost at a restart), idle (no step). A meter's seconds are spread evenly over its record's wall interval,
// so a step across midnight is split between the days (the digest gives it all to the day it began).

import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { GROUPS, dayOf, journalFiles, pairEnds, readJournal } from "../journal-read.mts";
import type { Rec } from "../journal-read.mts";
import { ruleOf } from "../digest.mts";

const HOUR = 3600e3, DAY = 864e5;
const SKILLS = ["combat", "mining", "woodcutting", "fishing", "weaponcrafting", "gearcrafting", "jewelrycrafting", "cooking", "alchemy"];
const INTS = ["offering", "event", "merchant", "bank", "claim", "group"];
/** The rules of decide.ts ORDER whose own text is a need of a level or of a listed objective (a piece, a tool, a training,
 *  the kit, the kitchen, a bought need, a boss); the others (fallback, today, task, free, lone, craft-ahead, short, xp-pick, the
 *  tidy) move something asked only by their XP or a listed objective. */
const NEED_RULES = new Set(["first", "market", "party", "wall", "forging", "need-kill", "train-kill", "train", "kit", "objective", "farm",
  "ahead", "gate-gather", "train-gather", "train-ahead", "isle", "cook", "gate", "tool", "fed", "need", "need-cons", "farm-kit"]);

const arg = (name: string): string | undefined => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : undefined; };
const r3 = (x: number): number => Math.round(x * 1000) / 1000;
const h1 = (x: number): string => x.toFixed(1);
const pc = (x: number, all: number): string => (all > 0 ? `${((100 * x) / all).toFixed(1)}` : "0");
const sum = (xs: number[]): number => xs.reduce((a, b) => a + b, 0);
const add = (o: Record<string, number>, k: string, v: number): void => { if (v) o[k] = (o[k] ?? 0) + v; };
const cell = (s: unknown): string => String(s ?? "").replace(/\|/g, "\\|").replace(/\n/g, " ");
const row = (cs: unknown[]): string => `| ${cs.map(cell).join(" | ")} |`;
const table = (head: string[], rows: unknown[][]): string[] => [row(head), `|${head.map(() => "---").join("|")}|`, ...rows.map(row)];
const sorted = <T,>(o: Record<string, T>): Record<string, T> => Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
const round = (o: Record<string, number>): Record<string, number> => sorted(Object.fromEntries(Object.entries(o).filter(([, v]) => Math.abs(v) >= 5e-4).map(([k, v]) => [k, r3(v)])));
const readJson = (f: string): any => { try { return JSON.parse(readFileSync(f, "utf8")); } catch { return undefined; } };
const overlap = (a: number, b: number, c: number, d: number): number => Math.max(0, Math.min(b, d) - Math.max(a, c));
const week = (day: string): string => { const t = Date.parse(day), w = (new Date(t).getUTCDay() + 6) % 7; return dayOf(t - w * DAY); };
const median = (xs: number[]): number | undefined => { if (!xs.length) return undefined; const s = [...xs].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
/** The length of the union of intervals, clipped to [a, b]. */
function unionIn(iv: [number, number][], a: number, b: number): number {
  const xs = iv.map(([x, y]) => [Math.max(x, a), Math.min(y, b)] as [number, number]).filter(([x, y]) => y > x).sort((p, q) => p[0] - q[0]);
  let n = 0, end = -Infinity;
  for (const [x, y] of xs) { if (y <= end) continue; n += y - Math.max(x, end); end = y; }
  return n;
}

// ── the material ─────────────────────────────────────────────────────────────
interface World { day: string; t: number; lv: Record<string, Record<string, number>>; maxHp: Record<string, number>; roles: Record<string, any>; stages?: any[]; slots?: number; gold?: number; heroes: string[] }
function worlds(dir: string): Map<string, World> {
  const out = new Map<string, World>();
  if (!existsSync(dir)) return out;
  for (const f of readdirSync(dir).filter((x) => /^\d{4}-\d\d-\d\d\.json$/.test(x)).sort()) {
    const j = readJson(path.join(dir, f));
    if (!j?.world) continue;
    const w = j.world, lv: World["lv"] = {}, maxHp: World["maxHp"] = {};
    for (const c of w.characters ?? []) {
      lv[c.name] = Object.fromEntries(SKILLS.map((s) => [s, s === "combat" ? c.level : c[`${s}_level`]]));
      maxHp[c.name] = c.max_hp;
    }
    out.set(f.slice(0, 10), { day: f.slice(0, 10), t: Date.parse(j.t), lv, maxHp, roles: w.config?.roles ?? {}, stages: w.stages, slots: w.bankSlots, gold: w.bankGold, heroes: (w.characters ?? []).map((c: any) => c.name) });
  }
  return out;
}

/** The game's outages of a day as the digest's day file prints them (its raw-log spans, "— 16:07–16:53, …"). */
function digestHolds(dir: string, day: string): [number, number][] {
  const f = path.join(dir, `${day}.md`);
  if (!existsSync(f)) return [];
  const line = readFileSync(f, "utf8").split("\n").find((l) => l.startsWith("game outages")) ?? "";
  const d0 = Date.parse(day), out: [number, number][] = [];
  for (const m of line.matchAll(/(\d\d):(\d\d)–(\d\d):(\d\d)/g)) {
    const a = d0 + (+m[1] * 60 + +m[2]) * 60000, b = d0 + (+m[3] * 60 + +m[4]) * 60000;
    out.push([a, b >= a ? b : b + DAY]);
  }
  return out;
}

/** The runs of a day as the digest's day file prints them ("| 04px | f7632a5 | 00:00 | 00:00 |", from and to inside the day). */
function digestRuns(dir: string, day: string): [string, number, number][] {
  const f = path.join(dir, `${day}.md`);
  if (!existsSync(f)) return [];
  const d0 = Date.parse(day), out: [string, number, number][] = [];
  for (const m of readFileSync(f, "utf8").matchAll(/^\| (\w{4}) \| [0-9a-f?]{1,7} \| (\d\d):(\d\d) \| (\d\d):(\d\d) \|$/gm)) {
    const a = d0 + (+m[2] * 60 + +m[3]) * 60000;
    let b = d0 + (+m[4] * 60 + +m[5]) * 60000;
    if (b <= a) b += DAY; // "00:00" at the end is the day's end
    out.push([m[1], a, b]);
  }
  return out;
}

// ── the loss's price: the engine's own (bis.ts lossSeconds: the fight, the rest from 1 HP, the way back from (0, 0)) ──
type Price = (monster: string, turns: number, maxHp: number) => { s: number; way?: number };
async function lossPrice(): Promise<Price> {
  // the engine's modules read a storage at load (src/api/client.ts): an empty one, so no token is ever read
  (globalThis as { localStorage?: unknown }).localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
  const { fightSec } = await import("../../src/plan/xp");
  const { restSeconds } = await import("../../src/sim/cost");
  const base = (turns: number, max: number): number => fightSec(turns) + restSeconds(max - 1, max);
  try {
    const { setDataReader } = await import("../../src/catalog/load");
    const { loadCatalog } = await import("../../src/catalog");
    const { staticTiles, travel, WAKE } = await import("../../src/plan/planner/reach");
    setDataReader(async (n) => JSON.parse(readFileSync(`public/data/${n}.json`, "utf8")));
    await loadCatalog();
    const memo = new Map<string, number | undefined>();
    return (m, turns, max) => {
      if (!memo.has(m)) {
        const s = staticTiles("monster", m).map((t) => travel(WAKE, { x: t.x, y: t.y, layer: t.layer })).filter((x): x is number => x != null);
        memo.set(m, s.length ? Math.min(...s) : undefined);
      }
      const way = memo.get(m);
      return { s: base(turns, max) + (way ?? 0), way };
    };
  } catch (e) {
    console.error(`(the way back left out: ${(e as Error).message})`);
    return (_m, turns, max) => ({ s: base(turns, max) });
  }
}

// ── a hero-day ───────────────────────────────────────────────────────────────
interface Cell {
  span: number; down: number; hold: number; hw: number; int: Record<string, number>; g: Record<string, number>;
  inStep: number; lost: number; idle: number; over: number;
  rule: Record<string, number>; as: Record<string, number>; kind: Record<string, number>; cls: Record<string, number>;
  ends: Record<string, { n: number; h: number; wall: number }>; blocks: { n: number; h: number }; flaps: { n: number; h: number; spins: number };
  losses: { n: number; h: number; unpriced: number }; stalls: number;
}
const emptyCell = (): Cell => ({ span: 0, down: 0, hold: 0, hw: 0, int: {}, g: {}, inStep: 0, lost: 0, idle: 0, over: 0, rule: {}, as: {}, kind: {}, cls: {},
  ends: {}, blocks: { n: 0, h: 0 }, flaps: { n: 0, h: 0, spins: 0 }, losses: { n: 0, h: 0, unpriced: 0 }, stalls: 0 });
const metered = (c: Cell): number => sum(Object.values(c.int)) + sum(Object.values(c.g));
const total = (c: Cell): number => c.down + c.hold + metered(c) + c.inStep + c.lost + c.idle;

export interface Opts { logs: string; out: string; from?: string; to?: string; full?: string; stage?: string }

export async function hours(o: Opts): Promise<Record<string, string>> {
  const J = path.join(o.logs, "journal");
  const { recs: raw, bad } = readJournal(J, journalFiles(J, "0000", "9999"), -Infinity, Infinity);
  const recs = raw.map((r, i) => [r, i] as const).sort((a, b) => (a[0].t < b[0].t ? -1 : a[0].t > b[0].t ? 1 : a[1] - b[1])).map(([r]) => r);
  if (!recs.length) throw new Error(`no journal under ${J}`);
  const first = Date.parse(recs[0].t), now = Date.parse(recs[recs.length - 1].t);
  const W = worlds(path.join(o.logs, "world"));
  const digestDays = readJson(path.join(o.logs, "digest", "days.json"))?.rows ?? {};
  const price = await lossPrice();

  // the runs: each run's first and last record, widened by the digest's runs table (its raw-log lines: a run's last journal
  // record can be hours before its end while every hero is inside a long step)
  const runs = new Map<string, [number, number]>();
  const see = (run: string, a: number, b: number): void => { const s = runs.get(run); if (!s) runs.set(run, [a, b]); else { s[0] = Math.min(s[0], a); s[1] = Math.max(s[1], b); } };
  for (const r of recs) { const t = Date.parse(r.t); see(r.run, t, t); }
  for (let d = dayOf(first); d <= dayOf(now); d = dayOf(Date.parse(d) + DAY)) for (const [run, a, b] of digestRuns(path.join(o.logs, "digest"), d)) if (runs.has(run)) see(run, Math.max(a, first), Math.min(b, now));
  const bootOf = (run: string): number => runs.get(run)?.[0] ?? -Infinity;

  // the World in force on a day (the latest at or before it), a hero's level at a time (the day's World, then its level records)
  const wdays = [...W.keys()].sort();
  const worldOf = (day: string): World | undefined => { let w: World | undefined; for (const d of wdays) if (d <= day) w = W.get(d); return w ?? W.get(wdays[0]); };
  const levels = new Map<string, [number, number][]>();
  for (const r of recs) if (r.k === "level") { const k = `${r.who}:${r.skill}`; if (!levels.has(k)) levels.set(k, []); levels.get(k)!.push([Date.parse(r.t), r.lv]); }
  const levelAt = (who: string, skill: string, t: number): number => {
    let lv = worldOf(dayOf(t))?.lv[who]?.[skill] ?? 0;
    for (const [x, l] of levels.get(`${who}:${skill}`) ?? []) if (x <= t && l > lv) lv = l;
    return lv;
  };
  const heroes = [...new Set([...(worldOf(dayOf(now))?.heroes ?? []), ...recs.filter((r) => r.k === "step").map((r) => r.who as string)])];

  // the stage in force (the journal's `stage` records) and its fields (the day's World's `stages`)
  const stageRecs = recs.filter((r) => r.k === "stage").map((r) => [Date.parse(r.t), r.name as string | null] as const);
  const stageAt = (t: number): any => {
    let name: string | null | undefined;
    for (const [x, n] of stageRecs) if (x <= t) name = n;
    if (!name) return undefined;
    const st = worldOf(dayOf(t))?.stages ?? [];
    return st.find((s: any) => s.name === name) ?? st.find((s: any) => String(s.name).split(":")[0] === name!.split(":")[0]);
  };
  /** The skills a stage asked of a hero then: a fighter's combat under the stage's `fighters`, a lane's skill under the stage's
   *  `crafts`/`gathering` number; with no stage (before 11-27), combat and the hero's lanes. */
  const askedOf = (who: string, t: number): Set<string> => {
    const st = stageAt(t), role = worldOf(dayOf(t))?.roles?.[who] ?? {}, lanes: string[] = [...(role.craft ?? []), ...(role.gather ?? [])];
    if (!st) return new Set(["combat", ...lanes]);
    const out = new Set<string>();
    if (role.role === "fighter" && levelAt(who, "combat", t) < (st.fighters ?? 0)) out.add("combat");
    for (const s of lanes) { const n = st.crafts?.[s] ?? st.gathering?.[s]; if (n && levelAt(who, s, t) < n) out.add(s); }
    return out;
  };
  // a list written during a day is in the next day's World: the day's list is both Worlds' (the newest day: stage.json's now)
  const nowStages = readJson(o.stage ?? "stage.json")?.stages as any[] | undefined;
  const listedAt = (t: number): string[] | undefined => {
    const st = stageAt(t);
    if (!st) return undefined;
    const d = dayOf(t), next = W.get(dayOf(Date.parse(d) + DAY))?.stages ?? (d === dayOf(now) ? nowStages : undefined);
    const same = (x: any): boolean => String(x.name).split(":")[0] === String(st.name).split(":")[0];
    return [...new Set([...(st.achievements ?? []), ...(next?.find(same)?.achievements ?? [])])];
  };
  /** What a step moved: an asked level's XP, a listed objective (its target, or a listed code its why names), a need by its
   *  rule's own text; else nothing asked. A worker's `lone` step asks its combat (Alex, 12-13 and 12-16). */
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
    return "none";
  };

  // the days
  const from = o.from ?? dayOf(first), to = o.to ?? dayOf(now);
  const days: string[] = [];
  for (let d = dayOf(first); d <= dayOf(now); d = dayOf(Date.parse(d) + DAY)) if (d >= from && d <= to) days.push(d);
  const cells = new Map<string, Cell>();
  const C = (day: string, who: string): Cell | undefined => { if (!days.includes(day) || !heroes.includes(who)) return undefined; const k = `${day}|${who}`; if (!cells.has(k)) cells.set(k, emptyCell()); return cells.get(k)!; };
  const spanOf = (day: string): [number, number] => [Math.max(Date.parse(day), first), Math.min(Date.parse(day) + DAY, now)];
  /** Spread `f(share, day)` over the days an interval [a, b] touches. */
  const spread = (a: number, b: number, f: (share: number, day: string) => void): void => {
    if (b <= a) { f(1, dayOf(b)); return; }
    for (let d = Date.parse(dayOf(a)); d < b; d += DAY) { const s = overlap(a, b, d, d + DAY) / (b - a); if (s > 0) f(s, dayOf(d)); }
  };

  // the steps and their ends
  const { endOf } = pairEnds(recs);
  const stepOf = new Map<Rec, Rec>();
  for (const [s, e] of endOf) stepOf.set(e, s);
  const steps = recs.filter((r) => r.k === "step");
  const nextStep = new Map<Rec, number>();
  const byWho = new Map<string, Rec[]>();
  for (const s of steps) { if (!byWho.has(s.who)) byWho.set(s.who, []); byWho.get(s.who)!.push(s); }
  for (const xs of byWho.values()) xs.forEach((s, i) => nextStep.set(s, xs[i + 1] ? Date.parse(xs[i + 1].t) : Infinity));
  const iv = new Map<string, [number, number][]>(); // a hero's covered intervals
  const lostIv = new Map<string, [number, number][]>();
  const push = (m: Map<string, [number, number][]>, who: string, x: [number, number]): void => { if (!m.has(who)) m.set(who, []); m.get(who)!.push(x); };
  interface Head { h: number; n: number; d0: string; d1: string; who: Set<string>; cls: string }
  const heads = new Map<string, Head>();
  const headsDay = new Map<string, Record<string, number>>(); // --full: day|who → head → h
  const ruleOfStep = (s?: Rec): string => (s ? (typeof s.rule === "string" ? s.rule : ruleOf(String(s.why ?? ""))) : "(no step)");
  const normTarget = (t: string): string => t.replace(/#\d+$/, "").replace(/:\d+$/, (m) => (/^(ach|lvl):/.test(t) ? m : ""));
  const classTotals: Record<string, number> = {};
  const across: { who: string; key: string; from: number; to: number; before: number; metered: number; how: string; restarts: number }[] = [];
  const measureable: { who: string; t0: number; a: number; b: number; m: any; rule: string; target: string; as: string; kind: string; why: string; cls: string }[] = [];

  for (const e of recs.filter((r) => r.k === "end")) {
    const s = stepOf.get(e), b = Date.parse(e.t);
    let a = s ? Date.parse(s.t) : b - (e.wall ?? 0) * 1000;
    if (e.partial || (s && s.run !== e.run)) {
      // re-attached at a boot: its meter holds this run's part only; the part before the restart was lost with the old run
      const boot = bootOf(e.run);
      let before = 0;
      for (const [ra, rb] of runs.values()) { const x: [number, number] = [Math.max(a, ra), Math.min(boot, rb)]; if (x[1] > x[0]) { push(iv, e.who, x); push(lostIv, e.who, x); before += x[1] - x[0]; } }
      if (before > 0) across.push({ who: e.who, key: e.key, from: a, to: b, before: before / HOUR, metered: (e.m?.s ?? 0) / 3600, how: e.how, restarts: [...runs.values()].filter(([ra]) => ra > a && ra <= b).length });
      a = Math.max(a, boot);
    }
    push(iv, e.who, [a, b]);
    const rule = ruleOfStep(s), target = String(s?.target ?? e.key.replace(/@.*/, "")), as = String(s?.as ?? "?"), kind = String(s?.work?.kind ?? "?"), why = String(s?.why ?? "");
    const m = e.m ?? { s: 0, by: {}, xp: {} };
    const cls = classOf(rule, target, why, m.xp ?? {}, e.who, a, as);
    measureable.push({ who: e.who, t0: a, a, b, m, rule, target, as, kind, why, cls });
    const ec = C(dayOf(a), e.who);
    if (ec) {
      const x = (ec.ends[e.how] ??= { n: 0, h: 0, wall: 0 });
      x.n++; x.h += (m.s ?? 0) / 3600; x.wall += (e.wall ?? 0) / 3600;
      if (e.how === "blocked" && /stalled/.test(String(e.why ?? ""))) ec.stalls++;
    }
    spread(a, b, (sh, day) => {
      const c = C(day, e.who);
      if (!c) return;
      for (const g of GROUPS) add(c.g, g, ((m.by?.[g] ?? 0) * sh) / 3600);
      const h = ((m.s ?? 0) * sh) / 3600;
      add(c.rule, rule, h); add(c.as, as, h); add(c.kind, kind, h); add(c.cls, cls, h);
      add(classTotals, cls, h);
      if (cls === "none" && h > 0) {
        const k = `${rule} · ${normTarget(target)}`, x = heads.get(k) ?? { h: 0, n: 0, d0: day, d1: day, who: new Set(), cls };
        x.h += h; if (sh === 1 || dayOf(a) === day) x.n++; if (day < x.d0) x.d0 = day; if (day > x.d1) x.d1 = day; x.who.add(e.who);
        heads.set(k, x);
      }
      if (o.full) { const k = `${day}|${e.who}`; const hd = headsDay.get(k) ?? {}; add(hd, `${rule} · ${normTarget(target)} · ${cls}`, h); headsDay.set(k, hd); }
    });
  }
  // a step whose end never came: from its decision to the hero's next step or its run's last record
  for (const s of steps) if (!endOf.has(s)) {
    const a = Date.parse(s.t), b = Math.min(nextStep.get(s) ?? Infinity, runs.get(s.run)?.[1] ?? a, now);
    if (b > a) { push(iv, s.who, [a, b]); push(lostIv, s.who, [a, b]); }
  }
  // the interrupts
  for (const e of recs.filter((r) => r.k === "int-end")) {
    const b = Date.parse(e.t);
    let a = b - (e.s ?? 0) * 1000;
    if (e.partial) a = Math.max(a, bootOf(e.run));
    push(iv, e.who, [a, b]);
    const m = e.m ?? { s: 0, xp: {} }, cls = String(e.cls);
    // an offering moves an asked level by its XP only; the others serve a need or wait on the game (an event's demand, a merchant)
    const what = cls === "offering" ? classOf("int:offering", `int:${cls}`, "", m.xp ?? {}, e.who, a) : "need";
    measureable.push({ who: e.who, t0: a, a, b, m, rule: `int:${cls}`, target: `int:${cls}`, as: "int", kind: "int", why: String(e.what ?? ""), cls: what });
    spread(a, b, (sh, day) => {
      const c = C(day, e.who);
      if (!c) return;
      const h = ((m.s ?? 0) * sh) / 3600;
      add(c.int, cls, h); add(c.rule, `int:${cls}`, h); add(c.as, "int", h); add(c.kind, "int", h); add(c.cls, what, h);
      add(classTotals, what, h);
      if (what === "none" && h > 0) {
        const k = `int:${cls} · ${cls}`, x = heads.get(k) ?? { h: 0, n: 0, d0: day, d1: day, who: new Set(), cls: what };
        x.h += h; if (dayOf(a) === day) x.n++; if (day < x.d0) x.d0 = day; if (day > x.d1) x.d1 = day; x.who.add(e.who);
        heads.set(k, x);
      }
    });
  }
  // blocks and flaps: the hours they held a target; fights lost with their price
  const blockTargets: Record<string, { n: number; h: number }> = {};
  for (const r of recs.filter((x) => x.k === "block" || x.k === "flap")) {
    const t = Date.parse(r.t), h = Math.max(0, Date.parse(r.until ?? r.t) - t) / HOUR;
    const who = typeof r.who === "string" && r.who ? r.who : undefined;
    for (const w of who ? [who] : heroes) {
      const c = C(dayOf(t), w);
      if (!c) continue;
      if (r.k === "block") { c.blocks.n++; c.blocks.h += h; } else { c.flaps.n++; c.flaps.h += h; if (r.spin) c.flaps.spins++; }
    }
    const k = `${r.k} · ${r.target ?? (r.spin ? "(a spin)" : "(the ceiling)")}`, x = (blockTargets[k] ??= { n: 0, h: 0 });
    x.n++; x.h += h;
  }
  const lossBy: Record<string, { n: number; h: number; unpriced: number }> = {};
  const lossOf = (who: string, t: number, monster: string, turns: number | undefined, max: number | undefined): void => {
    const { s, way } = price(monster, turns ?? 0, max ?? 500);
    const c = C(dayOf(t), who);
    if (c) { c.losses.n++; c.losses.h += s / 3600; if (way == null) c.losses.unpriced++; }
    const x = (lossBy[`${who} · ${monster}`] ??= { n: 0, h: 0, unpriced: 0 });
    x.n++; x.h += s / 3600; if (way == null) x.unpriced++;
  };
  for (const r of recs.filter((x) => x.k === "loss")) lossOf(r.who, Date.parse(r.t), r.monster, r.turns, r.max);
  for (const r of recs.filter((x) => x.k === "party" && x.result !== "win" && !x.raid)) for (const m of r.members ?? []) lossOf(m.name, Date.parse(r.t), r.boss, r.took, worldOf(dayOf(Date.parse(r.t)))?.maxHp[m.name]);
  for (const r of recs.filter((x) => x.k === "party" && x.result !== "win" && x.raid)) for (const m of r.members ?? []) lossOf(m.name, Date.parse(r.t), `${r.raid} (raid: the way in again)`, r.took, worldOf(dayOf(Date.parse(r.t)))?.maxHp[m.name]);

  // down, outages, and what was not metered
  const checks: { day: string; whole: boolean; mine: number; begun: number; digest?: number; down: number; ddown?: number; wait: number; dwait?: number }[] = [];
  for (const day of days) {
    const [a, b] = spanOf(day), dr = digestDays[day];
    const up = unionIn([...runs.values()], a, b);
    const down = dr?.whole && day < dayOf(now) ? dr.down / 60 : (b - a - up) / HOUR;
    const jh = recs.filter((r) => r.k === "hold" && dayOf(Date.parse(r.from ?? r.t)) === day);
    const spans = jh.length ? undefined : digestHolds(path.join(o.logs, "digest"), day);
    for (const who of heroes) {
      const c = C(day, who)!;
      c.span = (b - a) / HOUR;
      c.down = Math.min(c.span, down);
      const hs: [number, number][] = spans ?? jh.filter((r) => r.who === who).map((r) => [Date.parse(r.from), Date.parse(r.to)]);
      c.hold = unionIn(hs, a, b) / HOUR;
      const inWait = Math.min(c.hold, c.g.wait ?? 0);
      if (inWait) { c.g.wait -= inWait; c.hw = inWait; }
      const avail = c.span - c.down - c.hold, m = metered(c);
      if (m > avail && m > 0) {
        c.over = m - avail;
        const k = Math.max(0, avail) / m;
        for (const x of [c.g, c.int]) for (const g of Object.keys(x)) x[g] *= k;
      }
      const not = Math.max(0, avail - metered(c));
      c.lost = Math.min(not, unionIn(lostIv.get(who) ?? [], a, b) / HOUR);
      c.idle = Math.min(not - c.lost, Math.max(0, (b - a - unionIn(iv.get(who) ?? [], a, b)) / HOUR - c.down - (c.hold - inWait)));
      c.inStep = Math.max(0, not - c.lost - c.idle);
    }
    // the check against the digest: the fleet's metered hours (mine, and mine given to the day a step began), down, wait
    // the meter counts an outage as `wait`: put back what was taken out, to compare
    const cs = heroes.map((w) => C(day, w)!), mine = sum(cs.map((c) => metered(c) + c.hw)), wait = sum(cs.map((c) => (c.g.wait ?? 0) + c.hw));
    const begun = sum(measureable.filter((x) => dayOf(x.t0) === day).map((x) => (x.m.s ?? 0) / 3600));
    checks.push({ day, whole: !!dr?.whole && day < dayOf(now) && b - a === DAY, mine, begun, digest: dr?.h, down: cs[0].down * 60, ddown: dr?.down, wait: mine ? wait / mine : 0, dwait: dr?.wait });
  }

  // ── the tables ──────────────────────────────────────────────────────────────
  const all = [...cells.values()], season = emptyCell();
  const fold = (into: Cell, c: Cell): void => {
    for (const k of ["span", "down", "hold", "hw", "inStep", "lost", "idle", "over", "stalls"] as const) into[k] += c[k];
    for (const k of ["int", "g", "rule", "as", "kind", "cls"] as const) for (const [x, v] of Object.entries(c[k])) add(into[k], x, v);
    for (const [h, v] of Object.entries(c.ends)) { const x = (into.ends[h] ??= { n: 0, h: 0, wall: 0 }); x.n += v.n; x.h += v.h; x.wall += v.wall; }
    into.blocks.n += c.blocks.n; into.blocks.h += c.blocks.h; into.flaps.n += c.flaps.n; into.flaps.h += c.flaps.h; into.flaps.spins += c.flaps.spins;
    into.losses.n += c.losses.n; into.losses.h += c.losses.h; into.losses.unpriced += c.losses.unpriced;
  };
  for (const c of all) fold(season, c);
  const byHero = new Map(heroes.map((w) => { const c = emptyCell(); for (const d of days) fold(c, C(d, w)!); return [w, c]; }));
  const weeks = new Map<string, Cell>();
  for (const d of days) { const k = week(d); if (!weeks.has(k)) weeks.set(k, emptyCell()); for (const w of heroes) fold(weeks.get(k)!, C(d, w)!); }
  const fleetDay = (d: string): Cell => { const c = emptyCell(); for (const w of heroes) fold(c, C(d, w)!); return c; };
  const BUCKETS: [string, (c: Cell) => number][] = [
    ["down", (c) => c.down], ["outage", (c) => c.hold],
    ...INTS.map((k): [string, (c: Cell) => number] => [`int: ${k}`, (c) => c.int[k] ?? 0]),
    ...GROUPS.map((g): [string, (c: Cell) => number] => [`step: ${g}`, (c) => c.g[g] ?? 0]),
    ["not metered: inside a step", (c) => c.inStep], ["not metered: before a restart", (c) => c.lost], ["not metered: idle", (c) => c.idle],
  ];
  const ALL = season.span;
  const md: string[] = [];
  const P = (...xs: string[]): void => { md.push(...xs); };
  P("# Where the hero-hours went", "",
    `\`scripts/season/hours.mts\` (S10-01) on the journal from ${new Date(first).toISOString().slice(0, 16)} to the newest record ${new Date(now).toISOString().slice(0, 16)} UTC: ` +
    `${days.length} days (${days.filter((d) => spanOf(d)[1] - spanOf(d)[0] === DAY).length} whole), ${heroes.length} heroes, ${h1(ALL)} hero-hours. ` +
    `${bad} torn line(s) skipped. Definitions in the script's header; a meter's hours are spread over its record's wall interval.`, "");

  P("## The season's split", "", ...table(["bucket", "hero-hours", "%", ...heroes], [
    ...BUCKETS.map(([n, f]) => [n, h1(f(season)), pc(f(season), ALL), ...heroes.map((w) => h1(f(byHero.get(w)!)))]),
    ["**all**", h1(total(season)), pc(total(season), ALL), ...heroes.map((w) => h1(total(byHero.get(w)!)))],
  ]), "",
  `The sum: ${h1(total(season))} h against the days' spans × ${heroes.length} = ${h1(ALL)} h (whole days × 120 = ${days.filter((d) => spanOf(d)[1] - spanOf(d)[0] === DAY).length * 24 * heroes.length} h; ` +
  `metered over the hours left by down and outages, scaled to fit: ${h1(season.over)} h).`, "");

  const wcols = ["down", "outage", "interrupts", "fight", "rest", "eat", "gather", "craft", "walk", "bank", "wait", "other groups", "not metered", "all"];
  const wrow = (c: Cell): string[] => {
    const other = sum(["gear", "trade", "task", "other"].map((g) => c.g[g] ?? 0));
    return [c.down, c.hold, sum(Object.values(c.int)), c.g.fight ?? 0, c.g.rest ?? 0, c.g.eat ?? 0, c.g.gather ?? 0, c.g.craft ?? 0, c.g.walk ?? 0, c.g.bank ?? 0, c.g.wait ?? 0, other, c.inStep + c.lost + c.idle, total(c)].map(h1);
  };
  P("## A row a week (the fleet, hero-hours; weeks from Monday)", "", ...table(["week", ...wcols], [...weeks].map(([k, c]) => [k, ...wrow(c)])), "");
  P("## A row a day (the fleet)", "", ...table(["day", ...wcols], days.map((d) => [d, ...wrow(fleetDay(d))])), "");

  const top = (o: Record<string, number>, n = 40): [string, number][] => Object.entries(o).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, n);
  const metS = sum(Object.values(season.rule));
  P("## The metered hours by what they moved", "",
    "A step's (or an interrupt's) metered hours, by the first that holds: `level` — XP in a skill the stage in force asked of that hero " +
    "(a fighter's combat under the stage's `fighters`, a lane's skill under its `crafts`/`gathering` number; before the stages, 11-27, combat and " +
    "the hero's lanes; a worker's `lone` step its combat); `objective` — a listed achievement its target or its why names (before the stages, any); " +
    "`need` — a rule of `decide.ts ORDER` whose text is a need of either (a piece, a tool, a training, the kit, the kitchen, a bought need, a boss, " +
    "an event's demand, a merchant), the offerings' supply excepted; `none` — the rest.", "",
    ...table(["moved", "hero-hours", "% of metered"], top(season.cls).map(([k, v]) => [k, h1(v), pc(v, metS)])), "");
  P("## Step hours by rule (season; interrupts as `int:<class>`)", "", ...table(["rule", "hero-hours", "%", ...heroes], top(season.rule, 60).map(([k, v]) => [k, h1(v), pc(v, metS), ...heroes.map((w) => h1(byHero.get(w)!.rule[k] ?? 0))])), "");
  P("## Step hours by `as` and by `work.kind`", "", ...table(["as", "hero-hours", "%"], top(season.as).map(([k, v]) => [k, h1(v), pc(v, metS)])), "",
    ...table(["work.kind", "hero-hours", "%"], top(season.kind).map(([k, v]) => [k, h1(v), pc(v, metS)])), "");
  P("## The ends by `how`", "", "The steps' ends (by the day a step began): how many, the metered hours of the steps they closed, their wall hours.", "",
    ...table(["how", "ends", "metered h", "wall h"], Object.entries(season.ends).sort((a, b) => b[1].wall - a[1].wall).map(([k, v]) => [k, v.n, h1(v.h), h1(v.wall)])), "",
    `Stalls (a \`blocked\` end "stalled"): ${season.stalls}.`, "");
  P("## Blocks and flaps", "", `Blocks ${season.blocks.n} (${h1(season.blocks.h)} target-hours held: a target barred for a hero, not hours the hero lost); ` +
    `flaps ${season.flaps.n} (${h1(season.flaps.h)} target-hours; ${season.flaps.spins} spins).`, "",
    ...table(["record · target", "n", "target-hours held"], Object.entries(blockTargets).sort((a, b) => b[1].h - a[1].h).slice(0, 15).map(([k, v]) => [k, v.n, h1(v.h)])), "");
  P("## Fights lost", "", `${season.losses.n} lost (the solo \`loss\` records and each member of a lost party fight), priced as the engine prices one ` +
    `(\`bis.ts lossSeconds\`: the fight, the rest from 1 HP, the way back from (0, 0) by the free route; a raid's or an event's way back is not priced): ` +
    `${h1(season.losses.h)} h, ${season.losses.unpriced} without a way back.`, "",
    ...table(["hero · monster", "lost", "hours", "no way back"], Object.entries(lossBy).sort((a, b) => b[1].h - a[1].h).slice(0, 15).map(([k, v]) => [k, v.n, h1(v.h), v.unpriced])), "");

  P("## Steps across a restart", "",
    `A step re-attached at a boot keeps only the new run's meter: ${across.length} steps, ${h1(sum(across.map((x) => x.before)))} h of their time before the ` +
    "restart unmetered (\"not metered: before a restart\" above, with the steps whose end never came). The longest: a step that lives through several " +
    "restarts with little metered after them did not progress (the raw log of its days says what it did).", "",
    ...table(["hero", "step", "from", "to", "restarts", "h before", "metered h after", "how"], [...across].sort((x, y) => y.before - x.before).slice(0, 10)
      .map((x) => [x.who, x.key, new Date(x.from).toISOString().slice(5, 16), new Date(x.to).toISOString().slice(5, 16), x.restarts, h1(x.before), x.metered.toFixed(2), x.how])), "");

  const ranking = [...heads].sort((a, b) => b[1].h - a[1].h).slice(0, 20);
  P("## The ranking: the twenty largest heads that moved nothing asked", "",
    "Rule · target (the step's, its `#n` and a source's count left out) of the metered hours classed `none` above: no XP in an asked skill, no listed " +
    "objective, a rule that is no need. Its steps, heroes, first and last day.", "",
    ...table(["#", "rule · target", "hero-hours", "steps", "heroes", "from", "to"], ranking.map(([k, v], i) => [i + 1, k, h1(v.h), v.n, [...v.who].join(", "), v.d0, v.d1])), "");

  // the check against the digest
  const W3 = (() => { const w = checks.filter((c) => c.whole); return [w[0], w[w.length >> 1], w[w.length - 1]].filter(Boolean); })();
  P("## The check against the digest", "",
    "The fleet's day: metered hours spread over the steps' intervals (this table) and given whole to the day a step began (the digest's rule), " +
    "beside `days.json`; minutes down; `wait` of the metered hours (outages included, as the meter counts them).", "",
    ...table(["day", "metered (spread)", "metered (begun)", "digest", "down min", "digest", "wait %", "digest"],
      checks.map((c) => [c.day + (c.whole ? "" : " (part)"), h1(c.mine), h1(c.begun), c.digest == null ? "—" : h1(c.digest), c.down.toFixed(0), c.ddown == null ? "—" : c.ddown.toFixed(0), (100 * c.wait).toFixed(1), c.dwait == null ? "—" : (100 * c.dwait).toFixed(1)])), "");
  const heroCheck: unknown[][] = [];
  for (const c of W3) {
    const f = path.join(o.logs, "digest", `${c!.day}.md`), txt = existsSync(f) ? readFileSync(f, "utf8") : "";
    for (const w of heroes) {
      const cl = C(c!.day, w)!, dm = new RegExp(`### ${w} [^\\n]*\\n(?:[^\\n]*\\n){0,4}?metered ([\\d.]+) h`).exec(txt)?.[1];
      const begun = sum(measureable.filter((x) => x.who === w && dayOf(x.t0) === c!.day).map((x) => (x.m.s ?? 0) / 3600));
      heroCheck.push([c!.day, w, h1(total(cl)), h1(metered(cl) + cl.hw), h1(begun), dm ?? "—", h1(cl.down * 60), h1(cl.inStep + cl.lost + cl.idle)]);
    }
  }
  P("Three days a hero (the first, the middle and the last whole day): its split's sum, its metered hours spread (outages back in), given to the day " +
    "begun, the digest's day file, down (min), not metered.", "", ...table(["day", "hero", "sum h", "metered (spread)", "metered (begun)", "digest", "down min", "not metered"], heroCheck), "");

  // ── D: against the board ─────────────────────────────────────────────────
  P(...boardPart(o.logs, W, heroes));

  // ── hours.json ───────────────────────────────────────────────────────────
  const cellJson = (c: Cell): any => ({
    span: r3(c.span), down: r3(c.down), hold: r3(c.hold), int: round(c.int), g: round(c.g), inStep: r3(c.inStep), lost: r3(c.lost), idle: r3(c.idle), over: r3(c.over),
    rule: round(c.rule), as: round(c.as), kind: round(c.kind), moved: round(c.cls),
    ends: sorted(Object.fromEntries(Object.entries(c.ends).map(([k, v]) => [k, { n: v.n, h: r3(v.h), wall: r3(v.wall) }]))),
    blocks: { n: c.blocks.n, h: r3(c.blocks.h) }, flaps: { n: c.flaps.n, h: r3(c.flaps.h), spins: c.flaps.spins }, losses: { n: c.losses.n, h: r3(c.losses.h), unpriced: c.losses.unpriced }, stalls: c.stalls,
  });
  const json = {
    from: new Date(first).toISOString(), to: new Date(now).toISOString(), heroes, days: Object.fromEntries(days.map((d) => [d, Object.fromEntries(heroes.map((w) => [w, cellJson(C(d, w)!)]))])),
    season: cellJson(season), weeks: Object.fromEntries([...weeks].map(([k, c]) => [k, cellJson(c)])),
    ranking: ranking.map(([k, v]) => ({ head: k, h: r3(v.h), steps: v.n, heroes: [...v.who], from: v.d0, to: v.d1 })),
    checks: checks.map((c) => ({ ...c, mine: r3(c.mine), begun: r3(c.begun), down: r3(c.down), wait: r3(c.wait) })),
  };

  // ── E: what the engine never played; C: the ledger joined ───────────────────
  const files: Record<string, string> = { "hours.md": md.join("\n"), "hours.json": JSON.stringify(json, null, 1), "never.md": neverPart(recs, W, worldOf, levelAt, stageAt, heroes, o.logs).join("\n") };
  const rulesFile = path.join(o.out, "rules.json");
  if (existsSync(rulesFile)) files["cost.md"] = costPart(readJson(rulesFile), measureable, season, heroes, days).join("\n");
  if (o.full) files["../heads.json"] = JSON.stringify(Object.fromEntries([...headsDay].sort().map(([k, v]) => [k, round(v)])));
  return files;
}

// ── D: a band of five levels, ours beside the board ──────────────────────────
function boardPart(logs: string, W: Map<string, World>, heroes: string[]): string[] {
  const read = (f: string): Record<string, string>[] => {
    if (!existsSync(f)) return [];
    const [h, ...ls] = readFileSync(f, "utf8").split("\n").filter(Boolean);
    const cols = h.split(",");
    return ls.map((l) => Object.fromEntries(l.split(",").map((v, i) => [cols[i], v])));
  };
  const ours = read(path.join(logs, "board", "roads", "ours.csv")), bands = read(path.join(logs, "board", "roads", "bands.csv"));
  const out = ["## D. Against the board: days in a band of five levels", ""];
  if (!ours.length || !bands.length) return [...out, "`logs/board/roads/` is missing: run `npm run board:roads` into a scratch directory.", ""];
  const wd = [...W.values()].sort((a, b) => a.t - b.t), last = wd[wd.length - 1];
  const roles = last.roles ?? {};
  const board = new Map<string, number[]>();
  for (const r of bands) if (r.me === "0" && r.ends === "complete") { const k = `${r.track}|${r.band}`; if (!board.has(k)) board.set(k, []); board.get(k)!.push(+r.wall_h); }
  const oursRow = new Map<string, Record<string, string>>();
  for (const r of ours) if (r.part === "band" && !oursRow.has(`${r.character}|${r.track}|${r.band}`)) oursRow.set(`${r.character}|${r.track}|${r.band}`, r);
  const days = (who: string, track: string, lo: number, hi: number): string => {
    const at = (L: number): World | undefined => wd.find((w) => (w.lv[who]?.[track] ?? 0) >= L);
    const a = at(lo), b = at(hi);
    if (!a) return "not yet";
    if (a === wd[0] && (wd[0].lv[who]?.[track] ?? 0) > lo) return b ? `≤ ${((b.t - a.t) / DAY).toFixed(0)} (open-left)` : "open";
    return b ? ((b.t - a.t) / DAY).toFixed(1) : `${((last.t - a.t) / DAY).toFixed(1)}+ (open)`;
  };
  const rows: unknown[][] = [];
  const BANDS = [[20, 25], [25, 30], [30, 35], [35, 40], [40, 45], [45, 50]];
  const holderOf = (track: string): string | undefined => heroes.find((w) => [...(roles[w]?.craft ?? []), ...(roles[w]?.gather ?? [])].includes(track)) ??
    [...heroes].sort((a, b) => (last.lv[b]?.[track] ?? 0) - (last.lv[a]?.[track] ?? 0))[0];
  const lines: [string, string][] = [...heroes.filter((w) => roles[w]?.role === "fighter").map((w): [string, string] => [w, "combat"]),
    ...SKILLS.slice(1).map((s): [string, string] => [holderOf(s) ?? "?", s])];
  for (const [who, track] of lines) for (const [lo, hi] of BANDS) {
    const band = `${lo}-${hi}`, xs = board.get(`${track}|${band}`) ?? [], o = oursRow.get(`${who}|${track}|${band}`);
    const fast = [...xs].sort((a, b) => a - b).slice(0, Math.max(1, Math.floor(xs.length / 3)));
    const med = median(xs), fm = median(fast);
    rows.push([track, band, who, days(who, track, lo, hi), o ? `${(+o.wall_h / 24).toFixed(1)} (${o.ends})` : "—", med == null ? "—" : (med / 24).toFixed(1), fm == null ? "—" : (fm / 24).toFixed(1), xs.length, o?.place ? `${o.place} of ${o.of}` : "—"]);
  }
  return [...out,
    "Ours from the Worlds (a snapshot a day, so ±1 day; `open-left`: already in the band at the first World, 11-21) and from the board's reads " +
    "(`ours.csv`, every two hours since 11-24); the board's complete rows of other accounts (`bands.csv`): their median and the median of their " +
    "fastest third, in days. The fighters' combat; a skill by its lane's holder (the Worlds' roles), else the fleet's highest.", "",
    ...table(["track", "band", "hero", "days (Worlds)", "days (board's read of us)", "board median", "fastest third", "rows", "our place"], rows), ""];
}

// ── E: the lowest levels each rule, work, interrupt and stage field was played at ──
function neverPart(recs: Rec[], W: Map<string, World>, worldOf: (d: string) => World | undefined, levelAt: (w: string, s: string, t: number) => number,
  stageAt: (t: number) => any, heroes: string[], logs: string): string[] {
  const res = new Map<string, string>(), crafted = new Map<string, string>(), types = new Map<string, string>();
  for (const r of (readJson("public/data/resources.json") ?? []) as any[]) res.set(r.code, r.skill);
  for (const i of (readJson("public/data/items.json") ?? []) as any[]) { if (i.craft) crafted.set(i.code, i.craft.skill); types.set(i.code, `${i.type}${i.subtype ? `/${i.subtype}` : ""}`); }
  const skillOf = (w: any): string | undefined => w?.kind === "kill" || w?.kind === "task" ? "combat" : w?.kind === "gather" ? res.get(w.resource) : w?.kind === "craft" || w?.kind === "recycle" ? crafted.get(w.code ?? Object.keys(w.codes ?? {})[0]) : w?.kind === "train" ? w.lane : undefined;
  interface Low { n: number; cb: number; cbWho: string; cbAt: string; sk?: string; skLv: number; skWho: string; first: string }
  const low = new Map<string, Low>();
  const see = (key: string, who: string, t: number, skill?: string): void => {
    const cb = levelAt(who, "combat", t), sk = skill && skill !== "combat" ? levelAt(who, skill, t) : Infinity, at = new Date(t).toISOString().slice(0, 10);
    const x = low.get(key);
    if (!x) { low.set(key, { n: 1, cb, cbWho: who, cbAt: at, sk: skill, skLv: sk, skWho: who, first: at }); return; }
    x.n++;
    if (cb < x.cb) { x.cb = cb; x.cbWho = who; x.cbAt = at; }
    if (sk < x.skLv) { x.skLv = sk; x.skWho = who; x.sk = skill; }
  };
  for (const r of recs) {
    const t = Date.parse(r.t);
    if (r.k === "step") {
      const rule = typeof r.rule === "string" ? r.rule : ruleOf(String(r.why ?? ""));
      see(`rule · ${rule}`, r.who, t, skillOf(r.work));
      see(`work · ${r.work?.kind ?? "?"}`, r.who, t, skillOf(r.work));
      see(`as · ${r.as}`, r.who, t, skillOf(r.work));
    } else if (r.k === "int") see(`interrupt · ${r.cls}`, r.who, t);
  }
  // a stage field is played when a record shows it acting
  const FIELD: [string, (r: Rec) => boolean][] = [
    ["stages: a stage in force", (r) => r.k === "stage" && !!r.name],
    ["fighters (a stage passed)", (r) => r.k === "stage" && !!r.from],
    ["achievements (a listed objective's step)", (r) => r.k === "step" && r.as === "objective" && !!stageAt(Date.parse(r.t))],
    ["crafts / gathering (a level step under a stage)", (r) => r.k === "step" && r.as === "level" && !!stageAt(Date.parse(r.t))],
    ["pieces (a gear step for a fighter under a stage)", (r) => r.k === "step" && !!r.for && !!stageAt(Date.parse(r.t))],
    ["party (a party's fight)", (r) => r.k === "party" && !r.raid],
    ["party.raids (a raid fight)", (r) => r.k === "party" && !!r.raid],
    ["party.runes (a party's rune bought)", (r) => r.k === "rune" && !!r.code],
    ["crafts' gate, gateOrder from 12-05 (a gate step)", (r) => r.k === "step" && r.rule === "gate"],
    ["train (a training past 40 on the stage's recipe)", (r) => r.k === "step" && r.rule === "train"],
    ["lone (a worker's lone fight)", (r) => r.k === "step" && r.rule === "lone"],
    ["short", (r) => r.k === "step" && r.rule === "short"],
    ["alone (a farm's potions)", (r) => r.k === "step" && (r.rule === "farm" || r.rule === "farm-kit")],
    ["buy (the stage's purchase on the exchange)", (r) => r.k === "spend" && r.what === "market" && !!stageAt(Date.parse(r.t))?.buy?.[r.item]],
    ["priorities.market (any purchase on the exchange)", (r) => r.k === "spend" && r.what === "market" && !r.bid],
    ["priorities.on (a hero switched off)", (r) => r.k === "config" && r.on === false],
    ["priorities.minWin (a fight on against the forecast, above the floor)", (r) => r.k === "miss"],
    ["potions (a party's fight drank its stock)", (r) => r.k === "party" && (r.members ?? []).some((m: any) => Object.keys(m.before ?? {}).length > 0)],
    ["bids", (r) => r.k === "market" && r.what === "bid"],
    ["offers", (r) => r.k === "market" && r.what === "offer"],
    ["sell (a merchant's sale)", (r) => r.k === "sale"],
    ["cut (a gem cut)", (r) => r.k === "step" && (r.rule === "cut" || r.as === "cut")],
    ["drop (a code deleted)", (r) => r.k === "delete"],
    ["bank.slots / expansionCap (an expansion bought)", (r) => r.k === "bank" && r.what === "bought"],
    ["priorities.goldDay (the day's ceiling refused)", (r) => r.k === "goldday"],
    ["merchant (a purchase the stage's `merchant` names)", (r) => r.k === "spend" && r.what === "gold" && !!stageAt(Date.parse(r.t))?.merchant?.[r.item]],
    ["the island (an `isle` step)", (r) => r.k === "step" && r.rule === "isle"],
  ];
  const fields = FIELD.map(([name, f]) => {
    const hit = recs.filter(f);
    if (!hit.length) return [name, 0, "never", "—", "—"];
    const t = Date.parse(hit[0].t), w = worldOf(dayOf(t));
    const fl = heroes.filter((h) => w?.roles?.[h]?.role === "fighter").map((h) => `${h} ${levelAt(h, "combat", t)}`).join(", ") || heroes.map((h) => `${h} ${levelAt(h, "combat", t)}`).join(", ");
    return [name, hit.length, new Date(t).toISOString().slice(0, 16).replace("T", " "), fl, hit[0].who ?? "—"];
  });
  // the bank and the opening
  const banks = recs.filter((r) => r.k === "bank" && typeof r.slots === "number");
  const minSlots = Math.min(...banks.map((r) => r.slots), ...[...W.values()].map((w) => w.slots ?? Infinity));
  const minGold = Math.min(...recs.filter((r) => r.k === "bank" && r.gold != null).map((r) => r.gold), ...[...W.values()].map((w) => w.gold ?? Infinity));
  const minGoldAt = [...recs.filter((r) => r.k === "bank" && r.gold === minGold), ...[...W.values()].filter((w) => w.gold === minGold).map((w) => ({ t: new Date(w.t).toISOString() }))][0]?.t ?? "?";
  const bought = recs.filter((r) => r.k === "bank" && r.what === "bought");
  const w0 = [...W.values()].sort((a, b) => a.t - b.t)[0];
  const lowLv = (s: string): string => heroes.map((h) => `${h} ${w0?.lv[h]?.[s] ?? "?"}`).join(", ");
  const tools = recs.filter((r) => r.k === "step" && r.work?.kind === "craft" && types.get(r.work.code) === "weapon/tool");
  const mk = path.join(logs, "market"), mf = existsSync(mk) ? readdirSync(mk).filter((f) => f.endsWith(".jsonl")).sort() : [];
  let firstMarket = "no market read";
  if (mf.length) { const l = readFileSync(path.join(mk, mf[0]), "utf8").split("\n")[0]; try { const m = JSON.parse(l); firstMarket = `${m.n} orders at the first read (${m.t.slice(0, 16)})`; } catch { /* torn */ } }
  const lowRows = [...low].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([k, x]) => [k, x.n, x.first, `${x.cb} (${x.cbWho}, ${x.cbAt})`, x.sk && x.skLv !== Infinity ? `${x.sk} ${x.skLv} (${x.skWho})` : "—"]);
  return ["# What the engine never played", "",
    "`scripts/season/hours.mts` (S10-01), from the journal and the Worlds. The journal starts on " + (recs[0]?.t.slice(0, 16) ?? "?") +
    " with every hero past combat 20: whatever a season's first days ask was never played by this engine.", "",
    "## The lowest levels each was played at", "",
    "A rule of `decide.ts ORDER` (the record's `rule`, else read from its why), a `work.kind`, an `as`, an interrupt class: its records, the first day, " +
    "the lowest combat level of the hero that played it, and the lowest level of the skill its work trains (`—`: none or combat).", "",
    ...table(["what", "records", "first", "lowest combat (who, day)", "lowest skill (who)"], lowRows), "",
    "## The stage's fields: the first record that shows each acting", "",
    ...table(["field", "records", "first", "the fighters' combat then", "who"], fields), "",
    "## The bank and the opening", "",
    `- The bank's fewest slots seen: ${minSlots} (the journal's first boot); the least gold: ${minGold.toLocaleString("en-US")} (${String(minGoldAt).slice(0, 16)}).`,
    `- Expansions bought inside the journal: ${bought.length ? bought.map((r) => `${r.t.slice(0, 10)} ${r.slots?.[0]} → ${r.slots?.[1]} for ${r.price?.toLocaleString("en-US")}`).join("; ") : "none"}. ` +
    "The expansions before the journal (from the game's starting bank to its first count) were never decided by this engine.",
    `- The first World's levels (${w0?.day}): combat ${lowLv("combat")}. Levels 1–20 of combat and of every skill below these: no record.`,
    ...["mining", "woodcutting", "fishing", "weaponcrafting", "gearcrafting", "jewelrycrafting", "cooking", "alchemy"].map((s) => `  - ${s}: ${lowLv(s)}`),
    `- Tools crafted by a step: ${tools.length ? [...new Set(tools.map((r) => r.work.code))].join(", ") : "none"} — the first tools (copper, iron) were made before the journal.`,
    `- The exchange: ${firstMarket}; an empty exchange (day 1) was never read.`,
    "- No record shows: a hero with no tool, no bag and an empty bank; the first offerings' brackets at low levels; the first events at low levels; " +
    "a stage before the fighters' 31 (stage 1 starts at 31 on 11-27); the planner deciding with no stage at all past 11-27.", ""];
}

// ── C: the ledger's turned rules against the hours ────────────────────────────
interface Measure { from: string; to: string; who?: string[]; rule?: string[]; as?: string[]; kind?: string[]; target?: string; why?: string; moved?: string[]; group?: string }
/** A ledger date: a day (its whole UTC day), or a UTC minute "YYYY-MM-DDTHH:MM". */
const utc = (d: string, end: boolean): number => Date.parse(d.length === 10 ? `${d}T${end ? "23:59:59.999" : "00:00:00.000"}Z` : /Z$/.test(d) ? d : `${d}:00Z`);
function costPart(ledger: any, ms: { who: string; a: number; b: number; m: any; rule: string; target: string; as: string; kind: string; why: string; cls: string }[], season: Cell,
  heroes: string[], days: string[]): string[] {
  const rows: [number, unknown[]][] = [];
  let turned = 0, turnedLo = 0, turnedHi = 0;
  /** The metered hours (or one meter group's) of the steps a measure selects, the part of each inside its dates. */
  const measured = (xs: Measure | Measure[]): { h: number; n: number } => {
    let h = 0, n = 0;
    for (const x of [xs].flat()) {
      const a = utc(x.from, false), b = utc(x.to, true);
      const tr = x.target ? new RegExp(x.target) : undefined, wr = x.why ? new RegExp(x.why) : undefined;
      for (const s of ms) {
        if ((x.who && !x.who.includes(s.who)) || (x.rule && !x.rule.includes(s.rule)) || (x.as && !x.as.includes(s.as)) || (x.kind && !x.kind.includes(s.kind))) continue;
        if ((x.moved && !x.moved.includes(s.cls)) || (tr && !tr.test(s.target)) || (wr && !wr.test(s.why))) continue;
        const len = s.b - s.a, ov = len > 0 ? overlap(s.a, s.b, a, b) / len : s.b >= a && s.b <= b ? 1 : 0;
        if (ov <= 0) continue;
        h += ((x.group ? s.m.by?.[x.group] ?? 0 : s.m.s ?? 0) * ov) / 3600; n++;
      }
    }
    return { h, n };
  };
  for (const r of (ledger?.rows ?? []) as any[]) {
    if (!r.cost) continue;
    if (r.cost.measure) {
      const { h, n } = measured(r.cost.measure), m0 = [r.cost.measure].flat()[0];
      const lo = r.cost.lo ? measured(r.cost.lo).h : h * (r.cost.share?.[0] ?? 1), hi = h * (r.cost.share?.[1] ?? 1);
      turned += (lo + hi) / 2; turnedLo += lo; turnedHi += hi;
      rows.push([hi, [r.id, r.rule, `${m0.from} → ${m0.to}${m0.group ? ` (${m0.group})` : ""}`, n, h1(h), lo === hi ? h1(hi) : `${h1(lo)}–${h1(hi)}`, r.cost.note ?? ""]]);
    } else rows.push([-1, [r.id, r.rule, "—", "—", "not measurable from the journal", "—", r.cost.missing ?? r.cost.note ?? ""]]);
  }
  rows.sort((x, y) => y[0] - x[0]);
  const all = season.span;
  const waitOf = (re: RegExp): number => sum(ms.filter((x) => re.test(x.target)).map((x) => (x.m.by?.wait ?? 0) / 3600));
  const raidWait = waitOf(/^raid:/), partyWait = waitOf(/^party:/);
  const ended = (h: string): number => season.ends[h]?.h ?? 0;
  const defects: [string, number, string][] = [
    ["down (no run covers it)", season.down, "the digest's minutes down"],
    ["the game's outages", season.hold, "`hold` records, else the digest's raw-log spans"],
    ["steps ended `empty`, `blocked` or `noslot`", ended("empty") + ended("blocked") + ended("noslot"), `their metered hours; ${season.stalls} stalls, ${season.flaps.spins} spins`],
  ];
  const waits: [string, number, string][] = [
    ["interrupts: merchants", season.int.merchant ?? 0, "a merchant's visit"],
    ["interrupts: events", season.int.event ?? 0, "a spawn's trip, its fights included"],
    ["the raid's windows: a member's wait in a `raid:` step", raidWait, "the window's slack"],
    ["a party's wait in a `party:` step", partyWait, "a member's slack, the leader's gate"],
    ["idle (no step)", season.idle, "no decision: `nostep`, `noslot`'s 10 min, a hero off"],
  ];
  const unknown: [string, number, string][] = [
    ["not metered before a restart", season.lost, "a step's part before a boot, or a step whose end never came: its meter died with the run"],
    ["the meter's other `wait` (outages taken out)", (season.g.wait ?? 0) - raidWait - partyWait, "request latency, retries, the runtime between two actions"],
    ["inside a step, not metered", season.inStep, "the decision's moment"],
    ["the interrupts' offerings, claims, bank", sum(["offering", "claim", "bank", "group"].map((k) => season.int[k] ?? 0)), "the day's offerings (a lasting rule)"],
    ["fights lost (the fight, the rest, the way back)", season.losses.h, `${season.losses.n} lost; inside the steps' metered hours (an outcome, not a defect)`],
  ];
  const dLo = sum(defects.map((x) => x[1])), dHi = dLo + season.lost, wLo = sum(waits.map((x) => x[1])), wHi = wLo + unknown[1][1];
  const t = (xs: [string, number, string][]): unknown[][] => xs.map(([k, v, w]) => [k, h1(v), pc(v, all), w]);
  return ["# What the turned rules cost, against defects and waiting", "",
    "`scripts/season/hours.mts` (S10-01): every ledger row of `rules.json` with a `cost` — its `measure` (the steps of a rule, a target, a why " +
    "between two dates, as the journal records them) summed in metered hero-hours; the part the change made unnecessary between a low bound " +
    "(`lo`, a narrower measure, or a `share`) and the whole; else what record would have made it measurable. A measure never counts a step twice; " +
    "two rows can select the same hours only where their dates and rules overlap (none do here).", "",
    ...table(["row", "rule", "between", "steps", "hero-hours under it", "made unnecessary (bounds)", "how measured / what is missing"], rows.map(([, x]) => x)), "",
    "## The other side", "", "Defects and outages:", "", ...table(["head", "hero-hours", "%", "what"], t(defects)), "",
    "Waiting on the game's calendar and on each other:", "", ...table(["head", "hero-hours", "%", "what"], t(waits)), "",
    "What the records cannot place (the upper bounds below take the first two):", "", ...table(["head", "hero-hours", "%", "what"], t(unknown)), "",
    "## The four numbers", "",
    `- Lost to rules that turned: ${h1(turned)} hero-hours, bounds ${h1(turnedLo)}–${h1(turnedHi)} (${pc(turned, all)}% of all; the measurable rows only).`,
    `- Lost to defects and outages: ${h1(dLo)}, up to ${h1(dHi)} if every hour not metered before a restart was lost (${pc(dLo, all)}–${pc(dHi, all)}%).`,
    `- Lost to waiting: ${h1(wLo)}, up to ${h1(wHi)} with the meter's other wait (${pc(wLo, all)}–${pc(wHi, all)}%).`,
    `- Of all hero-hours: ${h1(all)} (${days.length} days, ${heroes.length} heroes).`, ""];
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  const out = arg("--out") ?? "docs/season10/own", full = arg("--full");
  if (full && !path.relative(process.cwd(), path.resolve(full)).startsWith("..")) throw new Error("--full: a directory outside the repository");
  const files = await hours({ logs: "logs", out, from: arg("--from"), to: arg("--to"), full });
  mkdirSync(out, { recursive: true });
  for (const [f, text] of Object.entries(files)) {
    if (f.startsWith("../")) { if (!full) continue; mkdirSync(full, { recursive: true }); writeFileSync(path.join(full, f.slice(3)), text); continue; }
    writeFileSync(path.join(out, f), text.endsWith("\n") ? text : `${text}\n`);
  }
  console.log(Object.entries(files).map(([f, t]) => `${f} ${t.length} B`).join(", "));
}
