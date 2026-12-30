# S10-18 — The plan file: how season 10 tells the engine what to do. A design, no code

**A task of the season line (`docs/season10/README.md`). Alex, 12-27: for season 10 the way the stage files and the
limits work may be done differently. S10-16 and S10-16b showed why: almost any stage file makes the opening worse
than no file. This task designs the file season 10 is steered by, against the code as it is. It writes a document and
two examples. No `src/` change is committed. No request.**

What the chat knows (12-30):
- **The runs** (`docs/season10/opening/`, the two reports):
  - a file written by rule from the board walls the fighters at 18 on day 2.8;
  - the same file with no `pieces` walls them at 18 again: the gear crafter follows the stage's fishing and the
    kitchen, and gearcrafting stays at 4;
  - one line moved flips a road to the wall at 18: an achievement moved a stage later, `crafts` left out;
  - the best file found reaches 30 on day 8.0, then stops at 30: stage 1 lists nine pieces made of drops nobody
    holds, so no fight is admitted and 1,000 hours go to fallback mining;
  - with no file the 1st is at 30 on day 8.5 and stops at 36 (`train.ts trainScore`).
- **Season 9's own ledger** (S10-01, `docs/season10/own/rules.md`): rules that outlived their condition cost 571 of
  3,135 hero-hours.
- **Today's file**: stage 5 holds 19 fields; the top holds `sell`, `cut`, `taskKeep`, `drop`, `bank`, `priorities`,
  `potions` and `noCookAhead`. Gold is capped in several places: `buy.max`, `bids.max`, `merchant`, `worthFloor`, the
  day's gold.
- **The simpler plan's parts exist**: the watch, and the book of the day with its `next-stage.json`. Decided 12-27: a
  scheduled session applies the page's stage through a script that refuses what breaks its rules.
- **Alex's bar is simple.** Plan A (a book and a milestone scheduler in a new core) was dropped on 12-22 as too heavy.
  `decide()` stays. A new core is not on the table.

**The chat's proposal, to test against the code, not to take on faith:**
1. **A line prefers; it does not forbid.** `pieces` and `train` say what to prefer. Where the preferred set does not
   win, the engine chooses as it does with no file.
2. **The engine's own road is the floor.** A line that leaves a fighter with no XP source, or asks a piece nobody can
   make, is set aside for that decision and named on the card and in the journal, with its hours.
3. **Every line carries its end and its source**: `until` (a level, an achievement, a count held) and `from` (the
   book's row, or the chat with its date). An ended line is not read. No dates.
4. **Two layers**: the book's, generated from the leaders, and the hand's, a few lines. The hand's wins and says why.
5. **Gold and the bank as one budget**: a reserve and an order of spending, in place of a cap a code.
6. **A file is played before it is live**: the outlook plays it from the current World beside the file in force. A
   file that is slower at the next milestone is refused, with the days.

Read first:
- `docs/arch/planner/stage.md`, `needs.md`, `training.md`, `money.md`, `gold.md`, `bank.md`, `bids.md`;
- `src/plan/planner/stage.ts` and every reader of a stage's field;
- `tasks/S10-16-the-opening-with-its-stages.report.md`, `tasks/S10-16b-the-opening-file-without-its-pieces.report.md`
  and `docs/season10/opening/day0.md`;
- `docs/season10/own/rules.md` (the rules that turned) and `tasks/S10-01-season-read-back.report.md`;
- `scripts/board/README.md` (the book of the day) and `watch/README.md` (how the bank watch changes `stage.json`).

## Where this starts
- The top of `origin/rework`: name it.
- **In the `season` copy** (the `task` skill). Scratch is under `D:\Temp`. A patched engine lives only there.

## The work
A. **The inventory.** Every field of today's file, a stage's and the top's, one row each:
   - where the engine reads it (the file and the function), and whether it narrows, allows or orders;
   - what it cost or saved in season 9, where the ledger or a report says (`own/rules.json`);
   - its fate in season 10: as it is, a preference, with an `until`, into the budget, or gone.

B. **The six points, each against the code.**
   - Does it hold? What would change (the files, the functions, a count of lines), and which checks would move?
   - One of S10-16b's runs it would have cured (v3, v4, v7, the kept file at stage 1), shown on that run's steps.
   - Where a point is cheap to try, try it: a patched copy in scratch, the run again, the days beside. Not committed.
   - A point that does not hold is dropped or replaced, and the document says so.

C. **The file's shape.** Two examples in the new shape, each at most 60 lines, each beside the same content in
   today's shape: the opening to 30, and the road to 35 (season 9's stage 1).
   - `until` has at most three kinds. There are no expressions and no dates.
   - Season 9's file keeps working to the reset: the new reading stands behind a version in the file.

D. **The limits.** How gold and the bank are held today, field by field; the budget's shape; and what it does with
   what the runs showed: 58,000 gold unspent on day 7, 50 slots against 44, 66 and 95 codes on days 3, 7 and 14.

E. **The phases.** At most four tasks, each a day or less, in order. For each: what it changes, its proof, and what
   of it the sandbox can show from 01-04.

F. **What is not built.** Name the temptations and leave them out: a new core, a scheduler, a rules language. Say
   what becomes of `src/plan/s10/`.

## The document
`docs/season10/plan-file.md`, at most 400 lines:
- its first 40 lines stand alone: what changes, why, and in what order;
- then A's table, B's six points, C's shape, D, E and F.

The examples: `docs/season10/plan/opening.json` and `docs/season10/plan/to-35.json`.

## Rules
- **Files this task may change:** `docs/season10/plan-file.md`, `docs/season10/plan/**` (new), `docs/tasks.md` and
  its report.
- **Not touched:** `src/`, `stage.json`, `scripts/`, and every other file under `docs/season10/`. The service is not
  started, stopped or restarted. No new dependency.
- **Requests to the game:** none.
- **Restart needed:** no.

## The proof
1. **A's table is whole**: every key `stage.ts parseStages` reads is a row, and every row names a reader that exists.
2. **Each run of B** names its command, its sha256 and its days.
3. **The gate:** `npm run check -- check-docs` and the typecheck.
4. **One commit**, staged by path in the copy: `S10-18: the plan file's design`. It reaches the live folder by
   `npm run land`. The preparation chat's open files go first, as `Rework notes`.

## Report
Write `tasks/S10-18-the-plan-file.report.md`, at most 35 lines:
- the six points: held, changed or dropped, a line each;
- the fields' fates, counted;
- the runs tried, with their days;
- the phases, a line each;
- what the design leaves open for the chat;
- the `Run:` line.

Add its row to `docs/tasks.md` as `| S10-18 | … |`.
