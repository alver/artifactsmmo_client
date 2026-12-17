# S10-02 — The board as a season's reference: the pace by season day, the opening read back: report

## Summary
- From `origin/rework` 5d3a0e2 (118). New: `scripts/season/pace.mjs` and `docs/season10/board/` (`pace.json` 165 KB, `pace.md` 57 KB, `points.md` 23 KB, `opening.md` 77 KB; 323 KB). `node scripts/season/pace.mjs [--to <day>/<HHMM>Z] [--out <dir>]`: 0.6 s on 278 derived reads to 12-17 14:00Z (day 48), 62 accounts, 50 counted, 24 members' 120 characters. It reads derive's files, the newest read's raw achievements and ladder, and the raw counters; it does not read `roads.json` or `counters.json`, so nothing stale needs rebuilding (it says so when derive lags the newest whole read). Two runs: same sha256 for all four files; `--to 2026-12-01/1200Z` runs (85 reads, no counters yet). It refuses an `--out` under `logs/`, and one inside the repo past 3 MB. **Restart needed: no.**
- **The board's days** (counted = the newest ladder's 1–50; `≤` = the track's first day with data; ours on that day, `~` between, `*` dated):

| track | best | fastest quarter | median | ours reached |
|---|---|---|---|---|
| 1st at 30 / 40 / 50 | d8 (ours 14~) / d15 (21~) / d24 (26) | d11 (18~) / d21 (25*) / d36 (50) | d15 (21~) / d27 (31) / d48 (50) | d27 / d30 / d35 |
| 3rd at 30 / 40 / 50 | ≤d23 (24) / ≤d23 (24) / d24 (24) | ≤d23 (24) / ≤d23 (24) / d43 (40) | ≤d23 (24) / d34 (35) / not yet | d29 / d43 / d48 |
| 5th at 30 / 40 / 50 | ≤d23 (23) / ≤d23 (23) / d27 (25) | d24 (23) / d31 (29) / not yet | d28 (25) / not yet / not yet | d32 / not yet / not yet |
| passed 105 points | d30 (ours 51) | d48 (107) | not yet | d48 |

- Ours stood behind the median's points at each week's end by 3 / 12 / 9.5 / 1 points (2 / 5 / 5 / 0 days) on days 7 / 14 / 21 / 28, ahead from day 35 (`points.md`). The 1st character's 25 came on day 21.1 against the median's 12.
- **Proofs.** A: pace's cb1 equals `roads.json`'s `levels` and the raw `acc-*-characters` level for uaprsf, Fox___, br_lemes, ShadyBliss and alverus on days 26, 29, 33, 38, 47: 25 of 25. `pace.board[T][N-1]`: day 10 cb1 → [32, 29, 25, n 46, 4 under 10]; day 30 cb3 → [50, 42.5, 38, 44]; day 45 points → [210, 96.5, 72.5, 50]. B: the achievements' sum equals the ladder's points for 55 of 62; each of the 7 others differs by exactly the achievements completed after the ladder last counted (it counts completions to 11:24 at the 14:00 read: br_lemes, Elaus_, alverus the_worm_turns 12:15–12:58; automode, sqidking grand_master 13:56, McAuriel, Lordix). C: the kills' model XP against derive's combat XP, bound ±25%: Everywon 2,457,270 / 2,840,724 = 0.87 (each 0.85–0.87), Lordix 2,102,916 / 2,203,768 = 0.95 (0.91–0.99); all 73 characters under 50: median 0.87, 58 inside. Ten most attended of levels 1–30 (24 accounts each; characters, kills): red_slime 119, 340,290 · wolf 119, 259,025 · pig 119, 202,667 · chicken 118, 1,717,195 · green_slime 118, 258,797 · mushmush 118, 174,863 · cow 117, 470,415 · yellow_slime 117, 248,638 · blue_slime 115, 293,996 · flying_snake 115, 204,443. Gate: `check-docs` ok; `npm run typecheck` fails only in `scripts/season/hours.mts` (S10-01's file, another session's work in progress), and is clean with that file excluded (`.mjs` is not type-checked).

## The opening as the board played it (`opening.md` C.3; totals = 24 member accounts)
- Days 2–4: 1,000 chickens (feather_me_impressed, 61 of 62 accounts, median day 4.2), 50 of each slime (in_every_color, 4.9), novice (4.0). Nothing was completed on day 1 (first: 11-01 23:25).
- Combat 1–10: chicken 88–96% of the model's XP. 11–15: green slime 35%, sheep 25%, yellow slime 15%. 16–20: mushmush 38%, cow 21%, red slime 17%.
- 21–25: highwayman 37%, flying snake 24%, wolf 19%, king slime 11%; adept median day 12, fastest quarter 8.8 (dated, 62). 26–30: skeleton 38%, pig 25%, corrupted ogre 14%; 1,000 pigs (i_want_bacon) median day 14.6.
- 31–35: vampire 27%, bandit lizard 23%, full-moon vampire 16%. Seen fighting in a read (day 23 on, late characters): weapon 20 / armour 15 at 21–25, 20 / 18 at 26–30, 30 / 21 at 31–35.
- Mining copper → iron (11–20) → coal (21–25) → gold (26–30); woodcutting ash → spruce → birch → dead; fishing gudgeon → shrimp → trout → bass; alchemy sunflower → nettle → glowstem. Two or more characters took a gathering skill to 30 in most member fleets (mining 20 of 23, fishing 15 of 22).
- Gathering achievements: 6,000 copper median day 6.7, iron 9.0, ash 12.4: each ≥ 45 gather-hours (bound). Crafts 1–30: cooked chicken, gudgeon, beef → shrimp, wolf meat → trout, porkchop; small health potion → the four boosts → minor health; feather coat, copper → iron boots, leather → skeleton set, snakeskin legs; life amulet, copper ring → iron and air rings → steel ring; apprentice gloves → iron dagger, fire bow → battlestaff, steel battleaxe.
- The sources disagree on the slimes and the forest: in_every_color and king_of_the_forest were done under a 1st character of 6–20, the totals' lowest-first rule puts them at 11–25 behind the chickens; the model overstates chickens at 6–10.

## What dates the first 24 days, and what nothing dates
- Dated: every achievement's minute for the 62 read accounts — so the points by day for all, the 1st character's 10, 25 (and 50) for all; kill and gathering achievements as lower bounds of the work. The 11-22 and 11-23 snapshots (17 and 26 accounts) are the only full states in the opening.
- Not dated: the 3rd and 5th characters and every skill before an account's first read (empty cells, not guessed); the 1st character between 10, 25 and the first read (interpolated, `~`); gear before day 23; the order of the members' kills (placed by a rule, which the XP check supports: lowest-first pays about the most any order could, and reaches 0.87); anything of the 38 non-member accounts' kills, gathers and crafts.

## D (`pace.md` § D, every account)
26 of 62 have both adept and grand_master: 25 → 50 median 27.5 days, fastest quarter 24.6; **ours 14.3 (21.1 → 35.4), the fastest of the 26** (uaprsf 15.6, hunter2 15.5) — ours lost the season in days 1–21, not after. Our 3rd: 25.6 → 48.1 (22.5 days; most accounts' 3rd was at 25 before their first read). First 50 → five at 50: 10 accounts, median 5.7 days (br_lemes 0.7, uaprsf 3.6). First 50 → each skill's first 50, median days: mining 0.6, woodcutting 0.3, fishing −1.4, weaponcrafting 6.8, gearcrafting 6, jewelrycrafting 7.6 (5 accounts), cooking −7.9, alchemy −6.6; ours 3.2, 3.8, 5.3, —, 11.3, —, 2.4, 0.3.

## E. What the watch must change to see a season from day 1 (sized, not built)
1. **The pick on a flat ladder**: at day 2's end 1 of today's 50 had a point, at day 3's end 32. Read the characters' ladder (`sort=combat`, 10 pages, already read every read since 092b but after the pick) first and pick by it while the 50th account has under ~10 points: ~20 lines of `watch.mjs`, no new request.
2. **Cadence**: 2 h is enough for levels (the 6-h hole rule); what the opening lacked was any read. Hourly for days 1–3 would cost 274 requests an hour (14% of the data bucket) and ~36 MB a day. The task runs only while the user is logged on: the PC must be awake at the opening.
3. **`SEASON0` and `alverus`**: `SEASON0` in `scripts/board/season.mjs` and a copy at `scripts/board/view/app.js:416`; `alverus` in `watch.mjs`, `derive.mjs`, `roads.mjs`, `pace.mjs`. The server's `start_date` (10-24) was a week before play (first completion 11-01): set day 1 by hand or from the first completion seen.
4. **A season's change**: accounts survive the reset, so `accounts.json` keeps season 9's 62 until the 80 cap — and on a flat ladder "worst placed" is arbitrary; `seasonChanged` should restart the list (~5 lines). derive chains every read on the one before (diffs, one dictionary): a new season's XP falling to 0 breaks the crossings and the cells, so derive (and the roads, counters, pace after it) must start a new chain at the first read of the season, or season 9's folders move to `logs/board-s9/` (~20 lines).
5. **Budget**: a read is 274 requests in ~6 min (≈ 46 a minute) for 62 accounts and 24 members; the data bucket is 200 a minute and 2,000 an hour per IP, shared with the service's public polls: room for about four reads an hour.
6. **Bytes**: 799 KB gzipped a read (3.8 MB raw), ~1.5 MB on disk; 12 a day ≈ 18 MB, ≈ 2 GB for a 117-day season.
7. **Once more before season 9 closes** (the reset takes it): every ladder account's achievements with dates (592 accounts, ~600 requests; the watch keeps 62), every member's counters (44 member accounts on the ladder, ~220; it keeps 24), the characters' ladder by each skill (8 × 10 pages; only combat is kept, so the workers at combat 1 are missing), and season 9's catalog (`public/data/` is overwritten by the next fetch). About 900 requests, within one hour's budget.

## What the preparation chat should decide from this
- The opening book's targets from the fastest quarter: the 1st at 25 by day 8–9, 30 by 11, 40 by 21, 50 by 36; points 25 by day 13, 50 by day 24; and how close to the best (1st at 50 on day 24) the director aims.
- The fleet's shape: of the 16 accounts whose 3rd character was 50 by day 45, 12 are even and 4 fighters-and-workers (the shape at the newest read; how they started is not dated).
- Whether the lowest-first placement is good enough for the opening book's monsters, or the January run should date the members' kills by `days.csv` from day 1 of season 10 (the counters are only dated from the first read that holds them).
- E 1, 3, 4 and 7 for February's day-1 mode; 7 before the reset at the latest.

## Files
`scripts/season/pace.mjs` (new) · `docs/season10/board/pace.json`, `pace.md`, `points.md`, `opening.md` (new) · `tasks/S10-02-board-pace-opening.report.md` · `docs/tasks.md` (its row).
