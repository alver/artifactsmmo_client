// Task 066: the crafts in the background. On the live World of 12-01 12:52 UTC (scripts/fixtures/world-2026-12-01-1252.json:
// Second weaponcrafting 31, Third gearcrafting 33, Fourth jewelrycrafting 35), stage 3's weaponcrafting raised in memory:
//   A. a training's event drop is the event's demand (events.ts materialNeeds takes the stage's trainings, train.ts trainParents):
//      1. weaponcrafting 35, a Portal up: the line names the training, the members are workers and no fighter;
//      2. weaponcrafting at its number (31): the line names no weaponcrafting (task 078: gearcrafting's road to its gate, the
//         Gold Helm's horns, stays);
//      3. weaponcrafting 35, a Bandit Camp up: the line names every training with a recipe on the camp's drops (task 078: the
//         picker among those, train.ts trainRoad), workers only;
//      4. guard: a demand with an objective's item beside the training's — the fighters are weighed as before (one goes);
//      5. after the visit, its horns and a batch's gold bars banked (no spawn): Second's step is the Gold Sword batch, rule `train`
//         (the fixture's block of 08:55, written by the code before 063 and gone at 14:55, dropped);
//   B. a crafted ingredient is rare only by what it is made of (xp.ts autoRecyclable):
//      6. the Royal Skeleton Pants, Armor, Helmet and the Greater Dreadful Amulet recycle; a gem's ring and the Greater Dreadful
//         Staff (a crystal inside its Dreadful Staff) do not;
//      7. gearcrafting at 35: the Royal Skeleton set is among the picker's candidates; the pick the best of them by rate;
//      8. jewelrycrafting at 35: the Greater Dreadful Amulet is a candidate; the pick stays the Gold Ring (guard).
// On c7d0936 (065) cases 1, 3, 6, 7 and 8 fail; 2 and 5 hold as before, 4 is a guard.  node --import tsx scripts/check-event-train.mts
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { catalog, loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { rank } from "../src/plan/planner/decide";
import { eventDemand, eventMembers, eventOf, eventPlans, spawnOf } from "../src/plan/planner/events";
import { levelOf } from "../src/plan/planner/cost";
import { roleOf } from "../src/plan/planner/roles";
import { stageCraft } from "../src/plan/planner/stage";
import { trainPick } from "../src/plan/planner/train";
import { autoRecyclable } from "../src/plan/xp";
import type { Lane, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = JSON.parse(await readFile("scripts/fixtures/world-2026-12-01-1252.json", "utf8")) as { world: World };
const config = { ...DEFAULTS, ...fx.world.config, on: { ...DEFAULTS.on, ...fx.world.config.on } } as World["config"];
const blocked = { ...fx.world.blocked };
delete blocked["lvl:weaponcrafting:35@Second"]; // 08:55's, the code before 063 (a train step that hunted the demon itself)
const w0: World = { ...fx.world, config, blocked };
const wc = (n: number): World["stages"] => w0.stages!.map((s) => (s.name.startsWith("3") ? { ...s, crafts: { ...s.crafts, weaponcrafting: n } } : s));
const up = (code: string, n: number): World => { const e = spawnOf(eventOf(code)!, w0.now)!; return { ...w0, stages: wc(n), events: [...w0.events, e] }; };
const planOf = (w: World, code: string) => eventPlans(w.events.filter((e) => e.code === code), w)[0];
const fighter = (n: string, w: World): boolean => roleOf(n, w) === "fighter";
const LANES: Lane[] = ["weaponcrafting", "gearcrafting", "jewelrycrafting"];
const holder = (lane: Lane, w: World) => w.characters.find((c) => (w.config.roles[c.name]?.craft ?? []).includes(lane))!;
const cases: [string, boolean, string][] = [];

// ── 1. the Portal, weaponcrafting 35 ──
{
  const w = up("portal_demon", 35), p = planOf(w, "portal_demon");
  const ok = /Demon Horn for weaponcrafting 31 → 32 \(Gold Sword ×\d+\)/.test(p.line) && p.members.length > 0 && p.members.every((m) => !fighter(m.name, w)) && p.others.filter((o) => fighter(o.name, w)).length === 2;
  cases.push(["1. a Portal, weaponcrafting 35: the line names the training, workers go and no fighter", ok, p.line]);
}
// ── 2. at its number ──
{
  const p = planOf(up("portal_demon", 31), "portal_demon");
  cases.push(["2. a Portal, weaponcrafting at its number: no weaponcrafting demand", !/for weaponcrafting /.test(p.line), p.line]);
}
// ── 3. the Bandit Camp ──
{
  const w = up("bandit_camp", 35), p = planOf(w, "bandit_camp");
  const drops = new Set(["lizard_skin", "lizard_eye"]);
  const takes = LANES.filter((l) => { const h = holder(l, w); return levelOf(h, l) < (stageCraft(w, l) ?? 0) && [...drops].some((d) => !!trainPick(l, h, w, undefined, d)); });
  const ok = takes.length > 0 && takes.every((l) => p.line.includes(`for ${l} `)) && p.members.length > 0 && p.members.every((m) => !fighter(m.name, w));
  cases.push(["3. a Bandit Camp, weaponcrafting 35: the line names the trainings whose pickers take its drops, workers go", ok, `pickers on its drops: ${takes.join(", ") || "none"} ‖ ${p.line}`]);
}
// ── 4. guard: an objective beside the training ──
{
  const w = up("portal_demon", 35), e = w.events.find((x) => x.code === "portal_demon")!, d = eventDemand(eventOf("portal_demon")!, w);
  const more = { ...d, items: [...d.items, { what: "500 Demon kills", for: "closing_the_gate", key: "ach:closing_the_gate:0", actions: 1e6, points: 1, hours: 1, fits: true, spawns: 1 }], actions: 1e6 };
  const p = eventMembers(e, w, {}, more);
  cases.push(["4. guard: an objective beside the training — the fighters are weighed as before (one goes)", p.members.some((m) => fighter(m.name, w)), p.members.map((m) => m.name).join(", ")]);
}
// ── 5. after the visit ──
{
  const set: Record<string, number> = { demon_horn: 27, gold_bar: 40 };
  const w: World = { ...w0, stages: wc(35), bank: [...w0.bank.filter((b) => !(b.code in set)), ...Object.entries(set).map(([code, quantity]) => ({ code, quantity }))] };
  const s = rank("Second", w).step;
  const ok = s.reason?.rule === "train" && s.work.kind === "train" && s.work.code === "gold_sword";
  cases.push(["5. 27 horns and 40 gold bars banked: Second's step is the Gold Sword batch, rule train", ok, `[${s.reason?.rule}] ${s.why}`]);
}
// ── 6. the verdicts ──
{
  const want: Record<string, boolean> = { royal_skeleton_pants: true, royal_skeleton_armor: true, royal_skeleton_helmet: true, greater_dreadful_amulet: true, ruby_ring: false, greater_dreadful_staff: false };
  const bad = Object.entries(want).filter(([c, v]) => autoRecyclable(c) !== v);
  cases.push(["6. the Royal Skeleton set and the Greater Dreadful Amulet recycle; a ruby ring and the Greater Dreadful Staff do not", !bad.length, Object.keys(want).map((c) => `${c} ${autoRecyclable(c)}`).join(", ")]);
}
// ── 7, 8. the picker at 35 ──
for (const [n, lane, must, pick] of [[7, "gearcrafting", ["royal_skeleton_pants", "royal_skeleton_armor", "royal_skeleton_helmet"], undefined], [8, "jewelrycrafting", ["greater_dreadful_amulet"], "gold_ring"]] as const) {
  const h0 = holder(lane, w0);
  const w: World = { ...w0, characters: w0.characters.map((c) => (c === h0 ? { ...c, [`${lane}_level`]: 35, [`${lane}_xp`]: 0 } : c)) };
  const h = w.characters.find((c) => c.name === h0.name)!;
  const rows = [...catalog().items.values()].filter((i) => i.craft?.skill === lane && i.craft.level <= 35).map((i) => trainPick(lane, h, w, i.code)).filter((p) => !!p)
    .map((p) => ({ code: p.code, rate: (p.runs * p.xp) / p.hours, cov: p.covered >= Math.min(p.batch, p.runs) })).sort((a, b) => Number(b.cov) - Number(a.cov) || b.rate - a.rate);
  const got = trainPick(lane, h, w)?.code;
  const ok = must.every((c) => rows.some((r) => r.code === c)) && got === (pick ?? rows[0]?.code) && (!!pick || must.includes(got as never));
  cases.push([`${n}. ${lane} at 35: ${must.join(", ")} among the candidates; the pick ${pick ?? "one of them, the best"}`, ok, `pick ${got}; ${rows.map((r) => `${r.code} ${Math.round(r.rate)} XP/h${r.cov ? " (covered)" : ""}`).join(", ")}`]);
}

let bad = 0;
for (const [name, ok, detail] of cases) {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}\n     ${detail}`);
  if (!ok) bad++;
}
console.log(bad ? `${bad} of ${cases.length} cases failed` : `OK (${cases.length} cases)`);
process.exit(bad ? 1 : 0);
