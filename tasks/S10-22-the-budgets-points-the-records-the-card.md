# S10-22 — The budget's seven points; the plan file's records and its card

**A task of the season line (`docs/season10/README.md`). First a bounded study with its repair: S10-21 found that
the opening's file ends with 48 points with the chat's budget against 55 with none. Then phase 4 of S10-18's design
(`docs/season10/plan-file.md`, E's row 4): what a v2 file does is recorded and shown. An engine and a UI change. A
file with no `v` is read, recorded and shown as today. No request.**

What the chat knows (12-31, from S10-21's report):
- **The gate chose the kept file as v2**: 48 points and both fighters at 39 on day 28, against no file's 44 and 36.
- **The same file with no budget was S10-20's probe** (`573a89db`, a scratch copy with the ratio 1 always): 41 and 55
  points. The two roads part on day 5 (16 points for 13) and never meet again. S10-21 put the 7 points on the budget
  without playing the file with no budget in the real code, so the ratio's line is not ruled out.
- **The budget should cost nothing in the model**: `reserve`, `day`, `piece` and `worth` are the engine's own numbers,
  the model has no bank slots for `free`, and of the order only `runes` and `fares` have a reader there. S10-20's
  proof 7 found the opening's stages with a budget byte for byte as with none.
- **Left by the phases for this task**: the card shows a v2 stage at place 0 and "fighters to 0" (S10-19); the
  status's and the Roadmap's day line show `config.goldDay`, and a re-read's `stage` records hold no budget (S10-20);
  the chosen file's stages carry no `from` (S10-21).
- **Who reads what**: the chat reads `logs/status.json`, the journal and the digest; Alex looks at the page. On the
  sandbox from 01-04 these are the only eyes on the opening.
- **Decided by the chat, 12-31:**
  - A's repair is by rule, below, with no question to the chat.
  - The order of value is A, B, C. If C would take the run past four hours, land A and B, and the report's first
    line says C is left.
  - `docs/arch/planner/stage.md` is at its size: the second reading gets a file of its own.

Read first:
- `tasks/S10-21-the-gate.report.md` (C's table, the chosen file's five lines) and `tasks/S10-20-the-budget.report.md`;
- `docs/season10/opening/stage.json` and `stage.md`; `docs/arch/planner/budget.md`;
- `docs/arch/planner/stage.md`: "The second reading" and "The Stage card"; `docs/journal.md`: `stage` and `held`;
  `docs/digest.md`; `docs/arch/ui.md`;
- `src/state/stage.ts` (`stageTick`, `StageView`), the Roadmap's Stage card, `src/lib/goldday.ts goldLine`;
- `.claude/skills/verify/SKILL.md`.

## Where this starts
- The top of `origin/rework`: name it.
- **In the `season` copy** (the `task` skill). Scratch is under `D:\Temp`.
- **The fleet's tasks change the same files.** Merge `rework` in before the gate, and say which lines you joined.

## The work
A. **The budget's seven points** (at most two 28-day roads and ten 7-day ones before the repair; no other hunt).
   1. The opening's file with its `budget` taken out, day 0, 28 days, `defaults`. `573a89db` (41, 55): the budget is
      the cause, go on. Another road: the ratio's line is; say the first step where it parts from `573a89db` and why,
      change nothing, and go to B.
   2. Seven days each, one key of the budget left out at a time, then one channel of the order at a time, until day
      5's line holds the 16 points. Name the key, the reader, and the first step that differs: who, what, its why.
   3. **A reader misreads the budget** (it closes, keeps or caps what the design's D and `budget.md` do not say):
      repair the reader, with its case in `check-budget`. The file keeps its budget, and its road is the no-budget
      road or better.
   4. **The key does what it is written to do**: the opening's budget leaves that key out (the engine's own) when
      the gate accepts the file without it against the file with it and the points are more. `stage.md` says so.
   5. The opening's stages get a `from` each, a phrase of `stage.md`'s source.

B. **The records and the status**, for a v2 file. One pure function under `src/plan/planner/` gives the plan's view
   of a World, and the changes between two views; the service writes them, and a day-0 run prints them.
   - **The view** (the status's `stage` and the card's object):
     - the stage in force: its name, its place among the stages, its `from`, its `until` with how far it is
       ("every fighter at 20: First 17, Fifth 16"); past the last stage, "no stage: the engine's own road";
     - each line in force: its `from`, its `until` with how far, and what it lays over the stage (a key it wins,
       with both values; a list it adds to; its `skip`);
     - what is set aside: a slot of `pieces` with nothing listed in reach, a craft of `train` with nothing to be
       made, each since when;
     - the budget in force: each key and whether a line gave it; the day's sum against `day`; the free slots
       against `free`; the order with each channel's due gold, and what waits behind what.
   - **The journal's `stage` records**: the stage in force changes (`until` in place of `fighters`); a line ends
     (its `from`, its `until`); a slot or a craft is set aside, and is narrowed again (with the hours it stood); a
     re-read changes the budget or a line (`stage.ts stageChanges`). The run's first tick is the base, as today.
   - **The day's line** (`goldday.ts goldLine`, the status's `gold.day`): against the budget's `day` where one
     stands, the raid's and the merchants' parts inside the sum.
   - **The digest**: the stage in force and its changes, the lines that ended, the hours each slot and craft stood
     set aside that day (⚑ at 24 h), the day's gold against `day`.

C. **The card** (the Roadmap's Stage card), for a v2 file: B's view as it is. The stage with its `until` and
   `from`; the lines, in force and ended today; the rows set aside ("pieces · legs: nothing listed in reach, the
   engine's own, 6 h"); the budget's block. Plain rows, no control. A v1 file's card is as today.

D. **The reference.** A new `docs/arch/planner/stage-v2.md`: stage.md's "The second reading" moved there, with the
   view, the records and the card; `docs/arch/README.md` lists it and `stage.md` points to it. `docs/journal.md`,
   `docs/digest.md`, `docs/arch/ui.md` and `budget.md`'s "Shown" follow. `docs/season10/opening/stage.md` gets A's
   result.

## Rules
- **Files this task may change:** for A, the reader that misreads and `scripts/check-budget.mts`,
  `docs/season10/opening/**`; for B and C, `src/plan/planner/` (the view's file, `stage.ts`), `src/state/stage.ts`,
  `src/state/planner.ts`, `src/lib/goldday.ts`, `src/state/synced.ts` if the view needs it, the journal's and the
  digest's writers, `scripts/season/day0.mts` (to print the changes), the Stage card's component and its styles, the
  checks and scenarios of this change; D's files; `docs/tasks.md` and its report. Any other file B reaches: name it.
- **Not touched:** `stage.json`, `scripts/season/plan.mts`'s terms, `scripts/sandbox/**`, `scripts/board/**`,
  `src/plan/s10/`, `CLAUDE.md`. The live service is not started, stopped or restarted; no build into `dist/`.
- **A UI change**: a build into a temp directory, and the `verify` skill for the page (a spare port, throwaway
  storage, the zero-call mock).
- **Requests to the game:** none.
- **Restart needed:** no. The live file has no `v`: its decisions, its records and its card are as before (proof 1).

## The proof
1. **The first reading has not moved.** The whole gate is green. The newest snapshot's road on the live
   `stage.json`, 3 days: the same sha256 before and after. On that snapshot the status's `stage` object and the
   day's line are the same before and after, value for value.
2. **A's table**: each run with what was left out, the 1st's days to 20 and 30 or day 5's points, its sha256; the
   key, the reader, the step. After the repair or the change: the opening's file through the gate against no file
   and against S10-21's chosen road (`3e43648a`), 28 days: the days, the levels, the points, the verdicts.
3. **The view**, in a check on made-up Worlds: each kind of `until` with how far; past the last stage; a line that
   wins a key and one that adds to a list; a `skip`; a slot and a craft set aside, and narrowed again; the budget
   with a line's key over the top's; the order's due gold with a purchase waiting.
4. **The changes on a road**: the opening's file from day 0, 28 days: the stage's ends on the days the gate printed
   for the fighters' 10, 20, 25, 30 and 35, and each slot and craft set aside with its hours. The file with
   `plan/opening.json`'s two lines, 7 days: each line's end on its day.
5. **The records in the service** (`verify`): the opening's file on the zero-call service; a re-read that changes
   the budget and adds a line writes its `stage` records; the digest of that day's journal holds the lines of B.
6. **The card** (`verify`): its text for the opening's file, copied into the report in ten lines at most; a v1
   file's card the same text before and after; the build into a temp directory.
7. **The gate again after the merge of `rework`**, the fresh-context review of the change, one commit staged by
   path (`S10-22: the budget's points, the plan file's records and card`), and `npm run land`.

## Report
Write `tasks/S10-22-the-budgets-points-the-records-the-card.report.md`, at most 45 lines:
- the first line: whether C is in it;
- A: the cause in three lines, the table, and the opening's file as it now stands (its days, levels and points);
- what was built, and the lines changed in each file;
- proofs 1 and 3 to 6, a line each; the card's text;
- what the chat will read on 01-04: the status's keys, the records' kinds, the digest's lines, each by name;
- the restart's line, and the `Run:` line.

Add its row to `docs/tasks.md` as `| S10-22 | … |`.
