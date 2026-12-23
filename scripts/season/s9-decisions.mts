// node --import tsx scripts/season/s9-decisions.mts [--core <name>] [--out <file>] [--compare <file>]
//
// S10-07 (docs/season10/design.md parts 7, 8 and 11): season 9's decisions, to prove a shared change leaves them as they were
// and to time them. For every scripts/fixtures/world-*.json (its World under this tree's DEFAULTS, as check-onepage reads one)
// and each of its characters, one row: rank(name, world).step's key, rule, units and why, and the milliseconds the call took
// (a throw is a row too: its message; a fixture of several Worlds, `worlds`, gives rows "<file>#<i>"). Then the median, p90
// and max milliseconds a decision, by World and overall; overall also split into the first decision on each World (it fills
// that World's caches) and the rest. A run takes about 8 minutes.
// - `--out <file>`: the same text written to a file (outside the repository is best: a scratch worktree's run is the base).
// - `--compare <file>`: an earlier output read back; the count of identical rows, then every row that differs (a row present
//   on one side only differs too). Times are never a difference; they are only measured. Exits 1 when a row differs.
// - S10-08: `--core <name>` (road.ts CORES; s9 by default) decides instead of `rank`; for a core other than s9 each row also gives the
//   step's `serves` and its work's kind, and a table counts the rows by the root's kind (`lvl`, `ach`, `none:<cause>`) and the work's.
// Imports src/ as scripts/outlook.mts does: no request, no storage, nothing written but `--out`.

import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { heavy } from "../work/heavy.mjs";

(globalThis as { localStorage?: unknown }).localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 };
(globalThis as { fetch: unknown }).fetch = () => Promise.reject(new Error("s9-decisions makes no request"));

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const arg = (name: string): string | undefined => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : undefined; };
await heavy("s9-decisions.mts"); // W-01: one heavy run at a time

const { setDataReader } = await import("../../src/catalog/load");
const { loadCatalog } = await import("../../src/catalog");
const { coreOf, CORES } = await import("../../src/plan/planner/road");
const { DEFAULTS } = await import("../../src/plan/planner/config");
type World = import("../../src/plan/planner/types").World;
const CORE = arg("core") ?? "s9", core = coreOf(CORE);
if (!core) { console.error(`--core: one of ${Object.keys(CORES).join(", ")}`); process.exit(1); }
setDataReader(async (name) => JSON.parse(readFileSync(path.join(ROOT, `public/data/${name}.json`), "utf8")));
await loadCatalog();

interface Row { w: string; who: string; key?: string; rule?: string; units?: number; why?: string; serves?: string; kind?: string; error?: string; ms: number }
const DIR = path.join(ROOT, "scripts/fixtures");
// a fixture holds one World, or several (`worlds`: world-2026-11-22-0600.json's two polls), each its own rows ("<file>#<i>")
const worlds = readdirSync(DIR).filter((x) => /^world-.*\.json$/.test(x)).sort().flatMap((file): [string, World][] => {
  const fx = JSON.parse(readFileSync(path.join(DIR, file), "utf8")) as { world?: World; worlds?: World[] };
  return fx.world ? [[file, fx.world]] : (fx.worlds ?? []).map((w, i) => [`${file}#${i}`, w]);
});
const rows: Row[] = [];
for (const [f, live] of worlds) {
  const world: World = { ...live, config: { ...DEFAULTS, ...live.config, on: { ...DEFAULTS.on, ...live.config?.on } } };
  for (const c of world.characters) {
    const t0 = performance.now();
    try {
      const s = core(c.name, world).step;
      rows.push({ w: f, who: c.name, key: s.key, rule: s.reason?.rule, units: s.units, why: s.why, ...(CORE !== "s9" ? { serves: s.reason?.serves, kind: s.work.kind } : {}), ms: performance.now() - t0 });
    } catch (e) {
      rows.push({ w: f, who: c.name, error: (e as Error).message, ms: performance.now() - t0 });
    }
  }
}

const q = (xs: number[], p: number): number => { const s = [...xs].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.ceil(p * s.length) - 1)]; };
const ms = (x: number): string => x.toFixed(1);
const out: string[] = [`# s9-decisions${CORE !== "s9" ? ` (core ${CORE})` : ""}: ${rows.length} decisions on ${new Set(rows.map((r) => r.w)).size} fixtures`];
for (const r of rows) out.push(JSON.stringify({ ...r, ms: Math.round(r.ms * 10) / 10 }));
out.push("", "| fixture | decisions | median ms | p90 ms | max ms |", "|---|---|---|---|---|");
const groups = [...new Set(rows.map((r) => r.w))].map((w): [string, number[]] => [w, rows.filter((r) => r.w === w).map((r) => r.ms)]);
// the first decision on a World fills that World's caches (memos keyed on it): it is timed apart as well
const first = rows.filter((r, i) => i === 0 || rows[i - 1].w !== r.w);
const all: [string, number[]][] = [["all", rows.map((r) => r.ms)], ["all: the first on its World", first.map((r) => r.ms)], ["all: the rest", rows.filter((r) => !first.includes(r)).map((r) => r.ms)]];
for (const [w, xs] of [...groups, ...all]) out.push(`| ${w} | ${xs.length} | ${ms(q(xs, 0.5))} | ${ms(q(xs, 0.9))} | ${ms(Math.max(...xs))} |`);
if (CORE !== "s9") {
  const root = (r: Row): string => (r.error ? "throw" : !r.serves ? "unset" : r.serves.startsWith("none:") ? r.serves : r.serves.split(":")[0]);
  const roots = [...new Set(rows.map(root))].sort(), kinds = [...new Set(rows.map((r) => r.kind ?? "—"))].sort();
  out.push("", `| serves \\ kind | ${kinds.join(" | ")} | all |`, `|---|${"---|".repeat(kinds.length + 1)}`);
  for (const x of roots) out.push(`| ${x} | ${kinds.map((k) => rows.filter((r) => root(r) === x && (r.kind ?? "—") === k).length || "").join(" | ")} | ${rows.filter((r) => root(r) === x).length} |`);
}
const text = out.join("\n") + "\n";
process.stdout.write(text);
if (arg("out")) writeFileSync(arg("out")!, text);

if (arg("compare")) {
  const id = (r: Row): string => `${r.w} ${r.who}`;
  const sig = (r: Row): string => JSON.stringify([r.key, r.rule, r.units, r.why, r.error]);
  const base = new Map(readFileSync(arg("compare")!, "utf8").split("\n").filter((l) => l.startsWith("{")).map((l) => JSON.parse(l) as Row).map((r) => [id(r), r]));
  const differ: string[] = [];
  let same = 0;
  for (const r of rows) {
    const b = base.get(id(r));
    base.delete(id(r));
    if (b && sig(b) === sig(r)) { same++; continue; }
    differ.push(b ? `${id(r)}\n  was ${sig(b)}\n  now ${sig(r)}` : `${id(r)}: not in ${arg("compare")}`);
  }
  for (const k of base.keys()) differ.push(`${k}: only in ${arg("compare")}`);
  console.log(`\n## Against ${arg("compare")}: ${same} of ${rows.length + base.size} rows identical`);
  for (const d of differ) console.log(`- ${d}`);
  if (differ.length) process.exitCode = 1;
}
