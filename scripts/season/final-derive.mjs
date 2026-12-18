// S10-04: season 9's last read (scripts/season/final-read.mjs) as compact tables in docs/season10/s9/ (committed).
//   node scripts/season/final-derive.mjs [<read dir>]   (default: the newest folder in logs/season9-final/)
// Offline, plain Node, nothing of src/, no request. Two runs on one read give the same bytes (no clock; gzip's header
// carries no time). It writes, every CSV gzipped:
//   achievements.csv.gz  account, code, points, current, total, completed_at — every achievement of every ladder account,
//                        the open ones too (current, total: summed over the achievement's objectives; open: completed_at empty)
//   characters.csv.gz    account, character, combat and the eight skills' level and XP (the XP inside the level), gold,
//                        the gear slots — every ladder account's characters
//   counters.csv.gz      character, kind (monster, resource, item, action, deaths), code, count — the members' characters'
//                        season totals (/characters/{name}/stats), as scripts/board/counters.mjs names its kinds
//   ladder.csv.gz        sort, rank, character, account, level, xp — the characters' ladder by combat and each skill (xp:
//                        the track's total)
//   catalog/*.json.gz    the read's catalog (scripts/fetch-data.mjs's files)
//   README.md            the read's time, the counts, the server's status line, the points check, what each file holds
// The folder stays under 3 MB: a file that would not fit goes to <read dir>/derived/ instead, and README.md says so.
// The points check: each account's completed achievements' points against its ladder points. A mismatch is explained when
// the ladder's points are a prefix of its completions by time and the rest are all later than the newest completion the
// ladder counts on any account whose sums agree: they were completed after the ladder last counted.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gunzipSync, gzipSync } from "node:zlib";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const HOME = join(ROOT, "logs/season9-final"), OUT = join(ROOT, "docs/season10/s9");
const BUDGET = 3 * 1024 * 1024, README_ROOM = 64 * 1024;
const SORTS = ["combat", "woodcutting", "mining", "fishing", "weaponcrafting", "gearcrafting", "jewelrycrafting", "cooking", "alchemy"];
const SLOTS = ["weapon", "rune", "shield", "helmet", "body_armor", "leg_armor", "boots", "ring1", "ring2", "amulet", "artifact1", "artifact2", "artifact3", "utility1", "utility2", "bag"];
const KINDS = [["monster", "monsters_killed"], ["resource", "resources_gathered"], ["item", "items_crafted"], ["action", "action_counts"]];

const READ = resolve(process.argv[2] ?? join(HOME, readdirSync(HOME).filter((d) => /^\d{4}-\d{2}-\d{2}T\d{4}Z$/.test(d)).sort().at(-1) ?? ""));
if (!existsSync(join(READ, "manifest.json"))) { console.error(`no read at ${READ}`); process.exit(1); }
const fileName = (a) => a.replace(/[^A-Za-z0-9_.-]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase().padStart(2, "0"));
const z = (f) => (existsSync(join(READ, f)) ? JSON.parse(gunzipSync(readFileSync(join(READ, f)))) : null);
const pagesOf = (stem) => { const rows = []; for (let p = 1, j; (j = z(`${stem}-${p}.json.gz`)); p++) rows.push(...(j.data ?? [])); return rows; };
const cell = (v) => { const s = v == null ? "" : String(v); return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
const csv = (cols, rows) => [cols, ...rows].map((r) => r.map(cell).join(",")).join("\n") + "\n";
const KB = (n) => `${(n / 1024).toFixed(0)} KB`;

const manifest = JSON.parse(readFileSync(join(READ, "manifest.json"), "utf8"));
const status = z("status.json.gz")?.data ?? null;
const ladder = pagesOf("leaderboard");

// ---- the tables
const achRows = [], charRows = [], cntRows = [], done = new Map(); // account → [{ code, pts, t }] by time
for (const { account: a } of ladder) {
  const list = pagesOf(`acc-${fileName(a)}-achievements`);
  for (const x of list) {
    const ob = x.objectives ?? [], sum = (k) => ob.reduce((n, o) => n + (o[k] ?? 0), 0);
    achRows.push([a, x.code, x.points, sum("progress"), sum("total"), x.completed_at ?? ""]);
  }
  done.set(a, list.filter((x) => x.completed_at).map((x) => ({ code: x.code, pts: x.points, t: Date.parse(x.completed_at) })).sort((p, q) => p.t - q.t || (p.code < q.code ? -1 : 1)));
  for (const c of z(`acc-${fileName(a)}-characters.json.gz`)?.data ?? []) {
    charRows.push([a, c.name, c.level, c.xp, ...SORTS.slice(1).flatMap((s) => [c[`${s}_level`], c[`${s}_xp`]]), c.gold, ...SLOTS.map((s) => c[`${s}_slot`])]);
    const st = z(`acc-${fileName(a)}-char-${fileName(c.name)}-stats.json.gz`)?.data;
    if (!st) continue;
    for (const [kind, k] of KINDS) for (const code of Object.keys(st[k] ?? {}).sort()) cntRows.push([c.name, kind, code, st[k][code]]);
    cntRows.push([c.name, "deaths", "deaths", st.deaths ?? 0]);
  }
}
const ladRows = SORTS.flatMap((s) => pagesOf(s === "combat" ? "characters-ladder" : `characters-ladder-${s}`)
  .map((r) => [s, r.position, r.name, r.account, s === "combat" ? r.level : r[`${s}_level`], s === "combat" ? r.total_xp : r[`${s}_total_xp`]]));

const outputs = [
  ["achievements.csv.gz", csv(["account", "code", "points", "current", "total", "completed_at"], achRows)],
  ["characters.csv.gz", csv(["account", "character", ...SORTS.flatMap((s) => [`${s}_level`, `${s}_xp`]), "gold", ...SLOTS.map((s) => `${s}_slot`)], charRows)],
  ["counters.csv.gz", csv(["character", "kind", "code", "count"], cntRows)],
  ["ladder.csv.gz", csv(["sort", "rank", "character", "account", "level", "xp"], ladRows)],
];
const CAT = join(READ, "catalog");
if (existsSync(CAT)) for (const f of readdirSync(CAT).filter((f) => f.endsWith(".json")).sort()) outputs.push([`catalog/${f}.gz`, readFileSync(join(CAT, f))]);

// ---- write within the budget (the old copies go first, so nothing stale stays)
rmSync(OUT, { recursive: true, force: true });
mkdirSync(join(OUT, "catalog"), { recursive: true });
let used = 0;
const sizes = [], outside = [];
for (const [name, data] of outputs) {
  const b = gzipSync(Buffer.from(data), { level: 9 }), fits = used + b.length <= BUDGET - README_ROOM;
  const to = fits ? join(OUT, name) : join(READ, "derived", name);
  mkdirSync(dirname(to), { recursive: true });
  writeFileSync(to, b);
  if (fits) used += b.length; else outside.push([name, b.length, relative(ROOT, to).replace(/\\/g, "/")]);
  sizes.push([name, Buffer.byteLength(data), b.length, fits]);
}

// ---- the points check
const lad = new Map(ladder.map((r) => [r.account, r.achievements_points]));
const sumOf = (a) => done.get(a).reduce((s, x) => s + x.pts, 0);
const mism = ladder.map((r) => r.account).filter((a) => sumOf(a) !== lad.get(a));
const why = (a) => {
  const d = done.get(a), l = lad.get(a);
  let s = 0, j = l === 0 ? -1 : null;
  d.forEach((x, i) => { s += x.pts; if (s === l) j = i; });
  return j === null ? null : d.slice(j + 1);
};
const lastCounted = Math.max(0, ...ladder.map((r) => r.account).filter((a) => !mism.includes(a)).map((a) => done.get(a).at(-1)?.t ?? 0));
/** Explained: the uncounted completions are all later than the ladder's newest counted one. */
const explained = (a) => why(a)?.every((x) => x.t > lastCounted) ?? false;
const unexplained = mism.filter((a) => !explained(a));
const t16 = (t) => new Date(t).toISOString().slice(0, 16).replace("T", " ");

// ---- README.md
const ach = achRows.length, achDone = achRows.filter((r) => r[5]).length, members = ladder.filter((r) => r.member);
const statChars = new Set(cntRows.map((r) => r[0])).size, cat = existsSync(join(CAT, "manifest.json")) ? JSON.parse(readFileSync(join(CAT, "manifest.json"), "utf8")) : null;
const byKind = Object.entries(manifest.files ?? {}).map(([k, n]) => `${k} ${n}`).join(", ");
const miss = manifest.missing ?? {};
const R = [
  "# Season 9's last read (S10-04)", "",
  `Made by \`node scripts/season/final-derive.mjs\` from the read \`logs/season9-final/${manifest.dir}/\` (gitignored), taken by ` +
  `\`node scripts/season/final-read.mjs\`: ${t16(manifest.start)} → ${t16(manifest.end)} UTC, ${manifest.requests} requests in ${manifest.runs?.length ?? 1} run(s), ` +
  `${manifest.hours} h; ${(manifest.rawTotal / 1048576).toFixed(1)} MB raw, ${(manifest.gzTotal / 1048576).toFixed(1)} MB gzipped. Public GETs only.`, "",
  status ? `The server at the read: ${status.server_time} — version ${status.version}, season ${status.season?.number} "${status.season?.name}" (start_date ` +
    `${status.season?.start_date}), ${status.characters_online} characters online, levels to ${status.max_level}.` : "The server's status line: not read.", "",
  "## The counts", "",
  `- The accounts' ladder (\`sort=achievements_points\`): ${ladder.length} accounts, ${members.length} members, ${ladder.filter((r) => r.achievements_points > 0).length} with a point.`,
  `- Achievements: ${ach} rows, ${achDone} completed and ${ach - achDone} open, for ${done.size} accounts${miss.achievements?.length ? `; none read for ${miss.achievements.length}: ${miss.achievements.join(", ")}` : ""}.`,
  `- Characters: ${charRows.length} characters of ${new Set(charRows.map((r) => r[0])).size} accounts; ${ladder.length - (miss.characters?.length ?? 0) - new Set(charRows.map((r) => r[0])).size} accounts answered with none${miss.characters?.length ? `; none read for ${miss.characters.length} (${miss.characters.join(", ")})` : ""}.`,
  `- Counters: ${cntRows.length} rows for ${statChars} characters of the ${members.length} members${miss.stats?.length ? `; no counters for ${miss.stats.length}: ${miss.stats.join(", ")}` : ""}.`,
  `- The characters' ladder: ${SORTS.map((s) => `${s} ${ladRows.filter((r) => r[0] === s).length}`).join(", ")}.`,
  `- The catalog: ${cat ? Object.entries(cat.counts).map(([k, n]) => `${k} ${n}`).join(", ") + ` (fetched ${cat.fetched_at})` : "not read"}.`,
  `- The raw read's files by kind: ${byKind}. Not here: the cards (\`acc-*-card\`), the raids and their ladders, the offerings and the season's rewards — raw only.`,
  `- Non-200s still open: ${(manifest.non200 ?? []).length}${(manifest.non200 ?? []).length ? ` (${manifest.non200.slice(0, 20).map((x) => `${x.path} ${x.status || x.error}`).join("; ")}${manifest.non200.length > 20 ? "; …" : ""})` : ""}.` +
    `${manifest.stopped ? ` The read stopped: ${manifest.stopped}.` : ""}`, "",
  "## The points check", "",
  `Each account's completed achievements' points against its ladder points: equal for ${ladder.length - mism.length} of ${ladder.length}.` +
  (mism.length ? ` The ladder's newest counted completion: ${t16(lastCounted)}. ${mism.length - unexplained.length} of the ${mism.length} others differ by exactly the ` +
    `achievements completed after the ladder last counted (or after the ladder's page was read, ${status?.server_time?.slice(0, 16) ?? "?"}):` : ""), "",
  ...mism.map((a) => { const w = why(a); return `- ${a}: ${sumOf(a)} vs ${lad.get(a)}, ${!w ? "unexplained: no prefix of its completions sums to the ladder's" : `${explained(a) ? "not on the ladder yet" : "unexplained, not counted though some came before the ladder's newest count"}: ${w.map((x) => `${x.code} ${t16(x.t)}`).join(", ")}`}`; }),
  ...(mism.length ? [""] : []),
  "## The files", "",
  "| file | raw | gzipped | a row |", "|---|---|---|---|",
  ...sizes.filter(([n]) => !n.startsWith("catalog/")).map(([n, r, g, fits]) => `| \`${n}\`${fits ? "" : " (not here)"} | ${KB(r)} | ${KB(g)} | ${{
    "achievements.csv.gz": "account, code, points, current, total, completed_at — every achievement of every ladder account, the open ones too (current and total summed over its objectives; open: no completed_at)",
    "characters.csv.gz": "account, character, combat and the eight skills' level and XP (inside the level), gold, the 16 gear slots",
    "counters.csv.gz": "character, kind (monster, resource, item, action, deaths), code, count — a member's character's season totals",
    "ladder.csv.gz": "sort (combat or a skill), rank, character, account, level, XP (the track's total)",
  }[n]} |`),
  `| \`catalog/*.json.gz\` | ${KB(sizes.filter(([n]) => n.startsWith("catalog/")).reduce((s, x) => s + x[1], 0))} | ${KB(sizes.filter(([n]) => n.startsWith("catalog/")).reduce((s, x) => s + x[2], 0))} | \`scripts/fetch-data.mjs\`'s files as the read wrote them (\`zcat\`; \`public/data/\` is not touched) |`, "",
  outside.length ? `Left in the raw folder, over the 3 MB budget: ${outside.map(([n, b, p]) => `\`${n}\` (${KB(b)}, \`${p}\`)`).join(", ")}.` : "Every file fits the folder's 3 MB budget.", "",
  "## Run it again", "",
  "When season 9's end is announced, in its last 48 hours (the reset takes the characters, banks and achievements):", "",
  "```", "node scripts/season/final-read.mjs --dry", "node scripts/season/final-read.mjs", "node scripts/season/final-read.mjs --resume logs/season9-final/<dir>   # if it stopped",
  "node scripts/season/final-derive.mjs logs/season9-final/<dir>", "```", "",
  "A new read folder, then `final-derive` on it, which overwrites this folder; git keeps the December copy. The read's pacing " +
  "and windows are in `final-read.mjs`'s header (≥ 3 s a request, ≥ 18 s an `/accounts/…` one — the account bucket, 300 an hour, shared with the live service — no request in the raid poll's windows or while a board-watch read may run). About 1,750 requests, ~1,390 of them in the account bucket: 8–10 hours.", "",
];
writeFileSync(join(OUT, "README.md"), R.join("\n"));
const total = used + Buffer.byteLength(R.join("\n"));
for (const [n, r, g, fits] of sizes) console.log(`${fits ? "" : "(raw folder) "}${n}: ${r} raw, ${g} gzipped`);
console.log(`docs/season10/s9: ${total} bytes (${(total / 1048576).toFixed(2)} MB); points: ${ladder.length - mism.length} of ${ladder.length} equal, ` +
  `${mism.length - unexplained.length} explained, ${unexplained.length} unexplained${unexplained.length ? ` (${unexplained.join(", ")})` : ""}`);
