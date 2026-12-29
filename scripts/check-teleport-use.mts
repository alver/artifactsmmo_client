// Task 137: the teleports' `use`, a worker's fallback by the stage, a bids line for a potion's leaf — on the 00:00 snapshot of 12-28
// (scripts/fixtures/world-2026-12-28-0000.json: art_of_teleportation's Recall, Forest Bank and Sandwhisper 0 of 100, Enchanted 56 of 100;
// 13 Enchanted banked, none of the others; Recall 54 on sale at 35, Forest Bank 100 at 159; 2,030 Algae banked, 4 on sale at 16; the
// Enchanted Fairy and the God of the Sun listed, Second a member of both splits), stage 5 as the snapshot holds it:
//   1. unlisted: no input, nothing asked;
//   2. listed (stage 5 adding art_of_teleportation): each potion a target with its input, priced (cost.ts unitSec finite); the needs are
//      objective parents brewed by their recipe — Recall 100, Forest Bank 100, Sandwhisper 100, the Enchanted 44 left above the 13 the
//      listed raid keeps (57; never the dryad's drop);
//   3. the leaves: each potion a `mat:` craft, the Sandwhisper's Swordfish a `src:` leaf never bought (rule 1: a potion's ingredient)
//      and a candidate of Third's (the fishing holder); with the 57 Enchanted banked, nothing of it asked;
//   4. the buy step: on the day Recall ×54 at 35 and Forest Bank ×100 at 159 are more than to make (rule 2); at 5 a unit (a reference of
//      6) the Recall is bought by a worker; with 5 Enchanted banked the brewer (Third) asks the raid's keep once — the row's 39 (20 runs)
//      beside the raid's own 13 (7 runs): 27 Salmon, not 33;
//   5. the step (B): 103 Recall banked — Second (a capped worker the fallback would take) drinks 100, one `use` item, landing on the
//      Spawn; with Second's in flight Fourth drinks no Recall; the 13 Enchanted the raid keeps are never drunk; a drink that ended empty
//      (blocked) is not built again;
//   6. the raid's pull (134): two minutes before the Sun's pull Second's drink step comes back whole — calls of 3 s, the pull's to drop;
//   7. D: with the shop's tasks blocked Second falls to its fallback — Maple Wood; with `fallbacks.Second` fishing it fishes its best spot
//      ("the stage's fallbacks": Trout); Fourth's objective (an open need) stands with the line; a name that is no hero, a skill that is
//      no gathering one, named and left out;
//   8. E: `bids.algae` {max 30, count 3,000} — the ask of 16 bought "for the potions' leaves", the bid line wants the count less the held;
//      with no potion asked (the fighters off, no raid, no stock) nothing.
// On 47b320a cases 2–8 fail. npm run check -- check-teleport-use
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { rank } from "../src/plan/planner/decide";
import { targetsOf } from "../src/plan/planner/targets";
import { unitSec } from "../src/plan/planner/cost";
import { objectiveParents, supplyNeeds } from "../src/plan/planner/supply";
import { itemsOf } from "../src/plan/planner/compile";
import { parseStages } from "../src/plan/planner/stage";
import { PULL_SEC } from "../src/plan/planner/party";
import type { Step, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-28-0000.json", "utf8")) as { world: World }).world;
const ACH = "art_of_teleportation", RECALL = "recall_potion", far = { until: fx.now + 864e5, why: "check" };
type O = { list?: boolean; bank?: Record<string, number>; stage?: (s: NonNullable<World["stages"]>[number]) => object; w?: Partial<World> };
const worldOf = (o: O = {}): World => {
  const want = { magic_sap: 18, ...o.bank }, bank = // task 140: the Sun's kit's sap covered (17 banked of 18) — its craft from the wood is check-sap-craft's
    fx.bank.filter((b) => !(b.code in want)).concat(Object.entries(want).filter(([, q]) => q > 0).map(([code, quantity]) => ({ code, quantity })));
  const stages = fx.stages!.map((s) => (s.name.startsWith("5") ? { ...s, ...(o.list ? { achievements: [...(s.achievements ?? []), ACH] } : {}), ...(o.stage?.(s) ?? {}) } : s));
  return { ...fx, bank, stages, current: {}, config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } }, ...o.w } as World;
};
const cases: [string, boolean, string][] = [];
const mine = (w: World) => targetsOf(w).filter((t) => t.achievement === ACH);
const parents = (w: World, name = "Second") => objectiveParents(w, name, 1e6).filter((p) => p.label === ACH);
const short = (s: Step): string => `${s.reason?.rule}: ${s.key} — ${s.why.slice(0, 150)}`;

{
  const w = worldOf();
  cases.push(["1. unlisted: no input, nothing asked", mine(w).every((t) => !t.inputs?.length) && !parents(w).length, `targets: ${mine(w).length}, parents: ${parents(w).length}`]);
}
const L = worldOf({ list: true });
{
  const ts = mine(L), ps = parents(L), d = Object.fromEntries(ps.map((p) => [p.demand[0][0], p.demand[0][1]]));
  const priced = ts.every((t) => Number.isFinite(unitSec(t, L.characters.find((c) => c.name === "Second")!, L)));
  cases.push(["2. listed: four targets with inputs, priced; the needs brewed, the Enchanted above the raid's keep",
    ts.length === 4 && ts.every((t) => t.inputs?.[0]?.code === (t.work as { code: string }).code) && priced && ps.length === 4 && ps.every((p) => p.made)
      && d.recall_potion === 100 && d.forest_bank_potion === 100 && d.sandwhisper_potion === 100 && d.enchanted_potion === 44 + 13,
    `${ts.map((t) => `${(t.work as { code: string }).code} ${t.left} left`).join(", ")} | priced ${priced} | demand ${JSON.stringify(d)}`]);
}
{
  const ls = supplyNeeds(L, "Second", parents(L), () => 0), keys = ls.map((l) => `${l.key} ${Math.round(l.short)}`);
  const third = rank("Third", L), fish = third.supply.some((c) => c.target.key === "src:swordfish"), m = rank("Second", L).market ?? [];
  const sword = m.find((o) => o.code === "swordfish");
  const E = worldOf({ list: true, bank: { enchanted_potion: 57 } }), le = supplyNeeds(E, "Second", parents(E), () => 0);
  cases.push(["3. the leaves: each potion a craft, the Swordfish fished by Third, never bought; 57 Enchanted banked: none of it asked",
    ["mat:recall_potion 100", "mat:forest_bank_potion 100", "mat:sandwhisper_potion 100", "mat:enchanted_potion 44", "src:swordfish 50"].every((k) => keys.includes(k)) && fish && sword?.rule === 1
      && !le.some((l) => l.key === "mat:enchanted_potion" || l.code === "salmon"),
    `${keys.join(", ")} | Third's src:swordfish ${fish} | Swordfish: rule ${sword?.rule} ${sword?.why ?? ""} | 57 banked: ${le.filter((l) => /enchanted|salmon/.test(l.key)).map((l) => l.key).join(", ") || "none"}`]);
}
{
  const day = rank("Second", L).market ?? [], a = day.find((o) => o.code === RECALL), fb = day.find((o) => o.code === "forest_bank_potion");
  const salmon = rank("Third", worldOf({ list: true, bank: { enchanted_potion: 5 } })).supply.find((c) => c.target.key === "src:salmon");
  const m = L.market!, cheap = worldOf({ list: true, w: { market: { ...m, orders: m.orders.map((o) => (o.code === RECALL ? { ...o, price: 5 } : o)), refs: { ...m.refs, [RECALL]: { price: 6, n: 20, from: "trades", lo: 5, hi: 7 } } } as World["market"] } });
  const s = rank("Second", cheap).step;
  cases.push(["4. the buy step: dearer than its making on the day; at 5 a unit bought by a worker; the brewer asks the raid's keep once",
    [a, fb].every((o) => o?.rule === 2 && /more than to make/.test(o.why)) && s.target === `buy:${RECALL}` && s.reason?.rule === "market" && salmon?.target.left === 27,
    `day: ${[a, fb].map((o) => `rule ${o?.rule} ${o?.why ?? "no line"}`).join("; ")} | at 5: ${short(s)} | 5 Enchanted: Third's Salmon ${salmon?.target.left}`]);
}
{
  const B = worldOf({ list: true, bank: { [RECALL]: 103 } }), s = rank("Second", B).step, ch = B.characters.find((c) => c.name === "Second")!;
  const items = s.work.kind === "use" ? itemsOf(s, ch) : [];
  const inFlight: World = { ...B, current: { Second: s } }, f = rank("Fourth", inFlight).step;
  const K = worldOf({ list: true, w: { blocked: { ...fx.blocked, "src:tasks_coin@Second": far } } }), k = rank("Second", K).step;
  const X = worldOf({ list: true, bank: { [RECALL]: 103 }, w: { blocked: { ...fx.blocked, [`ach:${ACH}:0@Second`]: far } } }), x = rank("Second", X).step;
  cases.push(["5. the step: Second drinks 100 Recall, one use item, landing on the Spawn; Fourth none beside it; the raid's 13 Enchanted kept",
    s.reason?.rule === "drink" && s.target === `ach:${ACH}:0` && s.units === 100 && items.length === 1 && items[0].kind === "use" && (items[0] as { quantity: number }).quantity === 100
      && s.place?.x === 0 && s.place?.y === 0 && /^worker, at the cap: drink: /.test(s.why) && !(f.reason?.rule === "drink" && f.target === s.target) && k.reason?.rule !== "drink" && x.target !== s.target,
    `${short(s)} | items ${JSON.stringify(items.map((i) => [i.kind, (i as { quantity?: number }).quantity]))} at ${JSON.stringify(s.place)} | Fourth: ${short(f)} | 13 Enchanted: ${short(k)} | blocked: ${short(x)}`]);
}
{
  // at that hour its today's rule takes Tasks Coins Fan: blocked, so the drink is what the pull meets
  const next = fx.raids!.god_of_the_sun.next, B = worldOf({ list: true, bank: { [RECALL]: 103 }, w: { now: next - PULL_SEC * 1000 - 120_000, blocked: { ...fx.blocked, "ach:tasks_coins_fan:0@Second": { ...far, until: next } } } }), s = rank("Second", B).step;
  cases.push(["6. the raid's pull: two minutes before it the drink step comes back whole (short calls, the pull's to drop)",
    s.reason?.rule === "drink" && s.units === 100 && !/raid's pull/.test(s.why), short(s)]);
}
{
  const blocked = { blocked: { ...fx.blocked, "src:tasks_coin@Second": far } };
  const a = rank("Second", worldOf({ w: blocked })).step, b = rank("Second", worldOf({ w: blocked, stage: () => ({ fallbacks: { Second: "fishing" } }) })).step;
  const f0 = rank("Fourth", worldOf()).step, f1 = rank("Fourth", worldOf({ stage: () => ({ fallbacks: { Fourth: "fishing" } }) })).step;
  const raw = { stages: [{ name: "5", fighters: 50, fallbacks: { Second: "fishing", Nobody: "fishing", Fourth: "cooking" } }] }, p = parseStages(JSON.stringify(raw), fx.characters.map((c) => c.name));
  cases.push(["7. D: the fallback fishes where the stage names it, the need stands, a bad line named and left out",
    a.reason?.rule === "fallback" && a.target === "fallback:woodcutting" && b.reason?.rule === "fallback" && b.target === "fallback:fishing" && /the stage's fallbacks\): Trout at fishing 26/.test(b.why)
      && f0.key === f1.key && f0.reason?.rule !== "fallback" && JSON.stringify(p.stages[0].fallbacks) === JSON.stringify({ Second: "fishing" }) && p.unknown.some((u) => u.endsWith("fallbacks.Nobody (not a hero)")) && p.unknown.some((u) => u.endsWith("fallbacks.Fourth (not a gathering skill)")),
    `without: ${short(a)} | with: ${short(b)} | Fourth: ${f0.key} / ${f1.key} | parsed ${JSON.stringify(p.stages[0].fallbacks)}; ${p.unknown.join("; ")}`]);
}
{
  const algae = (s: NonNullable<World["stages"]>[number]) => ({ bids: { ...s.bids, algae: { max: 30, count: 3000 } } });
  // task 139 (C): the raids' kept potions as before its "one more" (each record one less) — the Red Dragon's belt, the Algae's asker
  const was = Object.fromEntries(Object.entries(fx.raids ?? {}).map(([k, x]) => [k, { ...x, ...(x.played ? { played: x.played.map((n) => Math.max(0, n - 1)) } : {}) }]));
  const r = rank("Second", worldOf({ stage: algae, w: { raids: was } })), line = (r.bids ?? []).find((b) => b.code === "algae");
  const held = fx.bank.find((b) => b.code === "algae")!.quantity;
  const none = rank("Second", worldOf({ stage: algae, w: { raids: undefined, stocks: {}, config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on, First: false, Fifth: false } } as World["config"] } }));
  const nl = (none.bids ?? []).find((b) => b.code === "algae");
  cases.push(["8. E: the Algae's ask bought under max, its bid wants the count less the held; no potion asked: nothing",
    r.step.target === "buy:algae" && /at most 30 each\).*for the potions' leaves$/.test(r.step.why) && line?.for === "the potions' leaves" && line.why.includes(`×${3000 - held - 4} wanted`)
      && none.step.target !== "buy:algae" && nl?.for !== "the potions' leaves",
    `${short(r.step)} | bid: ${line ? `${line.for}: ${line.why.slice(0, 100)}` : "none"} | none asked: ${none.step.key}, bid ${nl ? `${nl.for}: ${nl.why.slice(0, 80)}` : "none"}`]);
}

let failed = 0;
for (const [name, ok, detail] of cases) {
  if (!ok) failed++;
  console.log(`${ok ? "ok  " : "FAIL"} ${name}: ${detail}`);
}
console.log(`check-teleport-use: ${cases.length - failed} of ${cases.length} cases ok`);
process.exit(failed ? 1 : 0);
