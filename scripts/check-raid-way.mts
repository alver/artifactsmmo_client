// Task 072: the raid's way in — a boss's party step pays for its potions (A), the Enchanted Potion brewed (B) and used as the way
// in (C), on the live World of 09:00 UTC on 12-02 (scripts/fixtures/world-2026-12-02-0900.json: First 46, Fifth 45, Fourth 31,
// Third alchemy 45 and fishing 31; Greater Health ×209, splash ×672, boost ×232; bank 38,589 gold), the lich's and the priestess's
// first kills done, stage 4 naming Fourth the third, the Enchanted Fairy listed (`raids`) where a case says so, its read assumed:
//   1. A: two aura runes, Greater Health ×18 — the party's step (task 073, C: the priestess on her splash pays no member's pick;
//      the lich on one boost a win does): its plan drinks no Greater Health (its 442 s a unit pay for no win), its potions a win
//      in the why with their seconds, each member's take its potions over the kills, an entry's kills a chunk within the cap
//      of its dearest-drunk potion's stack;
//   2. A: one aura rune — the priestess's plan wears its potions where the party is under the floor without them (the same sets
//      rolled bare);
//   3. A: two aura runes, the bank's potions Greater Health ×18 alone — no raid listed: they are in the boss's pool (priced);
//      listed: the raid's plan keeps a window of them (RAID_STOCK fights) and the boss's plan wears none;
//   4. B: the raid listed, no potion — Third's need opens (the brewer: alchemy 45): its first trip by the Beastmaster's fare, the
//      why names the raid, the stock held and the window; closes at 13, stays open at 8 while its step is in flight; none listed:
//      no need; 8 held: the gatherer's trip goes by a potion (task 082: the party's potions laid in, the kit's need closed);
//   5. B: the salmon is no step's purchase (task 076: the stock's, check-salmon-stock) — the brewer's decision with an order
//      and a reference of 5 trades at 2 buys none; the mushroom never bought; mushrooms and salmon banked: the brew;
//   6. B: the trip's fare paid ahead of a wanted rune (an 85% floor, task 082: at 75% the trio needs none): the gold frees one rune
//      but not the rune and the fare — none bought while the need's trip is by the fare, the rune once the stock is held;
//   7. C: at the pull with 13 potions banked — each member's take an entry's potion and its ways back (1 to 3, the stock shared),
//      no gold, the way a `use`; no potion and the purse at 0 (config.raidGold's default) — the raid waits and says so; the purse
//      at 15,000 — the fare as task 071 built it.
// On 9aafc4b (071) every case fails. node --import tsx scripts/check-raid-way.mts
import { GOLD_FLOOR } from "../src/plan/events";
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog, monster } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { CHUNK_SEC, DEFAULTS, MARGIN } from "../src/plan/planner/config";
import { rank } from "../src/plan/planner/decide";
import * as P from "../src/plan/planner/party";
import * as Tr from "../src/plan/planner/train";
import { partyPotions } from "../src/plan/planner/stage";
import { partyRate } from "../src/sim/monte";
import { applyGear, baseStats } from "../src/sim/stats";
import type { BankItem } from "../src/types/api";
import type { MarketRef, Raid, Stage, Step, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-02-0900.json", "utf8")) as { world: World }).world;
const config = { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"];
const NEXT = Date.parse("2026-12-03T21:00:00Z"), GHP = "greater_health_potion", EP = "enchanted_potion";
const read: Record<string, Raid> = { enchanted_fairy: { code: "enchanted_fairy", monster: "pixie", next: NEXT, hours: 12, status: "finished_success" } };
const done = new Set(["lich_please", "take_her_down"]);
type O = { raid?: boolean; bank?: Record<string, number>; gold?: number; now?: number; current?: World["current"]; market?: World["market"]; raidGold?: number; bosses?: boolean; floor?: number };
/** The fixture, the two first kills done, stage 4 naming Fourth the third and (`raid`) listing the Enchanted Fairy, read. */
const worldOf = (o: O = {}): World => {
  const stages = fx.stages!.map((s): Stage => (s.name.startsWith("4") ? { ...s, achievements: [...s.achievements!, ...(o.bosses === false ? [] : ["lich_please", "take_her_down"])], party: { third: "Fourth", ...(o.raid ? { raids: ["enchanted_fairy"] } : {}) } } : s));
  const bank: BankItem[] = fx.bank.map((b) => ({ ...b, quantity: o.bank?.[b.code] ?? b.quantity })).filter((b) => b.quantity > 0);
  for (const [code, quantity] of Object.entries(o.bank ?? {})) if (quantity > 0 && !bank.some((b) => b.code === code)) bank.push({ code, quantity });
  const achievements = fx.achievements.map((a) => (done.has(a.code) ? { ...a, completed_at: "2026-12-02T10:30:00Z", objectives: a.objectives.map((x) => ({ ...x, progress: x.total })) } : a));
  return { ...fx, now: o.now ?? fx.now, config: { ...config, ...(o.raidGold != null ? { raidGold: o.raidGold } : {}), ...(o.floor ? { risk: { ...config.risk, minWin: o.floor } } : {}) }, stages, bank, achievements, bankGold: o.gold ?? fx.bankGold, current: o.current ?? {}, market: o.market, ...(o.raid ? { raids: read } : {}) };
};
const fn = <T,>(k: string, m: object = P): T | undefined => (m as Record<string, unknown>)[k] as T | undefined; // 9aafc4b has none
const raidKept = (w: World): Map<string, number> => fn<(w: World) => Map<string, number>>("raidKept")?.(w) ?? new Map();
const wayParents = (w: World, n: string): { key: string; label: string }[] => fn<typeof wayParents>("raidWayParents", Tr)?.(w, n) ?? [];
const said = (s: Step): string => `${s.character}: [${s.reason?.rule}] ${s.target} ×${s.units}`;
const use = (pc: P.PartyChoice | undefined): string => pc?.plan.members.map((x) => `${x.name} ${Object.entries(x.use).filter(([, u]) => u >= 0.05).map(([c, u]) => `${u.toFixed(1)} ${c}`).join(" + ") || "none"}`).join("; ") ?? "no party";
/** A plan drinks a potion (a potion worn and never drunk is no take: the reset wears the take's potions). */
const drinks = (pc: P.PartyChoice | undefined, code: string): boolean => !!pc?.plan.members.some((x) => (x.use[code] ?? 0) > 0);
const trades = (price: number, n: number): MarketRef => ({ price, n, from: "trades" });
const market = (ref: MarketRef): World["market"] => ({ orders: [{ id: "s0", code: "salmon", price: 2, quantity: 68, account: "Saw249" }, { id: "m0", code: "enchanted_mushroom", price: 50, quantity: 20, account: "Saw249" }], refs: { salmon: ref, enchanted_mushroom: trades(50, 9) }, spent: 0, account: "someone" });
const cases: [string, boolean, string][] = [];
/** B's worlds: the fighters' food cooked ahead (no cook step before the need) and two aura runes held (none wanted: the purse whole). */
const FED0 = { cooked_bass: 3000, healing_aura_rune: 2 };
/** Task 082: and the party's potions laid in, 3,000 each (the raid's kit closed: this check's needs are the way in's). */
const FED = { ...FED0, ...Object.fromEntries([...partyPotions(worldOf())].map((c) => [c, 3000])) };

// ── 1. the priestess's step, two aura runes, Greater Health ×18 ──
{
  const w = worldOf({ bank: { healing_aura_rune: 2, [GHP]: 18 } }), s = rank("First", w).step, pc = P.partyChoice(w, "First");
  const me = pc?.members.find((m) => m.name === "First"), x = pc?.plan.members.find((m) => m.name === "First");
  const cap = pc ? Math.min(...pc.plan.members.flatMap((m) => Object.entries(m.use).filter(([, u]) => u > 0).map(([c, u]) => Math.floor(Math.min(100, Math.floor((w.bank.find((b) => b.code === c)?.quantity ?? 0) / pc.plan.members.filter((y) => (y.use[c] ?? 0) > 0).length)) / (u * MARGIN))))) : 0;
  const takes = !!pc && pc.plan.members.every((m, i) => Object.entries(m.use).filter(([, u]) => u > 0).every(([c, u]) => pc.members[i].withdraw[c] === Math.min(100, Math.ceil(u * pc.kills * MARGIN))));
  const ok = s.reason?.rule === "party" && !!pc && !drinks(pc, GHP) && /potions a win: .* \([\d,]+ s at their chain\)/.test(s.why) && takes && pc.kills === Math.min(cap, Math.max(1, Math.floor(CHUNK_SEC / pc.cycle))) && !!me && !!x && pc.plan.sec != null;
  cases.push(["1. A: the party's step — no Greater Health, its potions a win priced in the why, each take its potions over the kills, an entry's kills a chunk within the stack's cap", ok,
    `${said(s)} — ${/potions a win: [^;]*/.exec(s.why)?.[0] ?? "no potions in the why"} · ${pc ? `p ${(pc.plan.p * 100).toFixed(1)}%, ${Math.round(pc.plan.sec ?? NaN)} s a win, ${pc.kills} kills (cap ${cap}) · takes ${pc.members.map((m) => `${m.name} ${JSON.stringify(m.withdraw)}`).join("; ")}` : "no party"}`]);
}
// ── 2. under the floor without its potions, it wears them ──
{
  const w = worldOf({ bank: { healing_aura_rune: 1, [GHP]: 18 } }), m = monster("goblin_priestess");
  const plan = P.smallestParty(w, "goblin_priestess", ["First", "Fifth", "Fourth"].map((n) => w.characters.find((c) => c.name === n)!), false, "held");
  const pc = plan && ({ boss: "goblin_priestess", plan } as P.PartyChoice); // task 073 (C): the plan, played or not
  const bare = pc && m ? partyRate(pc.plan.members.map((x) => { const codes = Object.entries(x.slots).filter(([g, c]) => !!c && !g.startsWith("utility")).map(([, c]) => c!); return { fighter: applyGear(baseStats(w.characters.find((c) => c.name === x.name)!), codes), threat: x.threat }; }), m).p : 1;
  const pots = pc?.plan.members.reduce((t, x) => t + Object.values(x.use).reduce((a, b) => a + b, 0), 0) ?? 0;
  const ok = !!pc && !pc.waits && pc.plan.admitted && pots > 1 && bare < (w.config.risk as { minWin: number }).minWin;
  cases.push(["2. A: one aura rune — the plan wears its potions where the party is under the floor without them", ok,
    `${pc ? `${pc.boss}: p ${(pc.plan.p * 100).toFixed(1)}% with ${use(pc)} (${pots.toFixed(1)} a win); the same sets bare ${(bare * 100).toFixed(1)}% against the floor ${Math.round(100 * (w.config.risk as { minWin: number }).minWin)}%` : "no party"}`]);
}
// ── 3. the raid's potions kept from the bosses ──
{
  const only = { healing_aura_rune: 2, [GHP]: 18 };
  const free = worldOf({ bank: only }), kept = worldOf({ bank: only, raid: true });
  const a = P.partyPlan(free, ["First", "Fifth", "Fourth"], "goblin_priestess", {}, "held" as never), b = P.partyPlan(kept, ["First", "Fifth", "Fourth"], "goblin_priestess", {}, "held" as never);
  const k = raidKept(kept);
  const ok = raidKept(free).size === 0 && (k.get(GHP) ?? 0) >= 18 && !!a && a.sec != null && !!b && !b.members.some((x) => (x.use[GHP] ?? 0) > 0);
  cases.push(["3. A: two aura runes, Greater Health ×18 — no raid listed: in the boss's pool at its price; listed: the raid's window of it kept (RAID_STOCK fights), the boss's plan wears none", ok,
    `kept: none listed ${JSON.stringify(Object.fromEntries(raidKept(free)))}, listed ${JSON.stringify(Object.fromEntries(k))} · the priestess's plan in what they hold: none listed ${a ? `p ${(a.p * 100).toFixed(1)}%, ${a.members.map((x) => `${x.name} ${JSON.stringify(x.use)}`).join(" ")}, ${Math.round(a.sec ?? NaN)} s a win` : "none"} · listed ${b ? `p ${(b.p * 100).toFixed(1)}%, ${b.members.map((x) => `${x.name} ${JSON.stringify(x.use)}`).join(" ")}` : "none"}`]);
}
// ── 4. the brewer's need ──
{
  const inFlight = (n: number): World => worldOf({ raid: true, bank: { ...FED, [EP]: n }, current: { Third: { key: "src:enchanted_mushroom@Third#1", target: "src:enchanted_mushroom", parent: "offer:raid:enchanted_fairy", character: "Third", units: 1, work: { kind: "gather", resource: "enchanted_mushroom", drop: "enchanted_mushroom" }, as: "supply", hours: 0.1, score: 0, why: "" } as unknown as Step } });
  const w = worldOf({ raid: true, bank: FED }), s = rank("Third", w).step;
  const p0 = wayParents(w, "Third"), others = ["First", "Second", "Fourth", "Fifth"].flatMap((n) => wayParents(w, n));
  const shut = [wayParents(worldOf({ raid: true, bank: { [EP]: 13 } }), "Third"), wayParents(worldOf({ raid: true, bank: { [EP]: 8 } }), "Third"), wayParents(worldOf({}), "Third")];
  const fly = wayParents(inFlight(8), "Third"), f8 = rank("Third", inFlight(8)).step;
  const ok = p0.length === 1 && !others.length && s.target === "src:enchanted_mushroom" && s.toll?.gold === 5000 && s.withdraw?.gold === 5000 && /the raid's way in: Enchanted Potion for the enchanted fairy — 0 held of 13 \(two windows of 6 and the gatherer's next trip\), for the window of 12-03 21:00Z/.test(s.why)
    && shut.every((x) => !x.length) && fly.length === 1 && f8.target === "src:enchanted_mushroom" && f8.toll?.keys[EP] === 1 && !f8.toll.gold && f8.toll.via[0] === `use:${EP}`;
  cases.push(["4. B: the need opens with the raid listed, Third's (the brewer's) — the first trip by the fare, the why the raid, the stock held, the window; closed at 13, at 8 not in flight and with none listed; in flight at 8 the trip by a potion", ok,
    `${said(s)} toll ${JSON.stringify(s.toll)} — ${s.why.slice(0, 260)} · others ${others.length} · 13 / 8 / not listed: ${shut.map((x) => x.length).join(" / ")} · in flight at 8: ${fly.length} — ${said(f8)} toll ${JSON.stringify(f8.toll)} — ${f8.why.slice(0, 200)}`]);
}
// ── 5. the salmon and the brew ──
{
  const at = (ref: MarketRef, o: O = {}): { s: Step; o: string } => { const r = rank("Third", worldOf({ raid: true, market: market(ref), bank: FED, ...o })); const x = r.market?.find((y) => y.code === "salmon"); return { s: r.step, o: x ? `rule ${x.rule}: ${x.why}` : "no offer" }; };
  const good = at(trades(2, 5));
  const mush = rank("Third", worldOf({ raid: true, market: market(trades(2, 5)), bank: FED })).market?.find((y) => y.code === "enchanted_mushroom");
  const brew = rank("Third", worldOf({ raid: true, bank: { ...FED, enchanted_mushroom: 7, salmon: 7 } })).step;
  const ok = good.s.target !== "buy:salmon" && good.o === "no offer" && (!mush || mush.rule === 1) && brew.target === "mat:enchanted_potion" && brew.work.kind === "craft";
  cases.push(["5. B: the salmon — no step's purchase (the stock's); the mushroom never bought; both banked: the brew", ok,
    `5 trades: ${said(good.s)} (${good.o}) · the mushroom: ${mush ? `rule ${mush.rule}: ${mush.why}` : "no offer"} · banked: ${said(brew)} — ${brew.why.slice(0, 160)}`]);
}
// ── 6. the fare ahead of a wanted rune ──
{
  const rune = (w: World): string => { const r = P.partyRune(w); return r ? `${r.name} ${r.code}` : "none"; };
  const gold = GOLD_FLOOR + 27_000; // the floor and one rune with 2,000 to spare: not the rune and the fare (task 084: the floor's number moved)
  // task 082: at an 85% floor (at 75% the trio passes with no rune)
  const open = worldOf({ raid: true, gold, bank: { cooked_bass: 3000 }, floor: 0.85 }), full = worldOf({ raid: true, gold, bank: { cooked_bass: 3000, [EP]: 13 }, floor: 0.85 });
  const want = P.partyWants(open);
  const ok = !!want?.runes?.length && rune(open) === "none" && rune(full) !== "none" && wayParents(open, "Third").length === 1;
  cases.push(["6. B: the brewer's fare paid ahead of a wanted rune — the gold frees a rune but not the rune and the fare: none bought while the need's trip is by the fare; the stock held, the rune", ok,
    `wanted: ${want?.runes?.map((r) => `${r.name} ${r.code}`).join(", ") ?? "none"} (${want?.waits ?? ""}) · bought now, the need open: ${rune(open)} · the stock held: ${rune(full)}`]);
}
// ── 7. the raid's step: potions in the fare's place ──
{
  const pull = NEXT - 5 * 60_000;
  const at = (o: O): Step => rank("First", worldOf({ raid: true, now: pull, bosses: false, ...o, bank: { healing_aura_rune: 2, ...o.bank } })).step;
  const s = at({ bank: { [EP]: 13 } }), none = at({}), fare = at({ raidGold: 15_000 });
  const pm = s.party?.members ?? [];
  const ok = s.party?.raid?.code === "enchanted_fairy" && pm.length === 3 && pm.every((m) => (m.withdraw[EP] ?? 0) >= 2 && (m.withdraw[EP] ?? 0) <= 4 && !m.withdraw.gold && m.toll?.via[0] === `use:${EP}`) && pm.reduce((t, m) => t + m.withdraw[EP], 0) <= 13
    && !none.party?.raid && /the raid \(Pixie: First, Fifth, Fourth\) waits: 3 Enchanted Potion an entry, 0 held/.test(none.why)
    && fare.party?.raid?.code === "enchanted_fairy" && !!fare.party?.members.every((m) => m.withdraw.gold === 5000 && m.toll?.gold === 5000 && !m.withdraw[EP]);
  cases.push(["7. C: at the pull with 13 potions — each take an entry's potion and its ways back, no gold, the way a use; none and the purse at 0: the raid waits and says so; the purse at 15,000: the fare", ok,
    `${said(s)} takes ${pm.map((m) => `${m.name} ${JSON.stringify(m.withdraw)}`).join("; ")} · none: ${said(none)} — ${/the raid \([^)]*\) waits: [^;]*/.exec(none.why)?.[0] ?? none.why.slice(0, 120)} · 15,000: ${said(fare)} takes ${fare.party?.members.map((m) => JSON.stringify(m.withdraw)).join("; ")}`]);
}

let failed = 0;
for (const [name, pass, s] of cases) { console.log(`${pass ? "ok  " : "FAIL"} ${name}: ${s}`); if (!pass) failed++; }
console.log(failed ? `check-raid-way: ${failed} of ${cases.length} failed` : `check-raid-way: ${cases.length} cases ok`);
process.exit(failed ? 1 : 0);
