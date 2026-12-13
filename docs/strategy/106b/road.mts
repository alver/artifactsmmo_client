// Task 106b (B): the workers' road to combat 45 and 50 at a farmed boss, counted by hand over party.ts partyPlan's fights (the
// forward model has no farmed boss). --boss a,b: at each pair of levels the first boss of the list that admits the party and pays
// every worker below 50 (the priestess pays only while the party's average is at most 45; rosenblood to 49 — fights.md):
//   one at a time — First, Fifth and the worker, the worker at each level L from its own to 49 (reach.ts chAt: +5 max HP a level,
//                   its pool as held): the party "held" (party.ts partyPlan(…, "held"), as the party's step solves it);
//   together      — one 50 (First) and two workers, both levelling at once (the levels moved together: at each pair of levels a
//                   solve; a worker at 50 stays in as the second 50 for the other).
// Each level: XP a win = xp.ts fightXp(boss, the party's average level rounded down, the worker's set's wisdom); s a win =
// party.ts partyCycle; the hours = the XP left in the level ÷ (XP a win × 3600 ÷ s a win). The XP to a level: the atlas's
// xpNeeded, the worker's XP in hand counted. Days at 6, 12 and 18 party hours a day. What falls on the way: the first kill
// (blood_of_the_cursed), elemental pages (each member rolls its own, 1 in 50: elementary_book's 30), the potions and the food the
// wins drink against the bank's stock, and the potions beyond it at their chain (party.ts potSec: the field to the brew). --base <road.jsonl> (forward.mts on the stage as it stands): each worker's 14 days by
// rule, what its party hours would take from.
//   node --import tsx docs/strategy/106b/road.mts [--world <file>] [--boss rosenblood|goblin_priestess,rosenblood] [--base <road.jsonl>] [--json <out>]
import { existsSync, readFileSync, writeFileSync } from "node:fs";
(globalThis as { localStorage?: unknown }).localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 };
(globalThis as { fetch: unknown }).fetch = () => Promise.reject(new Error("no request"));
const { setDataReader } = await import("../../../src/catalog/load");
const { loadCatalog, item, monster: monsterOf } = await import("../../../src/catalog");
const { atlas, loadAtlas } = await import("../../../src/catalog/atlas");
const { DEFAULTS } = await import("../../../src/plan/planner/config");
const { partyPlan, partyCycle, potSec } = await import("../../../src/plan/planner/party");
const { chAt } = await import("../../../src/plan/planner/reach");
const { fightXp, wisdomOf } = await import("../../../src/plan/xp");
import type { PartyPlan } from "../../../src/plan/planner/party";
import type { World } from "../../../src/plan/planner/types";
setDataReader(async (n) => JSON.parse(readFileSync(`public/data/${n}.json`, "utf8")));
await loadCatalog(); await loadAtlas();
const arg = (k: string): string | undefined => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const raw = (JSON.parse(readFileSync(arg("--world") ?? "D:/Temp/ammo-106b/world-live.json", "utf8")) as { world: World }).world;
const world: World = { ...raw, current: {}, config: { ...DEFAULTS, ...raw.config, on: { ...DEFAULTS.on, ...raw.config.on } } as World["config"] };
const BOSSES = (arg("--boss") ?? "rosenblood").split(","), BOSS = BOSSES.join(" then ");
const need = atlas()!.xpNeeded as number[];
const SALMON = (item("cooked_salmon")?.effects ?? []).find((e) => e.code === "heal")!.value;
const bank = (c: string): number => world.bank.reduce((t, b) => t + (b.code === c ? b.quantity : 0), 0);
const ch0 = (n: string) => world.characters.find((c) => c.name === n)!;
const fmt = (x: number, d = 0): string => (!Number.isFinite(x) ? "∞" : x.toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d }));
const say = (s = ""): void => console.log(s);

/** The party with the workers at `levels` (the others as they are), held; its rate for each worker. */
type At = { boss: string; plan?: PartyPlan; cycle: number; xp: Record<string, number>; rate: Record<string, number>; pots: Record<string, number>; food: number; p: number };
const memo = new Map<string, At>();
function at(names: string[], levels: Record<string, number>, boss: string): At {
  const m = monsterOf(boss)!;
  const key = `${boss}:` + names.map((n) => `${n}@${levels[n] ?? ch0(n).level}`).join(",");
  const had = memo.get(key);
  if (had) return had;
  const w: World = { ...world, characters: world.characters.map((c) => (levels[c.name] != null ? chAt(c, levels[c.name]) : c)) };
  const plan = partyPlan(w, names, boss, {}, "held");
  let r: At = { boss, plan, cycle: Infinity, xp: {}, rate: {}, pots: {}, food: 0, p: plan?.p ?? 0 };
  if (plan?.admitted) {
    const avg = Math.floor(plan.members.reduce((s, x) => s + x.level, 0) / plan.members.length), cycle = partyCycle(w, plan);
    const xp = Object.fromEntries(plan.members.map((x) => [x.name, x.level >= 50 ? 0 : fightXp(m.level, m.hp, m.type, avg, wisdomOf(x.codes))]));
    const pots: Record<string, number> = {};
    for (const x of plan.members) for (const [c, q] of Object.entries(x.use)) if (q > 0) pots[c] = (pots[c] ?? 0) + q;
    r = { boss, plan, cycle, xp, rate: Object.fromEntries(Object.entries(xp).map(([n, v]) => [n, (v * 3600) / cycle])), pots, food: plan.hpPerWin / SALMON, p: plan.p };
  }
  memo.set(key, r);
  return r;
}

type Track = { name: string; L: number; x: number; h45?: number; h50?: number };
type Run = { names: string[]; workers: Track[]; h: number; wins: Record<string, number>; hours: Record<string, number>; pages: number; pots: Record<string, number>; food: number; stall?: string; levels: { h: number; who: string; L: number; boss: string; p: number; cycle: number; xp: number }[]; pagesAt?: number };
/** The party's road: the workers' levels moved together until each is 50 (or the party is no longer admitted). */
function road(names: string[], workers: string[]): Run {
  const ws: Track[] = workers.map((n) => ({ name: n, L: ch0(n).level, x: ch0(n).xp }));
  const run: Run = { names, workers: ws, h: 0, wins: {}, hours: {}, pages: 0, pots: {}, food: 0, levels: [] };
  for (let guard = 0; guard < 200 && ws.some((t) => t.L < 50); guard++) {
    const lv = Object.fromEntries(ws.map((t) => [t.name, t.L]));
    const tried = BOSSES.map((b) => at(names, lv, b));
    const a = tried.find((x) => x.plan?.admitted && ws.every((t) => t.L >= 50 || x.rate[t.name] > 0));
    if (!a) { run.stall = `${tried.map((x) => `${x.boss} ${Math.round(x.p * 100)}%${x.plan?.admitted ? ", no XP" : ""}`).join(", ")} at ${ws.map((t) => `${t.name} ${t.L}`).join(", ")}`; break; }
    const left = ws.filter((t) => t.L < 50).map((t) => ({ t, h: (need[t.L] - t.x) / a.rate[t.name] }));
    const dt = Math.min(...left.map((o) => o.h)), wins = (dt * 3600) / a.cycle;
    for (const t of ws) if (t.L < 50) t.x += a.rate[t.name] * dt;
    run.h += dt; run.wins[a.boss] = (run.wins[a.boss] ?? 0) + wins; run.hours[a.boss] = (run.hours[a.boss] ?? 0) + dt; run.food += wins * a.food;
    const PAGE = (monsterOf(a.boss)!.drops ?? []).find((d) => d.code === "elemental_page")?.rate;
    if (PAGE) { const before = run.pages; run.pages += (wins * names.length) / PAGE; if (before < 30 && run.pages >= 30) run.pagesAt = run.h - ((run.pages - 30) * PAGE * a.cycle) / names.length / 3600; }
    for (const [c, q] of Object.entries(a.pots)) run.pots[c] = (run.pots[c] ?? 0) + q * wins;
    for (const t of ws) if (t.L < 50 && t.x >= need[t.L] - 1e-6) {
      run.levels.push({ h: run.h, who: t.name, L: t.L, boss: a.boss, p: a.p, cycle: a.cycle, xp: a.xp[t.name] });
      t.x = 0; t.L++;
      if (t.L === 45) t.h45 = run.h;
      if (t.L === 50) t.h50 = run.h;
    }
  }
  return run;
}

const days = (h?: number): string => (h == null ? "—" : [6, 12, 18].map((d) => fmt(h / d, 1)).join(" / "));
const ONE = ["Second", "Fourth", "Third"], PAIR = ["First", "Fifth"];
/** The potions a road drinks, the bank's stock against them, and those beyond it at their chain (potSec), in hours. */
const potsOf = (r: Run): string => {
  const ps = Object.entries(r.pots).filter(([, q]) => q >= 0.5);
  if (!ps.length) return "none";
  const brew = ps.reduce((t, [c, q]) => t + (Math.max(0, q - bank(c)) * potSec(world, c)) / 3600, 0);
  return `${ps.map(([c, q]) => `${fmt(q)} ${c.replace(/_potion$/, "")} (${fmt(bank(c))})`).join(", ")}; beyond the bank **${fmt(brew)} h** of chain`;
};
const bosses = (r: Run): string => Object.entries(r.hours).map(([b, h]) => `${b} ${fmt(h, 1)} h, ${fmt(r.wins[b])} wins`).join("; ");
const t0 = Date.now();
say(`# 106b B — the workers' road to combat 45 and 50: ${BOSS}`);
say("");
say(`Written by \`docs/strategy/106b/road.mts\` from the World of the copy taken ${new Date(world.now).toISOString().slice(0, 16)}Z (\`mkworld.mts\`). A hand count over the party's fights (\`party.ts partyPlan(…, "held")\` at each level of the worker, \`reach.ts chAt\`; the forward model has no farmed boss): at each level the first boss of [${BOSSES.join(", ")}] that admits the party and pays every worker below 50; the XP a win by \`xp.ts fightXp\` at the party's average level rounded down (×0.7 from 6 levels above the boss, nothing past 10) with the worker's set's wisdom, the seconds a win by \`partyCycle\`, the potions by each member's \`use\` (beyond the bank's stock at their chain, \`party.ts potSec\`). ${ONE.map((n) => `${n} ${ch0(n).level} (${fmt(ch0(n).xp)} of ${fmt(need[ch0(n).level])})`).join(", ")}. Days at 6 / 12 / 18 party hours a day.`);
say("");
const runs: Run[] = [];
say("## One at a time: First, Fifth and the worker");
say("");
say("| worker | h to 45 | h to 50 | days to 50 at 6 / 12 / 18 h | the 50s' hours (each) | where | XP a win, by level | p, s a win, by level | potions (the bank's) | salmon | 30 pages at |");
say("|---|---|---|---|---|---|---|---|---|---|---|");
for (const n of ONE) {
  const r = road([...PAIR, n], [n]);
  runs.push(r);
  const t = r.workers[0];
  say(`| ${n} ${ch0(n).level} | ${fmt(t.h45 ?? NaN, 1)} | ${fmt(t.h50 ?? NaN, 1)}${r.stall ? ` (stops: ${r.stall})` : ""} | ${days(t.h50)} | ${fmt(r.h, 1)} | ${bosses(r)} | ${r.levels.map((l) => `${l.L}: ${l.xp}`).join(", ")} | ${r.levels.map((l) => `${l.L}: ${Math.round(l.p * 100)}% ${Math.round(l.cycle)} s`).join(", ")} | ${potsOf(r)} | ${fmt(r.food)} | ${r.pagesAt ? `${fmt(r.pagesAt, 1)} h` : "—"} |`);
}
const all = runs.reduce((t, r) => t + r.h, 0);
say("");
say(`All three in turn: **${fmt(all, 1)} h** of the party — of each 50 too (${days(all)} days at 6 / 12 / 18 h).`);
say("");
say("## Together: one 50 and two workers (the other 50 free)");
say("");
say("| party | h to 45 (each worker) | h to 50 (each worker) | days to the last 50 at 6 / 12 / 18 h | the 50's hours | where | potions (the bank's) | salmon | 30 pages at |");
say("|---|---|---|---|---|---|---|---|---|");
const pairs: [string, string][] = [["Second", "Fourth"], ["Second", "Third"], ["Fourth", "Third"]];
for (const [a, b] of pairs) {
  const r = road(["First", a, b], [a, b]);
  runs.push(r);
  say(`| First + ${a} + ${b} | ${r.workers.map((t) => `${t.name} ${fmt(t.h45 ?? NaN, 1)}`).join(", ")} | ${r.workers.map((t) => `${t.name} ${fmt(t.h50 ?? NaN, 1)}`).join(", ")}${r.stall ? ` (stops: ${r.stall})` : ""} | ${days(r.h)} | ${fmt(r.h, 1)} | ${bosses(r)} | ${potsOf(r)} | ${fmt(r.food)} | ${r.pagesAt ? `${fmt(r.pagesAt, 1)} h` : "—"} |`);
}
say("");
say("The levels of the together runs (at the level-up: the hour, who, the level left, the boss, p, s a win, its XP a win):");
for (const r of runs.slice(ONE.length)) say(`- ${r.names.join(" + ")}: ${r.levels.map((l) => `${fmt(l.h, 1)} h ${l.who} ${l.L}→${l.L + 1} (${l.boss}, ${Math.round(l.p * 100)}%, ${Math.round(l.cycle)} s, ${l.xp})`).join("; ")}`);
// each worker's 14 days on the stage as it stands (the forward model), what the party's hours would take from
const base = arg("--base");
if (base && existsSync(base)) {
  const recs = readFileSync(base, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
  say("");
  say(`## What the workers do meanwhile (the forward model, 14 days, the stage as it stands: \`${base.split(/[\\/]/).pop()}\`)`);
  say("");
  say("| worker | hours by rule (14 days) | the main works (h) | ore mined |");
  say("|---|---|---|---|");
  for (const n of ONE) {
    const st = recs.filter((r) => r.k === "step" && r.who === n);
    const by = new Map<string, number>(), work = new Map<string, number>();
    for (const s of st) { by.set(s.rule ?? "?", (by.get(s.rule ?? "?") ?? 0) + s.hours); const w = `${s.kind ?? "?"} ${s.code ?? s.monster ?? ""}`.trim(); work.set(w, (work.get(w) ?? 0) + s.hours); }
    const ore = st.filter((s) => s.code === "mithril_ore" || s.code === "mithril_rocks").reduce((t, s) => t + (s.units ?? 0), 0);
    say(`| ${n} | ${[...by].sort((x, y) => y[1] - x[1]).map(([k, v]) => `${k} ${fmt(v)}`).join(", ")} | ${[...work].sort((x, y) => y[1] - x[1]).slice(0, 5).map(([k, v]) => `${k} ${fmt(v)}`).join(", ")} | ${ore ? fmt(ore) : "—"} |`);
  }
}
say("");
say(`(${Math.round((Date.now() - t0) / 1000)} s)`);
if (arg("--json")) writeFileSync(arg("--json")!, JSON.stringify({ t: new Date(world.now).toISOString(), boss: BOSS, runs }, (_, v) => (v === Infinity ? null : v), 1));
