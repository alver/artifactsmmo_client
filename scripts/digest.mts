// npm run digest -- [--day <YYYY-MM-DD>] [--rebuild] [--dir <logs>] [--out <dir>]
//
// Task 058: the digest (docs/digest.md) — a UTC day of the journal in one small markdown file for the planning chat,
// `<out>/<day>.md` (≤ 12,000 characters), and the days in a row, `<out>/days.md` (≤ 10,000), from a row a day kept in
// `<out>/days.json`; `<out>/needs.json` keeps since when each stage piece is asked; `<out>/runs.jsonl` a line a run.
// Reads `<dir>/journal`, `<dir>/status.json`, `<dir>/world`, `<dir>/raw` (the runs' last lines, and the outage holds of a day
// whose journal has no `hold` record), `stage.json` and `public/data/atlas.json`. Writes only under `<out>`, each file through a `.tmp`
// and a rename. No request, no `.env`, nothing of the engine: the service may be down. S10-03: the meters read through
// journal-read's withTicks (a re-attached step's last tick before the restart added); a meter's hours classed by journal-read's
// classifier (S10-01's: level, objective, need, none), the `stage` records of every day read for the stage in force.

import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { GROUPS, classifier, dayOf, journalFiles, liteOf, normTarget, pairEnds, readJournal, stageRecords, sumMeters, withTicks } from "./journal-read.mts";
import type { Rec } from "./journal-read.mts";
import { goldLine, goldOfDay } from "../src/lib/goldday.ts";

export const BUDGET_DAY = 12_000;
export const BUDGET_DAYS = 10_000;
const DAY = 864e5;
const NOW_WAITS = "nothing: it can be made now";
const SKILLS = ["combat", "mining", "woodcutting", "fishing", "weaponcrafting", "gearcrafting", "jewelrycrafting", "cooking", "alchemy"];
const CRAFTS = ["weaponcrafting", "gearcrafting", "jewelrycrafting"];

/** The why's lead-in of each rule of `decide.ts ORDER` (decide.ts writes `fighter, <lead>: …` and `worker, <lead>: …`);
 *  the first that matches names the step's rule, none is "other" (a why written before task 028 has no role). */
export const LEADS: [RegExp, string][] = [
  [/^fighter, (at the cap: )?the (party|raid)/, "party"], [/^fighter, (at the cap: )?first:/, "first"], [/^(fighter|worker), (at the cap: )?the market:/, "market"],
  // task 079 (C): a fighter at the cap (decide.ts ORDER.cap)
  [/^(fighter|worker), at the cap: the kit's kill:/, "kit"], [/^(fighter|worker), at the cap: a listed objective's kill:/, "objective"],
  [/^(fighter|worker), at the cap: a training's kill:/, "train-kill"], [/^(fighter|worker), at the cap: a kill one gate ahead:/, "ahead"], [/^(fighter|worker), at the cap: a training's kill ahead:/, "train-ahead"], [/^fighter, at the cap: the gate's gather:/, "gate-gather"], [/^fighter, at the cap: its task:/, "task"],
  [/^fighter, at its wall/, "wall"], [/^fighter, forging:/, "forging"], [/^fighter, a need's kill:/, "need-kill"],
  [/^fighter, a training's kill:/, "train-kill"], [/^(fighter|worker), a batch from the bank:/, "train"],
  [/^fighter: the XP pick:/, "xp-pick"], [/^fighter, (at the level cap|no fight admitted):/, "free"],
  [/^worker, the stock first:/, "cook"], [/^worker, \w+ \d+ → \d+ for /, "gate"], [/^worker, a tool:/, "tool"],
  [/^worker, (a piece first|the fighters' (food|raw)|a bag:|the day's offerings:)/, "fed"],
  [/^worker, a need \(consumables\):/, "need-cons"], [/^worker, a need:/, "need"], [/^worker, done within/, "short"],
  [/^worker, (craft|the kitchen) to \d+:/, "craft-ahead"], [/^worker: fallback/, "fallback"], [/^worker: /, "today"],
];
export const ruleOf = (why = ""): string => LEADS.find(([re]) => re.test(why))?.[1] ?? "other";
/** Task 065 (C): a step's rule — the record's (`step.rule`, the status's `step.rule`), else read from its why. */
const ruleIn = (s: Record<string, any>): string => (typeof s.rule === "string" ? s.rule : ruleOf(String(s.why ?? "")));

export interface Opts { dir: string; out: string; now: number; day?: string; rebuild?: boolean; stage?: string; data?: string }

// ── formatting ───────────────────────────────────────────────────────────────
const hm = (t: number | string): string => new Date(t).toISOString().slice(11, 16);
const dhm = (t: number | string): string => new Date(t).toISOString().slice(5, 16).replace("T", " ");
const k = (n: number): string => (Math.abs(n) >= 1e6 ? `${(n / 1e6).toFixed(2)}M` : Math.abs(n) >= 1e3 ? `${(n / 1e3).toFixed(1)}k` : String(Math.round(n)));
const g = (n: number): string => Math.round(n).toLocaleString("en-US");
const h1 = (s: number): string => (s / 3600).toFixed(1);
const pc = (x: number, all: number): string => (all > 0 ? String(Math.round((100 * x) / all)) : "0");
const cell = (s: unknown): string => String(s ?? "").replace(/\|/g, "\\|").replace(/\n/g, " ");
const row = (cells: unknown[]): string => `| ${cells.map(cell).join(" | ")} |`;
const cut = (s: string, n: number): string => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
const sum = (xs: number[]): number => xs.reduce((a, b) => a + b, 0);

/** A part of a file: a fixed text, or a table whose last rows are dropped to fit the budget ("… and N more"). */
type Part = string | { head: string[]; rows: string[]; keep: number };
const render = (parts: Part[]): string => parts.map((p) => typeof p === "string" ? p
  : !p.rows.length ? "none" : [...p.head, ...p.rows.slice(0, p.keep), ...(p.rows.length > p.keep ? [`… and ${p.rows.length - p.keep} more`] : [])].join("\n")).join("\n") + "\n";
const table = (head: string[], rows: string[], keep = rows.length): Part => ({ head: [row(head), `|${head.map(() => "---").join("|")}|`], rows, keep: Math.min(keep, rows.length) });
/** Drop the last kept row of the largest table until the text fits; a text that still does not fit fails the run. */
function fit(parts: Part[], budget: number, what: string): string {
  for (let text = render(parts); ; text = render(parts)) {
    if ([...text].length <= budget) return text;
    const t = parts.filter((p): p is Exclude<Part, string> => typeof p !== "string" && p.keep > 0)
      .sort((a, b) => sum(b.rows.slice(0, b.keep).map((r) => r.length)) - sum(a.rows.slice(0, a.keep).map((r) => r.length)))[0];
    if (!t) throw new Error(`${what}: ${[...text].length} characters with every table's rows dropped, over ${budget}`);
    t.keep--;
  }
}

// ── reading ──────────────────────────────────────────────────────────────────
const readJson = (file: string): any => {
  if (!existsSync(file)) return undefined;
  for (let i = 0; i < 2; i++) try { return JSON.parse(readFileSync(file, "utf8")); } catch { /* the service is writing it: once more */ }
  return undefined;
};
function writeAtomic(file: string, text: string): number {
  writeFileSync(`${file}.tmp`, text);
  renameSync(`${file}.tmp`, file);
  return Buffer.byteLength(text);
}

/** The raw log of a day: each run's first and last line, the outage holds (`queue.ts runLoop`'s "network trouble" line)
 *  and the answers that hold one (≥ 500 below the game's own codes, or no answer); task 119: the client's retries — the
 *  transport's ("network"), a bad answer's by its status, an older client's page that was no JSON ("not JSON") — and when. */
interface Raw { runs: Map<string, [number, number]>; holds: number[]; status: Map<string, number>; retries: Map<string, number>; retried: number[] }
function rawOf(dir: string, day: string): Raw {
  const raw: Raw = { runs: new Map(), holds: [], status: new Map(), retries: new Map(), retried: [] };
  const d = path.join(dir, "raw", day);
  if (!existsSync(d)) return raw;
  for (const f of readdirSync(d).filter((x) => x.endsWith(".log")).sort()) for (const l of readFileSync(path.join(d, f), "utf8").split("\n")) {
    const t = Date.parse(l.slice(0, 24));
    if (!Number.isFinite(t) || l[25] !== "[") continue;
    const run = l.slice(26, l.indexOf("]", 26)), r = raw.runs.get(run);
    if (!r) raw.runs.set(run, [t, t]); else r[1] = t;
    if (l.includes("queue: network trouble — retrying")) raw.holds.push(t);
    // shortcut: 500–549 is "an outage" (the game's own codes ≥ 500 start at 550, queue.ts GAME_CODES); 578–599 not counted
    const c = / -> (\d{3}) /.exec(l)?.[1] ?? (l.includes("network error — retry") ? "0" : undefined);
    if (c && (c === "0" || (+c >= 500 && +c < 550))) raw.status.set(c, (raw.status.get(c) ?? 0) + 1);
    // shortcut: "is not valid JSON" anywhere is an older client's bad answer (12-18's "Bad Gateway"); the client of 119 retries it
    const rt = l.includes("network error — retry") ? "network" : / bad answer (\d{3}): .* — retry /.exec(l)?.[1] ?? (l.includes("is not valid JSON") ? "not JSON" : undefined);
    if (rt) { raw.retries.set(rt, (raw.retries.get(rt) ?? 0) + 1); raw.retried.push(t); }
  }
  return raw;
}

// ── the data of a run ────────────────────────────────────────────────────────
interface Snap { t: string; w: any }
interface Ctx {
  o: Opts; now: number; begin: number; recs: Rec[]; endOf: Map<Rec, Rec>; stepOf: Map<Rec, Rec>; status?: any; fresh: boolean;
  cum: number[]; worlds: Map<string, Snap | undefined>; raws: Map<string, Raw>; classOf?: ReturnType<typeof classifier>["classOf"];
}
const world = (c: Ctx, day: string): Snap | undefined => {
  if (!c.worlds.has(day)) { const j = readJson(path.join(c.o.dir, "world", `${day}.json`)); c.worlds.set(day, j?.world ? { t: j.t, w: j.world } : undefined); }
  return c.worlds.get(day);
};
const raw = (c: Ctx, day: string): Raw => { if (!c.raws.has(day)) c.raws.set(day, rawOf(c.o.dir, day)); return c.raws.get(day)!; };
const nextDay = (day: string, n = 1): string => dayOf(Date.parse(day) + n * DAY);
/** The latest World at or before `day`. */
const lastWorld = (c: Ctx, day: string): Snap | undefined => { for (let i = 0; i < 60; i++) { const w = world(c, nextDay(day, -i)); if (w) return w; } return undefined; };

/** A character's total XP in a skill (the level's floor plus the XP into it: atlas `xpNeeded`). */
const total = (c: Ctx, lv: number, xp: number): number => (c.cum[lv] ?? Infinity) + xp;
const totalsOf = (c: Ctx, ch: any): Record<string, number> =>
  Object.fromEntries(SKILLS.map((s) => [s, s === "combat" ? total(c, ch.level, ch.xp) : total(c, ch[`${s}_level`], ch[`${s}_xp`])]));
const levelsOf = (ch: any): Record<string, number> => Object.fromEntries(SKILLS.map((s) => [s, s === "combat" ? ch.level : ch[`${s}_level`]]));
const levelAt = (c: Ctx, tot: number): number => { let L = 1; while (c.cum[L + 1] != null && c.cum[L + 1] <= tot) L++; return L; };

/** When a meter's record began: an end its step's decision (else its wall before it), an interrupt's end its seconds before. */
const startOf = (c: Ctx, r: Rec): number => r.k === "end" ? Date.parse(c.stepOf.get(r)?.t ?? "") || Date.parse(r.t) - (r.wall ?? 0) * 1000 : Date.parse(r.t) - (r.s ?? 0) * 1000;

interface Day {
  day: string; d0: number; d1: number; start: number; end: number; today: boolean; whole: boolean;
  recs: Rec[]; of: (k: string) => Rec[]; meters: Rec[]; steps: Rec[]; heroes: string[]; roles: Record<string, any>;
  w0?: Snap; w1?: Snap;
}
function dayData(c: Ctx, day: string): Day {
  const d0 = Date.parse(day), d1 = d0 + DAY, today = dayOf(c.now) === day, end = Math.min(d1, c.now);
  const recs = c.recs.filter((r) => { const t = Date.parse(r.t); return t >= d0 && t < d1; });
  const meters = c.recs.filter((r) => (r.k === "end" || r.k === "int-end") && r.m && ((t) => t >= d0 && t < d1)(startOf(c, r)));
  const steps = recs.filter((r) => r.k === "step");
  const open = steps.some((s) => !c.endOf.has(s));
  const w0 = world(c, day), w1 = today ? undefined : world(c, nextDay(day)), wl = w0 ?? lastWorld(c, day);
  const heroes = (wl?.w.characters ?? []).map((x: any) => x.name as string);
  for (const r of recs) if (typeof r.who === "string" && !heroes.includes(r.who)) heroes.push(r.who);
  return {
    day, d0, d1, start: Math.max(d0, c.begin), end, today, whole: !today && c.now >= d1 && (!open || c.now >= d1 + 6 * 3_600_000), recs,
    of: (k) => recs.filter((r) => r.k === k), meters, steps, heroes, roles: wl?.w.config?.roles ?? {}, w0, w1,
  };
}

/** The runs inside a day: each run's first and last sign of life (its journal records, its raw lines; the status's run is up
 *  to now while the status is fresh), clipped to the day; down is the day's time no run covers. */
function service(c: Ctx, D: Day): { runs: { run: string; commit: string; from: number; to: number }[]; down: number; restarts: number } {
  const span = new Map<string, [number, number]>();
  const see = (run: string, a: number, b: number): void => { const s = span.get(run); if (!s) span.set(run, [a, b]); else { s[0] = Math.min(s[0], a); s[1] = Math.max(s[1], b); } };
  for (const r of c.recs) { const t = Date.parse(r.t); if (t >= D.d0 - DAY && t < D.d1 + DAY) see(r.run, t, t); }
  for (const dd of [nextDay(D.day, -1), D.day]) for (const [run, [a, b]] of raw(c, dd).runs) see(run, a, b);
  if (c.status?.run && D.today) see(c.status.run, Date.parse(c.status.up ?? c.status.t), c.fresh ? c.now : Date.parse(c.status.t));
  const runs = [...span].map(([run, [a, b]]) => ({ run, a, b })).filter((x) => x.b >= D.d0 && x.a < D.end).sort((x, y) => x.a - y.a);
  let up = 0, upTo = D.start;
  for (const x of runs) { const a = Math.max(x.a, upTo, D.start), b = Math.min(x.b, D.end); if (b > a) up += b - a; upTo = Math.max(upTo, b); }
  const commit = (run: string): string => (c.recs.find((r) => r.k === "boot" && r.run === run)?.commit ?? (c.status?.run === run ? c.status.commit : undefined) ?? "?").slice(0, 7);
  return { runs: runs.map((x) => ({ run: x.run, commit: commit(x.run), from: Math.max(x.a, D.d0), to: Math.min(x.b, D.end) })), down: Math.max(0, D.end - D.start - up) / 60000, restarts: D.of("boot").length };
}

/** The game's outages: the journal's `hold` records (task 065), else the raw log's holds; a gap of more than 3 minutes between
 *  two holds ends one. */
function outages(c: Ctx, D: Day): { spans: [number, number][]; status: Map<string, number>; from: string } {
  const hs = D.of("hold").map((h) => ({ a: Date.parse(h.from), b: Date.parse(h.to), st: String(h.status ?? "0") })).filter((h) => h.a <= h.b).sort((x, y) => x.a - y.a);
  if (hs.length) {
    const spans: [number, number][] = [], status = new Map<string, number>();
    for (const h of hs) {
      const s = spans[spans.length - 1];
      if (s && h.a - s[1] <= 3 * 60000) s[1] = Math.max(s[1], h.b); else spans.push([h.a, h.b]);
      status.set(h.st, (status.get(h.st) ?? 0) + 1);
    }
    return { spans, status, from: "the journal's holds" };
  }
  const r = raw(c, D.day), spans: [number, number][] = [];
  for (const t of r.holds) { const s = spans[spans.length - 1]; if (s && t - s[1] <= 3 * 60000) s[1] = t; else spans.push([t, t]); }
  return { spans: spans.map(([a, b]) => [a, b + 60000]), status: r.status, from: "the raw log's holds" };
}

/** Levels and XP totals at the day's start (its World) and end (the next day's World; today, the start plus the meter's XP
 *  since the World, held inside the status's level). */
function xpOf(c: Ctx, D: Day, who: string): { lv0?: Record<string, number>; lv1?: Record<string, number>; x0?: Record<string, number>; x1?: Record<string, number> } {
  const ch0 = D.w0?.w.characters.find((x: any) => x.name === who), ch1 = D.w1?.w.characters.find((x: any) => x.name === who);
  if (!ch0) return {};
  const x0 = totalsOf(c, ch0), lv0 = levelsOf(ch0);
  if (ch1) return { lv0, x0, lv1: levelsOf(ch1), x1: totalsOf(c, ch1) };
  const t0 = Date.parse(D.w0!.t), st = D.today ? c.status?.chars?.[who] : undefined;
  const gained = sumMeters(c.recs.filter((r) => r.who === who && (r.k === "end" || r.k === "int-end") && Date.parse(r.t) > t0 && Date.parse(r.t) < D.d1)).xp;
  const x1: Record<string, number> = {}, lv1: Record<string, number> = {};
  for (const s of SKILLS) {
    let x = x0[s] + (gained[s] ?? 0);
    const lv = st ? (s === "combat" ? st.lv : st.skills?.[s]) : undefined;
    if (lv != null) x = Math.min(Math.max(x, c.cum[lv]), (c.cum[lv + 1] ?? Infinity) - 1);
    x1[s] = x;
    lv1[s] = lv ?? Math.max(lv0[s], ...D.recs.filter((r) => r.k === "level" && r.who === who && r.skill === s).map((r) => r.lv as number), levelAt(c, x));
  }
  return { lv0, x0, lv1, x1 };
}

const pointsOf = (w?: Snap): number | undefined => w && sum(w.w.achievements.filter((a: any) => a.completed_at).map((a: any) => a.points));
const bankOf = (w?: Snap): { used: number; slots: number; free: number; next: number } | undefined =>
  w?.w.bankSlots ? { used: w.w.bank.length, slots: w.w.bankSlots, free: w.w.bankSlots - w.w.bank.length, next: w.w.nextExpansion } : undefined;

/** A row of days.json: what days.md shows of a day. */
export interface DayRow {
  day: string; whole: boolean; h: number; down: number; rst: number; won: number; lost: number; pts?: number; gold?: number; free?: number;
  blocks: number; wait: number; xph: Record<string, number>; x0: Record<string, Record<string, number>>; x1: Record<string, Record<string, number>>;
  lv: Record<string, Record<string, number>>; /** S10-03 (H.3): the fleet's metered hours that moved nothing asked. */ none?: number;
}
function rowOf(c: Ctx, D: Day): DayRow {
  const m = sumMeters(D.meters), sv = service(c, D);
  const r: DayRow = { day: D.day, whole: D.whole, h: m.s / 3600, down: sv.down, rst: sv.restarts, won: m.won, lost: m.lost, blocks: D.of("block").length,
    wait: m.s ? m.by.wait / m.s : 0, xph: {}, x0: {}, x1: {}, lv: {}, ...fleetEnd(c, D), none: sum(D.heroes.map((w) => nothingAsked(c, D, w).h)) };
  for (const who of D.heroes) {
    const x = xpOf(c, D, who), hm = sumMeters(D.meters.filter((q) => q.who === who));
    const fh = (hm.by.fight + hm.by.rest + hm.by.eat) / 3600;
    if (fh > 0) r.xph[who] = (hm.xp.combat ?? 0) / fh;
    if (x.x0) r.x0[who] = x.x0;
    if (x.x1) r.x1[who] = x.x1;
    if (x.lv1) r.lv[who] = x.lv1;
  }
  return r;
}
function fleetEnd(c: Ctx, D: Day): { pts?: number; gold?: number; free?: number } {
  const lastBank = D.of("bank").filter((b) => b.free != null).pop(), st = D.today ? c.status : undefined;
  return {
    pts: pointsOf(D.w1) ?? st?.points ?? D.of("ach").filter((a) => a.total != null).pop()?.total ?? pointsOf(D.w0),
    gold: D.w1?.w.bankGold ?? st?.bank?.gold ?? D.of("bank").filter((b) => b.gold != null).pop()?.gold ?? D.w0?.w.bankGold,
    free: bankOf(D.w1)?.free ?? st?.bank?.free ?? lastBank?.free,
  };
}

// ── S10-03 (H.2): the hours that moved nothing asked ─────────────────────────
/** A hero's metered hours of the day (its meters' records, by the day each began) that moved nothing asked, and the heads by
 *  rule · target (the step's, normTarget), the largest first. */
function nothingAsked(c: Ctx, D: Day, who: string): { h: number; heads: [string, number][] } {
  const heads = new Map<string, number>();
  for (const r of D.meters.filter((x) => x.who === who)) {
    const s = r.k === "end" ? c.stepOf.get(r) : undefined, t = startOf(c, r), h = (r.m.s ?? 0) / 3600;
    const rule = r.k === "int-end" ? `int:${r.cls}` : s ? ruleIn(s) : "(no step)", target = r.k === "int-end" ? `int:${r.cls}` : String(s?.target ?? String(r.key).replace(/@.*/, ""));
    // an offering moves an asked level by its XP only; the other interrupts serve a need or wait on the game (scripts/season/hours.mts)
    const cls = r.k === "int-end" ? (r.cls === "offering" ? c.classOf!("int:offering", target, "", r.m.xp ?? {}, who, t) : "need") : c.classOf!(rule, target, String(s?.why ?? ""), r.m.xp ?? {}, who, t, String(s?.as ?? "?"));
    if (cls !== "none" || h <= 0) continue;
    const k = r.k === "int-end" ? `int:${r.cls} · ${r.cls}` : `${rule} · ${normTarget(target)}`;
    heads.set(k, (heads.get(k) ?? 0) + h);
  }
  return { h: sum([...heads.values()]), heads: [...heads].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)) };
}
/** The mark's threshold: hours a hero's UTC day (today: so far) moved nothing asked. */
export const NOTHING_ASKED_H = 3;

// ── the day's file ───────────────────────────────────────────────────────────
function dayFile(c: Ctx, D: Day, needs: NeedsView): string {
  const parts: Part[] = [];
  const sv = service(c, D), st = c.status;
  // 1. the head
  if (D.today && !c.fresh) parts.push(st ? `**DOWN since ${hm(st.t)}** (the status is ${Math.round((c.now - Date.parse(st.t)) / 60000)} min old)` : "**DOWN**: no status");
  parts.push(`# ${D.day} — ${D.today ? `so far, to ${hm(D.end)}` : D.whole ? "the whole day" : "not whole yet: steps begun in it are running"}`);
  const first = D.recs[0]?.t, last = D.recs[D.recs.length - 1]?.t;
  parts.push(`written ${new Date(c.now).toISOString().slice(5, 19).replace("T", " ")} UTC · ${D.recs.length} records${first ? `, ${hm(first)} → ${hm(last!)}` : ""}`);
  const hangs = D.of("hang"); // task 126: a hung run the supervisor killed, from its last beat to the kill
  parts.push(`service: ${sv.runs.length} run(s), ${sv.restarts} restart(s), ${Math.round(sv.down)} min down${hangs.length ? `, ${hangs.length} hung (${hangs.map((r) => `${r.beat ? hm(r.beat) : "its start"} → ${hm(r.killed)}${r.who ? ` in ${r.who}'s decision` : ""}`).join(", ")})` : ""}${D.start > D.d0 ? ` (the journal begins at ${hm(D.start)})` : ""}`);
  parts.push(table(["run", "commit", "from", "to"], sv.runs.map((x) => row([x.run, x.commit, hm(x.from), D.today && x.to >= c.now - 1000 ? "now" : hm(x.to)]))));
  const ou = outages(c, D), held = sum(ou.spans.map(([a, b]) => b - a)) / 60000, rr = raw(c, D.day);
  const retried = [...rr.retries].map(([k, n]) => (k === "network" ? `${n} network` : `${n} bad answer${n > 1 ? "s" : ""} (${k})`)).join(", ");
  parts.push(`game outages (${ou.from}): ${ou.spans.length ? `${ou.spans.length}, ${Math.round(held)} min held — ${ou.spans.map(([a, b]) => `${hm(a)}–${hm(b)}`).join(", ")}; answers ${[...ou.status].map(([s, n]) => `${s === "0" ? "none" : s} ×${n}`).join(", ")}` : "none"}${retried ? ` · the client's retries: ${retried}, ${hm(Math.min(...rr.retried))}–${hm(Math.max(...rr.retried))}` : ""} · pauses ${D.of("pause").length} · server errors ${D.of("server").length}`);

  // 2. the fleet
  parts.push("", "## The fleet");
  const fe = fleetEnd(c, D), p0 = pointsOf(D.w0), gold0 = D.w0?.w.bankGold;
  const achs = D.of("ach").filter((a) => a.code);
  parts.push(`points ${p0 ?? "?"} → ${fe.pts ?? "?"}${achs.length ? `: ${achs.map((a) => `${a.code} +${a.pts}`).join(", ")}` : ""}`);
  const at = (r: Rec): number => Date.parse(r.t);
  const bags = D.of("bag").filter((b) => b.gold);
  const fightGin = sum(D.meters.filter((r) => (r.m.won || r.m.lost) && r.cls !== "merchant").map((r) => (r.m.gin ?? 0)
    - sum(bags.filter((b) => b.who === r.who && at(b) >= startOf(c, r) && at(b) <= at(r)).map((b) => b.gold)))); // a bag opened in a fight step's deposit
  const spend = (w: string): number => sum(D.of("spend").filter((s) => s.what === w).map((s) => s.q ?? 0));
  const ins: [string, number][] = [["fights", fightGin], ["merchants' purchases", sum(D.of("sale").map((s) => s.gold ?? 0))], ["bags", sum(bags.map((b) => b.gold))], ["achievements", sum(D.of("ach").map((a) => a.gold ?? 0))]];
  const outs: [string, number][] = [["the exchange", spend("market")], ["merchants", spend("gold")], ["bank expansions", spend("expansion")], ["fares", spend("fare")]];
  const io = (xs: [string, number][]): string => xs.filter(([, n]) => n).map(([s, n]) => `${s} ${g(n)}`).join(", ") || "0";
  const net = sum(ins.map(([, n]) => n)) - sum(outs.map(([, n]) => n));
  parts.push(`gold in the bank ${gold0 != null ? g(gold0) : "?"} → ${fe.gold != null ? g(fe.gold) : "?"}; in: ${io(ins)}; out: ${io(outs)}`);
  // task 096 (A): the day's gold against its ceiling (the status's today, else the day's World's config), the raid's apart
  // S10-22: a v2 budget's `day` written (the status's `all` today, else the day's World's top budget) — one sum against it
  const wb = (D.w1 ?? D.w0)?.w, all = D.today && st?.gold?.day ? !!st.gold.day.all : wb?.budget?.day != null;
  parts.push(goldLine((D.today ? st?.gold?.day?.cap : undefined) ?? (all ? wb?.budget?.day : undefined) ?? D.w1?.w.config?.goldDay ?? D.w0?.w.config?.goldDay ?? 0, goldOfDay(D.recs), all));
  if (gold0 != null && fe.gold != null) parts.push(`not split by the records (tasks, the characters' purses, meters lost at a restart): ${g(fe.gold - gold0 - net)}`);
  const bk = D.today && st?.bank ? { used: st.bank.codes, slots: st.bank.slots, free: st.bank.free, next: st.bank.next } : bankOf(D.w1) ?? D.of("bank").filter((b) => b.free != null).pop();
  parts.push(bk ? `bank: ${bk.used} codes of ${bk.slots} slots, ${bk.free} free; the next expansion ${g(bk.next)}` : "bank: ?");
  const stages = c.recs.filter((r) => r.k === "stage" && "name" in r && Date.parse(r.t) < D.end); // S10-03, S10-22: the stage in force's records alone carry `name`
  const before = stages.filter((r) => Date.parse(r.t) < D.d0).pop()?.name, inDay = D.of("stage").filter((r) => "name" in r).map((r) => r.name as string);
  const changes = inDay.filter((n, i) => n !== (i ? inDay[i - 1] : before ?? n));
  // S10-22: a v2 file's status past the last stage, or a last record with name null, is no stage — not the one before it
  const pv = D.today ? st?.stage?.plan : undefined, lastName = inDay.length ? inDay[inDay.length - 1] : before;
  const now = pv ? st.stage.name ?? null : (D.today ? st?.stage?.name : undefined) ?? lastName;
  const until = (pv ? pv.stage?.until ?? pv.none : undefined) ?? stages[stages.length - 1]?.until;
  parts.push(`stage: ${now ?? (stages.length ? "none" : "none recorded")}${until ? ` (until ${until})` : ""}${changes.length ? ` (changed today: ${[before ?? "?", ...changes].map((n) => n ?? "none").join(" → ")})` : ""}`);
  // S10-22: a v2 file's lines that ended, and the hours each slot and craft stood set aside in the day — an aside lasts until its
  // `narrowed` record of the same run, else that run's last record (the status's run: now); ⚑ once it has stood 24 h, from its first
  // record with no `narrowed` since (a restart's base records a standing row again)
  const lastOf = new Map<string, number>(), since = new Map<Rec, number>(), open = new Map<string, number>();
  for (const r of c.recs) {
    lastOf.set(r.run, Math.max(lastOf.get(r.run) ?? 0, Date.parse(r.t)));
    if (r.k === "stage" && "aside" in r) { if (!open.has(r.aside)) open.set(r.aside, Date.parse(r.t)); since.set(r, open.get(r.aside)!); }
    else if (r.k === "stage" && "narrowed" in r) open.delete(r.narrowed);
  }
  const stood = new Map<string, { h: number; long: boolean }>();
  for (const a of c.recs.filter((r) => r.k === "stage" && "aside" in r && Date.parse(r.t) < D.end)) {
    const t = Date.parse(a.t), n = c.recs.find((r) => r.k === "stage" && r.narrowed === a.aside && r.run === a.run && Date.parse(r.t) >= t);
    const e = n ? Date.parse(n.t) : D.today && c.fresh && c.status?.run === a.run ? c.now : lastOf.get(a.run) ?? t, from = Math.max(t, D.d0), to = Math.min(e, D.end);
    if (to <= from) continue;
    const x = stood.get(a.aside) ?? { h: 0, long: false };
    stood.set(a.aside, { h: x.h + (to - from) / 3_600_000, long: x.long || to - (since.get(a) ?? t) >= DAY });
  }
  const ended = D.of("stage").filter((r) => "line" in r && r.ended);
  if (ended.length) parts.push(`lines ended: ${ended.map((r) => `${r.line} at ${hm(r.t)} (${r.until}${r.from ? `; from: ${r.from}` : ""})`).join("; ")}`);
  if (stood.size) parts.push(`set aside, the engine's own: ${[...stood].map(([key, x]) => `${x.long ? "⚑ " : ""}${key} ${x.h.toFixed(1)} h`).join(", ")}`);

  // 3. each hero
  parts.push("", "## Each hero");
  const hours = (D.end - D.start) / 3_600_000;
  for (const who of D.heroes) {
    const role = D.roles[who] ?? {}, lanes: string[] = [...(role.craft ?? []), ...(role.gather ?? [])];
    const x = xpOf(c, D, who), ms = D.meters.filter((r) => r.who === who), m = sumMeters(ms);
    parts.push("", `### ${who} — ${role.role ?? "no role"}${lanes.length ? ` (${lanes.join(", ")})` : ""}`);
    const lv = (s: string): string => x.lv0 ? (x.lv1 && x.lv1[s] !== x.lv0[s] ? `${s} ${x.lv0[s]} → ${x.lv1[s]}` : `${s} ${x.lv0[s]}`) : `${s} ?`;
    parts.push(`levels: ${["combat", ...lanes].map(lv).join(" · ")}`);
    const fh = (m.by.fight + m.by.rest + m.by.eat) / 3600;
    // task 065 (C): the offerings' part of a skill's XP, apart (their interrupts' meters)
    const offXp = (s: string): number => sum(ms.filter((r) => r.k === "int-end" && r.cls === "offering").map((r) => r.m.xp?.[s] ?? 0));
    const xps = Object.entries(m.xp).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).map(([s, v]) => `${s} ${k(v)}${offXp(s) > 0 ? `, of it offerings ${k(offXp(s))}` : ""}${((): string => {
      if (role.role === "fighter" && s === "combat") return ` (${fh ? k(v / fh) : "—"}/h of fight+rest+eat ${fh.toFixed(1)} h; ${k(v / hours)}/h of ${hours.toFixed(1)} h)`;
      if (role.role === "fighter" || !lanes.includes(s)) return "";
      const own = sum(ms.filter((r) => r.m.xp?.[s] > 0).map((r) => r.m.s)) / 3600;
      return ` (${own >= 0.1 ? `${k(v / own)}/h of its ${own.toFixed(1)} h; ` : ""}${k(v / hours)}/h of ${hours.toFixed(1)} h)`;
    })()}`);
    parts.push(`XP: ${xps.join(" · ") || "none"}`);
    parts.push(`metered ${h1(m.s)} h of ${hours.toFixed(1)}: ${GROUPS.filter((q) => m.by[q] >= 0.005 * m.s && m.s).map((q) => `${q} ${pc(m.by[q], m.s)}`).join(" · ") || "—"} (%)`);
    const na = nothingAsked(c, D, who); // S10-03 (H.2)
    const big = na.heads.filter(([, x]) => x >= 0.05).slice(0, 3);
    parts.push(`moved nothing asked: ${na.h.toFixed(1)} h${big.length ? ` — ${big.map(([k, x]) => `${k} ${x.toFixed(1)}`).join(", ")}` : ""}${na.h >= NOTHING_ASKED_H ? " ⚑ nothing asked" : ""}`);
    const byRule = new Map<string, { n: number; s: number; done: number; of: number }>();
    for (const r of [...D.steps.filter((s) => s.who === who), ...D.meters.filter((e) => e.who === who && e.k === "end" && !c.stepOf.has(e))]) {
      const s = r.k === "step" ? r : undefined, e = s ? c.endOf.get(s) : r;
      const key = `${s ? ruleIn(s) : "other"}|${s?.target ?? String(r.key).split("@")[0]}`;
      const a = byRule.get(key) ?? { n: 0, s: 0, done: 0, of: 0 };
      a.n++; a.s += e?.ran ?? 0; a.done += e?.units ?? 0; a.of += s?.units ?? e?.of ?? 0;
      byRule.set(key, a);
    }
    parts.push(table(["rule", "target", "steps", "h run", "units"], [...byRule].sort((a, b) => b[1].s - a[1].s)
      .map(([key, a]) => row([...key.split("|"), a.n, h1(a.s), `${a.done}/${a.of}`])), 6));
    const cur = D.today ? st?.chars?.[who] : undefined, last = D.steps.filter((s) => s.who === who).pop();
    if (cur?.step) parts.push(`on: ${String(cur.head ?? "").replace(/^\[[^\]]*\] /, "")}${cur.note ? ` — ${cur.note}` : ""} (${cur.step.key}, ${ruleIn(cur.step)}, ${h1(cur.step.ran ?? 0)} h run)`);
    else if (last) parts.push(`the last step begun: ${last.text ?? last.work?.kind ?? ""} (${last.key}, ${ruleIn(last)}${c.endOf.get(last) ? `, ${c.endOf.get(last)!.how}` : ", running"})`);
  }

  // 4. fights
  parts.push("", "## Fights");
  const fights = new Map<string, { f: number; w: number; l: number; pf: number; pn: number; sec: number; sw: number; ran: number; xp: number }>();
  for (const s of D.steps.filter((x) => x.work?.kind === "kill")) {
    const e = c.endOf.get(s);
    if (!e?.m) continue;
    const key = `${s.who}|${s.work.monster}`, a = fights.get(key) ?? { f: 0, w: 0, l: 0, pf: 0, pn: 0, sec: 0, sw: 0, ran: 0, xp: 0 };
    const won = e.fight?.wins ?? e.m.won ?? 0, lost = e.fight?.losses ?? e.m.lost ?? 0;
    a.f += won + lost; a.w += won; a.l += lost; a.ran += e.ran ?? 0; a.xp += e.m.xp?.combat ?? 0;
    if (e.fight?.p != null) { a.pf += e.fight.p * (won + lost); a.pn += won + lost; }
    if (e.fight?.sec != null && won) { a.sec += e.fight.sec * won; a.sw += won; }
    fights.set(key, a);
  }
  parts.push(table(["who", "monster", "fights", "won", "lost", "win: forecast → won", "s a win: forecast → run", "XP a fight", "XP/h", "mark"],
    [...fights].filter(([, a]) => a.f).sort((a, b) => b[1].f - a[1].f).map(([key, a]) => {
      const fc = a.pn ? a.pf / a.pn : undefined, wr = a.w / a.f;
      // task 065 (C): "no XP" on a fighter's fights only — a worker's hunt for a drop is 0 XP by design
      const mark = [!a.xp && D.roles[key.split("|")[0]]?.role === "fighter" && "no XP", fc != null && a.f >= 20 && wr < fc - 0.1 && "under forecast"].filter(Boolean).join(", ");
      return row([...key.split("|"), a.f, a.w, a.l, `${fc != null ? pc(fc, 1) : "—"} → ${pc(wr, 1)}%`, `${a.sw ? Math.round(a.sec / a.sw) : "—"} → ${a.w ? Math.round(a.ran / a.w) : "—"}`,
        Math.round(a.xp / a.f), a.ran ? k(a.xp / (a.ran / 3600)) : "—", mark ? `⚑ ${mark}` : ""]);
    })));
  // task 139 (B): a raid window of the day — its fights, the seconds its fights waited past the slowest member's cooldown (the first: past
  // the opening) and the fights a loop with no wait fits
  for (const w of D.of("raid").filter((r) => r.what === "window")) parts.push(`the raid: ${w.code} ${hm(w.start)} — ${w.won} of ${w.fights} fights won${w.parties ? ` (${w.parties} parties)` : ""}${w.waited != null ? `; ${Math.round(w.waited)} s waited between fights${w.fit ? `, a loop with no wait fits ${w.fit}` : ""}` : ""}`);

  // 5. trouble
  parts.push("", "## Trouble");
  const ends = D.meters.filter((r) => r.k === "end"), how = new Map<string, number>();
  for (const e of ends) how.set(e.how, (how.get(e.how) ?? 0) + 1);
  parts.push(`steps' ends: ${[...how].sort((a, b) => b[1] - a[1]).map(([h, n]) => `${h} ${n}`).join(" · ") || "none"}`);
  const kinds: [string, Rec[], (r: Rec) => [string, string, string]][] = [
    ["block", D.of("block"), (r) => [r.who, r.target, r.why]],
    ["flap", D.of("flap"), (r) => [r.who, r.target ?? (r.targets != null ? `the ceiling (${r.targets} held)` : r.spin ? "spinning" : "the ceiling"), `${r.n} starts in 10 min`]],
    ["stall", ends.filter((e) => /^stalled/.test(e.why ?? "")), (r) => [r.who, String(r.key).split("@")[0], r.why]],
    ["nostep", D.of("nostep"), (r) => [r.who, "", r.why]],
    ["defect", D.of("defect"), (r) => [r.who, r.target ?? "", r.what]], // task 120: a target whose scoring threw, the decision, its notes
    ["hang", D.of("hang"), (r) => [r.who ?? "", r.top ?? r.look ?? "", `no beat since ${r.beat ? hm(r.beat) : "its start"}, killed ${hm(r.killed)}${r.stack ? ` (${r.stack})` : ""}`]], // task 126: the supervisor killed a hung run
    ["wedge", D.of("wedge"), (r) => ["", (r.who ?? []).map((w: Rec) => w.who).join(", "), (r.who ?? []).map((w: Rec) => `${w.who} since ${String(w.since).slice(11, 16)}${w.last ? `: ${w.last}` : ""}`).join("; ")]], // task 120 (C)
    ["stopped", D.of("stopped"), (r) => [r.who, "", r.head]],
    ["slow", D.of("slow"), (r) => ["", r.key, `mean ${r.mean} s against ${r.est} s`]],
    ["pause", D.of("pause"), (r) => [r.who, r.item, r.err]],
    ["server", D.of("server"), (r) => ["", r.what, cut(String(r.err ?? ""), 120)]],
    ["removed", D.of("int-end").filter((r) => r.how === "removed"), (r) => [r.who, `${r.cls} ${r.what}`, r.why]],
    ["spin", D.of("spin"), (r) => [r.who, String(r.key ?? "").replace(/^pl:/, ""), `${(r.actions ?? []).join(" / ")} ×${r.n} with no unit`]], // S10-03 (G)
  ];
  const trows: string[] = [];
  for (const [kind, rs, line] of kinds) {
    const top = new Map<string, { n: number; l: [string, string, string] }>();
    for (const r of rs) { const l = line(r), key = l.join("|").replace(/\d+/g, "#"); const a = top.get(key) ?? { n: 0, l }; a.n++; a.l = l; top.set(key, a); }
    [...top.values()].sort((a, b) => b.n - a.n).slice(0, 5).forEach((a, i) => trows.push(row([i ? "" : `${kind} ${rs.length}`, a.l[0], a.l[1], cut(String(a.l[2] ?? ""), 140), a.n])));
  }
  const none = kinds.filter(([, rs]) => !rs.length).map(([kd]) => kd);
  if (none.length) parts.push(`none: ${none.join(", ")}`);
  if (trows.length) parts.push(table(["kind, count", "who", "target", "why (the latest)", "×"], trows));

  // 6. asked longest
  parts.push("", "## Asked longest", ...needsPart(c, needs));

  // 7. the market
  parts.push("", "## The market");
  const buys = D.of("spend").filter((s) => s.what === "market" && !s.bid); // task 089: a bid's fill is in the bids' table
  const forOf = (key?: string): string => { const s = D.steps.find((x) => `pl:${x.key}` === key) ?? c.recs.find((x) => x.k === "step" && `pl:${x.key}` === key); return s?.parent ?? (s?.for ? `for ${s.for}` : key ?? ""); };
  parts.push(table(["code", "units", "price", "for"], buys.map((b) => row([b.item, b.units, b.price, forOf(b.for)]))));
  const purse = D.today ? st?.market?.budget?.day : D.w0?.w.config?.market?.day;
  const nb = D.of("market").filter((r) => r.what === "not bought");
  parts.push(`gold on the exchange: ${g(sum(buys.map((b) => b.q ?? 0)))} of the day's purse ${purse != null ? g(purse) : "?"}${nb.length ? `; not bought ${nb.length}: ${nb.map((r) => `${r.code} (${r.why})`).join(", ")}` : ""}`);
  // S10-03 (C): the purchases a cap or a reserve held back — `held` records by their holder
  const hd = D.of("held"), hby = new Map<string, number>();
  for (const r of hd) hby.set(String(r.by), (hby.get(String(r.by)) ?? 0) + 1);
  parts.push(`held by a cap or a reserve: ${hd.length || "none"}${hd.length ? ` — ${[...hby].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map(([b, n]) => `${b} ${n}`).join(", ")} — ${[...new Map(hd.map((r) => [r.code, r])).values()].slice(0, 5).map((r) => `${r.code} ${g(r.gold ?? 0)}`).join(", ")}` : ""}`);
  const wanted = [...D.of("market").filter((r) => r.what === "wanted"), ...(D.today ? st?.market?.wanted ?? [] : [])];
  const wmap = new Map(wanted.map((w: any) => [w.code, w]));
  // task 089 (A.8): the bids — placed, filled, taken back, not placed (the day's records), what stands now (the status) and the gold it locks
  const bm = D.of("market").filter((r) => ["bid", "filled", "cancelled", "not placed"].includes(r.what));
  const standing: any[] = D.today ? st?.market?.bids ?? [] : [];
  if (bm.length || standing.length) {
    parts.push("bids:");
    parts.push(table(["what", "code", "units", "price", "gold", "why"], bm.map((r) => row([r.what, r.code, r.units, r.price, r.gold != null ? g(r.gold) : "", r.why ?? r.status ?? ""]))));
    if (standing.length) parts.push(`standing: ${standing.map((b) => `${b.code} ×${b.units} at ${b.price}`).join(", ")} — ${g(sum(standing.map((b) => b.gold)))} locked`);
  }
  // task 100: the offers — placed, sold into buy orders, sold, not offered (the day's records), ours standing now (the status)
  const om = D.of("market").filter((r) => ["offer", "filled into", "sold", "not offered"].includes(r.what)), offered: any[] = D.today ? st?.market?.offers ?? [] : [];
  if (om.length || offered.length) parts.push(`offers: ${om.map((r) => `${r.what} ${r.code} ×${r.units}${r.price ? ` at ${r.price}` : ""}${r.status ? ` (${r.status})` : ""}`).join(", ") || "none today"} — ${g(sum(om.filter((r) => r.what === "sold" || r.what === "filled into").map((r) => r.gold ?? 0)))} gold in${offered.length ? `; standing: ${offered.map((o) => `${o.code} ×${o.units} at ${o.price}`).join(", ")}` : ""}`);
  parts.push("most wanted (failed only the purse):");
  parts.push(table(["code", "units", "ask", "gold", "saves h", "for"], [...wmap.values()].sort((a: any, b: any) => (b.saves ?? 0) - (a.saves ?? 0))
    .map((w: any) => row([w.code, w.units, w.ask, g(w.gold ?? 0), w.saves != null ? Number(w.saves).toFixed(1) : "", w.for])), 5));
  return fit(parts, BUDGET_DAY, `${D.day}.md`);
}

// ── C. asked longest ─────────────────────────────────────────────────────────
interface Need { code: string; who: string[]; first: string; last: string; waits: string; now: number; kind?: string }
interface NeedsFile { first: string; at?: string; from?: string; needs: Record<string, Need> }
interface NeedsView { file: NeedsFile; seen: boolean }
/** needs.json updated from a fresh status: a need is a listed piece with someone in `asked` (its code; for whom: `asked`), or
 *  (task 065) a tool or a bag the road asks (the status's `stage.asks`: for whom, `for`). */
function updateNeeds(c: Ctx, file: NeedsFile | undefined): NeedsView {
  const f: NeedsFile = file ?? { first: new Date(c.now).toISOString(), needs: {} };
  const pieces = c.status?.stage?.pieces;
  if (!c.fresh || !Array.isArray(pieces)) return { file: f, seen: false };
  if (f.at === c.status.t) return { file: f, seen: true }; // the same status read again is not another run's sight
  const now = new Date(c.now).toISOString(), next: Record<string, Need> = {};
  const asks = (Array.isArray(c.status.stage.asks) ? c.status.stage.asks : []).map((a: any) => ({ ...a, asked: a.for }));
  for (const p of [...pieces, ...asks].filter((x: any) => x.asked?.length)) {
    const o = f.needs[p.code];
    next[p.code] = { code: p.code, who: p.asked, first: o?.first ?? now, last: now, waits: p.waits ?? "", now: p.waits === NOW_WAITS ? (o?.now ?? 0) + 1 : 0, ...(p.kind ? { kind: p.kind } : {}) };
  }
  return { file: { first: f.first, at: c.status.t, from: c.status.stage.needsFrom, needs: next }, seen: true };
}
function needsPart(c: Ctx, v: NeedsView): Part[] {
  const f = v.file, list = Object.values(f.needs).sort((a, b) => (a.first < b.first ? -1 : a.first > b.first ? 1 : a.code < b.code ? -1 : 1));
  const head = `${v.seen ? "the status of" : "**the status is missing or stale: the last list seen**, the status of"} ${f.at ? dhm(f.at) : "?"} (the road's needs of ${f.from ? dhm(f.from) : "?"}); the digest has watched since ${dhm(f.first)}; the stage's pieces, and the tools and bags the road asks.`;
  const steps = c.recs.filter((r) => r.k === "step");
  const rows = list.map((n) => {
    const from = Date.parse(n.first), age = (c.now - from) / DAY, names = (s: Rec): boolean => `${s.target} ${s.parent ?? ""}`.split(/[:@ ]/).includes(n.code) && (!s.for || n.who.includes(s.for));
    const ws = steps.filter((s) => Date.parse(s.t) >= from && names(s)), lastS = ws[ws.length - 1];
    const mark = [age >= 2 && !ws.some((s) => c.now - Date.parse(s.t) <= 2 * DAY) && "no step in 48 h", n.now >= 2 && "made now, twice"].filter(Boolean).join(", ");
    return row([n.kind ? `${n.code} (${n.kind})` : n.code, n.who.join(", "), `${n.first === f.first ? "≥ " : ""}${age.toFixed(1)}`, cut(n.waits, 170), ws.length, h1(sum(ws.map((s) => c.endOf.get(s)?.ran ?? 0))), lastS ? dhm(lastS.t) : "—", mark ? `⚑ ${mark}` : ""]);
  });
  return [head, table(["need", "for", "asked (d)", "waits for", "steps", "h run", "the last step", "mark"], rows, 15)];
}

// ── B. the days ──────────────────────────────────────────────────────────────
function daysFile(c: Ctx, rows: DayRow[]): string {
  const parts: Part[] = [`# The days — written ${dhm(c.now)} UTC`, "", "## The pace"];
  const st = c.status?.stage, today = rows[rows.length - 1], whole = rows.filter((r) => r.whole).slice(-3);
  const w = lastWorld(c, dayOf(c.now)), roles = w?.w.config?.roles ?? {};
  const deadline = w?.w.config?.deadline ? Date.parse(w.w.config.deadline) : undefined;
  const nowXp = (who: string, s: string): number | undefined => today?.x1[who]?.[s];
  const perDay = (who: string, s: string): number | undefined => {
    const xs = whole.filter((r) => r.x0[who]?.[s] != null && r.x1[who]?.[s] != null).map((r) => r.x1[who][s] - r.x0[who][s]);
    return xs.length ? sum(xs) / xs.length : undefined;
  };
  let stage = st as { name: string; fighters: number; heroes: { name: string; level: number }[]; skills: { skill: string; holder: string; level: number; to: number }[] } | undefined;
  if (!stage) { // no status: the stage in force from stage.json (stage.ts stageOf: the first some fighter has not reached), the holders by role
    const file = readJson(c.o.stage ?? "stage.json"), fighters = Object.keys(roles).filter((n) => roles[n].role === "fighter");
    const lvl = (n: string, s: string): number => today?.lv[n]?.[s] ?? 0;
    const s0 = file?.stages?.find((s: any) => fighters.some((f) => lvl(f, "combat") < s.fighters)) ?? file?.stages?.[file.stages.length - 1];
    if (s0) stage = { name: s0.name, fighters: s0.fighters, heroes: fighters.map((n) => ({ name: n, level: lvl(n, "combat") })),
      skills: Object.entries({ ...s0.crafts, ...s0.gathering }).map(([skill, to]) => { const holder = Object.keys(roles).find((n) => [...(roles[n].craft ?? []), ...(roles[n].gather ?? [])].includes(skill)) ?? "?"; return { skill, holder, level: lvl(holder, skill), to: to as number }; }) };
  }
  parts.push(`${stage ? `stage ${stage.name}` : "no stage"}${!c.fresh ? " (the status is missing or stale)" : ""} · ${deadline ? `deadline ${dayOf(deadline)}: ${((deadline - c.now) / DAY).toFixed(1)} d left` : "no deadline known"} · XP a day: the mean of the last ${whole.length} whole day(s)`);
  const pace = (left: number | undefined, per: number | undefined): [string, string] => left == null ? ["?", "?"] : left <= 0 ? ["reached", ""] : !per ? ["∞", ""] : [(left / per).toFixed(1), dhm(c.now + (left / per) * DAY).slice(0, 5)];
  if (stage) {
    parts.push(table(["fighter", "level", "to", "XP left", "XP a day", "days", "lands"], stage.heroes.map((f) => {
      const left = nowXp(f.name, "combat") != null ? c.cum[stage!.fighters] - nowXp(f.name, "combat")! : undefined, per = perDay(f.name, "combat");
      return row([f.name, f.level, stage!.fighters, left != null ? k(Math.max(0, left)) : "?", per != null ? k(per) : "?", ...pace(left, per)]);
    })));
    parts.push(table(["skill", "holder", "level", "to", "XP a day", "days"], stage.skills.map((s) => {
      const x = nowXp(s.holder, s.skill), left = x != null ? c.cum[s.to] - x : undefined, per = perDay(s.holder, s.skill);
      return row([s.skill, s.holder, s.level, s.to, per != null ? k(per) : "?", pace(left, per)[0]]);
    })));
  }
  parts.push("", "## A row a day");
  const fighters = stage?.heroes.map((f) => f.name) ?? Object.keys(roles).filter((n) => roles[n].role === "fighter");
  const crafts = (stage?.skills ?? []).filter((s) => CRAFTS.includes(s.skill)).map((s) => [s.skill, s.holder]);
  parts.push(`newest first; h: metered hero-hours of 120 · none: of them, moved nothing asked · down: minutes · rst: restarts · a fighter: level, combat XP gained, XP an hour of fight+rest+eat · ${crafts.map(([s, h]) => `${s.slice(0, 2)}: ${s} (${h})`).join(" · ")} · won/lost: fights · gold: the bank's · free: bank slots · blk: blocks · wait: the meter's wait, %`);
  const fcell = (r: DayRow, n: string): string => `${r.lv[n]?.combat ?? "?"} ${r.x0[n] && r.x1[n] ? `+${k(r.x1[n].combat - r.x0[n].combat)}` : "?"} ${r.xph[n] != null ? `${k(r.xph[n])}/h` : ""}`.trim();
  const line = (label: string, r: DayRow): string => row([label, Math.round(r.h), r.none != null ? r.none.toFixed(1) : "—", Math.round(r.down), r.rst, ...fighters.map((n) => fcell(r, n)), ...crafts.map(([s, h]) => r.lv[h]?.[s] ?? "?"),
    `${r.won}/${r.lost}`, r.pts ?? "?", r.gold != null ? k(r.gold) : "?", r.free ?? "?", r.blocks, Math.round(100 * r.wait)]);
  const recent = rows.slice(-15), older = rows.slice(0, -15), weeks = new Map<string, DayRow[]>();
  for (const r of older) { const d = new Date(r.day), wk = dayOf(d.getTime() - ((d.getUTCDay() + 6) % 7) * DAY); weeks.set(wk, [...(weeks.get(wk) ?? []), r]); }
  const mean = (rs: DayRow[]): DayRow => {
    const avg = (f: (r: DayRow) => number): number => sum(rs.map(f)) / rs.length, last = rs[rs.length - 1];
    const x0: DayRow["x0"] = {}, x1: DayRow["x1"] = {};
    for (const n of fighters) if (rs[0].x0[n] && last.x1[n]) { x0[n] = { combat: 0 }; x1[n] = { combat: (last.x1[n].combat - rs[0].x0[n].combat) / rs.length }; }
    return { ...last, h: avg((r) => r.h), none: rs.every((r) => r.none != null) ? avg((r) => r.none!) : undefined, down: avg((r) => r.down), rst: avg((r) => r.rst), won: Math.round(avg((r) => r.won)), lost: Math.round(avg((r) => r.lost)), blocks: Math.round(avg((r) => r.blocks)), wait: avg((r) => r.wait),
      xph: Object.fromEntries(fighters.map((n) => [n, avg((r) => r.xph[n] ?? 0)])), x0, x1 };
  };
  parts.push(table(["day", "h", "none", "down", "rst", ...fighters, ...crafts.map(([s]) => s.slice(0, 2)), "won/lost", "pts", "gold", "free", "blk", "wait"],
    [...recent.reverse().map((r) => line(r.whole ? r.day.slice(5) : `${r.day.slice(5)} ${dayOf(c.now) === r.day ? "so far" : "(open)"}`, r)),
      ...[...weeks].reverse().map(([wk, rs]) => line(`wk ${wk.slice(5)} (${rs.length} d, means)`, mean(rs)))]));
  return fit(parts, BUDGET_DAYS, "days.md");
}

// ── the run ──────────────────────────────────────────────────────────────────
/** One run: today's file, a past day's while it is not whole (and every day with no row yet), days.md, the two .json. */
export function digest(o: Opts): Record<string, number> {
  const now = o.now, out = o.out, written: Record<string, number> = {};
  mkdirSync(out, { recursive: true });
  const jdir = path.join(o.dir, "journal");
  const all = existsSync(jdir) ? journalFiles(jdir, "0000-00-00", "9999-99-99").map((f) => f.slice(0, 10)) : [];
  const today = dayOf(now), yesterday = nextDay(today, -1);
  const daysPath = path.join(out, "days.json"), needsPath = path.join(out, "needs.json");
  const kept: Record<string, DayRow> = o.rebuild ? {} : readJson(daysPath)?.rows ?? {};
  const oldNeeds = readJson(needsPath) as NeedsFile | undefined;
  // the days to compute: today, yesterday until whole, a day asked for, every day of the journal with no whole row
  const want = new Set([today, ...(o.day ? [o.day] : []), ...[yesterday, ...all].filter((d) => d < today && !kept[d]?.whole)]);
  const oldest = [...want, ...Object.values(oldNeeds?.needs ?? {}).map((n) => n.first.slice(0, 10))].sort()[0];
  const { recs: read } = existsSync(jdir) ? readJournal(jdir, journalFiles(jdir, nextDay(oldest, -1), nextDay(today, 1)), -Infinity, Infinity) : { recs: [] };
  const recs = withTicks(read); // S10-03 (H.4): a re-attached step's meter is its last tick before the restart and its partial end
  const { endOf } = pairEnds(recs);
  const atlas = readJson(path.join(o.data ?? "public/data", "atlas.json"));
  const cum = [0, 0];
  for (let L = 1; L < (atlas?.xpNeeded?.length ?? 0); L++) cum[L + 1] = cum[L] + atlas.xpNeeded[L];
  const status = readJson(path.join(o.dir, "status.json"));
  const first = all.length ? Date.parse(JSON.parse(readFileSync(path.join(jdir, `${all[0]}.jsonl`), "utf8").split("\n", 1)[0]).t) : -Infinity;
  const c: Ctx = { o, now, begin: first, recs, endOf, stepOf: new Map([...endOf].map(([s, e]) => [e, s])), status, fresh: !!status && now - Date.parse(status.t) <= 120_000, cum, worlds: new Map(), raws: new Map() };
  // S10-03 (H.1): the classification — the stage in force from every day's `stage` records, the World in force a day, the next day's lists
  const stageNow = readJson(o.stage ?? "stage.json")?.stages as any[] | undefined;
  c.classOf = classifier([...(existsSync(jdir) ? stageRecords(jdir).filter((r) => Date.parse(r.t) < Date.parse(recs[0]?.t ?? "9999")) : []), ...recs], (d) => { const w = lastWorld(c, d); return w && liteOf(w.w); },
    (d) => world(c, nextDay(d))?.w.stages ?? (d === today ? stageNow : undefined)).classOf;
  const needs = updateNeeds(c, oldNeeds);
  for (const day of [...want].sort()) {
    if (day > today || (!all.includes(day) && day !== today)) continue;
    const D = dayData(c, day), file = path.join(out, `${day}.md`);
    kept[day] = rowOf(c, D);
    if (day === today || day === o.day || o.rebuild || !existsSync(file) || day === yesterday) written[`${day}.md`] = writeAtomic(file, dayFile(c, D, needs));
  }
  const rows = Object.values(kept).sort((a, b) => (a.day < b.day ? -1 : 1));
  written["days.md"] = writeAtomic(path.join(out, "days.md"), daysFile(c, rows));
  written["days.json"] = writeAtomic(daysPath, JSON.stringify({ rows: kept }));
  written["needs.json"] = writeAtomic(needsPath, JSON.stringify(needs.file, null, 1));
  return written;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const arg = (name: string): string | undefined => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : undefined; };
  const dir = arg("dir") ?? "logs", out = arg("out") ?? path.join(dir, "digest"), t0 = Date.now();
  const day = arg("day");
  if (day && !/^\d{4}-\d\d-\d\d$/.test(day)) { console.error("--day: a UTC day, YYYY-MM-DD"); process.exit(1); }
  let files: Record<string, number> = {}, error: string | undefined;
  try {
    files = digest({ dir, out, now: t0, day, rebuild: process.argv.includes("--rebuild") });
  } catch (e) {
    error = (e as Error).stack?.split("\n").slice(0, 4).join(" | ") ?? String(e);
  }
  const sec = (Date.now() - t0) / 1000;
  try { mkdirSync(out, { recursive: true }); appendFileSync(path.join(out, "runs.jsonl"), JSON.stringify({ start: new Date(t0).toISOString(), sec, files, ...(error ? { error } : {}) }) + "\n"); } catch { /* the line is lost, the exit code says it */ }
  console.log(error ? `digest failed after ${sec.toFixed(1)} s: ${error}` : `digest: ${Object.entries(files).map(([f, n]) => `${f} ${n} B`).join(", ")} in ${sec.toFixed(1)} s`);
  process.exit(error ? 1 : 0);
}
