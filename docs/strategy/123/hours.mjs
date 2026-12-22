// Task 123 (D, E): each hero's hours by its step's rule, a day, and the tasks turned in — from the journal.
//   node docs/strategy/123/hours.mjs logs/journal/2026-12-21.jsonl …
import { readFileSync } from "node:fs";
const H = {}, tasks = {}, open = {}, falls = {};
for (const f of process.argv.slice(2)) {
  const day = f.match(/\d{4}-\d\d-\d\d/)[0];
  for (const l of readFileSync(f, "utf8").split("\n")) {
    if (!l) continue;
    const r = JSON.parse(l);
    if (r.k === "step") open[r.who] = r;
    if (r.k !== "end") continue;
    const s = open[r.who], rule = s?.key === r.key ? s.rule ?? "?" : "?", h = (r.wall ?? r.ran ?? 0) / 3600, d = ((H[day] ??= {})[r.who] ??= {});
    d[rule] = (d[rule] ?? 0) + h;
    if (rule === "fallback") { const k = `${r.who} ${r.key.split("@")[0]}`; falls[k] = (falls[k] ?? 0) + h; }
    const c = r.m?.dep?.tasks_coin ?? 0;
    if (r.m?.n?.task) ((tasks[day] ??= {})[r.who] = (tasks[day][r.who] ?? 0) + (c > 0 ? 1 : 0));
  }
}
for (const day in H) {
  console.log(day, "tasks turned in:", JSON.stringify(tasks[day] ?? {}));
  for (const who of Object.keys(H[day]).sort()) console.log(`  ${who}: ${Object.entries(H[day][who]).sort((a, b) => b[1] - a[1]).map(([k, h]) => `${k} ${h.toFixed(1)}`).join(", ")}`);
}
console.log("fallback:", Object.entries(falls).map(([k, h]) => `${k} ${h.toFixed(1)} h`).join(", ") || "none");
