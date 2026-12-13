// Task 107 (C, D): a boss farmed with the workers, and the farm's potions. On the live copy of 12-13 12:57 UTC
// (scripts/fixtures/world-2026-12-13-1257.json: First and Fifth 50, Second 40, Fourth 39, Third 36; First holds two Cultist
// Cloaks, Second one), nobody running, blood_of_the_cursed done (Rosenblood's first kill), a scratch stage 5 —
// `party.third` ["Second", "Fourth"], `raidThird` "Fourth", take_her_down listed (the priestess):
//   1. the thirds under 50: First's step the farm (rule `farm`) — Rosenblood with Second and Fourth (on the bank less the island's
//      Greater Health it pays the thirds more than the priestess, their potions priced), each third's XP an hour, its fight item
//      marked `farm` (a spawn's order takes a member); Fifth not in it: its training's kill;
//   2. the thirds at 50, no listed drop: no farm;
//   3. the thirds at 45, Rosenblood off the list, life_lover listed: the farm at the lich at 0 XP (a listed drop);
//   4. Second on a spawn's trip (World.away): the farm leaves it — no party with Second;
//   5. the raid's window (pulled ahead): the raid's party, First, Fifth and Fourth, as with `party.third` "Fourth";
//   6. `party.third` a name ("Fourth", the stage as it stands): no farm, First and Fifth on their trainings as on d8c15d3;
//   7. D: the thirds at 46 (Rosenblood the farm's): its potions the workers' parents (party.ts farmPotions); Third with the
//      kitchen and the spawn's stock done and the raid's kit short (Air Res, its brew banked) — the raid's kit first; the raid's kit covered — the farm's
//      potions (rule `farm-kit`); the kitchen short (raw salmon banked) — the kitchen;
//   8. D: a potion the farm's plan drinks under a win's worth (1 Fire Res Potion): the farm waits and the step taken says so.
// On d8c15d3 cases 1, 3, 5 (a list is no name there: the raid loses Fourth), 7 and 8 fail (D:/Temp/ammo-107/red-farm.txt).
// node --import tsx scripts/check-farm.mts
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { rank } from "../src/plan/planner/decide";
import { chAt } from "../src/plan/planner/reach";
import { itemsOf } from "../src/plan/planner/compile";
import * as P from "../src/plan/planner/party";
import type { Step, Stage, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const farmPotions = ((P as Record<string, unknown>).farmPotions as typeof P.farmPotions | undefined) ?? (() => []); // d8c15d3 has none
const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-13-1257.json", "utf8")) as { world: World }).world;
type O = { third?: string | string[]; add?: string[]; drop?: string[]; levels?: Record<string, number>; bank?: Record<string, number>; done?: string[]; away?: string[]; raid?: boolean };
const worldOf = (o: O = {}): World => {
  const stages = fx.stages!.map((s): Stage => (s.name.startsWith("5") ? { ...s, party: { ...s.party, third: o.third ?? ["Second", "Fourth"], ...(o.third === undefined ? { raidThird: "Fourth" } : {}) }, achievements: [...s.achievements!.filter((a) => !o.drop?.includes(a)), ...(o.add ?? ["take_her_down"])] } : s));
  const bank = fx.bank.filter((b) => !(b.code in (o.bank ?? {})));
  for (const [code, quantity] of Object.entries(o.bank ?? {})) if (quantity > 0) bank.push({ code, quantity });
  const done = ["blood_of_the_cursed", ...(o.done ?? [])];
  const raids = o.raid ? Object.fromEntries(Object.entries(fx.raids ?? {}).map(([k, r]) => [k, { ...r, status: "inactive", next: fx.now + 5 * 60_000 }])) : fx.raids;
  return {
    ...fx, stages, bank, current: {}, raids, ...(o.away ? { away: Object.fromEntries(o.away.map((n) => [n, "event"])) } : {}),
    characters: fx.characters.map((c) => (o.levels?.[c.name] != null ? chAt(c, o.levels[c.name]) : c)),
    achievements: fx.achievements.map((a) => (done.includes(a.code) ? { ...a, completed_at: new Date(fx.now).toISOString(), objectives: a.objectives.map((x) => ({ ...x, progress: x.total })) } : a)),
    config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"],
  } as World;
};
const said = (s: Step): string => `[${s.reason?.rule}] ${s.target} — ${s.why.slice(0, 300)}`;
const names = (s: Step): string => (s.party?.members ?? []).map((m) => m.name).join(",");
const cases: [string, boolean, string][] = [];

{
  const w = worldOf(), s = rank("First", w).step, f = rank("Fifth", w).step;
  // its fight item carries `farm`: a spawn's order takes a member (eventorders.ts busyOf, planner.ts interrupt)
  const fight = itemsOf(s, w.characters.find((c) => c.name === "First")!).find((it) => it.kind === "fight") as { party?: { farm?: true } } | undefined;
  cases.push(["1. the thirds under 50: the farm, Rosenblood with Second and Fourth, its why, its item marked; Fifth on its training", s.reason?.rule === "farm" && fight?.party?.farm === true && s.party?.boss === "rosenblood" && names(s) === "First,Second,Fourth"
    && /^fighter, at the cap: the farm: Rosenblood with Second and Fourth \(First leads; .*\), \d+ now .*; XP an hour at the party's level 43: First 0 \(at the cap\), Second \d+ \(the third\), Fourth \d+ \(the third\)/.test(s.why) && f.reason?.rule === "train-kill", `${s.why.slice(0, 520)}\n     ${said(f)}`]);
}
{
  const s = rank("First", worldOf({ levels: { Second: 50, Fourth: 50 } })).step;
  cases.push(["2. the thirds at 50, no listed drop: no farm", !s.party && s.reason?.rule !== "farm", said(s)]);
}
{
  const s = rank("First", worldOf({ levels: { Second: 45, Fourth: 45 }, drop: ["blood_of_the_cursed"], add: ["take_her_down", "life_lover"] })).step;
  cases.push(["3. the lich with life_lover listed: the farm at 0 XP", s.reason?.rule === "farm" && s.party?.boss === "lich" && /the farm \(a listed drop open\): Lich with Second and Fourth/.test(s.why) && /Second 0 \(the third\), Fourth 0 \(the third\)/.test(s.why), said(s)]);
}
{
  const s = rank("First", worldOf({ away: ["Second"] })).step;
  cases.push(["4. Second on a spawn's trip: the farm without it", !names(s).includes("Second"), said(s)]);
}
{
  const r = rank("First", worldOf({ raid: true })).step, r0 = rank("First", worldOf({ raid: true, third: "Fourth" })).step;
  cases.push(["5. the raid's window: the raid's party, as with party.third \"Fourth\"", !!r.party?.raid && names(r) === names(r0) && names(r).includes("Fourth") && r.why === r0.why, `${said(r)}\n     ${said(r0)}`]);
}
{
  const w = worldOf({ third: "Fourth" }), s = rank("First", w).step, f = rank("Fifth", w).step;
  cases.push(["6. party.third a name: no farm, the trainings as on d8c15d3", s.reason?.rule === "train-kill" && f.reason?.rule === "train-kill" && !s.party, `${said(s)}\n     ${said(f)}`]);
}
{
  const lv = { Second: 46, Fourth: 46 }, done = { salmon: 0, small_health_potion: 200 };
  const pots = farmPotions(worldOf({ levels: lv, bank: done }));
  // the raid's window drinks Air Res: none banked, its brew's ingredients banked (its kill leaves are the capped fighters')
  const raidShort = rank("Third", worldOf({ levels: lv, bank: { ...done, air_res_potion: 0, green_slimeball: 200, maple_sap: 100, glowstem_leaf: 100 } })).step;
  const kit = Object.fromEntries(P.kitPotions(worldOf({ levels: lv, bank: done }), "enchanted_fairy").map((k) => [k.code, k.want + 10]));
  const covered = rank("Third", worldOf({ levels: lv, bank: { ...done, ...kit } })).step;
  const kitchen = rank("Third", worldOf({ levels: lv, bank: { ...kit, small_health_potion: 200, salmon: 500 } })).step;
  cases.push(["7. D: the farm's potions a need of Third's — the raid's kit first, then the farm's; the kitchen short: the kitchen", pots.length > 0 && pots.every((k) => k.boss === "rosenblood")
    && /the raid's kit/.test(raidShort.why) && covered.reason?.rule === "farm-kit" && /^worker, the farm's potions: /.test(covered.why) && kitchen.reason?.rule === "cook",
    `farm's potions: ${pots.map((k) => `${k.code} ${k.held.bank} of ${k.want} (${k.brewer ?? "nobody"})`).join(", ")}\n     raid's kit short: ${said(raidShort)}\n     covered: ${said(covered)}\n     kitchen: ${said(kitchen)}`]);
}
{
  const s = rank("First", worldOf({ levels: { Second: 46, Fourth: 46 }, bank: { fire_res_potion: 1 } })).step;
  cases.push(["8. D: no potion for a win: the farm waits, said", s.reason?.rule !== "farm" && /the party \(Rosenblood: First, Second, Fourth\) waits: the potions: /.test(s.why), said(s)]);
}

let bad = 0;
for (const [name, ok, detail] of cases) { if (!ok) bad++; console.log(`${ok ? "ok  " : "FAIL"} ${name}\n     ${detail}`); }
console.log(bad ? `check-farm: ${bad} of ${cases.length} failed` : `check-farm: ${cases.length} cases ok`);
process.exit(bad ? 1 : 0);
