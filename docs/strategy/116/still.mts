// Task 116 (B): what stands still — every listed open achievement (stage 5 as it stands), its counter by day over the journal's
// last 7 days (the 00:00 UTC snapshots, logs/world/<day>.json, and the copy's World), the hero-hours that went to it (each `end`'s
// running seconds of a step whose target or parent is one of its objectives, and each event interrupt at its content), and the
// hours of the hero that would do it by the rule that took them, with the rule's most frequent why (Fourth first).
//   node --import tsx docs/strategy/116/still.mts > docs/strategy/116/still.md
import { readFileSync } from "node:fs";
const snap = JSON.parse(readFileSync("docs/strategy/116/world.json", "utf8"));
const t0 = Date.parse(snap.t), from = t0 - 7 * 864e5;
const DAY = 864e5;
const days: string[] = [];
for (let d = Math.floor(from / DAY) * DAY; d <= t0; d += DAY) days.push(new Date(d).toISOString().slice(0, 10));
const s5 = snap.world.stages.find((s: any) => s.name.startsWith("5"));
const isDone = (a: any): boolean => !!a.completed_at || a.objectives.every((o: any) => o.progress >= o.total);
const open = snap.world.achievements.filter((a: any) => !isDone(a) && s5.achievements.includes(a.code));
// an event's content → the listed achievements it moves
const EVENT_OF: Record<string, string[]> = { strange_apparition: ["strange_miner"], magic_apparition: ["magic_lumberjack", "magic_harvester"], cult_of_darkness: ["its_malefic"], out_of_the_ground: ["the_worm_turns", "around_the_world"] };
// the hero whose work it is, by the planner's lanes: its rules' hours are B's "what stood above"
const HAND: Record<string, string> = { master_miner: "Fourth", adamantite_mastery: "Fourth", shining_secrets: "Fourth", master_fisherman: "Third", catch_and_cook: "Third", magic_lumberjack: "Second", magic_harvester: "Second", strange_miner: "Fourth" };
const recs: any[] = [];
for (const d of days) for (const l of readFileSync(`logs/journal/${d}.jsonl`, "utf8").split("\n")) { if (!l) continue; try { const r = JSON.parse(l); if (Date.parse(r.t) <= t0) recs.push(r); } catch {} }
const step = new Map<string, any>();
type Book = Record<string, Record<string, number>>; // key → day → hours
const add = (b: Book, k: string, day: string, h: number): void => { (b[k] ??= {})[day] = (b[k][day] ?? 0) + h; };
const toAch: Book = {}, byRule: Book = {}, whys = new Map<string, Map<string, number>>();
const evAt: Record<string, string[]> = {};
for (const r of recs) {
  const day = r.t.slice(0, 10);
  if (r.k === "step") step.set(r.key, r);
  if (r.k === "end" && Date.parse(r.t) >= from) {
    const s = step.get(r.key);
    const h = (r.ran ?? r.m?.s ?? 0) / 3600;
    for (const a of open) if (s && [s.target, s.parent].some((x: unknown) => typeof x === "string" && x.startsWith(`ach:${a.code}:`))) add(toAch, `${a.code}|${r.who}`, day, h);
    const rule = s?.rule ?? "?";
    add(byRule, `${r.who}|${rule}`, day, h);
    if (s?.why) { const w = String(s.why).replace(/\d[\d,.]*/g, "N").slice(0, 150); const m = whys.get(`${r.who}|${rule}`) ?? whys.set(`${r.who}|${rule}`, new Map()).get(`${r.who}|${rule}`)!; m.set(w, (m.get(w) ?? 0) + h); }
  }
  if (r.k === "int-end" && r.cls === "event" && Date.parse(r.t) >= from) {
    const code = String(r.what ?? "").split("@")[0];
    for (const a of EVENT_OF[code] ?? []) add(toAch, `${a}|${r.who} (event)`, day, (r.s ?? r.m?.s ?? 0) / 3600);
  }
  if (r.k === "event" && Date.parse(r.t) >= from && EVENT_OF[r.code]) { const k = `${r.code}@${r.key?.split("@")[1]?.slice(5, 16)}`; const v = String(r.verdict ?? ""); (evAt[k] ??= []).push(v); }
}
const counters = (day: string): Map<string, string> => {
  const out = new Map<string, string>();
  try {
    const w = JSON.parse(readFileSync(`logs/world/${day}.json`, "utf8")).world;
    for (const a of open) { const x = w.achievements.find((y: any) => y.code === a.code); out.set(a.code, x ? x.objectives.map((o: any) => o.progress.toLocaleString("en-US")).join("/") : "—"); }
  } catch {}
  return out;
};
const D = days.slice(1);
const f1 = (x: number | undefined): string => (!x || x < 0.05 ? "·" : x.toFixed(1));
const o: string[] = [];
o.push("# 116 B — what stands still", "");
o.push(`Written by \`docs/strategy/116/still.mts\` from the journal (\`logs/journal/\`, ${new Date(from).toISOString().slice(0, 16)} → ${snap.t.slice(0, 16)} UTC, the copy's last line) and the 00:00 UTC snapshots (\`logs/world/\`). Stage 5 lists ${open.length} open achievements.`, "");
o.push("## B.1 The counters at 00:00 UTC, and the copy", "", `| code | ${D.map((d) => d.slice(5)).join(" | ")} | the copy |`, `|---|${D.map(() => "---").join("|")}|---|`);
const C = D.map(counters);
for (const a of open) o.push(`| ${a.code} | ${C.map((c) => c.get(a.code) ?? "—").join(" | ")} | ${a.objectives.map((x: any) => x.progress.toLocaleString("en-US")).join("/")} of ${a.objectives.map((x: any) => x.total.toLocaleString("en-US")).join("/")} |`);
o.push("", "## B.2 The hero-hours that went to each (a step on one of its objectives or for one, an event's trip at its content)", "", `| code · hero | ${D.map((d) => d.slice(5)).join(" | ")} | sum |`, `|---|${D.map(() => "---").join("|")}|---|`);
for (const [k, v] of Object.entries(toAch).sort()) o.push(`| ${k.replace("|", " · ")} | ${D.map((d) => f1(v[d])).join(" | ")} | ${f1(Object.values(v).reduce((t, x) => t + x, 0))} |`);
o.push("", "Events at their content in the 7 days (`event` records, the last verdict of each spawn):", "");
for (const [k, vs] of Object.entries(evAt)) o.push(`- ${k}: ${vs.at(-1)!.slice(0, 260)}`);
o.push("", "## B.3 Where the hand's hours went instead (each rule's hours by day; its most frequent why, numbers as N)", "");
for (const who of ["Fourth", "Third", "Second"]) {
  o.push(`### ${who}`, "", `| rule | ${D.map((d) => d.slice(5)).join(" | ")} | sum | the why it gave most |`, `|---|${D.map(() => "---").join("|")}|---|---|`);
  const keys = Object.keys(byRule).filter((k) => k.startsWith(`${who}|`)).sort((a, b) => Object.values(byRule[b]).reduce((t, x) => t + x, 0) - Object.values(byRule[a]).reduce((t, x) => t + x, 0));
  for (const k of keys) { const v = byRule[k], tot = Object.values(v).reduce((t, x) => t + x, 0); if (tot < 0.3) continue; const w = [...(whys.get(k) ?? new Map()).entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? ""; o.push(`| ${k.split("|")[1]} | ${D.map((d) => f1(v[d])).join(" | ")} | ${f1(tot)} | ${w.replace(/\|/g, "/")} |`); }
  o.push("");
}
// B.4: what moves each — read from B.1–B.3, the scratch service's cascades (lines.md) and the probe (probe.mts); sized, not built
o.push("## B.4 What moves each", "", "| code | why it stands | what moves it |", "|---|---|---|");
for (const [c, why, move] of [
  ["master_miner (2): 1,443 ore, 10.8 h of Fourth (26.8 s an ore, the journal)", "Fourth's 7 days: `need` 92.7 h (Mithril Ore and Bars: gearcrafting 49 → 50 to 12-15, then jewelrycrafting 43 → 44), the farm 23.7 h (the Lich and the Priestess, Fourth the listed third), on it 9.0 h — 12-14 and 12-15 00:10, the hours `need` had none. The scratch service's cascade (run `gs6u`): `need` (Mithril Bar) → `need` (Mithril Ore) → `need` (jewelrycrafting 50) → `today` master_miner: rule 9 above rule 13.", "**R1** (small): a listed objective a worker can take whose achievement ends within N h (12) at its measured rate goes ahead of `need`; with **R2** (small): `achHours` prices an island gather from the island's bank when it is open (54 h now against 10.8 h measured; `short`'s 6 h never sees it). No stage line alone: jewelrycrafting held at 43 hands Fourth to weaponcrafting's Mithril Bars (the probe), both crafts held (46, 43) take Fifth off the Dark Essence to its task."],
  ["adamantite_mastery (1): 500 bars; 4,507 ore banked (450 bars)", "0 h in 7 days. `short`'s wholeNow asks the whole 500 (5,000 ore) and stands below `need` (rule 11 < 9) — in the cascade it comes after master_miner and shining_secrets.", "master_miner's ore makes it whole (5,950); then R1 (wholeNow ahead of `need`): 3.5 h of smelts."],
  ["shining_secrets (3): 2 Alexandrite; 27 stones banked (24 a gem)", "0 h in 7 days: the first gem lies in the bank, wholeNow asks both (48 stones); the second's 21 stones are 1 in 200 of the ore (master_miner's 1,443 bring ~7).", "R1 on its ore (~2,800 gathers beyond master_miner's ≈ 21 h; once on the island `isle` keeps Fourth on it — the base road's 18 h of `today: Alexandrite Stone`); the first gem at once with R1's wholeNow read per craft (a partial craft is no candidate today)."],
  ["master_fisherman (2), catch_and_cook (2)", "Listed 12-16 10:44: Third on it 2.8 h since (`isle`, `today`); 439 swordfish banked by 14:24. The cook is blocked to 17:29 (\"no Swordfish (need 1) … in bag + bank\": tried before a fish).", "Nothing: they move (115 E: both by 12-18)."],
  ["magic_lumberjack (2), magic_harvester (3): the Magic Apparition", "12-14 14:37: \"members: none; not: First — gate: woodcutting 24 < 35, Second — in a party's step, … Fourth — in a party's step\" (the farm held the one woodcutter of 35+); 12-16 08:18 Second gathered 1.0 h (after the 00:00 counter).", "**R3** (small): the farm does not pull a listed event's only admitted member while its spawn is up (events.ts, farm.md)."],
  ["strange_miner (2)", "+124 (12-13), +185 (12-14) at the Strange Apparition: 979 left, ~5 spawns.", "Nothing: it moves."],
  ["its_malefic (4)", "The Cult of Darkness's shards (1 in 50): 12 of 24, +5 on 12-13; 2 spawns in 7 days.", "Nothing: it moves."],
  ["queen_of_the_enchanted_forest (3)", "The raid's pixies, ~5 a window: 40 of 75 (~7 windows, about 01-01).", "Nothing: it moves."],
  ["the_worm_turns (3), around_the_world (5)", "The Duskworm (out_of_the_ground, ~56 h): the next ~12-16 21:30 (112: First, Fourth, Fifth, 100%); the empress for the last 5.", "Tonight's spawn; the empress asks the 50s' kit (111 C.4)."],
] as [string, string, string][]) o.push(`| ${c} | ${why} | ${move} |`);
console.log(o.join("\n"));
