// S10-14's rehearsed reset, kept by S10-15: a season from level 1 on the mock (mock.mjs) — a read every two hours, each
// followed by run.vbs's chain in its order (derive && (roads & counters & build & book)). Offline: no request, nothing of
// logs/. The home is a scratch copy of the board holding season 9's newest reads; season 9's dataset (derived, roads,
// counters) must have the same SHA-1 after (leaders.json is the watch's list: replaced once season 10 has 7 days of reads).
//   node scripts/board/rehearse/rehearse.mjs --home <dir> [--start <ISO>] [--reads <n, 120>] [--log <dir>]
// Each step's output goes to <log>/<step>-<k>.txt; a line a read; next-stage.json must parse; exit 1 on a step's failure.
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve, isAbsolute } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../../..");
const argv = process.argv.slice(2), arg = (k) => (argv.includes(k) ? argv[argv.indexOf(k) + 1] : null);
if (!arg("--home")) { console.error("--home <scratch copy of the board>"); process.exit(1); }
const H = resolve(arg("--home")), START = arg("--start") ?? "2027-02-25T00:00:00.000Z", N = Number(arg("--reads") ?? 120), LOG = resolve(arg("--log") ?? join(H, "../rehearse-log"));
const inside = (base, p) => { const r = relative(base, p); return !r.startsWith("..") && !isAbsolute(r); };
if (inside(join(ROOT, "logs"), H) || inside(join(ROOT, "logs"), LOG)) { console.error("nothing under logs/: a scratch home"); process.exit(1); }
mkdirSync(LOG, { recursive: true });
const S0 = Date.parse(START), MOCK = pathToFileURL(join(ROOT, "scripts/board/rehearse/mock.mjs")).href;

const files = (d) => (existsSync(d) ? readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? files(join(d, f)) : [join(d, f)])) : []);
const sha = () => ["derived", "roads", "counters"].flatMap((d) => files(join(H, d))).sort().map((f) => `${createHash("sha1").update(readFileSync(f)).digest("hex")}  ${relative(H, f).replace(/\\/g, "/")}`).join("\n");
const before = sha();
writeFileSync(join(LOG, "s9-before.sha1"), before);

const run = (step, k, script, env = {}, pre = []) => {
  const r = spawnSync(process.execPath, [...pre, join(ROOT, script), "--home", H], { cwd: ROOT, env: { ...process.env, ...env }, encoding: "utf8" });
  writeFileSync(join(LOG, `${step}-${k}.txt`), `${r.stdout ?? ""}${r.stderr ?? ""}`);
  return r.status;
};
let bad = 0;
const T0 = Date.now();
for (let k = 0; k < N; k++) {
  const env = { MOCK_NOW: String(S0 + k * 7.2e6 + 200), MOCK_START: START, MOCK_HOME: H, MOCK_LOG: join(LOG, "buckets.jsonl") };
  const w = run("watch", k, "scripts/board/watch.mjs", env, ["--import", MOCK]), d = run("derive", k, "scripts/board/derive.mjs");
  const [r, c, b, bk] = d === 0 ? ["roads", "counters", "view/build", "book"].map((s) => run(s.replace("view/", ""), k, `scripts/board/${s}.mjs`)) : ["-", "-", "-", "-"];
  let stage = "-";
  try { const n = JSON.parse(readFileSync(join(H, "s10/book/next-stage.json"), "utf8")); stage = n.stage ? `${n.milestone}: ${n.stage.pieces.length} pieces, ${n.stage.achievements.length} achievements` : n.why; } catch (e) { stage = `does not parse (${e.message})`; bad++; }
  if ([w, d, r, c, b, bk].some((x) => x !== 0)) bad++;
  const tail = (s) => readFileSync(join(LOG, `${s}-${k}.txt`), "utf8").trim().split("\n").at(-1) ?? "";
  console.log(`read ${k} (h ${k * 2}): watch ${w} derive ${d} roads ${r} counters ${c} build ${b} book ${bk} | ${d === 0 ? tail("book").slice(0, 160) : ""} | next-stage ${stage}`);
}
const after = sha();
writeFileSync(join(LOG, "s9-after.sha1"), after);
console.log(`${N} reads in ${Math.round((Date.now() - T0) / 1000)} s; season 9's ${after.split("\n").length} files ${before === after ? "the same SHA-1 after" : "CHANGED"}; ${bad ? `${bad} reads with a failure` : "every step exit 0"}`);
process.exit(bad || before !== after ? 1 : 0);
