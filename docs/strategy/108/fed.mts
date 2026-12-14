// Task 108 (D): the table of a worker's lone fight fed — its own drops cooked, and food bought. Reads the journal (Second's lone
// steps at the Hellhound, the 24 h rest of each worker), the model on the live copy (scripts/fixtures/world-2026-12-14-0941.json:
// Second's lone pick resting, then with its own Cooked Hellhound Meat) and the last 7 days of logs/market/ (every food a worker may
// eat — cooked, or a raw a cook of ours cooks alone into one — its lowest ask a HP over the window). Writes nothing.
//   node --import tsx docs/strategy/108/fed.mts
import { readFileSync, readdirSync } from "node:fs";
(globalThis as { localStorage?: unknown }).localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 };
const { setDataReader } = await import("../../../src/catalog/load");
const { loadCatalog, item } = await import("../../../src/catalog");
const { loadAtlas } = await import("../../../src/catalog/atlas");
const { DEFAULTS } = await import("../../../src/plan/planner/config");
const { rank } = await import("../../../src/plan/planner/decide");
const C = await import("../../../src/plan/planner/consumables");
const { FOOD_GOLD_HP } = await import("../../../src/plan/planner/market");
const { healingFoods } = await import("../../../src/plan/consumables");
import type { World } from "../../../src/plan/planner/types";
setDataReader(async (n) => JSON.parse(readFileSync(`public/data/${n}.json`, "utf8")));
await loadCatalog(); await loadAtlas();
const lines = (d: string): Record<string, any>[] => readFileSync(`logs/journal/${d}.jsonl`, "utf8").split("\n").filter(Boolean).flatMap((l) => { try { return [JSON.parse(l)]; } catch { return []; } });
const fy = (JSON.parse(readFileSync("scripts/fixtures/world-2026-12-14-0941.json", "utf8")) as { world: World }).world;
const w0 = { ...fy, blocked: {}, current: Object.fromEntries(Object.entries(fy.current).filter(([n]) => n !== "Second")), config: { ...DEFAULTS, ...fy.config, on: { ...DEFAULTS.on, ...fy.config.on } } } as World;
const sec = w0.characters.find((c) => c.name === "Second")!;
const k = (n: number): string => `${(n / 1000).toFixed(1)}k`;

// 1. the journal: Second's lone steps at the Hellhound
let F = 0, ran = 0, rest = 0, meat = 0, xp = 0;
for (const r of [...lines("2026-12-13"), ...lines("2026-12-14")]) if (r.k === "end" && r.who === "Second" && String(r.key).startsWith("lvl:combat") && (r.m?.got?.raw_hellhound_meat ?? 0) + (r.m?.got?.hellhound_hair ?? 0) > 0) {
  F += r.fight?.fights ?? 0; ran += r.ran; rest += r.m?.by?.rest ?? 0; meat += r.m?.got?.raw_hellhound_meat ?? 0; xp += r.m?.xp?.combat ?? 0;
}
const h = ran / 3600, heal = C.foodHp("cooked_hellhound_meat"), restHp = (rest * sec.max_hp) / 100;
console.log("## D.1 — Second's lone fight at the Hellhound (journal, 12-14 04:49 → 07:53 UTC)\n");
console.log("| fights | hours | rest | XP an hour | Raw Hellhound Meat | its HP cooked an hour | the HP the fights cost an hour (rest) | drops ÷ cost |\n|---|---|---|---|---|---|---|---|");
console.log(`| ${F} | ${h.toFixed(2)} | ${Math.round(rest)} s (${Math.round((100 * rest) / ran)}%) | ${k(xp / h)} | ${meat} (${(meat / F).toFixed(2)} a fight) | ${k((meat * heal) / h)} | ${k(restHp / h)} (${Math.round(restHp / F)} a fight) | ${Math.round((100 * meat * heal) / restHp)}% |`);
const fedH = (ran - Math.min(rest, (meat * heal * 100) / sec.max_hp)) / 3600;
console.log(`\nIts own meat eaten in place of rest: ${Math.round(Math.min(rest, (meat * heal * 100) / sec.max_hp))} s of ${Math.round(rest)} s saved — the same ${F} fights in ${fedH.toFixed(2)} h, ${k(xp / fedH)} XP an hour against ${k(xp / h)}.\n`);

// 2. the model on the copy: its pick resting, and with its own food
console.log("| the model (the copy) | step | XP a second |\n|---|---|---|");
for (const [label, own] of [["resting (today)", 0], ["its own meat: 26", 26], ["its own meat: 200", 200]] as const) {
  const q = (w0.bank.find((b) => b.code === "cooked_hellhound_meat")?.quantity ?? 0) + own;
  const w = { ...w0, own: own ? { Second: { cooked_hellhound_meat: own } } : undefined, bank: [...w0.bank.filter((b) => b.code !== "cooked_hellhound_meat"), ...(q ? [{ code: "cooked_hellhound_meat", quantity: q }] : [])] } as World;
  const s = rank("Second", w).step, m = /\(([\d.]+) XP\/s\)/.exec(s.why), n = /, (\d+) now \(([\d.]+) h\)( with [^;]+)?/.exec(s.why);
  console.log(`| ${label} | ${n?.[1]} kills in ${n?.[2]} h${n?.[3] ?? ""} | ${m?.[1]} |`);
}

// 3. the exchange over the last 7 days: the foods a worker may eat, at most FOOD_GOLD_HP a HP of the cooked food
const eats = (lv: number): Set<string> => new Set(healingFoods({ ...sec, level: lv }).map(({ it }) => it.code));
const files = readdirSync("logs/market").filter((f) => f >= "2026-12-07" && f.endsWith(".jsonl")).sort();
const book: Record<string, [number | null, number, number, number, number | null, number, number, number]> = {};
const seen = new Map<string, { reads: number; under: number; min: number; max: number; most: number; cooked: string; hp: number; level: number }>();
let reads = 0;
for (const f of files) for (const l of readFileSync(`logs/market/${f}`, "utf8").split("\n").filter(Boolean)) {
  let r: { full?: boolean; c?: typeof book; gone?: string[] };
  try { r = JSON.parse(l); } catch { continue; }
  if (r.full) for (const x of Object.keys(book)) delete book[x];
  Object.assign(book, r.c ?? {});
  for (const x of r.gone ?? []) delete book[x];
  reads++;
  for (const [code, row] of Object.entries(book)) {
    const c = C.foodHp(code) > 0 ? { code, per: 1 } : C.cookedOf(code);
    if (!c || row[0] == null) continue;
    const hp = C.foodHp(c.code) / c.per, s = seen.get(code) ?? { reads: 0, under: 0, min: Infinity, max: 0, most: 0, cooked: c.code, hp, level: item(c.code)?.level ?? 0 };
    s.reads++; s.min = Math.min(s.min, row[0]); s.max = Math.max(s.max, row[0]);
    if (row[0] / hp <= FOOD_GOLD_HP) { s.under++; s.most = Math.max(s.most, row[1]); }
    seen.set(code, s);
  }
}
console.log(`\n## D.2 — the exchange, ${files[0].slice(0, 10)} → ${files[files.length - 1].slice(0, 10)} (${reads} reads): every food, cooked or a raw that cooks into one\n`);
console.log(`| code | the food | its level | HP a unit | lowest ask | highest | gold a HP at the lowest | reads under ${FOOD_GOLD_HP} | the most at that ask | Second (42) may eat |\n|---|---|---|---|---|---|---|---|---|---|`);
for (const [code, s] of [...seen].sort((a, b) => a[1].min / a[1].hp - b[1].min / b[1].hp)) console.log(`| ${code} | ${s.cooked} | ${s.level} | ${Math.round(s.hp)} | ${s.min} | ${s.max} | ${(s.min / s.hp).toFixed(3)} | ${s.under} of ${s.reads} | ${s.most} | ${eats(42).has(s.cooked) ? "yes" : "no"} |`);

// 4. a day's food: each worker's 24 h of rest (the journal's), its HP and its gold at the ceiling and at the cheapest it may eat
console.log(`\n| a day's food (World.merchants.heal: the 24 h before the copy) | rest | its HP | its gold at ${FOOD_GOLD_HP} a HP | at the cheapest it may eat (7 days) |\n|---|---|---|---|---|`);
for (const n of ["Second", "Fourth"]) {
  const c = w0.characters.find((x) => x.name === n)!, r = fy.merchants?.heal?.[n]?.rest ?? 0, hp = (r * c.max_hp) / 100, ok = eats(c.level);
  const best = [...seen.values()].filter((s) => ok.has(s.cooked) && s.under > 0).sort((a, b) => a.min / a.hp - b.min / b.hp)[0];
  console.log(`| ${n} (${c.level}, ${c.max_hp} HP) | ${Math.round(r)} s | ${k(hp)} | ${Math.round(hp * FOOD_GOLD_HP).toLocaleString("en-US")} | ${best ? `${(best.min / best.hp).toFixed(3)} (${best.cooked}): ${Math.round((hp * best.min) / best.hp).toLocaleString("en-US")}, ${best.most} units on sale at most` : "none"} |`);
}
