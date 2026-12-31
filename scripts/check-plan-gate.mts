// S10-21: the gate's terms (scripts/season/plan.mts) on made-up runs, judged with no play (`--old-run`/`--new-run`), each case's
// verdict line and exit code as the gate words them. The old run: First (a fighter) at combat 5 on day 2.0, 10 on 4.0, 12 on 7.0
// and 15 on 9.0, past the 7-day horizon; Second (a worker) at 5 on 3.0 and 10 on 6.0; 20 points at the end.
//   1. fewer points; 2. a fighter's lower level at the end; 3. a fighter's milestone 1.1 days later, 4. 0.9 days later, 5. never;
//   6. a worker's milestone never (marked, accepted); 7. a milestone the old run reaches past the horizon; 8. equal runs;
//   9. a run that is not there: exit 2.
// node --import tsx scripts/check-plan-gate.mts
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

const DAY = 864e5, H = 7;
const tmp = mkdtempSync(path.join(os.tmpdir(), "plan-gate-check-"));
type Lv = [number, number][]; // [day from the start, combat level]
const OLD = { First: [[1, 5], [3, 10], [6, 12], [8, 15]] as Lv, Second: [[2, 5], [5, 10]] as Lv, points: 20 };
/** A run as day0.mts writes it, the fields the gate reads. */
const write = (name: string, r: { First: Lv; Second: Lv; points: number }): string => {
  const dir = path.join(tmp, name);
  mkdirSync(dir, { recursive: true });
  const changes = Object.fromEntries((["First", "Second"] as const).map((n) => [n, r[n].map(([d, lv]) => ({ t: d * DAY, lv: [lv] }))]));
  const lines = [...Array.from({ length: H }, (_, i) => ({ k: "day", at: (i + 1) * DAY, n: i + 1, of: H, points: Math.round((r.points * (i + 1)) / H), levels: {} })),
    { k: "done", from: 0, until: H * DAY, points: 0, expected: r.points, start: { First: [1], Second: [1] } }];
  writeFileSync(path.join(dir, "defaults.json"), JSON.stringify({ roles: { First: { role: "fighter" }, Second: { role: "worker" } }, from: 0, days: H, changes, lines }));
  return dir;
};
const old = write("old", OLD);
const gate = (dir: string): { code: number | null; out: string } => {
  const r = spawnSync(process.execPath, [...process.execArgv, "scripts/season/plan.mts", "gate", "--old-run", old, "--new-run", dir], { encoding: "utf8" });
  return { code: r.status, out: r.stdout + r.stderr };
};
const last = (s: string): string => s.trim().split("\n").pop()!;
const cases: [string, boolean, string][] = [];
const rows: [string, { First: Lv; Second: Lv; points: number } | string, number, string, string?][] = [
  ["1. fewer points", { ...OLD, points: 19 }, 1, "refused: the points 19 for 20"],
  ["2. a fighter's lower level at the end", { ...OLD, First: [[1, 5], [3, 10], [6, 11]] }, 1, "refused: First's level 11 for 12"],
  ["3. a fighter's milestone 1.1 days later", { ...OLD, First: [[1, 5], [4.1, 10], [6, 12]] }, 1, "refused: First's 10 on day 5.1 for 4.0", "10 4.0·5.1 ✗"],
  ["4. a fighter's milestone 0.9 days later", { ...OLD, First: [[1, 5], [3.9, 10], [6, 12]] }, 0, "accepted", "10 4.0·4.9 ·"],
  ["5. a fighter's milestone never", { ...OLD, First: [[1, 5]] }, 1, "refused: First's 10 never for 4.0; First's level 5 for 12", "10 4.0·— ✗"],
  ["6. a worker's milestone never: marked, accepted", { ...OLD, Second: [[2, 5]] }, 0, "accepted", "Second, worker: 5 3.0·3.0 · 10 6.0·— ✗ · level 10·5"],
  ["7. a milestone the old run reaches past the horizon, never on the new", { ...OLD, First: [[1, 5], [3, 10], [6, 12]] }, 0, "accepted"],
  ["8. equal runs", OLD, 0, "accepted", "points 20·20"],
  ["9. a run that is not there", path.join(tmp, "none"), 2, `${path.join(tmp, "none")}: no run (defaults.json or world.json)`],
];
for (const [name, r, code, line, has] of rows) {
  const g = gate(typeof r === "string" ? r : write(name.slice(0, 1), r));
  cases.push([name, g.code === code && last(g.out) === line && (!has || g.out.includes(has)) && (!name.startsWith("7") || !g.out.includes(" 15 ")), `exit ${g.code}: ${g.out.trim().split("\n").slice(1).join(" | ")}`]);
}
rmSync(tmp, { recursive: true, force: true });

let bad = 0;
for (const [name, ok, detail] of cases) { console.log(`${ok ? "ok  " : "FAIL"} ${name}\n     ${detail}`); if (!ok) bad++; }
console.log(bad ? `${bad} of ${cases.length} cases failed` : `OK (${cases.length} cases)`);
process.exit(bad ? 1 : 0);
