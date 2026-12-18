// S10-04: season 9's last read — what the reset takes away, read once whole, then exit.
//   node scripts/season/final-read.mjs [--resume <dir>] [--dry]
// Plain Node (built-in fetch, fs, zlib), nothing of src/, no dependency. Public GETs to https://api.artifactsmmo.com only:
// no token, no Authorization header, `.env` never read. The order, most irreplaceable first:
//   1. GET /, then /leaderboard/accounts?sort=achievements_points, every page;
//   2. every ladder account's /accounts/{a}/achievements, every page (the dated completions, the open ones too);
//   3. every member account's (the ladder's `member`) /accounts/{a}/characters, then each character's /characters/{n}/stats;
//   4. every other ladder account's characters;
//   5. /leaderboard/characters by combat and by each of the eight skills, every page, at most 30 a sort;
//   6. the card (/accounts/{a}) of the ladder's first 200;
//   7. /raids and each raid's /raids/{code}/leaderboard, every page; /seasonal_offerings; /season_rewards, every page;
//   8. the catalog: scripts/fetch-data.mjs run in this process with its outDir argument = <read>/catalog/ (its own code
//      writes the files; its requests go through this script's pacing). Never public/data/.
// Every 200 body is kept byte for byte, gzipped, in logs/season9-final/<YYYY-MM-DDTHHMM>Z/, named as the board watch names
// its files (scripts/board/README.md): status.json.gz, leaderboard-<p>, acc-<a>-achievements-<p>, acc-<a>-characters,
// acc-<a>-char-<name>-stats, characters-ladder-<p> (combat; a skill: characters-ladder-<skill>-<p>), acc-<a>-card,
// raids-<p>, raid-<code>-leaderboard-<p>, offerings, and season-rewards-<p> (all .json.gz). manifest.json: the first
// run's start, the last end, the requests, the runs, the files and bytes by kind, the non-200s still open, what is
// missing (a ladder account without its achievements, a member's character without its stats) and why it stopped.
// Pacing: one request at a time, ≥ 3 s from start to start, 30 s each. Two rate buckets per IP (headers probed 12-17): the
// data bucket (2,000 an hour: /, the ladders, /characters/{n}/stats, raids, the catalog) and the account bucket (300 an
// hour: every /accounts/{a}/… path, shared with the live service's own account reads and the board watch's ~124 a read).
// An /accounts/ path waits ≥ 18 s after the one before (200 an hour, a third left to the others); while a bucket's
// x-ratelimit-remaining-hour is under its floor (data 600, account 100), its requests wait for its reset; a 429 waits 60 s and is tried once more, then the read stops (resume it); a 5xx or no
// answer is tried once more after 30 s, then noted (three such paths in a row stop the read); any other non-200 is noted.
// No request 20:30–22:15 UTC on Tue, Thu, Sat and Sun (the service's raid poll), nor while a board-watch read may run (a
// logs/board read folder younger than 15 minutes, or the first 12 minutes of an even UTC hour): it waits.
// --resume <dir>: the same folder; every file already in it is not requested again (its body is read from disk).
// --dry: the plan (requests by kind, hours) from the ladder's first page, the only request; nothing written.
// Exit 0 = whole, 2 = stopped (resume it), 1 = a crash.
// Again before the reset: when the season's end is announced, in its last 48 hours — a new read (no --resume), then
// `node scripts/season/final-derive.mjs logs/season9-final/<dir>`, which overwrites docs/season10/s9/ (git keeps the old).
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { gunzipSync, gzipSync } from "node:zlib";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const HOME = join(ROOT, "logs/season9-final"), BOARD = join(ROOT, "logs/board");
const API = "https://api.artifactsmmo.com";
const GAP_MS = 3000, TIMEOUT_MS = 30_000, SORT_PAGES = 30, CARDS = 200, FAILS = 3;
const SORTS = ["combat", "woodcutting", "mining", "fishing", "weaponcrafting", "gearcrafting", "jewelrycrafting", "cooking", "alchemy"];
const MIN = 60_000;
/** The buckets: each path's (/accounts/… is the account bucket), its gap from start to start and its floor. */
const BUCKET = { data: { gap: GAP_MS, floor: 600 }, account: { gap: 18_000, floor: 100 } };
const bucketOf = (url) => (new URL(url).pathname.startsWith("/accounts/") ? "account" : "data");

const argv = process.argv.slice(2), dry = argv.includes("--dry"), ri = argv.indexOf("--resume");
const resumeDir = ri >= 0 ? argv[ri + 1] : null;
if (ri >= 0 && !resumeDir) { console.error("--resume needs a folder"); process.exit(1); }
const t0 = new Date();
const iso = (t) => new Date(t).toISOString();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
/** The watch's: an account or character name as a file name, [A-Za-z0-9_.-] as they are, anything else %XX. */
const fileName = (a) => a.replace(/[^A-Za-z0-9_.-]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase().padStart(2, "0"));
const enc = encodeURIComponent;
const json = (b) => { try { return JSON.parse(b.toString("utf8")); } catch { return null; } };

/** The board watch's read starts of today and yesterday (UTC), from its folders' names. */
function boardStarts(now) {
  const out = [];
  for (const d of [iso(now).slice(0, 10), iso(now - 864e5).slice(0, 10)]) {
    if (!existsSync(join(BOARD, d))) continue;
    for (const h of readdirSync(join(BOARD, d))) if (/^\d{4}Z$/.test(h)) out.push(Date.parse(`${d}T${h.slice(0, 2)}:${h.slice(2, 4)}:00Z`));
  }
  return out;
}
/** [the time before which no request may start, why] — or [0]. */
function blocked(now) {
  const d = new Date(now), m = d.getUTCHours() * 60 + d.getUTCMinutes(), at = (h, mi) => Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), h, mi);
  if ([0, 2, 4, 6].includes(d.getUTCDay()) && m >= 20 * 60 + 30 && m < 22 * 60 + 15) return [at(22, 15), "the raid's window (20:30–22:15 UTC)"];
  if (d.getUTCHours() % 2 === 0 && d.getUTCMinutes() < 12) return [at(d.getUTCHours(), 12), "an even hour's first 12 minutes (the board watch)"];
  const young = boardStarts(now).filter((t) => now - t < 15 * MIN);
  if (young.length) return [Math.max(...young) + 15 * MIN, "a board-watch read folder younger than 15 minutes"];
  return [0];
}

let made = 0, last = 0, waitedMs = 0;
const pace = { data: { last: 0, until: 0, seen: null }, account: { last: 0, until: 0, seen: null } };
/** Wait for the gaps, the windows and the bucket's floor; a long wait is printed once and re-checked every minute. */
async function clear(k) {
  let said = null;
  for (;;) {
    const now = Date.now(), [b, why] = blocked(now), p = pace[k], until = Math.max(last + GAP_MS, p.last + BUCKET[k].gap, b, p.until);
    if (until <= now) return;
    const reason = until === b ? why : until === p.until ? `the ${k} bucket's remaining under ${BUCKET[k].floor}` : null;
    if (reason && reason !== said) { console.log(`  waiting until ${iso(until)}: ${reason}`); said = reason; }
    const ms = Math.min(until - now, MIN);
    if (reason) waitedMs += ms;
    await sleep(ms);
  }
}
/** A bucket's hour remaining and reset from a response's headers; under its floor, none of its requests before the reset. */
function rate(h, k) {
  const rem = Number(h.get("x-ratelimit-remaining-hour") ?? NaN), reset = h.get("x-ratelimit-reset-hour"), p = pace[k];
  p.seen = rem;
  if (!(rem < BUCKET[k].floor)) return;
  const n = Number(reset), t = !reset ? NaN : !Number.isFinite(n) ? Date.parse(reset) : n > 1e12 ? n : n > 1e9 ? n * 1000 : Date.now() + n * 1000;
  p.until = Number.isFinite(t) && t > Date.now() ? t + 2000 : Date.now() + 5 * MIN; // shortcut: no readable reset → look again in 5 min
}
const realFetch = globalThis.fetch;
/** One paced GET with its retries: 429 → 60 s, 5xx or no answer → 30 s, once. The Response's body is not read. */
async function paced(url) {
  const k = bucketOf(url);
  for (let attempt = 0; ; attempt++) {
    await clear(k);
    last = pace[k].last = Date.now(); made++;
    let r = null, error = null;
    try { r = await realFetch(url, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(TIMEOUT_MS) }); }
    catch (e) { error = String(e?.cause?.code ?? e?.name ?? e); }
    const status = r?.status ?? 0;
    if (r) rate(r.headers, k);
    console.log(made, url.slice(API.length), status || error, k, pace[k].seen ?? "");
    const retry = status === 429 ? MIN : status === 0 || status >= 500 ? 30_000 : 0;
    if (!retry || attempt) return { r, status, error };
    await r?.arrayBuffer().catch(() => {});
    await sleep(retry);
  }
}

/** --dry: the plan from the ladder's first page; the exit code. */
async function plan() {
  const { r, status, error } = await paced(`${API}/leaderboard/accounts?sort=achievements_points&size=100&page=1`);
  const j = r && status === 200 ? json(Buffer.from(await r.arrayBuffer())) : null;
  if (!j) { console.log(`dry: the ladder's first page answered ${status || error}`); return 1; }
  console.log("rate headers:", Object.fromEntries([...r.headers].filter(([k]) => k.startsWith("x-ratelimit"))));
  // the rest of the board from the newest board read on disk (no request): members, the characters' ladder, the raids
  const newest = existsSync(BOARD) ? readdirSync(BOARD).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort().reverse()
    .flatMap((d) => readdirSync(join(BOARD, d)).filter((h) => /^\d{4}Z$/.test(h)).sort().reverse().map((h) => join(BOARD, d, h)))
    .find((p) => existsSync(join(p, "leaderboard-1.json.gz"))) : null;
  const z = (f) => (newest && existsSync(join(newest, f)) ? json(gunzipSync(readFileSync(join(newest, f)))) : null);
  const boardLadder = newest ? readdirSync(newest).filter((f) => /^leaderboard-\d+\.json\.gz$/.test(f)).flatMap((f) => z(f)?.data ?? []) : [];
  const accounts = j.total, members = boardLadder.length ? boardLadder.filter((r) => r.member).length : j.data.filter((r) => r.member).length;
  const cat = JSON.parse(readFileSync(join(ROOT, "public/data/manifest.json"), "utf8")).counts;
  const per = (n) => Math.max(1, Math.ceil(n / 100)), raids = z("raids-1.json.gz")?.data?.length ?? 2;
  const kinds = {
    status: 1, ladder: j.pages, achievements: accounts * per(cat.achievements), "members' characters": members, stats: members * 5,
    "others' characters": accounts - members, "characters' ladder": SORTS.length * Math.min(SORT_PAGES, z("characters-ladder-1.json.gz")?.pages ?? SORT_PAGES),
    cards: Math.min(CARDS, accounts), raids: 1 + raids, offerings: 1, "season rewards": 1,
    catalog: 1 + Object.entries(cat).reduce((n, [k, v]) => n + per(v), 0),
  };
  const n = Object.values(kinds).reduce((a, b) => a + b, 0), acc = kinds.achievements + kinds["members' characters"] + kinds["others' characters"] + kinds.cards;
  const h = (acc * BUCKET.account.gap + (n - acc) * GAP_MS) / 36e5;
  console.log(`dry: ${accounts} accounts on ${j.pages} pages, ${members} members (${boardLadder.length ? `the board read ${newest.slice(BOARD.length + 1)}` : "the first page"}); stats at most 5 a member`);
  console.log(`requests by kind: ${Object.entries(kinds).map(([k, v]) => `${k} ${v}`).join(", ")}; about ${n}, ${acc} of them in the account bucket`);
  console.log(`hours: ${h.toFixed(2)} at 18 s an account request and 3 s a data one; about ${(h * 120 / 105).toFixed(2)} with the board watch's pauses (15 min every 2 h), ` +
    `+ up to 1.75 h when it meets a raid's window (Tue, Thu, Sat, Sun 20:30–22:15 UTC), + the waits for a bucket's floor`);
  console.log(`now ${iso(Date.now())}: ${blocked(Date.now())[1] ?? "no window"}`);
  return 0;
}

// process.exitCode, not process.exit(): exiting right after a fetch trips a libuv assertion on Windows (exit 127)
if (dry) process.exitCode = await plan();
else {
  const DIR = resumeDir ? resolve(resumeDir) : join(HOME, iso(t0).slice(0, 16).replace(":", "") + "Z");
  if (resumeDir && !existsSync(DIR)) { console.error(`no folder ${DIR}`); process.exit(1); }
  mkdirSync(DIR, { recursive: true });
  const MANIFEST = join(DIR, "manifest.json");
  const prev = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, "utf8")) : null;
  const open = new Map((prev?.non200 ?? []).map((x) => [x.path, x])); // the non-200s not since answered
  let stopped = null, fails = 0, fromDisk = 0;

  /** Note a non-200 after its retries; a 429 stops the read, three failed paths in a row too. */
  function failed(path, status, error) {
    open.set(path, { path, status, at: iso(last), ...(error ? { error } : {}) });
    if (status === 429) stopped = `429 on ${path}`;
    else if (status === 0 || status >= 500) { if (++fails >= FAILS) stopped = `${FAILS} paths in a row failed (${status || error} on ${path})`; }
    else fails = 0; // an answer, even a 404
  }
  /** A body: from the folder when the file is there, else one GET (a 200 is written gzipped as `file`.gz); null otherwise. */
  async function get(path, file) {
    const f = join(DIR, `${file}.gz`);
    if (existsSync(f)) { fromDisk++; return gunzipSync(readFileSync(f)); }
    if (stopped) return null;
    const { r, status, error } = await paced(API + path);
    let body = null;
    if (status === 200) try { body = Buffer.from(await r.arrayBuffer()); } catch (e) { return failed(path, 0, String(e?.name ?? e)), null; }
    else await r?.arrayBuffer().catch(() => {});
    if (!body) return failed(path, status, error), null;
    fails = 0; open.delete(path);
    writeFileSync(f, gzipSync(body, { level: 9 }));
    return body;
  }
  /** Every page the first answer names, at most `max`: their `data` rows. */
  async function pages(path, file, max = Infinity) {
    const rows = [];
    let n = 1;
    for (let p = 1; p <= Math.min(n, max); p++) {
      const j = json((await get(`${path}&page=${p}`, `${file}-${p}.json`)) ?? "");
      if (p === 1 && Number.isInteger(j?.pages)) n = j.pages;
      if (Array.isArray(j?.data)) rows.push(...j.data);
    }
    return rows;
  }
  /** The catalog by fetch-data.mjs's own code into <read>/catalog/, its fetch routed through paced(). */
  async function catalog() {
    const out = join(DIR, "catalog");
    if (existsSync(join(out, "manifest.json")) || stopped) return;
    const args = process.argv;
    globalThis.fetch = async (url) => {
      if (stopped) throw new Error(`stopped: ${stopped}`);
      const path = String(url).slice(API.length), { r, status, error } = await paced(String(url));
      if (status !== 200) failed(path, status, error); else { fails = 0; open.delete(path); }
      if (!r) throw new Error(`${path}: ${error}`);
      return r;
    };
    process.argv = [args[0], "fetch-data.mjs", out];
    try { await import(pathToFileURL(join(ROOT, "scripts/fetch-data.mjs")).href); }
    catch (e) { console.log(`catalog: ${e?.message ?? e}`); open.set("catalog", { path: "catalog", status: null, at: iso(Date.now()), error: String(e?.message ?? e) }); }
    finally { globalThis.fetch = realFetch; process.argv = args; }
    if (existsSync(join(out, "manifest.json"))) open.delete("catalog");
  }

  const KINDS = [
    ["status", /^status\.json\.gz$/], ["ladder", /^leaderboard-\d+\.json\.gz$/], ["stats", /^acc-.+-char-.+-stats\.json\.gz$/],
    ["achievements", /^acc-.+-achievements-\d+\.json\.gz$/], ["characters", /^acc-.+-characters\.json\.gz$/], ["cards", /^acc-.+-card\.json\.gz$/],
    ["characters' ladder", /^characters-ladder-.+\.json\.gz$/], ["raids", /^raids?-.+\.json\.gz$/], ["offerings", /^offerings\.json\.gz$/],
    ["season rewards", /^season-rewards-\d+\.json\.gz$/],
  ];
  /** Files and bytes by kind, from the folder as it stands (so a resumed read counts whole). */
  function census() {
    const files = {}, raw = {}, gz = {}, add = (k, r, g) => { files[k] = (files[k] ?? 0) + 1; raw[k] = (raw[k] ?? 0) + r; gz[k] = (gz[k] ?? 0) + g; };
    for (const f of readdirSync(DIR).sort()) {
      const k = KINDS.find(([, re]) => re.test(f))?.[0];
      if (k) { const b = readFileSync(join(DIR, f)); add(k, gunzipSync(b).length, b.length); }
    }
    const cat = join(DIR, "catalog");
    if (existsSync(cat)) for (const f of readdirSync(cat)) { const n = statSync(join(cat, f)).size; add("catalog", n, n); }
    return { files, raw, gz };
  }

  const T0 = Date.now();
  let code = 0, error = null, ladder = [];
  const missing = { achievements: [], characters: [], stats: [] };
  try {
    await get("/", "status.json");
    ladder = await pages("/leaderboard/accounts?sort=achievements_points&size=100", "leaderboard");
    if (!ladder.length && !stopped) throw new Error("no ladder");
    for (const { account: a } of ladder) {
      const n = (await pages(`/accounts/${enc(a)}/achievements?size=100`, `acc-${fileName(a)}-achievements`)).length;
      if (!n) missing.achievements.push(a);
    }
    const chars = async (a) => {
      const b = await get(`/accounts/${enc(a)}/characters`, `acc-${fileName(a)}-characters.json`);
      if (!b) missing.characters.push(a);
      return (json(b ?? "")?.data ?? []).map((c) => c?.name).filter((n) => typeof n === "string");
    };
    for (const { account: a } of ladder.filter((r) => r.member))
      for (const n of await chars(a)) if (!(await get(`/characters/${enc(n)}/stats`, `acc-${fileName(a)}-char-${fileName(n)}-stats.json`))) missing.stats.push(n);
    for (const { account: a } of ladder.filter((r) => !r.member)) await chars(a);
    for (const s of SORTS) await pages(`/leaderboard/characters?sort=${s}&size=100`, s === "combat" ? "characters-ladder" : `characters-ladder-${s}`, SORT_PAGES);
    for (const { account: a } of ladder.slice(0, CARDS)) await get(`/accounts/${enc(a)}`, `acc-${fileName(a)}-card.json`);
    for (const { code: c } of await pages("/raids?size=100", "raids"))
      if (typeof c === "string") await pages(`/raids/${enc(c)}/leaderboard?size=100`, `raid-${fileName(c)}-leaderboard`);
    await get("/seasonal_offerings", "offerings.json");
    await pages("/season_rewards?size=100", "season-rewards");
    await catalog();
    if (stopped) code = 2;
  } catch (e) {
    error = String(e?.stack ?? e);
    code = 1;
  }
  const end = Date.now(), { files, raw, gz } = census(), sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
  const run = { start: iso(T0), end: iso(end), requests: made, fromDisk, waitedMin: Math.round(waitedMs / MIN), stopped, ...(error ? { error } : {}) };
  const runs = [...(prev?.runs ?? []), run];
  writeFileSync(MANIFEST, JSON.stringify({
    dir: basename(DIR), start: prev?.start ?? iso(T0), end: iso(end), requests: runs.reduce((n, x) => n + x.requests, 0),
    hours: +(runs.reduce((n, x) => n + Date.parse(x.end) - Date.parse(x.start), 0) / 36e5).toFixed(2),
    ladder: ladder.length, members: ladder.filter((r) => r.member).length, files, raw, gz, rawTotal: sum(raw), gzTotal: sum(gz),
    missing, non200: [...open.values()], stopped, runs,
  }, null, 1) + "\n");
  console.log(`${basename(DIR)}: ${made} requests this run (${fromDisk} bodies from disk), ${sum(files)} files, ${sum(raw)} bytes raw, ${sum(gz)} on disk; ` +
    `missing: ${missing.achievements.length} achievements, ${missing.characters.length} characters, ${missing.stats.length} stats; ${open.size} non-200 open` +
    `${stopped ? `; stopped: ${stopped} — resume: node scripts/season/final-read.mjs --resume ${DIR}` : ""}${error ? `; error: ${error}` : ""}`);
  process.exitCode = code;
}
