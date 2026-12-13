// Task 107 (the rehearsal's table): rehearse.mts's runs side by side — the five combat levels by day, the day each craft reaches
// 50, the points by day, each character's hours by rule, the potions (the bank's by day; brewed: the alchemy crafts' units; bought:
// none, the model has no market), Third's kitchen hours and the cooked stock's low, the gold and the tasks coins by day,
// secure_the_island's kills a spawn, the day master_miner's three are done, and the farm's steps (boss, members, hours).
//   node --import tsx docs/strategy/107/table.mts <label>=<run.jsonl> …
import { readFileSync } from "node:fs";
(globalThis as { localStorage?: unknown }).localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 };
const { setDataReader } = await import("../../../src/catalog/load");
const { loadCatalog, item } = await import("../../../src/catalog");
setDataReader(async (n) => JSON.parse(readFileSync(`public/data/${n}.json`, "utf8")));
await loadCatalog();
type Rec = Record<string, any>;
const runs = process.argv.slice(2).map((a) => { const [label, file] = a.split("="); return { label, recs: readFileSync(file, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l) as Rec) }; });
const NAMES = ["First", "Second", "Third", "Fourth", "Fifth"], CRAFTS = ["weaponcrafting", "gearcrafting", "jewelrycrafting"];
const fmt = (x: number, d = 0): string => x.toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d });
const say = (s = ""): void => console.log(s);
const potion = (c?: string): boolean => !!c && item(c)?.type === "utility" && item(c)?.craft?.skill === "alchemy";
const dd = (d: string): string => d.slice(5);
for (const { label, recs } of runs) {
  const days = recs.filter((r) => r.k === "day"), steps = recs.filter((r) => r.k === "step"), done = recs.find((r) => r.k === "done");
  say(`## ${label}${done ? "" : " (not finished)"}`);
  say();
  say(`| day | combat F/S/T/Fo/Fi | points | weapon/gear/jewel | gold | coins | cooked k HP | island kills |`);
  say(`|---|---|---|---|---|---|---|---|`);
  for (const d of days) say(`| ${dd(d.day)} | ${NAMES.map((n) => d.levels[n]?.[0]).join("/")} | ${d.points} | ${CRAFTS.map((c) => d.crafts[c]).join("/")} | ${fmt(d.gold)} | ${d.coins} | ${fmt(d.cooked / 1000)} | ${d.isle} |`);
  const at50 = CRAFTS.map((c) => `${c} ${dd(days.find((d) => d.crafts[c] >= 50)?.day ?? "—")}`).join(", ");
  say();
  say(`- **crafts at 50** (the day it is first seen at a midnight): ${at50}${done ? `; **at the end**: points ${done.points} (from ${done.start}), combat ${NAMES.map((n) => done.levels[n][0]).join("/")}, crafts ${CRAFTS.map((c) => done.crafts[c]).join("/")}, gold ${fmt(done.gold)}, coins ${done.coins}` : ""}`);
  const hours = new Map<string, Map<string, number>>();
  for (const s of steps) { if (!s.who) continue; const m = hours.get(s.who) ?? new Map(); m.set(s.rule ?? "event", (m.get(s.rule ?? "event") ?? 0) + (s.hours || 0)); hours.set(s.who, m); }
  say(`- **hours by rule**: ${NAMES.map((n) => `${n}: ${[...(hours.get(n) ?? new Map())].sort((a, b) => b[1] - a[1]).filter(([, h]) => h >= 1).map(([r, h]) => `${r} ${fmt(h)}`).join(", ")}`).join("; ")}`);
  const brewed = new Map<string, number>();
  for (const s of steps) if (potion(s.code) && (s.kind === "craft" || s.kind === "train")) brewed.set(s.code, (brewed.get(s.code) ?? 0) + (s.units || 0));
  const p0 = days[0]?.potions ?? {}, p1 = days[days.length - 1]?.potions ?? {};
  const codes = [...new Set([...Object.keys(p0), ...Object.keys(p1), ...brewed.keys()])].filter((c) => (p0[c] ?? 0) + (p1[c] ?? 0) + (brewed.get(c) ?? 0) > 0).sort();
  say(`- **potions** (bank first midnight → last; brewed; drunk = first + brewed − last; bought 0): ${codes.map((c) => `${item(c)?.name} ${fmt(p0[c] ?? 0)} → ${fmt(p1[c] ?? 0)}, +${fmt(brewed.get(c) ?? 0)}, −${fmt((p0[c] ?? 0) + (brewed.get(c) ?? 0) - (p1[c] ?? 0))}`).join("; ")}`);
  const kitchen = steps.filter((s) => s.who === "Third" && s.rule === "cook").reduce((t, s) => t + (s.hours || 0), 0);
  const low = Math.min(...steps.map((s) => s.cooked ?? Infinity), ...days.map((d) => d.cooked ?? Infinity));
  say(`- **Third's kitchen**: ${fmt(kitchen)} h of cook steps; the cooked stock's low ${fmt(low / 1000)}k HP`);
  // the island: secure_the_island's kills as they come, a spawn a run of steps whose kills rose within 3 h of each other
  const rises: { t: number; n: number }[] = [];
  let last = steps[0]?.isle ?? 0;
  for (const s of steps) if ((s.isle ?? last) > last) { rises.push({ t: s.end, n: s.isle - last }); last = s.isle; }
  const spawns: number[] = [];
  let tPrev = -Infinity;
  for (const r of rises) { if (r.t - tPrev > 3 * 3.6e6) spawns.push(0); spawns[spawns.length - 1] += r.n; tPrev = r.t; }
  say(`- **the Sea Marauder**: ${spawns.length ? spawns.map((n) => fmt(n, 1)).join(", ") : "none"} kills a spawn (${fmt(last, 1)} of 50 at the end)`);
  const comp = (done?.completed ?? []) as { code: string; at: string; points: number }[];
  say(`- **master_miner's three**: ${["master_miner", "adamantite_mastery", "shining_secrets"].map((c) => `${c} ${comp.find((x) => x.code === c)?.at.slice(5, 16).replace("T", " ") ?? "—"}`).join(", ")}; **completed**: ${comp.map((x) => `${x.code} ${x.at.slice(5, 10)}`).join(", ") || "none"}`);
  const farm = steps.filter((s) => s.rule === "farm" || (s.rule === "party" && s.party));
  const byBoss = new Map<string, { h: number; n: number; who: Set<string> }>();
  for (const s of farm) if (s.party?.[0] === s.who) { const b = byBoss.get(`${s.rule} ${s.monster}`) ?? { h: 0, n: 0, who: new Set<string>() }; b.h += s.hours || 0; b.n += s.units || 0; for (const m of s.party) b.who.add(m); byBoss.set(`${s.rule} ${s.monster}`, b); }
  say(`- **the parties** (the leader's steps): ${[...byBoss].map(([k, b]) => `${k}: ${fmt(b.h)} h, ${fmt(b.n)} kills, with ${[...b.who].join("/")}`).join("; ") || "none"}`);
  say();
}
