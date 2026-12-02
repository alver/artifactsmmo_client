// Task 073: the raid's kit — its fight potions brewed (A), the party's runes listed (B), a boss's loss at what it costs (C: the
// planner's side; the runner's is scenarios/party-loss and party-brake), on the live World of 09:00 UTC on 12-02
// (scripts/fixtures/world-2026-12-02-0900.json: First 46, Fifth 45, Fourth 31, Third alchemy 45 and the cooking holder below the
// stage's fishing; glowstem ×126, algae ×523, no egg; bank 38,589 gold), the lich's and the priestess's first kills done, stage 4
// naming Fourth the third and, where a case says so, listing the Enchanted Fairy (read: Thu 21:00) and `party.runes`:
//   1. A: Greater Health ×8 — the kit plan wears it, the need opens for every worker, the brewer Third's: "Greater Health Potion
//      ×52 … 8 held of 60"; the eggs hunted by the worker that takes one in the fewest seconds (not the cooking holder Third), the
//      other worker hunts none; eggs banked: Third brews, the glowstem from the bank; no fighter has the need;
//   2. A: closed at 60, and with no raid listed; at 40 open only while a step on it is in flight;
//   3. A: a potion of the plan the fleet cannot brew (Third's alchemy at 30): no need, named in the raid's why;
//   4. B: `runes` 2, one held — wanted, its gold kept aside, bought by the kit plan's wearer once the bank frees it, the way in's
//      fare first; two held — none listed is wanted; no `runes` — 070's rule as before; a bad code or count reported, ignored;
//   5. C: the pick test — the priestess on the bank's splash (one aura rune, ~18 a win): not the party's (072 played it); the
//      fixture's cheapest plan, the lich on two runes and one boost a win: the party's, each member's rate with it over its pick
//      (no plan of no potion passes on the fixture: without splash and boost none is admitted, even at a 60% floor).
// On 5cc8f79 (072) every case fails. node --import tsx scripts/check-raid-kit.mts
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { rank } from "../src/plan/planner/decide";
import { dropSec } from "../src/plan/planner/pick";
import * as P from "../src/plan/planner/party";
import * as Tr from "../src/plan/planner/train";
import { parseStages } from "../src/plan/planner/stage";
import type { BankItem } from "../src/types/api";
import type { Raid, Stage, Step, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-02-0900.json", "utf8")) as { world: World }).world;
const config = { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"];
const NEXT = Date.parse("2026-12-03T21:00:00Z"), GHP = "greater_health_potion", EP = "enchanted_potion", AURA = "healing_aura_rune", KEY = `offer:kit:enchanted_fairy:${GHP}`;
const read: Record<string, Raid> = { enchanted_fairy: { code: "enchanted_fairy", monster: "pixie", next: NEXT, hours: 12, status: "finished_success" } };
const done = new Set(["lich_please", "take_her_down"]);
type O = { raid?: boolean; runes?: Record<string, number>; bank?: Record<string, number>; gold?: number; now?: number; current?: World["current"]; alch?: number };
/** The fixture, the two first kills done, stage 4 naming Fourth the third and (`raid`) listing the Enchanted Fairy, read. */
const worldOf = (o: O = {}): World => {
  const stages = fx.stages!.map((s): Stage => (s.name.startsWith("4") ? { ...s, achievements: [...s.achievements!, ...done], party: { third: "Fourth", ...(o.raid ? { raids: ["enchanted_fairy"] } : {}), ...(o.runes ? { runes: o.runes } : {}) } } : s));
  const bank: BankItem[] = fx.bank.map((b) => ({ ...b, quantity: o.bank?.[b.code] ?? b.quantity })).filter((b) => b.quantity > 0);
  for (const [code, quantity] of Object.entries(o.bank ?? {})) if (quantity > 0 && !bank.some((b) => b.code === code)) bank.push({ code, quantity });
  const achievements = fx.achievements.map((a) => (done.has(a.code) ? { ...a, completed_at: "2026-12-02T10:30:00Z", objectives: a.objectives.map((x) => ({ ...x, progress: x.total })) } : a));
  const characters = fx.characters.map((c) => (c.name === "Third" && o.alch != null ? { ...c, alchemy_level: o.alch } : c));
  return { ...fx, now: o.now ?? fx.now, config, stages, characters, bank, achievements, bankGold: o.gold ?? fx.bankGold, current: o.current ?? {}, market: undefined, ...(o.raid ? { raids: read } : {}) };
};
const fn = <T,>(k: string, m: object): T | undefined => (m as Record<string, unknown>)[k] as T | undefined; // 5cc8f79 has none
const kitParents = (w: World, n: string): { key: string; label: string }[] => fn<typeof kitParents>("raidKitParents", Tr)?.(w, n) ?? [];
const said = (s: Step): string => `${s.character}: [${s.reason?.rule}] ${s.target} ×${s.units}`;
const cases: [string, boolean, string][] = [];
/** The fighters' food cooked ahead (no cook step first), two aura runes held, the way in's 13 potions banked (its need closed). */
const FED = { cooked_bass: 3000, [AURA]: 2, [EP]: 13 };
const WORKERS = ["Second", "Third", "Fourth"];

// ── 1. the kit's need opens: the eggs' hunter, the brew ──
{
  const w = worldOf({ raid: true, bank: { ...FED, [GHP]: 8 } });
  const ps = WORKERS.map((n) => kitParents(w, n).find((p) => p.key === KEY)), fighters = ["First", "Fifth"].flatMap((n) => kitParents(w, n));
  const steps = Object.fromEntries(WORKERS.map((n) => [n, rank(n, w).step]));
  const sec = { Second: dropSec("egg", w.characters.find((c) => c.name === "Second")!, w), Fourth: dropSec("egg", w.characters.find((c) => c.name === "Fourth")!, w) };
  const hunter = sec.Second <= sec.Fourth ? "Second" : "Fourth", other = hunter === "Second" ? "Fourth" : "Second";
  const brew = rank("Third", worldOf({ raid: true, bank: { ...FED, [GHP]: 8, egg: 26 } })).step;
  const ok = ps.every((p) => !!p && /^the raid's kit: Greater Health Potion ×52 for the enchanted fairy, brewed by Third — 8 held of 60 \(a window of 60 fights\), for the window of 12-03 21:00Z$/.test(p.label)) && !fighters.length
    && steps[hunter].target === "src:egg" && steps[hunter].reason?.rule === "fed" && /^worker, the raid's kit: .*Greater Health Potion ×52/.test(steps[hunter].why) && steps[other].target !== "src:egg" && steps.Third.target !== "src:egg"
    && brew.target === `mat:${GHP}` && brew.work.kind === "craft" && (brew.withdraw?.glowstem_leaf ?? 0) >= 2 && /the raid's kit/.test(brew.why);
  cases.push(["1. A: Greater Health ×8 — the need opens for the workers (the brewer Third's), the eggs the fastest worker's hunt (not the cooking holder), eggs banked: Third brews with the bank's glowstem; no fighter's", ok,
    `${ps[0]?.label ?? "no need"} · fighters ${fighters.length} · ${WORKERS.map((n) => `${said(steps[n])}`).join(" · ")} · an egg: Second ${Math.round(sec.Second)} s, Fourth ${Math.round(sec.Fourth)} s · ${hunter}: ${steps[hunter].why.slice(0, 200)} · eggs banked: ${said(brew)} takes ${JSON.stringify(brew.withdraw)}`]);
}
// ── 2. closed at 60 and unlisted; open at 40 only in flight ──
{
  const flying = { Second: { key: "src:egg@Second#1", target: "src:egg", parent: KEY, character: "Second", units: 12, work: { kind: "kill", monster: "chicken", drop: "egg" }, as: "supply", hours: 0.1, score: 0, why: "" } as unknown as Step };
  const n60 = kitParents(worldOf({ raid: true, bank: { ...FED, [GHP]: 60 } }), "Second").length, unl = kitParents(worldOf({ bank: { ...FED, [GHP]: 8 } }), "Second").length;
  const n40 = kitParents(worldOf({ raid: true, bank: { ...FED, [GHP]: 40 } }), "Second").length, f40 = kitParents(worldOf({ raid: true, bank: { ...FED, [GHP]: 40 }, current: flying }), "Fourth");
  const ok = n60 === 0 && unl === 0 && n40 === 0 && f40.length === 1 && /20 held|40 held of 60/.test(f40[0].label);
  cases.push(["2. A: closed at 60 and with no raid listed; at 40 (over half) closed, open while a worker's step on it is in flight", ok,
    `60 held: ${n60} · not listed: ${unl} · 40 held: ${n40} · 40 held, Second's hunt in flight: ${f40.map((p) => p.label).join(" | ") || "none"}`]);
}
// ── 3. a potion the fleet cannot brew ──
{
  const w = worldOf({ raid: true, alch: 30, bank: { ...FED, [GHP]: 8 }, now: NEXT - 5 * 60_000 });
  const s = rank("First", w).step, needs = WORKERS.flatMap((n) => kitParents(w, n));
  const ok = !!s.party?.raid && !needs.some((p) => p.key === KEY) && /its kit: Greater Health Potion 8 held of 60 — brewed by nobody of ours/.test(s.why);
  cases.push(["3. A: Third's alchemy at 30 — the plan's Greater Health is brewed by nobody: no need, the raid's why names it", ok,
    `needs ${needs.map((p) => p.key).join(", ") || "none"} · ${said(s)} — ${/its kit: [^;]*/.exec(s.why)?.[0] ?? s.why.slice(0, 200)}`]);
}
// ── 4. the party's runes listed ──
{
  const wants = (w: World): P.Wanted | undefined => P.partyWants(w);
  const one = worldOf({ raid: true, runes: { [AURA]: 2 }, bank: { ...FED, [AURA]: 1 }, gold: 20_000 + 40_000 });
  const poor = worldOf({ raid: true, runes: { [AURA]: 2 }, bank: { ...FED, [AURA]: 1, [EP]: 0 }, gold: 20_000 + 27_000 }); // the rune, not the rune and the way in's fare
  const two = worldOf({ raid: true, runes: { [AURA]: 2 }, bank: { ...FED, [AURA]: 2 } });
  const none = worldOf({ raid: true, bank: { ...FED, [AURA]: 0 }, gold: 200_000 });
  const w1 = wants(one), b1 = P.partyRune(one), kit = fn<typeof P.raidKit>("raidKit", P)?.(one, "enchanted_fairy")?.plan;
  const wearers = (kit?.members ?? []).filter((x) => x.slots.rune === AURA).map((x) => x.name), buyer = wearers[1] ?? "First";
  const parsed = parseStages(JSON.stringify({ stages: [{ name: "s", fighters: 50, party: { runes: { [AURA]: 2, burn_rune: 1.5, nope: 1, small_health_potion: 1, healing_rune: -1 } } }] }));
  const n0 = wants(none);
  const ok = !!w1 && w1.runes[0]?.code === AURA && w1.runes.filter((r) => r.code === AURA).length === 1 && /^the stage lists 2 Healing Aura Rune, 1 held: 1 Healing Aura Rune: 25,000 gold/.test(w1.waits) && P.partyGold(one) >= 25_000
    && b1?.code === AURA && b1.name === buyer && !P.partyRune(poor) && !!wants(poor)?.runes.some((r) => r.code === AURA)
    && !(wants(two)?.runes ?? []).some((r) => r.code === AURA) && !!n0 && !!n0.raid && n0.runes.some((r) => r.code === AURA) && !/the stage lists/.test(n0.waits)
    && JSON.stringify(parsed.stages[0].party) === JSON.stringify({ runes: { [AURA]: 2 } }) && ["burn_rune (not a count)", "nope (no merchant sells it for gold)", "small_health_potion (no merchant sells it for gold)", "healing_rune (not a count)"].every((u) => parsed.unknown.includes(`s: party.runes ${u}`));
  cases.push(["4. B: two listed, one held — wanted (its gold kept aside), bought by the kit plan's wearer once freed, the way in's fare first; two held: none; no `runes`: 070's rule; a bad code or count reported, ignored", ok,
    `one held: ${w1 ? `${w1.runes.map((r) => `${r.name} ${r.code}`).join(", ")} — ${w1.waits}` : "none"}; kept ${P.partyGold(one)}; buys ${b1 ? `${b1.name} ${b1.code}` : "none"} (the kit plan's aura: ${wearers.join(", ") || "none"}) · the fare open: ${P.partyRune(poor)?.code ?? "none"} · two held: ${(wants(two)?.runes ?? []).map((r) => r.code).join(", ") || "none"} · unlisted: ${n0 ? `${n0.runes.map((r) => r.code).join(", ")} — ${n0.waits}` : "none"} · parsed ${JSON.stringify(parsed.stages[0].party)}, ${parsed.unknown.join("; ")}`]);
}
// ── 5. the pick test pays for the potions ──
{
  const heavy = worldOf({ bank: { [AURA]: 1, [GHP]: 18 } }), light = worldOf({ bank: { [AURA]: 2 } });
  const able = ["First", "Fifth", "Fourth"].map((n) => heavy.characters.find((c) => c.name === n)!);
  const plan = P.smallestParty(heavy, "goblin_priestess", able, false, "held"), pc = P.partyChoice(heavy, "First"), lc = P.partyChoice(light, "First");
  const pots = plan?.members.reduce((t, x) => t + Object.values(x.use).reduce((a, b) => a + b, 0), 0) ?? 0;
  const potsOf = (x?: P.PartyChoice): number => x?.plan.members.reduce((t, m) => t + Object.values(m.use).reduce((a, b) => a + b, 0), 0) ?? -1;
  const ok = !!plan?.admitted && pots >= 5 && pc?.boss !== "goblin_priestess" && lc?.boss === "lich" && !lc.waits && potsOf(lc) <= 1.05 && lc.members.every((m) => m.name === "Fourth" || m.rate >= m.own);
  cases.push(["5. C: the pick test — the priestess on the bank's splash (one aura rune) is not the party's; the lich on one boost a win (two runes) is", ok,
    `one rune: the plan ${plan ? `p ${(plan.p * 100).toFixed(1)}%, ${P.potsWhy(heavy, plan)}` : "none"}; the choice: ${pc ? `${pc.boss}${pc.waits ? ` waits ${pc.waits}` : ""}, ${pc.members.map((m) => `${m.name} ${Math.round(m.rate * 3600)} (pick ${Math.round(m.own * 3600)})`).join(", ")}` : "none"} · two runes: ${lc ? `${lc.boss} p ${(lc.plan.p * 100).toFixed(1)}%, ${P.potsWhy(light, lc.plan)}, ${lc.kills} kills, ${lc.members.map((m) => `${m.name} ${Math.round(m.rate * 3600)} (pick ${Math.round(m.own * 3600)})`).join(", ")}` : "none"}`]);
}

let failed = 0;
for (const [name, pass, s] of cases) { console.log(`${pass ? "ok  " : "FAIL"} ${name}: ${s}`); if (!pass) failed++; }
console.log(failed ? `check-raid-kit: ${failed} of ${cases.length} failed` : `check-raid-kit: ${cases.length} cases ok`);
process.exit(failed ? 1 : 0);
