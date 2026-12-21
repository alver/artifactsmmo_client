// S10-08 (docs/arch/s10.md): season 10's core (src/plan/s10/) on three Worlds — the day-0 World (scripts/season/day0.mts's, built
// from scripts/fixtures/world-2026-12-16-2029.json and played to its first decisions) and two of season 9's fixtures, an early one
// and the end game. For every character: rank10 gives a step and throws nothing, its `reason.serves` names a goal (`lvl:`, `ach:`)
// or a cause (`none:`), and the same World gives the same step a second time. Bars, not recorded outputs (design.md part 8).
// S10-10, the walls (walls.ts) on a made-up World — the day-0 World with First and Fifth at combat 10, naked: a pool of one drop
// whose monster none of the five wins (the Forest Staff, the Flying Snake's) is cut and named `wait:cycle:<piece>:<monster>`;
// S10-11, the price of a wall (design.md part 12), its three properties on another made-up World — the day-0 World with a copper
// set banked for each (dagger, wooden shield, helmet, boots) and First and Fifth at combat 15, where its XP ends (their wall):
// 1. a fighter idle at its wall makes its chain outrank every achievement and lane goal whose points an hour are below its level
//    goal's at its rate before the wall (W ÷ the goal's hours at the XP an hour of the level under the wall, recomputed here):
//    every node of its chain scores at least that ÷ W, and for each character with a candidate of the chain, `choose` takes one
//    of them against every achievement and lane-goal candidate of its decision set just under that rate;
// 2. the score grows with the roots waiting: a piece both walled fighters' sets ask scores the pooled formula, recomputed from
//    each root's chain (chainOf: G, t, H) and the piece's own hours (gear.ts makeHours), and more than either root alone;
// 3. a chain with no root waiting yet is priced by the look-ahead's discount, never by A: the fighters at 14, a level under the
//    wall, are no walled heroes, and the piece scores the formula with their t > 0, less than with t = 0 — the longer they would
//    wait, the more it scores.

import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { DEFAULTS } from "../src/plan/planner/config";
import { BOOK, rank10 } from "../src/plan/s10";
import { candidatesOf, choose } from "../src/plan/s10/order";
import { chainOf, chainsOf, pooled, poolOf, rateOf, wallOf } from "../src/plan/s10/walls";
import type { Chains } from "../src/plan/s10/walls";
import { atlas } from "../src/catalog/atlas";
import { hoursToLevel } from "../src/plan/planner/cost";
import { makeHours } from "../src/plan/planner/gear";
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
// the walls on a made-up World: First and Fifth at combat 10, naked, the rest as on day 0
if (day0) {
  const at10 = (c: World["characters"][number]): World["characters"][number] => ({ ...c, level: 10, max_hp: 165, hp: 165 });
  const made: World = { ...day0, current: {}, characters: day0.characters.map((c) => (["First", "Fifth"].includes(c.name) ? at10(c) : c)) };
  const first = made.characters.find((c) => c.name === "First")!;
  const cyc = chainOf(first, 20, made, ["forest_staff"]);
  check("a cycle cut and named", wallOf(first, 20, made) === 10 && !cyc.wall && cyc.waits.includes("wait:cycle:forest_staff:flying_snake"), `wall at ${wallOf(first, 20, made)}; waits ${cyc.waits.join(", ") || "none"}`);
}
const priced = day0 && ((lv: number): World => ({ ...day0, current: {}, bank: ["copper_dagger", "wooden_shield", "copper_helmet", "copper_boots"].map((code) => ({ code, quantity: 2 })),
  characters: day0.characters.map((c) => (["First", "Fifth"].includes(c.name) ? { ...c, level: lv, max_hp: 115 + 5 * lv, hp: 115 + 5 * lv } : c)) }));
if (priced) {
  const made = priced(15), W = BOOK.weight, xp = atlas()!.xpNeeded, calH = (Date.parse(made.config.deadline) - made.now) / 3.6e6;
  const ch = chainsOf(made, BOOK), nodes = [...ch.pieces, ...ch.levels, ...ch.gates];
  check("First and Fifth at their wall", ch.walled.size === 2 && [...ch.walled.keys()].every((n) => wallOf(made.characters.find((c) => c.name === n)!, ch.to!, made) === 15), [...ch.walled.values()].join(", ") || "none");
  // 1. the rate before the wall, as the property says it: the goal's XP from the wall at the XP an hour of the level under it
  for (const id of ch.walled.values()) {
    const who = id.split(":")[1], f = made.characters.find((c) => c.name === who)!, hb = hoursToLevel("combat", 14, 15, made, f);
    let need = 0;
    for (let l = 15; l < ch.to!; l++) need += xp[l];
    const floor = W / ((need * hb) / xp[14]), mine = nodes.filter((n) => n.roots.includes(id));
    check(`${who} walled: every node of its chain at its goal's rate before the wall`, Number.isFinite(floor) && floor > 0 && mine.length > 0 && mine.every((n) => n.any * W >= floor * (1 - 1e-9)), `${mine.length} nodes, the least ${Math.min(...mine.map((n) => n.any * W)).toPrecision(4)} pts an hour (× W), the goal's before the wall ${floor.toPrecision(4)}`);
    const lost: string[] = [];
    let pairs = 0;
    for (const c of made.characters) {
      const cs = candidatesOf(c.name, made, BOOK, () => {}).cands, chain = cs.filter((x) => x.serves === id);
      // every achievement and lane-goal candidate of its decision, its points an hour just under the floor (its own where lower)
      const low = cs.filter((x) => !ch.ids.has(x.serves) && (x.serves.startsWith("ach:") || (x.serves.startsWith("lvl:") && !x.serves.includes(":combat:"))))
        .map((x) => { const any = Math.min(x.any, floor * 0.999); return { ...x, any, fit: x.fit > 0 ? Math.min(x.fit, any) : 0 }; });
      if (!chain.length || !low.length) continue;
      pairs++;
      const won = choose([...chain, ...low])!.c;
      if (!chain.includes(won)) lost.push(`${c.name}: ${won.target.key} (${won.serves})`);
    }
    check(`${who} walled: its chain outranks the achievements and lane goals under that rate`, pairs > 0 && !lost.length, `${pairs} characters with both${lost.length ? `; lost to ${lost.join(", ")}` : ""}`);
  }
  // 2. pooled: a piece under both walled roots
  const roots = (c: Chains, w: World, code: string, ids: string[]) => ids.map((id) => {
    const f = w.characters.find((x) => x.name === id.split(":")[1])!, k = chainOf(f, c.to!, w, poolOf(c.to! - 5));
    return { G: k.wall!.G + k.gateH, t: k.t, H: k.H, own: makeHours(new Map([[code, k.wall!.pieces.get(code)!]]), f, k.world, true).G };
  });
  const shared = ch.pieces.find((p) => p.roots.length === 2);
  if (!shared) check("a piece under two roots", false, `pieces ${ch.pieces.map((p) => p.key).join(", ") || "none"}`);
  else {
    const rs = roots(ch, made, shared.code, shared.roots), want = pooled(rs, calH).any, alone = Math.max(...rs.map(rateOf));
    check("the pooled score of a piece under two waiting roots", Math.abs(shared.any - want) <= 1e-9 * want && rs.every((r) => r.t === 0) && want > alone, `${shared.key} under ${shared.roots.join(", ")}: ${shared.any.toPrecision(6)}, the formula ${want.toPrecision(6)}, the more of the roots alone ${alone.toPrecision(6)}`);
    // 3. the same fighters a level under that wall: no root waits, the look-ahead's discount
    const under = priced(14), cu = chainsOf(under, BOOK), p = cu.pieces.find((x) => x.code === shared.code && x.roots.length === 2);
    if (!p) check("the shared piece a level under the wall", false, `pieces ${cu.pieces.map((x) => x.key).join(", ") || "none"}`);
    else {
      const ru = roots(cu, under, p.code, p.roots), b = pooled(ru, calH).any, a = pooled(ru.map((r) => ({ ...r, t: 0 })), calH).any;
      check("no root waiting: priced by the look-ahead's discount, never by A", !cu.walled.size && ru.every((r) => r.t > 0) && Math.abs(p.any - b) <= 1e-9 * b && b < a, `at combat 14: walled ${cu.walled.size}, t ${ru.map((r) => r.t.toFixed(1)).join(" / ")} h; ${p.any.toPrecision(6)}, the formula ${b.toPrecision(6)}, at t 0 ${a.toPrecision(6)}`);
    }
  }
}
console.log(failed ? `FAILED (${failed})` : "OK");
process.exit(failed ? 1 : 0);
