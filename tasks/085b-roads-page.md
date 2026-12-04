# 085b — The roads, seen: a fifth view on the board's page, and the tables kept fresh

Read first: `tasks/085-roads.report.md` (the tables, what they cannot say), `scripts/board/roads.mjs` (its header: every
definition), `tasks/034-board-viewer.report.md` and `scripts/board/view/` (the page as it is), `scripts/board/README.md`.

**Alex (12-04):** the tables first, then a page to look at them: a map of how the characters developed, whose levelling
and which style worked best — and at the season's end, what this fleet did right and what it can do better.

## Where this runs
A **second Claude Code session**, beside the main one: **no git command that writes** (list your files in the report),
nothing under `src/`, no `npm run check`, no build of the client, the live service untouched, no request to the game
or to any network. 085's session could not run a script that writes under `logs/` on the working tree (the permission
check); if it is so again, work in a scratch copy under `D:\Temp` as 085 did and say so — A is what makes the tree's
copy.

## What the planning chat saw in the tables (123 reads to 12-04 16:00; `logs/board/roads/` holds that run)
- The fighters are the board's fastest: the top three's combat XP a day is 1st of 50 accounts; First and Fifth are 1st
  to 3rd of 20 and 26 at 35–40 and 40–45.
- The fleet is narrow. At "top fighter 50" (10 accounts): the third character 36 against the board's median 44.5, the
  fifth 32 against 39.5, points 56 against 71.5, the fighters' `gear_gap` 19.5 against 15.6.
- 30 of 54 accounts are even fleets of five; in the fastest third by points a day, 10 of 18. 34 of 54 keep the three
  gear crafts on one character (14 of 18 in the fastest third); this fleet has one each.
- Tasks a day: 4.5, 39th of 50 (the median 12.4). Share of hours gathering: 39th of 50.
- In nearly every band the feature that differs most is the share of hours spent on the track itself. That is the
  definition of fast, not a finding: the page keeps the time shares apart from the other features.

## A. The tables and the page rebuild themselves
`scripts/board/run.vbs` runs derive and the page's build after each read. Add `roads.mjs` between them, so that
`logs/board/roads/` and the page are made every two hours with nobody running anything. A failure of `roads.mjs`
must not stop the page's build, and nothing of this may change the read or its exit code (034's rule). `npm run
board:view` does the same three steps. `build.mjs` puts the roads' rows beside the page as a script
(`logs/board/view/roads.js`), loaded when the view is first opened. Say the bytes now and on 085's synthetic season.

## B. The view "Roads" — in `scripts/board/view/`, the fifth view of the same page
The page's rules stay: a double click, `file://`, Chrome, no network, no dependency, plain SVG or canvas, dark and
light, `alverus` orange everywhere, the state in the URL's `#…`, a click on a character or an account opens 034's
account view at that time. Every number shown comes from 085's tables (no second computation in the page). An open
row never looks like a finished one: hollow, and labelled with its hours so far. A comparison marked `thin` is drawn
grey and says how many rows it has.

In this order of importance; the first three are the task, the rest when they are done:
1. **The race.** Pick a track (combat first) and a level to start from (30): a line a character, x the hours since it
   reached that level, y its level, to 50. Ours bold, the fastest third tinted, an open road ending in a hollow dot.
   The other x: the season's day. On hover the character, the account, the level's hours, where it stood and its
   weapon (`levels.csv`). A filter by the account's shape (even, fighters and workers).
2. **The fleets' map.** A row an account, x the season's day from day 1: its checkpoints and milestones as marks —
   the top, third and fifth fighter at 35, 40, 45, 50; the best of each skill at 30, 35, 40, 45, 50, a colour a skill;
   the points at 30, 40 … 80 as ticks. What happened before the watch and is dated by an achievement sits at its
   day, drawn lighter; a `before` without a date is a stub at the left edge. The rows sorted by points, by the day of
   the top fighter's 50, or by points a day; ours pinned. On hover the fleet's state at that checkpoint
   (`checkpoints.csv`). Beside it `order.csv`: each milestone's median place in the order, all and the fastest third.
3. **A band.** Pick a track and a band: every character's hours as a dot on one axis (complete filled, still inside
   hollow), ours marked, the thirds' edges drawn. Under it, from `styles.csv`: the time shares as one stacked bar a
   third, then the other features, fast against slow, the widest gaps first, with their counts. Then the ten fastest
   rows: the weapon in and out, the places in order with their hours (`bands.csv`).
4. **A checkpoint.** Pick one: a sortable table of the accounts that have it — the day, the five combat levels as
   coloured cells, the best skills with their holders, the points, `gear_gap` — with the median and the best quarter
   as the first rows and ours pinned.
5. **The styles.** `accounts.csv` as a sortable table (shape, fighters, who holds the crafts, the rates a day, the
   shares of hours), the whole watch or a week; and a scatter of any two of its columns, a dot an account.
6. **Ours.** `ours.csv` as `roads.md` prints it: a row a band with its place coloured by third, and the fleet at each
   checkpoint beside the board's median and best quarter.

Keep it plain, as 034: readable at a glance, nothing decorative. If a view needs a field the tables lack, add it to
`roads.mjs` (its self-check and "two runs, the same bytes" must still hold) and name it in the report.

## Proof
- The built page opened headless from `file://` with the network cut, light and dark: no console error, no request but
  the page's own files; each view drawn from the real data; say how it was checked.
- Three numbers of the view checked against the CSVs, and one of them against a raw read; name them.
- A: the three steps run in a scratch copy, a `roads.mjs` made to fail there still leaves the page built; if an even
  UTC hour passes, the tree's `logs/board/roads/` and `logs/board/view/roads.js` carry the new read's time — else
  "not observed". Do not run a read by hand; edit `run.vbs` more than ten minutes away from an even UTC hour.
- `verify.mjs`: 0 mismatches.

## Rules
- Written: `scripts/board/` (`view/`, `run.vbs`, `roads.mjs` only for a missing field, `README.md`), `package.json`
  (the one script line), `CLAUDE.md` only if a command's line changes, this task's report and its row in
  `docs/tasks.md` (re-read the file just before you write the row). Generated: `logs/board/roads/`,
  `logs/board/derived/`, `logs/board/view/` — for these the rule "nothing you run writes under `logs/`" is lifted.
  The raw reads are never changed. Scratch in `D:\Temp`.
- Do not edit `docs/state.md`, `docs/season-plan.md`, `stage.json`.

## Report
`tasks/085b-roads-page.report.md`, **at most about 50 lines**: Summary (what to double-click, the sizes, whether A was
observed; **no restart of the service**) · at most ten things the view shows that the tables' summary does not say,
each with the view and the filter where Alex can see it, no advice · How Alex verifies · Files (every file the main
session has to commit) · Notes.
