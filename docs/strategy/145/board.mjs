// Task 145 (A): how the board fought the Sandwhisper Empress — each account that closed secrets_in_the_sand inside the watch.
// Reads the watch's raw bodies (characters, achievements: logs/board/<day>/<HHMM>Z/acc-<a>-*.json.gz) and its counters
// (logs/board/counters/days.csv) from the live folder; writes nothing.
// node docs/strategy/145/board.mjs [<live folder>] [--world logs/world/2026-12-31.json]
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { gunzipSync } from "node:zlib";
const LIVE = process.argv[2] && !process.argv[2].startsWith("--") ? process.argv[2] : "G:/alex/projects/artifactsmmo";
const B = `${LIVE}/logs/board`;
const ACCTS = ["uaprsf", "Wudagem", "Fox___", "Turbofish", "Alrick00", "Trobyss", "hunter2", "Elaus_", "brinko", "br_lemes", "aropan"];
const TILE = { x: -2, y: 19, layer: "interior" }; // Empress House (public/data/maps.json)
const SLOTS = ["weapon", "shield", "helmet", "body_armor", "leg_armor", "boots", "ring1", "ring2", "amulet", "artifact1", "artifact2", "artifact3", "rune"];
const maps = JSON.parse(readFileSync(`${LIVE}/public/data/maps.json`, "utf8"));
const content = new Map((Array.isArray(maps) ? maps : maps.data).map((m) => [`${m.x},${m.y},${m.layer}`, m.interactions?.content?.code ?? m.name]));
const gz = (f) => JSON.parse(gunzipSync(readFileSync(f)));
const reads = readdirSync(B).filter((d) => /^\d{4}-\d\d-\d\d$/.test(d)).sort().flatMap((d) => readdirSync(`${B}/${d}`).filter((t) => /^\d{4}Z$/.test(t)).sort().map((t) => `${d}/${t}`));
const day = (r) => r.slice(0, 10);
const mode = (xs) => { const n = new Map(); for (const x of xs) n.set(x, (n.get(x) ?? 0) + 1); return [...n].sort((a, b) => b[1] - a[1])[0]?.[0]; };
const median = (xs) => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : 0; };
const at = (c) => c.x === TILE.x && c.y === TILE.y && c.layer === TILE.layer;
const setOf = (c) => SLOTS.map((g) => c[`${g}_slot`] || "-").join(" ");
// the counters: an Empress kill a member a fight (each member's counter moves)
const kills = new Map(); // acct -> char -> day -> n
for (const line of readFileSync(`${B}/counters/days.csv`, "utf8").split("\n").slice(1)) {
  const [a, ch, d, kind, code, gain] = line.split(",");
  if (kind !== "monster" || code !== "sandwhisper_empress") continue;
  const m = kills.get(a) ?? new Map(); kills.set(a, m);
  const k = m.get(ch) ?? new Map(); m.set(ch, k);
  k.set(d, (k.get(d) ?? 0) + Number(gain));
}
// the counters' intervals: a member's Empress kills an interval (from, to, kills)
const ivs = new Map(); // acct -> [{ ch, from, to, k }]
for (const line of readFileSync(`${B}/counters/intervals.csv`, "utf8").split("\n").slice(1)) {
  const f = line.split(","), m = /sandwhisper_empress:(\d+)/.exec(f[18] ?? "");
  if (!m) continue;
  ivs.set(f[0], [...(ivs.get(f[0]) ?? []), { ch: f[1], from: f[2], to: f[3], k: Number(m[1]) }]);
}
const held = new Set();
const wf = process.argv.includes("--world") ? process.argv[process.argv.indexOf("--world") + 1] : "logs/world/2026-12-31.json";
if (existsSync(`${LIVE}/${wf}`)) {
  const w = JSON.parse(readFileSync(`${LIVE}/${wf}`, "utf8")).world;
  for (const b of w.bank) held.add(b.code);
  for (const c of w.characters) { for (const g of [...SLOTS, "utility1", "utility2", "bag"]) if (c[`${g}_slot`]) held.add(c[`${g}_slot`]); for (const x of c.inventory ?? []) if (x.code) held.add(x.code); }
  held.add("altar_totem"); // the five banked after a_favored_champion (12-31 00:12), past the 00:00 snapshot
}
const theirs = new Map(); // a piece they wore at the Empress -> accounts
for (const a of ACCTS) {
  const rows = [];
  for (const r of reads) {
    const f = `${B}/${r}/acc-${a}-characters.json.gz`;
    if (!existsSync(f)) continue;
    const chars = gz(f).data;
    const af = `${B}/${r}/acc-${a}-achievements-1.json.gz`;
    const ach = existsSync(af) ? gz(af).data : undefined;
    const prog = (code) => ach?.find((x) => x.code === code);
    rows.push({ r, chars, pages: prog("secrets_in_the_sand"), coins: prog("coin_collector"), totem: prog("a_favored_champion") });
  }
  const closedAt = rows.map((x) => x.pages?.completed_at).find(Boolean);
  const coinsAt = rows.map((x) => x.coins?.completed_at).find(Boolean);
  const totemAt = rows.map((x) => x.totem?.completed_at).find(Boolean);
  const until = closedAt ? closedAt.slice(0, 10) + "/" + closedAt.slice(11, 13) + closedAt.slice(14, 16) + "Z" : "9";
  const firstPage = rows.find((x) => (x.pages?.objectives?.[0]?.progress ?? 0) > 0);
  const firstTile = rows.find((x) => x.chars.some(at));
  const first = [firstPage?.r, firstTile?.r].filter(Boolean).sort()[0];
  const win = rows.filter((x) => first && x.r >= first && x.r <= until);
  const atRows = win.filter((x) => x.chars.some(at));
  const size = mode(atRows.map((x) => x.chars.filter(at).length));
  const members = new Map();
  for (const x of atRows) for (const c of x.chars.filter(at)) {
    const m = members.get(c.name) ?? { n: 0, lv: [], sets: [], u: [], pr: [], hp: [] }; members.set(c.name, m);
    m.n++; m.lv.push(c.level); m.sets.push(setOf(c)); m.pr.push(c.prospecting); m.hp.push(c.max_hp);
    m.u.push([c.utility1_slot && `${c.utility1_slot}×${c.utility1_slot_quantity}`, c.utility2_slot && `${c.utility2_slot}×${c.utility2_slot_quantity}`].filter(Boolean).join(" + ") || "none");
    for (const g of SLOTS) { const p = c[`${g}_slot`]; if (p) { const s = theirs.get(p) ?? new Set(); s.add(a); theirs.set(p, s); } }
    for (const g of ["utility1", "utility2"]) { const p = c[`${g}_slot`]; if (p) { const s = theirs.get(p) ?? new Set(); s.add(a); theirs.set(p, s); } }
  }
  const others = new Map();
  for (const x of win) for (const c of x.chars) if (!at(c)) { const o = others.get(c.name) ?? []; o.push(content.get(`${c.x},${c.y},${c.layer}`) ?? `${c.x},${c.y},${c.layer}`); others.set(c.name, o); }
  const p0 = firstPage ? firstPage.pages.objectives[0].progress : 0;
  const days = first && closedAt ? ((Date.parse(closedAt) - Date.parse(first.slice(0, 10) + "T" + first.slice(11, 13) + ":" + first.slice(13, 15) + ":00Z")) / 864e5).toFixed(1) : "?";
  console.log(`\n## ${a}: pages closed ${closedAt ?? "not in the watch"}; coin_collector ${coinsAt ?? "-"}; a_favored_champion ${totemAt ?? "-"}`);
  console.log(`- reads ${rows.length} (${rows[0]?.r} → ${rows.at(-1)?.r}); first page ${firstPage?.r ?? "-"} (progress ${p0}); first read on the tile ${firstTile?.r ?? "-"}; from the first to the close ${days} days; reads on the tile in it ${atRows.length} of ${win.length}; the party's size ${size}`);
  const pg = win.filter((x) => x.pages).map((x) => `${x.r.slice(5)} ${x.pages.objectives[0].progress}`);
  console.log(`- pages: ${pg.filter((_, i) => i % Math.max(1, Math.ceil(pg.length / 14)) === 0 || i === pg.length - 1).join(" · ")}`);
  const co = win.filter((x) => x.coins).map((x) => `${x.r.slice(5)} ${x.coins.objectives[0].progress}`);
  console.log(`- coins: ${co.filter((_, i) => i % Math.max(1, Math.ceil(co.length / 8)) === 0 || i === co.length - 1).join(" · ")}`);
  for (const [n, m] of members) console.log(`- ${n} (${m.n} reads): L${mode(m.lv)}, HP ${median(m.hp)}, prospecting ${median(m.pr)}; set ${mode(m.sets)}; utilities ${mode(m.u)}`);
  for (const [n, o] of others) if (!members.has(n)) console.log(`- ${n} elsewhere: ${[...new Map(o.map((c) => [c, o.filter((y) => y === c).length]))].sort((p, q) => q[1] - p[1]).slice(0, 4).map(([c, k]) => `${c} ${k}`).join(", ")}`);
  for (const [n, o] of others) if (members.has(n)) console.log(`- ${n} off the tile: ${[...new Map(o.map((c) => [c, o.filter((y) => y === c).length]))].sort((p, q) => q[1] - p[1]).slice(0, 4).map(([c, k]) => `${c} ${k}`).join(", ")}`);
  // the pace: the party's wins (its most-killing member's counter) inside [the first page's read, the close's first read], the hours of
  // the intervals with a kill, the pages and coins gained over the same reads (the coins only to their own close)
  const closeRead = rows.find((x) => x.pages?.completed_at)?.r, coinRead = rows.find((x) => x.coins?.completed_at)?.r;
  const iv = (ivs.get(a) ?? []).filter((x) => firstPage && closeRead && x.from >= firstPage.r && x.to <= closeRead);
  if (iv.length) {
    const byCh = new Map();
    for (const x of iv) byCh.set(x.ch, (byCh.get(x.ch) ?? 0) + x.k);
    const wins = Math.max(...byCh.values()), hours = new Set(iv.map((x) => x.from)).size * 2;
    const cEnd = coinRead && coinRead < closeRead ? coinRead : closeRead;
    const cWins = Math.max(...[...new Map(iv.filter((x) => x.to <= cEnd).map((x) => [x.ch, 0]))].map(([ch]) => iv.filter((x) => x.ch === ch && x.to <= cEnd).reduce((t, x) => t + x.k, 0)));
    const cAt = (r) => rows.find((x) => x.r === r)?.coins?.objectives?.[0]?.progress ?? 0;
    const coins = Math.min(500, cAt(cEnd)) - cAt(firstPage.r);
    console.log(`- pace: ${wins} wins in ${hours} h of intervals with a kill (${(wins / hours).toFixed(1)} an hour there); ${24 - p0} pages (${((24 - p0) / wins).toFixed(3)} a win, 1 in ${((wins * size) / (24 - p0)).toFixed(0)} rolls of ${size}); coins ${coins} in ${cWins} wins (${(coins / cWins).toFixed(2)} a win)`);
  }
  const k = kills.get(a);
  if (k) for (const [ch, dd] of k) {
    const ds = [...dd].filter(([d]) => !first || (d >= day(first) && d <= (closedAt ?? "9").slice(0, 10))).sort();
    if (ds.length) console.log(`- kills ${ch}: ${ds.map(([d, n]) => `${d.slice(5)} ${n}`).join(", ")} (all days on record: ${[...dd].reduce((t, [, n]) => t + n, 0)})`);
  }
}
console.log("\n## The pieces worn at the Empress (accounts) — not held by us (12-31 World + the five totems)");
for (const [p, s] of [...theirs].sort((x, y) => y[1].size - x[1].size)) if (!held.has(p)) console.log(`- ${p}: ${s.size} (${[...s].join(", ")})`);
console.log("\n## ...held by us");
console.log([...theirs].filter(([p]) => held.has(p)).sort((x, y) => y[1].size - x[1].size).map(([p, s]) => `${p} ${s.size}`).join(" · "));
