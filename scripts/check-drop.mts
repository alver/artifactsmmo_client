// Task 101: the stage's `drop` list replaces Alex's marks — on the live World of 13:45 UTC on 12-09 (scripts/fixtures/world-2026-12-09-1345.json:
// 164 codes of 170 slots, Copper Ore ×5,526, Cowhide ×215, 3 Highwayman Daggers, 15 Elderwood Staffs, 37 Gold Bars banked; config.letGo
// holds 34 codes, Copper Ore and Wool among them; the fighters at 50: the last stage), nothing running, with a scratch `drop`:
//   1. Copper Ore (the Gemstone Merchant pays 1 a unit) on it: a delete step, nothing sold, letGoSales without it;
//   2. Cowhide (no buyer) and the Highwayman Dagger (gear nobody recycles, the Nomadic Merchant pays 350; off `sell`) destroyed — the
//      dagger never sold —, the Elderwood Staff (gear) recycled by Second; the fates say so;
//   3. Gold Bar with a need that asks it (Fourth at jewelrycrafting 32: its training asks 128): kept, the fate says so; the need gone:
//      destroyed;
//   4. the worn copies (the Ring of the Adept First wears) and a running step's copies stay;
//   5. a code on `drop` and on `sell`, one on `drop` and on the current stage's `offers`, an unknown code: each named, left out;
//   6. `drop` present, empty, with config.letGo holding Wool and Wool banked: Wool is not touched (with no `drop` field it is deleted);
//   7. no `drop` field: every step and fate as on d9ccbcb (100).
// Task 102, on the live World of 19:18 UTC on 12-12 (world-2026-12-12-1918.json: 140 codes of 170, the raid's next window 21:00, the last
// one's start 12-10 21:00 — 37 windows to the deadline; Third the brewer at alchemy 50, its bag 203; the stage's drop as committed):
//   8. (A) 4 Enchanted Mushrooms banked, the code on a scratch `drop`, 6 Enchanted Potions held (the way in short, as on 12-11 00:01): no
//      delete step for it from any of the five, the fate "kept: a need asks …", Third's step no trip (the four cover the batch); the way
//      in covered to the deadline (222 potions): it goes;
//   9. (B) none banked: Third's trip gathers what the 37 windows ask (6 a window, less the 6 held, 2 potions a mushroom: 108), one fare of
//      5,000 for it, its why says so; with the four banked, the salmon's step (no fare) as on c747652.
// Task 108 (C): 10. Gold Bar on drop, no need of Third's decision asks it but another character's last decision asked 128 (World.dropAsks,
//    the runtime's dropAsked — 12-13's Red Cloth, First's cloak; task 125 (E): any decision of the last day's): kept, no delete; with no
//    such ask, destroyed (case 3's).
// Task 125 (E): 3 and 10 with the listed pieces whose tree holds a Gold Bar made (a copy banked); 11. none made (the fixture as it is):
//    a leaf of a listed piece nobody has made — kept, no delete (on 89b1d64 destroyed).
// The line "config.letGo: … not read" and the runner's side are the scenario's (bank-drop). On d9ccbcb every case but 7 fails; on c747652
// 8 and 9.
// npm run check -- check-drop
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { item, loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { rank } from "../src/plan/planner/decide";
import { merchantOrder } from "../src/plan/events";
import * as B from "../src/plan/planner/bank";
import * as S from "../src/plan/planner/stage";
import type { Step, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-09-1345.json", "utf8")) as { world: World }).world;
const ALL = ["First", "Second", "Third", "Fourth", "Fifth"];
type O = { drop?: string[]; bank?: Record<string, number>; current?: World["current"]; jc?: number; sell?: Record<string, number>; offers?: Record<string, { min: number }> };
const W = (o: O = {}): World => {
  const bank = [...fx.bank.filter((b) => !(o.bank && b.code in o.bank)), ...Object.entries(o.bank ?? {}).filter(([, q]) => q > 0).map(([code, quantity]) => ({ code, quantity }))];
  const characters = o.jc ? fx.characters.map((c) => (c.name === "Fourth" ? { ...c, jewelrycrafting_level: o.jc!, jewelrycrafting_xp: 0 } : c)) : fx.characters;
  const w = {
    ...fx, bank, characters, current: o.current ?? {}, blocked: {}, sell: o.sell ?? fx.sell, ...(o.drop ? { drop: o.drop } : {}),
    config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"],
  } as World;
  const cur = S.stageOf(w);
  return o.offers ? { ...w, stages: w.stages!.map((s) => (s === cur ? { ...s, offers: o.offers } : s)) } : w;
};
const SELL = Object.fromEntries(Object.entries(fx.sell ?? {}).filter(([c]) => c !== "highwayman_dagger")); // the dagger off `sell`: on both, `drop` leaves it out
const del = (s?: Step): Record<string, number> => (s?.work.kind === "delete" ? s.work.codes ?? {} : {});
const rec = (s?: Step): Record<string, number> => (s?.work.kind === "recycle" ? s.work.codes ?? {} : {});
const show = (s?: Step): string => (s ? `${s.key} [${s.reason?.rule ?? s.as}] ×${s.units} — ${s.why.slice(0, 150)}` : "none");
const fates = (w: World, asked?: Map<string, number>) => (B.bankFates as (w: World, a?: Map<string, number>) => Record<string, B.Fate>)(w, asked);
const sold = (w: World, npc: string): Record<string, number> =>
  Object.fromEntries((merchantOrder(npc, w.bank, w.bankGold, w.characters, w.sell, (c) => !!B.soldKept(w, c), Infinity, [], [], B.letGoSales(w))?.items ?? []).flatMap((it) => (it.kind === "sell" ? [[it.code, it.quantity]] : [])));
const asked = (r: ReturnType<typeof rank>): Map<string, number> => new Map(Object.entries((r as { asked?: Record<string, number> }).asked ?? {}));
const cases: [string, boolean, string][] = [];

{ // 1
  const w = W({ drop: ["copper_ore"] }), s = rank("Third", w).step, gem = sold(w, "gemstone_merchant");
  cases.push(["1. Copper Ore on drop (the Gemstone Merchant pays 1): a delete step of every unit, nothing sold, letGoSales without it",
    s.target === "delete:copper_ore" && s.reason?.rule === "tidy" && del(s).copper_ore === 5526 && s.why.includes("Copper Ore ×5526 (drop) deleted") && !("copper_ore" in gem) && !B.letGoSales(w).includes("copper_ore"),
    `${show(s)} · the Gemstone Merchant sells ${JSON.stringify(gem)} · letGoSales ${B.letGoSales(w).join(",")}`]);
}
{ // 2
  const w = W({ drop: ["cowhide", "highwayman_dagger", "elderwood_staff"], sell: SELL }), d = rank("Third", w).step, t = rank("Second", w).step, f = fates(w), nomad = sold(w, "nomadic_merchant");
  cases.push(["2. Cowhide (no buyer) and the Highwayman Dagger (nobody recycles it, 350 at the Nomadic Merchant) destroyed, the dagger not sold; the Elderwood Staff recycled by Second",
    del(d).cowhide === 215 && del(d).highwayman_dagger === 3 && d.why.includes("Highwayman Dagger ×3 (drop; nobody recycles it)") && d.why.includes("Cowhide ×215 (drop)") && !("highwayman_dagger" in nomad)
      && t.target === "tidy:elderwood_staff" && rec(t).elderwood_staff === 15 && t.why.includes("Elderwood Staff ×15 (drop) recycled")
      && f.cowhide?.text === "goes: destroyed (drop)" && f.highwayman_dagger?.text === "goes: destroyed (drop)" && f.elderwood_staff?.text === "goes: recycled by Second (drop)",
    `Third: ${show(d)} · Second: ${show(t)} · the Nomadic Merchant sells ${JSON.stringify(nomad)} · fates ${["cowhide", "highwayman_dagger", "elderwood_staff"].map((c) => `${c}: ${f[c]?.text}`).join("; ")}`]);
}
// task 125 (E): the listed pieces whose recipe tree holds a Gold Bar, a copy banked (made)
const tree = (c: string, leaf: string, d = 0): boolean => d < 8 && (item(c)?.craft?.items ?? []).some((g) => g.code === leaf || tree(g.code, leaf, d + 1));
const MADE = Object.fromEntries((S.stageOf(W())?.pieces ?? []).filter((c) => tree(c, "gold_bar")).map((c) => [c, 1]));
{ // 3
  const wj = W({ drop: ["gold_bar"], jc: 32, bank: MADE }), rj = rank("Third", wj), w = W({ drop: ["gold_bar"], bank: MADE }), r = rank("Third", w);
  const fj = fates(wj, asked(rj)).gold_bar?.text, f = fates(w, asked(r)).gold_bar?.text;
  cases.push(["3. Gold Bar on drop, Fourth at jewelrycrafting 32 (its training asks 128): kept, the fate says so; the need gone: destroyed",
    asked(rj).get("gold_bar") === 128 && !del(rj.step).gold_bar && fj === "kept: a need asks 128 (on drop)" && del(r.step).gold_bar === 37 && f === "goes: destroyed (drop)",
    `jc 32: ${show(rj.step)} asked ${JSON.stringify(Object.fromEntries(asked(rj)))}, fate "${fj}" · jc as is: ${show(r.step)}, fate "${f}"`]);
}
{ // 4
  // Fourth's running step holds them (a character's own last step reserves nothing for its next decision)
  const run = { key: "kill:chicken@Fourth#1", target: "kill:chicken", character: "Fourth", as: "level", work: { kind: "kill", monster: "chicken" }, units: 1, hours: 1, score: 0, why: "", withdraw: { cowhide: 100, elderwood_staff: 1 } } as Step;
  const w = W({ drop: ["ring_of_the_adept", "cowhide", "elderwood_staff"], current: { Fourth: run } }), d = rank("Third", w).step, t = B.tidyStep(w, "Second");
  const worn = w.characters.filter((c) => Object.entries(c).some(([k, v]) => k.endsWith("_slot") && v === "ring_of_the_adept")).map((c) => c.name);
  cases.push(["4. the Ring of the Adept First wears and a running step's 100 Cowhide and one Elderwood Staff stay: the 5 banked rings and 115 hides deleted, no staff recycled",
    del(d).ring_of_the_adept === 5 && del(d).cowhide === 115 && worn.includes("First") && !rec(t).elderwood_staff,
    `worn by ${worn.join(", ")} · Third: ${show(d)} · Second's tidy: ${show(t)}`]);
}
{ // 5
  const p = S.parseStages(JSON.stringify({ stages: [{ name: "s", fighters: 50 }], sell: { shell: 0 }, drop: ["shell", "nothing_ore", "cowhide"] })) as ReturnType<typeof S.parseStages> & { drop?: string[] };
  const w = W({ drop: ["iron_bar", "cowhide"], offers: { iron_bar: { min: 200 } } }), d = rank("Third", w).step, f = fates(w);
  const off = ((S as Record<string, unknown>).dropOff as ((w: World) => string[]) | undefined)?.(w) ?? [];
  cases.push(["5. on drop and on sell, on drop and on the stage's offers, an unknown code: each named, left out — the rest kept",
    JSON.stringify(p.drop) === JSON.stringify(["cowhide"]) && p.unknown.includes("drop shell (also on sell)") && p.unknown.includes("drop nothing_ore (unknown)")
      && JSON.stringify(off) === JSON.stringify([`drop iron_bar (also on ${S.stageOf(w)!.name}'s offers)`]) && !del(d).iron_bar && del(d).cowhide === 215
      && f.iron_bar?.text === "offered on the exchange from 200 (offers)" && f.cowhide?.text === "goes: destroyed (drop)",
    `parsed ${JSON.stringify(p.drop)}; left out: ${p.unknown.join("; ")} · ${off.join("; ")} · Third: ${show(d)} · iron: ${f.iron_bar?.text}`]);
}
{ // 6
  const w = W({ drop: [], bank: { wool: 40 } }), m = W({ bank: { wool: 40 } }), steps = ALL.map((n) => rank(n, w).step), f = fates(w).wool;
  const marked = ALL.map((n) => B.deleteStep(m, n)).find((s) => s);
  cases.push(["6. an empty drop with config.letGo holding Wool and 40 Wool banked: Wool is not touched (with no drop field the mark deletes it)",
    !!w.config.letGo?.includes("wool") && steps.every((s) => !s.withdraw?.wool && !del(s).wool) && f?.go === "kept" && !B.letGoSales(w).includes("wool") && del(marked).wool === 40,
    `steps ${steps.map((s) => s.target).join(", ")} · wool: ${f?.text} · with no drop: ${show(marked)}`]);
}
{ // 7: d9ccbcb's steps and fates on this World, nothing blocked (D:/Temp/ammo-101/red-check-drop.txt)
  // task 107 (B): Second's and Fourth's fallbacks are their lone fights now (check-free-hours); the other three whys as on d8c15d3
  const AS_100 = "First src:dark_essence [train-kill] ×25 | Second lvl:combat:40 [lone] ×42 | Third mat:maple_syrup [cook] ×48 | Fourth lvl:combat:38 [lone] ×78 | Fifth src:dark_essence [train-kill] ×32";
  const FATES_100 = "57de8d051687", WHYS_100 = "2565018ffd76";
  const w = W(), got = ALL.map((n) => { const s = rank(n, w).step; return `${n} ${s.target} [${s.reason?.rule}] ×${s.units}`; }).join(" | ");
  const whys = createHash("sha1").update(["First", "Third", "Fifth"].map((n) => rank(n, w).step.why).join("\n")).digest("hex").slice(0, 12);
  const fh = createHash("sha1").update(JSON.stringify(fates(w), (k, v) => (k === "noWay" ? undefined : v))).digest("hex").slice(0, 12); // noWay: the 🗑 confirm's, gone with it
  cases.push(["7. no drop field: every step and fate as on d9ccbcb", got === AS_100 && fh === FATES_100 && whys === WHYS_100, `${got} · whys ${whys} · fates ${fh}`]);
}

// task 102: the live World of 12-12 19:18 UTC
const fx2 = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-12-1918.json", "utf8")) as { world: World }).world;
const W2 = (o: { drop?: string[]; bank?: Record<string, number> } = {}): World => ({
  ...fx2, bank: [...fx2.bank.filter((b) => !(o.bank && b.code in o.bank)), ...Object.entries(o.bank ?? {}).filter(([, q]) => q > 0).map(([code, quantity]) => ({ code, quantity }))],
  blocked: {}, ...(o.drop ? { drop: o.drop } : {}), config: { ...DEFAULTS, ...fx2.config, on: { ...DEFAULTS.on, ...fx2.config.on } } as World["config"],
} as World);
const MUSH = "enchanted_mushroom", POT = "enchanted_potion";
{ // 8
  const drop = [...(fx2.drop ?? []), MUSH], w = W2({ drop, bank: { [MUSH]: 4, [POT]: 6 } }), rs = ALL.map((n) => rank(n, w)), third = rs[2].step;
  const ask = rs.reduce((m, r) => Math.max(m, asked(r).get(MUSH) ?? 0), 0), f = fates(w, new Map([[MUSH, ask]]))[MUSH]?.text;
  const wc = W2({ drop, bank: { [MUSH]: 4, [POT]: 222 } }), gone = ALL.map((n) => rank(n, wc).step).find((s) => del(s)[MUSH]);
  cases.push(["8. (A) 4 Enchanted Mushrooms banked on a scratch drop, the way in short (6 potions held): no delete from any of the five, kept by the fate, Third no trip; covered to the deadline (222 held): it goes",
    rs.every((r) => !del(r.step)[MUSH]) && ask > 0 && f === `kept: a need asks ${ask} (on drop)` && third.target !== `src:${MUSH}` && del(gone)[MUSH] === 4,
    `${ALL.map((n, i) => `${n}: ${rs[i].step.target}${asked(rs[i]).has(MUSH) ? ` (asks ${asked(rs[i]).get(MUSH)})` : ""}`).join(", ")} · fate "${f}" · Third: ${show(third)} · covered: ${show(gone)}`]);
}
{ // 9
  const w = W2({ bank: { [MUSH]: 0, [POT]: 6 } }), s = rank("Third", w).step, ws = W2({ bank: { [MUSH]: 4, [POT]: 6 } }), t = rank("Third", ws).step;
  const SALMON_STEP = "src:salmon ×4"; // c747652's (D:/Temp/ammo-102/red-check-drop.txt)
  cases.push(["9. (B) none banked: one trip behind the 5,000 fare for the 37 windows (108), its why says so; with the four banked the salmon's step (no fare) as on c747652",
    s.target === `src:${MUSH}` && s.units === 108 && s.toll?.gold === 5000 && s.why.includes("a bagful behind the fare: 108 for the 37 windows left") && `${t.target} ×${t.units}` === SALMON_STEP && !t.why.includes("bagful"),
    `${show(s)} · toll ${JSON.stringify(s.toll)} · with four banked: ${show(t)}`]);
}

{ // 10 (task 108)
  const w = { ...W({ drop: ["gold_bar"], bank: MADE }), dropAsks: { gold_bar: 128 } }, r = rank("Third", w);
  cases.push(["10. Gold Bar on drop, asked by a decision of the last day (128): kept, no delete step", !del(r.step).gold_bar, `${show(r.step)} asked ${JSON.stringify(Object.fromEntries(asked(r)))}`]);
}
{ // 11 (task 125, E)
  const r = rank("Third", W({ drop: ["gold_bar"] }));
  cases.push([`11. Gold Bar on drop, a leaf of a listed piece nobody has made (${Object.keys(MADE).join(", ")}): kept, no delete step`, Object.keys(MADE).length > 0 && !del(r.step).gold_bar, show(r.step)]);
}

let bad = 0;
for (const [name, ok, detail] of cases) {
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "FAIL"} ${name}\n     ${detail}`);
}
console.log(`\n${cases.length - bad} of ${cases.length} hold`);
process.exit(bad ? 1 : 0);
