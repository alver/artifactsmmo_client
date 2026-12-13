// Task 106b (A): the bosses a party of the two 50s (First, Fifth) and one worker (Second, Third, Fourth) may farm — each trio
// solved by party.ts partyPlan as the party's step solves it (kit "held": the bank's and the bags' potions placed and priced at
// their chain, potSec; a loss at its cost), three ways:
//   held — in what the bank and the heroes hold (each member's pool, poolBank; no piece to make);
//   kit  — in the best kit the crafts make today: stage 5's `pieces` (the level-40 kit) with its `crafts` at the copy's levels (no
//          market), each member at its own level — with the `pieces` list off (every recipe of those levels) the solver dresses the
//          50s in level-45 pieces of the elites' and the Sea Marauder's drops (56–113 h a piece by gear.ts makeHours): --every;
//   45   — the same kit with the worker at combat 45 (reach.ts chAt).
// A row: the rolled win rate (✓ at the floor, bis.ts MIN_WIN unless the config sets it), a won fight's turns, the seconds a win
// (party.ts partyCycle: the fight and the slowest member's healing on its food, over p) and the priced seconds (PartyPlan.sec:
// the potions at their chain, a loss at its cost), the potions a win (each member's `use`), the food a win (the party's HP a win,
// PartyPlan.hpPerWin, in Cooked Salmon of 400 HP), each member's XP a win (xp.ts fightXp at the party's average level rounded down,
// its set's wisdom; a 50 gains none), the worker's XP an hour there, the drops an hour (each member rolls its own drops, as the
// journal's party records show — 2 priestess orbs on First and Fourth in 9 wins; 1 in the catalog's rate a roll, prospecting not
// counted), the way in from (0, 0) (reach.ts wayBack: the walk, its fares and keys, a member) and the pieces the kit lacks.
// Writes the markdown to stdout and the numbers to --json. Makes no request.
//   node --import tsx docs/strategy/106b/fights.mts [--world <file>] [--json <out>] [--boss a,b]
import { readFileSync, writeFileSync } from "node:fs";
(globalThis as { localStorage?: unknown }).localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 };
(globalThis as { fetch: unknown }).fetch = () => Promise.reject(new Error("no request"));
const { setDataReader } = await import("../../../src/catalog/load");
const { loadCatalog, item, monster: monsterOf } = await import("../../../src/catalog");
const { loadAtlas } = await import("../../../src/catalog/atlas");
const { DEFAULTS } = await import("../../../src/plan/planner/config");
const { partyPlan, partyCycle, potSec } = await import("../../../src/plan/planner/party");
const { wayBack } = await import("../../../src/plan/planner/reach");
const { fightXp, wisdomOf } = await import("../../../src/plan/xp");
const { poolBank } = await import("../../../src/plan/planner/stock");
const { ownedQtyOf } = await import("../../../src/plan/jobgear");
const { makeHours } = await import("../../../src/plan/planner/gear");
import type { PartyPlan } from "../../../src/plan/planner/party";
import type { World } from "../../../src/plan/planner/types";
import type { Character } from "../../../src/types/api";
setDataReader(async (n) => JSON.parse(readFileSync(`public/data/${n}.json`, "utf8")));
await loadCatalog(); await loadAtlas();

const arg = (k: string): string | undefined => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const FILE = arg("--world") ?? "D:/Temp/ammo-106b/world-live.json";
const raw = (JSON.parse(readFileSync(FILE, "utf8")) as { world: World }).world;
const world: World = { ...raw, current: {}, config: { ...DEFAULTS, ...raw.config, on: { ...DEFAULTS.on, ...raw.config.on } } as World["config"] };
const ch = (w: World, n: string): Character => w.characters.find((c) => c.name === n)!;
const top = (lane: string): number => Math.max(...world.characters.map((c) => (c as unknown as Record<string, number>)[`${lane}_level`] ?? 0));
const CRAFTS = { weaponcrafting: top("weaponcrafting"), gearcrafting: top("gearcrafting"), jewelrycrafting: top("jewelrycrafting") };
// the crafts' kit: stage 5 with the crafts at today's levels (its `pieces` list kept, unless --every), no market
const EVERY = process.argv.includes("--every");
const kitWorld: World = { ...world, market: undefined, stages: world.stages!.map((s) => (s.name.startsWith("5") ? { ...s, crafts: CRAFTS, ...(EVERY ? { pieces: undefined } : {}) } : s)) };
const BOSSES = (arg("--boss") ?? "lich,goblin_priestess,rosenblood,duskworm,sandwhisper_empress").split(",");
const PAIR = ["First", "Fifth"], THIRDS = ["Second", "Third", "Fourth"];
const FLOOR = (world.config.risk as { minWin?: number })?.minWin ?? 0.75;
const SALMON = (item("cooked_salmon")?.effects ?? []).find((e) => e.code === "heal")!.value;
const k = (x: number): string => (!Number.isFinite(x) ? "∞" : x >= 10_000 ? `${(x / 1000).toFixed(1)}k` : String(Math.round(x)));
const PINNED = new Set(["novice_guide", "lost_world_map"]);

type Row = { boss: string; third: string; how: string; thirdLevel: number; p: number; admitted: boolean; turns: number; cycle: number; sec?: number; potions: Record<string, number>; food: number; xp: Record<string, number>; thirdXpH: number; wins: number; drops: Record<string, number>; missing: string[]; makeH: number; sets: string[] };
const rows: Row[] = [];

function row(w: World, boss: string, third: string, how: string, plan: PartyPlan | undefined): Row | undefined {
  if (!plan) return undefined;
  const m = monsterOf(boss)!;
  const avg = Math.floor(plan.members.reduce((s, x) => s + x.level, 0) / plan.members.length);
  const cycle = plan.p > 0 ? partyCycle(w, plan) : Infinity;
  const xp = Object.fromEntries(plan.members.map((x) => [x.name, x.level >= 50 ? 0 : fightXp(m.level, m.hp, m.type, avg, wisdomOf(x.codes))]));
  const potions: Record<string, number> = {};
  for (const x of plan.members) for (const [c, q] of Object.entries(x.use)) if (q > 0) potions[c] = (potions[c] ?? 0) + q;
  const wins = plan.p > 0 ? 3600 / cycle : 0;
  const drops = Object.fromEntries((m.drops ?? []).map((d) => [d.code, (wins * plan.members.length) / d.rate]));
  // the pieces the set wears that the members' pools do not hold (the copies the members before took counted)
  const missing: string[] = [], all = new Map<string, number>(), took = new Map<string, number>();
  for (const x of plan.members) {
    const c = ch(w, x.name), stock = ownedQtyOf(c, poolBank(w, c.name));
    for (const code of x.codes) {
      if (PINNED.has(code) || ["utility", "rune"].includes(item(code)?.type ?? "")) continue;
      const have = (stock.get(code) ?? 0) - (took.get(code) ?? 0);
      took.set(code, (took.get(code) ?? 0) + 1);
      if (have <= 0) { all.set(code, (all.get(code) ?? 0) + 1); missing.push(`${x.name}: ${code}`); }
    }
  }
  const makeH = all.size ? makeHours(all, ch(w, plan.members[0].name), w).G : 0;
  const thirdM = plan.members.find((x) => x.name === third)!;
  return { boss, third, how, thirdLevel: thirdM.level, p: plan.p, admitted: plan.p >= FLOOR, turns: plan.turns, cycle, sec: plan.sec, potions, food: plan.p > 0 ? plan.hpPerWin / SALMON : Infinity, xp, thirdXpH: xp[third] * wins, wins, drops, missing, makeH, sets: plan.members.map((x) => `${x.name} ${x.level} ${x.as}${x.threat ? ` threat ${x.threat}` : ""} ${Math.round(x.maxHp)} HP, loses ${Math.round(x.lost)}${x.fell > 0.005 ? `, falls in ${Math.round(x.fell * 100)}%` : ""}: ${x.codes.filter((c) => !PINNED.has(c)).join(" ")}`) };
}

const say = (s = ""): void => console.log(s);
const t0 = Date.now();
say(`# 106b A — the bosses a trio of the two 50s and a worker may farm`);
say("");
say(`Written by \`docs/strategy/106b/fights.mts\` from the World of the copy of \`.ammo/storage.db\` (+ \`-wal\`) taken ${new Date(world.now).toISOString().slice(0, 16)}Z (\`docs/strategy/106b/mkworld.mts\`; stage.json as it stands). The floor ${Math.round(FLOOR * 100)}%. ${[...PAIR, ...THIRDS].map((n) => `${n} ${ch(world, n).level}`).join(", ")}. The crafts' kit at weaponcrafting ${CRAFTS.weaponcrafting}, gearcrafting ${CRAFTS.gearcrafting}, jewelrycrafting ${CRAFTS.jewelrycrafting}.`);
say("");
say("How each column was made: `party.ts partyPlan(world, [First, Fifth, third], boss, levels, \"held\")` — **held**: no levels (each member's pool: what it wears, carries and the bank holds); **kit**: every member at its own level on a World whose stage 5 has the crafts at today's levels" + (EVERY ? " and no `pieces` list (every recipe of those levels a candidate)" : " (its `pieces`: the level-40 kit)") + ", no market; **45**: the same with the worker at 45 (`reach.ts chAt`). p rolled `WIN_N` (400) times; s a win = `partyCycle` (the fight, 2 s a turn, and the slowest member's healing on its food, over p); priced = `PartyPlan.sec` (`kitSec`: the potions at their brewing chain, a loss at its cost); food = `hpPerWin` in Cooked Salmon (400 HP); XP a win = `xp.ts fightXp` at the party's average level rounded down with the set's wisdom (a 50 gains none); wins an hour = 3600 ÷ s a win; drops an hour = wins × 3 members ÷ the catalog's rate (each member rolls its own: the journal's 9 priestess wins gave First and Fourth an orb each; prospecting not counted).");
say("");
say("**A party's size** (docs.artifactsmmo.com `concepts/stats_and_fights`, read 12-13): \"You can fight with up to 2 other of your own characters against boss and raid_boss monsters (up to 3 characters total)\"; the fight's `participants` at most 2 — four or five may not fight. XP by the party's average level rounded down, each member's own wisdom on top; XP, gold and drops each member's own (\"Items dropped for this character\"). Rosenblood's house (−1, 13, interior) opens on clean_the_lab (done 12-09) from (0, 13) for a member that holds a Cultist Cloak (`has_item`): the fleet holds three (First wears one and carries one, Second wears one). The duskworm is the event Out Of The Ground on the island (60 min), the empress the island's Empress House.");
say("");
say("The rows \"First + a + b\": one 50 and two workers (held), the XP of both workers.");
say("");
say("| boss | third | how | p | turns | s a win (priced) | potions a win | salmon a win | the third's XP a win · an hour | drops an hour | the kit lacks |");
say("|---|---|---|---|---|---|---|---|---|---|---|");
const ways: string[] = [];
for (const b of BOSSES) {
  const pair = row(world, b, "Fifth", "held", partyPlan(world, PAIR, b, {}, "held"));
  if (pair) say(`| ${b} | (the pair) | held | ${Math.round(pair.p * 100)}%${pair.admitted ? " ✓" : ""} | ${pair.p > 0 ? Math.round(pair.turns) : "—"} | ${pair.p > 0 ? `${k(pair.cycle)} (${k(pair.sec ?? NaN)})` : "—"} | ${Object.entries(pair.potions).map(([c, q]) => `${q.toFixed(1)} ${c}`).join(", ") || "none"} | ${pair.p > 0 ? pair.food.toFixed(1) : "—"} | — | — | — |`);
  for (const third of THIRDS) {
    const names = [...PAIR, third];
    const own = Object.fromEntries(names.map((n) => [n, ch(world, n).level]));
    for (const [how, w, plan] of [
      ["held", world, partyPlan(world, names, b, {}, "held")],
      ["kit", kitWorld, partyPlan(kitWorld, names, b, own, "held")],
      ["45", kitWorld, partyPlan(kitWorld, names, b, { ...own, [third]: Math.max(45, own[third]) }, "held")],
    ] as [string, World, PartyPlan | undefined][]) {
      const r = row(w, b, third, how, plan);
      if (!r) continue;
      rows.push(r);
      const pots = Object.entries(r.potions).map(([c, q]) => `${q.toFixed(1)} ${c.replace(/_potion$/, "")}`).join(", ") || "none";
      const drops = Object.entries(r.drops).map(([c, q]) => `${c} ${q.toFixed(2)}`).join(", ");
      say(`| ${b} | ${third} ${r.thirdLevel} | ${how} | ${Math.round(r.p * 100)}%${r.admitted ? " ✓" : ""} | ${r.p > 0 ? Math.round(r.turns) : "—"} | ${r.p > 0 ? `${k(r.cycle)} (${k(r.sec ?? NaN)})` : "—"} | ${r.p > 0 ? pots : "—"} | ${r.p > 0 ? r.food.toFixed(1) : "—"} | ${r.p > 0 ? `${k(r.xp[third])} · ${k(r.thirdXpH)}` : "—"} | ${r.p > 0 ? drops : "—"} | ${r.missing.length ? `${r.missing.join(", ")} (${r.makeH.toFixed(1)} h)` : "nothing"} |`);
    }
  }
  for (const lead of PAIR) for (let i = 0; i < THIRDS.length; i++) for (let j = i + 1; j < THIRDS.length; j++) {
    const names = [lead, THIRDS[i], THIRDS[j]];
    const r = row(world, b, THIRDS[i], "held", partyPlan(world, names, b, {}, "held"));
    if (!r) continue;
    rows.push({ ...r, how: `held: ${names.join("+")}` });
    const pots = Object.entries(r.potions).map(([c, q]) => `${q.toFixed(1)} ${c.replace(/_potion$/, "")}`).join(", ") || "none";
    say(`| ${b} | ${names.join(" + ")} | held | ${Math.round(r.p * 100)}%${r.admitted ? " ✓" : ""} | ${r.p > 0 ? Math.round(r.turns) : "—"} | ${r.p > 0 ? `${k(r.cycle)} (${k(r.sec ?? NaN)})` : "—"} | ${r.p > 0 ? pots : "—"} | ${r.p > 0 ? r.food.toFixed(1) : "—"} | ${r.p > 0 ? `${THIRDS[i]} ${k(r.xp[THIRDS[i]])}, ${THIRDS[j]} ${k(r.xp[THIRDS[j]])} · ${k(r.thirdXpH)}, ${k(r.xp[THIRDS[j]] * r.wins)}` : "—"} | ${r.p > 0 ? Object.entries(r.drops).map(([c, q]) => `${c} ${q.toFixed(2)}`).join(", ") : "—"} | — |`);
  }
  const wb = [...PAIR, ...THIRDS].map((n) => { const x = wayBack(world, n, b); return x ? `${n} ${Math.round(x.sec)} s${x.gold ? ` ${x.gold} gold` : ""}${Object.keys(x.keys).length ? ` ${Object.entries(x.keys).map(([c, q]) => `${q} ${c}`).join(" ")}` : ""}` : `${n} no way`; });
  ways.push(`- **${b}** (level ${monsterOf(b)!.level}, ${monsterOf(b)!.hp} HP): ${wb.join("; ")}`);
}
// Rosenblood by potion: each trio held with the bank's potions all, none, or one kind alone (the others' stock taken out)
if (BOSSES.includes("rosenblood")) {
  const util = (c: string): boolean => item(c)?.type === "utility";
  const KINDS = ["health_boost_potion", "greater_health_potion", "health_splash_potion", "fire_res_potion", "small_health_potion"];
  say("");
  say("**Rosenblood by potion** (`partyPlan(…, \"held\")` on the bank with all its potions, none, or one kind alone; p · s a win · that potion a win):");
  say("");
  say(`| third | all | none | ${KINDS.map((c) => c.replace(/_potion$/, "")).join(" | ")} |`);
  say(`|---|---|---|${KINDS.map(() => "---").join("|")}|`);
  for (const third of THIRDS) {
    const cells: string[] = [];
    for (const keep of [(): boolean => true, (): boolean => false, ...KINDS.map((k) => (c: string): boolean => c === k)]) {
      const w: World = { ...world, bank: world.bank.filter((b) => !util(b.code) || keep(b.code)) };
      const plan = partyPlan(w, [...PAIR, third], "rosenblood", {}, "held");
      const used = plan ? plan.members.reduce((t, x) => t + Object.values(x.use).reduce((a, q) => a + q, 0), 0) : 0;
      cells.push(!plan || !plan.p ? "0%" : `${Math.round(plan.p * 100)}%${plan.p >= FLOOR ? " ✓" : ""} · ${k(partyCycle(w, plan))} s · ${used.toFixed(1)}`);
    }
    say(`| ${third} ${ch(world, third).level} | ${cells.join(" | ")} |`);
  }
  say("");
  say(`A potion's chain (\`party.ts potSec\`, the field to the brew, one potion): ${KINDS.map((c) => `${c.replace(/_potion$/, "")} ${Math.round(potSec(world, c))} s`).join(", ")}; the bank holds ${KINDS.map((c) => `${world.bank.find((b) => b.code === c)?.quantity ?? 0} ${c.replace(/_potion$/, "")}`).join(", ")}.`);
}
say("");
say("**The way in from (0, 0)** (`reach.ts wayBack`, each member: the walk's seconds, its fares and keys; \"no way\": no route its plan may open):");
for (const l of ways) say(l);
say("");
say("**The sets** (each row's members, as the solver dressed them):");
for (const r of rows) say(`- ${r.boss}, ${r.third} ${r.how}: ${r.sets.join(" · ")}`);
say("");
say(`(${Math.round((Date.now() - t0) / 1000)} s)`);
if (arg("--json")) writeFileSync(arg("--json")!, JSON.stringify({ t: new Date(world.now).toISOString(), floor: FLOOR, crafts: CRAFTS, rows }, (_, v) => (v === Infinity ? null : v), 1));
