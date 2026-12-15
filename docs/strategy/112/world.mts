// Task 112 (from 111's world.mts): the live World from a copy of .ammo/storage.db (+wal) — the state's characters and bank, the planner's state; today's
// snapshot (logs/world, 00:00 UTC) for the achievements, events, raids, market and refs; the journal's ach records since; stage.json as
// it stands (HEAD); the merchants' income from the journal over the 24 h before. Only `ammo:v1:state` and `ammo:v1:planner` are read
// (never the token). Writes scripts/fixtures/world-2026-12-14-2110.json (the checks' fixture and the roads' input) and prints the copy's time and holdings.
//   node --experimental-webstorage --localstorage-file=D:/Temp/ammo-112/live.db --import tsx docs/strategy/112/world.mts
import { readFileSync, writeFileSync } from "node:fs";
const { parseStages } = await import("../../../src/plan/planner/stage");
const { setDataReader } = await import("../../../src/catalog/load");
const { loadCatalog } = await import("../../../src/catalog");
const { goldOfDay } = await import("../../../src/lib/goldday");
setDataReader(async (n: string) => JSON.parse(readFileSync(`public/data/${n}.json`, "utf8")));
await loadCatalog();
const DAY = "2026-12-14";
const base = JSON.parse(readFileSync(`logs/world/${DAY}.json`, "utf8")).world;
const st = JSON.parse(localStorage.getItem("ammo:v1:state")!);
const pl = JSON.parse(localStorage.getItem("ammo:v1:planner")!);
const on = { ...pl.config.on };
const current: Record<string, unknown> = {};
for (const [n, r] of Object.entries<any>(pl.current ?? {})) if (on[n] !== false && r && !r.over) current[n] = r.step;
const order = ["First", "Second", "Third", "Fourth", "Fifth"];
const now = Math.max(Number(st.syncedAt), ...(st.log ?? []).map((l: any) => Number(l.ts) || 0));
const lines = (d: string): any[] => readFileSync(`logs/journal/${d}.jsonl`, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
let gin = 0;
for (const d of ["2026-12-13", DAY]) for (const r of lines(d)) { const t = Date.parse(r.t); if ((r.k === "end" || r.k === "int-end") && t > now - 864e5 && t <= now) gin += Number(r.m?.gin) || 0; }
const { stages, sell, cut, potions, noCookAhead, drop } = parseStages(readFileSync("stage.json", "utf8"));
const doneAt = new Map<string, string>();
for (const r of lines(DAY)) if (r.k === "ach" && r.code && r.at && Date.parse(r.at) <= now) doneAt.set(r.code, r.at);
base.achievements = base.achievements.map((a: any) => (doneAt.has(a.code) ? { ...a, completed_at: doneAt.get(a.code), objectives: a.objectives.map((o: any) => ({ ...o, progress: o.total })) } : a));
const dg = goldOfDay(lines(DAY).filter((r) => Date.parse(r.t) <= now));
const chars = structuredClone(st.characters);
// the raid as read after its window of 12-13: that instance ended 21:29:59 (5 fights), the next 12-15 21:00
const fights = new Map<string, number>();
for (const d of ["2026-12-10", "2026-12-11", "2026-12-12", "2026-12-13", DAY]) for (const r of lines(d)) if (r.k === "raid" && r.what === "window" && r.code === "enchanted_fairy" && Date.parse(r.t) <= now) fights.set(r.start, Number(r.fights) || 0);
const played = [...fights].sort(([a], [b]) => (a < b ? -1 : 1)).slice(-3).map(([, n]) => n);
const raids = { enchanted_fairy: { ...base.raids.enchanted_fairy, start: Date.parse("2026-12-13T21:00:00Z"), end: Date.parse("2026-12-13T21:29:59.746Z"), status: "finished_success", left: 0, next: Date.parse("2026-12-15T21:00:00Z"), spent: 0, played } };
const world = {
  ...base, now, spentDay: { day: DAY, gold: dg.own },
  characters: order.map((n) => chars[n]).filter(Boolean),
  bank: st.bankItems, bankGold: st.bankDetails.gold, bankSlots: st.bankDetails.slots, nextExpansion: st.bankDetails.next_expansion_cost,
  current, costs: pl.costs, blocked: pl.blocked, config: { ...base.config, ...pl.config, on }, bags: {},
  stages, ...(sell ? { sell } : {}), ...(cut ? { cut } : {}), ...(potions ? { potions } : {}), ...(noCookAhead ? { noCookAhead } : {}), ...(drop ? { drop } : {}),
  merchants: { ...base.merchants, income: gin / 24, spent: 0 }, raids,
};
// the bags' contents (the bank plus them is what the fleet holds)
const bags: Record<string, number> = {};
for (const c of world.characters) for (const s of c.inventory ?? []) if (s.code) bags[s.code] = (bags[s.code] ?? 0) + s.quantity;
world.bags = bags;
writeFileSync("scripts/fixtures/world-2026-12-14-2110.json", JSON.stringify({ t: new Date(now).toISOString(), world, planner: { current: pl.current, config: pl.config } }));
const n = (c: string): number => st.bankItems.reduce((t: number, b: any) => t + (b.code === c ? b.quantity : 0), 0);
console.log("copy: the newest log line", new Date(now).toISOString(), "| gold", st.bankDetails.gold, "| slots", st.bankDetails.slots, "next", st.bankDetails.next_expansion_cost, "| income", Math.round(gin / 24), "/h | day's own", dg.own);
for (const c of world.characters) console.log(` ${c.name} L${c.level} at ${c.x},${c.y} ${(c as any).layer ?? ""} on ${on[c.name]} mining ${c.mining_level} wood ${c.woodcutting_level} fish ${c.fishing_level} alch ${c.alchemy_level} cook ${c.cooking_level} gear ${c.gearcrafting_level} weap ${c.weaponcrafting_level} jew ${c.jewelrycrafting_level}`);
console.log("banked: palm_wood", n("palm_wood"), "adamantite_ore", n("adamantite_ore"), "piece_of_obsidian", n("piece_of_obsidian"), "obsidian_bar", n("obsidian_bar"), "tasks_coin", n("tasks_coin"), "enchanted_coin", n("enchanted_coin"), "greater_health_potion", n("greater_health_potion"));
for (const s of Object.values<any>(current)) console.log(`  ${s.character}: [${s.reason?.rule}] ${s.key} — ${String(s.why).slice(0, 160)}`);
