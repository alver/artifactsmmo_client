# 085b — The roads, seen: report

## Summary
- **Double-click `logs/board/view/index.html`, then "Roads"** (the fifth tab; Chrome, `file://`, no network). It has six parts: the race, the fleets' map, a band, a checkpoint, the styles and ours. The state is in the URL's `#…`, and a click on a character or an account opens 034's account view at that time. Every number shown is a table's, and the page only places, filters and sorts rows.
- **Sizes:** `logs/board/view/roads.js` is 2,894,390 bytes on the 123 reads to 12-04 16:00. It is 8,207,327 bytes on 085's synthetic season (1,100 reads, 80 accounts), where each view draws in at most 68 ms once loaded. It loads only when Roads is first opened.
- **A:** `run.vbs` now runs `derive && (roads & build)` after each read, without waiting, and `npm run board:view` runs the same three steps. It was edited at 16:30 UTC. **Observed on the tree:** the 18:00 read ended at 18:02:28Z. At 18:02 UTC, `logs/board/roads/` (all 10 files) and `logs/board/view/roads.js` (2,913,793 bytes) were rewritten with `"newest":"2026-12-04/1800Z"` and 124 reads, and the page's `app.js` and `index.html` are byte-identical to `scripts/board/view/`.
- **No restart of the service:** nothing of `src/` changed.
- **Fields added to `roads.mjs`:** `bands.csv` `third`; `accounts.csv` `points_day`, and on the watch row `third_points`, `third_cb3`, `third_skill`. `ours.csv` now writes every checkpoint an account has, with ours empty where not reached, so `roads.md`'s C.3 table gains those rows. The self-check passes, and two runs give the same bytes on the real and the synthetic reads. The other six CSVs are byte-identical to before; bands and accounts are identical apart from the new columns.

## What the view shows that the tables' summary does not say
1. **Race, combat from 30, hours:** 44 characters crossed combat 30 inside the reads. Only ours went past 41: First reached 50 (about 200 h), Fifth is at 49. The next are ShadyBliss/Shady3 and Eloimaya/Elyon at 41. From 40, only two went 40 → 50 inside the reads: First in 115 h and Wudagem/Wuda in 131 h (race, from level 40).
2. **Race, combat from 40, x the season's day:** 26 characters reached 50 inside the reads. First is the 23rd (12-04 10:00); 20 of the 26 are in even fleets (filter "even fleets").
3. **Styles, watch, scatter top 3's combat XP a day × points a day:** ours is 51,740 a day, and the next is brinko's 35,935. Our points a day are 2.53, 8th of 54 (the median is 1.52).
4. **Styles, watch, sort by jc / gc / wc:** our gear crafts' XP a day is 3rd (29,970), 7th (24,197) and 11th (21,309) of 54. Mining is 33rd, and our share of hours crafting (0.155) is 8th.
5. **Styles, week 4 against week 5:** our top three's combat XP a day rose from 20,564 to 75,336, event kills from 2.7 to 71.1 a day and tasks from 2 to 6.1. The share of hours with no XP fell from 0.228 to 0.089. Points a day stayed at 2.54 and 2.52.
6. **Map, the order under it:** ours reached mining 35 and alchemy 35 earlier in its order than the board (#24 and #26, against medians of 30.5 and 30). The combat milestones came later: combat 35 #1 at #39 (median 33), 45 #1 at #52 (43), 50 #1 at #63 (48.5). Fishing 35 is #60, on day 34, against the board's median day 27.5.
7. **Ours:** 14 of our open rows are already past their band's slow edge (shown as "slow so far"). Among them: Fifth mining 35–40 (274 h), Fourth woodcutting 25–30 (264 h), Fifth fishing 25–30 (261 h) and Third combat 30–35 (110 h). Our rows with a third: 14 fast, 8 middle, 21 slow.
8. **A band, combat 40–45 and 45–50:** 14 of the 48 still inside 40–45 are past the slow edge (180.8 h), and 16 of the 44 inside 45–50 (136 h).

## How Alex verifies
```
npm run board:view                 # derive, roads (its rows and seconds), the page; "board:roads failed" if roads.mjs fails, and the page is still built
start logs\board\view\index.html   # then Roads
node scripts/board/verify.mjs      # 0 mismatches (123 reads, 30,485 character-reads)
```
- **Headless check:** Chrome 158 over the DevTools protocol, the network cut (a dead proxy and offline emulation), light and dark, 13 views each (the six parts with filters, and 034's four). There were 0 console errors and 0 exceptions, and no request but `index.html`, `data.js`, `app.js` and `roads.js`. I checked the screenshots of every part.
- **Three numbers, read from the page's DOM:**
  1. The race's tip for alverus/First, combat 45: 7.79 h, 12-01 20:49Z → 12-02 04:36Z, goblin_wolfrider 6.8, obsidian_battleaxe 30. This equals `levels.csv`.
  2. A band, combat 35–40, #1: alverus/Fifth, 25.65 h, death_knight_sword → perfect_bow, owlbear 2.9; cultist_acolyte 20.4. This equals `bands.csv`.
  3. A checkpoint, top fighter 40, ours: day 30, 14:59Z, combat 40 39 33 29 28, mining 38 Fourth, 51 points. This equals `checkpoints.csv`, and the raw read `2026-11-29/1600Z/acc-alverus-characters.json.gz` gives levels 40 39 33 29 28 and Fourth's mining 38.
- **A, tested in a scratch copy** with a stand-in `watch.mjs` (no read). `run.vbs` made `logs/board/roads/` and `view/roads.js`. With `roads.mjs` made to throw, the page was still built (no `roads.js`, and the view says so), and the stand-in's exit code 2 came back from wscript. `npm run board:view` behaved the same in both cases.

## Files
- **To commit:** `scripts/board/run.vbs`, `scripts/board/roads.mjs`, `scripts/board/view/app.js`, `scripts/board/view/index.html`, `scripts/board/view/build.mjs`, `scripts/board/README.md`, `package.json` (`board:view`), `CLAUDE.md` (the `board:view` line), `docs/tasks.md` (085b's row), this report, and the planning chat's `tasks/085b-roads-page.md` (untracked).
- **Generated, untracked:** `logs/board/roads/` and `logs/board/view/{index.html,app.js,data.js,roads.js}`, made on the tree by the scheduled run.
- No git command, no request, nothing under `src/`.

## Notes
- **Where this ran:** in a scratch copy, `D:\Temp\claude\s\849411254903\scratchpad\root` (the scripts, `public/data/`, the raw reads and snapshots, the derived files). On the tree I ran only `verify.mjs`, which writes nothing. One trap: a copy without the raw read folders loses its derived files when `derive.mjs` runs, because derive drops a read whose folder is gone. This happened in scratch only, before the raw folders were copied.
- **Choices:**
  - The race's blue is the account's third by top three's combat XP a day for combat, and by skill XP a day for a skill.
  - The race's y is whole levels, because the tables hold no fractions.
  - In hours mode the race leaves out a character already past the start level at its first read (it is counted, and drawn in day mode).
  - The map's days before the watch take at most 20% of the width. The map shows combat and points by default (every skill or one skill by its filter).
  - The order table hides the achievements by default.
  - `npm run board:view` exits 0 when only `roads.mjs` failed.
