# S10-16 — The opening with its stages: season 10's first `stage.json`, played from day 0 in the outlook

**A task of the season line (`docs/season10/README.md`). The simpler plan: season 9's core with `stage.json` plays
season 10, and the book of the day (S10-15) names the next stage once the leaders have passed a milestone. In the
first days nobody has. So the opening's stages are written before the reset. This task writes them from season 9's
data, plays day 0 with them in the outlook, and says what the stages cure and what stays for the engine. No `src/`
change. No request.**

What the chat knows (12-27):
- **S10-05 played day 0 with no stage** (12-18, `stages: []`).
  - `defaults`: the 1st at 10, 25 and 30 on days 1.6, 5.5 and 8.5, then the fighters stop at 36 from day 13. No gear
    craft is trained past 26/31/24: `train.ts trainScore` gives a craft no score once every fighter's road ends.
  - `even`: the 1st at 30 on day 15.5; the roads end at 30–36, because nobody sources the crafts.
  - Its own note: in season 9 the stage's craft targets and `train` lists did the scoring, so the loop never showed.
- **Its other finds**: the workers' tools remade as the fighters' weapons (axe ×4, pickaxe ×3, net ×3 by day 1.1);
  the road's food sized to combat 50 (12,571 cooked gudgeon at 0 XP); mining on copper to 15 where the board was on
  iron; gearcrafting on hard leather boots where the board made snakeskin legs and the skeleton set; 58,000 gold
  unspent by day 7; the bank's 50 slots not modelled (44, 66 and 95 codes on days 3, 7 and 14).
- **The board** (`docs/season10/board/pace.json`, `opening.md` C.3, `book.md`): the fastest quarter's 1st was at 10 by
  day 3, at 25 by day 8–9, at 30 by day 11 and at 40 by day 21.
- **`stage.json`'s stages 1 to 4** ("fighters to 35" … "to 50, the cap") were the fastest 25 → 50 of 26 accounts. They
  follow the opening's stages as they stand.
- **A stage file is more than its stages.** `bank`, `potions`, `noCookAhead`, `priorities` and `taskKeep` stand at its
  top. The forward model keeps `stages`, `taskKeep`, `potions` and `noCookAhead` (`docs/arch/planner/stage.md`).
- **The engine has changed since 12-18** (tasks 120–135). S10-05's runs are played again as the base.

Read first:
- `tasks/S10-05-day-zero-outlook.md`, its report, and `docs/season10/own/day0.md`;
- `docs/season10/board/opening.md` (C.3), `docs/season10/book.md` and `book.json`;
- `docs/arch/planner/stage.md` (the file, a stage's fields), `training.md` and `docs/arch/outlook.md`;
- `scripts/season/day0.mts` (its header) and `stage.json`.

## Where this starts
- The top of `origin/rework`: name it.
- **In the `season` copy** (the `task` skill; `docs/arch/work.md`). Every run's `--out` is under `D:\Temp`.
- **One snapshot for every run**: `--world` the live folder's newest `logs/world/<day>.json`, by its path. Name it.
  The live folder is only read.
- **A day-0 run is heavy**: the wrapper queues it with the gate. It may run beside a fleet task.

## The work
A. **`day0.mts --stage <file>`.**
   - The file is read as the service reads `stage.json`: `stage.ts parseStages`, then into the World and the config
     as `planner.ts worldOf` and `configOf` do it.
   - What the parser leaves out is printed, and the run fails on it.
   - Without the flag the script does what it does today.
   - This task's report tables go to `docs/season10/opening/`. `docs/season10/own/day0.*` is S10-05's record and
     stays byte for byte.

B. **The opening's file: `docs/season10/opening/stage.json`.**
   1. Four stages, "to 10", "to 20", "to 25" and "to 30", then `stage.json`'s stages 1 to 4, copied as they stand
      (name the commit).
   2. Each of the four comes from the data:
      - `fighters`: the milestone;
      - `crafts`: the level that makes the next road's pieces, and never under what the book's reference held at
        the milestone where the book has it;
      - `gathering`: the level the next road's resource asks (`opening.md`: mining copper → iron → coal → gold;
        woodcutting ash → spruce → birch → dead; fishing gudgeon → shrimp → trout → bass; alchemy sunflower → nettle
        → glowstem);
      - `pieces`: what the reference wore and what the board crafted on that road (`book.md`'s sets, `opening.md`'s
        crafts), each a code the catalog knows and the fleet can make or win at that level;
      - `achievements`: those the board closed by the milestone;
      - `train`: only where S10-05 found the engine on another recipe than the board.
   3. At the top, only what a run shows is needed: `noCookAhead`, `potions`, `priorities`, `taskKeep`. `bank` is
      written for the day itself (S10-05: 70 slots by day 3, 90 by day 7), though the model has no slots.
   4. No date in it. A stage ends by its level.
   5. Beside it, `stage.md`: a table a stage, a line a field, with the value and its source (the file and the row).
      Nothing is invented: a field with no source is left out.

C. **The runs**: 28 days each, `defaults` and `even`, with no stage (the base on today's engine) and with the file.
   One table: the days to 10, 20, 25, 30, 35 and 40 for the 1st, the 3rd and the 5th character, and the points on
   days 7, 14, 21 and 28. Beside each: the board's best, fastest quarter and median, and S10-05's number.

D. **What the stages cure and what stays.** S10-05's finds one by one, each as base / with the file / the board:
   - where the roads end, and the crafts' levels by day;
   - the tools remade as weapons;
   - the food made at 0 XP;
   - `even`'s crafts with nobody to source them;
   - the gathering, cooking and gear-craft roads against the board's;
   - the first span of 6 hours or more on one step, and the gold unspent on days 7 and 14.

   And what the file itself breaks: a piece nobody can make, a target nothing trains, hours on a listed achievement
   too early.

E. **At most two more rounds on the file, never on the engine.**
   - Each change is named with what its run moved.
   - The file kept is the best by the 1st at 30, then the 1st at 40, then the 5th at 30.
   - Stop early when a round moves no day by half a day.

F. **The engine's list.** Every find that stays with the file, ranked by the hours it costs in the 28 days:
   - its hours in each shape, and the place in the code;
   - the change proposed, and its size in files and lines;
   - whether today's fleet at the cap would feel the change.

   No `src/` file is edited.

G. **The shape.** `defaults` against `even` with the file: which one the model prefers, by how many days at each
   milestone and how many points on day 28. Beside it, the board's count (`book.md`: 10 fighters-and-workers and 6
   even at the first read).

## Rules
- **Files this task may change:** `scripts/season/day0.mts`, `docs/season10/opening/**` (new), `docs/tasks.md` and
  its report.
- **Not touched:** `src/`, `stage.json`, `public/data/`, `package.json`, and every other file under `docs/season10/`.
  The service is not started, stopped or restarted. Nothing is built into `dist/`. No new dependency.
- **Requests to the game:** none.
- **Restart needed:** no.

## The proof
1. **Without the flag, nothing moved.** `defaults` for 3 days before and after the change: the same sha256 of the
   day lines.
2. **The file parses whole.** `parseStages` leaves nothing out, and every code is the catalog's.
3. **The road is exact.** `defaults` for 3 days with the file, twice: the same sha256.
4. **Two cells of C's table by hand**: one from a run's JSON, one from `pace.json`.
5. **The gate:** the whole `npm run check`.
6. **One commit**, staged by path in the copy: `S10-16: the opening with its stages`. It reaches the live folder by
   `npm run land`. The preparation chat's open files go first, as `Rework notes`.

## Report
Write `tasks/S10-16-the-opening-with-its-stages.report.md`, at most 45 lines:
- C's table;
- D in ten lines;
- the file's four stages in short, and E's rounds;
- F's list, ranked;
- G in three lines;
- what the model cannot say of an opening, as a list for a rehearsal on the game's sandbox server;
- the `Run:` line.

Add its row to `docs/tasks.md` as `| S10-16 | … |`.
