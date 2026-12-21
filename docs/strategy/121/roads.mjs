// Task 121 (B): the forward roads' tables (road.mts's jsonl in D:/Temp/ammo-121/roads/) — the points at each day's end, the day each
// tracked code completes, the hours by hero and rule.   node docs/strategy/121/roads.mjs [name …]
import { readFileSync, existsSync } from "node:fs";
const DIR = "D:/Temp/ammo-121/roads";
const names = process.argv.slice(2).length ? process.argv.slice(2) : ["base", "book", "alch", "both", "brew", "heart"];
const DAYS = ["2026-12-23", "2026-12-26", "2026-12-28", "2026-12-31", "2027-01-03", "2027-01-07", "2027-01-11", "2027-01-15", "2027-01-19"];
const out = { points: [], done: {}, hours: {} };
for (const n of names) {
  const f = `${DIR}/${n}.jsonl`;
  if (!existsSync(f)) continue;
  const L = readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
  const days = L.filter((r) => r.k === "day");
  const at = (d) => days.find((r) => r.day === d)?.points ?? "";
  const last = days[days.length - 1];
  out.points.push(`| ${n} | ${DAYS.map(at).join(" | ")} | ${last?.day ?? ""} ${last?.points ?? ""} |`);
  // a code's day: the first day its objectives all stand at their totals
  for (const r of days) for (const [code, obs] of Object.entries(r.obj ?? {})) {
    const full = obs.length && obs.every((o) => { const m = /:(-?[\d.]+)\/(\d+)$/.exec(o); return m && Number(m[1]) >= Number(m[2]); });
    if (full) { out.done[code] ??= {}; out.done[code][n] ??= r.day; }
  }
  const h = {};
  for (const r of L) if (r.k === "step" && r.hours) { const k = `${r.who}:${r.rule}${r.code ? ":" + r.code : r.monster ? ":" + r.monster : ""}`; h[k] = (h[k] ?? 0) + r.hours; }
  out.hours[n] = Object.entries(h).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, v]) => `${k} ${Math.round(v)}`).join(", ");
}
console.log(`| road | ${DAYS.map((d) => d.slice(5)).join(" | ")} | last |`);
console.log(`|---|${DAYS.map(() => "---").join("|")}|---|`);
console.log(out.points.join("\n"));
console.log("\n| code | " + names.join(" | ") + " |");
for (const [c, v] of Object.entries(out.done)) console.log(`| ${c} | ${names.map((n) => v[n]?.slice(5) ?? "—").join(" | ")} |`);
console.log("");
for (const [n, s] of Object.entries(out.hours)) console.log(`${n}: ${s}`);
