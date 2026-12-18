// S10-08 (docs/arch/s10.md): season 10's core plays day 0 — scripts/season/day0.mts --core s10 --shape defaults --days 3 on the day-0
// World built from scripts/fixtures/world-2026-12-16-2029.json (about 40 s): whole, every step serving a goal or a cause, at most
// NONE_H hours a hero a day serving none (P5), the 1st character at combat 10 or more by the third day's end, and (S10-10) a
// wall's chain asking a craft level: a step levelling a gear craft for a fighter's combat goal, its why naming the wall. Bars,
// not a recorded output (design.md part 8).

import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";

const NONE_H = 2; // a hero's hours a day of steps serving no goal (`none:<cause>`), at most

const out = mkdtempSync(path.join(os.tmpdir(), "s10-day0-"));
const t0 = performance.now();
const r = spawnSync(process.execPath, [...process.execArgv.filter((a) => !/storage/.test(a)), "scripts/season/day0.mts", "--core", "s10", "--shape", "defaults", "--days", "3", "--world", "scripts/fixtures/world-2026-12-16-2029.json", "--out", out], { encoding: "utf8" });
const line = r.stderr.trim().split("\n").pop() ?? "";
console.log(line);
let failed = 0;
const check = (what: string, ok: boolean, more = ""): void => {
  console.log(`${ok ? "ok  " : "FAIL"} ${what}${more ? ` — ${more}` : ""}`);
  if (!ok) failed++;
};
check("day0.mts ran", r.status === 0, `exit ${r.status}`);
if (r.status === 0) {
  const run = JSON.parse(readFileSync(path.join(out, "defaults.json"), "utf8")) as { steps: { serves?: string; target: string; why: string }[]; none?: Record<string, number[]>; error?: string; cut?: string; lines: { k: string; levels?: Record<string, number[]> }[] };
  const days = run.lines.filter((l) => l.k === "day");
  const first = Math.max(...Object.values(days.at(-1)?.levels ?? {}).map((x) => x[0]));
  check("whole: three days, no stop", !run.error && !run.cut && days.length === 3, run.error?.split("\n")[0] ?? run.cut ?? `${days.length} day lines`);
  check("every step names what it serves", run.steps.length > 0 && run.steps.every((s) => !!s.serves), `${run.steps.filter((s) => !s.serves).length} of ${run.steps.length} without`);
  const none = Object.entries(run.none ?? {}).map(([n, xs]): [string, number] => [n, xs.slice(0, 3).reduce((a, b) => a + b, 0) / 3]).sort((a, b) => b[1] - a[1])[0];
  check(`at most ${NONE_H} h a hero a day serving none`, !!none && none[1] <= NONE_H, none ? `the most: ${none[0]} ${none[1].toFixed(2)} h` : "no count");
  check("the 1st at combat 10 or more by day 3", first >= 10, `combat ${first}`);
  const asks = run.steps.filter((s) => /^lvl:(weaponcrafting|gearcrafting|jewelrycrafting):\d+$/.test(s.target) && /^lvl:\w+:combat:\d+$/.test(s.serves ?? "") && s.why.includes("the wall of"));
  check("a wall's chain asks a craft level", asks.length > 0, asks.length ? `${asks.length} steps, the first ${asks[0].target} for ${asks[0].serves}` : "none");
}
rmSync(out, { recursive: true, force: true });
console.log(`${Math.round((performance.now() - t0) / 1000)} s`);
console.log(failed ? `FAILED (${failed})` : "OK");
process.exit(failed ? 1 : 0);
