// Task 104 (A.2, A.3): the roads of gearcrafting 48 → 50 and jewelrycrafting 41 → 50, and what the fighters' task hours bring.
// Read-only: the live World of 12-12 22:40 UTC (scripts/fixtures/world-2026-12-12-2240.json, the copy's), the catalog, the market read
// (logs/market, the 7 days' lowest asks) and the journal (logs/journal, 12-10 → 12-12: the fighters' fights by monster). Writes nothing.
// For every recipe of the craft that gives XP on the way and asks no boss's drop (the Mithril Ring too): the XP a run at each level in
// the holder's craft set (xp.ts craftXpOf, reach.ts craftWisdom), the runs to 50; a run's bill (recycling's return off: xp.ts
// spentShare) to 50 less the bank, each leaf priced as the engine prices it — a kill at the quickest capped fighter that is admitted
// and reaches it (cost.ts actionSec: the measured seconds a win where there are some; the drop's odds), a gather at its lane's holder,
// a bar or a plank a craft of the bank's ore or wood, a Tasks Trader item at a task's measured seconds a coin, a fabric at an enchanted
// coin, an event's drop counted apart; and the exchange's 7 days' median lowest ask where the read has the code.
// A.4: the board watch's counters (logs/board/counters/crafts.csv): what the characters at 50 made from 40 to 49.
// node --import tsx docs/strategy/104/roads.mts [world.json] > docs/strategy/104/roads.md
import { readFileSync, readdirSync } from "node:fs";
(globalThis as { localStorage?: unknown }).localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 };
(globalThis as { fetch: unknown }).fetch = () => Promise.reject(new Error("no request"));
const { setDataReader } = await import("../../../src/catalog/load");
const { loadCatalog, catalog, item, itemName, monster: monsterOf } = await import("../../../src/catalog");
const { atlas, loadAtlas } = await import("../../../src/catalog/atlas");
const { DEFAULTS, COINS_PER_TASK, TASK_SEC } = await import("../../../src/plan/planner/config");
const { craftXpOf } = await import("../../../src/plan/planner/xp");
const { spentShare, CRAFT_SEC } = await import("../../../src/plan/xp");
const { actionSec, perOf } = await import("../../../src/plan/planner/cost");
const { admitted, craftWisdom, nearestSpot, placeOf } = await import("../../../src/plan/planner/reach");
const { sourceFor } = await import("../../../src/plan/planner/targets");
const { gapSec } = await import("../../../src/plan/planner/events");
import type { Character } from "../../../src/types/api";
import type { Lane, Work, World } from "../../../src/plan/planner/types";
setDataReader(async (n) => JSON.parse(readFileSync(`public/data/${n}.json`, "utf8")));
await loadCatalog(); await loadAtlas();

const fx = (JSON.parse(readFileSync(process.argv[2] ?? "scripts/fixtures/world-2026-12-12-2240.json", "utf8")) as { world: World }).world;
const world: World = { ...fx, current: {}, config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"] };
const ch = (n: string): Character => world.characters.find((c) => c.name === n)!;
const bank = (c: string): number => world.bank.reduce((t, b) => t + (b.code === c ? b.quantity : 0), 0);
const need = atlas()!.xpNeeded;
const CAPPED = world.characters.filter((c) => c.level >= need.length && ["First", "Fifth"].includes(c.name));
const fmt = (n: number, d = 0): string => (!Number.isFinite(n) ? "∞" : n.toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d }));
const h = (s: number): string => fmt(s / 3600, s < 36_000 ? 1 : 0);

// ── the market read: per code the 7 days' lowest asks (median) and the units on sale at the end ──
type Row = [number | null, number, number, number, number | null, number, number, number];
const ask = new Map<string, number[]>(), onSale = new Map<string, number>(), book = new Map<string, Row>();
const T0 = fx.now - 7 * 864e5;
for (const f of readdirSync("logs/market").filter((x) => /^\d{4}-\d\d-\d\d\.jsonl$/.test(x) && x.slice(0, 10) >= new Date(T0 - 864e5).toISOString().slice(0, 10)).sort()) {
  for (const l of readFileSync(`logs/market/${f}`, "utf8").split("\n")) {
    if (!l.trim()) continue;
    let r: { t: string; full?: boolean; c: Record<string, Row>; gone?: string[] };
    try { r = JSON.parse(l); } catch { continue; }
    if (r.full) book.clear();
    for (const [c, x] of Object.entries(r.c)) book.set(c, x);
    for (const c of r.gone ?? []) book.delete(c);
    const t = Date.parse(r.t);
    if (t < T0 || t > fx.now) continue;
    for (const [c, x] of book) if (x[0] != null) (ask.get(c) ?? ask.set(c, []).get(c)!).push(x[0]);
  }
}
for (const [c, x] of book) onSale.set(c, x[2]);
const median = (a: number[]): number => { const s = [...a].sort((x, y) => x - y); return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; };
const price = (c: string): { ask: number; qty: number } | undefined => (ask.get(c)?.length ? { ask: median(ask.get(c)!), qty: onSale.get(c) ?? 0 } : undefined);

// ── a leaf's price, as the engine prices it under this task ──
const TRADES = new Map((JSON.parse(readFileSync("public/data/npc_items.json", "utf8")) as { code: string; npc: string; currency: string; buy_price: number | null }[]).filter((x) => x.buy_price && x.currency !== "gold").map((x) => [x.code, x]));
const taskSec = (world.costs as Record<string, { mean?: number }> | undefined)?.task?.mean ?? TASK_SEC;
const coinSec = taskSec / COINS_PER_TASK;
type Leaf = { code: string; units: number; kind: "kill" | "event" | "gather" | "craft" | "coins" | "fabric" | "hide" | "out"; sec: number; who?: string; note?: string };
function killOf(w: Work & { kind: "kill" }, units: number, code: string): Leaf {
  const mon = monsterOf(w.monster);
  let best: { c: Character; s: number } | undefined;
  for (const c of CAPPED) {
    if (!admitted(c, world, w.monster)) continue;
    const spot = nearestSpot(placeOf(c), "monster", w.monster, world, c.name);
    if (!spot) continue;
    const s = actionSec(w, c, world);
    if (!best || s < best.s) best = { c, s };
  }
  const spot = nearestSpot(placeOf(CAPPED[0]), "monster", w.monster, world, CAPPED[0].name);
  const where = spot?.toll?.gold ? `, a fare of ${fmt(spot.toll.gold)}` : !spot ? ", another layer" : "";
  if (!best) return { code, units, kind: "out", sec: Infinity, note: `${mon?.name ?? w.monster} L${mon?.level}: no capped fighter admitted${where}` };
  return { code, units, kind: "kill", sec: units * perOf(w) * best.s, who: best.c.name, note: `${mon?.name ?? w.monster} L${mon?.level}, ${fmt(best.s)} s a win (${best.c.name}), ${fmt(perOf(w), 1)} kills a unit${where}` };
}
/** The leaves of `units` of `code` beyond the bank (`vb`: the bank as this road spends it). */
function leaves(code: string, units: number, vb: Map<string, number>, out: Leaf[], depth = 0): void {
  const have = vb.has(code) ? vb.get(code)! : bank(code), take = Math.min(have, units);
  vb.set(code, have - take);
  units -= take;
  if (units <= 1e-9) return;
  const tr = TRADES.get(code);
  if (tr?.currency === "tasks_coin") return void out.push({ code, units, kind: "coins", sec: 0, note: `${fmt(tr.buy_price!)} coins a unit` });
  if (tr?.currency === "enchanted_coin") return void out.push({ code, units, kind: "fabric", sec: 0, note: `${fmt(tr.buy_price!)} enchanted coin a unit` });
  if (tr && depth < 3) { const sub: Leaf[] = []; leaves(tr.currency, units * tr.buy_price!, vb, sub, depth + 1); for (const l of sub) out.push({ ...l, kind: l.kind === "kill" ? "hide" : l.kind, note: `${l.note} (the ${tr.npc}'s: ${tr.buy_price} ${itemName(tr.currency)} a ${itemName(code)})` }); return; }
  const s = sourceFor(code);
  if (typeof s === "string") {
    const r = item(code)?.craft;
    if (!r || depth > 3) return void out.push({ code, units, kind: "out", sec: Infinity, note: s });
    const runs = Math.ceil(units / Math.max(1, r.quantity) - 1e-9);
    out.push({ code, units, kind: "craft", sec: runs * CRAFT_SEC, note: `${r.skill} ${r.level}` });
    for (const g of r.items) leaves(g.code, g.quantity * runs, vb, out, depth + 1);
    return;
  }
  const ev = s.gates.find((g) => g.kind === "event");
  if (ev?.kind === "event") { const e = catalog().events.get(ev.code); return void out.push({ code, units, kind: "event", sec: Infinity, note: `${e?.name ?? ev.code}'s, a spawn every ~${e ? fmt(gapSec(e) / 3600) : "?"} h` }); }
  if (s.work.kind === "kill") return void out.push(killOf(s.work, units, code));
  if (s.work.kind === "gather") {
    const lane = catalog().resources.get(s.work.resource)?.skill as Lane | undefined, hold = lane === "mining" ? ch("Fourth") : lane === "woodcutting" ? ch("Second") : lane === "fishing" || lane === "alchemy" ? ch("Third") : undefined;
    return void out.push({ code, units, kind: "gather", sec: hold ? units * perOf(s.work) * actionSec(s.work, hold, world) : Infinity, who: hold?.name, note: s.work.resource });
  }
  out.push({ code, units, kind: "out", sec: Infinity, note: s.work.kind });
}
const boss = (code: string): boolean => (item(code)?.craft?.items ?? []).some((g) => { const s = sourceFor(g.code); return typeof s !== "string" && s.work.kind === "kill" && monsterOf(s.work.monster)?.type === "boss"; });

// ── the roads ──
type Road = { code: string; level: number; xp: number[]; runs: number; to: number; leaves: Leaf[]; fighterS: number; workerS: number; coins: number; fabric: number; events: string[]; out: string[]; covered: number; gold: number; goldBuy: Record<string, number> };
function road(lane: Lane, holder: Character, code: string): Road | undefined {
  const r = item(code)!.craft!, L0 = (holder as unknown as Record<string, number>)[`${lane}_level`], x0 = (holder as unknown as Record<string, number>)[`${lane}_xp`];
  const W = craftWisdom(holder, world, lane), xp: number[] = [];
  let runs = 0, to = L0;
  for (let L = L0; L < 50; L++) {
    const x = L >= r.level ? craftXpOf(code, L, W) : 0;
    xp.push(x);
    if (!(x > 0) || to < L) continue; // past ten levels above it the recipe pays nothing: its road ends there
    runs += Math.ceil(Math.max(0, need[L] - (L === L0 ? x0 : 0)) / x - 1e-9);
    to = L + 1;
  }
  if (to === L0) return undefined;
  const vb = new Map<string, number>(), out: Leaf[] = [];
  const covered = Math.min(...r.items.map((g) => Math.floor(bank(g.code) / g.quantity)));
  for (const g of r.items) leaves(g.code, Math.ceil(g.quantity * runs * spentShare(code, g.code, true) - 1e-9), vb, out);
  const sum = (k: Leaf["kind"][]): number => out.filter((l) => k.includes(l.kind)).reduce((t, l) => t + l.sec, 0);
  const coins = Math.max(0, out.filter((l) => l.kind === "coins").reduce((t, l) => t + l.units * TRADES.get(l.code)!.buy_price!, 0) - bank("tasks_coin"));
  const fabric = out.filter((l) => l.kind === "fabric").reduce((t, l) => t + l.units, 0);
  // bought: each leaf the exchange has a price for (its units at the 7 days' median ask; a bar, a plank or a hunted drop)
  const goldBuy: Record<string, number> = {};
  for (const l of out) { const p = price(l.code); if (p && (l.kind === "kill" || l.kind === "hide" || l.kind === "event" || l.kind === "coins")) goldBuy[l.code] = l.units * p.ask; }
  return { code, level: r.level, xp, runs, to, leaves: out, fighterS: sum(["kill", "hide"]), workerS: sum(["gather", "craft"]) + runs * 2 * CRAFT_SEC, coins, fabric, events: out.filter((l) => l.kind === "event").map((l) => `${fmt(l.units)} ${itemName(l.code)} (${l.note})`), out: out.filter((l) => l.kind === "out").map((l) => `${itemName(l.code)}: ${l.note}`), covered, gold: Object.values(goldBuy).reduce((t, x) => t + x, 0), goldBuy };
}

const print: string[] = [];
const say = (s = ""): void => void print.push(s);
const FREE = { fighters: 2 * 9.3, second: 21.0, third: 15.0, fourth: 17.3 }; // the free hours of a day today (the digest of 12-12): First's and Fifth's task hours, Second's and Third's fallback, Fourth's mining once weaponcrafting is 50
say("# 104 A — the roads of gearcrafting 48 → 50 and jewelrycrafting 41 → 50");
say("");
say(`Written by \`docs/strategy/104/roads.mts\` from the live World of ${new Date(fx.now).toISOString().slice(0, 16)}Z (the copy's: \`scripts/fixtures/world-2026-12-12-2240.json\`), the catalog, the market read (the 7 days' lowest asks to that time) and the journal of 12-10 → 12-12. A run's bill is recycling's return off; the bank's units first (a road spends them in turn, each road on the whole bank). Kills at the quickest capped fighter that is admitted and reaches the monster (First, Fifth: their measured seconds a win where the World has some); gathers at the lane's holder (Fourth mining, Second woodcutting); a bar or plank one craft (${CRAFT_SEC} s) a run; a run's craft and recycle ${2 * CRAFT_SEC} s; a Tasks Trader item at ${fmt(coinSec / 60)} min a coin (a task's ${h(taskSec)} h ÷ ${COINS_PER_TASK} coins), ${fmt(bank("tasks_coin"))} coins banked; an Enchanted Fabric one enchanted coin (${fmt(bank("enchanted_coin"))} banked, 17 a raid window on 12-12). The free hours of a day today (the digest of 12-12): the capped fighters' task hours ${FREE.fighters} h, Second's fallback ${FREE.second} h, Third's ${FREE.third} h, Fourth's mining ${FREE.fourth} h once weaponcrafting is 50.`);
const roadsOf = (lane: Lane, holder: Character): Road[] => {
  const L0 = (holder as unknown as Record<string, number>)[`${lane}_level`];
  return [...catalog().items.values()].filter((it) => it.craft?.skill === lane && it.craft.level <= 49 && L0 - it.craft.level <= 10 && (!boss(it.code) || it.code === "mithril_ring")).map((it) => road(lane, holder, it.code)).filter((x): x is Road => !!x)
    .sort((a, b) => Number(a.to < 50) - Number(b.to < 50) || daysOf(a) - daysOf(b) || total(a) - total(b));
};
// ── an event's drop: the capped members' kills a spawn as the journal's last line of that event said them ──
const spawnKills = new Map<string, number>();
for (const d of ["2026-12-10", "2026-12-11", "2026-12-12"]) {
  let txt = "";
  try { txt = readFileSync(`logs/journal/${d}.jsonl`, "utf8"); } catch { continue; }
  for (const l of txt.split("\n")) {
    if (!l.includes('"k":"event"')) continue;
    const r = JSON.parse(l) as { code?: string; line?: string };
    const ks = [...String(r.line ?? "").matchAll(/(First|Fifth) \(≈(\d+) kills in/g)].reduce((t, m) => t + Number(m[2]), 0);
    if (r.code && ks > 0) spawnKills.set(r.code, ks);
  }
}
const evDays = (r: Road): { days: number; why: string } => {
  let days = 0;
  const why: string[] = [];
  for (const l of r.leaves.filter((x) => x.kind === "event")) {
    const s = sourceFor(l.code), ev = typeof s === "string" ? undefined : s.gates.find((g) => g.kind === "event"), e = ev?.kind === "event" ? catalog().events.get(ev.code) : undefined;
    const k = e && spawnKills.get(e.code), per = typeof s !== "string" ? perOf(s.work) : Infinity;
    if (!e || !k) { why.push(`${itemName(l.code)}: no spawn read`); days = Infinity; continue; }
    const n = Math.ceil(l.units / (k / per) - 1e-9);
    days = Math.max(days, (n * gapSec(e)) / 86_400);
    why.push(`${fmt(l.units)} ${itemName(l.code)}: ${n} spawns of the ${e.name} (≈${fmt(k / per)} a spawn at the capped fighters' ${fmt(k)} kills; one every ~${fmt(gapSec(e) / 3600)} h)`);
  }
  return { days, why: why.join("; ") };
};

const total = (r: Road): number => r.fighterS + r.workerS + r.coins * coinSec;
const daysOf = (r: Road): number => Math.max((r.fighterS + r.coins * coinSec) / 3600 / FREE.fighters, r.workerS / 3600 / (FREE.second + FREE.third + FREE.fourth), evDays(r).days, r.out.length ? Infinity : 0);
const tables: Record<string, Road[]> = {};
for (const [lane, holder] of [["gearcrafting", ch("Third")], ["jewelrycrafting", ch("Fourth")]] as [Lane, Character][]) {
  const L0 = (holder as unknown as Record<string, number>)[`${lane}_level`], W = craftWisdom(holder, world, lane);
  const roads = roadsOf(lane, holder);
  tables[lane] = roads;
  say("");
  say(`## ${lane} ${L0} → 50 (${holder.name}, ${fmt((holder as unknown as Record<string, number>)[`${lane}_xp`])} XP into ${L0}; its craft set ${W} wisdom)`);
  say("");
  say(`Recipes of level ${L0 - 10}–49 that give XP on the way (a run at a level more than ten above its recipe pays nothing: a recipe under ${50 - 10} stops paying on the way — its runs go to the level named; a recipe above the holder's level waits for it); those with a boss's drop left out (Rosenblood's elixir, the Priestess's orb). Fighter hours: the capped fighters' kills; worker hours: gathers, bars and planks, and the runs; ranked by every hour (the tasks coins short at a task's seconds). A gem's stones and a diamond's are a node's rare drop: their hours are the node's gathers for them.`);
  say("");
  say("| recipe (level) | XP a run, " + Array.from({ length: 50 - L0 }, (_, i) => L0 + i).join(" · ") + " | runs (to) | days on today's free hours | the bank covers (runs) | fighter h | worker h | tasks coins short | ench. coins | events' drops | out of reach | the exchange (7 d asks) |");
  say("|---|---|---|---|---|---|---|---|---|---|---|---|");
  for (const r of roads) say(`| ${itemName(r.code)} (${r.level}) | ${r.xp.map((x) => fmt(x)).join(" · ")} | ${fmt(r.runs)} (${r.to}) | ${fmt(daysOf(r), 1)} | ${fmt(r.covered)} | ${h(r.fighterS)} | ${h(r.workerS)} | ${fmt(r.coins)} | ${fmt(r.fabric)} | ${r.events.join("; ") || "—"} | ${r.out.join("; ") || "—"} | ${Object.keys(r.goldBuy).length ? `${fmt(r.gold)} gold: ${Object.entries(r.goldBuy).map(([c, g]) => `${itemName(c)} ${fmt(g)}`).join(", ")}` : "—"} |`);
  say("");
  say("The leaves of each road, beyond the bank:");
  say("");
  for (const r of roads) say(`- **${itemName(r.code)}**: ${r.leaves.map((l) => `${itemName(l.code)} ${fmt(l.units)} (${l.kind}${Number.isFinite(l.sec) && l.sec > 0 ? `, ${h(l.sec)} h` : ""}${l.note ? `; ${l.note}` : ""})`).join(" · ") || "none"}`);
}

// ── the days to 50 on the two cheapest roads, as hunted and as bought within 100,000 gold ──
say("");
say("## The days to 50 on the free hours of today");
say("");
say(`A road is hunted on the capped fighters' task hours (${FREE.fighters} h a day) and the workers' free hours (Second ${FREE.second} h and Third ${FREE.third} h, Fourth ${FREE.fourth} h once weaponcrafting is 50: the bars and planks are theirs); its tasks coins at a task's ${h(taskSec)} h, on the fighters' hours too; an event's drops wait for its spawns. An event's drop: its spawns at the kills the capped fighters made at its last spawn (the journal's event line). Bought: the leaves the exchange has an ask for, cheapest gold a fighter hour first, within 100,000 gold, only what stood on sale at the read's end. The two cheapest roads of each craft, and the Mithril Platelegs and the Mithril Ring.`);
say("");
say("| craft | road | fighter h | worker h | coins h | days hunted | bought within 100,000 | days bought | the events' drops |");
say("|---|---|---|---|---|---|---|---|---|");
for (const [lane, roads] of Object.entries(tables)) for (const r of roads.filter((x, i) => x.to === 50 && (i < 2 || ["mithril_platelegs", "mithril_ring"].includes(x.code)))) {
  const coinsH = (r.coins * coinSec) / 3600, fh = r.fighterS / 3600 + coinsH, wh = r.workerS / 3600;
  const ev = evDays(r), days = Math.max(fh / FREE.fighters, wh / (FREE.second + FREE.third + FREE.fourth), ev.days);
  // bought: drops by the gold a fighter hour they save, within 100,000
  const per = r.leaves.filter((l) => (l.kind === "kill" || l.kind === "hide") && price(l.code)).map((l) => ({ l, g: l.units * price(l.code)!.ask, q: Math.min(l.units, price(l.code)!.qty) })).sort((a, b) => a.g / a.l.sec - b.g / b.l.sec);
  let gold = 0, saved = 0;
  for (const x of per) { const take = Math.min(x.q, x.l.units), g = take * price(x.l.code)!.ask; if (gold + g > 100_000) continue; gold += g; saved += (x.l.sec * take) / x.l.units; }
  // an event's drop on sale is bought before its spawns are waited for
  const evBuy = r.leaves.filter((l) => l.kind === "event" && price(l.code)).map((l) => ({ l, q: Math.min(l.units, price(l.code)!.qty), a: price(l.code)!.ask }));
  for (const x of evBuy) if (x.q > 0 && gold + x.q * x.a <= 100_000) gold += x.q * x.a;
  const fb = fh - saved / 3600, daysB = Math.max(fb / FREE.fighters, wh / (FREE.second + FREE.third + FREE.fourth), ev.days);
  say(`| ${lane} | ${itemName(r.code)} ×${fmt(r.runs)} | ${fmt(r.fighterS / 3600)} | ${fmt(wh)} | ${fmt(coinsH)} | ${fmt(days, 1)} | ${fmt(gold)} gold, ${fmt(saved / 3600)} fighter h saved | ${fmt(daysB, 1)} | ${ev.why || "—"} |`);
}

// ── A.3: what a fighter's hour brings by kind of fight (the journal, 12-10 → 12-12) ──
say("");
say("## What the fighters' hours bring (the journal's fights of 12-10 → 12-12)");
say("");
type End = { k: string; t: string; who?: string; key?: string; m?: { s?: number; got?: Record<string, number>; gin?: number; dep?: Record<string, number> } };
const agg = new Map<string, { s: number; gold: number; coins: number; n: number }>();
const steps = new Map<string, { rule?: string }>();
for (const d of ["2026-12-10", "2026-12-11", "2026-12-12"]) {
  let txt = "";
  try { txt = readFileSync(`logs/journal/${d}.jsonl`, "utf8"); } catch { continue; }
  for (const l of txt.split("\n")) {
    if (!l.trim()) continue;
    let r: End & { rule?: string };
    try { r = JSON.parse(l); } catch { continue; }
    if (r.k === "step" && r.key) steps.set(r.key, { rule: r.rule });
    if (r.k !== "end" || !r.who || !["First", "Fifth"].includes(r.who) || !r.key) continue;
    const rule = steps.get(r.key)?.rule ?? "?";
    const kind = rule === "task" || r.key.startsWith("src:tasks_coin") ? "the task (rule task, coins)" : rule === "train-kill" || rule === "kit" ? `a training's or the kit's kill (rule ${rule})` : rule === "party" ? "the raid / party" : `other (${rule})`;
    const a = agg.get(kind) ?? { s: 0, gold: 0, coins: 0, n: 0 };
    a.s += r.m?.s ?? 0; a.gold += r.m?.gin ?? 0; a.coins += r.m?.dep?.tasks_coin ?? 0; a.n++;
    agg.set(kind, a);
  }
}
say("| the capped fighters' steps | steps | hours | gold in | gold an hour | tasks coins banked | coins an hour |");
say("|---|---|---|---|---|---|---|");
for (const [k, a] of [...agg].sort((x, y) => y[1].s - x[1].s)) say(`| ${k} | ${fmt(a.n)} | ${h(a.s)} | ${fmt(a.gold)} | ${fmt(a.gold / Math.max(1e-9, a.s / 3600))} | ${fmt(a.coins)} | ${fmt(a.coins / Math.max(1e-9, a.s / 3600), 2)} |`);
// ── A.4: what the board's characters at 50 made from 40 to 49 (logs/board/counters/crafts.csv, the board watch's, task 092) ──
say("");
say("## What the board's characters at 50 made on the way (the board watch's counters, `logs/board/counters/crafts.csv`)");
say("");
say("| craft | account/character | made at 40–49 | recipes | the top three (made) |");
say("|---|---|---|---|---|");
try {
  const rows = readFileSync("logs/board/counters/crafts.csv", "utf8").trim().split("\n").slice(1).map((l) => l.split(","));
  for (const r of rows) if ((r[2] === "gearcrafting" || r[2] === "jewelrycrafting") && Number(r[4]) >= 50 && r[3] === "40-49")
    say(`| ${r[2]} | ${r[0]}/${r[1]} | ${r[5]} | ${r[6]} | ${[[r[7], r[8]], [r[10], r[11]], [r[12], r[13]]].filter(([c]) => c).map(([c, n]) => `${itemName(c)} ${n}`).join(", ")} |`);
} catch { say("| — | the counters are not there | | | |"); }
console.log(print.join("\n"));
