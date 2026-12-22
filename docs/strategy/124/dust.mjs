// Task 124 (F.3, F.4): the Star Dust by kind of work, from the journal (logs/journal/<day>.jsonl, read only): each step's end (its `got`, its
// seconds, its fights and gathers) joined to its `step` record (rule, work kind), and the interrupts' ends (event trips, raids) by class.
//   node docs/strategy/124/dust.mjs [from ISO] [to ISO]
import { readFileSync, existsSync } from "node:fs";
const FROM = Date.parse(process.argv[2] ?? "2026-12-18T12:00:00Z"), TO = Date.parse(process.argv[3] ?? new Date().toISOString());
const days = []; for (let t = FROM - 864e5; t <= TO + 864e5; t += 864e5) days.push(new Date(t).toISOString().slice(0, 10));
const recs = days.flatMap((d) => existsSync(`logs/journal/${d}.jsonl`) ? readFileSync(`logs/journal/${d}.jsonl`, "utf8").split("\n").filter(Boolean).flatMap((l) => { try { return [JSON.parse(l)]; } catch { return []; } }) : [])
  .filter((r) => { const t = Date.parse(r.t); return t >= FROM && t <= TO; });
const steps = new Map();
for (const r of recs) if (r.k === "step") steps.set(`${r.who}|${r.key}`, r);
const by = new Map(), add = (k, s, dust, f, g) => { const x = by.get(k) ?? { s: 0, dust: 0, f: 0, g: 0, n: 0 }; x.s += s; x.dust += dust; x.f += f; x.g += g; x.n++; by.set(k, x); };
let all = { dust: 0, f: 0, g: 0 };
for (const r of recs) {
  if (r.k !== "end" && r.k !== "int-end") continue;
  const m = r.m ?? {}, dust = m.got?.star_dust ?? 0, f = m.n?.fight ?? 0, g = m.n?.gathering ?? 0, s = m.s ?? 0;
  all.dust += dust; all.f += f; all.g += g;
  const st = steps.get(`${r.who}|${r.key}`);
  const kind = r.k === "int-end" ? `interrupt ${r.cls}` : `${st?.rule ?? "?"} (${st?.work?.kind ?? "?"})`;
  add(kind, s, dust, f, g);
}
const h = (TO - FROM) / 3.6e6;
console.log(`from ${new Date(FROM).toISOString()} to ${new Date(TO).toISOString()} (${h.toFixed(1)} h): dust ${all.dust} from ${all.f} fights and ${all.g} gathers — ${(100 * all.dust / Math.max(1, all.f + all.g)).toFixed(2)} per 100 actions; ${(all.dust / h).toFixed(1)} an hour, ${(24 * all.dust / h).toFixed(0)} a day`);
console.log("| kind of work | hero-hours | dust | dust an hour | fights an hour | gathers an hour |\n|---|---:|---:|---:|---:|---:|");
for (const [k, x] of [...by].sort((a, b) => b[1].s - a[1].s)) if (x.s > 1800) console.log(`| ${k} | ${(x.s / 3600).toFixed(1)} | ${x.dust} | ${(x.dust / (x.s / 3600)).toFixed(2)} | ${(x.f / (x.s / 3600)).toFixed(0)} | ${(x.g / (x.s / 3600)).toFixed(0)} |`);
