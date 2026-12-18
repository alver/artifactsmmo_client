# S10-04 — Season 9's last read: report

## Summary
- One whole read, `logs/season9-final/2026-12-17T1639Z/`: the manifest's run 12-17 16:44 → 12-18 02:31 UTC (9.79 h, 164 min of it waiting on windows), 1,674 requests, no 429, no non-200, nothing missing. Not in the manifest: a first run of 8 requests from 16:39, stopped by me before it wrote one (its 8 bodies reused), 2 `--dry` requests and 5 header probes by `curl` — 1,689 in all.
- 1,662 files, 28.7 MB raw, 6.2 MB gzipped (8.4 MB on disk); `docs/season10/s9/` 550 KB. **Restart needed: no.**
- **Why 9.8 h, not ~1.7 h:** every `/accounts/{a}/…` path (achievements, characters, the card) counts against the **account** bucket, 300 an hour per IP (`x-ratelimit-limit-hour: 300`, probed 12-17), which the live service's account reads and the board watch's ~124 a read share. `/`, the ladders, `/characters/{n}/stats`, raids and the catalog are the data bucket (2,000). So `/accounts/` requests go ≥ 18 s apart (200 an hour) with a floor of 100 on that bucket; the data bucket keeps 3 s and 600. The watch's six reads during it (18:00 → 02:00) were all whole; the account bucket's remaining stayed at 300.
- To correct elsewhere (not changed here): `scripts/board/README.md` says "all of it is the data bucket", wrong for these paths; S10-02 E 2's hourly day-1 watch would put ~124 an hour into the 300 the service shares.
- The last `--dry` plan: 597 accounts, 44 members; status 1, ladder 6, achievements 597, members' characters 44, stats ≤ 220, others' characters 553, characters' ladder 90, cards 200, raids 3, offerings 1, season rewards 1, catalog 33 — about 1,749 requests, 1,394 in the account bucket: 7.27 h of pacing, ~8.3 h with the watch's pauses, up to 1.75 h more for a raid window.

## What was read
- The ladder: 6 pages (595 accounts, 44 members, 144 with a point). Achievements: 595 accounts, 54,145 rows (3,449 completed).
- Characters: 595 bodies, 1,184 characters of 411 accounts (184 answered with none). Counters: 157, every character of the 44 members.
- The characters' ladder: 9 sorts × 10 pages (the API stops at 1,000 characters a sort; the 30-page cap never applied). Cards: 200.
- Raids: 1 page and 2 leaderboards; the offerings; `/season_rewards` (1 page); `/`.
- The catalog: `fetch-data.mjs`'s 12 files and its manifest (33 requests, through the script's pacing) in `<read>/catalog/`; `public/data/` not written.

## What failed or was skipped
- Nothing in the read. Before it, the whole flow ran against a mocked `fetch` (`--import`, scratch folder, no network): a 503 retried, 404s noted, a resume asking only the open paths, the catalog by `fetch-data`'s own code.
- `process.exit()` right after a fetch trips a libuv assertion on Windows (exit 127): the scripts end on `process.exitCode`.

## The points check
- 593 of 595 accounts' completed achievements sum to their ladder points. The 2 others differ by exactly completions after the ladder's newest counted one (12-17 15:49), just before its page was read (16:39): br_lemes 147 vs 143 (its_malefic 16:38), Silvercore 25 vs 23 (cult_destroyer 16:39). None unexplained.
- `final-derive` gives the same bytes on two runs (SHA-1 of every file); the sizes are in `docs/season10/s9/README.md`.

## How to run it again
When season 9's end is announced, in its last 48 hours: `node scripts/season/final-read.mjs --dry`, then `node scripts/season/final-read.mjs` (`--resume logs/season9-final/<dir>` if it stopped), then `node scripts/season/final-derive.mjs logs/season9-final/<dir>`, which overwrites `docs/season10/s9/` (git keeps this copy). 8–10 h with the PC awake. The same steps are in the script's header and the folder's README.

## Files
`scripts/season/final-read.mjs`, `scripts/season/final-derive.mjs` (new) · `docs/season10/s9/` (README, 4 CSVs, 13 catalog files) · this report · `docs/tasks.md` (its row). Gate: `npm run typecheck` green, `npm run check -- check-docs` green.
