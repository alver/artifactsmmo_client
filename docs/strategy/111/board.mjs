// Task 111 (A): the locked fights as the board fights them. Offline, plain Node, nothing of src/; reads only.
// - The members' counters (logs/board/counters/intervals.csv, a row a character and two-hour read): a row counts at a monster
//   when it killed it. A character's deaths are not counted by monster: a row's deaths are the monster's where it is at least
//   80% of the row's kills (a "pure" row) or where the row has none (0); a mixed row with deaths is unknown (≤ its deaths).
//   A monster's fights in a row: its kills + its deaths. Kills an hour: a row's kills ÷ its hours (an event's monster: ÷ the
//   hours the row overlaps the event's windows as the journal saw them, a spawn's hour), the best and the median.
// - The sets: derive.mjs's files replayed (logs/board/derived/reads/, the codes through each read's `dict`): a character on a
//   monster's tile at a read is a sighting — the static tile's monster, an event's tile its monster (portal_efreet_sultan,
//   corrupted_portal, out_of_the_ground, attacking_the_island); the Baby Red Dragon's and the Desert Scorpion's tiles are the
//   Red Dragon's (small_becomes_great) and the Solar Desert Scorpion's (sunsting_awakening) inside that event's window as the
//   journal saw it (logs/journal/ `event` records: the key's start to `until`). A sighting's level is combat's from its XP.
// - A row's set: the character's set at the row's end read, else its start read, when it stood on that monster's tile.
// - The cheapest steady killer: a character with at least 2 rows whose deaths are known, 20 kills in them and deaths at most
//   5% of their fights; the lowest combat level among those rows, then the lowest mean level of its nine pieces.
// - The Sonnengott is a raid: its tile is the raid's (map 344, god_of_the_sun) from 21:00 UTC on a Monday, Wednesday or Friday
//   for its 12 hours.
//   node docs/strategy/111/board.mjs   → docs/strategy/111/board.md, board.json
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
const J = (p) => JSON.parse(readFileSync(p, "utf8"));
const D = (n) => J(`public/data/${n}.json`);
const MONS = ["efreet_sultan", "grimlet", "sandwarden", "sand_snake", "desert_scorpion", "solar_desert_scorpion", "dusk_beetle", "baby_red_dragon", "red_dragon", "fennec", "flameche", "duskworm", "sandwhisper_empress", "sonnengott"];
const FIRST2 = ["uaprsf", "Wudagem"];
const SLOTS = ["weapon", "shield", "helmet", "body_armor", "leg_armor", "boots", "ring1", "ring2", "amulet", "artifact1", "artifact2", "artifact3", "rune", "utility1", "utility2", "bag"];
const XP = D("atlas").xpNeeded, CUM = [0, 0];
for (let L = 2; L <= 50; L++) CUM[L] = CUM[L - 1] + XP[L - 1];
const levelOf = (x) => { let L = 1; while (L < 50 && CUM[L + 1] <= x) L++; return L; };
const items = new Map(D("items").map((i) => [i.code, i]));
const monsters = new Map(D("monsters").map((m) => [m.code, m]));
const name = (c) => items.get(c)?.name ?? c;
// ---- tiles and event windows
const tileMon = new Map();
for (const t of D("maps")) if (t.interactions?.content?.type === "monster") tileMon.set(t.map_id, t.interactions.content.code);
const evTiles = new Map(); // map_id → [{ event, monster }]
for (const e of D("events")) if (e.content.type === "monster") for (const m of e.maps) (evTiles.get(m.map_id) ?? evTiles.set(m.map_id, []).get(m.map_id)).push({ event: e.code, monster: e.content.code });
const windows = new Map(); // event → [[start, end]]
for (const f of readdirSync("logs/journal").filter((f) => f.endsWith(".jsonl")).sort())
  for (const l of readFileSync(`logs/journal/${f}`, "utf8").split("\n")) {
    if (!l.includes('"k":"event"')) continue;
    const r = JSON.parse(l), s = Date.parse(r.key.split("@")[1]), u = Date.parse(r.until);
    const w = windows.get(r.code) ?? windows.set(r.code, []).get(r.code);
    if (!w.some(([a]) => a === s)) w.push([s, u]);
  }
const live = (ev, t) => (windows.get(ev) ?? []).some(([a, b]) => a <= t && t <= b);
const EVENT_OF = { efreet_sultan: "portal_efreet_sultan", grimlet: "corrupted_portal", red_dragon: "small_becomes_great", solar_desert_scorpion: "sunsting_awakening", duskworm: "out_of_the_ground" };
const raidUp = (t) => { const d = new Date(t - 21 * 3.6e6); return [1, 3, 5].includes(d.getUTCDay()) && d.getUTCHours() < 12; };
const monAt = (id, t) => {
  if (id === 344) return raidUp(t) ? "sonnengott" : null;
  const evs = evTiles.get(id) ?? [];
  for (const e of evs) if (live(e.event, t)) return e.monster;
  return tileMon.get(id) ?? (evs.length === 1 ? evs[0].monster : null);
};
// ---- the derived reads replayed: per read, per character its state
const dict = [""];
const state = new Map(); // "acc/char" → { X, m, s, b, h }
const reads = []; // { id, t, chars: Map key → { lvl, m, s, b } }
const accKills = {}; // monster → account → [[read, progress]] (an achievement's combat_kill counter, where one counts it)
const dec = (f, v) => (f === "s" ? v.map((i) => dict[i]) : f === "b" ? v.map((x, i) => (i % 2 ? x : dict[x])) : f === "t" ? v.map((x, i) => (i < 2 ? dict[x] : x)) : v);
for (const f of readdirSync("logs/board/derived/reads").filter((f) => f.endsWith(".json")).sort()) {
  const r = J(`logs/board/derived/reads/${f}`);
  dict.push(...r.dict);
  const seen = new Map();
  for (const [acc, e] of Object.entries(r.acc)) for (let i = 0; i < (e.k ?? []).length; i += 2) { // an account's objective counters (combat_kill:<monster>)
    const key = dict[e.k[i]];
    if (key.startsWith("combat_kill:") && MONS.includes(key.slice(12))) ((accKills[key.slice(12)] ??= {})[acc] ??= []).push([r.id, e.k[i + 1]]);
  }
  for (const [acc, e] of Object.entries(r.acc)) for (const [n, d] of Object.entries(e.c ?? {})) {
    const k = `${acc}/${n}`, ch = state.get(k) ?? {};
    for (const [fl, v] of Object.entries(d)) { if (fl === "x") ch.X = ch.X.map((t, i) => t + (v[i] ?? 0)); else if (fl !== "f") ch[fl] = dec(fl, v); }
    state.set(k, ch);
  }
  for (const acc of Object.keys(r.acc)) for (const [k, ch] of state) if (k.startsWith(`${acc}/`)) seen.set(k, { lvl: levelOf(ch.X[0]), m: ch.m, s: ch.s, b: ch.b, h: ch.h });
  reads.push({ id: r.id, t: r.t, chars: seen });
}
const readById = new Map(reads.map((r) => [r.id, r]));
// ---- sightings
const sight = new Map(MONS.map((m) => [m, []])); // { read, t, key, acc, lvl, s, b }
for (const r of reads) for (const [k, c] of r.chars) {
  const m = monAt(c.m, r.t);
  if (m && sight.has(m)) sight.get(m).push({ read: r.id, t: r.t, key: k, acc: k.split("/")[0], lvl: c.lvl, s: c.s, b: c.b });
}
// ---- the counters' rows
const csv = readFileSync("logs/board/counters/intervals.csv", "utf8").trim().split("\n");
const cols = csv[0].split(",");
const rows = csv.slice(1).map((l) => { const v = l.split(","); return Object.fromEntries(cols.map((c, i) => [c, v[i]])); });
const killsOf = (r) => Object.fromEntries((r.kills || "").split(" ").filter(Boolean).map((x) => { const i = x.lastIndexOf(":"); return [x.slice(0, i), Number(x.slice(i + 1))]; }));
const atRow = (r, key, mon) => { // the row's set on the monster's tile (end read, else start); the level at the start read
  const a = readById.get(r.from)?.chars.get(key), b = readById.get(r.to)?.chars.get(key);
  const on = [b && monAt(b.m, readById.get(r.to).t) === mon ? b : null, a && monAt(a.m, readById.get(r.from).t) === mon ? a : null].find(Boolean);
  return { lvl: a?.lvl ?? b?.lvl, set: on };
};
const tOf = (id) => Date.parse(`${id.slice(0, 10)}T${id.slice(11, 13)}:${id.slice(13, 15)}:00Z`);
/** A row's hours at a monster: its own, or (an event's monster) its overlap with the event's windows; the Sonnengott's raid: its 12 h window's. */
const hoursOf = (mon, r) => {
  const a = tOf(r.from), b = tOf(r.to), ev = EVENT_OF[mon];
  if (!ev) return Number(r.hours);
  const o = (windows.get(ev) ?? []).reduce((t, [s, u]) => t + Math.max(0, Math.min(b, u) - Math.max(a, s)), 0) / 3.6e6;
  return o > 0 ? o : Number(r.hours);
};
const by = {};
for (const mon of MONS) by[mon] = { rows: [] };
for (const r of rows) {
  const k = killsOf(r), tot = Object.values(k).reduce((a, b) => a + b, 0), key = `${r.account}/${r.character}`;
  for (const mon of MONS) if (k[mon]) {
    const pure = k[mon] >= 0.8 * tot, x = atRow(r, key, mon), deaths = pure || r.deaths === "0" ? Number(r.deaths) : null;
    by[mon].rows.push({ key, acc: r.account, from: r.from, to: r.to, h: hoursOf(mon, r), kills: k[mon], pure, deaths, fights: deaths == null ? null : k[mon] + deaths, rowDeaths: Number(r.deaths), lvl: x.lvl, set: x.set, use: Number((r.actions.match(/(?:^| )use:(\d+)/) ?? [])[1] ?? 0) });
  }
}
// ---- tables
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor((s.length - 1) / 2)] : 0; };
const r1 = (x) => Math.round(x * 10) / 10;
const potion = (c) => items.get(c)?.type === "utility";
const food = (c) => items.get(c)?.type === "consumable" && (items.get(c).effects ?? []).some((e) => e.code === "heal");
const gearLvl = (s) => { const g = s.slice(0, 9).map((c) => items.get(c)?.level ?? 0); return g.reduce((a, b) => a + b, 0) / 9; };
const top = (arr, n = 3) => { const c = new Map(); for (const x of arr) c.set(x, (c.get(x) ?? 0) + 1); return [...c].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, n); };
const setStr = (s) => s.slice(0, 13).filter(Boolean).join(", ") + (s[13] || s[14] ? ` · belt ${[s[13], s[14]].filter(Boolean).join(", ")}` : "");
const out = { made: reads.at(-1).id, first: reads[0].id, monsters: {}, accKills };
const o = [];
o.push("# 111 A — the locked fights as the board fights them", "");
o.push(`Written by \`docs/strategy/111/board.mjs\` from the board's derived reads ${reads[0].id} → ${reads.at(-1).id} (${reads.length} whole reads), the members' counters (\`logs/board/counters/intervals.csv\`, ${rows.length} rows) and the journal's event windows; the definitions in the script's header. **Known** rows: the monster's deaths are known there (a pure row — the monster at least 80% of its kills — or a row with no death); a mixed row's deaths are not the monster's alone (its upper bound in A.3). An event's monster's hours are the spawns' hours inside the row (the journal's windows). Levels are combat's.`, "");
o.push("## A.1 Who kills it", "", "| monster (lvl) | rows · kills (members) | known rows: kills, deaths, fights, h | kills/h best · median (known rows) | killers' combat levels | sightings (character-reads) · accounts | cheapest steady killer | the first two |", "|---|---|---|---|---|---|---|---|");
for (const mon of MONS) {
  const m = monsters.get(mon), R = by[mon].rows, P = R.filter((r) => r.deaths != null), S = sight.get(mon);
  const kh = P.map((r) => r.kills / r.h);
  // a character's steady record
  const chars = new Map();
  for (const r of P) (chars.get(r.key) ?? chars.set(r.key, []).get(r.key)).push(r);
  const steady = [...chars].map(([key, rs]) => { rs.sort((a, b) => (a.from < b.from ? -1 : 1)); const k = rs.reduce((t, r) => t + r.kills, 0), d = rs.reduce((t, r) => t + r.deaths, 0), f = rs.reduce((t, r) => t + r.fights, 0); const sets = rs.map((r) => r.set?.s).filter(Boolean); return { key, n: rs.length, k, d, f, lvl: Math.min(...rs.map((r) => r.lvl ?? 99)), set: sets[0] ?? S.find((x) => x.key === key)?.s, kh: Math.max(...rs.map((r) => r.kills / r.h)), uses: rs.reduce((t, r) => t + r.use, 0) }; })
    .filter((x) => x.n >= 2 && x.k >= 20 && x.d <= 0.05 * x.f).sort((a, b) => a.lvl - b.lvl || (a.set && b.set ? gearLvl(a.set) - gearLvl(b.set) : 0));
  const cheap = steady[0];
  const f2 = FIRST2.map((a) => { const ss = S.filter((x) => x.acc === a); const rs = R.filter((r) => r.acc === a); const s0 = ss.at(-1)?.s ?? rs.map((r) => r.set?.s).filter(Boolean).at(-1); return s0 ? `${a} (${ss.at(-1)?.key.split("/")[1] ?? rs.at(-1).key.split("/")[1]}, ${ss.at(-1)?.lvl ?? rs.at(-1).lvl}): ${setStr(s0)}` : null; }).filter(Boolean);
  const lv = R.map((r) => r.lvl).filter(Boolean);
  o.push(`| ${m.name} (${m.level}, ${m.type}) | ${R.length} · ${R.reduce((t, r) => t + r.kills, 0)} | ${P.length}: ${P.reduce((t, r) => t + r.kills, 0)}, ${P.reduce((t, r) => t + r.deaths, 0)}, ${P.reduce((t, r) => t + r.fights, 0)}, ${r1(P.reduce((t, r) => t + r.h, 0))} h | ${r1(Math.max(0, ...kh))} · ${r1(med(kh))} | ${lv.length ? `${Math.min(...lv)}–${Math.max(...lv)}` : "—"} | ${S.length} · ${new Set(S.map((x) => x.acc)).size} | ${cheap ? `${cheap.key} at ${cheap.lvl}: ${cheap.n} rows, ${cheap.k} kills, ${cheap.d} deaths, ${r1(cheap.kh)}/h${cheap.set ? ` — ${setStr(cheap.set)}` : ""}` : "none steady"} | ${f2.join("; ") || "—"} |`);
  out.monsters[mon] = { rows: R.map(({ set, ...r }) => ({ ...r, set: set?.s ?? null, bag: set?.b ?? null })), sightings: S, steady };
}
// A.2: the sets by slot (the sightings', the Sonnengott's from its rows)
o.push("", "## A.2 In what: the sets seen on its tile, by slot", "", "The three commonest codes of each slot among the sightings (count); the utility slots, the rune and the bag's potions and food (a code in the bag's five largest stacks).", "");
for (const mon of MONS) {
  const S = sight.get(mon);
  if (!S.length) { o.push(`### ${monsters.get(mon).name}: no sighting`, ""); continue; }
  o.push(`### ${monsters.get(mon).name} (${S.length} sightings; levels ${Math.min(...S.map((x) => x.lvl))}–${Math.max(...S.map((x) => x.lvl))})`, "", "| slot | the commonest (count) |", "|---|---|");
  for (const [i, g] of SLOTS.entries()) {
    if (g === "ring2" || g === "artifact2" || g === "artifact3" || g === "utility2" || g === "bag") continue;
    const pick = g === "ring1" ? S.flatMap((x) => [x.s[6], x.s[7]]) : g === "artifact1" ? S.flatMap((x) => [x.s[9], x.s[10], x.s[11]]) : g === "utility1" ? S.flatMap((x) => [x.s[13], x.s[14]]) : S.map((x) => x.s[i]);
    o.push(`| ${g === "ring1" ? "rings" : g === "artifact1" ? "artifacts" : g === "utility1" ? "utilities (belt)" : g} | ${top(pick.map((c) => c || "—"), g === "utility1" || g === "artifact1" ? 6 : 3).map(([c, n]) => `${c === "—" ? "empty" : c} (${n})`).join(", ")} |`);
  }
  o.push(`| bag: potions | ${top(S.flatMap((x) => (x.b ?? []).filter((c, i) => i % 2 === 0 && potion(c))), 5).map(([c, n]) => `${c} (${n})`).join(", ") || "—"} |`);
  o.push(`| bag: food | ${top(S.flatMap((x) => (x.b ?? []).filter((c, i) => i % 2 === 0 && food(c))), 4).map(([c, n]) => `${c} (${n})`).join(", ") || "—"} |`, "");
}
// A.3: the killers by account (members' rows)
o.push("## A.3 The killers by character (members' rows)", "", "| monster | character | combat | rows (known) | kills | deaths known (+ up to, mixed rows) | best kills/h | `use` actions (known rows) | set on the tile (latest) |", "|---|---|---|---|---|---|---|---|---|");
for (const mon of MONS) {
  const chars = new Map();
  for (const r of by[mon].rows) (chars.get(r.key) ?? chars.set(r.key, []).get(r.key)).push(r);
  const list = [...chars].map(([k, rs]) => ({ k, rs, kills: rs.reduce((t, r) => t + r.kills, 0) })).filter((x) => x.kills >= 20).sort((a, b) => b.kills - a.kills).slice(0, 15);
  for (const { k, rs, kills } of list) {
    const P = rs.filter((r) => r.deaths != null), up = rs.filter((r) => r.deaths == null).reduce((t, r) => t + r.rowDeaths, 0), lv = rs.map((r) => r.lvl).filter(Boolean), set = rs.map((r) => r.set?.s).filter(Boolean).at(-1);
    o.push(`| ${monsters.get(mon).name} | ${k} | ${Math.min(...lv)}–${Math.max(...lv)} | ${rs.length} (${P.length}) | ${kills} | ${P.reduce((t, r) => t + r.deaths, 0)}${up ? ` (+ up to ${up})` : ""} | ${r1(Math.max(...rs.map((r) => r.kills / r.h)))} | ${P.reduce((t, r) => t + r.use, 0)} | ${set ? setStr(set) : "—"} |`);
  }
}
writeFileSync("docs/strategy/111/board.md", o.join("\n") + "\n");
writeFileSync("docs/strategy/111/board.json", JSON.stringify(out));
console.error("reads", reads.length, "rows", rows.length, Object.fromEntries(MONS.map((m) => [m, [by[m].rows.length, sight.get(m).length]])));
