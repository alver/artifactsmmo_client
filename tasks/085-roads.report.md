# 085 — The roads: every character's way up, as tables: report

## Summary
- **Run** `npm run board:roads` (= `node scripts/board/roads.mjs [--to <day>/<HHMM>Z] [--no-interp]`). Offline, plain Node, nothing of `src/`. It reads `logs/board/derived/reads/*.json` (running `derive.mjs` first when the newest whole read has no file) and writes `logs/board/roads/` (gitignored). On 122 reads (11-22 19:23 → 12-04 14:00), 54 accounts and 270 characters it takes **0.6 s**. On a synthetic season (1,100 reads to 02-24, 80 accounts, 400 characters) it takes **3.0 s**. Two runs give the same bytes (the sha256 of all ten files are equal).
- **The tables, now → at a season's end (the synthetic set):** `levels.csv` 7,982 rows, 1.3 MB → 25,987 rows, 4.5 MB · `bands.csv` 2,410 / 400 KB → 6,062 / 1.1 MB · `checkpoints.csv` 335 / 56 KB → 727 / 139 KB · `milestones.csv` 3,607 / 209 KB → 6,599 / 380 KB · `order.csv` 137 / 6 KB · `accounts.csv` 159 / 31 KB → 1,186 / 229 KB · `styles.csv` 1,745 / 152 KB → 2,899 / 256 KB · `ours.csv` 2,344 / 192 KB → 4,097 / 347 KB · `roads.json` 2.8 → 8.0 MB · `roads.md` 41 → 48 KB. The synthetic set replays the same 12 days' diffs, so its characters reach 50 early. The ceiling is 400 × 9 × 30 = 108,000 level rows.
- **A, an account once picked stays read:** `watch.mjs` now reads today's rule plus every account on `logs/board/accounts.json`. That list is seeded once from the whole reads' folders and rewritten after each read that was not stopped; an account that 404s leaves it. It holds at most 80: above that the worst placed leave first, never `alverus` or today's first 50. The request cap is now 200, and `--dry` prints the pick without a request. `derive.mjs` now keeps a read when `accounts === picked` and it was not stopped. The old and new rules keep the same 121 runs of `reads.jsonl`, and the 122 files re-derived from empty under the new rule are byte-identical to the ones on disk. `verify.mjs` reports 0 mismatches over 30,215 character-reads. **Observed at 16:00:** the scheduled read seeded `accounts.json` (54 names) and logged `picked 54, accounts 54`, 114 requests in 2 min 28 s, not stopped. The four slipped accounts (ArmaRGool 51, Odiodin 52, Calimero7899 54, jflyers 63) came back. Derive kept the read (`2026-12-04-1600Z.json`, 54 accounts), and `verify.mjs` reports 123 reads, 30,485 character-reads, 0 mismatches.
- **No restart of the service:** nothing it runs changed. The scheduled watch picks up the new rule on its own.

## C. What the tables say (122 reads to 12-04 14:00, interpolated; all of it in `roads.md`)
**C.1** Combat. "inside" = entered in the reads and still in the band (median hours so far); "all along" = in the band at the first read and at the last:

| band | complete | inside | all along | fastest h | median h | ours (h, place) |
|---|---|---|---|---|---|---|
| 20–25 | 6 | 7 (134 h) | 16 | 17.2 | 41.9 | all four open-left |
| 25–30 | 19 | 9 (52 h) | 5 | 20.4 | 99.8 | First 31.6 #3, Fifth 34.2 #4, Fourth 108.4 #11, Third 145.5 #15 |
| 30–35 | 21 | 22 (90 h) | 13 | 16.4 | 68.2 | First 53.1 #5, Fifth 68.2 #11, Second 100.9 #18; Third 108, Fourth 83 inside |
| 35–40 | 19 | 50 (126 h) | 3 | 25.7 | 98.2 | Fifth 25.7 #1, First 32.3 #2; Second 37 inside |
| 40–45 | 26 | 47 (133 h) | 4 | 44.3 | 154.7 | Fifth 52.8 #2, First 53.8 #3 |
| 45–50 | 18 | 44 (108 h) | 0 | 48.9 | 90.7 | First 61.2 #5; Fifth 59.4 inside |

Skills (complete rows / median h): mining 35–40 39 / 108 (Fourth 196 h, #38 of 39), 40–45 20 / 123; woodcutting 35–40 21 / 81 (Second #21 of 21); fishing 25–30 15 / 113 (Third #1), 30–35 20 / 75 (Third #2), 35–40 25 / 91. The three gear crafts have 0–8 complete rows a band (40–45: 0, 3, 0). Second is the only weaponcrafting 30–35 row (144 h); Third is gc 30–35 #1 of 3, Fourth jc 30–35 #2 of 5. Cooking and alchemy: the fastest row in every band is 0.5–1.6 h (a batch inside one interval), the medians 7–112 h. Third: cooking 35–40 #16 of 24, alchemy 35–40 #20 of 22, 40–45 #8 of 20.

**C.2** The five features with the widest gap, fastest third against slowest (thin = a third under 8 rows):
- Combat 25–30, 30–35, 35–40, 45–50 (the fast and middle thirds thin, 6–7 rows; the slow third 13–36 rows, 7–30 of them open): the share of hours fighting is first or second in each (fast 0.66–0.94, slow 0.15–0.28), with share none (0–0.04 vs 0.22–0.40) and share gather (0.01–0.10 vs 0.34–0.41). Then points at entry, 51–73 vs 35–59 (25–30, 30–35, 45–50); mining at entry, 33/41 vs 22/28 (25–35); weapon level at entry at 45–50, 40 vs 30. Combat 20–25 has two fast rows.
- Combat 40–45, not thin (9 / 22, 14 of them open): fishing at entry 30 vs 9.5, share none 0.08 vs 0.23, mining at entry 37 vs 28.5, points at entry 56 vs 49.5, ladder place 10 vs 18.
- Points a day (18 / 18): favors 11.7 vs 3.6 a day, share none 0.24 vs 0.44, food out 402 vs 88 a day, event kills 15.5 vs 0.9 a day, fighters 5 vs 4.
- Top three's combat XP a day: favors 12.2 vs 2.0, fighters 5 vs 3, share none 0.17 vs 0.47, share fight 0.27 vs 0.14, event kills 18.5 vs 0.05.
- Skill XP a day: share gather 0.49 vs 0.21, favors 11.7 vs 3.4, fighters 5 vs 3, share none 0.19 vs 0.45, food out 402 vs 77.

**C.3** This fleet:
- **Fast:** combat 35–40 (Fifth #1 of 19, First #2), 40–45 (Fifth #2 of 26, First #3) and 25–30 (First #3 of 19, Fifth #4); Third's fishing 25–30 (#1 of 15) and 30–35 (#2 of 20).
- **Slow:** Second's combat 30–35 (#18 of 21), Third's combat 25–30 (#15 of 19), Fourth's mining 35–40 (#38 of 39), Second's woodcutting 35–40 (#21 of 21), Third's alchemy 35–40 (#20 of 22).
- **At the checkpoints** (ours / board median / best quarter): top fighter 35: day 29 / 28.5 / 26.3, third fighter's level 29 / 30.5 / 34 · top fighter 40: day 30 / 29.5 / 27, third 33 / 37 / 39, fifth 28 / 34.5 / 37.8 · top fighter 45: day 32 / 29 / 27, points 52 / 57 / 60, third 34 / 41 / 42.
- Top fighter 50: day 35 / 32.5 / 27.3, points 56 / 71.5 / 79.3, third 36 / 44.5 / 47, fighters' gear_gap 19.5 / 15.6 / 14.3 · points 40: day 27 / 23 / 17.5 · points 50: day 30 / 25.5 / 23 · points 60 and up: not yet (59 now).

**C.4** What they cannot say yet:
- **Thin bands:** 48 of the 54 track-bands have a third under 8 rows; the six that don't are combat 40–45, mining 35–40, fishing 35–40, cooking 35–40 and 45–50, alchemy 45–50. The account outcomes (54 accounts, 18 a third) are not thin.
- At today's rate of completions, combat 25–40 and 45–50 reach 24 complete rows (8 a third) at 140–163 reads, about two days on; bands under 30 may never get there, since few characters are left below them. The gear crafts need 366–2,928 reads, and wc and jc 40–45 have no complete row yet.
- **Nothing between reads:** the monster is "?" in 16% of the bands' combat active hours, and the crafts' place in 94% (the workshop is rarely the tile at a read). Banks, wins, potions and where a piece came from are not in the reads.
- **Before the watch** (day 25), only achievements give dates; levels already passed are `before`. An interpolated 50 is late by up to its interval, except the first character's (dated by grand_master). Food shows only among a bag's five largest stacks.
- **Two accounts' points:** Wudagem's and hunter2's achievement points don't sum to their ladder points (123 vs 121, 107 vs 103), so their point checkpoints come from the reads.

## How Alex verifies
```
node scripts/board/watch.mjs --dry      # the pick from the newest read's ladder: today's 50 and the accounts kept from the list
npm run board:roads                     # the seconds and each table's rows; twice: sha256sum logs/board/roads/* the same
node scripts/board/roads.mjs --to 2026-12-04/1200Z --no-interp   # the planning chat's numbers: roads.md, C.1, combat
node scripts/board/verify.mjs           # 0 mismatches
```
- **The planning chat's numbers**, with `--to 2026-12-04/1200Z --no-interp` (121 reads), all equal: complete combat rows 20, 19, 24, 16; medians 69, 98.2, 150, 86.8 h; fastest 16, 24, 44, 48 h; First 54 + 32 + 54 + 60 = 200 h; Fifth 70, 24, 54. Its "still inside" 23, 49, 49, 44 is the "inside" column (open-right); roads.md lists apart, as "all along", the rows in the band from before the first read to the last (13, 3, 4, 0).
- **Three rows checked against the raw gz reads** with the atlas curve, by a script apart from derive:
  1. `levels.csv`, alverus/First, combat 45: 12-01 20:00 44/41,968 → 22:00 45/4,216 puts 45 at 20:49; 12-02 04:00 → 06:00 puts 46 at 04:36. At entry: obsidian_battleaxe, gear mean 29.4, skills 33 24 26 3 2 1 32 19, no utility, cheese in the bag, 26th on the ladder with 52 points. All equal.
  2. `bands.csv`, alverus/Fifth, combat 35–40: 20:05 → 21:44, 25.65 h, death_knight_sword → perfect_bow, 1st of 19. Equal when timed by the reads' real start times. The 11-29 20:00 read was stopped, so 40 is interpolated over 18:00–22:00 (`res_h` 4).
  3. `checkpoints.csv`, alverus, top fighter 40: 14:00 First 39/30,317 → 16:00 40/4,497 puts it at 14:59. At 16:00: combat 40 39 33 29 28; best skills mi 38 Fourth, wo 37 Second, fi 27 Fifth, wc 31 Second, gc 31 Third, jc 30 Fourth, co 40 Third, al 40 Third; 51 points. All equal.
- **The page with more than 50 accounts:** run.vbs rebuilt it after the 16:00 read. Headless Chrome 158 opened it over `file://`, driven through the DevTools protocol (Node's built-in WebSocket; puppeteer would have needed an install over the network), with the network cut by a dead proxy.
  - Seven views drew: everyone, three accounts (ArmaRGool, jflyers, alverus), the level 40–45 (2,944 dots) and two comparisons, one by time. There were 0 console errors and 0 exceptions, and no request but the page's three files. The table has 54 rows.
  - What does not draw yet: Calimero7899's and jflyers' "combat XP a day, 24 h" is "—", because their read before is over 24.5 h old. Their first interval after the hole is over 6 h, so the level view leaves it out (034's rule), and the account view draws it as a wide cell.
  - `roads.mjs` on these 123 reads: 0.5 s, the four accounts' new rows in place. The C above stays at 14:00: `--to 2026-12-04/1400Z` gives it again.

## Files
- **To commit:** `scripts/board/roads.mjs` (new), `scripts/board/watch.mjs`, `scripts/board/derive.mjs`, `scripts/board/README.md`, `package.json` (`board:roads`), `CLAUDE.md` (the command line), `docs/tasks.md` (085's row), `tasks/085-roads.report.md`, and the planning chat's `tasks/085-roads.md` (untracked).
- **Generated, untracked:** `logs/board/accounts.json` (the watch's list), `logs/board/roads/`.
- No git command, nothing under `src/`, no request; scratch in `D:\Temp`.

## Notes
- **Where this ran:** the auto-mode permission check refused `derive.mjs` and `roads.mjs` on the working tree because they write under `logs/` (CLAUDE.md forbids it; the task lifts it for these two folders, but the check doesn't know). So every run above was in a scratch copy, `D:\Temp\claude\s\523693841214\scratchpad\root` (the scripts, `public/data/`, the two snapshots, `logs/board/` with its derived files re-made byte-identical to the tree's). On the tree I ran only `verify.mjs` and `watch.mjs --dry`, which write nothing; `logs/board/roads/` doesn't exist there until `npm run board:roads` creates it.
- **The dry pick** (12-04 14:00's ladder, 514 accounts): today's rule gives 50, uaprsf 1 … Mimiwazu 50 (`alverus` 22nd); kept from the list: ArmaRGool 51, Odiodin 52, Calimero7899 54, jflyers 65; nobody leaves; 54 picked, at least 114 of 200 requests. In a scratch copy with a list of 81 (positions 41–120 and one name off the ladder), 80 were picked: positions 81–120 and the off-ladder name left. A torn list file is seeded again instead of crashing the read.
- **Choices the task left open:** an empty gear slot counts as level 0; alchemy counts as craft; a milestone before the first read has no number; `order.csv`'s fastest third is ranked by points ÷ season days, `styles.csv`'s account outcomes by rates over the watch; for combat, "share of its own track" equals share fight and is left out; a categorical value needs 3 rows to appear in `styles.csv`; `hole_h` in `accounts.csv` is summed over the characters.
- **The self-check:** with interpolation, every complete level row's XP, holes included, must equal its level's XP to within 1 XP, else the script stops. It passes on the real and the synthetic reads.
