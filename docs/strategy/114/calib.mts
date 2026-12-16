// Task 114 (C): the simulator against the board's trios at the Sun — each trio's sets as read on the tiles (board.json's sightings;
// the raw character: its level, its worn pieces, its belt), its fight under the raid's rule (combat.ts simulateParty through
// monte.ts partyRate, 1,000 rolls), against what the board measured: the account's damage a fight (the leaderboard ÷ its raid
// fights, board.md B.1) and its stacks (a boost one a fight; the tank's restore potion). Beside the simulator's reading of the
// sun_shield (effects.ts: every hit the bearer takes −50%), two others, on a copy of the monster: the first of each round's three
// hits halved (about −16.7% on every hit) and no shield.
//   node --import tsx docs/strategy/114/calib.mts      → docs/strategy/114/calib.md
import { readFileSync, writeFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
await import("./kit.mts");
const { item, monster: monsterOf, itemName } = await import("../../../src/catalog");
const { partyRate } = await import("../../../src/sim/monte");
const { applyGear, baseStats } = await import("../../../src/sim/stats");
import type { Character } from "../../../src/types/api";
const sun = monsterOf("sonnengott")!;
const SLOTS = ["weapon", "rune", "shield", "helmet", "body_armor", "leg_armor", "boots", "ring1", "ring2", "amulet", "artifact1", "artifact2", "artifact3", "utility1", "utility2"];
const threatOf = (codes: string[]): number => codes.reduce((t, c) => t + (item(c)?.effects ?? []).reduce((s, e) => s + (e.code === "threat" ? e.value : 0), 0), 0);
const B = JSON.parse(readFileSync("docs/strategy/114/board.json", "utf8"));
const trios = new Map<string, { read: string; acc: string; names: string[] }>();
for (const s of B.sight) { const k = `${s.read}|${s.acc}`; const t = trios.get(k) ?? { read: s.read, acc: s.acc, names: [] }; t.names.push(s.name); trios.set(k, t); }
const per = (acc: string, read: string): { fights: number | null; perFight: number | null; won: unknown } | undefined => {
  const t = Date.parse(`${read.slice(0, 10)}T${read.slice(11, 13)}:${read.slice(13, 15)}:00Z`);
  const w = B.windows.find((x: { start: number; end: number }) => t >= x.start && t <= x.end + 6 * 60e3);
  return w && B.per.find((p: { acc: string; start: string }) => p.acc === acc && p.start === new Date(w.start).toISOString().slice(0, 16));
};
const o: string[] = ["# 114 C — the simulator against the board's trios at the Sun", "", "Each trio as read on the tiles (the raw characters: level, worn pieces, belt), `partyRate` 1,000 rolls under the raid's rule. **measured**: the leaderboard's damage ÷ the account's raid fights (members' counters; a lost fight's damage in it), and the stacks: a boost falls one a fight (uaprsf's Fire Res and Water Boost 100 → 79 over 22 fights on 12-14).", "", "| read | account (members as tank → strikers) | sim: p · damage a won fight · turns | shield a round's first hit: p · damage | no shield: p · damage | measured: won/fights · damage a fight | sim: potions a won fight (tank; strikers) | falls (sim) |", "|---|---|---|---|---|---|---|---|"];
for (const t of [...trios.values()].filter((x) => x.names.length === 3)) {
  const body = JSON.parse(gunzipSync(readFileSync(`logs/board/${t.read}/acc-${t.acc}-characters.json.gz`)).toString());
  const chars: Character[] = t.names.map((n) => body.data.find((c: Character) => c.name === n));
  const members = chars.map((c) => { const codes = SLOTS.map((g) => (c as unknown as Record<string, string>)[`${g}_slot`]).filter((x) => x && item(x)); return { c, codes, fighter: applyGear(baseStats(c), codes), threat: threatOf(codes) }; });
  members.sort((a, b) => b.threat - a.threat);
  const r = partyRate(members.map((m) => ({ fighter: m.fighter, threat: m.threat })), sun, 1000);
  // the shield's other readings: the first of a round's three hits halved (≈ every hit −50/3 %), or none
  const alt = [50 / 3, 0].map((v) => partyRate(members.map((m) => ({ fighter: m.fighter, threat: m.threat })), { ...sun, code: `sonnengott~${v.toFixed(1)}`, effects: sun.effects.map((e) => (e.code === "sun_shield" ? { ...e, value: v } : e)).filter((e) => e.value > 0) }, 1000));
  const p = per(t.acc, t.read);
  const pots = r.used.map((u, i) => `${members[i].c.name}: ${Object.entries(u).filter(([, q]) => q > 0.005).map(([c, q]) => `${q.toFixed(1)} ${itemName(c).replace(/ Potion$/, "")}`).join(", ") || "none"}`).join("; ");
  o.push(`| ${t.read} | ${t.acc} (${members.map((m) => `${m.c.name} ${m.fighter.stats.hp} HP, fire res ${m.fighter.stats.res_fire ?? "?"}`).join(" → ")}) | ${(r.p * 100).toFixed(1)}% · ${Math.round(r.dmg).toLocaleString("en-US")} · ${r.turns.toFixed(0)} | ${alt.map((a) => `${(a.p * 100).toFixed(1)}% · ${Math.round(a.dmg).toLocaleString("en-US")}`).join(" | ")} | ${p ? `${p.won ?? "—"}/${p.fights ?? "—"} · ${p.perFight ? p.perFight.toLocaleString("en-US") : "—"}` : "—"} | ${pots} | ${r.fell.map((f, i) => (f > 0.005 ? `${members[i].c.name} ${(f * 100).toFixed(0)}%` : "")).filter(Boolean).join(", ") || "none"} |`);
}
writeFileSync("docs/strategy/114/calib.md", o.join("\n") + "\n");
console.log(o.join("\n"));
