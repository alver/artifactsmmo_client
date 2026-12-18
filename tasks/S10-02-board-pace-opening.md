# S10-02 — The board as a season's reference: the pace by season day, the opening read back (read-only)

**A task of the season-10 preparation (`docs/season10/README.md`), not of the fleet's planning chat: it runs beside
the numbered tasks (119 and on) and beside S10-01, and touches none of their files. Next season the client is to
play from day 1 by a plan written ahead, and to know every day whether it keeps the pace of the fleets that did it
best. The board watch holds what that needs, but it began on season day 25 (11-24), and its tables (`roads.mjs`,
`counters.mjs`) are cut for today's question — a character's hours in a band — not for a calendar. This task turns
the watch into two things: the pace by season day as a file a program can read, and the season's first 24 days read
back from what the board still carries of them — the achievements' dates and the members' counters. One reusable
script and its tables; nothing under `src/` or `scripts/board/` changes; no restart.**

Read first: `docs/season10/README.md`; `scripts/board/README.md` whole (a read, the files on disk, the roads'
tables and definitions, the counters); `scripts/board/roads.mjs`, `counters.mjs`, `derive.mjs` and `season.mjs`
(their headers); `tasks/085-roads.report.md`, `tasks/092-board-counters.report.md`, `tasks/092b-board-more.report.md`;
`docs/season-plan.md` §§ 1–4 (what the chat read off the board by hand); `docs/design/achievement-map.md` (what each
achievement asks); the catalog in `public/data/` (`monsters.json`, `items.json`, `resources` and the achievements).

## Why (the preparation chat's read of 12-17)
- Every read keeps each picked account's `GET /accounts/{a}/achievements` (about 70 accounts on 12-16). A completed
  achievement carries its date, so an account's **points by day are exact from day 1**, and the level achievements
  (`novice`, `adept`, `grand_master`) date its first character's 10, 25 and 50. `roads.mjs` uses them for a
  milestone "before the first read"; nobody has laid the whole opening out by day.
- The members' counters (`/characters/{name}/stats`, kept since 12-07 for the accounts the ladder marks `member`: 23
  of 57 then, uaprsf, Fox___, hunter2, br_lemes, aropan, _zero_, Turbofish, ront_tv, Trobyss among them) are
  **season totals**: every monster killed, resource gathered and item crafted since day 1, by character. They are not
  dated, but a monster, a resource and a recipe have a level: the totals say what the first 30 levels were made of.
- The characters' ladder (1,000 characters, the nine tracks' levels and XP) is kept since 12-07 14:00.
- What next season's director needs from all of it is small: for a season day N, where the best fleets stood on each
  track and what they had closed — and for the first three weeks, which nobody watched, the order of things.

## Where this starts
The top of `origin/rework` — name it. Other sessions may be working in the same tree (a numbered task, S10-01):
stage only your own paths, never `git add -A`.

## The work
One script, `scripts/season/pace.mjs` (plain Node as the board's scripts, nothing of `src/` but what part C names),
reading `logs/board/` in place — the derived reads, `roads/roads.json`, `counters/counters.json` and its CSVs, and
the raw `acc-*-achievements-*.json.gz` and `characters-ladder-*.json.gz` where the derived files do not carry a
field — and writing `docs/season10/board/`.
A. **The pace by season day** — `pace.json` and `pace.md`. For each season day 1 … the newest read's, and each
   track — an account's 1st, 3rd and 5th character by combat; its best character in each of the eight skills; its
   points — the board's best, the fastest quarter's edge, the median and the count of accounts behind the number;
   beside them the rows of the named accounts (uaprsf, Fox___, hunter2, Wudagem, Pischke, ShadyBliss, br_lemes,
   sqidking, Zetark) and ours (`alverus`). Every cell says how it is known: `read` (a read of that day), `dated`
   (an achievement's date), `between` (interpolated by XP inside a hole, as `roads.mjs` does) or empty — **nothing
   is extrapolated before the first thing that dates it**. `pace.json` is the machine's file: its shape documented in
   the script's header, stable enough for a later program to ask "day N, track T → best, q1, median".
   Which accounts count is said once and held: the accounts of the newest read's first 50 by points, each from the
   day the data first dates it.
B. **Points from day 1** — `points.md`: from the achievements' dates alone, every account's points at the end of
   each season day; the day each passed 25, 50, 75, 105 (bronze), 158 (silver), 210; the board's best, quarter and
   median by day; ours beside them with the days this fleet stood behind the median at each week's end.
C. **The opening read back** — `opening.md`, the first 24 days (10-31 … 11-23), from two sources kept apart:
   1. *dated*: every achievement completed in those days, by account and day; then by achievement: the accounts
      that have it, the median and the fastest quarter's day, its median number in an account's order — for all,
      for the accounts whose third fighter was 50 by day 45, and by `roads.mjs`'s fleet shape. What a dated counter
      proves is said beside it as a lower bound: 6,000 of an ore by day D is at least N gather-hours of that
      resource before D (the catalog's cooldown, the best tool of its level), 250 kills of a monster at least H
      fight-hours — named as bounds.
   2. *totals* (members only): for each member account and character, the season's kills by monster with the
      monster's level, and the combat XP those kills make at the level the character must have had (the engine's
      own formula, `src/plan/xp.ts`, imported or copied with its source named) — so, by band of five levels from 1
      to 30, **which monsters the level was made on and their share**; the gathers by resource and level (the road
      of each gathering skill to 30 and who in the fleet walked it); the crafts by skill and decade with the top
      recipes (`crafts.csv`) — **what each craft was trained on from 1 to 30**; tasks done and cancelled, offerings,
      recycles, uses, exchange buys and sells a season day (`rates.csv`).
   Then one page, "the opening as the board played it": a table a band of levels 1–5 … 26–30 and 31–35 — the
   monsters (accounts, share), the weapon and armour level worn where a read shows it, the gathering and craft
   levels the fleet had by then where dated — each line with its count of accounts and its source (`dated`,
   `totals`, `read`). Where the two sources disagree or are silent the line says so.
D. **The first character's 25 → 50, dated for everybody** — in `pace.md`: `adept` to `grand_master` in days for every
   account that has both, with the season days of each; the same for the third and the fifth character where the
   reads date them (`checkpoints.csv`); the days from the first 50 to five at 50 and to every skill's first 50. Ours
   beside them.
E. **What the watch must change to see a season from day 1** — in the report, sized, not built: the pick on a day
   when the points' ladder is empty or flat (by the characters' ladder?), the cadence of the first week, `SEASON0`
   and `alverus` written into the scripts, `accounts.json` across a season's change (`seasonChanged` acts on
   nothing), the request budget beside the service on one IP, the bytes a day — and what must be read once more
   before season 9 closes because the reset takes it away.

## Rules
- **Read-only**: nothing under `src/`, `scripts/board/`, `scripts/check-*`, `scripts/scenarios/` or `docs/arch/`
  changes; the scheduled watch and its files are not touched. New files only: `scripts/season/pace.mjs` (its usage
  in its header: `node scripts/season/pace.mjs [--to <day>/<HHMM>Z] [--out <dir>]`; no `package.json` or `CLAUDE.md`
  change) and `docs/season10/board/`. No new dependency.
- The script is for re-running in January and February and at the season's end: no clock but the newest read's (two
  runs give the same bytes), `--out` defaults to `docs/season10/board`, **nothing is written under `logs/`** — a
  stale `roads.json` or `counters.json` is rebuilt into a scratch directory in `D:\Temp`, not in place. The committed
  tables stay under 3 MB together; a larger one only with `--full` to a directory outside the repo.
- **No request to the game.** The watch's reads on disk are the only source.
- `docs/state.md`, `docs/decisions.md`, `docs/season-plan.md`, `stage.json` and `docs/season10/README.md` are read,
  not edited.
- A number the data cannot give is named as missing; a bound is called a bound; a line of C carries its count of
  accounts, and a line with fewer than five is marked `thin`. Members are not the board: where the totals speak for
  23 accounts, the page says for which.

## The proof
1. A: for five accounts named in the report, the level of the first character on five days each agrees with
   `roads.json`'s `levels` and with the raw read of that day; `pace.json` parses and answers the question of its
   header for three (day, track) pairs printed in the report.
2. B: an account's points on the newest day equal the ladder's of that read, for every account (the count of
   mismatches printed, each explained).
3. C: for two member accounts the XP summed from the kills' totals is within the stated bound of the characters'
   combat XP of the same read; the page's ten most attended monsters of levels 1–30 with their counts.
4. D's table; E's list.
5. The gate: `npm run typecheck`, `npm run check -- check-docs`; nothing else changed.
6. One commit, staged by path, pushed to `origin/rework`: `S10-02: the board's pace and opening`.

## Report
`tasks/S10-02-board-pace-opening.report.md`, **at most 60 lines**: Summary (day by which the best, the fastest
quarter and the median had the 1st / 3rd / 5th character at 30, 40, 50 and passed 105 points; where ours stood on
those days; **restart needed: no**) · The opening as the board played it, cut to fifteen lines · What dates the
first 24 days and what nothing dates · D · E · What the preparation chat should decide from this · Files. Its row in
`docs/tasks.md` as `| S10-02 | … |` (at most 200 characters; `check-docs` counts only numbered rows and reports, so
it asks for none: add it all the same).
