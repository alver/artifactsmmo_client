// Task 065 (B): a worker's worn copy of a listed piece that a fighter's road asks is that fighter's copy (gear.ts handOver,
// World.hand): the need counts it as held, the worker's own sets leave it out and its next reset banks it (Step.off, the reset
// item's `off`, jobgear.ts withOff). On the live World of 12-01 12:52 UTC (scripts/fixtures/world-2026-12-01-1252.json) with
// the bank's two Stormforged Armors taken out — the World of 12:05: Second (a worker) and Fifth (a fighter) wear Gold Boots,
// one worker wears a Stormforged Armor (Fourth at 12:05, Third at 12:52), and both fighters' wall at 46 asks it:
//   1. the handover: Second's Gold Boots and Third's Stormforged Armor go to First (2 levels to the wall against Fifth's 3) — the
//      only worn copies handed (the bank's copies the road's sets hold are the fighters' too);
//   2. no Gold Boots made for First while Second wears a pair; one Stormforged Armor made (Fifth's), not two;
//   3. the workers' next sets leave them out: Second's kill set wears no Gold Boots, both steps carry `off`, compiled onto the
//      reset item; Third's fishing reset (the executor's own solve, which keeps a prospecting armor) strips the armor;
//   4. after those resets the two banked pieces stay First's (out of the workers' and Fifth's pools): nothing is made for First,
//      Second's next kill set and Third's fishing reset do not take them back, First's set wears them when its fight takes them
//      (at 46, its fight set wears the Gold Boots — since 066 its free step there is a craft; at 44 its XP pick's set takes neither);
//   5. a copy Fifth wears is never taken: with Second's pair gone, First's Gold Boots are made;
//   6. on the live World (two armors banked, Third wearing one) with Fifth's running step booking a banked one: no armor made.
// On 0a2d060 there is no handover: First's Gold Boots and two armors are made, and nothing strips a worker's piece.
//   node --import tsx scripts/check-handover.mts
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { rank } from "../src/plan/planner/decide";
import { fightRec } from "../src/plan/planner/reach";
import { itemsOf } from "../src/plan/planner/compile";
import { wear } from "../src/plan/planner/forward";
import * as gear from "../src/plan/planner/gear";
import * as jobgear from "../src/plan/jobgear";
import { GEAR_SLOTS, slotCode } from "../src/types/api";
import type { World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

type Hand = { code: string; from: string; to: string };
const handOver = (gear as unknown as { handOver?: (w: World) => Hand[] }).handOver ?? ((): Hand[] => []); // 0a2d060: none
const withOff = (jobgear as unknown as { withOff?: (ch: World["characters"][number], d: Record<string, string>, off?: string[]) => Record<string, string> }).withOff ?? ((_c, d) => d);

const fx = JSON.parse(await readFile("scripts/fixtures/world-2026-12-01-1252.json", "utf8")) as { world: World };
const config = { ...DEFAULTS, ...fx.world.config, on: { ...DEFAULTS.on, ...fx.world.config.on } } as World["config"];
const w0: World = { ...fx.world, config, bank: fx.world.bank.filter((b) => b.code !== "stormforged_armor") };
const handed = (w: World): World => ({ ...w, hand: handOver(w) } as World);
const copies = (w: World, code: string): string => { const p = gear.gearPieces(w).get(code); return p ? [...p.copies].map(([n, k]) => `${n} ${k}`).join(", ") : "none"; };
const cases: [string, boolean, string][] = [];
const BOOTS = "gold_boots", ARMOR = "stormforged_armor";

// ── 1. the handover ──
const w1 = handed(w0), hand = handOver(w0);
{
  const worn = hand.filter((h) => h.from);
  const ok = worn.length === 2 && worn.some((h) => h.code === BOOTS && h.from === "Second" && h.to === "First") && worn.some((h) => h.code === ARMOR && h.from === "Third" && h.to === "First");
  cases.push(["1. Second's Gold Boots and Third's Stormforged Armor go to First", ok, JSON.stringify(hand)]);
}
// ── 2. what is made ──
{
  const before = `gold boots: ${copies(w0, BOOTS)}; armor: ${copies(w0, ARMOR)}`;
  const boots = gear.gearPieces(w1).get(BOOTS), armor = gear.gearPieces(w1).get(ARMOR);
  const ok = !boots?.copies.get("First") && armor?.copies.size === 1 && armor.copies.get("Fifth") === 1;
  cases.push(["2. no Gold Boots made for First; one Stormforged Armor (Fifth's), not two", ok, `without the handover ${before} ‖ with it gold boots: ${copies(w1, BOOTS)}; armor: ${copies(w1, ARMOR)}`]);
}
// ── 3. the workers' next sets ──
const s2 = rank("Second", w1).step, s3 = rank("Third", w1).step;
{
  const second = w1.characters.find((c) => c.name === "Second")!, third = w1.characters.find((c) => c.name === "Third")!;
  const reset2 = itemsOf(s2, second).find((it) => it.kind === "gear") as { off?: string[] } | undefined;
  const reset3 = itemsOf(s3, third).find((it) => it.kind === "gear") as { off?: string[] } | undefined;
  // the executor's fishing reset: its own solve on the bank of the moment keeps the prospecting armor; `off` strips it
  const fish = jobgear.jobGear(third, w1.bank, { kind: "gather", skill: "fishing" }) as Record<string, string>;
  const fishOff = withOff(third, fish, reset3?.off);
  const ok = !Object.values(s2.wear ?? {}).includes(BOOTS) && !!s2.off?.includes(BOOTS) && !!reset2?.off?.includes(BOOTS) && !!s3.off?.includes(ARMOR) && !!reset3?.off?.includes(ARMOR)
    && fish.body_armor === ARMOR && fishOff.body_armor === "";
  cases.push(["3. the workers' next sets leave them out; their resets strip them", ok, `Second ${s2.key} [${s2.reason?.rule}] wears ${JSON.stringify(s2.wear ?? {})} off ${JSON.stringify(reset2?.off)} · Third ${s3.key} [${s3.reason?.rule}] off ${JSON.stringify(reset3?.off)}; fishing reset body armor ${fish.body_armor || "none"} → ${fishOff.body_armor || "none"}`]);
}
// ── 4. after the workers' resets: the banked pieces stay First's ──
{
  const strip = (w: World, name: string, code: string): World => {
    const ch = w.characters.find((c) => c.name === name)!;
    const set = Object.fromEntries(GEAR_SLOTS.map((g) => [g, slotCode(ch, g)]).filter(([, c]) => c && c !== code));
    return wear(w, { character: name, wear: set } as never);
  };
  // their new steps are running (the old ones reserved the pieces for their sets)
  const wb: World = { ...strip(strip(w0, "Second", BOOTS), "Third", ARMOR), current: { ...w0.current, Second: s2, Third: s3 } };
  const w4 = handed(wb), h4 = w4.hand ?? [];
  const n2 = rank("Second", w4).step, n3 = rank("Third", w4).step, third = w4.characters.find((c) => c.name === "Third")!;
  const fish = withOff(third, jobgear.jobGear(third, w4.bank, { kind: "gather", skill: "fishing" }) as Record<string, string>, n3.off);
  // First at its wall's level: its next set takes its banked Gold Boots (the wall's other pieces are not made yet)
  const at46 = handed({ ...wb, characters: wb.characters.map((c) => (c.name === "First" ? { ...c, level: 46, max_hp: c.max_hp + 10 } : c)) });
  const f46 = rank("First", at46).step;
  // task 066: at its wall First has no admitted fight and its free step is the gearcrafting training's (the Royal Skeleton
  // Armor's gold bars: a craft, no set) — its fight set is read from the solve its kill steps wear (the flying snake's, the
  // Snakeskin Legs Armor's hides it hunted before 066)
  const set46 = fightRec(at46.characters.find((c) => c.name === "First")!, at46, "flying_snake")?.slots ?? ({} as Record<string, string>);
  const ok = [BOOTS, ARMOR].every((c) => h4.some((h) => h.code === c && h.to === "First" && !h.from)) && !gear.gearPieces(w4).get(BOOTS)?.copies.get("First")
    && !gear.gearPieces(w4).get(ARMOR)?.copies.get("First") // Fifth's is the one Third's running step makes
    && !Object.values(n2.wear ?? {}).includes(BOOTS) && fish.body_armor !== ARMOR && Object.values(set46).includes(BOOTS);
  cases.push(["4. banked by those resets, they stay First's: nothing made for First, no worker takes them back, First's set wears them", ok,
    `bank: ${w4.bank.filter((x) => x.code === BOOTS || x.code === ARMOR).map((x) => `${x.code} ${x.quantity}`).join(", ")}; hand ${JSON.stringify(h4.filter((h) => h.code === BOOTS || h.code === ARMOR))}; gold boots: ${copies(w4, BOOTS)}; armor: ${copies(w4, ARMOR)} · Second ${n2.key} boots ${n2.wear?.boots ?? "none"} · Third ${n3.key} off ${JSON.stringify(n3.off)}, its fishing reset's body armor ${fish.body_armor || "none"} · First at 44: ${rank("First", w4).step.key} wears boots ${rank("First", w4).step.wear?.boots}, body ${rank("First", w4).step.wear?.body_armor}; at 46: ${f46.key} [${f46.reason?.rule}], its fight set at the flying snake boots ${set46.boots}, body ${set46.body_armor}`]);
}
// ── 5. a fighter's copy is never taken ──
{
  const w5: World = { ...w0, characters: w0.characters.map((c) => (c.name === "Second" ? { ...c, boots_slot: "" } : c)) };
  const h5 = handOver(w5), s5 = rank("Fifth", handed(w5)).step;
  const ok = !h5.some((h) => h.code === BOOTS) && gear.gearPieces(handed(w5)).get(BOOTS)?.copies.get("First") === 1 && Object.values(s5.wear ?? {}).includes(BOOTS);
  cases.push(["5. a copy Fifth wears is not taken: with Second's pair gone, First's are made", ok, `${JSON.stringify(h5)}; gold boots: ${copies(handed(w5), BOOTS)}; Fifth ${s5.key} wears boots ${s5.wear?.boots}`]);
}

// ── 6. the live World of 12:52 (two armors banked): Fifth's running step has booked one — counted once ──
{
  const live: World = { ...fx.world, config };
  const f = live.current.Fifth!;
  const w6 = handed({ ...live, current: { ...live.current, Fifth: { ...f, wear: { ...(f.wear ?? {}), body_armor: ARMOR } } } });
  const ok = !gear.gearPieces(w6).get(ARMOR)?.copies.size && !(w6.hand ?? []).some((h) => h.code === ARMOR && h.to === "Fifth");
  cases.push(["6. a banked copy a fighter's running step booked is counted once: no armor made for First", ok, `hand ${JSON.stringify((w6.hand ?? []).filter((h) => h.code === ARMOR))}; armor: ${copies(w6, ARMOR)}`]);
}

let bad = 0;
for (const [name, ok, detail] of cases) {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}\n     ${detail}`);
  if (!ok) bad++;
}
console.log(bad ? `${bad} of ${cases.length} cases failed` : `OK (${cases.length} cases)`);
process.exit(bad ? 1 : 0);
