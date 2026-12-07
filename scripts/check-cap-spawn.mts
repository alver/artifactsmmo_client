// Task 088: at the cap the workers go to a training's spawn beside the fighters — on the live World of 12-06 10:27 UTC
// (scripts/fixtures/world-2026-12-06-1027.json: First and Fifth 50, three minutes after the Bandit Camp of 09:24, whose plan sent
// the two 50s for 273 of 3,880 kills and kept every worker out as "the hunter"), a Bandit Camp up, nothing running:
//   1. the demand (the weaponcrafting training's skins to the gate, ~3,700 kills): First and Fifth first, then the workers free to
//      come, the most actions first, each with its kills;
//   2. 20 kills asked: the fighters alone, no worker ("a worker: a fighter at the cap is admitted (the hunter)");
//   3. Third on the raid's kit's step (no Greater Health banked, the raid's window within 36 h): it stays and the line says why;
//      Second and Fourth go;
//   4. the listed raid opening before the spawn ends: its members stay — the 50s (as on 087) and its third (Fourth) — the other
//      workers go;
//   5. a Cult of Darkness spawn: the members as on 087 (pinned: 40febf8 on this World);
//   6. a World below the cap (scripts/fixtures/world-2026-12-03-0000.json: First 47, Fifth 46), a Bandit Camp and a Portal up:
//      every member as on 087 (pinned; task 090, a fight on the HP in hand eating its loss's share of a unit: Second's camp kills
//      77 → 154, the Portal's Third 100 → 110 and its second member Fourth (110) for Second (64); task 091, a craft's XP in its set:
//      the smaller demand needs no Fourth).
// On 40febf8 (087) cases 1, 3 and 4 fail; 2, 5 and 6 hold.
// node --import tsx scripts/check-cap-spawn.mts [debug]
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { rank } from "../src/plan/planner/decide";
import { eventDemand, eventMembers, eventOf, spawnOf } from "../src/plan/planner/events";
import type { EventPlan } from "../src/plan/planner/events";
import type { World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const debug = process.argv[2] === "debug";
const load = async (f: string): Promise<World> => (JSON.parse(await readFile(`scripts/fixtures/${f}`, "utf8")) as { world: World }).world;
const live = await load("world-2026-12-06-1027.json"), low = await load("world-2026-12-03-0000.json");
type O = { bank?: Record<string, number>; current?: World["current"]; raids?: World["raids"] };
const worldOf = (fx: World, o: O = {}): World => {
  const want = o.bank ?? {}, bank = fx.bank.filter((b) => !(b.code in want)).concat(Object.entries(want).filter(([, q]) => q > 0).map(([code, quantity]) => ({ code, quantity })));
  return { ...fx, bank, current: o.current ?? {}, raids: o.raids ?? fx.raids, market: undefined, config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"] };
};
const up = (w: World, code: string, small?: number): EventPlan => {
  const e = spawnOf(eventOf(code)!, w.now)!, we = { ...w, events: [...w.events, e] };
  if (small == null) return eventMembers(e, we);
  const d = eventDemand(eventOf(code)!, we), items = d.items.map((i) => ({ ...i, actions: Math.min(i.actions, small) }));
  return eventMembers(e, we, {}, { ...d, items, actions: Math.min(d.actions, small) });
};
const FIGHTERS = ["First", "Fifth"], WORKERS = ["Second", "Third", "Fourth"];
const names = (p: EventPlan): string[] => p.members.map((m) => m.name);
const why = (p: EventPlan, n: string): string => p.others.find((o) => o.name === n)?.why ?? "";
const kills = (p: EventPlan): string => p.members.map((m) => `${m.name} ${Math.round(m.actions ?? 0)}`).join(", ");
const tail = (p: EventPlan): string => p.line.slice(p.line.indexOf("members:"));
const cases: [string, boolean, string][] = [];

{
  const p = up(worldOf(live), "bandit_camp"), m = names(p), ws = p.members.filter((x) => WORKERS.includes(x.name));
  const firstW = m.findIndex((n) => WORKERS.includes(n)), fighters = m.filter((n) => FIGHTERS.includes(n));
  // the most actions first, each on the pool the members before it left: the first worker brings the most of the three
  const order = ws.every((x) => (x.actions ?? 0) <= (ws[0].actions ?? 0) + 1e-9);
  cases.push(["1. the camp's demand: First and Fifth first, then the workers free to come, the most actions first, each with its kills",
    fighters.length === 2 && firstW === 2 && ws.length === 3 && order && ws.every((x) => (x.actions ?? 0) >= 5 && /^≈\d+ kills in \d+ min/.test(x.why)) && p.demand.actions > 1000,
    `demand ${Math.round(p.demand.actions)} kills · ${tail(p)}`]);
}
{
  const p = up(worldOf(live), "bandit_camp", 20), m = names(p);
  cases.push(["2. 20 kills asked: the fighters alone, no worker (the hunter)", m.length > 0 && m.every((n) => FIGHTERS.includes(n)) && WORKERS.every((n) => why(p, n) === "a worker: a fighter at the cap is admitted (the hunter)"), tail(p)]);
}
{
  const w0 = worldOf(live, { bank: { greater_health_potion: 0 } }), s = rank("Third", w0).step;
  const p = up(worldOf(live, { bank: { greater_health_potion: 0 }, current: { Third: s } }), "bandit_camp"), m = names(p);
  cases.push(["3. Third on the raid's kit's step: it stays, the line says why; Second and Fourth go",
    /^worker, the raid's kit: /.test(s.why) && !m.includes("Third") && /the raid's kit/.test(why(p, "Third")) && ["Second", "Fourth"].every((n) => m.includes(n)),
    `Third: [${s.reason?.rule}] ${s.target} parent ${s.parent} — ${s.why.slice(0, 100)} · ${tail(p)}`]);
}
{
  const r = live.raids!.enchanted_fairy, raids = { enchanted_fairy: { ...r, next: live.now + 30 * 60_000 } };
  const p = up(worldOf(live, { raids }), "bandit_camp"), m = names(p);
  cases.push(["4. the listed raid opening before the spawn ends: its members stay (the 50s, its third Fourth), the other workers go",
    !m.some((n) => FIGHTERS.includes(n)) && !m.includes("Fourth") && /the raid/.test(why(p, "Fourth")) && ["Second", "Third"].every((n) => m.includes(n)), tail(p)]);
}
// pinned: 40febf8 (087) on these Worlds — the members in order, their kills rounded
const PIN_EMP = "Fifth 16, First 13";
// task 091 (B): the demand counts the trainings' runs in their craft sets' wisdom (×1.3–1.45 fewer): two members bring it, Fourth
// is "not needed" (090: Second 154, Third 151, Fourth 68 · Third 110, Fourth 110)
const PIN_LOW: Record<string, string> = { bandit_camp: "Second 154, Third 151", portal_demon: "Third 110" };
{
  const p = up(worldOf(live), "cult_of_darkness");
  cases.push(["5. a Cult of Darkness spawn: the members as on 087", kills(p) === PIN_EMP, `${kills(p) || "none"} (087: ${PIN_EMP}) · ${tail(p).slice(0, 300)}`]);
}
{
  const ps = Object.keys(PIN_LOW).map((c) => [c, up(worldOf(low), c)] as const);
  cases.push(["6. below the cap (12-03): every member as on 091", ps.every(([c, p]) => kills(p) === PIN_LOW[c]), ps.map(([c, p]) => `${c}: ${kills(p) || "none"} (091: ${PIN_LOW[c] || "none"})`).join(" · ")]);
  if (debug) for (const [, p] of ps) console.log(p.line);
}

let failed = 0;
for (const [name, ok, detail] of cases) { if (!ok) failed++; console.log(`${ok ? "ok  " : "FAIL"} ${name}\n     ${detail}`); }
console.log(failed ? `check-cap-spawn: ${failed} of ${cases.length} failed` : `check-cap-spawn: ${cases.length} cases ok`);
process.exit(failed ? 1 : 0);
