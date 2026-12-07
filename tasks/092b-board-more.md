# 092b — The board watch: who is online and where, the characters' ladder, the server's status; 092's leftovers

Read first: `tasks/092-board-counters.report.md` ("Found first": the other public GETs; Notes: the list for the
season's last week), `scripts/board/README.md`, `scripts/board/watch.mjs`, `scripts/board/counters.mjs` (its header).

**Alex (12-07):** every detail that is available should be saved, for the analysis later; what is still to add to the
watcher is finished now. Nothing is analysed in this task: it collects, and closes what 092 left open.

## Where this runs
A **second Claude Code session**; the main one may be running another task. So: nothing under `src/`,
`scripts/check*`, `scripts/scenarios/`, `docs/arch/`; no `npm run check` (only `npm run check -- check-docs`), no
build of the client, the live service untouched. Git: see Rules.

## A. Three more bodies in every read, one in the day's first
1. **Who is online and where**: `GET /characters/active?size=100&page=N`, every page the first answer names, at most
   10, right after the characters (the same moment). `active-<page>.json.gz`.
2. **The characters' ladder**: `GET /leaderboard/characters?sort=combat&size=100&page=N`, every page, at most 10
   (1,000 characters: levels and XP of the nine tracks, gold, `member`), after the achievements.
   `characters-ladder-<page>.json.gz`. Say in the report what the other sorts would add that these rows do not hold.
3. **The server's status**: `GET /` first of all, before the ladder (online count, the season, its `start_date`).
   `status.json.gz`. `reads.jsonl`'s line gains `season` (the body's season number or name and `start_date`) and
   `online`.
4. **The offerings**: `GET /seasonal_offerings` in the first read of a UTC day. `offerings.json.gz`.
5. As in 092: a non-200 on any of these is noted and skipped and never makes the read less whole; a 429, a 5xx or no
   answer ends the read. Pacing, the cap of 400 and the 15 minutes stay (a later read goes from 237 to about 252
   requests, the day's first from 295 to about 311). The line gains `active`, `ladderChars`, `offerings` (bodies
   kept). `--dry` prints them by kind. `derive.mjs`, `verify.mjs`, `roads.mjs`, `counters.mjs` and the page run as
   before on a folder with the new files.

## B. 092's leftovers
1. **A member off the ladder**: a picked account that today's ladder does not hold takes `member` from its newest
   kept card (this read's day first, then earlier days); with none, no counters are asked. (092's note 1.)
2. **The season's day 1 in one place**: one constant read by `roads.mjs` and `counters.mjs` (a small shared module
   under `scripts/board/`), still 2026-10-31 — the planning chat keeps it: the ladder's first achievement is of
   11-01, the server's `start_date` says 10-24. `counters.md` and `roads.md` print both dates in their headers.
3. **A season's change is seen**: a read whose `season` differs from the read before writes `seasonChanged: true`
   on its line. Nothing acts on it; the list of 092's Notes stays for the season's last week.
4. **`counters.json`** holds the totals, the crafts and the rates only; the days and the intervals stay in their
   CSVs. Say its size now and on 092's synthetic season.

## Rules
- **Requests to the game allowed here**: a probe of A's four paths — public GETs, no token, no `Authorization`
  header, `.env` never read, at most 30 in all, 1.3 s apart, not while a scheduled read runs — and the game's public
  documentation. No read by hand: **the test is the next scheduled read**, after a run against a mock as in 092.
- Edit `watch.mjs` only outside a read: not from five minutes before an even UTC hour until that read's line is in
  `reads.jsonl`. The scheduled task is not registered again (nothing of it changes).
- Written: `scripts/board/` (`watch.mjs`, `counters.mjs`, `roads.mjs`, the shared module, `README.md`), this task's
  report and its row in `docs/tasks.md` (re-read the file just before you write it). Generated: the watch's own
  files, `logs/board/counters/`, `logs/board/roads/` — for these "nothing you run writes under `logs/`" is lifted.
  The raw reads are never changed. Scratch in `D:\Temp`.
- Not edited: `docs/state.md`, `docs/season-plan.md`, `stage.json`, anything of the main session's task.
- **Git**: if the main session is idle when you finish (`git status --short` shows nothing of `src/`,
  `scripts/check*` or `docs/arch/`), commit your files by path and push to `origin/rework`: `092b: the board watch
  keeps the online list, the characters' ladder, the server's status`. Otherwise no git command that writes: the
  report's Files lists what the next main task commits.

## The proof
1. The probe: each path's shape, pages and size raw and gzipped; what a row of `/characters/active` and of the
   characters' ladder holds.
2. `node scripts/board/watch.mjs --dry`: the requests planned by kind.
3. The first scheduled read after the change, named: its line (requests, the new counts, `season`, `online`,
   seconds, raw, gz, the non-200s); derive kept it, `verify.mjs` 0 mismatches, the roads, the counters and the page
   built.
4. B.1 on a made-up ladder without a listed member (`--dry` or the mock): its counters are still planned.
5. B.2: `roads.md` and `counters.md` byte for byte as before but for the header's line; B.4's sizes.
6. The disk a read and to the season's end (2027-02-24) with the new files.
7. `npm run check -- check-docs` green.

## Report
`tasks/092b-board-more.report.md`, **at most 40 lines**: Summary (what a read holds now, its requests and minutes,
the disk; **no restart of the service**) · the probe · How Alex verifies · Files (committed, or left for the next
main task) · Notes.
