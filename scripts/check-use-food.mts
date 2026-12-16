// Task 110 (D): the foods an achievement asks — on the live copy of 12-14 14:06 UTC (scripts/fixtures/world-2026-12-14-1406.json:
// gourmet_chef's Fish Soup 0 of 300 and Mushroom Soup 179 of 300, eat_the_forbidden_fruit's Corrupted Fruit 0 of 100, 51 Corrupted
// Gems banked; the copy's steps in flight), the stage as it stands:
//   1. unlisted: the five first decisions equal c879541's but Fourth's (task 117: `short`, adamantite_mastery's bars from the bank);
//   2. listed (a scratch stage 5 adding gourmet_chef and eat_the_forbidden_fruit): each food a target with its input, priced
//      (cost.ts unitSec finite: the item's codeSec and its eating); carnivore stays locked; the needs are objective parents — Fish Soup
//      300, Mushroom Soup 121, Corrupted Fruit 100, less the banked and the bagged;
//   3. the kitchen: the bank's raw (30 Milk Bucket, Salmon and Trout; 40 Mushroom) cooked for them, in its order — "the kitchen: Fish
//      Soup ×n from the bank's raw — for gourmet_chef: 300 to eat, 0 held", then the Mushroom Soup; unlisted, the cook ahead's alone;
//   4. the leaves: the Milk Bucket a capped fighter's kill (the Cow, rule `objective`); the Mushroom a kill leaf (the Mushmush); the
//      fruit a trade at the Cultist Wizard (a `mat:` leaf, its gems the bank's, the rest the event's drop);
//   5. the eaters' take: Fish Soup banked, a fighter's kill step that eats takes it ahead of the salmon; a spawn's trip lists it first;
//      the executor's bite takes it where the deficit covers a unit (plan/consumables.ts biteOf), none on a full bar;
//   6. the count to done: the forward model counts the soups a step eats (First's kill step at the Bat with Fish Soup banked, played).
// On c879541 cases 2–6 fail. npm run check -- check-use-food
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { rank } from "../src/plan/planner/decide";
import { targetsOf } from "../src/plan/planner/targets";
import { unitSec } from "../src/plan/planner/cost";
import { objectiveParents } from "../src/plan/planner/supply";
import { advance } from "../src/plan/planner/forward";
import { biteOf } from "../src/plan/consumables";
import * as C from "../src/plan/planner/consumables";
import type { Character } from "../src/types/api";
import type { Step, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-14-1406.json", "utf8")) as { world: World }).world;
const LIST = ["gourmet_chef", "eat_the_forbidden_fruit"];
const worldOf = (o: { list?: boolean; bank?: Record<string, number>; current?: World["current"] } = {}): World => {
  const want = o.bank ?? {}, bank = fx.bank.filter((b) => !(b.code in want)).concat(Object.entries(want).filter(([, q]) => q > 0).map(([code, quantity]) => ({ code, quantity })));
  const stages = fx.stages!.map((s) => (s.name.startsWith("5") && o.list ? { ...s, achievements: [...(s.achievements ?? []), ...LIST] } : s));
  let w = { ...fx, bank, stages, current: o.current ?? fx.current, config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } } as World;
  for (let i = 0; i < 2; i++) w = { ...w, stocks: C.stocksOf(w) };
  return w;
};
const but = (w: World, n: string): World => ({ ...w, current: Object.fromEntries(Object.entries(w.current).filter(([k]) => k !== n)) });
const said = (s: Step): string => `${s.character} [${s.reason?.rule}] ${s.target} ${s.units} — ${s.why.slice(0, 150)}`;
const cases: [string, boolean, string][] = [];
const NAMES = ["First", "Second", "Third", "Fourth", "Fifth"];

// ── 1. unlisted: as on c879541 ──
{
  // task 117 (C): Fourth's need gives way to adamantite_mastery's bars the bank feeds in part (rule `short`, ahead of the needs)
  const PIN = "First|train-ahead|src:bat_heart|82 · Second|lone|lvl:combat:44|58 · Third|market|offer:magical_cure|3 · Fourth|short|ach:adamantite_mastery:0|346 · Fifth|train-gather|mat:mithril_bar|5";
  const w = worldOf(), got = NAMES.map((n) => { const s = rank(n, but(w, n)).step; return `${n}|${s.reason?.rule}|${s.target}|${s.units}`; }).join(" · ");
  cases.push(["1. unlisted: the five first decisions as on c879541 but Fourth's (117's short)", got === PIN, `${got}${got === PIN ? "" : `\n     c879541: ${PIN}`}`]);
}
// ── 2. listed: the targets, their prices, the needs ──
const L = worldOf({ list: true, current: {} });
{
  const ts = targetsOf(L).filter((t) => t.work.kind === "use");
  const first = L.characters.find((c) => c.name === "First")!;
  const by = (code: string) => ts.find((t) => t.work.kind === "use" && t.work.code === code);
  const foods = ["fish_soup", "mushroom_soup", "corrupted_fruit"].map((c) => [c, by(c)] as const);
  const priced = foods.map(([c, t]) => `${c} ${t ? `left ${t.left}, input ${t.inputs?.map((i) => `${i.code} ×${i.per} (${i.source.kind})`).join("") ?? "none"}, ${Math.round(unitSec(t, first, L))} s a unit` : "none"}`);
  const ps = objectiveParents(L, "Third", 1e6).filter((p) => LIST.includes(p.label));
  const demand = Object.fromEntries(ps.flatMap((p) => p.demand));
  const carnivore = targetsOf(L).some((t) => t.achievement === "carnivore");
  cases.push(["2. listed: each food a target with its input, priced; the needs the units left less the banked; carnivore not listed",
    foods.every(([, t]) => !!t?.inputs?.length && Number.isFinite(unitSec(t, first, L))) && demand.fish_soup === 300 && demand.mushroom_soup === 121 && demand.corrupted_fruit === 100 && !carnivore,
    `${priced.join(" · ")}\n     parents: ${ps.map((p) => `${p.key} ${JSON.stringify(p.demand)} ${p.hours.toFixed(1)} h`).join(" · ")}`]);
}
// ── 3. the kitchen ──
{
  const raw = worldOf({ list: true, current: {}, bank: { milk_bucket: 30, salmon: 30, trout: 30, mushroom: 40 } });
  const c1 = C.stockCook(raw, "Third");
  const w2 = worldOf({ list: true, current: {}, bank: { milk_bucket: 0, trout: 0, mushroom: 40 } }), c2 = C.stockCook(w2, "Third");
  const unl = C.stockCook(worldOf({ current: {}, bank: { milk_bucket: 30, salmon: 30, trout: 30, mushroom: 40 } }), "Third");
  cases.push(["3. the kitchen: the Fish Soup for gourmet_chef from the bank's raw, in its order; the Mushroom Soup next; unlisted none",
    c1?.code === "fish_soup" && c1.ahead === "for gourmet_chef: 300 to eat, 0 held" && c2?.code === "mushroom_soup" && !/for gourmet_chef/.test(unl?.ahead ?? ""),
    `listed: ${JSON.stringify(c1)} · no milk: ${JSON.stringify(c2)} · unlisted: ${JSON.stringify(unl)}`]);
  // task 112: the soup's trout short, its salmon banked — the cook ahead leaves the salmon (unlisted it cooks it)
  const sal = { milk_bucket: 30, trout: 0, mushroom: 0, salmon: 30 };
  const k1 = C.stockCook(worldOf({ list: true, current: {}, bank: sal }), "Third"), k2 = C.stockCook(worldOf({ current: {}, bank: sal }), "Third");
  cases.push(["3b. the cook ahead leaves the raw the listed soup's runs ask: no Cooked Salmon while the Fish Soup's Trout is short; unlisted the salmon is cooked",
    k1?.code !== "cooked_salmon" && k2?.code === "cooked_salmon", `listed: ${JSON.stringify(k1)} · unlisted: ${JSON.stringify(k2)}`]);
}
// ── 4. the leaves ──
{
  const f = rank("First", L).step, wM = worldOf({ list: true, current: {}, bank: { milk_bucket: 200 } }), fM = rank("First", wM).step;
  const leaves = new Set<string>();
  for (const n of NAMES) for (const c of rank(n, L).supply) leaves.add(`${n}:${c.target.key}`);
  const fruit = [...leaves].filter((k) => k.endsWith(":mat:corrupted_fruit"));
  cases.push(["4. the leaves: the Milk Bucket the capped fighter's (the Cow, objective); with milk banked the Mushroom (the Mushmush); the fruit a trade",
    f.target === "src:milk_bucket" && f.reason?.rule === "objective" && f.work.kind === "kill" && f.work.monster === "cow" && fM.target === "src:mushroom" && fM.work.kind === "kill" && fM.work.monster === "mushmush" && fruit.length > 0,
    `${said(f)} · milk banked: ${said(fM)} · the fruit's trade a candidate of ${fruit.map((k) => k.split(":")[0]).join(", ")}`]);
}
// ── 5. the eaters' take ──
{
  const soup = { fish_soup: 200, cooked_salmon: 300 };
  const fe = (list: boolean) => { const w = worldOf({ list, current: {}, bank: soup }); return { w, fd: C.foodsTake(w, w.characters.find((c) => c.name === "First")!, "bat", 60) }; };
  const a = fe(true), b = fe(false);
  const ch = { ...fx.characters.find((c) => c.name === "First")!, inventory: [{ slot: 1, code: "fish_soup", quantity: 5 }, { slot: 2, code: "cooked_salmon", quantity: 5 }] } as Character;
  const bite = (first?: Set<string>, deficit = 1250) => biteOf(ch, deficit, undefined, first);
  const set = new Set(["fish_soup"]);
  cases.push(["5. the eaters' take: the trip's food the Fish Soup first; the bite the listed food where the deficit covers a unit, none on a full bar",
    Object.keys(a.fd)[0] === "fish_soup" && Object.keys(b.fd)[0] !== "fish_soup" && bite()?.code === "cooked_salmon" && bite(set)?.code === "fish_soup" && bite(set, 450)?.code === "cooked_salmon" && !bite(set, 0),
    `trip at the Bat, listed: ${JSON.stringify(a.fd)} · unlisted: ${JSON.stringify(b.fd)} · bite at 1,250: ${JSON.stringify(bite())} → listed ${JSON.stringify(bite(set))}; at 450 ${JSON.stringify(bite(set, 450))}; full ${JSON.stringify(bite(set, 0) ?? null)}`]);
}
// ── 6. the count to done: the forward model ──
{
  // the Milk Bucket banked (the objective's kill leaf covered): First's step is the Bat's, its take the Fish Soup
  const w = worldOf({ list: true, current: {}, bank: { fish_soup: 300, milk_bucket: 200, mushroom: 400 } }), s = rank("First", w).step;
  const prog = (x: World): number => x.achievements.find((a) => a.code === "gourmet_chef")!.objectives.find((o) => o.target === "fish_soup")!.progress;
  const after = advance({ ...w, events: [] }, s), ate = 300 - (after.bank.find((b) => b.code === "fish_soup")?.quantity ?? 0);
  cases.push(["6. the count to done: the forward model counts the Fish Soup a step eats", (s.withdraw?.fish_soup ?? 0) > 0 && ate > 0 && Math.abs(prog(after) - ate) < 1e-6,
    `${said(s)} (take ${JSON.stringify(s.withdraw)}) — played: ${ate.toFixed(1)} eaten, gourmet_chef's Fish Soup ${prog(w)} → ${prog(after).toFixed(1)} of 300`]);
}

let failed = 0;
for (const [name, pass, s] of cases) { console.log(`${pass ? "ok  " : "FAIL"} ${name}: ${s}`); if (!pass) failed++; }
console.log(failed ? `check-use-food: ${failed} of ${cases.length} failed` : `check-use-food: ${cases.length} cases ok`);
process.exit(failed ? 1 : 0);
