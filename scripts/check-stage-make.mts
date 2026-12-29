// Task 138 (B, C): a piece the stage asks made, and an event's drop off the market. The 00:00 snapshot of 12-28
// (scripts/fixtures/world-2026-12-28-0000.json; stage 5 with draconic_harvest on `achievements`, as the chat listed it at 14:03, and the
// two lines `make: { enchanter_pants: { count: 2 } }`, `bids.full_moon_vampire_cape` { max 100, count 4 }; the book of 00:00: 188 capes
// at 60; the Full Moon down; no step in flight):
//   1. the field: read, each left-out named (no wearable, off `pieces`, no recipe, no count); a stage with no field and one with an empty
//      map decide alike;
//   2. the need: Enchanter Pants ×2 for "the stage's make ×2" (no other work asks it), its bill's capes bought by the market rule — ×4 at
//      60, "the stage's bids line, at most 100 each", no bid placed (a fair ask covers them);
//   3. the capes banked: the 16 planks made by the woodcutter that is free (Fourth: Second's step is the market's), a piece of the stage's
//      set; the brewer's dated work (Third: a spawn's belt) is not passed though it could make them (woodcutting 40 given it);
//   4. the planks banked too: Third crafts the two pants (rule `fed`, the bank feeds them); two held: nothing more is asked;
//   5. off `bids`: the pants wait for the Full Moon (no plank made), the needs' row says so; two capes banked are no sale then
//      (stage 5's `offers` lists the cape): "not offered — a need asks 2" — and with the four banked, "a need asks 4".
//   6. a capped fighter's make kill (a Topaz Amulet's Wolf Hair, the keys held: rule `kit`) waits while the raid's keys are short (4 of 10:
//      Fifth, their hunter, takes the keys).
//   7. a make line whose bill a leaf puts out of reach (Medic Armor) asks nothing; the Stage card's line names it (gear.ts makeOut).
// On e273f5e all seven fail (no `make` read; an event's drop waits for its event; a waiting piece's held units offered).
//   npm run check -- check-stage-make
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { rank } from "../src/plan/planner/decide";
import { gearNeeds, makeOut } from "../src/plan/planner/gear";
import { needsOf } from "../src/plan/planner/needs";
import { parseStages, stageOf } from "../src/plan/planner/stage";
import type { Stage, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-28-0000.json", "utf8")) as { world: World }).world;
const PANTS = "enchanter_pants", CAPE = "full_moon_vampire_cape";
const st5 = fx.stages![4];
const LINES: Partial<Stage> = { make: { [PANTS]: { count: 2 } }, bids: { ...st5.bids, [CAPE]: { max: 100, count: 4 } } };
const worldOf = (s: Partial<Stage> = LINES, bank0: Record<string, number> = {}, keep = (o: { code: string }) => o.code === CAPE, bank = { magic_sap: 18, ...bank0 }): World => ({ // task 140: the Sun's kit's sap covered (17 of 18)
  ...fx, current: {}, bank: [...fx.bank.filter((b) => !(b.code in bank)), ...Object.entries(bank).map(([code, quantity]) => ({ code, quantity }))],
  market: { ...fx.market!, orders: fx.market!.orders.filter(keep) }, // the cape's asks alone: the market's other purchases are not this check's
  stages: fx.stages!.map((x, i) => (i === 4 ? { ...x, achievements: [...x.achievements!, "draconic_harvest"], spawns: [], ...s } : x)),
  config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"],
});
const W = worldOf();
const cases: [string, boolean, string][] = [];
const line = (name: string, w: World): string => { const s = rank(name, w).step; return `${s?.key} [${s?.reason?.rule}] ${s?.why?.slice(0, 150)}`; };

{
  const text = (make: unknown, pieces = ["enchanter_pants", "desert_wrap"]) => JSON.stringify({ stages: [{ name: "5", fighters: 50, pieces, make }] });
  const ok = parseStages(text({ [PANTS]: { count: 2 } }));
  const bad = parseStages(text({ copper_ore: { count: 1 }, mithril_sword: { count: 1 }, desert_wrap: { count: 1 }, [PANTS]: { count: 1.5 } }));
  const want = ["5: make.copper_ore (not a wearable)", "5: make.mithril_sword (not on the stage's pieces)", "5: make.desert_wrap (no recipe: `buy` it)", "5: make.enchanter_pants (not a count)"];
  const none = worldOf({}), empty = worldOf({ make: {} }), who = ["First", "Second", "Third", "Fourth", "Fifth"];
  const a = who.map((n) => line(n, none)), b = who.map((n) => line(n, empty));
  cases.push(["1. the field read, each left out named; no field and an empty one decide alike", JSON.stringify(ok.stages[0].make) === JSON.stringify({ [PANTS]: { count: 2 } }) && !ok.unknown.length
      && JSON.stringify(bad.unknown) === JSON.stringify(want) && !bad.stages[0].make && a.every((x, i) => x === b[i]),
    `${JSON.stringify(ok.stages[0].make)} | ${bad.unknown.join("; ")} | ${a.every((x, i) => x === b[i]) ? "alike" : a.map((x, i) => `${x} ≠ ${b[i]}`).join(" / ")}`]);
}
{
  const n = gearNeeds(W).needs.filter((x) => x.pieces.has(PANTS)), r = rank("Second", W), m = (r.market ?? []).find((o) => o.code === CAPE), bid = (r.bids ?? []).find((x) => x.code === CAPE);
  cases.push(["2. the need for the stage, its capes bought by the market rule at 60, no bid", n.length === 1 && n[0].for === "the stage's make ×2" && n[0].pieces.get(PANTS) === 2
      && r.step?.target === `buy:${CAPE}` && r.step.units === 4 && m?.rule === 0 && /×4 at 60 \(the stage's bids line, at most 100 each\)/.test(m.why) && !bid?.act,
    `${n.map((x) => `${x.for}: ${x.work}`).join("; ")} | ${r.step?.key} ×${r.step?.units}: ${r.step?.why.slice(0, 160)} | bid: ${bid?.why.slice(0, 120)}`]);
}
{
  const w = worldOf(LINES, { [CAPE]: 4 }), f = rank("Fourth", w).step, s = rank("Second", w).step;
  const w3 = { ...w, characters: w.characters.map((c) => (c.name === "Third" ? { ...c, woodcutting_level: 40 } : c)) }, t3 = rank("Third", w3).step;
  cases.push(["3. the capes banked: the free woodcutter makes the planks; the brewer's dated work first", f?.target === "mat:magical_plank" && f.units === 16 && f.reason?.rule === "fed" && /^worker, a piece of the stage's set: /.test(f.why)
      && s?.reason?.rule === "market" && t3?.target !== "mat:magical_plank" && /^worker, (a (spawn's|kill's) belt|the raid's kit): /.test(t3?.why ?? ""), // task 139 (C): the Sun's kit a window and one fight
    `Fourth: ${f?.key} ×${f?.units} ${f?.why.slice(0, 120)} | Second: ${s?.key} [${s?.reason?.rule}] | Third at woodcutting 40: ${t3?.key} ${t3?.why.slice(0, 90)}`]);
}
{
  const w = worldOf(LINES, { [CAPE]: 4, magical_plank: 16 }), t = rank("Third", w).step;
  const two = worldOf(LINES, { [PANTS]: 2 }), n = gearNeeds(two).needs.filter((x) => x.pieces.has(PANTS)), r2 = rank("Second", two);
  cases.push(["4. the bill banked: Third crafts the two; two held, nothing more", t?.target === `gear:${PANTS}` && t.units === 2 && t.reason?.rule === "fed" && !n.length && !(r2.market ?? []).some((o) => o.code === CAPE && o.rule === 0),
    `Third: ${t?.key} ×${t?.units} ${t?.why.slice(0, 120)} | two held: ${n.length} needs, ${r2.step?.key}`]);
}
{
  const off = { ...LINES, bids: st5.bids }, w = worldOf(off), row = needsOf(w).find((x) => x.code === PANTS), who = ["Second", "Fourth"].map((n) => rank(n, w));
  const cape = row?.short.find((s) => s.code === CAPE);
  const w2 = worldOf(off, { [CAPE]: 2 }), o2 = (rank("Second", w2).sales ?? []).find((x) => x.code === CAPE);
  const o4 = (rank("Second", worldOf(LINES, { [CAPE]: 4 })).sales ?? []).find((x) => x.code === CAPE);
  cases.push(["5. off bids: it waits for the Full Moon and says so; held capes are no sale", !!row && row.for.includes("the stage's make ×2") && cape?.event?.name === "Full Moon" && !cape.event.up
      && who.every((r) => r.step?.target !== "mat:magical_plank" && !(r.market ?? []).some((o) => o.code === CAPE && o.rule === 0))
      && !!o2 && o2.units === 0 && /not offered — a need asks 2$/.test(o2.why) && !!o4 && /not offered — a need asks 4$/.test(o4.why) && !!stageOf(w)?.offers?.[CAPE],
    `row: ${row?.for.join(", ")} — ${row?.short.map((s) => `${s.qty} ${s.code}${s.event ? ` (${s.event.name}, ${s.event.up ? "up" : "not up"})` : ""}`).join("; ")} | ${who.map((r) => r.step?.key).join(", ")} | 2 banked: ${o2?.why} | 4 banked, the line on: ${o4?.why}`]);
}
{
  // 6. a capped fighter's make leaf against the raid's keys: a make line for a Topaz Amulet (its Wolf Hair a capped fighter's kill)
  const held = fx.bank.find((b) => b.code === "topaz_amulet")?.quantity ?? 0, keyed = (keys: number): World => worldOf({ ...LINES, make: { topaz_amulet: { count: held + 1 } } }, { sonnengott_key: keys });
  const [a1, a5, b5] = [rank("First", keyed(11)).step, rank("Fifth", keyed(11)).step, rank("Fifth", keyed(4)).step];
  cases.push(["6. a capped fighter's make kill comes after the raid's keys: the keys held, the wolf; 4 of 10, the keys' hunter takes them", a1?.target === "src:wolf_hair" && a5?.target === "src:wolf_hair" && a1.reason?.rule === "kit" && /the stage's make ×/.test(a1.why)
      && b5?.target === "src:sonnengott_key" && b5.reason?.rule === "kit",
    `11 held: First ${a1?.key}, Fifth ${a5?.key} — ${a1?.why.slice(0, 110)} | 4 held: Fifth ${b5?.key} ${b5?.why.slice(0, 100)}`]);
}
{
  // 7. a make line its bill puts out of reach (Medic Armor: the Solar Desert Scorpion Tail on another layer) asks nothing and says why
  const w = worldOf({ ...LINES, pieces: [...st5.pieces!, "medic_armor"], make: { medic_armor: { count: 2 } } }), why = makeOut(w, "medic_armor");
  cases.push(["7. a make line out of reach: no need, the card's line says why", !gearNeeds(w).needs.some((x) => x.pieces.has("medic_armor") && x.key.startsWith("make:")) && /^the stage's make ×2: .*Solar Desert Scorpion Tail: another layer/.test(why ?? ""), `${why}`]);
}

let failed = 0;
for (const [name, ok, detail] of cases) {
  if (!ok) failed++;
  console.log(`${ok ? "ok  " : "FAIL"} ${name}: ${detail}`);
}
console.log(`check-stage-make: ${cases.length - failed} of ${cases.length} cases ok`);
process.exit(failed ? 1 : 0);
