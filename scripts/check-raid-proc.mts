// Task 082: a raid's fight drinks a potion a proc — the count (A), a whole window's stock and what rides (B), potions gone is
// not the brake's (C: the planner's side; the runner's is scenarios/raid-rides), the kit bought where it is sold (D). Thursday's
// members (scripts/fixtures/raid-2026-12-03.json: base stats of 12-04 00:00, the kept plan's slots, play's stacks of the two
// fights of 12-03) and the live World of 09:00 UTC on 12-02 (scripts/fixtures/world-2026-12-02-0900.json: First 46, Fifth 45,
// Fourth 31, Third alchemy 45; glowstem ×126, algae ×523, no egg), the lich's and the priestess's first kills done, stage 4
// naming Fourth the third and listing the Enchanted Fairy (read; open where a case says so), two aura runes held:
//   1. A: Thursday's trio in the expected pass — the tank's restore names one unit a proc (the same fight as a boss's party
//      fight counts), not one a fight; a boss's party fight and a fight alone as before (their counts pinned);
//   2. A: Thursday's replay, a row a member — the model's units a fight against play's (21 and 24, 13 and 17, 0 and 2): within a
//      quarter or one unit (the enchanted mirror read on its bearer's own turns, effects.ts);
//   3. A: the raid's plan prices a proc — its why's potions a fight name the tank's units (over 5), its seconds at their chain;
//   4. B: Greater Health ×14, no egg, the kit's other potions laid in — the need asks 33 × the plan's units a fight less 14, the
//      eggs hunted by a worker (its kills and hours), open one short of the whole;
//   5. B: the window open, 400 of the dearest drinker's potion banked and bags that hold them — its take over a stack (the rest
//      in the bag), the entry's fights capped by the 400, no stack cap; a bag of 100: the cap and its why;
//   6. C: an entry's potions gone (12 left, the window open) — no raid step, each member its own, the fighter's why names the
//      kit; the bank holding another take and three Enchanted Potions — back in by the potion;
//   7. D: an egg order at a fair ask — bought by the nearest worker that is on and in no party (100: the exchange's most a buy);
//      banked, the hunt's count falls by it;
//   8. D: an egg ask over 1.25 × the reference (and under its chain) — the wanted line says so; no order — "no sell order stands";
//   9. D: a Greater Health order — judged against its whole chain's hours: a cheap ask bought, a dear one "more than to make";
//  10. D: a food's ingredient (bass) — still rule 1, never in the kit's purchases.
// On 5f40c55 (081) every case but 10 fails. node --import tsx scripts/check-raid-proc.mts
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog, item, monster } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS, MARGIN } from "../src/plan/planner/config";
import { rank } from "../src/plan/planner/decide";
import * as M from "../src/plan/planner/market";
import * as P from "../src/plan/planner/party";
import * as Tr from "../src/plan/planner/train";
import { simulate, simulateParty } from "../src/sim/combat";
import { partyRate } from "../src/sim/monte";
import { applyGear } from "../src/sim/stats";
import type { EffectiveStats } from "../src/sim/types";
import type { BankItem } from "../src/types/api";
import type { MarketOrder, MarketRef, Raid, Stage, Step, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

// ── Thursday's members ──
type Mem = { name: string; base: EffectiveStats; slots: Record<string, string> };
const thu = JSON.parse(await readFile("scripts/fixtures/raid-2026-12-03.json", "utf8")) as { members: Mem[]; play: { fights: Record<string, Record<string, number>>[] } };
const threatOf = (codes: string[]): number => codes.reduce((t, c) => t + (item(c)?.effects ?? []).reduce((s, e) => s + (e.code === "threat" ? e.value : 0), 0), 0);
const trio = thu.members.map((m) => { const codes = Object.values(m.slots); return { fighter: applyGear(m.base, codes), threat: threatOf(codes) }; });
const PIXIE = monster("pixie")!, AS_BOSS = { ...PIXIE, type: "boss" as const };
const GHP = "greater_health_potion", EP = "enchanted_potion", AURA = "healing_aura_rune";
const cases: [string, boolean, string][] = [];

// ── 1. one a proc ──
{
  const raid = simulateParty(trio, PIXIE), boss = simulateParty(trio, AS_BOSS);
  const n = raid.used[0][GHP] ?? 0, nb = boss.used[0][GHP] ?? 0;
  const solo = simulate(trio[0].fighter, monster("lich")!).used[GHP] ?? 0, party = simulateParty(trio, monster("lich")!).used[0][GHP] ?? 0;
  const ok = n > 1 && n === nb && solo === 31 && party === 0;
  cases.push(["1. A: Thursday's tank under half on N turns names N units of its restore, as a boss's party fight counts; a fight alone and a boss's party fight as before", ok,
    `the raid's expected fight: First ${n} Greater Health (the same fight as a boss's: ${nb}) · First alone vs the lich: ${solo} (as before: 31) · the trio vs the lich: First ${party} (as before: 0)`]);
}
// ── 2. Thursday's replay ──
{
  const r = partyRate(trio, PIXIE), rows: string[] = [];
  let ok = true;
  for (const [i, m] of thu.members.entries()) for (const c of Object.keys({ ...thu.play.fights[0][m.name], ...thu.play.fights[1][m.name] })) {
    const play = thu.play.fights.map((f) => f[m.name][c] ?? 0), mean = (play[0] + play[1]) / 2, model = r.used[i][c] ?? 0;
    const near = Math.abs(model - mean) <= Math.max(mean / 4, 1);
    if (!near) ok = false;
    rows.push(`${m.name} ${c.replace(/_potion$/, "")}: model ${model.toFixed(2)} | play ${play.join(", ")}${near ? "" : " ✗"}`);
  }
  cases.push(["2. A: Thursday's replay, a row a member — the model's units a fight against play's, within a quarter or one unit", ok, `p ${(r.p * 100).toFixed(1)}%, ${Math.round(r.dmg)} damage a won fight (play 11,102 and 10,668) · ${rows.join(" · ")}`]);
}

// ── the live World of 12-02 09:00 ──
const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-02-0900.json", "utf8")) as { world: World }).world;
const config = { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"];
const NEXT = Date.parse("2026-12-03T21:00:00Z"), done = new Set(["lich_please", "take_her_down"]);
const shut: Raid = { code: "enchanted_fairy", monster: "pixie", next: NEXT, hours: 12, status: "finished_success" };
const open: Raid = { ...shut, status: "active", start: NEXT, end: NEXT + 12 * 3_600_000, left: 900_000, total: 1_200_000 };
type O = { open?: boolean; bank?: Record<string, number>; market?: World["market"]; bag?: Record<string, number>; current?: World["current"]; gold?: number };
const FED = { cooked_bass: 3000, [AURA]: 2, [EP]: 13 };
const worldOf = (o: O = {}): World => {
  const stages = fx.stages!.map((s): Stage => (s.name.startsWith("4") ? { ...s, achievements: [...s.achievements!, ...done], party: { third: "Fourth", raids: ["enchanted_fairy"] } } : s));
  const want = { ...FED, ...o.bank };
  const bank: BankItem[] = fx.bank.map((b) => ({ ...b, quantity: want[b.code as keyof typeof want] ?? b.quantity })).filter((b) => b.quantity > 0);
  for (const [code, quantity] of Object.entries(want)) if (quantity > 0 && !bank.some((b) => b.code === code)) bank.push({ code, quantity });
  const achievements = fx.achievements.map((a) => (done.has(a.code) ? { ...a, completed_at: "2026-12-02T10:30:00Z", objectives: a.objectives.map((x) => ({ ...x, progress: x.total })) } : a));
  const characters = fx.characters.map((c) => (o.bag?.[c.name] ? { ...c, inventory_max_items: o.bag[c.name] } : c));
  return { ...fx, now: o.open ? NEXT + 10 * 60_000 : fx.now, config, stages, characters, bank, achievements, bankGold: o.gold ?? fx.bankGold, current: o.current ?? {}, market: o.market, raids: { enchanted_fairy: o.open ? open : shut } };
};
const fn = <T,>(k: string, m: object): T | undefined => (m as Record<string, unknown>)[k] as T | undefined; // 5f40c55 has none
const said = (s: Step): string => `${s.character}: [${s.reason?.rule}] ${s.target} ×${s.units}`;
/** The plan's dearest drinker: its member, potion and units a fight (a restore or a splash). */
const tank = (pc?: P.PartyChoice): { name: string; code: string; u: number } | undefined => {
  let best: { name: string; code: string; u: number } | undefined;
  for (const x of pc?.plan.members ?? []) for (const [code, u] of Object.entries(x.use)) if (item(code)?.effects?.some((e) => e.code === "restore" || e.code === "splash_restore") && u > (best?.u ?? 0)) best = { name: x.name, code, u };
  return best;
};
const LOTS = { [GHP]: 2000, health_splash_potion: 2000, health_boost_potion: 2000 };

// ── 3. the plan prices a proc ──
{
  const w = worldOf({ open: true, bank: LOTS }), pc = P.raidChoice(w, "First"), t = tank(pc), s = rank("First", w).step;
  const ok = !!t && t.u > 5 && !!s.party?.raid && new RegExp(`potions a fight: .*${t.name} ${t.u.toFixed(1)} `).test(s.why);
  cases.push(["3. A: the raid's plan prices a proc — the tank's units a fight in the why, at their chain", ok,
    `${t ? `${t.name} ${t.u.toFixed(2)} ${t.code}` : "no restore drunk"} · ${said(s)} — ${/potions a fight: [^;]*/.exec(s.why)?.[0] ?? s.why.slice(0, 200)}`]);
}
// ── 4. a whole window's stock ──
const KEY = `offer:kit:enchanted_fairy:${GHP}`;
const kitParents = (w: World, n: string): { key: string; label: string }[] => fn<typeof kitParents>("raidKitParents", Tr)?.(w, n) ?? [];
/** The kit's other potions laid in to their window: the Greater Health's chain is the workers' kit need. */
const others = (w: World): Record<string, number> => Object.fromEntries(P.kitPotions(w, "enchanted_fairy").filter((k) => k.code !== GHP).map((k) => [k.code, k.want]));
{
  const w = worldOf({ bank: { [GHP]: 14, egg: 0, ...others(worldOf({ bank: { [GHP]: 14, egg: 0 } })) } }), k = P.kitPotions(w, "enchanted_fairy").find((x) => x.code === GHP);
  const plan = P.raidKit(w, "enchanted_fairy")?.plan, u = plan?.members.reduce((t, x) => t + (x.use[GHP] ?? 0), 0) ?? 0, want = Math.ceil(33 * u - 1e-9);
  const p = kitParents(w, "Second").find((x) => x.key === KEY);
  const steps = ["Second", "Fourth"].map((n) => rank(n, w).step), hunt = steps.find((s) => s.target === "src:egg");
  const short = k ? kitParents(worldOf({ bank: { ...others(w), [GHP]: k.want - 1 } }), "Second").find((x) => x.key === KEY) : undefined;
  const ok = !!k && k.want === want && u > 5 && !!p && p.label.includes(`×${want - 14} `) && p.label.includes(`14 held of ${want} (a window of 33 fights)`) && !!hunt && hunt.units >= Math.ceil((want - 14) / 2) && !!short;
  cases.push(["4. B: Greater Health ×14, no egg — the need asks 33 × the plan's units less 14, the eggs hunted by a worker, open one short of the whole", ok,
    `the plan drinks ${u.toFixed(2)} a fight: want ${k?.want ?? "—"} (33 × ${u.toFixed(2)} = ${want}) · ${p?.label ?? "no need"} · ${steps.map(said).join(" · ")}${hunt ? ` (${hunt.hours.toFixed(2)} h)` : ""} · ${k ? `${k.want - 1} held` : "—"}: ${short ? "open" : "closed"}`]);
}
// ── 5. what rides ──
{
  const t = tank(P.raidChoice(worldOf({ open: true, bank: LOTS }), "First"));
  const rides = (bag: Record<string, number>): { pc?: P.PartyChoice; s: Step } => { const w = worldOf({ open: true, bank: { ...LOTS, [t?.code ?? GHP]: 400 }, bag }); return { pc: P.raidChoice(w, "First"), s: rank("First", w).step }; };
  const big = rides({ First: 900, Fifth: 900, Fourth: 900 }), own = rides({ [t?.name ?? "First"]: 100 });
  const m = big.pc?.members.find((x) => x.name === t?.name), mo = own.pc?.members.find((x) => x.name === t?.name);
  const drunk = big.pc?.plan.members.reduce((s, x) => s + (x.use[t?.code ?? GHP] ?? 0), 0) ?? 0, cap = Math.floor(400 / (drunk * MARGIN) + 1e-9);
  const ok = !!t && (m?.withdraw[t.code] ?? 0) > 100 && big.pc!.kills === cap && !/the bags carry/.test(big.s.why)
    && !!own.pc && own.pc.kills < cap && new RegExp(`the bags carry ${own.pc.kills} fights \\(${t.name}: \\d+ worn \\+ \\d+ in a bag of 100\\)`).test(own.s.why);
  cases.push(["5. B: 400 of the dearest drinker's potion and bags that hold them — its take over a stack, the fights capped by the 400; a bag of 100: the cap and its why", ok,
    `${t ? `${t.name} drinks ${t.u.toFixed(1)} ${t.code} a fight, all its wearers ${drunk.toFixed(1)}` : "no restore"} · bags of 900: ${big.pc ? `${big.pc.kills} fights (400 ÷ (${drunk.toFixed(1)} × ${MARGIN}) = ${cap}), takes ${JSON.stringify(m?.withdraw)}` : "no raid"} · a bag of 100: ${own.pc ? `${own.pc.kills} fights, takes ${JSON.stringify(mo?.withdraw)} — ${/the bags carry [^,]*\)/.exec(own.s.why)?.[0] ?? "no bag line"}` : "no raid"}`]);
}
// ── 6. potions gone, and back in ──
{
  const dry = worldOf({ open: true, bank: { ...LOTS, [GHP]: 12 } }), again = worldOf({ open: true, bank: { ...LOTS, [GHP]: 400, [EP]: 3 } });
  const s = rank("First", dry).step, b = rank("First", again).step;
  const ok = !s.party && /the raid \(Pixie: First, Fifth, Fourth\) waits: the kit: 12 Greater Health Potion held, a fight drinks \d+/.test(s.why) && !!b.party?.raid && !!b.party.members.every((x) => x.toll?.via[0] === `use:${EP}`);
  cases.push(["6. C: 12 Greater Health left in the window — each its own step, the why names the kit; another take and three Enchanted Potions — back in by the potion", ok,
    `12 left: ${said(s)} — ${/the raid \([^)]*\) waits: [^;]*/.exec(s.why)?.[0] ?? s.why.slice(0, 160)} · 400 and 3 potions: ${said(b)} by ${b.party?.members.map((x) => x.toll?.via[0]).join(", ") ?? "—"}`]);
}

// ── D: the kit bought where it is sold ──
const trades = (price: number, n: number): MarketRef => ({ price, n, from: "trades" });
const order = (code: string, quantity: number, price: number, id = `o-${code}`): MarketOrder => ({ id, code, price, quantity, account: "Saw249" });
const market = (orders: MarketOrder[], refs: Record<string, MarketRef>): World["market"] => ({ orders, refs, spent: 0, account: "someone" });
type Kb = { lines: string[]; who?: string; offer?: M.Offer } | undefined;
const kitBuy = (w: World, names = ["First", "Second", "Third", "Fourth", "Fifth"]): Kb => fn<(w: World, n: string[]) => Kb>("kitBuy", M)?.(w, names);
const kb = (b: Kb): string => (!b ? "no kitBuy" : `${b.offer ? `${b.who} buys ${itemName(b.offer.code)} ×${b.offer.units} at ${b.offer.ask} (rule ${b.offer.rule})` : "nothing bought"}${b.lines.length ? ` — "${b.lines.join(" · ")}"` : ""}`);
const itemName = (c: string): string => item(c)?.name ?? c;
const EGGS = { egg: trades(20, 8) };
{
  // task 146 (A): the brew's other leaves laid in — the egg the leaf that bounds it, whose hunt the bought eggs shorten
  const lay = { ...others(worldOf({ bank: { [GHP]: 14, egg: 0 } })), glowstem_leaf: 1000, algae: 1000 };
  const w = worldOf({ bank: { ...lay, [GHP]: 14, egg: 0 }, market: market([order("egg", 500, 20)], EGGS) }), b = kitBuy(w);
  const before = ["Second", "Fourth"].map((n) => rank(n, w).step).find((s) => s.target === "src:egg");
  const after = before && rank(before.character, worldOf({ bank: { ...lay, [GHP]: 14, egg: 100 } })).step;
  const short = (x?: Step): number => Number(/Egg: (\d+) actions short/.exec(x?.why ?? "")?.[1] ?? NaN), drop = 1 / ((monster("chicken")?.drops ?? []).find((d) => d.code === "egg")?.rate ?? NaN);
  const ok = b?.offer?.code === "egg" && b.offer.rule === 0 && b.offer.units === 100 && b.who === "Fourth" && !!before && after?.target === "src:egg" && short(before) - short(after) === Math.round(100 / drop);
  cases.push(["7. D: an egg order at a fair ask — bought by the nearest free worker (100 a buy); banked, the hunt's count falls by it", ok,
    `${kb(b)} · the hunt: ${before ? `${said(before)}, ${short(before)} kills short` : "none"} → with 100 eggs banked: ${after ? `${said(after)}, ${short(after)} kills short` : "—"}`]);
}
{
  const dear = kitBuy(worldOf({ bank: { [GHP]: 14, egg: 0 }, market: market([order("egg", 500, 20)], { egg: trades(15, 8) }) })), none = kitBuy(worldOf({ bank: { [GHP]: 14, egg: 0 }, market: market([], EGGS) }));
  const ok = !dear?.offer && !!dear?.lines.some((l) => /^Egg ×\d+ wanted: ask 20 above 1\.25 × 15 \(the median of 8 trades of 7 days\)/.test(l)) && !none?.offer && !!none?.lines.some((l) => /(^|, )Egg ×\d+(, [^·]*)? wanted: no sell order stands/.test(l));
  cases.push(["8. D: an egg ask over rule 3 (20 against a median of 15) — the wanted line says so; no order — no sell order stands", ok, `ask 20: ${kb(dear)} · none: ${kb(none)}`]);
}
{
  const at = (ask: number): Kb => kitBuy(worldOf({ bank: { [GHP]: 14, egg: 0 }, market: market([order(GHP, 300, ask)], { [GHP]: trades(ask, 5) }) }));
  const cheap = at(10), dear = at(5000);
  const ok = cheap?.offer?.code === GHP && cheap.offer.rule === 0 && /h to make/.test(cheap.offer.why) && !dear?.offer && !!dear?.lines.some((l) => /^Greater Health Potion ×\d+ wanted: .*more than to make$/.test(l));
  cases.push(["9. D: a Greater Health order against its whole chain's hours — at 10 bought, at 5,000 more than to make", ok, `at 10: ${kb(cheap)}${cheap?.offer ? ` (${cheap.offer.why})` : ""} · at 5,000: ${kb(dear)}`]);
}
{
  const w = worldOf({ bank: { [GHP]: 14, egg: 0 }, market: market([order("bass", 500, 1)], { bass: trades(1, 9) }) });
  const o = M.marketOffers(w, "Second", [{ key: "cons:x", code: "bass", units: 50, label: "", fit: 1, any: 1, cons: true }])[0], b = kitBuy(w);
  const ok = o?.rule === 1 && !(b?.offer?.code === "bass") && !(b?.lines ?? []).some((l) => /Bass/.test(l));
  cases.push(["10. D: a food's ingredient — still rule 1, never the kit's", ok, `bass for the cook: rule ${o?.rule} (${o?.why}) · the kit: ${kb(b)}`]);
}

let failed = 0;
for (const [name, pass, s] of cases) { console.log(`${pass ? "ok  " : "FAIL"} ${name}: ${s}`); if (!pass) failed++; }
console.log(failed ? `check-raid-proc: ${failed} of ${cases.length} failed` : `check-raid-proc: ${cases.length} cases ok`);
process.exit(failed ? 1 : 0);
