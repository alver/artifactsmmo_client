// Task 106 (C): the kit that opens the locked fights. For each fight of A that no option of the held kit passes (fights.json, the floor
// config.risk.minWin): the lowest kit that passes it alone (today's crafts 46/48/41, else 50/50/50: fights.mts's wearables banked beside
// what is held, reach.ts fightRec) and the cheapest set at the floor — each piece nobody holds, the highest level first, swapped for the
// held set's piece of its slot (or none) while the exact set still passes (reach.ts verdictOf); a piece whose materials ask a drop of
// the very fight it is to open (a **circle**) is taken out of the kit and the fight solved again (at most six times). A party fight no
// kit passes (the empress, the Sonnengott) is named with its best p. A piece's materials: its recipe opened to the leaves, an NPC's
// trade opened into its currency (the Tailor's skins, the Archaeologist's book, the Sorceress's crystal), the bank's stock taken first
// (for each piece alone); each leaf's source — a monster (its rate; the lowest kit that passes it, or locked; "needs <kit>" where only
// a kit passes it), a resource (the best rocks or tree its holder reaches), gold, tasks coins (beyond the bank's, at a 50's task hour:
// 4.17 coins, 104), enchanted coins (beyond the bank's: the raid's, about 17 a window). **h to make**: kills at the best admitted
// option's seconds a win, gathers at xp.ts gatherSec × the tool's cut × config GATHER_LOG (no walk, no fare), CRAFT_SEC a craft run,
// the coins' task hours — once the craft is at its level. **craft day**: the base road's day for the craft's level.
//   node --import tsx docs/strategy/106/kit.mts --roads <dir> > docs/strategy/106/kit.md
import { existsSync, readFileSync } from "node:fs";
(globalThis as { localStorage?: unknown }).localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 };
(globalThis as { fetch: unknown }).fetch = () => Promise.reject(new Error("no request"));
const { setDataReader } = await import("../../../src/catalog/load");
const { loadCatalog, catalog, item, itemName, monster: monsterOf } = await import("../../../src/catalog");
const { loadAtlas } = await import("../../../src/catalog/atlas");
const { DEFAULTS, GATHER_LOG } = await import("../../../src/plan/planner/config");
const { bankPlus } = await import("../../../src/plan/planner/forward");
const { verdictOf, fightRec, winSecOf, gatherCut } = await import("../../../src/plan/planner/reach");
const { gatherSec, CRAFT_SEC } = await import("../../../src/plan/xp");
const { isDone } = await import("../../../src/plan/planner/targets");
const { SLOTS_FOR_TYPE } = await import("../../../src/types/api");
import type { World } from "../../../src/plan/planner/types";
setDataReader(async (n: string) => JSON.parse(readFileSync(`public/data/${n}.json`, "utf8")));
await loadCatalog(); await loadAtlas();
const arg = (k: string): string | undefined => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const ROADS = arg("--roads") ?? "D:/Temp/ammo-106";
const snap = JSON.parse(readFileSync("docs/strategy/106/world.json", "utf8"));
const fx = snap.world as World;
const H: World = { ...fx, current: {}, bank: bankPlus(fx.bank, new Map(Object.entries(fx.bags ?? {}))), bags: undefined, config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"] };
const F = JSON.parse(readFileSync("docs/strategy/106/fights.json", "utf8"));
const FLOOR: number = F.floor;
const COINS_H = 4.17, RAID_COINS = 17;
const g = (x: number): string => Math.round(x).toLocaleString("en-US");
const pc = (p: number): string => `${Math.round(p * 1000) / 10}%`;
const h1 = (x: number): string => (Number.isFinite(x) ? x.toFixed(1) : "∞");
const n0 = (c: string): number => H.bank.reduce((t, b) => t + (b.code === c ? b.quantity : 0), 0);
const KITS = ["held", "today", "fifty"] as const;
const CRAFTS = { today: { weaponcrafting: 46, gearcrafting: 48, jewelrycrafting: 41 }, fifty: { weaponcrafting: 50, gearcrafting: 50, jewelrycrafting: 50 } } as Record<string, Record<string, number>>;
const NO_SLOT = new Set(["utility", "bag", "rune", "artifact"]);
const craftables = (crafts: Record<string, number>): string[] => [...catalog().items.values()]
  .filter((it) => it.craft && it.craft.skill in crafts && it.craft.level <= crafts[it.craft.skill] && it.level >= 30 && it.subtype !== "tool" && SLOTS_FOR_TYPE[it.type] && !NO_SLOT.has(it.type)).map((it) => it.code);
const kitWorld = (k: string, banned: Set<string>): World => ({ ...H, market: undefined, bank: bankPlus(H.bank, new Map(craftables(CRAFTS[k]).filter((c) => !banned.has(c)).map((c) => [c, item(c)!.type === "ring" ? 6 : 3]))) });
const First = H.characters.find((c) => c.name === "First")!;
const base = existsSync(`${ROADS}/road-base.jsonl`) ? readFileSync(`${ROADS}/road-base.jsonl`, "utf8").trim().split("\n").map((l) => JSON.parse(l)) : [];
const craftAt = (skill: string, L: number): string => {
  if (Math.max(...H.characters.map((c) => (c as unknown as Record<string, number>)[`${skill}_level`])) >= L) return "now";
  const r = base.find((x: any) => x.k === "crafts" && x.crafts[skill] >= L);
  return r ? r.t.slice(5, 10) : "not by 01-03";
};
// ---- a monster's fight: the best option of a kit (and the kits under it), the lowest kit that passes it
type Opt = { who: string; p: number; sec: number; members: number };
const optOf = (m: string, k: string): Opt | undefined => {
  const f = F.fights[m];
  if (!f) return undefined;
  let best: Opt | undefined;
  const take = (o: Opt): void => { if (!best || (o.p >= FLOOR && (best.p < FLOOR || o.sec * o.members < best.sec * best.members)) || (o.p < FLOOR && best.p < FLOOR && o.p > best.p)) best = o; };
  for (const kk of KITS.slice(0, KITS.indexOf(k as any) + 1)) {
    for (const [n, r] of Object.entries<any>(f.solo[kk] ?? {})) take({ who: `${n} alone`, p: r.p, sec: r.sec ?? Infinity, members: 1 });
    for (const [n, r] of Object.entries<any>(f.party[kk] ?? {})) take({ who: n, p: r.p, sec: r.sec ?? Infinity, members: n.split("+").length });
  }
  return best;
};
const ISLAND = new Set(["sand_snake", "sea_marauder", "dusk_beetle", "sandwarden", "desert_scorpion", "solar_desert_scorpion", "fennec", "sandwhisper_empress", "duskworm"]);
const stateMemo = new Map<string, { kit?: string; sec: number; why: string }>();
const stateOf = (m: string): { kit?: string; sec: number; why: string } => {
  if (stateMemo.has(m)) return stateMemo.get(m)!;
  let s: { kit?: string; sec: number; why: string } | undefined;
  if (!F.fights[m]) { // a leaf's monster A does not fight: First alone in each kit (the kits' worlds as fights.mts makes them)
    let best = 0;
    for (const k of KITS) {
      const W = k === "held" ? H : kitWorld(k, new Set()), r = fightRec(First, W, m);
      best = Math.max(best, r?.p ?? 0);
      if (r && r.p >= FLOOR) { s = { kit: k, sec: winSecOf(r, W, "First", m), why: `${k === "held" ? "held" : `needs ${k}`}: First alone ${pc(r.p)}` }; break; }
    }
    s ??= { sec: Infinity, why: `locked (best ${pc(best)})` };
  }
  else for (const k of KITS) { const o = optOf(m, k); if (o && o.p >= FLOOR) { s = { kit: k, sec: o.sec * o.members, why: `${k === "held" ? "held" : `needs ${k}`}: ${o.who} ${pc(o.p)}` }; break; } }
  s ??= { sec: Infinity, why: `locked (best ${pc(optOf(m, "fifty")?.p ?? 0)})` };
  stateMemo.set(m, s);
  return s;
};
// ---- a piece's bill: the bank first, then the recipe, a drop, a resource, an NPC's trade (its currency opened)
type Leaf = { code: string; qty: number; src: string; h: number; locked?: string; circle?: boolean; needs?: string };
type Bill = { leaves: Leaf[]; runs: number; gold: number; coins: number; raid: number; banked: Map<string, number> };
const droppers = (code: string) => [...catalog().monsters.values()].filter((m) => m.drops.some((d) => d.code === code));
function expand(code: string, qty: number, opens: string, b: Bill, bank: Map<string, number>): void {
  const have = bank.get(code) ?? 0, use = Math.min(have, qty);
  if (use > 0) { bank.set(code, have - use); b.banked.set(code, (b.banked.get(code) ?? 0) + use); qty -= use; }
  if (qty <= 0) return;
  if (code === "tasks_coin") { b.coins += qty; return; }
  if (code === "enchanted_coin") { b.raid += qty; return; }
  const r = item(code)?.craft, ms = droppers(code);
  if (r && !ms.length) { const runs = Math.ceil(qty / Math.max(1, r.quantity)); b.runs += runs; for (const i of r.items ?? []) expand(i.code, runs * i.quantity, opens, b, bank); return; }
  if (ms.length) {
    const opts = ms.map((m) => { const d = m.drops.find((x) => x.code === code)!, s = stateOf(m.code), per = d.rate / ((d.min_quantity + d.max_quantity) / 2); return { m, d, s, h: (qty * per * s.sec) / 3600 }; }).sort((x, y) => x.h - y.h);
    const o = opts[0];
    const circle = !opts.some((x) => x.s.kit === "held") && opts.some((x) => x.m.code === opens) && opts.every((x) => x.m.code === opens || !x.s.kit);
    b.leaves.push({ code, qty, h: o.h, src: opts.map((x) => `${x.m.name} 1/${x.d.rate} (${x.s.why}${ISLAND.has(x.m.code) ? ", island" : ""})`).join(" or "), ...(o.s.kit ? {} : { locked: opts.map((x) => x.m.code).join("/") }), ...(circle ? { circle } : {}), ...(o.s.kit && o.s.kit !== "held" ? { needs: `${o.m.name} (${o.s.kit})` } : {}) });
    return;
  }
  const rs = [...catalog().resources.values()].filter((x) => x.drops.some((d) => d.code === code));
  if (rs.length) {
    const cands = rs.map((x) => { const holder = H.characters.reduce((a, c) => ((c as unknown as Record<string, number>)[`${x.skill}_level`] > (a as unknown as Record<string, number>)[`${x.skill}_level`] ? c : a)); const d = x.drops.find((y) => y.code === code)!; return { x, holder, d, sec: (holder as unknown as Record<string, number>)[`${x.skill}_level`] >= x.level ? gatherSec(x.level) * (1 - gatherCut(holder, H, x.skill)) * GATHER_LOG * d.rate : Infinity }; }).sort((a, c) => a.sec - c.sec);
    const c = cands[0];
    b.leaves.push({ code, qty, h: (qty * c.sec) / 3600, src: `${c.x.name} (${c.x.skill} ${c.x.level}${c.d.rate > 1 ? `, 1/${c.d.rate}` : ""}; ${c.holder.name})` });
    return;
  }
  const trade = [...catalog().npcs.values()].flatMap((n) => (n.items ?? []).filter((x) => x.code === code && x.buy_price != null).map((x) => ({ n, x })))[0];
  if (trade?.x.currency === "gold") { b.gold += qty * trade.x.buy_price!; return; }
  if (trade) { expand(trade.x.currency, qty * trade.x.buy_price!, opens, b, bank); return; }
  b.leaves.push({ code, qty, h: Infinity, src: "no source", locked: "none" });
}
const billOf = (code: string, opens: string): Bill => { const b: Bill = { leaves: [], runs: 0, gold: 0, coins: 0, raid: 0, banked: new Map() }; expand(code, 1, opens, b, new Map(H.bank.map((x) => [x.code, x.quantity]))); return b; };
const hOf = (b: Bill): number => b.leaves.reduce((t, l) => t + l.h, 0) + (b.runs * CRAFT_SEC) / 3600 + b.coins / COINS_H;
// ---- the locked fights and their cheapest set at the floor
const open = H.achievements.filter((a) => !isDone(a));
const achsOf = (m: string): { code: string; points: number }[] => open.filter((a) => (F.byAch[a.code] ?? []).includes(m)).map((a) => ({ code: a.code, points: a.points }));
const locked = Object.keys(F.fights).filter((m) => (optOf(m, "held")?.p ?? 0) < FLOOR);
type Kit = { m: string; kit?: string; who?: string; p: number; set: string[]; pieces: string[]; pots: string[]; bestP?: number; banned: string[]; note?: string; blocked?: true };
const openA = new Set<string>(); // the fights a tier-A set opens (their names)
const pending: (() => Kit)[] = [];
const heldCodes = new Set<string>([...H.bank.map((b) => b.code), ...H.characters.flatMap((c) => Object.entries(c).filter(([k, v]) => k.endsWith("_slot") && v).map(([, v]) => String(v)))]);
for (const m of locked) {
  const f = F.fights[m];
  const party = f.type === "boss" || f.type === "raid_boss";
  const k = (["today", "fifty"] as const).find((kk) => (optOf(m, kk)?.p ?? 0) >= FLOOR);
  if (!k || party) { pending.push(() => ({ m, p: 0, set: [], pieces: [], pots: [], bestP: optOf(m, "fifty")?.p ?? 0, banned: [], ...(k ? { kit: k, who: optOf(m, k)!.who, p: optOf(m, k)!.p } : {}) })); continue; }
  const heldSet: string[] = f.solo.held.First?.set ?? [];
  const pOf = (codes: string[]): number => verdictOf(First, H, m, codes)?.p ?? 0;
  // two tiers: (A) every leaf of every new piece sourced by a fight the held kit passes, a resource or coins; (B) a leaf may need
  // another fight a kit opens first (a chain), never a locked one or the fight itself (a circle)
  const isNew = (c: string): boolean => !heldCodes.has(c) && item(c)?.type !== "utility";
  let lastP = 0, lastBanned = 0;
  const solve = (tier: "0" | "A" | "B"): Kit | undefined => {
    const banned = new Set<string>();
    for (let i = 0; i < 60; i++) {
      const W = kitWorld(k, banned), r = fightRec(First, W, m);
      lastP = r?.p ?? 0; lastBanned = banned.size;
      if (!r || r.p < FLOOR) return undefined;
      let set = [...r.codes];
      for (const c of [...new Set(set.filter(isNew))].sort((a, b) => item(b)!.level - item(a)!.level)) {
        const type = item(c)!.type;
        for (const swap of [...heldSet.filter((x) => item(x)?.type === type && !set.includes(x)), undefined]) {
          const at = set.indexOf(c), next = [...set];
          if (swap) next[at] = swap; else next.splice(at, 1);
          if (pOf(next) >= FLOOR) { set = next; break; }
        }
      }
      const pieces = [...new Set(set.filter(isNew))];
      const bad = tier === "0" ? [] : pieces.filter((c) => billOf(c, m).leaves.some((l) => l.locked || l.circle || (l.needs && (tier === "A" || !openA.has(l.needs.split(" (")[0])))));
      if (bad.length) { for (const c of bad) banned.add(c); continue; }
      return { m, kit: k, who: `First alone (tier ${tier})`, p: pOf(set), set, pieces, pots: set.filter((c) => item(c)?.type === "utility"), banned: [...banned] };
    }
    return undefined;
  };
  const circles = [...new Set(craftables(CRAFTS[k]).filter((c) => !heldCodes.has(c) && billOf(c, m).leaves.some((l) => l.circle)))];
  const a = solve("A");
  if (a) openA.add(monsterOf(m)!.name);
  pending.push(() => { const b = a ?? solve("B"); if (b) return b; const why = `no set at the floor whose every piece can be made (best ${pc(lastP)} with ${lastBanned} pieces out: a leaf locked, a circle, or a chain through a fight no makeable set opens); the set below is the kit\x27s, blocked`; const z = solve("0"); return z ? { ...z, banned: circles, note: why, blocked: true } : { m, kit: k, who: "First alone", p: 0, set: [], pieces: [], pots: [], banned: circles, note: why }; });
}
const kits: Kit[] = pending.map((f) => f());
const o: string[] = [];
o.push("# 106 C — the kit that opens the locked fights", "");
o.push(`Written by \`docs/strategy/106/kit.mts\` from the live World of ${snap.t} (\`world.json\`) and the fights of \`fights.json\` (A.1); the craft days from \`road-base\` (the stage as it stands). The floor ${FLOOR}.`);
o.push("- A fight is **locked** where no option of the held kit passes it (alone, the pair, a trio with any third).");
o.push("- **its cheapest set**: the lowest kit that passes it alone (today's crafts 46/48/41, else 50/50/50), its solve's set, then each piece nobody holds — the highest level first — swapped for the held set's piece of its slot, or left empty, while that exact set still passes (`reach.ts verdictOf`). A piece whose materials ask a drop of the very fight it is to open (**circle**) is taken out and the fight solved again.");
o.push(`- **materials**: one piece's recipe opened to its leaves, an NPC's trade opened into its currency, the bank's stock taken first (for each piece alone); **h to make**: kills at the best admitted option's seconds a win (A.1), gathers at \`gatherSec\` × the tool's cut × ${GATHER_LOG} (no walk, no fare), ${CRAFT_SEC} s a craft run, tasks coins beyond the bank's at a 50's task hour (${COINS_H} coins, 104) — once the craft is at its level. Enchanted coins beyond the bank's are the raid's (about ${RAID_COINS} a window). ∞: a leaf is locked.`, "");
o.push("## C.1 The locked fights", "", "| fight (level, type) | the achievements behind it | passes in | its cheapest set at the floor (new pieces in bold) | p | potions | taken out (circle) |", "|---|---|---|---|---|---|---|");
for (const k of kits) {
  const mm = monsterOf(k.m)!;
  const where = k.blocked ? `${k.kit}: ${k.note}` : k.set.length ? `${k.kit}: ${k.who}` : k.kit && k.who?.includes("+") ? `${k.kit}: ${k.who} ${pc(k.p)} (a party: its sets in A.1)` : k.note ? `${k.kit}: ${k.note}` : `no kit: best ${pc(k.bestP ?? 0)} at 50/50/50`;
  o.push(`| ${mm.name} (${mm.level}, ${mm.type}) | ${achsOf(k.m).map((a) => `${a.code} ${a.points}`).join(", ")} | ${where} | ${k.set.length ? k.set.filter((c) => item(c)?.type !== "utility").map((c) => (k.pieces.includes(c) ? `**${c}**` : c)).join(", ") : "—"} | ${k.set.length ? pc(k.p) : "—"} | ${k.pots.map(itemName).join(", ") || "none"} | ${k.banned.map(itemName).join(", ") || "—"} |`);
}
const pieces = [...new Set(kits.flatMap((k) => k.pieces))];
type P = { code: string; skill: string; level: number; day: string; bill: Bill; h: number; opens: string[] };
const P: P[] = pieces.map((code) => { const r = item(code)!.craft!; const opens = kits.filter((k) => k.pieces.includes(code)).map((k) => k.m); const bill = billOf(code, opens[0]); return { code, skill: r.skill, level: r.level, day: craftAt(r.skill, r.level), bill, h: hOf(bill), opens }; });
o.push("", "## C.2 The pieces: craft, materials, sources", "", "| piece (lvl) | craft · day | from the bank | the rest, and where each comes from | gold · coins · raid coins | h to make | locked, or another kit first |", "|---|---|---|---|---|---|---|");
for (const p of [...P].sort((a, b) => a.h - b.h)) o.push(`| ${itemName(p.code)} (${item(p.code)!.level}) | ${p.skill} ${p.level} · ${p.day} | ${[...p.bill.banked].map(([c, q]) => `${g(q)} ${itemName(c)}`).join(", ") || "—"} | ${p.bill.leaves.map((l) => `${g(l.qty)} ${itemName(l.code)}: ${l.src}${l.circle ? " **circle**" : ""}`).join("; ") || "nothing"} | ${g(p.bill.gold)} · ${g(p.bill.coins)} · ${g(p.bill.raid)} | ${h1(p.h)} | ${p.bill.leaves.filter((l) => l.locked || l.needs).map((l) => (l.locked ? `${itemName(l.code)}: locked (${l.locked})` : `${itemName(l.code)}: ${l.needs}`)).join("; ") || "none"} |`);
const openWith = (ms: string[]): { full: string[]; part: string[] } => {
  const ok = new Set([...Object.keys(F.fights).filter((m) => !locked.includes(m)), ...ms]);
  const full: string[] = [], part: string[] = [];
  for (const a of open) { const f = (F.byAch[a.code] ?? []) as string[]; if (!f.some((m) => ms.includes(m))) continue; (f.every((m) => ok.has(m)) ? full : part).push(`${a.code} ${a.points}`); }
  return { full, part };
};
o.push("", "## C.3 By piece: the fights it opens and the points behind them", "", "A fight opens once every new piece of its set is made (C.1); **points** are the achievements every fight of which is then open (with the fights the held kit passes); **part of** names one with another fight still locked.", "", "| piece | in the set of | h to make | points behind | part of |", "|---|---|---|---|---|");
for (const p of [...P].sort((a, b) => b.opens.length - a.opens.length || a.h - b.h)) { const a = openWith(p.opens); o.push(`| ${itemName(p.code)} | ${p.opens.map((m) => monsterOf(m)!.name).join(", ")} | ${h1(p.h)} | ${a.full.join(", ") || "—"} | ${a.part.join(", ") || "—"} |`); }
o.push("", "## C.4 The order", "", "Each fight's set as one purchase: its new pieces' hours (summed; a piece shared with a fight before it counted there), the day its last craft level stands, what its opening completes. In the order of points an hour; a set with a locked leaf last.", "", "| # | fight | new pieces | h to make | craft day | gold · coins | blocked by | opens (points) | pts/h |", "|---|---|---|---|---|---|---|---|---|");
const done = new Set<string>();
const order = kits.filter((k) => k.set.length).map((k) => {
  const ps = P.filter((p) => k.pieces.includes(p.code));
  const a = openWith([k.m]);
  return { k, ps, h: ps.reduce((t, p) => t + p.h, 0), pts: a.full.reduce((t, x) => t + Number(x.split(" ").pop()), 0), a };
}).sort((x, y) => (Number.isFinite(y.h) ? y.pts / Math.max(y.h, 0.1) : -1) - (Number.isFinite(x.h) ? x.pts / Math.max(x.h, 0.1) : -1));
order.forEach((r, i) => {
  const fresh = r.ps.filter((p) => !done.has(p.code));
  for (const p of r.ps) done.add(p.code);
  const h = fresh.reduce((t, p) => t + p.h, 0);
  const day = r.ps.map((p) => p.day).filter((d) => d !== "now").sort().pop() ?? "now";
  const blocked = [...new Set(r.ps.flatMap((p) => p.bill.leaves.filter((l) => l.locked || l.needs).map((l) => (l.locked ? `${itemName(l.code)} (${l.locked})` : l.needs!))))];
  o.push(`| ${i + 1} | ${monsterOf(r.k.m)!.name} | ${r.ps.map((p) => itemName(p.code) + (fresh.includes(p) ? "" : " (made)")).join(", ")} | ${h1(h)} | ${day} | ${g(fresh.reduce((t, p) => t + p.bill.gold, 0))} · ${g(fresh.reduce((t, p) => t + p.bill.coins, 0))} | ${blocked.join(", ") || "none"} | ${r.a.full.join(", ") || "—"}${r.a.part.length ? `; part of ${r.a.part.join(", ")}` : ""} | ${Number.isFinite(h) && r.pts ? (r.pts / Math.max(h, 0.1)).toFixed(3) : "—"} |`);
});
console.log(o.join("\n"));
