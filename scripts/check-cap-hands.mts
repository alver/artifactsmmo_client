// Task 084 (D): at the cap the raid kit's kills are the capped fighters' — on the live World of 12:40 UTC on 12-04
// (scripts/fixtures/world-2026-12-04-1240.json: First 50 on its task, Fifth 49; the raid read for Sat 12-05 21:00Z, 32 h ahead;
// Greater Health ×136 of the window's 762, 62 eggs: the kit 3,012 chickens short; the marked raw chicken out of the bank so the
// delete step does not go first), and on check-cap's World of 18:48 UTC on 12-02 (First and Fifth at 50, the gate's Demoniac Dust
// and Owlbear Hair short) with the raid read:
//   1. First at the cap, the kit short: First takes the chickens (rule `kit`, "fighter, at the cap: the kit's kill: … Egg"), no
//      worker has a chicken kill among its candidates, Second takes its own lane;
//   2. First in the party (a party step running) — a worker hunts the chickens;
//   3. First on a spawn's trip (World.away) — a worker hunts the chickens;
//   4. the kit's gathers stay the workers': no glowstem, algae, nettle or sunflower among First's candidates, Third has one of them (task
//      146: the leaf that bounds a potion's brew — the Nettle; the glowstem past the 62 eggs is cut);
//   5. dated: on 12-02's World the window 20 h ahead — the capped fighters take the eggs before the gate's kill (the Rat Hide);
//      60 h ahead — the gate's kill first.
// On 3b09079 (083) cases 1, 5 fail (Second hunts the chickens; the capped fighters take the gate's kill), 2 to 4 hold.
// node --import tsx scripts/check-cap-hands.mts
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { rank } from "../src/plan/planner/decide";
import type { Ranking } from "../src/plan/planner/decide";
import type { Character } from "../src/types/api";
import type { Step, World } from "../src/plan/planner/types";
import { toolsMade } from "./tools-made.mts";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-04-1240.json", "utf8")) as { world: World }).world;
const config = { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"];
const worldOf = (o: Partial<World> = {}): World => ({ ...fx, config, market: undefined, bank: fx.bank.filter((b) => b.code !== "raw_chicken"), current: {}, ...o });
const all = (r: Ranking) => [...r.objectives, ...r.levels, ...r.supply, ...r.fillers];
const said = (r: Ranking): string => `[${r.step.reason?.rule}] ${r.step.target} ×${r.step.units} — ${r.step.why.slice(0, 140)}`;
const chicken = (r: Ranking): boolean => all(r).some((c) => c.step.work.kind === "kill" && c.step.work.monster === "chicken");
const WORKERS = ["Second", "Third", "Fourth"];
const cases: [string, boolean, string][] = [];

{
  const w = worldOf(), f = rank("First", w), ws = WORKERS.map((n) => [n, rank(n, w)] as const), s = ws[0][1];
  const ok = f.step.reason?.rule === "kit" && f.step.target === "src:egg" && /^fighter, at the cap: the kit's kill: supply: Egg: /.test(f.step.why) && !ws.some(([, r]) => chicken(r)) && !(s.step.work.kind === "kill");
  cases.push(["1. First at the cap, the kit short: First takes the chickens, no worker has them, Second its own lane", ok,
    `First ${said(f)} · ${ws.map(([n, r]) => `${n} ${said(r).slice(0, 90)}${chicken(r) ? " (a chicken candidate)" : ""}`).join(" · ")}`]);
}
const hunter = (w: World): string | undefined => WORKERS.find((n) => { const r = rank(n, w); return r.step.work.kind === "kill" && r.step.work.monster === "chicken"; });
{
  const party = { key: "kill:pixie@First#1", target: "kill:pixie", character: "First", as: "objective", work: { kind: "kill", monster: "pixie" }, units: 9, hours: 1, score: 0, why: "the raid", party: { key: "kill:pixie@First#1", boss: "pixie", leader: "First", avg: 45, p: 0.98, turns: 60, members: [] } } as unknown as Step;
  const h = hunter(worldOf({ current: { First: party } }));
  cases.push(["2. First in the party: a worker hunts the chickens", !!h, `the hunter: ${h ?? "none"}`]);
}
{
  const h = hunter(worldOf({ away: { First: "an event" } }));
  cases.push(["3. First on a spawn's trip: a worker hunts the chickens", !!h, `the hunter: ${h ?? "none"}`]);
}
{
  const w = worldOf(), f = rank("First", w), t = rank("Third", w);
  const gathers = (r: Ranking): string[] => all(r).filter((c) => ["src:glowstem_leaf", "src:algae", "src:nettle_leaf", "src:sunflower"].includes(c.target.key)).map((c) => c.target.key);
  // task 146 (A): the 62 eggs bound the Greater Health — the glowstem held past them is cut; Third's is the leaf that bounds a kit potion's brew
  cases.push(["4. the kit's gathers stay the workers': none of First's, Third's a kit gather", !gathers(f).length && gathers(t).length > 0, `First ${gathers(f).join(", ") || "none"} · Third ${gathers(t).join(", ") || "none"}`]);
}
{
  // check-cap's case-2 World: 12-02 18:48, First and Fifth at 50, the gate's drops short (its training's Rat Hide asked)
  const fy = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-02-1848.json", "utf8")) as { world: World }).world;
  const KIT: Record<string, number> = { goblin_tooth: 200, goblin_guard_foot: 200, wolfrider_hair: 200, wolfrider_ponytail: 200, goblin_eye: 200, broken_sword: 20, bat_heart: 200, bat_wing: 200, owlbear_hair: 0, owlbear_claw: 200, vampire_tooth: 200, cyclops_eye: 200, lizard_eye: 200, lizard_skin: 200, orc_bone: 200, orc_skin: 200, hellhound_hair: 200, hellhound_collar: 200, corrupted_stone: 200, echoless_bat_wing: 200, dark_essence: 200, demoniac_dust: 0, imp_tail: 400, tasks_coin: 500, amulet_of_the_grand_master: 5 };
  const at = (h: number): World => {
    const characters = fy.characters.map((c) => (c.name === "First" || c.name === "Fifth" ? { ...c, level: 50, xp: 0, max_hp: c.max_hp + 5 * (50 - c.level), hp: c.max_hp + 5 * (50 - c.level) } : c) as Character);
    const bank = fy.bank.map((b) => ({ ...b, quantity: KIT[b.code] ?? b.quantity })).filter((b) => b.quantity > 0);
    for (const [code, quantity] of Object.entries(KIT)) if (quantity > 0 && !bank.some((b) => b.code === code)) bank.push({ code, quantity });
    const raids = { enchanted_fairy: { code: "enchanted_fairy", monster: "pixie", next: fy.now + h * 3.6e6, hours: 12, status: "finished_success" } };
    return toolsMade({ ...fy, characters, bank, raids, current: {}, blocked: {}, config: { ...DEFAULTS, ...fy.config, on: { ...DEFAULTS.on, ...fy.config.on } } as World["config"] });
  };
  const near = rank("First", at(20)), far = rank("First", at(60));
  cases.push(["5. dated: the window 20 h ahead — the eggs before the gate's kill; 60 h ahead — the gate's kill first", near.step.reason?.rule === "kit" && near.step.target === "src:egg" && far.step.reason?.rule === "kit" && far.step.target !== "src:egg" && far.step.work.kind === "kill",
    `20 h: ${said(near)} · 60 h: ${said(far)}`]);
}

let failed = 0;
for (const [name, pass, s] of cases) { console.log(`${pass ? "ok  " : "FAIL"} ${name}: ${s}`); if (!pass) failed++; }
console.log(failed ? `check-cap-hands: ${failed} of ${cases.length} failed` : `check-cap-hands: ${cases.length} cases ok`);
process.exit(failed ? 1 : 0);
