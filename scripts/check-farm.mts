// Task 107 (C, D): a boss farmed with the workers, and the farm's potions. On the live copy of 12-13 12:57 UTC
// (scripts/fixtures/world-2026-12-13-1257.json: First and Fifth 50, Second 40, Fourth 39, Third 36; First holds two Cultist
// Cloaks, Second one), nobody running, blood_of_the_cursed done (Rosenblood's first kill), a scratch stage 5 —
// `party.third` ["Second", "Fourth"], `raidThird` "Fourth", take_her_down listed (the priestess):
//   1. the thirds under 50: First's step the farm (rule `farm`) — Rosenblood (on the bank less the island's Greater Health it pays the
//      thirds more than the priestess, their potions priced) with Fifth and Second: task 147 (A), of the trios that clear the floor and
//      the gate's margin the least chain a won fight (First, Second, Fourth 96%: 2,268 s; First, Fifth, Second 84%: 1,322 s), the
//      third's XP an hour, its fight item marked `farm` (a spawn's order takes a member); Fourth not in it: its own work;
//   2. the thirds at 50, no listed drop: no farm;
//   3. the thirds at 45, Rosenblood off the list, life_lover listed: the farm at the lich at 0 XP (a listed drop);
//   4. Second on a spawn's trip (World.away): the farm leaves it — no party with Second;
//   5. the raid's window (pulled ahead): the raid's party, First, Fifth and Fourth, as with `party.third` "Fourth";
//   6. `party.third` a name ("Fourth", the stage as it stands): no farm, First and Fifth on their trainings as on d8c15d3;
//   7. D: the thirds at 46 (Rosenblood the farm's): its potions the workers' parents (party.ts farmPotions); Third with the
//      kitchen and the spawn's stock done and the raid's kit short (Air Res, its brew banked) — the raid's kit first; the raid's kit covered — the farm's
//      potions (rule `farm-kit`); the kitchen short (raw salmon banked) — the kitchen;
//   8. D: a potion the farm's plan drinks under a win's worth (1 Fire Res Potion): task 125 (A.1) — the farm plays with fewer (none of
//      it in the take), and (A.3) its potions asked are the played plan's: no Fire Res Potion (on 89b1d64 the farm waits); 147 (A): the
//      least chain, First, Fifth and Second.
// On d8c15d3 cases 1, 3, 5 (a list is no name there: the raid loses Fourth), 7 and 8 fail (D:/Temp/ammo-107/red-farm.txt).
// Task 108, on the live copy of 12-14 09:41 UTC (scripts/fixtures/world-2026-12-14-0941.json: First and Fifth 50 each wearing a
// Cultist Cloak, Second 42, Fourth 40, one cloak banked), the stored blocks off (the boot drops them), nobody running:
//   9. B: Second inside its offerings (World.inside) — the farm's next party, its why naming Second; Second inside and Fourth on
//      an event's trip — First's own work, its why "the party (…) waits: Second is inside its offerings, Fourth is on an event's
//      trip";
//  10. C, 05:07's World (Fourth wears a cloak, two banked, First and Fifth none; the lich and the priestess blocked for First,
//      Second and Fourth as then, Rosenblood for Second): First, Fifth and Fourth at Rosenblood — every member holds a cloak at
//      the door and the bank's cloaks the resets take are the plan's count (2 of 2); with the cloak the best body armour at hand
//      (a set wears it: Fifth's 05:07 set) the same — on 92cd44b each such set also withdrew one: 4 asked of 2;
//  11. C, one cloak banked: no farm, the line "the party (Rosenblood: First, Fifth, Fourth) waits: the cloaks: Cultist Cloak:
//      First, Fifth take 2 from the bank, 1 there".
// Task 127 (B), on the 12-13 copy:
//  12. case 8 with 20 Fire Res Potions in First's bag, none banked: the farm's lean rounds end (on 7fa4e4a they never did).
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
import { item } from "../src/catalog";
import type { Character } from "../src/types/api";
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
  const o = rank("Fourth", w).step;
  cases.push(["1. the thirds under 50: the farm, Rosenblood with Fifth and Second (the least chain a won fight), its why, its item marked; Fourth on its own work", s.reason?.rule === "farm" && fight?.party?.farm === true && s.party?.boss === "rosenblood" && names(s) === "First,Fifth,Second"
    && /^fighter, at the cap: the farm: Rosenblood with Fifth and Second \(First leads; .*\), \d+ now .*; XP an hour at the party's level \d+: First 0 \(at the cap\), Fifth 0 \(at the cap\), Second \d+ \(the third\)/.test(s.why) && f.reason?.rule === "farm" && !o.party, `${s.why.slice(0, 520)}\n     ${said(f)}\n     ${said(o)}`]);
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
  const w = worldOf({ levels: { Second: 46, Fourth: 46 }, bank: { fire_res_potion: 1 } }), s = rank("First", w).step, pots = farmPotions(w);
  cases.push(["8. A.1: no Fire Res Potion for a win: the farm plays with fewer; its potions asked are the played plan's", s.reason?.rule === "farm" && names(s) === "First,Fifth,Second"
    && !(s.party?.members ?? []).some((m) => m.withdraw.fire_res_potion) && !pots.some((k) => k.code === "fire_res_potion"),
    `${said(s)}\n     farm's potions: ${pots.map((k) => `${k.code} ${k.held.bank} of ${k.want}`).join(", ")}`]);
  // 12. task 127 (B): the same, 20 of the potion in First's bag and none banked (a running party withdrew them) — the plan solved without the bank's drinks it
  // again from the bag; the lean rounds end (on 7fa4e4a they never ended: check.mts kills it at 300 s)
  const b = { ...w, bank: w.bank.filter((x) => x.code !== "fire_res_potion"), characters: w.characters.map((c) => (c.name === "First" ? { ...c, inventory: [...(c.inventory ?? []), { slot: 99, code: "fire_res_potion", quantity: 20 }] } : c)) };
  const t0 = performance.now(), s2 = rank("First", b).step, sec = (performance.now() - t0) / 1000;
  cases.push(["12. B: the farm's potion only in a member's bag: the decision ends", !!s2.key, `${sec.toFixed(1)} s: ${said(s2)}`]);
}

// ── task 108 (B, C): the live copy of 12-14 09:41 ──
const fy = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-14-0941.json", "utf8")) as { world: World }).world;
const copy = (o: Partial<World> = {}): World => ({ ...fy, current: {}, away: undefined, events: [], blocked: {}, config: { ...DEFAULTS, ...fy.config, on: { ...DEFAULTS.on, ...fy.config.on } } as World["config"], ...o } as World);
{
  const s1 = rank("First", copy({ inside: { Second: "its offerings" } })).step;
  const s2 = rank("First", copy({ inside: { Second: "its offerings" }, away: { Fourth: "an event" } })).step;
  cases.push(["9. B: a third inside an interrupt — the farm's next party, said; both thirds held — First's own work, the farm waits, said", s1.reason?.rule === "farm" && !names(s1).includes("Second") && /; Second is inside its offerings\)/.test(s1.why)
    && s2.reason?.rule !== "farm" && !s2.party && /the party \([^)]*\) waits: Second is inside its offerings, Fourth is on an event's trip/.test(s2.why), `${said(s1)}\n     ${said(s2)}`]);
}
const body = (c: Character, code: string): Character => ({ ...c, body_armor_slot: code });
// 05:07: Fourth in a cloak, First and Fifth in their armour, the cloaks banked; the lich and the priestess blocked as then
const at0507 = (cloaks: number): World => copy({
  blocked: Object.fromEntries([...["lich", "goblin_priestess"].flatMap((b) => ["First", "Second", "Fourth"].map((n) => `kill:${b}@${n}`)), "kill:rosenblood@Second"].map((k) => [k, { until: fy.now + 864e5, why: "First is not in the party any more" }])),
  bank: [...fy.bank.filter((b) => b.code !== "cultist_cloak"), ...(cloaks ? [{ code: "cultist_cloak", quantity: cloaks }] : [])],
  characters: fy.characters.map((c) => (c.name === "Fourth" ? body(c, "cultist_cloak") : c.name === "First" ? body(c, "mithril_platebody") : c.name === "Fifth" ? body(c, "piggy_armor") : c)),
});
const cloakBest = (w: World): World => ({ ...w, bank: w.bank.filter((b) => b.code === "cultist_cloak" || item(b.code)?.type !== "body_armor"), characters: w.characters.map((c) => (["First", "Fifth"].includes(c.name) ? body(c, "") : c)) });
/** Each member's cloaks at the door (its own, what its reset takes) and the bank's its reset takes. */
const doors = (w: World, s: Step): { at: number[]; bank: number } => {
  const own = (n: string): number => { const c = w.characters.find((x) => x.name === n)!; return (c.body_armor_slot === "cultist_cloak" ? 1 : 0) + (c.inventory ?? []).reduce((t, x) => t + (x.code === "cultist_cloak" ? x.quantity : 0), 0); };
  const asks = (s.party?.members ?? []).map((m) => (m.withdraw.cultist_cloak ?? 0) + (m.wear.body_armor === "cultist_cloak" ? 1 : 0));
  const ms = s.party?.members ?? [];
  return { at: ms.map((m, i) => Math.max(own(m.name), asks[i])), bank: ms.reduce((t, m, i) => t + Math.max(0, asks[i] - own(m.name)), 0) };
};
{
  const w1 = at0507(2), s1 = rank("First", w1).step, d1 = doors(w1, s1);
  const w2 = cloakBest(at0507(2)), s2 = rank("First", w2).step, d2 = doors(w2, s2);
  const ok = (s: Step, d: { at: number[]; bank: number }): boolean => s.reason?.rule === "farm" && s.party?.boss === "rosenblood" && names(s) === "First,Fifth,Fourth" && d.at.every((n) => n >= 1) && d.bank === 2;
  cases.push(["10. C, 05:07: the party that can pass, each member a cloak at the door, the resets take the plan's two", ok(s1, d1) && ok(s2, d2) && s2.party!.members.some((m) => m.wear.body_armor === "cultist_cloak"),
    `${said(s1)}\n     at the door ${d1.at.join(", ")}, from the bank ${d1.bank} of 2\n     the cloak worn: ${s2.party?.members.map((m) => `${m.name} wears ${m.wear.body_armor}, takes ${m.withdraw.cultist_cloak ?? 0}`).join("; ")} — at the door ${d2.at.join(", ")}, from the bank ${d2.bank} of 2`]);
}
{
  const s = rank("First", at0507(1)).step;
  cases.push(["11. C, one cloak banked: no farm, the line names the cloak short", !s.party && /the party \(Rosenblood: First, Fifth, Fourth\) waits: the cloaks: Cultist Cloak: First, Fifth take 2 from the bank, 1 there/.test(s.why), said(s)]);
}

let bad = 0;
for (const [name, ok, detail] of cases) { if (!ok) bad++; console.log(`${ok ? "ok  " : "FAIL"} ${name}\n     ${detail}`); }
console.log(bad ? `check-farm: ${bad} of ${cases.length} failed` : `check-farm: ${cases.length} cases ok`);
process.exit(bad ? 1 : 0);
