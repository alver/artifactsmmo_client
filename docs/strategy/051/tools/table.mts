// Task 051, B: the road past 44 — First and Fifth at 43, 44, 45, 46 and 48 against the monsters of level 34 to 40 that are no
// boss and no elite, in four wardrobes, each solved by the engine's own fight solve (bis.ts bestInSlot on the wardrobe as the
// owned pool, caps 12/10, the floor of the World's config, the worn pinned artifacts fixed, no utility slot) and priced by the
// engine's own verdict (reach.ts winSecOf: the expected seconds a win, fed with the pool's best food that the fight's loss
// covers; xp.ts fightXp with the set's wisdom and the level's penalty):
//   W0  what the fleet owns — the bank, every character's worn gear and bag (one pool; each fighter solved on it alone);
//   W1  W0 + the stage list's pieces nobody owns + an obsidian battleaxe;
//   W2  W1 + the exchange's sell orders for wearables of level 31–40 at an ask ≤ 10,000 (the purse's purchase) + the runes a
//       merchant sells for gold; W2+ the same at ≤ 20,000;
//   W3  W1 + every wearable of level 31–40 whose recipe stands at or under the stage's crafts (weaponcrafting 35,
//       gearcrafting 36, jewelrycrafting 35); W3b W1 + the board's six (jester_hat, dreadful_shield, enchanter_pants,
//       mithril_platelegs, cultist_cloak, mithril_ring ×2).
// Then once a fighter and monster, at 44 in W1: the cell with the fight potions of stage.json's list as candidates (at their
// field price, xp.ts potionSec). Reads the newest logs/world/ snapshot with a live /events snapshot's characters, bank and bags
// over it (party-kit.mts's way), the newest logs/market/ day, stage.json; writes the grid with --out, makes no request.
//   node --import tsx docs/strategy/051/tools/table.mts --snap <events.json> [--world <file>] [--out <dir>] [--cells First:45:cursed_tree:W1,…]
import { readFileSync, readdirSync, writeFileSync, mkdirSync, statSync } from "node:fs";
import { join } from "node:path";
(globalThis as any).localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 };
const ROOT = join(import.meta.dirname, "../../../..");
const src = (p: string): Promise<any> => import(`../../../../src/${p}`);
const { setDataReader } = await src("catalog/load.ts");
const cat = await src("catalog/index.ts");
const { loadAtlas } = await src("catalog/atlas.ts");
const { DEFAULTS } = await src("plan/planner/config.ts");
const { bankPlus } = await src("plan/planner/forward.ts");
const { parseStages } = await src("plan/planner/stage.ts");
const { chAt, fightOptions, winSecOf, potionPrice, setWisdom, minWinOf, nearestSpot, placeOf } = await src("plan/planner/reach.ts");
const { bestInSlot } = await src("plan/bis.ts");
const { fightXp, potionSec } = await src("plan/xp.ts");
setDataReader(async (n: string) => JSON.parse(readFileSync(join(ROOT, "public/data", `${n}.json`), "utf8")));
await cat.loadCatalog();
await loadAtlas();
const { item, monster: monsterOf, catalog } = cat;

const arg = (k: string): string | undefined => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const newest = (dir: string, ext: string): string => join(ROOT, dir, readdirSync(join(ROOT, dir)).filter((f) => f.endsWith(ext)).sort().pop()!);
const raw = JSON.parse(readFileSync(arg("--world") ?? newest("logs/world", ".json"), "utf8")).world;
const snap = arg("--snap") ? JSON.parse(readFileSync(arg("--snap")!, "utf8")) : undefined;
const chars: any[] = snap ? Object.values(snap.characters) : raw.characters;
const bags = new Map<string, number>();
for (const c of chars) for (const s of c.inventory ?? []) if (s.code) bags.set(s.code, (bags.get(s.code) ?? 0) + s.quantity);
const stageText = readFileSync(join(ROOT, "stage.json"), "utf8");
const world: any = {
  ...raw, characters: chars, bank: bankPlus(snap?.bankItems ?? raw.bank, snap ? bags : new Map(Object.entries(raw.bags ?? {}))), bankGold: snap?.bankDetails?.gold ?? raw.bankGold,
  stages: parseStages(stageText).stages, current: {}, blocked: {}, bags: undefined, bankSlots: undefined, nextExpansion: undefined, market: undefined,
  config: { ...DEFAULTS, ...(snap?.planner?.config ?? raw.config), on: { ...DEFAULTS.on, ...(snap?.planner?.config ?? raw.config).on } },
};
const FLOOR = minWinOf(world);
const EVENTS: any[] = JSON.parse(readFileSync(join(ROOT, "public/data/events.json"), "utf8"));
const FIGHTERS = ["First", "Fifth"], LEVELS = [43, 44, 45, 46, 48];
const MONSTERS = ["cursed_tree", "goblin_guard", "orc", "bat", "echoless_bat", "dryad", "goblin_wolfrider", "cultist_alchemist", "hellhound"];
const WEAR = new Set(["weapon", "shield", "helmet", "body_armor", "leg_armor", "boots", "ring", "amulet", "artifact", "rune"]);
const wearable = (code: string): boolean => WEAR.has(item(code)?.type ?? "");
const add = (m: Map<string, number>, code: string, q = 1): void => { m.set(code, (m.get(code) ?? 0) + q); };

// ── the wardrobes ──
const W0 = new Map<string, number>();
for (const s of world.bank) if (wearable(s.code)) add(W0, s.code, s.quantity);
const SLOTS = ["weapon", "rune", "shield", "helmet", "body_armor", "leg_armor", "boots", "ring1", "ring2", "amulet", "artifact1", "artifact2", "artifact3", "bag"];
for (const c of chars) {
  for (const s of SLOTS) { const code = c[`${s}_slot`]; if (code && wearable(code)) add(W0, code); }
  for (const s of c.inventory ?? []) if (s.code && wearable(s.code)) add(W0, s.code, s.quantity);
}
const stage = parseStages(stageText).stages.find((s: any) => s.name.startsWith("3"));
const lacking = (stage?.pieces ?? []).filter((c: string) => !W0.has(c));
const W1 = new Map(W0);
for (const c of [...lacking, "obsidian_battleaxe"]) if (!W1.has(c)) W1.set(c, 1);

// the exchange: the newest day's lines folded (a full line, then the codes that changed and `gone`)
const book = new Map<string, number[]>();
for (const l of readFileSync(newest("logs/market", ".jsonl"), "utf8").split("\n").filter(Boolean)) {
  const r = JSON.parse(l);
  if (r.full) book.clear();
  for (const [k, v] of Object.entries(r.c ?? {})) book.set(k, v as number[]);
  for (const k of r.gone ?? []) book.delete(k);
}
const asks = [...book].filter(([c, v]) => v[0] != null && wearable(c) && (item(c)?.level ?? 0) >= 31 && (item(c)?.level ?? 0) <= 40).map(([c, v]) => ({ code: c, ask: v[0], units: v[2], level: item(c)!.level })).sort((a, b) => a.level - b.level || a.ask - b.ask);
const runes: { code: string; price: number }[] = [];
for (const n of catalog().npcs.values()) for (const o of n.items ?? []) if (o.currency === "gold" && o.buy_price != null && item(o.code)?.type === "rune") runes.push({ code: o.code, price: o.buy_price });
const W2 = new Map(W1), W2b = new Map(W1);
for (const a of asks) { if (a.ask <= 10000 && !W2.has(a.code)) W2.set(a.code, Math.min(2, a.units)); if (a.ask <= 20000 && !W2b.has(a.code)) W2b.set(a.code, Math.min(2, a.units)); }
for (const r of runes) { if (!W2.has(r.code)) W2.set(r.code, 1); if (!W2b.has(r.code)) W2b.set(r.code, 1); }
const CRAFTS: Record<string, number> = { weaponcrafting: 35, gearcrafting: 36, jewelrycrafting: 35 };
const made: string[] = [];
for (const it of catalog().items.values()) {
  const r = it.craft;
  if (!r || !wearable(it.code) || it.level < 31 || it.level > 40 || !(r.skill in CRAFTS) || (r.level ?? it.level) > CRAFTS[r.skill]) continue;
  made.push(it.code);
}
const W3 = new Map(W1);
for (const c of made) if (!W3.has(c)) W3.set(c, item(c)!.type === "ring" ? 2 : 1);
const BOARD = ["jester_hat", "dreadful_shield", "enchanter_pants", "mithril_platelegs", "cultist_cloak", "mithril_ring"];
const W3b = new Map(W1);
for (const c of BOARD) W3b.set(c, Math.max(W3b.get(c) ?? 0, c === "mithril_ring" ? 2 : 1));
const WARDROBES: [string, Map<string, number>][] = [["W0", W0], ["W1", W1], ["W2", W2], ["W2+", W2b], ["W3", W3], ["W3b", W3b]];

// ── a cell ──
type Cell = { p: number; sec: number; xph: number; food?: string; perWin: number; codes: string[]; potions?: Record<string, number> };
const ch0 = (n: string): any => chars.find((c) => c.name === n);
function cell(name: string, L: number, monster: string, pool: Map<string, number>, potions?: string[]): Cell | undefined {
  const ch = chAt(ch0(name), L), m = monsterOf(monster)!;
  const q = new Map(pool);
  for (const p of potions ?? []) q.set(p, 100);
  const pr = potionPrice(world, name);
  // with potions: the solve prices a potion at its field seconds (it is taken only where that pays or lifts p over the floor), a
  // food at the pool's price; the cell's seconds are the fight's with the potions at hand (their making is C's bill)
  const field = (c: string): number => (item(c)?.type === "utility" ? potionSec(c) : pr.price(c));
  const opts = { ...fightOptions(ch, world, monster), owned: new Set(q.keys()), ownedQty: q, noUtilities: !potions, extraCandidates: [], perSlotCap: 12, weaponCap: 10, ...(potions ? { potionPrice: field } : {}) };
  const r = bestInSlot(ch, monster, opts)[0];
  if (!r || !r.forecast.win || r.forecast.timedOut) return undefined;
  const price = potions ? (c: string): number => (item(c)?.type === "utility" ? 0 : pr.price(c)) : pr.price;
  const sec = winSecOf(r, world, name, monster, price, pr.food);
  const lost = r.forecast.maxHp - r.forecast.hpRemaining, fd = pr.food?.(lost, r.forecast.maxHp);
  const p = r.p > 0 ? r.p : 1;
  const perWin = fd ? Math.floor(lost / fd.hp) + ((1 - p) / p) * Math.floor((r.forecast.maxHp - 1) / fd.hp) : 0;
  const xp = fightXp(m.level, m.hp, m.type, L, setWisdom(ch, r));
  const used = Object.fromEntries(Object.entries(r.forecast.used as Record<string, number>).filter(([, u]) => u > 0).map(([c, u]) => [c, u / p]));
  return { p: r.p, sec, xph: (xp / sec) * 3600, food: fd?.code, perWin, codes: r.codes, ...(Object.keys(used).length ? { potions: used } : {}) };
}
const k = (x: number): string => (x >= 1000 ? `${(x / 1000).toFixed(1)}k` : String(Math.round(x)));
const pct = (p: number): string => `${Math.round(p * 100)}%`;
const pass = (c?: Cell): boolean => !!c && c.p >= FLOOR;
const show = (c?: Cell): string => !c ? "loses" : `${pct(c.p)}${pass(c) ? "" : " ✗"} · ${Math.round(c.sec)} s · ${k(c.xph)} · ${c.perWin.toFixed(1)} ${c.food ? item(c.food)?.name ?? c.food : "rest"}`;

// --cells: a few cells only (the report's re-run)
if (arg("--cells")) {
  for (const spec of arg("--cells")!.split(",")) {
    const [n, L, m, w] = spec.split(":");
    const c = cell(n, Number(L), m, WARDROBES.find(([x]) => x === w)![1]);
    console.log(`${n} ${L} ${m} ${w}: ${show(c)}${c ? `\n  ${c.codes.join(", ")}` : ""}`);
  }
  process.exit(0);
}

// --bills code:qty,…: C — each piece's bill as the planner prices it (supply.ts billOf against the bank as it stands, the recipe's
// crafter planning, the fleet's quickest admitted character for every field action), alone, then all of them on one bank
if (arg("--bills")) {
  const { billOf, fleetSec } = await src("plan/planner/supply.ts");
  const { crafterOf } = await src("plan/planner/roles.ts");
  const { admitted } = await src("plan/planner/reach.ts");
  const demand = arg("--bills")!.split(",").map((x) => { const [c, q] = x.split(":"); return [c, Number(q ?? 1)] as [string, number]; });
  const who = (c: string): string => crafterOf(item(c)?.craft?.skill ?? "", world) ?? "First";
  const src0 = (l: any): string => {
    const w = l.work;
    if (w.kind === "kill") {
      const m = monsterOf(w.monster)!, d = m.drops.find((x: any) => x.code === l.code);
      const ok = world.characters.filter((c: any) => world.config.on[c.name] && admitted(c, world, w.monster)).map((c: any) => `${c.name} ${c.level}`);
      return `kill ${w.monster} (${m.level}) 1/${d?.rate ?? "?"}: admitted now ${ok.join(", ") || "nobody"}; ${(fleetSec(w, l.gates, world) / 3600 * l.qty * (d ? d.rate * 2 / (d.min_quantity + d.max_quantity) : 1)).toFixed(1)} h`;
    }
    if (w.kind === "gather") return `gather ${w.resource}`;
    if (w.kind === "buy") return `buy at ${w.npc}`;
    return w.kind;
  };
  const show1 = (label: string, b: any): void => {
    console.log(`
### ${label}: ${Number.isFinite(b.hours) ? b.hours.toFixed(1) : "∞"} h (crafts ${b.crafts.toFixed(1)} h)`);
    for (const l of b.leaves.values()) console.log(`- ${l.kind} ${l.code} ×${Math.ceil(l.qty)}${l.kind === "src" ? ` — ${src0(l)}` : ""}`);
    for (const g of b.gated) console.log(`- gated: ${g.lane} ${g.level} for ${g.code} (${g.who ?? "nobody"}, ${Number.isFinite(g.hours) ? g.hours.toFixed(1) : "∞"} h)`);
    for (const e of b.events) console.log(`- event: ${e.code} ×${e.qty} (${e.event}, ${Number.isFinite(e.hours) ? e.hours.toFixed(1) : "∞"} h)`);
    for (const o of b.out) console.log(`- out: ${o}`);
    const ask = book.get(label.split(" ")[0]);
    if (ask?.[0] != null) console.log(`- on the exchange: ${ask[2]} at ${ask[0]} the lowest`);
  };
  for (const [c, q] of demand) show1(`${c} ×${q} (${item(c)?.craft?.skill ?? "no recipe"} ${item(c)?.craft?.level ?? ""}, ${who(c)})`, billOf(world, who(c), [[c, q]]));
  const vb = new Map<string, number>();
  let tot = 0;
  for (const [c, q] of demand) { const b = billOf(world, who(c), [[c, q]], vb); tot += b.hours; }
  console.log(`
all on one bank, in this order: ${tot.toFixed(1)} h`);
  process.exit(0);
}

// --try "a+b;c+d": D — packages over W0 (a ring as a pair), each fighter's best monster and XP an hour at 44–50
if (arg("--try")) {
  for (const pkg of arg("--try")!.split(";")) {
    const add = pkg.split("+").filter((c) => c && c !== "pots" && item(c)?.type !== "utility"), pool = new Map(W0);
    for (const c of add) pool.set(c, item(c)!.type === "ring" ? 2 : 1);
    // "pots": the fight potions of stage.json's list as candidates (the potions column's rule)
    const named = pkg.split("+").filter((c) => item(c)?.type === "utility");
    const pots = pkg.split("+").includes("pots") ? (JSON.parse(stageText).potions as string[]).filter((c) => item(c)?.type === "utility" && c !== "health_splash_potion") : named.length ? named : undefined;
    const row = [44, 45, 46, 47, 48, 49, 50].map((L) => {
      let best: [string, Cell] | undefined;
      for (const m of MONSTERS) { const c = cell("First", L, m, pool, pots); if (pass(c) && (!best || c!.xph > best[1].xph)) best = [m, c!]; }
      return `${L} ${best ? `${best[0]} ${k(best[1].xph)} (${pct(best[1].p)}, ${Math.round(best[1].sec)} s, ${best[1].perWin.toFixed(1)} food${best[1].potions ? `, ${Object.entries(best[1].potions).map(([c, u]) => `${u.toFixed(1)} ${c}`).join(", ")} a win` : ""})` : "—"}`;
    });
    console.log(`${pkg || "W0"}:\n  ${row.join("\n  ")}`);
  }
  process.exit(0);
}

// --fewest: D — over W0, the smallest additions (one, two, then three of the pieces the wardrobes add, a ring as a pair) after
// which the best monster pays at least 4,000 XP an hour, at each level of 44–50 (one fighter: both solve alike at one level)
if (process.argv.includes("--fewest")) {
  const FLOOR_XPH = 4000, AT = [44, 45, 46, 47, 48, 49, 50];
  const without = new Set((arg("--without") ?? "").split(","));
  const cands = [...new Set([...W1.keys(), ...W2b.keys(), ...W3.keys(), ...W3b.keys()])].filter((c) => !W0.has(c) && !without.has(c));
  const ringQ = (c: string): number => (item(c)!.type === "ring" ? 2 : 1);
  const bestAt = (L: number, add: string[]): [string, Cell] | undefined => {
    const pool = new Map(W0);
    for (const c of add) pool.set(c, ringQ(c));
    let best: [string, Cell] | undefined;
    for (const m of MONSTERS) { const c = cell("First", L, m, pool); if (pass(c) && (!best || c!.xph > best[1].xph)) best = [m, c!]; }
    return best;
  };
  console.log(`candidates (${cands.length}): ${cands.join(", ")}`);
  for (const L of AT) {
    const base = bestAt(L, []);
    if (base && base[1].xph >= FLOOR_XPH) { console.log(`${L}: W0 already — ${base[0]} ${k(base[1].xph)}`); continue; }
    const found: string[] = [];
    for (const a of cands) { const b = bestAt(L, [a]); if (b && b[1].xph >= FLOOR_XPH) found.push(`${a} → ${b[0]} ${k(b[1].xph)} (${pct(b[1].p)}, ${Math.round(b[1].sec)} s)`); }
    if (found.length) { console.log(`${L}: one piece — ${found.join("; ")}`); continue; }
    // none alone: from each wider wardrobe's best set at this level, drop the added pieces one at a time while it still pays
    for (const [w, pool] of WARDROBES.slice(2)) {
      const top = (() => { let best: [string, Cell] | undefined; for (const m of MONSTERS) { const c = cell("First", L, m, pool); if (pass(c) && (!best || c!.xph > best[1].xph)) best = [m, c!]; } return best; })();
      if (!top || top[1].xph < FLOOR_XPH) { console.log(`${L} ${w}: nothing pays 4,000`); continue; }
      let keep = [...new Set(top[1].codes.filter((c) => !W0.has(c) && cands.includes(c)))];
      const start = bestAt(L, keep);
      if (!start || start[1].xph < FLOOR_XPH) { console.log(`${L} ${w}: rests on ${top[1].codes.filter((c) => without.has(c)).join(", ")} (left out)`); continue; }
      for (let changed = true; changed;) {
        changed = false;
        for (const c of keep) { const rest = keep.filter((x) => x !== c), b = bestAt(L, rest); if (b && b[1].xph >= FLOOR_XPH) { keep = rest; changed = true; break; } }
      }
      const b = bestAt(L, keep)!;
      console.log(`${L} ${w}: ${keep.join(" + ")} → ${b[0]} ${k(b[1].xph)} (${pct(b[1].p)}, ${Math.round(b[1].sec)} s)`);
    }
  }
  process.exit(0);
}

const out: string[] = [];
const say = (s = ""): void => { out.push(s); console.log(s); };
say(`# 051 — the grid (${new Date().toISOString().slice(0, 16)}Z; world ${raw.now ? new Date(raw.now).toISOString().slice(0, 16) : "?"}, the live state of ${arg("--snap") ? statSync(arg("--snap")!).mtime.toISOString().slice(0, 16) : "none"}; floor ${pct(FLOOR)})`);
say(`\nA cell: the rolled win rate (✗ under the floor) · the expected seconds a win, fed · combat XP an hour there (the level's penalty, the set's wisdom) · food a win. "loses": no set of the wardrobe wins the expected fight.`);
say(`\n## The wardrobes\n- W0: ${W0.size} codes the fleet owns.\n- W1 adds: ${[...lacking, "obsidian_battleaxe"].join(", ")}.`);
say(`- W2 adds (≤ 10,000): ${asks.filter((a) => a.ask <= 10000).map((a) => `${a.code} ${a.ask}`).join(", ") || "none"}; runes: ${runes.map((r) => `${r.code} ${r.price}`).join(", ")}.`);
say(`- W2+ adds (10,001–20,000): ${asks.filter((a) => a.ask > 10000 && a.ask <= 20000).map((a) => `${a.code} ${a.ask}`).join(", ") || "none"}; above 20,000: ${asks.filter((a) => a.ask > 20000).map((a) => `${a.code} ${a.ask}`).join(", ") || "none"}.`);
say(`- W3 adds: ${made.filter((c) => !W1.has(c)).join(", ")}.\n- W3b adds: ${BOARD.filter((c) => !W1.has(c)).join(", ")}.`);

// ── where each monster stands ──
say(`\n## Where it stands`);
for (const m of MONSTERS) {
  const tiles = [...catalog().maps.values()].filter((t: any) => t.interactions?.content?.code === m);
  const ev = EVENTS.find((e: any) => e.content?.code === m);
  // the transitions into a tile next to the monster's that carry a condition (a key, a fare, a carried item)
  const ways = [...catalog().maps.values()]
    .filter((t: any) => t.interactions?.transition?.conditions?.length && tiles.some((x: any) => x.layer === t.interactions.transition.layer && Math.abs(x.x - t.interactions.transition.x) + Math.abs(x.y - t.interactions.transition.y) <= 1))
    .map((t: any) => `${t.layer} (${t.x}, ${t.y}) → ${t.interactions.transition.layer}: ${t.interactions.transition.conditions.map((c: any) => `${c.operator} ${c.code}${c.value > 1 ? ` ${c.value}` : ""}`).join(", ")}`);
  const reach = FIGHTERS.map((n) => { const s = nearestSpot(placeOf(ch0(n)), "monster", m, world, n); return `${n}: ${s ? `yes${s.toll ? ` (toll ${JSON.stringify({ gold: s.toll.gold, keys: s.toll.keys, carried: s.toll.carried })})` : ""}` : "no"}`; }).join("; ");
  say(`- ${m} (${monsterOf(m)!.level}): ${tiles.map((t: any) => `${t.layer} (${t.x}, ${t.y}) ${t.name}${t.access?.type !== "standard" ? ` [${t.access.type}]` : ""}`).join(", ") || (ev ? `event only: ${ev.name} (${ev.duration} min, rate ${ev.rate})` : "nowhere")}${ways.length ? `; the way in: ${ways.join("; ")}` : ""} — ${reach}`);
}

// ── the grid ──
const grid = new Map<string, Cell | undefined>();
for (const n of FIGHTERS) for (const L of LEVELS) for (const m of MONSTERS) for (const [w, pool] of WARDROBES) grid.set(`${n}|${L}|${m}|${w}`, cell(n, L, m, pool));
// a character's base stats are its level's (HP 115 + 5 a level, nothing else; reach.ts chAt): at one level on one wardrobe the
// fighters solve alike — one grid then, else one a fighter
const alike = [...grid].every(([key, c]) => { if (!key.startsWith("First|")) return true; const d = grid.get(key.replace("First|", "Fifth|")); return show(c) === show(d); });
const WHO = alike ? ["First"] : FIGHTERS;
const label = (n: string): string => (alike ? "First = Fifth" : n);
for (const n of WHO) {
  say(`
## ${label(n)}${alike ? " (alike at one level: a character's base stats are its level's; two copies of every piece for both)" : ""}`);
  for (const L of LEVELS) {
    say(`
### at ${L}
| monster | ${WARDROBES.map(([w]) => w).join(" | ")} |
|---|${WARDROBES.map(() => "---").join("|")}|`);
    for (const m of MONSTERS) say(`| ${m} | ${WARDROBES.map(([w]) => show(grid.get(`${n}|${L}|${m}|${w}`))).join(" | ")} |`);
  }
}
const bestOf = (n: string, L: number, w: string): [string, Cell] | undefined => {
  let best: [string, Cell] | undefined;
  for (const m of MONSTERS) { const c = grid.get(`${n}|${L}|${m}|${w}`); if (pass(c) && (!best || c!.xph > best[1].xph)) best = [m, c!]; }
  return best;
};
say(`
## The sets of the best cells (T2)`);
for (const L of LEVELS) for (const n of WHO) for (const [w] of WARDROBES) { const b = bestOf(n, L, w); if (b) say(`- ${label(n)} ${L} ${w} ${b[0]}: ${b[1].codes.join(", ")}`); }

// ── T1: a line a monster ──
say(`
## T1 — a line a monster: the lowest level of ${LEVELS.join(", ")} that passes the floor, its XP an hour there`);
const cols = WARDROBES.flatMap(([w]) => WHO.map((n) => [w, n] as const));
say(`| monster | ${cols.map(([w, n]) => (alike ? w : `${w} ${n}`)).join(" | ")} |
|---|${cols.map(() => "---").join("|")}|`);
for (const m of MONSTERS) say(`| ${m} | ${cols.map(([w, n]) => { const L = LEVELS.find((x) => pass(grid.get(`${n}|${x}|${m}|${w}`))); return L ? `${L}: ${k(grid.get(`${n}|${L}|${m}|${w}`)!.xph)}` : "—"; }).join(" | ")} |`);

// ── T2: a line a level ──
say(`
## T2 — a line a level: the best XP an hour and its monster`);
say(`| level | ${cols.map(([w, n]) => (alike ? w : `${w} ${n}`)).join(" | ")} |
|---|${cols.map(() => "---").join("|")}|`);
for (const L of LEVELS) say(`| ${L} | ${cols.map(([w, n]) => { const b = bestOf(n, L, w); return b ? `${k(b[1].xph)} ${b[0]}` : "—"; }).join(" | ")} |`);

// ── the potions column ──
const POTS = (JSON.parse(stageText).potions as string[]).filter((c) => item(c)?.type === "utility" && c !== "health_splash_potion");
say(`
## With the fight potions of stage.json's list (${POTS.join(", ")}; the splash heals only others), at 44 in W1`);
say(`The solve prices a potion at its field seconds (xp.ts potionSec), so it takes one only where that pays or lifts p over the floor; the seconds are the fight's with the potions at hand.`);
say(`| monster | ${WHO.map((n) => `${label(n)} without | with`).join(" | ")} |
|---|${WHO.map(() => "---|---").join("|")}|`);
for (const m of MONSTERS) say(`| ${m} | ${WHO.map((n) => { const a = grid.get(`${n}|44|${m}|W1`), b = cell(n, 44, m, W1, POTS); return `${show(a)} | ${show(b)}${b?.potions ? ` (${Object.entries(b.potions).map(([c, u]) => `${u.toFixed(1)} ${c}`).join(", ")} a win)` : ""}`; }).join(" | ")} |`);

const dir = arg("--out");
if (dir) { mkdirSync(dir, { recursive: true }); writeFileSync(join(dir, "grid.md"), out.join("\n") + "\n"); writeFileSync(join(dir, "asks.json"), JSON.stringify({ asks, runes, made, lacking }, null, 1) + "\n"); }
