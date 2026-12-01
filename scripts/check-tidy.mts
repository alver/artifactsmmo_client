// Task 062: the bank's clean-up — outdated gear goes whatever it is made of, Alex's mark lets a code go — on the live World of
// 09:40 UTC on 12-01 (scripts/fixtures/world-2026-12-01-0940.json: 149 codes of 150 slots, the fighters at 44 and 43 — the tidy's
// margin under 33 —, stage.json's stages and sell list), nothing running:
//   0. C: every buyer for gold in the catalog is an event's merchant (no standing one: a sale waits for the merchants' order);
//   1. B: a piece with a rare ingredient under the margin goes (Mushstaff: xp.ts autoRecyclable says no) — Second's tidy step;
//   2. B.5: a piece a stage lists stays (Flying Boots); with no stages that clause is gone;
//   3. C: a piece with no recipe is sold — the merchants' order sells it with no sell list (the Highwayman Dagger and the rest);
//   4. B: a sell-listed outdated piece is the tidy's and is taken last (the Wooden Staff listed: Second's step takes the others
//      first; alone, the tidy takes it);
//   5. D: a marked material is sold (33 Gudgeon, 33 gold, under MIN_SALE); unmarked, no order;
//   6. D: of a marked piece the worn copies stay and the banked ones go (the Wisdom Amulet: Fourth recycles the 15 banked,
//      Second and Third keep theirs), at 60 free slots too, ranked first;
//   7. D: a marked code a running step holds waits for it — its withdraw, its wear of a banked copy, and the merchant; a step
//      wearing its own copy holds none of the bank's;
//   8. C: MIN_SALE holds back no sale of an outdated piece (one Highwayman Dagger, 350 gold).
// On 06bae05 (061) cases 1–8 fail. npm run check -- check-tidy
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { catalog, loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { rank } from "../src/plan/planner/decide";
import * as B from "../src/plan/planner/bank";
import { autoRecyclable } from "../src/plan/xp";
import { merchantOrder } from "../src/plan/events";
import type { Step, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-01-0940.json", "utf8")) as { world: World }).world;
const ALL = ["First", "Second", "Third", "Fourth", "Fifth"];
const W = (o: { bank?: Record<string, number>; free?: number; current?: World["current"]; letGo?: string[]; noStages?: boolean; sell?: Record<string, number> } = {}): World => {
  const bank = [...fx.bank.filter((b) => !(o.bank && b.code in o.bank)), ...Object.entries(o.bank ?? {}).filter(([, q]) => q > 0).map(([code, quantity]) => ({ code, quantity }))];
  return {
    ...fx, current: o.current ?? {}, bags: undefined, bank, bankSlots: new Set(bank.map((b) => b.code)).size + (o.free ?? 1),
    ...(o.noStages ? { stages: undefined } : {}), sell: o.sell ?? fx.sell,
    config: { ...fx.config, ...(o.letGo ? { letGo: o.letGo } : {}) },
  };
};
const verdict = (w: World, code: string) => B.tidyVerdicts(w).find((v) => v.code === code);
const steps = (w: World) => ALL.map((n) => B.tidyStep(w, n)).filter((s): s is Step => !!s);
const codesOf = (s?: Step): Record<string, number> => (s?.work.kind === "recycle" ? s.work.codes ?? {} : {});
/** The order a merchant gets on a World, as eventorders.ts asks it (the list, the keep test, the codes that go whole). */
const order = (w: World, npc: string, sell?: Record<string, number>) =>
  merchantOrder(npc, w.bank, w.bankGold, w.characters, sell, (c) => !!B.soldKept(w, c), Infinity, [], [], B.letGoSales?.(w) ?? []);
const sells = (o: ReturnType<typeof order>): Record<string, number> => Object.fromEntries((o?.items ?? []).flatMap((it) => (it.kind === "sell" ? [[it.code, it.quantity]] : [])));
const eq = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);
const cases: [string, boolean, string][] = [];
const stepOf = (who: string, o: Partial<Step>): Step => ({ key: `kill:chicken@${who}#1`, target: "kill:chicken", character: who, as: "level", work: { kind: "kill", monster: "chicken" }, units: 1, hours: 1, score: 0, why: "", ...o }) as Step;

// ── 0. the buyers ──
{
  const evNpc = new Set([...catalog().events.values()].filter((e) => e.content.type === "npc").map((e) => e.content.code));
  const buyers = [...catalog().npcs.values()].filter((n) => n.items?.some((i) => i.currency === "gold" && i.sell_price != null)).map((n) => n.code);
  cases.push(["0. every buyer for gold is an event's merchant: no standing buyer, a sale waits for the merchants' order", buyers.length > 0 && buyers.every((c) => evNpc.has(c)),
    `buyers: ${buyers.map((c) => `${c}${evNpc.has(c) ? " (event)" : " (STANDING)"}`).join(", ")}`]);
}

// ── 1. B: a rare ingredient no longer keeps ──
{
  const w = W(), v = verdict(w, "mushstaff"), s = steps(w);
  const took = s.find((x) => "mushstaff" in codesOf(x));
  cases.push(["1. a piece with a rare ingredient under the margin goes (Mushstaff, autoRecyclable false): recycled by a tidy step",
    !autoRecyclable("mushstaff") && !!v?.outdated && v.way === "recycle" && !!took,
    `Mushstaff: ${v?.why} (way ${v?.way}, by ${v?.by}); the tidy steps: ${s.map((x) => `${x.key} ${JSON.stringify(codesOf(x))}`).join("; ") || "none"}`]);
}

// ── 2. B.5: a stage's piece stays ──
{
  const v = verdict(W(), "flying_boots"), n = verdict(W({ noStages: true }), "flying_boots");
  cases.push(["2. a piece a stage lists stays (Flying Boots, level 30); with no stages that clause is gone", v?.why.startsWith("a stage lists it") === true && !v.outdated && !n?.why.startsWith("a stage lists it"),
    `with stages: ${v?.why}; with none: ${n?.why}`]);
}

// ── 3. C: no recipe — sold ──
{
  const w = W(), v = verdict(w, "highwayman_dagger"), s = sells(order(w, "nomadic_merchant"));
  cases.push(["3. a piece with no recipe goes by sale: the Nomadic Merchant takes it with no sell list (and the Forest Staff, Ring, Wooden Club)",
    v?.way === "sell" && v.buyer === "nomadic_merchant" && s.highwayman_dagger === 1 && s.forest_staff === 18 && s.forest_ring === 2 && s.wooden_club === 2,
    `Highwayman Dagger: ${v?.why} (way ${v?.way}, buyer ${v?.buyer}); nomadic, no list: ${JSON.stringify(s)}`]);
}

// ── 4. B: a sell-listed outdated piece is the tidy's, last ──
{
  const w = W({ sell: { ...fx.sell, wooden_staff: 0 } }), second = B.tidyStep(w, "Second");
  const alone = W({ sell: { ...fx.sell, wooden_staff: 0 }, bank: { mushmush_bow: 0, mushstaff: 0, forest_whip: 0, steel_gloves: 0, dreadful_ring: 0, wooden_stick: 1 } });
  const last = B.tidyStep(alone, "Second");
  cases.push(["4. a sell-listed outdated piece (the Wooden Staff, level 1) is taken after the others; alone, the tidy takes it",
    verdict(w, "wooden_staff")?.way === "recycle" && !!second && !("wooden_staff" in codesOf(second)) && Object.keys(codesOf(second)).length === 3 && eq(codesOf(last), { wooden_staff: 2 }),
    `listed: Second's step ${JSON.stringify(codesOf(second))}; the others gone: ${last?.key ?? "none"} ${JSON.stringify(codesOf(last))}`]);
}

// ── 5. D: a marked material is sold, under MIN_SALE ──
{
  const marked = order(W({ letGo: ["gudgeon"] }), "fish_merchant", {}), not = order(W(), "fish_merchant", {});
  cases.push(["5. a marked material is sold whole (33 Gudgeon, 33 gold — under MIN_SALE); unmarked, no order", eq(sells(marked), { gudgeon: 33 }) && not === undefined,
    `marked: ${marked?.text ?? "none"}; unmarked: ${not?.text ?? "none"}`]);
}

// ── 6. D: a marked piece — the worn copies stay, the banked go, at any free slots ──
{
  const w = W({ letGo: ["wisdom_amulet"], free: 60 }), v = verdict(w, "wisdom_amulet"), s = B.tidyStep(w, "Fourth");
  const worn = w.characters.filter((c) => c.amulet_slot === "wisdom_amulet").map((c) => c.name);
  const r = rank("Fourth", w).step;
  const none = steps(W({ free: 60 }));
  cases.push(["6. a marked piece (the Wisdom Amulet, worn by Second and Third): the 15 banked recycled at 60 free, ranked first; the worn stay; unmarked at 60 free, no tidy",
    v?.why === "marked" && eq(codesOf(s), { wisdom_amulet: 15 }) && eq(s?.withdraw, { wisdom_amulet: 15 }) && r.as === "tidy" && eq(worn, ["Second", "Third"]) && !none.length,
    `verdict: ${v?.why} (way ${v?.way}, by ${v?.by}, ${v?.bank} banked, worn by ${v?.worn.join(", ")}); Fourth: ${s?.why ?? "none"}; ranked: ${r.key} (${r.reason?.rule}); unmarked: ${none.map((x) => x.key).join(", ") || "none"}`]);
}

// ── 7. D: a running step holds a marked code — it waits; one wearing its own copy holds none of the bank's ──
{
  const held = W({ letGo: ["wisdom_amulet"], free: 60, current: { First: stepOf("First", { withdraw: { wisdom_amulet: 1 } }) } });
  const worn = W({ letGo: ["wisdom_amulet"], free: 60, current: { First: stepOf("First", { wear: { amulet: "wisdom_amulet" } }) } });
  const own = W({ letGo: ["wisdom_amulet"], free: 60, current: { Second: stepOf("Second", { wear: { amulet: "wisdom_amulet" } }) } });
  const fish = order(W({ letGo: ["gudgeon"], current: { Third: stepOf("Third", { withdraw: { gudgeon: 5 } }) } }), "fish_merchant", {});
  const s = B.tidyStep(own, "Fourth");
  cases.push(["7. a marked code a running step holds waits: its withdraw, its wear of a banked copy (no tidy step), the merchant (no sale); Second's step wearing its own, not",
    !B.tidyStep(held, "Fourth") && !B.tidyStep(worn, "Fourth") && fish === undefined && eq(codesOf(s), { wisdom_amulet: 15 }),
    `withdraw: ${B.tidyStep(held, "Fourth")?.key ?? "no step"}; First's wear: ${B.tidyStep(worn, "Fourth")?.key ?? "no step"}; Gudgeon with a step withdrawing 5: ${fish?.text ?? "no order"}; Second wearing its own: ${s?.key ?? "no step"}`]);
}

// ── 8. C: MIN_SALE holds back no outdated sale ──
{
  const w = W({ bank: { golden_egg: 0, forest_staff: 0, forest_ring: 0, wooden_club: 0 } }), o = order(w, "nomadic_merchant");
  cases.push(["8. one Highwayman Dagger (350 gold, under MIN_SALE) is sold all the same", eq(sells(o), { highwayman_dagger: 1 }), `nomadic: ${o?.text ?? "no order"}`]);
}

let bad = 0;
for (const [name, ok, detail] of cases) {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}\n     ${detail}`);
  if (!ok) bad++;
}
console.log(bad ? `${bad} of ${cases.length} failed` : `OK (${cases.length} cases)`);
process.exit(bad ? 1 : 0);
