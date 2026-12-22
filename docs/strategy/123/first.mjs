// Task 123: each hero's first step and the rules after it, the events and the steps not found, of the zero-call runs (svc.sh)
import { readFileSync } from "node:fs";
for (const n of ["plain", "lines"]) {
  const L = readFileSync(`D:/Temp/ammo-123/svc/run-${n}/logs/journal/2026-12-22.jsonl`, "utf8").split("\n").filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return {}; } });
  const a = L.slice(L.findLastIndex((r) => r.k === "boot"));
  const k = {}; for (const r of a) k[r.k] = (k[r.k] ?? 0) + 1;
  console.log(`== ${n}: boot ${a[0].t}`, JSON.stringify(k));
  for (const who of ["First", "Second", "Third", "Fourth", "Fifth"]) { const s = a.filter((r) => r.k === "step" && r.who === who); console.log(` ${who}: ${s[0]?.key} [${s[0]?.rule}] ×${s[0]?.units} ${String(s[0]?.why).slice(0, 260)}`); console.log(`    then ${[...new Set(s.slice(1).map((r) => `[${r.rule}] ${r.target}`))].slice(0, 9).join(" → ")}`); }
  for (const e of a.filter((r) => r.k === "event" || r.k === "nostep" || r.k === "defect" || (r.k === "int" && r.cls === "event"))) console.log("  ", e.k, String(e.line ?? JSON.stringify(e)).slice(0, 500));
}
