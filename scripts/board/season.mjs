// Task 092b: the season's day 1 in one place, read by roads.mjs and counters.mjs (and the season's line by watch.mjs).
// The planning chat keeps it at 2026-10-31: the ladder's first achievement is of 11-01; the server's `start_date` (GET /,
// kept in every read since 092b as status.json.gz and on reads.jsonl's line as `season`) says 10-24.
import { existsSync, readFileSync } from "node:fs";

export const SEASON0 = Date.UTC(2026, 9, 31);

/** The `season` of reads.jsonl's newest line that names one ({ number, name, start_date }), else null. */
export function lastSeason(readsFile) {
  let s = null;
  if (existsSync(readsFile)) for (const l of readFileSync(readsFile, "utf8").split("\n")) {
    try { const r = JSON.parse(l); if (r.season) s = r.season; } catch { /* a torn line */ }
  }
  return s;
}

/** Both dates for a table's header: day 1 here and the server's `start_date` of the newest read that holds it. */
export function seasonDates(readsFile) {
  const s = lastSeason(readsFile);
  return `day 1 = ${new Date(SEASON0).toISOString().slice(0, 10)} (scripts/board/season.mjs); the server's start_date: ` +
    (s?.start_date ? `${String(s.start_date).slice(0, 10)} (season ${s.number}, ${s.name})` : "not read yet");
}
