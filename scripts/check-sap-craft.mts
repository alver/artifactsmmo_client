// Task 140 (A, B, C): another worker's craft from the bank's raw. The 00:00 snapshot of 12-29 (scripts/fixtures/world-2026-12-29-0000.json:
// the Sun's kit 176 Enhanced Health Splash for 66 held, 1,748 Magic Wood and 3,442 Dead Wood banked, no Magic Sap, the Magic Apparition down)
// with stage 5 as it stood after 12:19 UTC — task 138's `make.enchanter_pants` 2 — and the four capes bought at 12:24 banked; no step in flight;
// `party.raidParties` 1 (task 143: the kit's one party, as on the start — with the members' three slots the split search lays the kit in
// for two parties here, which doubles the record-based ask, 176 → 352):
//   1. C: a woodcutter's decision is the Magic Sap's craft for the kit's 55 short (rule `fed`, "the raid's kit"), Second's and Fourth's alike;
//      with Second's in flight, Fourth makes the planks;
//   2. C: the sap banked, Third brews the splash (the market's line aside);
//   3. C: nothing asked of the market that the wood covers (the kit's wanted lines), the rest asked where it does not (no wood); with 500
//      wood the sap is what the planks' 96 leave: 26;
//   4. A, B: the kit's sap covered, Second and Fourth make the planks — on 968c438 both fished on `fallback`: the Sun's Sunflower (an alchemy
//      leaf of the kit outside their lanes, scored by art_of_teleportation) held the `make` leaf back as "a leaf of the kit" of theirs;
//   5. C's bounds: the Magic Apparition up, no sap is crafted (the gather is the event's, as before); no woodcutter at 35 on, none either (the
//      kit's line asks the market for it again).
// On 968c438 1, 3 and 4 fail (2, the brew of banked sap, and 5, the bounds, hold there too).  npm run check -- check-sap-craft
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { rank } from "../src/plan/planner/decide";
import { kitBuy } from "../src/plan/planner/market";
import type { ActiveEvent } from "../src/types/api";
import type { Stage, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-29-0000.json", "utf8")) as { world: World }).world;
const SAP = "magic_sap", EHS = "enhanced_health_splash_potion", PLANK = "magical_plank";
const MAKE: Partial<Stage> = { make: { enchanter_pants: { count: 2 } } };
const worldOf = (bank: Record<string, number> = {}, x: Partial<World> = {}): World => ({
  ...fx, current: {}, bank: [...fx.bank.filter((b) => !(b.code in bank)), ...Object.entries({ full_moon_vampire_cape: 4, ...bank }).map(([code, quantity]) => ({ code, quantity }))],
  stages: fx.stages!.map((s, i) => (i === 4 ? { ...s, ...MAKE, party: { ...s.party, raidParties: 1 } } : s)),
  config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"], ...x,
});
const cases: [string, boolean, string][] = [];
const line = (s: { key?: string; units?: number; reason?: { rule?: string }; why?: string } | undefined): string => `${s?.key} ×${s?.units} [${s?.reason?.rule}] ${s?.why?.slice(0, 110)}`;
const W = worldOf();
{
  const s2 = rank("Second", W).step, s4 = rank("Fourth", W).step, f4 = rank("Fourth", { ...W, current: { Second: s2 } }).step;
  const sap = (s: typeof s2) => s?.target === `mat:${SAP}` && s.reason?.rule === "fed" && /^worker, the raid's kit: /.test(s.why);
  cases.push(["1. a woodcutter crafts the kit's sap from the wood; with Second's in flight, Fourth makes the planks", sap(s2) && s2.units === 55 && sap(s4) && f4?.target === `mat:${PLANK}` && f4.units === 16,
    `Second: ${line(s2)} | Fourth: ${line(s4)} | Fourth, Second's in flight: ${line(f4)}`]);
}
{
  const t = rank("Third", worldOf({ [SAP]: 55 }, { market: undefined })).step;
  cases.push(["2. the sap banked: Third brews the splash", t?.target === `mat:${EHS}` && t.reason?.rule === "fed" && /^worker, the raid's kit: /.test(t.why), line(t)]);
}
{
  const names = ["Second", "Third", "Fourth"], lines = kitBuy(W, names)?.lines ?? [], none = kitBuy(worldOf({ magic_wood: 0 }), names)?.lines ?? [];
  const s = rank("Second", worldOf({ magic_wood: 500 })).step;
  cases.push(["3. nothing asked of the market that the wood covers; with 500 wood, the sap the planks' 96 leave", !lines.some((l) => l.includes("Magic Sap")) && none.some((l) => /Magic Sap ×\d+/.test(l)) && s?.target === `mat:${SAP}` && s.units === 26,
    `wanted: ${lines.join(" | ")} | no wood: ${none.join(" | ")} | 500 wood: ${line(s)}`]);
}
{
  const w = worldOf({ [SAP]: 55 }), s2 = rank("Second", w).step, s4 = rank("Fourth", w).step;
  const plank = (s: typeof s2) => s?.target === `mat:${PLANK}` && s.units === 16 && s.reason?.rule === "fed" && /^worker, a piece of the stage's set: /.test(s.why);
  cases.push(["4. the kit's sap covered: the planks, not the fallback", plank(s2) && plank(s4), `Second: ${line(s2)} | Fourth: ${line(s4)}`]);
}
{
  const at = new Date(fx.now).toISOString(), ev = { name: "Magic Apparition", code: "magic_apparition", duration: 60, previous_map: null, created_at: at, expiration: new Date(fx.now + 3.6e6).toISOString(),
    map: { map_id: 973, name: "Magic Tree", skin: "forest_magictree1", x: -4, y: 14, layer: "overworld", access: { type: "standard", conditions: [] }, interactions: { content: { type: "resource", code: "magic_tree" }, transition: null } } } as unknown as ActiveEvent;
  const up = rank("Second", worldOf({}, { events: [...(fx.events ?? []), ev] })), noSap = (r: typeof up) => !r.supply.some((c) => c.target.key === `mat:${SAP}`) && r.step.target !== `mat:${SAP}`;
  const off = worldOf({}, { config: { ...W.config, on: { ...W.config.on, Second: false, Fourth: false } } }), lines = kitBuy(off, ["Third"])?.lines ?? [];
  cases.push(["5. the tree up, no sap crafted; no woodcutter at 35 on, none either: the market asked", noSap(up) && noSap(rank("Third", off)) && lines.some((l) => /Magic Sap ×\d+/.test(l)),
    `up: Second ${line(up.step)} | off: ${lines.join(" | ")}`]);
}

let failed = 0;
for (const [name, ok, detail] of cases) {
  if (!ok) failed++;
  console.log(`${ok ? "ok  " : "FAIL"} ${name}: ${detail}`);
}
console.log(`check-sap-craft: ${cases.length - failed} of ${cases.length} cases ok`);
process.exit(failed ? 1 : 0);
