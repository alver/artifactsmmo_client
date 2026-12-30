// Task 143: a party's three artifact slots — on the 12-30 00:00 snapshot (scripts/fixtures/world-2026-12-30-0000.json: the five at the
// stage's levels, every one wearing the Novice Guide and the Lost World Map, the workers the Altar Doll, First and Fifth the star; 3
// stars, 5 pearls, 2 dolls, the Life Crystal banked) with the five Altar Totems banked; no kept split or plan; the Sun at its pull (5
// minutes before its opening), its split searched as the runtime does (party.ts raidSplitSearch) and kept in the World:
//   1. B: the Sun's plan (its split, each member's set as worn, take and potions a fight, the fight's p, damage and fights, the kit's
//      potions; and every pair and trio its split search weighs, each on the whole bank — the search itself is kept by the fleet's
//      gear wherever it is) is the same with Fourth in the guide and the map (as the snapshot), in the guide alone and in a doll and a
//      pearl; the Empress's (First + Second + Fifth, the "held" search, no raid's window kept: its sets and its members' wear) the
//      same with Second in each;
//   2. the Sun's First + Fifth + Fourth (the raid's plan in what is held) and the Empress's trio reach 142's E.2 three-slot column:
//      p 99.3% at 22,117 damage a won fight; p 94.0% at 198 s a win;
//   3. each member's step names its three slots and its reset at the Sun's pull (from the snapshot's guide, doll or star, and map)
//      wears exactly them — the plan's combat artifacts, no wisdom artifact the plan did not pick — in one pass (one unequip, one
//      equip, batched), and the gate's verdict on the worn sets is the plan's;
//   4. a member under its cap keeps the pinned two in a party, as before: First at 49 in the Sun's First + Fifth + Fourth — its set
//      fixes both, its step's set leaves their slots alone and its kit keeps them.
// On the start (4e2bd4f) 1, 2 and 3 fail (the members' wisdom artifacts fixed as worn: the plan moves with them, one slot left); 4 holds.
//   npm run check -- check-party-slots
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { item, loadCatalog, monster } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { stocksOf } from "../src/plan/planner/consumables";
import { kitPotions, partyCycle, partyPlan, raidChoice, raidPlan, raidSplit, raidSplitSearch } from "../src/plan/planner/party";
import * as decide from "../src/plan/planner/decide";
import { kitOf } from "../src/plan/planner/wears";
import { fightOptions } from "../src/plan/planner/reach";
import { PINNED_ARTIFACTS, nextGearAction } from "../src/plan/jobgear";
import { partyRate } from "../src/sim/monte";
import { applyGear, baseStats } from "../src/sim/stats";
import { GEAR_SLOTS } from "../src/types/api";
import type { Character, GearSlot } from "../src/types/api";
import type { PartyChoice } from "../src/plan/planner/party";
import type { World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const SUN = "god_of_the_sun", EMPRESS = "sandwhisper_empress", TRIO = ["First", "Second", "Fifth"], RAIDERS = ["First", "Fifth", "Fourth"];
const ARTS: GearSlot[] = ["artifact1", "artifact2", "artifact3"];
const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-30-0000.json", "utf8")) as { world: World }).world;
/** The snapshot, five totems banked; `who` wearing `arts` in its three slots (what it took off banked, what it put on from the bank). */
function worldOf(who?: string, arts?: string[], patch: Partial<Character> = {}): World {
  const bank = new Map<string, number>(fx.bank.map((b) => [b.code, b.quantity]));
  bank.set("altar_totem", 5);
  bank.set("star_dust", 0); // no dust: no star trip
  const characters = fx.characters.map((c) => {
    if (c.name !== who) return c;
    const out = { ...c, ...patch } as Record<string, unknown>;
    // the game's stats follow the gear: what it took off leaves its effects, what it put on brings its own (baseStats stays)
    const restat = (code: string, k: number): void => { for (const e of item(code)?.effects ?? []) for (const f of e.code === "hp" ? ["max_hp", "hp"] : [e.code]) if (typeof out[f] === "number") out[f] = (out[f] as number) + k * e.value; };
    if (arts) ARTS.forEach((g, i) => { const was = out[`${g}_slot`] as string, now = arts[i] ?? ""; out[`${g}_slot`] = now; if (was) { bank.set(was, (bank.get(was) ?? 0) + 1); restat(was, -1); } if (now) { bank.set(now, (bank.get(now) ?? 0) - 1); restat(now, 1); } });
    return out as unknown as Character;
  });
  const w: World = { ...fx, characters, bank: [...bank].filter(([, q]) => q > 0).map(([code, quantity]) => ({ code, quantity })), current: {}, away: undefined, inside: undefined,
    raidPlans: undefined, raidSplits: undefined, events: [], market: undefined, config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"] };
  return { ...w, stocks: stocksOf(w) };
}
/** The Sun at its pull, its split settled as the runtime settles and keeps it (state/planner.ts raidSplitCheck). */
function sunOf(w0: World): World {
  const w = { ...w0, now: fx.raids![SUN].next - 5 * 60_000 };
  let a = raidSplitSearch({ ...w }, SUN);
  for (let i = 0; i < 200 && a.pending; i++) a = raidSplitSearch({ ...w }, SUN);
  return { ...w, raidSplits: { [SUN]: { parties: a.parties, kit: a.kit } } };
}
const cases: [string, boolean, string][] = [];
const ch = (w: World, n: string): Character => w.characters.find((c) => c.name === n)!;
/** A set as worn: its slots, the three artifacts as one sorted list (like slots are interchangeable: the differ keeps a worn one's slot). */
const asWorn = (wear: Record<string, string>): string => JSON.stringify({ ...Object.fromEntries(Object.entries(wear).filter(([g]) => !g.startsWith("artifact")).sort()), arts: ARTS.map((g) => wear[g] ?? "·").sort() });
const combat = (codes: string[]): string[] => codes.filter((c) => item(c)?.type === "artifact" && (item(c)!.effects ?? []).some((e) => ["hp", "dmg", "critical_strike", "haste"].includes(e.code) || e.code.startsWith("res_") || e.code.startsWith("attack_") || e.code.startsWith("dmg_"))).sort();
/** Every party the Sun's split search weighs (pairs and trios of the five), each on the whole bank: the raid's plan in what is held —
 *  the search keeps them by the fleet's gear wherever it is (party.ts raidSplitSearch's key), so the split itself is the base's. */
const NAMES = ["First", "Fifth", "Second", "Third", "Fourth"], CANDS: string[][] = [];
for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) { CANDS.push([NAMES[i], NAMES[j]]); for (let k = j + 1; k < 5; k++) CANDS.push([NAMES[i], NAMES[j], NAMES[k]]); }
const weighed = (w: World): string[] => CANDS.map((p) => { const pl = raidPlan(w, SUN, p)?.plan; return pl ? JSON.stringify([pl.p, Math.round(pl.dmg), pl.members.map((x) => [x.name, combat(x.codes), x.use])]) : "none"; });
/** The Sun's plan: its split and each party's choice. */
function sun(w: World): { pcs: PartyChoice[]; sig: string; text: string } {
  const rs = raidSplit(w, SUN), pcs = rs.parties.map((p) => raidChoice(w, p[0])).filter((pc): pc is PartyChoice => !!pc);
  const sig = JSON.stringify([rs.parties, pcs.map((pc) => [pc.members.map((m) => [m.name, asWorn(m.wear), m.withdraw]), pc.plan.p, Math.round(pc.plan.dmg), pc.kills, pc.plan.members.map((x) => x.use)]), kitPotions(w, SUN).map((k) => [k.code, k.want])]);
  return { pcs, sig, text: `${rs.parties.map((p) => p.join("+")).join(" | ")}: ${pcs.map((pc) => `${(pc.plan.p * 100).toFixed(1)}% ${Math.round(pc.plan.dmg)} ×${pc.kills} [${pc.members.map((m) => `${m.name} ${ARTS.map((g) => m.wear[g] ?? "·").join(",")}`).join("; ")}]`).join(" || ")}` };
}
/** The Empress's trio in what is held (142's E.2: no raid's window kept from the boss). */
function empress(w: World): { sig: string; text: string; p: number; sec: number } {
  const wb = { ...w, raids: undefined }, pl = partyPlan(wb, TRIO, EMPRESS, {}, "held");
  if (!pl) return { sig: "none", text: "no plan", p: 0, sec: Infinity };
  const sec = pl.p > 0 ? partyCycle(wb, pl) : Infinity;
  const wear = (n: string, s: Partial<Record<GearSlot, string>>): string => asWorn(((decide as { memberWear?: typeof decide.wornAs }).memberWear ?? decide.wornAs)(ch(wb, n), s, wb));
  return { p: pl.p, sec, sig: JSON.stringify([pl.p, pl.members.map((x) => [x.name, x.slots, wear(x.name, x.slots), x.use])]), text: `${(pl.p * 100).toFixed(1)}%, ${Math.round(sec)} s a win [${pl.members.map((x) => `${x.name} ${combat(x.codes).join(",")}`).join("; ")}]` };
}

// ── 1. B ──
const VARS: [string, string[] | undefined][] = [["the guide and the map", undefined], ["the guide alone", ["novice_guide"]], ["a doll and a pearl", ["altar_doll", "perfect_pearl"]]];
const base = worldOf(), sunBase = sunOf(base), S0 = sun(sunBase), E0 = empress(base);
{
  const W0 = weighed(sunBase);
  const s = VARS.map(([n, a]) => { if (!a) return [n, S0, 0] as const; const w = sunOf(worldOf("Fourth", a)), ws = weighed(w); return [n, sun(w), ws.filter((x, i) => x !== W0[i]).length] as const; });
  const e = VARS.map(([n, a]) => [n, a ? empress(worldOf("Second", a)) : E0] as const);
  cases.push(["1. B: the Sun's plan (and every party its split search weighs) is the same with Fourth, and the Empress's (its sets, its members' wear) with Second, in the guide and the map, the guide alone, a doll and a pearl",
    s.every(([, x, d]) => x.sig === S0.sig && d === 0) && e.every(([, x]) => x.sig === E0.sig),
    `${s.map(([n, x, d]) => `the Sun, Fourth in ${n}: ${x.sig === S0.sig ? "=" : x.text}${d ? `; ${d} of ${CANDS.length} weighed parties differ` : ""}`).join(" | ")} || ${e.map(([n, x]) => `the Empress, Second in ${n}: ${x.sig === E0.sig ? "=" : x.text}`).join(" | ")}`]);
}

// ── 2. E.2's three-slot column ──
{
  const rp = raidPlan(sunBase, SUN, RAIDERS)?.plan;
  cases.push(["2. the Sun's First + Fifth + Fourth (the raid's plan in what is held) and the Empress's trio reach 142's E.2 three slots: 99.3% at 22,117 damage; 94.0% at 198 s",
    !!rp && rp.p >= 0.993 && rp.dmg >= 22_117 && E0.p >= 0.94 && E0.sec <= 198.5,
    `the Sun: ${rp ? `${(rp.p * 100).toFixed(1)}%, ${Math.round(rp.dmg)} a won fight (${rp.from})` : "no plan"}; the Empress: ${E0.text}`]);
}

// ── 3. the reset at the pull, and the gate ──
{
  const pc = S0.pcs.find((x) => x.members.some((m) => m.name === "Fourth")), m = pc && monster(pc.boss);
  const out: string[] = [];
  let ok = !!pc && !!m;
  const worn: { c: Character; codes: string[] }[] = [];
  for (const mb of pc?.members ?? []) {
    const c0 = ch(sunBase, mb.name), x = pc!.plan.members.find((y) => y.name === mb.name)!;
    const pots = Object.keys(mb.withdraw).filter((c) => item(c)?.type === "utility");
    const desired = { ...mb.wear, utility1: pots[0] ?? "", utility2: pots[1] ?? "" } as Partial<Record<GearSlot, string>>;
    const r = converge({ ...c0, x: 4, y: 1, layer: "overworld" } as Character, sunBase.bank, desired, mb.withdraw);
    // the step names the three slots (a piece or "": banked), and the reset wears exactly them: the plan's combat ones, its kit's others
    const named = ARTS.every((g) => g in mb.wear), step = ARTS.map((g) => mb.wear[g] ?? "?").filter(Boolean).sort();
    const arts = ARTS.map((g) => slotOf(r.c, g)).filter(Boolean).sort(), want = combat(x.codes);
    const fine = r.done && r.unequip <= 1 && r.equip <= 1 && named && arts.join() === step.join() && combat(arts).join() === want.join() && !arts.some((a) => PINNED_ARTIFACTS.has(a) && !x.codes.includes(a));
    ok &&= fine;
    worn.push({ c: c0, codes: GEAR_SLOTS.map((g) => slotOf(r.c, g)).filter(Boolean) }); // its base from before the reset (the sim moves slots, not stats)
    out.push(`${mb.name}: ${ARTS.map((g) => slotOf(c0, g) || "·").join(",")} → ${arts.join(",")} (the step's ${ARTS.map((g) => (g in mb.wear ? mb.wear[g] || "∅" : "·")).join(",")}, the plan's combat ${want.join(",")}; ${r.unequip} unequip, ${r.equip} equip${r.done ? "" : ", no convergence"})`);
  }
  if (pc && m) {
    const gate = partyRate(worn.map((w) => ({ fighter: applyGear(baseStats(w.c), w.codes), threat: threatOf(w.codes) })), m).p;
    ok &&= Math.abs(gate - pc.plan.p) < 1e-9;
    out.push(`the gate ${(gate * 100).toFixed(1)}%, the plan ${(pc.plan.p * 100).toFixed(1)}%`);
  }
  cases.push(["3. each member's step names its three slots and its reset at the Sun's pull wears them (the plan's combat artifacts, no wisdom one it did not pick) in one pass; the gate's verdict on the worn sets is the plan's", ok, out.join("; ")]);
}

// ── 4. a member under its cap ──
{
  const w = worldOf("First", undefined, { level: 49 }), f = ch(w, "First");
  const pl = partyPlan({ ...w, raids: undefined }, RAIDERS, monster("sonnengott")!, {}, "held"), x = pl?.members.find((y) => y.name === "First");
  const fixed = fightOptions(f, w, "sonnengott", true).fixed ?? [];
  const wear = x ? ((decide as { memberWear?: typeof decide.wornAs }).memberWear ?? decide.wornAs)(f, x.slots, w) : {}, kit = kitOf(f, w, wear);
  const pinnedSlots = ARTS.filter((g) => PINNED_ARTIFACTS.has(slotOf(f, g)));
  const ok = ["novice_guide", "lost_world_map"].every((c) => fixed.includes(c) && !!x?.codes.includes(c)) && pinnedSlots.length === 2 && pinnedSlots.every((g) => !(g in wear) || wear[g] === slotOf(f, g)) && ["novice_guide", "lost_world_map"].every((c) => Object.values(kit).includes(c));
  cases.push(["4. First at 49 keeps the pinned two in the Sun's party: fixed in its set, their slots left alone, kept by its kit", ok,
    `fixed ${fixed.join(",")}; set ${x?.codes.filter((c) => item(c)?.type === "artifact").join(",") ?? "none"}; wear ${ARTS.map((g) => wear[g] ?? "·").join(",")}; kit ${ARTS.map((g) => kit[g] ?? "·").join(",")}`]);
}

function slotOf(c: Character, g: string): string { return (c as unknown as Record<string, string>)[`${g}_slot`] ?? ""; }
function threatOf(codes: string[]): number { return codes.reduce((t, c) => t + (item(c)?.effects ?? []).reduce((s, e) => s + (e.code === "threat" ? e.value : 0), 0), 0); }
/** The differ under a reset with `unpin` (the reset of a step whose XP is not asked), action by action until none is left. */
function converge(c0: Character, bank0: World["bank"], desired: Partial<Record<GearSlot, string>>, take: Record<string, number>): { c: Character; done: boolean; unequip: number; equip: number } {
  let c = c0, bank = bank0.map((b) => ({ ...b }));
  let unequip = 0, equip = 0;
  for (let i = 0; i < 20; i++) {
    const act = nextGearAction(c, bank, desired, { reset: true, unpin: true, utility: take, keep: [] });
    if (!act) return { c, done: true, unequip, equip };
    const inv = new Map((c.inventory ?? []).filter((x) => x.code).map((x) => [x.code, x.quantity]));
    const put = (code: string, q: number): void => { inv.set(code, (inv.get(code) ?? 0) + q); };
    const bq = (code: string, q: number): void => { const b = bank.find((x) => x.code === code); if (b) b.quantity += q; else bank.push({ code, quantity: q }); bank = bank.filter((x) => x.quantity > 0); };
    const set = (k: string, v: string | number): void => { c = { ...c, [k]: v } as Character; };
    if (act.kind === "unequip") { unequip++; for (const sl of act.slots) { put(slotOf(c, sl.slot), sl.slot.startsWith("utility") ? Number((c as unknown as Record<string, number>)[`${sl.slot}_slot_quantity`] ?? 1) : 1); set(`${sl.slot}_slot`, ""); if (sl.slot.startsWith("utility")) set(`${sl.slot}_slot_quantity`, 0); } }
    else if (act.kind === "equip") { equip++; for (const it of act.items) { put(it.code, -it.quantity); set(`${it.slot}_slot`, it.code); if (it.slot.startsWith("utility")) set(`${it.slot}_slot_quantity`, Number((c as unknown as Record<string, number>)[`${it.slot}_slot_quantity`] ?? 0) + it.quantity); } }
    else if (act.kind === "withdraw") for (const it of act.items) { bq(it.code, -it.quantity); put(it.code, it.quantity); }
    else if (act.kind === "deposit") for (const it of act.items) { bq(it.code, it.quantity); put(it.code, -it.quantity); }
    else if (act.kind === "deposit-gold") set("gold", c.gold - act.quantity);
    else if (act.kind === "goto-bank") c = { ...c, x: 4, y: 1, layer: "overworld" } as Character;
    c = { ...c, inventory: [...inv].filter(([, q]) => q > 0).map(([code, quantity], j) => ({ slot: j + 1, code, quantity })) };
  }
  return { c, done: false, unequip, equip };
}

const bad = cases.filter(([, ok]) => !ok);
for (const [n, ok, d] of cases) console.log(`${ok ? "ok  " : "FAIL"} ${n}: ${d}`);
console.log(`check-party-slots: ${bad.length ? `${bad.length} of ${cases.length} failed` : `${cases.length} of ${cases.length} cases ok`}`);
process.exit(bad.length ? 1 : 0);
