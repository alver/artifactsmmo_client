// S10-08 (docs/arch/s10.md): season 10's core (src/plan/s10/) on three Worlds — the day-0 World (scripts/season/day0.mts's, built
// from scripts/fixtures/world-2026-12-16-2029.json and played to its first decisions) and two of season 9's fixtures, an early one
// and the end game. For every character: rank10 gives a step and throws nothing, its `reason.serves` names a goal (`lvl:`, `ach:`)
// or a cause (`none:`), and the same World gives the same step a second time. Bars, not recorded outputs (design.md part 8).

import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { DEFAULTS } from "../src/plan/planner/config";
import { rank10 } from "../src/plan/s10";
import type { World } from "../src/plan/planner/types";

setDataReader(async (name) => JSON.parse(readFileSync(`public/data/${name}.json`, "utf8")));
await loadCatalog();

let failed = 0;
const check = (what: string, ok: boolean, more = ""): void => {
  console.log(`${ok ? "ok  " : "FAIL"} ${what}${more ? ` — ${more}` : ""}`);
  if (!ok) failed++;
};

// the day-0 World: day0.mts's own, its first decisions played (0.0001 days), its last decision's World
const out = mkdtempSync(path.join(os.tmpdir(), "s10-core-"));
const run = spawnSync(process.execPath, [...process.execArgv.filter((a) => !/storage/.test(a)), "scripts/season/day0.mts", "--core", "s10", "--shape", "defaults", "--days", "0.0001", "--world", "scripts/fixtures/world-2026-12-16-2029.json", "--out", out], { encoding: "utf8" });
const day0 = run.status === 0 ? (JSON.parse(readFileSync(path.join(out, "defaults-last.json"), "utf8")) as World) : undefined;
rmSync(out, { recursive: true, force: true });
check("the day-0 World built by day0.mts", !!day0, run.stderr.trim().split("\n").pop());
const fixture = (f: string): World => { const w = (JSON.parse(readFileSync(`scripts/fixtures/${f}`, "utf8")) as { world: World }).world; return { ...w, config: { ...DEFAULTS, ...w.config, on: { ...DEFAULTS.on, ...w.config?.on } } }; };
const worlds: [string, World][] = [...(day0 ? [["day 0", { ...day0, current: {} }] as [string, World]] : []), ["world-2026-11-20.json", fixture("world-2026-11-20.json")], ["world-2026-12-16-2029.json", fixture("world-2026-12-16-2029.json")]];

for (const [label, world] of worlds) {
  for (const c of world.characters) {
    const t0 = performance.now();
    let a, b;
    try { a = rank10(c.name, world).step; b = rank10(c.name, world).step; } catch (e) { check(`${label} ${c.name}: a step`, false, (e as Error).message); continue; }
    const serves = a.reason?.serves ?? "";
    check(`${label} ${c.name}: a step, serves set`, !!a && /^(lvl:\w+:\w+:\d+|ach:\w+|none:.+)$/.test(serves), `${a.key} serves ${serves || "nothing"} (${Math.round(performance.now() - t0)} ms)`);
    check(`${label} ${c.name}: the same step twice`, JSON.stringify(a) === JSON.stringify(b));
  }
}
console.log(failed ? `FAILED (${failed})` : "OK");
process.exit(failed ? 1 : 0);
