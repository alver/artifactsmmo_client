// Task 121 (A): 116's points.mts again, on D:/Temp/ammo-121/world.json (→ D:/Temp/ammo-121/points116.md, .json; the five checked rows: open codes). 116 (A): every open achievement priced again on the live World of world.json (world.mts) — its counters, listed or not
// (and when and why it left, stage.json's `about` and docs/decisions.md), what is left, the cheapest way in hours (the planner's
// `bundle.ts achHours` on the World with every achievement an objective, the fastest character) and in gold (every leaf an NPC
// sells for gold, or the exchange held in the 7 days before the copy — `logs/market/`, the median of its lowest ask over the
// reads that held one — at that price, after the bank), points an hour, points a 10,000 gold, and whether the engine plays it
// today (stage 5 as it stands: `forward.ts waitingOf`, the steps in flight). Writes docs/strategy/116/points.md and points.json
// (the rows, for C and F).   node --import tsx docs/strategy/116/points.mts
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
(globalThis as { localStorage?: unknown }).localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 };
(globalThis as { fetch: unknown }).fetch = () => Promise.reject(new Error("no request"));
const { setDataReader } = await import("../../../src/catalog/load");
const { loadCatalog, item, itemName } = await import("../../../src/catalog");
const { loadAtlas } = await import("../../../src/catalog/atlas");
const { DEFAULTS } = await import("../../../src/plan/planner/config");
const { bankPlus, waitingOf } = await import("../../../src/plan/planner/forward");
const { achHours, unmetOf } = await import("../../../src/plan/planner/bundle");
const { isDone } = await import("../../../src/plan/planner/targets");
import type { World } from "../../../src/plan/planner/types";
setDataReader(async (n: string) => JSON.parse(readFileSync(`public/data/${n}.json`, "utf8")));
await loadCatalog(); await loadAtlas();

const snap = JSON.parse(readFileSync("D:/Temp/ammo-121/world.json", "utf8"));
const fx = snap.world as World;
const t0 = Date.parse(snap.t);
const H: World = { ...fx, bank: bankPlus(fx.bank, new Map(Object.entries(fx.bags ?? {}))), bags: undefined, config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"] };
const all: World = { ...H, current: {}, stages: H.stages!.map((s) => (s.name.startsWith("5") ? { ...s, achievements: undefined } : s)) };
const names = all.characters.map((c) => c.name);
const listed = new Set(H.stages!.find((s) => s.name.startsWith("5"))!.achievements ?? []);
const banked = (c: string): number => H.bank.reduce((t, b) => t + (b.code === c ? b.quantity : 0), 0);
const g = (x: number): string => (Number.isFinite(x) ? Math.round(x).toLocaleString("en-US") : "∞");
const h1 = (x: number): string => (Number.isFinite(x) ? (x >= 100 ? g(x) : x.toFixed(1)) : "∞");

// ---- the gold prices: an NPC's (its gold price) and the exchange's (7 days of logs/market before the copy)
const npcs: { code: string; npc: string; currency: string; buy_price: number | null }[] = JSON.parse(readFileSync("public/data/npc_items.json", "utf8"));
const npcGold = new Map<string, { npc: string; price: number }>();
for (const n of npcs) if (n.currency === "gold" && n.buy_price != null && !(npcGold.get(n.code)?.price! <= n.buy_price)) npcGold.set(n.code, { npc: n.npc, price: n.buy_price });
type Row8 = [number | null, number, number, number, number | null, number, number, number];
const asks = new Map<string, number[]>(), onSale = new Map<string, number>();
{
  const from = t0 - 7 * 864e5;
  const book = new Map<string, Row8>();
  for (const f of readdirSync("logs/market").filter((f) => f >= new Date(from - 864e5).toISOString().slice(0, 10) && f <= new Date(t0).toISOString().slice(0, 10) + "~").sort()) {
    for (const l of readFileSync(`logs/market/${f}`, "utf8").split("\n")) {
      if (!l) continue;
      let r: { t: string; full?: boolean; c: Record<string, Row8>; gone?: string[] };
      try { r = JSON.parse(l); } catch { continue; }
      const t = Date.parse(r.t);
      if (t > t0) break;
      if (r.full) book.clear();
      for (const [c, v] of Object.entries(r.c)) book.set(c, v);
      for (const c of r.gone ?? []) book.delete(c);
      if (t < from) continue;
      for (const [c, v] of book) if (v[0] != null) { (asks.get(c) ?? asks.set(c, []).get(c)!).push(v[0]); onSale.set(c, Math.max(onSale.get(c) ?? 0, v[2])); }
    }
  }
}
const median = (xs: number[]): number => { const s = [...xs].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };
const geOf = (c: string): { price: number; reads: number; most: number } | undefined => { const a = asks.get(c); return a?.length ? { price: median(a), reads: a.length, most: onSale.get(c) ?? 0 } : undefined; };
/** The cheapest gold a unit: an NPC's price or the exchange's median ask. */
const unitGold = (c: string): { gold: number; how: string } | undefined => {
  const n = npcGold.get(c), e = geOf(c);
  const o: { gold: number; how: string }[] = [];
  if (n) o.push({ gold: n.price, how: `${n.npc} ${g(n.price)}` });
  if (e) o.push({ gold: e.price, how: `the exchange ${g(e.price)} (median of ${e.reads} reads, at most ${g(e.most)} on sale)` });
  return o.sort((a, b) => a.gold - b.gold)[0];
};
/** `q` units of `c` in gold after the bank (shared through `vb`): bought whole, or its recipe's inputs where they are cheaper;
 *  the leaves bought and those gold cannot buy go to `leaves`. */
type Leaf = { code: string; q: number; gold: number; how: string };
const goldFor = (c: string, q: number, vb: Map<string, number>, leaves: Map<string, Leaf>, depth = 0): number => {
  const have = vb.has(c) ? vb.get(c)! : banked(c);
  const take = Math.min(have, q);
  vb.set(c, have - take);
  q -= take;
  if (q <= 1e-9) return 0;
  const u = unitGold(c), r = item(c)?.craft;
  let viaRecipe = Infinity;
  if (r && depth < 6) {
    const vb2 = new Map(vb), l2 = new Map<string, Leaf>();
    const runs = Math.ceil(q / r.quantity - 1e-9);
    viaRecipe = r.items.reduce((t, i) => t + goldFor(i.code, i.quantity * runs, vb2, l2, depth + 1), 0);
    if (viaRecipe < (u?.gold ?? Infinity) * q || !u) { // no price of its own: its recipe's leaves, the unpriced named
      for (const [k, v] of vb2) vb.set(k, v);
      for (const [k, v] of l2) { const x = leaves.get(k); if (x) { x.q += v.q; x.gold += v.gold; } else leaves.set(k, { ...v }); }
      return Number.isFinite(viaRecipe) ? viaRecipe : [...l2.values()].reduce((t, l) => t + (Number.isFinite(l.gold) ? l.gold : 0), 0);
    }
  }
  const x = leaves.get(c) ?? leaves.set(c, { code: c, q: 0, gold: 0, how: u?.how ?? "no seller" }).get(c)!;
  x.q += q; x.gold += u ? u.gold * q : Infinity;
  return u ? u.gold * q : Infinity;
};

// ---- when and why a code left the list (or never stood on it): stage.json's `about`, docs/decisions.md, the reports
const OFF: Record<string, string> = {
  making_a_nether_portal: "off 12-02 17:00 (074: the capped fighters spent 45% of 14 days on obsidian for it; 290 fighter-h for 2); 106: Fourth's imps 175 h, the merchant's gold left to Alex",
  palm_paradise: "off 12-02 17:00 (179 h of Second); 106: with master_lumberjack once weaponcrafting is 50",
  master_lumberjack: "off 12-08 11:00 (Alex: the master_ until the island's bank opens, 2,000 of fares a bag); the bank opened 12-14; state.md: once weaponcrafting is 50",
  master_alchemist: "off 12-08 11:00 (the island's bank); 106: 52,000–61,000 of fares and 37–39 kitchen-h for 2, left out",
  tasks_coins_fan: "off 12-02 17:00 (listed it is the fleet's filler: 392 h)",
  a_favored_champion: "off 12-02 17:00 (moves by itself)",
  the_planet_thanks_you: "off 12-02 17:00 (moves by itself)",
  pearl_fisher: "never listed (comes with the fishing)",
  elementary_book: "off 12-02 17:00 (a boss farmed at the cap for a drop: 1,500 Rosenblood wins, 106)",
  art_of_teleportation: "never listed (the `use` ones, package 5; 106 D: the potion path not built)",
  carnivore: "never listed (`use`; the desert scorpion: 111 C opens it with the belt)",
  potion_brewer: "never listed (106: \"none — the Lava Fish is another layer\")",
  closing_the_gate: "never listed (112; Alex 12-15: the gate not now)",
  welcome_to_hell: "never listed (after the gate, 112)",
  king_of_the_sun: "never listed (114; Alex 12-16: put off)",
  ultimate_rune: "never listed (114; Alex 12-16: put off)",
  sands_of_power: "never listed (the empress: the 50s' kit, 111 C.4)",
  coin_collector: "never listed (the empress's drops; 111: not worth listing on potions)",
  secrets_in_the_sand: "never listed (the empress's drops; 111: not worth listing on potions)",
  sandwhispers_hidden_treasure: "never listed (230 Sandwhisper Coins, the empress's)",
  a_peaceful_island: "never listed (the island's 250s; 111: ≈ 1,500 h of potions)",
  draconic_harvest: "never listed (111: ≈ 14,600 h of potions)",
  corruption_eradicator: "never listed (111: 26 corrupted-portal spawns, 02-28)",
  heartbound: "never listed (a level-50 craft from island and boss drops; 106 C)",
  magic_power: "never listed (a level-50 craft from island drops; 106 C)",
};
// 111 D (12-14, with the belt): the fight rows' points an hour, fighter-h + the potions' chain
const D111: Record<string, number> = { the_worm_turns: 0.9, around_the_world: 0.54, sands_of_power: 0.51, magic_power: 0.03, welcome_to_hell: 0.02, corruption_eradicator: 0.01, king_of_the_sun: 0.01, heartbound: 0.01, closing_the_gate: 0.01, carnivore: 0.01, a_peaceful_island: 0.004, secrets_in_the_sand: 0.002, coin_collector: 0.001, draconic_harvest: 0.0003 };

// ---- the counted hours: seconds a unit measured in the journal (every step's own seconds, its bank and walks with it, over the
// units it gathered or made since 11-25), a use at the game's cooldown estimate; the rest named
const SEC = new Map<string, { s: number; q: number }>();
{
  const step = new Map<string, any>();
  for (const f of readdirSync("logs/journal").filter((f) => f >= "2026-11-25" && f.endsWith(".jsonl")).sort()) for (const l of readFileSync(`logs/journal/${f}`, "utf8").split("\n")) {
    if (!l) continue;
    let r: any; try { r = JSON.parse(l); } catch { continue; }
    if (Date.parse(r.t) > t0) break;
    if (r.k === "step") step.set(r.key, r);
    if (r.k !== "end" || !r.m?.s) continue;
    const w = step.get(r.key)?.work;
    const k = w?.kind === "gather" ? `g:${w.drop}` : w?.kind === "craft" ? `c:${w.code}` : undefined, q = w?.kind === "gather" ? r.m.got?.[w.drop] : w?.kind === "craft" ? r.m.made?.[w.code] : 0;
    if (!k || !q) continue;
    const x = SEC.get(k) ?? SEC.set(k, { s: 0, q: 0 }).get(k)!; x.s += r.m.s; x.q += q;
  }
}
const EST_GATHER = 23, EST_CRAFT = 25, EST_USE = 3; // estimates where the journal has no measure: a level-50 node's gather (salmon 23.7, swordfish 22.9 measured), a smelt (obsidian bar 24.9), a `use` (the game's cooldown, not measured)
const sec = (k: string, est: number): { s: number; m: boolean } => { const x = SEC.get(k); return x && x.q >= 20 ? { s: x.s / x.q, m: true } : { s: est, m: false }; };
const part = (q: number, k: string, est: number, what: string): { h: number; how: string } => { const r = sec(k, est); return { h: (q * r.s) / 3600, how: `${g(q)} ${what} × ${r.s.toFixed(1)} s${r.m ? "" : " (est.)"}` }; };
const sum = (...ps: { h: number; how: string }[]): { h: number; how: string } => ({ h: ps.reduce((t, p) => t + p.h, 0), how: ps.map((p) => p.how).join(" + ") });
const leftOf = (code: string, i = 0): number => { const o = all.achievements.find((a) => a.code === code)!.objectives[i]; return Math.max(0, o.total - o.progress); };
const COUNT: Record<string, () => { h: number; how: string }> = {
  master_miner: () => part(leftOf("master_miner"), "g:adamantite_ore", EST_GATHER, "ore (Fourth)"),
  adamantite_mastery: () => sum(part(leftOf("adamantite_mastery"), "c:adamantite_bar", EST_CRAFT, "smelts"), part(Math.max(0, leftOf("adamantite_mastery") * 10 - banked("adamantite_ore") - leftOf("master_miner")), "g:adamantite_ore", EST_GATHER, "ore beyond master_miner's")),
  shining_secrets: () => { const stones = Math.max(0, 48 - banked("alexandrite_stone") - Math.floor(leftOf("master_miner") / 200)); return sum(part(2, "c:alexandrite", EST_CRAFT, "cuts"), part(stones * 200, "g:adamantite_ore", EST_GATHER, `ore for ${stones} stones (1/200) beyond master_miner's`)); },
  master_fisherman: () => part(leftOf("master_fisherman") - 202, "g:swordfish", EST_GATHER, "swordfish after the 202 of 12-16 (Third)"),
  catch_and_cook: () => sum(part(leftOf("catch_and_cook", 2), "c:cooked_salmon", EST_CRAFT, "cooks (the salmon's measure)"), part(Math.max(0, leftOf("catch_and_cook", 2) - banked("swordfish")), "g:swordfish", EST_GATHER, "swordfish beyond the bank's")),
  master_lumberjack: () => part(leftOf("master_lumberjack"), "g:palm_wood", EST_GATHER, "palm wood (Second)"),
  palm_paradise: () => sum(part(leftOf("palm_paradise"), "c:palm_plank", EST_CRAFT, "planks"), part(Math.max(0, leftOf("palm_paradise") * 10 - banked("palm_wood") - leftOf("master_lumberjack")), "g:palm_wood", EST_GATHER, "wood beyond master_lumberjack's")),
  master_alchemist: () => part(leftOf("master_alchemist"), "g:torch_cactus_flower", EST_GATHER, "flowers (Third, alchemy 50)"),
  making_a_nether_portal: () => { const bars = leftOf("making_a_nether_portal"), pieces = Math.max(0, bars * 4 - banked("piece_of_obsidian")); return { h: 175, how: `106 B: Fourth's imps 175 h (${g(pieces)} pieces at 1/50 an imp: ${g(pieces * 50)} kills); with the pieces bought: ${part(bars, "c:obsidian_bar", EST_CRAFT, "smelts").how} = ${part(bars, "c:obsidian_bar", EST_CRAFT, "").h.toFixed(1)} h` }; },
  potion_brewer: () => sum(part(100, "c:enhanced_health_potion", EST_CRAFT, "brews (2 a craft: 50 + 50, est. a unit)"), part(50, "g:torch_cactus_flower", EST_GATHER, "flowers"), part(50, "g:lava_fish", EST_GATHER, "lava fish"), part(50, "g:egg", 12 * 60, "eggs (a chicken 1/12, est. 60 s a kill)")),
  art_of_teleportation: () => sum(part(375, "u:teleport", EST_USE, "uses"), part(100, "c:recall_potion", EST_CRAFT, "brews (recall, forest bank: 2 a craft)"), part(50, "g:torch_cactus_flower", EST_GATHER, "flowers"), part(Math.max(0, 50 - banked("swordfish")), "g:swordfish", EST_GATHER, "swordfish"), part(Math.ceil((75 - banked("enchanted_potion")) / 2), "c:enchanted_potion", EST_CRAFT, "enchanted brews (salmon + mushroom)")),
  pearl_fisher: () => part(leftOf("pearl_fisher") * 100, "g:salmon", EST_GATHER, "salmon (1/100) — none from the swordfish spot"),
};
const waitsNow = new Map(waitingOf(H).map((x) => [x.achievement, x]));
const waitsAll = new Map(waitingOf(all).map((x) => [x.achievement, x]));
const running = new Map<string, string[]>();
for (const s of Object.values(H.current)) if (s) for (const a of [s.target, String(s.parent ?? "")]) { const m = /^ach:([a-z_]+):/.exec(a); if (m) (running.get(m[1]) ?? running.set(m[1], []).get(m[1])!).push(`${s.character} [${s.reason?.rule}]`); }

type Out = { code: string; pts: number; counters: string; listed: boolean; off: string; left: string; h: number; who: string; counted?: { h: number; how: string }; gold: number; goldHow: string; part: boolean; hGold?: number; pph: number; p10k: number; plays: string; ifListed: string };
const rows: Out[] = [];
for (const a of all.achievements.filter((x) => !isDone(x))) {
  const counters = a.objectives.map((o) => `${o.type.replace("combat_", "")} ${o.target ?? ""} ${g(o.progress)}/${g(o.total)}`).join("; ");
  const leftObs = a.objectives.filter((o) => o.progress < o.total);
  const left = leftObs.map((o) => `${g(o.total - o.progress)} ${o.target ?? o.type}`).join(", ");
  // hours: the planner's, the fastest character with no unmet gate (else the fastest: gated)
  const hs = names.map((n) => ({ n, h: achHours(a.code, n, all), u: unmetOf(n, all).get(a.code) ?? [] }));
  const free = hs.filter((x) => !x.u.length && Number.isFinite(x.h)).sort((x, y) => x.h - y.h)[0];
  const anyH = hs.filter((x) => Number.isFinite(x.h)).sort((x, y) => x.h - y.h)[0];
  const pick = free ?? anyH;
  // gold: what gold buys of what is left (a craft's inputs, a use's potion; a gather, a kill, a drop or a counter: nothing)
  const vb = new Map<string, number>(), leaves = new Map<string, Leaf>();
  let buyable = false;
  for (const o of leftObs) {
    const q = o.total - o.progress;
    if (o.type === "crafting" && o.target) { const r = item(o.target)?.craft; if (r) { buyable = true; const runs = Math.ceil(q / r.quantity - 1e-9); for (const i of r.items) goldFor(i.code, i.quantity * runs, vb, leaves); } }
    else if (o.type === "use" && o.target) { buyable = true; const have = banked(o.target); vb.set(o.target, have); goldFor(o.target, q, vb, leaves); }
    else if (o.type === "npc_buy" && o.target) { const n = npcs.find((x) => x.code === o.target); if (n) { buyable = n.currency === "gold"; if (!buyable) leaves.set(o.target, { code: o.target, q, gold: Infinity, how: `${n.npc}: ${n.buy_price} ${n.currency}` }); else leaves.set(o.target, { code: o.target, q, gold: (n.buy_price ?? 0) * q, how: `${n.npc} ${g(n.buy_price ?? 0)}` }); } }
  }
  const ls = [...leaves.values()].filter((l) => l.q > 1e-9);
  const priced = ls.filter((l) => Number.isFinite(l.gold)), unpriced = ls.filter((l) => !Number.isFinite(l.gold));
  const gold = priced.reduce((t, l) => t + l.gold, 0);
  const goldHow = [...priced.map((l) => `${g(l.q)} ${itemName(l.code)}: ${l.how} = ${g(l.gold)}`), ...(unpriced.length ? [`not for gold: ${unpriced.map((l) => `${g(l.q)} ${itemName(l.code)}${l.how !== "no seller" ? ` (${l.how})` : ""}`).join(", ")}`] : [])].join("; ") || (buyable ? "the bank holds it" : "—");
  // the planner's hours once the gold's leaves lie in the bank (the crafts and uses left)
  let hGold: number | undefined;
  if (buyable && gold > 0) {
    const bought = new Map(priced.map((l) => [l.code, Math.ceil(l.q)] as [string, number]));
    const W: World = { ...all, bank: bankPlus(all.bank, bought) };
    hGold = Math.min(...names.map((n) => achHours(a.code, n, W)).filter(Number.isFinite));
  }
  const cnt = COUNT[a.code]?.();
  const hBest = cnt?.h ?? pick?.h ?? Infinity;
  const pph = D111[a.code] ?? (hBest > 0 && Number.isFinite(hBest) ? a.points / hBest : 0);
  const p10k = buyable && gold > 0 ? a.points / (gold / 1e4) * (unpriced.length ? 0 : 1) : 0;
  const wn = waitsNow.get(a.code), wa = waitsAll.get(a.code);
  const isListed = listed.has(a.code);
  const plays = isListed ? (running.get(a.code)?.length ? `yes: ${running.get(a.code)!.join(", ")}` : wn ? `listed, waits: ${wn.waits}${wn.why ? ` (${wn.why.slice(0, 80)})` : ""}` : "listed, no step on it now") : "no: not listed";
  rows.push({ code: a.code, pts: a.points, counters, listed: isListed, off: isListed ? "" : OFF[a.code] ?? "never listed", left, h: pick?.h ?? Infinity, who: pick ? `${pick.n}${free ? "" : ", gated"}` : "—", counted: cnt, gold: buyable ? gold : NaN, goldHow, part: unpriced.length > 0, hGold, pph, p10k, plays, ifListed: wa ? `${wa.waits}${wa.why ? `: ${wa.why.slice(0, 90)}` : ""}` : "a step" });
}
rows.sort((x, y) => Number(y.listed) - Number(x.listed) || y.pph - x.pph);
const open = rows.reduce((t, r) => t + r.pts, 0), held = all.achievements.filter(isDone).reduce((t, a) => t + a.points, 0);
const o: string[] = [];
o.push("# 116 A — the open achievements priced again", "");
o.push(`Written by \`docs/strategy/116/points.mts\` from the live World of **${snap.t}** (a copy of \`.ammo/storage.db\` + \`-wal\`, \`world.json\`; the achievements of the 00:00 UTC snapshot and the journal's \`ach\` records since). **${rows.length} open, ${open} points; ${all.achievements.filter(isDone).length} done, ${held} points; ${open + held} in all** (the catalog's ${all.achievements.length} achievements). Gold ${g(H.bankGold)}.`, "");
o.push("- **h counted**: what is left × the seconds a unit the journal measured since 11-25 (a step's own seconds with its bank and walks, over the units it gathered or made; \"est.\" where it has none), 106 B's road for the portal's imps. **h planner**: `bundle.ts achHours` of the fastest character with no unmet gate (else the fastest, \"gated\") on the World with every achievement an objective — the planner's own price (a fare in hours at `goldPerHour`, a boss at the atlas's guess, no gate's levels or gear). **pts/h**: points ÷ the counted hours, else the planner's; a fight row takes 111 D's (12-14, with the belt: the fighters' hours + the potions' chain).");
o.push("- **gold**: what gold can buy of what is left — a craft's inputs (the bank first, then each unit at its cheapest: an NPC's gold price, the exchange's median lowest ask over the 7 days' reads that held one, or its own recipe's inputs where cheaper), a `use` objective's item, an `npc_buy` priced in gold. A gather, kill or drop counter is no purchase (—). **h with gold**: `achHours` again with the bought leaves banked. **pts/10k**: points a 10,000 gold. Potions and food stay unbought (Alex, 11-23), and a gather's counter counts gathers, not ore held.");
o.push("- **plays today**: stage 5 as it stands — a step in flight on it (target or parent), else `forward.ts waitingOf`. **if listed**: `waitingOf` with every achievement listed (\"a step\": nothing waits).", "");
o.push("| # | code | pts | counters | listed · left the list | left | h planner (who) | h counted | pts/h | gold · leaves | h with gold | pts/10k gold | plays today | if listed |", "|---|---|---|---|---|---|---|---|---|---|---|---|---|---|");
rows.forEach((r, i) => o.push(`| ${i + 1} | ${r.code} | ${r.pts} | ${r.counters} | ${r.listed ? "✓" : r.off} | ${r.left} | ${h1(r.h)} (${r.who}) | ${r.counted ? `${h1(r.counted.h)}: ${r.counted.how}` : "—"} | ${r.pph ? r.pph.toFixed(3) : "—"} | ${Number.isNaN(r.gold) ? "—" : `**${g(r.gold)}**${r.part ? " (part)" : ""} · ${r.goldHow}`} | ${r.hGold != null ? h1(r.hGold) : "—"} | ${r.p10k ? (Number.isFinite(r.p10k) ? r.p10k.toFixed(2) : "free") : "—"} | ${r.plays} | ${r.ifListed} |`));
o.push("", `Sum: ${rows.filter((r) => r.listed).length} listed, ${rows.filter((r) => r.listed).reduce((t, r) => t + r.pts, 0)} points; ${rows.filter((r) => !r.listed).length} off the list, ${rows.filter((r) => !r.listed).reduce((t, r) => t + r.pts, 0)} points.`);
// the proof: the sums against the catalog, and five rows against public/data/achievements.json by hand (points, objectives' totals)
const cat: { code: string; points: number; objectives: { type: string; target: string | null; total: number }[] }[] = JSON.parse(readFileSync("public/data/achievements.json", "utf8"));
o.push("", `**The sums**: the catalog's ${cat.length} achievements hold ${cat.reduce((t, x) => t + x.points, 0)} points; the World's open ${open} + done ${held} = ${open + held}.`, "", "**Five rows against the catalog** (`public/data/achievements.json`):", "");
for (const c of ["master_alchemist", "elementary_book", "potion_brewer", "art_of_teleportation", "closing_the_gate"]) {
  const x = cat.find((y) => y.code === c)!, r = rows.find((y) => y.code === c)!;
  o.push(`- ${c}: the catalog ${x.points} points, ${x.objectives.map((ob) => `${ob.type} ${ob.target ?? ""} ×${ob.total.toLocaleString("en-US")}`).join(", ")}; the row ${r.pts} points, ${r.counters} — ${x.points === r.pts && x.objectives.every((ob) => r.counters.includes(`/${ob.total.toLocaleString("en-US")}`)) ? "agrees" : "DIFFERS"}.`);
}
writeFileSync("D:/Temp/ammo-121/points116.md", o.join("\n") + "\n");
writeFileSync("D:/Temp/ammo-121/points116.json", JSON.stringify({ t: snap.t, rows }, null, 1));
console.log(rows.map((r) => `${r.listed ? "L" : " "} ${r.code} ${r.pts} h=${h1(r.h)} (${r.who}) cnt=${r.counted ? h1(r.counted.h) : "-"} pph=${r.pph.toFixed(3)} gold=${g(r.gold)}${r.part ? "(part)" : ""} hGold=${r.hGold != null ? h1(r.hGold) : "-"} p10k=${r.p10k.toFixed(2)} | ${r.plays.slice(0, 60)} | ${r.ifListed.slice(0, 60)}`).join("\n"));
