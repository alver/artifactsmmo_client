// npm run plan -- gate --new <file|none> [--old <file|none>] [--day0 [--shape <name>]] [--world <snapshot>] [--days N] [--out <dir>]
// npm run plan -- gate --old-run <dir> --new-run <dir> [--shape <name>] [--days N]
// npm run plan -- apply [--file <stage.json>] [--stage <next-stage.json>] [--world <snapshot>] [--out <dir>] [--log <file>] [--write]
//
// S10-21 (docs/season10/plan-file.md B 6, E's row 3): the gate. A stage file is played before it is live, beside the file in force,
// and refused when it is slower. No src/ change; it writes nothing but under --out (the temp dir's plan-gate by default).
// - The plays, the two sides at once under the machine's heavy lock (scripts/work/heavy.mjs):
//   - `--day0`: the day-0 World played as `day0.mts --stage` does, a day0.mts child a side (`--shape`, `defaults` when left out;
//     `--world` names the snapshot it keeps the catalog side of);
//   - else `--world <snapshot>`, played as outlook.mts does, the World's `stages` and `budget` swapped for the file's (a `play`
//     child of this script a side, with a watch on road.ts's forward as day0.mts has: the levels' changes).
//   `--world` is the live folder's newest snapshot when left out. `none` is no file; with no `--old`, no file from day 0 and the
//   snapshot's own stages and budget from a snapshot. `--days`: 28 from day 0, 7 from a snapshot.
// - `--old-run`/`--new-run <dir>`: a finished run stands for that side, not played (a day-0 run's --out: its `<shape>.json`; a side of
//   this script: its `world.json`); both: judged with no play. `--days` cuts the runs to a shorter horizon.
// - The terms (the chat, 12-31): the new file is refused when, at the horizon's end, its points are fewer or a fighter's combat level
//   is lower; or when a fighter's milestone (combat 5, 10, … 50) that the old file reaches inside the horizon comes more than a day
//   later, or never. A worker's milestones are marked the same and refuse nothing.
// - It prints every hero with its role: the day of each milestone either side reaches inside the horizon (old·new; day 1 is the
//   play's first), its level at the end, ✗ where a term is met; the points; then "accepted" or "refused: …". Exit 0, 1; 2: an error.
//
// S10-23 (E's row 3): `apply` puts the book's next-stage.json into a v2 file through the gate (scripts/season/apply.mts, the rules:
// docs/arch/outlook.md). `--file` the project's stage.json, `--stage` the live board's newest book, `--world` the newest snapshot,
// `--out` the temp dir's plan-apply (the candidate, the gate's print and its runs). The candidate against the file as it stands, 7
// days from `--world`; with `--write` an accepted candidate (or one that only takes out what ended, not played) is written. A JSON
// line an apply to `--log` (with `--write`: the file's project's logs/plan/applied.jsonl). Exit 0 nothing to apply or accepted, 1
// refused, 2 an error (a file with no "v": 2 among them).
import { execFileSync, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { registerHooks } from "node:module";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { heavy } from "../work/heavy.mjs";
import type { RoleConfig, Step, World } from "../../src/plan/planner/types";

const DAY = 864e5;
const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const arg = (name: string): string | undefined => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : undefined; };
const fail = (line: string): never => { console.error(line); process.exit(2); };
process.on("uncaughtException", (e) => fail(e.stack ?? String(e))); // an error is 2, never "refused"'s 1
interface Line { k: string; at?: number; n?: number; points?: number; until?: number; expected?: number; start?: Record<string, number[]> }
/** A run as day0.mts writes it, the fields the gate reads (lv[0]: combat). */
interface Run { roles: Record<string, RoleConfig>; from: number; days: number; changes: Record<string, { t: number; lv: number[] }[]>; lines: Line[]; error?: string; cut?: string }

const LIVE = path.dirname(execFileSync("git", ["rev-parse", "--path-format=absolute", "--git-common-dir"], { cwd: ROOT, encoding: "utf8" }).trim());
const newest = (): string => {
  const dir = path.join(LIVE, "logs/world"), days = existsSync(dir) ? readdirSync(dir).filter((f) => /^\d{4}-\d\d-\d\d\.json$/.test(f)).sort() : [];
  return days.length ? path.join(dir, days[days.length - 1]) : fail(`no snapshot under ${dir}: give one with --world <file>`);
};

const offline = (): void => {
  (globalThis as { localStorage?: unknown }).localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 };
  (globalThis as { fetch: unknown }).fetch = () => Promise.reject(new Error("the gate makes no request"));
};
/** A snapshot with its World's config as outlook.mts plays it (the catalog loaded). */
async function snapshotOf(file: string) {
  const { setDataReader } = await import("../../src/catalog/load");
  const { loadCatalog } = await import("../../src/catalog");
  const { DEFAULTS } = await import("../../src/plan/planner/config");
  const { withPriorities } = await import("../../src/plan/planner/stage");
  setDataReader(async (name) => JSON.parse(readFileSync(path.join(ROOT, `public/data/${name}.json`), "utf8")));
  await loadCatalog();
  const snap = JSON.parse(readFileSync(file, "utf8")) as { world: World; planner?: { current?: Record<string, never>; config?: Partial<World["config"]>; priorities?: Parameters<typeof withPriorities>[1] } };
  const world = snap.world, patch = snap.planner?.config, pri = snap.planner?.priorities;
  if (patch || pri) world.config = withPriorities({ ...DEFAULTS, ...patch, on: { ...DEFAULTS.on, ...patch?.on } }, pri); // as outlook.mts
  return snap;
}

// ── a side from a snapshot (the gate's child) ──────────────────────────────────────────────────────────────────
if (process.argv[2] === "play") {
  offline();
  const FWD = new URL("../../src/plan/planner/forward.ts", import.meta.url).href;
  const WRAP = `import * as real from ${JSON.stringify(FWD)}; export * from ${JSON.stringify(FWD)};
export function forward(w, u, d, e, s, k, core) { return real.forward(w, u, d, (a, b, c) => { e?.(a, b, c); globalThis.__plan?.(a, b, c); }, s, k, core); }`;
  registerHooks({ resolve: (s, c, next) => (s === "./forward" && c.parentURL?.includes("/planner/road.ts") ? { url: "data:text/javascript," + encodeURIComponent(WRAP), shortCircuit: true } : next(s, c)) });
  const { road } = await import("../../src/plan/planner/road");
  const { parseStages } = await import("../../src/plan/planner/stage");
  const STAGE = arg("stage")!, OUT = arg("out")!, DAYS = Number(arg("days"));
  const snap = await snapshotOf(arg("world")!), world = snap.world;
  if (STAGE !== "-") {
    const s = STAGE === "none" ? undefined : parseStages(readFileSync(STAGE, "utf8"), world.characters.map((c) => c.name));
    if (s?.unknown.length) fail(`${STAGE}: the parser leaves out\n- ${s.unknown.join("\n- ")}`);
    world.stages = s?.stages ?? [];
    if (s?.budget) world.budget = s.budget;
    else delete world.budget;
  }
  os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL); // the live service runs on the same PC
  const run: Run = { roles: world.config.roles, from: world.now, days: DAYS, changes: {}, lines: [] };
  const lvOf = (w: World, who: string): number => w.characters.find((c) => c.name === who)?.level ?? 0;
  const t0 = performance.now();
  let seen = 0;
  (globalThis as { __plan?: unknown }).__plan = (w: World, step: Step, before: World): void => {
    seen++;
    if (performance.now() - t0 > 90 * 6e4) throw new Error("cut at day0.mts's budget of 90 min"); // the heavy lock is the machine's
    const b = lvOf(w, step.character);
    if (lvOf(before, step.character) !== b) (run.changes[step.character] ??= []).push({ t: w.clock?.[step.character] ?? w.now, lv: [b] });
  };
  try {
    road(world, snap.planner?.current ?? {}, world.now + DAYS * DAY, (l) => { if (l.k === "day" || l.k === "done") run.lines.push(l); }, 3);
    if (!seen) throw new Error("the watch on forward saw no step: the loader hook did not take");
  } catch (e) {
    run.error = (e as Error).stack ?? String(e);
  }
  writeFileSync(path.join(OUT, "world.json"), JSON.stringify(run));
  const sha = createHash("sha256").update(run.lines.filter((l) => l.k === "day").map((l) => JSON.stringify(l) + "\n").join("")).digest("hex");
  console.error(`${STAGE === "-" ? "the snapshot's own" : STAGE}: ${Math.round(performance.now() - t0) / 1000} s, sha256 ${sha.slice(0, 8)}${run.error ? `, stopped: ${run.error.split("\n")[0]}` : ""}`);
  process.exit(0);
}

// ── the applier (S10-23) ──
if (process.argv[2] === "apply") {
  offline();
  const board = path.join(LIVE, "logs/board"), s = existsSync(board) ? readdirSync(board).filter((f) => /^s\d+$/.test(f)).sort((a, b) => Number(a.slice(1)) - Number(b.slice(1))) : [];
  const FILE = path.resolve(arg("file") ?? path.join(ROOT, "stage.json")), WORLD = path.resolve(arg("world") ?? newest()), WRITE = process.argv.includes("--write");
  const BOOK = path.resolve(arg("stage") ?? path.join(board, ...(s.length ? [s[s.length - 1]] : []), "book/next-stage.json")); // the season's dataset (board/season.mjs dataDir)
  const OUT = path.resolve(arg("out") ?? path.join(os.tmpdir(), "plan-apply"));
  const top = (): string => { try { return execFileSync("git", ["rev-parse", "--show-toplevel"], { cwd: path.dirname(FILE), encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch { return path.dirname(FILE); } };
  const LOG = arg("log") ? path.resolve(arg("log")!) : WRITE ? path.join(top(), "logs/plan/applied.jsonl") : undefined;
  for (const f of [FILE, BOOK, WORLD]) if (!existsSync(f)) fail(`${f}: no such file`);
  const { candidateOf, commit } = await import("./apply.mts");
  const book = JSON.parse(readFileSync(BOOK, "utf8")), world = (await snapshotOf(WORLD)).world;
  const cand = candidateOf(readFileSync(FILE, "utf8"), book, world);
  if (cand.refused) fail(`${FILE}: refused: ${cand.refused}`);
  console.log(`apply: ${FILE} · the book ${book.built}, milestone ${book.milestone ?? "none"} · ${WORLD}`);
  for (const x of cand.taken) console.log(`taken out: ${x}`);
  if (cand.put || cand.replaced || cand.left) console.log(cand.put ? `put: ${cand.put}` : cand.replaced ? `replaced: ${cand.replaced}` : `left: ${cand.left}`);
  rmSync(path.join(OUT, "stage.json"), { force: true });
  const { code, line } = await commit({ file: FILE, snapshot: WORLD, book, cand, out: OUT, write: WRITE, log: LOG,
    gate: (c) => new Promise((done) => {
      const p = spawn(process.execPath, [...process.execArgv, fileURLToPath(import.meta.url), "gate", "--old", FILE, "--new", c, "--world", WORLD, "--days", "7", "--out", path.join(OUT, "gate")], { stdio: ["ignore", "pipe", "inherit"] });
      let print = "";
      p.stdout.on("data", (d) => { print += d; process.stdout.write(d); });
      p.on("exit", (x) => done({ code: x ?? 2, print }));
    }) });
  console.log(`${line}${code === 0 && cand.text != null ? (WRITE ? ` · written: ${FILE}` : ` · the candidate: ${path.join(OUT, "stage.json")} (no --write)`) : ""}`);
  process.exit(code);
}

// ── the gate ───────────────────────────────────────────────────────────────────────────────────────────────
if (process.argv[2] !== "gate") fail("npm run plan -- gate … or apply …: the two commands (scripts/season/plan.mts's header)");
const DAY0 = process.argv.includes("--day0"), SHAPE = arg("shape") ?? "defaults";
const given = [arg("old-run"), arg("new-run")];
let dirs: string[], labels: string[], what: string;
if (given[0] && given[1]) {
  dirs = labels = given as string[];
  what = "two finished runs";
} else {
  const files = [arg("old") ?? (DAY0 ? "none" : "-"), given[1] ? "-" : arg("new") ?? fail("--new <file> (none: no file)")];
  for (const [i, f] of files.entries()) if (!given[i] && f !== "none" && f !== "-" && !existsSync(f)) fail(`${f}: no such file`);
  const OUT = path.resolve(arg("out") ?? path.join(os.tmpdir(), "plan-gate")), world = path.resolve(arg("world") ?? newest()), days = arg("days") ?? (DAY0 ? "28" : "7");
  if (!(Number(days) > 0)) fail("--days: a number of days");
  labels = files.map((f, i) => given[i] ?? (f === "-" ? "the snapshot's own" : f));
  what = DAY0 ? `day 0 (${SHAPE}, from ${path.basename(world)})` : `the snapshot ${world}`;
  dirs = ["old", "new"].map((s, i) => given[i] ?? path.join(OUT, s));
  await heavy("npm run plan -- gate");
  const codes = await Promise.all(files.map((f, i) => given[i] ? 0 : new Promise<number>((done) => {
    mkdirSync(dirs[i], { recursive: true });
    for (const x of [`${SHAPE}.json`, "world.json"]) rmSync(path.join(dirs[i], x), { force: true }); // no run of an earlier gate is judged
    const stage = f === "none" || f === "-" ? f : path.resolve(f);
    const args = DAY0
      ? [path.join(ROOT, "scripts/season/day0.mts"), "--shape", SHAPE, "--days", days, "--world", world, "--out", dirs[i], ...(stage === "none" ? [] : ["--stage", stage])]
      : [fileURLToPath(import.meta.url), "play", "--world", world, "--days", days, "--stage", stage, "--out", dirs[i]];
    spawn(process.execPath, [...process.execArgv, ...args], { stdio: ["ignore", "ignore", "inherit"] }).on("exit", (c) => done(c ?? 1));
  })));
  if (codes.some((c) => c)) fail(`a side's play failed (exit ${codes.join(", ")}): its line above`);
}

const runs = dirs.map((d): Run => {
  const f = [`${SHAPE}.json`, "world.json"].map((x) => path.join(d, x)).find((x) => existsSync(x)) ?? fail(`${d}: no run (${SHAPE}.json or world.json)`);
  const r = JSON.parse(readFileSync(f, "utf8")) as Run;
  return r.error || r.cut ? fail(`${f}: ${r.cut ?? `stopped: ${r.error!.split("\n")[0]}`}`) : r;
});
const [o, n] = runs;
if (o.from !== n.from) fail("the two runs start at different times");
const H = Number(arg("days") ?? Math.min(o.days, n.days));
if (!(H > 0 && H <= Math.min(o.days, n.days))) fail(`--days: at most the runs' ${Math.min(o.days, n.days)}`);
const end = o.from + H * DAY;
const day = (t?: number): string => (t == null ? "—" : (1 + (t - o.from) / DAY).toFixed(1));
const startOf = (r: Run, who: string): number => r.lines.find((l) => l.k === "done")?.start?.[who]?.[0] ?? 1;
// a hero with no role, or a worker that turns fighter (`fighterFrom`), is judged as a fighter (roles.ts roleOfCh's start)
const fighterOf = (r?: RoleConfig): boolean => r?.role !== "worker" || !!r.fighterFrom;
const at = (r: Run, who: string, L: number): number | undefined => { const c = (r.changes[who] ?? []).find((x) => x.lv[0] >= L); return c && c.t <= end ? c.t : undefined; };
const levelAt = (r: Run, who: string): number => Math.max(startOf(r, who), ...(r.changes[who] ?? []).filter((c) => c.t <= end).map((c) => c.lv[0]));
const pointsAt = (r: Run): number => {
  const d = r.lines.find((l) => l.k === "done");
  return d?.until === end ? d.expected! : (r.lines.filter((l) => l.k === "day" && l.at! <= end).pop()?.points ?? fail("a run with no day line inside the horizon"));
};

console.log(`the gate: old ${labels[0]} · new ${labels[1]} · ${what} · ${H} days from ${new Date(o.from).toISOString().slice(0, 16)}Z (day 1 is the play's first)`);
const refusals: string[] = [];
for (const who of Object.keys(o.lines.find((l) => l.k === "done")?.start ?? o.roles)) {
  const fighter = fighterOf(o.roles[who]), cells: string[] = [];
  for (let L = 5; L <= 50; L += 5) {
    if (startOf(o, who) >= L) continue; // stood there before the play
    const a = at(o, who, L), b = at(n, who, L);
    if (a == null && b == null) continue;
    const met = a != null && (b == null || b - a > DAY);
    if (met && fighter) refusals.push(`${who}'s ${L} ${b == null ? "never" : `on day ${day(b)}`} for ${day(a)}`);
    cells.push(`${L} ${day(a)}·${day(b)}${met ? " ✗" : ""}`);
  }
  const la = levelAt(o, who), lb = levelAt(n, who), low = fighter && lb < la;
  if (low) refusals.push(`${who}'s level ${lb} for ${la}`);
  console.log(`${who}, ${fighter ? "fighter" : "worker"}: ${[...cells, `level ${la}·${lb}${low ? " ✗" : ""}`].join(" · ")}`);
}
const op = pointsAt(o), np = pointsAt(n);
if (np < op) refusals.unshift(`the points ${np} for ${op}`);
console.log(`points ${op}·${np}${np < op ? " ✗" : ""}`);
console.log(refusals.length ? `refused: ${refusals.join("; ")}` : "accepted");
process.exit(refusals.length ? 1 : 0);
