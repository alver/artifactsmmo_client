// Task 114 (A, B): the God of the Sun on the board. Offline, plain Node, nothing of src/; reads only the board's raw reads
// (logs/board/<day>/<HHMM>Z/*.json.gz, every 200 body as the API gave it), its members' counters (logs/board/counters/
// intervals.csv) and the catalog. Writes docs/strategy/114/board.md and board.json.
// - A window: Mon, Wed, Fri 21:00 UTC to its instance's `ended_at` (the raids reads: the day's first read since 12-07), else
//   12 h. The instances since 12-04 from the raids reads, 11-30 from 069's (failure, 0 accounts).
// - The pool's speed: the Sun's leaderboard in every read (the latest instance's damage by account; its sum is what the pool lost).
// - A sighting: a character on map 344 or 347 (the raid's two tiles) at a read — its account, level, HP, threat, fire res, the
//   set by slot, the rune, the belt (utility slots and quantities), the bag's potions, food, Sonnengott coins and keys.
// - A trio: an account's sightings at one read; its tank the member of the highest threat (the boss strikes it 90% of the
//   time, combat.ts targetOf), a tie to the most HP.
// - An account's record a window: king_of_the_sun's counter (combat_kill sonnengott, its achievements) before and after the
//   window — the won fights; the members' counters (a member account's characters only): raid_fight actions, sonnengott kills
//   and deaths in the intervals that overlap the window; the leaderboard's damage at the window's last read before the next.
// - A kit's measure: the mean level of the nine pieces (weapon, shield, helmet, body, legs, boots, two rings, amulet).
//   node docs/strategy/114/board.mjs
import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { gunzipSync } from "node:zlib";
const J = (p) => JSON.parse(readFileSync(p, "utf8"));
const Z = (p) => JSON.parse(gunzipSync(readFileSync(p)));
const D = (n) => J(`public/data/${n}.json`);
const items = new Map(D("items").map((i) => [i.code, i]));
const nm = (c) => items.get(c)?.name ?? c;
const lvl = (c) => items.get(c)?.level ?? 0;
const SLOTS = ["weapon", "shield", "helmet", "body_armor", "leg_armor", "boots", "ring1", "ring2", "amulet", "artifact1", "artifact2", "artifact3"];
const NINE = SLOTS.slice(0, 9);
const TILES = new Set([344, 347]);
const tileOf = new Map(D("maps").map((m) => [m.map_id, m]));
const contentAt = (id) => { const c = tileOf.get(id)?.interactions?.content; return c ? `${c.type}:${c.code}` : `map ${id}`; };
const B = "logs/board";
const reads = [];
for (const d of readdirSync(B).filter((x) => /^\d{4}-\d\d-\d\d$/.test(x)).sort())
  for (const t of readdirSync(`${B}/${d}`).filter((x) => /^\d{4}Z$/.test(x)).sort()) reads.push({ id: `${d}/${t}`, dir: `${B}/${d}/${t}`, t: Date.parse(`${d}T${t.slice(0, 2)}:${t.slice(2, 4)}:00Z`) });
// ---- the raids reads: instances; the leaderboard every read
const inst = new Map(); // starts_at → last state
const lbs = []; // { read, t, rows: [[acc, dmg]] }
for (const r of reads) {
  const f = existsSync(r.dir) ? readdirSync(r.dir) : [];
  if (f.includes("raids-1.json.gz")) for (const x of Z(`${r.dir}/raids-1.json.gz`).data) if (x.code === "god_of_the_sun") for (const i of [x.latest_instance, x.active_instance]) if (i) inst.set(i.starts_at, { ...i, read: r.id });
  if (f.includes("raid-god_of_the_sun-leaderboard-1.json.gz")) lbs.push({ read: r.id, t: r.t, rows: Z(`${r.dir}/raid-god_of_the_sun-leaderboard-1.json.gz`).data.map((e) => [e.account, e.points]) });
}
const windows = [...inst.values()].map((i) => ({ start: Date.parse(i.starts_at), end: Date.parse(i.ended_at ?? i.ends_at), i })).sort((a, b) => a.start - b.start);
windows.unshift({ start: Date.parse("2026-11-30T21:00:00Z"), end: Date.parse("2026-12-01T09:00:00Z"), i: { starts_at: "2026-11-30T21:00:00Z", status: "finished_failure", remaining_hp: 2000000, participant_count: 0, ended_at: "2026-12-01T09:00:00Z", read: "069" } });
// the windows no raids read holds (12-02): Mon/Wed/Fri 21:00 between 11-24 and the first read instance
for (let t = Date.parse("2026-11-24T21:00:00Z"); t < Date.parse("2026-12-16T00:00:00Z"); t += 864e5) {
  const d = new Date(t).getUTCDay();
  if ([1, 3, 5].includes(d) && !windows.some((w) => w.start === t)) windows.push({ start: t, end: t + 12 * 3.6e6, i: { starts_at: new Date(t).toISOString(), status: "not read", read: "—" } });
}
windows.sort((a, b) => a.start - b.start);
const winOf = (t) => windows.find((w) => t >= w.start && t <= w.end + 6 * 60e3); // a read starts on the hour and takes ~6 min
// ---- the characters: sightings; and every Powerful Rune / Sonnengott Cloak seen anywhere
const sight = [];
const holders = new Map(); // "acc/char/code" → { first, last, where: Set, how }
const accs = new Set();
const most = new Map(); // "acc/code" → the most copies its characters hold (worn or in a bag) at one read
const bagOf = (c) => { const m = new Map(); for (const s of c.inventory ?? []) if (s.code) m.set(s.code, (m.get(s.code) ?? 0) + s.quantity); return m; };
for (const r of reads) {
  if (!existsSync(r.dir)) continue;
  for (const f of readdirSync(r.dir).filter((x) => /^acc-.+-characters\.json\.gz$/.test(x))) {
    let body;
    try { body = Z(`${r.dir}/${f}`); } catch { continue; }
    const held = new Map();
    for (const c of body.data ?? []) for (const code of ["powerful_rune", "sonnengott_cloak"]) {
      const n = (code === "powerful_rune" ? c.rune_slot === code : c.body_armor_slot === code) + (bagOf(c).get(code) ?? 0);
      if (n) held.set(`${c.account}/${code}`, (held.get(`${c.account}/${code}`) ?? 0) + n);
    }
    for (const [k, n] of held) most.set(k, Math.max(most.get(k) ?? 0, n));
    for (const c of body.data ?? []) {
      const bag = bagOf(c);
      for (const code of ["powerful_rune", "sonnengott_cloak"]) {
        const worn = code === "powerful_rune" ? c.rune_slot === code : c.body_armor_slot === code;
        if (!worn && !bag.has(code)) continue;
        const k = `${c.account}/${c.name}/${code}`, h = holders.get(k) ?? { acc: c.account, name: c.name, code, first: r.id, last: r.id, worn: new Map(), bag: 0 };
        h.last = r.id;
        if (worn) h.worn.set(contentAt(c.map_id), (h.worn.get(contentAt(c.map_id)) ?? 0) + 1); else h.bag++;
        holders.set(k, h);
      }
      if (!TILES.has(c.map_id)) continue;
      accs.add(c.account);
      const pots = [...bag].filter(([x]) => items.get(x)?.type === "utility").map(([x, q]) => `${x}×${q}`);
      const food = [...bag].filter(([x]) => items.get(x)?.type === "consumable" && items.get(x).effects?.some((e) => e.code === "heal")).map(([x, q]) => `${x}×${q}`);
      sight.push({
        read: r.id, t: r.t, acc: c.account, name: c.name, level: c.level, hp: c.hp, max: c.max_hp, threat: c.threat ?? 0, resFire: c.res_fire, crit: c.critical_strike, init: c.initiative, map: c.map_id,
        set: Object.fromEntries(SLOTS.map((s) => [s, c[`${s}_slot`] || ""])), rune: c.rune_slot || "",
        belt: [1, 2].map((i) => (c[`utility${i}_slot`] ? `${c[`utility${i}_slot`]}×${c[`utility${i}_slot_quantity`]}` : "")).filter(Boolean),
        pots, food, coins: bag.get("sonnengott_coin") ?? 0, keys: bag.get("sonnengott_key") ?? 0, bagSlot: c.bag_slot || "",
        kit: NINE.reduce((t, s) => t + lvl(c[`${s}_slot`]), 0) / 9,
      });
    }
  }
}
// ---- king_of_the_sun's counter by account and read (the accounts seen on the tiles or on the leaderboard)
for (const l of lbs) for (const [a] of l.rows) accs.add(a);
const king = new Map(); // acc → [[t, progress, completed]]
for (const r of reads) {
  if (!existsSync(r.dir)) continue;
  for (const a of accs) {
    const files = readdirSync(r.dir).filter((x) => x.startsWith(`acc-${a}-achievements-`));
    for (const f of files) {
      let body;
      try { body = Z(`${r.dir}/${f}`); } catch { continue; }
      const k = body.data?.find((x) => x.code === "king_of_the_sun");
      if (k) (king.get(a) ?? king.set(a, []).get(a)).push([r.t, k.objectives[0].progress ?? 0, k.completed_at ?? null, r.id]);
      const u = body.data?.find((x) => x.code === "ultimate_rune");
      if (u?.completed_at) holders.set(`${a}/—/ultimate_rune`, { acc: a, name: "—", code: "ultimate_rune", first: u.completed_at, last: r.id, worn: new Map(), bag: 0 });
    }
  }
}
const kingAt = (a, t) => { let v; for (const x of king.get(a) ?? []) if (x[0] <= t) v = x; return v; };
// ---- the members' counters
const csv = readFileSync(`${B}/counters/intervals.csv`, "utf8").trim().split("\n");
const head = csv.shift().split(",");
const col = (n) => head.indexOf(n);
const rows = csv.map((l) => l.split(",")).filter((x) => x[col("kills")].includes("sonnengott:") || x[col("actions")].includes("raid_fight"));
const tOf = (id) => Date.parse(`${id.slice(0, 10)}T${id.slice(11, 13)}:${id.slice(13, 15)}:00Z`);
const counters = rows.map((x) => ({ acc: x[col("account")], name: x[col("character")], from: tOf(x[col("from")]), to: tOf(x[col("to")]), id: `${x[col("from")]}→${x[col("to")].slice(11)}`,
  rf: Number(/raid_fight:(\d+)/.exec(x[col("actions")])?.[1] ?? 0), kills: Number(/sonnengott:(\d+)/.exec(x[col("kills")])?.[1] ?? 0), deaths: Number(x[col("deaths")]) || 0, allKills: x[col("kills")] }));
// ---- per window, per account
const per = [];
for (const w of windows) {
  const lbIn = lbs.filter((l) => l.t >= w.start && l.t <= Math.max(w.end, w.start) + 6 * 60e3);
  const next = windows.find((x) => x.start > w.start)?.start ?? Infinity;
  const lbLast = lbs.find((l) => l.t > w.end + 6 * 60e3 && l.t < next) ?? lbIn.at(-1); // the first read after it, before the next window, holds its final board
  const accsW = new Set([...(lbLast?.rows ?? []).map(([a]) => a), ...sight.filter((s) => s.t >= w.start && s.t <= w.end + 6 * 60e3).map((s) => s.acc), ...counters.filter((c) => c.to > w.start && c.from < w.end).map((c) => c.acc)]);
  for (const a of accsW) {
    const k0 = kingAt(a, w.start), k1 = kingAt(a, w.end + 2 * 3.6e6 + 6 * 60e3);
    const cs = counters.filter((c) => c.acc === a && c.to > w.start && c.from < w.end);
    const byChar = new Map();
    for (const c of cs) { const x = byChar.get(c.name) ?? { rf: 0, kills: 0, deaths: 0 }; x.rf += c.rf; x.kills += c.kills; x.deaths += c.deaths; byChar.set(c.name, x); }
    const fights = Math.max(0, ...[...byChar.values()].map((x) => x.rf));
    const dmg = lbLast?.rows.find(([x]) => x === a)?.[1] ?? null;
    per.push({ start: new Date(w.start).toISOString().slice(0, 16), acc: a, won: k0 && k1 ? (k1[1] >= 100 && k0[1] < 100 ? `≥${100 - k0[1]}` : k1[1] - k0[1]) : null, king: k1?.[1] ?? null, fights: byChar.size ? fights : null, chars: [...byChar].map(([n, x]) => `${n} ${x.rf}/${x.kills}/${x.deaths}`).join(", "), dmg, perFight: dmg && fights ? Math.round(dmg / fights) : null,
      speed: lbIn.map((l) => `${l.read.slice(5)} ${Math.round((l.rows.find(([x]) => x === a)?.[1] ?? 0) / 1000)}k`).join(" · ") });
  }
}
// ---- trios as they stood
const trios = new Map();
for (const s of sight) { const k = `${s.read}|${s.acc}`; (trios.get(k) ?? trios.set(k, []).get(k)).push(s); }
const roleOf = (members) => { const sorted = [...members].sort((a, b) => b.threat - a.threat || b.max - a.max); return new Map(sorted.map((m, i) => [m.name, i === 0 && members.length > 1 ? "tank" : "striker"])); };
const trioRows = [...trios].map(([k, ms]) => { const roles = roleOf(ms); return { read: k.split("|")[0], acc: k.split("|")[1], ms, roles, kit: ms.reduce((t, m) => t + m.kit, 0) / ms.length, minKit: Math.min(...ms.map((m) => m.kit)) }; });
// ---- the tables
const o = [];
const g = (x) => (x == null ? "—" : Math.round(x).toLocaleString("en-US"));
const short = (c) => c.replace(/_/g, " ");
o.push("# 114 A, B — the God of the Sun on the board", "");
o.push(`Written by \`docs/strategy/114/board.mjs\` from the board's raw reads ${reads[0].id} → ${reads.at(-1).id} (${reads.length} reads; the raids' read daily since 12-07, the Sun's leaderboard every read since then), the members' counters (\`logs/board/counters/intervals.csv\`) and the catalog. Definitions in the script's header.`, "");
o.push("## A.1 The instances", "", "| window (UTC) | status | ended | lasted | pool lost | accounts | the board at its end |", "|---|---|---|---|---|---|---|");
for (const w of windows) {
  const next = windows.find((x) => x.start > w.start)?.start ?? Infinity;
  const i = w.i, lbLast = lbs.find((l) => l.t > w.end + 6 * 60e3 && l.t < next) ?? lbs.filter((l) => l.t >= w.start && l.t < next).at(-1);
  const lost = i.remaining_hp != null ? 2000000 - i.remaining_hp : null;
  const lasted = i.ended_at ? (Date.parse(i.ended_at) - w.start) / 60e3 : null;
  const board = lbLast && lbLast.rows.reduce((t, [, d]) => t + d, 0) === lost ? lbLast.rows.map(([a, d]) => `${a} ${g(d)}`).join(" · ") : i.read === "069" ? "empty (069)" : "—";
  o.push(`| ${new Date(w.start).toISOString().slice(0, 16).replace("T", " ")} | ${i.status} | ${i.ended_at ? i.ended_at.slice(5, 19).replace("T", " ") : "—"} | ${lasted != null ? `${Math.floor(lasted / 60)} h ${String(Math.round(lasted % 60)).padStart(2, "0")} min` : "—"} | ${lost != null ? g(lost) : "—"} | ${i.participant_count ?? "—"} | ${board} |`);
}
o.push("", "## A.2 The pool's speed: the leaderboard at each read inside a window (the instance's damage by account, thousands)", "", "| read | accounts (k) | sum | left |", "|---|---|---|---|");
for (const l of lbs) { const w = winOf(l.t); if (!w) continue; const s = l.rows.reduce((t, [, d]) => t + d, 0); o.push(`| ${l.read} | ${l.rows.map(([a, d]) => `${a} ${Math.round(d / 1000)}`).join(" · ")} | ${g(s)} | ${g(2000000 - s)} |`); }
o.push("", "## B.1 An account's window: won fights (king_of_the_sun's counter), fights and deaths (the members' counters), damage", "", "| window | account | won (king counter after) | raid fights · by character fights/kills/deaths | damage | damage a fight | its board at the reads in the window |", "|---|---|---|---|---|---|---|");
for (const p of per) o.push(`| ${p.start.replace("T", " ")} | ${p.acc} | ${p.won ?? "—"} (${p.king ?? "—"}) | ${p.fights ?? "no counters"}${p.chars ? ` · ${p.chars}` : ""} | ${g(p.dmg)} | ${g(p.perFight)} | ${p.speed || "—"} |`);
o.push("", `## B.2 Every character on the tiles (maps 344, 347): ${sight.length} sightings, ${new Set(sight.map((s) => `${s.acc}/${s.name}`)).size} characters, ${new Set(sight.map((s) => s.acc)).size} accounts`, "", "Role: the trio's highest threat is its tank. Kit: the nine pieces' mean level. HP as read (the read may fall between fights).", "", "| read | account/character | lvl | role | HP | threat · fire res | weapon, shield, helmet, body, legs, boots, rings, amulet | artifacts | rune | belt | bag: potions · food · coins · keys | kit |", "|---|---|---|---|---|---|---|---|---|---|---|---|");
for (const t of trioRows) for (const s of t.ms) o.push(`| ${s.read} | ${s.acc}/${s.name} | ${s.level} | ${t.roles.get(s.name)} | ${s.hp}/${s.max} | ${s.threat} · ${s.resFire} | ${NINE.map((x) => s.set[x] || "—").join(", ")} | ${SLOTS.slice(9).map((x) => s.set[x] || "—").join(", ")} | ${s.rune || "—"} | ${s.belt.join(", ") || "—"} | ${s.pots.join(", ") || "—"} · ${s.food.join(", ") || "—"} · ${s.coins} · ${s.keys} | ${s.kit.toFixed(1)} |`);
// by slot
o.push("", "## B.3 The pieces by slot (sightings)", "", "| slot | codes (count) |", "|---|---|");
const count = (f) => { const m = new Map(); for (const s of sight) for (const c of [f(s)].flat()) if (c) m.set(c, (m.get(c) ?? 0) + 1); return [...m].sort((a, b) => b[1] - a[1]).map(([c, n]) => `${c} (${n})`).join(", "); };
for (const s of NINE.filter((x) => x !== "ring2")) o.push(`| ${s === "ring1" ? "rings" : s} | ${count((x) => (s === "ring1" ? [x.set.ring1, x.set.ring2] : x.set[s]))} |`);
o.push(`| artifacts | ${count((x) => [x.set.artifact1, x.set.artifact2, x.set.artifact3])} |`, `| rune | ${count((x) => x.rune)} |`, `| belt | ${count((x) => x.belt.map((b) => b.split("×")[0]))} |`, `| bag potions | ${count((x) => x.pots.map((b) => b.split("×")[0]))} |`, `| food | ${count((x) => x.food.map((b) => b.split("×")[0]))} |`);
// weakest
const stood = (s) => { const w = winOf(s.t); const p = w && per.find((x) => x.acc === s.acc && x.start === new Date(w.start).toISOString().slice(0, 16)); return p; };
const weakest = [...sight].sort((a, b) => a.kit - b.kit || a.max - b.max).slice(0, 6);
o.push("", "## B.4 The weakest that stood", "", "The six lowest kits among the sightings, with their account's window (won fights, deaths):", "", "| read | account/character | lvl | kit | HP | role | set | its window |", "|---|---|---|---|---|---|---|---|");
for (const s of weakest) { const t = trioRows.find((x) => x.read === s.read && x.acc === s.acc), p = stood(s); o.push(`| ${s.read} | ${s.acc}/${s.name} | ${s.level} | ${s.kit.toFixed(1)} | ${s.max} | ${t.roles.get(s.name)} | ${NINE.map((x) => s.set[x]).join(", ")} · ${s.rune} · belt ${s.belt.join(", ") || "—"} | ${p ? `won ${p.won ?? "—"}, ${p.chars || "no counters"}` : "—"} |`); }
o.push("", "The trios (three on the tiles at one read) by their mean kit, lowest first:", "", "| read | account | members (role, kit) | mean kit | its window |", "|---|---|---|---|---|");
for (const t of trioRows.filter((x) => x.ms.length === 3).sort((a, b) => a.kit - b.kit).slice(0, 6)) { const p = stood(t.ms[0]); o.push(`| ${t.read} | ${t.acc} | ${t.ms.map((m) => `${m.name} (${t.roles.get(m.name)}, ${m.kit.toFixed(1)})`).join(", ")} | ${t.kit.toFixed(1)} | ${p ? `won ${p.won ?? "—"}, ${p.chars || "no counters"}` : "—"} |`); }
o.push("", "## B.5 The Powerful Rune, the Sonnengott Cloak and ultimate_rune (its completion: the rune bought)", "", "Every character of every read; \"most at one read\": the copies the account's characters hold together at one read (a rune moved through the bank shows on several characters).", "", "| account/character | code | first seen | last seen | where worn (reads) | in a bag (reads) | most at one read (account) |", "|---|---|---|---|---|---|---|");
for (const h of [...holders.values()].sort((a, b) => (a.first < b.first ? -1 : 1))) o.push(`| ${h.acc}/${h.name} | ${h.code} | ${h.first} | ${h.last} | ${[...h.worn].map(([w, n]) => `${w} ${n}`).join(", ") || "—"} | ${h.bag || "—"} | ${most.get(`${h.acc}/${h.code}`) ?? "—"} |`);
if (![...holders.values()].some((h) => h.code === "sonnengott_cloak")) o.push("", "No character of any read wears or carries a Sonnengott Cloak.");
writeFileSync("docs/strategy/114/board.md", o.join("\n") + "\n");
writeFileSync("docs/strategy/114/board.json", JSON.stringify({ reads: [reads[0].id, reads.at(-1).id], windows: windows.map((w) => ({ start: w.start, end: w.end, ...w.i })), lbs, sight, per, holders: [...holders.values()].map((h) => ({ ...h, worn: Object.fromEntries(h.worn) })) }));
console.log(`${reads.length} reads, ${sight.length} sightings, ${per.length} account-windows, ${holders.size} holders`);
