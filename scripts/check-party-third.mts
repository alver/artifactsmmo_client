// Task 070: a worker as the party's third (A) and the party's runes bought (B), on the live World of 09:00 UTC on 12-02
// (scripts/fixtures/world-2026-12-02-0900.json: First 46, Fifth 45, Fourth 31; 35 hideout keys, 308 tomb keys, no aura rune;
// bank 38,589 gold, the next expansion 224,000 over the cap), its config under this tree's DEFAULTS, nothing running, with a
// scratch stage — stage 4 (in force) lists lich_please and take_her_down and names Fourth the party's third:
//   1. A: the party is First, Fifth and Fourth — First's step the lich's first kill (rule `party`, First leads), Fourth's rate "the
//      third"; the stage in force is 4 with Fourth at combat 31 and Fourth still a worker;
//   2. A: the forward model — First's party step pulls Fourth (the lich, the priestess, then chunks while they are the
//      fighters' pick); Fourth's own decisions are a worker's, and its step after the party's is a worker's;
//   3. A: no `party.third` — no party (the pair passes neither boss without the party's restore and boost potions: task 072);
//      a boss that is not listed — no party;
//   4. A: the priestess (take_her_down listed alone) with 2 hideout keys held — the party waits for the third key and says so;
//      with 35 — the party's first kill, one key a member: an entry;
//   5. B: the bank without the splash and boost potions, the floor at 99.9% (task 072: below it the bank's potions carry the trio)
//      — the trio passes only with runes: the party waits and says so; with 200,000 gold each wanted rune is bought in turn
//      (partyRune), then the party's step wears them; the forward model buys them before the party's first step;
//   6. B: with the bank's 38,589 (5's bank and floor) — the party waits and says so ("… Rune: N gold; the bank frees …"),
//      nothing is bought, and a training's purchase on the exchange (Skeleton Bone at 10, check-exchange's) is wanted, not
//      bought: the runes' gold is kept aside; with the runes held the same purchase is made and the party's step comes at once;
//   7. A: the file — `party.third` kept, another key of `party` named and left out; a third that is a fighter, off or no character
//      is ignored (no party: the pair, without the party's potions) and the Stage card's line names it.
//   8. task 110 (A.5): `"third": []` — read as no third: no farm, no left-out line, no Stage card line (on c879541: "party.third (not a
//      name or a list of names)").
// On 92d0623 (069) cases 1, 2, 4, 5, 6 and 7 fail. node --import tsx scripts/check-party-third.mts
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { rank } from "../src/plan/planner/decide";
import { bankPlus, forward } from "../src/plan/planner/forward";
import { roleOf } from "../src/plan/planner/roles";
import * as S from "../src/plan/planner/stage";
import * as P from "../src/plan/planner/party";
import type { BankItem } from "../src/types/api";
import type { MarketRef, Stage, Step, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-02-0900.json", "utf8")) as { world: World }).world;
const config = { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"];
type O = { achievements?: string[]; third?: string | null; bank?: Record<string, number>; gold?: number; bags?: boolean; floor?: number };
/** The fixture with stage 4 listing `achievements` (default the lich's and the priestess's) and naming `third` (default Fourth). */
const worldOf = (o: O = {}): World => {
  const stages = fx.stages!.map((s): Stage => (s.name.startsWith("4") ? { ...s, achievements: [...s.achievements!, ...(o.achievements ?? ["lich_please", "take_her_down"])], ...(o.third === null ? {} : { party: { third: o.third ?? "Fourth" } }) } : s));
  const bank: BankItem[] = fx.bank.map((b) => ({ ...b, quantity: o.bank?.[b.code] ?? b.quantity })).filter((b) => b.quantity > 0);
  for (const [code, quantity] of Object.entries(o.bank ?? {})) if (quantity > 0 && !bank.some((b) => b.code === code)) bank.push({ code, quantity });
  const characters = o.bags === false ? fx.characters.map((c) => ({ ...c, inventory: (c.inventory ?? []).map((s) => (s.code === "priestess_hideout_key" ? { ...s, code: "", quantity: 0 } : s)) })) : fx.characters;
  return { ...fx, config: o.floor ? { ...config, risk: { minWin: o.floor } } : config, stages, bank, characters, bankGold: o.gold ?? fx.bankGold, current: {}, market: undefined };
};
/** The forward model's World, as road.ts makes it: the bags banked, no bank slots, market, cut, sales or merchants. */
const road = (w: World): World => ({ ...w, bank: bankPlus(w.bank, new Map(Object.entries(w.bags ?? {}))), bags: undefined, bankSlots: undefined, nextExpansion: undefined, market: undefined, cut: undefined, sell: undefined, offerings: undefined, merchants: undefined });
const fn = <T,>(k: string): T | undefined => (P as Record<string, unknown>)[k] as T | undefined; // 92d0623 has neither
const partyRune = (w: World): { name: string; code: string; price: number } | undefined => fn<typeof partyRune>("partyRune")?.(w);
const partyGold = (w: World): number => fn<(w: World) => number>("partyGold")?.(w) ?? 0;
const said = (s: Step): string => `${s.character}: [${s.reason?.role}/${s.reason?.rule}] ${s.target} ×${s.units}${s.party ? ` {${s.party.members.map((m) => `${m.name}${m.name === s.party!.leader ? "*" : ""} rune ${m.wear.rune ?? "-"} key ${Object.values(m.toll?.keys ?? {}).join("") || 0}`).join(", ")}}` : ""}`;
const members = (s: Step): string => (s.party?.members.map((m) => m.name).sort().join(",") ?? "");
const waits = (s: Step): string => /the party \([^)]*\) waits: .*?(?=; (?!the bank frees)|$)/.exec(s.why)?.[0] ?? "";
const bought = (w: World, r: { code: string; price: number }): World => ({ ...w, bankGold: w.bankGold - r.price, bank: [...w.bank.filter((b) => b.code !== r.code), { code: r.code, quantity: (w.bank.find((b) => b.code === r.code)?.quantity ?? 0) + 1 }] });
const cases: [string, boolean, string][] = [];
/** Task 072 (A): a boss's party plan places the bank's potions at their price — the pair passes the priestess on the splash
 *  potions, and the lich trio passes at 99.8% on them without a rune (5,286 s a win; with two aura runes 100%, 1,025 s). So the
 *  pair's cases take the party's restore and boost potions out (NOPOTS), and the runes' cases (5, 6) the splash and boost
 *  (RUNE_BANK: on Greater Health alone the trio reaches 99.5%) at a floor of 99.9% (RUNE_FLOOR), where only runes pass. */
const NOPOTS = { greater_health_potion: 0, health_splash_potion: 0, health_boost_potion: 0 }, RUNE_BANK = { health_splash_potion: 0, health_boost_potion: 0 }, RUNE_FLOOR = 0.999;

// ── 1. the party is First, Fifth and Fourth ──
{
  const w = worldOf(), s = rank("First", w).step, f = rank("Fifth", w).step, fourth = w.characters.find((c) => c.name === "Fourth")!;
  const ok = s.reason?.rule === "party" && s.target === "ach:lich_please:0" && members(s) === "Fifth,First,Fourth" && s.party?.leader === "First" && /Fourth \d+ \(the third\)/.test(s.why)
    && f.reason?.rule === "party" && members(f) === "Fifth,First,Fourth" && S.stageOf(w)?.name.startsWith("4") === true && fourth.level === 31 && roleOf("Fourth", w) === "worker";
  cases.push(["1. the party is First, Fifth and Fourth: the lich's first kill, First leads, Fourth the third; stage 4 in force, Fourth a worker at 31", ok,
    `${said(s)}; ${said(f)}; stage ${S.stageOf(w)?.name}; Fourth ${roleOf("Fourth", w)} at ${fourth.level}; why: ${s.why.slice(0, 260)}`]);
}
// ── 2. Fourth's step after the party's is a worker's ──
{
  const w = road(worldOf()), own: Step[] = [];
  const r = forward(w, w.now + 2 * 3.6e6, (_, s) => void (s.character === "Fourth" && own.push(s)));
  const mine = r.played.filter((p) => p.step.character === "Fourth");
  const i = mine.findIndex((p) => !!p.step.party), j = mine.findIndex((p, k) => k > i && !p.step.party), next = j > 0 ? mine[j] : undefined;
  const ok = i >= 0 && members(mine[i].step) === "Fifth,First,Fourth" && !!next && next.step.reason?.role === "worker" && own.length > 0 && own.every((s) => !s.party && s.reason?.role === "worker")
    && r.completed.some((c) => c.code === "lich_please") && r.completed.some((c) => c.code === "take_her_down");
  cases.push(["2. the forward model: the party's steps pull Fourth; Fourth's own decisions and its step after the party's are a worker's; both first kills complete", ok,
    `Fourth: ${mine.slice(0, j + 1).map((p) => `+${Math.round((p.at - w.now) / 60000)} min ${p.step.party ? `${p.step.target} ×${p.step.units}` : said(p.step)}`).join(" → ")}; its own decisions ${own.map((s) => `${s.reason?.role}/${s.reason?.rule}`).join(", ")}; completed ${r.completed.map((c) => c.code).join(", ") || "none"}`]);
}
// ── 3. no third; a boss not listed ──
{
  const a = rank("First", worldOf({ third: null, bank: NOPOTS })).step, b = rank("Fifth", worldOf({ third: null, bank: NOPOTS })).step;
  const c = rank("First", worldOf({ achievements: [] })).step, d = rank("Fifth", worldOf({ achievements: [] })).step;
  const ok = [a, b, c, d].every((s) => !s.party && s.reason?.rule !== "party" && !waits(s));
  cases.push(["3. no party.third: no party (the pair passes neither boss); no boss listed: no party", ok, `no third: ${said(a)}; ${said(b)} · not listed: ${said(c)}; ${said(d)}`]);
}
// ── 4. the priestess's keys: 2 held, then 35 ──
{
  const two = rank("First", worldOf({ achievements: ["take_her_down"], bank: { priestess_hideout_key: 2 }, bags: false })).step;
  const all = rank("First", worldOf({ achievements: ["take_her_down"] })).step;
  const ok = !two.party && /the party \(Goblin Priestess: [^)]*\) waits: 3 Priestess\S* Hideout Key an entry, 2 held/.test(two.why)
    && all.reason?.rule === "party" && all.target === "ach:take_her_down:0" && members(all) === "Fifth,First,Fourth" && !!all.party?.members.every((m) => m.toll?.keys.priestess_hideout_key === 1);
  cases.push(["4. the priestess with 2 hideout keys held: the party waits for the third and says so; with 35: an entry, a key a member", ok, `2 held: ${said(two)} — ${waits(two) || two.why.slice(0, 160)} · 35 held: ${said(all)}`]);
}
// ── 5. the runes bought: the gold free ──
{
  let w = worldOf({ achievements: ["lich_please"], bank: RUNE_BANK, gold: 200_000, floor: RUNE_FLOOR });
  // the fighters have no XP pick at this floor: the party's wait is its choice's (partyChoice), not a fighter's why
  const pc0 = P.partyChoice(w, "First"), want = P.partyWants(w)?.runes ?? [], buys: { name: string; code: string; price: number }[] = [];
  for (let r = partyRune(w); r && buys.length < 4; r = partyRune(w)) { if (P.partyWants(w)?.runes?.[0]?.code !== r.code) break; buys.push(r); w = bought(w, r); }
  const s1 = rank("First", w).step;
  const decided: { at: number; step: Step; runes: number }[] = [];
  const w0 = road(worldOf({ achievements: ["lich_please"], bank: RUNE_BANK, gold: 200_000, floor: RUNE_FLOOR }));
  forward(w0, w0.now + 3600e3, (ww, step) => void decided.push({ at: ww.now, step, runes: want.reduce((t, r) => t + (ww.bank.find((b) => b.code === r.code)?.quantity ?? 0), 0) }));
  const firstParty = decided.find((d) => d.step.party);
  const worn = (st: Step): number => st.party?.members.filter((m) => buys.some((r) => r.code === m.wear.rune)).length ?? 0;
  const ok = !!pc0?.waits && want.length >= 1 && /Rune: [\d,]+ gold; the bank frees [\d,]+ \(\w+ buys one now\)/.test(pc0.waits) && pc0.waits.includes(`(${want[0].name} buys one now)`)
    && buys.length >= 1 && buys[0].code === want[0].code && buys[0].price === want[0].price && !partyRune(w) && s1.reason?.rule === "party" && worn(s1) === buys.length
    && !!firstParty && worn(firstParty.step) >= 1 && firstParty.runes >= 1 && decided.filter((d) => d.at <= firstParty.at).every((d) => !d.step.party || d === firstParty);
  cases.push(["5. without the splash and boost potions, at a floor of 99.9%, the trio passes only with runes: the party waits and says so; with the gold free each wanted rune is bought in turn, then the party's step wears them; the forward model the same", ok,
    `${pc0?.waits ?? "no wait"} · buys: ${buys.map((r) => `${r.name} ${r.code} ${r.price}`).join(", ") || "none"} · then ${said(s1)} · forward: the first party step at +${firstParty ? Math.round((firstParty.at - w0.now) / 60000) : "-"} min wearing ${firstParty ? worn(firstParty.step) : "-"} of them, ${firstParty?.runes ?? 0} banked`]);
}
// ── 6. the gold short: the party waits, the exchange keeps its gold aside ──
{
  const trades = (price: number): MarketRef => ({ price, n: 20, from: "trades" });
  const market = (w: World): World => ({ ...w, market: { orders: [{ id: "o0", code: "skeleton_bone", price: 10, quantity: 100, account: "TheCarriedOne" }], refs: { skeleton_bone: trades(10) }, spent: 0, account: "someone" } });
  const bone = (w: World) => ["Second", "Third", "Fourth"].map((n) => { const r = rank(n, w); return { n, step: r.step, o: r.market?.find((x) => x.code === "skeleton_bone") }; });
  // task 091 (B): the trainings' fewer runs (a craft's XP in its set) leave the bank's Skeleton Bones enough — none banked here, so
  // the bone is a need as on 090
  const BONE = { skeleton_bone: 0 };
  const short = market(worldOf({ achievements: ["lich_please"], bank: { ...RUNE_BANK, ...BONE }, floor: RUNE_FLOOR, gold: fx.bankGold - 15_000 })); // task 084: the floor 5,000 — the bank short of a rune as it was at 20,000
  const want = P.partyWants(short)?.runes ?? [], gold = want.reduce((t, r) => t + r.price, 0), g = gold.toLocaleString("en-US");
  const all: Record<string, number> = { ...RUNE_BANK, ...BONE };
  for (const r of want) all[r.code] = (all[r.code] ?? 0) + 1;
  const held = market(worldOf({ achievements: ["lich_please"], bank: all, floor: RUNE_FLOOR, gold: fx.bankGold - 15_000 }));
  const s = P.partyChoice(short, "First"), h = rank("First", held).step, xs = bone(short), ys = bone(held);
  const ok = !!s?.waits && want.length >= 1 && s.waits.endsWith(`: ${g} gold; the bank frees 18,589`) && !partyRune(short) && partyGold(short) === gold
    && xs.every((x) => x.step.target !== "buy:skeleton_bone") && xs.some((x) => x.o?.rule === 4 && x.o.why.includes(`would not cover the reserve: Healing Aura Rune ×2 (${g}: the party's plan wears it)`)) // task 084: the floor 5,000, the reserve by name
    && ys.some((y) => y.step.target === "buy:skeleton_bone") && partyGold(held) === 0 && h.reason?.rule === "party";
  cases.push(["6. the gold short: the party waits and says so, the Skeleton Bone on the exchange is wanted (the runes' gold kept aside); with the runes held the bone is bought and the party's step comes at once", ok,
    `${s?.waits ?? "no wait"}; kept ${partyGold(short)} · ${xs.map((x) => `${x.n}: ${x.step.target}${x.o ? ` (rule ${x.o.rule}: ${x.o.why})` : ""}`).join(" · ")} · held: ${ys.map((y) => `${y.n}: ${y.step.target}`).join(", ")}; ${said(h)}`]);
}
// ── 7. the file's `party` ──
{
  const text = JSON.stringify({ stages: [{ name: "4: x", fighters: 50, achievements: ["lich_please"], party: { third: "Fourth", fourth: "Second" } }] });
  const p = S.parseStages(text);
  const as = (third: string, on = true): World => { const w = worldOf({ third, bank: NOPOTS }); return { ...w, config: { ...w.config, on: { ...w.config.on, [third]: on } } }; };
  const ignored = [as("First"), as("Fourth", false), as("Nobody")].map((w) => ({ s: rank("First", w).step, line: (S as { thirdOff?: (w: World) => string | undefined }).thirdOff?.(w) }));
  const ok = p.stages[0].party?.third === "Fourth" && p.unknown.some((u) => u === "4: x: party.fourth (not known)")
    && ignored.every((x) => !x.s.party && /party\.third \S+ \(no worker that is on\)/.test(x.line ?? ""));
  cases.push(["7. the file: party.third kept, an unknown key of party named; a third that is a fighter, off or nobody is ignored and named on the card", ok,
    `party ${JSON.stringify(p.stages[0].party)}; left out: ${p.unknown.join(", ")} · ${ignored.map((x) => `${said(x.s)} — ${x.line ?? "no line"}`).join(" · ")}`]);
}

// ── 8. task 110 (A.5): an empty list ──
{
  const p = S.parseStages(JSON.stringify({ stages: [{ name: "4: x", fighters: 50, achievements: ["lich_please"], party: { third: [] } }] }));
  const w = { ...worldOf({ bank: NOPOTS }), stages: p.stages } as World;
  const ok = !p.unknown.length && Array.isArray(p.stages[0].party?.third) && !S.thirdsOf(w).length && !S.thirdOf(w) && !S.thirdOff(w);
  cases.push(["8. A.5: \"third\": [] — no third, no farm, no left-out line", ok, `party ${JSON.stringify(p.stages[0].party)}; left out: ${p.unknown.join(", ") || "none"}; thirds ${JSON.stringify(S.thirdsOf(w))}; card ${S.thirdOff(w) ?? "no line"}`]);
}

let failed = 0;
for (const [name, pass, s] of cases) { console.log(`${pass ? "ok  " : "FAIL"} ${name}: ${s}`); if (!pass) failed++; }
console.log(failed ? `check-party-third: ${failed} of ${cases.length} failed` : `check-party-third: ${cases.length} cases ok`);
process.exit(failed ? 1 : 0);
