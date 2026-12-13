// Task 106 (A, C): every fight the open achievements ask — their kill and drop objectives' monsters and the monsters of their
// recipes' leaves — solved alone (First, Fifth: the 50s) and, at a boss or a raid boss, as a pair (First + Fifth) and a trio with
// each of Second, Third and Fourth as its third (an elite or a normal monster takes no party: 486), in three kits:
//   held — what the bank, the bags and the heroes hold (the stage as it stands): alone reach.ts fightRec (the planner's solve and
//          pool, its potions as a fight alone may drink them), a party party.ts partyPlan(…, "held") (the bank's potions priced);
//   today — the best the crafts make today (weaponcrafting 46, gearcrafting 48, jewelrycrafting 41): the catalog's every wearable of
//          those crafts at or under those levels (item level 30 and up; no tool) banked beside what is held (six copies a ring, three
//          of the rest), wherever its materials come from (kit.mts says where), no market; the same solves as held. The planner's
//          own candidates (gear.ts candidatesOf) give no more than held here: every level-45 and -50 piece above them asks an
//          island drop ("another layer") or the Rosenblood Elixir (a boss's drop no fight alone sources);
//   fifty  — the same at 50/50/50.
// A row: p (the rolled win rate), the seconds a win (alone reach.ts winSecOf: the fight, rest or food, a loss's way back, the
// potions at the planner's price; a party PartyPlan.sec: party.ts kitSec, a raid's a fight's), the potions a win (alone the
// forecast's `used`; a party the members' `use`), and the pieces worn that nobody holds today.
// Writes docs/strategy/106/fights.json.   node --import tsx docs/strategy/106/fights.mts
import { readFileSync, writeFileSync } from "node:fs";
(globalThis as { localStorage?: unknown }).localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 };
(globalThis as { fetch: unknown }).fetch = () => Promise.reject(new Error("no request"));
const { setDataReader } = await import("../../../src/catalog/load");
const { loadCatalog, catalog, item, monster: monsterOf } = await import("../../../src/catalog");
const { loadAtlas } = await import("../../../src/catalog/atlas");
const { DEFAULTS } = await import("../../../src/plan/planner/config");
const { bankPlus } = await import("../../../src/plan/planner/forward");
const { partyPlan } = await import("../../../src/plan/planner/party");
const { fightRec, winSecOf, minWinOf } = await import("../../../src/plan/planner/reach");
const { targetsOf, isDone } = await import("../../../src/plan/planner/targets");
const { GEAR_SLOTS, SLOTS_FOR_TYPE, slotCode } = await import("../../../src/types/api");
import type { World } from "../../../src/plan/planner/types";
setDataReader(async (n: string) => JSON.parse(readFileSync(`public/data/${n}.json`, "utf8")));
await loadCatalog(); await loadAtlas();

const snap = JSON.parse(readFileSync("docs/strategy/106/world.json", "utf8"));
const fx = snap.world as World;
const H: World = { ...fx, current: {}, bank: bankPlus(fx.bank, new Map(Object.entries(fx.bags ?? {}))), bags: undefined, config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"] };
const GEAR_CRAFTS = ["weaponcrafting", "gearcrafting", "jewelrycrafting"];
const NO_SLOT = new Set(["utility", "bag", "rune", "artifact"]);
/** The catalog's wearables a craft makes at or under its number (item level 30 and up, no tool). */
const craftables = (crafts: Record<string, number>): string[] => [...catalog().items.values()]
  .filter((it) => it.craft && GEAR_CRAFTS.includes(it.craft.skill) && it.craft.level <= crafts[it.craft.skill] && it.level >= 30 && it.subtype !== "tool" && SLOTS_FOR_TYPE[it.type] && !NO_SLOT.has(it.type)).map((it) => it.code).sort();
const scratch = (crafts: Record<string, number>): World => ({ ...H, market: undefined, bank: bankPlus(H.bank, new Map(craftables(crafts).map((c) => [c, item(c)!.type === "ring" ? 6 : 3]))) });
const TODAY = { weaponcrafting: 46, gearcrafting: 48, jewelrycrafting: 41 };
const KITS: [string, World][] = [["held", H], ["today", scratch(TODAY)], ["fifty", scratch({ weaponcrafting: 50, gearcrafting: 50, jewelrycrafting: 50 })]];
// the open achievements' targets with every achievement an objective (no stage list narrows them)
const all: World = { ...H, stages: H.stages!.map((s) => (s.name.startsWith("5") ? { ...s, achievements: undefined } : s)) };
const droppers = (code: string): string[] => [...catalog().monsters.values()].filter((m) => (m.drops ?? []).some((d) => d.code === code)).map((m) => m.code);
const leafMonsters = (code: string, seen = new Set<string>()): string[] => {
  if (seen.has(code)) return [];
  seen.add(code);
  const ms = droppers(code);
  const r = item(code)?.craft;
  return [...ms, ...(r ? (r.items ?? []).flatMap((i) => leafMonsters(i.code, seen)) : [])];
};
const byAch: Record<string, string[]> = {};
for (const t of targetsOf(all)) {
  if (!t.achievement) continue;
  const ms = new Set<string>(byAch[t.achievement] ?? []);
  if (t.work.kind === "kill") { ms.add(t.work.monster); if (t.work.drop) for (const m of droppers(t.work.drop)) ms.add(m); }
  if (t.work.kind === "craft" || t.work.kind === "buy") for (const m of leafMonsters(t.work.code)) ms.add(m);
  if (t.work.kind === "use") for (const m of leafMonsters(t.work.code)) ms.add(m);
  byAch[t.achievement] = [...ms];
}
const monsters = [...new Set(Object.values(byAch).flat())].filter((m) => monsterOf(m)).sort((a, b) => monsterOf(a)!.level - monsterOf(b)!.level);
const held = new Set<string>([...H.bank.map((b) => b.code), ...H.characters.flatMap((c) => GEAR_SLOTS.map((g) => slotCode(c, g)).filter((x): x is string => !!x))]);
const newOf = (codes: string[]): string[] => codes.filter((c) => !held.has(c) && item(c)?.type !== "utility");
const pots = (u: Record<string, number> | undefined): Record<string, number> => Object.fromEntries(Object.entries(u ?? {}).filter(([, q]) => q > 0).map(([c, q]) => [c, Math.round(q * 100) / 100]));
const ch = (w: World, n: string) => w.characters.find((c) => c.name === n)!;
type Row = { p: number; sec: number; pots: Record<string, number>; set: string[]; new: string[] };
const out: { t: string; floor: number; byAch: Record<string, string[]>; fights: Record<string, { level: number; type: string; solo: Record<string, Record<string, Row>>; party: Record<string, Record<string, Row>> }> } = { t: snap.t, floor: minWinOf(H), byAch, fights: {} };
const t0 = performance.now();
for (const code of monsters) {
  const m = monsterOf(code)!;
  const f = { level: m.level, type: m.type, solo: {} as Record<string, Record<string, Row>>, party: {} as Record<string, Record<string, Row>> };
  for (const [k, w] of KITS) {
    f.solo[k] = {};
    if (m.type !== "raid_boss") for (const n of ["First", "Fifth"]) {
      const c = ch(w, n);
      const r = fightRec(c, w, code);
      if (!r) continue;
      f.solo[k][n] = { p: r.p, sec: r.p > 0 ? Math.round(winSecOf(r, w, n, code)) : Infinity, pots: pots(r.forecast.used as Record<string, number>), set: r.codes, new: newOf(r.codes) };
    }
    f.party[k] = {};
    if (m.type === "boss" || m.type === "raid_boss") for (const names of [["First", "Fifth"], ["First", "Fifth", "Second"], ["First", "Fifth", "Third"], ["First", "Fifth", "Fourth"]]) {
      const r = partyPlan(w, names, code, {}, "held");
      if (!r) continue;
      const u: Record<string, number> = {};
      for (const x of r.members) for (const [c, q] of Object.entries(x.use)) u[c] = (u[c] ?? 0) + q;
      f.party[k][names.join("+")] = { p: r.p, sec: r.p > 0 ? Math.round(r.sec ?? Infinity) : Infinity, pots: pots(u), set: r.members.map((x) => `${x.name}: ${x.codes.join(",")}`), new: [...new Set(r.members.flatMap((x) => newOf(x.codes)))] };
    }
  }
  out.fights[code] = f;
  console.error(code, Math.round(performance.now() - t0), "ms", JSON.stringify(Object.fromEntries(Object.entries(f.solo).map(([k, v]) => [k, Object.fromEntries(Object.entries(v).map(([n, r]) => [n, r.p]))]))), JSON.stringify(Object.fromEntries(Object.entries(f.party).map(([k, v]) => [k, Object.fromEntries(Object.entries(v).map(([n, r]) => [n, r.p]))]))));
}
writeFileSync("docs/strategy/106/fights.json", JSON.stringify(out, (_, v) => (v === Infinity ? null : v), 1));
console.error("open achievements", all.achievements.filter((a) => !isDone(a)).length, "monsters", monsters.length);
