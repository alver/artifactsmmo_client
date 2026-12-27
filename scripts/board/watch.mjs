// Task 026: the board watch — one raw read of the accounts around and above this one, then exit.
//   node scripts/board/watch.mjs [--no-guard] [--dry] [--home <dir>]      (--home: the board's folder, default logs/board)
// Plain Node (built-in fetch, fs, zlib), nothing of src/, no dependency. Public GETs to the game API only: no token, no
// Authorization header, `.env` never read. A read:
//   0. task 092b: GET / (the server's status: the online count, the season and its start_date);
//   1. GET /leaderboard/accounts?sort=achievements_points&size=100&page=N, every page the first answer names; then (S10-14:
//      before the pick) /leaderboard/characters?sort=combat&size=100&page=N, every page, at most 10;
//   2. the accounts to read (S10-14): first the leaders of logs/board/leaders.json (roads.mjs's) that are on today's ladder,
//      and `alverus`, never dropped; then today's rule: positions 1–50 (while the ladder's 50th account has no point, the 50
//      accounts with the best total_xp on the characters' ladder instead) and every account within 10 positions of
//      `alverus`; then every account on logs/board/accounts.json — every account a whole read has held (seeded once from the
//      whole reads' folders; after a read not stopped, its accounts whose characters came back). At most 80: above that
//      the list's worst placed on today's ladder leave first, then the rule's (an account off the ladder is the worst);
//   3. each one's /accounts/{a}/characters (all of them first: the characters are one moment); task 092b: then
//      /characters/active?size=100&page=N (who is online and where), every page, at most 10; task 092: then
//      /characters/{name}/stats for every character of every picked account the ladder marks `member` (a non-member's
//      answers 404: probe of 12-07, 57 of 57; an account off the ladder: its newest kept card's `member`, task 092b), the
//      names from this read's characters bodies; then its /accounts/{a}/achievements?size=100&page=N, every page its
//      first answer names;
//   4. task 092: /accounts/{a} (the card) for every picked account no read of this UTC day holds a card of; /raids?size=100
//      (every page) and (092b) /seasonal_offerings when no read of this UTC day holds them; each raid's
//      /raids/{code}/leaderboard?size=100, up to 3 pages, every read (the codes from this read's raids, else the day's newest);
//   5. S10-14: /leaderboard/characters?sort=<skill>&size=100 for each of the eight skills, every page, at most 10, when no
//      read of this UTC day holds that sort's first page; /grandexchange/stats and /events/active?size=100 (every page) in
//      every read.
// One request at a time, ≥ 1.3 s from start to start, at most 600 a read, each given 30 s; a 429, a 5xx or no answer ends
// the read (not retried), any other non-200 is noted and skipped; past 15 minutes no request is started.
// Every 200 body is kept byte for byte, gzipped, in logs/board/<YYYY-MM-DD>/<HHMM>Z/ (the read's UTC start; report 024's
// file names + .gz): leaderboard-<page>.json.gz, acc-<account>-characters.json.gz, acc-<account>-achievements-<page>.json.gz,
// acc-<account>-char-<name>-stats.json.gz, acc-<account>-card.json.gz, raids-<page>.json.gz,
// raid-<code>-leaderboard-<page>.json.gz, status.json.gz, active-<page>.json.gz, characters-ladder-<page>.json.gz,
// offerings.json.gz, (S10-14) characters-ladder-<skill>-<page>.json.gz, grandexchange.json.gz, events-active-<page>.json.gz.
// logs/board/reads.jsonl gets one line a run (README.md says what each field holds). A run within 90 minutes of a read's
// start — reads.jsonl's starts and the read folders, so a read still running counts — writes a `skipped` line and stops;
// --no-guard lifts that (the line says `guard: false`). Exit 0 = a whole read or a skip, 2 = a read that ended early,
// 1 = a crash (its line carries `error`). --dry: no request, nothing written — the pick from the newest read's saved ladder.
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gunzipSync, gzipSync } from "node:zlib";
import { homeOf, lastSeason } from "./season.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const HOME = homeOf(ROOT);
const READS = join(HOME, "reads.jsonl");
const API = "https://api.artifactsmmo.com";
const LIST = join(HOME, "accounts.json"), LEADERS = join(HOME, "leaders.json");
const ME = "alverus", TOP = 50, NEAR = 10, MAX = 80;
const GAP_MS = 1300, CAP = 600, TIMEOUT_MS = 30_000, DEADLINE_MS = 15 * 60_000, GUARD_MS = 90 * 60_000, RAID_PAGES = 3, LIST_PAGES = 10;

const SORTS = ["woodcutting", "mining", "fishing", "weaponcrafting", "gearcrafting", "jewelrycrafting", "cooking", "alchemy"]; // S10-14: combat's is read every read
const guard = !process.argv.includes("--no-guard"), dry = process.argv.includes("--dry");
const t0 = new Date();
const iso = (t) => new Date(t).toISOString();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const line = (rec) => { mkdirSync(HOME, { recursive: true }); appendFileSync(READS, JSON.stringify(rec) + "\n"); };
/** An account name as a file name: [A-Za-z0-9_.-] as they are, anything else %XX (no name today needs it). */
const fileName = (a) => a.replace(/[^A-Za-z0-9_.-]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase().padStart(2, "0"));

/** The start of the newest read: the newest `start` of a read line, or the newest read folder (made before the first request). */
function lastStart() {
  let t = 0;
  if (existsSync(READS)) for (const s of readFileSync(READS, "utf8").split("\n")) {
    if (!s.trim()) continue;
    try { const r = JSON.parse(s); if (!r.skipped && r.start) t = Math.max(t, Date.parse(r.start)); } catch { /* a torn line */ }
  }
  if (existsSync(HOME)) {
    const days = readdirSync(HOME).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort().reverse();
    for (const d of days) {
      const hm = readdirSync(join(HOME, d)).filter((h) => /^\d{4}Z$/.test(h)).sort().pop();
      if (hm) { t = Math.max(t, Date.parse(`${d}T${hm.slice(0, 2)}:${hm.slice(2, 4)}:00Z`)); break; }
    }
  }
  return t;
}

/** The accounts on the list: its file, else (the first run) every account of a whole read's folder. */
function listed() {
  if (existsSync(LIST)) try { return JSON.parse(readFileSync(LIST, "utf8")); } catch { /* torn: seeded again, so no read is lost */ }
  const s = new Set();
  if (existsSync(READS)) for (const l of readFileSync(READS, "utf8").split("\n")) {
    let r;
    try { r = JSON.parse(l); } catch { continue; }
    if (!r.dir || r.accounts !== r.picked || r.stopped || !existsSync(join(HOME, r.dir))) continue;
    for (const f of readdirSync(join(HOME, r.dir))) { const m = f.match(/^acc-(.+)-characters\.json\.gz$/); if (m) s.add(decodeURIComponent(m[1])); }
  }
  return [...s].sort();
}
/** S10-14: the leaders' list (roads.mjs's leaders.json): { season, built, accounts: [{ account, why }] }, else null. */
function leadersFile() { try { return JSON.parse(readFileSync(LEADERS, "utf8")); } catch { return null; } }
/** S10-14: the accounts of the characters' ladder rows by their best character's total_xp, best first. */
function byXp(rows) {
  const best = new Map();
  for (const r of rows) if (typeof r?.account === "string") best.set(r.account, Math.max(best.get(r.account) ?? -1, r.total_xp ?? 0));
  return [...best].sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1)).map(([a]) => a);
}
/** The pick, by today's position (off the ladder last): the leaders on the ladder and ME (never dropped), today's rule
 *  (1–50, or by total_xp while the 50th has no point; within NEAR of ME), the list; above MAX the list's worst placed
 *  leave first, then the rule's (while the 50th has no point, placed by total_xp). A leader off the ladder is not added
 *  by its list (a deleted account would 404 each read). */
function pickFrom(ladder, list, leaders, chars) {
  const pos = new Map(ladder.map((r) => [r.account, r.position])), me = pos.get(ME);
  const zero = !(ladder.find((r) => r.position === TOP)?.achievements_points > 0), xp = byXp(chars);
  const rank = zero ? new Map(xp.map((a, i) => [a, i + 1])) : pos, at = (a) => rank.get(a) ?? Infinity;
  const rule = [...(zero ? xp.slice(0, TOP) : ladder.filter((r) => r.position <= TOP).map((r) => r.account)),
    ...ladder.filter((r) => me != null && Math.abs(r.position - me) <= NEAR).map((r) => r.account)];
  const tier = new Map();
  for (const a of list) tier.set(a, 2);
  for (const a of rule) tier.set(a, 1);
  for (const a of leaders) if (pos.has(a)) tier.set(a, 0);
  tier.set(ME, 0);
  const all = [...tier.keys()].sort((x, y) => at(x) - at(y) || (x < y ? -1 : 1));
  for (const t of [2, 1]) for (let i = all.length - 1; all.length > MAX && i >= 0; i--) if (tier.get(all[i]) === t) all.splice(i, 1);
  return { pick: all, rule: new Set([...rule, ME]), led: all.filter((a) => tier.get(a) === 0 && a !== ME), zero };
}
/** Task 092: this UTC day's read folders but `but`, newest first. */
const todays = (day, but) => existsSync(join(HOME, day)) ? readdirSync(join(HOME, day)).filter((h) => /^\d{4}Z$/.test(h) && join(HOME, day, h) !== but).sort().reverse().map((h) => join(HOME, day, h)) : [];
/** Task 092: the accounts whose card a read of `day` holds, that day's newest raids pages (bodies) or null, (092b) whether it
 *  holds the offerings, and (S10-14) the skills' sorts of the characters' ladder whose first page it holds. */
function dayHeld(day, but) {
  const cards = new Set(), sorts = new Set();
  let raids = null, offerings = false;
  for (const d of todays(day, but)) {
    const fs = readdirSync(d);
    if (fs.includes("offerings.json.gz")) offerings = true;
    for (const s of SORTS) if (fs.includes(`characters-ladder-${s}-1.json.gz`)) sorts.add(s);
    for (const f of fs) { const m = f.match(/^acc-(.+)-card\.json\.gz$/); if (m) cards.add(decodeURIComponent(m[1])); }
    if (!raids && fs.some((f) => f === "raids-1.json.gz")) try { raids = fs.filter((f) => /^raids-\d+\.json\.gz$/.test(f)).map((f) => JSON.parse(gunzipSync(readFileSync(join(d, f))))); } catch { /* torn: read again */ }
  }
  return { cards, raids, offerings, sorts };
}
const raidCodes = (pages) => pages.flatMap((j) => (Array.isArray(j?.data) ? j.data : []).map((r) => r.code)).filter((c) => typeof c === "string");
const dayDirs = () => (existsSync(HOME) ? readdirSync(HOME).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort().reverse() : []);
/** Task 092b: `member` of an account's newest kept card (the newest day first), else undefined. */
function cardMember(a) {
  const f = `acc-${fileName(a)}-card.json.gz`;
  for (const d of dayDirs()) for (const h of readdirSync(join(HOME, d)).filter((h) => /^\d{4}Z$/.test(h)).sort().reverse())
    if (existsSync(join(HOME, d, h, f))) try { return JSON.parse(gunzipSync(readFileSync(join(HOME, d, h, f)))).data?.member === true; } catch { /* torn: an older one */ }
  return undefined;
}
/** The picked accounts whose counters answer: the ladder's `member`; an account off the ladder, its newest card's (092b). */
function membersOf(ladder, pick) {
  const on = new Set(ladder.map((r) => r.account)), m = new Set(ladder.filter((r) => r.member).map((r) => r.account));
  const fromCard = pick.filter((a) => !on.has(a) && cardMember(a));
  return { member: new Set([...m, ...fromCard]), fromCard };
}

if (dry) {
  const days = existsSync(HOME) ? readdirSync(HOME).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort().reverse() : [];
  const dir = days.flatMap((d) => readdirSync(join(HOME, d)).filter((h) => /^\d{4}Z$/.test(h)).sort().reverse().map((h) => join(HOME, d, h)))
    .find((p) => readdirSync(p).some((f) => f.startsWith("leaderboard-")));
  if (!dir) { console.log("dry: no read with a saved ladder"); process.exit(1); }
  const ladder = readdirSync(dir).filter((f) => /^leaderboard-\d+\.json\.gz$/.test(f))
    .flatMap((f) => JSON.parse(gunzipSync(readFileSync(join(dir, f)))).data ?? []);
  const chars = readdirSync(dir).filter((f) => /^characters-ladder-\d+\.json\.gz$/.test(f)).flatMap((f) => JSON.parse(gunzipSync(readFileSync(join(dir, f)))).data ?? []);
  const lf = leadersFile(), leaders = (lf?.accounts ?? []).map((x) => x.account);
  const list = listed(), { pick, rule, led, zero } = pickFrom(ladder, list, leaders, chars), pos = new Map(ladder.map((r) => [r.account, r.position]));
  const tag = (a) => `${a} ${pos.get(a) ?? "off the ladder"}`;
  console.log(`dry: the ladder of ${dir.slice(HOME.length + 1)} (${ladder.length} accounts); the list ${existsSync(LIST) ? "file" : "seeded from the whole reads"}: ${list.length}`);
  const extra = led.filter((a) => !rule.has(a) && !list.includes(a)), ruled = pick.filter((a) => rule.has(a)), kept = pick.filter((a) => !rule.has(a) && !extra.includes(a));
  console.log(`today's rule, ${ruled.length}: ${ruled.map(tag).join(", ")}`);
  console.log(`kept from the list, ${kept.length}: ${kept.map(tag).join(", ") || "none"}`);
  console.log(`leaders (S10-14): ${lf ? `leaders.json of season ${lf.season}, ${lf.built}: ${leaders.length}, ${leaders.filter((a) => pos.has(a)).length} on today's ladder, ${leaders.filter((a) => pick.includes(a)).length} picked` : "no leaders.json"}; ` +
    `picked only as leaders, ${extra.length}: ${extra.map(tag).join(", ") || "none"}${zero ? "; the ladder's 50th has no point: 1–50 by the characters' ladder's total_xp" : ""}; ` +
    `the rule's over ${MAX}: ${[...rule].filter((a) => !pick.includes(a)).length}`);
  console.log(`left the list (over ${MAX}): ${list.filter((a) => !pick.includes(a)).map(tag).join(", ") || "none"}`);
  // task 092: the requests by kind — characters and achievements' pages from that read's files, cards and raids by today's reads
  const has = new Set(readdirSync(dir)), z = (f) => JSON.parse(gunzipSync(readFileSync(join(dir, f))));
  const { member, fromCard } = membersOf(ladder, pick), members = pick.filter((a) => member.has(a));
  const named = members.filter((a) => has.has(`acc-${fileName(a)}-characters.json.gz`));
  const pagesOf = (re) => [...has].filter((f) => re.test(f)).length || "1–10"; // 092b: that read's pages, else up to 10
  const stats = named.reduce((n, a) => n + (z(`acc-${fileName(a)}-characters.json.gz`).data?.length ?? 0), 0);
  const ach = pick.reduce((n, a) => n + Math.max(1, [...has].filter((f) => f.startsWith(`acc-${fileName(a)}-achievements-`)).length), 0);
  const today = iso(t0).slice(0, 10), held = dayHeld(today, null), cards = pick.filter((a) => !held.cards.has(a)).length;
  const rp = held.raids ?? days.map((d) => dayHeld(d, null).raids).find(Boolean) ?? [], lb = raidCodes(rp).length; // else the newest day's raids
  const kinds = {
    status: 1, ladder: Math.max(1, Math.ceil(ladder.length / 100)), characters: pick.length, active: pagesOf(/^active-\d+\.json\.gz$/), stats, achievements: ach,
    "characters' ladder": pagesOf(/^characters-ladder-\d+\.json\.gz$/), cards, offerings: held.offerings ? 0 : 1, raids: held.raids ? 0 : Math.max(1, rp.length),
    "raid leaderboards": rp.length ? `${lb}–${lb * RAID_PAGES}` : "one or more a raid",
    "skills' sorts (S10-14)": held.sorts.size === SORTS.length ? 0 : `${SORTS.length - held.sorts.size}–${(SORTS.length - held.sorts.size) * LIST_PAGES}`, "exchange stats (S10-14)": 1, "active events (S10-14)": "1+",
  };
  console.log(`members ${members.length} of ${pick.length} picked (${ladder.filter((r) => r.member).length} on the ladder${fromCard.length ? `; off it, by their newest card: ${fromCard.join(", ")}` : ""}); stats ${stats} for the ${named.length} whose characters that read holds` +
    `${named.length < members.length ? ` (+ the characters of ${members.length - named.length} more)` : ""}; today (${today}) holds ${held.cards.size} cards, ${held.raids ? "the raids" : "no raids"}, ${held.offerings ? "the offerings" : "no offerings"}`);
  console.log(`requests by kind: ${Object.entries(kinds).map(([k, v]) => `${k} ${v}`).join(", ")}; at least ${Object.values(kinds).reduce((n, v) => n + (typeof v === "number" ? v : +v.split("–")[0] || 0), 0)} of ${CAP}`);
  process.exit(0);
}

function skip(reason, extra = {}) {
  line({ start: iso(t0), end: iso(Date.now()), skipped: reason, ...extra });
  console.log(`skipped: ${reason}`);
  process.exit(0);
}

if (guard) {
  const last = lastStart();
  if (last && t0 - last < GUARD_MS) skip(`a read started ${Math.round((t0 - last) / 60_000)} min ago`, { last: iso(last) });
}

const day = iso(t0).slice(0, 10), hhmm = iso(t0).slice(11, 16).replace(":", "") + "Z";
const DIR = join(HOME, day, hhmm);
mkdirSync(join(HOME, day), { recursive: true });
try { mkdirSync(DIR); } catch (e) { if (e.code === "EEXIST") skip(`${day}/${hhmm} exists`); throw e; }

let made = 0, last = 0, raw = 0, gz = 0, files = 0, first = null, stopped = null;
const non200 = [], kept = { stats: 0, cards: 0, raids: 0, active: 0, ladderChars: 0, offerings: 0, sorts: 0, exchange: 0, events: 0 };
/** One GET; the body of a 200 (written gzipped as `file`.gz; counted in `kept[kind]`), else null. */
async function get(path, file, kind) {
  if (stopped) return null;
  if (made >= CAP) { stopped = `the cap of ${CAP} requests`; return null; }
  if (Date.now() - t0 > DEADLINE_MS) { stopped = `${DEADLINE_MS / 60_000} minutes passed`; return null; }
  const wait = last + GAP_MS - Date.now();
  if (wait > 0) await sleep(wait);
  last = Date.now();
  made++;
  let status = 0, body = null, error = null;
  try {
    const r = await fetch(API + path, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(TIMEOUT_MS) });
    body = Buffer.from(await r.arrayBuffer());
    status = r.status;
  } catch (e) { error = String(e?.cause?.code ?? e?.name ?? e); }
  console.log(made, path, status || error, body?.length ?? 0);
  if (status !== 200) {
    first ??= status;
    non200.push({ path, status, at: iso(last), ...(error ? { error } : {}) });
    if (status === 0 || status === 429 || status >= 500) stopped = `${status || "no answer"} on ${path}`;
    return null;
  }
  const z = gzipSync(body, { level: 9 });
  writeFileSync(join(DIR, `${file}.gz`), z);
  raw += body.length; gz += z.length; files++;
  if (kind) kept[kind]++;
  return body;
}
/** A 200's JSON, or null (the body is kept as it came either way). */
const json = (b) => { try { return JSON.parse(b.toString("utf8")); } catch { return null; } };

let code = 0, error = null, ladder = [], me = null, pick = [], read = 0, members = 0, season = null, online = null;
const missing = new Set(); // picked accounts whose characters did not come back
/** Task 092b: every page of a list the first answer names, at most `max`; `file` and `kind` as get's. Its rows (S10-14). */
async function allPages(path, file, kind, max) {
  let n = 1;
  const rows = [];
  for (let p = 1; p <= Math.min(n, max) && !stopped; p++) {
    const j = json((await get(`${path}&page=${p}`, `${file}-${p}.json`, kind)) ?? "");
    if (p === 1 && Number.isInteger(j?.pages)) n = j.pages;
    if (Array.isArray(j?.data)) rows.push(...j.data);
  }
  return rows;
}
const seasonBefore = lastSeason(READS); // 092b: a line whose season differs says seasonChanged
try {
  const st = json((await get("/", "status.json")) ?? "")?.data; // 092b: before the ladder
  if (st?.season) season = { number: st.season.number ?? null, name: st.season.name ?? null, start_date: st.season.start_date ?? null };
  if (Number.isInteger(st?.characters_online)) online = st.characters_online;
  let pages = 1;
  for (let p = 1; p <= pages && !stopped; p++) {
    const j = json((await get(`/leaderboard/accounts?sort=achievements_points&size=100&page=${p}`, `leaderboard-${p}.json`)) ?? "");
    if (p === 1 && Number.isInteger(j?.pages)) pages = j.pages;
    if (Array.isArray(j?.data)) ladder.push(...j.data);
  }
  me = ladder.find((r) => r.account === ME) ?? null;
  const xpRows = await allPages("/leaderboard/characters?sort=combat&size=100", "characters-ladder", "ladderChars", LIST_PAGES); // 092b; S10-14: before the pick
  if (!stopped) pick = pickFrom(ladder, listed(), (leadersFile()?.accounts ?? []).map((x) => x.account), xpRows).pick;
  if (!stopped) {
    const chars = new Map(); // account → this read's characters (task 092: the counters' names)
    for (const a of pick) {
      const b = await get(`/accounts/${encodeURIComponent(a)}/characters`, `acc-${fileName(a)}-characters.json`);
      if (b) { read++; chars.set(a, json(b)?.data ?? []); } else missing.add(a);
    }
    await allPages("/characters/active?size=100", "active", "active", LIST_PAGES); // 092b: the same moment as the characters
    const { member } = membersOf(ladder, pick);
    members = pick.filter((a) => member.has(a)).length;
    for (const a of pick) if (member.has(a)) for (const c of chars.get(a) ?? [])
      if (typeof c?.name === "string") await get(`/characters/${encodeURIComponent(c.name)}/stats`, `acc-${fileName(a)}-char-${fileName(c.name)}-stats.json`, "stats");
    for (const a of pick) {
      let pages = 1;
      for (let p = 1; p <= pages && !stopped; p++) {
        const j = json((await get(`/accounts/${encodeURIComponent(a)}/achievements?size=100&page=${p}`, `acc-${fileName(a)}-achievements-${p}.json`)) ?? "");
        if (p === 1 && Number.isInteger(j?.pages)) pages = j.pages;
      }
    }
    const held = dayHeld(day, DIR);
    for (const a of pick) if (!held.cards.has(a)) await get(`/accounts/${encodeURIComponent(a)}`, `acc-${fileName(a)}-card.json`, "cards");
    if (!held.offerings) await get("/seasonal_offerings", "offerings.json", "offerings"); // 092b
    let raidPages = held.raids;
    if (!raidPages) {
      raidPages = [];
      let pages = 1;
      for (let p = 1; p <= pages && !stopped; p++) {
        const j = json((await get(`/raids?size=100&page=${p}`, `raids-${p}.json`, "raids")) ?? "");
        if (p === 1 && Number.isInteger(j?.pages)) pages = j.pages;
        if (j) raidPages.push(j);
      }
    }
    for (const c of raidCodes(raidPages)) {
      let pages = 1;
      for (let p = 1; p <= Math.min(pages, RAID_PAGES) && !stopped; p++) {
        const j = json((await get(`/raids/${encodeURIComponent(c)}/leaderboard?size=100&page=${p}`, `raid-${fileName(c)}-leaderboard-${p}.json`, "raids")) ?? "");
        if (p === 1 && Number.isInteger(j?.pages)) pages = j.pages;
      }
    }
    for (const s of SORTS) if (!held.sorts.has(s)) await allPages(`/leaderboard/characters?sort=${s}&size=100`, `characters-ladder-${s}`, "sorts", LIST_PAGES); // S10-14: once a UTC day
    await get("/grandexchange/stats", "grandexchange.json", "exchange"); // S10-14: every read
    await allPages("/events/active?size=100", "events-active", "events", LIST_PAGES); // S10-14: every read
  }
  if (stopped) code = 2;
  // the list: this read's accounts that came back (an account that 404s leaves it, so the next read can be whole)
  else writeFileSync(LIST, JSON.stringify(pick.filter((a) => !missing.has(a)).sort(), null, 1) + "\n");
} catch (e) {
  error = String(e?.stack ?? e);
  code = 1;
}
if (!files) { try { rmdirSync(DIR); rmdirSync(join(HOME, day)); } catch { /* the day holds other reads */ } }
line({
  start: iso(t0), end: iso(Date.now()), skipped: null, guard, dir: files ? `${day}/${hhmm}` : null,
  requests: made, files, raw, gz, ladder: ladder.length, picked: pick.length, accounts: read, members, ...kept, season, online,
  ...(season && seasonBefore && JSON.stringify(season) !== JSON.stringify(seasonBefore) ? { seasonChanged: true } : {}),
  me: me ? { position: me.position, points: me.achievements_points } : null,
  first, stopped, non200, ...(error ? { error } : {}),
});
console.log(`${day}/${hhmm}: ${made} requests, ${files} files, ${raw} bytes raw, ${gz} gzipped, ${read} of ${pick.length} accounts; ` +
  `${members} members, ${kept.stats} stats, ${kept.cards} cards, ${kept.raids} raids, ${kept.active} active, ${kept.ladderChars} characters' ladder, ` +
  `${kept.offerings} offerings, ${kept.sorts} skills' ladder, ${kept.exchange} exchange, ${kept.events} events; season ${season?.number ?? "?"} (${season?.start_date ?? "?"}), ${online ?? "?"} online` +
  `${stopped ? `; stopped: ${stopped}` : ""}${error ? `; error: ${error}` : ""}`);
process.exit(code);
