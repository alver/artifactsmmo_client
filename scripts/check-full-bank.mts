// Task 063: a full bank stops no step, trainings that can be made, the mark deletes — on the live World of 09:40 UTC on 12-01
// (scripts/fixtures/world-2026-12-01-0940.json: no event up, Third's bag holds 168 trout, the bank no trout and 371 cooked
// trout, 39 snakeskin, no demon horn, 1,393 raw chicken), nothing running:
//   1. B: the bank full, Third (the cook) with a bagful of trout it has no slot for cooks it where it stands — the bag's 168
//      trout into Cooked Trout (a stack the bank holds), no withdrawal, no reset; with a slot free it banks them instead;
//   2. D1: no demon up, weaponcrafting's picker takes no Gold Sword (its Demon Horn is an event's drop); with the batch's horns
//      banked the Gold Sword is a candidate again;
//   3. D2: no snakeskin (nor skeleton piece) banked, Third plans no gearcrafting train step and Fourth's next step brings the
//      hides (mat:snakeskin);
//      with the 39 banked the train step is back;
//   4. D3: a piece in a bag (the bank had no slot for it: Gold Boots) is not made a second time;
//   5. E: a marked code with no buyer and no recipe (raw chicken) is deleted — a step of the tidy's rank, every banked copy;
//      one character at a time; a marked piece nobody recycles or buys (the Ring of the Adept) loses its banked copies, the
//      worn one stays; a marked code with a buyer (gudgeon) or a recycler (the Wisdom Amulet) is not deleted.
// On 49bdb38 (062) every case fails. npm run check -- check-full-bank
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { rank } from "../src/plan/planner/decide";
import { trainPick, trainPlan } from "../src/plan/planner/train";
import { itemsOf } from "../src/plan/planner/compile";
import * as B from "../src/plan/planner/bank";
import type { Step, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-01-0940.json", "utf8")) as { world: World }).world;
const W = (o: { bank?: Record<string, number>; free?: number; current?: World["current"]; letGo?: string[]; bags?: Record<string, number> } = {}): World => {
  const bank = [...fx.bank.filter((b) => !(o.bank && b.code in o.bank)), ...Object.entries(o.bank ?? {}).filter(([, q]) => q > 0).map(([code, quantity]) => ({ code, quantity }))];
  return {
    ...fx, current: o.current ?? {}, bags: o.bags, bank, bankSlots: new Set(bank.map((b) => b.code)).size + (o.free ?? 60),
    config: { ...fx.config, ...(o.letGo ? { letGo: o.letGo } : {}) },
  };
};
const ch = (w: World, n: string) => w.characters.find((c) => c.name === n)!;
const cases: [string, boolean, string][] = [];
const show = (s?: Step): string => (s ? `${s.key} (${s.as}) — ${s.why.slice(0, 160)}` : "none");

// ── 1. B: a bagful the bank refuses, worked where it is ──
{
  const full = W({ free: 0 });
  const s = rank("Third", full).step;
  const items = s ? itemsOf(s, ch(full, "Third")) : [];
  const craft = items.find((it) => it.kind === "craft");
  cases.push(["1. B: the bank full, Third cooks its bag's 168 trout where it stands — no withdrawal, no reset",
    s.as === "bag" && s.work.kind === "craft" && s.work.code === "cooked_trout" && s.units === 168 && !Object.keys(s.withdraw ?? {}).length
      && !items.some((it) => it.kind === "gear" || it.kind === "withdraw") && craft?.kind === "craft" && craft.quantity === 168,
    `${show(s)}; items ${items.map((it) => it.kind).join(", ")}`]);
  const room = rank("Third", W({ free: 1 })).step;
  cases.push(["1b. B: with a slot free, no bag step (the bank takes the trout)", room.as !== "bag", show(room)]);
}

// ── 2. D1: an event's drop only while its event is up or the bank covers the batch ──
{
  const w = W();
  const second = ch(w, "Second");
  const p = trainPick("weaponcrafting", second, w);
  const sword = trainPick("weaponcrafting", second, w, "gold_sword");
  const horns = W({ bank: { demon_horn: 10 } });
  const back = trainPick("weaponcrafting", ch(horns, "Second"), horns, "gold_sword");
  cases.push(["2. D1: no demon up, weaponcrafting trains on no Gold Sword; with the batch's 10 horns banked it may",
    !!p && p.code !== "gold_sword" && !sword && !!back,
    `pick ${p?.code ?? "none"} (${p ? `${p.runs} runs, ${p.hours.toFixed(1)} h` : ""}); Gold Sword alone: ${sword ? "a candidate" : "none"}; with horns: ${back ? `a candidate, covered ${back.covered}` : "none"}`]);
}

// ── 3. D2: a training that waits for the fleet's material plans no train step ──
{
  // task 066: the banked skeleton pieces out too — else the Royal Skeleton Armor (a run of them banked) is the pick
  const w = W({ bank: { snakeskin: 0, skeleton_armor: 0, skeleton_pants: 0, skeleton_helmet: 0 } });
  const plan = trainPlan("gearcrafting", ch(w, "Third"), w);
  const third = rank("Third", w).step, fourth = rank("Fourth", w).step;
  const back = trainPlan("gearcrafting", ch(W(), "Third"), W());
  cases.push(["3. D2: no snakeskin banked — no train step for Third, Fourth's next step brings the hides; banked, the step is back",
    !plan && !(third.work.kind === "train" && third.work.lane === "gearcrafting") && fourth.target === "mat:snakeskin" && !!back,
    `plan ${plan ? plan.what : "none"}; Third ${show(third)}; Fourth ${show(fourth)}; with 39 banked: ${back?.what ?? "none"}`]);
}

// ── 4. D3: a piece in a bag is not made a second time (Fourth's amulet at 07:57; at 10:32 its bag held the Gold Boots the bank
// refused while Third's next step was to make a pair) ──
{
  const has = (w: World): boolean => rank("Third", w).supply.some((c) => c.target.key === "gear:gold_boots");
  const before = has(W()), after = has(W({ bags: { gold_boots: 1 } }));
  cases.push(["4. D3: Gold Boots in a bag (no slot for them) are no gear step", before && !after, `a candidate without them: ${before}; with them in a bag: ${after}`]);
}

// ── 5. E: the mark deletes ──
{
  const w = W({ letGo: ["raw_chicken"] });
  const s = rank("Second", w).step;
  const one = rank("Third", W({ letGo: ["raw_chicken"], current: { Second: s } })).step;
  cases.push(["5. E: a marked code with no buyer and no recipe — Raw Chicken ×1,393 deleted, a step of the tidy's rank; one at a time",
    s.as === "tidy" && s.work.kind === "delete" && s.target === "delete:raw_chicken" && s.units === 1393 && s.withdraw?.raw_chicken === 1393 && s.reason?.rule === "tidy"
      && one.work.kind !== "delete",
    `${show(s)}; Third meanwhile: ${show(one)}`]);
  const ring = rank("Second", W({ letGo: ["ring_of_the_adept"] })).step;
  const items = ring.work.kind === "delete" ? itemsOf(ring, ch(w, "Second")) : [];
  const unmarked = B.bankFates(W());
  cases.push(["5b. E: the Ring of the Adept marked (no recycler, no buyer) — its 5 banked copies deleted, Third's worn one stays; its tile and Raw Chicken's warn before the mark",
    ring.work.kind === "delete" && ring.units === 5 && items.length === 1 && items[0].kind === "delete" && items[0].quantity === 5 && B.bankFates(W({ letGo: ["ring_of_the_adept"] })).ring_of_the_adept?.text === "goes: deleted"
      && !!unmarked.ring_of_the_adept?.noWay && !!unmarked.raw_chicken?.noWay && !unmarked.gudgeon?.noWay && !unmarked.wisdom_amulet?.noWay,
    `${show(ring)}; items ${JSON.stringify(items.map((it) => [it.kind, "quantity" in it ? it.quantity : 0]))}`]);
  const fish = rank("Second", W({ letGo: ["gudgeon"] })).step, amulet = rank("Fourth", W({ letGo: ["wisdom_amulet"] })).step;
  cases.push(["5c. E: a marked code with a buyer (Gudgeon) or a recycler (the Wisdom Amulet) is not deleted",
    fish.work.kind !== "delete" && amulet.work.kind === "recycle" && amulet.target === "tidy:wisdom_amulet", `Gudgeon: ${show(fish)}; Wisdom Amulet: ${show(amulet)}`]);
}

let bad = 0;
for (const [name, ok, detail] of cases) {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}\n     ${detail}`);
  if (!ok) bad++;
}
console.log(`${cases.length - bad} of ${cases.length} hold`);
process.exit(bad ? 1 : 0);
