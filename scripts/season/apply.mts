// S10-23: the applier's candidate and its writer (`npm run plan -- apply`, scripts/season/plan.mts; docs/arch/outlook.md). A module of
// its own so check-plan-apply reads it without the CLI. The `until`'s reading is src/'s (stage.ts reached, view.ts untilText).
import { createHash } from "node:crypto";
import { appendFileSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import { reached } from "../../src/plan/planner/stage";
import { untilText } from "../../src/plan/planner/view";
import type { Until, World } from "../../src/plan/planner/types";

/** book.mjs's next-stage.json, the fields read. */
export interface Book { built: string; milestone: string | null; stage?: { fighters: number } & Record<string, unknown> }
export interface Candidate {
  refused?: string;
  text?: string; // undefined: nothing to apply
  taken: string[]; // "<name> (<until as the view words it>)"
  put?: string; replaced?: string; left?: string;
}
type Entry = { name?: unknown; from?: unknown; until?: Until } & Record<string, unknown>;
const FIELDS = ["crafts", "gathering", "pieces", "achievements", "train"];

// ── the text: the spans of a top array's elements, so what is kept keeps its bytes ──
const ws = (t: string, i: number): number => { while (/\s/.test(t[i] ?? "")) i++; return i; };
/** The end of the JSON value at i (text JSON.parse took). */
function end(t: string, i: number): number {
  const c = t[i];
  if (c === '"') { i++; while (t[i] !== '"') i += t[i] === "\\" ? 2 : 1; return i + 1; }
  if (c !== "{" && c !== "[") { while (i < t.length && !/[\s,\]}]/.test(t[i])) i++; return i; }
  i = ws(t, i + 1);
  if (t[i] === (c === "{" ? "}" : "]")) return i + 1;
  for (;;) {
    if (c === "{") i = ws(t, ws(t, end(t, i)) + 1); // the key and its colon
    i = ws(t, end(t, i));
    if (t[i] !== ",") return i + 1;
    i = ws(t, i + 1);
  }
}
/** The top object's array `key`: its brackets and its elements' spans; undefined where it has none. */
function arrayOf(t: string, key: string): { open: number; close: number; els: [number, number][] } | undefined {
  for (let i = ws(t, ws(t, 0) + 1); t[i] !== "}"; ) {
    const ke = end(t, i), k = JSON.parse(t.slice(i, ke)) as string, v = ws(t, ws(t, ke) + 1), ve = end(t, v);
    if (k === key && t[v] === "[") {
      const els: [number, number][] = [];
      let j = ws(t, v + 1);
      while (t[j] !== "]") { const e = end(t, j); els.push([j, e]); j = ws(t, e); if (t[j] === ",") j = ws(t, j + 1); }
      return { open: v, close: j, els };
    }
    i = ws(t, ve);
    if (t[i] === ",") i = ws(t, i + 1);
  }
  return undefined;
}
const flat = (v: unknown): string => (Array.isArray(v) ? `[${v.map(flat).join(", ")}]` : v && typeof v === "object"
  ? (Object.keys(v).length ? `{ ${Object.entries(v).map(([k, x]) => `${JSON.stringify(k)}: ${flat(x)}`).join(", ")} }` : "{}") : JSON.stringify(v));
/** The array rebuilt from `keep` (each an element's index or a new element), in the file's own spacing. */
function rebuilt(t: string, a: NonNullable<ReturnType<typeof arrayOf>>, keep: (number | Record<string, unknown>)[]): string {
  const line = t.slice(t.lastIndexOf("\n", a.open) + 1, a.open), ind = line.match(/^\s*/)![0];
  const [s0, e0] = a.els[0] ?? [], n = a.els.length;
  const pre = n ? t.slice(a.open + 1, s0) : `\n${ind}  `, suf = n ? t.slice(a.els[n - 1][1], a.close) : `\n${ind}`;
  const sep = n > 1 ? t.slice(e0, a.els[1][0]) : pre.includes("\n") ? `,${pre}` : ", ";
  const at = pre.slice(pre.lastIndexOf("\n") + 1); // an element's indent
  const el = (x: number | Record<string, unknown>): string => (typeof x === "number" ? t.slice(...a.els[x])
    : `{\n${Object.entries(x).map(([k, v]) => `${at}  ${JSON.stringify(k)}: ${flat(v)}`).join(",\n")}\n${at}}`);
  return keep.length ? `[${pre}${keep.map(el).join(sep)}${suf}]` : "[]";
}

// ── the candidate ──
/** A stage's milestone: a level until's N (not a skill's). */
export const numOf = (s?: Entry): number | undefined => (s?.until && "level" in s.until && !s.until.skill ? s.until.level : undefined);
const isBook = (s: Entry): boolean => typeof s.from === "string" && s.from.startsWith("book");
// a field's value to compare: an empty map or `pieces` list reads as none (an empty `achievements` list prefers none: kept)
const canon = (f: string, v: unknown): string => JSON.stringify(v == null || (f !== "achievements" && !Object.keys(v).length) ? null : v, (_, x) => (Array.isArray(x) ? [...x].sort() : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1))) : x));
const ok = (s: Entry): boolean => !!s?.until && typeof s.until === "object";

/** The file with what ended taken out and the book's stage put in its place (docs/arch/outlook.md's rules): pure on the file's text,
 *  the book's next-stage.json and the World. */
export function candidateOf(text: string, book: Book, world: World): Candidate {
  const raw = JSON.parse(text) as { v?: unknown; stages?: Entry[]; lines?: Entry[] };
  if (raw?.v !== 2) return { refused: `no "v": 2 (${raw?.v == null ? "season 9's reading" : `v ${JSON.stringify(raw.v)}`}): the applier writes a v2 file only`, taken: [] };
  const stages = Array.isArray(raw.stages) ? raw.stages : [], lines = Array.isArray(raw.lines) ? raw.lines : [];
  const ended = (s: Entry): boolean => ok(s) && reached(s.until!, world);
  const taken = [...stages.map((s) => [s, s.name] as const), ...lines.map((l, i) => [l, typeof l.name === "string" ? l.name : `line ${i + 1}`] as const)]
    .filter(([s]) => ended(s)).map(([s, n]) => `${String(n)} (${untilText(s.until!, world)})`);
  const keep: (number | Record<string, unknown>)[] = stages.flatMap((s, i) => (ended(s) ? [] : [i]));
  const rest = keep.map((i) => stages[i as number]), inForce = rest[0];
  const out: Candidate = { taken };
  const N = book.stage?.fighters;
  if (!book.milestone || N == null) out.left = "no row";
  else if ((numOf(inForce) ?? 0) > N) out.left = `behind: the book's ${book.milestone} under ${String(inForce.name)}`;
  else if (inForce && !isBook(inForce)) out.left = `chat over book: ${String(inForce.name)}`;
  else {
    const { fighters: _, name: __, ...fields } = book.stage!;
    const mine: Record<string, unknown> = { name: `to ${N}`, from: `book ${book.built}`, until: { level: N }, ...Object.fromEntries(FIELDS.filter((f) => f in fields).map((f) => [f, fields[f]])) };
    const h = rest.findIndex((s) => numOf(s) === N);
    if (h >= 0 && !isBook(rest[h])) out.left = `chat over book: ${String(rest[h].name)}`;
    else if (h >= 0 && FIELDS.every((f) => canon(f, rest[h][f]) === canon(f, mine[f]))) out.left = `the same: ${String(rest[h].name)}`;
    else if (h >= 0) { out.replaced = String(rest[h].name); keep[h] = mine; }
    else { const at = rest.findIndex((s) => (numOf(s) ?? 0) > N); keep.splice(at < 0 ? keep.length : at, 0, mine); out.put = `${String(mine.name)}${at < 0 ? "" : ` before ${String(rest[at].name)}`}`; }
  }
  if (!taken.length && !out.put && !out.replaced) return out;
  // the edits from the end back, so the spans before stay true
  let t = text;
  const L = arrayOf(text, "lines"), S = arrayOf(text, "stages");
  const edits = [...(L && lines.some(ended) ? [[L, lines.flatMap((l, i) => (ended(l) ? [] : [i]))] as const] : []),
    ...(S && (stages.some(ended) || out.put || out.replaced) ? [[S, keep] as const] : [])]
    .sort((x, y) => y[0].open - x[0].open);
  for (const [a, k] of edits) t = t.slice(0, a.open) + rebuilt(text, a, k) + t.slice(a.close + 1);
  return { ...out, text: t.replace(/\r\n/g, "\n") };
}

// ── the writer ──
export interface Gate { code: number; print: string } // the gate's exit (0 accepted, 1 refused, 2 an error) and its print
export interface Run { file: string; snapshot: string; book: Book; cand: Candidate; out: string; write: boolean; log?: string; gate: (candidate: string) => Promise<Gate> }
const sha = (s: string | Buffer): string => createHash("sha256").update(s).digest("hex");

/** Plays the candidate through the gate (none when only what ended changes), writes the file when it is accepted and `write` is given (a
 *  temp file, then a rename), and logs a JSON line. The exit: 0 nothing to apply or accepted, 1 refused, 2 the gate's error. */
export async function commit(r: Run): Promise<{ code: number; line: string }> {
  const before = readFileSync(r.file), c = r.cand;
  let verdict: string, code = 0;
  if (c.text == null) verdict = `nothing to apply${c.left ? `: ${c.left}` : ""}`;
  else {
    mkdirSync(r.out, { recursive: true });
    const cand = path.join(r.out, "stage.json");
    writeFileSync(cand, c.text);
    if (!c.put && !c.replaced) verdict = "only what ended: no play";
    else {
      const gate = await r.gate(cand);
      writeFileSync(path.join(r.out, "gate.txt"), gate.print);
      const last = gate.print.trim().split("\n").pop() ?? "";
      code = gate.code > 1 ? 2 : gate.code;
      verdict = code < 2 ? last : `the gate failed (exit ${gate.code}): ${last}`;
    }
  }
  const written = c.text != null && code === 0 && r.write;
  if (written) { writeFileSync(`${r.file}.apply-tmp`, c.text!); renameSync(`${r.file}.apply-tmp`, r.file); }
  const rec = { t: new Date().toISOString(), file: r.file, snapshot: r.snapshot, built: r.book.built, milestone: r.book.milestone, taken: c.taken,
    ...(c.put ? { put: c.put } : {}), ...(c.replaced ? { replaced: c.replaced } : {}), ...(c.left ? { left: c.left } : {}), verdict, written,
    sha256: [sha(before), sha(written ? c.text! : before)] };
  if (r.log) { mkdirSync(path.dirname(r.log), { recursive: true }); appendFileSync(r.log, `${JSON.stringify(rec)}\n`); }
  return { code, line: verdict };
}
