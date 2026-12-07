// Task 080: first the level, then the bill; the stock as large as its demand, and the spawn's — on check-emperor's World (the live
// World of 18:48 UTC on 12-02, scripts/fixtures/world-2026-12-02-1848.json, First and Fifth at combat 50: XP 0, max HP +5 a level,
// the Amulet of the Grand Master banked; Third's gearcrafting 36, Second's weaponcrafting 32), stage 5 in force without its_malefic
// (as the planning chat wrote it on 12-03), nothing running:
//   1. (B) the Bloodblade (weaponcrafting 40) listed and its level not standing — no candidate of a 50's for a listed piece whose
//      craft level does not stand (no coins, no kills: no leaf with such a parent), and the gate's gold is one (gearcrafting's);
//   2. (B) Second's weaponcrafting at 40 — the Bloodblade's bill is asked (a leaf of First's whose parent is gear:bloodblade);
//   3. (B) the Silent Night up at weaponcrafting 32 — its demand asks the Bloodblade's Bat Hearts and the spawn's stock for them
//      is the 50s': the drop is taken whatever the level (on this World neither 50 passes the bat's full solve, potions or not —
//      the brewed plan does —, so the members are not asked here);
//   4. (C) the Bloodblade 4 Bat Hearts short — the Echoless Bat's stock is the hearts' kills (48 at one in 12), not a spawn's hour
//      (at most the plan's: task 087's Minor Health stack buys 16.7 kills a fighter);
//      the emperor's, cult_destroyer's one kill (not the gearcrafting training's 180 Malefic Cloth, nor an hour);
//   5. (C) the hearts banked and cult_destroyer done — no stock;
//   6. (C) the stock banked and the pass before's list on the World — a stocked potion is in neither First's pool nor its plan at
//      another monster (every non-event monster from level 25: on 079's code the lost fights' sets fill their utility slots with
//      the antidotes), and in its spawn's monster's pool it is.
// node --import tsx scripts/check-level-first.mts
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { catalog, item, loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { rank } from "../src/plan/planner/decide";
import * as C from "../src/plan/planner/consumables";
import { eventDemand, eventOf, spawnOf } from "../src/plan/planner/events";
import { fightOptions, fightRec } from "../src/plan/planner/reach";
import type { Character } from "../src/types/api";
import type { Stage, World } from "../src/plan/planner/types";
import { toolsMade } from "./tools-made.mts";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-02-1848.json", "utf8")) as { world: World }).world;
type O = { bank?: Record<string, number>; stage?: (s: Stage) => Stage; skill?: Record<string, Record<string, number>> };
/** check-emperor's World: First and Fifth at 50, stage 5 (as `stage` changes it), the bank as `bank` says; `skill`: a character's
 *  skill levels set (e.g. Second's weaponcrafting). */
const worldOf = (o: O = {}): World => {
  const characters = fx.characters.map((c) => {
    const s = Object.fromEntries(Object.entries(o.skill?.[c.name] ?? {}).map(([k, v]) => [`${k}_level`, v]));
    return (c.name === "First" || c.name === "Fifth" ? { ...c, level: 50, xp: 0, max_hp: c.max_hp + 5 * (50 - c.level), hp: c.max_hp + 5 * (50 - c.level), ...s } : { ...c, ...s }) as Character;
  });
  const want: Record<string, number> = { amulet_of_the_grand_master: 5, ...o.bank };
  const bank = fx.bank.map((b) => ({ ...b, quantity: want[b.code] ?? b.quantity })).filter((b) => b.quantity > 0);
  for (const [code, quantity] of Object.entries(want)) if (quantity > 0 && !bank.some((b) => b.code === code)) bank.push({ code, quantity });
  const stages = fx.stages!.map((s) => (s.name.startsWith("5") && o.stage ? o.stage(s) : s));
  return toolsMade({ ...fx, characters, bank, stages, current: {}, blocked: {}, bankGold: 100_000, config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"] });
};
const cases: [string, boolean, string][] = [];
// task 093 (A): the orc's brewed plan makes the Mithril Sword's bill sourced, and the emperor's set takes it over the Bloodblade (5.9 h
// to make against 14.4): the sword off the list, the Bloodblade stays the set these cases read
const NO_MAL = (s: Stage): Stage => ({ ...s, achievements: (s.achievements ?? []).filter((a) => a !== "its_malefic"), pieces: (s.pieces ?? []).filter((p) => p !== "mithril_sword") });
const listed = new Set(fx.stages!.find((s) => s.name.startsWith("5"))!.pieces ?? []);
/** A listed piece whose craft level does not stand on `w` (its crafter's level under the recipe's). */
const notYet = (w: World, code: string): boolean => {
  const r = item(code)?.craft;
  return !!r && listed.has(code) && w.characters.every((c) => Number((c as unknown as Record<string, number>)[`${r.skill}_level`] ?? 0) < r.level);
};
const leaves = (w: World, n: string) => rank(n, w).supply.filter((c) => c.target.key.startsWith("src:") || c.target.key.startsWith("mat:"));
const line = (c: { target: { key: string }; step: { parent?: string; why: string } }): string => `${c.target.key} (${c.step.parent}) ${c.step.why.slice(0, 90)}`;

// ── B. first the level ──
{
  const w = worldOf({ stage: NO_MAL }), bad: string[] = [];
  let gold = "";
  for (const n of ["First", "Fifth"]) for (const c of leaves(w, n)) {
    if (c.step.parent?.startsWith("gear:") && notYet(w, c.step.parent.slice(5))) bad.push(`${n}: ${line(c)}`);
    if (!gold && /gold_(ore|bar)/.test(c.target.key) && c.step.parent === "train:gearcrafting") gold = `${n}: ${line(c)}`;
  }
  const first = rank("First", w).step;
  cases.push(["1. B: at the cap, gearcrafting 36, the Bloodblade (weaponcrafting 40) listed — nothing asked for a piece whose level does not stand; the gate's gold is", !bad.length && !!gold,
    `asked: ${bad.slice(0, 4).join(" | ") || "none"}${bad.length > 4 ? ` … and ${bad.length - 4} more` : ""} · the gate's gold: ${gold || "none"} · First [${first.reason?.rule}] ${first.why.slice(0, 120)}`]);
}
{
  const w = worldOf({ stage: NO_MAL, skill: { Second: { weaponcrafting: 40 } } }), bill = leaves(w, "First").filter((c) => c.step.parent === "gear:bloodblade");
  cases.push(["2. B: weaponcrafting 40 standing — the Bloodblade's bill is asked", bill.length > 0, bill.map(line).slice(0, 3).join(" | ") || "none"]);
}
const STOCK0 = worldOf({ stage: NO_MAL });
const BANKED = Object.fromEntries(C.eventStocks(STOCK0).map((s) => [s.code, s.want]));
{
  const w = worldOf({ stage: NO_MAL }), ev = eventOf("silent_night")!, e = spawnOf(ev, w.now)!, up = { ...w, events: [...w.events, e] };
  const hearts = eventDemand(ev, up).items.filter((i) => i.key === "gear:bloodblade"), st = C.eventStocks(up).filter((s) => s.event === "silent_night");
  cases.push(["3. B: the Silent Night up at weaponcrafting 32 — the Bloodblade's Bat Hearts asked, the spawn's stock for them the 50s'", hearts.length > 0 && st.length > 0 && st.every((s) => s.asks.some((i) => i.key === "gear:bloodblade") && ["First", "Fifth"].every((n) => s.fighters.includes(n))),
    `${hearts.map((i) => `${i.what} for ${i.for.slice(0, 60)}`).join("; ") || "no hearts"} · the stock: ${st.map((s) => `${s.code} ×${s.want} for ${s.fighters.join(" and ")}`).join(", ") || "none"}`]);
}

// ── C. the stock ──
const stockAt = (w: World, ev: string) => C.eventStocks(w).filter((s) => s.event === ev);
const told = (ss: ReturnType<typeof stockAt>): string => ss.length ? `${ss.map((x) => `${x.code} ×${x.want}`).join(", ")} for ~${ss[0].kills.toFixed(1)} kills of ${ss[0].fighters.join(" and ")}` : "none";
{
  const w = STOCK0, hearts = eventDemand(eventOf("silent_night")!, w).items.find((i) => i.key === "gear:bloodblade"), bat = stockAt(w, "silent_night"), emp = stockAt(w, "cult_of_darkness");
  const per = eventDemand(eventOf("cult_of_darkness")!, w).items;
  // task 087: at most the plan's hour, its stack's (the bat's plan of 087, Minor Health 5 a win, buys 16.7 kills a fighter)
  const hour = ["First", "Fifth"].reduce((t, n) => t + (C.brewedPlan(w.characters.find((c) => c.name === n)!, w, "echoless_bat")?.kills ?? 0), 0);
  cases.push(["4. C: 4 Bat Hearts short — the bat's stock is their 48 kills (at most the plan's hour); the emperor's is cult_destroyer's one kill (no training's cloth, no hour)", hearts?.what === "4 Bat Heart" && Math.abs((bat[0]?.kills ?? 0) - Math.min(hearts.actions, hour)) < 0.5 && emp.length > 0 && Math.abs(emp[0].kills - 1) < 0.01,
    `${hearts ? `${hearts.what}: ${hearts.actions} kills` : "no hearts"} (the plan's hour ${hour.toFixed(1)}) · the bat: ${told(bat)} · the emperor's demand: ${per.map((i) => `${i.what} (${i.actions})`).join(", ")} · the emperor: ${told(emp)}`]);
}
{
  const ach = fx.achievements.map((a) => (a.code === "cult_destroyer" ? { ...a, completed_at: "2026-12-02T00:00:00Z", objectives: a.objectives.map((o) => ({ ...o, progress: o.total })) } : a));
  const w = { ...worldOf({ stage: NO_MAL, bank: { bat_heart: 4 + (fx.bank.find((b) => b.code === "bat_heart")?.quantity ?? 0) } }), achievements: ach };
  const left = C.eventStocks(w).filter((s) => s.event === "silent_night" || s.event === "cult_of_darkness");
  cases.push(["5. C: the hearts banked and cult_destroyer done — no stock", !left.length, `left: ${left.map((x) => `${x.event} ${x.code} ×${x.want}`).join(", ") || "none"}`]);
}
{
  const ss = C.eventStocks(STOCK0), stocks: World["stocks"] = {};
  for (const s of ss) { const o = (stocks[s.code] ??= { want: 0, monsters: [] }); o.want = Math.max(o.want, s.want); if (!o.monsters.includes(s.monster)) o.monsters.push(s.monster); }
  const w = { ...worldOf({ stage: NO_MAL, bank: BANKED }), stocks }, first = w.characters.find((c) => c.name === "First")!;
  const evMonsters = new Set([...catalog().events.values()].map((e) => e.content.code));
  const elsewhere: string[] = [];
  let tried = 0;
  for (const m of catalog().monsters.values()) {
    if (evMonsters.has(m.code) || m.type === "boss" || m.type === "raid_boss" || m.level < 25) continue;
    tried++;
    const used = [...new Set([...(fightRec(first, w, m.code)?.codes ?? []), ...fightOptions(first, w, m.code).ownedQty!.keys()])].filter((c) => c in stocks);
    if (used.length) elsewhere.push(`${m.code}: ${used.join(", ")}`);
  }
  const atEv = ss.map((s) => s.monster).filter((m, i, a) => a.indexOf(m) === i).map((m) => `${m}: ${[...fightOptions(first, w, m).ownedQty!.keys()].filter((c) => stocks[c]?.monsters.includes(m)).join(", ") || "none"}`);
  cases.push(["6. C: a stock banked — none of its potions in First's pool or plan at another monster; in its spawn's pool they are", Object.keys(stocks).length > 0 && tried > 0 && !elsewhere.length && atEv.every((x) => !x.endsWith("none")),
    `the stocks ${JSON.stringify(stocks)} · ${tried} monsters tried; stocked potions in: ${elsewhere.join("; ") || "none"} · at the spawns: ${atEv.join("; ")}`]);
}

let failed = 0;
for (const [name, ok, detail] of cases) { if (!ok) failed++; console.log(`${ok ? "ok  " : "FAIL"} ${name}\n     ${detail}`); }
console.log(failed ? `check-level-first: ${failed} of ${cases.length} failed` : `check-level-first: ${cases.length} cases ok`);
process.exit(failed ? 1 : 0);
