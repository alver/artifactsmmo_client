// A spawn's only hand, a listed piece's event drop, a worker's free hours — on the live copy of 12-21 14:35 UTC
// (scripts/fixtures/copy-2026-12-21-1435.json) with the lab clean (Rosenblood's room open), weaponcrafting 50, three Cultist Cloaks and
// the farm's potions banked, no raid, and a scratch stage 5:
//   1. the farm (elementary_book, magic_harvester listed) with no spawn up: First takes Second and Fourth (the party of the day);
//   2. the Magic Apparition up: Second is the only one of woodcutting 35 — the farm leaves Second there and says so, First plays with
//      another; Second's own decision joins no farm; the same (2b) while Second gathers for a spawn's stock;
//   3. the same spawn with a second woodcutter of 35 (Fifth): Second is not its only member, the farm takes Second as in 1;
//   4. the Adamantite Sword listed, no Marauder Hand held, the stage's `alone` for the Sea Marauder: the island's spawn is attended for
//      the hands with that belt and the fare, the spawn up as before it — and the piece stays asked;
//   5. `bids.marauder_hand` listed, nobody trading it (no order, no trade): a bid at the line's max for the piece's hands beside its
//      spawns; the spawn up, the bid stays wanted;
//   6. without the `alone` line for it: no fare, nobody goes — as before;
//   7. a worker at its fallback (Second, nothing asks its maple) with tasks_coins_fan open: its monsters task instead, turned in at the
//      master; 8. none once the counter is done; 9. none where a listed objective asks the lane's product; 10. task 125 (D): a
//      dead task (one it is not admitted to) cancelled for one coin at the master, a monsters task taken; 10b. the bank at COIN_FLOOR, or
//      10c. three cancels today: the fallback, no visit (on 89b1d64 10 is the fallback);
//   11. the stage's `hands` (Fourth: woodcutting 35): Fourth's free hours train it; without the line its lone fight, as before.
// On d8ee112: 2, 2b, 4, 5, 7 and 11 fail.
//   npm run check -- check-only-hand
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { catalog, loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { stocksOf } from "../src/plan/planner/consumables";
import { rank } from "../src/plan/planner/decide";
import { eventMembers, eventOf, spawnOf } from "../src/plan/planner/events";
import { gearPieces } from "../src/plan/planner/gear";
import type { Stage, Step, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/copy-2026-12-21-1435.json", "utf8")) as { world: World }).world;
const withBank = (w: World, add: Record<string, number>): World => ({ ...w, bank: [...w.bank.filter((b) => !(b.code in add)), ...Object.entries(add).filter(([, q]) => q > 0).map(([code, quantity]) => ({ code, quantity }))] });
const done = (w: World, code: string): World => ({ ...w, achievements: w.achievements.map((a) => (a.code === code ? { ...a, completed_at: "2026-12-20T00:00:00Z", objectives: a.objectives.map((o) => ({ ...o, progress: o.total })) } : a)) });
const who = (w: World, name: string, f: Record<string, unknown>): World => ({ ...w, characters: w.characters.map((c) => (c.name === name ? { ...c, ...f } : c)) });
const base = withBank(who(done({ ...fx, current: {}, blocked: {}, away: undefined, inside: undefined, bankSlots: 500, market: undefined, events: [], raids: undefined, raidPlans: undefined, config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"] }, "clean_the_lab"), "Second", { weaponcrafting_level: 50 }),
  { feather: 0, cultist_cloak: 3, greater_health_potion: 400, health_boost_potion: 400, fire_res_potion: 400, health_splash_potion: 600, star_dust: 0 }); // task 124: no dust, no star trip ahead of the rules tested
const last = fx.stages!.at(-1)!, quiet: Partial<Stage> = { pieces: [], alone: {}, bids: {}, offers: {}, party: { ...last.party!, raids: [] } };
const staged = (w: World, f: Record<string, unknown>): World => ({ ...w, stages: w.stages!.map((s) => (s.name === last.name ? { ...s, ...quiet, ...f } as Stage : s)) });
const passed = (w: World): World => ({ ...w, stocks: stocksOf(w) });
const step = (w: World, name: string) => rank(name, passed(w)).step;
const up = (w: World, code: string): World => ({ ...w, events: [spawnOf(eventOf(code)!, w.now)!] });
const cases: [string, boolean, string][] = [];
const party = (s: ReturnType<typeof step>): string[] => (s.party?.members ?? []).map((m) => (m as { name: string }).name);

{
  const F = staged(base, { achievements: ["elementary_book", "magic_harvester"] }), A = up(F, "magic_apparition");
  const dated = { ...step(F, "Fourth"), character: "Second", target: "src:nettle_leaf", work: { kind: "gather", resource: "nettle", drop: "nettle_leaf" }, parent: "stock:health_boost_potion", reason: { rule: "need", goal: "", because: [], limits: [] } } as unknown as Step;
  const sd = step({ ...A, current: { Second: dated } }, "First");
  const s1 = step(F, "First"), s2 = step(A, "First"), own = step(A, "Second"), s3 = step(who(A, "Fifth", { woodcutting_level: 35 }), "First");
  cases.push(["1. no spawn up: the farm with Second and Fourth", s1.reason?.rule === "farm" && party(s1).includes("Second"), `${s1.key} ${party(s1)}`]);
  cases.push(["2. the Magic Apparition up: the farm leaves its only member there, and says so", s2.reason?.rule === "farm" && !party(s2).includes("Second") && /Second is the Magic Apparition's only member until \d\d:\d\dZ/.test(s2.why) && !own.party,
    `${s2.key} ${party(s2)} — ${(/Second is[^);]*/.exec(s2.why) ?? ["not said"])[0]} | Second: ${own.key}`]);
  cases.push(["2b. the same with Second at a gather for a spawn's stock", sd.reason?.rule === "farm" && !party(sd).includes("Second") && /Second is the Magic Apparition's only member/.test(sd.why), `${sd.key} ${party(sd)}`]);
  cases.push(["3. a second woodcutter of 35: Second is not its only member", party(s3).includes("Second"), `${s3.key} ${party(s3)}`]);
}
{
  const market = { ...fx.market!, orders: [], buys: [], spent: 0, refs: { marauder_hand: null } } as unknown as World["market"];
  const alone: Record<string, string[]> = { ...last.alone, dusk_beetle: ["greater_health_potion", "health_boost_potion"] };
  const H = (f: Record<string, unknown>): World => withBank(staged({ ...base, market }, { achievements: ["closing_the_gate"], pieces: ["adamantite_sword"], alone, ...f }), { marauder_hand: 0 });
  const goes = (w: World) => { const e = spawnOf(eventOf("attacking_the_island")!, w.now)!; return eventMembers(e, { ...w, events: [e] }); };
  const W = H({}), p = goes(W), first = p.members[0], asked = [W, up(W, "attacking_the_island")].map((w) => gearPieces(w, "").has("adamantite_sword"));
  cases.push(["4. the island's spawn attended for the listed piece's hands: the stage's belt, the fare — up or not, the piece asked", asked.every(Boolean) && !!first && (first.take?.greater_health_potion ?? 0) > 0 && (first.fare ?? 0) > 0 && p.demand.items.some((i) => i.key === "gear:adamantite_sword" && !!i.piece),
    `asked ${asked} | ${p.line.slice(p.line.indexOf("demand"), p.line.indexOf("demand") + 330)}`]);
  const B = H({ bids: { marauder_hand: { max: 500, count: 12 } } }), bid = [B, up(B, "attacking_the_island")].map((w) => (rank("Second", passed(w)).bids ?? []).find((b) => b.code === "marauder_hand"));
  cases.push(["5. its bid at the line's max beside the spawns, the spawn up or not", bid.every((b) => b?.act === "place" && b.price === 500 && b.units === 3), bid.map((b) => `${b?.act ?? "-"} ×${b?.units} at ${b?.price}: ${b?.why}`).join(" | ").slice(0, 420)]);
  const { sea_marauder: _, ...rest } = alone, n = goes(H({ alone: rest }));
  cases.push(["6. no `alone` line for the Sea Marauder: nobody sails", !n.members.length, n.line.slice(n.line.indexOf(" — "), n.line.indexOf(" — ") + 160)]);
}
{
  const F = (w: World, f: Record<string, unknown> = {}): World => staged(w, { achievements: ["professional_miner"], ...f });
  // task 129 (A): the bank's items kept from the items tasks (`taskKeep` every code), so rule `task` takes its monsters task as before
  const noItems = (w: World): World => ({ ...w, taskKeep: Object.fromEntries([...catalog().tasks.values()].filter((x) => x.type === "items").map((x) => [x.code, 1e9])) });
  const t = step(F(noItems(base)), "Second"), d = step(F(done(base, "tasks_coins_fan")), "Second");
  cases.push(["7. a worker at its fallback, the counter open: its monsters task, turned in at the master", t.reason?.rule === "task" && t.target === "src:tasks_coin" && t.visit?.at === "end" && !t.toll, `${t.key} ×${t.units} — ${t.why.slice(0, 200)}`]);
  cases.push(["8. the counter done: the fallback", d.reason?.rule === "fallback", d.key]);
  const lum: World = { ...base, achievements: base.achievements.map((a) => (a.code === "professional_lumberjack" ? { ...a, completed_at: null, objectives: a.objectives.map((o) => ({ ...o, progress: 0 })) } : a)) };
  const n = step(F(lum, { achievements: ["professional_lumberjack"] }), "Second");
  cases.push(["9. a listed objective asks the lane's product: its gather", n.target !== "src:tasks_coin" && n.work.kind === "gather", `${n.key} — ${n.why.slice(0, 120)}`]);
  const f = step(F(noItems(who(base, "Second", { task: "fennec", task_type: "monsters", task_progress: 0, task_total: 93 }))), "Second");
  cases.push(["10. a dead task: cancelled for a coin at the master, another taken", f.reason?.rule === "task" && f.work.kind === "task" && f.visit?.cancel === "fennec" && /1 of 3 cancels today/.test(f.why), `${f.key} — ${f.why.slice(0, 220)}`]);
  const dead = F(noItems(who(base, "Second", { task: "fennec", task_type: "monsters", task_progress: 0, task_total: 93 })));
  const floor = step({ ...dead, bank: [...dead.bank.filter((b) => b.code !== "tasks_coin"), { code: "tasks_coin", quantity: 5 }] }, "Second");
  const three = step({ ...dead, cancels: { day: new Date(dead.now).toISOString().slice(0, 10), by: { Second: 3 } } }, "Second");
  cases.push(["10b. the bank at COIN_FLOOR: the fallback, no visit", floor.reason?.rule === "fallback" && !floor.visit, floor.key]);
  cases.push(["10c. three cancels today: the fallback, no visit", three.reason?.rule === "fallback" && !three.visit, three.key]);
  const h = step(F(base, { hands: { Fourth: { woodcutting: 35 } } }), "Fourth"), l = step(F(base), "Fourth");
  cases.push(["11. the stage's `hands`: Fourth's free hours train woodcutting; without it its lone fight", h.reason?.rule === "hand" && h.target === "lvl:woodcutting:30" && h.work.kind === "gather" && l.reason?.rule === "lone", `${h.key} — ${h.why.slice(0, 140)} | ${l.key}`]);
}

let failed = 0;
for (const [name, ok, detail] of cases) {
  if (!ok) failed++;
  console.log(`${ok ? "ok  " : "FAIL"} ${name}: ${detail}`);
}
console.log(`check-only-hand: ${cases.length - failed} of ${cases.length} cases ok`);
process.exit(failed ? 1 : 0);
