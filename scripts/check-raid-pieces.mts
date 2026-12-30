// Task 083: the raid's tank against the air — on the live World of 12:40 UTC on 12-04 (scripts/fixtures/world-2026-12-04-1240.json:
// First 50, Fifth 49 here at 50 so stage 5 is in force, Fourth 34 the third; the raid kept since 11:11Z, read for Sat 12-05 21:00Z;
// Greater Health ×136, splash ×577, boost ×230, no Air Res Potion, 13 tasks coins; stage.json of 12-04 12:45) with the Air Res
// Potion added to `potions` and, where a case says so, `snakeskin_armor` on stage 5's `party.raidPieces`:
//   1. the tank's slot takes a res potion where it saves more chain hours than the boost — the kit plan's tank (First) wears the
//      Air Res Potion and no boost; the Water Res Potion (the Pixie strikes air alone) is worn by nobody;
//   2. B: a code on `party.raidPieces` is asked and made — the kit plan wears one copy, on its tank; the need opens for every
//      worker, made by Third ("Snakeskin Armor ×1 … made by Third — 0 held of 1"), its bill crafts it and buys its jasper; no
//      fighter makes it (task 084: a capped fighter's parent too, for its kills); the raid's why names it; banked, closed;
//   3. B: worn by the raid's wearer only, kept by the tidy — banked, the window's stock laid in, the plan kept: the raid's plan wears
//      it on First or on nobody (task 143: with the three slots its set does better without it here), no other member; every member's and worker's pool leaves it out, a fight alone (First wearing it too) and a
//      boss's party (the lich) do not wear it; the tidy keeps it ("the raid's pieces");
//   4. B: with the field left out nothing changes — banked: in every pool, no need, no why, the tidy's verdict as on a World seen
//      before any lists the field (in a solve: First's king_of_the_goblins set wears it); the
//      field parsed, a bad code or a non-list reported and left out;
//   5. a fight alone and a boss's party as before — listed, nothing banked: First's set at its task's monster and the lich's party
//      plan are the field-less World's.
// On 8062499 (082) cases 2 to 4 fail. node --import tsx scripts/check-raid-pieces.mts
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { rank } from "../src/plan/planner/decide";
import * as P from "../src/plan/planner/party";
import * as Tr from "../src/plan/planner/train";
import { parseStages } from "../src/plan/planner/stage";
import { chAt, fightRec } from "../src/plan/planner/reach";
import { poolBank } from "../src/plan/planner/stock";
import { tidyVerdicts } from "../src/plan/planner/bank";
import { billOf } from "../src/plan/planner/supply";
import type { BankItem } from "../src/types/api";
import type { Stage, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();
void rank; // the decision's module: its pool rule (decide.ts setPoolOut) is registered at load

const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-04-1240.json", "utf8")) as { world: World }).world;
const config = { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"];
const RA = "enchanted_fairy", ARMOR = "snakeskin_armor", AIR = "air_res_potion", WATER = "water_res_potion", KEY = `offer:kit:${RA}:${ARMOR}`;
type O = { pieces?: unknown; res?: string; bank?: Record<string, number>; kept?: boolean };
/** The fixture, Fifth at 50, `res` added to `potions`, stage 5's `party.raidPieces` where given, the bank's codes as given. */
const worldOf = (o: O = {}): World => {
  const stages = fx.stages!.map((s, i, a): Stage => (i === a.length - 1 && o.pieces ? { ...s, party: { ...s.party!, raidPieces: o.pieces as string[] } } : s));
  const bank: BankItem[] = fx.bank.filter((b) => !(b.code in (o.bank ?? {})));
  for (const [code, quantity] of Object.entries(o.bank ?? {})) if (quantity > 0) bank.push({ code, quantity });
  return { ...fx, config, stages, bank, market: undefined, potions: [...fx.potions!, o.res ?? AIR], characters: fx.characters.map((c) => (c.name === "Fifth" ? chAt(c, 50) : c)), raidPlans: o.kept === false ? {} : fx.raidPlans };
};
const wearers = (pl: P.PartyPlan | undefined, code: string): string[] => (pl?.members ?? []).filter((x) => Object.values(x.slots).includes(code)).map((x) => x.name);
const utils = (pl: P.PartyPlan | undefined, name: string): string[] => { const s = pl?.members.find((x) => x.name === name)?.slots ?? {}; return [s.utility1, s.utility2].filter((c): c is string => !!c); };
const fn = <T,>(k: string, m: object): T | undefined => (m as Record<string, unknown>)[k] as T | undefined; // 8062499 has none
const pieces = (w: World): P.KitPiece[] => fn<typeof P.kitPieces>("kitPieces", P)?.(w, RA) ?? [];
const cases: [string, boolean, string][] = [];
/** The window's stock of the kit plan's potions laid in (the Saturday state). */
const stockOf = (w: World): Record<string, number> => Object.fromEntries(P.kitPotions(w, RA).map((k) => [k.code, Math.max(k.want, k.held.bank)]));

/** Case 4's tidy verdict on the field-less World, before any World lists the field (a memo keyed short would serve it later). */
const first4 = tidyVerdicts(worldOf({ bank: { [ARMOR]: 1 } })).find((x) => x.code === ARMOR)?.why;

// ── 1. the tank's slot takes a res potion where it saves more than the boost; one that saves nothing stays off ──
{
  const air = P.raidKit(worldOf(), RA)?.plan, water = P.raidKit(worldOf({ res: WATER }), RA)?.plan;
  const ok = !!air?.admitted && utils(air, "First").includes(AIR) && !utils(air, "First").includes("health_boost_potion") && (air.members.find((x) => x.name === "First")?.use.greater_health_potion ?? 0) > 1
    && !!water?.admitted && !wearers(water, WATER).length;
  cases.push(["1. the kit plan's tank (First, its restore drunk) takes the Air Res Potion, its boost off; the Water Res Potion saves nothing against the Pixie: worn by nobody", ok,
    `Air Res listed: ${air ? `p ${(air.p * 100).toFixed(1)}%, First ${utils(air, "First").join(" + ")}; ${P.potsWhy(worldOf(), air)}` : "no plan"} · Water Res listed: worn by ${wearers(water, WATER).join(", ") || "nobody"}`]);
}
// ── 2. asked and made ──
{
  const w = worldOf({ pieces: [ARMOR] }), kit = P.raidKit(w, RA)?.plan, ps = ["Second", "Third", "Fourth"].map((n) => Tr.raidKitParents(w, n).find((p) => p.key === KEY));
  // task 084 (D): a capped fighter holds the kit's parents for their kills alone — no fighter makes the piece
  const fighters = ["First", "Fifth"].filter((n) => { const r = rank(n, w); return [...r.supply, ...r.objectives].some((c) => c.step.work.kind === "craft" && c.step.work.code === ARMOR); });
  const bill = ps[1] ? billOf(w, "Third", ps[1].demand, undefined, false, undefined, true, false, true) : undefined, leaves = [...(bill?.leaves.values() ?? [])];
  const banked = worldOf({ pieces: [ARMOR], bank: { [ARMOR]: 1 } }), closed = ["Second", "Third", "Fourth"].flatMap((n) => Tr.raidKitParents(banked, n).filter((p) => p.key === KEY));
  const why = P.kitWhy(w, RA);
  const ok = wearers(kit, ARMOR).join() === "First" && JSON.stringify(pieces(w)) === JSON.stringify([{ code: ARMOR, want: 1, held: { bank: 0, bags: 0, worn: 0 }, maker: "Third" }])
    && ps.every((p) => p?.label === `the raid's kit: Snakeskin Armor ×1 for the enchanted fairy, made by Third — 0 held of 1, for the window of 12-05 21:00Z` && JSON.stringify(p.demand) === JSON.stringify([[ARMOR, 1]]))
    && !fighters.length && leaves.some((l) => l.code === ARMOR && l.work.kind === "craft") && leaves.some((l) => l.code === "jasper_crystal" && l.work.kind === "buy") && !closed.length
    && why.includes("; its pieces: Snakeskin Armor 0 held of 1 — made by Third");
  cases.push(["2. B: listed — the kit plan wears one copy on its tank, every worker's need (made by Third), its bill crafts it and buys the jasper; no fighter's; the why names it; banked: closed", ok,
    `the kit plan: ${kit ? `p ${(kit.p * 100).toFixed(1)}%, the armour on ${wearers(kit, ARMOR).join(", ") || "nobody"}` : "none"} · ${ps[1]?.label ?? "no need"} · fighters ${fighters.length} · the bill: ${leaves.map((l) => `${l.kind} ${l.code} ${l.qty}`).join(", ")} · banked: ${closed.length} · why "${why}"`]);
}
// ── 3. worn by the raid's wearer only, kept by the tidy ──
{
  const base = worldOf({ pieces: [ARMOR], bank: { [ARMOR]: 1 } }), w = worldOf({ pieces: [ARMOR], bank: { [ARMOR]: 1, ...stockOf(base) } });
  const rp = P.raidPlan(w, RA)?.plan, first = w.characters.find((c) => c.name === "First")!;
  const pools = w.characters.map((c) => [c.name, poolBank(w, c.name).some((b) => b.code === ARMOR)] as const);
  // and First wearing it after a window: its fights alone take it off
  const worn = { ...w, characters: w.characters.map((c) => (c.name === "First" ? { ...c, body_armor_slot: ARMOR } : c)), bank: w.bank.filter((b) => b.code !== ARMOR) };
  const alone = ["skeleton", "goblin", "cultist_emperor"].flatMap((m) => [fightRec(first, w, m)?.codes ?? [], fightRec(worn.characters.find((c) => c.name === "First")!, worn, m)?.codes ?? []]);
  const lich = P.partyPlan(w, ["First", "Fifth", "Fourth"], "lich", {}, "held");
  const v = tidyVerdicts(w).find((x) => x.code === ARMOR);
  // task 143: with the members' three slots the raid's plan here does better without the armour (99.5% crossed, more damage a second than
  // 99.8% in it); the kit plan still wears it on its tank (case 2) — worn by the raid's tank or nobody, and the why names where
  const on = wearers(rp, ARMOR);
  const ok = !!rp?.admitted && on.every((n) => n === "First") && utils(rp, "First").includes(AIR) && pools.every(([, has]) => !has)
    && alone.every((codes) => !codes.includes(ARMOR)) && !!lich && !wearers(lich, ARMOR).length && v?.why === "the raid's pieces (stage.json party.raidPieces)" && !v.outdated
    && (!on.length || P.kitWhy(w, RA).includes("; its pieces: Snakeskin Armor on First"));
  cases.push(["3. B: banked, the stock laid in, the plan kept — the raid's plan wears it on First or not at all (with the Air Res); out of every pool, no fight alone (First wearing it too) and no boss's party wears it; the tidy keeps it", ok,
    `the raid: ${rp ? `p ${(rp.p * 100).toFixed(1)}% (${rp.from}), the armour on ${wearers(rp, ARMOR).join(", ") || "nobody"}, First ${utils(rp, "First").join(" + ")}` : "none"} · pools ${pools.map(([n, h]) => `${n} ${h ? "has" : "lacks"}`).join(", ")} · First alone ${alone.map((c) => (c.includes(ARMOR) ? "wears" : "no")).join("/")} · the lich: ${lich ? `on ${wearers(lich, ARMOR).join(", ") || "nobody"}` : "no plan"} · the tidy: ${v?.why ?? "none"} · why "${P.kitWhy(w, RA)}"`]);
}
// ── 4. with the field left out nothing changes; the field parsed ──
{
  const w = worldOf({ bank: { [ARMOR]: 1 } }), v = tidyVerdicts(w).find((x) => x.code === ARMOR);
  const pools = w.characters.map((c) => poolBank(w, c.name).some((b) => b.code === ARMOR));
  const parsed = parseStages(JSON.stringify({ stages: [{ name: "s", fighters: 50, party: { raidPieces: [ARMOR, "nope", AIR, "iron_pickaxe", "healing_rune"] } }, { name: "t", fighters: 50, party: { raidPieces: ARMOR } }] }));
  const needs = ["Second", "Third", "Fourth"].flatMap((n) => Tr.raidKitParents(w, n).filter((p) => p.key === KEY));
  const ok = pools.every(Boolean) && !needs.length && !pieces(w).length && !P.kitWhy(w, RA).includes("its pieces") && v?.why === first4
    && JSON.stringify(parsed.stages[0].party) === JSON.stringify({ raidPieces: [ARMOR] }) && parsed.stages[1].party === undefined
    && ["s: party.raidPieces nope (unknown)", `s: party.raidPieces ${AIR} (not a piece)`, "s: party.raidPieces iron_pickaxe (not a piece)", "s: party.raidPieces healing_rune (not a piece)", "t: party.raidPieces (not a list)"].every((u) => parsed.unknown.includes(u));
  cases.push(["4. B: the field left out — banked, the armour is in every pool, no need, no why, the tidy's verdict as on a World seen before the field; parsed: a bad code or a non-list reported and left out", ok,
    `pools ${pools.map((h) => (h ? "has" : "lacks")).join("/")} · needs ${needs.length} · the tidy: ${v ? `${v.why}${v.outdated ? " (goes)" : ""}` : "none"} (first seen: ${first4}) · parsed ${JSON.stringify(parsed.stages.map((s) => s.party ?? null))}; ${parsed.unknown.join("; ")}`]);
}
// ── 5. a fight alone and a boss's party as before ──
{
  const off = worldOf(), on = worldOf({ pieces: [ARMOR] }), first = (w: World) => w.characters.find((c) => c.name === "First")!;
  const alone = (w: World): string => (fightRec(first(w), w, "skeleton")?.codes ?? []).join(",");
  const lich = (w: World): string => JSON.stringify(P.partyPlan(w, ["First", "Fifth", "Fourth"], "lich", {}, "held")?.members.map((x) => x.slots) ?? null);
  const ok = !!alone(off) && alone(on) === alone(off) && lich(on) === lich(off) && lich(off) !== "null";
  cases.push(["5. listed, nothing banked — First's set at the skeleton (its task) and the lich's party plan are the field-less World's", ok,
    `First at the skeleton: ${alone(on) === alone(off) ? "the same" : `${alone(on)} against ${alone(off)}`} · the lich: ${lich(on) === lich(off) ? "the same" : "differs"}`]);
}

let failed = 0;
for (const [name, pass, s] of cases) { console.log(`${pass ? "ok  " : "FAIL"} ${name}: ${s}`); if (!pass) failed++; }
console.log(failed ? `check-raid-pieces: ${failed} of ${cases.length} failed` : `check-raid-pieces: ${cases.length} cases ok`);
process.exit(failed ? 1 : 0);
