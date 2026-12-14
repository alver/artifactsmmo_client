// Task 111 (D, E): what opens, in order, and the gems. For each open achievement behind A's monsters (its objectives kill one, ask
// its drop, or craft a piece a leaf of which one drops) and eat_the_forbidden_fruit: its counters today (world.json), what is left,
// and the work at C's cheapest option with the belt (kit.mts lowest: alone or a party, the lowest kit) — kills × its seconds a win
// × its members, a drop's units × the kills a unit, a craft's bill (kit.mts billOf, the belt's), the potions a win × the kills and
// their chain (xp.ts potionSec, hours). An event's monster (the efreet, the grimlet, the red dragon, the solar scorpion, the
// duskworm) by its spawns: how often the journal saw it since its first day (logs/journal/ `event` records), the hours a spawn
// lasted, the kills a spawn's hour of each fighter that passes it alone with the belt (3600 ÷ its seconds a win; the walk left
// out), so the spawns needed and the day at the journal's rate. The forward model's day where it plays one (ROAD=<road.jsonl>:
// road.mts's `done`/step records — an achievement's completion is read from the step whose `target` names it). Points an hour:
// points ÷ the fighter-hours (106 A's beside). E: the gems — banked, their income (the grimlet's 1 in 5 of 1–3; the corrupted
// ogre's and owlbear's), what closing_the_gate's 500 grimlets bring, and three uses (100 fruit; the Skull; the Crown) by what
// each adds in C's sets (cc against the belt) and in D's days.
//   ROAD=D:/Temp/ammo-111/road-f.jsonl BASE=D:/Temp/ammo-111/road-base.jsonl node --import tsx docs/strategy/111/opens.mts > docs/strategy/111/opens.md
import { readFileSync, readdirSync, existsSync } from "node:fs";
const { H, MONS, BELT, kitWorld } = await import("./fights.mts");
const { verdictOf } = await import("../../../src/plan/planner/reach");
const { simulate } = await import("../../../src/sim/combat");
const { applyGear, baseStats } = await import("../../../src/sim/stats");
const { billOf, hOf, potH, potStr, solveOf, F } = await import("./kit.mts");
const { potionSec } = await import("../../../src/plan/xp");
const { catalog, item, itemName, monster: monsterOf } = await import("../../../src/catalog");
import type { Kit } from "./kit.mts";
const now = H.now;
const DAY = 864e5;
const r1 = (x: number): string => (Number.isFinite(x) ? x.toFixed(1) : "∞");
const r2 = (x: number): string => (Number.isFinite(x) ? x.toFixed(2) : "—");
const g = (x: number): string => Math.round(x).toLocaleString("en-US");
const pc = (p: number): string => `${Math.round(p * 1000) / 10}%`;
const day = (t: number): string => (Number.isFinite(t) ? new Date(t).toISOString().slice(5, 10) : "—");
// ---- the journal's spawns
const EVENT_OF: Record<string, string> = { efreet_sultan: "portal_efreet_sultan", grimlet: "corrupted_portal", red_dragon: "small_becomes_great", solar_desert_scorpion: "sunsting_awakening", duskworm: "out_of_the_ground", corrupted_ogre: "corrupted_ogre", corrupted_owlbear: "corrupted_owlbear" };
const spawns = new Map<string, Map<string, [number, number]>>();
let first = Infinity;
for (const f of readdirSync("logs/journal").filter((f) => f.endsWith(".jsonl")).sort())
  for (const l of readFileSync(`logs/journal/${f}`, "utf8").split("\n")) {
    if (!l) continue;
    if (first === Infinity) first = Date.parse(JSON.parse(l).t);
    if (!l.includes('"k":"event"')) continue;
    const r = JSON.parse(l);
    (spawns.get(r.code) ?? spawns.set(r.code, new Map()).get(r.code)!).set(r.key, [Date.parse(r.key.split("@")[1]), Date.parse(r.until)]);
  }
const daysSeen = (now - first) / DAY;
const spawnOf = (ev: string): { n: number; perDay: number; h: number } => { const xs = [...(spawns.get(ev)?.values() ?? [])]; return { n: xs.length, perDay: xs.length / daysSeen, h: xs.length ? xs.reduce((t, [a, b]) => t + (b - a), 0) / xs.length / 3.6e6 : 1 }; };
// ---- the forward roads (optional): ROAD with F's lines, BASE the stage as it stands — road.mts's `done` record (forward.ts completed)
const doneOf = (file?: string): { at: Map<string, number>; end?: any; days: number } => {
  const at = new Map<string, number>();
  if (!file || !existsSync(file)) return { at, days: 0 };
  const rs = readFileSync(file, "utf8").trim().split("\n").map((l) => JSON.parse(l));
  const end = rs.find((r) => r.k === "done");
  for (const c of end?.completed ?? []) at.set(c.code, typeof c.at === "number" ? c.at : Date.parse(c.at));
  return { at, end, days: rs.filter((r) => r.k === "day").length };
};
const ROAD = doneOf(process.env.ROAD), BASE = doneOf(process.env.BASE);
const roadFrom = process.env.ROAD ? `${process.env.ROAD.split("/").pop()} (${ROAD.end ? `done, ${ROAD.end.start} → ${ROAD.end.points} points` : `${ROAD.days} days written, not done`})${process.env.BASE ? ` beside ${process.env.BASE.split("/").pop()} (${BASE.end ? `${BASE.end.start} → ${BASE.end.points}` : `${BASE.days} days`})` : ""}` : "";
const roadDone = ROAD.at;
// ---- a monster's work with the belt (kit.mts solveOf: the cheapest set, held first): the fighters' seconds a win and the potions'
// chain a win apart; the fighters that pass it alone (First's set and Fifth's own solve) for an event's spawn; and the crafted
// kit's alternative (today's or the fifty's set with the belt: its new pieces made once, then its own seconds and potions)
type Work = { m: string; kit?: string; who?: string; p: number; field: number; pot: number; pots: Record<string, number>; alone: { n: string; field: number }[]; alt?: { kit: string; field: number; pot: number; piecesH: number; pieces: string[] } };
const potSecOf = (pots: Record<string, number>, p: number): number => Object.entries(pots ?? {}).reduce((t, [c, q]) => t + q * potionSec(c), 0) / Math.max(p, 1e-9);
const workMemo = new Map<string, Work>();
const workOf = (m: string, belt: "belt" | "cc"): Work => {
  const key = `${m}/${belt}`;
  if (workMemo.has(key)) return workMemo.get(key)!;
  const k = solveOf(m, belt);
  let w: Work = { m, p: 0, field: Infinity, pot: 0, pots: {}, alone: [] };
  if (k.kit) {
    const alone = k.party ? [] : ["First", "Fifth"].map((n) => ({ n, r: n === "First" ? { p: k.p, sec: k.sec, pots: k.pots } : F.fights[m]?.solo[`${k.kit}/${belt}`]?.[n] })).filter((x) => x.r && x.r.p >= F.floor).map((x) => ({ n: x.n, field: Math.max(0, x.r.sec - potSecOf(x.r.pots, x.r.p)) }));
    let alt: Work["alt"];
    if (!k.party) for (const kk of ["today", "fifty"]) {
      const r = F.fights[m]?.solo[`${kk}/${belt}`]?.First;
      if (!r || r.p < F.floor) continue;
      const pieces = [...new Set<string>(r.new)], piecesH = pieces.reduce((t, c) => t + hOf(billOf(c, m, belt)), 0);
      const a = { kit: kk, field: Math.max(0, r.sec - potSecOf(r.pots, r.p)), pot: potSecOf(r.pots, r.p), piecesH, pieces };
      if (Number.isFinite(piecesH) && (!alt || piecesH < alt.piecesH)) alt = a;
    }
    w = { m, kit: k.kit, who: k.who, p: k.p, field: k.fieldSec!, pot: k.potSec!, pots: k.pots, alone, ...(alt ? { alt } : {}) };
  }
  workMemo.set(key, w);
  return w;
};
const droppers = (code: string) => [...catalog().monsters.values()].filter((m) => m.drops.some((d) => d.code === code));
type Part = { what: string; m?: string; kills: number; h: number; potH: number; pots: Record<string, number>; spawnsNeeded?: number; doneT?: number; note: string };
/** One objective's work: kills (or a drop's kills) at a monster, or a craft's bill. */
function partOf(type: string, target: string, left: number, belt: "belt" | "cc"): Part {
  if (left <= 0) return { what: `${type} ${target}: done`, kills: 0, h: 0, potH: 0, pots: {}, note: "" };
  if (type === "combat_kill" || type === "combat_drop") {
    const opts = (type === "combat_kill" ? [{ m: target, per: 1 }] : droppers(target).map((m) => { const d = m.drops.find((x) => x.code === target)!; return { m: m.code, per: d.rate / ((d.min_quantity + d.max_quantity) / 2) }; }))
      .map((x) => ({ ...x, w: workOf(x.m, belt) })).sort((a, b) => a.per * (a.w.field + a.w.pot) - b.per * (b.w.field + b.w.pot));
    const x = opts[0], kills = left * x.per, w = x.w;
    const pots = Object.fromEntries(Object.entries(w.pots).map(([c, q]) => [c, (q * kills) / Math.max(w.p, 1e-9)]));
    const potH = (kills * w.pot) / 3600;
    const alt = w.alt && Number.isFinite(w.alt.piecesH) ? w.alt.piecesH + (kills * (w.alt.field + w.alt.pot)) / 3600 : Infinity;
    const altNote = w.alt ? `; the crafted kit (${w.alt.kit}: ${w.alt.pieces.map(itemName).join(", ")}): ${r1(w.alt.piecesH)} h of pieces, then ${Math.round(w.alt.field)} s and ${r2(w.alt.pot / 3600)} h of potions a win → ${r1(alt)} h${alt < (kills * (w.field + w.pot)) / 3600 ? " (**cheaper**)" : ""}` : "";
    const ev = EVENT_OF[x.m];
    if (!w.kit) return { what: `${type} ${target} ${left}`, m: x.m, kills, h: Infinity, potH: 0, pots: {}, note: `${monsterOf(x.m)!.name}: no kit passes` };
    if (ev && w.alone.length) { // by its spawns: each fighter that passes alone, a spawn's hours at its kills an hour (the walk left out)
      const s = spawnOf(ev), perSpawn = w.alone.reduce((t, a) => t + (3600 / a.field) * s.h, 0), need = Math.ceil(kills / perSpawn);
      return { what: `${type} ${target} ${left}`, m: x.m, kills, h: need * w.alone.length * s.h, potH, pots, spawnsNeeded: need, doneT: now + (need / s.perDay) * DAY, note: `${monsterOf(x.m)!.name} ${pc(w.p)}: ${w.alone.map((a) => `${a.n} ${Math.round(3600 / a.field)}/h`).join(" + ")} × ${s.h.toFixed(2)} h a spawn = ${Math.round(perSpawn)} a spawn; ${s.n} spawns in ${daysSeen.toFixed(1)} days (${s.perDay.toFixed(2)} a day) → ${need} spawns${x.per !== 1 ? ` (${r1(x.per)} kills a unit)` : ""}${altNote}` };
    }
    return { what: `${type} ${target} ${left}`, m: x.m, kills, h: (kills * w.field) / 3600, potH, pots, note: `${monsterOf(x.m)!.name}: ${w.kit} · ${w.who} ${pc(w.p)} · ${Math.round(w.field)} fighter-s a win${ev ? " (an event's boss: its hours as if always up)" : ""}${x.per !== 1 ? ` · ${r1(x.per)} kills a unit` : ""}${altNote}` };
  }
  if (type === "crafting") {
    const b = billOf(target, "", belt), h = hOf(b);
    const blocked = b.leaves.filter((l) => l.locked || l.needs).map((l) => (l.locked ? `${itemName(l.code)} locked (${l.locked})` : `${itemName(l.code)}: ${l.needs}`));
    return { what: `craft ${target}`, kills: 0, h, potH: 0, pots: {}, note: `${item(target)!.craft!.skill} ${item(target)!.craft!.level}; ${b.leaves.map((l) => `${g(l.qty)} ${itemName(l.code)} (${l.src.split(" (")[0]}, ${r1(l.h)} h)`).join(", ") || "the bank's"}${blocked.length ? `; blocked: ${blocked.join(", ")}` : ""} (its kills at the planner's price: fighters and potions)` };
  }
  if (type === "use") {
    const b = billOf(target, "", belt, left), h = hOf(b);
    const blocked = b.leaves.filter((l) => l.locked || l.needs).map((l) => (l.locked ? `${itemName(l.code)} locked` : `${itemName(l.code)}: ${l.needs}`));
    return { what: `use ${target} ${left}`, kills: 0, h, potH: 0, pots: {}, note: `${[...b.banked].map(([c, q]) => `${g(q)} ${itemName(c)} banked`).join(", ")}${b.banked.size ? "; " : ""}the rest: ${b.leaves.map((l) => `${g(l.qty)} ${itemName(l.code)} (${l.src.split(" (")[0]}, ${r1(l.h)} h)`).join(", ") || "nothing"}${b.gold ? `, ${g(b.gold)} gold` : ""}${b.coins ? `, ${b.coins} tasks coins` : ""}${blocked.length ? `; blocked: ${blocked.join(", ")}` : ""}; eaten by 110's food path` };
  }
  return { what: `${type} ${target}`, kills: 0, h: Infinity, potH: 0, pots: {}, note: "unhandled" };
}
// ---- the achievements behind A's monsters
const behind = (a: any): boolean => a.objectives.some((o: any) => MONS.includes(o.target) || (o.type === "combat_drop" && droppers(o.target).some((m) => MONS.includes(m.code))) || (o.type === "crafting" && JSON.stringify(billOf(o.target, "", "belt").leaves).match(new RegExp(MONS.map((m) => monsterOf(m)!.name).join("|")))) || (o.type === "use" && /desert_scorpion|corrupted_fruit/.test(o.target)));
const open = H.achievements.filter((a: any) => !a.completed_at && behind(a));
type Row = { code: string; points: number; counters: string; parts: Part[]; h: number; potH: number; pots: Record<string, number>; doneT: number; road?: number };
const rowsOf = (belt: "belt" | "cc"): Row[] => open.map((a: any) => {
  const parts = a.objectives.map((o: any) => partOf(o.type, o.target, o.total - o.progress, belt));
  const pots: Record<string, number> = {};
  for (const p of parts) for (const [c, q] of Object.entries(p.pots)) pots[c] = (pots[c] ?? 0) + (q as number);
  const h = parts.reduce((t: number, p: Part) => t + p.h, 0), potH = parts.reduce((t: number, p: Part) => t + p.potH, 0);
  const ev = parts.filter((p: Part) => p.doneT).map((p: Part) => p.doneT!);
  return { code: a.code, points: a.points, counters: a.objectives.map((o: any) => `${o.type.replace("combat_", "")} ${o.target} ${o.progress}/${o.total}`).join("; "), parts, h, potH, pots, doneT: ev.length ? Math.max(...ev) : NaN, road: roadDone.get(a.code) };
});
const P106 = new Map<string, string>();
// 106 A's main table (A.2): # | code | pts | listed | asks | group | waits for | the fight | source | h planner | h counted | pts/h | …
for (const l of readFileSync("docs/strategy/106/points.md", "utf8").split("\n")) { const m = l.match(/^\| (\d+) \| (\w+) \| (\d+) \|/), cols = l.split("|").map((x) => x.trim()); if (m && cols.length >= 15 && !P106.has(m[2])) P106.set(m[2], `${cols[12] || "—"} (${cols[11].split(":")[0]} h)`); }
const tot = (r: Row): number => r.h + r.potH;
const rows = rowsOf("belt").sort((a, b) => (Number.isFinite(tot(b)) ? b.points / Math.max(tot(b), 0.1) : -1) - (Number.isFinite(tot(a)) ? a.points / Math.max(tot(a), 0.1) : -1));
const rowsCC = new Map(rowsOf("cc").map((r) => [r.code, r]));
const o: string[] = [];
o.push("# 111 D — what opens, in order; E — the gems", "");
o.push(`Written by \`docs/strategy/111/opens.mts\` from the live World of ${new Date(now).toISOString()} (\`world.json\`), C's solves with the belt (\`fights.json\`, \`kit.mts\`: ${BELT.map(itemName).join(", ")}), the journal's spawns since ${new Date(first).toISOString().slice(0, 10)} (${daysSeen.toFixed(1)} days)${roadFrom ? ` and the forward roads, 21 days from the copy: with F's lines ${roadFrom}` : ""}. The method in the script's header; **fighter-h**: the fighters' hours (an event's: the spawns' hours of each fighter in it); **done**: an event's by the journal's rate of spawns, the rest by the road where it plays them.`, "");
o.push("## D.1 The achievements behind A's monsters, by points an hour", "", "| # | achievement (points) | counters today | the work with the belt | fighter-h | potions (their chain, h: the field and the brew) | done: spawns · road | pts/h (fighter-h + chain h) | 106 A: pts/h (h counted) | with the Skull and Crown: fighter-h + chain h · done |", "|---|---|---|---|---|---|---|---|---|---|");
rows.forEach((r, i) => {
  const c = rowsCC.get(r.code)!;
  o.push(`| ${i + 1} | ${r.code} (${r.points}) | ${r.counters} | ${r.parts.filter((p) => p.note).map((p) => `${p.what}: ${p.note}`).join("<br>")} | ${r1(r.h)} | ${potStr(Object.fromEntries(Object.entries(r.pots).map(([c, q]) => [c, Math.round(q)])))} (${r1(r.potH)}) | ${day(r.doneT)} · ${r.road ? day(r.road) : "—"}${BASE.at.has(r.code) ? ` (base ${day(BASE.at.get(r.code)!)})` : ""} | ${Number.isFinite(tot(r)) && tot(r) > 0 ? r2(r.points / tot(r)) : "—"} | ${P106.get(r.code) ?? "—"} | ${r1(c.h)} + ${r1(c.potH)} · ${day(c.doneT)} |`);
});
// D.2 the efreet first
const effC = billOf("hell_reaper", "", "belt"), bow = billOf("bow_from_hell", "", "belt");
const cloth = [...catalog().items.values()].filter((it) => it.craft?.items?.some((x) => x.code === "efreet_cloth"));
const kitsBelt = MONS.map((m) => solveOf(m, "belt")) as Kit[];
o.push("", "## D.2 The efreet first", "");
const ew = workOf("efreet_sultan", "belt"), gw = workOf("grimlet", "belt"), es = spawnOf("portal_efreet_sultan"), gs = spawnOf("corrupted_portal");
o.push(`- **The fight**: the efreet ${ew.kit ? `${ew.kit} · ${ew.who} ${pc(ew.p)}, ${Math.round(ew.field)} fighter-s and ${r2(ew.pot / 3600)} h of potions a win (${potStr(ew.pots)})` : "no kit passes"}; the grimlet ${gw.kit ? `${gw.kit} · ${gw.who} ${pc(gw.p)}, ${Math.round(gw.field)} fighter-s and ${r2(gw.pot / 3600)} h of potions a win (${potStr(gw.pots)})` : "no kit passes"}. Fighters alone at the efreet: ${ew.alone.map((a) => `${a.n} ${Math.round(3600 / a.field)} kills an hour`).join(", ") || "none"}; at the grimlet: ${gw.alone.map((a) => `${a.n} ${Math.round(3600 / a.field)}`).join(", ") || "none"} (the fight and the rest; the walk to the portal left out).${ew.alt ? ` The crafted kit at the efreet: ${ew.alt.kit}, ${r1(ew.alt.piecesH)} h of pieces.` : " No crafted kit at the efreet is makeable (C.3: the Bow from Hell's Fire Dust, the fifty's Medic Armor)."}`);
o.push(`- **Its spawns**: portal_efreet_sultan ${es.n} in ${daysSeen.toFixed(1)} days (${es.perDay.toFixed(2)} a day, ${es.h.toFixed(2)} h each); corrupted_portal ${gs.n} (${gs.perDay.toFixed(2)} a day, ${gs.h.toFixed(2)} h). The board (A): the efreet's known rows' best 103 kills a spawn-hour (Fox___/Fox_2), median 29.`);
o.push(`- **welcome_to_hell 3 — the Hell Reaper**: ${effC.leaves.map((l) => `${g(l.qty)} ${itemName(l.code)}: ${l.src} (${r1(l.h)} h)`).join("; ")}; from the bank ${[...effC.banked].map(([c, q]) => `${g(q)} ${itemName(c)}`).join(", ") || "nothing"}. The Book from Hell is the Archaeologist's for 24 Pages from Hell (the efreet 1 in 50, the grimlet 1 in 40) — and closing_the_gate's reward.`);
const gate = rows.find((r) => r.code === "closing_the_gate");
if (gate) o.push(`- **closing_the_gate 4 — its four counters**: ${gate.counters}; ${gate.parts.filter((p) => p.note).map((p) => `${p.what}: ${p.note}`).join("; ")}.`);
o.push(`- **What the cloth opens after it**: ${cloth.map((it) => { const inSets = kitsBelt.filter((k) => k.set.includes(it.code)).map((k) => monsterOf(k.m)!.name); return `${it.name} (${it.craft!.skill} ${it.craft!.level}, ${it.craft!.items!.find((x) => x.code === "efreet_cloth")!.quantity} cloth${inSets.length ? `; in the belt's set of ${inSets.join(", ")}` : ""})`; }).join(", ")}. The Bow from Hell's other leaves: ${bow.leaves.filter((l) => l.code !== "efreet_cloth").map((l) => `${g(l.qty)} ${itemName(l.code)}: ${l.src.split(" or ")[0]}`).join("; ")}.`);
// D.3 the forward roads: the points by day, and the hours at A's monsters and on the belt's potions
const roadRows = (file?: string): any[] => (file && existsSync(file) ? readFileSync(file, "utf8").trim().split("\n").map((l) => JSON.parse(l)) : []);
const RF = roadRows(process.env.ROAD), RB = roadRows(process.env.BASE);
if (RF.length) {
  const pts = (rs: any[]) => new Map(rs.filter((r) => r.k === "day").map((r) => [r.day.slice(5), r.points]));
  const pf = pts(RF), pb = pts(RB);
  o.push("", "## D.3 The forward roads (110's model, 21 days from the copy)", "", `With F's lines (\`road.mts\` LIST: ${JSON.stringify(JSON.parse(readFileSync(process.env.LIST ?? "D:/Temp/ammo-111/list-f2.json", "utf8")))}) beside the stage as it stands. The model has no market and no live events: a spawn is a calendar (\`events.ts sharesOf\`: a member's share is the seconds its take pays at a spawn over the mean gap between spawns). A road that also listed a_peaceful_island, draconic_harvest, corruption_eradicator, magic_power, heartbound and carnivore with \`alone\` for all of A's monsters (and the minor and enhanced health potions in \`potions\`) ended at 115 points, as the base: none of their kills in 21 days, 513 grimlets and 89 efreets.`, "");
  o.push(`| day | ${[...pf.keys()].join(" | ")} |`, `|---|${[...pf.keys()].map(() => "---").join("|")}|`, `| points, F's lines | ${[...pf.values()].join(" | ")} |`, `| points, base | ${[...pf.keys()].map((d) => pb.get(d) ?? "—").join(" | ")} |`);
  const by = (rs: any[]) => { const m = new Map<string, { h: number; units: number }>(); for (const r of rs) if (r.k === "step") { const k = r.monster && (MONS.includes(r.monster) || r.monster === "corrupted_ogre") ? `kill ${r.monster}` : r.kind === "craft" && item(r.code)?.type === "utility" ? `brew ${r.code}` : ""; if (!k) continue; const x = m.get(k) ?? { h: 0, units: 0 }; x.h += r.hours ?? 0; x.units += r.units ?? 0; m.set(k, x); } return m; };
  const bf = by(RF), bb = by(RB), keys = [...new Set([...bf.keys(), ...bb.keys()])].sort();
  o.push("", "| work | F's lines: hours · units | base: hours · units |", "|---|---|---|");
  for (const k of keys) { const f = bf.get(k), b = bb.get(k); o.push(`| ${k} | ${f ? `${r1(f.h)} · ${Math.round(f.units)}` : "—"} | ${b ? `${r1(b.h)} · ${Math.round(b.units)}` : "—"} |`); }
  const done = (rs: any[]) => rs.find((r) => r.k === "done")?.completed ?? [];
  o.push("", `Completed in the road with F's lines: ${done(RF).map((c: any) => `${c.code} ${day(c.at)}`).join(", ") || "—"}; in the base road: ${done(RB).map((c: any) => `${c.code} ${day(c.at)}`).join(", ") || "—"}.`);
}
// E: the gems
const gem = H.bank.filter((b) => b.code === "corrupted_gem").reduce((t, b) => t + b.quantity, 0);
const gemPer = (m: string): number => { const d = monsterOf(m)!.drops.find((x) => x.code === "corrupted_gem")!; return (d.min_quantity + d.max_quantity) / 2 / d.rate; };
const gPerSpawn = gw.alone.reduce((t, a) => t + (3600 / a.field) * gs.h, 0);
const ogre = spawnOf("corrupted_ogre"), owl = spawnOf("corrupted_owlbear");
const fruitMk = (() => { const ls = readdirSync("logs/market").filter((f) => f.endsWith(".jsonl")).sort(); let ask: number | null = null, bid: number | null = null, seen = 0; for (const f of ls) for (const l of readFileSync(`logs/market/${f}`, "utf8").split("\n")) { if (!l.includes("corrupted_fruit")) continue; const c = JSON.parse(l).c?.corrupted_fruit; if (!c) continue; seen++; if (c[0] != null) ask = c[0]; if (c[4] != null) bid = c[4]; } return { seen, ask, bid }; })();
o.push("", "## E — the gems", "");
o.push(`- **Banked**: ${gem}. corruption_eradicator counts drops (51/800), so spending them moves nothing there.`);
o.push(`- **Income**: the grimlet ${r2(gemPer("grimlet"))} a kill (1 in 5, 1–3); a corrupted_portal spawn with ${gw.alone.map((a) => a.n).join(" and ") || "nobody"} ≈ ${Math.round(gPerSpawn)} kills ≈ ${Math.round(gPerSpawn * gemPer("grimlet"))} gems, ${gs.perDay.toFixed(2)} spawns a day → ≈ ${Math.round(gPerSpawn * gemPer("grimlet") * gs.perDay * 7)} a week; the corrupted ogre ${r2(gemPer("corrupted_ogre"))} a kill (${ogre.perDay.toFixed(2)} spawns a day), the owlbear ${r2(gemPer("corrupted_owlbear"))} (${owl.perDay.toFixed(2)}). closing_the_gate's 500 grimlets bring ≈ ${Math.round(500 * gemPer("grimlet"))} gems.`);
o.push(`- **The fruit on the market** (logs/market/): ${fruitMk.seen} reads hold the code; ${fruitMk.ask == null ? "never on sale" : `last ask ${fruitMk.ask}`}${fruitMk.bid != null ? `, a buy order at ${fruitMk.bid}` : ""}. The Cultist Wizard (2, 13) sells it for one gem.`);
// the Skull in place of the set's weakest artifact, the Crown in place of its helmet, both (each the best swap): the belt's held sets
const W = kitWorld(undefined, "cc"), First = W.characters.find((c) => c.name === "First")!;
const evalSet = (m: string, codes: string[]): { p: number; field: number; pot: number } | undefined => {
  const v = verdictOf(First, W, m, codes);
  if (!v || v.p < F.floor) return undefined;
  const used = simulate(applyGear(baseStats(First), codes), monsterOf(m)!).used, pot = potSecOf(used, v.p);
  return { p: v.p, field: Math.max(0, v.sec - pot), pot };
};
const bestSwap = (m: string, set: string[], type: string, code: string): { p: number; field: number; pot: number } | undefined => {
  let best: { p: number; field: number; pot: number } | undefined;
  for (const [i, c] of set.entries()) { if (item(c)?.type !== type) continue; const e = evalSet(m, set.map((x, j) => (j === i ? code : x))); if (e && (!best || e.field + e.pot < best.field + best.pot)) best = e; }
  if (type === "helmet" && !set.some((c) => item(c)?.type === "helmet")) best = evalSet(m, [...set, code]);
  return best;
};
const cell = (e?: { p: number; field: number; pot: number }): string => (e ? `${pc(e.p)} · ${Math.round(e.field)} s + ${r2(e.pot / 3600)} h` : "under the floor");
o.push("", "### The Skull and the Crown in C's sets", "", "First alone in the belt's held set (C.2), the Skull in place of its weakest artifact, the Crown in place of its helmet, then both swapped: p · fighter-s a win + the potions' chain a win.", "", "| monster | the belt's set | + the Skull | + the Crown | + both |", "|---|---|---|---|---|");
const swaps = new Map<string, { b: any; s: any; c: any; sc: any }>();
for (const m of MONS) {
  const k = solveOf(m, "belt");
  if (!k.kit || k.party) continue;
  const b = evalSet(m, k.set), sk = bestSwap(m, k.set, "artifact", "corrupted_skull"), cr = bestSwap(m, k.set, "helmet", "corrupted_crown");
  const withSkull = sk ? (() => { let best: string[] = k.set; let bs = Infinity; for (const [i, c] of k.set.entries()) if (item(c)?.type === "artifact") { const t = k.set.map((x, j) => (j === i ? "corrupted_skull" : x)), e = evalSet(m, t); if (e && e.field + e.pot < bs) { bs = e.field + e.pot; best = t; } } return best; })() : k.set;
  const both = bestSwap(m, withSkull, "helmet", "corrupted_crown");
  swaps.set(m, { b, s: sk, c: cr, sc: both });
  o.push(`| ${monsterOf(m)!.name} | ${cell(b)} | ${cell(sk)} | ${cell(cr)} | ${cell(both)} |`);
}
// D's days at the efreet and the grimlet (closing_the_gate) with each: the kills an hour of First's field seconds
const gateDays = (sw: (x: { b: any; s: any; c: any; sc: any }) => any): string => {
  const parts = [["efreet_sultan", "portal_efreet_sultan"], ["grimlet", "corrupted_portal"]].map(([m, ev]) => {
    const w = workOf(m, "belt"), x = swaps.get(m)!, e = sw(x) ?? x.b, sp = spawnOf(ev), left = 500;
    const per = w.alone.reduce((t, a) => t + (3600 / (a.n === "First" ? e.field : a.field)) * sp.h, 0), need = Math.ceil(left / per);
    return { m, need, t: now + (need / sp.perDay) * DAY, potH: (left * e.pot) / 3600 };
  });
  return parts.map((q) => `${monsterOf(q.m)!.name} ${q.need} spawns, ${day(q.t)}, ${r1(q.potH)} h of potions`).join("; ");
};
o.push("", "| use | gems | what it brings | closing_the_gate's 500 + 500 (First's swap; Fifth as solved) |", "|---|---|---|---|");
o.push(`| — (the belt) | — | — | ${gateDays((x) => x.b)} |`);
o.push(`| 100 Corrupted Fruit | 100 (the achievement gives 50 back: 50 net) | eat_the_forbidden_fruit 3 points, 5,000 gold, 50 gems; a fruit heals 800 (a food) | — |`);
o.push(`| a Corrupted Skull | 75 | +8% critical strike (an artifact) | ${gateDays((x) => x.s)} |`);
o.push(`| a Corrupted Crown | 220 | +350 HP, +26 damage, res 5 (a helmet) | ${gateDays((x) => x.c)} |`);
o.push(`| both | 295 | — | ${gateDays((x) => x.sc)} |`);
// F: the stage's lines the chat would write (not written here) — the gate and its Hell Reaper, the fruit; `alone` from C's held sets
const aloneF: Record<string, string[]> = { sea_marauder: ["greater_health_potion"] };
for (const m of ["efreet_sultan", "grimlet"]) { const s = new Set<string>(); for (const n of ["First", "Fifth"]) { const r = F.fights[m].solo["held/belt"][n]; if (r && r.p >= F.floor) for (const c of Object.keys(r.pots)) s.add(c); } aloneF[m] = [...s].sort(); }
const lines = { achievements: ["closing_the_gate", "welcome_to_hell", "eat_the_forbidden_fruit"], alone: aloneF, potions: "as it stands (the minor and enhanced health potions are off it: a fight alone may drink them)", pieces: ["corrupted_skull", "corrupted_crown"], buy: "none" };
o.push("", "## F — the stage's lines the chat would write (not written here)", "", "Stage 5's lists plus these; `pieces` only on Alex's word on the gems (E).", "", "```json", JSON.stringify(lines, null, 1).replace(/\n\s*/g, " "), "```");
console.log(o.join("\n"));
