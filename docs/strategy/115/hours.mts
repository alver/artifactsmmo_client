// Task 115 (E): the forward model from the copy, N days, the stage as it stands with `lone.Third` set — 110's rehearse.mts (no
// segments), the World cleared as road.ts clears it. --lone <h>: every stage's `lone` { Third: h } (0: none). Records:
//   {k:"step"} each step as it ends (who, rule, hours, its rest estimate by member);
//   {k:"day"} each midnight (points, levels, Third's combat XP, crafts, cooked HP, the completed achievements so far);
//   {k:"done"}.
// The rest of a fight step, estimated at its decision: a fight alone on the step's own set (one simulation: HP lost a fight), a
// party's each member from the plan the decision made (its `lost` a fight); × its fights, less the HP of the food it takes, at 1% of
// the max HP a second (sim/cost.ts restSeconds).
//   node --import tsx docs/strategy/115/hours.mts <world.json> <days> <out.jsonl> --lone <h>
import { readFileSync, writeFileSync, appendFileSync } from "node:fs";
(globalThis as { localStorage?: unknown }).localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 };
(globalThis as { fetch: unknown }).fetch = () => Promise.reject(new Error("no request"));
const { setDataReader } = await import("../../../src/catalog/load");
const { loadCatalog, item, monster: monsterOf } = await import("../../../src/catalog");
const { loadAtlas } = await import("../../../src/catalog/atlas");
const { forward, bankPlus, pointsOf } = await import("../../../src/plan/planner/forward");
const { leftOf, LEVEL_KEYS } = await import("../../../src/plan/planner/road");
const { levelOf, perOf } = await import("../../../src/plan/planner/cost");
const { DEFAULTS } = await import("../../../src/plan/planner/config");
const { partyChoice } = await import("../../../src/plan/planner/party");
const { foodHp, lostOf } = await import("../../../src/plan/planner/consumables");
const { applyGear, baseStats, equippedCodes } = await import("../../../src/sim/stats");
const { simulate } = await import("../../../src/sim/combat");
import type { Step, World } from "../../../src/plan/planner/types";
setDataReader(async (n) => JSON.parse(readFileSync(`public/data/${n}.json`, "utf8")));
await loadCatalog(); await loadAtlas();
const [file, daysArg, out] = process.argv.slice(2);
const arg = (k: string): string | undefined => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const H = Number(arg("--lone") ?? 0);
const snap = JSON.parse(readFileSync(file, "utf8"));
const live = snap.world;
live.config = { ...DEFAULTS, ...live.config, on: { ...DEFAULTS.on, ...live.config.on } };
live.stages = live.stages.map((s: Record<string, unknown>) => ({ ...s, ...(H > 0 ? { lone: { Third: H } } : {}) }));
let world: World = { ...live, current: {}, events: [], bank: bankPlus(live.bank, new Map(Object.entries(live.bags ?? {}))), bags: undefined, bankSlots: undefined, nextExpansion: undefined, market: undefined, cut: undefined, sell: undefined, drop: undefined, bankTo: undefined, offerings: undefined, merchants: undefined, raids: undefined, away: undefined, inside: undefined, own: undefined, dropAsks: undefined, wayHeld: undefined, stocks: undefined };
const capped = new Set(world.characters.filter((c) => c.level >= 50).map((c) => c.name));
const seed: Record<string, Step> = {};
for (const [n, r] of Object.entries<any>(snap.planner?.current ?? {})) if (r && !r.over && !capped.has(n) && world.characters.some((c) => c.name === n)) seed[n] = leftOf(r);
writeFileSync(out, "");
const put = (o: unknown): void => appendFileSync(out, JSON.stringify(o) + "\n");
const levelsOf = (w: World) => Object.fromEntries(w.characters.map((c) => [c.name, LEVEL_KEYS.map((k) => levelOf(c, k))]));
const crafts = (w: World) => Object.fromEntries(["weaponcrafting", "gearcrafting", "jewelrycrafting"].map((l) => [l, Math.max(...w.characters.map((c) => levelOf(c, l as never)))]));
const cookedHp = (w: World): number => w.bank.reduce((t, b) => { const it = item(b.code), h = it?.type === "consumable" && it.craft?.skill === "cooking" ? (it.effects ?? []).find((e) => e.code === "heal")?.value ?? 0 : 0; return t + h * b.quantity; }, 0);
const foodOf = (wd: Record<string, number> | undefined): number => Object.entries(wd ?? {}).reduce((t, [c, q]) => t + q * foodHp(c), 0);
/** The rest seconds a fight step's members take, by name (the header). */
function restOf(w: World, st: Step): Record<string, number> {
  const out: Record<string, number> = {};
  if (st.party) {
    const pc = partyChoice(w, st.character);
    if (!pc || pc.boss !== st.party.boss) return out;
    for (const m of pc.plan.members) out[m.name] = (Math.max(0, (pc.kills / Math.max(pc.plan.p, 0.01)) * m.lost - foodOf(pc.members.find((x) => x.name === m.name)?.withdraw)) * 100) / m.maxHp;
    return out;
  }
  const ch = w.characters.find((c) => c.name === st.character), mon = st.work.kind === "kill" ? monsterOf(st.work.monster) : undefined;
  if (!ch || !mon) return out;
  const codes = st.wear ? [...Object.values(st.wear), ...Object.keys(st.withdraw ?? {}).filter((c) => item(c)?.type === "utility")] : equippedCodes(ch);
  const fo = simulate(applyGear(baseStats(ch), codes), mon), fights = st.as === "supply" ? st.units : st.units * perOf(st.work);
  out[ch.name] = (Math.max(0, fights * lostOf(fo) - foodOf(st.withdraw)) * 100) / fo.maxHp;
  return out;
}
const DAY = 864e5, start = world.now, until = start + Number(daysArg) * DAY;
let midnight = Math.floor(start / DAY) * DAY + DAY, cur: World = world, pts = pointsOf(world);
const completed: { code: string; points: number; at: number }[] = [];
const xpOf = (w: World): number => w.characters.find((c) => c.name === "Third")?.xp ?? 0;
const pass = (t: number): void => { for (; midnight < t; midnight += DAY) put({ k: "day", day: new Date(midnight - DAY).toISOString().slice(0, 10), points: pts, crafts: crafts(cur), levels: levelsOf(cur), thirdXp: xpOf(cur), cooked: Math.round(cookedHp(cur)), done: completed.filter((c) => c.at < midnight).map((c) => c.code) }); };
const rests = new Map<Step, Record<string, number>>();
const t0 = performance.now();
const r = forward(world, until, (w, st) => { pass(w.now); pts = pointsOf(w); const x = restOf(w, st); if (Object.keys(x).length) rests.set(st, x); }, (w, st) => {
  const at = w.clock?.[st.character] ?? w.now;
  pass(at); cur = w;
  const wk = (st.work ?? {}) as { kind?: string; monster?: string; code?: string; drop?: string };
  put({ k: "step", who: st.character, rule: st.reason?.rule, key: st.key, kind: wk.kind, monster: wk.monster, code: wk.code ?? wk.drop, units: st.units, hours: st.hours, end: at, rest: rests.get(st), ...(st.party ? { party: st.party.members.map((m) => m.name) } : {}), why: String(st.why).slice(0, 200) });
  rests.delete(st);
}, seed, false);
completed.push(...r.completed);
cur = r.world;
pass(until + 1);
put({ k: "done", lone: H, points: pointsOf(r.world), start: pointsOf(live), completed: completed.map((c) => ({ ...c, at: new Date(c.at).toISOString() })), sec: Math.round(performance.now() - t0) / 1000, crafts: crafts(r.world), levels: levelsOf(r.world), thirdXp: xpOf(r.world) });
console.log("done", Math.round(performance.now() - t0) / 1000, "s; lone", H, "; points", pointsOf(live), "→", pointsOf(r.world));
