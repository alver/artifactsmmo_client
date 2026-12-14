// Task 111 (C): 106 C's kit again for A's monsters, the board's way — the belt allowed (fights.mts: the potions A sees, banked and
// named by `alone`), with and without a Corrupted Skull and the Corrupted Crown (cc). For each monster: the lowest kit that passes
// it with the belt (alone, or a party at a boss: held, then today's crafts as they stand, then 50/50/50); alone, its cheapest set
// at the floor — 106's method: the solve's set, each piece nobody holds (the highest level first) swapped for the held answer's
// piece of its slot, or left empty, while the exact set still passes (reach.ts verdictOf); a piece whose materials ask a drop of
// the very fight it opens (a **circle**) is taken out and the fight solved again. Its potions a win and their chain (xp.ts
// potionSec: the field and the craft, brewed by the alchemist at 50) in hours a win; gold where one is only bought. Its new pieces'
// bills (106's: the recipe to the leaves, an NPC's trade into its currency, the bank first; a leaf's monster by the lowest kit
// that passes it **with the belt**). The circles 106 C found, and which the belt breaks: a circle is broken where the fight now
// passes without the piece that asked its own drop.
//   node --import tsx docs/strategy/111/kit.mts > docs/strategy/111/kit.md
import { readFileSync } from "node:fs";
const { kitWorld, H, BELT, TODAY, MONS } = await import("./fights.mts");
const { catalog, item, itemName, monster: monsterOf } = await import("../../../src/catalog");
const { GATHER_LOG } = await import("../../../src/plan/planner/config");
const { verdictOf, fightRec, winSecOf, gatherCut } = await import("../../../src/plan/planner/reach");
const { gatherSec, CRAFT_SEC, potionSec } = await import("../../../src/plan/xp");
const { SLOTS_FOR_TYPE } = await import("../../../src/types/api");
const { simulate } = await import("../../../src/sim/combat");
const { applyGear, baseStats } = await import("../../../src/sim/stats");
import type { World } from "../../../src/plan/planner/types";
const snapT = JSON.parse(readFileSync("docs/strategy/111/world.json", "utf8")).t;
const F = JSON.parse(readFileSync("docs/strategy/111/fights.json", "utf8"));
const F106 = JSON.parse(readFileSync("docs/strategy/106/fights.json", "utf8"));
const FLOOR: number = F.floor;
const COINS_H = 4.17;
const g = (x: number): string => Math.round(x).toLocaleString("en-US");
const pc = (p: number): string => `${Math.round(p * 1000) / 10}%`;
const h1 = (x: number): string => (Number.isFinite(x) ? x.toFixed(1) : "∞");
const KITS = ["held", "today", "fifty"] as const;
const CRAFTS: Record<string, Record<string, number> | undefined> = { held: undefined, today: TODAY, fifty: { weaponcrafting: 50, gearcrafting: 50, jewelrycrafting: 50 } };
const NO_SLOT = new Set(["utility", "bag", "rune", "artifact"]);
const craftables = (crafts: Record<string, number> | undefined): string[] => crafts ? [...catalog().items.values()]
  .filter((it) => it.craft && it.craft.skill in crafts && it.craft.level <= crafts[it.craft.skill] && it.level >= 30 && it.subtype !== "tool" && SLOTS_FOR_TYPE[it.type] && !NO_SLOT.has(it.type)).map((it) => it.code) : [];
const First = H.characters.find((c) => c.name === "First")!;
const ISLAND = new Set(["sand_snake", "sea_marauder", "dusk_beetle", "sandwarden", "desert_scorpion", "solar_desert_scorpion", "fennec", "sandwhisper_empress", "duskworm"]);
const EVENT = new Set(["efreet_sultan", "grimlet", "red_dragon", "solar_desert_scorpion", "duskworm"]);
type Opt = { who: string; p: number; sec: number; members: number; pots: Record<string, number>; set: string[]; kit: string };
/** The best option of a fights file at a kit and belt (the kits under it too): admitted first, then the fewest member-seconds. */
const optOf = (FF: any, m: string, k: string, belt: string): Opt | undefined => {
  const f = FF.fights[m];
  if (!f) return undefined;
  let best: Opt | undefined;
  const take = (o: Opt): void => { if (!best || (o.p >= FLOOR && (best.p < FLOOR || o.sec * o.members < best.sec * best.members)) || (o.p < FLOOR && best.p < FLOOR && o.p > best.p)) best = o; };
  for (const kk of KITS.slice(0, KITS.indexOf(k as any) + 1)) {
    const key = belt ? `${kk}/${belt}` : kk;
    for (const [n, r] of Object.entries<any>(f.solo[key] ?? {})) take({ who: `${n} alone`, p: r.p, sec: r.sec ?? Infinity, members: 1, pots: r.pots, set: r.set, kit: kk });
    for (const [n, r] of Object.entries<any>(f.party[key] ?? {})) take({ who: n, p: r.p, sec: r.sec ?? Infinity, members: n.split("+").length, pots: r.pots, set: r.set, kit: kk });
  }
  return best;
};
const lowest = (FF: any, m: string, belt: string): Opt | undefined => { for (const k of KITS) { const o = optOf(FF, m, k, belt); if (o && o.p >= FLOOR) return o; } return undefined; };
// ---- a leaf's monster with the belt: A's from fights.json, any other First alone in each kit's belt World
const stateMemo = new Map<string, { kit?: string; sec: number; why: string }>();
const worldMemo = new Map<string, World>();
const kw = (k: string, belt: "none" | "belt" | "cc", banned = new Set<string>()): World => { const key = `${k}/${belt}/${[...banned].sort()}`; let w = worldMemo.get(key); if (!w) worldMemo.set(key, (w = kitWorld(CRAFTS[k], belt, banned))); return w; };
const stateOf = (m: string, belt: "belt" | "cc"): { kit?: string; sec: number; why: string } => {
  const key = `${m}/${belt}`;
  if (stateMemo.has(key)) return stateMemo.get(key)!;
  let s: { kit?: string; sec: number; why: string } | undefined;
  if (F.fights[m]) { const o = lowest(F, m, belt); s = o ? { kit: o.kit, sec: o.sec * o.members, why: `${o.kit === "held" ? "held" : `needs ${o.kit}`}: ${o.who} ${pc(o.p)}` } : { sec: Infinity, why: `locked (best ${pc(optOf(F, m, "fifty", belt)?.p ?? 0)})` }; }
  else {
    let bestP = 0;
    for (const k of KITS) { const W = kw(k, belt), r = fightRec(First, W, m); bestP = Math.max(bestP, r?.p ?? 0); if (r && r.p >= FLOOR) { s = { kit: k, sec: winSecOf(r, W, "First", m), why: `${k === "held" ? "held" : `needs ${k}`}: First alone ${pc(r.p)}` }; break; } }
    s ??= { sec: Infinity, why: `locked (best ${pc(bestP)})` };
  }
  stateMemo.set(key, s);
  return s;
};
// ---- a piece's bill (106's expand)
type Leaf = { code: string; qty: number; src: string; h: number; locked?: string; circle?: boolean; needs?: string };
type Bill = { leaves: Leaf[]; runs: number; gold: number; coins: number; raid: number; banked: Map<string, number> };
const droppers = (code: string) => [...catalog().monsters.values()].filter((m) => m.drops.some((d) => d.code === code));
function expand(code: string, qty: number, opens: string, belt: "belt" | "cc", b: Bill, bank: Map<string, number>): void {
  const have = bank.get(code) ?? 0, use = Math.min(have, qty);
  if (use > 0) { bank.set(code, have - use); b.banked.set(code, (b.banked.get(code) ?? 0) + use); qty -= use; }
  if (qty <= 0) return;
  if (code === "tasks_coin") { b.coins += qty; return; }
  if (code === "enchanted_coin") { b.raid += qty; return; }
  const r = item(code)?.craft, ms = droppers(code);
  if (r && !ms.length) { const runs = Math.ceil(qty / Math.max(1, r.quantity)); b.runs += runs; for (const i of r.items ?? []) expand(i.code, runs * i.quantity, opens, belt, b, bank); return; }
  if (ms.length) {
    const opts = ms.map((m) => { const d = m.drops.find((x) => x.code === code)!, s = stateOf(m.code, belt), per = d.rate / ((d.min_quantity + d.max_quantity) / 2); return { m, d, s, h: (qty * per * s.sec) / 3600 }; }).sort((x, y) => x.h - y.h);
    const o = opts[0];
    const circle = !opts.some((x) => x.s.kit === "held") && opts.some((x) => x.m.code === opens) && opts.every((x) => x.m.code === opens || !x.s.kit);
    b.leaves.push({ code, qty, h: o.h, src: opts.map((x) => `${x.m.name} 1/${x.d.rate} (${x.s.why}${ISLAND.has(x.m.code) ? ", island" : ""}${EVENT.has(x.m.code) ? ", event" : ""})`).join(" or "), ...(o.s.kit ? {} : { locked: opts.map((x) => x.m.code).join("/") }), ...(circle ? { circle } : {}), ...(o.s.kit && o.s.kit !== "held" ? { needs: `${o.m.name} (${o.s.kit})` } : {}) });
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
  if (trade) { expand(trade.x.currency, qty * trade.x.buy_price!, opens, belt, b, bank); return; }
  b.leaves.push({ code, qty, h: Infinity, src: "no source", locked: "none" });
}
const billOf = (code: string, opens: string, belt: "belt" | "cc", qty = 1): Bill => { const b: Bill = { leaves: [], runs: 0, gold: 0, coins: 0, raid: 0, banked: new Map() }; expand(code, qty, opens, belt, b, new Map(H.bank.map((x) => [x.code, x.quantity]))); return b; };
const hOf = (b: Bill): number => b.leaves.reduce((t, l) => t + l.h, 0) + (b.runs * CRAFT_SEC) / 3600 + b.coins / COINS_H;
// ---- each monster: the lowest kit with the belt, the cheapest set alone
const heldCodes = new Set<string>([...H.bank.map((b) => b.code), ...H.characters.flatMap((c) => Object.entries(c).filter(([k, v]) => k.endsWith("_slot") && v).map(([, v]) => String(v)))]);
const isNew = (c: string): boolean => !heldCodes.has(c) && item(c)?.type !== "utility" && c !== "corrupted_skull" && c !== "corrupted_crown";
type Kit = { m: string; belt: "belt" | "cc"; kit?: string; who?: string; p: number; sec: number; set: string[]; pieces: string[]; pots: Record<string, number>; banned: string[]; note?: string; party?: true; bestP?: number; members?: number; potSec?: number; fieldSec?: number };
/** A win's potions at their chain (xp.ts potionSec, over p: a lost attempt drinks them too) and the members' seconds without them. */
const split = (k: Kit): Kit => { if (!k.kit) return k; const members = k.members ?? 1, potSec = Object.entries(k.pots).reduce((t, [c, q]) => t + q * potionSec(c), 0) / Math.max(k.p, 1e-9); return { ...k, members, potSec, fieldSec: Math.max(0, k.sec - potSec) * members }; };
const solveOf = (m: string, belt: "belt" | "cc"): Kit => split(solveRaw(m, belt));
const solveRaw = (m: string, belt: "belt" | "cc"): Kit => {
  const f = F.fights[m], o = lowest(F, m, belt);
  if (!o) return { m, belt, p: 0, sec: Infinity, set: [], pieces: [], pots: {}, banned: [], bestP: optOf(F, m, "fifty", belt)?.p ?? 0 };
  if (o.members > 1 || f.type === "raid_boss") return { m, belt, kit: o.kit, who: o.who, p: o.p, sec: o.sec, set: o.set, pieces: [...new Set(o.set.flatMap((x: string) => x.split(": ")[1].split(",")).filter(isNew))], pots: o.pots, banned: [], party: true, members: o.members };
  const heldSet: string[] = f.solo[`held/${belt}`]?.First?.set ?? f.solo["held/none"]?.First?.set ?? [];
  const pOf = (codes: string[]): number => verdictOf(First, H, m, codes)?.p ?? 0;
  const banned = new Set<string>();
  for (let i = 0; i < 12; i++) {
    const W = kw(o.kit, belt, banned), r = fightRec(First, W, m);
    if (!r || r.p < FLOOR) break;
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
    const circ = pieces.filter((c) => billOf(c, m, belt).leaves.some((l) => l.circle || l.locked));
    if (circ.length) { for (const c of circ) banned.add(c); continue; }
    const v = verdictOf(First, W, m, set)!, used = simulate(applyGear(baseStats(First), set), monsterOf(m)!).used;
    return { m, belt, kit: o.kit, who: `First alone`, p: v.p, sec: v.sec, set, pieces, pots: Object.fromEntries(Object.entries(used).filter(([, q]) => q > 0).map(([c, q]) => [c, Math.round(q * 100) / 100])), banned: [...banned] };
  }
  return { m, belt, kit: o.kit, who: o.who, p: o.p, sec: o.sec, set: o.set, pieces: o.set.filter(isNew), pots: o.pots, banned: [...banned], note: "every set at the floor holds a piece with a circle or a locked leaf; the solve's set" };
};
export const potH = (pots: Record<string, number>): number => Object.entries(pots).reduce((t, [c, q]) => t + (q * potionSec(c)) / 3600, 0);
export const potStr = (pots: Record<string, number>): string => Object.entries(pots).map(([c, q]) => `${q} ${itemName(c)}`).join(", ") || "none";
export { solveOf, billOf, hOf, stateOf, lowest, optOf, F, FLOOR, KITS };
export type { Kit, Bill };
if (process.argv[1]?.replace(/\\/g, "/").endsWith("111/kit.mts")) {
const o: string[] = [];
o.push("# 111 C — the solve, the board's way", "");
o.push(`Written by \`docs/strategy/111/kit.mts\` from the live World of ${snapT} (\`world.json\`) and the solves of \`fights.json\` (\`fights.mts\`). The floor ${FLOOR}. **The belt**: ${BELT.map(itemName).join(", ")} — the potions A sees in a utility slot at its monsters, 100 of each banked and named by \`alone\` for every one of A's monsters. Kits: held; today (the crafts as they stand: weaponcrafting ${TODAY.weaponcrafting}, gearcrafting ${TODAY.gearcrafting}, jewelrycrafting ${TODAY.jewelrycrafting}); fifty (50/50/50). **cc**: the belt and a Corrupted Skull and a Corrupted Crown banked. A set's potions a win are the forecast's; their chain is \`potionSec\` (the field and the craft, the alchemist brewing) in hours a win, over p; **fighter-s a win**: the planner's seconds a win (\`winSecOf\`; a party's \`kitSec\`) less that chain, × the members.`, "");
// the belt's potions: their chain (seconds a unit) and gold where an NPC sells one
const npcGold = (c: string): string[] => [...catalog().npcs.values()].flatMap((n) => (n.items ?? []).filter((x) => x.code === c && x.buy_price != null && x.currency === "gold").map((x) => `${n.name} ${g(x.buy_price!)}`));
o.push(`The belt's chain a unit: ${BELT.map((c) => `${itemName(c)} ${Math.round(potionSec(c))} s${npcGold(c).length ? ` (or ${npcGold(c).join(", ")} gold)` : ""}`).join("; ")}. The exchange (logs/market, 11-21 → 12-14) traded the Minor Health Potion at 136–479 gold (median 214); no other belt potion an NPC sells for gold.`, "");
// C.1 every monster: none (106, today's World), belt, cc
o.push("## C.1 Each monster: the stage as it stands, the belt, the belt with the Skull and the Crown", "", "| monster (lvl, type) | 106 A.1 (12-13): lowest kit · best (before 106 C's circle test) | now, no belt (the same, today's World) | the belt: lowest kit · option · p · fighter-s a win · potions a win (h of their chain a win) | cc: the same |", "|---|---|---|---|---|");
const kits: Kit[] = [];
for (const m of MONS) {
  const mm = monsterOf(m)!;
  const old = lowest(F106, m, ""), oldBest = optOf(F106, m, "fifty", "");
  const none = lowest(F, m, "none"), noneBest = optOf(F, m, "fifty", "none");
  const cell = (x: Opt | undefined, b: Opt | undefined): string => (x ? `${x.kit}: ${x.who} ${pc(x.p)}` : `none (best ${pc(b?.p ?? 0)} at fifty)`);
  const kb = solveOf(m, "belt"), kc = solveOf(m, "cc");
  kits.push(kb, kc);
  const kcell = (k: Kit): string => (k.kit ? `${k.kit} · ${k.who} · ${pc(k.p)} · ${g(k.fieldSec!)} s · ${potStr(k.pots)} (${(k.potSec! / 3600).toFixed(2)} h)` : `none (best ${pc(k.bestP ?? 0)} at fifty)`);
  o.push(`| ${mm.name} (${mm.level}, ${mm.type}) | ${F106.fights[m] ? cell(old, oldBest) : "not in 106's list"} | ${cell(none, noneBest)} | ${kcell(kb)} | ${kcell(kc)} |`);
}
// C.2 the cheapest sets
o.push("", "## C.2 The cheapest set at the floor (alone; a party's sets as solved)", "", "| monster | belt | kit | its set (new pieces in bold) | p | fighter-s a win | potions a win | their chain, h a win | taken out (circle or locked leaf) |", "|---|---|---|---|---|---|---|---|---|");
for (const k of kits) {
  if (!k.kit) { o.push(`| ${monsterOf(k.m)!.name} | ${k.belt} | — | no kit passes (best ${pc(k.bestP ?? 0)}) | — | — | — | — | — |`); continue; }
  const set = k.party ? k.set.join("; ") : k.set.filter((c) => item(c)?.type !== "utility").map((c) => (k.pieces.includes(c) ? `**${c}**` : c)).join(", ");
  o.push(`| ${monsterOf(k.m)!.name} | ${k.belt} | ${k.kit} (${k.who}) | ${set}${k.note ? ` (${k.note})` : ""} | ${pc(k.p)} | ${g(k.fieldSec!)} | ${potStr(k.pots)} | ${(k.potSec! / 3600).toFixed(2)} | ${k.banned.map(itemName).join(", ") || "—"} |`);
}
// C.3 the crafted kits with the belt: the solve's set in today's and the fifty's kit (fewer potions), its new pieces' hours
o.push("", "## C.3 The crafted kits with the belt: fewer potions for pieces", "", "First alone, the solve's set in each kit with the belt (a party's: its members' new pieces); **pieces h**: the new pieces' hours to make (C.4), once; a piece whose leaf is a circle or locked is marked.", "", "| monster | kit | p | fighter-s a win | potions a win (chain h) | new pieces (h to make) | pieces h | against held: chain h saved a win |", "|---|---|---|---|---|---|---|---|");
const crafted: { m: string; k: string; pieces: string[] }[] = [];
for (const m of MONS) {
  const f = F.fights[m], hk = kits.find((x) => x.m === m && x.belt === "belt")!;
  for (const k of ["today", "fifty"]) {
    const r = f.type === "boss" || f.type === "raid_boss" ? undefined : f.solo[`${k}/belt`]?.First;
    if (!r || r.p < FLOOR) continue;
    const ps = [...new Set<string>(r.new)].filter(isNew), x = split({ m, belt: "belt", kit: k, p: r.p, sec: r.sec, set: r.set, pieces: ps, pots: r.pots, banned: [] });
    crafted.push({ m, k, pieces: ps });
    const ph = ps.map((c) => { const b = billOf(c, m, "belt"); return { c, h: hOf(b), bad: b.leaves.some((l) => l.circle || l.locked) }; });
    const sum = ph.reduce((t, q) => t + q.h, 0);
    o.push(`| ${monsterOf(m)!.name} | ${k} | ${pc(r.p)} | ${g(x.fieldSec!)} | ${potStr(r.pots)} (${(x.potSec! / 3600).toFixed(2)}) | ${ph.map((q) => `${itemName(q.c)} (${h1(q.h)}${q.bad ? ", circle/locked" : ""})`).join(", ") || "none"} | ${h1(sum)} | ${hk.kit ? ((hk.potSec! - x.potSec!) / 3600).toFixed(2) : "—"} |`);
  }
}
// C.4 the pieces: bills with the belt
const pieces = [...new Set([...kits.filter((k) => k.belt === "belt" && !k.party).flatMap((k) => k.pieces), ...crafted.flatMap((x) => x.pieces)])];
o.push("", "## C.4 The pieces of the belt's sets: craft, materials, sources", "", "A leaf's monster is judged with the belt (its lowest kit).", "", "| piece (lvl) | craft | from the bank | the rest, and where each comes from | gold · coins · raid coins | h to make | needs another kit first |", "|---|---|---|---|---|---|---|");
const P = pieces.map((code) => { const opens = [...kits.filter((k) => k.belt === "belt" && k.pieces.includes(code)).map((k) => k.m), ...crafted.filter((x) => x.pieces.includes(code)).map((x) => x.m)]; const bill = billOf(code, opens[0], "belt"); return { code, bill, h: hOf(bill), opens }; }).sort((a, b) => a.h - b.h);
for (const p of P) { const r = item(p.code)!.craft!; o.push(`| ${itemName(p.code)} (${item(p.code)!.level}) | ${r.skill} ${r.level} | ${[...p.bill.banked].map(([c, q]) => `${g(q)} ${itemName(c)}`).join(", ") || "—"} | ${p.bill.leaves.map((l) => `${g(l.qty)} ${itemName(l.code)}: ${l.src}${l.circle ? " **circle**" : ""}`).join("; ") || "nothing"} | ${g(p.bill.gold)} · ${g(p.bill.coins)} · ${g(p.bill.raid)} | ${h1(p.h)} | ${p.bill.leaves.filter((l) => l.locked || l.needs).map((l) => (l.locked ? `${itemName(l.code)}: locked (${l.locked})` : `${itemName(l.code)}: ${l.needs}`)).join("; ") || "none"} |`); }
// C.4 106's circles and the belt
o.push("", "## C.5 106 C's circles and the belt", "", "106 C took a piece out where its materials asked a drop of the very fight it was to open. With the belt the fight is judged again: a circle is **broken** where the fight passes with the belt in a set without the piece, so its drop comes from a fight we win and the piece is made after.", "", "| piece | its circle (106) | the fight with the belt | broken? | still locked by |", "|---|---|---|---|---|");
const CIRCLES: [string, string][] = [["bow_from_hell", "efreet_sultan"], ["hell_reaper", "efreet_sultan"], ["mesh_armor", "efreet_sultan"], ["mesh_legs_armor", "efreet_sultan"], ["demoniac_dagger", "efreet_sultan"], ["hell_staff", "efreet_sultan"], ["hell_helmet", "efreet_sultan"], ["blade_of_hell", "efreet_sultan"], ["hell_armor", "efreet_sultan"], ["hell_legs_armor", "efreet_sultan"], ["darkforged_boots", "efreet_sultan"], ["magic_shield", "desert_scorpion"], ["vital_boots", "desert_scorpion"], ["dust_helmet", "desert_scorpion"], ["dust_amulet", "fennec"], ["red_dragon_armor", "baby_red_dragon"], ["red_dragon_legs_armor", "baby_red_dragon"], ["red_dragon_boots", "baby_red_dragon"], ["red_dragon_shield", "baby_red_dragon"], ["medic_skirt", "baby_red_dragon"]];
for (const [piece, m] of CIRCLES) {
  if (!item(piece)) continue;
  const k = kits.find((x) => x.m === m && x.belt === "belt")!;
  const broken = !!k.kit && !k.set.includes(piece);
  const still = billOf(piece, m, "belt").leaves.filter((l) => l.locked || l.circle).map((l) => `${itemName(l.code)} (${l.locked ?? "circle"})`);
  o.push(`| ${itemName(piece)} | ${monsterOf(m)!.name} | ${k.kit ? `${k.kit}: ${k.who} ${pc(k.p)}${k.set.includes(piece) ? ", wears it" : ""}` : "no kit passes"} | ${broken ? "**broken**" : "no"} | ${still.join(", ") || "nothing: makeable"} |`);
}
console.log(o.join("\n"));
}
