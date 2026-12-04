# 085 — The roads: every character's way up, as tables

Read first: `scripts/board/README.md` (what a read holds, the schedule), `scripts/board/derive.mjs` (its header: a
derived read's format; `verify.mjs` proves it equal to the raw reads), `scripts/board/watch.mjs`,
`tasks/034-board-viewer.report.md` (the rules for a fight and an interval, the page) and
`tasks/026b-board-reading.report.md` (what the reads cannot show).

**Alex (12-04):** from the reads taken every two hours, build a "map of development" of the characters — not the first
levels, those are straightforward, but what comes after — and see whose levelling and which style worked best. A
script that generates several tables for analysis; a page to look at them is the next task. In three months there is
a whole season's log of the first 50 places, and from it: what this fleet did right and what it can do better.

## Where this runs
A **second Claude Code session**, beside whatever task the main one runs. So: **no git command that writes** (the next
main task commits your files — list them in the report), nothing under `src/`, no `npm run check`, no build of the
client, the live service untouched, **no request to the game or to any network**. Everything is made from
`logs/board/` as it is on disk.

## What the planning chat measured first
From `logs/board/derived/data.js` as of 12-04 12:00 UTC (121 reads: 022's, 024's and 119 of the watch from 11-24
09:17), a level's time taken as the first read at or above it, no interpolation:
- **54 accounts, 270 characters. 44 accounts are in every one of the 119 reads; ten have holes** because they left the
  first 50: chneau 110 reads, Odiodin 106, captainslibard 101, Calimero7899 92, Bombardilo 92, ArmaRGool 80,
  PingouinDuTurfu 67, agerby 59, jflyers 6, Mimiwazu 1. A road that breaks when an account slips is A's reason.
- Combat, both ends seen: 30→35 in 20 characters (median 69 h, the fastest 16 h), 35→40 in 19 (98 h; 24 h), 40→45 in 24
  (150 h; 44 h), 45→50 in 16 (87 h; 48 h). **Still inside the band at the last read: 23, 49, 49 and 44** — so a median
  of the finished ones is the fast ones' median (45→50 reads faster than 40→45 only for that).
- alverus/First: 54, 32, 54 and 60 h — the only character with a whole 30→50 in the reads (200 h). Fifth 70, 24, 54.
- The crafts are thin: weaponcrafting 35→40 in 5 characters, gearcrafting in 8, jewelrycrafting in 8; 40→45 in 0, 3, 0.
  Cooking and alchemy cross five levels inside one interval (a batch): the reads' two hours are the resolution.
- The watch began about the season's 25th day (the opening taken as 10-31, `docs/parked.md`). Before it only the
  achievements' dates speak: 1,977 completions known, 1,396 of them before 11-22, the earliest 11-01.

## A. An account once picked stays read (first — every read without it is lost)
1. `watch.mjs`: the accounts to read are today's rule (positions 1–50, within 10 of `alverus`, `alverus`) **and every
   account a whole read has ever held**. The list is the watch's own small file under `logs/board/`, seeded once from
   the read folders' file names. At most 80 accounts: above that the worst placed on today's ladder leave the list
   (never `alverus`, never one of today's first 50). The request cap goes from 150 to 200; nothing else of the pacing
   changes (one at a time, 1.3 s, a 429 or 5xx ends the read).
2. `derive.mjs` keeps a read by `accounts === 50`: make it "every picked account's characters came back" (`accounts ===
   picked`, not stopped). Show that the reads kept before are the same reads. An account's first read after a hole is
   an interval over 6 h: 034's rule already leaves it out of the level view.
3. `--dry` on the watch: no request — the pick computed from the newest read's saved ladder, printed. That is the
   test. **Do not run a read by hand.** Edit the three files more than ten minutes away from an even UTC hour (the
   schedule). `verify.mjs` still reports 0 mismatches. Open the page on the new data (headless, `file://`): the views
   draw with more than 50 accounts; say what does not.
4. If an even UTC hour passes while you work: the line of `reads.jsonl` (`picked` = `accounts` > 50), the read kept
   by derive. If none passes, say "not observed".

## B. The tables — `scripts/board/roads.mjs`, `npm run board:roads`
Reads `logs/board/derived/reads/*.json` only (runs `derive.mjs` first if a whole read has no file). Plain Node, no
dependency, nothing of `src/`. Recomputes everything each run (no cache; say the seconds, and the seconds on a
synthetic 1,100-read set — a season). Writes under `logs/board/roads/` (generated, untracked): a CSV a table (UTF-8,
a header row), `roads.json` with the same rows for the next task's page, and `roads.md` for the planning chat (the
tables of C, at most 100 KB). The files carry no clock but the newest read's time: two runs give the same bytes.
`--to <day>/<HHMM>Z` cuts the reads; `--no-interp` uses the probe's rule above.

Definitions, said once in `roads.mjs`'s header and in the README:
- **Tracks**: derive's nine (combat and the eight skills). A level comes from the total XP by derive's curve.
- **An interval**: two consecutive reads of a character. Over 6 h it is a hole: its XP counts, its hours are kept
  apart (`hole_h`), nothing is said about where the character stood.
- **The time a level was reached**: interpolated by XP inside the interval that crossed it; `res_h` is that interval's
  length, so a row from a hole shows.
- **A row's ends**: `complete` (entered and left inside the reads), `open-left` (already there at the first read),
  `open-right` (still there at the last). Never mix them silently: every median says how many rows it has and how many
  are still inside, with their hours so far.
- **Active hours** in a track: the hours of the intervals that gained XP in it. An interval with XP in several tracks
  is split evenly; with none it is "none".
- **This fleet** is a marked row in every table (`me`).

The tables:
1. **`levels.csv`** — a row a character, track and level walked (from 20 up): entered, left, wall hours, active hours,
   XP an active hour, the ends, `res_h`, `hole_h`; where it stood (the three tiles with most active hours, by 034's
   rule for the monster fought); **the character at entry**: all nine levels, the weapon and its level, the mean
   level of the nine gear slots and `gear_gap` (combat level less that mean), empty slots, utility slots filled,
   cooked food in the bag (yes/no); the account's points and place at entry.
2. **`bands.csv`** — the same a band of five levels (20–25 … 45–50): wall and active hours, the ends, **its place among
   the complete rows of that track and band**, the monsters or tiles in the order they were first used with their
   hours, the weapon at entry and at exit, the share of the character's hours by kind while it was in the band (fight,
   gather, craft, none).
3. **`checkpoints.csv`** — the fleet's whole state at the moments that can be compared between accounts: the top
   fighter reaching 35, 40, 45, 50; the third fighter reaching 40, 45, 50; the points passing 30, 40, 50, 60, 70, 80.
   A row an account and checkpoint: the time, the season's day, the five combat levels, the best level and its
   holder for each of the eight skills, the points, the fighters' weapons and `gear_gap`. A checkpoint passed before
   the first read: its time from an achievement where one dates it (`novice`, `adept`, `grand_master` for combat 10,
   25, 50), else `before`.
4. **`milestones.csv`** — a row an account and milestone, with its time, its source (`read`, `achievement`, `before`)
   and its number in that account's own order: the first, third and fifth character at combat 30, 35, 40, 45, 50; the
   best of each skill at 30, 35, 40, 45, 50; every achievement completed (these reach back to the season's start).
   **`order.csv`** — a row a milestone: how many accounts have it, its median number in their order and its median
   season day, for all and for the fastest third (by points a day; the rule in the header).
5. **`accounts.csv`** — a row an account for the whole watch, and one a week: points gained, combat XP a day of its three
   highest, skill XP a day by skill, the share of the fleet's hours by kind, tasks, favors and event kills a day, the
   reads on the raid's tile, cooked food leaving the bags a day; and **its style, by rules written in the header**:
   the shape (even, or fighters and workers with the fighters' count — 034's rule), who holds the three gear crafts
   (one character each, one for two or three, spread), the fighters' median `gear_gap`, utility slots filled.
6. **`styles.csv`** — what the fast have and the slow have not. For each outcome — a complete band's wall hours (a
   track and band), an account's points a day, its top three's combat XP a day, its skill XP a day — the rows cut in
   thirds, and for every feature of tables 1, 2 and 5 its median (or share) in each third with the rows' count. An
   `open-right` row whose hours so far already pass the slowest third's edge counts in the slowest third. A third
   with fewer than 8 rows is printed and marked `thin`. No test of significance, no score: 50 fleets show what the
   fast ones share, not why.
7. **`ours.csv`** — every band this fleet's characters walked or stand in: the hours, the place of N, the fastest
   third's median, and each feature beside the fastest third's (what they wore, fought and carried at that band, and
   what ours did); then this fleet at each checkpoint beside the board's median and best quarter at the same one.

## C. What the tables say (into the report, at most 40 lines, no advice)
1. A track and band a row: complete, still inside, the fastest, the median, ours.
2. For each outcome the five features that differ most between the fastest and the slowest third, with the counts;
   which of them are `thin`.
3. This fleet: where it was fast, where slow, and its state at each checkpoint beside the board's.
4. What these tables cannot say yet, and at how many reads or accounts each thin table stops being thin.

## Proof
- `npm run board:roads` twice: the same bytes; the seconds.
- `node scripts/board/roads.mjs --to 2026-12-04/1200Z --no-interp` gives the planning chat's numbers above (the
  combat counts 20, 19, 24, 16 and 23, 49, 49, 44; First's 54, 32, 54, 60 and its 200 h), or the report says which
  differ and why.
- Three rows of three different tables checked by hand against the raw reads; name them.
- A's dry pick printed (the 50 and the accounts that slipped), and 0 mismatches from `verify.mjs`.

## Rules
- Written: `scripts/board/` (`roads.mjs`, `watch.mjs`, `derive.mjs`, `README.md`, and `verify.mjs` only if A needs
  it), `package.json` (the one script line), `CLAUDE.md` (the one command line), this task's report and its row in
  `docs/tasks.md` (re-read the file just before you write the row: the main session writes there too). Generated:
  `logs/board/roads/`, `logs/board/derived/` — for these two the rule "nothing you run writes under `logs/`" is
  lifted. The raw reads are never changed. Scratch in `D:\Temp`.
- Do not edit `docs/state.md`, `docs/season-plan.md`, `stage.json`.

## Report
`tasks/085-roads.report.md`, **at most about 70 lines**: Summary (what to run, the tables and their sizes now and at a
season's end, whether A was observed; **no restart of the service**) · C · How Alex verifies · Files (every file the
main session has to commit) · Notes.
