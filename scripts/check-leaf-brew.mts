// Task 146 (A, B, C): a potion's leaves, the one that bounds the brew first. The 00:00 snapshot of 01-01 (scripts/fixtures/world-2027-01-01-0000.json:
// the farm at the Sandwhisper Empress with its thirds, the Sun's kit and the Fennec's belt) with the bank of 13:38 UTC — Nettle Leaf 1,534 (205
// more in Second's and Fourth's bags), Algae 3,638, no Sunflower, Health Splash 320 (the Sun's kit asks 542), Greater Health 78 (the Sun's 72),
// Glowstem Leaf 962, Egg 46; the Enhanced Health Splash at the kit's 520 and the stage's drop codes deleted (the day's tidy done); nobody
// wears a Health Splash, no step in flight, no market:
//   1. A, B: Second's and Fourth's decision is the kit's Sunflower — its 111 alone, dated, "the raid's kit" — and nobody's is the Algae;
//   2. 300 Sunflowers banked: Third brews the kit's 222 ("the raid's kit", not the farm's thousands);
//   3. the kit whole and the Fennec's belt laid up (300 Greater Health), the three leaves level (Nettle 1,000, Sunflower 480, Algae 520): the
//      next gather is the Sunflower, the fewest brews (rule `farm-kit`); with the Algae at nil, of the splash's leaves Third's candidate is the
//      Algae and Second and Fourth have none (the Nettle and the Sunflower past it cut `brew`);
//   4. C: the kit whole, the belt not begun (the Greater Health at the kit's 72), 60 Eggs — the farm's day open, the bank pays the belt's trip
//      whole: Third brews it ("a kill's belt");
//   5. C: the 13:38 bank, Second's and Fourth's Sunflower in flight: Third brews the Fennec's belt (the raid's window short, its dated work in
//      other hands);
//   6. C, the raid's window kept: 300 Sunflowers, the kit short of 222 Health Splash and 150 Algae — the kit's brew takes 111 of them, the belt's
//      trip would take 48: the belt stays shut, Third brews the kit's; with 200 Algae the belt opens and Third still brews the kit's first.
// On 2f0f73f (S10-22's landing) all six fail: the leaves go by key (the Nettle under "the day's offerings", the farm's units), the belt waits for
// the raid's window held whole and, not begun, for a day of the farm's potions.  npm run check -- check-leaf-brew
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { eventStockParents, stocksOf } from "../src/plan/planner/consumables";
import { rank } from "../src/plan/planner/decide";
import type { Step, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/world-2027-01-01-0000.json", "utf8")) as { world: World }).world;
const HS = "health_splash_potion", GH = "greater_health_potion";
const BANK: Record<string, number> = { nettle_leaf: 1534, algae: 3638, sunflower: 0, [HS]: 320, [GH]: 78, glowstem_leaf: 962, egg: 46, enhanced_health_splash_potion: 520 };
const bags: Record<string, number> = { Second: 103, Fourth: 102 }; // the 205 Nettle Leaf in their bags
const worldOf = (bank: Record<string, number> = {}, current: World["current"] = {}): World => {
  const b = { ...BANK, ...bank };
  const w: World = {
    ...fx, now: Date.parse("2027-01-01T13:38:00Z"), current, away: undefined, inside: undefined, market: undefined,
    bank: [...fx.bank.filter((x) => !(x.code in b) && !(fx.drop ?? []).includes(x.code)), ...Object.entries(b).filter(([, q]) => q > 0).map(([code, quantity]) => ({ code, quantity }))],
    characters: fx.characters.map((c) => {
      const r = c as unknown as Record<string, unknown>, off = Object.keys(r).filter((k) => /^utility\d_slot$/.test(k) && r[k] === HS);
      const inv = c.inventory.map((i) => (i.code === HS ? { ...i, code: "", quantity: 0 } : i));
      const free = inv.findIndex((i) => !i.code);
      if (bags[c.name] && free >= 0) inv[free] = { ...inv[free], code: "nettle_leaf", quantity: bags[c.name] };
      return { ...c, ...Object.fromEntries(off.flatMap((k) => [[k, ""], [`${k}_quantity`, 0]])), inventory: inv };
    }),
    config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"],
  };
  return { ...w, stocks: stocksOf(w) }; // the runtime's two passes: a decision's stocks are the next World's
};
const cases: [string, boolean, string][] = [];
const line = (s: Step | undefined): string => `${s?.target} ×${s?.units} [${s?.reason?.rule}] ${s?.why?.slice(0, 120)}`;
const W = worldOf();
const kitSun = (s: Step): boolean => s.target === "src:sunflower" && s.units === 111 && s.reason?.rule === "fed" && /^worker, the raid's kit: supply: Sunflower: 111 actions short for the raid's kit: Health Splash Potion ×222 /.test(s.why);
{
  const s2 = rank("Second", W).step, s3 = rank("Third", W).step, s4 = rank("Fourth", W).step;
  cases.push(["1. the kit's 111 Sunflowers, dated, Second's and Fourth's; nobody's the Algae", kitSun(s2) && kitSun(s4) && ![s2, s3, s4].some((s) => s.target === "src:algae"),
    `Second: ${line(s2)} | Third: ${line(s3)} | Fourth: ${line(s4)}`]);
}
{
  const t = rank("Third", worldOf({ sunflower: 300 })).step;
  cases.push(["2. 300 Sunflowers banked: Third brews the kit's 222", t.target === `mat:${HS}` && t.units === 222 && t.reason?.rule === "fed" && /^worker, the raid's kit: /.test(t.why), line(t)]);
}
{
  const w = worldOf({ nettle_leaf: 1000, sunflower: 480, algae: 520, [HS]: 542, [GH]: 300 }), s2 = rank("Second", w).step, s4 = rank("Fourth", w).step;
  // the Algae at nil: of the splash's leaves the candidates — Third's the Algae, Second's and Fourth's none (the Nettle and the Sunflower cut `brew`)
  const nil = worldOf({ nettle_leaf: 1000, sunflower: 500, algae: 0, [HS]: 542, [GH]: 300 });
  const hsLeaves = (n: string): string[] => rank(n, nil).supply.filter((c) => c.brew?.potion === HS && c.target.key.startsWith("src:")).map((c) => c.target.key).sort();
  const t = hsLeaves("Third"), n2 = hsLeaves("Second"), n4 = hsLeaves("Fourth");
  const farmSun = (s: Step): boolean => s.target === "src:sunflower" && s.reason?.rule === "farm-kit" && /^worker, the farm's potions: /.test(s.why);
  cases.push(["3. the leaves level: the Sunflower next (the fewest brews); the Algae at nil: Third's, no Nettle or Sunflower past it", farmSun(s2) && farmSun(s4) && t.join() === "src:algae" && !n2.length && !n4.length,
    `level: Second ${line(s2)} | Fourth ${line(s4)} || algae nil, the splash's leaves: Third [${t}] | Second [${n2}] | Fourth [${n4}]`]);
}
const belt = (s: Step): boolean => s.target === `mat:${GH}` && s.reason?.rule === "fed" && /^worker, a kill's belt: /.test(s.why);
{
  const t = rank("Third", worldOf({ [HS]: 542, [GH]: 72, egg: 60 })).step;
  cases.push(["4. C: the kit whole, the belt not begun, the farm's day open — the bank pays the trip: Third brews the belt", belt(t), line(t)]);
}
{
  const s2 = rank("Second", W).step, s4 = rank("Fourth", W).step, t = rank("Third", worldOf({}, { Second: s2, Fourth: s4 })).step;
  cases.push(["5. C: the 13:38 bank, the kit's Sunflowers in flight: Third brews the Fennec's belt", kitSun(s2) && belt(t), `in flight: ${s2.target} ×${s2.units}, ${s4.target} ×${s4.units} | Third: ${line(t)}`]);
}
{
  const at = (algae: number) => { const w = worldOf({ sunflower: 300, algae }); return { t: rank("Third", w).step, open: eventStockParents(w, "Third").some((p) => p.key === `stock:${GH}`) }; };
  const a = at(150), b = at(200), kit = (s: Step): boolean => s.target === `mat:${HS}` && s.units === 222 && /^worker, the raid's kit: /.test(s.why);
  cases.push(["6. C: the window kept — the Algae short of the kit's brew and the belt's trip: the belt shut; with enough, open, the kit's brew first", kit(a.t) && !a.open && kit(b.t) && b.open,
    `150 Algae: Third ${line(a.t)}, belt open ${a.open} | 200: Third ${line(b.t)}, belt open ${b.open}`]);
}

let failed = 0;
for (const [name, ok, detail] of cases) {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}\n     ${detail}`);
  if (!ok) failed++;
}
if (failed) { console.log(`\n${failed} of ${cases.length} failed`); process.exit(1); }
console.log(`\nall ${cases.length} hold`);
