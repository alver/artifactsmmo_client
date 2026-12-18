# S10-04 — Season 9's last read: what the reset takes away (public reads; no engine change)

**A task of the season-10 preparation (`docs/season10/README.md`). When season 9 closes, the server resets
characters, banks and achievements. S10-02 listed (its report's E.7) what goes with them that the board watch never
kept:
- the dated achievements of every ranked account (the watch keeps about 62 of 592);
- every member's counters (24 of 44);
- the characters' ladders by skill (the watch reads combat only, so workers at combat 1 are missing);
- the season's last catalog (`public/data/` in git is the one of 11-04).
On 12-17 Alex allowed the read now, as insurance, and again before the reset. This task writes one resumable script,
runs it once, and commits a compact copy of what it read. It makes about 2,300 public requests. No restart.**

Read first: `docs/season10/README.md`; `tasks/S10-02-board-pace-opening.report.md` (E); `scripts/board/README.md` (a
read, its budget, the files' names and format); `scripts/board/watch.mjs` (its fetch, pacing, gzip and guard);
`scripts/fetch-data.mjs`; `docs/api/openapi.json` (the public paths and their `sort` values: the accounts' and
characters' ladders, achievements, characters, stats, cards, raids, seasonal offerings, and the season's rewards if
there is a public path for them).

## Where this starts
- The top of `origin/rework` — name it. Other sessions may work in the same tree (a numbered task, S10-03), so stage
  only your own paths.
- Run `npm run typecheck` first. If it fails in `scripts/season/hours.mts` and S10-03 has not fixed it yet, say so
  and go on: this task's gate is its own files' typecheck.

## The work
A. **`scripts/season/final-read.mjs`**: plain Node, no dependency, nothing of `src/`. Its usage goes in its header:
   `node scripts/season/final-read.mjs [--resume <dir>] [--dry]`.
   - Public GETs to `https://api.artifactsmmo.com` only. No `Authorization` header; `.env` is never read.
   - One read goes into `logs/season9-final/<YYYY-MM-DDTHHMM>Z/`. Every 200 body is kept byte for byte, gzipped, and
     named as the watch names its files. A `manifest.json` says: start, end, requests, files by kind, the non-200s,
     and why it stopped if it did.

   The order, most irreplaceable first:
   1. `GET /`, then the accounts' ladder (`sort=achievements_points`), every page.
   2. Every ladder account's achievements, every page: the dated completions.
   3. For every member account (the ladder's `member`): its characters, then each character's
      `/characters/{name}/stats`.
   4. Every other ladder account's characters.
   5. The characters' ladder by `combat` and by each of the eight skills, every page, at most 30 pages a sort.
   6. The card (`/accounts/{a}`) of the first 200 accounts by points: badges, member, status.
   7. The raids and each raid's ladder, every page; the seasonal offerings; the season's rewards, if the API has a
      public path for them.
   8. The catalog: `scripts/fetch-data.mjs`'s endpoints, written by its own code (its `outDir` argument) into
      `<read>/catalog/`. Never into `public/data/`.

   Pacing:
   - One request at a time, at least 3 s from start to start.
   - Read the data bucket's `x-ratelimit-remaining`; while it is under 600, wait for the window's reset.
   - A 429 waits 60 s and is tried once more, then the read stops (it can be resumed). A 5xx or no answer is tried
     once more after 30 s.
   - Never request between 20:30 and 22:15 UTC on Tue, Thu, Sat and Sun: the service's raid poll uses the same bucket
     in the raid's windows.
   - Wait while a board-watch read is running: a read folder under `logs/board/` younger than 15 minutes, or the first
     12 minutes of an even UTC hour.

   `--resume <dir>` skips every file already in that folder. `--dry` prints the plan (counts by kind, the requests and
   the hours expected) and requests only the ladder's first page.
B. **`scripts/season/final-derive.mjs`**: offline, from one read folder, writes `docs/season10/s9/` (committed). Two
   runs give the same bytes.
   - `achievements.csv.gz`: account, code, points, `current`, `total`, `completed_at` — every achievement of every
     account, the open ones too.
   - `characters.csv.gz`: account, character, the nine levels and XP, gold, the gear slots.
   - `counters.csv.gz`: character, kind, code, count — the season's totals.
   - `ladder.csv.gz`: sort, rank, character, account, level, XP.
   - `catalog/*.json.gz`: the read's catalog.
   - `README.md`: the read's time, the counts, the season's status line, what each file holds, and how to run it
     again.

   The folder stays under 3 MB. A file that would not fit is left in the raw folder, and the README says so.
C. **Run it once now, whole**: `--dry` first, then the read (resumed if it stopped), then `final-derive`.
D. **The way to run it again**, in the script's header and in `docs/season10/s9/README.md`: when the season's end is
   announced, in its last 48 hours. A new read folder, then `final-derive` on it, which overwrites
   `docs/season10/s9/`; git keeps the December copy.

## Rules
- **Lifted for this task only:** requests to the game (public GETs, the ones listed above), and writing under
  `logs/` (only `logs/season9-final/`, which is gitignored).
- Nothing under `src/`, `scripts/board/`, `scripts/check-*`, `scripts/scenarios/` or `docs/arch/` changes. The
  scheduled watch and its files are not touched, and `public/data/` is not written. No new dependency, no
  `package.json` or `CLAUDE.md` change.
- The live service is not started, stopped or restarted; `.ammo/` and `.env` are not opened.
- `docs/state.md`, `docs/decisions.md`, `stage.json` and `docs/season10/README.md` are read, not edited.

## The proof
1. The `--dry` plan: counts by kind, requests, hours.
2. The manifest: every ladder account has its achievements, and every member's character its stats. Each non-200 is
   listed with its path and status.
3. Each account's completed achievements sum to its points on the ladder. Mismatches are counted, and each one is
   explained (as in S10-02: completions after the ladder last counted).
4. `final-derive` gives the same bytes on two runs, with the sizes printed.
5. The gate: the new files typecheck (or `npm run typecheck` passes), and `npm run check -- check-docs` is green.
6. One commit, staged by path, pushed to `origin/rework`: `S10-04: season 9's last read`. It holds the two scripts
   and `docs/season10/s9/`.

## Report
`tasks/S10-04-season9-final-read.report.md`, **at most 35 lines**:
- Summary: requests, hours, the read's folder, bytes raw and on disk; **restart needed: no**.
- What was read, by kind.
- What failed or was skipped.
- The points check.
- How to run it again.
- Files.

Add its row to `docs/tasks.md` as `| S10-04 | … |`.
