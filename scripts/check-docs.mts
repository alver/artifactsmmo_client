// The instruction files hold their budgets and cite only what exists (task 056): offline, no engine.
//   npm run check -- check-docs
// Tier 0 `CLAUDE.md` (every session), tier 1 `.claude/rules/*.md` (by `paths:`), tier 2 `docs/arch/**/*.md` (when read).
import { existsSync, globSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SKIP_DIRS = new Set([".git", "node_modules", "logs", ".ammo", "dist"]);
const EXT = /[\w-]\.(ts|tsx|mts|mjs|json|md|css)$/;

const walk = (dir: string): string[] =>
  readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((e) => {
    const rel = dir ? `${dir}/${e.name}` : e.name;
    if (e.isDirectory()) return SKIP_DIRS.has(e.name) || rel === "public/assets" ? [] : walk(rel);
    return [rel];
  });
const repo = walk("");
const read = (rel: string): string => readFileSync(path.join(ROOT, rel), "utf8").replace(/\r\n/g, "\n");
const chars = (t: string): number => [...t].length;
const lines = (t: string): number => t.replace(/\n$/, "").split("\n").length;

const rules = repo.filter((f) => f.startsWith(".claude/rules/") && f.endsWith(".md")).sort();
const arch = repo.filter((f) => f.startsWith("docs/arch/") && f.endsWith(".md")).sort();
const fails: string[] = [];
const fail = (s: string): void => void fails.push(s);
const notes: string[] = [];

// 1. The budgets; the planning chat's files (task 059) only get a NOTE: they are the chat's to trim.
const rows: string[] = [];
const budget = (file: string, maxChars: number, maxLines: number, counted = read(file), soft = false): void => {
  const c = chars(read(file)), n = lines(counted);
  const ok = c <= maxChars && n <= maxLines;
  rows.push(`${ok ? "  " : "! "}${file.padEnd(34)} ${String(c).padStart(7)} / ${maxChars}  ${String(n).padStart(4)} / ${maxLines === Infinity ? "-" : maxLines} lines`);
  if (!ok) (soft ? notes : fails).push(`${file}: ${c} characters, ${n} lines — over ${maxChars} / ${maxLines}`);
};
const front = (t: string): { paths: string[]; body: string } => {
  const m = /^---\n([\s\S]*?)\n---\n/.exec(t);
  if (!m) return { paths: [], body: t };
  const paths = [...m[1].matchAll(/^\s+-\s+["']?([^"'\n]+?)["']?\s*$/gm)].map((x) => x[1]);
  return { paths, body: t.slice(m[0].length) };
};
budget("CLAUDE.md", 12_000, 150);
for (const f of rules) budget(f, 4_000, 40, front(read(f)).body);
for (const f of arch) budget(f, 30_000, Infinity);
for (const [f, c, n] of [["docs/state.md", 10_000, 150], ["docs/decisions.md", 30_000, Infinity], ["docs/parked.md", 15_000, Infinity]] as const)
  if (existsSync(path.join(ROOT, f))) budget(f, c, n, read(f), true);
  else notes.push(`${f}: missing`);
const noCode = (t: string): string => t.replace(/^```[\s\S]*?^```/gm, "").replace(/`[^`]*`/g, "");
if (/(^|\s)@[\w.~/-]/m.test(noCode(read("CLAUDE.md")))) fail("CLAUDE.md: an @ import loads its file into every session");

// 2. Every backticked file name is a file of the repo; a `<file> <symbol>` pair finds the symbol in a file of that name.
const byName = (name: string): string[] => repo.filter((f) => f === name || f.endsWith(`/${name}`));
const outside = (n: string): boolean =>
  /[<*{]/.test(n) || /^(logs|\.ammo|dist|node_modules)\//.test(n) || /^([/~]|\.\.|[A-Za-z]:|https?:)/.test(n);
let names = 0, symbols = 0;
for (const file of ["CLAUDE.md", ...rules, ...arch]) {
  const text = read(file).replace(/^```[\s\S]*?^```/gm, "");
  for (const [, span] of text.matchAll(/`([^`]+)`/g)) {
    const tokens = span.replace(/\s+/g, " ").trim().split(" ");
    tokens.forEach((tok, i) => {
      const name = tok.replace(/[,;:.)\]]+$/, "").replace(/^[([]+/, "");
      if (!EXT.test(name) || outside(name)) return;
      names++;
      const hits = byName(name);
      if (!hits.length) return fail(`${file}: \`${name}\` is no file of the repo`);
      const sym = i === 0 ? /^[A-Za-z_$][\w$]*/.exec(tokens[1] ?? "")?.[0] : undefined;
      if (!sym) return;
      symbols++;
      const re = new RegExp(`\\b${sym.replace(/\$/g, "\\$")}\\b`);
      if (!hits.some((h) => re.test(read(h)))) fail(`${file}: \`${name} ${sym}\` — no ${sym} in ${hits.join(", ")}`);
    });
  }
}

// 3. Every `paths:` glob matches a file; every rule file names its reference; docs/arch/README.md lists every file;
//    the map of CLAUDE.md names only what exists.
for (const f of rules) {
  const { paths, body } = front(read(f));
  if (!paths.length) fail(`${f}: no paths: frontmatter — it would load in every session`);
  for (const g of paths) if (!globSync(g, { cwd: ROOT }).length) fail(`${f}: paths "${g}" matches no file`);
  const last = body.trimEnd().split("\n").pop() ?? "";
  const ref = /`(docs\/[^`]+\.md)`/.exec(last)?.[1];
  if (!ref || !existsSync(path.join(ROOT, ref))) fail(`${f}: its last line names no reference that exists`);
}
const readme = existsSync(path.join(ROOT, "docs/arch/README.md")) ? read("docs/arch/README.md") : "";
for (const f of arch) {
  const rel = f.slice("docs/arch/".length);
  if (rel !== "README.md" && !readme.includes(`\`${rel}\``)) fail(`docs/arch/README.md does not list \`${rel}\``);
}
const map = /^## The map\n([\s\S]*?)(?=^## |$(?![\s\S]))/m.exec(read("CLAUDE.md"))?.[1];
if (!map) fail("CLAUDE.md has no section \"## The map\"");
for (const [, span] of (map ?? "").matchAll(/`([^`\s]+\/[^`\s]*)`/g)) {
  if (/[<*{]/.test(span)) continue;
  const p = path.join(ROOT, span);
  if (!existsSync(p) || (span.endsWith("/") && !statSync(p).isDirectory())) fail(`CLAUDE.md, the map: \`${span}\` does not exist`);
}

// 4. `docs/tasks.md` has a row for every report, a row at most 200 characters (task 059).
const taskRows = existsSync(path.join(ROOT, "docs/tasks.md"))
  ? read("docs/tasks.md").split("\n").filter((l) => /^\| \d{3}[a-z]? \|/.test(l))
  : [];
if (!taskRows.length) fail("docs/tasks.md: missing, or no row `| NNN | … |`");
const rowIds = new Set(taskRows.map((r) => r.split("|")[1].trim()));
for (const r of taskRows) if (chars(r) > 200) fail(`docs/tasks.md: the row of ${r.split("|")[1].trim()} is ${chars(r)} characters, over 200`);
const reports = readdirSync(path.join(ROOT, "tasks")).filter((f) => /^\d{3}[a-z]?-.*\.report\.md$/.test(f));
for (const f of reports) if (!rowIds.has(f.split("-")[0])) fail(`docs/tasks.md: no row for tasks/${f}`);

console.log(rows.join("\n"));
console.log(`${names} file names, ${symbols} symbols checked in ${1 + rules.length + arch.length} files`);
console.log(`docs/tasks.md: ${taskRows.length} rows, ${reports.length} reports`);
for (const f of notes) console.log(`NOTE ${f}`);
for (const f of fails) console.log(`FAIL ${f}`);
console.log(fails.length ? `FAILED (${fails.length})` : "OK");
process.exit(fails.length ? 1 : 0);
