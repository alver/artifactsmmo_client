// Task 139 (proof 2): the three raid windows on record played through the new loop — scripts/fixtures/raid-windows-139.json (the Sun of
// 12-25, the Fairy of 12-27, the Sun of 12-28, read from the live records: the pool's seconds; each party's members with their base
// stats on the next morning's World and their raid sets; each fight's cooldown, the HP after it and the stacks before it). For each
// party: the first call at the opening; after each fight the members' HP as its record holds them and sim/monte.ts partyNeed at the
// floor (75%; the tank eats whenever below full) — no meal: the next call at the cooldown's end and an answer's way (LAT 0.7 s, the windows' mean); a meal or more (in one
// `use` each, side by side): one call more (USE 3.4 s); the fights whose call reaches the game inside the pool. Past the played fights
// the last one's HP repeats. Each fight the loop starts below full HP: the forecast there (its win, the member's falls) against full. The played 6, 5 and 8 against
// the loop's. npm run check -- check-raid-windows
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { item, loadCatalog, monster } from "../src/catalog";
import { applyGear } from "../src/sim/stats";
import { partyNeed, partyRate, tankOf, WIN_N } from "../src/sim/monte";
import type { EffectiveStats } from "../src/sim/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();

type Fight = { t: string; cd: number; hp: Record<string, number>; before: Record<string, Record<string, number>> };
type Party = { key: string; leader: string; members: { name: string; level: number; base: EffectiveStats; wear: string[] }[]; fights: Fight[] };
const windows = JSON.parse(await readFile("scripts/fixtures/raid-windows-139.json", "utf8")) as { day: string; code: string; boss: string; pool: number; parties: Party[] }[];
const LAT = 0.7, USE = 3.4, FLOOR = 0.75, PLAYED: Record<string, number> = { "2026-12-25": 6, "2026-12-27": 5, "2026-12-28": 8 };
const threat = (codes: string[]): number => codes.reduce((t, c) => t + (item(c)?.effects ?? []).reduce((s, e) => s + (e.code === "threat" ? e.value : 0), 0), 0);
const cases: [string, boolean, string][] = [];
for (const w of windows) {
  const m = monster(w.boss)!;
  let played = 0, fits = 0;
  const rows: string[] = [];
  for (const p of w.parties) {
    played += p.fights.length;
    // each member in its raid set with the potions it wore at the window's first fight
    const fighters = p.members.map((x) => applyGear(x.base, [...x.wear, ...Object.keys(p.fights[0].before[x.name] ?? {})]));
    const cd = Math.max(...p.fights.map((f) => f.cd)) - 0.3; // the records' whole seconds; the 499s read x.7
    let t = 0, n = 0;
    const meals: string[] = [], below: string[] = [];
    while (t + LAT / 2 <= w.pool) {
      n++;
      const hp = p.fights[Math.min(n, p.fights.length) - 1].hp;
      const members = p.members.map((x, i) => ({ fighter: fighters[i], threat: threat(x.wear), ...(hp[x.name] < fighters[i].stats.hp ? { hp: hp[x.name] } : {}) }));
      const need = partyNeed(members, m, FLOOR, tankOf(members));
      if ([...members.keys()].some((i) => members[i].hp != null && !need.has(i))) {
        const stand = partyRate(members.map((x, i) => (need.has(i) ? { fighter: x.fighter, threat: x.threat } : x)), m, WIN_N, "need"), full = partyRate(members.map((x) => ({ fighter: x.fighter, threat: x.threat })), m, WIN_N, "need");
        const low = p.members.flatMap((_, i) => (members[i].hp != null && !need.has(i) ? [i] : []));
        below.push(`${n + 1}: ${low.map((i) => `${p.members[i].name} ${hp[p.members[i].name]}/${fighters[i].stats.hp} (falls ${Math.round(stand.fell[i] * 100)}% vs ${Math.round(full.fell[i] * 100)}%)`).join(", ")} — wins ${Math.round(stand.p * 100)}% vs ${Math.round(full.p * 100)}% at full`);
      }
      meals.push(need.size ? [...need].map((i) => p.members[i].name).join("+") : "—");
      t += cd + LAT + (need.size ? USE : 0);
    }
    fits += n;
    rows.push(`${p.leader}'s party: played ${p.fights.length}, the loop ${n} (cycle ${cd.toFixed(1)} + ${LAT}${meals.some((x) => x !== "—") ? ` + ${USE} where a member eats` : ""}); meals after each fight: ${meals.slice(0, -1).join(", ") || "none"}${below.length ? `; fought below full HP — ${below.join("; ")}` : ""}`);
  }
  cases.push([`${w.day} ${w.code} (pool ${w.pool.toFixed(1)} s): the loop fits at least the ${PLAYED[w.day]} played`, played === PLAYED[w.day] && fits >= played, `the loop ${fits} where ${played} were played\n     ${rows.join("\n     ")}`]);
}
let failed = 0;
for (const [name, ok, detail] of cases) { if (!ok) failed++; console.log(`${ok ? "ok  " : "FAIL"} ${name}\n     ${detail}`); }
console.log(failed ? `check-raid-windows: ${failed} of ${cases.length} failed` : `check-raid-windows: ${cases.length} cases ok`);
process.exit(failed ? 1 : 0);
