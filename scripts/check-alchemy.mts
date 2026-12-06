// Task 043: Second a worker again (A) and alchemy a lane (B), on the zero-call service's World of 14:04 UTC on 11-28
// (scripts/fixtures/world-2026-11-28-1404.json: Third at alchemy 37 — 28,575 of 31,100 —, the bank's 216 nettle leaves, 241
// sunflowers, 125 algae, no egg), every character on, nothing running, DEFAULTS' roles; the fixture's stages with alchemy named
// in `gathering` (40, 40, 45, 50 — stage.json's):
//   1. B.1: alchemy named → its holder is the highest alchemy of the workers, Third; not named, or no stages → nobody's;
//   2. B.2–B.4: under the number, Third's step — the market's, the stock's cook and the fighters' food blocked as they come —
//      is a batch of the best recipe from the bank's plants (Health Splash Potion, rule `train`, "a batch from the bank"), and
//      nothing of fishing comes before it; with no nettle in the bank it is the gathering for it (the training's own leaf), and
//      (task 063, D2) no train step while the bank covers no run; the train item crafts that recipe;
//   3. B.3: with eggs in the bank Health Potion's batch is as good (same XP, same stock) and first by its code — the splash
//      potion, one the fleet uses, is taken; a recipe the bank covers still goes before one it does not;
//   4. B.1: at the number (alchemy 40) no candidate of Third's is alchemy work, and its step is none either;
//   5. no stages, and the fixture's stages (no alchemy): the five decisions are 09d425d's to the letter
//      (scripts/fixtures/alchemy-none-042.json, recorded there with 038's roles); task 044: the record of 044's tree, everyone with
//      a bag (scripts/fixtures/alchemy-none-044.json — 042's but for the steel rod's hours saved, the altar doll's cut counted);
//      task 045: alchemy-none-045.json — 044's but for a craft's walks once a bagful (the trout's 1080 cooked in 1.7 h, not 1.5);
//      task 048: alchemy-none-048.json — 046's but for the fighters' obsidian hunt's why, which names the Conjurer Cloak (gear.ts (f), its horns in that bank) beside the helmet; task 046: alchemy-none-046.json — Second and Third take a tool first (the Gold Axe, the Gold Pickaxe's topaz), and with
//      no stages First and Fifth the Obsidian Helmet's obsidian (COIN_FLOOR 5 alone moves them: its coins are in the bank)
//      and the obsidian chain's hours; task 052: alchemy-none-052.json — 048's but for Second, whose step is the tidy (the
//      fighters' margin outdates its level-20 weapons; this case keeps the fixture's bank slots, the others a roomy bank);
//      task 053: alchemy-none-053.json — 052's but for First's and Fifth's obsidian hunt, whose piece's best work is now Fifth's
//      wall at 41 (gear.ts wallsOf); task 054: alchemy-none-054.json — 053's but for that why's wall set, the one that saves most
//      after its G (the Cultist Acolyte with the staff, the helmet, the Flying Boots and an Emerald Ring); task 055: alchemy-none-055.json —
//      054's but for Third on the fixture's stages, which crafts the Flying Boots the bank feeds first (a piece first), not the topaz;
//      task 062: alchemy-none-062.json — 055's but for the tidy (a rare ingredient keeps no piece): Second's takes the Wooden Staff,
//      Mushmush Bow and Mushstaff, Third's the Adventurer Pants; task 090 (`--record <out.json>`): alchemy-none-090.json — 062's but
//      for the fighters' obsidian hunt's kills, shortfall and piece (a fight on the HP in hand eats its loss's share of a unit:
//      36 kills a chunk, not 62; the wall's piece the Emerald Ring);
//   6. A: Second is a worker (weaponcrafting and woodcutting; Fourth mining only); under the stage's weaponcrafting (31) with a
//      batch in the bank its step is the worker's batch — rule `train`, no `bank` flag (it may source), as before 039b.
// On 09d425d cases 1, 2, 3, 5 (its Second a fighter) and 6 fail. npm run check -- check-alchemy
import { readFile, writeFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog, item } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { decide, rank } from "../src/plan/planner/decide";
import { itemsOf } from "../src/plan/planner/compile";
import { trainParents, trainPick } from "../src/plan/planner/train";
import { roleOf, rolesFor } from "../src/plan/planner/roles";
import type { Character } from "../src/types/api";
import type { Step, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-11-28-1404.json", "utf8")) as { world: World }).world;
const ALL = ["First", "Second", "Third", "Fourth", "Fifth"];
const NAMED: World["stages"] = fx.stages!.map((s, i) => ({ ...s, gathering: { ...s.gathering, alchemy: [40, 40, 45][i] ?? 50 } }));
const worldOf = (o: { bank?: Record<string, number>; stages?: World["stages"] | null; patch?: Record<string, Partial<Character>>; blocked?: World["blocked"] } = {}): World => ({
  ...fx, current: {}, costs: {}, bags: undefined, bankSlots: undefined, market: undefined, blocked: o.blocked ?? {}, stages: o.stages === null ? undefined : o.stages ?? NAMED,
  bank: [...fx.bank.filter((b) => !(o.bank && b.code in o.bank)), ...Object.entries(o.bank ?? {}).filter(([, q]) => q > 0).map(([code, quantity]) => ({ code, quantity }))],
  characters: fx.characters.map((c) => ({ ...c, bag_slot: "satchel", ...o.patch?.[c.name] }) as Character), // task 044: a bag each (the bag need is check-wears')
  config: { ...DEFAULTS, ...fx.config, on: Object.fromEntries(ALL.map((n) => [n, true])), roles: DEFAULTS.roles } as World["config"],
});
const cases: [string, boolean, string][] = [];
const ch = (w: World, n: string): Character => w.characters.find((c) => c.name === n)!;
const holders = (w: World): string[] => Object.entries(rolesFor(w)).filter(([, l]) => l.includes("alchemy")).map(([n]) => n);
/** Alchemy work: a train or level step of alchemy, a gather at an alchemy node, a craft of an alchemy recipe. */
const alchemy = (s: Step): boolean => s.work.kind === "train" || s.work.kind === "level" ? s.work.lane === "alchemy"
  : s.work.kind === "craft" ? item(s.work.code)?.craft?.skill === "alchemy" : s.target.includes("alchemy") || s.parent === "train:alchemy";
/** `name`'s steps down its order: each step taken blocked in turn until `stop` says so (at most 12). */
function walk(name: string, o: Parameters<typeof worldOf>[0], stop: (s: Step) => boolean): { step: Step; seen: Step[] } {
  const blocked: World["blocked"] = {}, seen: Step[] = [];
  for (let i = 0; ; i++) {
    const s = rank(name, worldOf({ ...o, blocked })).step;
    seen.push(s);
    if (i >= 12 || stop(s) || s.as === "fallback") return { step: s, seen };
    blocked[`${s.target}@${name}`] = { until: fx.now + 864e5, why: "check" };
  }
}
const said = (ss: Step[]): string => ss.map((s) => `${s.reason?.rule} ${s.target}`).join(" → ");

// ── 1. B.1: the holder ──
{
  const named = holders(worldOf()), none = holders(worldOf({ stages: null })), unnamed = holders(worldOf({ stages: fx.stages }));
  cases.push(["1. alchemy named → Third holds it (the highest alchemy); no stages or not named → nobody", named.join() === "Third" && !none.length && !unnamed.length,
    `named: ${named.join(", ") || "nobody"}; no stages: ${none.join(", ") || "nobody"}; not named: ${unnamed.join(", ") || "nobody"}`]);
}

// ── 2. B.2–B.4: a batch from the bank's plants, else the gathering for it; after the fighters' food, before fishing ──
{
  const before = (s: Step): boolean => ["market", "cook", "tool", "fed"].includes(s.reason?.rule ?? ""); // task 046: a tool before the food
  const a = walk("Third", {}, (s) => !before(s));
  const w = a.step.work as { lane?: string; code?: string; runs?: number };
  const p = trainPick("alchemy", ch(worldOf(), "Third"), worldOf());
  const it = itemsOf(a.step, ch(worldOf(), "Third")).find((x) => x.kind === "train") as { skill?: string; code?: string; runs?: number } | undefined;
  cases.push(["2. under the number → Third's step after the fighters' food: a batch of the best recipe from the bank's plants (rule train)",
    a.step.reason?.rule === "train" && w.lane === "alchemy" && w.code === "health_splash_potion" && w.code === p?.code && (w.runs ?? 0) <= p!.covered && a.step.why.startsWith("worker, a batch from the bank") && it?.skill === "alchemy" && it.code === w.code && it.runs === w.runs,
    `${said(a.seen)}; ${a.step.why.slice(0, 170)}; the item ${it?.skill} ${it?.code} ×${it?.runs}`]);
  const b = walk("Third", { bank: { nettle_leaf: 0 } }, (s) => !before(s) && alchemy(s));
  const fishFirst = b.seen.some((s) => s.target.startsWith("lvl:fishing") || s.target === "fallback:fishing");
  const own = walk("Third", { bank: { nettle_leaf: 0 } }, (s) => s.work.kind === "train" && s.work.lane === "alchemy");
  cases.push(["…no nettle in the bank → the gathering for it (the training's leaf), before any fishing; no train step while the bank covers no run",
    b.step.parent === "train:alchemy" && b.step.target === "src:nettle_leaf" && b.step.work.kind === "gather" && !fishFirst
      && own.step.work.kind !== "train" && !own.seen.some((s) => s.work.kind === "train" && s.work.lane === "alchemy"),
    `${said(b.seen)}; then ${said(own.seen.slice(b.seen.length))}`]);
}

// ── 3. B.3: within a tenth of the best, the potion the fleet uses ──
{
  const eggs = worldOf({ bank: { egg: 500 } }), t = ch(eggs, "Third");
  const p = trainPick("alchemy", t, eggs);
  const hp = trainPick("alchemy", t, eggs, "health_potion"), sp = trainPick("alchemy", t, eggs, "health_splash_potion");
  const only = worldOf({ bank: { egg: 500, algae: 0 } }), q = trainPick("alchemy", ch(only, "Third"), only);
  cases.push(["3. eggs in the bank: Health Potion as good and first by its code → the splash potion (the fleet uses it); one the bank covers before one it does not",
    p?.code === "health_splash_potion" && !!hp && !!sp && hp.covered >= hp.batch && hp.xp === sp.xp && q?.code === "health_potion",
    `picked ${p?.code}; health potion ${hp?.xp} XP, covered ${hp?.covered}; splash ${sp?.xp} XP, covered ${sp?.covered}; no algae: ${q?.code}`]);
}

// ── 4. B.1: at the number it stops ──
{
  const w = worldOf({ patch: { Third: { alchemy_level: 40, alchemy_xp: 0 } } }), r = rank("Third", w);
  const any = [...r.objectives, ...r.levels, ...r.supply, ...r.fillers].filter((c) => alchemy(c.step));
  const parents = trainParents(w, "Third", 2000).filter((p) => p.key === "train:alchemy");
  const down = walk("Third", { patch: { Third: { alchemy_level: 40, alchemy_xp: 0 } } }, () => false);
  cases.push(["4. at alchemy 40 → no training parent, no alchemy candidate, no alchemy step down Third's order (the fallback fishes)",
    !any.length && !parents.length && !down.seen.some(alchemy) && down.step.target === "fallback:fishing", `${any.length} candidates; ${said(down.seen)}`]);
}

// ── 5. a World with no stage, or a stage that names no alchemy: 09d425d's decisions ──
{
  const rec = JSON.parse(await readFile("scripts/fixtures/alchemy-none-090.json", "utf8")) as { w: string; name: string; key: string; rule?: string; why: string }[];
  const now = rec.map((x) => { const s = decide(x.name, { ...worldOf({ stages: x.w === "no stages" ? null : fx.stages }), bankSlots: fx.bankSlots }); return { w: x.w, name: x.name, key: s.key, rule: s.reason?.rule, why: s.why }; }); // the record's bank as it was
  const out = process.argv.indexOf("--record"); // task 090: `--record <out.json>` writes this tree's ten decisions
  if (out > 0) await writeFile(process.argv[out + 1], JSON.stringify(now, null, 1));
  const diff = rec.filter((x, i) => now[i].key !== x.key || now[i].why !== x.why || now[i].rule !== x.rule);
  cases.push(["5. no stages, and stages that name no alchemy → the five decisions of 090's tree (Second a worker there too)", rec.length === 10 && !diff.length,
    diff.length ? `differ: ${diff.map((x) => `${x.w} ${x.name}`).join(", ")}` : `${rec.length} decisions the same`]);
}

// ── 6. A: Second a worker again ──
{
  const w = worldOf(), l = rolesFor(w);
  const stages = NAMED!.map((s, i) => (i === 0 ? { ...s, crafts: { ...s.crafts, weaponcrafting: 31 } } : s));
  const sec = ch(worldOf({ stages }), "Second"), p = trainPick("weaponcrafting", sec, worldOf({ stages }));
  const r = p ? item(p.code)!.craft! : undefined;
  const batch = r ? Object.fromEntries(r.items.map((g) => [g.code, g.quantity * p!.batch * 2])) : {};
  const a = walk("Second", { stages, bank: batch }, (s) => s.work.kind === "train" || !["market", "cook", "tool", "fed"].includes(s.reason?.rule ?? ""));
  const it = itemsOf(a.step, sec).find((x) => x.kind === "train") as { bank?: boolean } | undefined;
  cases.push(["6. Second a worker: weaponcrafting and woodcutting (Fourth mining); a batch in the bank → the worker's batch, no `bank` flag",
    roleOf("Second", w) === "worker" && l.Second.includes("weaponcrafting") && l.Second.includes("woodcutting") && !l.Fourth.includes("woodcutting")
      && a.step.reason?.role === "worker" && a.step.reason?.rule === "train" && a.step.work.kind === "train" && a.step.work.lane === "weaponcrafting" && !(a.step.work as { bank?: true }).bank && !it?.bank && a.step.why.startsWith("worker, a batch from the bank"),
    `Second ${roleOf("Second", w)}: ${l.Second.join(", ")}; Fourth: ${l.Fourth.join(", ")}; ${said(a.seen)}`]);
}

let failed = 0;
for (const [name, pass, why] of cases) { console.log(`${pass ? "ok  " : "FAIL"} ${name}: ${why}`); if (!pass) failed++; }
console.log(failed ? `check-alchemy: ${failed} of ${cases.length} failed` : `check-alchemy: ${cases.length} cases ok`);
process.exit(failed ? 1 : 0);
