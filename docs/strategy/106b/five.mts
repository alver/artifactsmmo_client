// Task 106b (C): what three, four and five 50s open — a worker at 45 and at 50 alone against the fights the 50s take now, in the
// best kit the bank and the crafts give it (the copy's bank with three more copies of every piece of stage 5's `pieces` the crafts
// make at their levels — six of a ring —, reach.ts chAt for the level), against the 50s as they hold today.
// The solo rows: reach.ts admitted (a spawn's monster as an event's trip: `trip`, the stage's `alone` potions), fightRec's p, the
// seconds a win (reach.ts winSecOf), the XP a win at 45 (xp.ts fightXp with the set's wisdom; a 50 gains none).
// The Sea Marauder's spawn: events.ts eventMembers on a spawn made now (spawnOf) with the 50s and one, two or three workers
// (made fighters for it, the others off): each member's kills — the lesser of the spawn's time and what its stacks of the stage's
// `alone` potions pay —, and the spawns to secure_the_island's kills left at the spawn's mean gap (events.ts gapSec).
// The trainings' kills: the forward model's road (--base: forward.mts on the stage as it stands, 14 days) — the 50s' hours of rule
// train-kill and train-ahead by monster and by the training its why names, and how many fighters share them where the workers
// at 45 or 50 are admitted. Writes markdown to stdout. Makes no request.
//   node --import tsx docs/strategy/106b/five.mts [--world <file>] [--base <road.jsonl>] [--left 32]
import { existsSync, readFileSync } from "node:fs";
(globalThis as { localStorage?: unknown }).localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 };
(globalThis as { fetch: unknown }).fetch = () => Promise.reject(new Error("no request"));
const { setDataReader } = await import("../../../src/catalog/load");
const { loadCatalog, catalog, item, monster: monsterOf } = await import("../../../src/catalog");
const { loadAtlas } = await import("../../../src/catalog/atlas");
const { DEFAULTS } = await import("../../../src/plan/planner/config");
const { admitted, fightRec, winSecOf, chAt } = await import("../../../src/plan/planner/reach");
const { eventMembers, eventOf, spawnOf, gapSec } = await import("../../../src/plan/planner/events");
const { fightXp, wisdomOf } = await import("../../../src/plan/xp");
import type { World } from "../../../src/plan/planner/types";
import type { Character } from "../../../src/types/api";
setDataReader(async (n) => JSON.parse(readFileSync(`public/data/${n}.json`, "utf8")));
await loadCatalog(); await loadAtlas();
const arg = (k: string): string | undefined => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const raw = (JSON.parse(readFileSync(arg("--world") ?? "D:/Temp/ammo-106b/world-live.json", "utf8")) as { world: World }).world;
const world: World = { ...raw, current: {}, config: { ...DEFAULTS, ...raw.config, on: { ...DEFAULTS.on, ...raw.config.on } } as World["config"] };
const fmt = (x: number, d = 0): string => (!Number.isFinite(x) ? "∞" : x.toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d }));
const say = (s = ""): void => console.log(s);
const WORKERS = ["Second", "Third", "Fourth"], FIFTIES = ["First", "Fifth"], LEVELS = [45, 50];
const top = (lane: string): number => Math.max(...world.characters.map((c) => (c as unknown as Record<string, number>)[`${lane}_level`] ?? 0));
const CRAFTS: Record<string, number> = { weaponcrafting: top("weaponcrafting"), gearcrafting: top("gearcrafting"), jewelrycrafting: top("jewelrycrafting") };
// the kit the crafts give: three copies of each listed piece they make now (rings six), banked
const listed = world.stages!.find((s) => s.name.startsWith("5"))!.pieces ?? [];
const kit = listed.filter((c) => { const r = item(c)?.craft; return r && (CRAFTS[r.skill] ?? 0) >= r.level; });
const kitBank = [...world.bank.map((b) => ({ ...b }))];
for (const c of kit) { const q = item(c)!.type === "ring" ? 6 : 3; const b = kitBank.find((x) => x.code === c); if (b) b.quantity += q; else kitBank.push({ code: c, quantity: q }); }
/** The World with the workers at `levels`, the kit banked; `fighters`: those workers made fighters (an event's members — the others
 *  stay workers, so no member, and on: with nobody brewing the raid's window keeps every Greater Health). A fighter below 50 would
 *  put stage 4 in force (its fighters' level), so only a worker at 50 is made one. */
const atLevels = (levels: Record<string, number>, fighters = false): World => ({
  ...world, bank: kitBank,
  characters: world.characters.map((c) => (levels[c.name] != null ? chAt(c, levels[c.name]) : c)),
  config: { ...world.config, roles: { ...world.config.roles, ...(fighters ? Object.fromEntries(Object.keys(levels).map((n) => [n, { ...world.config.roles[n], role: "fighter" as const }])) : {}) } },
});
const EVENT = new Map([...catalog().events.values()].filter((e) => e.content?.type === "monster").map((e) => [e.content!.code, e.code]));
const MONSTERS = (arg("--monsters") ?? "sea_marauder,cultist_emperor,cultist_alchemist,goblin_wolfrider,bat,bandit_lizard,hellhound,orc,imp,vampire,owlbear,sand_snake,dusk_beetle,desert_scorpion,sandwarden,efreet_sultan,grimlet").split(",");
const t0 = Date.now();
type Cell = { ok: boolean; p: number; sec: number; xp: number };
function cell(w: World, name: string, m: string): Cell {
  const ch = w.characters.find((c) => c.name === name)! as Character, mo = monsterOf(m)!;
  const ok = admitted(ch, w, m, EVENT.has(m)), r = fightRec(ch, w, m);
  if (!r || !r.p) return { ok, p: 0, sec: Infinity, xp: 0 };
  // a spawn's monster: a loss ends the trip (events.ts), so no way back is priced
  return { ok, p: r.p, sec: EVENT.has(m) ? winSecOf(r, w, name, m, undefined, undefined, 0) : winSecOf(r, w, name, m), xp: ch.level >= 50 ? 0 : fightXp(mo.level, mo.hp, mo.type, ch.level, wisdomOf(r.codes)) };
}
const show = (c: Cell, xp = false): string => `${Math.round(c.p * 100)}%${c.ok ? " ✓" : ""}${c.p > 0 ? ` ${fmt(c.sec)} s` : ""}${xp && c.xp ? ` · ${fmt((c.xp * 3600) / c.sec)} XP/h` : ""}`;

say("# 106b C — what three, four and five 50s open");
say("");
say(`Written by \`docs/strategy/106b/five.mts\` from the World of the copy taken ${new Date(world.now).toISOString().slice(0, 16)}Z (\`mkworld.mts\`). The workers at 45 and at 50 (\`reach.ts chAt\`) in the bank's pieces and three more copies of each of stage 5's \`pieces\` the crafts make at ${Object.entries(CRAFTS).map(([k, v]) => `${k} ${v}`).join(", ")} (rings six: ${kit.join(", ")}); the 50s in what they hold. A cell: p (✓: \`reach.ts admitted\` — an event's monster as a trip, \`trip\`), the seconds a win at the planner's price (\`winSecOf\`: the fight, the healing and the potions at their chain — the Sea Marauder's ≈8.7 Greater Health a win at 442 s each; a spawn's monster with no way back: a loss ends the trip), below 50 the XP an hour alone. "held": the worker at its level in what the bank holds (no kit). Floor ${Math.round(((world.config.risk as { minWin?: number })?.minWin ?? 0.75) * 100)}%.`);
say("");
const lvOf = (n: string): number => world.characters.find((c) => c.name === n)!.level;
say(`| monster | First 50 | Fifth 50 | ${WORKERS.map((n) => `${n} ${lvOf(n)} held`).join(" | ")} | ${WORKERS.flatMap((n) => LEVELS.map((L) => `${n} ${L}`)).join(" | ")} |`);
say(`|---|---|---|${WORKERS.map(() => "---").join("|")}|${WORKERS.flatMap(() => LEVELS.map(() => "---")).join("|")}|`);
const admittedAt = new Map<string, string[]>(); // monster → the workers@level admitted
for (const m of MONSTERS) {
  if (!monsterOf(m)) continue;
  const cells = [show(cell(world, "First", m)), show(cell(world, "Fifth", m)), ...WORKERS.map((n) => show(cell(world, n, m), true))];
  for (const n of WORKERS) for (const L of LEVELS) {
    const c = cell(atLevels({ [n]: L }), n, m);
    cells.push(show(c, L < 50));
    if (c.ok) admittedAt.set(m, [...(admittedAt.get(m) ?? []), `${n}@${L}`]);
  }
  const mo = monsterOf(m)!;
  say(`| ${m} (${mo.level}${mo.type !== "normal" ? ` ${mo.type}` : ""}${EVENT.has(m) ? `, event ${EVENT.get(m)}` : ""}) | ${cells.join(" | ")} |`);
}

// ── the Sea Marauder's spawn ──
const ev = eventOf("attacking_the_island")!, LEFT = Number(arg("--left") ?? 32), gap = gapSec(ev) / 3600;
say("");
say(`## The Sea Marauder's spawn (secure_the_island: ${LEFT} kills left after the spawn of 12-13 10:41, where First won 8 and Fifth 10 — the journal's \`int-end\`; a spawn every ≈${fmt(gap)} h by \`events.ts gapSec\`)`);
say("");
say("| members | each member's kills a spawn (`eventMembers`) | kills a spawn | spawns to the kills left | days at the mean gap |");
say("|---|---|---|---|---|");
// at 45 no worker is admitted alone at the Sea Marauder (the table above), so the spawn's rows are the workers at 50
const configs: { label: string; levels: Record<string, number> }[] = [{ label: "the 50s", levels: {} }];
for (const n of WORKERS) configs.push({ label: `+ ${n} 50`, levels: { [n]: 50 } });
configs.push({ label: "+ Second, Fourth 50", levels: { Second: 50, Fourth: 50 } });
configs.push({ label: "+ all three 50", levels: { Second: 50, Third: 50, Fourth: 50 } });
for (const c of configs) {
  const w = atLevels(c.levels, true);
  const e = spawnOf(ev, w.now)!;
  const plan = eventMembers(e, w);
  const ms = plan.members.filter((x) => x.member);
  const kills = ms.reduce((t, x) => t + (x.actions ?? 0), 0);
  const spawns = kills > 0 ? Math.ceil(LEFT / kills) : Infinity;
  say(`| ${c.label} | ${plan.members.map((x) => `${x.name}: ${x.member ? `${fmt(x.actions ?? 0, 1)} — ` : "not — "}${String(x.why).slice(0, 150)}`).join("<br>")} | ${fmt(kills, 1)} | ${fmt(spawns)} | ${fmt((spawns * gap) / 24, 1)} |`);
}

// ── the trainings' kills on the road, and who could share them ──
const base = arg("--base");
if (base && existsSync(base)) {
  const recs = readFileSync(base, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
  const st = recs.filter((r) => r.k === "step" && FIFTIES.includes(r.who) && (r.rule === "train-kill" || r.rule === "train-ahead"));
  const by = new Map<string, { h: number; lanes: Map<string, number> }>();
  for (const s of st) {
    const m = s.monster ?? "?", lane = /for (\w+crafting) \d+/.exec(s.why)?.[1] ?? "?";
    const b = by.get(m) ?? { h: 0, lanes: new Map() };
    b.h += s.hours; b.lanes.set(lane, (b.lanes.get(lane) ?? 0) + s.hours); by.set(m, b);
  }
  const lanes = new Map<string, number>();
  for (const b of by.values()) for (const [l, h] of b.lanes) lanes.set(l, (lanes.get(l) ?? 0) + h);
  say("");
  say(`## The trainings' kills (the forward model's 14 days, \`${base.split(/[\\/]/).pop()}\`: the 50s' rules train-kill and train-ahead) and who could share them`);
  say("");
  say(`By training: ${[...lanes].map(([l, h]) => `${l} ${fmt(h)} h`).join(", ")}; all ${fmt([...lanes.values()].reduce((t, h) => t + h, 0))} h.`);
  say("");
  say("| monster | the 50s' hours (by training) | workers admitted alone (45 / 50) | hours a fighter when shared by the 50s and those at 45 · at 50 |");
  say("|---|---|---|---|");
  for (const [m, b] of [...by].sort((x, y) => y[1].h - x[1].h)) {
    const ws = admittedAt.get(m) ?? [];
    const n45 = 2 + ws.filter((x) => x.endsWith("@45")).length, n50 = 2 + ws.filter((x) => x.endsWith("@50")).length;
    say(`| ${m} | ${fmt(b.h)} (${[...b.lanes].map(([l, h]) => `${l} ${fmt(h)}`).join(", ")}) | ${ws.join(", ") || (MONSTERS.includes(m) ? "none" : "not tabled")} | ${fmt(b.h / n45)} (${n45}) · ${fmt(b.h / n50)} (${n50}) |`);
  }
}
say("");
say(`(${Math.round((Date.now() - t0) / 1000)} s)`);
