// Task 106 (A): the table of every open achievement, counted on the live World of world.json (074 B's columns, made again).
// Reads world.json, fights.json (fights.mts) and the forward roads of the free hands (road.mts: --roads <dir> with road-base.jsonl and
// road-b-<variant>.jsonl); writes markdown to stdout.   node --import tsx docs/strategy/106/points.mts --roads <dir> > docs/strategy/106/points.md
import { existsSync, readFileSync } from "node:fs";
(globalThis as { localStorage?: unknown }).localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 };
(globalThis as { fetch: unknown }).fetch = () => Promise.reject(new Error("no request"));
const { setDataReader } = await import("../../../src/catalog/load");
const { loadCatalog, catalog, item, itemName, monster: monsterOf, resource: resourceOf } = await import("../../../src/catalog");
const { loadAtlas } = await import("../../../src/catalog/atlas");
const { DEFAULTS } = await import("../../../src/plan/planner/config");
const { bankPlus, waitingOf } = await import("../../../src/plan/planner/forward");
const { achHours, unmetOf } = await import("../../../src/plan/planner/bundle");
const { targetsOf, isDone, perUnit } = await import("../../../src/plan/planner/targets");
import type { Gate, World } from "../../../src/plan/planner/types";
setDataReader(async (n: string) => JSON.parse(readFileSync(`public/data/${n}.json`, "utf8")));
await loadCatalog(); await loadAtlas();
const arg = (k: string): string | undefined => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const ROADS = arg("--roads") ?? "D:/Temp/ammo-106";

const snap = JSON.parse(readFileSync("docs/strategy/106/world.json", "utf8"));
const fx = snap.world as World;
const H: World = { ...fx, current: {}, bank: bankPlus(fx.bank, new Map(Object.entries(fx.bags ?? {}))), bags: undefined, config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"] };
const all: World = { ...H, stages: H.stages!.map((s) => (s.name.startsWith("5") ? { ...s, achievements: undefined } : s)) };
const F = JSON.parse(readFileSync("docs/strategy/106/fights.json", "utf8"));
const FLOOR: number = F.floor;
const names = all.characters.map((c) => c.name);
const listed = new Set(H.stages!.find((s) => s.name.startsWith("5"))!.achievements ?? []);
const n0 = (c: string): number => H.bank.reduce((t, b) => t + (b.code === c ? b.quantity : 0), 0);
const g = (x: number): string => Math.round(x).toLocaleString("en-US");
const h1 = (x: number): string => (Number.isFinite(x) ? (x >= 100 ? g(x) : x.toFixed(1)) : "∞");
const pc = (p: number): string => `${Math.round(p * 1000) / 10}%`;

// ---- the fights: the best option a kit gives — admitted first, then the fewest character-seconds a win (seconds × members); a kit
// takes the better of its own plan and the smaller kits' (their pieces are still there: the solver's search is not monotone)
type Opt = { who: string; members: number; p: number; sec: number; pots: Record<string, number>; new: string[] };
const KITS = ["held", "today", "fifty"] as const;
const short: Record<string, string> = { "First+Fifth": "pair", "First+Fifth+Second": "trio+Se", "First+Fifth+Third": "trio+Th", "First+Fifth+Fourth": "trio+Fo" };
const kitsOfRaid = (ms: string[]): boolean => ms.some((m) => (best(m, "held")?.p ?? 0) >= FLOOR);
const optsOf = (m: string, k: string): Opt[] => {
  const f = F.fights[m];
  const o: Opt[] = [];
  for (const [n, r] of Object.entries<any>(f.solo[k] ?? {})) o.push({ who: `${n} alone`, members: 1, p: r.p, sec: r.sec ?? Infinity, pots: r.pots, new: r.new });
  for (const [n, r] of Object.entries<any>(f.party[k] ?? {})) o.push({ who: short[n] ?? n, members: n.split("+").length, p: r.p, sec: r.sec ?? Infinity, pots: r.pots, new: r.new });
  return o;
};
const better = (a: Opt, b: Opt | undefined): boolean => !b || (a.p >= FLOOR !== b.p >= FLOOR ? a.p >= FLOOR : a.p >= FLOOR ? a.sec * a.members < b.sec * b.members : a.p > b.p);
const best = (m: string, k: (typeof KITS)[number]): Opt | undefined => {
  let out: Opt | undefined;
  for (const kk of KITS.slice(0, KITS.indexOf(k) + 1)) for (const o of optsOf(m, kk)) if (better(o, out)) out = o;
  return out;
};
const potsN = (p: Record<string, number>): number => Object.values(p).reduce((t, x) => t + x, 0);
const optText = (o: Opt | undefined): string => !o ? "—" : o.p >= FLOOR ? `${o.who} ${pc(o.p)}, ${g(o.sec)} s${potsN(o.pots) ? `, ${potsN(o.pots).toFixed(1)} pots` : ""}` : `0 admitted (best ${pc(o.p)})`;

// ---- what the open achievements ask, and the planner's own words for them
const open = all.achievements.filter((a) => !isDone(a));
const waits = new Map(waitingOf(all).map((x) => [x.achievement, x]));
const targets = targetsOf(all);
const gateText = (x: Gate): string => x.kind === "level" ? `${x.lane} ${x.level}` : x.kind === "win" ? `a win at ${x.monster}` : x.kind === "event" ? `event ${x.code}` : x.kind === "layer" ? `the layer of ${x.code}` : x.kind === "group" ? "a party" : x.kind === "raid" ? `the raid (${x.monster})` : x.kind === "achievement" ? `${x.code} done` : "";
const uniq = (xs: string[]): string[] => [...new Set(xs.filter(Boolean))];

// ---- the free hands' roads (B): an island or obsidian listing's own hours, the fares above the stage as it stands
const read = (f: string): any[] => (existsSync(f) ? readFileSync(f, "utf8").trim().split("\n").map((l) => JSON.parse(l)) : []);
const base = read(`${ROADS}/road-base.jsonl`);
const fares = (L: any[]): number => L.filter((r) => r.k === "step" && r.fare > 0).reduce((t, r) => t + r.fare, 0);
const ROAD_OF: Record<string, string> = { master_miner: "mine", adamantite_mastery: "mine", shining_secrets: "mine", master_lumberjack: "wood", palm_paradise: "wood", master_fisherman: "fish", catch_and_cook: "fish", master_alchemist: "alch", potion_brewer: "brew", making_a_nether_portal: "portal" };
const roadOf = new Map<string, any[]>();
// a listing of several rows (the miner's, the lumberjack's, the fisherman's) is one road: its steps (a target of any of its rows, or a
// supply whose why names one) and its points are the whole listing's, each row's pts/h the listing's
const roadCount = (code: string): { h: number; who: string; done?: number; fares: number; v: string; pts: number; codes: string[] } | undefined => {
  const v = ROAD_OF[code];
  if (!v) return undefined;
  if (!roadOf.has(v)) roadOf.set(v, read(`${ROADS}/road-b-${v}.jsonl`));
  const L = roadOf.get(v)!;
  if (!L.length) return undefined;
  const codes = Object.keys(ROAD_OF).filter((c) => ROAD_OF[c] === v);
  const mine = L.filter((r) => r.k === "step" && codes.some((c) => String(r.target ?? "").startsWith(`ach:${c}:`) || String(r.why ?? "").includes(`for ${c} `)));
  const got = (L.find((r) => r.k === "done")?.completed ?? []).filter((c: any) => codes.includes(c.code));
  const byWho: Record<string, number> = {};
  for (const s of mine) byWho[s.who] = (byWho[s.who] ?? 0) + s.hours;
  const done = L.find((r) => r.k === "done")?.completed?.find((c: any) => c.code === code)?.at;
  return { h: mine.reduce((t, s) => t + s.hours, 0), who: Object.entries(byWho).sort((a, b) => b[1] - a[1]).map(([w, x]) => `${w} ${h1(x)}`).join(", "), done, fares: fares(L) - fares(base), v, pts: got.reduce((t: number, c: any) => t + c.points, 0), codes };
};

// ---- what an hour of each hand brings today (the journal's and 104/105's measures; the stage as it stands)
const BRINGS: Record<string, string> = {
  First: "its task: 1,478 gold, 4.17 coins an hour (104, the journal 12-10 → 12-12); or a training's kill (a craft's day)",
  Fifth: "its task: 1,478 gold, 4.17 coins an hour (104); or a training's kill (a craft's day)",
  Second: "its fallback: Maple Wood nothing asks (105): nothing",
  Third: "the kitchen's Salmon (105: 2,361 caught, 2,744 cooked a day): the kitchen",
  Fourth: "its fallback: ore no craft asks (105: 171 h in 14 days): nothing",
};

type Row = { pphOf?: number; code: string; pts: number; asks: string; group: string; waits: string; fight: string; source: string; hPlan: number; whoPlan: string; hCount?: number; countWhy?: string; gold: string; brings: string; listed: boolean; road?: string };
const rows: Row[] = [];
for (const a of open) {
  const ts = targets.filter((t) => t.achievement === a.code);
  const w = waits.get(a.code);
  const asks = a.objectives.filter((o) => o.progress < o.total).map((o) => `${o.type.replace("combat_", "")} ${o.target ?? ""} ${g(o.progress)}/${g(o.total)}`).join("; ");
  // the planner's hours: the fastest character with no unmet gate, else the fastest
  const hs = names.map((n) => ({ n, h: achHours(a.code, n, all), u: unmetOf(n, all).get(a.code) ?? [] }));
  const free = hs.filter((x) => !x.u.length && Number.isFinite(x.h)).sort((x, y) => x.h - y.h)[0];
  const any = hs.filter((x) => Number.isFinite(x.h)).sort((x, y) => x.h - y.h)[0];
  const pick = free ?? any;
  const unmet = uniq((pick ?? hs[0]).u.map(gateText));
  // the fights
  const ms: string[] = F.byAch[a.code] ?? [];
  const killTs = ts.filter((t) => t.work.kind === "kill");
  const fightOf = (m: string): string => `${m}: ${KITS.map((k) => optText(best(m, k))).join(" · ")}`;
  const fightMs = uniq([...killTs.map((t) => (t.work.kind === "kill" ? t.work.monster : "")), ...ms.filter((m) => !["chicken", "cow", "mushmush", "corrupted_ogre", "corrupted_owlbear", "dryad", "imp", "demon", "goblin", "cultist_acolyte", "goblin_wolfrider"].includes(m))]);
  const fight = fightMs.map(fightOf).join("; ") || "—";
  // counted hours: a fight row — every kill target's wins at its best admitted option (held, else today's crafts, else fifty)
  let hCount: number | undefined, countWhy: string | undefined, kitNeed = "held";
  if (killTs.length && killTs.length === ts.length) {
    let tot = 0, why: string[] = [];
    for (const t of killTs) {
      if (t.work.kind !== "kill") continue;
      const wins = t.work.drop ? t.left * perUnit(monsterOf(t.work.monster)?.drops ?? [], t.work.drop) : t.left;
      const k = KITS.find((kk) => (best(t.work.kind === "kill" ? t.work.monster : "", kk)?.p ?? 0) >= FLOOR);
      if (!k) { tot = Infinity; why.push(`${t.work.monster}: no kit passes`); continue; }
      if (KITS.indexOf(k) > KITS.indexOf(kitNeed as any)) kitNeed = k;
      const o = best(t.work.monster, k)!;
      tot += (wins * o.sec * o.members) / 3600;
      why.push(`${g(wins)} wins × ${g(o.sec)} s × ${o.members} (${o.who}, ${k})`);
    }
    hCount = tot; countWhy = why.join("; ");
  }
  const rc = roadCount(a.code);
  let pphOf: number | undefined;
  if (rc?.done) { hCount = rc.h; pphOf = rc.pts / rc.h; countWhy = `${rc.codes.length > 1 ? `the listing (${rc.codes.join(", ")}): ${rc.pts} pts done, ` : ""}its steps in road-b-${rc.v}: ${rc.who}; this one done ${new Date(rc.done).toISOString().slice(5, 16).replace("T", " ")}`; }
  else if (rc) countWhy = `road-b-${rc.v}: not done in 21 days (${h1(rc.h)} h of its steps: ${rc.who || "none"})`;
  // the raid: its fights are a window's (the journal's last three windows with fights won 8, 5, 6), 0.52 h a window for three
  if (ts.some((t) => t.gates.some((x) => x.kind === "raid")) && kitsOfRaid(ms)) { const left = ts[0].left, win = left / (19 / 3); hCount = win * 0.52 * 3; countWhy = `${g(left)} wins at ${(19 / 3).toFixed(1)} a window (the journal: 8, 5, 6): ${win.toFixed(1)} windows × 0.52 h × 3`; }
  // source and rate
  const src = ts.map((t) => {
    const wk = t.work;
    if (wk.kind === "kill") { const m = monsterOf(wk.monster); const d = wk.drop ? m?.drops.find((x) => x.code === wk.drop) : undefined; return wk.drop ? `${itemName(wk.drop)}: ${uniq(catalog().monsters.size ? [...catalog().monsters.values()].filter((mm) => mm.drops.some((x) => x.code === wk.drop)).map((mm) => `${mm.name} 1/${mm.drops.find((x) => x.code === wk.drop)!.rate}`) : []).join(", ")} → ${g(t.left)} (${g(t.left * perUnit(m?.drops ?? [], wk.drop))} wins)` : `${m?.name ?? wk.monster} ×${g(t.left)}${d ? "" : ""}`; }
    if (wk.kind === "gather") { const r = resourceOf(wk.resource); const d = r?.drops.find((x) => x.code === wk.drop); return `${itemName(wk.drop)}: ${r?.name ?? wk.resource} (${r?.skill} ${r?.level}${d && d.rate > 1 ? `, 1/${d.rate}` : ""}) ×${g(t.left)}`; }
    if (wk.kind === "craft") return `${itemName(wk.code)} ×${g(t.left)}: ${(t.inputs ?? []).map((i) => `${g(i.per * t.left)} ${itemName(i.code)}${n0(i.code) ? ` (${g(n0(i.code))} banked)` : ""}`).join(", ")}`;
    if (wk.kind === "buy") return `${itemName(wk.code)}: ${wk.npc}, ${wk.price} ${wk.currency}`;
    if (wk.kind === "use") { const it = item(wk.code); return `use ${itemName(wk.code)} ×${g(t.left)}${it?.craft ? ` (${it.craft.skill} ${it.craft.level})` : ""}${n0(wk.code) ? `, ${g(n0(wk.code))} banked` : ""}`; }
    return `${wk.kind} ×${g(t.left)}`;
  }).join("; ") || (w?.why ?? "—");
  // gold: fares (the listing's road less the stage as it stands), purchases, the potions a win
  const gold: string[] = [];
  if (rc && rc.fares) gold.push(`fares ${g(rc.fares)} (road-b-${rc.v} − base)`);
  for (const t of ts) if (t.work.kind === "buy" && t.work.currency === "gold") gold.push(`${g(t.work.price * t.left)} to ${t.work.npc}`);
  if (a.code === "making_a_nether_portal") { const bars = ts[0].left - n0("obsidian_bar"), pieces = Math.max(0, bars * 4 - n0("piece_of_obsidian")); gold.push(`${g(pieces)} pieces of obsidian short of ${g(bars)} bars: ${g(pieces * 350)} at the Gemstone Merchant (350)`); }
  if (a.code === "shining_secrets") gold.push(`or 2 Alexandrite at the Gemstone Merchant: 150,000`);
  if (a.code === "art_of_teleportation") gold.push(`recall and forest bank potions: 200 each at the Herbal Merchant (40,000 for both hundreds)`);
  if (killTs.length) { const ps = killTs.map((t) => (t.work.kind === "kill" ? best(t.work.monster, kitNeed as any) : undefined)).filter((o): o is Opt => !!o && o.p >= FLOOR && potsN(o.pots) > 0); if (ps.length) gold.push(`potions a win: ${ps.map((o) => Object.entries(o.pots).map(([c, q]) => `${q} ${itemName(c)}`).join(", ")).join("; ")} (brewed)`); }
  // the group
  const kinds = new Set(ts.map((t) => t.work.kind));
  const gs = ts.flatMap((t) => [...t.gates, ...(t.inputs ?? []).flatMap((i) => i.gates)]);
  const fightKits = killTs.map((t) => (t.work.kind === "kill" ? KITS.find((kk) => (best(t.work.kind === "kill" ? t.work.monster : "", kk)?.p ?? 0) >= FLOOR) : undefined));
  const leafKits = (a.code === "heartbound" || a.code === "magic_power" || a.code === "welcome_to_hell") ? ms.filter((m) => !["goblin", "cultist_acolyte", "goblin_wolfrider", "sea_marauder"].includes(m) || m === "sea_marauder").map((m) => KITS.find((kk) => (best(m, kk)?.p ?? 0) >= FLOOR)) : [];
  // a craft's or a purchase's material from a kill (the sandwhisper bag's coins: the empress)
  const inputKits = ts.flatMap((t) => (t.inputs ?? []).flatMap((i) => (i.source.kind === "kill" && F.fights[i.source.monster] ? [KITS.find((kk) => (best(i.source.kind === "kill" ? i.source.monster : "", kk)?.p ?? 0) >= FLOOR)] : [])));
  const kitsAsked = [...fightKits, ...leafKits, ...inputKits];
  const group =
    w?.waits === "use" || w?.waits === "unhandled" ? "U: `use` / unhandled"
    : [...kinds].every((k) => k === "favor" || k === "task" || k === "recycle") ? "C: counters (time)"
    : gs.some((x) => x.kind === "raid") ? (kitsAsked.every((k) => k) ? "R: a raid, passed" : "X: no kit passes")
    : kitsAsked.some((k) => !k) ? "X: no kit passes"
    : kitsAsked.some((k) => k === "fifty") ? "K50: the crafts at 50 — no makeable set (C)"
    : kitsAsked.some((k) => k === "today") ? "K: today's crafts — no makeable set (C)"
    : gs.some((x) => x.kind === "level" && !all.characters.some((c) => (c as any)[`${x.lane}_level`] >= x.level)) ? "L: a level"
    : gs.some((x) => x.kind === "group") ? "P: a party, passed today"
    : !killTs.length && gs.some((x) => x.kind === "layer") ? "I: the island or another layer"
    : gs.some((x) => x.kind === "event") ? "E: an event's window"
    : gs.some((x) => x.kind === "layer") ? "I: the island or another layer"
    : "T: today";
  const brings = pick ? (gs.some((x) => x.kind === "group") ? `the 50s' and a third's: ${BRINGS.First.split(";")[0]}` : BRINGS[pick.n]) : "—";
  rows.push({ pphOf, code: a.code, pts: a.points, asks, group, waits: [w?.waits, ...unmet].filter(Boolean).join("; "), fight, source: src, hPlan: pick?.h ?? Infinity, whoPlan: pick ? `${pick.n}${free ? "" : " (gated)"}` : "—", hCount, countWhy, gold: gold.join("; ") || "—", brings, listed: listed.has(a.code), road: rc?.done ? new Date(rc.done).toISOString().slice(5, 16).replace("T", " ") : undefined });
}
const hOf = (r: Row): number => (r.hCount != null && r.hCount > 0 ? r.hCount : r.hPlan);
const pph = (r: Row): number => /^[XK]/.test(r.group) ? 0 : r.pphOf ?? (Number.isFinite(hOf(r)) && hOf(r) > 0 ? r.pts / hOf(r) : 0);
rows.sort((a, b) => (a.group < b.group ? -1 : a.group > b.group ? 1 : pph(b) - pph(a)));

const o: string[] = [];
o.push("# 106 A — every open achievement, counted (the points' table)", "");
o.push(`Written by \`docs/strategy/106/points.mts\` from the live World of **${snap.t}** (a copy of \`.ammo/storage.db\` + \`-wal\` taken 11:02 UTC 12-13, \`docs/strategy/106/world.json\`; the snapshot \`logs/world/2026-12-13.json\` for the achievements), the fights of \`fights.json\` (\`fights.mts\`) and the forward roads of \`road.mts\` (21 days from the copy). ${open.length} open achievements, **${open.reduce((t, a) => t + a.points, 0)} points**; ${all.achievements.filter(isDone).reduce((t, a) => t + a.points, 0)} held. The floor (\`config.risk.minWin\`) ${FLOOR}.`, "");
o.push("How each column is computed:");
o.push("- **asks**: the objectives not done, progress / total (`world.achievements`). **listed**: ✓ where stage 5 lists it today.");
o.push("- **group**: U `use` or unhandled; C a counter; R/X a raid; X no kit of the three passes one of its fights; K50 a fight only the crafts at 50 pass; K a fight today's crafts (46/48/41) pass and the held kit does not; L a level nobody holds; P a boss a party passes in what is held; E an event's window; I the island (another layer, its fare); T in reach today.");
o.push("- **waits for**: the planner's `forward.ts waitingOf` on the World with every achievement an objective (stage 5's list off), then the unmet gates (`bundle.ts unmetOf`) of the character the hours are taken from. A win gate on an event's monster reads unmet while the event is not up (no tile, no way back).");
o.push("- **the fight**: each monster the objectives kill, or whose drop they ask, or that drops a leaf of their recipe (the low ones every 50 wins alone at 100% are left out: chicken, cow, mushmush, the corrupted ogre and owlbear, dryad, imp, demon, goblin, cultist acolyte, goblin wolfrider) — `held · today · fifty`, each the best option of A.1: admitted first, then the fewest character-seconds a win; a kit is never worse than the kits under it.");
o.push("- **source · rate**: the catalog's (`monsters.json`, `resources.json`, the recipes), what is banked of a material.");
o.push("- **h (planner)**: `bundle.ts achHours` of the fastest character with no unmet gate (else the fastest, \"gated\"): the planner's own estimate — it leaves out a gate's levels and gear, prices a fare in hours at `goldPerHour` and a boss's kill at the atlas's guess.");
o.push("- **h (counted)**: a fight row — each kill objective's wins (a drop's: the units left × the kills a unit) × the seconds a win × the members, at its best admitted option (held, else today's crafts, else fifty); an island, kitchen, alchemy or obsidian row — the hours its own steps took in the 21-day road with it listed (`road-b-<v>.jsonl`, B). The **pts/h** column divides by it where there is one, else by the planner's.");
o.push("- **gold**: the fares the listing's road paid above the stage as it stands, the NPCs' prices of what it buys, the potions a win of its fight (counted, brewed by Third).");
o.push("- **those hours bring today**: what an hour of that hand brings on 105's road: a 50's task (1,478 gold, 4.17 coins an hour — 104's journal measure) or a training's kill; Second's and Fourth's fallbacks nothing; Third's the kitchen.");
o.push("");
// A.1 the fights
o.push("## A.1 The fights", "");
o.push("Each cell: p, the seconds a win, the potions a win (alone: the forecast's `used`; a party: its members' `use`); — none (a non-boss takes no party: the game answers 486). **held**: what the bank, bags and heroes hold, the planner's own solves (`reach.ts fightRec`: a fight alone drinks only what a fight alone may; `party.ts partyPlan(…, \"held\")`: the bank's potions priced at their chain, `kitSec`). **today** / **fifty**: the same solves with every wearable the three crafts make at 46/48/41 (50/50/50), item level 30 up, banked beside (six copies a ring, three the rest), wherever its materials come from — C says where. A party's p is the plan the planner would take (`kitBetter`: at the floor, the fewest seconds a win), not the highest p.", "");
o.push("| monster (lvl, type) | kit | First alone | Fifth alone | pair | trio + Second | trio + Third | trio + Fourth |", "|---|---|---|---|---|---|---|---|");
const cell = (r: any): string => (!r ? "—" : `${pc(r.p)}${r.p > 0 ? ` · ${g(r.sec)} s` : ""}${r.p > 0 && potsN(r.pots) ? ` · ${potsN(r.pots).toFixed(1)}` : ""}`);
const easy: string[] = [];
for (const [m, f] of Object.entries<any>(F.fights)) {
  const allWon = KITS.every((k) => Object.values<any>(f.solo[k] ?? {}).every((r) => r.p >= 0.999)) && f.type !== "boss" && f.type !== "raid_boss";
  if (allWon) { easy.push(`${monsterOf(m)?.name ?? m} (${f.level})`); continue; }
  for (const k of KITS) o.push(`| ${k === "held" ? `${monsterOf(m)?.name ?? m} (${f.level}, ${f.type})` : ""} | ${k} | ${cell(f.solo[k]?.First)} | ${cell(f.solo[k]?.Fifth)} | ${["First+Fifth", "First+Fifth+Second", "First+Fifth+Third", "First+Fifth+Fourth"].map((p) => cell(f.party[k]?.[p])).join(" | ")} |`);
}
o.push("", `Won alone at 100% in every kit by both 50s: ${easy.join(", ")}.`, "");
// A.2 the table
o.push("## A.2 The table", "", "| # | code | pts | listed | asks (today) | group | waits for | the fight: held · today · fifty | source · rate | h planner (who) | h counted | pts/h | gold | those hours bring today |", "|---|---|---|---|---|---|---|---|---|---|---|---|---|---|");
rows.forEach((r, i) => o.push(`| ${i + 1} | ${r.code} | ${r.pts} | ${r.listed ? "✓" : ""} | ${r.asks} | ${r.group} | ${r.waits} | ${r.fight} | ${r.source} | ${h1(r.hPlan)} (${r.whoPlan}) | ${r.hCount != null ? `${h1(r.hCount)}: ${r.countWhy}` : "—"} | ${pph(r) ? pph(r).toFixed(3) : "—"} | ${r.gold} | ${r.brings} |`));
// A.3 the sums
o.push("", "## A.3 The sums by group", "", "| group | achievements | points | of them listed |", "|---|---|---|---|");
const groups = [...new Set(rows.map((r) => r.group))].sort();
for (const gg of groups) { const rs = rows.filter((r) => r.group === gg); o.push(`| ${gg} | ${rs.map((r) => r.code).join(", ")} | ${rs.reduce((t, r) => t + r.pts, 0)} | ${rs.filter((r) => r.listed).reduce((t, r) => t + r.pts, 0)} |`); }
o.push(`| **all** | ${rows.length} | **${rows.reduce((t, r) => t + r.pts, 0)}** | ${rows.filter((r) => r.listed).reduce((t, r) => t + r.pts, 0)} |`);
// A.4 the best by points an hour
o.push("", "## A.4 The best by points an hour (what passes: not U, not X, not K — C: no K set can be made)", "", "| # | code | pts | group | h | pts/h |", "|---|---|---|---|---|---|");
rows.filter((r) => !/^[UXK]/.test(r.group) && pph(r) > 0).sort((a, b) => pph(b) - pph(a)).slice(0, 15).forEach((r, i) => o.push(`| ${i + 1} | ${r.code} | ${r.pts} | ${r.group} | ${h1(hOf(r))} | ${pph(r).toFixed(3)} |`));
console.log(o.join("\n"));
