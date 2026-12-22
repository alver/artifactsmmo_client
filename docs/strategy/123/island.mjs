// Task 123 (F.4, G): the island's kill steps as played, from the journal (read-only): one row a step, its ticks' fights, potions and fares.
//   node docs/strategy/123/island.mjs 2026-12-21T18:40:00Z logs/journal/2026-12-21.jsonl logs/journal/2026-12-22.jsonl
import { readFileSync } from "node:fs";
const [from, ...files] = process.argv.slice(2), T = Date.parse(from);
const rows = files.flatMap((f) => readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l))).filter((r) => Date.parse(r.t) >= T);
const steps = [];
for (const r of rows) if (r.k === "step" && ["sandwarden", "dusk_beetle", "sea_marauder", "grimlet", "desert_scorpion", "efreet_sultan"].includes(r.work?.monster) && !r.party) steps.push({ key: `pl:${r.key}`, t: r.t, who: r.who, m: r.work.monster, units: r.units, h: r.h, win: /(\d+) s a win/.exec(r.why)?.[1], wd: r.wd, won: 0, lost: 0, s: 0, drunk: {}, gold: 0, end: "" });
// a key repeats (…#1): the last step under it begun by then
const of = (k, t) => steps.filter((x) => (k === x.key || k?.startsWith(`${x.key}:`)) && x.t <= t).at(-1);
for (const r of rows) {
  if (r.k === "tick") { const s = of(r.key, r.t); if (!s) continue; s.s += r.m.s; s.won += r.m.won ?? 0; s.lost += r.m.lost ?? 0; for (const [c, q] of Object.entries(r.m.drunk ?? {})) s.drunk[c] = (s.drunk[c] ?? 0) + q; }
  if (r.k === "loss") { const s = of(r.item, r.t); if (s) { s.lostN = (s.lostN ?? 0) + 1; s.p = r.p; } }
  if (r.k === "spend" && r.what === "fare") { const s = of(r.for, r.t); if (s) s.gold += r.q; }
  if (r.k === "end") { const s = of(`pl:${r.key}`, r.t); if (s) { s.s = r.m?.s ?? 0; s.won = r.m?.won ?? 0; s.drunk = r.m?.drunk ?? {}; } if (s) s.end = `${r.out ?? r.how ?? r.result ?? ""} ×${r.units ?? r.done ?? "?"} ${String(r.why ?? "").slice(0, 90)}`; }
}
const sum = {};
for (const s of steps) {
  console.log(`${s.t.slice(5, 16)} ${s.who} ${s.m} planned ×${s.units} (${s.h} h) → won ${s.won}, lost ${s.lostN ?? s.lost}, ${Math.round(s.s / 60)} min, drunk ${JSON.stringify(s.drunk)}, fares ${s.gold}; ${s.end}`);
  const x = (sum[s.m] ??= { trips: 0, won: 0, lost: 0, sec: 0, gold: 0, drunk: 0 });
  x.trips++; x.won += s.won; x.lost += s.lostN ?? s.lost; x.sec += s.s; x.gold += s.gold; x.drunk += Object.values(s.drunk).reduce((a, b) => a + b, 0);
}
for (const [m, x] of Object.entries(sum)) console.log(`${m}: ${x.trips} trips, ${x.won} won, ${x.lost} lost, ${(x.won / x.trips).toFixed(1)} kills a trip, ${(x.drunk / Math.max(1, x.won)).toFixed(1)} potions a kill, ${Math.round(x.gold / Math.max(1, x.won))} gold a kill, ${Math.round(x.sec / Math.max(1, x.won))} s a kill`);
