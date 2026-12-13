// Task 107 (A): a worker alone, counted — Second, Fourth and Third at each level from their own to 49 (reach.ts chAt), alone at the
// floor: pick.ts pickMonster's XP pick (the planner's own) in (held) what the bank holds and (kit) the bank plus one copy of each
// of stage 5's pieces a holder makes in under an hour (gear.ts makeHours under 1 h; rings two), each two ways: fed (the bank's food
// as it is) and unfed (the fighters' foods out of the bank: B's rule — the cooked stock above the fighters' day, which is none
// while the kitchen cooks less than that day). The XP a kill and the seconds a win from the pick, p from fightRec, the food an hour
// fed (consumables.ts burnOf's HP a second of fighting, in Cooked Salmon at 400 HP), the hours to 45 and to 50 (atlas xpNeeded,
// the XP in hand counted). Then the bosses: the priestess, Rosenblood and the lich by First with one worker and by the workers
// alone — partyPlan "held" (the bank's potions in its pools), partyCycle's seconds a win, each member's XP a win at the party's
// average (xp.ts fightXp with its set's wisdom), the drops an hour (one roll a member a win), the potions a win, the food an hour
// (the HP the members lose a win). Writes markdown to stdout. Makes no request.
//   node --import tsx docs/strategy/107/solo.mts [--world <world.json>]
import { readFileSync } from "node:fs";
(globalThis as { localStorage?: unknown }).localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 };
(globalThis as { fetch: unknown }).fetch = () => Promise.reject(new Error("no request"));
const { setDataReader } = await import("../../../src/catalog/load");
const { loadCatalog, item, monster: monsterOf } = await import("../../../src/catalog");
const { loadAtlas, atlas } = await import("../../../src/catalog/atlas");
const { DEFAULTS } = await import("../../../src/plan/planner/config");
const { chAt, fightRec } = await import("../../../src/plan/planner/reach");
const { pickMonster } = await import("../../../src/plan/planner/pick");
const { burnOf, fedNeed } = await import("../../../src/plan/planner/consumables");
const { makeHours } = await import("../../../src/plan/planner/gear");
const { crafterOf } = await import("../../../src/plan/planner/roles");
const { partyPlan, partyCycle } = await import("../../../src/plan/planner/party");
const { fightXp, wisdomOf } = await import("../../../src/plan/xp");
import type { World } from "../../../src/plan/planner/types";
import type { Character } from "../../../src/types/api";
setDataReader(async (n) => JSON.parse(readFileSync(`public/data/${n}.json`, "utf8")));
await loadCatalog(); await loadAtlas();
const arg = (k: string): string | undefined => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const raw = (JSON.parse(readFileSync(arg("--world") ?? "D:/Temp/ammo-107/world-live.json", "utf8")) as { world: World }).world;
const world: World = { ...raw, current: {}, config: { ...DEFAULTS, ...raw.config, on: { ...DEFAULTS.on, ...raw.config.on } } as World["config"] };
const need = atlas()!.xpNeeded as number[], SALMON_HP = 400;
const fmt = (x: number, d = 0): string => (!Number.isFinite(x) ? "∞" : x.toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d }));
const say = (s = ""): void => console.log(s);
const ch0 = (n: string): Character => world.characters.find((c) => c.name === n)!;
const t0 = Date.now();

// the kit: one copy of each listed piece a holder makes in under an hour (its bill, its crafts, the holder's levels)
const listed = world.stages!.find((s) => s.name.startsWith("5"))!.pieces ?? [];
const kit: string[] = [];
for (const c of listed) {
  const r = item(c)?.craft, h = r && world.characters.find((x) => x.name === crafterOf(r.skill as never, world));
  if (h && makeHours(new Map([[c, 1]]), h, world).G < 1) kit.push(c);
}
const kitBank = world.bank.map((b) => ({ ...b }));
for (const c of kit) { const q = item(c)!.type === "ring" ? 2 : 1, b = kitBank.find((x) => x.code === c); if (b) b.quantity += q; else kitBank.push({ code: c, quantity: q }); }
const fed = fedNeed(world)!, eat = new Set(fed.eat.map((f) => f.code));
const unfed = (w: World): World => ({ ...w, bank: w.bank.filter((b) => !eat.has(b.code)) });
const BANKS: [string, World][] = [["held", world], ["kit", { ...world, bank: kitBank }]];

type Row = { L: number; monster: string; p: number; xp: number; sec: number; food: number };
function lone(w0: World, name: string, L: number, feed: boolean): Row | undefined {
  const c = L === ch0(name).level ? ch0(name) : chAt(ch0(name), L);
  const w1: World = { ...w0, characters: w0.characters.map((x) => (x.name === name ? c : x)) }, w = feed ? w1 : unfed(w1);
  const pk = pickMonster(c, w, new Set());
  const r = pk && fightRec(c, w, pk.monster);
  if (!pk || !r) return undefined;
  const food = feed ? (burnOf(w, c, r.forecast, r.p, pk.monster, r.codes).rate * 3600) / SALMON_HP : 0;
  return { L, monster: pk.monster, p: r.p, xp: pk.xp, sec: pk.sec, food };
}
const WORKERS = ["Second", "Fourth", "Third"];
const sum: Record<string, string[]> = {};
say("# 107 A — a worker alone, and the bosses with a worker");
say();
say(`Written by \`docs/strategy/107/solo.mts\` from the World of the copy taken ${new Date(world.now).toISOString().slice(0, 16)}Z (106b's \`mkworld.mts\`). The floor ${world.config.risk.minWin}. The kit: ${kit.length ? kit.join(", ") : "nothing"} (stage 5's pieces a holder makes in under an hour, \`gear.ts makeHours\`), a copy each (rings two). Unfed: the fighters' foods out of the bank — B's rule while the cooked stock (${fmt(fed.cooked / 1000)}k HP) is under the fighters' day (${fmt(fed.day / 1000)}k HP, \`consumables.ts fedNeed\`); fed: the bank as it is. Food in Cooked Salmon (${SALMON_HP} HP); the kitchen: Third cooks 2,744 a day of 2,361 caught (${fmt((2744 * SALMON_HP) / 1000)}k HP a day).`);
for (const name of WORKERS) {
  const c = ch0(name);
  say();
  say(`## ${name} ${c.level} (${fmt(c.xp)} of ${fmt(need[c.level])})`);
  say();
  say("| bank | food | level: the pick, p, XP a kill, s a win | XP an hour (at its level · at 45) | salmon an hour | h to 45 | h to 50 |");
  say("|---|---|---|---|---|---|---|");
  for (const [bn, bw] of BANKS) for (const feed of [false, true]) {
    let h45 = 0, h50 = 0;
    const rows: Row[] = [];
    for (let L = c.level; L < 50; L++) {
      const r = lone(bw, name, L, feed);
      if (!r) { h50 = Infinity; if (L < 45) h45 = Infinity; break; }
      rows.push(r);
      const h = (need[L] - (L === c.level ? c.xp : 0)) / ((r.xp / r.sec) * 3600);
      h50 += h; if (L < 45) h45 += h;
    }
    const at = (L: number) => rows.find((r) => r.L === L);
    const show = [...new Set(rows.map((r) => r.monster))].map((m) => { const r = rows.find((x) => x.monster === m)!; return `${r.L}: ${monsterOf(m)?.name} ${Math.round(r.p * 100)}% ${fmt(r.xp)} ${fmt(r.sec)} s`; }).join("; ");
    const xph = (r?: Row) => (r ? fmt((r.xp / r.sec) * 3600) : "—");
    say(`| ${bn} | ${feed ? "fed" : "unfed"} | ${show} | ${xph(at(c.level))} · ${xph(at(45))} | ${feed ? fmt(at(c.level)?.food ?? 0, 1) : "0 (rests)"} | ${fmt(h45, 1)} | ${fmt(h50, 1)} |`);
    (sum[name] ??= []).push(`${bn} ${feed ? "fed" : "unfed"} ${fmt(h45, 1)} / ${fmt(h50, 1)} h`);
  }
}
const PARTY_H: Record<string, string> = { Second: "18.4 / 42.9 h with both 50s; 42.9 / 47.2 h of First's with Fourth (the priestess, then Rosenblood)", Fourth: "22.0 / 44.2 h with both 50s; 42.9 / 47.2 h of First's with Second", Third: "31.0 / 53.1 h with both 50s; 47.9 / 55.1 h of First's with Fourth" };
say();
say("## Alone against the party (h to 45 / to 50)");
say();
say("| worker | alone (this count) | in the party (106b's `road.md`) |");
say("|---|---|---|");
for (const n of WORKERS) say(`| ${n} | ${sum[n].join("; ")} | ${PARTY_H[n]} |`);

// the bosses by First with one worker, and by the workers with no 50
const BOSSES = ["goblin_priestess", "rosenblood", "lich"], PARTIES = [["First", "Second"], ["First", "Fourth"], ["First", "Third"], ["Second", "Fourth"], ["Second", "Fourth", "Third"]];
say();
say("## The bosses: First with one worker, the workers with no 50 (in what the bank holds, its potions in the pools)");
say();
say("| boss | party | p · s a win | XP a win · an hour (each member) | drops an hour | potions a win | salmon an hour |");
say("|---|---|---|---|---|---|---|");
for (const boss of BOSSES) for (const names of PARTIES) {
  const m = monsterOf(boss)!, p = partyPlan(world, names, boss, {}, "held");
  if (!p) { say(`| ${m.name} | ${names.join(" + ")} | none | | | | |`); continue; }
  const cyc = partyCycle(world, p), avg = Math.floor(names.reduce((s, n) => s + ch0(n).level, 0) / names.length);
  const xp = p.members.map((x) => (ch0(x.name).level >= 50 ? 0 : fightXp(m.level, m.hp, m.type, avg, wisdomOf(x.codes))));
  const drops = m.drops.filter((d) => d.rate <= 100).map((d) => `${fmt(((names.length / d.rate) * 3600) / cyc, 2)} ${item(d.code)?.name}`).join(", ");
  const pots = p.members.flatMap((x) => Object.entries(x.use).filter(([, u]) => u >= 0.05).map(([c, u]) => `${x.name} ${u.toFixed(1)} ${item(c)?.name}`)).join(", ") || "none";
  const food = (p.members.reduce((t, x) => t + x.lost, 0) * 3600) / cyc / SALMON_HP;
  say(`| ${m.name} | ${names.join(" + ")} (avg ${avg}) | ${Math.round(p.p * 100)}%${p.admitted ? "" : " (under the floor)"} · ${fmt(cyc)} s | ${p.members.map((x, i) => `${x.name} ${fmt(xp[i])} · ${fmt((xp[i] * 3600) / cyc)}`).join(", ")} | ${drops || "—"} | ${pots} | ${fmt(food, 1)} |`);
}
say();
say(`(${Math.round((Date.now() - t0) / 1000)} s)`);
