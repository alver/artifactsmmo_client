// Task 114 (C, D): kit.md from the three parties' solves (kit-s48.json, kit-s50.json, kit-fourth.json; kit.mts) — the rows, the
// belts and runes, the pieces' bills (111's method: the recipe to the leaves against today's bank, an NPC's trade into its
// currency, a leaf's monster by 111's lowest kit with the belt — kit.mts stateOf —, a resource by today's best holder), the way
// in (a sonnengott_key a member an entry: First alone at the Baby Red Dragon in the row's kit, the brewed belt allowed), and a
// window for ours (D: an estimate — A's pool emptied in about an hour, our fights at the row's cycle).
//   node --import tsx docs/strategy/114/kitmd.mts        → docs/strategy/114/kit.md, docs/strategy/114/window.json
import { readFileSync, writeFileSync, existsSync } from "node:fs";
const K = await import("./kit.mts");
const K111 = await import("../111/kit.mts");
const { catalog, item, itemName } = await import("../../../src/catalog");
const { GATHER_LOG } = await import("../../../src/plan/planner/config");
const { fightRec, winSecOf, gatherCut, wayBackSec } = await import("../../../src/plan/planner/reach");
const { gatherSec, CRAFT_SEC, potionSec, fightSec, fightXp } = await import("../../../src/plan/xp");
const { restSeconds } = await import("../../../src/sim/cost");
const { partyRate } = await import("../../../src/sim/monte");
const { applyGear, baseStats } = await import("../../../src/sim/stats");
const { chAt } = await import("../../../src/plan/planner/reach");
const { monster: monsterOf } = await import("../../../src/catalog");
import type { World } from "../../../src/plan/planner/types";
const g = (x: number): string => (Number.isFinite(x) ? Math.round(x).toLocaleString("en-US") : "∞");
const pc = (p: number): string => `${(Math.round(p * 1000) / 10).toFixed(1)}%`;
const h1 = (x: number): string => (Number.isFinite(x) ? x.toFixed(1) : "∞");
const FILES = (["s48", "s50", "fourth"] as const).filter((p) => existsSync(`docs/strategy/114/kit-${p}.json`));
const runs = FILES.map((p) => JSON.parse(readFileSync(`docs/strategy/114/kit-${p}.json`, "utf8")));
const LABEL: Record<string, string> = { s48: "First + Fifth + Second (48)", s50: "First + Fifth + Second at 50", fourth: "First + Fifth + Fourth (42)" };
const H: World = K.H;
// ---- a row's numbers
type Row = { of?: string; kit: string; stage: string; piece?: string; added: string[]; belt: string; auras: number; extra?: string; p: number; dmg: number; turns: number; sec: number; potSec: number; used: Record<string, number>[]; fell: number[]; lost: number[]; hp: number[]; slots: Record<string, string>[]; plan?: string; search: { p: number; dps: number } };
// the Sun's shield as the board's damage reads it (calib.md: the first of a round's three hits halved, ≈ every hit −16.7%; the
// engine's reading, every hit −50%, gives 0.55 of the board's damage): a row's won fight's damage again on that reading
const sun = monsterOf("sonnengott")!;
const SUN_ROUND = { ...sun, code: "sonnengott~16.7", effects: sun.effects.map((e) => (e.code === "sun_shield" ? { ...e, value: 50 / 3 } : e)) };
const ORDER = ["weapon", "shield", "helmet", "body_armor", "leg_armor", "boots", "ring1", "ring2", "amulet", "artifact1", "artifact2", "artifact3", "rune", "utility1", "utility2"];
const threatOf = (codes: string[]): number => codes.reduce((t, c) => t + (item(c)?.effects ?? []).reduce((x, e) => x + (e.code === "threat" ? e.value : 0), 0), 0);
const roundMemo = new Map<string, number>();
const dmgRound = (r: { slots: Record<string, string>[] }, names: string[], levels: Record<string, number>): number => {
  const k = JSON.stringify([r.slots, names, levels]);
  if (!roundMemo.has(k)) {
    const members = names.map((n, i) => { const c0 = H.characters.find((c) => c.name === n)!, c = levels[n] ? chAt(c0, levels[n]) : c0; const codes = ORDER.map((g) => r.slots[i][g]).filter(Boolean); return { fighter: applyGear(baseStats(c), codes), threat: threatOf(codes) }; });
    roundMemo.set(k, partyRate(members, SUN_ROUND, 1000).dmg);
  }
  return roundMemo.get(k)!;
};
const potsOf = (r: Row): Record<string, number> => { const o: Record<string, number> = {}; for (const u of r.used) for (const [c, q] of Object.entries(u)) if (q > 0.005) o[c] = (o[c] ?? 0) + q; return o; };
const potStr = (o: Record<string, number>): string => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([c, q]) => `${q.toFixed(1)} ${itemName(c).replace(/ Potion$/, "")}`).join(", ") || "none";
const chainH = (o: Record<string, number>): number => Object.entries(o).reduce((t, [c, q]) => t + (q * potionSec(c)) / 3600, 0);
const WALK = Math.max(...["First", "Fifth", "Second", "Fourth"].map((n) => wayBackSec(K.kitWorld(K.kitStock(new Map(), "pool")), n, "sonnengott")));
/** A fight's cycle (partyCycle's: the fight, the slowest member's rest, the walk back in after a fall or a loss). */
const cycleOf = (r: Row): number => fightSec(r.turns) + Math.max(...r.lost.map((l, i) => restSeconds(l, r.hp[i]))) + r.p * r.fell.reduce((s, f) => s + f, 0) * WALK + (1 - r.p) * WALK;
const fellStr = (r: Row, names: string[]): string => r.fell.map((f, i) => (f > 0.005 ? `${names[i]} ${pc(f)}` : "")).filter(Boolean).join(", ") || "none";
const xpOf = (r: Row, names: string[], levels: Record<string, number>): string => {
  const lv = names.map((n) => levels[n] ?? H.characters.find((c) => c.name === n)!.level), avg = Math.floor(lv.reduce((t, x) => t + x, 0) / lv.length);
  return names.map((n, i) => (lv[i] < 50 ? `${n} ${g(fightXp(55, r.dmg, "raid_boss", avg))}` : "")).filter(Boolean).join(", ") || "— (50s)";
};
// ---- the bills (111 kit.mts expand, on today's bank)
type Leaf = { code: string; qty: number; src: string; h: number; locked?: string };
type Bill = { leaves: Leaf[]; runs: number; gold: number; coins: number; raid: Record<string, number>; banked: Map<string, number> };
const droppers = (code: string) => [...catalog().monsters.values()].filter((m) => m.drops.some((d) => d.code === code));
const bankNow = (): Map<string, number> => new Map(H.bank.map((x) => [x.code, x.quantity]));
function expand(code: string, qty: number, b: Bill, bank: Map<string, number>): void {
  const have = bank.get(code) ?? 0, use = Math.min(have, qty);
  if (use > 0) { bank.set(code, have - use); b.banked.set(code, (b.banked.get(code) ?? 0) + use); qty -= use; }
  if (qty <= 0) return;
  if (code === "tasks_coin") { b.coins += qty; return; }
  if (item(code)?.type === "currency") { b.raid[code] = (b.raid[code] ?? 0) + qty; return; }
  const r = item(code)?.craft, ms = droppers(code);
  if (r && !ms.length) { const runs = Math.ceil(qty / Math.max(1, r.quantity)); b.runs += runs; for (const i of r.items ?? []) expand(i.code, runs * i.quantity, b, bank); return; }
  if (ms.length) {
    const opts = ms.map((m) => { const d = m.drops.find((x) => x.code === code)!, s = K111.stateOf(m.code, "belt"), per = d.rate / ((d.min_quantity + d.max_quantity) / 2); return { m, d, s, h: (qty * per * s.sec) / 3600 }; }).sort((x, y) => x.h - y.h);
    const o = opts[0];
    b.leaves.push({ code, qty, h: o.h, src: opts.slice(0, 2).map((x) => `${x.m.name} 1/${x.d.rate} (${x.s.why})`).join(" or "), ...(o.s.kit ? {} : { locked: opts.map((x) => x.m.code).join("/") }) });
    return;
  }
  const rs = [...catalog().resources.values()].filter((x) => x.drops.some((d) => d.code === code));
  if (rs.length) {
    const cands = rs.map((x) => { const holder = H.characters.reduce((a, c) => ((c as unknown as Record<string, number>)[`${x.skill}_level`] > (a as unknown as Record<string, number>)[`${x.skill}_level`] ? c : a)); const d = x.drops.find((y) => y.code === code)!; return { x, holder, d, sec: (holder as unknown as Record<string, number>)[`${x.skill}_level`] >= x.level ? gatherSec(x.level) * (1 - gatherCut(holder, H, x.skill)) * GATHER_LOG * d.rate : Infinity }; }).sort((a, c) => a.sec - c.sec);
    const c = cands[0];
    b.leaves.push({ code, qty, h: (qty * c.sec) / 3600, src: `${c.x.name} (${c.x.skill} ${c.x.level}; ${c.holder.name})`, ...(Number.isFinite(c.sec) ? {} : { locked: `${c.x.skill} ${c.x.level}` }) });
    return;
  }
  const trade = [...catalog().npcs.values()].flatMap((n) => (n.items ?? []).filter((x) => x.code === code && x.buy_price != null).map((x) => ({ n, x })))[0];
  if (trade?.x.currency === "gold") { b.gold += qty * trade.x.buy_price!; return; }
  if (trade) { expand(trade.x.currency, qty * trade.x.buy_price!, b, bank); return; }
  b.leaves.push({ code, qty, h: Infinity, src: "no source", locked: "none" });
}
const billOf = (code: string, qty = 1, bank = bankNow()): Bill => { const b: Bill = { leaves: [], runs: 0, gold: 0, coins: 0, raid: {}, banked: new Map() }; expand(code, qty, b, bank); return b; };
const hOf = (b: Bill): number => b.leaves.reduce((t, l) => t + l.h, 0) + (b.runs * CRAFT_SEC) / 3600 + b.coins / 4.17;
const crafter = (code: string): string => { const r = item(code)?.craft; if (!r) return "—"; const c = H.characters.reduce((a, x) => ((x as unknown as Record<string, number>)[`${r.skill}_level`] > (a as unknown as Record<string, number>)[`${r.skill}_level`] ? x : a)); return `${r.skill} ${r.level} (${c.name} ${(c as unknown as Record<string, number>)[`${r.skill}_level`]})`; };
// ---- the key: First alone at the Baby Red Dragon in a row's kit, the brewed belt allowed against it
function keyOf(added: string[], belt: "pool" | "brew"): { p: number; sec: number; pots: Record<string, number>; set: string[] } | undefined {
  const add = new Map<string, number>(); for (const c of added) add.set(c, (add.get(c) ?? 0) + 1);
  const W0 = K.kitWorld(K.kitStock(add, belt, 2));
  const allow = belt === "brew" ? K.BREW : [...K.HELD.keys()].filter((c) => item(c)?.type === "utility");
  const W: World = { ...W0, stages: W0.stages!.map((s) => ({ ...s, alone: { ...(s.alone ?? {}), baby_red_dragon: allow } })) };
  const F = W.characters.find((c) => c.name === "First")!, r = fightRec(F, W, "baby_red_dragon");
  if (!r || r.p <= 0) return undefined;
  return { p: r.p, sec: winSecOf(r, W, "First", "baby_red_dragon"), pots: Object.fromEntries(Object.entries(r.forecast.used as Record<string, number>).filter(([, q]) => q > 0)), set: r.codes };
}
// ---- the tables
const o: string[] = [];
o.push("# 114 C, D — ours at the Sonnengott", "");
o.push(`Written by \`docs/strategy/114/kitmd.mts\` from the solves of \`kit.mts\` (\`kit-<party>.json\`) on the live World of ${runs[0]?.t} (\`world.json\`). **The rule** (\`combat.ts simulateParty\`, \`party.md\` "The raid"): a member standing at turn 100 wins and the damage dealt counts; a restore or splash potion is one unit a proc. The floor ${K.FLOOR}. Each row is the search's best (raidBetter's order: the floor first; under it p, then damage; at it damage a second, the potions at their chain in the second) rolled ${1000} times. **pool**: the potions the fleet holds 14 or more of (${[...K.HELD].filter(([c, q]) => item(c)?.type === "utility" && q >= 14 && (item(c)!.effects ?? []).some((e) => e.code !== "heal")).map(([c, q]) => `${itemName(c)} ${q}`).join(", ")}); **brew**: B's belt and the Enhanced Health Potion, 100 each (${K.BREW.map(itemName).join(", ")}; alchemy 50 brews them: Third). Runes held: two Healing Aura Runes, five Healing Runes. A fight's potions are a won fight's, all three members'; their chain is \`xp.ts potionSec\` (the field and the craft). **Damage**: the engine's (\`effects.ts\` reads the Sun's shield as every hit −50%) and the board's reading (the first of a round's three hits halved — \`calib.md\`: within 3–10% under the board's measured damage a fight, where the engine's is 0.55 of it); p and potions move by under a point between them. Coins a fight: p × a won fight's damage (the board's reading) ÷ 10,000 (a lost fight's damage counted as none: not known). XP: \`fightXp\` on that damage at the party's average level (a 50 gets none).`, "");
// C.1
o.push("## C.1 111's rows on today's World", "", "| party | 111 (12-14): held · fifty | partyPlan today: held · fifty | searched (1,000 rolls): held · fifty | held: damage, potions a fight | fifty: damage, potions a fight |", "|---|---|---|---|---|---|");
const R111: Record<string, [string, string]> = { s48: ["1.3%", "99.8%"], s50: ["0.5%", "100.0%"], fourth: ["1.8%", "99.3%"] };
for (const run of runs) {
  const hr = run.rows.find((r: Row) => r.kit === "111 held"), fr = run.rows.find((r: Row) => r.kit === "111 fifty");
  o.push(`| ${LABEL[run.party]} | ${R111[run.party].join(" · ")} | ${hr.plan} · ${fr.plan} | ${pc(hr.p)} · ${pc(fr.p)} | ${g(hr.dmg)}; ${potStr(potsOf(hr))} | ${g(fr.dmg)}; ${potStr(potsOf(fr))} |`);
}
o.push("", "111's belt: its 14 potions, 100 each, beside the pool's (the splash among them); \"partyPlan today\": the engine's raid search alone (`party.ts partyPlan` \"held\", WIN_N rolls); \"searched\": kit.mts's slot search from it.", "");
// C.2 the rows
const floorRows: { party: string; r: Row; belt: string }[] = [];
for (const run of runs) {
  for (const belt of ["pool", "brew"]) {
    const rows: Row[] = run.rows.filter((r: Row) => !r.of && !r.kit.startsWith("111 ") && r.belt === belt);
    o.push(`## C.2 ${LABEL[run.party]} — one piece at a time, the ${belt} belt`, "", "| # | stage · the piece added | p | damage a won fight: the engine's · the board's reading | coins a fight (board's reading) | potions a won fight | their chain, h a fight | falls | s a fight (cycle) | XP a fight (board's reading) |", "|---|---|---|---|---|---|---|---|---|---|");
    rows.forEach((r, i) => { const d = dmgRound(r, run.names, run.levels); o.push(`| ${i} | ${r.piece ? `${r.stage.split(" (")[0]} · **${itemName(r.piece)}**` : "held"} | ${pc(r.p)} | ${g(r.dmg)} · ${g(d)} | ${(r.p * d / 10000).toFixed(2)} | ${potStr(potsOf(r))} | ${chainH(potsOf(r)).toFixed(2)} | ${fellStr(r, run.names)} | ${g(cycleOf(r))} | ${xpOf({ ...r, dmg: d }, run.names, run.levels)} |`); });
    const f = rows.find((r) => r.p >= K.FLOOR);
    if (f) floorRows.push({ party: run.party, r: f, belt });
    o.push("");
  }
}
// C.3 variants
o.push("## C.3 The belt and the runes", "", "At each belt's first row at the floor and its last: the other belt, one and no aura rune (two held), a Powerful Rune (the Sorceress, 150 coins), an Enchanted Rune (the Beastmaster, 150 enchanted coins; 87 held), a Sonnengott Cloak (245 coins), the rune and the cloak. Each searched again from the row's sets.", "", "| party | of the row | variant | p | damage a won fight: engine's · board's reading | coins a fight (board's) | potions a won fight | chain h a fight | falls | the rune and cloak worn by |", "|---|---|---|---|---|---|---|---|---|---|");
for (const run of runs) for (const r of run.rows.filter((x: Row) => x.of)) {
  const who = r.slots.map((s: Record<string, string>, i: number) => [s.rune, s.body_armor].filter((c) => c === "powerful_rune" || c === "sonnengott_cloak" || c === "enchanted_rune" || c === "healing_aura_rune").map((c) => `${run.names[i]}: ${itemName(c)}`).join(", ")).filter(Boolean).join("; ");
  const d = dmgRound(r, run.names, run.levels);
  o.push(`| ${LABEL[run.party]} | ${r.of} | ${r.belt}, ${r.auras} aura${r.extra ? `, ${r.extra}` : ""} | ${pc(r.p)} | ${g(r.dmg)} · ${g(d)} | ${(r.p * d / 10000).toFixed(2)} | ${potStr(potsOf(r))} | ${chainH(potsOf(r)).toFixed(2)} | ${fellStr(r, run.names)} | ${who || "—"} |`);
}
// C.4 the sets at the floor rows
o.push("", "## C.4 The sets of the first row at the floor", "", "| party | belt | row | member | set (weapon, shield, helmet, body, legs, boots, rings, amulet · artifacts · rune · belt) |", "|---|---|---|---|---|");
for (const { party, r, belt } of floorRows) { const run = runs.find((x) => x.party === party); r.slots.forEach((s, i) => o.push(`| ${LABEL[party]} | ${belt} | ${r.piece ? itemName(r.piece) : "held"} | ${run.names[i]} | ${["weapon", "shield", "helmet", "body_armor", "leg_armor", "boots", "ring1", "ring2", "amulet"].map((x) => s[x] ?? "—").join(", ")} · ${["artifact1", "artifact2", "artifact3"].map((x) => s[x] ?? "—").join(", ")} · ${s.rune ?? "—"} · ${[s.utility1, s.utility2].filter(Boolean).join(", ") || "—"} |`)); }
// C.5 the pieces' bills: every piece of the pool rows' orders, in order of first use
const order: string[] = [];
for (const run of runs) for (const r of run.rows.filter((x: Row) => !x.of && x.piece)) if (!order.includes(r.piece!)) order.push(r.piece!);
o.push("", "## C.5 The pieces: recipe, what the bank holds, the rest and who brings it, hours and gold (one copy, today's bank)", "", "| piece (lvl) | made by | from the bank | the rest: source | gold · coins | h to make | blocked by |", "|---|---|---|---|---|---|---|");
const pieceH = new Map<string, number>();
for (const code of order) {
  const b = billOf(code), h = hOf(b);
  pieceH.set(code, h);
  o.push(`| ${itemName(code)} (${item(code)!.level}) | ${crafter(code)} | ${[...b.banked].map(([c, q]) => `${g(q)} ${itemName(c)}`).join(", ") || "—"} | ${b.leaves.map((l) => `${g(l.qty)} ${itemName(l.code)}: ${l.src}`).join("; ") || "nothing"} | ${g(b.gold)} · ${g(b.coins)}${Object.keys(b.raid).length ? ` · ${Object.entries(b.raid).map(([c, q]) => `${q} ${itemName(c)}`).join(", ")}` : ""} | ${h1(h)} | ${b.leaves.filter((l) => l.locked).map((l) => `${itemName(l.code)} (${l.locked})`).join(", ") || "—"} |`);
}
const fs3 = billOf("fire_shield", 3);
o.push("", `Three Fire Shields from today's bank: ${[...fs3.banked].map(([c, q]) => `${g(q)} ${itemName(c)}`).join(", ")}${fs3.leaves.length ? `; the rest ${fs3.leaves.map((l) => `${g(l.qty)} ${itemName(l.code)} (${l.src})`).join("; ")}` : "; nothing else"} — ${h1(hOf(fs3))} h.`);
// D: the key and a window
o.push("", "## D. The way in and a window for ours (an estimate)", "");
const keys: Record<string, ReturnType<typeof keyOf>> = {};
const lastOf = (belt: string): string[] => (runs[0]?.rows.filter((r: Row) => !r.of && r.belt === belt && !r.kit.startsWith("111 ")).at(-1)?.added ?? []);
for (const [lab, added, belt] of [["held, pool", [], "pool"], ["held, brew", [], "brew"], ["+ Fire Shield, pool", ["fire_shield"], "pool"], ["+ Fire Shield, brew", ["fire_shield"], "brew"], [`the pool sequence's ${lastOf("pool").length} pieces, pool`, lastOf("pool"), "pool"], [`the brew sequence's ${lastOf("brew").length} pieces, brew`, lastOf("brew"), "brew"]] as [string, string[], "pool" | "brew"][]) keys[lab] = keyOf(added, belt);
o.push("**The key**: every entry onto the Sun's tiles passes (7, 3) → (6, 2) or (8, 3) → (9, 2), each taking one `sonnengott_key` a character (the catalog's transitions; out free by the same tiles); a lost fight wakes the three at (0, 0) and each pays a key again (the walk back: 130 s by the engine's route). The key drops from the Baby Red Dragon 1 in 40, the Red Dragon (an event's) 1 in 40, Flameche 1 in 200 (locked); none banked, none on the exchange in 26 days of reads. First alone at the Baby Red Dragon (the stage's `alone` naming the belt for it; prospecting not counted):", "", "| kit, belt | p | s a kill (winSecOf: the fight, its rest and its potions at their chain) | potions a kill | of it the potions' chain, h | a key: 40 kills, fighter h · potions' h · potions |", "|---|---|---|---|---|---|");
for (const [lab, k] of Object.entries(keys)) o.push(k ? `| ${lab} | ${pc(k.p)} | ${g(k.sec)} | ${potStr(k.pots)} | ${chainH(k.pots).toFixed(2)} | ${h1((40 * (k.sec - chainH(k.pots) * 3600)) / 3600)} · ${h1(40 * chainH(k.pots))} · ${potStr(Object.fromEntries(Object.entries(k.pots).map(([c, q]) => [c, q * 40])))} |` : `| ${lab} | 0% | — | — | — | no kill |`);
const window: Record<string, unknown>[] = [];
const POOL_SPEED_MIN = 64; // 12-14: 2,000,000 in 64 minutes by four accounts (A.1); 12-11: 99 minutes by three
o.push("", `**A window** (an estimate): the others emptied the pool in ${POOL_SPEED_MIN} minutes on 12-14 (99 on 12-11): ours fight about an hour from 21:00, at the row's cycle. Damage: the board's reading, won fights only (a lost fight's: not known). Coins ⌊damage ÷ 10,000⌋ to 25, bags ⌊damage ÷ 30,000⌋ to 3 (2,500 gold each); the leaderboard's 3, 2, 1 coins go to uaprsf, Wudagem and Fox___ (810k, 651k, 490k on 12-14): none to ours. Keys: three to enter, three a loss, one a member's fall.`, "", "| party · row | p | fights · won | damage | coins · bags | potions a window (held) | chain h | keys (their h: a key at the Fire Shield's price on the row's belt) | XP (Second/Fourth) | windows to 100 wins · to 150 coins |", "|---|---|---|---|---|---|---|---|---|---|");
for (const { party, r, belt } of floorRows) {
  const run = runs.find((x) => x.party === party)!;
  const fights = Math.floor((POOL_SPEED_MIN * 60) / cycleOf(r)), won = fights * r.p, dmg = won * dmgRound(r, run.names, run.levels);
  const coins = Math.min(25, Math.floor(dmg / 10000)), bags = Math.min(3, Math.floor(dmg / 30000));
  const pots = potsOf(r), want = Object.fromEntries(Object.entries(pots).map(([c, q]) => [c, Math.ceil(q * fights)]));
  const keysW = 3 + fights * (1 - r.p) * 3 + won * r.fell.reduce((t, f) => t + f, 0);
  const xp = run.names.map((n: string, i: number) => { const lv = run.levels[n] ?? H.characters.find((c) => c.name === n)!.level; if (lv >= 50) return ""; const avg = Math.floor(run.names.reduce((t: number, m: string) => t + (run.levels[m] ?? H.characters.find((c) => c.name === m)!.level), 0) / 3); return `${n} ${g(won * fightXp(55, dmgRound(r, run.names, run.levels), "raid_boss", avg))}`; }).filter(Boolean).join(", ");
  const kk = keys[belt === "pool" ? "+ Fire Shield, pool" : "+ Fire Shield, brew"], keyH = kk ? (40 * kk.sec) / 3600 : Infinity;
  window.push({ party, belt, piece: r.piece ?? "held", p: r.p, fights, won, dmg, coins, bags, want, chainH: chainH(pots) * fights, keys: keysW, keyH });
  o.push(`| ${LABEL[party]} · ${belt}, ${r.piece ? itemName(r.piece) : "held"} | ${pc(r.p)} | ${fights} · ${won.toFixed(1)} | ${g(dmg)} | ${coins} · ${bags} (${g(bags * 2500)} gold) | ${Object.entries(want).map(([c, q]) => `${g(q)} ${itemName(c).replace(/ Potion$/, "")} (${g(K.HELD.get(c) ?? 0)})`).join(", ")} | ${h1(chainH(pots) * fights)} | ${keysW.toFixed(1)} (${g(keysW * keyH)} h) | ${xp || "—"} | ${Math.ceil(100 / won)} · ${Math.ceil(145 / coins)} |`);
}
o.push("", "Windows to 150 coins count the king's 5 coins at its 100 wins.");
writeFileSync("docs/strategy/114/kit.md", o.join("\n") + "\n");
writeFileSync("docs/strategy/114/window.json", JSON.stringify({ keys, window, pieceH: Object.fromEntries(pieceH) }, null, 1));
console.log(o.slice(-12).join("\n"));
