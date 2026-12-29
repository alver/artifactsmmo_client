// Task 073: the raid's kit — its fight potions brewed (A), the party's runes listed (B), a boss's loss at what it costs (C: the
// planner's side; the runner's is scenarios/party-loss and party-brake), on the live World of 09:00 UTC on 12-02
// (scripts/fixtures/world-2026-12-02-0900.json: First 46, Fifth 45, Fourth 31, Third alchemy 45 and the cooking holder below the
// stage's fishing; glowstem ×126, algae ×523, no egg; bank 38,589 gold), the lich's and the priestess's first kills done, stage 4
// naming Fourth the third and, where a case says so, listing the Enchanted Fairy (read: Thu 21:00) and `party.runes`:
//   1. A: Greater Health ×8, the kit's other potions laid in (task 082) — the kit plan wears it, the need opens for every worker,
//      the brewer Third's: "Greater Health Potion ×N … 8 held of W (a window of 33 fights)"; the eggs hunted by the worker that
//      takes one in the fewest seconds (not the cooking holder Third), the other worker hunts none; eggs banked: Third brews, the
//      glowstem from the bank; no fighter has the need;
//   2. A: closed at the whole, and with no raid listed; one short of it, open (task 082: not only under half);
//   3. A: a potion of the plan the fleet cannot brew (Third's alchemy at 30): no need; 8 pay no fight, so the raid waits and its
//      wait names it;
//   4. B: `runes` 2, one held — wanted, its gold kept aside, bought by the kit plan's wearer once the bank frees it, the way in's
//      fare first; two held — none listed is wanted; no `runes` — 070's rule as before (at an 85% floor: at 75% the trio passes
//      with no rune, task 082); a bad code or count reported, ignored;
//   5. C: the pick test — the priestess on the bank's splash (one aura rune, ~18 a win): not the party's (072 played it); the
//      fixture's cheapest plan, the lich on two runes and one boost a win: the party's, each member's rate with it over its pick
//      (no plan of no potion passes on the fixture: without splash and boost none is admitted, even at a 60% floor).
// On 5cc8f79 (072) every case fails. node --import tsx scripts/check-raid-kit.mts
import { GOLD_FLOOR } from "../src/plan/events";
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
type O = { raid?: boolean; runes?: Record<string, number>; bank?: Record<string, number>; gold?: number; now?: number; current?: World["current"]; alch?: number; floor?: number };
/** The fixture, the two first kills done, stage 4 naming Fourth the third and (`raid`) listing the Enchanted Fairy, read. */
const worldOf = (o: O = {}): World => {
  const stages = fx.stages!.map((s): Stage => (s.name.startsWith("4") ? { ...s, achievements: [...s.achievements!, ...done], party: { third: "Fourth", ...(o.raid ? { raids: ["enchanted_fairy"] } : {}), ...(o.runes ? { runes: o.runes } : {}) } } : s));
  const bank: BankItem[] = fx.bank.map((b) => ({ ...b, quantity: o.bank?.[b.code] ?? b.quantity })).filter((b) => b.quantity > 0);
  for (const [code, quantity] of Object.entries(o.bank ?? {})) if (quantity > 0 && !bank.some((b) => b.code === code)) bank.push({ code, quantity });
  const achievements = fx.achievements.map((a) => (done.has(a.code) ? { ...a, completed_at: "2026-12-02T10:30:00Z", objectives: a.objectives.map((x) => ({ ...x, progress: x.total })) } : a));
  const characters = fx.characters.map((c) => (c.name === "Third" && o.alch != null ? { ...c, alchemy_level: o.alch } : c));
  return { ...fx, now: o.now ?? fx.now, config: o.floor ? { ...config, risk: { ...config.risk, minWin: o.floor } } : config, stages, characters, bank, achievements, bankGold: o.gold ?? fx.bankGold, current: o.current ?? {}, market: undefined, ...(o.raid ? { raids: read } : {}) };
};
const fn = <T,>(k: string, m: object): T | undefined => (m as Record<string, unknown>)[k] as T | undefined; // 5cc8f79 has none
const kitParents = (w: World, n: string): { key: string; label: string }[] => fn<typeof kitParents>("raidKitParents", Tr)?.(w, n) ?? [];
const said = (s: Step): string => `${s.character}: [${s.reason?.rule}] ${s.target} ×${s.units}`;
const cases: [string, boolean, string][] = [];
/** The fighters' food cooked ahead (no cook step first), two aura runes held, the way in's 13 potions banked (its need closed). */
const FED = { cooked_bass: 3000, [AURA]: 2, [EP]: 13 };
const WORKERS = ["Second", "Third", "Fourth"];
/** Task 082: the kit's other potions laid in to their window — the Greater Health's chain is the workers' kit need. */
const LAY = Object.fromEntries(P.kitPotions(worldOf({ raid: true, bank: { ...FED, [GHP]: 8 } }), "enchanted_fairy").filter((k) => k.code !== GHP).map((k) => [k.code, k.want]));

// ── 1. the kit's need opens: the eggs' hunter, the brew ──
{
  const w = worldOf({ raid: true, bank: { ...FED, ...LAY, [GHP]: 8 } }), want = P.kitPotions(w, "enchanted_fairy").find((k) => k.code === GHP)?.want ?? NaN;
  const ps = WORKERS.map((n) => kitParents(w, n).find((p) => p.key === KEY)), fighters = ["First", "Fifth"].flatMap((n) => kitParents(w, n));
  const steps = Object.fromEntries(WORKERS.map((n) => [n, rank(n, w).step]));
  const sec = { Second: dropSec("egg", w.characters.find((c) => c.name === "Second")!, w), Fourth: dropSec("egg", w.characters.find((c) => c.name === "Fourth")!, w) };
  const hunter = sec.Second <= sec.Fourth ? "Second" : "Fourth", other = hunter === "Second" ? "Fourth" : "Second";
  const brew = rank("Third", worldOf({ raid: true, bank: { ...FED, ...LAY, [GHP]: 8, egg: 26 } })).step;
  const ok = ps.every((p) => p?.label === `the raid's kit: Greater Health Potion ×${want - 8} for the enchanted fairy, brewed by Third — 8 held of ${want} (a window of 33 fights), for the window of 12-03 21:00Z`) && !fighters.length
    && steps[hunter].target === "src:egg" && steps[hunter].reason?.rule === "fed" && new RegExp(`^worker, the raid's kit: .*Greater Health Potion ×${want - 8} `).test(steps[hunter].why) && steps[other].target !== "src:egg" && steps.Third.target !== "src:egg"
    && brew.target === `mat:${GHP}` && brew.work.kind === "craft" && (brew.withdraw?.glowstem_leaf ?? 0) >= 2 && /the raid's kit/.test(brew.why);
  cases.push(["1. A: Greater Health ×8 — the need opens for the workers (the brewer Third's), the eggs the fastest worker's hunt (not the cooking holder), eggs banked: Third brews with the bank's glowstem; no fighter's", ok,
    `${ps[0]?.label ?? "no need"} · fighters ${fighters.length} · ${WORKERS.map((n) => `${said(steps[n])}`).join(" · ")} · an egg: Second ${Math.round(sec.Second)} s, Fourth ${Math.round(sec.Fourth)} s · ${hunter}: ${steps[hunter].why.slice(0, 200)} · eggs banked: ${said(brew)} takes ${JSON.stringify(brew.withdraw)}`]);
}
// ── 2. closed at the whole and unlisted; one short, open (task 082: not only under half) ──
{
  const want = P.kitPotions(worldOf({ raid: true, bank: { ...FED, ...LAY, [GHP]: 8 } }), "enchanted_fairy").find((k) => k.code === GHP)?.want ?? NaN;
  const at = (n: number, raid = true): number => kitParents(worldOf({ raid, bank: { ...FED, ...LAY, [GHP]: n } }), "Second").filter((p) => p.key === KEY).length;
  const whole = at(want), unl = at(8, false), short = at(want - 1);
  const ok = whole === 0 && unl === 0 && short === 1;
  cases.push(["2. A: closed at the whole and with no raid listed; one short of the whole, open with no step in flight (task 082)", ok,
    `${want} held: ${whole} · not listed: ${unl} · ${want - 1} held: ${short}`]);
}
// ── 3. a potion the fleet cannot brew ──
{
  const w = worldOf({ raid: true, alch: 30, bank: { ...FED, [GHP]: 8 }, now: NEXT - 5 * 60_000 });
  const s = rank("First", w).step, needs = WORKERS.flatMap((n) => kitParents(w, n));
  // task 082 (C): 8 pay no fight — the raid waits, each its own step, the wait names the kit and what nobody brews
  const ok = !s.party?.raid && !needs.some((p) => p.key === KEY) && /the raid \(Pixie: First, Fifth, Fourth\) waits: the kit: 8 Greater Health Potion held, a fight drinks \d+; its kit: Greater Health Potion 8 held of \d+ — brewed by nobody of ours/.test(s.why);
  cases.push(["3. A: Third's alchemy at 30 — the plan's Greater Health is brewed by nobody: no need, the raid's wait names it", ok,
    `needs ${needs.map((p) => p.key).join(", ") || "none"} · ${said(s)} — ${/the raid \([^)]*\) waits: [^·]*/.exec(s.why)?.[0] ?? s.why.slice(0, 200)}`]);
}
// ── 4. the party's runes listed ──
{
  const wants = (w: World): P.Wanted | undefined => P.partyWants(w);
  const one = worldOf({ raid: true, runes: { [AURA]: 2 }, bank: { ...FED, [AURA]: 1 }, gold: GOLD_FLOOR + 40_000 }); // task 084: the floor's number moved
  const poor = worldOf({ raid: true, runes: { [AURA]: 2 }, bank: { ...FED, [AURA]: 1, [EP]: 0 }, gold: GOLD_FLOOR + 27_000 }); // the rune, not the rune and the way in's fare
  const two = worldOf({ raid: true, runes: { [AURA]: 2 }, bank: { ...FED, [AURA]: 2 } });
  const none = worldOf({ raid: true, bank: { ...FED, [AURA]: 0 }, gold: 200_000, floor: 0.85 }); // task 082: at 75% the trio passes with no rune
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

// ── 6. task 089 (B): a window's worth is what the windows were; a spawn's stock is not the kit's — on the live World of 10:27 UTC on
// 12-06 (world-2026-12-06-1027.json: the raid listed and read, 790 Greater Health, 1,330 splash, 33 Air Res, 226 Minor Health and 100
// Health Potion banked — off the stage's `potions` —, the emperor's stock 200 Minor Health in World.stocks) ──
{
  const f6 = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-06-1027.json", "utf8")) as { world: World }).world;
  const w6 = (played?: number[], bank: Record<string, number> = {}): World => ({ ...f6, current: {}, blocked: {}, market: undefined, config: { ...DEFAULTS, ...f6.config, on: { ...DEFAULTS.on, ...f6.config.on } } as World["config"],
    bank: [...f6.bank.filter((b) => !(b.code in bank)), ...Object.entries(bank).filter(([, q]) => q > 0).map(([code, quantity]) => ({ code, quantity }))],
    raids: { enchanted_fairy: { ...f6.raids!.enchanted_fairy, ...(played ? { played } : {}) } } });
  const asks = (w: World): string => P.kitPotions(w, "enchanted_fairy").map((k) => `${k.code} ${k.want}`).join(", ");
  const label = (w: World): string => kitParents(w, "Second").map((p) => p.label.replace(/^.*\(a window/, "(a window").replace(/\), for.*$/, ")")).join(" | ");
  const stock = ((P as Record<string, unknown>).raidStock as ((w: World, c: string) => { n: number; why: string }) | undefined);
  const a = w6([2, 9], { greater_health_potion: 100 }), none = w6(undefined, { greater_health_potion: 100 }); // 100 held: the kit short either way
  const n = (w: World): number => stock?.(w, "enchanted_fairy").n ?? 33;
  // task 139 (C): one fight past the record — (9 + 1) × 1.5
  cases.push(["6.1 B: the windows of 12-03 (2 fights) and 12-05 (9) on record (100 Greater Health held) — a window of 15, the kit's line says why; none on record — 33", n(a) === 15 && n(none) === 33 && /a window of 15 fights: 9 the most of the last two, one more/.test(label(a)) && /a window of 33 fights/.test(label(none)),
    `on record: ${asks(a)} · ${label(a) || "no kit need"} · none: ${asks(none)} · ${label(none) || "no kit need"}`]);
  const m0 = w6(undefined, { minor_health_potion: 0, health_potion: 0 }), m1 = w6(undefined, { minor_health_potion: 200, health_potion: 100 });
  cases.push(["6.2 B: Minor Health ×200 banked as the emperor's stock (and 100 Health Potions, off the list) — the kit's asks unchanged", asks(m0) === asks(m1) && !/(^|, )(minor_)?health_potion /.test(asks(m1)), `without: ${asks(m0)} · with: ${asks(m1)}`]);
}

let failed = 0;
for (const [name, pass, s] of cases) { console.log(`${pass ? "ok  " : "FAIL"} ${name}: ${s}`); if (!pass) failed++; }
console.log(failed ? `check-raid-kit: ${failed} of ${cases.length} failed` : `check-raid-kit: ${cases.length} cases ok`);
process.exit(failed ? 1 : 0);
