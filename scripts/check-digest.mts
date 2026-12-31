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
  // task 119: the client's retries — the transport's, a bad answer's, an older client's page that was no JSON
  "2026-01-15T02:20:00.000Z [n8g0] api POST /my/Ann/action/fight network error — retry 1/6 in 2s",
  "2026-01-15T02:20:02.000Z [n8g0] api POST /my/Ann/action/fight network error — retry 2/6 in 4s",
  "2026-01-15T02:20:06.000Z [n8g0] api POST /my/Ann/action/fight bad answer 502: Bad Gateway — retry 3/6 in 8s",
  "2026-01-15T02:20:14.000Z [n8g0] api POST /my/Ann/action/fight bad answer 502: Bad Gateway — retry 4/6 in 16s",
  "2026-01-15T02:21:30.000Z [n8g0] plan: achievements read failed — Unexpected token 'B', \"Bad Gateway\" is not valid JSON",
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
ok(day.includes(" · the client's retries: 2 network, 2 bad answers (502), 1 bad answer (not JSON), 02:20–02:21 · pauses"), "the client's retries are not in the head (task 119)");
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
  // task 079 (C): a fighter at the cap's rules by their own names (ORDER.cap), the level cap's free pass as before
  ["fighter, at the cap: the kit's kill: supply: Demoniac Dust", "kit"], ["fighter, at the cap: a listed objective's kill: supply: Goblin Tooth", "objective"],
  ["fighter, at the cap: a training's kill: supply: Demon Horn", "train-kill"], ["fighter, at the cap: the gate's gather: supply: Gold Ore", "gate-gather"],
  ["fighter, at the cap: its task: Ogre ×40", "task"], ["fighter, at the cap: first: supply: …", "first"], ["fighter, at the cap: the raid: enchanted fairy …", "party"],
  ["fighter, at the level cap: worker: …", "free"],
];
for (const [why, r] of leads) ok(ruleOf(why) === r, `ruleOf("${why}") = ${ruleOf(why)}, not ${r}`);

// 7. task 065 (C): a day with the new records — the step's rule, the holds, a worker's 0-XP hunt, the offerings' XP, a spin, the
// status's tools; case 1 is the day without them, read as before
const nr = logs("r", false, { ...(st0 as object), stage: { ...(st0 as { stage: object }).stage, asks: [{ code: "copper_pickaxe", kind: "tool", for: ["Ben"], waits: "nothing: it can be made now" }] } });
appendFileSync(path.join(nr, "journal", "2026-01-15.jsonl"), [
  { t: "2026-01-15T03:01:00.000Z", run: "vaxg", k: "hold", who: "Ann", from: "2026-01-15T03:00:00.000Z", to: "2026-01-15T03:01:00.000Z", status: 502 },
  { t: "2026-01-15T03:02:30.000Z", run: "vaxg", k: "hold", who: "Pia", from: "2026-01-15T03:01:30.000Z", to: "2026-01-15T03:02:30.000Z", status: 502 },
  { t: "2026-01-15T03:10:00.000Z", run: "vaxg", k: "step", who: "Ben", key: "src:feather@Ben#9", target: "src:feather", as: "supply", rule: "gate", work: { kind: "kill", monster: "chicken" }, units: 5, h: 0.1, why: "worker, a need: supply: Feather" },
  { t: "2026-01-15T03:20:00.000Z", run: "vaxg", k: "end", who: "Ben", key: "src:feather@Ben#9", units: 5, of: 5, wall: 600, ran: 600, plan: 600, how: "done", fight: { fights: 5, wins: 5, losses: 0, p: 1, sec: 20 }, m: { s: 600, by: { fight: 600 }, won: 5 } },
  { t: "2026-01-15T03:10:00.000Z", run: "vaxg", k: "step", who: "Pia", key: "src:slime@Pia#9", target: "src:yellow_slimeball", as: "supply", rule: "wall", work: { kind: "kill", monster: "yellow_slime" }, units: 5, h: 0.1, why: "fighter: the XP pick: combat 3 → 5" },
  { t: "2026-01-15T03:20:00.000Z", run: "vaxg", k: "end", who: "Pia", key: "src:slime@Pia#9", units: 5, of: 5, wall: 600, ran: 600, plan: 600, how: "done", fight: { fights: 5, wins: 5, losses: 0, p: 1, sec: 20 }, m: { s: 600, by: { fight: 600 }, won: 5 } },
  { t: "2026-01-15T03:30:00.000Z", run: "vaxg", k: "int-end", who: "Cat", cls: "offering", what: "2026-01-15", how: "done", s: 300, m: { s: 300, by: { craft: 300 }, xp: { gearcrafting: 25 } } },
  { t: "2026-01-15T03:40:00.000Z", run: "vaxg", k: "flap", who: "Bo", n: 12, until: "2026-01-15T03:41:00.000Z", spin: true },
].map((r) => JSON.stringify(r)).join("\n") + "\n");
run(nr, "r", NOW);
const rd = md("r", "2026-01-15.md");
ok(rd.includes("game outages (the journal's holds): 1, 3 min held — 03:00–03:02; answers 502 ×2"), "the hold records are not the head's outage");
ok(rd.includes("| gate | src:feather |") && rd.includes("| wall | src:yellow_slimeball |"), "a step's rule is not the record's");
const fightRow = (who: string, m: string): string => rd.split("\n").find((l) => l.startsWith(`| ${who} | ${m} |`)) ?? "";
ok(fightRow("Pia", "yellow_slime").includes("⚑ no XP") && fightRow("Ben", "chicken") && !fightRow("Ben", "chicken").includes("no XP"), "\"no XP\" is not on the fighter's 0-XP fight alone");
ok(/gearcrafting [^\n]*, of it offerings 25/.test(rd), "the offerings' XP is not named apart");
ok(rd.includes("| Bo | spinning |") && !rd.includes("undefined held"), "a spin's flap row says \"undefined held\"");
ok(rd.includes("| copper_pickaxe (tool) | Ben |"), "Asked longest does not list the road's tool");

// 8. S10-03 (H): a made-up day — Bo's 4 h of fallback at its lane's 50 (no XP) is ⚑ nothing asked; Cat's step re-attached at a boot
// counts its last tick of the run before and its partial end; a spin is Trouble's, two holds the market's; days.md's `none` is the fleet's
const na = logs("na", false, st0);
appendFileSync(path.join(na, "journal", "2026-01-15.jsonl"), [
  { t: "2026-01-15T00:30:00.000Z", run: "vaxg", k: "step", who: "Bo", key: "fallback:woodcutting@Bo#3", target: "fallback:woodcutting", as: "fallback", rule: "fallback", work: { kind: "gather", resource: "ash_tree" }, units: 500, h: 4, why: "worker: fallback (nothing else is open to Bo): Ash Wood at woodcutting 50, 500 now" },
  { t: "2026-01-15T04:30:00.000Z", run: "vaxg", k: "end", who: "Bo", key: "fallback:woodcutting@Bo#3", units: 500, of: 500, wall: 14400, ran: 14400, plan: 14400, how: "done", m: { s: 14400, by: { gather: 14000, wait: 400 }, n: { gathering: 500 }, got: { ash_wood: 500 } } },
  { t: "2026-01-15T01:00:00.000Z", run: "tk01", k: "step", who: "Cat", key: "src:copper_ore@Cat#7", target: "src:copper_ore", as: "supply", rule: "need", work: { kind: "gather", resource: "copper_rocks" }, units: 50, h: 0.7, why: "worker, a need: supply: Copper Ore" },
  { t: "2026-01-15T01:15:00.000Z", run: "tk01", k: "tick", who: "Cat", key: "pl:src:copper_ore@Cat#7", m: { s: 900, by: { gather: 880, wait: 20 }, n: { gathering: 30 } } },
  { t: "2026-01-15T01:40:00.000Z", run: "tk02", k: "end", who: "Cat", key: "src:copper_ore@Cat#7", units: 50, of: 50, wall: 2400, ran: 2300, plan: 2400, how: "done", partial: true, m: { s: 600, by: { gather: 600 }, n: { gathering: 20 } } },
  { t: "2026-01-15T02:00:00.000Z", run: "vaxg", k: "spin", who: "Ben", key: "pl:src:copper_ore@Ben#2", actions: ["deposit_item", "withdraw_item"], n: 20 },
  { t: "2026-01-15T02:05:00.000Z", run: "vaxg", k: "held", who: "Ben", code: "copper_bar", gold: 5400, by: "goldDay", why: "the day's gold: 19,000 of 20,000 spent — not taken" },
  { t: "2026-01-15T02:06:00.000Z", run: "vaxg", k: "held", who: "Ben", code: "iron_bar", gold: 9000, by: "reserve:the next bank expansion", why: "…" },
].map((r) => JSON.stringify(r)).join("\n") + "\n");
run(na, "na", NOW);
const nd8 = md("na", "2026-01-15.md"), heroOf = (w: string): string => nd8.split(`### ${w} `)[1]?.split("### ")[0] ?? "";
ok(/moved nothing asked: 4\.0 h — fallback · fallback:woodcutting 4\.0 ⚑ nothing asked/.test(heroOf("Bo")), `Bo's 4 h of fallback is not ⚑ nothing asked: ${heroOf("Bo").split("\n").find((l) => l.startsWith("moved")) ?? "no line"}`);
ok(!/⚑ nothing asked/.test(heroOf("Cat")), "Cat's need is marked nothing asked");
ok(/metered 1\.4 h of/.test(heroOf("Cat")), `Cat's re-attached step is not its tick (0.25 h) and its partial end (0.17 h) beside its 1.0 h: ${heroOf("Cat").split("\n").find((l) => l.startsWith("metered"))}`);
ok(/\| spin 1 \| Ben \| src:copper_ore@Ben#2 \| deposit_item \/ withdraw_item ×20 with no unit \|/.test(nd8), "the spin is not Trouble's");
ok(nd8.includes("held by a cap or a reserve: 2 — goldDay 1, reserve:the next bank expansion 1 — copper_bar 5,400, iron_bar 9,000"), "the holds are not the market's");
ok(/\| 01-15 so far \| \d+ \| 4\.\d \|/.test(md("na", "days.md")), "days.md's none is not the fleet's 4.x h");

// 9. task 127 (D): Bo's 3.5 h of its monsters task (rule task, src:tasks_coin) — asked while the day's World holds tasks_coins_fan open,
// ⚑ nothing asked once it is done
for (const [dir, done] of [["tk", false], ["tkd", true]] as const) {
  const d = logs(dir, false, st0), w = worldOf("2026-01-15T00:00:30.000Z", true, 0) as { world: { achievements: unknown[] } };
  w.world.achievements.push({ code: "tasks_coins_fan", points: 5, completed_at: done ? "2026-01-10T00:00:00Z" : null, objectives: [{ type: "task", target: null, progress: done ? 1000 : 660, total: 1000 }] });
  json(path.join(d, "world", "2026-01-15.json"), w);
  appendFileSync(path.join(d, "journal", "2026-01-15.jsonl"), [
    { t: "2026-01-15T00:30:00.000Z", run: "vaxg", k: "step", who: "Bo", key: "src:tasks_coin@Bo#3", target: "src:tasks_coin", as: "supply", rule: "task", work: { kind: "kill", monster: "chicken" }, units: 200, h: 3.5, why: "worker, its free hours: supply: its monsters task, the standing work; task: 0 of 200 Chicken" },
    { t: "2026-01-15T04:00:00.000Z", run: "vaxg", k: "end", who: "Bo", key: "src:tasks_coin@Bo#3", units: 200, of: 200, wall: 12600, ran: 12600, plan: 12600, how: "done", m: { s: 12600, by: { fight: 12000, wait: 600 }, n: { fights: 200 } } },
  ].map((r) => JSON.stringify(r)).join("\n") + "\n");
  run(d, dir, NOW);
  const bo = md(dir, "2026-01-15.md").split("### Bo ")[1]?.split("### ")[0] ?? "";
  ok(done ? /⚑ nothing asked/.test(bo) : !/⚑ nothing asked/.test(bo), `${done ? "tasks_coins_fan done" : "tasks_coins_fan open"}: Bo's task hours ${done ? "are not" : "are"} ⚑ nothing asked: ${bo.split("\n").find((l) => l.startsWith("moved")) ?? "no line"}`);
}

// 10. S10-22: a v2 file's day — the stage in force with its until (the status's), a line ended, a row narrowed after 3.2 h, a row standing
// since the day before across a restart (the run's base records it again): its hours in the day and ⚑ at 24 h; the day against the budget's day
{
  const st = st0 as { stage: Record<string, unknown> }, st10 = { ...st, stage: { ...st.stage, name: "to 20", plan: { stage: { name: "to 20", place: 2, of: 4, until: "every fighter at 20: Ann 12, Pia 11" }, lines: [], aside: [] } },
    gold: { day: { cap: 30000, spent: 1200, left: 28800, by: { fare: 200 }, raid: 1000, expansion: 0, backpack: 0, stage: 0, all: true } } };
  const v2 = logs("v2", false, st10), ach = "nothing listed in reach for Ann, Pia: the engine's own";
  appendFileSync(path.join(v2, "journal", "2026-01-14.jsonl"), JSON.stringify({ t: "2026-01-14T04:00:00.000Z", run: "aaaa", k: "stage", aside: "train · gearcrafting", what: "nothing of the list to be made now: the engine's own" }) + "\n");
  appendFileSync(path.join(v2, "journal", "2026-01-15.jsonl"), [
    { t: "2026-01-15T00:05:00.000Z", run: "vaxg", k: "stage", name: "to 20", from: "to 10", until: "every fighter at 20: Ann 10, Pia 10" },
    { t: "2026-01-15T00:10:00.000Z", run: "vaxg", k: "stage", aside: "train · gearcrafting", what: "nothing of the list to be made now: the engine's own" },
    { t: "2026-01-15T00:20:00.000Z", run: "vaxg", k: "stage", aside: "pieces · helmet", what: ach },
    { t: "2026-01-15T03:00:00.000Z", run: "vaxg", k: "stage", line: "line 1", from: "chat 01-14: the cook", until: "the fleet's highest cooking at 20: Cat 20", ended: true },
    { t: "2026-01-15T03:32:00.000Z", run: "vaxg", k: "stage", narrowed: "pieces · helmet", hours: 3.2 },
  ].map((r) => JSON.stringify(r)).join("\n") + "\n");
  run(v2, "v2", NOW);
  const d10 = md("v2", "2026-01-15.md"), line = (lead: string): string => d10.split("\n").find((l) => l.startsWith(lead)) ?? "no line";
  ok(line("stage: ").startsWith("stage: to 20 (until every fighter at 20: Ann 12, Pia 11)"), `the stage in force has no until: ${line("stage: ")}`);
  ok(line("lines ended: ") === "lines ended: line 1 at 03:00 (the fleet's highest cooking at 20: Cat 20; from: chat 01-14: the cook)", `the line's end: ${line("lines ended: ")}`);
  ok(line("set aside") === "set aside, the engine's own: ⚑ train · gearcrafting 4.8 h, pieces · helmet 3.2 h", `the rows set aside: ${line("set aside")}`);
  ok(line("the day's gold").startsWith("the day's gold (the budget's day): ") && line("the day's gold").includes(" of 30,000"), `the day's gold: ${line("the day's gold")}`);
}

rmSync(root, { recursive: true, force: true });
if (fails.length) { console.log(fails.map((f) => `FAIL ${f}`).join("\n")); process.exit(1); }
console.log(`check-digest: the day's file ${chars(day)} / ${BUDGET_DAY}, days.md ${chars(days0)} / ${BUDGET_DAYS} characters; torn line, second run, DOWN, needs' age and drop, a crowded day, ${LEADS.length} lead-ins, a day with 065's records, S10-03's hours that moved nothing asked, a tick, a spin, the holds — all hold`);
