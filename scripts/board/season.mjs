// Task 092b, S10-14: the seasons of the board's reads in one place, for every board script. A read's season is its own
// GET / (reads.jsonl's `season`), else that of the line before it that names one, else 9 (the reads before 092b).
// Season 9's day 1 is the planning chat's 2026-10-31: the server's `start_date` says 10-24, a week before the first
// achievement completed on the whole ladder (11-01 23:25, S10-04's read). A later season's day 1 is its own `start_date`.
// Each season is its own dataset: season 9's in <home>/{derived,roads,counters}, a later one's in <home>/s<N>/.
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

export const SEASON0 = Date.UTC(2026, 9, 31);
const FIRST = 9;

/** The board's folder: `--home <dir>`, else <project>/logs/board. */
export function homeOf(root, argv = process.argv) {
  const i = argv.indexOf("--home");
  return i >= 0 && argv[i + 1] ? resolve(argv[i + 1]) : join(root, "logs/board");
}
/** A season's dataset folder: season 9's is the home itself (its files stay where they are). */
export const dataDir = (home, n) => (n <= FIRST ? home : join(home, `s${n}`));

const linesOf = (f) => (existsSync(f) ? readFileSync(f, "utf8").split("\n") : []).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);

/** The `season` of reads.jsonl's newest line that names one ({ number, name, start_date }), else null. */
export function lastSeason(readsFile) {
  let s = null;
  for (const r of linesOf(readsFile)) if (r.season) s = r.season;
  return s;
}

/** reads.jsonl's seasons: of(id) a read folder's season (one with no line: the newest line's started by then), newest,
 *  season (`--season <n>`, else newest), info(n) its newest line's `season`, day1(n) its day 1 (ms). */
export function seasons(readsFile, argv = process.argv) {
  const byDir = new Map(), starts = [], named = new Map(), first = new Map();
  let cur = FIRST;
  for (const r of linesOf(readsFile)) {
    if (Number.isInteger(r.season?.number)) { cur = r.season.number; named.set(cur, r.season); }
    if (r.dir) byDir.set(r.dir, cur);
    if (r.start) { starts.push([Date.parse(r.start), cur]); if (!first.has(cur)) first.set(cur, Date.parse(r.start)); }
  }
  const of = (id) => {
    if (byDir.has(id)) return byDir.get(id);
    const t = Date.parse(`${id.slice(0, 10)}T${id.slice(11, 13)}:${id.slice(13, 15)}:59.999Z`);
    let n = FIRST;
    for (const [s, k] of starts) if (s <= t) n = k;
    return n;
  };
  const i = argv.indexOf("--season"), season = i >= 0 ? Number(argv[i + 1]) : cur;
  if (!Number.isInteger(season)) throw new Error("--season <number>");
  const info = (n) => named.get(n) ?? null;
  const day1 = (n) => (n <= FIRST ? SEASON0 : Date.parse(info(n)?.start_date) || first.get(n) || NaN);
  return { of, newest: cur, season, info, day1 };
}

/** Both dates for a table's header: the season's day 1 and the server's `start_date` (its newest line's). */
export function seasonDates(readsFile, n) {
  const S = seasons(readsFile, []), k = n ?? S.newest, s = S.info(k);
  return `day 1 = ${new Date(S.day1(k)).toISOString().slice(0, 10)} (scripts/board/season.mjs); the server's start_date: ` +
    (s?.start_date ? `${String(s.start_date).slice(0, 10)} (season ${s.number}, ${s.name})` : "not read yet");
}
