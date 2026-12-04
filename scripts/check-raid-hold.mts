// Task 075: the raid's plan holds — a solve that does not flip — on the live World of 15:19 UTC on 12-02
// (scripts/fixtures/world-2026-12-02-1519.json: First 46, Fifth 46, Fourth 31; Greater Health ×8, one Healing Aura Rune banked,
// no Enchanted Potion; Fourth wears two Royal Skeleton Rings), stage 4 naming Fourth the third and listing the Enchanted Fairy
// (read: Thu 21:00, or open where a case says so, with the way in's 13 Enchanted Potions banked); `party.runes` only where a case
// lists it:
//   1. A: two aura runes held, Greater Health ×60, the floor at 90% (task 082: the held search passes 80%), the window open — the
//      held search is under it, the kit's sets are held: the raid passes on the candidates (not the held search's) and asks no
//      rune; the why names where it came from;
//   2. B: the plan kept (raidKeep) and a second decision on a slightly changed bank (the stage's four boosts laid in, on which the
//      solve alone ends on other sets): the kept sets, "kept since …", the step wears them;
//   3. B: a kept plan whose piece is gone (a ring it wears taken out of the bank) — dropped, said once (the next keep says nothing);
//   4. B: a candidate better by less than RAID_KEEP does not replace the kept plan (a kept set one swap from the best, a little
//      worse, stays);
//   5. A: no `party.runes` (070's rule), one aura rune, the floor at 90% (task 082: the held search passes 75%): a candidate passes,
//      so the raid asks no rune and partyWants wants none.
// On 7f38fc9 (073) every case fails. node --import tsx scripts/check-raid-hold.mts
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { rank } from "../src/plan/planner/decide";
import * as P from "../src/plan/planner/party";
import type { BankItem, GearSlot } from "../src/types/api";
import type { KeptRaid, Raid, Stage, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-02-1519.json", "utf8")) as { world: World }).world;
const config = { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"];
const NEXT = Date.parse("2026-12-03T21:00:00Z"), GHP = "greater_health_potion", AURA = "healing_aura_rune", EP = "enchanted_potion", RAID = "enchanted_fairy";
const NAMES = ["First", "Fifth", "Fourth"];
const BOOSTS = { air_boost_potion: 180, earth_boost_potion: 180, fire_boost_potion: 180, water_boost_potion: 180 };
type Slots = Partial<Record<GearSlot, string>>;
type O = { bank?: Record<string, number>; runes?: Record<string, number>; floor?: number; open?: boolean; kept?: Record<string, KeptRaid> };
const worldOf = (o: O = {}): World => {
  const stages = fx.stages!.map((s): Stage => (s.name.startsWith("4") ? { ...s, party: { third: "Fourth", raids: [RAID], ...(o.runes ? { runes: o.runes } : {}) } } : s));
  const bank: BankItem[] = fx.bank.map((b) => ({ ...b, quantity: o.bank?.[b.code] ?? b.quantity })).filter((b) => b.quantity > 0);
  for (const [code, quantity] of Object.entries(o.bank ?? {})) if (quantity > 0 && !bank.some((b) => b.code === code)) bank.push({ code, quantity });
  const raid: Raid = o.open ? { code: RAID, monster: "pixie", next: NEXT, hours: 12, status: "active", start: fx.now - 600_000, end: fx.now + 12 * 3_600_000 - 600_000, left: 900_000, total: 1_200_000 }
    : { code: RAID, monster: "pixie", next: NEXT, hours: 12, status: "finished_success" };
  return { ...fx, config: { ...config, risk: { ...(typeof config.risk === "object" ? config.risk : {}), minWin: o.floor ?? 0.75 } } as World["config"], stages, bank, current: {}, market: undefined, raids: { [RAID]: raid }, ...(o.kept ? { raidPlans: o.kept } : {}) };
};
const fn = <T,>(k: string): T | undefined => (P as Record<string, unknown>)[k] as T | undefined; // 7f38fc9 has none
type RP = { plan?: P.PartyPlan; from?: string; dps?: number; dropped?: string };
const plan = (w: World): RP | undefined => fn<(w: World, c: string) => RP | undefined>("raidPlan")?.(w, RAID);
const keep = (w: World): { plans: Record<string, KeptRaid>; said: { name: string; text: string }[] } | undefined => fn<typeof keep>("raidKeep")?.(w);
const same = (a: Slots, b: Slots): boolean => { const ks = new Set([...Object.keys(a), ...Object.keys(b)]) as Set<GearSlot>; for (const k of ks) if ((a[k] || undefined) !== (b[k] || undefined)) return false; return true; };
const sets = (pl?: { members: { slots: Slots }[] }): Slots[] => pl?.members.map((x) => x.slots) ?? [];
const pct = (p?: number): string => (p == null ? "-" : `${(p * 100).toFixed(1)}%`);
const cases: [string, boolean, string][] = [];

// ── 1. the held search under the floor, the kit's sets held: the raid passes on the candidates, no rune ──
{
  const w = worldOf({ bank: { [AURA]: 2, [GHP]: 60, [EP]: 13 }, floor: 0.9, open: true }); // task 082: at 80% the held search passes
  const held = P.partyPlan(w, NAMES, "pixie"), kit = P.raidKit(w, RAID)?.plan, r = plan(w), rc = P.raidChoice(w, "First"), step = rank("First", w).step;
  const kitRunes = kit?.members.filter((x) => x.slots.rune === AURA).length ?? 9;
  const ok = !!held && held.p < 0.9 && !!kit && kitRunes <= 2 && !!r?.plan?.admitted && !!r.from && r.from !== "the held search" && !!rc && !rc.waits && !rc.runes?.length && !!rc.raid
    && new RegExp(`the raid: enchanted fairy .*wins \\d+% of fights \\(${r.from}\\)`).test(step.why);
  cases.push(["1. A: the held search under the floor (90%), the kit's sets held — the raid passes on the candidates and asks no rune; the why names where it came from", ok,
    `held ${pct(held?.p)} · the kit ${pct(kit?.p)} on ${kitRunes} aura · the plan ${pct(r?.plan?.p)} (${r?.from ?? "none"}) · the choice: ${rc ? (rc.waits ? `waits ${rc.waits}` : `plays ${pct(rc.plan.p)}`) : "none"} · ${step.why.slice(0, 160)}`]);
}
// ── 2. the plan kept across a second decision on a slightly changed bank ──
{
  const w1 = worldOf({ bank: { [AURA]: 2, [GHP]: 60 } }), r1 = plan(w1), k1 = keep(w1);
  const alone = plan(worldOf({ bank: { [AURA]: 2, [GHP]: 60, ...BOOSTS } }));
  const w2 = worldOf({ bank: { [AURA]: 2, [GHP]: 60, ...BOOSTS, [EP]: 13 }, kept: k1?.plans, open: true }), r2 = plan(w2), step = rank("First", w2).step;
  const at = new Date(fx.now).toISOString().slice(11, 16) + "Z", wear = Object.fromEntries(Object.entries(sets(r1?.plan)[0] ?? {}).filter(([g]) => !g.startsWith("artifact") && !g.startsWith("utility") && g !== "bag"));
  const ok = !!r1?.plan?.admitted && !!k1?.plans[RAID] && k1.said.length === 0 && !sets(alone?.plan).every((s, i) => same(s, sets(r1.plan)[i]))
    && r2?.from === `kept since ${at}` && sets(r2.plan).every((s, i) => same(s, sets(r1.plan)[i])) && new RegExp(`\\(kept since ${at}\\)`).test(step.why) && same(Object.fromEntries(Object.entries(step.wear ?? {}).filter(([g]) => g in wear || !(g.startsWith("artifact") || g.startsWith("utility") || g === "bag"))), wear);
  cases.push(["2. B: the plan kept, a second decision on a slightly changed bank (four boosts laid in, where the solve alone ends on other sets): the kept sets, \"kept since …\", the step wears them", ok,
    `first ${pct(r1?.plan?.p)} (${r1?.from ?? "none"}), kept ${k1?.plans[RAID] ? `${pct(k1.plans[RAID].p)} at ${new Date(k1.plans[RAID].at).toISOString().slice(11, 16)}Z` : "none"} · boosts alone ${pct(alone?.plan?.p)} (${alone?.from ?? "none"}), the same sets: ${sets(alone?.plan).every((s, i) => same(s, sets(r1?.plan)[i]))} · boosts with it ${pct(r2?.plan?.p)} (${r2?.from ?? "none"}) · wears ${JSON.stringify(step.wear)} vs ${JSON.stringify(wear)} · ${step.why.slice(0, 140)}`]);
}
// ── 3. a kept plan whose piece is gone: dropped, said once ──
{
  const w1 = worldOf({ bank: { [AURA]: 2, [GHP]: 60 } }), k1 = keep(w1)?.plans;
  // a piece the kept plan wears that only the bank holds (no member wears it or carries it)
  const own = (c: string): boolean => fx.characters.some((ch) => NAMES.includes(ch.name) && (Object.entries(ch).some(([k, v]) => k.endsWith("_slot") && v === c) || (ch.inventory ?? []).some((s) => s.code === c)));
  const gone = k1?.[RAID]?.members.flatMap((x) => Object.entries(x.slots).filter(([g, c]) => !!c && !g.startsWith("utility") && g !== "rune" && !own(c!)).map(([, c]) => c!))[0];
  const w3 = worldOf({ bank: { [AURA]: 2, [GHP]: 60, ...(gone ? { [gone]: 0 } : {}) }, kept: k1 }), r3 = plan(w3), k3 = keep(w3);
  const again = k3 && keep(worldOf({ bank: { [AURA]: 2, [GHP]: 60, ...(gone ? { [gone]: 0 } : {}) }, kept: k3.plans }));
  const ok = !!gone && !!r3?.dropped && r3.dropped.includes("gone") && k3?.said.length === 1 && /^the raid's plan \(enchanted_fairy, kept since \d\d:\d\dZ\) is dropped: .* gone$/.test(k3.said[0].text)
    && (k3.plans[RAID] == null || !k3.plans[RAID].members.some((x) => Object.values(x.slots).includes(gone))) && !(again?.said.length);
  cases.push(["3. B: a kept plan whose piece is gone — dropped, said once", ok,
    `taken out: ${gone ?? "none"} · ${r3?.dropped ?? "not dropped"} · said: ${k3?.said.map((s) => `${s.name}: ${s.text}`).join(" | ") || "nothing"} · the new plan ${k3?.plans[RAID] ? pct(k3.plans[RAID].p) : "none"} · the next keep says ${again?.said.length ?? 0}`]);
}
// ── 4. a candidate better by less than the margin does not replace it ──
{
  const w = worldOf({ bank: { [AURA]: 2, [GHP]: 60 } }), x = plan(w), margin = fn<number>("RAID_KEEP") ?? 0;
  let found: { from?: string; dps?: number; what: string } | undefined, replaced: string | undefined;
  // a kept set one swap from the best (another member's piece for that slot): the first that stays with less damage a second
  for (const [i, m] of (x?.plan?.members ?? []).entries()) for (const g of Object.keys(m.slots) as GearSlot[]) for (const alt of new Set(sets(x!.plan).map((s) => s[g]).filter((c) => c && c !== m.slots[g]))) {
    if (found) continue;
    const slots = sets(x!.plan).map((s, j) => (j === i ? { ...s, [g]: alt } : s));
    const r = plan(worldOf({ bank: { [AURA]: 2, [GHP]: 60 }, kept: { [RAID]: { members: NAMES.map((name, j) => ({ name, slots: slots[j] })), p: 0.9, dmg: 10_000, at: fx.now - 3_600_000 } } }));
    const what = `${m.name} in ${alt} for its ${m.slots[g]}`;
    if (r?.from?.startsWith("kept") && (r.dps ?? 0) < (x!.dps ?? 0)) found = { from: r.from, dps: r.dps, what };
    else if (r && !r.from?.startsWith("kept")) replaced ??= `${what}: replaced (${r.from}, ${(r.dps ?? 0).toFixed(3)}/s)`;
  }
  const ok = !!x?.plan?.admitted && margin === 0.03 && !!found && (x.dps ?? 0) <= (found.dps ?? 0) * (1 + margin);
  cases.push(["4. B: a candidate better by less than RAID_KEEP (3% of the damage a second) does not replace the kept plan", ok,
    `the best ${pct(x?.plan?.p)} ${(x?.dps ?? 0).toFixed(3)}/s (${x?.from ?? "none"}) · kept ${found ? `${found.what}: ${(found.dps ?? 0).toFixed(3)}/s, stays (${found.from})` : "none found"}${replaced ? ` · ${replaced}` : ""}`]);
}
// ── 5. no `party.runes`, one aura rune: a candidate passes, so no rune is asked ──
{
  const w = worldOf({ bank: { [GHP]: 60, [EP]: 13 }, open: true, floor: 0.9 }); // task 082: at 75% the held search passes
  const held = P.partyPlan(w, NAMES, "pixie"), r = plan(w), rc = P.raidChoice(w, "First"), want = P.partyWants(w);
  const ok = !!held && !held.admitted && !!r?.plan?.admitted && !!rc && !rc.waits && !rc.runes?.length && !want;
  cases.push(["5. A: no `party.runes` (070's rule), one aura rune: a candidate passes — the raid asks no rune, partyWants none", ok,
    `held ${pct(held?.p)} · the plan ${pct(r?.plan?.p)} (${r?.from ?? "none"}), runes ${r?.plan?.members.map((x) => x.slots.rune ?? "-").join(",") ?? "-"} · the choice: ${rc ? (rc.waits ? `waits ${rc.waits}` : `plays ${pct(rc.plan.p)}`) : "none"} · wanted: ${want ? want.waits : "none"}`]);
}

let failed = 0;
for (const [name, pass, s] of cases) { console.log(`${pass ? "ok  " : "FAIL"} ${name}: ${s}`); if (!pass) failed++; }
console.log(failed ? `check-raid-hold: ${failed} of ${cases.length} failed` : `check-raid-hold: ${cases.length} cases ok`);
process.exit(failed ? 1 : 0);
