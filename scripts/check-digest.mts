// The digest (task 058, docs/digest.md) on fixtures: npm run check -- digest
// The journal of scripts/fixtures/journal-2026-01-15.jsonl with a made-up status, two Worlds, a raw log and a day before it,
// in a scratch logs directory (never logs/). AMMO_CHECK_RECORD=1 writes the two files the check holds
// (scripts/fixtures/digest/) from this run: only after reading the difference.
import { appendFileSync, copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { BUDGET_DAY, BUDGET_DAYS, LEADS, digest, ruleOf } from "./digest.mts";
import { ORDER } from "../src/plan/planner/decide";

const FX = "scripts/fixtures/digest";
const root = mkdtempSync(path.join(tmpdir(), "ammo-digest-"));
const fails: string[] = [];
const ok = (cond: unknown, what: string): void => { if (!cond) fails.push(what); };
const read = (f: string): string => readFileSync(f, "utf8");
const json = (f: string, o: unknown): void => { mkdirSync(path.dirname(f), { recursive: true }); writeFileSync(f, JSON.stringify(o)); };
const T = (s: string): number => Date.parse(`2026-01-${s}Z`);
const SK = ["mining", "woodcutting", "fishing", "weaponcrafting", "gearcrafting", "jewelrycrafting", "cooking", "alchemy"];
const ch = (name: string, level: number, xp: number, skills: Record<string, [number, number]> = {}): Record<string, unknown> =>
  ({ name, level, xp, gold: 10, ...Object.fromEntries(SK.flatMap((s) => [[`${s}_level`, skills[s]?.[0] ?? 1], [`${s}_xp`, skills[s]?.[1] ?? 0]])) });
const roles = { Ann: { role: "fighter" }, Pia: { role: "fighter" }, Ben: { role: "worker", gather: ["mining"] }, Cat: { role: "worker", craft: ["gearcrafting"], gather: ["mining"] }, Bo: { role: "worker", gather: ["woodcutting"] } };
const worldOf = (t: string, late: boolean, gold: number): unknown => ({ t, world: {
  characters: [ch("Pia", 2, late ? 50 : 10), late ? ch("Ann", 3, 100) : ch("Ann", 2, 200), ch("Ben", 1, 0, { mining: [2, late ? 40 : 10] }), ch("Cat", 1, 0, { gearcrafting: [1, late ? 30 : 0] }), ch("Bo", 1, 0)],
  bank: [{ code: "copper_ore", quantity: 3 }], bankGold: gold, bankSlots: 18, nextExpansion: 4500,
  achievements: [{ code: "made_up_ore", points: 5, completed_at: null }],
  config: { deadline: "2026-02-05T00:00:00Z", roles, market: { day: 25000, piece: 10000 } },
} });
const status = (t: string, asked: Record<string, string[]>): unknown => ({
  t, run: "vaxg", commit: "0123456789abcdef", up: "2026-01-15T04:10:19.400Z", points: 5, bank: { codes: 3, slots: 18, free: 15, gold: 72000, next: 70000 },
  chars: { Pia: { lv: 3, skills: { mining: 2 }, step: { key: "ach:chicken_hunt:0@Pia#2", why: "objective: chicken_hunt", units: 12, of: 40, ran: 1500 }, head: "[pl:ach:chicken_hunt:0@Pia#2:1] Fight 40× Chicken", note: "fighting 12/40" } },
  market: { budget: { day: 50000 }, wanted: [{ code: "copper_bar", units: 6, ask: 9, gold: 54, saves: 0.4, for: "Copper Helmet" }] },
  stage: { name: "1: fighters to 5", fighters: 5, heroes: [{ name: "Ann", level: 3 }, { name: "Pia", level: 3 }],
    skills: [{ skill: "gearcrafting", kind: "craft", holder: "Cat", level: 1, to: 5 }, { skill: "mining", kind: "gathering", holder: "Ben", level: 2, to: 10 }],
    pieces: [{ code: "copper_helmet", asked: asked.copper_helmet ?? [], waits: "5 Copper Bar (craft: Cat)" }, { code: "copper_boots", asked: asked.copper_boots ?? [], waits: "nothing: it can be made now" },
      { code: "wooden_shield", asked: [], waits: "not asked by the road" }], needsFrom: t },
});
const RAW = [
  "2026-01-15T02:10:00.000Z [n8g0] api POST /my/Ann/action/fight -> 500 Fatal error (Get User).",
  "2026-01-15T02:10:00.100Z [n8g0] log[bad] Ann queue: network trouble — retrying in 60s (Fatal error (Get User).)",
  "2026-01-15T02:11:01.000Z [n8g0] api POST /my/Ann/action/fight -> 500 Fatal error (Get User).",
  "2026-01-15T02:11:01.100Z [n8g0] log[bad] Ann queue: network trouble — retrying in 60s (Fatal error (Get User).)",
  "2026-01-15T02:12:02.000Z [n8g0] api POST /my/Ann/action/fight -> ok",
  "2026-01-15T04:59:58.000Z [vaxg] note Pia: fighting 12/40",
].join("\n") + "\n";
/** A scratch logs directory: the fixture's journal (with a torn last line or not), a day before it, two Worlds, a raw log. */
function logs(name: string, torn: boolean, st?: unknown): string {
  const dir = path.join(root, name);
  mkdirSync(path.join(dir, "journal"), { recursive: true });
  copyFileSync("scripts/fixtures/journal-2026-01-15.jsonl", path.join(dir, "journal", "2026-01-15.jsonl"));
  if (torn) appendFileSync(path.join(dir, "journal", "2026-01-15.jsonl"), '{"t":"2026-01-15T04:30:00.000Z","run":"vaxg","k":"st');
  writeFileSync(path.join(dir, "journal", "2026-01-14.jsonl"), '{"t":"2026-01-14T09:00:00.000Z","run":"aaaa","k":"boot","commit":"fedcba9876543210","chars":{}}\n{"t":"2026-01-14T20:00:00.000Z","run":"aaaa","k":"level","who":"Ann","skill":"combat","lv":3}\n');
  json(path.join(dir, "world", "2026-01-14.json"), worldOf("2026-01-14T00:00:30.000Z", false, 1000));
  json(path.join(dir, "world", "2026-01-15.json"), worldOf("2026-01-15T00:00:30.000Z", true, 0));
  mkdirSync(path.join(dir, "raw", "2026-01-15"), { recursive: true });
  writeFileSync(path.join(dir, "raw", "2026-01-15", "02.log"), RAW);
  if (st) json(path.join(dir, "status.json"), st);
  return dir;
}
const run = (dir: string, out: string, now: number, day?: string): Record<string, number> => digest({ dir, out: path.join(root, out), now, day });
const md = (out: string, f: string): string => read(path.join(root, out, f));
const chars = (s: string): number => [...s].length;
const same = (got: string, want: string, what: string): void => {
  if (got === want) return;
  const a = got.split("\n"), b = want.split("\n"), i = a.findIndex((l, j) => l !== b[j]);
  fails.push(`${what} — line ${i + 1}:\n  got:  ${a[i]}\n  want: ${b[i]}`);
};

// 1. the day's file and days.md are the ones the check holds, inside their budgets; the torn last line is skipped
const NOW = T("15T05:00:00.000");
const st0 = status("2026-01-15T04:59:30.000Z", { copper_helmet: ["Ann", "Pia"], copper_boots: ["Ann"] });
run(logs("a", true, st0), "a", NOW);
run(logs("a0", false, st0), "a0", NOW);
for (const [f, budget] of [["2026-01-15.md", BUDGET_DAY], ["days.md", BUDGET_DAYS]] as const) {
  const got = md("a", f), held = path.join(FX, f);
  if (process.env.AMMO_CHECK_RECORD) { mkdirSync(FX, { recursive: true }); writeFileSync(held, got); }
  same(got, read(held).replace(/\r\n/g, "\n"), `${f} is not the one the check holds`);
  ok(chars(got) <= budget, `${f}: ${chars(got)} characters, over ${budget}`);
  ok(got === md("a0", f), `${f}: the torn last line changed the file`);
}
const day = md("a", "2026-01-15.md");
ok(day.includes("game outages (the raw log's holds): 1, 2 min held — 02:10–02:12; answers 500 ×2"), "the raw log's outage is not in the head");
ok(!day.startsWith("**DOWN"), "a fresh status gave DOWN");

// 2. a second run on the same input, 20 s later, changes no byte but "written at"
const days0 = md("a", "days.md");
run(logs("a", true, st0), "a", NOW + 20_000, "2026-01-15");
const strip = (s: string): string => s.replace(/written [^\n]*/, "written");
ok(md("a", "2026-01-15.md") !== day, "the second run did not rewrite the day's file (its written line is the same)");
for (const [f, before] of [["2026-01-15.md", day], ["days.md", days0]]) same(strip(md("a", f)), strip(before), `${f}: the second run changed more than "written"`);

// 3. a stale status gives "DOWN since"
run(logs("s", false, st0), "s", T("15T05:10:00.000"));
ok(md("s", "2026-01-15.md").startsWith("**DOWN since 04:59**"), `a stale status: the first line is "${md("s", "2026-01-15.md").split("\n")[0]}"`);
ok(md("s", "2026-01-15.md").includes("the status is missing or stale: the last list seen"), "a stale status: the needs are not the last list seen");

// 4. a need seen asked on two runs a day apart is a day old; a need no longer asked is dropped
const nd = logs("n", false, status("2026-01-15T03:59:30.000Z", {}));
run(nd, "n", T("15T04:00:00.000")); // the digest's first run: nothing asked
json(path.join(nd, "status.json"), st0);
run(nd, "n", NOW);
json(path.join(nd, "status.json"), status("2026-01-16T04:59:40.000Z", { copper_helmet: ["Ann", "Pia"] }));
run(nd, "n", T("16T05:00:00.000"));
const needs = JSON.parse(md("n", "needs.json"));
ok(Object.keys(needs.needs).join() === "copper_helmet", `needs.json after the second day holds ${Object.keys(needs.needs).join() || "nothing"}, not copper_helmet alone`);
ok(/\| copper_helmet \| Ann, Pia \| 1\.0 \|/.test(md("n", "2026-01-16.md")), "copper_helmet, asked on two runs a day apart, is not 1.0 d old");
ok(!md("n", "2026-01-16.md").includes("copper_boots"), "copper_boots, no longer asked, is still listed");

// 5. the budget holds on a day that would not fit: its largest tables end "… and N more"
const big = logs("b", false, st0);
appendFileSync(path.join(big, "journal", "2026-01-15.jsonl"), Array.from({ length: 300 }, (_, i) => {
  const t = new Date(T("15T04:40:00.000") + i * 1000).toISOString(), key = `src:drop_${i}@Ann#1`, m = `monster_with_a_long_name_${i}`;
  return [{ t, run: "vaxg", k: "step", who: "Ann", key, target: `src:drop_${i}`, as: "supply", work: { kind: "kill", monster: m }, units: 3, h: 0.1, why: "fighter, a need's kill: supply: x" },
    { t, run: "vaxg", k: "end", who: "Ann", key, units: 3, of: 3, wall: 60, ran: 60, plan: 60, how: "done", fight: { fights: 3, wins: 3, losses: 0, p: 1, sec: 20 }, m: { s: 60, by: { fight: 60 }, won: 3, xp: { combat: 30 } } },
    { t, run: "vaxg", k: "block", who: "Ann", target: `kill:${m}`, why: `forecast ${i}%` }].map((r) => JSON.stringify(r)).join("\n");
}).join("\n") + "\n");
run(big, "b", NOW);
const bd = md("b", "2026-01-15.md");
ok(chars(bd) <= BUDGET_DAY && /… and \d+ more/.test(bd), `a crowded day: ${chars(bd)} characters${/… and \d+ more/.test(bd) ? "" : ", no table cut"}`);

// 6. the rules: every lead-in names a rule of decide.ts ORDER, and the planner's lead-ins as the journal holds them
const rules = new Set<string>(Object.values(ORDER).flat().map(([r]) => r));
for (const [, r] of LEADS) ok(rules.has(r), `LEADS names "${r}", no rule of ORDER`);
const leads: [string, string][] = [
  ["fighter: the XP pick: combat 42 → 50: …", "xp-pick"], ["fighter, a need's kill: supply: Cursed Wood", "need-kill"],
  ["fighter, at its wall (45): supply: …", "wall"], ["fighter, no fight admitted: fallback …", "free"],
  ["worker, the fighters' food first: the stock 272k HP …", "fed"], ["worker, the stock first: supply: Cooked Trout", "cook"],
  ["worker, gearcrafting 31 → 35 for the Jester Hat: …", "gate"], ["worker, a need (consumables): supply", "need-cons"],
  ["worker, a need (consumables or a tool): supply", "other"], ["worker: fallback (nothing else …)", "fallback"],
  ["worker: objective: …", "today"], ["tidy: Iron Armor ×8 recycled", "other"], ["objective: The Reaper", "other"],
];
for (const [why, r] of leads) ok(ruleOf(why) === r, `ruleOf("${why}") = ${ruleOf(why)}, not ${r}`);

rmSync(root, { recursive: true, force: true });
if (fails.length) { console.log(fails.map((f) => `FAIL ${f}`).join("\n")); process.exit(1); }
console.log(`check-digest: the day's file ${chars(day)} / ${BUDGET_DAY}, days.md ${chars(days0)} / ${BUDGET_DAYS} characters; torn line, second run, DOWN, needs' age and drop, a crowded day, ${LEADS.length} lead-ins — all hold`);
