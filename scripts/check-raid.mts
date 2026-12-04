// Task 071: the raid as the party's step — the verdict, the potions and the XP (C, D), the stage's `party.raids` and the raid
// gate (B), and the raid's step on the live World of 09:00 UTC on 12-02 (scripts/fixtures/world-2026-12-02-0900.json: First 46,
// Fifth 45, Fourth 31; Greater Health ×209; bank 38,589 gold) with one Healing Aura Rune banked (the trio passes at 80% with it,
// 66% without), stage 4 naming Fourth the third and listing the Enchanted Fairy, a read of it assumed (World.raids):
//   1. C: against the Pixie (a raid boss) a member standing at turn 100 wins and the damage is what the party dealt; the same
//      sets against the same boss typed `boss` lose at turn 100 (a boss's party fight returns what it returned);
//   2. D: in a raid's fight a restore or splash potion is one unit a proc, as against the boss (task 082: Thursday's stacks);
//   3. C: the XP — the boss's formula on the party's damage (069's 847 at 10,125 and an average of 43), and the damage back
//      from the XP within the XP's rounding;
//   4. B: the file — `party.raids` kept, an unknown code named and left out;
//   5. B: the queen's kill objective has the `group` and the `raid` gates; the raid gate is met only while the instance is open;
//   6. B: no raid listed, not read, or outside its pull — First's decision as without the raid; the forward model plays none;
//   7. B, C: the pull (5 minutes before the opening) — First's step is the raid's: First, Fifth and Fourth, its why (p, the damage
//      and XP a fight, the fights an hour, "opens …: on its tile ahead"), each member's take its potions over the fights, the toll;
//      an hour before: none; open: the step, its pool in the why;
//   8. E: the gold short of an entry in the window (the bank, then the window's purse): no raid, the why says so;
//   9. B: no third — the pair does not pass: no raid; without the aura rune, at an 85% floor (task 082: at 75% the trio passes
//      with none), the plan needs one: outside the window the party wants it (partyWants) and its wearer buys it as soon as its
//      gold is there (partyRune).
// On 0bc19e0 (070) cases 1–5 and 7–9 fail; case 6 (as before) holds there too. node --import tsx scripts/check-raid.mts
import { GOLD_FLOOR } from "../src/plan/events";
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog, monster } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS, MARGIN } from "../src/plan/planner/config";
import { rank } from "../src/plan/planner/decide";
import { bankPlus } from "../src/plan/planner/forward";
import { met } from "../src/plan/planner/gates";
import { targetsOf } from "../src/plan/planner/targets";
import * as S from "../src/plan/planner/stage";
import * as P from "../src/plan/planner/party";
import * as X from "../src/plan/xp";
import { partyRate } from "../src/sim/monte";
import { simulateParty } from "../src/sim/combat";
import { applyGear, baseStats } from "../src/sim/stats";
import type { BankItem } from "../src/types/api";
import type { Monster } from "../src/types/catalog";
import type { Raid, Stage, Step, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-02-0900.json", "utf8")) as { world: World }).world;
// task 072 (C): the fare's purse as 071 built it (config.raidGold 30,000; its default is 0 since), no Enchanted Potion held
const config = { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on }, raidGold: 30_000 } as World["config"];
const NEXT = Date.parse("2026-12-03T21:00:00Z"), H = 3_600_000;
const read = (o: Partial<Raid> = {}): Record<string, Raid> => ({ enchanted_fairy: { code: "enchanted_fairy", monster: "pixie", next: NEXT, hours: 12, status: "finished_success", ...o } });
type O = { raids?: string[] | null; third?: string | null; read?: Record<string, Raid> | null; now?: number; bank?: Record<string, number>; gold?: number; achievements?: string[]; floor?: number };
/** The fixture with stage 4 naming `third` (default Fourth) and listing `raids` (default the Enchanted Fairy), the raid read. */
const worldOf = (o: O = {}): World => {
  const party = { ...(o.third === null ? {} : { third: o.third ?? "Fourth" }), ...(o.raids === null ? {} : { raids: o.raids ?? ["enchanted_fairy"] }) };
  const stages = fx.stages!.map((s): Stage => (s.name.startsWith("4") ? { ...s, achievements: [...s.achievements!, ...(o.achievements ?? [])], ...(Object.keys(party).length ? { party } : {}) } : s));
  const bank: BankItem[] = fx.bank.map((b) => ({ ...b, quantity: o.bank?.[b.code] ?? b.quantity })).filter((b) => b.quantity > 0);
  for (const [code, quantity] of Object.entries({ healing_aura_rune: 1, ...o.bank })) if (quantity > 0 && !bank.some((b) => b.code === code)) bank.push({ code, quantity });
  return { ...fx, now: o.now ?? fx.now, config: o.floor ? { ...config, risk: { ...config.risk, minWin: o.floor } } : config, stages, bank, bankGold: o.gold ?? fx.bankGold, current: {}, market: undefined, ...(o.read === null ? {} : { raids: o.read ?? read() }) };
};
const road = (w: World): World => ({ ...w, bank: bankPlus(w.bank, new Map(Object.entries(w.bags ?? {}))), bags: undefined, bankSlots: undefined, nextExpansion: undefined, market: undefined, cut: undefined, sell: undefined, offerings: undefined, merchants: undefined, raids: undefined });
const said = (s: Step): string => `${s.character}: [${s.reason?.role}/${s.reason?.rule}] ${s.target} ×${s.units}${s.party ? ` {${s.party.members.map((m) => m.name).join(",")}${s.party.raid ? ` raid ${s.party.raid.code}` : ""}}` : ""}`;
const fn = <T,>(k: string): T | undefined => (P as Record<string, unknown>)[k] as T | undefined; // 0bc19e0 has none
const raidChoice = (w: World, n: string): P.PartyChoice | undefined => fn<typeof raidChoice>("raidChoice")?.(w, n);
const pixie = monster("pixie")!, asBoss: Monster = { ...pixie, code: "pixie_boss", type: "boss" };
const cases: [string, boolean, string][] = [];

// The pull's World (5 minutes before the opening) and the raid's plan in it.
const pullW = worldOf({ now: NEXT - 5 * 60_000 });
const pc = raidChoice(pullW, "First");
const trio = (pc?.plan.members ?? []).map((x) => ({ fighter: applyGear(baseStats(fx.characters.find((c) => c.name === x.name)!), x.codes), threat: x.threat }));

// ── 1. the verdict ──
{
  const r = trio.length ? partyRate(trio, pixie) : undefined, b = trio.length ? partyRate(trio, asBoss) : undefined;
  let wonAt100 = 0, dmgOk = true;
  for (let k = 0; k < 50 && trio.length; k++) {
    let s = k + 1;
    const f = simulateParty(trio, pixie, { rng: () => ((s = (s * 16807) % 2147483647) / 2147483647) });
    if (f.win && f.turns === 100 && f.hp.some((h) => h > 0)) wonAt100++;
    if ((f as { dmg?: number }).dmg !== pixie.hp - f.bossHp) dmgOk = false;
  }
  const ok = !!r && !!b && r.p >= 0.75 && wonAt100 > 0 && dmgOk && (r as { dmg?: number }).dmg! > 5000 && b.p === 0;
  cases.push(["1. C: against the Pixie a member standing at turn 100 wins, the damage is what the party dealt; typed `boss`, the same sets lose at turn 100", ok,
    `raid p ${r ? (r.p * 100).toFixed(1) : "-"}%, damage a won fight ${Math.round((r as { dmg?: number } | undefined)?.dmg ?? 0)}; ${wonAt100} of 50 rolled fights won at turn 100, damage = HP less HP left: ${dmgOk} · as a boss p ${b ? (b.p * 100).toFixed(1) : "-"}%`]);
}
// ── 2. the potions ──
{
  // the same 20 rolled fights against each: the most units of one potion a member's fight takes
  const most = (m: Monster): number => { let s = 7, top = 0; for (let k = 0; k < 20 && trio.length; k++) for (const u of simulateParty(trio, m, { rng: () => ((s = (s * 16807) % 2147483647) / 2147483647) }).used) top = Math.max(top, ...Object.values(u)); return top; };
  const restores = (pc?.plan.members ?? []).flatMap((x) => x.codes).filter((c) => ["greater_health_potion", "health_splash_potion"].includes(c));
  const raid = most(pixie), boss = most(asBoss);
  const ok = restores.length > 0 && raid === boss && raid > 1;
  cases.push(["2. D: in a raid's fight a restore or splash potion is one unit a proc, as against a boss (task 082)", ok,
    `worn: ${restores.join(", ") || "none"} · the most units of one potion a member's fight takes, 20 rolled fights: raid ${raid}, as a boss ${boss}`]);
}
// ── 3. the XP ──
{
  const back = (X as { raidDamage?: (xp: number, l: number, avg: number, wis?: number) => number }).raidDamage;
  const a = X.fightXp(40, 10_125, "raid_boss", 43), b = X.fightXp(40, 9_270, "raid_boss", 39, 30);
  const ok = a === 847 && !!back && Math.abs(back(a, 40, 43) - 10_125) <= 13 && Math.abs(back(b, 40, 39, 30) - 9_270) <= 13 && X.fightXp(40, 9_270, "raid_boss", 51) === 0;
  cases.push(["3. C: a raid fight's XP is the boss's formula on the party's damage; the damage back from the XP within its rounding", ok,
    `10,125 at 43: ${a} (069: 847.2) → ${back?.(a, 40, 43) ?? "no raidDamage"} · 9,270 at 39, wisdom 30: ${b} → ${back?.(b, 40, 39, 30) ?? "-"} · at 51: ${X.fightXp(40, 9_270, "raid_boss", 51)}`]);
}
// ── 4. the file ──
{
  const p = S.parseStages(JSON.stringify({ stages: [{ name: "4: x", fighters: 50, party: { third: "Fourth", raids: ["enchanted_fairy", "nowhere", 3] } }] }));
  const party = p.stages[0].party as { third?: string; raids?: string[] } | undefined;
  const ok = party?.third === "Fourth" && JSON.stringify(party.raids) === '["enchanted_fairy"]' && p.unknown.includes("4: x: party.raids nowhere (not a raid)") && p.unknown.includes("4: x: party.raids 3 (not a raid)");
  cases.push(["4. B: the file's party.raids kept, an unknown code named and left out", ok, `party ${JSON.stringify(party)}; left out: ${p.unknown.join(", ")}`]);
}
// ── 5. the raid gate ──
{
  const w = worldOf({ achievements: ["queen_of_the_enchanted_forest"] }), t = targetsOf(w).find((x) => x.achievement === "queen_of_the_enchanted_forest");
  const first = w.characters.find((c) => c.name === "First")!, gate = t?.gates.find((g) => g.kind === "raid");
  const open = worldOf({ now: NEXT + H, read: read({ status: "active", start: NEXT, end: NEXT + 12 * H, left: 900_000, total: 1_200_000 }) });
  const ok = !!t && t.gates.map((g) => g.kind).join(",") === "group,raid" && !!gate && !met(gate, first, w) && met(gate, first, open) && !met(gate, first, { ...open, raids: undefined });
  cases.push(["5. B: the queen's kill objective has the group and raid gates; the raid gate is met only while its instance is open", ok,
    `gates ${t ? t.gates.map((g) => g.kind).join(",") : "no target"}; met: closed ${gate ? met(gate, first, w) : "-"}, open ${gate ? met(gate, first, open) : "-"}, unread ${gate ? met(gate, first, { ...open, raids: undefined }) : "-"}`]);
}
// ── 6. as before ──
{
  const base = rank("First", worldOf({ raids: null, read: null })).step;
  const same = [worldOf({ read: null }), worldOf({ now: fx.now }), worldOf({ raids: null })].map((w) => rank("First", w).step);
  const fwd = raidChoice(road(pullW), "First");
  const ok = same.every((s) => s.key === base.key && s.why === base.why && !s.party?.raid) && !fwd;
  cases.push(["6. B: no raid listed, not read, or outside its pull — First's decision as without the raid; the forward model plays no raid", ok,
    `without: ${said(base)} · ${same.map(said).join(" · ")} · forward: ${fwd ? "a raid" : "none"}`]);
}
// ── 7. the pull, before it, open ──
{
  const s = rank("First", pullW).step, early = rank("First", worldOf({ now: NEXT - H })).step;
  const open = rank("First", worldOf({ now: NEXT + H, read: read({ status: "active", start: NEXT, end: NEXT + 12 * H, left: 900_000, total: 1_200_000, next: NEXT + 2 * 24 * H }) })).step;
  const pm = pc?.plan.members ?? [];
  // task 082 (B): each member's take its potions over the fights (one a proc), past a stack in the bag
  const takeOk = !!s.party && s.party.members.every((m, i) => Object.entries(pm[i]?.use ?? {}).every(([c, u]) => (m.withdraw[c] ?? 0) === Math.ceil(u * s.units * MARGIN)))
    && s.party.members.every((m) => m.withdraw.gold === 5000 && m.toll?.gold === 5000);
  const ok = s.reason?.rule === "party" && s.party?.raid?.code === "enchanted_fairy" && s.party.members.map((m) => m.name).join(",") === "First,Fifth,Fourth"
    && /the raid: enchanted fairy \(Pixie\) with Fifth and Fourth \(First leads; wins \d+% of fights \((the held search|the kit's sets|crossed)\), [\d,]+ damage a won fight, [\d.]+ fights an hour\), opens 21:00Z: on its tile ahead, \d+ fights now .*XP a fight at the party's level \d+: First \d+, Fifth \d+, Fourth \d+/.test(s.why)
    && takeOk && !early.party?.raid && open.party?.raid?.code === "enchanted_fairy" && /open until 09:00Z, 900,000 of 1,200,000 left/.test(open.why);
  cases.push(["7. B: at the pull First's step is the raid's (First, Fifth, Fourth; its why; its potions over the fights; a fare a member); an hour before, none; open, the raid with its pool", ok,
    `${said(s)} — ${s.why.slice(0, 330)} · takes ${s.party?.members.map((m) => `${m.name} ${JSON.stringify(m.withdraw)}`).join("; ")} · an hour before: ${said(early)} · open: ${said(open)} — ${open.why.slice(0, 200)}`]);
}
// ── 8. the gold short ──
{
  const openRead = (spent = 0): Record<string, Raid> => read({ status: "active", start: NEXT, end: NEXT + 12 * H, left: 900_000, total: 1_200_000, spent });
  const poor = rank("First", worldOf({ now: NEXT + H, read: openRead(), gold: GOLD_FLOOR + 10_000 })).step; // task 084: the floor's number moved
  const spent = rank("First", worldOf({ now: NEXT + H, read: openRead(20_000) })).step;
  // task 072 (C): with no Enchanted Potion for the entries the wait names them first
  const ok = !poor.party?.raid && /the raid \(Pixie: First, Fifth, Fourth\) waits: 3 Enchanted Potion an entry, 0 held; the raid's entry takes 15,000 gold; the bank frees 10,000/.test(poor.why)
    && !spent.party?.raid && /waits: 3 Enchanted Potion an entry, 0 held; the raid's entry takes 15,000 gold; the window's purse has 10,000 of 30,000 left/.test(spent.why);
  cases.push(["8. E: the gold short of an entry in the window — the bank's, then the window's purse: no raid, the why says so", ok,
    `bank ${GOLD_FLOOR + 10_000}: ${said(poor)} — ${/the raid \(.*?(?=; (?!the)|$)/.exec(poor.why)?.[0] ?? poor.why.slice(0, 160)} · purse spent 20,000: ${said(spent)} — ${/the raid \(.*?(?=; (?!the)|$)/.exec(spent.why)?.[0] ?? spent.why.slice(0, 160)}`]);
}
// ── 9. no third; the rune ahead ──
{
  const pair = rank("First", worldOf({ now: NEXT - 5 * 60_000, third: null })).step;
  const w = worldOf({ bank: { healing_aura_rune: 0 }, gold: 200_000, floor: 0.85 }); // task 082: at 75% the trio passes with no rune
  const want = fn<(w: World) => P.PartyChoice | undefined>("partyWants")?.(w), buy = fn<(w: World) => P.Rune | undefined>("partyRune")?.(w);
  const ok = !pair.party?.raid && !!want?.raid && !!want.runes?.length && buy?.code === "healing_aura_rune" && buy.price === 25_000 && !rank("First", w).step.party?.raid;
  cases.push(["9. B: no third — the pair does not pass, no raid; without the aura rune banked the raid's plan wears one: wanted outside the window, bought as soon as its gold is there", ok,
    `no third: ${said(pair)} · wanted: ${want ? `${want.raid ? "the raid" : want.boss} ${want.runes?.map((r) => `${r.name} ${r.code}`).join(", ")} (${want.waits})` : "none"} · buys now: ${buy ? `${buy.name} ${buy.code} ${buy.price}` : "none"}`]);
}

let failed = 0;
for (const [name, pass, s] of cases) { console.log(`${pass ? "ok  " : "FAIL"} ${name}: ${s}`); if (!pass) failed++; }
console.log(failed ? `check-raid: ${failed} of ${cases.length} failed` : `check-raid: ${cases.length} cases ok`);
process.exit(failed ? 1 : 0);
