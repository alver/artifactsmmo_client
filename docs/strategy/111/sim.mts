// Task 111 (B): the sim against the board. Five of A's cases played in src/sim/ as they stood: the character's body as the board's
// raw read holds it (logs/board/<day>/<HHMM>Z/acc-<account>-characters.json.gz: the API's totals, its worn set, its utility
// stacks), stats.ts currentFighter, combat.ts simulate with its crits rolled (mulberry32, seeded by the case) 1,000 times
// from full HP. A row: p, the fight's seconds a win (xp.ts fightSec: 2 s a turn, 5 at least), the HP a win leaves, the
// potions a win (`used`, over the wins); beside it the board's counters (A: board.json — the character's rows at that monster,
// kills, deaths known and up to, the hours: an event's spawn hours). Variants name where the solve and the board part: the
// belt off (no potion: the solve's rule for a fight alone), the rune off, the character's base stats as the catalog reads
// them (totals less its worn items: a non-zero rest beside the level's own is the catalog's gap), and First (the live World,
// world.json) in the board's very set, the pieces the fleet does not hold marked.
//   node --import tsx docs/strategy/111/sim.mts > docs/strategy/111/sim.md
import { readFileSync, readdirSync } from "node:fs";
import { gunzipSync } from "node:zlib";
(globalThis as { localStorage?: unknown }).localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 };
(globalThis as { fetch: unknown }).fetch = () => Promise.reject(new Error("no request"));
const { setDataReader } = await import("../../../src/catalog/load");
const { loadCatalog, item, monster: monsterOf } = await import("../../../src/catalog");
const { simulate } = await import("../../../src/sim/combat");
const { currentFighter, baseStats, applyGear } = await import("../../../src/sim/stats");
const { fightSec } = await import("../../../src/plan/xp");
const { GEAR_SLOTS, slotCode } = await import("../../../src/types/api");
import type { Character } from "../../../src/types/api";
import type { Fighter } from "../../../src/sim/types";
setDataReader(async (n: string) => JSON.parse(readFileSync(`public/data/${n}.json`, "utf8")));
await loadCatalog();
const N = 1000;
const B = JSON.parse(readFileSync("docs/strategy/111/board.json", "utf8"));
const W = JSON.parse(readFileSync("docs/strategy/111/world.json", "utf8")).world;
const held = (c: string): number => W.bank.filter((b: { code: string }) => b.code === c).reduce((t: number, b: { quantity: number }) => t + b.quantity, 0) + (W.bags[c] ?? 0) + W.characters.filter((ch: Character) => GEAR_SLOTS.some((g) => slotCode(ch, g) === c)).length;
const First: Character = W.characters.find((c: Character) => c.name === "First");
const CASES = [
  { mon: "efreet_sultan", acc: "Turbofish", ch: "Orchid", read: "2026-12-12/1400Z" },
  { mon: "efreet_sultan", acc: "Myoto", ch: "Gaia", read: "2026-12-05/0800Z" },
  { mon: "baby_red_dragon", acc: "Turbofish", ch: "Orchid", read: "2026-12-07/2000Z" },
  { mon: "flameche", acc: "uaprsf", ch: "frtFish", read: "2026-12-08/0600Z" },
  { mon: "sandwarden", acc: "Turbofish", ch: "Dorothy", read: "2026-12-13/1200Z" },
];
const seeded = (seed: number): (() => number) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
type Roll = { p: number; sec: number; hp: number; maxHp: number; used: Record<string, number>; turns: number };
const roll = (f: Fighter, mon: string, seed: number): Roll => {
  const m = monsterOf(mon)!, rng = seeded(seed);
  let wins = 0, turns = 0, hp = 0, maxHp = 0;
  const used: Record<string, number> = {};
  for (let i = 0; i < N; i++) {
    const r = simulate(f, m, { rng });
    maxHp = r.maxHp;
    if (!r.win) continue;
    wins++; turns += r.turns; hp += r.hpRemaining;
    for (const [c, q] of Object.entries(r.used)) used[c] = (used[c] ?? 0) + q;
  }
  const w = Math.max(1, wins);
  return { p: wins / N, sec: wins ? fightSec(turns / w) : Infinity, hp: hp / w, maxHp, used: Object.fromEntries(Object.entries(used).map(([c, q]) => [c, Math.round((q / w) * 100) / 100])), turns: turns / w };
};
const pc = (p: number): string => `${Math.round(p * 1000) / 10}%`;
const fmt = (r: Roll): string => `${pc(r.p)} · ${Number.isFinite(r.sec) ? Math.round(r.sec) : "—"} s · ${Math.round(r.hp)}/${r.maxHp} HP · ${Object.entries(r.used).map(([c, q]) => `${q} ${c}`).join(", ") || "no potion"}`;
const bodyOf = (acc: string, ch: string, read: string): Character => {
  const dir = `logs/board/${read}`;
  const f = readdirSync(dir).find((x) => x === `acc-${acc}-characters.json.gz`)!;
  return (JSON.parse(gunzipSync(readFileSync(`${dir}/${f}`)).toString()).data as Character[]).find((c) => c.name === ch)!;
};
const strip = (ch: Character, slots: string[]): Character => ({ ...ch, ...Object.fromEntries(slots.flatMap((s) => [[`${s}_slot`, ""], [`${s}_slot_quantity`, 0]])) }) as Character;
const o: string[] = [];
o.push("# 111 B — the sim against the board", "");
o.push(`Written by \`docs/strategy/111/sim.mts\`: each case's character as the board's raw read holds it, \`simulate\` with the crits rolled ${N} times from full HP (the method in the script's header). A sim cell: p · the fight's seconds a win · the HP a win leaves · the potions a win.`, "");
o.push("| case | the board (counters) | the sim, as worn | belt off | rune off | First in the same set | the catalog's base stats (rest beside the level) |", "|---|---|---|---|---|---|---|");
const notes: string[] = [];
for (const [i, c] of CASES.entries()) {
  const ch = bodyOf(c.acc, c.ch, c.read), m = monsterOf(c.mon)!;
  const rows = (B.monsters[c.mon].rows as any[]).filter((r) => r.key === `${c.acc}/${c.ch}`);
  const known = rows.filter((r) => r.deaths != null), up = rows.filter((r) => r.deaths == null).reduce((t, r) => t + r.rowDeaths, 0);
  const kills = rows.reduce((t, r) => t + r.kills, 0), deaths = known.reduce((t, r) => t + r.deaths, 0), h = rows.reduce((t, r) => t + r.h, 0);
  const acc = B.accKills[c.mon]?.[c.acc] as [string, number][] | undefined;
  const board = rows.length ? `${kills} kills, ${deaths} deaths${up ? ` (+ up to ${up} in mixed rows)` : ""} in ${Math.round(h * 10) / 10} h (${rows.length} rows; best ${Math.round(Math.max(...rows.map((r) => r.kills / r.h)))}/h)` : acc ? `no counters (not a member); the account's combat_kill counter ${acc.map(([r, q]) => `${q} at ${r}`).join(", ")}` : "no counters";
  const worn = roll(currentFighter(ch), c.mon, 1000 + i);
  const noBelt = roll(currentFighter(strip(ch, ["utility1", "utility2"])), c.mon, 1000 + i);
  const noRune = roll(currentFighter(strip(ch, ["rune"])), c.mon, 1000 + i);
  const codes = GEAR_SLOTS.map((g) => slotCode(ch, g)).filter((x): x is string => !!x);
  const lack = [...new Set(codes.filter((x) => item(x)?.type !== "utility" && held(x) < (codes.filter((y) => y === x).length)))];
  const first = roll(applyGear(baseStats(First), codes), c.mon, 1000 + i);
  // the catalog's read of the character: its totals less its worn items, beside the level's own (hp 115 + 5·L, initiative 100, the rest 0)
  const b = baseStats(ch) as unknown as Record<string, number>;
  const rest = Object.entries(b).filter(([k, v]) => (k === "hp" ? v !== 115 + 5 * ch.level : k === "initiative" ? v !== 100 : v !== 0) && !["wisdom", "prospecting", "haste"].includes(k)).map(([k, v]) => `${k} ${k === "hp" ? v - 115 - 5 * ch.level : k === "initiative" ? v - 100 : v}`);
  const belt = ["utility1", "utility2"].map((s) => (ch as any)[`${s}_slot`] ? `${(ch as any)[`${s}_slot`]}×${(ch as any)[`${s}_slot_quantity`]}` : "").filter(Boolean).join(", ") || "none";
  o.push(`| ${i + 1}. ${m.name} — ${c.acc}/${c.ch} at ${ch.level}, ${c.read}: ${codes.filter((x) => item(x)?.type !== "utility").join(", ")}; belt ${belt} | ${board} | ${fmt(worn)} | ${fmt(noBelt)} | ${fmt(noRune)} | ${fmt(first)}${lack.length ? ` (we lack: ${lack.join(", ")})` : ""} | ${rest.join(", ") || "none"} |`);
  notes.push(`${i + 1}: ${c.mon} ${c.acc}/${c.ch} max_hp ${ch.max_hp} init ${ch.initiative} turns a win ${worn.turns.toFixed(1)}; First's max_hp in that set ${first.maxHp}`);
}
o.push("", ...notes.map((n) => `- ${n}`));
o.push("- The counters count kills, deaths and fights, not potions: a fight drinks its belt without a `use` action (the rows' `use` are the food eaten), and the belt stacks are refilled between two reads (Orchid at the Baby Red Dragon: 100 greater health at 18:00, 80 at 20:00 after 71 kills, 100 at 22:00), so no read pins the potions a win. Orchid's row of 12-08 00:00–02:00 — 12 dragons, 71 bats, **50 deaths**, its belt empty at 00:00 — is the fight without its potions, as the sim's \"belt off\" says.");
o.push("- The catalog: every case's base stats (its totals less its worn items by public/data/items.json) are the level's own, so the catalog of 11-04 reads these sets as the game does; B made no catalog read (no request).");
// Flameche: our solve finds no set in any kit (C) while First in frtFish's set wins (case 4) — which of its pieces we lack decide it
{
  const ch = bodyOf("uaprsf", "frtFish", "2026-12-08/0600Z"), codes = GEAR_SLOTS.map((g) => slotCode(ch, g)).filter((x): x is string => !!x);
  const swap = (from: string[], to: string[]): string[] => codes.map((c) => (from.includes(c) ? to[from.indexOf(c)] : c)).filter(Boolean);
  const ours = (c: string): string => (held(c) ? "held" : item(c)?.craft ? `${item(c)!.craft!.skill} ${item(c)!.craft!.level}` : "not made by a craft");
  const V: [string, string[]][] = [
    ["frtFish's set", codes],
    ["its three artifacts → ours (novice_guide, perfect_pearl, lost_world_map)", swap(["sandwhisper_codex", "life_crystal", "altar_totem"], ["novice_guide", "perfect_pearl", "lost_world_map"])],
    ["its rune → healing_rune", swap(["enchanted_rune"], ["healing_rune"])],
    ["its crown → mithril_helm", swap(["corrupted_crown"], ["mithril_helm"])],
    ["its fire_shield → mithril_shield", swap(["fire_shield"], ["mithril_shield"])],
    ["no greater_health_potion (fire_res only)", codes.filter((c) => c !== "greater_health_potion")],
    ["artifacts, rune and crown → ours", swap(["sandwhisper_codex", "life_crystal", "altar_totem", "enchanted_rune", "corrupted_crown"], ["novice_guide", "perfect_pearl", "lost_world_map", "healing_rune", "mithril_helm"])],
  ];
  o.push("", "## Flameche: which of the board's pieces decide it (First, 1,000 fights each)", "", `frtFish's pieces and where ours would come from: ${codes.filter((c) => item(c)?.type !== "utility").map((c) => `${c} (${ours(c)})`).join(", ")}.`, "", "| First in | the sim |", "|---|---|");
  for (const [label, set] of V) o.push(`| ${label} | ${fmt(roll(applyGear(baseStats(First), set), "flameche", 4004))} |`);
}
console.log(o.join("\n"));
