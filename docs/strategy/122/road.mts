// Task 122 (proof 3), 121's road.mts with the stage's `alone` merged (stage 5's entries stay) and the pieces of the weapons' road counted by
// day (`pieces`), the bank's potions of the belts (`pot`) and heartbound's, the gate's and potion_brewer's progress (`obj`).
// Task 121 (B), 116 road.mts again: the World of world.json played forward N days by the forward model (forward.ts, as the outlook does: no market, no
// merchants, no offerings, no raid, no bank slots), every step recorded — 105's scratch road.mts made again here.
// LIST=<file>: a JSON patch of stage 5 (`achievements` and `pieces` appended; `party`, `buy`, `train`, `crafts`, `gateOrder` replaced);
// SHIFT=<minutes>: the start moved later (the noise of the model). OPEN=<file>: achievements appended to stage 5 at the first decision after secure_the_island is done (the island's bank opens) —
// with OPEN_WHEN=<gear craft>, and that craft at 50.
// <out>.jsonl: {k:"step", who, rule, key, kind, code, monster, units, hours, end, fare, gold, bankGold, spentDay, why} each step;
// {k:"day", day, points, crafts, levels, coins, gold, spentDay} at each midnight; {k:"crafts", t, crafts} when a craft moves;
// {k:"opened", t}; {k:"ev", who, code, actions, hours} an event attended; {k:"done", points, completed, steps, sec}.
// 112: a step's `parent`, `withdraw` and `lead` (a party's leader); a day's `obj` (the open objectives' progress of ACH) and `pot`
// (the bank's potions of POTS).
// 116: OPEN_AT=<name>:<lane>:<level> — OPEN's codes appended at the first decision after that character's level stands (Second:combat:50);
// a day's `obj` follows the codes 116 prices.
//   LIST=D:/Temp/ammo-122/lines-d.json BANK=D:/Temp/ammo-122/fish.json node --import tsx docs/strategy/122/road.mts D:/Temp/ammo-122/world.json 14 D:/Temp/ammo-122/road-lines.jsonl
import { readFileSync, writeFileSync, appendFileSync } from "node:fs";
(globalThis as { localStorage?: unknown }).localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 };
(globalThis as { fetch: unknown }).fetch = () => Promise.reject(new Error("no request"));
const { setDataReader } = await import("../../../src/catalog/load");
const { loadCatalog } = await import("../../../src/catalog");
const { loadAtlas } = await import("../../../src/catalog/atlas");
const { forward, bankPlus, pointsOf } = await import("../../../src/plan/planner/forward");
const { leftOf, LEVEL_KEYS } = await import("../../../src/plan/planner/road");
const { levelOf } = await import("../../../src/plan/planner/cost");
const { DEFAULTS } = await import("../../../src/plan/planner/config");
setDataReader(async (n: string) => JSON.parse(readFileSync(`public/data/${n}.json`, "utf8")));
await loadCatalog(); await loadAtlas();
const [file, daysArg, out] = process.argv.slice(2);
const days = Number(daysArg ?? 21);
const snap = JSON.parse(readFileSync(file, "utf8"));
const live = snap.world;
live.config = { ...DEFAULTS, ...live.config, on: { ...DEFAULTS.on, ...live.config.on } };
// 122: CFG=<json> — config keys over the copy's (`{"events": 0}`: no spawn attended, 121's model)
if (process.env.CFG) live.config = { ...live.config, ...JSON.parse(process.env.CFG) };
const patch = process.env.LIST ? JSON.parse(readFileSync(process.env.LIST, "utf8")) : undefined;
const opens: string[] = process.env.OPEN ? JSON.parse(readFileSync(process.env.OPEN, "utf8")) : [];
// 116: OPENS=<file> — {"<when>": [codes]} with <when> "<name>:<lane>:<level>" (that level stands) or "after:<code>[+<code>]" (those achievements done): each
// set appended to stage 5 at the first decision its condition holds
const openSets: Record<string, string[]> = process.env.OPENS ? JSON.parse(readFileSync(process.env.OPENS, "utf8")) : {};
const openedSets = new Set<string>();
const s5 = (w: any): any => w.stages.find((s: any) => s.name.startsWith("5"));
if (patch) live.stages = live.stages.map((s: any) => (s.name.startsWith("5") ? {
  ...s, ...patch,
  achievements: [...new Set([...(s.achievements ?? []), ...(patch.achievements ?? [])])],
  pieces: [...new Set([...(s.pieces ?? []), ...(patch.pieces ?? [])])],
  ...(patch.alone ? { alone: { ...(s.alone ?? {}), ...patch.alone } } : {}),
} : s));
// SHIFT=<minutes>: the start moved later (the model's sensitivity: the same World a few minutes on)
// 121: BANK=<file> — {code: qty} added to the bank at the start (a purchase made before the road)
if (process.env.BANK) for (const [c, q] of Object.entries<number>(JSON.parse(readFileSync(process.env.BANK, "utf8")))) { const b = live.bank.find((x: any) => x.code === c); if (b) b.quantity += q; else live.bank.push({ code: c, quantity: q }); }
if (process.env.SHIFT) live.now += Number(process.env.SHIFT) * 60e3;
// 112: the World as the outlook's road.ts makes it — no interrupt or party holds anyone (away, inside), no own food, no drop — and every
// step in flight seeded (106's left the 50s' out and kept the copy's `away`: First, Second and Fourth "on another party" all the road)
const world = { ...live, current: {}, events: [], bank: bankPlus(live.bank, new Map(Object.entries(live.bags ?? {}))), bags: undefined, bankSlots: undefined, nextExpansion: undefined, market: undefined, cut: undefined, sell: undefined, drop: undefined, bankTo: undefined, offerings: undefined, merchants: undefined, raids: undefined, stocks: undefined, away: undefined, inside: undefined, own: undefined, dropAsks: undefined, wayHeld: undefined };
const seed: Record<string, unknown> = {};
for (const [n, r] of Object.entries<any>(snap.planner?.current ?? {})) if (r && !r.over && world.characters.some((c: any) => c.name === n)) seed[n] = leftOf(r);
writeFileSync(out, "");
const put = (o: unknown): void => appendFileSync(out, JSON.stringify(o) + "\n");
const levelsOf = (w: any) => Object.fromEntries(w.characters.map((c: any) => [c.name, LEVEL_KEYS.map((k: string) => levelOf(c, k))]));
const crafts = (w: any) => Object.fromEntries(["weaponcrafting", "gearcrafting", "jewelrycrafting"].map((l) => [l, Math.max(...w.characters.map((c: any) => levelOf(c, l)))]));
const n = (w: any, code: string): number => w.bank.reduce((t: number, b: any) => t + (b.code === code ? b.quantity : 0), 0);
const DAY = 864e5;
const PIECES = ["adamantite_sword", "darkforged_shield", "white_knight_pants", "greater_emerald_amulet", "heart_amulet", "adamantite_boots", "fire_shield", "hell_reaper", "dusk_beetle_shell", "golden_dust", "lava_fish"];
const pieces = (w: any) => Object.fromEntries(PIECES.map((c) => [c, Math.round(n(w, c) * 10) / 10]));
const ACH = ["welcome_to_hell", "elementary_book", "master_alchemist", "potion_brewer", "tasks_coins_fan", "a_favored_champion", "pearl_fisher", "queen_of_the_enchanted_forest", "magic_lumberjack", "magic_harvester", "around_the_world", "sands_of_power", "heartbound", "carnivore", "closing_the_gate"];
const POTS = ["minor_health_potion", "enhanced_health_potion", "health_boost_potion", "health_splash_potion", "greater_health_potion", "health_potion", "small_health_potion", "enhanced_health_splash_potion"];
const obj = (w: any) => Object.fromEntries(ACH.map((c) => [c, (w.achievements.find((a: any) => a.code === c)?.objectives ?? []).map((o: any) => `${o.target}:${Math.round(o.progress * 10) / 10}/${o.total}`)]));
const pot = (w: any) => Object.fromEntries(POTS.map((c) => [c, Math.round(n(w, c))]));
let midnight = Math.floor(world.now / DAY) * DAY + DAY, cur: any = world, pts = pointsOf(world);
const until = world.now + days * DAY;
const pass = (t: number): void => {
  for (; midnight < t; midnight += DAY) put({ k: "day", day: new Date(midnight - DAY).toISOString().slice(0, 10), points: pts, crafts: crafts(cur), levels: levelsOf(cur), coins: n(cur, "tasks_coin"), gold: cur.bankGold, spentDay: cur.spentDay, isle: cur.achievements.find((a: any) => a.code === "secure_the_island")?.objectives?.[0]?.progress ?? 0, obj: obj(cur), pot: pot(cur), pieces: pieces(cur) });
};
const openAt = (w: any): boolean => { if (!process.env.OPEN_AT) return true; const [who, lane, lv] = process.env.OPEN_AT.split(":"); const ch = w.characters.find((x: any) => x.name === who); return !!ch && levelOf(ch, lane) >= Number(lv); };
const pocket: Record<string, number> = {};
let opened = "", lastCraft = "";
const t0 = performance.now();
console.log("seeded", Object.keys(seed).join(","), "from", new Date(world.now).toISOString(), "days", days, "list", JSON.stringify(s5(world).achievements));
const r = forward(world, until, (w: any) => { pass(w.now); pts = pointsOf(w); }, (w: any, s: any) => {
  const end = w.clock?.[s.character] ?? w.now;
  pass(end);
  cur = w;
  if (opens.length && !opened && w.achievements.some((a: any) => a.code === "secure_the_island" && a.completed_at) && (!process.env.OPEN_WHEN || crafts(w)[process.env.OPEN_WHEN] >= 50) && openAt(w)) {
    opened = new Date(end).toISOString();
    const st = s5(w);
    st.achievements.push(...opens.filter((m) => !st.achievements.includes(m)));
    put({ k: "opened", t: opened });
  }
  for (const [when, codes] of Object.entries(openSets)) {
    if (openedSets.has(when)) continue;
    const ok = when.startsWith("after:") ? when.slice(6).split("+").every((c) => w.achievements.some((a: any) => a.code === c && (a.completed_at || a.objectives.every((o: any) => o.progress >= o.total)))) : (() => { const [who, lane, lv] = when.split(":"); const ch = w.characters.find((x: any) => x.name === who); return !!ch && levelOf(ch, lane) >= Number(lv); })();
    if (!ok) continue;
    openedSets.add(when);
    const st = s5(w);
    st.achievements.push(...codes.filter((m) => !st.achievements.includes(m)));
    put({ k: "opened", t: new Date(end).toISOString(), when, codes });
  }
  const c = JSON.stringify(crafts(w));
  if (c !== lastCraft) { lastCraft = c; put({ k: "crafts", t: new Date(end).toISOString(), crafts: crafts(w) }); }
  const wk = s.work ?? {};
  const ch = w.characters.find((x: any) => x.name === s.character), before = pocket[s.character] ?? 0, after = ch?.gold ?? 0;
  pocket[s.character] = after;
  put({ k: "step", who: s.character, rule: s.reason?.rule, key: s.key, target: s.target, kind: wk.kind, code: wk.code ?? wk.drop, monster: wk.monster, units: s.units, hours: s.hours, end, fare: (s.toll?.gold ?? 0) + before - after, gold: s.withdraw?.gold ?? 0, bankGold: w.bankGold, spentDay: w.spentDay, layer: ch?.layer, why: String(s.why).slice(0, 240), parent: s.parent, withdraw: s.withdraw, ...(s.party ? { party: s.party.boss, lead: s.party.leader, farm: !!s.party.farm } : {}) });
}, seed as any, true);
for (const p of r.played as any[]) for (const e of p.events ?? []) put({ k: "ev", who: p.step.character, at: p.at, code: e.code, actions: e.actions, hours: e.hours, rule: p.step.reason?.rule });
cur = r.world; pts = pointsOf(r.world); pass(until + 1);
put({ k: "done", points: pointsOf(r.world), start: pointsOf(world), completed: r.completed, steps: r.steps, sec: Math.round(performance.now() - t0) / 1000, crafts: crafts(r.world) });
console.log("done", r.steps, "steps", Math.round(performance.now() - t0) / 1000, "s; points", pointsOf(world), "→", pointsOf(r.world));
