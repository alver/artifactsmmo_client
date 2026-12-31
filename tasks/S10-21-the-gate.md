# S10-21 — The gate: a file is played before it is live, the opening's file is chosen by it, the sandbox starts on it

**A task of the season line (`docs/season10/README.md`). The gate's half of phase 3 of S10-18's design
(`docs/season10/plan-file.md`, B 6 and E's row 3); the applier is a later task. One line of the engine changes, for a
v2 file only. A file with no `v` is read as today, move for move. No request.**

What the chat knows (12-31, from S10-19's and S10-20's reports):
- **The ratio** (S10-20's D; `gear.ts ratioOf`). Under a v2 list a set wholly on it is needed when it pays for itself
  (1), and a set with a piece off it by the engine's 0.85.
  - With 1 for every set, the kept file as v2 ends at 41 with 55 points against 40 and 51 (27 against 22 on day 14);
    the fighters' days to 10, 20 and 30 move by 0.2 at most. The opening's file ends at 39 against 36.
  - With no file, 1 is 0.7 days later at the fighters' 20 and ends the same on day 28 (36, 44 points).
- **In the model the kept file leads**: no file 36 and 44 points, the opening's (no stage to 30) 36 and 46.
- **`runes` on the order is worth 0.8 days at the 1st's 30** (S10-20's proof 7).
- **Left for the gate** by the two phases: `day0.mts` reads a file's budget; a snapshot carries `World.budget`, to be
  swapped with `stages`; a `held` until does not latch (the applier's, not this task's).
- **The sandbox's home** refuses any `stage.json`, and its sparse checkout leaves the file out (S10-17).
- **Decided by the chat, 12-31:**
  - **The ratio is 1 for every set while a v2 stage's `pieces` list stands**, on the list or off it. With no list in
    force it is the engine's 0.85. Season 9 played 1 from task 037 on.
  - **The gate's terms** (they replace 12-30's). A new file is refused when, at the horizon's end, the points are
    fewer or a fighter's combat level is lower; or when a fighter's milestone that the file in force reaches inside
    the horizon comes more than a day later, or never. A milestone is combat 5, 10, … 50. A worker's milestones are
    printed with the same mark and refuse nothing. The horizon is 7 days from a snapshot and 28 from day 0.
  - **The opening's file** is the one the gate accepts against no file with the most points on day 28. Equal points:
    the higher level of the first fighter. Still equal: the fewer lines of JSON.
  - **Its budget**: `{ "reserve": 5000, "day": 0, "piece": 20000, "worth": 0.5, "free": 10, "order": ["bank",
    "runes", "pieces", "materials", "food", "fares"] }`. No `priorities`: the sandbox's five may carry a suffix.
  - **The sandbox's start** brings its home to `rework`'s top first, as a restart of the live service plays what
    landed. It takes a v2 `stage.json`, and where the home has none it copies the opening's from the repository.

Read first:
- `docs/season10/plan-file.md`: B 6 and E's row 3;
- `tasks/S10-20-the-budget.report.md` (D's table, "Phase 3 finds") and `tasks/S10-19-the-second-reading.report.md`;
- `scripts/season/day0.mts`, `scripts/outlook.mts`, `docs/arch/outlook.md`;
- `D:\Temp\s10-18\gate.mjs` if it is still there (the design's trial of the terms on finished runs);
- `scripts/sandbox/README.md`, `start.mjs`, `update.mjs`.

## Where this starts
- The top of `origin/rework`: name it.
- **In the `season` copy** (the `task` skill). Scratch is under `D:\Temp`.
- **The fleet's task 144 is in turn** and changes the engine. Merge `rework` in before the gate, and say which lines
  you joined.

## The work
A. **The ratio** (`gear.ts ratioOf`, a line): 1 for every set while a v2 stage's `pieces` list stands; with no list
   in force, and for a file with no `v`, as today. `check-stage-v2` holds both.

B. **The gate**: `scripts/season/plan.mts`, the command `npm run plan -- gate`. No `src/` change.
   - `--new <file>` and `--old <file>`; `none` is no file. With no `--old`: no file from day 0, the snapshot's own
     stages and budget from a snapshot.
   - `--day0` (with `--shape`, `defaults` when left out) plays as `day0.mts --stage` does; `--world <snapshot>` plays
     as `outlook.mts` does, the World's `stages` and `budget` swapped for the file's. `--days N`: 28 and 7 when left
     out. It waits for the machine's heavy lock, as the day-0 runs do.
   - `--old-run <dir>` and `--new-run <dir>` judge two finished runs with no play (a day-0 run's `--out`).
   - It prints every hero by name with its role: the days to each milestone inside the horizon, old beside new, a
     mark where a term is met; the points and each fighter's level at the horizon's end; then one line, "accepted" or
     "refused: <hero>'s <milestone> on day <new> for <old>" (or the points, or the level). Exit 0, 1; 2 for an error.
   - It writes nothing but its `--out`. A file with no `v` may be either side: the live file against itself is a fair
     question.

C. **The opening's file, chosen by the gate.** Day 0, 28 days, `defaults`, each against no file:
   - the opening's file as it stands (`docs/season10/opening/stage.json`);
   - the kept file as v2 (S10-19's, `D:\Temp\s10-19`, or `git show a233d10:docs/season10/opening/stage.json` written
     again as v2);
   - the kept file as v2 with `plan/opening.json`'s two lines (the gudgeon's `noCookAhead`, the `skip` of
     amateur_miner).
   - Each carries the budget above. The choice is by the rule above, with no fourth file.
   - `docs/season10/opening/stage.json` becomes the chosen one; `stage.md` gives each field's source and the table.
     The report says which of its fields name a hero.

D. **The sandbox's start** (`scripts/sandbox/`).
   - `start.mjs` first brings the home to `rework`'s top by a fast-forward (`update.mjs`'s steps, shared). An update
     that is refused is one line, and the start goes on with what the home holds.
   - A `stage.json` whose `"v"` is 2 is taken. Another is refused, as today, with a line that says why.
   - With none in the home, `docs/season10/opening/stage.json` is copied there. A file already there is never
     written over.
   - The home's own `stage.json` lives through an update: the sparse checkout, `update.mjs`'s check for changes and
     the merge leave it as it is, and the live folder's file never comes.
   - Every refusal still comes before the first fetch: an empty token stops the start with no request.

E. **The reference**: `docs/arch/planner/stage.md` (the ratio's line), `docs/arch/outlook.md` (the gate: what it
   plays, its terms, its output), `scripts/sandbox/README.md`, and the command's line in `CLAUDE.md`, which is near
   its size: one short line.

## Rules
- **Files this task may change:** `src/plan/planner/gear.ts` (A's line), `scripts/season/plan.mts`,
  `scripts/season/day0.mts` and `scripts/outlook.mts` only to share what the gate calls, `package.json` (the `plan`
  script), `scripts/sandbox/**`, the checks of this change, `docs/season10/opening/**`, the reference files E names,
  `CLAUDE.md` (the command's line), `docs/tasks.md` and its report.
- **Not touched:** `stage.json`, `scripts/board/**`, the applier (a later task), the card (phase 4), `src/plan/s10/`.
  The live service is not started, stopped or restarted. No new dependency.
- **In the sandbox's home**, one thing, after the landing: `scripts\sandbox\update.cmd` once, so the home holds the
  new start. Its last step stops at the empty token: say its line. Nothing else is run or written there.
- **Requests to the game:** none, the sandbox's server included.
- **Runs**: the whole 28-day roads are no file's (proof 1's, the other side of C's three), C's three and proof 2's
  one; the 3-day ones are proofs 1's and 5's. No other is played. A finding outside this task is a line of the
  report, not a repair.
- **Restart needed:** no. The landing will say one is due, because `src/` changes; the live file has no `v`.

## The proof
1. **The first reading has not moved.** The whole gate is green. The newest snapshot's road on the live
   `stage.json`, 3 days: the same sha256 before and after. Day 0 with no file, 28 days: `35c7dca1`.
2. **The ratio.** `check-stage-v2`: under a v2 list a set with a piece off it is needed at 1; with no list in force
   at 0.85. S10-19's stage whose every listed piece is out of reach, 28 days: S10-20's road of no file at 1
   (`23c79977`), which is no wall. If it is another road, say where the two part.
3. **The terms**, in a check on made-up tables (`check-plan-gate`): fewer points; a fighter's lower level at the
   end; a fighter's milestone 1.1 days later, 0.9 days later, never; a worker's milestone never; a milestone the old
   file reaches past the horizon; equal roads. Each line as B words it.
4. **The terms on finished runs**, with no play: S10-18's and S10-16b's runs still in `D:\Temp`, each against no
   file. The files that stopped at 18 and at 30 are refused, each on its line; no file against itself is accepted.
   Runs that are gone are named, not played again.
5. **One whole play from a snapshot**: the newest snapshot, the live `stage.json` against itself, 3 days: accepted,
   both columns the same.
6. **C's table**: the three files through the gate: the fighters' days to 10, 20, 30 and 35, their levels and the
   points on day 28, the workers' marks, the verdicts, the choice.
7. **The sandbox's start**, on a scratch clone made as the home is (`scripts/sandbox/README.md`), with a mock for
   the sandbox's address where a step would fetch: a v2 file taken; a file with no `v` refused; none: the opening's
   copied, and a second start leaves it; an update with the home's own `stage.json`: kept, not refused; an empty
   token: no request.
8. **The gate again after the merge of `rework`**, the fresh-context review of the change, one commit staged by
   path (`S10-21: the gate`), `npm run land`, then the home's `update.cmd`.

## Report
Write `tasks/S10-21-the-gate.report.md`, at most 40 lines:
- the first lines: what Alex does on 01-04, step by step, if anything changed from S10-17's three steps;
- what was built, and the lines changed in each file;
- proofs 1 to 5 and 7, a line each;
- C's table, the chosen file in five lines, and the fields that name a hero;
- what the applier will find here (the `held` until, the swap of the budget, the book's `next-stage.json`);
- the restart's line, and the `Run:` line.

Add its row to `docs/tasks.md` as `| S10-21 | … |`.
