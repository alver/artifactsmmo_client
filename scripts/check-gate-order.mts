// Task 087 (C): the crafts' gates in one order — stage 5's `gateOrder` ["jewelrycrafting", "gearcrafting", "weaponcrafting"] on the
// live World of 12-05 11:19 UTC (scripts/fixtures/world-2026-12-05-1119.json: weaponcrafting 36 (Second), gearcrafting 38 (Third),
// jewelrycrafting 39 (Fourth), First and Fifth at 50), the market off, nothing running, the spawns' stocks banked:
//   1. the parser keeps the list and names a code that is no gear craft, or one named twice;
//   2. the field left out: every decision as on 086 (pinned below: d955b87's five steps on this World, the kit's Enhanced Health ask
//      gone with task 089), no stage gate, the
//      rank among the gates the count of pieces (080's);
//   3. with the list: First's and Fifth's `kit` leaf is jewelrycrafting's (its parent `train:jewelrycrafting`), the gate in hand
//      jewelrycrafting 39 → 40;
//   4. with the list and First and Fifth away (a spawn's trip): a worker's free hand (rule `gate`) is jewelrycrafting's wherever it
//      has such a leaf — Second's; no worker takes a later gate's leaf beside one; the cooking holder keeps its fishing lane;
//   5. Fourth at 40: the capped fighters' kit leaf is gearcrafting's, the gate in hand gearcrafting 38 → 40;
//   6. a batch of gold rings banked: Fourth's own train step (rule `gate`, a train step of jewelrycrafting);
//   7. the raid's kit short inside RAID_SOON_H (its window 21:00, Greater Health none banked): the capped fighters' kit leaf is
//      the raid's (`offer:kit:`), the order notwithstanding;
//   8. the market: two lines at equal worth, a purse for one — the first gate's is served whole, the other cut (marketOffers' rule 4).
// node --import tsx scripts/check-gate-order.mts [debug]
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { rank } from "../src/plan/planner/decide";
import * as S from "../src/plan/planner/stage";
import * as T from "../src/plan/planner/train";
import { marketOffers } from "../src/plan/planner/market";
import type { MarketNeed } from "../src/plan/planner/market";
import type { Stage, Step, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-05-1119.json", "utf8")) as { world: World }).world;
const debug = process.argv[2] === "debug";
const ORDER = ["jewelrycrafting", "gearcrafting", "weaponcrafting"];
// the spawns' stocks of 086's plans (Enhanced Health, antidote, water res) and of 087's (Minor Health, Health Potion) banked:
// no stock is asked, so a decision moves with the gate order alone
// task 136 (B): the emperor's Minor Health at its hour (a stack worn, the rest in the bag): 1,000, was 200
const STOCKS: Record<string, number> = { enhanced_health_potion: 252, antidote: 62, water_res_potion: 36, minor_health_potion: 1000, health_potion: 200 };
type O = { order?: boolean; bank?: Record<string, number>; level?: Record<string, Record<string, number>> };
const worldOf = (o: O = {}): World => {
  // task 136 (B): the emperor's stock is its hour now (a stack worn, the rest in the bag) — 1,000 of each held
  const want = { ...(o.order === false ? STOCKS : { minor_health_potion: 1000, health_potion: 1000 }), ...o.bank };
  const bank = fx.bank.filter((b) => !(b.code in want)).concat(Object.entries(want).filter(([, q]) => q > 0).map(([code, quantity]) => ({ code, quantity })));
  const stages = fx.stages!.map((s): Stage => (s.name.startsWith("5") && o.order !== false ? { ...s, gateOrder: ORDER } : s));
  const characters = fx.characters.map((c) => ({ ...c, ...(o.level?.[c.name] ?? {}) }));
  return { ...fx, characters, bank, stages, current: {}, market: undefined, config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"] };
};
const said = (s: Step): string => `${s.character}: [${s.reason?.rule}] ${s.target} (${s.parent ?? "-"}) — ${s.why.slice(0, 150)}`;
const fn = <F,>(m: object, k: string): F | undefined => (m as Record<string, unknown>)[k] as F | undefined; // d955b87 has none
const gateIn = (w: World): string => JSON.stringify(fn<(w: World) => unknown>(T, "gateInHand")?.(w) ?? null);
const cases: [string, boolean, string][] = [];

{
  const text = JSON.stringify({ stages: [{ name: "5", fighters: 50, gateOrder: ["jewelrycrafting", "mining", "gearcrafting", "jewelrycrafting"] }] });
  const p = S.parseStages(text);
  cases.push(["1. the parser keeps gateOrder, names a code that is no gear craft and one named twice", JSON.stringify(p.stages[0].gateOrder) === JSON.stringify(["jewelrycrafting", "gearcrafting"]) && p.unknown.length === 2, `${JSON.stringify(p.stages[0].gateOrder)}; ${p.unknown.join("; ")}`]);
}
// d955b87 (086) on worldOf({ order: false }): node --import tsx (086's worktree) D:\Temp\ammo-087\pin086.mts
// task 089 (B): d955b87's First and Fifth hunted eggs and Third gathered glowstem for "the raid's kit: Enhanced Health Potion ×539" —
// a potion off the stage's `potions` the kit's asks no longer take (087's decision 4): their next kit work, the coins; Third's fishing
// task 094 (A): Fourth's is the two Diamonds of the banked stones (rule `short`, the bank feeds them whole), ahead of 086's
// Professional Miner (`today`); task 117 (C): Second's is Cursed Wood, Blessed Victory's planks the bank feeds in part (25 of 34, rule
// `short`), ahead of its Professional Lumberjack (`today`)
const PIN: [string, string, string][] = [["First", "src:tasks_coin", "kit"], ["Second", "ach:cursed_wood_blessed_victory:0", "short"], ["Third", "lvl:fishing:50", "fed"], ["Fourth", "ach:diamond_in_the_sky:0", "short"], ["Fifth", "src:tasks_coin", "kit"]];
{
  const w = worldOf({ order: false }), steps = PIN.map(([n]) => rank(n, w).step);
  const same = steps.every((s, i) => s.target === PIN[i][1] && s.reason?.rule === PIN[i][2]);
  const gates = fn<(w: World) => Map<string, unknown>>(T, "stageGates")?.(w).size ?? 0, rankOk = (fn<(w: World, l: string, n: number) => number>(S, "gateRank")?.(w, "gearcrafting", 3) ?? 3) === 3;
  cases.push(["2. the field left out: every decision as on 086, no stage gate, the rank the count", same && !gates && rankOk, `${steps.map(said).join(" · ")}; stage gates ${gates}`]);
}
const kitLeaf = (w: World, lane: string): { ok: boolean; text: string } => {
  const steps = ["First", "Fifth"].map((n) => rank(n, w).step);
  return { ok: steps.every((s) => s.reason?.rule === "kit" && s.parent === `train:${lane}`), text: steps.map(said).join(" · ") };
};
{
  const w = worldOf(), k = kitLeaf(w, "jewelrycrafting"), g = gateIn(w);
  cases.push(["3. with the list: First's and Fifth's kit leaf is jewelrycrafting's; the gate in hand jewelrycrafting 39 → 40", k.ok && /"lane":"jewelrycrafting","holder":"Fourth","level":39,"gate":40/.test(g), `${k.text} · in hand ${g}`]);
}
{
  // the capped fighters away (on a spawn's trip: World.away) — their kills are the workers' free hands
  const w: World = { ...worldOf(), away: { First: "event", Fifth: "event" } };
  const rows = ["Second", "Third", "Fourth"].map((n) => {
    const r = rank(n, w), top = Math.max(0, ...r.supply.map((c) => c.gate ?? 0)), mine = r.supply.find((c) => c.target.key === r.step.target);
    return { n, r, top, gate: r.step.reason?.rule === "gate" ? mine?.gate ?? 0 : undefined };
  });
  const ok = rows[0].gate === 4 && rows.every((x) => x.gate == null || x.gate >= x.top);
  cases.push(["4. the 50s away: a worker's free hand is jewelrycrafting's (Second's), none takes a later gate's leaf beside one; the cooking holder keeps its lane", ok,
    rows.map((x) => `${said(x.r.step)} (its gate rank ${x.gate ?? "-"} of ${x.top})`).join(" · ")]);
}
{
  const w = worldOf({ level: { Fourth: { jewelrycrafting_level: 40, jewelrycrafting_xp: 0 } } }), k = kitLeaf(w, "gearcrafting"), g = gateIn(w);
  cases.push(["5. Fourth at 40: the kit leaf is gearcrafting's, the gate in hand gearcrafting 38 → 40", k.ok && /"lane":"gearcrafting","holder":"Third","level":38,"gate":40/.test(g), `${k.text} · in hand ${g}`]);
}
{
  // a batch of gold rings (the loop's: half a bag of direct materials) banked
  // task 142: the banked Gold Rings no unpinned solve wears are the tidy's first — out, so the rule tested decides
  const runs = 10, BATCH = { gold_bar: 6 * runs, dead_wood_plank: 3 * runs, wolf_bone: 3 * runs, vampire_blood: 3 * runs, skeleton_bone: 3 * runs, gold_ring: 0 };
  const s = rank("Fourth", worldOf({ bank: BATCH })).step;
  cases.push(["6. a batch of gold rings banked: Fourth's own train step (rule `gate`)", s.reason?.rule === "gate" && s.work.kind === "train" && s.target.startsWith("lvl:jewelrycrafting:"), said(s)]);
}
{
  const w = worldOf({ bank: { greater_health_potion: 0 } }), rs = ["First", "Fifth"].map((n) => rank(n, w)), kit = rs.map((r) => r.supply.find((c) => c.target.key === r.step.target)?.kit);
  cases.push(["7. the raid's kit short inside 36 h: the capped fighters' kit leaf is the raid's (a dated leaf)", rs.every((r, i) => r.step.reason?.rule === "kit" && kit[i] === 2), rs.map((r, i) => `${said(r.step)} (kit ${kit[i]})`).join(" · ")]);
}
{
  // two lines of one code at one ask (equal worth), for the weaponcrafting gate (rank 2) and the jewelrycrafting gate (rank 4): the
  // purse holds one — the first gate's is served, the other wanted
  const w0 = worldOf(), ref = { price: 1, n: 20, from: "trades" as const };
  const w: World = { ...w0, bankGold: 5_000 + 30, market: { orders: [{ id: "a", code: "skeleton_bone", price: 1, quantity: 50, account: "x" }], refs: { skeleton_bone: ref }, spent: 0, account: "us" } };
  const need = (key: string, lane: string, gate: number): MarketNeed => ({ key, code: "skeleton_bone", units: 25, label: `${lane} (the check's)`, fit: 0.1, any: 0.1, via: [`train:${lane}`], chain: 10, gate });
  const offers = marketOffers(w, "Second", [need("src:skeleton_bone", "weaponcrafting", 2), need("src:skeleton_bone#j", "jewelrycrafting", 4)]);
  const j = offers.find((o) => o.key.endsWith("#j")), wc = offers.find((o) => !o.key.endsWith("#j"));
  cases.push(["8. the market: at equal worth the first gate's line is served first, whole; the later one cut to what is left", j?.rule === 0 && j.units === 25 && (wc?.rule === 4 || (wc?.units ?? 0) < 25), offers.map((o) => `${o.key} (gate ${o.gate}) rule ${o.rule}: ${o.why.slice(0, 120)}`).join(" · ")]);
}

let failed = 0;
for (const [name, ok, detail] of cases) { if (!ok) failed++; console.log(`${ok ? "ok  " : "FAIL"} ${name}\n     ${debug || !ok ? detail : detail.slice(0, 400)}`); }
console.log(failed ? `check-gate-order: ${failed} of ${cases.length} failed` : `check-gate-order: ${cases.length} cases ok`);
process.exit(failed ? 1 : 0);
