// Task 108 (the rehearsal's table): docs/strategy/107/rehearse.mts's runs side by side — the five combat levels and the gold by
// day, the blocks standing at the start, the farm's hours by boss (the leader's steps), the day secure_the_island is done and the
// day each craft reaches 50.
//   node --import tsx docs/strategy/108/table.mts <label>=<run.jsonl>=<world.json> …
import { readFileSync } from "node:fs";
type Rec = Record<string, any>;
const NAMES = ["First", "Second", "Third", "Fourth", "Fifth"], CRAFTS = ["weaponcrafting", "gearcrafting", "jewelrycrafting"];
const runs = process.argv.slice(2).map((a) => { const [label, file, world] = a.split("="); return { label, recs: readFileSync(file, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l) as Rec), world: JSON.parse(readFileSync(world, "utf8")).world as Rec }; });
const fmt = (x: number, d = 0): string => x.toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d });
const dd = (d: string): string => d.slice(5);
const at = (iso?: string): string => (iso ? iso.slice(5, 16).replace("T", " ") : "—");
console.log(`| run | blocks standing at the start | the farm, h by boss (kills) | secure_the_island done | crafts at 50 (w/g/j) | combat at the end F/S/T/Fo/Fi | gold at the end |\n|---|---|---|---|---|---|---|`);
for (const { label, recs, world } of runs) {
  const steps = recs.filter((r) => r.k === "step"), days = recs.filter((r) => r.k === "day"), done = recs.find((r) => r.k === "done");
  const blocks = Object.entries(world.blocked ?? {}).filter(([, b]: [string, any]) => b.until > world.now).map(([k]) => k);
  const byBoss = new Map<string, { h: number; n: number }>();
  for (const s of steps) if (s.rule === "farm" && s.party?.[0] === s.who) { const b = byBoss.get(s.monster) ?? { h: 0, n: 0 }; b.h += s.hours || 0; b.n += s.units || 0; byBoss.set(s.monster, b); }
  const isle = (done?.completed ?? []).find((c: Rec) => c.code === "secure_the_island")?.at;
  console.log(`| ${label} | ${blocks.length} (${[...new Set(blocks.map((k) => k.slice(0, k.indexOf("@"))))].join(", ") || "none"}) | ${[...byBoss].map(([m, b]) => `${m} ${fmt(b.h, 1)} (${fmt(b.n)})`).join(", ") || "none"} | ${at(isle)} | ${CRAFTS.map((c) => dd(days.find((d) => d.crafts[c] >= 50)?.day ?? "—")).join(" / ")} | ${done ? NAMES.map((n) => done.levels[n][0]).join("/") : "—"} | ${done ? fmt(done.gold) : "—"} |`);
}
console.log();
console.log(`| day | ${runs.map((r) => `${r.label}: combat F/S/T/Fo/Fi · gold`).join(" | ")} |\n|---|${runs.map(() => "---").join("|")}|`);
const allDays = [...new Set(runs.flatMap((r) => r.recs.filter((x) => x.k === "day").map((x) => x.day as string)))].sort();
for (const day of allDays) console.log(`| ${dd(day)} | ${runs.map((r) => { const d = r.recs.find((x) => x.k === "day" && x.day === day); return d ? `${NAMES.map((n) => d.levels[n]?.[0]).join("/")} · ${fmt(d.gold)}` : "—"; }).join(" | ")} |`);
