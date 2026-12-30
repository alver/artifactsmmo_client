# S10-19 — The plan file's second reading: a line prefers, ends itself, and the hand's lines lie over the stages

**A task of the season line (`docs/season10/README.md`). Phase 1 of S10-18's design (`docs/season10/plan-file.md`,
part E, row 1). `stage.json` gets a second reading behind `"v": 2`. Season 9's file has no `v` and is read as today,
move for move, until the reset. An engine change. No request.**

What the chat knows (12-30, from the design and its trials):
- **Five fields forbid today**: `gear.ts candidatesOf` skips a wearable off `pieces`; `train.ts trainPick` skips a
  recipe off `train`; `targets.ts` makes only a listed achievement an objective; `stage.ts stageCraft` gives 0 to a
  craft `crafts` does not name, and `decide.ts ranked` cuts a level above its number; `pick.ts noHunt` is
  `gathering.fishing`'s hold.
- **The trials, on a patched copy in scratch** (17 lines, `defaults`, 28 days from day 0):
  - the wall at 18 is the `achievements` list, and the stop at 30 is the `pieces` list;
  - with both read as preferences, S10-16's file ends with 46 points against no file's 44;
  - no stage to 30 and then season 9's stages 1 to 4 (po30n): the 1st at 35 on day 13.1 and at 39 on day 28, against
    a stop at 36.
- **The design's shape** (part C): `v`, `lines` (the hand's), `stages` (the book's), `until` of three kinds, `from`,
  `skip`. Past the last stage there is none.
- **Decided by the chat, 12-30** (the design's open points):
  - `skip` removes a code from the stage's `pieces` and `train` too, not only an achievement;
  - the opening is played with no stage to 30, then season 9's stages 1 to 4 in the new reading, with no
    `achievements` lists.

Read first:
- `docs/season10/plan-file.md`: its first 40 lines, then B 1 to 4, C and E;
- `docs/season10/plan/opening.json` and `to-35.json`, beside their `*.today.json`;
- `tasks/S10-18-the-plan-file.report.md`, and the patched copy `D:\Temp\s10-18\eng` if it is still there;
- `docs/arch/planner/stage.md`, `needs.md` and `training.md`;
- `src/plan/planner/stage.ts` and each reader of a stage's field.

## Where this starts
- The top of `origin/rework`: name it.
- **In the `season` copy** (the `task` skill). Scratch is under `D:\Temp`.
- **The fleet's tasks change the same files.** Merge `rework` in before the gate. Where a merge conflicts in a reader,
  keep the first reading as it lands from `rework`, and say which lines you joined.

## The work
A. **`stage.ts` reads a second version** (the design's C; about 90 lines).
   - `v: 2`, `stages` with `until` and `from`, `lines` with `until` and `from`, `skip`.
   - The stage in force is the first whose `until` has not come. Past the last there is none.
   - The lines in force lie over the stage in force: a map key or a number wins, a list adds, and between two lines
     the earlier wins.
   - `until` has three kinds: a level (every fighter, or a skill's highest, or a hero's combat), an achievement done,
     a count held (banked, in bags and worn together). Each is read on the World, so a road ends a line on the same
     step as the service.
   - A stage or a line with no `until` is named and left out, as `parseStages` names what it leaves out today.
   - A file with no `v` is read as today. `budget` is phase 2's: in a v2 file it is named and left out for now.

B. **The five preferences**, for a v2 file only (about 40 lines in five files).
   - `pieces`: a slot is narrowed only while a listed piece of that slot can be had. Else the slot is the engine's.
   - `train`: a craft is narrowed only while a listed recipe can be made. Else the craft is the engine's.
   - `achievements`: every open achievement stays an objective; the listed ones are preferred.
   - `crafts`: a floor, with no cap and no 0 for a craft it does not name.
   - `gathering.fishing` holds the cook off no hunt.

C. **`skip`**, the hand's only: an achievement on it is no objective, gives no bonus and asks no need; a wearable or
   a recipe on it leaves the stage's `pieces` and `train` while the line stands.

D. **The file for the opening**: `docs/season10/opening/stage.json` becomes the v2 file the chat decided: no stage
   until every fighter is at 30, then `stage.json`'s stages 1 to 4 as they stand today, with `until` for `fighters`
   and no `achievements` lists. `stage.md` gives each field's source. S10-16b's file stays in git.

E. **The reference follows**: `docs/arch/planner/stage.md` (the two readings, what each field does in each), and
   `.claude/rules/planner.md` if a must or a never of this change belongs there.

## Rules
- **Files this task may change:** `src/plan/planner/stage.ts` and the readers the design names (`gear.ts`, `train.ts`,
  `targets.ts`, `decide.ts`, `pick.ts`, and any other reader A's change reaches: name it), `src/state/stage.ts` if the
  parse's report needs it, the checks and scenarios of this change, `docs/season10/opening/**`,
  `docs/arch/planner/stage.md`, `.claude/rules/planner.md`, `docs/tasks.md` and its report.
- **Not touched:** `stage.json`, the budget's fields and their readers (phase 2), the card (phase 4),
  `src/plan/s10/`. The service is not started, stopped or restarted. No new dependency.
- **Requests to the game:** none.
- **Restart needed:** no. The landing will say one is due, because `src/` changes; a file with no `v` is read as
  before, so the live service does the same before and after it. The report says so, with proof 1.

## The proof
1. **The first reading has not moved.**
   - The whole gate is green.
   - The newest snapshot's road on the live `stage.json`, 3 days: the same sha256 before and after the change.
   - Day 0 with no file, and with S10-16b's kept file (no `v`), 28 days: the same sha256 as S10-18's runs.
2. **An empty second reading is no file.** A v2 file with one stage that holds only its `until`: day 0, 28 days, the
   same sha256 as no file.
3. **A list nobody can meet is no wall.** A v2 stage whose every listed piece cannot be had, and one whose every
   listed recipe cannot be made: the fighters' days as with no file.
4. **The parse**, in a check: the stage in force and the lines over it at given levels; each kind of `until`; a
   stage and a line with none; `skip` over `pieces`, `train` and `achievements`; a file with no `v` as before.
5. **The design's runs again, in the real code**: S10-16's file, S10-16b's kept file and D's file, written as v2,
   28 days from day 0 in `defaults`: the days and the points, beside S10-18's patched runs (pv3n, pv6n, po30n) and
   no file. Where a number differs from the patched run's by half a day or more, say why.
6. **The gate again after the merge of `rework`**, the fresh-context review of the change, one commit staged by
   path (`S10-19: the plan file's second reading`), and `npm run land`.

## Report
Write `tasks/S10-19-the-second-reading.report.md`, at most 40 lines:
- what is read now, and the lines changed in each file;
- proofs 1 to 4, a line each;
- proof 5's table;
- D's file in five lines;
- what phase 2 will find here;
- the restart's line, and the `Run:` line.

Add its row to `docs/tasks.md` as `| S10-19 | … |`.
