// Task 118 (117's world.mts, 116's mkworld, 114's raid read): the live World from a copy of .ammo/storage.db (+ its -wal) — the state's characters and bank, the planner's state
// and config; today's snapshot (logs/world/<day>.json, 00:00 UTC) for the achievements, events, raids, market and refs; the
// journal's `ach` records since; stage.json as it stands; the merchants' income from the journal over the 24 h before (105's
// mkworld). Reads only `ammo:v1:state` and `ammo:v1:planner` — never the token. Writes the World to --out.
//   node --import tsx --experimental-webstorage --localstorage-file=D:/Temp/ammo-118/live.db docs/strategy/118/world.mts --out D:/Temp/ammo-118/world.json
import { readFileSync, writeFileSync } from "node:fs";
const { parseStages, withPriorities } = await import("../../../src/plan/planner/stage");
const { setDataReader } = await import("../../../src/catalog/load");
const { loadCatalog } = await import("../../../src/catalog");
const { goldOfDay } = await import("../../../src/lib/goldday");
setDataReader(async (name: string) => JSON.parse(readFileSync(`public/data/${name}.json`, "utf8")));
await loadCatalog();
const arg = (k: string): string | undefined => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const OUT = arg("--out")!;
const st = JSON.parse(localStorage.getItem("ammo:v1:state")!);
const pl = JSON.parse(localStorage.getItem("ammo:v1:planner")!);
const now = Math.max(Number(st.syncedAt), ...(st.log ?? []).map((l: { ts?: number }) => Number(l.ts) || 0));
const DAY = new Date(now).toISOString().slice(0, 10), PREV = new Date(now - 864e5).toISOString().slice(0, 10);
const base = JSON.parse(readFileSync(`logs/world/${DAY}.json`, "utf8")).world;
const lines = (d: string): any[] => readFileSync(`logs/journal/${d}.jsonl`, "utf8").split("\n").filter(Boolean).flatMap((l) => { try { return [JSON.parse(l)]; } catch { return []; } });
const on = { ...pl.config.on };
const current: Record<string, unknown> = {};
for (const [n, r] of Object.entries<any>(pl.current ?? {})) if (on[n] !== false && r && !r.over) current[n] = r.step;
let gin = 0;
for (const d of [PREV, DAY]) for (const r of lines(d)) { const t = Date.parse(r.t); if ((r.k === "end" || r.k === "int-end") && t > now - 864e5 && t <= now) gin += Number(r.m?.gin) || 0; }
const { stages, sell, cut, potions, noCookAhead, drop, priorities } = parseStages(readFileSync("stage.json", "utf8"));
const doneAt = new Map<string, string>();
for (const r of lines(DAY)) if (r.k === "ach" && r.code && r.at && Date.parse(r.at) <= now) doneAt.set(r.code, r.at);
base.achievements = base.achievements.map((a: any) => (doneAt.has(a.code) ? { ...a, completed_at: doneAt.get(a.code), objectives: a.objectives.map((o: any) => ({ ...o, progress: o.total })) } : a));
const dg = goldOfDay(lines(DAY).filter((r) => Date.parse(r.t) <= now));
const order = ["First", "Second", "Third", "Fourth", "Fifth"];
const world = {
  ...base, now, spentDay: { day: DAY, gold: dg.own },
  characters: order.map((n) => st.characters[n]).filter(Boolean),
  bank: st.bankItems, bankGold: st.bankDetails.gold, bankSlots: st.bankDetails.slots, nextExpansion: st.bankDetails.next_expansion_cost,
  current, costs: pl.costs, blocked: pl.blocked, config: withPriorities({ ...base.config, ...pl.config, on }, priorities), bags: {},
  stages, ...(sell ? { sell } : {}), ...(cut ? { cut } : {}), ...(potions ? { potions } : {}), ...(noCookAhead ? { noCookAhead } : {}), ...(drop ? { drop } : {}),
  merchants: { ...base.merchants, income: gin / 24, spent: 0 },
  // 114's raid read: the Fairy as the day's snapshot read it, its last three windows' fights from the journal
  raids: { ...base.raids, enchanted_fairy: { ...base.raids?.enchanted_fairy, played: playedOf() } },
};
function playedOf(): number[] {
  const f = new Map<string, number>();
  for (let d = now - 6 * 864e5; d <= now + 1; d += 864e5) { const day = new Date(d).toISOString().slice(0, 10); try { for (const r of lines(day)) if (r.k === "raid" && r.what === "window" && r.code === "enchanted_fairy" && Date.parse(r.t) <= now) f.set(r.start, Number(r.fights) || 0); } catch {} }
  return [...f].sort(([a], [b]) => (a < b ? -1 : 1)).slice(-3).map(([, n]) => n);
}
writeFileSync(OUT, JSON.stringify({ t: new Date(now).toISOString(), world, planner: { current: pl.current, config: pl.config } }));
const n = (c: string): number => st.bankItems.reduce((t: number, b: any) => t + (b.code === c ? b.quantity : 0), 0);
console.log("copy: the newest log line", new Date(now).toISOString(), "| gold", st.bankDetails.gold, "| slots", st.bankDetails.slots, "| floor", pl.config?.risk?.minWin);
for (const c of world.characters) console.log(` ${c.name} L${c.level} ${c.xp}/${c.max_xp} at ${c.x},${c.y} on ${on[c.name]} wc ${c.weaponcrafting_level} gc ${c.gearcrafting_level} jc ${c.jewelrycrafting_level} mi ${c.mining_level} wo ${c.woodcutting_level} fi ${c.fishing_level} co ${c.cooking_level} al ${c.alchemy_level}`);
console.log("bank:", ["tasks_coin", "elemental_page", "life_crystal_shard", "lich_tomb_key", "priestess_hideout_key", "greater_health_potion", "health_splash_potion", "cooked_salmon", "healing_aura_rune", "cultist_cloak", "enchanted_potion"].map((c) => `${c} ${n(c)}`).join(", "));
for (const s of Object.values<any>(current)) console.log(`  ${s.character}: [${s.reason?.rule}] ${s.key} — ${String(s.why).slice(0, 160)}`);
