// Task 105 (A): the ore the three listed roads still take, who mines it, and what the others' roads to mining 40 cost and bring.
// Read-only: the live World of 12-13 08:35 UTC (scripts/fixtures/world-2026-12-13-0835.json, the copy's), the catalog and the
// journal (logs/journal, 12-12 00:00 → --to). Writes nothing; prints markdown.
// A.1: each listed craft from its holder's level to the stage's number on the recipe its picker takes now (train.ts trainPick; the
//      runs at each level by xp.ts craftXpOf in the holder's craft set), its bars recycling's return off (xp.ts spentShare), ten ore a
//      bar; the bank's bars and ore off once. The days on Fourth's measured ore an hour (its ore steps' ore ÷ their seconds), on
//      Fourth with Fifth's rule-4c hours as the journal shows them since 08:02 UTC, and on every hour of both.
// A.2: First, Second, Third to mining 40 — the XP left, the node and the tool at each level (pick.ts pickNode, reach.ts gatherCut:
//      jobGear's tool from the bank), the hours; what those hours bring today (the journal).
// A.3: the forward model's days at 50 from road files (--roads <dir>: road-base.jsonl on the start's commit, road-cd.jsonl with C
//      and D, road-cd-m40-<name>.jsonl with that character at mining 40 from the start: the scratch runs of the report).
// A.4: the journal's outlook records of 12-13.
// node --import tsx docs/strategy/105/ore.mts [--to <ISO>] [--roads <dir>] > docs/strategy/105/ore.md
import { existsSync, readFileSync } from "node:fs";
(globalThis as { localStorage?: unknown }).localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 };
(globalThis as { fetch: unknown }).fetch = () => Promise.reject(new Error("no request"));
const { setDataReader } = await import("../../../src/catalog/load");
const { loadCatalog, item, itemName, resource: resourceOf } = await import("../../../src/catalog");
const { atlas, loadAtlas } = await import("../../../src/catalog/atlas");
const { DEFAULTS } = await import("../../../src/plan/planner/config");
const { craftXpOf, gatherXp } = await import("../../../src/plan/planner/xp");
const { spentShare } = await import("../../../src/plan/xp");
const { actionSec } = await import("../../../src/plan/planner/cost");
const { craftWisdom, gatherCut } = await import("../../../src/plan/planner/reach");
const { pickNode } = await import("../../../src/plan/planner/pick");
const { trainPick } = await import("../../../src/plan/planner/train");
const { crafterOf } = await import("../../../src/plan/planner/roles");
const { jobGear } = await import("../../../src/plan/jobgear");
const { poolBank } = await import("../../../src/plan/planner/stock");
const { openLeaves } = await import("../../../src/plan/planner/events");
import type { Character } from "../../../src/types/api";
import type { Lane, World } from "../../../src/plan/planner/types";
setDataReader(async (n) => JSON.parse(readFileSync(`public/data/${n}.json`, "utf8")));
await loadCatalog(); await loadAtlas();

const arg = (k: string): string | undefined => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const fx = (JSON.parse(readFileSync("scripts/fixtures/world-2026-12-13-0835.json", "utf8")) as { world: World }).world;
const world: World = { ...fx, config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"] };
const ch = (n: string): Character => world.characters.find((c) => c.name === n)!;
const lv = (c: Character, k: string): number => (c as unknown as Record<string, number>)[k];
const bank = (c: string): number => world.bank.reduce((t, b) => t + (b.code === c ? b.quantity : 0), 0);
const need = atlas()!.xpNeeded;
const fmt = (n: number, d = 0): string => (!Number.isFinite(n) ? "∞" : n.toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d }));
const say = (s = ""): void => console.log(s);

// ── the journal: steps (their rule) and ends (their meter) from 12-12 00:00 to --to ──
type Rec = { t: string; k: string; who?: string; key?: string; rule?: string; m?: { s?: number; got?: Record<string, number>; wd?: Record<string, number>; dep?: Record<string, number>; made?: Record<string, number>; gin?: number }; expected?: number; points?: number; from?: string; next?: { code: string; at: string }[] };
const recs: Rec[] = [];
for (const d of ["2026-12-12", "2026-12-13", "2026-12-14"]) {
  if (!existsSync(`logs/journal/${d}.jsonl`)) continue;
  for (const l of readFileSync(`logs/journal/${d}.jsonl`, "utf8").split("\n")) if (l.trim()) try { recs.push(JSON.parse(l)); } catch { /* a torn line */ }
}
const TO = arg("--to") ?? recs.at(-1)!.t, T0 = "2026-12-12T00:00:00.000Z";
const rules = new Map<string, string>();
for (const r of recs) if (r.k === "step" && r.key) rules.set(r.key, r.rule ?? "?");
const ends = recs.filter((r) => r.k === "end" && r.t >= T0 && r.t <= TO && r.who && r.key).map((r) => ({ ...r, rule: rules.get(r.key!) ?? "?" }));
const span = (Date.parse(TO) - Date.parse(T0)) / 3.6e6;
const sum = (xs: typeof ends, f: (r: (typeof ends)[number]) => number): number => xs.reduce((t, r) => t + f(r), 0);
const hOf = (xs: typeof ends): number => sum(xs, (r) => r.m?.s ?? 0) / 3600;

// ── A.1 ──
type Road = { lane: Lane; holder: Character; code: string; L0: number; runs: number; bars: number };
const roads: Road[] = (["gearcrafting", "jewelrycrafting", "weaponcrafting"] as Lane[]).map((lane) => {
  const holder = ch(crafterOf(lane, world)!), p = trainPick(lane, holder, world)!, W = craftWisdom(holder, world, lane), L0 = lv(holder, `${lane}_level`);
  let runs = 0;
  for (let L = L0; L < 50; L++) runs += Math.ceil(Math.max(0, need[L] - (L === L0 ? lv(holder, `${lane}_xp`) : 0)) / craftXpOf(p.code, L, W) - 1e-9);
  const g = item(p.code)!.craft!.items.find((x) => x.code === "mithril_bar")!;
  return { lane, holder, code: p.code, L0, runs, bars: Math.ceil(g.quantity * runs * spentShare(p.code, "mithril_bar", true) - 1e-9) };
});
const bars = roads.reduce((t, r) => t + r.bars, 0), ore = Math.max(0, bars * 10 - bank("mithril_bar") * 10 - bank("mithril_ore"));
const oreSteps = (who: string, since = T0) => ends.filter((r) => r.who === who && r.t >= since && (r.m?.got?.mithril_ore ?? 0) > 0);
const f4 = oreSteps("Fourth"), f4h = hOf(f4), f4ore = sum(f4, (r) => r.m!.got!.mithril_ore), f4rate = f4ore / f4h;
const c4 = ends.filter((r) => r.who === "Fifth" && r.t >= "2026-12-13T08:02:00Z" && r.rule === "train-gather"), c4h = hOf(c4);
const c4ore = sum(c4, (r) => r.m?.got?.mithril_ore ?? 0) + 10 * sum(c4, (r) => r.m?.made?.mithril_bar ?? 0);
const since8 = (Date.parse(TO) - Date.parse("2026-12-13T08:02:00Z")) / 3.6e6;
const fifthSec = actionSec({ kind: "gather", resource: "mithril_rocks", drop: "mithril_ore" }, ch("Fifth"), world);
const fifthRate = c4.some((r) => (r.m?.got?.mithril_ore ?? 0) > 0) ? sum(c4, (r) => r.m?.got?.mithril_ore ?? 0) / hOf(c4.filter((r) => (r.m?.got?.mithril_ore ?? 0) > 0)) : 3600 / fifthSec;
say("# 105 A — the ore of the three listed trainings, who mines it, and the others' roads to mining 40");
say("");
say(`Written by \`docs/strategy/105/ore.mts\` from the live World of ${new Date(fx.now).toISOString().slice(0, 16)}Z (the copy's: \`scripts/fixtures/world-2026-12-13-0835.json\`), the catalog and the journal of ${T0.slice(0, 16)}Z → ${TO.slice(0, 16)}Z (${fmt(span, 1)} h).`);
say("");
say("## A.1 The ore the listed roads still take");
say("");
say("Each craft from its holder's level to the stage's number (50) on the recipe its picker takes now, the runs at each level in the holder's craft set; a run's 8 Mithril Bars recycling's return off; ten ore a bar.");
say("");
say("| craft | holder, level (XP in) | recipe | runs to 50 | bars | ore |");
say("|---|---|---|---|---|---|");
for (const r of roads) say(`| ${r.lane} | ${r.holder.name} ${r.L0} (${fmt(lv(r.holder, `${r.lane}_xp`))}) | ${itemName(r.code)} | ${fmt(r.runs)} | ${fmt(r.bars)} | ${fmt(r.bars * 10)} |`);
say(`| **all three** | the bank's ${bank("mithril_bar")} bars and ${fmt(bank("mithril_ore"))} ore off | | ${fmt(roads.reduce((t, r) => t + r.runs, 0))} | ${fmt(bars)} | **${fmt(ore)}** |`);
say("");
say(`- Fourth (mining 50, the Mithril Pickaxe): ${fmt(f4ore)} ore in ${fmt(f4h, 1)} h of ore steps (the journal's, ${fmt(f4.length)} steps): **${fmt(f4rate)} ore an hour** of its own steps, walks and bank trips in; ore steps ${fmt((100 * f4h) / span)}% of its hours since ${T0.slice(5, 10)}. The ore alone at that rate: **${fmt(ore / f4rate / 24, 1)} days** of every hour, ${fmt(ore / (f4h / span * 24 * f4rate), 1)} days at its share of a day on ore today.`);
say(`- Fifth (mining ${lv(ch("Fifth"), "mining_level")}) under rule 4c since 08:02 UTC: ${fmt(c4h, 1)} h of ${fmt(since8, 1)} h (${fmt(c4.length)} steps, ${fmt(c4ore)} ore mined or smelted). Its ore an hour: ${fmt(fifthRate)} (${c4.some((r) => (r.m?.got?.mithril_ore ?? 0) > 0) ? "the journal's" : `the engine's: ${fmt(fifthSec, 1)} s a gather with ${Object.values(jobGear(ch("Fifth"), poolBank(world, "Fifth"), { kind: "gather", skill: "mining" }) ?? {}).filter((c) => item(c)?.subtype === "tool").map(itemName).join(", ") || "no tool"}`}).`);
const both4c = f4rate + fifthRate * (since8 > 0 ? c4h / since8 : 0);
say(`- The days: Fourth alone **${fmt(ore / f4rate / 24, 1)}**; Fourth with Fifth's rule-4c share (${fmt(since8 > 0 ? (100 * c4h) / since8 : 0)}% of its hours) **${fmt(ore / both4c / 24, 1)}**; every hour of both **${fmt(ore / (f4rate + fifthRate) / 24, 1)}**.`);

// ── A.2 ──
say("");
say("## A.2 The others' roads to mining 40");
say("");
say("Level by level at the node `pickNode` takes (the most mining XP an hour, no fare), at the engine's seconds a gather with the tool jobGear takes from the bank (one Gold Pickaxe banked, mining 30; the Mithril Pickaxe is Fourth's, worn).");
say("");
say("| character | mining (XP in) | XP to 40 | by level: node, tool, XP an hour | hours to 40 | ore an hour at 40 |");
say("|---|---|---|---|---|---|");
const roadTo40 = (n: string): { h: number; xp: number; by: string; ore: number } => {
  const c0 = ch(n), L0 = lv(c0, "mining_level");
  let h = 0, xp = 0, by: string[] = [], last = "";
  for (let L = L0; L < 40; L++) {
    const c = { ...c0, mining_level: L } as Character, left = need[L] - (L === L0 ? lv(c0, "mining_xp") : 0), p = pickNode("mining", L, c, world, true);
    xp += left;
    if (!p) { h = Infinity; by.push(`${L}: no node`); break; }
    const tool = Object.values(jobGear(c, poolBank(world, n), { kind: "gather", skill: "mining" }) ?? {}).filter((x) => item(x)?.subtype === "tool").map(itemName).join(", ") || "no tool";
    const k = `${resourceOf(p.resource)?.name ?? p.resource}, ${tool}`;
    if (k !== last) by.push(`${L}: ${k}, ${fmt(p.xph)}`);
    last = k;
    h += left / p.xph;
  }
  const c40 = { ...c0, mining_level: 40 } as Character;
  return { h, xp, by: by.join("; "), ore: 3600 / actionSec({ kind: "gather", resource: "mithril_rocks", drop: "mithril_ore" }, c40, world) };
};
const A2: Record<string, ReturnType<typeof roadTo40>> = {};
for (const n of ["First", "Second", "Third"]) {
  const r = (A2[n] = roadTo40(n));
  say(`| ${n} | ${lv(ch(n), "mining_level")} (${fmt(lv(ch(n), "mining_xp"))}) | ${fmt(r.xp)} | ${r.by} | **${fmt(r.h, 1)}** | ${fmt(r.ore)} |`);
}
const mined = recs.some((r) => r.k === "end" && ["First", "Second", "Third"].includes(r.who ?? "") && /mithril_ore|gold_ore|coal|iron_ore|copper_ore/.test(JSON.stringify(r.m?.got ?? {})));
say("");
say(`The journal ${mined ? "has some of their mining: the engine's seconds stand beside it" : "has no mining of theirs since 12-12: the hours are the engine's"} (Fourth's measured ${fmt(f4rate)} ore an hour against the engine's ${fmt(3600 / actionSec({ kind: "gather", resource: "mithril_rocks", drop: "mithril_ore" }, ch("Fourth"), world))} for it).`);
say("");
say("What those hours bring today (the journal of the same span):");
say("");
const fb2 = ends.filter((r) => r.who === "Second" && r.rule === "fallback"), wood = sum(fb2, (r) => r.m?.got?.maple_wood ?? 0);
const asks = world.characters.flatMap((c) => openLeaves(world, c.name).filter((l) => /maple_(wood|plank)/.test(l.code)).map((l) => `${c.name}: ${itemName(l.code)} ${fmt(l.short)} for ${l.parent.label}`));
const wanted = ["maple_wood", "maple_plank"].filter((c) => stageAsks(c));
function stageAsks(code: string): boolean { const s = world.stages?.find((x) => x.name.startsWith("5")) as unknown as Record<string, unknown> | undefined; return !!s && JSON.stringify([s.offers, s.bids, s.buy]).includes(code); }
say(`- **Second** (woodcutting 50, its lane): fallback ${fmt(hOf(fb2), 1)} h of ${fmt(span, 1)} (${fmt((24 * hOf(fb2)) / span, 1)} h a day), ${fmt(wood)} Maple Wood (${fmt((24 * wood) / span)} a day), no XP (50). Who asks the wood: ${asks.join("; ") || "no open parent's leaf"}${wanted.length ? `; the stage lists ${wanted.join(", ")}` : "; the stage lists no maple code (offers, bids, buy)"}. ${fmt(bank("maple_wood"))} Maple Wood and ${fmt(bank("maple_plank"))} Maple Planks banked.`);
const fb3 = ends.filter((r) => r.who === "Third" && r.rule === "fallback"), salmon = sum(fb3, (r) => r.m?.got?.salmon ?? 0);
const cook3 = ends.filter((r) => r.who === "Third" && /cooked_salmon/.test(r.key!)), cooked = sum(cook3, (r) => r.m?.wd?.salmon ?? 0);
say(`- **Third** (fishing 50, its lane; the cooking holder): fallback ${fmt(hOf(fb3), 1)} h (${fmt((24 * hOf(fb3)) / span, 1)} h a day), ${fmt(salmon)} Salmon caught (${fmt((24 * salmon) / span)} a day); the kitchen cooked ${fmt(cooked)} Salmon (${fmt((24 * cooked) / span)} a day, ${fmt(hOf(cook3), 1)} h); ${fmt(bank("salmon"))} Salmon and ${fmt(bank("cooked_salmon"))} Cooked Salmon banked at the copy.`);
const t1 = ends.filter((r) => r.who === "First" && r.rule === "task"), g1 = sum(t1, (r) => r.m?.gin ?? 0), k1 = sum(t1, (r) => r.m?.dep?.tasks_coin ?? 0);
say(`- **First** (the cap, rule \`task\`): ${fmt(hOf(t1), 1)} h of its task in the span, ${fmt(g1)} gold and ${fmt(k1)} tasks coins banked: ${fmt(g1 / Math.max(1e-9, hOf(t1)))} gold and ${fmt(k1 / Math.max(1e-9, hOf(t1)), 2)} coins an hour (104: 1,478 and 4.17 over both 50s' 64 h of 12-10 → 12-12).`);

// ── A.3 ──
const dir = arg("--roads");
if (dir) {
  say("");
  say("## A.3 The day each craft reaches 50 (the forward model, 14 days from the copy, the stage as it stands, this task's C and D)");
  say("");
  say("B on: a character's mining 40 from the start (XP 0) — the upper bound of what its levelling can bring, its hours to 40 (A.2) left out. \"—\": not by 12-27 08:35.");
  say("");
  say("| road | gearcrafting 50 | jewelrycrafting 50 | weaponcrafting 50 | Mithril Ore by character |");
  say("|---|---|---|---|---|");
  for (const [tag, f] of [["the start's commit (df060f7), for reference", "road-base.jsonl"], ["as it stands (B off)", "road-cd.jsonl"], ["Second at mining 40", "road-cd-m40-Second.jsonl"], ["Third at mining 40", "road-cd-m40-Third.jsonl"], ["First at mining 40", "road-cd-m40-First.jsonl"]]) {
    if (!existsSync(`${dir}/${f}`)) continue;
    const L = readFileSync(`${dir}/${f}`, "utf8").trim().split("\n").map((l) => JSON.parse(l) as { k: string; t?: string; crafts?: Record<string, number>; who?: string; kind?: string; units?: number; why?: string; key?: string });
    const at = (lane: string): string => { const r = L.find((x) => x.k === "crafts" && (x.crafts?.[lane] ?? 0) >= 50); return r ? r.t!.slice(5, 16).replace("T", " ") : "—"; };
    const ore: Record<string, number> = {};
    for (const s of L) if (s.k === "step" && s.kind === "gather" && /mithril_ore|Mithril Ore/.test(`${s.key} ${s.why}`)) ore[s.who!] = (ore[s.who!] ?? 0) + (s.units ?? 0);
    say(`| ${tag} | ${at("gearcrafting")} | ${at("jewelrycrafting")} | ${at("weaponcrafting")} | ${Object.entries(ore).map(([n, q]) => `${n} ${fmt(q)}`).join(", ")} |`);
  }
}

// ── A.4 ──
say("");
say("## A.4 The outlook's records of 12-13");
say("");
say("| run at | from | points expected | the next completions |");
say("|---|---|---|---|");
for (const r of recs.filter((x) => x.k === "outlook" && x.t >= "2026-12-13" && x.t <= TO && x.expected != null)) say(`| ${r.t.slice(11, 16)} | ${r.from!.slice(11, 16)} | ${r.expected} | ${(r.next ?? []).map((x) => `${x.code} ${x.at.slice(5, 16).replace("T", " ")}`).join(", ")} |`);
