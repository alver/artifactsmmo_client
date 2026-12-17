// node --import tsx scripts/season/decisions.mts [--from <day>] [--to <day>] [--out <dir>]
//
// S10-01 (docs/season10/README.md): the decisions' files read back from git. For each of the archive (d1–d89, as
// docs/rework.md until 11-30), docs/decisions.md, docs/state.md and stage.json, every commit's adds, removals and changes:
// by heading for the markdown (a bullet or a numbered item with its indented lines is one item), by field for stage.json
// (a list's codes added and removed, a number from → to, an `about` text's new sentences); and the stored config's changes
// before task 109 moved Alex's numbers into stage.json (the journal's `config` records). Writes `<out>/history.md`
// (default `docs/season10/own`) and prints the counts by heading and field. With `<out>/rules.json` there, it also maps
// every bullet of today's docs/decisions.md (the working tree's) to a ledger row by the row's `anchor` and prints the count.
// Read-only: `git log` and `git show`; no clock (the same history gives the same bytes).

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const FILES: { file: string; json?: boolean }[] = [
  { file: "docs/archive/rework-2026-11-30.md" }, { file: "docs/decisions.md" }, { file: "docs/state.md" }, { file: "stage.json", json: true },
];

const git = (args: string[]): string => execFileSync("git", args, { encoding: "utf8", maxBuffer: 1 << 28 });
const arg = (name: string): string | undefined => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : undefined; };
const day = (iso: string): string => new Date(iso).toISOString().slice(0, 16).replace("T", " ");
const norm = (s: string): string => s.replace(/\s+/g, " ").trim();
const cut = (s: string, n: number): string => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

interface Commit { hash: string; at: string; subject: string; file: string }
/** The commits of a file, oldest first, with its path at each (followed across a rename). */
function commitsOf(file: string): Commit[] {
  const out = git(["log", "--follow", "--name-only", "--format=%x01%H%x09%cI%x09%s", "--", file]);
  return out.split("\x01").filter(Boolean).map((b) => {
    const [head, ...rest] = b.split("\n");
    const [hash, at, subject] = head.split("\t");
    return { hash, at, subject, file: rest.map((x) => x.trim()).filter(Boolean).pop() ?? file };
  }).reverse();
}
const show = (c: Commit): string => { try { return git(["show", `${c.hash}:${c.file}`]); } catch { return ""; } };

// ── markdown: items by heading ───────────────────────────────────────────────
interface Item { head: string; text: string }
export function itemsOf(md: string): Item[] {
  const items: Item[] = [];
  let head = "(top)", cur: Item | undefined, para = false, fence = false;
  for (const l of md.split("\n")) {
    if (l.startsWith("```")) fence = !fence;
    if (fence) continue;
    // a heading's date ("Now (2026-12-01, 13:25 UTC)") is no other heading
    const h = /^(#{1,3}) (.*)/.exec(l);
    if (h) { head = h[2].replace(/\s*\((\d{4}-)?\d\d-\d\d\b[^)]*\)\s*$/, "").trim(); cur = undefined; continue; }
    if (!l.trim()) { cur = undefined; continue; }
    const marker = /^(- |\d+\. |\| )/.test(l);
    if (marker || !cur || (!/^\s/.test(l) && !para)) { cur = { head, text: l.trim() }; para = !marker; items.push(cur); continue; }
    cur.text += ` ${l.trim()}`;
  }
  return items.map((x) => ({ head: x.head, text: norm(x.text) }));
}

const words = (s: string): string[] => s.split(" ");
const jaccard = (a: string, b: string): number => {
  const A = new Set(words(a)), B = new Set(words(b));
  let n = 0;
  for (const w of A) if (B.has(w)) n++;
  return n / (A.size + B.size - n || 1);
};
/** A word diff of two texts: the changed runs as [-old-]{+new+} with three words of context, "…" between. */
export function wordDiff(a: string, b: string): string {
  const x = words(a), y = words(b), L = Array.from({ length: x.length + 1 }, () => new Array<number>(y.length + 1).fill(0));
  for (let i = x.length - 1; i >= 0; i--) for (let j = y.length - 1; j >= 0; j--) L[i][j] = x[i] === y[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const ops: [string, string][] = [];
  let i = 0, j = 0;
  while (i < x.length || j < y.length) {
    if (i < x.length && j < y.length && x[i] === y[j]) { ops.push(["=", x[i]]); i++; j++; }
    else if (j < y.length && (i >= x.length || L[i][j + 1] >= L[i + 1][j])) ops.push(["+", y[j++]]);
    else ops.push(["-", x[i++]]);
  }
  const keep = ops.map((o, k) => o[0] !== "=" || ops.slice(Math.max(0, k - 3), k + 4).some((p) => p[0] !== "="));
  let s = "", gap = false;
  for (let k = 0; k < ops.length; k++) {
    if (!keep[k]) { gap = true; continue; }
    if (gap && s) s += " …";
    gap = false;
    const [op, w] = ops[k];
    const run = [w];
    while (k + 1 < ops.length && ops[k + 1][0] === op && op !== "=") run.push(ops[++k][1]);
    s += ` ${op === "=" ? run.join(" ") : op === "-" ? `[-${run.join(" ")}-]` : `{+${run.join(" ")}+}`}`;
  }
  return s.trim();
}

interface Change { op: "+" | "-" | "~" | ">"; where: string; text: string }
function mdChanges(a: string, b: string): Change[] {
  const A = itemsOf(a), B = itemsOf(b), out: Change[] = [];
  const key = (x: Item): string => `${x.head}\u0000${x.text}`;
  const count = (xs: Item[]): Map<string, number> => { const m = new Map<string, number>(); for (const x of xs) m.set(key(x), (m.get(key(x)) ?? 0) + 1); return m; };
  const ca = count(A), cb = count(B);
  const gone = A.filter((x) => { const n = cb.get(key(x)) ?? 0; if (n > 0) { cb.set(key(x), n - 1); return false; } return true; });
  const came = B.filter((x) => { const n = ca.get(key(x)) ?? 0; if (n > 0) { ca.set(key(x), n - 1); return false; } return true; });
  const used = new Set<Item>();
  for (const n of came) {
    const moved = gone.find((o) => !used.has(o) && o.text === n.text);
    if (moved) { used.add(moved); out.push({ op: ">", where: `${moved.head} → ${n.head}`, text: cut(n.text, 300) }); continue; }
    let best: Item | undefined, bj = 0.45;
    for (const o of gone) if (!used.has(o) && o.head === n.head) { const j = jaccard(o.text, n.text); if (j > bj) { bj = j; best = o; } }
    if (best) { used.add(best); out.push({ op: "~", where: n.head, text: cut(wordDiff(best.text, n.text), 700) }); continue; }
    out.push({ op: "+", where: n.head, text: cut(n.text, 700) });
  }
  // a removed item was shown whole when it came
  for (const o of gone) if (!used.has(o)) out.push({ op: "-", where: o.head, text: cut(o.text, 160) });
  return out;
}

// ── stage.json: fields ───────────────────────────────────────────────────────
/** A field's path → value: objects walked to their leaves, a list of scalars kept whole, a stage named by its number. */
function flat(v: unknown, at: string, out: Map<string, unknown>): Map<string, unknown> {
  if (Array.isArray(v) && at === "stages") {
    v.forEach((s: any, i) => flat(s, `stages[${/^(\d+)/.exec(String(s?.name ?? ""))?.[1] ?? i + 1}]`, out));
  } else if (v && typeof v === "object" && !Array.isArray(v)) {
    for (const [k, x] of Object.entries(v)) flat(x, at ? `${at}.${k}` : k, out);
  } else out.set(at, v);
  return out;
}
const sentences = (s: string): string[] => s.split(/(?<=\.)\s+(?=[A-Z0-9(`])/).map(norm).filter(Boolean);
function jsonChanges(a: string, b: string): Change[] {
  let A: Map<string, unknown>, B: Map<string, unknown>;
  try { A = flat(a ? JSON.parse(a) : {}, "", new Map()); B = flat(JSON.parse(b), "", new Map()); } catch { return [{ op: "~", where: "(file)", text: "not JSON at this commit" }]; }
  const out: Change[] = [];
  for (const k of [...new Set([...A.keys(), ...B.keys()])].sort()) {
    const x = A.get(k), y = B.get(k);
    if (JSON.stringify(x) === JSON.stringify(y)) continue;
    if (typeof y === "string" && y.length > 200 || typeof x === "string" && x.length > 200) {
      const sa = new Set(sentences(String(x ?? ""))), sb = sentences(String(y ?? ""));
      const added = sb.filter((s) => !sa.has(s)), removed = [...sa].filter((s) => !sb.includes(s)).length;
      out.push({ op: "~", where: k, text: cut(`${removed ? `${removed} sentence(s) removed; ` : ""}${added.length ? `new: ${added.join(" ")}` : "nothing new"}`, 1500) });
    } else if ((Array.isArray(x) || x === undefined) && (Array.isArray(y) || y === undefined) && [...(x as unknown[] ?? []), ...(y as unknown[] ?? [])].every((e) => typeof e !== "object")) {
      const xs = (x as unknown[] | undefined) ?? [], ys = (y as unknown[] | undefined) ?? [];
      const add = ys.filter((e) => !xs.includes(e)), rem = xs.filter((e) => !ys.includes(e));
      const what = [add.length ? `+ ${add.join(", ")}` : "", rem.length ? `− ${rem.join(", ")}` : "", !add.length && !rem.length ? "reordered" : ""].filter(Boolean).join("; ");
      out.push({ op: x === undefined ? "+" : y === undefined ? "-" : "~", where: k, text: cut(what, 900) });
    } else out.push({ op: x === undefined ? "+" : y === undefined ? "-" : "~", where: k, text: cut(`${JSON.stringify(x) ?? "(none)"} → ${JSON.stringify(y) ?? "(none)"}`, 600) });
  }
  return out;
}

// ── the run ──────────────────────────────────────────────────────────────────
export interface Version { file: string; hash: string; at: string; subject: string; changes: Change[] }
export function history(from = "0000", to = "9999"): Version[] {
  const vs: Version[] = [];
  for (const f of FILES) {
    let prev = "";
    for (const c of commitsOf(f.file)) {
      const now = show(c);
      const d = day(c.at).slice(0, 10);
      if (d >= from && d <= to) {
        const changes = f.json ? jsonChanges(prev, now) : mdChanges(prev, now);
        if (changes.length) vs.push({ file: f.file, hash: c.hash.slice(0, 7), at: day(c.at), subject: c.subject, changes });
      }
      prev = now;
    }
  }
  return vs;
}

/** The journal's `config` records (docs/journal.md): a stored config's patch (the page's controls until task 109, a list as
 *  its codes added and removed), a `priorities` key read from stage.json, a hero switched on or off. */
export function configChanges(dir: string, from = "0000", to = "9999"): string[] {
  if (!existsSync(dir)) return [];
  const out: string[] = [], last = new Map<string, unknown>();
  for (const f of readdirSync(dir).filter((x) => /^\d{4}-\d\d-\d\d\.jsonl$/.test(x) && x.slice(0, 10) >= from && x.slice(0, 10) <= to).sort()) {
    for (const l of readFileSync(path.join(dir, f), "utf8").split("\n")) {
      if (!l.includes('"k":"config"')) continue;
      let r: any;
      try { r = JSON.parse(l); } catch { continue; } // a torn last line
      const at = day(r.t);
      if (r.key) out.push(`- ${at} [${r.key}] ${r.from} → ${r.to} (${r.by})`);
      else if (r.who) out.push(`- ${at} [on.${r.who}] ${r.on ? "on" : "off"}`);
      else for (const [k, v] of Object.entries(r.patch ?? {})) {
        const was = last.get(k);
        last.set(k, v);
        if (Array.isArray(v) && (Array.isArray(was) || was === undefined)) {
          const a = (was as unknown[] | undefined) ?? [], add = v.filter((x) => !a.includes(x)), rem = a.filter((x) => !v.includes(x));
          if (add.length || rem.length) out.push(`- ${at} [${k}] ${[add.length ? `+ ${add.join(", ")}` : "", rem.length ? `− ${rem.join(", ")}` : ""].filter(Boolean).join("; ")}`);
        } else if (JSON.stringify(was) !== JSON.stringify(v)) out.push(`- ${at} [${k}] ${JSON.stringify(was) ?? "(default)"} → ${JSON.stringify(v)}`);
      }
    }
  }
  return out;
}

function render(vs: Version[], config: string[]): string {
  const out = ["# The decisions' files read back from git", "",
    "`scripts/season/decisions.mts` (S10-01). A version a commit, UTC; `+` added, `-` removed, `~` changed (a word diff: " +
    "`[-old-]{+new+}`; for stage.json a list's codes `+`/`−` or a value from → to, an `about` text's new sentences), `>` moved " +
    "between headings. The archive is `docs/rework.md` before 11-30.", ""];
  for (const f of FILES) {
    out.push(`## ${f.file}`, "");
    for (const v of vs.filter((x) => x.file === f.file)) {
      out.push(`### ${v.at} · ${v.hash} · ${v.subject}`);
      for (const c of v.changes) out.push(`- ${c.op} [${c.where}] ${c.text.replace(/\n/g, " ")}`);
      out.push("");
    }
  }
  out.push("## The stored config (the journal's `config` records)", "", ...(config.length ? config : ["none"]), "");
  return out.join("\n");
}

/** Today's docs/decisions.md (the working tree's) against the ledger: each bullet mapped to the row whose `anchor` it holds. */
function mapToday(rulesFile: string): void {
  const rows = JSON.parse(readFileSync(rulesFile, "utf8")).rows as { id: string; anchor?: string | string[] }[];
  const bullets = itemsOf(readFileSync("docs/decisions.md", "utf8")).filter((x) => x.text.startsWith("- "));
  const missing: string[] = [];
  let mapped = 0;
  for (const b of bullets) {
    const hit = rows.find((r) => [r.anchor ?? []].flat().some((a) => a && b.text.includes(a)));
    if (hit) mapped++; else missing.push(`  ${cut(b.text, 110)}`);
  }
  console.log(`today's docs/decisions.md: ${mapped} of ${bullets.length} lines mapped to a ledger row`);
  for (const m of missing) console.log(m);
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  const out = arg("--out") ?? "docs/season10/own";
  const vs = history(arg("--from"), arg("--to"));
  mkdirSync(out, { recursive: true });
  const config = configChanges("logs/journal", arg("--from"), arg("--to"));
  writeFileSync(path.join(out, "history.md"), render(vs, config));
  const by = new Map<string, number[]>();
  for (const v of vs) for (const c of v.changes) {
    const k = `${v.file} · ${c.where}`;
    const n = by.get(k) ?? [0, 0, 0, 0];
    n["+-~>".indexOf(c.op)]++;
    by.set(k, n);
  }
  console.log(`${vs.length} versions with changes, ${config.length} config changes → ${path.join(out, "history.md")}`);
  console.log("| file · heading or field | + | - | ~ | > |\n|---|---|---|---|---|");
  for (const [k, n] of [...by].sort()) console.log(`| ${k} | ${n.join(" | ")} |`);
  const rules = path.join(out, "rules.json");
  if (existsSync(rules)) mapToday(rules);
}
