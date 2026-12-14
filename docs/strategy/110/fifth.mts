// Task 110 (A.7): Fifth's fights at the Sea Marauder against the sim. Reads the journal of 12-12, 12-13 and 12-14 (Fifth's
// `loss` records at sea_marauder; each hero's `int-end` of an attacking_the_island trip: fights, won, lost, drunk, deposited,
// the fights' cooldown seconds `m.by.fight`), the raw logs of the trips' hours (the gap after each fight: its cooldown) and
// the fixture scripts/fixtures/world-2026-12-14-0941.json (Fifth, level 50: its base stats, sim/stats.ts baseStats). Each set
// Fifth wore is folded on that base (applyGear, the utilities as full stacks) and fought: the forecast as the planner reads it
// (bis.ts: simulate's expected pass — its turns and `used`; p = monte.ts winRate) and the same seeded fights continued to
// ROLLS (the means over all fights, the wins and the losses). The gate's p at a loss is rebuilt on the stacks before it (the
// trip's deposit after the loss plus the loss's drunk; exec.ts gateP: a stack under SHORT_STACK is another fight) and must
// equal the record's. The chance of the losses: exec.ts lossTail at the fights' mean p. Writes the markdown to stdout, no request.
//   node --import tsx docs/strategy/110/fifth.mts > docs/strategy/110/fifth.md
import { readFileSync, existsSync } from "node:fs";
(globalThis as { localStorage?: unknown }).localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 };
(globalThis as { fetch: unknown }).fetch = () => Promise.reject(new Error("no request"));
const { setDataReader } = await import("../../../src/catalog/load");
const { loadCatalog, monster: monsterOf, item } = await import("../../../src/catalog");
const { baseStats, applyGear, SHORT_STACK } = await import("../../../src/sim/stats");
const { simulate } = await import("../../../src/sim/combat");
const { winRate, fightKey, WIN_N } = await import("../../../src/sim/monte");
import type { Fighter } from "../../../src/sim/types";
import type { Character } from "../../../src/types/api";
setDataReader(async (n) => JSON.parse(readFileSync(`public/data/${n}.json`, "utf8")));
await loadCatalog();

const DAYS = ["2026-12-12", "2026-12-13", "2026-12-14"], WHO = "Fifth", EVENT = "attacking_the_island", ROLLS = 4000;
const M = monsterOf("sea_marauder")!;
type Rec = Record<string, any>;
const recs: Rec[] = DAYS.flatMap((d) => readFileSync(`logs/journal/${d}.jsonl`, "utf8").split("\n").filter(Boolean).flatMap((l) => { try { return [{ ...JSON.parse(l), day: d }]; } catch { return []; } }));
const losses = recs.filter((r) => r.k === "loss" && r.who === WHO && r.monster === M.code);
// 12-13's trip lost nothing, so no record names its set: the step before it (src:dark_essence@Fifth#4, 08:17Z) wore this
// with bloodblade, jester_hat, cultist_cloak and royal_skeleton_pants, which the trip's reset swapped for the mithril
// weapon, helm, body and legs, 84 Greater Health in utility1 (raw log 12-13 10:47:31Z unequip, 10:48:11Z equip)
const SET_1213 = ["mithril_sword", "healing_rune", "mithril_shield", "mithril_helm", "mithril_platebody", "mithril_platelegs", "cultist_boots", "mithril_ring", "mithril_ring", "amulet_of_the_grand_master", "novice_guide", "perfect_pearl", "lost_world_map", "greater_health_potion", "satchel"];

// the trips: each hero's interrupt at the island, its start (the `int`) and its meter (the `int-end`)
type Trip = { who: string; day: string; from: string; to: string; fights: number; won: number; lost: number; drunk: Record<string, number>; dep: Record<string, number>; fightS: number; losses: Rec[]; set: string[]; gaps: { s: number; win: boolean }[] };
const trips: Trip[] = [];
for (const e of recs) if (e.k === "int-end" && String(e.what).startsWith(EVENT)) {
  const from = recs.filter((s) => s.k === "int" && s.who === e.who && s.what === e.what && s.t < e.t).at(-1)!.t;
  const ls = losses.filter((l) => e.who === WHO && l.t > from && l.t <= e.t);
  const set = ls[0]?.set ?? (e.who === WHO ? SET_1213 : []);
  if (ls.some((l) => l.set.join() !== set.join())) throw new Error(`${e.t}: two sets in one trip`);
  trips.push({ who: e.who, day: e.day, from, to: e.t, fights: e.m.n?.fight ?? 0, won: e.m.won ?? 0, lost: e.m.lost ?? 0, drunk: e.m.drunk ?? {}, dep: e.m.dep ?? {}, fightS: e.m.by?.fight ?? 0, losses: ls, set, gaps: [] });
}
const mine = trips.filter((t) => t.who === WHO);
for (const t of mine) if (t.won + t.lost !== t.fights || t.losses.length !== t.lost) throw new Error(`${t.to}: fights ${t.fights}, won ${t.won}, lost ${t.lost}, loss records ${t.losses.length}`);

// the raw logs: the gap from each of Fifth's fights to its next request (the fight's cooldown and the latency)
for (const t of mine) {
  const reqs: { t: string; fight: boolean }[] = [], res: boolean[] = [];
  for (const f of new Set([t.from, t.to].map((x) => `logs/raw/${x.slice(0, 10)}/${x.slice(11, 13)}.log`))) if (existsSync(f)) for (const l of readFileSync(f, "utf8").split("\n")) {
    const ts = l.slice(0, 24);
    if (ts < t.from || ts > t.to) continue;
    if (l.includes(`api POST /my/${WHO}/action/`)) reqs.push({ t: ts, fight: l.endsWith("/action/fight -> ok") });
    const r = new RegExp(`log\\[ok\\] ${WHO} fight: fight (win|loss)`).exec(l);
    if (r) res.push(r[1] === "win");
  }
  t.gaps = reqs.flatMap((q, i) => (q.fight && reqs[i + 1] ? [(Date.parse(reqs[i + 1].t) - Date.parse(q.t)) / 1000] : [])).map((s, i) => ({ s, win: res[i] }));
  if (t.gaps.length !== t.fights) throw new Error(`${t.to}: ${t.gaps.length} fights in the raw log, ${t.fights} in the journal`);
}

// the sim: Fifth's base (the fixture; the same base in every fixture of 12-13 and 12-14) and each set folded on it
const fx = (JSON.parse(readFileSync("scripts/fixtures/world-2026-12-14-0941.json", "utf8")) as { world: { characters: Character[] } }).world;
const ch = fx.characters.find((c) => c.name === WHO)!;
const base = baseStats(ch);
// monte.ts's seeded rolls (not exported): the first WIN_N are winRate's very fights
const hash = (k: string): number => { let h = 0x811c9dc5; for (let i = 0; i < k.length; i++) { h ^= k.charCodeAt(i); h = Math.imul(h, 0x01000193); } return h >>> 0; };
const seeded = (seed: number): (() => number) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
type Sim = { f: Fighter; p: number; ev: ReturnType<typeof simulate>; pN: number; turns: { all: number; win: number; loss: number }; used: { all: Record<string, number>; loss: Record<string, number> } };
function sim(codes: string[]): Sim {
  const f = applyGear(base, codes), p = winRate(f, M), rng = seeded(hash(fightKey(f, M)));
  const t = { all: 0, win: 0, loss: 0 }, u = { all: {} as Record<string, number>, loss: {} as Record<string, number> };
  let wins = 0;
  for (let i = 0; i < ROLLS; i++) {
    const s = simulate(f, M, { rng });
    if (s.win) wins++;
    if (i === WIN_N - 1 && wins / WIN_N !== p) throw new Error(`the rolls are not winRate's: ${wins / WIN_N} vs ${p}`);
    t.all += s.turns; t[s.win ? "win" : "loss"] += s.turns;
    for (const [c, q] of Object.entries(s.used)) { u.all[c] = (u.all[c] ?? 0) + q; if (!s.win) u.loss[c] = (u.loss[c] ?? 0) + q; }
  }
  const per = (o: Record<string, number>, n: number): Record<string, number> => Object.fromEntries(Object.entries(o).map(([c, q]) => [c, q / Math.max(1, n)]));
  return { f, p, ev: simulate(f, M), pN: wins / ROLLS, turns: { all: t.all / ROLLS, win: t.win / Math.max(1, wins), loss: t.loss / Math.max(1, ROLLS - wins) }, used: { all: per(u.all, ROLLS), loss: per(u.loss, ROLLS - wins) } };
}
const sims = new Map<string, Sim>();
for (const t of mine) if (!sims.has(t.set.join())) sims.set(t.set.join(), sim(t.set));
// the gate's p at each loss: the set on the stacks it entered with (a loss ends the trip, so what the reset deposited after it
// plus what it drank), a stack under SHORT_STACK carried as the effect's qty (stats.ts currentFighter)
const gateP = new Map<Rec, number>();
for (const t of mine) for (const l of t.losses) {
  const s = sims.get(l.set.join())!;
  if (s.f.stats.hp !== l.max) throw new Error(`${l.t}: the fold's ${s.f.stats.hp} HP, the record's ${l.max}`);
  const q = (c: string): number => (t.dep[c] ?? 0) + (l.drunk?.[c] ?? 0);
  const f = { ...s.f, effects: s.f.effects.map((e) => (e.potion && q(e.potion) < SHORT_STACK ? { ...e, qty: q(e.potion) } : e)) };
  gateP.set(l, winRate(f, M));
  if (Math.abs(gateP.get(l)! - l.p) > 0.0005) throw new Error(`${l.t}: the gate rebuilt ${gateP.get(l)}, the record's ${l.p}`);
}

// exec.ts lossTail: P(X ≥ k) in n fights at loss rate q
function lossTail(n: number, k: number, q: number): number {
  if (k <= 0) return 1;
  if (q <= 0) return 0;
  if (q >= 1) return 1;
  let term = Math.pow(1 - q, n), below = 0;
  for (let i = 0; i < k; i++) { below += term; term *= ((n - i) / (i + 1)) * (q / (1 - q)); }
  return Math.max(0, 1 - below);
}

const say = (s = ""): void => console.log(s);
const pc = (x: number, d = 1): string => `${(100 * x).toFixed(d)}%`;
const short = (c: string): string => ({ greater_health_potion: "GH", small_health_potion: "SH", fire_res_potion: "FR" })[c] ?? c;
const pots = (o: Record<string, number>, d = 1): string => Object.entries(o).filter(([, q]) => q > 0).map(([c, q]) => `${q.toFixed(d)} ${short(c)}`).join(" + ") || "none";
const haste = (codes: string[]): number => codes.reduce((h, c) => h + (item(c)?.effects ?? []).filter((e) => e.code === "haste").reduce((a, e) => a + e.value, 0), 0);
// the game's fight cooldown: 2 s a turn less the set's haste (the losses' gaps below: 29 turns → 51 s, 34 → 60 s at haste 13)
const secTurn = (codes: string[]): number => 2 * (1 - haste(codes) / 100);
const setName = new Map([...sims.keys()].map((k, i) => [k, `S${i + 1}`]));

say(`# 110 A.7 — Fifth at the Sea Marauder: play against the sim`);
say("");
say(`Written by \`docs/strategy/110/fifth.mts\` from \`logs/journal/${DAYS[0]}…${DAYS[2].slice(8)}.jsonl\` (Fifth's \`loss\` records at sea_marauder; each ${EVENT} trip's \`int-end\`: fights, won, lost, drunk, \`m.by.fight\`), the raw logs of the trips' hours (the gap after each fight) and Fifth's base from \`scripts/fixtures/world-2026-12-14-0941.json\` (level ${ch.level}). Sim: \`applyGear(baseStats(Fifth), set)\`, utilities as full stacks, against ${M.name} (level ${M.level}, ${M.hp} HP, ${M.effects?.map((e) => e.code).join(", ")}); p = \`winRate\` (${WIN_N} seeded rolls), the forecast = \`simulate\`'s expected pass (what \`bis.ts\` gives the planner), the rolled means over ${ROLLS} fights on the same seed.`);
say("");
say(`| day | Fifth's trips | fights | wins | losses | mean p (winRate) | P(≥ losses) | mean p (${ROLLS} rolls) | P(≥ losses) |`);
say("|---|---|---|---|---|---|---|---|---|");
const tot = { n: 0, k: 0, p: 0, pN: 0 };
for (const d of DAYS) {
  const ts = mine.filter((t) => t.day === d), n = ts.reduce((a, t) => a + t.fights, 0), k = ts.reduce((a, t) => a + t.lost, 0);
  const p = ts.reduce((a, t) => a + t.fights * sims.get(t.set.join())!.p, 0), pN = ts.reduce((a, t) => a + t.fights * sims.get(t.set.join())!.pN, 0);
  tot.n += n; tot.k += k; tot.p += p; tot.pN += pN;
  say(`| ${d} | ${ts.length} | ${n} | ${n - k} | ${k} | ${n ? pc(p / n) : "—"} | ${n ? pc(lossTail(n, k, 1 - p / n)) : "—"} | ${n ? pc(pN / n) : "—"} | ${n ? pc(lossTail(n, k, 1 - pN / n)) : "—"} |`);
}
say(`| **three days** | ${mine.length} | ${tot.n} | ${tot.n - tot.k} | ${tot.k} | ${pc(tot.p / tot.n)} | ${pc(lossTail(tot.n, tot.k, 1 - tot.p / tot.n))} | ${pc(tot.pN / tot.n)} | ${pc(lossTail(tot.n, tot.k, 1 - tot.pN / tot.n))} |`);
say("");
say(`| set | trips (won/fights) | p: winRate · ${ROLLS} rolls · the gate at the loss (= record) | forecast: turns · potions | rolled turns: all · win · loss | rolled potions a fight: all · loss | observed: turns a fight · potions a fight | observed losses: turns · drunk |`);
say("|---|---|---|---|---|---|---|---|");
for (const [k, s] of sims) {
  const ts = mine.filter((t) => t.set.join() === k), n = ts.reduce((a, t) => a + t.fights, 0), sec = ts.reduce((a, t) => a + t.fightS, 0);
  const dr: Record<string, number> = {};
  for (const t of ts) for (const [c, q] of Object.entries(t.drunk)) dr[c] = (dr[c] ?? 0) + q / n;
  const ls = ts.flatMap((t) => t.losses);
  say(`| ${setName.get(k)} | ${ts.map((t) => `${t.day.slice(5)} ${t.from.slice(11, 16)}Z (${t.won}/${t.fights})`).join(", ")} | ${pc(s.p)} · ${pc(s.pN)}${ls.length ? ` · ${ls.map((l) => pc(gateP.get(l)!)).join(", ")}` : ""} | ${s.ev.win ? "win" : "loss"} in ${s.ev.turns} · ${pots(s.ev.used)} | ${s.turns.all.toFixed(1)} · ${s.turns.win.toFixed(1)} · ${s.turns.loss.toFixed(1)} | ${pots(s.used.all)} · ${pots(s.used.loss)} | ${(sec / n / secTurn(k.split(","))).toFixed(1)} · ${pots(dr)} | ${ls.map((l) => `${l.turns} · ${pots(l.drunk, 0)}`).join("; ") || "none"} |`);
}
say("");
say(`The sets on Fifth's base (S1 rebuilt: no record names it; S2, S3 the \`loss\` records'; each also novice_guide, lost_world_map, satchel):`);
for (const [k, s] of sims) say(`- ${setName.get(k)}: ${k.split(",").filter((c) => !["novice_guide", "lost_world_map", "satchel"].includes(c)).join(", ")} — ${s.f.stats.hp} HP, haste ${haste(k.split(","))}`);
say("");
say("The gap after each fight in the raw log (its cooldown plus the latency; ✗ a loss):");
for (const t of mine) say(`- ${t.day.slice(5)} ${t.from.slice(11, 16)}Z: ${t.gaps.map((g) => `${g.s.toFixed(0)}${g.win ? "" : "✗"}`).join(", ")} s; \`m.by.fight\` ${t.fightS} s over ${t.fights} (${(t.fightS / t.fights).toFixed(1)} s a fight)`);
say("");
const ev12 = recs.filter((r) => r.day === DAYS[0] && r.k === "event" && r.code === EVENT);
const others = [...new Set(trips.filter((t) => t.who !== WHO).map((t) => t.who))].map((w) => { const ts = trips.filter((t) => t.who === w); return `${w} ${ts.reduce((a, t) => a + t.won, 0)} of ${ts.reduce((a, t) => a + t.fights, 0)}`; });
const S = [...sims.values()], L = mine.flatMap((t) => t.losses), d14 = mine.filter((t) => t.day === DAYS[2]);
const n14 = d14.reduce((a, t) => a + t.fights, 0), p14 = d14.reduce((a, t) => a + t.fights * sims.get(t.set.join())!.p, 0) / n14;
say(`- **12-12: no fight.** The journal has ${ev12.length} ${EVENT} record that day (${ev12.map((r) => r.t.slice(11, 16)).join(", ")}Z, members: ${ev12.map((r) => r.members?.length ?? 0).join(", ")}), no trip and no loss of Fifth's; the raw log no Sea Marauder fight. \`events.md\`'s "on 12-12 it lost Fifth's 96.5% set" is the capped search losing the set (\`reach.ts admitted\` said 0%, task 103's report), not a lost fight. Fifth's record: ${tot.n - tot.k} of ${tot.n} on 12-13 and 12-14 (others: ${others.join(", ")}).`);
say(`- **Turns: the sim's.** Observed a fight (\`m.by.fight\` ÷ fights ÷ ${secTurn(SET_1213).toFixed(2)} s a turn at haste ${haste(SET_1213)}) against the rolled mean: ${S.map((s, i) => `S${i + 1} ${(mine.filter((t) => t.set.join() === [...sims.keys()][i]).reduce((a, t) => a + t.fightS, 0) / mine.filter((t) => t.set.join() === [...sims.keys()][i]).reduce((a, t) => a + t.fights, 0) / secTurn([...sims.keys()][i].split(","))).toFixed(1)} vs ${s.turns.all.toFixed(1)}`).join(", ")}; the losses at turn ${L.map((l) => l.turns).join(" and ")} against the sim's lost fights ${L.map((l) => sims.get(l.set.join())!.turns.loss.toFixed(1)).join(" and ")}.`);
say(`- **Potions: the sim's.** Drunk a fight against the rolled mean: ${S.map((s, i) => { const ts = mine.filter((t) => t.set.join() === [...sims.keys()][i]), n = ts.reduce((a, t) => a + t.fights, 0), dr: Record<string, number> = {}; for (const t of ts) for (const [c, q] of Object.entries(t.drunk)) dr[c] = (dr[c] ?? 0) + q / n; return `S${i + 1} ${pots(dr)} vs ${pots(s.used.all)}`; }).join("; ")} (12-13 drank its whole stack of 84 in 10); in the losses ${L.map((l) => `${pots(l.drunk, 0)} vs ${pots(sims.get(l.set.join())!.used.loss)}`).join("; ")}.`);
say(`- **p: the seed's noise, not the fight.** The records' p (${L.map((l) => pc(l.p)).join(", ")}) are the gate's on the short stacks the losses were entered with, rebuilt here to the unit; the full-stack fight rolls ${L.map((l) => pc(sims.get(l.set.join())!.p)).join(", ")} on its own seed and ${L.map((l) => pc(sims.get(l.set.join())!.pN)).join(", ")} over ${ROLLS}. A stack under ${SHORT_STACK} that the fight does not empty changes the seed, not the odds, and ${WIN_N} rolls carry ±${(100 * Math.sqrt((p14 * (1 - p14)) / WIN_N)).toFixed(1)} points (one standard error): one fight, two readings up to ${(100 * Math.max(...L.map((l) => Math.abs(l.p - sims.get(l.set.join())!.p)))).toFixed(1)} points apart.`);
say(`- **Chance.** ${tot.k} losses in ${n14} fights on 12-14 at a mean ${pc(p14)}: P(≥ ${tot.k}) = ${pc(lossTail(n14, tot.k, 1 - p14))}; over the ${tot.n} fights ${pc(lossTail(tot.n, tot.k, 1 - tot.p / tot.n))} (${pc(lossTail(tot.n, tot.k, 1 - tot.pN / tot.n))} at the ${ROLLS}-roll p). The brake (at least 3 losses, tail under 5%) is far off.`);
say(`- **Verdict: within chance — no misread effect.** The turns, the potions a fight and the losses' turns and drinks are the sim's to within a turn and a potion on all three sets; Fifth at the Sea Marauder is a ~${Math.round(100 * Math.min(...S.map((s) => s.pN)))}–${Math.round(100 * Math.max(...S.map((s) => s.pN)))}% fight, and 2 losses in 18 is what such a fight gives about one time in ${Math.round(1 / lossTail(tot.n, tot.k, 1 - tot.pN / tot.n))}.`);
