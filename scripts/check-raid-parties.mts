// Task 132 (A, B): more than one party at a raid — on the live copy of 12-26 12:20 UTC (scripts/fixtures/copy-2026-12-26-1220.json: First,
// Second, Fourth and Fifth 50, Third 45 the alchemist, Fourth the raid's third; the Fairy and the Sun listed, `party.raidParties` absent;
// nobody running), each raid at its pull (5 minutes before the opening), its split searched as the runtime does until settled (party.ts
// raidSplitSearch, SPLIT_SOLVES a call) and kept in the World (World.raidSplits) that party.ts raidSplit reads:
//   1. the Fairy: two parties, each at the floor in what is held, disjoint; each member's raid choice is its party's (the plan's first
//      leads); the takes together no more of a code than the bank holds, the sets no more of a piece than the fleet holds;
//   2. the Sun on the stock as it stands: one party plays (today's — the stage's raid third: no second party's potions are paid); the
//      kit's split is two parties of five, its kit and keys asked (keyWants five members); a World with no settled split: today's;
//   3. the Sun with the kit laid in (each potion of the stage's list 400 in the bank) and 10 keys: two parties, five members; each take
//      its entry's key and its ways back, together no more keys than the bank holds; keyWants five members; raidKept both parties';
//   4. C: `raidParties` 1 — one party as before (raidMembers: First, Fifth, Fourth), its plan the raid's (raidPlan), no split;
//   5. B: the Fairy's party of workers alone (Third, Fourth; the split First + Fifth + Second | Third + Fourth in force) — Third's own
//      decision is its raid step (rule `party`, Third leads), Fourth takes none of its own (Third's step pulls it); First's is the raid
//      with Fifth and Second.
//   6.–10. task 134: A, each member of the Fairy's split ten minutes and 39 s before its pull, the cook's bagful open — a step with a
//      long call ends by the pull; cutBy; B, the worth by the record, no floor; C, the kit laid in, a split in force kept on a tie (each other split of its members in force), a member off leaves it;
//      a kept plan's piece on another hero keeps it, one gone from the fleet drops it.
// On 1117d91 (131): every case fails (raidSplit absent). On b99e17a (133): 6–10 fail (pullAt, cutBy absent).
//   npm run check -- check-raid-parties
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { item, loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { PULL_SEC, keyWants, kitPotions, pullAt, raidChoice, raidKeep, raidKept, raidPlan, raidSplit, raidSplitSearch, raidStock } from "../src/plan/planner/party";
import { callSec, stepSec } from "../src/plan/planner/cost";
import { cutBy, rank } from "../src/plan/planner/decide";
import { minWinOf } from "../src/plan/planner/reach";
import { ownedQtyOf } from "../src/plan/jobgear";
import type { PartyChoice } from "../src/plan/planner/party";
import type { Step, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const SUN = "god_of_the_sun", FAIRY = "enchanted_fairy", KEY = "sonnengott_key";
const fx = (JSON.parse(await readFile("scripts/fixtures/copy-2026-12-26-1220.json", "utf8")) as { world: World }).world;
const at = (code: string, w: World = fx): World => ({ ...w, now: fx.raids![code].next - 5 * 60_000, current: {}, away: undefined, inside: undefined, config: { ...DEFAULTS, ...w.config, on: { ...DEFAULTS.on, ...w.config.on } } as World["config"] });
const cases: [string, boolean, string][] = [];
const names = (ps: string[][]): string => ps.map((p) => p.join("+")).join(" | ");
/** The split as the runtime settles and keeps it (state/planner.ts raidSplitCheck): the search until no solve is left, the World with it. */
const settled = (w: World, code: string): World => {
  let a = raidSplitSearch({ ...w }, code);
  for (let i = 0; i < 60 && a.pending; i++) a = raidSplitSearch({ ...w }, code);
  return { ...w, raidSplits: { ...w.raidSplits, [code]: { parties: a.parties, kit: a.kit } } };
};
const choices = (w: World, ps: string[][]): Map<string, PartyChoice | undefined> => new Map(ps.flat().map((n) => [n, raidChoice(w, n)]));
const line = (pc?: PartyChoice): string => (pc ? `${pc.members.map((m) => m.name).join("+")} (${pc.members[0].name} leads) ${(pc.plan.p * 100).toFixed(1)}%, ${Math.round(pc.plan.dmg)} a won fight, ${pc.kills} fights; a fight: ${pc.plan.members.map((x) => `${x.name} ${Object.entries(x.use).filter(([, u]) => u > 0).map(([c, u]) => `${u.toFixed(1)} ${c}`).join(" + ") || "none"}`).join("; ")}${pc.waits ? ` — waits: ${pc.waits}` : ""}` : "none");
/** The parties' takes and sets against what is held: no code taken past the bank and the takers' bags (a take is what a member holds),
 *  no piece worn past the fleet's copies. */
function holds(w: World, pcs: PartyChoice[]): string[] {
  const out: string[] = [], took = new Map<string, number>(), worn = new Map<string, number>();
  for (const pc of pcs) for (const m of pc.members) for (const [c, q] of Object.entries(m.withdraw)) took.set(c, (took.get(c) ?? 0) + q);
  for (const pc of pcs) for (const x of pc.plan.members) for (const [g, c] of Object.entries(x.slots)) if (c && !g.startsWith("utility")) worn.set(c, (worn.get(c) ?? 0) + 1);
  const bank = (c: string): number => w.bank.reduce((t, b) => t + (b.code === c ? b.quantity : 0), 0);
  const bags = (c: string): number => pcs.flatMap((pc) => pc.members).reduce((t, m) => t + (w.characters.find((ch) => ch.name === m.name)?.inventory ?? []).reduce((u, x) => u + (x.code === c ? x.quantity : 0), 0), 0);
  for (const [c, q] of took) if (q > bank(c) + bags(c)) out.push(`${c}: ${q} taken of ${bank(c)} banked and ${bags(c)} in the bags`);
  for (const [c, q] of worn) { const fleet = bank(c) + w.characters.reduce((t, ch) => t + (ownedQtyOf(ch, []).get(c) ?? 0), 0); if (q > fleet && item(c)?.type !== "utility") out.push(`${c}: ${q} worn of ${fleet} held`); }
  return out;
}

// 1. the Fairy at its pull
{
  const w = settled(at(FAIRY), FAIRY), rs = raidSplit(w, FAIRY), cs = choices(w, rs.parties), floor = minWinOf(w);
  const pcs = rs.parties.map((p) => cs.get(p[0])).filter((pc): pc is PartyChoice => !!pc);
  const disjoint = new Set(rs.parties.flat()).size === rs.parties.flat().length;
  const own = rs.parties.every((p) => p.every((n) => cs.get(n)?.members.map((m) => m.name).join("+") === p.join("+") && cs.get(n)?.members[0].name === p[0]));
  const bad = holds(w, pcs);
  const ok = rs.split && rs.parties.length === 2 && disjoint && own && pcs.length === 2 && pcs.every((pc) => pc.plan.p >= floor && !!pc.plan.from && !pc.waits && pc.kills >= 1) && !bad.length;
  cases.push(["1. the Fairy at its pull: two parties at the floor in what is held, disjoint, each member's choice its party's; the takes and sets within what is held", ok,
    `${names(rs.parties)} | ${pcs.map(line).join(" || ")}${bad.length ? ` | over: ${bad.join(", ")}` : ""}`]);
}
// 2. the Sun on the stock as it stands
{
  const w = settled(at(SUN), SUN), rs = raidSplit(w, SUN), cs = choices(w, rs.parties), pcs = rs.parties.map((p) => cs.get(p[0])).filter((pc): pc is PartyChoice => !!pc);
  const today = raidSplit({ ...w, stages: w.stages!.map((s) => (s.party?.raids ? { ...s, party: { ...s.party, raidParties: 1 } } : s)) }, SUN).parties;
  const kw = keyWants(w).find((k) => k.raid === SUN), kit = kitPotions(w, SUN), bare = raidSplit({ ...w, raidSplits: undefined }, SUN);
  const ok = rs.parties.length >= 1 && pcs.length === rs.parties.length && !holds(w, pcs).length && (rs.parties.length > 1 || names(rs.parties) === names(today))
    && rs.kit.length === 2 && rs.kit.flat().length === 5 && kw?.members === 5 && names(bare.parties) === names(today) && !bare.split;
  cases.push(["2. the Sun on the stock as it stands: plays one party (today's); the kit and the keys asked for the split of five; none settled: today's", ok,
    `plays ${names(rs.parties)} (split ${rs.split}); the kit's ${names(rs.kit)} | keyWants ${JSON.stringify(kw)} | kit ${kit.map((k) => `${k.code} ${k.want}`).join(", ")} | ${pcs.map(line).join(" || ")}${holds(w, pcs).length ? ` | over: ${holds(w, pcs).join(", ")}` : ""} | none settled: ${names(bare.parties)}`]);
}
// 3. the Sun with the kit laid in and ten keys
{
  const pots = new Set(fx.potions ?? []);
  const bank = [...fx.bank.filter((b) => !pots.has(b.code) && b.code !== KEY), ...[...pots].map((code) => ({ code, quantity: Math.max(400, fx.bank.find((b) => b.code === code)?.quantity ?? 0) })), { code: KEY, quantity: 10 }];
  const w = settled(at(SUN, { ...fx, bank }), SUN), rs = raidSplit(w, SUN), cs = choices(w, rs.parties), pcs = rs.parties.map((p) => cs.get(p[0])).filter((pc): pc is PartyChoice => !!pc);
  const keys = rs.parties.flat().map((n) => cs.get(n)?.members.find((m) => m.name === n)?.withdraw[KEY] ?? 0), kw = keyWants(w).find((k) => k.raid === SUN), kept = raidKept(w);
  const each = rs.parties.flat().every((n) => (cs.get(n)?.members.find((m) => m.name === n)?.withdraw[KEY] ?? 0) >= 1);
  const ok = rs.parties.length === 2 && rs.parties.flat().length === 5 && pcs.length === 2 && each && keys.reduce((t, k) => t + k, 0) <= 10 && kw?.members === 5 && !holds(w, pcs).length && pcs.every((pc) => !pc.waits);
  cases.push(["3. the Sun with the kit laid in and 10 keys: two parties of five, each take its entry's key and ways back within the bank's; keyWants five members", ok,
    `${names(rs.parties)} | keys ${keys.join(",")} of 10${holds(w, pcs).length ? ` | over: ${holds(w, pcs).join(", ")}` : ""} | keyWants ${JSON.stringify(kw)} | kept ${JSON.stringify(Object.fromEntries(kept))} | ${pcs.map(line).join(" || ")}`]);
}
// 4. C: raidParties 1
{
  const w0 = at(FAIRY), w = { ...w0, stages: w0.stages!.map((s) => (s.party?.raids ? { ...s, party: { ...s.party, raidParties: 1 } } : s)) };
  const rs = raidSplit(w, FAIRY), pc = raidChoice(w, "First"), plan = raidPlan(w, FAIRY)?.plan;
  const ok = !rs.split && names(rs.parties) === "First+Fifth+Fourth" && !!pc && pc.members.map((m) => m.name).join("+") === "First+Fifth+Fourth" && JSON.stringify(pc.plan) === JSON.stringify(plan) && !raidChoice(w, "Second") && !raidChoice(w, "Third");
  cases.push(["4. C: raidParties 1 — one party as before (First, Fifth, Fourth), its plan the raid's, no split", ok, `${names(rs.parties)} split ${rs.split} | First: ${line(pc)} | Second: ${line(raidChoice(w, "Second"))}`]);
}
// 5. B: the Fairy's party of workers alone — task 143: the split in force put in the World (the start's settled one: with the members'
// three slots the search settles on First + Second + Third | Fifth + Fourth here), so the case is the workers' party's, not the search's
{
  const FIELD = [["First", "Fifth", "Second"], ["Third", "Fourth"]];
  const w = { ...settled(at(FAIRY), FAIRY), raidSplits: { [FAIRY]: { parties: FIELD, kit: FIELD } } }, rs = raidSplit(w, FAIRY), workers = rs.parties.find((p) => !p.some((n) => n === "First" || n === "Fifth"));
  const lead = workers?.[0], r = lead ? rank(lead, w) : undefined, other = workers?.[1] ? rank(workers[1], w) : undefined, first = rank("First", w);
  const ok = !!workers && r?.step.reason?.rule === "party" && r.step.key.startsWith(`raid:${FAIRY}@${lead}#`) && r.step.party?.leader === lead && r.step.party?.members.map((m) => m.name).join("+") === workers.join("+")
    && other?.step.reason?.rule !== "party" && first.step.party?.raid?.code === FAIRY && first.step.party?.members.map((m) => m.name).join("+") === rs.parties.find((p) => p.includes("First"))!.join("+");
  cases.push(["5. B: a party of workers alone — its first member's decision is its raid step, the other's none; First's the raid with its party", ok,
    `${lead}: [${r?.step.reason?.rule}] ${r?.step.key} members ${r?.step.party?.members.map((m) => m.name).join("+")} | ${workers?.[1]}: [${other?.step.reason?.rule}] ${other?.step.key} | First: [${first.step.reason?.rule}] ${first.step.key} members ${first.step.party?.members.map((m) => m.name).join("+")}`]);
}
// 6. task 134 (A): free at the pull — each member of a party of the Fairy's split in force decides ten minutes before the pull, and 39 s
// before it: a step with a long call (callSec: a craft's, a recycle's, a training's batch) ends by the pull, its reset and walks whole —
// the cook's bagful (600 raw scorpion meat banked) cut to it
{
  const w0 = settled(at(FAIRY), FAIRY), pull = fx.raids![FAIRY].next - PULL_SEC * 1000, rs = raidSplit(w0, FAIRY);
  // the cook's bagful open; task 136 (B): the Sea Marauder's spawn stock is its hour of Health Potion now (146) — held, so the cook cooks
  const salmon = { ...w0, bank: [...w0.bank.filter((b) => !["desert_scorpion_meat", "health_potion"].includes(b.code)), { code: "desert_scorpion_meat", quantity: 600 }, { code: "health_potion", quantity: 300 }] };
  const rows: string[] = [];
  let ok = true, cut = 0;
  for (const left of [10 * 60, 39]) for (const n of rs.parties.flat()) {
    const w = { ...salmon, now: pull - left * 1000 }, st = rank(n, w).step, ch = w.characters.find((c) => c.name === n)!, call = callSec(st, ch);
    const long = call - stepSec(st.place) > 60 || st.work.kind === "train" || (st.work.kind === "task" && !!(st.work as { items?: unknown }).items);
    const ends = w.now + st.hours * 3_600_000, fits = !!st.party || !long || ends <= pull + 1;
    ok &&= fits && pullAt(w, n) === pull;
    if (st.why.includes("cut to end by the raid's pull")) cut++;
    rows.push(`${left} s ${n}${pullAt(w, n) === pull ? "" : ` (pullAt ${pullAt(w, n)})`}: ${st.key} ${st.units} units ${Math.round(st.hours * 3600)} s (call ${Math.round(call)} s)${fits ? "" : " — ENDS AFTER THE PULL"}`);
  }
  const out = rank("First", { ...salmon, now: pull + 11 * 60_000 }); // the window open: the Fairy's date is gone (the Sun's, two days on, may stand)
  cases.push(["6. A: each member of the split in force, 10 min and 39 s before the pull — a step with a long call ends by the pull", ok && cut >= 1 && rs.parties.length === 2 && (pullAt({ ...salmon, now: fx.raids![FAIRY].next + 60_000 }, "First") ?? Infinity) > fx.raids![FAIRY].next, `${cut} cut | ${rows.join(" | ")} | First after the opening: ${out.step.key}`]);
}
// 7. task 134 (A): cutBy — a 200-unit craft of 1,080 s (80 s of reset and walks) cut to 600 s, 39 s: not one unit
{
  const st = { key: "mat:cooked_salmon@Third#1", target: "mat:cooked_salmon", character: "Third", as: "supply", work: { kind: "craft", code: "cooked_salmon" }, units: 200, hours: 0.3, score: 0, why: "", withdraw: { salmon: 200 } } as unknown as Step;
  const a = cutBy(st, 600, 80), b = cutBy(st, 39, 80), tidy = cutBy({ ...st, work: { kind: "recycle", codes: { copper_ring: 30, iron_ring: 10 } }, units: 40, hours: 240 / 3600 } as unknown as Step, 140, 40);
  const ok = !!a && a.units === 104 && a.hours * 3600 <= 600 + 1e-6 && a.withdraw!.salmon === 104 && !b && !!tidy && JSON.stringify((tidy.work as { codes?: unknown }).codes) === '{"copper_ring":15,"iron_ring":5}';
  cases.push(["7. A: cutBy — 200 units of 1,080 s to 600 s: 104 units, their take; 39 s: none; a tidy's codes scaled", ok, `${a?.units} units ${Math.round((a?.hours ?? 0) * 3600)} s take ${JSON.stringify(a?.withdraw)} | 39 s: ${b ? b.units : "none"} | tidy ${JSON.stringify(tidy?.work)}`]);
}
// 8. task 134 (B): a party's worth is what its windows played × 1.5, no floor — task 139 (C): one fight past the record, the Fairy 3 → 6,
// the Sun 6 → 11; none on record as before
{
  const played = (code: string, p: number[]): World => ({ ...fx, raids: { ...fx.raids, [code]: { ...fx.raids![code], played: p } } });
  const f = raidStock(played(FAIRY, [2, 3, 3]), FAIRY), s = raidStock(played(SUN, [6]), SUN), none = raidStock({ ...fx, raids: { ...fx.raids, [SUN]: { ...fx.raids![SUN], played: undefined } } }, SUN);
  cases.push(["8. B: the worth by the record and one more, no floor — the Fairy's 3 → 6, the Sun's 6 → 11; none on record as before", f.n === 6 && s.n === 11 && none.n >= 12, `${f.why} | ${s.why} | none: ${none.why}`]);
}
// 9. task 134 (C): the split in force holds still — the kit laid in, each split of the five into two parties put in force: the search settles on it (a tie
// of fights a window) or on its own best (it does not pass, or plays fewer), never on a third; one at least kept; one whose member is off
// is left
{
  // on a bank with the kit laid in (each potion of the stage's list 400, as 3.): every split that passes plays its parties' window
  const pots = new Set(fx.potions ?? []), laid = { ...fx, bank: [...fx.bank.filter((b) => !pots.has(b.code)), ...[...pots].map((code) => ({ code, quantity: Math.max(400, fx.bank.find((b) => b.code === code)?.quantity ?? 0) }))] };
  const w0 = settled(at(FAIRY, laid), FAIRY), got = w0.raidSplits![FAIRY].parties, all = got.flat();
  const canon = (ps: string[][]): string => ps.map((p) => [...p].sort().join("+")).sort().join("|");
  const alts: string[][][] = [];
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const pair = [all[i], all[j]], trio = all.filter((x) => !pair.includes(x)); if (canon([pair, trio]) !== canon(got)) alts.push([trio, pair]); }
  const res = alts.map((alt) => ({ alt, r: settled({ ...w0, raidSplits: { [FAIRY]: { parties: alt, kit: alt } } }, FAIRY).raidSplits![FAIRY].parties }));
  const kept = res.filter((x) => canon(x.r) === canon(x.alt)), third = res.filter((x) => canon(x.r) !== canon(x.alt) && canon(x.r) !== canon(got));
  const k0 = kept[0]?.alt, off = k0 && settled({ ...w0, raidSplits: { [FAIRY]: { parties: k0, kit: k0 } }, config: { ...w0.config, on: { ...w0.config.on, [k0[1][0]]: false } } }, FAIRY).raidSplits![FAIRY];
  const ok = kept.length >= 1 && !third.length && !!off && !off.parties.flat().includes(k0![1][0]);
  cases.push(["9. C: a split in force is kept on a tie, else the search's own (never a third); a member off leaves it", ok, `settled ${names(got)} | kept ${kept.length} of ${alts.length}: ${kept.map((x) => names(x.alt)).join("; ")}${third.length ? ` | a third: ${third.map((x) => `${names(x.alt)} → ${names(x.r)}`).join("; ")}` : ""} | ${k0?.[1][0]} off → ${off ? names(off.parties) : "-"}`]);
}
// 10. task 134 (C): a kept plan whose piece another hero wears (a task's) is kept — no drop, not overwritten; a piece gone from the fleet drops it
{
  const w0 = settled(at(FAIRY), FAIRY), rs = raidSplit(w0, FAIRY), names0 = rs.parties[0], k = raidKeep(w0)!, plan = k.plans[FAIRY];
  const piece = plan.members.flatMap((x) => Object.entries(x.slots).filter(([g, c]) => c && !g.startsWith("utility") && !g.startsWith("rune")).map(([, c]) => c!)).find((c) => (w0.bank.find((b) => b.code === c)?.quantity ?? 0) === 1 || w0.characters.some((ch) => names0.includes(ch.name) && Object.values(ch).includes(c)));
  const other = w0.characters.find((c) => !rs.parties.flat().includes(c.name)) ?? w0.characters.find((c) => !names0.includes(c.name))!;
  // the piece leaves its holder (bank or member) for another hero's bag
  const move = (w: World, to?: string): World => ({ ...w, bank: w.bank.map((b) => (b.code === piece ? { ...b, quantity: b.quantity - 1 } : b)).filter((b) => b.quantity > 0), characters: w.characters.map((c) => {
    const slots = Object.fromEntries(Object.entries(c).filter(([key, v]) => key.endsWith("_slot") && v === piece).map(([key]) => [key, ""]));
    return c.name === to ? { ...c, ...slots, inventory: [...(c.inventory ?? []), { slot: 99, code: piece!, quantity: 1 }] } : { ...c, ...slots };
  }) });
  const kw = { ...w0, raidPlans: k.plans }, away = raidKeep(move(kw, other.name)), gone = raidKeep(move(kw));
  const ok = !!piece && (!away || (!away.said.length && JSON.stringify(away.plans[FAIRY]) === JSON.stringify(plan))) && !!gone?.said.some((x) => x.text.includes("is dropped") && x.text.includes("gone"));
  cases.push(["10. C: a kept plan's piece on another hero keeps the plan (no drop, not overwritten); a piece gone from the fleet drops it", ok, `${piece} → ${other.name}: ${away ? JSON.stringify(away.said) : "nothing changes"} | gone: ${gone?.said.map((x) => x.text).join("; ")}`]);
}
let bad = 0;
for (const [why, ok, got] of cases) { if (!ok) bad++; console.log(`${ok ? "ok  " : "FAIL"} ${why}\n     ${got}`); }
console.log(bad ? `check-raid-parties: ${bad} of ${cases.length} cases failed` : `check-raid-parties: ${cases.length} of ${cases.length} cases ok`);
process.exit(bad ? 1 : 0);
