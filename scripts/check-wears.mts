// Task 044: what the fleet wears — a bag (A) and the perfect pearl (B), on the zero-call service's World of 14:04 UTC on 11-28
// (scripts/fixtures/world-2026-11-28-1404.json: nobody wears a bag; novice_guide, altar_doll, lost_world_map on all five, the
// doll in artifact2; 24 small pearls, 55 tasks coins, 719 feathers in the bank), every character on, nothing running, DEFAULTS'
// roles (First and Fifth fighters; Second, Third, Fourth workers):
//   1. A.2: a satchel is a gear need of each character that is on and wears or holds no bag, beyond the bags the bank holds;
//   2. A.2: Third (gearcrafting) with the materials in the bank crafts it (rule `fed`, "worker, a bag"); without them a worker's
//      step gets them (a step whose parent is the satchel);
//   3. A.1: the bag is worn in every step — a gather's and a craft's set (jobGear) and a fighter's kill step (`wear`);
//   4. A.3, task 113: the nomadic merchant's order asks a backpack for each character that is on, the fighters too, inside the gold
//      floor; a fighter's pool leaves the bank's backpacks out while a worker that is on wears none;
//   5. B.1: with 20 small pearls banked a perfect pearl is bought (pearlBuy), for a fighter first (by name: Fifth); not with 19, not
//      when all wear one;
//   6. B.2: a fighter's kill step wears the pearl in the doll's slot, a gather keeps the doll; a worker's pool leaves the pearl
//      out while a fighter lacks one (its kill step wears the doll), and takes it once both fighters wear one;
//   7. B.3: small pearls are kept from the merchants while a pearl is wanted.
// npm run check -- check-wears
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { rank } from "../src/plan/planner/decide";
import { itemsOf } from "../src/plan/planner/compile";
import { gearNeeds } from "../src/plan/planner/gear";
import { poolBank } from "../src/plan/planner/stock";
import { jobGear, jobSetFromRecommendation, ownedFightRec } from "../src/plan/jobgear";
import { merchantOrder } from "../src/plan/events";
import type { Character } from "../src/types/api";
import type { Step, World } from "../src/plan/planner/types";
import { toolsMade } from "./tools-made.mts"; // task 046: the open tools made — what this check tests is not the tool rule
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();
// red first: on a tree without task 044 the module is missing — its cases fail, the others still run
const wears: Record<string, any> = await import("../src/plan/planner/wears").catch(() => ({}));

const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-11-28-1404.json", "utf8")) as { world: World }).world;
const ALL = ["First", "Second", "Third", "Fourth", "Fifth"];
const worldOf = (o: { bank?: Record<string, number>; patch?: Record<string, Partial<Character>>; blocked?: World["blocked"] } = {}): World => toolsMade({
  ...fx, current: {}, costs: {}, bags: undefined, market: undefined, blocked: o.blocked ?? {},
  bank: [...fx.bank.filter((b) => !(o.bank && b.code in o.bank)), ...Object.entries(o.bank ?? {}).filter(([, q]) => q > 0).map(([code, quantity]) => ({ code, quantity }))],
  characters: fx.characters.map((c) => ({ ...c, ...o.patch?.[c.name] }) as Character),
  config: { ...DEFAULTS, ...fx.config, on: Object.fromEntries(ALL.map((n) => [n, true])), roles: DEFAULTS.roles } as World["config"],
});
const cases: [string, boolean, string][] = [];
const ch = (w: World, n: string): Character => w.characters.find((c) => c.name === n)!;
const has = (b: { code: string; quantity: number }[], code: string): number => b.reduce((t, x) => t + (x.code === code ? x.quantity : 0), 0);
/** `name`'s steps down its order: each step taken blocked in turn until `stop` says so (at most 20). */
function walk(name: string, o: Parameters<typeof worldOf>[0], stop: (s: Step) => boolean): { step: Step; seen: Step[] } {
  const blocked: World["blocked"] = {}, seen: Step[] = [];
  for (let i = 0; ; i++) {
    const s = rank(name, worldOf({ ...o, blocked })).step;
    seen.push(s);
    if (i >= 20 || stop(s) || s.as === "fallback") return { step: s, seen };
    blocked[`${s.target}@${name}`] = { until: fx.now + 864e5, why: "check" };
  }
}
const said = (ss: Step[]): string => ss.map((s) => `${s.reason?.rule} ${s.target}`).join(" → ");
const bagNeeds = (w: World): string[] => gearNeeds(w).needs.filter((n) => n.key.startsWith("bag:")).map((n) => `${n.for}:${[...n.pieces].map(([c, q]) => `${c}×${q}`).join("+")}`);
const arts = (m: Partial<Record<string, string>> | undefined): string => ["artifact1", "artifact2", "artifact3"].map((g) => m?.[g] ?? "-").join(",");

// ── 1. A.2: a satchel is a need of each character with no bag, beyond the bank's bags ──
{
  const all = bagNeeds(worldOf()), two = bagNeeds(worldOf({ bank: { satchel: 2 } })), worn = bagNeeds(worldOf({ patch: { First: { bag_slot: "satchel" } } }));
  cases.push(["1. no bag anywhere → a satchel needed for each of the five; two in the bank → for the other three; First wears one → not for First",
    all.join() === ALL.map((n) => `${n}:satchel×1`).join() && two.join() === ["Third", "Fourth", "Fifth"].map((n) => `${n}:satchel×1`).join() && worn.join() === ALL.slice(1).map((n) => `${n}:satchel×1`).join(),
    `none: ${all.join(", ") || "none"}; two banked: ${two.join(", ") || "none"}; First wears one: ${worn.join(", ") || "none"}`]);
}

// ── 2. A.2: the gearcrafter crafts it; its materials are a worker's step ──
{
  const mats = { cowhide: 25, jasper_crystal: 5 };
  const a = walk("Third", { bank: mats }, (s) => s.target === "gear:satchel" || !["market", "cook", "fed"].includes(s.reason?.rule ?? ""));
  // task 090: the cook ahead due (a day of the fighters' burn), so rule `fed`'s "a piece first" takes any piece the bank feeds
  cases.push(["2. the materials in the bank → Third crafts satchels (rule fed, \"worker, a bag\" or \"a piece first\") before its batches and needs",
    a.step.target === "gear:satchel" && a.step.reason?.rule === "fed" && /^worker, (a bag|a piece first)/.test(a.step.why) && a.step.work.kind === "craft", `${said(a.seen)}; ${a.step.why.slice(0, 160)}`]);
  const b = walk("Fourth", {}, (s) => s.parent === "gear:satchel" || !["market", "cook", "fed", "tidy"].includes(s.reason?.rule ?? ""));
  cases.push(["…no cowhide or jasper in the bank → a worker's step gets them for the satchel (rule fed)",
    b.step.parent === "gear:satchel" && b.step.reason?.rule === "fed", `${said(b.seen)}; ${b.step.why.slice(0, 160)}`]);
}

// ── 3. A.1: the bag is worn in every step ──
{
  const w = worldOf({ bank: { satchel: 1 } });
  const g = jobGear(ch(w, "Third"), w.bank, { kind: "gather", skill: "fishing" }), c = jobGear(ch(w, "Third"), w.bank, { kind: "craft", skill: "gearcrafting" });
  const k = walk("First", { bank: { satchel: 1 } }, (s) => s.work.kind === "kill");
  const fight = itemsOf(k.step, ch(w, "First")).find((x) => x.kind === "fight") as { wear?: Record<string, string> } | undefined;
  cases.push(["3. a satchel in the bank → worn by a gather's and a craft's set, and First's kill step wears it (its fight item too)",
    g?.bag === "satchel" && c?.bag === "satchel" && k.step.work.kind === "kill" && k.step.wear?.bag === "satchel" && fight?.wear?.bag === "satchel",
    `gather ${g?.bag || "-"}, craft ${c?.bag || "-"}; First ${said(k.seen)}: wear bag ${k.step.wear?.bag ?? "-"}, the fight item's ${fight?.wear?.bag ?? "-"}`]);
}

// ── 4. A.3, task 113: a backpack asked for each character that is on, the fighters too ──
{
  const w = worldOf();
  const buys = (o: ReturnType<typeof merchantOrder>): string => (o?.items ?? []).filter((x) => x.kind === "buy").map((x) => `${(x as { code: string }).code}×${(x as { quantity: number }).quantity}`).join(",");
  const rich = merchantOrder("nomadic_merchant", w.bank, 300_000, w.characters, {}, () => false, 100, w.characters);
  const poor = merchantOrder("nomadic_merchant", w.bank, 80_000, w.characters, {}, () => false, 100, w.characters);
  const none = merchantOrder("nomadic_merchant", w.bank, 300_000, w.characters, {}, () => false, 100, []);
  cases.push(["4. the nomadic merchant: a backpack for each of the five that are on at 300,000 gold, one at 80,000 (the 5,000 floor kept), none with nobody on",
    buys(rich) === "backpack×5" && buys(poor) === "backpack×1" && buys(none) === "", `300k: ${buys(rich) || "nothing"}; 80k: ${buys(poor) || "nothing"}; nobody on: ${buys(none) || "nothing"}`]);
  const lack = has(poolBank(worldOf({ bank: { backpack: 1 } }), "First"), "backpack");
  const full = has(poolBank(worldOf({ bank: { backpack: 1 }, patch: { Second: { bag_slot: "backpack" }, Third: { bag_slot: "backpack" }, Fourth: { bag_slot: "backpack" } } }), "First"), "backpack");
  const third = has(poolBank(worldOf({ bank: { backpack: 1 } }), "Third"), "backpack");
  cases.push(["…a banked backpack is out of a fighter's pool while a worker wears none (in a worker's); every worker wears one → in the fighter's",
    lack === 0 && third === 1 && full === 1, `First's pool: ${lack} (workers without), ${full} (workers with); Third's: ${third}`]);
}

// ── 5. B.1: the pearl bought with 20 small pearls banked, a fighter's first ──
{
  const buy = (w: World): string => { const b = wears.pearlBuy?.(w); return b ? `${b.who} at ${b.npc} for ${b.price} ${b.currency}` : "none"; };
  const all = Object.fromEntries(ALL.map((n) => [n, { artifact2_slot: "perfect_pearl" }]));
  const a = buy(worldOf()), b = buy(worldOf({ bank: { small_pearls: 19 } })), c = buy(worldOf({ patch: all })), d = buy(worldOf({ bank: { perfect_pearl: 1 } }));
  cases.push(["5. 24 small pearls → a perfect pearl bought at the archaeologist for Fifth (a fighter first, then by name); 19 → none; all five wear one → none; one banked → for First",
    a === "Fifth at archaeologist for 20 small_pearls" && b === "none" && c === "none" && d.startsWith("First at archaeologist"), `24: ${a}; 19: ${b}; all wear one: ${c}; one banked: ${d}`]);
}

// ── 6. B.2: the artifacts by the step ──
{
  const w = worldOf({ bank: { perfect_pearl: 1 } });
  const k = walk("First", { bank: { perfect_pearl: 1 } }, (s) => s.work.kind === "kill");
  const g = jobGear(ch(w, "First"), w.bank, { kind: "gather", skill: "mining" });
  const rec = ownedFightRec(ch(w, "First"), w.bank, "skeleton");
  const own = rec && jobSetFromRecommendation(ch(w, "First"), w.bank, rec);
  cases.push(["6. a pearl banked → First's kill step wears it in the doll's slot (artifact2), its own fight solve too; a gather keeps the doll",
    k.step.work.kind === "kill" && arts(k.step.wear) === "novice_guide,perfect_pearl,lost_world_map" && arts(own) === "novice_guide,perfect_pearl,lost_world_map" && arts(g) === "novice_guide,altar_doll,lost_world_map",
    `kill step ${arts(k.step.wear)}; own solve ${arts(own)}; gather ${arts(g)}`]);
  const kit = (x: World, n: string): string => arts(wears.kitOf?.(ch(x, n), x));
  const both = worldOf({ bank: { perfect_pearl: 1 }, patch: { First: { artifact2_slot: "perfect_pearl" }, Fifth: { artifact2_slot: "perfect_pearl" } } });
  // task 142 (A): a worker's fight earns no XP the stage asks (no `lone`): no pin — the guide and the map, which its solve leaves out,
  // are banked by the reset (the kit names their slots "")
  cases.push(["…a worker's pool leaves the pearl out while a fighter lacks one (its kill wears the doll); both fighters wear one → the worker's kill takes it",
    has(poolBank(w, "Third"), "perfect_pearl") === 0 && kit(w, "Third") === ",altar_doll," && kit(both, "Third") === "perfect_pearl,altar_doll,",
    `Third's pool ${has(poolBank(w, "Third"), "perfect_pearl")}, its kill ${kit(w, "Third")}; both fighters wear one: ${kit(both, "Third")}`]);
}

// ── 7. B.3: small pearls kept while a pearl is wanted ──
{
  const all = Object.fromEntries(ALL.map((n) => [n, { artifact2_slot: "perfect_pearl" }]));
  const a = !!wears.pearlKept?.(worldOf(), "small_pearls"), b = !!wears.pearlKept?.(worldOf({ patch: all }), "small_pearls"), c = !!wears.pearlKept?.(worldOf(), "shell");
  cases.push(["7. small pearls kept from the merchants while a pearl is wanted; not once all five wear one; another code not", a && !b && !c, `wanted: ${a}; all wear one: ${b}; shell: ${c}`]);
}

let failed = 0;
for (const [name, pass, why] of cases) { console.log(`${pass ? "ok  " : "FAIL"} ${name}: ${why}`); if (!pass) failed++; }
console.log(failed ? `check-wears: ${failed} of ${cases.length} failed` : `check-wears: ${cases.length} cases ok`);
process.exit(failed ? 1 : 0);
