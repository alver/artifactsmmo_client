// Task 133 (B, C): the Empress's farm — on the live copy of 12-26 16:00 UTC (scripts/fixtures/copy-2026-12-26-1600.json: First, Second,
// Fourth and Fifth 50, Third 45; the Empress killed at 07:05 (sands_of_power done); the thirds Second and Fourth; 2 Healing Aura Runes,
// worn by First and Second; nobody running; but in case 1 the raids and magic_power (its fennecs go first) off the list), secrets_in_the_sand and sandwhispers_hidden_treasure listed and `party.farm`
// allowing her no Lava Fish potion (the stage's list less the Enhanced Health Splash), her sets searched as the runtime does
// (party.ts farmSearch to the end) and kept in the World (World.farmSets):
//   1. on the bank as it stands, the raids listed: the search keeps sets (the line's potions laid in) but no farm plays — the raids'
//      windows hold the Health Splash and the Fire Res — and the farm's potions are asked;
//   2. a third aura rune banked and the farm's potions laid in: the search keeps First + Fifth + Second among others; a capped fighter's
//      step is the farm (rule `farm`) with a kept party (farmPlan's order), at the floor, its fight item the farm's, every take inside the line;
//   3. its take is a stay's: a member's potions past their slot's stack (the bag carries them), its kills past a stack's, each bag holding
//      its take beside the drops;
//   4. one round trip a stay: from home each member's toll the boat (2,000) and a key; the trio at the island's bank (between stays) the
//      key alone — and its thirds stay the farm's (not "behind a fare");
//   5. the line absent: the farm drinks none of the island's `alone` potions (as before 133);
//   6. C: 300 coins banked — Fourth buys the bag at the trader ([withdraw 230 coins, buy]; from home the boat's fare withdrawn first); 240
//      coins and no key banked: the farm's next two stays' keys are kept (30 coins), no bag; 300 coins and a listed Greater Healing Rune
//      (100 coins at the trader) none holds: no bag;
//   7. the forward model: a farm step's drops roll a member (codex pages: 3 × kills ÷ 50);
//   8. no key banked and 50 coins, the farm's trio at the island's bank: no farm (its door shut) and a third buys its keys at the trader;
//   9. the same at home: a third's key step sails to the trader — its fare withdrawn first ([withdraw gold, withdraw coins, buy]).
// On f0ee498 (132's top): 2–9 fail (no search, no line, a stack's take, the boat each chunk, no buy on the island, a roll a win).
//   npm run check -- check-empress-farm
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { item, loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { farmPotions, farmSearch } from "../src/plan/planner/party";
import { rank } from "../src/plan/planner/decide";
import { advance } from "../src/plan/planner/forward";
import { itemsOf } from "../src/plan/planner/compile";
import { minWinOf } from "../src/plan/planner/reach";
import type { Step, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const BOSS = "sandwhisper_empress";
const fx = (JSON.parse(await readFile("scripts/fixtures/copy-2026-12-26-1600.json", "utf8")) as { world: World }).world;
const LINE = ["health_splash_potion", "air_boost_potion", "earth_boost_potion", "fire_boost_potion", "water_boost_potion", "greater_health_potion", "health_boost_potion", "air_res_potion", "fire_res_potion"];
// coin_collector left off: listed, the Sea Marauder's spawns are its coins' source too (1 in 30) and their belt's kill goes first
const ADD = ["secrets_in_the_sand", "sandwhispers_hidden_treasure"];
const ALONE = ["greater_health_potion", "health_boost_potion", "air_res_potion", "fire_res_potion", "earth_res_potion", "enhanced_health_potion", "minor_health_potion"];
type Opts = { line?: boolean; bank?: Record<string, number>; isle?: string[]; raids?: boolean };
function worldOf(o: Opts = {}): World {
  const bank = new Map(fx.bank.map((b) => [b.code, b.quantity]));
  bank.set("gold_axe", 1); // task 135 (B): Fourth's Gold Axe (an event's extra gatherer's) made — this check is not the tool rule's
  for (const [c, q] of Object.entries(o.bank ?? {})) bank.set(c, (bank.get(c) ?? 0) + q);
  const characters = fx.characters.map((c) => (o.isle?.includes(c.name) ? { ...c, x: -2, y: 19, layer: "overworld", gold: Math.max(c.gold, 1000) } as typeof c : c));
  return { ...fx, characters, bank: [...bank].map(([code, quantity]) => ({ code, quantity })), current: {}, away: undefined, inside: undefined, farmSets: undefined,
    config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"],
    stages: fx.stages!.map((s) => (s.achievements ? { ...s, achievements: [...s.achievements.filter((a) => o.raids || a !== "magic_power"), ...ADD], party: { ...s.party, ...(o.raids ? {} : { raids: [] }), ...(o.line === false ? {} : { farm: { [BOSS]: LINE } }) } } : s)) };
}
/** The sets as the runtime settles and keeps them (state/planner.ts farmSearchCheck): the search until nothing is pending, the World with them. */
const settled = (w: World): World => {
  let a = farmSearch({ ...w }, BOSS);
  for (let i = 0; i < 300 && a.pending; i++) a = farmSearch({ ...w }, BOSS);
  return { ...w, farmSets: a.sets.length ? { [BOSS]: a.sets } : undefined };
};
const LAID = { healing_aura_rune: 1, health_splash_potion: 800, fire_res_potion: 300, air_res_potion: 300, air_boost_potion: 100, water_boost_potion: 100, greater_health_potion: 300 };
const cases: [string, boolean, string][] = [];
const potsOf = (wd: Record<string, number>): [string, number][] => Object.entries(wd).filter(([c]) => item(c)?.type === "utility");
const sayStep = (s?: Step): string => (s ? `[${s.reason?.rule}] ${s.key} ×${s.units}${s.party ? ` (${s.party.members.map((m) => `${m.name}: ${JSON.stringify(m.withdraw)}`).join("; ")})` : ""}` : "none");

// 2–4, 7: a third aura rune and the potions laid in
const w2 = settled(worldOf({ bank: LAID }));
/** The farm's step: the decision of the capped fighter its party leads with (farmPlan's first passing party: a capped fighter and two
 *  thirds first, so a capped fighter left out takes its own work). */
const farmStep = (w: World): Step => ["First", "Fifth"].map((n) => rank(n, w).step).find((s) => s.reason?.rule === "farm") ?? rank("First", w).step;
const s2 = farmStep(w2), lead = s2.character;
// 1. as it stands
{
  const w = settled(worldOf({ raids: true })), steps = ["First", "Fifth", "Second", "Fourth", "Third"].map((n) => rank(n, w).step);
  const asks = farmPotions(w).map((k) => `${k.code} ${k.want}`);
  const lw = settled(worldOf({ raids: true, bank: { health_splash_potion: 800, fire_res_potion: 300, air_res_potion: 300, air_boost_potion: 100, water_boost_potion: 100, greater_health_potion: 300 } })), ls = farmStep(lw);
  const ok = !!w.farmSets?.[BOSS]?.length && !steps.some((x) => x.reason?.rule === "farm") && asks.length > 0;
  cases.push(["1. the bank as it stands, the raids listed: the search keeps sets (its line's potions laid in) but no farm plays (the raids' windows hold the Health Splash and Fire Res); its potions are asked", ok,
    `kept: ${JSON.stringify(w.farmSets?.[BOSS]?.map((x) => x.members.join("+")) ?? [])}; steps ${steps.map((x) => `${x.character} [${x.reason?.rule}]`).join(", ")}; asks ${asks.join(", ")} | the potions brewed, two aura runes: ${ls.character} ${sayStep(ls)} p ${ls.party?.p.toFixed(3)}`]);
}
{
  const kept = w2.farmSets?.[BOSS]?.map((x) => x.members.join("+")) ?? [];
  const fight = itemsOf(s2, w2.characters.find((c) => c.name === lead)!).find((it) => it.kind === "fight") as { party?: { farm?: true } } | undefined;
  const inLine = !!s2.party && s2.party.members.every((m) => potsOf(m.withdraw).every(([c]) => LINE.includes(c)));
  const ok = kept.includes("First+Fifth+Second") && s2.reason?.rule === "farm" && s2.party?.boss === BOSS && kept.includes(s2.party.members.map((m) => m.name).join("+")) && s2.party.p >= minWinOf(w2) && !!fight?.party?.farm && inLine;
  cases.push(["2. a third aura rune, the potions laid in: the search keeps First + Fifth + Second among others; a capped fighter's step the farm with a kept party (farmPlan's order), at the floor, every take inside the line", ok,
    `kept ${kept.join(" | ")} | ${lead}: ${sayStep(s2)} p ${s2.party?.p.toFixed(3)}`]);
}
{
  const ms = s2.party?.members ?? [], kills = s2.units;
  const past = ms.flatMap((m) => potsOf(m.withdraw).filter(([, q]) => q > 100).map(([c, q]) => `${m.name} ${q} ${c}`));
  const bags = ms.map((m) => { const ch = w2.characters.find((x) => x.name === m.name)!, items = Object.entries(m.withdraw).filter(([code]) => code !== "gold").reduce((t, [code, q]) => t + (item(code)?.type === "utility" ? Math.max(0, q - 100) : q), 0); return { name: m.name, items: items + Math.ceil(kills * 0.34), bag: ch.inventory_max_items }; });
  const stackKills = Math.min(...ms.flatMap((m) => potsOf(m.withdraw).map(([, q]) => (q > 100 ? Math.floor(100 / (q / kills)) : Infinity))));
  const ok = past.length > 0 && kills > stackKills && bags.every((b) => b.items <= b.bag);
  cases.push(["3. a stay's take: potions past their slot's stack in the bag, kills past a stack's, each bag holds its take beside the drops", ok,
    `${kills} kills (a stack's ${stackKills}); past a stack: ${past.join(", ") || "none"}; bags ${bags.map((b) => `${b.name} ${b.items}/${b.bag}`).join(", ")}`]);
}
{
  const home = (s2.party?.members ?? []).map((m) => `${m.name} ${m.toll?.gold ?? 0} gold ${JSON.stringify(m.toll?.keys ?? {})}`);
  const wi = settled(worldOf({ bank: LAID, isle: (s2.party?.members ?? []).map((m) => m.name) })), si = farmStep(wi);
  const isle = (si.party?.members ?? []).map((m) => `${m.name} ${m.toll?.gold ?? 0} gold ${JSON.stringify(m.toll?.keys ?? {})}`);
  const ok = (s2.party?.members ?? []).every((m) => m.toll?.gold === 2000 && m.toll.keys.sandwhisper_key === 1)
    && si.reason?.rule === "farm" && si.party?.members.length === 3 && si.party.members.every((m) => !(m.toll?.gold ?? 0) && m.toll?.keys.sandwhisper_key === 1);
  cases.push(["4. one round trip a stay: from home the boat and a key each; at the island's bank (between stays) the key alone, the thirds the farm's", ok,
    `home: ${home.join(", ")} | the island: ${sayStep(si)} — ${isle.join(", ")}`]);
}
// 5. the line absent
{
  const w = settled(worldOf({ bank: LAID, line: false })), s = farmStep(w);
  const alone = (s.party?.members ?? []).flatMap((m) => potsOf(m.withdraw).filter(([c]) => ALONE.includes(c)).map(([c]) => `${m.name} ${c}`));
  cases.push(["5. the line absent: the farm drinks none of the island's `alone` potions (as before)", !alone.length, `${s.character}: ${sayStep(s)}`]);
}
// 6. C: the bag
{
  const coins = { sandwhisper_coin: 300 - (fx.bank.find((b) => b.code === "sandwhisper_coin")?.quantity ?? 0) };
  const wi = worldOf({ bank: coins, isle: ["Fourth"] }), si = rank("Fourth", wi).step, wh = worldOf({ bank: coins }), sh = rank("Fourth", wh).step;
  const say = (st: Step, w: World): string[] => itemsOf(st, w.characters.find((c) => c.name === st.character)!).map((it) => `${it.kind}${"code" in it ? ` ${it.code}` : ""}${"quantity" in it ? ` ${it.quantity}` : ""}${"npc" in it && it.npc ? ` at ${it.npc}` : ""}`);
  const items = say(si, wi), home = say(sh, wh);
  // 240 coins and no key: the farm's next two stays' keys (2 × 3 at 5 coins) stay, 210 is short of the bag
  // 300 coins and the trader's Greater Healing Rune (100) a listed piece none holds: 200 is short of the bag
  const wp0 = worldOf({ bank: coins, isle: ["Fourth"] }), wp = { ...wp0, stages: wp0.stages!.map((st) => (st.achievements ? { ...st, pieces: [...(st.pieces ?? []), "greater_healing_rune"] } : st)) }, sp = rank("Fourth", wp).step;
  const wk = settled(worldOf({ bank: { ...LAID, sandwhisper_coin: 240 - (fx.bank.find((b) => b.code === "sandwhisper_coin")?.quantity ?? 0), sandwhisper_key: -(fx.bank.find((b) => b.code === "sandwhisper_key")?.quantity ?? 0) }, isle: ["Fourth"] })), sk = rank("Fourth", wk).step;
  const ok = si.target === "ach:sandwhispers_hidden_treasure:0" && items.join(", ") === "withdraw sandwhisper_coin 230, buy sandwhisper_bag 1 at sandwhisper_trader"
    && sh.target === "ach:sandwhispers_hidden_treasure:0" && home.join(", ") === "withdraw gold 2000, withdraw sandwhisper_coin 230, buy sandwhisper_bag 1 at sandwhisper_trader" && sk.target !== "ach:sandwhispers_hidden_treasure:0" && sp.target !== "ach:sandwhispers_hidden_treasure:0";
  cases.push(["6. C: 300 coins — Fourth buys the bag at the island's trader (from home its fare withdrawn first); 240 coins and no key, or a listed trader's rune none holds — their coins kept, no bag", ok, `the island: ${sayStep(si)} [${items.join(", ")}] | home: ${sayStep(sh)} [${home.join(", ")}] | 240, no key: ${sayStep(sk)} | a listed rune: ${sayStep(sp)}`]);
}
// 7. the forward model: a roll a member
{
  const pages = (w: World): number => w.achievements.find((a) => a.code === "secrets_in_the_sand")?.objectives[0].progress ?? 0;
  let w = w2;
  if (s2.party) {
    w = advance(w, s2);
    for (const m of s2.party.members) if (m.name !== lead) w = advance(w, { ...s2, character: m.name, key: s2.key.replace(`@${lead}#`, `@${m.name}#`), wear: m.wear, withdraw: m.withdraw, toll: m.toll });
  }
  const got = pages(w) - pages(w2), want = (3 * s2.units) / 50;
  cases.push(["7. the forward model: a farm step's drops roll a member (codex pages 3 × kills ÷ 50)", s2.party != null && Math.abs(got - want) < 0.01, `${got.toFixed(2)} pages for ${s2.units} kills of three (want ${want.toFixed(2)})`]);
}
// 8. the farm's keys: none banked, 50 coins — the farm waits on them; a third at the island's bank buys them at the trader for coins
{
  const held = (c: string): number => fx.bank.find((b) => b.code === c)?.quantity ?? 0;
  const w = settled(worldOf({ bank: { ...LAID, sandwhisper_key: -held("sandwhisper_key"), sandwhisper_coin: 50 - held("sandwhisper_coin") }, isle: (s2.party?.members ?? []).map((m) => m.name) }));
  const steps = ["First", "Fifth", "Second", "Fourth"].map((n) => rank(n, w).step);
  const buy = steps.find((s) => s.work.kind === "buy" && s.work.code === "sandwhisper_key");
  const waits = steps.filter((s) => /Sandwhisper Key an entry, 0 held/.test(s.why)).map((s) => s.character);
  const items = buy ? itemsOf(buy, w.characters.find((c) => c.name === buy.character)!).map((it) => `${it.kind}${"code" in it ? ` ${it.code}` : ""}${"quantity" in it ? ` ${it.quantity}` : ""}${"npc" in it && it.npc ? ` at ${it.npc}` : ""}`) : [];
  const ok = !!buy && buy.reason?.rule === "farm-kit" && items.some((x) => x.startsWith("buy sandwhisper_key") && x.endsWith("at sandwhisper_trader")) && !steps.some((x) => x.reason?.rule === "farm");
  cases.push(["8. the farm's keys: none banked, 50 coins — no farm (its door shut), a third at the island's bank buys them at the trader (rule `farm-kit`)", ok,
    `${steps.map((x) => `${x.character}: [${x.reason?.rule}] ${x.key}`).join(" | ")}; the buy: [${items.join(", ")}]; waiting: ${waits.join(", ") || "none"}`]);
}
// 9. the same at home: the key step carries the boat's fare
{
  const held = (c: string): number => fx.bank.find((b) => b.code === c)?.quantity ?? 0;
  const w = settled(worldOf({ bank: { ...LAID, sandwhisper_key: -held("sandwhisper_key"), sandwhisper_coin: 50 - held("sandwhisper_coin") } }));
  const steps = ["Second", "Fourth"].map((n) => rank(n, w).step), buy = steps.find((s) => s.work.kind === "buy" && s.work.code === "sandwhisper_key");
  const items = buy ? itemsOf(buy, w.characters.find((c) => c.name === buy.character)!).map((it) => `${it.kind}${"code" in it ? ` ${it.code}` : ""}${"quantity" in it ? ` ${it.quantity}` : ""}`) : [];
  const ok = !!buy && items[0] === "withdraw gold 2000" && items[1]?.startsWith("withdraw sandwhisper_coin") && items[2]?.startsWith("buy sandwhisper_key");
  cases.push(["9. at home: a third's key step sails to the trader, its fare withdrawn first", ok, `${steps.map((x) => `${x.character}: [${x.reason?.rule}] ${x.key}`).join(" | ")}; the buy: [${items.join(", ")}]`]);
}
let bad = 0;
for (const [why, ok, got] of cases) { if (!ok) bad++; console.log(`${ok ? "ok  " : "FAIL"} ${why}\n     ${got}`); }
console.log(bad ? `check-empress-farm: ${bad} of ${cases.length} cases failed` : `check-empress-farm: ${cases.length} of ${cases.length} cases ok`);
process.exit(bad ? 1 : 0);
