// npm run check              — the typecheck, then every scripts/check-*.mts and every scripts/scenarios/*.mts
// npm run check -- <name>    — one of them, with its full output (a scenario prints its action trace)
// npm run check -- <a> <b>…  — those, as in the whole run (no typecheck, no lock, no mark)
//
// W-01: the whole run takes the machine's heavy lock (scripts/work/heavy.mjs) and, green on a clean tree that did not
// change under it, writes its commit into `<git dir>/ammo-gate` (what `npm run land` asks). Every run is below normal
// priority (its children inherit it).
// Each check is its own Node process with a fresh scratch storage file in the
// system temp dir: the engine keeps module-level state with no reset, and
// importing it writes to whatever storage the process was given. No check ever
// sees .ammo/storage.db. Exit code 0 only when nothing failed.

import { execFileSync, spawn } from "node:child_process";
import { mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import os, { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { heavy } from "./work/heavy.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// real time, a backstop only — a livelock ends on a scenario's virtual limits. Task 009: the planner's first week takes
// about two minutes, its replay rows (`npm run check -- planner`) several more. Task 015: 45 minutes for one named check
// (report 014's six rows side by side took 1,716 s of 1,800; rows D and F now run only with AMMO_PLANNER_ROWS=all). Task 020:
// about 1.3 × the planner check on its final tree, alone (4,873 s: the exact solve cache solves more in the rows than the old
// one served, report 020); and 15 minutes for the planner's first week in the plain run (it passed 5 with four checks side by
// side: the exact cache solves most in a World's first days). Task 021: about 1.3 × the planner check on its final tree (3,413 s).
// W-01: eight at a time, the fastest whole run that keeps every check under half its backstop in the plain run: 600 s,
// 900 s for check-onepage (284–395 s at 8 and 12), 1,200 s for the planner (report W-01).
const names = process.argv.slice(2);
const only = names.length === 1 ? names[0] : undefined; // one name: its whole output, the long backstop
const whole = !names.length;
const LIMIT: Record<string, number> = { "check-onepage": 900_000, "check-planner": 1_200_000 };
const timeoutOf = (name: string): number => (only ? 4_500_000 : LIMIT[name] ?? 600_000);
// the longest start first, so none ends the run alone; printed in listing order still
const FIRST = ["check-planner", "check-onepage", "check-farm"];
const PARALLEL = Number(process.env.AMMO_CHECK_PARALLEL) || 8;

const list = (dir: string, re: RegExp): string[] => readdirSync(path.join(ROOT, dir)).filter((f) => re.test(f)).sort().map((f) => `${dir}/${f}`);
const all = [...list("scripts", /^check-.+\.mts$/), ...list("scripts/scenarios", /\.mts$/)];
const nameOf = (file: string): string => path.basename(file, ".mts");

const named = (n: string) => (f: string): boolean => nameOf(f) === n || nameOf(f) === `check-${n}`;
const unknown = names.filter((n) => !all.some(named(n)));
if (unknown.length) {
  console.error(`no check named "${unknown.join(", ")}". Known: ${all.map(nameOf).join(", ")}`);
  process.exit(1);
}
const files = whole ? all : all.filter((f) => names.some((n) => named(n)(f)));

os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL);
if (whole) await heavy("npm run check");
const git = (...a: string[]): string => execFileSync("git", a, { cwd: ROOT, encoding: "utf8" }).trim();
const tree = (): string => `${git("rev-parse", "HEAD")} ${git("status", "--porcelain")}`;
const start = whole ? tree() : ""; // "<commit> " when clean

const scratch = mkdtempSync(path.join(tmpdir(), "ammo-check-"));

interface Result {
  name: string;
  code: number | null;
  out: string;
  sec: number;
}

const TYPECHECK = "typecheck";
function run(file: string): Promise<Result> {
  const name = file === TYPECHECK ? file : nameOf(file);
  const db = path.join(scratch, `${name}.db`);
  const args = file === TYPECHECK
    ? [path.join(ROOT, "node_modules/typescript/bin/tsc"), "--noEmit"]
    : ["--import", "tsx", "--experimental-webstorage", `--localstorage-file=${db}`, "--disable-warning=ExperimentalWarning", file];
  const t0 = performance.now();
  return new Promise((resolve) => {
    const child = spawn(process.execPath, args, {
      cwd: ROOT,
      env: { ...process.env, AMMO_CHECK_DB: db, AMMO_CHECK_VERBOSE: only ? "1" : "", AMMO_HEAVY_HELD: "check" },
      stdio: ["ignore", "pipe", "pipe"],
    });
    let out = "";
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (out += d));
    const timer = setTimeout(() => {
      out += `\nkilled: still running after ${timeoutOf(name) / 1000} s of real time`;
      child.kill();
    }, timeoutOf(name));
    child.on("close", (code) => {
      clearTimeout(timer);
      resolve({ name, code, out: out.trimEnd(), sec: (performance.now() - t0) / 1000 });
    });
  });
}

// A small pool; results are printed in listing order.
const started = performance.now();
const listed = whole ? [TYPECHECK, ...files] : files;
const running = new Map<string, Promise<Result>>();
let free = PARALLEL;
const waiting: (() => void)[] = [];
for (const file of [...listed.filter((f) => FIRST.includes(nameOf(f))), ...listed.filter((f) => !FIRST.includes(nameOf(f)))]) {
  running.set(
    file,
    (async () => {
      if (free > 0) free--;
      else await new Promise<void>((r) => waiting.push(r));
      try {
        return await run(file);
      } finally {
        const next = waiting.shift();
        if (next) next();
        else free++;
      }
    })(),
  );
}
const results = listed.map((f) => running.get(f)!);

let ok = 0, known = 0, failed = 0;
for (const p of results) {
  const r = await p;
  const last = r.out.split("\n").pop() ?? ""; // every check ends with its verdict
  // 3 = a scenario marked `known` failed the way it should (scripts/harness/index.mts).
  const verdict = r.code === 0 ? "ok   " : r.code === 3 ? "known" : "FAIL ";
  if (r.code === 0) ok++;
  else if (r.code === 3) known++;
  else failed++;
  if (only) console.log(r.out);
  console.log(`${verdict} ${r.name.padEnd(22)} ${r.sec.toFixed(1).padStart(5)} s  ${only ? "" : last}`);
  if (!only && r.code !== 0 && r.code !== 3) console.log(r.out.replace(/^/gm, "      "));
}
rmSync(scratch, { recursive: true, force: true });
console.log(`\n${results.length} checks: ${ok} ok, ${known} known defect${known === 1 ? "" : "s"} reproduced, ${failed} failed — ${((performance.now() - started) / 1000).toFixed(1)} s, ${PARALLEL} at a time`);
if (whole && !failed) {
  const green = start.endsWith(" ") && tree() === start;
  if (green) writeFileSync(path.join(git("rev-parse", "--absolute-git-dir"), "ammo-gate"), start.trim());
  console.log(green ? `the gate is green on ${start.slice(0, 7)}: noted for npm run land` : "green, but the tree had uncommitted files or changed under the run: not noted for npm run land");
}
process.exit(failed ? 1 : 0);
