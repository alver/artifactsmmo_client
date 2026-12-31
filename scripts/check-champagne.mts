// Task 144: the Champagne — bought for Star Dust at the Nomadic Merchant, drunk only where a stage line names it. On the 12-30 00:00
// snapshot (scripts/fixtures/world-2026-12-30-0000.json) with the five Altar Totems banked and a_peaceful_island listed (Fifth's next kill
// is its sandwarden, 94.5% on Health Boost alone):
//   1. A: the stage's `"merchant": { "champagne": { "count": 600, "keep": 0 } }` and 966 Star Dust banked, the merchant up — its order
//      buys 600 for 600 dust and no gold (the stage's interrupt: a batch as a 213-item bag holds the dust and the bottles); with a keep of
//      500 it buys 466; a line a code no event's merchant sells for another currency is left out, named; with the merchant down nothing
//      waits for it — the five decisions are the same with the line and without;
//   2. B: 100 bottles banked and no line naming them — no fight alone (every hero's step, Fifth's and First's solves at the sandwarden,
//      the scorpion, the snake and the two dragons), no task's fight, no raid (the Sun's and the Fairy's plans of every pair and trio) and
//      no farm (the Empress's trio, held) takes one;
//   3. `alone.sandwarden` naming it, 600 banked: Fifth's sandwarden step takes its bottles and its verdict is 142's E.4 (100%, 540 s a win,
//      within the step's walk); its task's fight at the sandwarden takes none; the Sun's and the Fairy's plans are the same with the bottles
//      banked and without; the Empress's trio takes one only where `party.farm` names it for her;
//   4. a named fight with no bottle banked is planned without it, as with no line.
// On the start (9701c32) 1, 2 and 3 fail (no purchase for another currency; a banked bottle in every fight alone's pool).
//   npm run check -- check-champagne
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { rank, coinCandFor } from "../src/plan/planner/decide";
import { stocksOf } from "../src/plan/planner/consumables";
import { planRec } from "../src/plan/planner/reach";
import { partyPlan, raidPlan } from "../src/plan/planner/party";
import { parseStages } from "../src/plan/planner/stage";
import { dayLeft } from "../src/plan/planner/stock";
import { isOn } from "../src/plan/planner/gates";
import { merchantOrder } from "../src/plan/events";
import * as supply from "../src/plan/planner/supply";
import type { Parent } from "../src/plan/planner/supply";
import type { Character } from "../src/types/api";
import type { Stage, Step, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const C = "champagne", DUST = "star_dust", TRIO = ["First", "Second", "Fifth"], NAMES = ["First", "Second", "Third", "Fourth", "Fifth"];
const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-30-0000.json", "utf8")) as { world: World }).world;
const LAST = fx.stages!.length - 1;
/** The snapshot, five totems banked, a_peaceful_island listed; `champ` bottles and `dust` banked; `line` laid on the stage in force; `raids` false:
 *  no raid's window kept (142's E.4: a fight alone on the whole bank — with it the Sun's window keeps the Health Boost). */
function worldOf(o: { champ?: number; dust?: number; line?: Partial<Stage>; raids?: false } = {}): World {
  const bank = new Map(fx.bank.map((b) => [b.code, b.quantity]));
  bank.set("altar_totem", 5);
  bank.set(DUST, o.dust ?? 0); // no dust: no star trip (the fixture holds three stars)
  bank.set(C, o.champ ?? 0);
  const stages = fx.stages!.map((s, i) => (i !== LAST ? s : { ...s, achievements: [...(s.achievements ?? []), "a_peaceful_island"], ...o.line }));
  const w: World = { ...fx, stages, current: {}, market: undefined, events: [], raidPlans: undefined, raidSplits: undefined, ...(o.raids === false ? { raids: undefined } : {}),
    bank: [...bank].filter(([, q]) => q > 0).map(([code, quantity]) => ({ code, quantity })), config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"] };
  return { ...w, stocks: stocksOf(w) };
}
const st = fx.stages![LAST];
const NAMED: Partial<Stage> = { alone: { ...st.alone, sandwarden: [...(st.alone?.sandwarden ?? []), C] } };
const ch = (w: World, n: string): Character => w.characters.find((c) => c.name === n)!;
const has = (o: Record<string, unknown> | undefined): boolean => !!o && Object.entries(o).some(([k, v]) => k === C || v === C);
const cases: [string, boolean, string][] = [];
const red = typeof (supply as { tradeBuys?: unknown }).tradeBuys !== "function";

// ── 1. A: the purchase ──
{
  const order = (w: World) => {
    const buys = red ? [] : supply.tradeBuys(w).filter((b) => b.npc === "nomadic_merchant" && b.qty > 0).map((b) => ({ code: b.code, qty: b.qty, price: b.price, currency: b.currency }));
    return merchantOrder("nomadic_merchant", w.bank, w.bankGold, w.characters, {}, () => false, 213, w.characters.filter((c) => isOn(c.name, w)), buys, [], dayLeft(w));
  };
  const sum = (o: ReturnType<typeof order>, kind: string, code: string): number => [...(o?.items ?? []), ...(o?.stage ?? [])].reduce((t, it) => t + (it.kind === kind && (it as { code: string }).code === code ? (it as { quantity: number }).quantity : 0), 0);
  const gold = (o: ReturnType<typeof order>): boolean => [...(o?.items ?? []), ...(o?.stage ?? [])].some((it) => (it.kind === "withdraw" && it.code === "gold") || (it.kind === "buy" && it.code !== C));
  const a = order(worldOf({ dust: 966, line: { trades: { [C]: { count: 600, keep: 0 } } } })), b = order(worldOf({ dust: 966, line: { trades: { [C]: { count: 600, keep: 500 } } } }));
  const batches = (a?.stage ?? []).filter((it) => it.kind === "buy").map((it) => (it as { quantity: number }).quantity);
  // the validator: the line as the chat writes it
  const parsed = parseStages(JSON.stringify({ stages: [{ name: "5", fighters: 50, merchant: { [C]: { count: 600, keep: 0 }, backpack: { count: 1 }, piece_of_obsidian: { for: "x", max: 1, gold: 1 } } }] }));
  const p0 = parsed.stages?.[0];
  const w0 = worldOf({ dust: 966 }), w1 = worldOf({ dust: 966, line: { trades: { [C]: { count: 600, keep: 0 } } } });
  const steps = (w: World) => NAMES.map((n) => { const s = rank(n, w).step; return `${s.key} ${JSON.stringify(s.withdraw ?? {})}`; });
  const s0 = steps(w0), s1 = steps(w1);
  cases.push(["1. A: the merchant up, 966 dust and the line at 600 — its order buys 600 for 600 dust and no gold; with a keep of 500, 466; a code none sells for another currency named; the merchant down, the five decisions as without the line",
    !red && sum(a, "buy", C) === 600 && sum(a, "withdraw", DUST) === 600 && !gold(a) && sum(b, "buy", C) === 466 && sum(b, "withdraw", DUST) === 466 && !gold(b)
      && batches.every((q) => q <= 106) && JSON.stringify(p0?.trades) === JSON.stringify({ [C]: { count: 600, keep: 0 } }) && parsed.unknown.some((u) => u.includes("merchant.backpack (no event's merchant sells it for another currency)"))
      && s0.join("|") === s1.join("|") && !s1.some((s) => s.includes(C) || s.includes(DUST)),
    `600: ${a?.text ?? "no order"} (batches ${batches.join(", ")}); keep 500: ${b?.text ?? "no order"}; parsed ${JSON.stringify(p0?.trades)}, left out: ${parsed.unknown.join(" · ")}; the five ${s0.join("|") === s1.join("|") ? "the same" : `differ: ${s1.filter((x, i) => x !== s0[i]).join(" | ")}`}`]);
}

// ── 2. B: no line names it ──
const MONSTERS = ["sandwarden", "desert_scorpion", "sand_snake", "red_dragon", "baby_red_dragon"];
const taskOf = (w: World, n: string, monster: string): Step | undefined => {
  const c = { ...ch(w, n), task: monster, task_type: "monsters", task_total: 5, task_progress: 4 } as Character, ww = { ...w, characters: w.characters.map((x) => (x.name === n ? c : x)) };
  // a coins need's (a parent short of coins): the standing task gives back a monster behind a fare, the island's boat (task 096 B)
  const par = { key: "ach:check:0", label: "the check's parent", points: 1, fit: 1, any: 1, hours: 1, demand: [["tasks_coin", 5]] } as Parent;
  return coinCandFor(ww, c, undefined, () => ({}))(5, par, { key: "src:tasks_coin", points: 0, work: { kind: "task" }, left: 1, gates: [], filler: false }, [])?.step;
};
const raidsOf = (w0: World): string => {
  const out: string[] = [];
  for (const code of ["god_of_the_sun", "enchanted_fairy"]) {
    const w = { ...w0, now: fx.raids![code].next - 5 * 60_000 };
    for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) for (const p of [[NAMES[i], NAMES[j]], ...NAMES.slice(j + 1).map((k) => [NAMES[i], NAMES[j], k])]) {
      const pl = raidPlan(w, code, p)?.plan;
      out.push(pl ? JSON.stringify([code, p, pl.p, Math.round(pl.dmg), pl.members.map((x) => [x.name, x.codes, x.use])]) : `${code} ${p.join("+")} none`);
    }
  }
  return out.join("\n");
};
const empress = (w: World) => partyPlan({ ...w, raids: undefined }, TRIO, "sandwhisper_empress", {}, "held");
let raid0 = "";
{
  const w = worldOf({ champ: 100 }), w0 = worldOf(), ws = worldOf({ champ: 100, raids: false });
  const steps = [...NAMES.map((n) => rank(n, w).step), ...NAMES.map((n) => rank(n, ws).step)], solo = ["First", "Fifth"].flatMap((n) => MONSTERS.map((m) => [n, m, planRec(ch(ws, n), ws, m)] as const));
  const task = taskOf(ws, "Fifth", "sandwarden"), e = empress(w);
  raid0 = raidsOf(w0);
  const raid = raidsOf(w);
  const bad = [...steps.filter((s) => has(s.withdraw) || has(s.wear)).map((s) => s.key), ...solo.filter(([, , r]) => r?.codes.includes(C)).map(([n, m]) => `${n} at ${m}`),
    ...(has(task?.withdraw) ? ["the task's fight"] : []), ...(raid.includes(C) ? ["a raid"] : []), ...(e?.members.some((x) => x.codes.includes(C) || (x.use?.[C] ?? 0) > 0) ? ["the Empress's trio"] : [])];
  cases.push(["2. B: 100 bottles banked and no line naming them — no fight alone, no task's fight, no raid and no farm takes one",
    !bad.length && raid === raid0 && task?.work.kind === "kill",
    `${bad.length ? `takes one: ${bad.join(", ")}` : "none takes one"}; the five: ${steps.map((s) => s.key).join(", ")}; the task's fight ${task ? `${task.key} ${task.work.kind === "kill" ? task.work.monster : task.work.kind} ${JSON.stringify(task.withdraw)}` : "none"}; the raids ${raid === raid0 ? "as with none banked" : "differ"}; the Empress ${e ? `${(e.p * 100).toFixed(1)}%` : "no plan"}`]);
}

// ── 3. named for the sandwarden ──
const sandOf = (w: World): Step | undefined => {
  const blocked: World["blocked"] = {};
  for (let i = 0; i < 12; i++) {
    const s = rank("Fifth", { ...w, blocked }).step;
    if (s.work.kind === "kill" && s.work.monster === "sandwarden" && !s.party) return s;
    if (s.as === "fallback") return undefined;
    blocked[`${s.target}@Fifth`] = { until: fx.now + 864e5, why: "check" };
  }
  return undefined;
};
{
  const w = worldOf({ champ: 600, line: NAMED }), ws = worldOf({ champ: 600, line: NAMED, raids: false }), s = sandOf(ws), task = taskOf(ws, "Fifth", "sandwarden"), raid = raidsOf(w);
  const FARM = ["health_splash_potion", "health_boost_potion", "fire_res_potion", "air_res_potion"];
  const farm = (named: boolean) => empress(worldOf({ champ: 600, line: { ...NAMED, party: { ...st.party, farm: { sandwhisper_empress: [...FARM, ...(named ? [C] : [])] } } } }));
  const f0 = farm(false), f1 = farm(true);
  const drinks = (pl: ReturnType<typeof empress>): number => pl?.members.reduce((t, x) => t + (x.use?.[C] ?? 0), 0) ?? 0;
  cases.push(["3. alone.sandwarden naming it: Fifth's sandwarden step takes its bottles at 142's E.4 verdict (100%, 540 s a win within the walk); its task's fight there none; the raids as without bottles; the Empress's trio one only where party.farm names it",
    !!s && (s.withdraw?.[C] ?? 0) > 0 && (s.fight?.p ?? 0) >= 0.99 && (s.fight?.sec ?? Infinity) <= 600 && task?.work.kind === "kill" && !has(task.withdraw) && raid === raid0 && drinks(f0) === 0 && !f0?.members.some((x) => x.codes.includes(C)) && drinks(f1) > 0,
    `the step ${s ? `${s.key} ×${s.units} ${JSON.stringify(s.withdraw)} ${s.fight ? `${(s.fight.p * 100).toFixed(1)}%, ${Math.round(s.fight.sec)} s` : "no verdict"}` : "none"}; the task's fight ${task ? `${task.work.kind === "kill" ? task.work.monster : task.work.kind} ${JSON.stringify(task.withdraw)}` : "none"}; the raids ${raid === raid0 ? "the same" : "differ"}; the Empress off the line ${f0 ? `${(f0.p * 100).toFixed(1)}%, ${drinks(f0)} a fight` : "no plan"}, on it ${f1 ? `${(f1.p * 100).toFixed(1)}%, ${drinks(f1).toFixed(2)} a fight` : "no plan"}`]);
}

// ── 4. named, none banked ──
{
  const s = sandOf(worldOf({ line: NAMED, raids: false })), s0 = sandOf(worldOf({ raids: false }));
  cases.push(["4. a named fight with no bottle banked is planned without it, as with no line",
    !!s && !!s0 && !has(s.withdraw) && !has(s.wear) && s.fight?.p === s0.fight?.p && s.units === s0.units,
    `named: ${s ? `${s.key} ×${s.units} ${JSON.stringify(s.withdraw)} ${s.fight ? `${(s.fight.p * 100).toFixed(1)}%, ${Math.round(s.fight.sec)} s` : ""}` : "none"}; no line: ${s0 ? `×${s0.units} ${s0.fight ? `${(s0.fight.p * 100).toFixed(1)}%, ${Math.round(s0.fight.sec)} s` : ""}` : "none"}`]);
}

let fail = 0;
for (const [name, ok, detail] of cases) {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}\n     ${detail}`);
  if (!ok) fail++;
}
console.log(fail ? `${fail} of ${cases.length} failed` : `all ${cases.length} passed`);
process.exit(fail ? 1 : 0);
