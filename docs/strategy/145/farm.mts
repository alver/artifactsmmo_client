// Task 145 (B): the Empress's farm by its own path — farmSearch to its end, each kept party rated as keptFarm rates it (its sets on the
// farm's bank, WIN_N rolls seeded by the fight), then partyChoice for the capped fighters with the kept sets in World.farmSets.
// The World: logs/world/2026-12-31.json (00:00 UTC) from the live folder, five Altar Totems banked, the stage in force plus the
// Empress's lines (achievements + secrets_in_the_sand, sandwhispers_hidden_treasure; party.farm; party.runes.healing_aura_rune),
// no raid's window kept (142's E.4), nobody running (the farm may pull anyone), no spawn; every potion of the line laid in (10,000)
// unless `asis`. Read only: nothing written.
// From the copy's root: node --import tsx docs/strategy/145/farm.mts <variant>[,<variant>…] [--runes 2|3] [--json <file>]
//   variants: line, gh, champagne, asis, cur (the World's running steps kept), piece:<code>[:<n>], all-a (A's common pieces, 2 each)
import { readFileSync, appendFileSync } from "node:fs";
(globalThis as any).localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 };
(globalThis as any).fetch = () => Promise.reject(new Error("no request"));
const R = process.env.SRC ?? new URL("../../../src/", import.meta.url).href;
const { setDataReader } = await import(R + "catalog/load.ts");
const { loadCatalog, item, monster: monsterOf } = await import(R + "catalog/index.ts");
const { loadAtlas } = await import(R + "catalog/atlas.ts");
const { DEFAULTS } = await import(R + "plan/planner/config.ts");
const { stocksOf } = await import(R + "plan/planner/consumables.ts");
const { stageOf } = await import(R + "plan/planner/stage.ts");
const { applyGear, baseStats } = await import(R + "sim/stats.ts");
const { WIN_N, partyRate } = await import(R + "sim/monte.ts");
const party = await import(R + "plan/planner/party.ts");
const { available } = await import(R + "plan/planner/stock.ts");
setDataReader(async (name: string) => JSON.parse(readFileSync(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();
const WORLD = process.env.WORLD ?? "G:/alex/projects/artifactsmmo/logs/world/2026-12-31.json";
const fx = JSON.parse(readFileSync(WORLD, "utf8")).world;
const BOSS = "sandwhisper_empress", m = monsterOf(BOSS)!;
const LINE = ["health_splash_potion", "health_boost_potion", "fire_res_potion", "air_res_potion"];
// A's pieces worn by four accounts or more that we do not hold (docs/strategy/145/board.mjs)
const A_PIECES = ["greater_healing_rune", "adamantite_shield", "hell_reaper", "desert_wrap", "corrupted_skull", "malefic_crystal", "desert_whip", "topaz_book", "malefic_armor", "hell_legs_armor", "adamantite_platebody", "darkforged_plate", "mesh_legs_armor", "darkforged_boots", "emerald_book", "greater_topaz_amulet", "sand_snakeskin_armor", "air_shield", "mesh_armor", "sapphire_book", "lizard_boots"];
const argv = process.argv.slice(2), opt = (k: string, d: string): string => (argv.includes(k) ? argv[argv.indexOf(k) + 1] : d);
const runes = Number(opt("--runes", "3")), jsonOut = opt("--json", "");
const variants = (argv[0] && !argv[0].startsWith("--") ? argv[0] : "line").split(",");
interface V { name: string; line: string[]; add: Record<string, number>; layIn: boolean; current: boolean }
const vOf = (name: string): V => {
  const v: V = { name, line: [...LINE], add: {}, layIn: true, current: false };
  for (const part of name.split("+")) {
    if (part === "gh") v.line.push("greater_health_potion");
    else if (part === "champagne") { v.line.push("champagne"); v.add.champagne = 10_000; }
    else if (part === "asis") v.layIn = false;
    else if (part === "cur") v.current = true;
    else if (part === "all-a") for (const c of A_PIECES) v.add[c] = (v.add[c] ?? 0) + 2;
    else if (part.startsWith("piece:")) { const [, c, n] = part.split(":"); v.add[c] = (v.add[c] ?? 0) + Number(n ?? 1); }
  }
  return v;
};
function worldOf(v: V): any {
  const bank = new Map<string, number>(fx.bank.map((b: any) => [b.code, b.quantity]));
  const plus = (c: string, q: number): void => { bank.set(c, (bank.get(c) ?? 0) + q); };
  plus("altar_totem", 5); // a_favored_champion's five, banked at 00:12 (past the snapshot)
  if (runes === 3) plus("healing_aura_rune", 1);
  for (const [c, q] of Object.entries(v.add)) plus(c, q);
  if (v.layIn) for (const c of v.line) if (c !== "champagne") bank.set(c, Math.max(bank.get(c) ?? 0, 10_000));
  const config = { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } };
  const st = stageOf({ ...fx, config }), i = fx.stages.indexOf(st);
  const stages = fx.stages.map((s: any, j: number) => (j !== i ? s : {
    ...s, achievements: [...s.achievements, "secrets_in_the_sand", "sandwhispers_hidden_treasure"],
    party: { ...s.party, farm: { [BOSS]: v.line }, runes: { ...s.party.runes, healing_aura_rune: runes } } }));
  const w = { ...fx, config, stages, bank: [...bank].filter(([, q]) => q > 0).map(([code, quantity]) => ({ code, quantity })),
    current: v.current ? fx.current : {}, away: undefined, inside: undefined, raids: undefined, raidPlans: undefined, raidSplits: undefined, events: [], market: undefined, farmSets: undefined };
  return { ...w, stocks: stocksOf(w) };
}
const threatOf = (codes: string[]): number => codes.reduce((t, c) => t + (item(c)?.effects ?? []).reduce((s: number, e: any) => s + (e.code === "threat" ? e.value : 0), 0), 0);
/** farmBank's rule with the line: every utility off it out of the bank (no spawn's stock: no event). */
const farmBankOf = (w: any, line: string[]): any => ({ ...w, bank: w.bank.filter((b: any) => item(b.code)?.type !== "utility" || line.includes(b.code)) });
const short = (c: string): string => ({ health_splash_potion: "HS", health_boost_potion: "HB", fire_res_potion: "FR", air_res_potion: "AR", greater_health_potion: "GH", enhanced_health_splash_potion: "EHS", champagne: "Champagne" } as Record<string, string>)[c] ?? c.replace("_potion", "");
const SHOW = ["weapon", "shield", "helmet", "body_armor", "leg_armor", "boots", "ring1", "ring2", "amulet", "artifact1", "artifact2", "artifact3", "rune", "utility1", "utility2"];
function rate(w: any, v: V, fs: { members: string[]; slots: any[] }): any {
  const fw = farmBankOf(w, v.line), chs = fs.members.map((n) => fw.characters.find((c: any) => c.name === n));
  const pm = chs.map((c: any, i: number) => { const codes = Object.values(fs.slots[i]).filter((x): x is string => !!x); return { fighter: applyGear(baseStats(c), codes), threat: threatOf(codes) }; });
  const r = partyRate(pm, m, WIN_N);
  const plan = { boss: BOSS, p: r.p, turns: r.turns, members: chs.map((c: any, i: number) => ({ name: c.name, lost: r.lost[i], maxHp: pm[i].fighter.stats.hp, fell: r.fell[i], use: r.used[i], slots: fs.slots[i] })) };
  const cycle = r.p > 0 ? party.partyCycle(fw, plan) : Infinity;
  const pots = plan.members.map((x: any) => `${x.name} ${Object.entries(x.use).filter(([, q]) => (q as number) > 0).map(([c, q]) => `${((q as number) / r.p).toFixed(2)} ${short(c)}`).join(" + ") || "none"}`);
  const total: Record<string, number> = {};
  for (const x of plan.members) for (const [c, q] of Object.entries(x.use)) if ((q as number) > 0) total[c] = (total[c] ?? 0) + (q as number) / r.p;
  const pp = chs.map((c: any, i: number) => (Object.values(fs.slots[i]) as string[]).filter(Boolean).reduce((t, code) => t + (item(code)?.effects ?? []).reduce((s: number, e: any) => s + (e.code === "prospecting" ? e.value : 0), 0), baseStats(c).prospecting ?? 0));
  return { members: fs.members, p: r.p, turns: r.turns, cycle, pots, total, pp, sets: plan.members.map((x: any) => `${x.name}: ${SHOW.map((g) => x.slots[g] ?? "-").join(" ")}`) };
}
const t0 = Date.now();
for (const name of variants) {
  const v = vOf(name), w = worldOf(v), ts = Date.now();
  let a = party.farmSearch(w, BOSS), calls = 1;
  while (a.pending && calls < 20_000) { a = party.farmSearch(w, BOSS); calls++; }
  const searchSec = (Date.now() - ts) / 1000;
  const kept = a.sets.map((fs: any) => rate(w, v, fs));
  const wk = { ...w, farmSets: { [BOSS]: a.sets } };
  const choice = (n: string): string => {
    const pc = party.partyChoice(wk, n);
    if (!pc) return `${n}: none`;
    const pots = pc.plan.members.map((x: any) => `${x.name} ${Object.entries(x.use).filter(([, q]) => (q as number) > 0).map(([c, q]) => `${((q as number) / pc.plan.p).toFixed(2)} ${short(c)}`).join(" + ") || "none"}`).join(" · ");
    return `${n}: ${pc.boss} ${pc.plan.members.map((x: any) => x.name).join("+")} p ${(pc.plan.p * 100).toFixed(1)}% (${pc.plan.from ?? "the held plan"}) kills ${pc.kills} cycle ${Math.round(pc.cycle)} s; a win ${pots}${pc.waits ? ` — waits: ${pc.waits}` : ""}${pc.farm?.held ? ` — held: ${pc.farm.held}` : ""}`;
  };
  const held = party.partyPlan(farmBankOf(w, v.line), ["First", "Fifth", "Second"], BOSS, {}, "held");
  console.log(`\n### ${name}, ${runes} aura runes — farmSearch ${calls} calls, ${searchSec.toFixed(0)} s, ${a.sets.length} kept`);
  for (const k of kept) console.log(`- ${k.members.join(" + ")}: p ${(k.p * 100).toFixed(1)}%, ${k.turns.toFixed(0)} turns, ${Math.round(k.cycle)} s a win; a win ${k.pots.join(" · ")}; prospecting ${k.pp.join("/")}\n  ${k.sets.join("\n  ")}`);
  console.log(`- the held plan, First + Fifth + Second: ${held ? `p ${(held.p * 100).toFixed(1)}%` : "none"}`);
  console.log(`- partyChoice: ${choice("First")} | ${choice("Fifth")}`);
  if (process.env.WHY) for (const fs of a.sets) {
    // farmPlan's two ways for a try: its held plan admitted, else its kept sets worn from the members' own and the bank's pool
    const fw = farmBankOf(w, v.line), hp = party.partyPlan(fw, fs.members, BOSS, {}, "held");
    const short = fs.slots.flatMap((s: any, i: number) => Object.values(s).filter((c): c is string => !!c && item(c)?.type === "utility").map((c) => `${fs.members[i]} ${c} ${Math.floor(available(c, fw, fs.members[i]))}`));
    console.log(`  why ${fs.members.join("+")}: held plan ${hp ? `${(hp.p * 100).toFixed(1)}%${hp.admitted ? " admitted" : ""}` : "none"}; the kept set's potions in the pool: ${short.join(", ")}`);
  }
  if (jsonOut) appendFileSync(jsonOut, JSON.stringify({ variant: name, runes, kept: kept.map((k: any) => ({ ...k, cycle: Number.isFinite(k.cycle) ? k.cycle : null })), held: held ? held.p : null }) + "\n");
}
console.log(`\n(${((Date.now() - t0) / 1000).toFixed(0)} s; World ${WORLD}; src ${R})`);
