# S10-16b — The opening's file without its pieces: the rounds S10-16 had no room for

**A task of the season line (`docs/season10/README.md`), after S10-16. The opening's `stage.json`, written by S10-16's
rules, stops the fighters at 18 on day 2.8. With no stage at all the engine walks to 30 on day 8.5. This task finds
the file that keeps what the stages cured and loses nothing of what the engine does alone. No `src/` change. No
request.**

What the chat knows (12-27, from S10-16's report):
- **The base, no stage**: `defaults` has the 1st at 10, 20, 25, 30 and 35 on days 1.6, 3.7, 5.5, 8.5 and 13, then it
  stops at 36, with the crafts at 26/31/24 on day 28. The board's best, fastest quarter and median are at 30 on days
  8, 11 and 15.
- **The file (v3)**: the 1st at 10 on day 1.4, then the fighters stop at 18 from day 2.8.
  - A stage's `pieces` narrows what is asked. The board's most-crafted pieces hold no legs, no boots and no early
    body. At 18 no listed set wins an XP monster, nobody sources cowhide, and "to 20"'s armour is never made.
  - Gearcrafting stays at 2 and 9 against targets of 10 and 20, weaponcrafting at 12 against 20, alchemy at 1.
  - No worker's tool is made while "to 10" lists no gathering achievement.
- **What the file did cure**: no tool is made as a weapon (`copper_dagger` comes first); mining is on iron at 11–15 and
  on coal at 21–25, woodcutting on spruce; cooking goes gudgeon then shrimp; jewelrycrafting trains on `iron_ring`.
- **So the opening may need no `pieces`**: the engine chooses the gear as it does in the base, and the stage gives the
  targets (`crafts`, `gathering`, `achievements`, `train`).
- **Task 136 landed after S10-16's runs** (the planner changed). The base and v3 are played again on today's engine.

Read first:
- `tasks/S10-16-the-opening-with-its-stages.md` and its report;
- `docs/season10/opening/stage.json`, `stage.md`, and `day0.md` (its parts D to G);
- `docs/arch/planner/stage.md` (what a field narrows) and `docs/arch/planner/needs.md`;
- `scripts/season/day0.mts` (its header).

## Where this starts
- The top of `origin/rework`: name it.
- **In the `season` copy** (the `task` skill). Every run's `--out` is under `D:\Temp`.
- **One snapshot for every run**: `--world` the live folder's `logs/world/2026-12-27.json`, as S10-16. The live folder
  is only read.
- **A day-0 run is heavy**: the wrapper queues it with the gate.

## The work
A. **The base and v3 again**, `defaults`, 28 days, on today's engine. Say what moved against S10-16's table.

B. **Two files, each v3 with one change**, `defaults`, 28 days:
   - **v4**: the four opening stages with no `pieces`. Everything else as v3.
   - **v5**: v3's `pieces`, and for every slot the piece the base's fighters wore longest on that road.

C. **At most six more runs**, each the better file so far with one change, named before its run:
   - a change is kept only if it betters the criteria; a tie keeps the file with fewer fields;
   - take the changes from what a run shows: a craft's target that nothing trains (say why), the workers' tools, the
     hours on an achievement far ahead of the board's day, a gathering target that holds a hand back;
   - stop early when two changes in a row move no milestone by half a day.

D. **The criteria**, in this order: the 1st at 30; the 1st at 40; the 5th at 30; the points on day 28.

E. **The kept file**, in both shapes, 28 days:
   - S10-16's table C again: the base, v3 and the kept file, beside the board's best, fastest quarter and median;
   - S10-16's part D again, one line a find: base / v3 / the kept file / the board;
   - **the wall at 36**: with `stage.json`'s stages 1 to 4 after the opening's, where the 1st stands on day 28 and the
     crafts by day. If the fighters stop, say on which level, from which day, and on which step's cause.

F. **Say it plainly**: is the kept file at least the base at every milestone to 30, and past 36 by day 28? If it is
   not, the opening is played with no stage until 30, and the report says so.

G. **The engine's list again**, with the kept file: S10-16's five, each with its hours in each shape now, and what a
   run added. No `src/` file is edited.

H. **The files.** The kept file replaces `docs/season10/opening/stage.json`. `stage.md` gives every field's source,
   and for a field left out, the run that showed why. `day0.md` and `day0.json` hold the new runs.

## Rules
- **Files this task may change:** `docs/season10/opening/**`, `docs/tasks.md` and its report. `scripts/season/day0.mts`
  only if a run needs a flag it lacks: say which.
- **Not touched:** `src/`, `stage.json`, `public/data/`, `package.json`, and every other file under `docs/season10/`.
  The service is not started, stopped or restarted. No new dependency.
- **Requests to the game:** none.
- **Restart needed:** no.

## The proof
1. **The kept file parses whole**: `parseStages` leaves nothing out.
2. **The road is exact**: the kept file, `defaults`, 3 days, twice: the same sha256.
3. **Two cells of E's table by hand**, from a run's JSON.
4. **The gate:** `npm run check -- check-docs` and the typecheck if only documents changed; the whole
   `npm run check` if `day0.mts` did.
5. **One commit**, staged by path in the copy: `S10-16b: the opening's file without its pieces`. It reaches the live
   folder by `npm run land`. The preparation chat's open files go first, as `Rework notes`.

## Report
Write `tasks/S10-16b-the-opening-file-without-its-pieces.report.md`, at most 40 lines:
- A in two lines;
- the runs of B and C: a line each, with the change and what it moved;
- E's table and its finds;
- F's answer in one line;
- G's list, ranked;
- the `Run:` line.

Add its row to `docs/tasks.md` as `| S10-16b | … |`.
