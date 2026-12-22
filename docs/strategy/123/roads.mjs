// Task 123 (proof 3): the roads of docs/strategy/122/road.mts side by side — points by day, the counters of D and E by day, the hours each
// hero spends on a task, its fallback and the stage's `hands`, and the tasks turned in.
//   node docs/strategy/123/roads.mjs D:/Temp/ammo-123/road-base.jsonl …
import { readFileSync } from "node:fs";
const at = (t) => new Date(t).toISOString().slice(5, 16).replace("T", " ");
for (const f of process.argv.slice(2)) {
  const rs = readFileSync(f, "utf8").trim().split("\n").flatMap((l) => { try { return [JSON.parse(l)]; } catch { return []; } });
  const days = rs.filter((r) => r.k === "day"), steps = rs.filter((r) => r.k === "step"), h = {};
  for (const s of steps) if (["task", "fallback", "hand"].includes(s.rule)) h[`${s.who} ${s.rule}`] = (h[`${s.who} ${s.rule}`] ?? 0) + (s.hours ?? 0);
  console.log(`\n## ${f.split(/[\\/]/).pop()} — ${steps.length} steps to ${at(Math.max(...steps.map((s) => s.end ?? 0)))}Z`);
  console.log(`points: ${days.map((d) => `${d.day.slice(5)} ${d.points}`).join(" · ")}`);
  for (const c of ["tasks_coins_fan", "magic_harvester", "elementary_book", "closing_the_gate", "heartbound"]) console.log(`${c}: ${days.map((d) => (d.obj?.[c] ?? []).map((o) => o.split(":").pop()).join(" ")).join(" · ")}`);
  console.log(`hours: ${Object.entries(h).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v.toFixed(1)}`).join(", ")}`);
  const ev = {}; for (const e of rs.filter((r) => r.k === "ev")) (ev[`${e.who} ${e.code}`] ??= [0, 0]), (ev[`${e.who} ${e.code}`][0] += e.actions), (ev[`${e.who} ${e.code}`][1] += e.hours);
  console.log(`events: ${Object.entries(ev).filter(([k]) => /magic|island/.test(k)).map(([k, [a, x]]) => `${k} ${Math.round(a)} in ${x.toFixed(1)} h`).join(", ")}`);
  for (const m of ["sandwarden", "dusk_beetle"]) { const k = steps.filter((s) => s.kind === "kill" && s.monster === m && !String(s.key).startsWith("event:")); if (k.length) console.log(`${m}: ${k.length} steps, ${Math.round(k.reduce((t, s) => t + s.units, 0))} kills, ${(k.reduce((t, s) => t + s.units, 0) / k.length).toFixed(1)} a step, ${Math.round(k.reduce((t, s) => t + (s.fare ?? 0), 0))} gold of fares`); }
}
