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
//   5. B: the Fairy's party of workers alone (Third, Fourth) — Third's own decision is its raid step (rule `party`, Third leads), Fourth
//      takes none of its own (Third's step pulls it); First's is the raid with Fifth and Second.
// On 1117d91 (131): every case fails (raidSplit absent).
//   npm run check -- check-raid-parties
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { item, loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { keyWants, kitPotions, raidChoice, raidKept, raidPlan, raidSplit, raidSplitSearch } from "../src/plan/planner/party";
import { rank } from "../src/plan/planner/decide";
import { minWinOf } from "../src/plan/planner/reach";
import { ownedQtyOf } from "../src/plan/jobgear";
import type { PartyChoice } from "../src/plan/planner/party";
import type { World } from "../src/plan/planner/types";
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
// 5. B: the Fairy's party of workers alone
{
  const w = settled(at(FAIRY), FAIRY), rs = raidSplit(w, FAIRY), workers = rs.parties.find((p) => !p.some((n) => n === "First" || n === "Fifth"));
  const lead = workers?.[0], r = lead ? rank(lead, w) : undefined, other = workers?.[1] ? rank(workers[1], w) : undefined, first = rank("First", w);
  const ok = !!workers && r?.step.reason?.rule === "party" && r.step.key.startsWith(`raid:${FAIRY}@${lead}#`) && r.step.party?.leader === lead && r.step.party?.members.map((m) => m.name).join("+") === workers.join("+")
    && other?.step.reason?.rule !== "party" && first.step.party?.raid?.code === FAIRY && first.step.party?.members.map((m) => m.name).join("+") === rs.parties.find((p) => p.includes("First"))!.join("+");
  cases.push(["5. B: a party of workers alone — its first member's decision is its raid step, the other's none; First's the raid with its party", ok,
    `${lead}: [${r?.step.reason?.rule}] ${r?.step.key} members ${r?.step.party?.members.map((m) => m.name).join("+")} | ${workers?.[1]}: [${other?.step.reason?.rule}] ${other?.step.key} | First: [${first.step.reason?.rule}] ${first.step.key} members ${first.step.party?.members.map((m) => m.name).join("+")}`]);
}
let bad = 0;
for (const [why, ok, got] of cases) { if (!ok) bad++; console.log(`${ok ? "ok  " : "FAIL"} ${why}\n     ${got}`); }
console.log(bad ? `check-raid-parties: ${bad} of ${cases.length} cases failed` : `check-raid-parties: ${cases.length} of ${cases.length} cases ok`);
process.exit(bad ? 1 : 0);
