// Task 110 (the rehearsal; 107's rehearse.mts, a step's fare recorded): 106b's forward.mts with a scratch stage — the World played forward N days by the forward model
// (forward.ts, as the outlook does: no market, no merchants, no offerings, no raid, no bank slots), every step and every midnight
// recorded; --stage <json>: a patch of stage 5 (its `party` merged, `add` appended to its achievements). Each midnight adds the
// bank's potions, its cooked food in HP, secure_the_island's kills; each step its party's members, the cooked HP and the island's
// kills as it ends. <out>.jsonl: {k:"step", …} each step; {k:"day", …} each midnight; {k:"done", …}. Writes only <out>.
//   node --import tsx docs/strategy/110/rehearse.mts <world.json> <days> <out.jsonl> [--stage <json>]
import { readFileSync, writeFileSync, appendFileSync } from "node:fs";
(globalThis as { localStorage?: unknown }).localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 };
(globalThis as { fetch: unknown }).fetch = () => Promise.reject(new Error("no request"));
const { setDataReader } = await import("../../../src/catalog/load");
const { loadCatalog } = await import("../../../src/catalog");
const { loadAtlas } = await import("../../../src/catalog/atlas");
const { forward, bankPlus, pointsOf } = await import("../../../src/plan/planner/forward");
const { leftOf, LEVEL_KEYS } = await import("../../../src/plan/planner/road");
const { levelOf } = await import("../../../src/plan/planner/cost");
const { DEFAULTS } = await import("../../../src/plan/planner/config");
const { item } = await import("../../../src/catalog");
import type { World } from "../../../src/plan/planner/types";
setDataReader(async (n) => JSON.parse(readFileSync(`public/data/${n}.json`, "utf8")));
await loadCatalog(); await loadAtlas();
const [file, daysArg, out] = process.argv.slice(2);
const arg = (k: string): string | undefined => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
type Seg = { h: number; off: string[]; set?: Record<string, { level: number; xp: number }> };
const plan: Seg[] = [];
const snap = JSON.parse(readFileSync(file, "utf8"));
const live = snap.world;
live.config = { ...DEFAULTS, ...live.config, on: { ...DEFAULTS.on, ...live.config.on } };
const patch = arg("--stage") ? JSON.parse(arg("--stage")!) : undefined;
if (patch) live.stages = live.stages.map((s: any) => (s.name.startsWith("5") ? { ...s, party: { ...s.party, ...(patch.party ?? {}) }, achievements: [...s.achievements, ...(patch.add ?? [])] } : s));
let world: World = { ...live, current: {}, events: [], bank: bankPlus(live.bank, new Map(Object.entries(live.bags ?? {}))), bags: undefined, bankSlots: undefined, nextExpansion: undefined, market: undefined, cut: undefined, sell: undefined, offerings: undefined, merchants: undefined, raids: undefined, stocks: undefined };
const capped = new Set(world.characters.filter((c) => c.level >= 50).map((c) => c.name));
const seed: Record<string, unknown> = {};
for (const [n, r] of Object.entries<any>(snap.planner?.current ?? {})) if (r && !r.over && !capped.has(n) && world.characters.some((c) => c.name === n)) seed[n] = leftOf(r);
writeFileSync(out, "");
const put = (o: unknown): void => appendFileSync(out, JSON.stringify(o) + "\n");
const levelsOf = (w: World) => Object.fromEntries(w.characters.map((c) => [c.name, LEVEL_KEYS.map((k: string) => levelOf(c, k as never))]));
const crafts = (w: World) => Object.fromEntries(["weaponcrafting", "gearcrafting", "jewelrycrafting"].map((l) => [l, Math.max(...w.characters.map((c) => levelOf(c, l as never)))]));
const count = (w: World, code: string): number => w.bank.reduce((t, b) => t + (b.code === code ? b.quantity : 0), 0);
const potions = (w: World) => Object.fromEntries(w.bank.filter((b) => item(b.code)?.type === "utility" && item(b.code)?.craft?.skill === "alchemy").map((b) => [b.code, Math.round(b.quantity)]));
const cookedHp = (w: World): number => w.bank.reduce((t, b) => { const it = item(b.code), h = it?.type === "consumable" && it.craft?.skill === "cooking" ? (it.effects ?? []).find((e) => e.code === "heal")?.value ?? 0 : 0; return t + h * b.quantity; }, 0);
const isle = (w: World): number => w.achievements.find((a) => a.code === "secure_the_island")?.objectives[0]?.progress ?? 0;
const DAY = 864e5, start = world.now, until = start + Number(daysArg) * DAY;
let midnight = Math.floor(start / DAY) * DAY + DAY, cur: World = world, pts = pointsOf(world);
const pass = (t: number): void => { for (; midnight < t; midnight += DAY) put({ k: "day", day: new Date(midnight - DAY).toISOString().slice(0, 10), points: pts, crafts: crafts(cur), levels: levelsOf(cur), coins: count(cur, "tasks_coin"), gold: cur.bankGold, on: cur.config.on, potions: potions(cur), cooked: Math.round(cookedHp(cur)), isle: isle(cur) }); };
const t0 = performance.now();
const completed: { code: string; points: number; at: number }[] = [];
const segs: Seg[] = [...plan, { h: Number(daysArg) * 24, off: [] }];
let first = true;
for (const s of segs) {
  const end = Math.min(until, start + s.h * 3.6e6);
  if (end <= world.now) continue;
  world = { ...world, config: { ...world.config, on: { ...world.config.on, ...Object.fromEntries(s.off.map((n) => [n, false])) } } };
  put({ k: "seg", from: new Date(world.now).toISOString(), to: new Date(end).toISOString(), off: s.off });
  const r = forward(world, end, (w) => { pass(w.now); pts = pointsOf(w); }, (w, st) => {
    const at = w.clock?.[st.character] ?? w.now;
    pass(at); cur = w;
    const wk = (st.work ?? {}) as { kind?: string; monster?: string; code?: string; resource?: string; drop?: string };
    put({ k: "step", who: st.character, rule: st.reason?.rule, key: st.key, target: st.target, fare: st.toll?.gold ?? 0, kind: wk.kind, monster: wk.monster, code: wk.code ?? wk.drop, resource: wk.resource, units: st.units, hours: st.hours, end: at, why: String(st.why).slice(0, 240), ...(st.party ? { party: st.party.members.map((m) => m.name) } : {}), cooked: Math.round(cookedHp(w)), isle: isle(w) });
  }, first ? (seed as never) : undefined, false);
  first = false;
  completed.push(...r.completed);
  // the segment's end: its members back on, the road's levels set (stats.ts: max HP 115 + 5 a level, as forward.ts levels a character)
  const set = s.set ?? {};
  world = { ...r.world, now: end, clock: Object.fromEntries(r.world.characters.map((c) => [c.name, Math.max(end, r.world.clock?.[c.name] ?? end)])), current: {}, config: { ...r.world.config, on: { ...r.world.config.on, ...Object.fromEntries(s.off.map((n) => [n, live.config.on[n] ?? true])) } },
    characters: r.world.characters.map((c) => (set[c.name] ? { ...c, level: set[c.name].level, xp: set[c.name].xp, max_hp: c.max_hp + 5 * (set[c.name].level - c.level), hp: c.max_hp + 5 * (set[c.name].level - c.level) } : c)) };
  cur = world; pts = pointsOf(world);
}
pass(until + 1);
put({ k: "done", points: pointsOf(world), start: pointsOf(live), completed: completed.map((c) => ({ ...c, at: new Date(c.at).toISOString() })), sec: Math.round(performance.now() - t0) / 1000, crafts: crafts(world), levels: levelsOf(world), coins: count(world, "tasks_coin"), gold: world.bankGold });
console.log("done", Math.round(performance.now() - t0) / 1000, "s; points", pointsOf(live), "→", pointsOf(world));
