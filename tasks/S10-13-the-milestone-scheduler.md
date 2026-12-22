> **Parked on 12-22, never run.** Alex chose the simpler plan the same day: in season 10 the fleet repeats the
> fastest fleets' steps a day or two later (`docs/season10/README.md`, Decided). Kept as the record of plan A's
> first code task. Do not run it.

# S10-13 — The milestone scheduler: part 13 in code (s10; season 9's decisions unchanged)

**A task of the season line (`docs/season10/README.md`; `docs/season10/design.md` part 13, written by S10-12). Plan A's
first code task. The book (`docs/season10/book.json`, `book.md`) holds the board's fastest quarter, milestone by
milestone. Part 13 makes the core a scheduler of those milestones:
- **The goals.** A milestone is the set of level goals the book asks of the five.
- **The estimate.** The goals and their inputs form one graph in hours, and a list schedule gives the milestone's ETA.
- **The choice.**
  - Each character takes the ready node with the longest tail.
  - Its slack goes first to the next milestone, then to the book's achievements, then to any achievement.
  - The weight `W`, the pooled price and `L` go.

Per the 12-22 decision (`README.md`), plan A has two code tasks to reach season 9's line to 36; this is the first.**

Read first:
- `docs/season10/design.md` part 13 closely (its bar), parts 3, 11 and 12;
- `docs/season10/book.md`, and `book.json`'s shape in `scripts/season/book.mjs`' header;
- the reports of S10-11 and S10-12; `docs/season10/own/{core-w,baseline}.md`; `docs/arch/s10.md`;
- `src/plan/s10/*`;
- `src/plan/planner/{cost,bundle,train,supply,gear,decide,types,road}.ts`.

## Where this starts
- The top of `origin/rework`: name it.
- **Not beside a numbered task that changes `src/plan/planner/` or `src/state/`.** If `tasks/` holds a numbered task
  without its report, or the tree has uncommitted changes there, stop and say so in one line. Stage only your own paths.
- Run `day0.mts --core s9 --shape defaults --days 3`, and compare its sha256 with `baseline.md`'s.
  - If they differ and a numbered task committed since explains it, write the new one into `baseline.md` with that
    commit, and go on. Else stop.
  - Then run `s9-decisions.mts` and keep the output as the compare's base.

## The work, in this order
A. **The book in the World.**
   - `World.book` is optional (`types.ts`, the only shared change); season 9 never reads it. `day0.mts` loads
     `docs/season10/book.json` into it, with `--book <file>` to override.
   - `src/plan/s10/book.ts` reads it: the milestones, and the goals' numbers by part 13's rule:
     - the read value;
     - else, for a gear craft, min(`seen`, `most`);
     - else, for a gathering skill, cooking or alchemy, `least`;
     - else, for a fighter's combat, min(`seen`, `most`);
     - a worker's combat: none.
   - The roles are mapped by combat rank, and a lane goes to its holder, as part 13 says.
   - The minimal constant book of S10-08 goes.
B. **The graph and its ETA** (`src/plan/s10/schedule.ts`, new).
   - The nodes, as part 13 lists them:
     - level goals (`cost.ts hoursToLevel`; a fighter's by `bundleOf`'s road on the band's set; a craft's by
       `trainPick`);
     - pieces (`makeHours`), materials (`billOf` leaves × `unitSec`), gates (`achHours`);
     - a drop's monster the fleet does not win on its set, as a node of its own. No depth limit; part 12's cycle cut
       and `wait:cycle` stay.
   - The list schedule over the five doers, a doer one node at a time, the longest tail first. The milestone's ETA is the
     last end, and the critical path the chain that ends there.
   - One graph per World and milestone, cached as `wallMemo` is.
   - **Before any choice uses it**, `scripts/season/schedule.mts` (new) prints the graph for a World: its nodes with
     doer, start, end, tail and float, the ETA, and the critical path. Run it on the day-0 World and on S10-11's
     `defaults` day-10 World (`day0.mts --snap <day>` writes a run's World at that day). Its output goes in the
     report's appendix.
C. **The choice**, `src/plan/s10/order.ts` rewritten on B.
   1. A character takes the ready node with the longest tail among those it may do (P2: by capability, the holder for a
      lane), its own goal on a tie. A node another could take goes to whoever ends it sooner.
   2. **The slack**: the least float over its nodes not done, less one chunk (`CHUNK_SEC`). With no node, the ETA less
      now. A slack step is cut (`cutTo`) to the lesser of the chunk and the slack. Under 15 minutes there is no slack.
   3. **The slack is filled** in this order:
      - the next milestone's goals and inputs, longest tail first;
      - the book's achievements for this milestone, by points an hour;
      - any achievement, by points an hour.
   4. **The sets**: the band's set from the book, slot by slot. A piece out of scope gives way to the slot's second and
      third, then to `poolOf` / `chainOf` (S10-10). Under 25 no set was read, so gear is by need, as now. Tasks stay a
      source.
   5. `serves` reads `<milestone>:<goal>`, and slack reads `ahead:` or `ach:`. `none:*` stays.
   6. **What goes:** `BOOK.weight`, `role`, `ahead`; `walls.ts rateOf`, `pooled` and the discount; the craft lane goals'
      own worth. Delete them; do not leave them switched off.
D. **The runs.** `day0.mts --core s10`, 28 days, `defaults` and `even`: one run each, with no W.
   - **The ETA's honesty.** On days 1, 3, 5, 8, 12, 16 and 20 of each run, the ETA the core gave for its current
     milestone, against the day the run actually closed it. A table; the error in hours and in percent.
   - Write `docs/season10/own/core-book.md` (new): the curve, the ETA table, the stalls. `core-w.md` stays as history.
E. **The bar** (part 13, with the book's numbers):
   1. No worse than season 9's line at each level to 36:
      - `defaults`: the 1st at 25 / 30 / 35 / 36 by day 5.5 / 8.5 / 12.9 / 13.7;
      - `even`: the 1st at 25 / 30 by 10.9 / 15.5, its 3rd by 12.1 / 16.9.
   2. Past 36 by day 28.
   3. The crafts at the 1st's entry at least the book's less 5:
      - at 30: 19 / 21 / 17;
      - at 35: 24 / 21 / 17 (`defaults`) and 25 / 26 / 25 (`even`);
      - at 40: 25 / 26 / 23 and 26 / 28 / 25.
   4. Points by day 28 at least season 9's: 44 (`defaults`), 36 (`even`).
   5. `none` ≤ 2 h a hero a day.
   6. The speed bars: the first decision ≤ 21.3 s median, the rest ≤ 147 ms, the 28-day `defaults` run ≤ 15 minutes.

   If the bar is not met, do not bend the core to it. Report the first stall against season 9's line, with its goal,
   cause and class, and whether the ETA misled the choice there (its prediction against what happened).
F. **The checks and the reference.**
   - `check-s10-core`, on a made-up World:
     - a list schedule with two doers and a shared input, with the ETA against a hand-worked value;
     - the longest tail taken;
     - a slack step cut before its critical node's latest start.
   - `check-s10-day0` keeps its 3-day bars, now with no W.
   - `docs/arch/s10.md`, rewritten for the scheduler.
   - `design.md`: only where the code differs from part 13, each difference said.

## Rules
- **Season 9's decisions stay the same.** `s9-decisions.mts --compare` against this task's base: every row identical.
  The 3-day sha256 at the end equals the one taken at the start.
- Files this task may change:
  - `src/plan/s10/**`; `src/plan/planner/types.ts`, for `World.book` alone;
  - `scripts/season/{day0,schedule}.mts`, `scripts/check-s10-*.mts`;
  - `docs/arch/s10.md`, `docs/season10/{design.md,own/core-book.md}`, `docs/tasks.md`.
- No `engine` line; `stage.json` is not edited. No request to the game. The live service is not started, stopped or
  restarted; nothing is written under `logs/` or `.ammo/`; nothing is built into `dist/`. No new dependency.
- Scratch goes to `D:\Temp`. A scratch worktree has its own copy of `node_modules`.
- `docs/season10/README.md`, `book.json` / `book.md` and the planning chat's files are read, not edited.

## The proof
1. B's printed graph for the day-0 World: the critical path's first ten nodes, and the ETA of milestone 10 and 25
   against the book's days (3.7 / 8.2–8.3) and season 9's (`day0.md`).
2. E's table, level by level, against season 9's line, S10-11's W 4 and the book's reference days, both shapes.
3. D's ETA table.
4. F's checks; the speed table; the 42 fixtures: a step for every decision, no throw.
5. Season 9 unchanged: every row identical, and the sha256.
6. The gate: `npm run typecheck`, `npm run check` (all), `npm run check -- check-docs`.
7. One commit, staged by path, pushed to `origin/rework`: `S10-13: the milestone scheduler`. With it, by path, the
   preparation chat's two files as they stand, unchanged: `docs/season10/README.md` and this task file.

## Report
`tasks/S10-13-the-milestone-scheduler.report.md`, **at most 45 lines**, plus B's printed graph as an appendix (linked if
long):
- Summary: the bar, line by line; how honest the ETA was; **restart needed: no**.
- E's table in short.
- The first stall against season 9's line, if any, and what part 13 lacks.
- Where the code differs from part 13.
- What the second code task (S10-14) should take first.
- Files.

Add its row to `docs/tasks.md` as `| S10-13 | … |`.
