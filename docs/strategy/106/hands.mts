// Task 106 (B): the free hands — the hours a day no dated work, training, kitchen or raid takes on the road of the stage as it
// stands (road-base.jsonl: road.mts, 21 days from the copy), by character and day to 12-27; and against them the listings of A's rows
// those hands could take with no fight to win and no engine change (road-b-<v>.jsonl: each listed from the start, its fares as today
// until the island's bank opens with secure_the_island; road-o-<v>.jsonl: listed from the bank's opening), each against the base.
// A step's hours are cut at midnights (UTC); an event attended inside a step (`ev`) is dated work at the step's start. The raid is not
// in the forward model: its windows (Tue, Thu, Sat, Sun 21:00 UTC) take the journal's measure from the free hours of its three
// members (First, Fifth and the third, Fourth): the five windows of 12-05 → 12-12 lasted 15–28 min, 21 on average, and the pull
// starts 10 min before (party.ts PULL_SEC) — 0.52 h a window.
//   node --import tsx docs/strategy/106/hands.mts --roads <dir> > docs/strategy/106/hands.md
import { existsSync, readFileSync } from "node:fs";
const arg = (k: string): string | undefined => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const ROADS = arg("--roads") ?? "D:/Temp/ammo-106";
const read = (f: string): any[] => (existsSync(f) ? readFileSync(f, "utf8").trim().split("\n").map((l) => JSON.parse(l)) : []);
const t0 = Date.parse(JSON.parse(readFileSync("docs/strategy/106/world.json", "utf8")).t);
const DAY = 864e5, END = Date.parse("2026-12-28T00:00:00Z");
const days: string[] = [];
for (let d = Math.floor(t0 / DAY) * DAY; d < END; d += DAY) days.push(new Date(d).toISOString().slice(0, 10));
const WHO = ["First", "Fifth", "Second", "Third", "Fourth"];
const RAID_H = 0.52, RAID_DOW = new Set([0, 2, 4, 6]), RAIDERS = new Set(["First", "Fifth", "Fourth"]);
const raidDays = days.filter((d) => RAID_DOW.has(new Date(`${d}T00:00:00Z`).getUTCDay()) && Date.parse(`${d}T21:00:00Z`) > t0);
const CLASS: Record<string, string> = {
  fallback: "free", task: "free", cook: "kitchen", "train-kill": "training", "train-ahead": "training", "train-gather": "training", "gate-gather": "training", gate: "training",
  need: "training", train: "training", fed: "training", kit: "training", tool: "training", "craft-ahead": "training", today: "listed", short: "listed", isle: "listed", objective: "listed",
};
const classOf = (s: any): string => (s.who === "Third" && s.rule === "fallback" ? "kitchen" : CLASS[s.rule] ?? (s.rule ? s.rule : "dated"));
type Book = Record<string, Record<string, Record<string, number>>>; // who → day → class → hours
const book = (L: any[]): Book => {
  const b: Book = {};
  const add = (who: string, from: number, to: number, cls: string): void => {
    for (let t = from; t < to;) {
      const d = Math.floor(t / DAY) * DAY, e = Math.min(to, d + DAY), day = new Date(d).toISOString().slice(0, 10);
      ((b[who] ??= {})[day] ??= {})[cls] = (b[who][day][cls] ?? 0) + (e - t) / 3.6e6;
      t = e;
    }
  };
  for (const s of L) if (s.k === "step" && s.hours > 0) add(s.who, s.end - s.hours * 3.6e6, s.end, classOf(s));
  for (const e of L) if (e.k === "ev" && e.hours > 0) add(e.who, e.at, e.at + e.hours * 3.6e6, "dated");
  // the raid takes its window from the free hours first, then from the training
  for (const d of raidDays) for (const w of RAIDERS) { const day = ((b[w] ??= {})[d] ??= {}), take = Math.min(Math.max(0, day.free ?? 0), RAID_H); day.raid = RAID_H; day.free = (day.free ?? 0) - take; day.training = (day.training ?? 0) - (RAID_H - take); }
  return b;
};
const base = read(`${ROADS}/road-base.jsonl`);
const B = book(base);
const f1 = (x: number | undefined): string => (x == null || Math.abs(x) < 0.05 ? "0" : x.toFixed(1));
const g = (x: number): string => Math.round(x).toLocaleString("en-US");
const o: string[] = [];
o.push("# 106 B — the free hands", "");
o.push(`Written by \`docs/strategy/106/hands.mts\` from the forward roads of \`road.mts\` on the live World of ${new Date(t0).toISOString()} (\`world.json\`), 21 days each; \`road-base\` is the stage as it stands (105's road from this copy). Columns:`);
o.push("- **free**: the hours of rule `fallback` (Second: Maple Wood; Fourth: Mithril Ore no craft asks) and of a 50's `task`, less the raid (the raid's window comes off the free hours, else off the training); **training**: `train-kill`, `train-ahead`, `train-gather`, `gate-gather`, `need`, `train`, `fed`, `tool`; **kitchen**: Third's `cook` and its `fallback` (the Salmon the kitchen cooks); **dated**: the events attended inside a step (`ev`); **raid**: 0.52 h a window (Tue, Thu, Sat, Sun 21:00) for First, Fifth and Fourth — the journal's five windows of 12-05 → 12-12 (15–28 min, 21 on average) and the 10-min pull; **listed**: a listed objective's steps (`today`, `short`, `isle`, `objective`).");
o.push("- A step's hours are cut at UTC midnights; 12-13 starts at the copy (11:02).", "");
o.push("## B.1 The free hours a day (the stage as it stands)", "");
o.push(`| day | ${WHO.join(" | ")} |`, `|---|${WHO.map(() => "---").join("|")}|`);
for (const d of days) o.push(`| ${d.slice(5)}${raidDays.includes(d) ? " (raid)" : ""} | ${WHO.map((w) => f1(B[w]?.[d]?.free)).join(" | ")} |`);
const sum = (b: Book, w: string, cls: string): number => days.reduce((t, d) => t + (b[w]?.[d]?.[cls] ?? 0), 0);
const CLASSES = ["free", "training", "kitchen", "dated", "raid", "listed"];
o.push(`| **${days[0].slice(5)} → ${days.at(-1)!.slice(5)}** | ${WHO.map((w) => `**${f1(sum(B, w, "free"))}**`).join(" | ")} |`, "");
o.push("Over the same days, by class:", "", `| class | ${WHO.join(" | ")} |`, `|---|${WHO.map(() => "---").join("|")}|`);
for (const c of CLASSES) o.push(`| ${c} | ${WHO.map((w) => f1(sum(B, w, c))).join(" | ")} |`);
// B.2 the listings
const VARIANTS: [string, string, string[]][] = [
  ["b-mine", "the miner's: master_miner, adamantite_mastery, shining_secrets", ["master_miner", "adamantite_mastery", "shining_secrets"]],
  ["o-mine", "the same, listed when the island's bank opens", ["master_miner", "adamantite_mastery", "shining_secrets"]],
  ["b-wood", "the lumberjack's: master_lumberjack, palm_paradise", ["master_lumberjack", "palm_paradise"]],
  ["o-wood", "the same, listed when the island's bank opens", ["master_lumberjack", "palm_paradise"]],
  ["b-fish", "the fisherman's: master_fisherman, catch_and_cook", ["master_fisherman", "catch_and_cook"]],
  ["o-fish", "the same, listed when the island's bank opens", ["master_fisherman", "catch_and_cook"]],
  ["b-alch", "master_alchemist", ["master_alchemist"]],
  ["o-alch", "the same, listed when the island's bank opens", ["master_alchemist"]],
  ["b-brew", "potion_brewer", ["potion_brewer"]],
  ["b-portal", "making_a_nether_portal", ["making_a_nether_portal"]],
  ["b-all", "all of B at once (E's upper bound)", ["master_miner", "adamantite_mastery", "shining_secrets", "master_lumberjack", "palm_paradise", "master_fisherman", "catch_and_cook", "master_alchemist", "potion_brewer", "making_a_nether_portal"]],
  ["o-all", "all of B, the island's listed when its bank opens", ["master_miner", "adamantite_mastery", "shining_secrets", "master_lumberjack", "palm_paradise", "master_fisherman", "catch_and_cook", "master_alchemist", "potion_brewer", "making_a_nether_portal"]],
];
const at50 = (L: any[], lane: string): number | undefined => { const r = L.find((x) => x.k === "crafts" && x.crafts[lane] >= 50); return r ? Date.parse(r.t) : undefined; };
const LANES: [string, string][] = [["gearcrafting", "gear"], ["weaponcrafting", "weapon"], ["jewelrycrafting", "jewel"]];
const fares = (L: any[]): number => L.filter((r) => r.k === "step" && r.fare > 0 && r.end < END).reduce((t, r) => t + r.fare, 0);
const pts = (L: any[], d: string): number | undefined => L.find((r) => r.k === "day" && r.day === d)?.points;
const dd = (t: number | undefined): string => (t ? new Date(t).toISOString().slice(5, 16).replace("T", " ") : "—");
const ISLE = /adamantite_ore|palm_wood|swordfish|torch_cactus|alexandrite|coconut|sea_marauder/;
const onIsle = (L: any[], who: string, t: number): boolean => L.some((s) => s.k === "step" && s.who === who && s.end - s.hours * 3.6e6 <= t && s.end > t && (s.rule === "isle" || ISLE.test(`${s.code ?? ""} ${s.target ?? ""}`)));
const baseRaidIsle = raidDays.filter((d) => onIsle(base, "Fourth", Date.parse(`${d}T21:00:00Z`))).length;
o.push("", "## B.2 What the free hands could take (no fight to win, no engine change)", "");
o.push("Each listing played 21 days from the copy beside the stage as it stands (its `achievements` appended), against `road-base`. **its hours**: the steps whose target is one of its objectives or whose why names it (a supply of it), by character. **done**: in the 21 days. **pts 12-27**: the road's points at the end of 12-27 (base " + pts(base, "2026-12-27") + "). **fares**: what the road paid above base to 12-27. **taken from**: the change against base in each hand's free, training and kitchen hours to 12-27. **crafts at 50**: gear · weapon · jewel, the hours against base (base below). **the raid**: of the " + raidDays.length + " windows to 12-27, those whose start finds Fourth (the third) on an island step (base " + baseRaidIsle + ").", "");
o.push(`Base: crafts at 50 ${LANES.map(([l, n]) => `${n} ${dd(at50(base, l))}`).join(" · ")}; points ${days.map((d) => pts(base, d) ?? "").join(" ")}; fares ${g(fares(base))}.`, "");
o.push("| listing | done (21 days) | its hours (who) | pts/h | pts 12-27 | fares above base | taken from (h to 12-27) | crafts at 50 (vs base) | Third: cook · salmon (vs base) | raid windows with Fourth on the island |", "|---|---|---|---|---|---|---|---|---|---|");
const rowsOut: { line: string; pph: number }[] = [];
for (const [v, label, codes] of VARIANTS) {
  const L = read(`${ROADS}/road-${v}.jsonl`);
  if (!L.length) { rowsOut.push({ line: `| ${v}: ${label} | (no road) | | | | | | | | |`, pph: -1 }); continue; }
  const done = (L.find((r) => r.k === "done")?.completed ?? []).filter((c: any) => codes.includes(c.code));
  const mine = L.filter((s) => s.k === "step" && (codes.some((c) => String(s.target ?? "").startsWith(`ach:${c}:`)) || codes.some((c) => String(s.why ?? "").includes(`for ${c} `))));
  const byWho: Record<string, number> = {};
  for (const s of mine) byWho[s.who] = (byWho[s.who] ?? 0) + s.hours;
  const hrs = Object.values(byWho).reduce((t, x) => t + x, 0);
  const got = done.reduce((t: number, c: any) => t + c.points, 0);
  const V = book(L);
  const taken = WHO.map((w) => { const ch = ["free", "training", "kitchen"].map((c) => sum(V, w, c) - sum(B, w, c)); return ch.some((x) => Math.abs(x) >= 1) ? `${w} ${ch.map((x) => (x >= 0 ? "+" : "") + x.toFixed(0)).join("/")}` : ""; }).filter(Boolean).join("; ");
  const crafts = LANES.map(([l]) => { const a = at50(L, l), b = at50(base, l); return a && b ? `${dd(a)} (${a - b >= 0 ? "+" : ""}${((a - b) / 3.6e6).toFixed(0)} h)` : dd(a); }).join(" · ");
  const third = ["kitchen"].map(() => { const ck = (b: Book): number => sum(b, "Third", "kitchen"); return `${f1(ck(V))} (${ck(V) - ck(B) >= 0 ? "+" : ""}${(ck(V) - ck(B)).toFixed(0)})`; })[0];
  const isle = raidDays.filter((d) => onIsle(L, "Fourth", Date.parse(`${d}T21:00:00Z`))).length;
  const opened = L.find((r) => r.k === "opened")?.t;
  const pph = hrs > 0 ? got / hrs : 0;
  rowsOut.push({ pph, line: `| ${v}: ${label}${opened ? ` (opened ${dd(Date.parse(opened))})` : ""} | ${done.map((c: any) => `${c.code} ${dd(c.at)}`).join(", ") || "none"} | ${f1(hrs)} (${Object.entries(byWho).sort((a, b) => b[1] - a[1]).map(([w, x]) => `${w} ${f1(x)}`).join(", ")}) | ${pph ? pph.toFixed(3) : "—"} | ${pts(L, "2026-12-27") ?? "—"} (+${got} of its own) | ${g(fares(L) - fares(base))} | ${taken || "—"} | ${crafts} | ${third} | ${isle} |` });
}
for (const r of rowsOut.sort((a, b) => b.pph - a.pph)) o.push(r.line);
o.push("", "**taken from**: free/training/kitchen, hours to 12-27 against base (− taken, + given back).");
console.log(o.join("\n"));
