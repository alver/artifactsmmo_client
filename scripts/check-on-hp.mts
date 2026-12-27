// Task 090: a fight on the HP in hand (A's price) and the cook ahead that counts the rest and a day (B), on the live World of 12-06
// 15:03 UTC (scripts/fixtures/world-2026-12-06-1503.json: First and Fifth 50; the bank's raw Salmon 2,037, Bass 1,892, Raw Rat Meat
// 817, 33 Maple Syrup and its sap, no other cooked food; the journal's 24 h of rest and eating on its merchants' `heal`).
// A, the price (First at the bandit lizard, its fight solve on the fixture's pool):
//   1. Cooked Bass in the pool: a win's seconds are the fight plus the loss ÷ 300 × 4.5 s (bis.ts healSeconds' share of a unit), the
//      lost attempts too; no rest;
//   2. no food in the pool: the rest, as before (sim/cost.ts restSeconds);
//   3. the take: the fights' whole loss in units (kills × the units a win, MARGIN), up to the bag's room after the drops (task 129);
//   4. a fight planned under 90%: whole units the loss covers, then rest (a bass is bigger than the loss: rest), as before.
// B, the kitchen (Third, nothing running, the raid's kit and the emperor's stock banked so no dated work is left):
//   5. the burn is what the journal's 24 h healed (rest at 1% of max HP a second, units × heal) over 3 h, and a day of it;
//   6. a cook step for Third up to the day's burn, the most healing raw first: "the kitchen: Maple Syrup ×… from the bank's raw — the
//      fighters' burn of a day …k HP, …k cooked"; the sap gone, the rat meat (400, the code before the salmon's);
//   7. the bank's cooked food over the day's burn: no cook step;
//   8. the salmon a listed need keeps (nobody fishes at 40: the raid's way in keeps 50): 40 held — the next food (Apple Pie, 320) is
//      cooked; 300 — 250 of it;
//   9. Third on the raid's kit (the fixture's: Health Splash short) while the cook ahead is due: the kit first;
//  10. a spawn member's food (foodsTake) at the lizard: a worker's only from the bank's cooked food over the fighters' day (task 129; 3 h before) —
//      under it none; a fighter's whatever;
//  11. without the journal: a capped fighter's running kill step is the model's burn (Fifth's coins at its task's monster); nothing
//      running, no burn.
// On db3d030 (089) 1, 3, 5, 6, 8, 9, 10 and 11 fail (no share of a unit; no burn at the cap, so no cook ahead; the whole salmon kept;
// no cap on a worker's take), 2, 4 and 7 hold.
// node --import tsx scripts/check-on-hp.mts [debug]
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { item, loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS, MARGIN, killLog } from "../src/plan/planner/config";
import { rank } from "../src/plan/planner/decide";
import { fedNeed, fightTake, foodRoom, foodsTake, stockCook } from "../src/plan/planner/consumables";
import { fightRec, wayBackSec, winSecOf } from "../src/plan/planner/reach";
import { fightSec } from "../src/plan/xp";
import { restSeconds } from "../src/sim/cost";
import type { World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const debug = process.argv[2] === "debug";
const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-06-1503.json", "utf8")) as { world: World }).world;
type O = { bank?: Record<string, number>; current?: World["current"]; heal?: boolean; chars?: Record<string, Record<string, number>> };
const worldOf = (o: O = {}): World => {
  const want = { raw_chicken: 0, ...(o.bank ?? {}) }; // the tidy's marked chicken out of the way
  const bank = fx.bank.filter((b) => !(b.code in want)).concat(Object.entries(want).filter(([, q]) => q > 0).map(([code, quantity]) => ({ code, quantity })));
  const characters = fx.characters.map((c) => ({ ...c, ...(o.chars?.[c.name] ?? {}) }));
  return { ...fx, bank, characters, current: o.current ?? {}, market: undefined, merchants: o.heal === false ? { ...fx.merchants!, heal: undefined } : fx.merchants, config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"] };
};
const heal = (c: string): number => item(c)?.effects?.find((e) => e.code === "heal")?.value ?? 0;
const cases: [string, boolean, string][] = [];
const near = (a: number, b: number, e = 1e-6): boolean => Math.abs(a - b) <= e * Math.max(1, Math.abs(b));

// A — the price
{
  // the fixture's 33 Maple Syrup (450) left out: the bass is the pool's food
  const w = worldOf({ bank: { cooked_bass: 500, maple_syrup: 0 } }), ch = w.characters.find((c) => c.name === "First")!;
  const r = fightRec(ch, w, "bandit_lizard")!, f = r.forecast, lost = f.maxHp - f.hpRemaining, p = r.p;
  const won = fightSec(f.turns) + (lost / 300) * 4.5, lostA = fightSec(f.turns) + ((f.maxHp - 1) / 300) * 4.5 + wayBackSec(w, "First", "bandit_lizard");
  const want = ((p * won + (1 - p) * lostA) / p) * killLog(w), got = winSecOf(r, w, "First", "bandit_lizard");
  cases.push(["1. First at the lizard, Cooked Bass in the pool: the fight plus the loss ÷ 300 × 4.5 s, no rest", p >= 0.9 && lost > 0 && near(got, want),
    `p ${p.toFixed(3)}, loses ${Math.round(lost)} of ${f.maxHp}, ${f.turns} turns: ${got.toFixed(2)} s a win, want ${want.toFixed(2)} (${fightSec(f.turns)} + ${(lost / 300 * 4.5).toFixed(2)})`]);
  const w0 = worldOf({ bank: { maple_syrup: 0 } }), r0 = fightRec(ch, w0, "bandit_lizard")!, f0 = r0.forecast, lost0 = f0.maxHp - f0.hpRemaining;
  const won0 = fightSec(f0.turns) + restSeconds(lost0, f0.maxHp), lostA0 = fightSec(f0.turns) + restSeconds(f0.maxHp - 1, f0.maxHp) + wayBackSec(w0, "First", "bandit_lizard");
  const want0 = ((r0.p * won0 + (1 - r0.p) * lostA0) / r0.p) * killLog(w0), got0 = winSecOf(r0, w0, "First", "bandit_lizard");
  cases.push(["2. no food in the pool: the rest, as before", near(got0, want0), `${got0.toFixed(2)} s a win, want ${want0.toFixed(2)} (${fightSec(f0.turns)} + ${restSeconds(lost0, f0.maxHp)} s of rest)`]);
  const t = fightTake(w, ch, "bandit_lizard", 100, 1, 1), u = lost / 300 + ((1 - p) / p) * ((f.maxHp - 1) / 300);
  const q = t?.withdraw?.cooked_bass ?? 0, wantQ = Math.min(Math.ceil(u * 100 * MARGIN - 1e-9), foodRoom(ch.inventory_max_items, "bandit_lizard", 100));
  cases.push(["3. the take: the fights' whole loss in units, MARGIN kept, the bag's room at most", q === wantQ && q > 0, `100 kills: ${q} Cooked Bass (want ${wantQ}: ${u.toFixed(3)} a win) — ${t?.note}`]);
  const r8 = { ...r, p: 0.85 }, w8 = winSecOf(r8, w, "First", "bandit_lizard");
  const won8 = fightSec(f.turns) + restSeconds(lost, f.maxHp), lost8 = fightSec(f.turns) + 4.5 + restSeconds((f.maxHp - 1) % 300, f.maxHp) + wayBackSec(w, "First", "bandit_lizard");
  const want8 = ((0.85 * won8 + 0.15 * lost8) / 0.85) * killLog(w);
  cases.push(["4. a fight planned at 85%: whole units, then rest — as before", lost < 300 && near(w8, want8), `${w8.toFixed(2)} s a win, want ${want8.toFixed(2)}`]);
}

// B — the kitchen
// the raid's kit and the emperor's stock held: no dated work — task 136 (B): the emperor's stock is its hour of Minor Health (past a stack)
const BANKED = { health_splash_potion: 1400, health_potion: 200, minor_health_potion: 1000 };
const third = (o: O = {}) => rank("Third", worldOf({ ...o, bank: { ...BANKED, ...(o.bank ?? {}) } }));
{
  const w = worldOf({ bank: BANKED }), fed = fedNeed(w);
  const hp = (n: string): number => { const j = fx.merchants!.heal![n], c = fx.characters.find((x) => x.name === n)!; return (j.rest * c.max_hp) / 100 + Object.entries(j.used).reduce((s, [k, v]) => s + v * heal(k), 0); };
  const want = (hp("First") + hp("Fifth")) / 8;
  cases.push(["5. the burn: the journal's 24 h healed (rest and food) over 3 h, and a day of it", !!fed && near(fed.total, want, 1e-9) && near(fed.day, want * 8, 1e-9),
    `${Math.round((fed?.total ?? 0) / 1000)}k HP over 3 h (want ${Math.round(want / 1000)}k), a day ${Math.round((fed?.day ?? 0) / 1000)}k; cooked ${Math.round((fed?.cooked ?? 0) / 1000)}k`]);
}
{
  const r = third(), r2 = third({ bank: { maple_sap: 0 } });
  const ok = r.step.reason?.rule === "cook" && /^worker, the stock first: supply: the kitchen: Maple Syrup ×\d+ from the bank's raw — the fighters' burn of a day \d+k HP, \d+k cooked/.test(r.step.why)
    && r2.step.reason?.rule === "cook" && /the kitchen: Cooked Rat Meat ×817 from the bank's raw/.test(r2.step.why);
  cases.push(["6. Third cooks the bank's raw up to the day's burn, the most healing first", ok, `${r.step.why.slice(0, 150)} | then ${r2.step.why.slice(30, 100)}`]);
}
{
  const w = worldOf({ bank: { ...BANKED, cooked_salmon: 1300 } }), c = stockCook(w, "Third"), r = third({ bank: { cooked_salmon: 1300 } });
  cases.push(["7. the cooked food over the day's burn: no cook step", !c && r.step.reason?.rule !== "cook", `stockCook ${JSON.stringify(c)}; Third [${r.step.reason?.rule}] ${r.step.why.slice(0, 100)}`]);
}
{
  const chars = { Third: { fishing_level: 39 } }, o = { maple_sap: 0, raw_rat_meat: 0 };
  const a = third({ chars, bank: { ...o, salmon: 40 } }), b = third({ chars, bank: { ...o, salmon: 300 } });
  cases.push(["8. the salmon the raid's way in keeps (50): 40 held — the next food is cooked; 300 — 250 of it", /the kitchen: /.test(a.step.why) && !/Salmon/.test(a.step.why) && /the kitchen: Cooked Salmon ×250 /.test(b.step.why),
    `${a.step.why.slice(30, 100)} | ${b.step.why.slice(30, 100)}`]);
}
{
  const w = worldOf(), fed = fedNeed(w), r = rank("Third", w);
  cases.push(["9. Third on the raid's kit while the cook ahead is due: the kit first", !!fed && fed.cooked < fed.day && r.step.reason?.rule === "fed" && /^worker, the raid's kit: /.test(r.step.why), `[${r.step.reason?.rule}] ${r.step.why.slice(0, 120)}`]);
}
{
  // a spawn member's food (foodsTake, the camp's take): Third's fight at the lizard covers a bass; the bank's cooked food N bass and the
  // 33 Maple Syrup against the fighters' day (task 129; their 3 h burn before) — N set from it: under it by 10 bass, over it by 20 and 200
  const take = (name: string, n: number) => { const w = worldOf({ bank: { cooked_bass: n } }), ch = w.characters.find((c) => c.name === name)!; return { n, q: foodsTake(w, ch, "bandit_lizard", 400).cooked_bass ?? 0, fed: fedNeed(w), room: foodRoom(ch.inventory_max_items, "bandit_lizard", 400) }; }; // 400 kills: their drops leave the bag room
  const over = (x: ReturnType<typeof take>): number => (x.fed ? Math.max(0, Math.floor((x.fed.cooked - x.fed.day) / 300 + 1e-9)) : Infinity);
  const z = take("Third", 0), n0 = z.fed ? Math.ceil((z.fed.day - z.fed.cooked) / 300) : 0;
  const [a, b, c, f] = [take("Third", n0 - 10), take("Third", n0 + 20), take("Third", n0 + 200), take("Fifth", n0 - 10)];
  cases.push(["10. a worker's take at a spawn only from the cooked food over the fighters' day; under it none (a fighter's whatever)",
    a.q === 0 && b.q === Math.min(over(b), b.room) && b.q > 0 && c.q === Math.min(over(c), c.room) && c.q > b.q && f.q > 0,
    `the day ${Math.round((a.fed?.day ?? 0) / 1000)}k HP; Third: ${a.n} bass (${Math.round((a.fed?.cooked ?? 0) / 1000)}k cooked) → ${a.q}, ${b.n} → ${b.q} (over ${over(b)}), ${c.n} → ${c.q} (over ${over(c)}, the room ${c.room}); Fifth at ${a.n} → ${f.q}`]);
}
{
  const run = fedNeed(worldOf({ heal: false, current: { Fifth: fx.current.Fifth } })), none = fedNeed(worldOf({ heal: false }));
  cases.push(["11. without the journal: a capped fighter's running kill step is the model's burn; nothing running, none", !!run && (run.burn.Fifth ?? 0) > 0 && !run.burn.First && !none,
    `Fifth running ${fx.current.Fifth?.key}: ${Math.round((run?.burn.Fifth ?? 0) / 1000)}k HP over 3 h; nothing running: ${JSON.stringify(none)}`]);
}

let bad = 0;
for (const [name, ok, detail] of cases) {
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${!ok || debug ? `\n     ${detail}` : ""}`);
}
console.log(bad ? `${bad} failed` : "OK");
process.exit(bad ? 1 : 0);
