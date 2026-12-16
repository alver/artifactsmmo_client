// Task 118 (proof 3), 117's lines.mjs: a zero-call scratch run's lines (svc.sh) — each hero's first decision after the boot, then every rule and target it
// fell to as the mock refused each step and the planner blocked it (the candidate order, rule by rule). Prints markdown.
//   node docs/strategy/118/lines.mjs D:/Temp/ammo-118/run-<name> [<title>]
import { readFileSync } from "node:fs";
const dir = process.argv[2], title = process.argv[3] ?? dir;
const L = readFileSync(`${dir}/logs/journal/2026-12-16.jsonl`, "utf8").split("\n").filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return {}; } });
const boot = L.findLastIndex((r) => r.k === "boot");
const after = L.slice(boot);
const o = [`### ${title}`, "", `Boot ${after[0]?.t} (run \`${after[0]?.run}\`); ${after.filter((r) => r.k === "nostep").length} \`nostep\` records.`, "", "| hero | first decision: [rule] key — why | then, as each step was refused and blocked |", "|---|---|---|"];
for (const who of ["First", "Second", "Third", "Fourth", "Fifth"]) {
  const s = after.filter((r) => r.k === "step" && r.who === who);
  const seen = new Set(), cascade = [];
  for (const r of s.slice(1)) { const k = `${r.rule} ${r.target}`; if (seen.has(k)) continue; seen.add(k); cascade.push(`[${r.rule}] ${r.target}`); }
  o.push(`| ${who} | ${s[0] ? `[${s[0].rule}] ${s[0].key} — ${String(s[0].why).replace(/\|/g, "/")}` : "—"} | ${cascade.slice(0, 8).join(" → ")} |`);
}
console.log(o.join("\n") + "\n");
