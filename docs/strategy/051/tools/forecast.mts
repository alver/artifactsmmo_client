// Task 051, A.1: the forecast against the night. Every fight step of the journal (logs/journal/<day>.jsonl) against the named
// monsters, grouped by fighter, monster, combat level and the set the step wore (the step's `wear`; the `loss` records carry
// the set really worn and are checked against it), put to the working tree's simulator: the rolled win rate p over N fights
// against the wins the `end` records counted, the binomial tail of so few wins at that p, and the turns of the lost fights (the
// `loss` records) against the simulator's. Reads logs/journal/, logs/world/ and public/data/; writes nothing, makes no request.
//   node --import tsx docs/strategy/051/tools/forecast.mts [--days 2026-11-29,2026-11-30] [--monsters goblin_guard,cursed_tree] [--n 20000]
import { readFileSync } from "node:fs";
import { join } from "node:path";
(globalThis as any).localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 };
const { setDataReader } = await import("../../../../src/catalog/load.ts");
const cat = await import("../../../../src/catalog/index.ts");
const { applyGear, baseStats } = await import("../../../../src/sim/stats.ts");
const { simulate } = await import("../../../../src/sim/combat.ts");
const { chAt } = await import("../../../../src/plan/planner/reach.ts");

const ROOT = join(import.meta.dirname, "../../../..");
setDataReader(async (n: string) => JSON.parse(readFileSync(join(ROOT, "public/data", `${n}.json`), "utf8")));
await cat.loadCatalog();
const arg = (k: string, d: string): string => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const DAYS = arg("--days", "2026-11-29,2026-11-30").split(",");
const MONSTERS = new Set(arg("--monsters", "goblin_guard,cursed_tree").split(","));
const N = Number(arg("--n", "20000"));

type Rec = { t: string; k: string; who: string; [x: string]: any };
const recs: Rec[] = DAYS.flatMap((d) => readFileSync(join(ROOT, "logs/journal", `${d}.jsonl`), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)));
const snap = JSON.parse(readFileSync(join(ROOT, "logs/world", `${DAYS[0]}.json`), "utf8")).world;
const level = new Map<string, number>(snap.characters.map((c: any) => [c.name, c.level]));
const SLOTS = ["weapon", "rune", "shield", "helmet", "body_armor", "leg_armor", "boots", "ring1", "ring2", "amulet", "artifact1", "artifact2", "artifact3", "utility1", "utility2"];

type Group = { who: string; monster: string; lv: number; codes: string[]; fights: number; wins: number; lossTurns: number[]; mismatch: number; forecast: number[] };
const groups = new Map<string, Group>();
const open = new Map<string, { g: Group; t: string }>(); // a step in flight, by fighter
for (const r of recs) {
  if (r.k === "level" && r.skill === "combat") level.set(r.who, r.lv);
  if (r.k === "step" && r.work?.kind === "kill" && MONSTERS.has(r.work.monster) && r.wear) {
    const codes = SLOTS.map((s) => r.wear[s]).filter(Boolean);
    const lv = level.get(r.who)!;
    const key = `${r.who}|${r.work.monster}|${lv}|${codes.join(",")}`;
    if (!groups.has(key)) groups.set(key, { who: r.who, monster: r.work.monster, lv, codes, fights: 0, wins: 0, lossTurns: [], mismatch: 0, forecast: [] });
    open.set(r.who, { g: groups.get(key)!, t: r.t });
    const m = /wins (\d+)% of fights/.exec(r.why ?? "");
    if (m) groups.get(key)!.forecast.push(Number(m[1]));
  } else if (r.k === "step") open.delete(r.who);
  const o = open.get(r.who);
  if (!o) continue;
  if (r.k === "loss" && r.monster === o.g.monster) {
    o.g.lossTurns.push(r.turns);
    const worn = new Set(r.set as string[]);
    if (o.g.codes.some((c) => !worn.has(c) && c !== "satchel")) o.g.mismatch++;
  }
  if (r.k === "end" && r.fight) { o.g.fights += r.fight.fights; o.g.wins += r.fight.wins; open.delete(r.who); }
}

/** mulberry32, as monte.ts: the same numbers in every process. */
function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** P(X ≤ k) for X ~ Binomial(n, p). */
function tail(n: number, k: number, p: number): number {
  let s = 0, c = 1;
  for (let i = 0; i <= n; i++) { if (i > 0) c = (c * (n - i + 1)) / i; if (i <= k) s += c * p ** i * (1 - p) ** (n - i); }
  return s;
}
const median = (a: number[]): number => { const b = [...a].sort((x, y) => x - y); return b.length ? (b.length % 2 ? b[(b.length - 1) / 2] : (b[b.length / 2 - 1] + b[b.length / 2]) / 2) : NaN; };

const rows: string[] = ["| fighter | monster | level | set (legs, boots) | HP | forecast | fights | won | rate | sim p | P(≤ won) | loss turns, play | loss turns, sim | HP lost a win, sim |", "|---|---|---|---|---|---|---|---|---|---|---|---|---|---|"];
let tf = 0, tw = 0, tp = 0;
for (const g of groups.values()) {
  if (!g.fights) continue;
  const ch = snap.characters.find((c: any) => c.name === g.who);
  const f = applyGear(baseStats(chAt(ch, g.lv)), g.codes.filter((c) => c !== "satchel"));
  const m = cat.monster(g.monster)!;
  const rng = seeded(0x51 + g.lv);
  let wins = 0, lostHp = 0;
  const simLoss: number[] = [];
  for (let i = 0; i < N; i++) {
    const r = simulate(f, m, { rng });
    if (r.win) { wins++; lostHp += f.stats.hp - r.hpRemaining; } else simLoss.push(r.turns);
  }
  const p = wins / N;
  tf += g.fights; tw += g.wins; tp += p * g.fights;
  const legs = g.codes.find((c) => /legs|pants|platelegs|skirt|jean/.test(c)), boots = g.codes.find((c) => /boots/.test(c));
  rows.push(`| ${g.who} | ${g.monster} | ${g.lv} | ${legs}, ${boots}${g.mismatch ? ` (${g.mismatch} losses in another set)` : ""} | ${f.stats.hp} | ${[...new Set(g.forecast)].join("/")}% | ${g.fights} | ${g.wins} | ${(100 * g.wins / g.fights).toFixed(0)}% | ${(100 * p).toFixed(1)}% | ${tail(g.fights, g.wins, p).toFixed(3)} | ${g.lossTurns.length ? `${median(g.lossTurns)} (${Math.min(...g.lossTurns)}–${Math.max(...g.lossTurns)}, n ${g.lossTurns.length})` : "—"} | ${simLoss.length ? `${median(simLoss)} (${Math.min(...simLoss)}–${Math.max(...simLoss)})` : "—"} | ${Math.round(lostHp / Math.max(1, wins))} |`);
}
console.log(rows.join("\n"));
console.log(`\nall: ${tw} won of ${tf} (${(100 * tw / tf).toFixed(1)}%), the simulator expects ${tp.toFixed(1)} (${(100 * tp / tf).toFixed(1)}%); N ${N} rolled fights a row`);
