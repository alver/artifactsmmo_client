// Task 114 (C): ours at the Sonnengott under the raid's rule — combat.ts simulateParty: a member standing at turn 100 wins, its
// damage counts (party.md "The raid"). The live World of 12-16 (world.json, world.mts). For each party (First + Fifth with Second at
// 48 and at 50, with Fourth at 42), in scratch:
//   1. 111's solve reproduced: party.ts partyPlan "held" in the held kit and in the fifty kit (50/50/50), 111's belt (fights.mts).
//   2. The rows between: held, then one piece at a time — the craftable piece (one copy) that most improves the party (raidBetter:
//      at the floor first; under it the higher p, then the damage; at it the damage a second) is added to the bank, and the sets
//      searched again — through today's crafts (weaponcrafting 46, gearcrafting 50, jewelrycrafting 43), then weaponcrafting 50,
//      then jewelrycrafting 50. A stage ends when no piece of it improves the party.
//   The search (partyPlan's raid search is the start; it is not monotone — 111's "cc" kit, a superset of its belt kit, scored 52%
//   where the belt scored 99.8%): slot by slot for each member, every code the pool holds a free copy of (the bank, the bags, every
//   character's worn pieces, the kit's additions; a level the member's), the runes held, the belt's potions or a slot off; a move
//   kept when better, in passes until none is (six at most), rated on RAID_N rolls of one stream; the answer rolled FINAL_N times.
//   3. At each belt's first row at the floor and its last: the other belt; one, two and no aura runes; a Powerful Rune; an
//      Enchanted Rune (the Beastmaster's, 150 enchanted coins); a Sonnengott Cloak; the rune and the cloak.
// Belts: "pool" — the potions the fleet holds now (bank and bags, 14 or more: POOL_MIN); "brew" — B's belt (the potions B sees in a utility
// slot at the Sun, board.json) and the Enhanced Health Potion, 100 each (alchemy 50 brews them all: Third).
// A fight's seconds (raidBetter's): the fight (turns × 2 s), the slowest member's rest, a fallen member's way back in, a loss's,
// and its potions at their chain (party.ts potSec); a way back in: the walk from (0, 0) and a sonnengott_key a member (cost.ts
// codeSec's price), 30 keys banked so the key's transition opens.
//   node --import tsx docs/strategy/114/kit.mts <party> [--quick] [--seed]   party: s48 | s50 | fourth → docs/strategy/114/kit-<party>.json
//     (--seed: the other parties' files' sets of the same row as starts too; run the three once, then again with --seed)
//   node --import tsx docs/strategy/114/kit.mts --table               → docs/strategy/114/kit.md (from the three JSON files)
import { readFileSync, writeFileSync, existsSync } from "node:fs";
const K111 = await import("../111/kit.mts"); // the catalog, 111's fights (a bill's monsters: stateOf) and its belt
const { catalog, item, itemName, monster: monsterOf } = await import("../../../src/catalog");
const { DEFAULTS, GATHER_LOG } = await import("../../../src/plan/planner/config");
const { bankPlus } = await import("../../../src/plan/planner/forward");
const { partyPlan, potSec } = await import("../../../src/plan/planner/party");
const { chAt, minWinOf, wayBackSec, gatherCut } = await import("../../../src/plan/planner/reach");
const { codeSec } = await import("../../../src/plan/planner/cost");
const { partyRate } = await import("../../../src/sim/monte");
const { applyGear, baseStats } = await import("../../../src/sim/stats");
const { restSeconds } = await import("../../../src/sim/cost");
const { fightSec, potionSec, fightXp, gatherSec, CRAFT_SEC } = await import("../../../src/plan/xp");
const { canEquip } = await import("../../../src/plan/bis");
const { SLOTS_FOR_TYPE } = await import("../../../src/types/api");
import type { World } from "../../../src/plan/planner/types";
import type { Character, GearSlot } from "../../../src/types/api";
type Slots = Partial<Record<GearSlot, string>>;

const RAID_N = 160, FINAL_N = 1000, STREAM = "sonnengott/114";
/** The pool's belt: a potion the fleet holds 14 or more of (a window's boosts; the one Fire Res Potion held is no belt). */
const POOL_MIN = 14;
const snap = JSON.parse(readFileSync("docs/strategy/114/world.json", "utf8"));
const fx = snap.world as World;
const SUN = { code: "god_of_the_sun", monster: "sonnengott", next: Date.parse("2026-12-16T21:00:00Z"), hours: 12, status: "finished_success", start: Date.parse("2026-12-14T21:00:00Z"), end: Date.parse("2026-12-14T22:03:38Z"), left: 0, total: 2_000_000, spent: 0 };
const H: World = { ...fx, current: {}, bank: bankPlus(fx.bank, new Map(Object.entries(fx.bags ?? {}))), bags: undefined, raids: { ...(fx.raids ?? {}), god_of_the_sun: SUN } as World["raids"], config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"] };
const sun = monsterOf("sonnengott")!;
const FLOOR = minWinOf(H);
const B = JSON.parse(readFileSync("docs/strategy/114/board.json", "utf8"));
const BREW = [...new Set<string>([...B.sight.flatMap((s: { belt: string[] }) => s.belt.map((b) => b.split("×")[0])), "enhanced_health_potion"])].sort();
const SLOT_ORDER: GearSlot[] = ["weapon", "shield", "helmet", "body_armor", "leg_armor", "boots", "ring1", "ring2", "amulet", "artifact1", "artifact2", "artifact3", "rune", "utility1", "utility2"];
const WEAR: GearSlot[] = SLOT_ORDER.slice(0, 13);
// ---- the pool: what the fleet holds — bank and bags, and every character's worn pieces
const worn = (c: Character): string[] => WEAR.map((g) => (c as unknown as Record<string, string>)[`${g}_slot`]).filter(Boolean);
const HELD = new Map<string, number>(H.bank.map((b) => [b.code, b.quantity]));
for (const c of H.characters) for (const x of worn(c)) HELD.set(x, (HELD.get(x) ?? 0) + 1);
const isPotion = (c: string): boolean => item(c)?.type === "utility" && (item(c)!.effects ?? []).some((e) => e.code !== "heal");
type Kit = { label: string; stock: Map<string, number>; belt: "pool" | "brew" };
/** A kit's stock: the held gear and runes, `add` on top, the aura runes at `auras`, and the belt's potions. */
const kitStock = (add: Map<string, number>, belt: "pool" | "brew", auras = 2, extra: Record<string, number> = {}): Map<string, number> => {
  const s = new Map<string, number>();
  for (const [c, q] of HELD) if (!isPotion(c)) s.set(c, q);
  for (const [c, q] of add) s.set(c, (s.get(c) ?? 0) + q);
  s.set("healing_aura_rune", auras);
  for (const [c, q] of Object.entries(extra)) s.set(c, (s.get(c) ?? 0) + q);
  if (belt === "pool") { for (const [c, q] of HELD) if (isPotion(c) && q >= POOL_MIN) s.set(c, q); }
  else for (const c of BREW) s.set(c, Math.max(100, HELD.get(c) ?? 0));
  return s;
};
/** The World of a kit: its bank is the stock less what the characters wear (they keep their own), 30 keys, the Sun read. */
const kitWorld = (stock: Map<string, number>): World => {
  const bank = new Map(stock);
  for (const c of H.characters) for (const x of worn(c)) bank.set(x, (bank.get(x) ?? 0) - 1);
  bank.set("sonnengott_key", 30);
  return { ...H, market: undefined, bank: [...bank].filter(([, q]) => q > 0).map(([code, quantity]) => ({ code, quantity })) };
};
// ---- crafts
const GEAR = ["weaponcrafting", "gearcrafting", "jewelrycrafting"];
const NO_SLOT = new Set(["utility", "bag", "rune", "artifact"]);
const craftables = (crafts: Record<string, number>): string[] => [...catalog().items.values()]
  .filter((it) => it.craft && GEAR.includes(it.craft.skill) && it.craft.level <= crafts[it.craft.skill] && it.level >= 30 && it.subtype !== "tool" && SLOTS_FOR_TYPE[it.type] && !NO_SLOT.has(it.type)).map((it) => it.code).sort();
const best = (s: string): number => Math.max(...H.characters.map((c) => (c as unknown as Record<string, number>)[`${s}_level`]));
const TODAY = Object.fromEntries(GEAR.map((s) => [s, best(s)])) as Record<string, number>;
const STAGES: { name: string; crafts: Record<string, number> }[] = [
  { name: `today (weaponcrafting ${TODAY.weaponcrafting}, gearcrafting ${TODAY.gearcrafting}, jewelrycrafting ${TODAY.jewelrycrafting})`, crafts: TODAY },
  { name: "weaponcrafting 50", crafts: { ...TODAY, weaponcrafting: 50 } },
  { name: "jewelrycrafting 50", crafts: { weaponcrafting: 50, gearcrafting: 50, jewelrycrafting: 50 } },
];
// ---- the rating (party.ts rater and raidBetter, re-told: neither is exported)
const threatOf = (codes: string[]): number => codes.reduce((t, c) => t + (item(c)?.effects ?? []).reduce((s, e) => s + (e.code === "threat" ? e.value : 0), 0), 0);
type Rated = { slots: Slots[]; p: number; dmg: number; turns: number; sec: number; dps: number; potSec: number; used: Record<string, number>[]; fell: number[]; lost: number[]; hp: number[] };
const codesOf = (s: Slots): string[] => SLOT_ORDER.map((g) => s[g]).filter((x): x is string => !!x);
function rater(W: World, chars: Character[]) {
  const F = chars[0];
  const key = codeSec("sonnengott_key", F, W), walk = Math.max(...chars.map((c) => wayBackSec(W, c.name, "sonnengott")));
  const back = walk + key, loss = walk + chars.length * key;
  return (slots: Slots[], n = RAID_N, stream: string | undefined = STREAM): Rated => {
    const party = chars.map((c, i) => { const codes = codesOf(slots[i]); return { fighter: applyGear(baseStats(c), codes), threat: threatOf(codes) }; });
    const r = partyRate(party, sun, n, stream);
    const pots = r.used.reduce((s, u) => s + Object.entries(u).reduce((t, [c, q]) => t + (q > 0 ? q * potSec(W, c) : 0), 0), 0);
    const rest = Math.max(...r.lost.map((l, i) => restSeconds(l, party[i].fighter.stats.hp)));
    const sec = fightSec(r.turns) + rest + r.p * r.fell.reduce((s, f) => s + f * back, 0) + (1 - r.p) * loss + pots;
    return { slots, p: r.p, dmg: r.dmg, turns: r.turns, sec, dps: (r.p * r.dmg) / sec, potSec: pots, used: r.used, fell: r.fell, lost: r.lost, hp: party.map((x) => x.fighter.stats.hp) };
  };
}
const near = (x: number, y: number): boolean => Math.abs(x - y) <= 0.005 * Math.max(Math.abs(y), 1e-9);
const npots = (a: Rated): number => a.used.reduce((t, u) => t + Object.values(u).reduce((x, q) => x + q, 0), 0);
const better = (a: Rated, b: Rated): boolean => {
  if (a.p >= FLOOR !== b.p >= FLOOR) return a.p >= FLOOR;
  if (a.p < FLOOR && Math.abs(a.p - b.p) > 0.005) return a.p > b.p;
  const [x, y] = a.p < FLOOR ? [a.dmg, b.dmg] : [a.dps, b.dps];
  return near(x, y) ? npots(a) < npots(b) - 0.05 : x > y;
};
// ---- the search
/** Free copies of `code` for member i: the stock less what the others wear (and its own other slots). */
const free = (stock: Map<string, number>, slots: Slots[], i: number, g: GearSlot, code: string): boolean => {
  if (isPotion(code)) return (stock.get(code) ?? 0) > 0;
  let used = 0;
  slots.forEach((s, j) => { for (const [k, v] of Object.entries(s)) if (v === code && !(j === i && k === g)) used++; });
  return used < (stock.get(code) ?? 0);
};
function moves(stock: Map<string, number>, chars: Character[], slots: Slots[], i: number): Slots[] {
  const out: Slots[] = [], s = slots[i], c = chars[i];
  for (const g of SLOT_ORDER) {
    const type = g.startsWith("ring") ? "ring" : g.startsWith("artifact") ? "artifact" : g.startsWith("utility") ? "utility" : g;
    for (const [code, q] of stock) {
      if (q <= 0 || code === s[g]) continue;
      const it = item(code);
      if (!it || it.type !== type || it.subtype === "tool" || !canEquip(c, it)) continue;
      if (type === "utility" && !isPotion(code)) continue;
      if (type === "utility" && (g === "utility1" ? s.utility2 : s.utility1) === code) continue;
      if (type === "artifact" && Object.entries(s).some(([k, v]) => v === code && k !== g)) continue;
      if (!free(stock, slots, i, g, code)) continue;
      out.push({ ...s, [g]: code });
    }
    if (type === "utility" && s[g]) { const o = { ...s }; delete o[g]; out.push(o); }
  }
  return out;
}
function cross(stock: Map<string, number>, chars: Character[], start: Slots[], R: ReturnType<typeof rater>, passes = 6): Rated {
  let now = R(start.map((s) => ({ ...s })));
  for (let pass = 0; pass < passes; pass++) {
    let moved = false;
    for (let i = 0; i < chars.length; i++) for (const mv of moves(stock, chars, now.slots, i)) {
      const t = R(now.slots.map((s, j) => (j === i ? mv : s)));
      if (better(t, now)) { now = t; moved = true; }
    }
    if (!moved) break;
  }
  return now;
}
/** A kit's answer: partyPlan "held" (its ends too) as the starts, then the cross search; the best rolled FINAL_N times. */
function solve(stock: Map<string, number>, names: string[], levels: Record<string, number>, from: Slots[][] = []): { best: Rated; final: Rated; chars: Character[]; W: World; plan?: string } {
  const W = kitWorld(stock);
  const chars = names.map((n) => { const c = W.characters.find((x) => x.name === n)!; return levels[n] ? chAt(c, levels[n]) : c; });
  const R = rater(W, chars);
  const plan = partyPlan(W, names, "sonnengott", levels, "held");
  const starts: Slots[][] = [...from, ...(plan ? [plan.members.map((m) => ({ ...m.slots }))] : []), ...((plan?.ends ?? []) as Slots[][]).slice(0, 2)];
  const clean = (ss: Slots[]): Slots[] => ss.map((s, i) => Object.fromEntries(Object.entries(s).filter(([g, c]) => g !== "bag" && c && item(c) && canEquip(chars[i], item(c)!) && free(stock, ss, i, g as GearSlot, c))) as Slots);
  let best: Rated | undefined;
  for (const st of starts) { const r = cross(stock, chars, clean(st), R); if (!best || better(r, best)) best = r; }
  const final = R(best!.slots, FINAL_N, undefined);
  return { best: best!, final, chars, W, plan: plan ? `${(plan.p * 100).toFixed(1)}%` : "none" };
}
/** One copy of `code` placed where it serves best from `now` (each member, each slot of its type), its potions searched again. */
function tryPiece(stock: Map<string, number>, chars: Character[], now: Rated, code: string, R: ReturnType<typeof rater>): Rated | undefined {
  const it = item(code)!;
  let bestR: Rated | undefined;
  for (let i = 0; i < chars.length; i++) {
    if (!canEquip(chars[i], it)) continue;
    for (const g of SLOTS_FOR_TYPE[it.type] ?? []) {
      const t = R(now.slots.map((s, j) => (j === i ? { ...s, [g]: code } : s)));
      if (!bestR || better(t, bestR)) bestR = t;
    }
  }
  return bestR;
}
// ---- the rows of a party
type Row = { of?: string; kit: string; stage: string; piece?: string; added: string[]; belt: string; auras: number; extra?: string; p: number; dmg: number; turns: number; sec: number; potSec: number; used: Record<string, number>[]; fell: number[]; lost: number[]; hp: number[]; slots: Slots[]; plan?: string; search: { p: number; dps: number } };
const rowOf = (kit: string, stage: string, added: string[], belt: string, auras: number, s: { best: Rated; final: Rated; plan?: string }, piece?: string, extra?: string): Row => ({ kit, stage, piece, added: [...added], belt, auras, extra, p: s.final.p, dmg: s.final.dmg, turns: s.final.turns, sec: s.final.sec, potSec: s.final.potSec, used: s.final.used, fell: s.final.fell, lost: s.final.lost, hp: s.final.hp, slots: s.final.slots, plan: s.plan, search: { p: s.best.p, dps: s.best.dps } });
const PARTIES: Record<string, { names: string[]; levels: Record<string, number> }> = {
  s48: { names: ["First", "Fifth", "Second"], levels: {} },
  s50: { names: ["First", "Fifth", "Second"], levels: { Second: 50 } },
  fourth: { names: ["First", "Fifth", "Fourth"], levels: {} },
};
const arg = process.argv[2];
if (arg && PARTIES[arg]) {
  const { names, levels } = PARTIES[arg];
  const quick = process.argv.includes("--quick");
  const rows: Row[] = [];
  const t0 = performance.now();
  // --seed: the other parties' files — a row's sets of the same label (kit, belt, auras, rune) as starts too, wherever its pieces
  // are in the stock (a seed's piece not held is dropped; the search's start matters:
  // Second at 50 and Fourth stuck at 0% held where Second at 48 found 1.3%); a member's pieces it cannot wear are dropped (solve)
  const seeds = new Map<string, Slots[][]>();
  if (process.argv.includes("--seed")) for (const o of Object.keys(PARTIES).filter((x) => x !== arg && existsSync(`docs/strategy/114/kit-${x}.json`)))
    for (const r of JSON.parse(readFileSync(`docs/strategy/114/kit-${o}.json`, "utf8")).rows as Row[]) { const k = `${r.kit}|${r.belt}|${r.auras}|${r.extra ?? ""}`; seeds.set(k, [...(seeds.get(k) ?? []), r.slots]); }
  const seedOf = (kit: string, belt: string, auras: number, extra?: string): Slots[][] => seeds.get(`${kit}|${belt}|${auras}|${extra ?? ""}`) ?? [];
  const log = (r: Row): void => { rows.push(r); console.error(`${arg} ${Math.round((performance.now() - t0) / 1000)}s ${r.kit} ${r.piece ?? ""} ${r.belt} auras ${r.auras} ${r.extra ?? ""}: p ${(r.p * 100).toFixed(1)}% (search ${(r.search.p * 100).toFixed(1)}%) dmg ${Math.round(r.dmg)} turns ${r.turns.toFixed(1)}`); };
  // 1. 111's rows on today's World: the held kit and the fifty kit, the pool's potions and 111's belt (100 of each of its 14)
  for (const [k, crafts] of [["held", undefined], ["fifty", { weaponcrafting: 50, gearcrafting: 50, jewelrycrafting: 50 }]] as [string, Record<string, number> | undefined][]) {
    const add = new Map<string, number>(crafts ? craftables(crafts).filter((c) => !HELD.has(c)).map((c) => [c, item(c)!.type === "ring" ? 6 : 3]) : []);
    const stock = kitStock(add, "pool", 2);
    for (const c of K111.F.belt as string[]) stock.set(c, Math.max(100, stock.get(c) ?? 0));
    log(rowOf(`111 ${k}`, k, [], "111's belt", 2, solve(stock, names, levels, seedOf(`111 ${k}`, "111's belt", 2))));
  }
  // 2. held, then the pieces one at a time, stage by stage — on each belt
  const greedy = (belt: "pool" | "brew"): void => {
    const added = new Map<string, number>();
    let cur = solve(kitStock(added, belt, 2), names, levels, seedOf("held", belt, 2));
    log(rowOf("held", "held", [], belt, 2, cur));
    const order: string[] = [];
    for (const st of STAGES) {
      const cands = craftables(st.crafts);
      for (let step = 0; step < (quick ? 3 : 12); step++) {
        const stock = kitStock(added, belt, 2);
        const R = rater(cur.W, cur.chars);
        const base = R(cur.best.slots);
        let pick: { code: string; r: Rated } | undefined;
        for (const c of cands) {
          const have = stock.get(c) ?? 0, cap = item(c)!.type === "ring" ? 6 : 3;
          if (have >= cap) continue;
          const s2 = new Map(stock); s2.set(c, have + 1);
          const t = tryPiece(s2, cur.chars, base, c, R);
          if (t && better(t, base) && (!pick || better(t, pick.r))) pick = { code: c, r: t };
        }
        if (!pick) break;
        added.set(pick.code, (added.get(pick.code) ?? 0) + 1);
        order.push(pick.code);
        cur = solve(kitStock(added, belt, 2), names, levels, [pick.r.slots, cur.best.slots, ...seedOf(`+ ${itemName(pick.code)}`, belt, 2)]);
        log(rowOf(`+ ${itemName(pick.code)}`, st.name, order, belt, 2, cur, pick.code));
      }
    }
  };
  greedy("pool");
  greedy("brew");
  // 3. the belt and the runes at the first row at the floor of each belt and at its last row: the other belt, one aura, none,
  //    a Powerful Rune (the Sorceress's), an Enchanted Rune (the Beastmaster's, 150 enchanted coins)
  const base = rows.filter((r) => !r.kit.startsWith("111 "));
  const pickRows = [...new Set((["pool", "brew"] as const).flatMap((b) => { const rs = base.filter((r) => r.belt === b); return [rs.find((r) => r.p >= FLOOR), rs.at(-1)]; }).filter(Boolean))] as Row[];
  for (const r of pickRows) {
    const add = new Map<string, number>(); for (const c of r.added) add.set(c, (add.get(c) ?? 0) + 1);
    const other = r.belt === "pool" ? "brew" : "pool";
    for (const [belt, auras, extra] of [[other, 2, []], [r.belt, 1, []], [r.belt, 0, []], [r.belt, 2, ["powerful_rune"]], [r.belt, 2, ["enchanted_rune"]], [r.belt, 2, ["sonnengott_cloak"]], [r.belt, 2, ["powerful_rune", "sonnengott_cloak"]]] as ["pool" | "brew", number, string[]][]) {
      const label = extra.length ? `+ ${extra.map(itemName).join(" + ")}` : undefined;
      log({ ...rowOf(r.kit, r.stage, r.added, belt, auras, solve(kitStock(add, belt, auras, Object.fromEntries(extra.map((c) => [c, 1]))), names, levels, [r.slots, ...seedOf(r.kit, belt, auras, label)]), r.piece, label), of: `${r.kit} (${r.belt})` } as Row);
    }
  }
  writeFileSync(`docs/strategy/114/kit-${arg}.json`, JSON.stringify({ t: snap.t, party: arg, names, levels, floor: FLOOR, brew: BREW, today: TODAY, rows }, null, 1));
  console.error(`${arg} done in ${Math.round((performance.now() - t0) / 1000)} s`);
}
export { kitStock, kitWorld, solve, rater, craftables, HELD, BREW, TODAY, FLOOR, H, PARTIES };
