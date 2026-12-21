# S10-10 — Phase 2: the walls (new code in `src/plan/s10/`; shared seams; season 9's decisions unchanged)

**A task of the season line (`docs/season10/README.md`; `docs/season10/design.md` phase 2 of part 7, and part 12 written by
S10-09). S10-08's core plays day 0 to combat 30 and stops at the crafts. S10-09 asked the board how it went further:
- the board passed 30 and 36 **mostly alone, in the level-30 tier made at crafts of about 30** (85–89% of its fighters);
- the crafts stood on the band's floor when the first fighter entered it: 30 / 30 / 25 at 30, 30 / 31 / 27 at 35;
- a party at a boss was a minority's accelerator: 0–1% of the fighters and 0–3% of the XP, though four to twelve times
  the rate alone where used.

So phase 2 is built as designed, without the party, which stays phase 5's. This task codes part 12:
- the director's pool of pieces, so the walls exist with no stage (today `wallsOf` is empty without a stage's `pieces`);
- the chain wall → set → craft level → training → materials, at the root's score, pooled across roots, with cycles cut
  and named;
- a fighting holder's training at full weight;
- a walled hero's hours on its own chain, never a fallback in another's lane;
- the food sized to the milestone;
- the weight `W` again, on a plateau.

The bar is part 12's.**

Read first:
- `docs/season10/design.md`: parts 3, 7, 11 and 12 closely, part 1's table for the shared calls;
- `docs/season10/board/walls.md` (B);
- `docs/season10/own/{core-w,day0,baseline}.md`;
- the reports of S10-08 and S10-09; `docs/arch/s10.md`;
- `docs/arch/planner/{needs,training,food,core}.md`, `docs/arch/gear.md`;
- `src/plan/s10/*`;
- `src/plan/planner/{gear,train,supply,consumables,bundle,cost,reach}.ts`.

## Where this starts
- The top of `origin/rework`: name it.
- **Not beside a numbered task that changes `src/plan/planner/` or `src/state/`.** If `tasks/` holds a numbered task
  without its report, or the tree has uncommitted changes there, stop and say so in one line. Stage only your own paths.
- First, `day0.mts --core s9 --shape defaults --days 3`: the sha256 must still be `b2da5c1c…ed4e762`. Then
  `s9-decisions.mts`, kept as this task's base for the compare.

## The work, in this order
A. **The seams** (shared files; each proven to leave season 9's decisions identical, B.5 below):
   - `gear.ts`: `wallsOf` / `wallRoad` take an optional pool of candidate pieces. When the pool is absent they behave
     as today, reading the stage's `pieces`.
   - `train.ts`: the caller may give the target and the score: `design.md` part 1's seam.
   - `consumables.ts`: `consumableNeeds` takes its horizon (the level the road's food is sized to). Absent, it is
     today's combat 50.
B. **The walls in the core** (`src/plan/s10/`).
   1. **The director's pool**: every wearable of level ≤ the current milestone − 5, its monster drops included
      (S10-09 A: 22–23% of the weapons worn at 30–39 were drops). It is built once per World and cached as `wallMemo`
      is.
   2. **The chain**: a level goal with no XP source on its fighter's set, in four steps:
      - the set past the wall (`wallRoad`, the least G + H1, on the pool);
      - each piece's craft level, as a goal `lvl:<holder>:<craft>:<level>`;
      - its training (`trainPick`);
      - the materials (`billOf` leaves).
      The forward model has no market, so a piece above the holder's craft is made, not bought.
   3. **The score** is the root's points × W over G + H1, handed down the chain as `supply.ts` hands a parent's score
      to its leaves. A craft level is never a root of its own.
   4. **Aggregation, pooled**: a blocker under roots r1…rn scores Σ points ÷ (its own hours once + each root's own).
   5. **Cycles**: a node already on the path is not unrolled again. The cut leaf keeps its sources outside the cycle.
      With none, the piece leaves the set, `wallRoad` takes the next set, and the decision records
      `wait:cycle:<piece>:<monster>` in `Ranking.waits` (new, optional, in `types.ts`).
   6. **Depth**: four steps. A deeper need is a `wait:depth:<code>`.
   7. **The holder's weight**: a leaf of a chain whose root is any fighter's takes the role's weight 1.
   8. **A walled hero**, in this order:
      - its own leaves of the chain: its craft's training, the chain's materials it may gather, the wall's drops it
        kills (`noXp`'s exception);
      - then another root's leaves it may do;
      - never a fallback in a lane another owns;
      - else `none:wall`.
   9. **The food**: the horizon is the current milestone with the chain's set.
C. **`W` on a plateau.** `day0.mts --core s10`, 28 days, `defaults` and `even`, W ∈ {3, 4, 5, 6, 8}, two runs a W.
   - The second run starts one hour later: the day-0 World's `now` + 1 h, a `--shift` flag on `day0.mts`, so the two
     runs differ. If the two runs of a W give the same lines, say so.
   - At most four runs at a time, below normal priority.
   - Pick the middle of the Ws that pass the bar (D.1). If none passes, the best, and the first stall that stops it.
   - The curve goes in `docs/season10/own/core-w.md`, rewritten (S10-08's table kept below it as history).
D. **The bar** (part 12, at the picked W, in both runs):
   1. `defaults`: the 1st at 30 by day 8.5.
   2. Both shapes past 30 and 36.
   3. The crafts at the 1st's 30 within 5 of the board's: weaponcrafting 30, gearcrafting 30, jewelrycrafting 25.
   4. The 1st at 40 by day 21.
   5. No stall classed `engine` (S10-05 B.3's classes, `day0.md`'s rule: 6 h without a level, 12 h one step).
   6. The `none` hours a hero a day: at most 2 in both shapes (S10-08: 10–11 at the walls).
   7. The speed bars (§ 11, `baseline.md`, `s9-decisions.mts --core s10`): the first decision on a World ≤ 21.3 s
      median, the rest ≤ 147 ms; the 28-day `defaults` run ≤ 15 min.

   If the bar is not met, do not bend the core to it. Report the best, the first stall with its goal and class, and
   what part 12 did not foresee.
E. **The checks and the reference.**
   - `check-s10-day0`: its `none` bar to 2 h; a 3-day run's chain asks at least one craft level, so the walls are
     exercised early.
   - `check-s10-core`: a cycle cut and named on a made-up World; the pooled score of one blocker under two roots,
     against the formula.
   - `docs/arch/s10.md`: the walls, the pool, the score, the cycle, the food's horizon, `W`.
   - `docs/arch/gear.md`, `training.md`, `food.md`: the seams, one line each.
   - `design.md`: only where the code differs from part 12, each difference said.

## Rules
- **Season 9's decisions stay the same.** `s9-decisions.mts --compare` against this task's starting commit: every row
  identical. The 3-day sha256 `b2da5c1c…ed4e762` at the end.
- Files this task may change:
  - `src/plan/s10/**`;
  - `src/plan/planner/{gear,train,consumables,types}.ts`, for the seams only;
  - `scripts/season/day0.mts` (`--shift`), `scripts/check-s10-*.mts`;
  - `docs/arch/{s10,gear}.md`, `docs/arch/planner/{training,food}.md`, `docs/season10/{design.md,own/core-w.md}`,
    `docs/tasks.md`.
- No `engine` line; `stage.json` is not edited. No request to the game. The live service is not started, stopped or
  restarted; nothing is written under `logs/` or `.ammo/`; nothing is built into `dist/`. No new dependency.
- Scratch goes to `D:\Temp`. A scratch worktree has its own copy of `node_modules`.
- `docs/season10/README.md`, `docs/state.md`, `docs/decisions.md`, `docs/parked.md` and `docs/season-plan.md` are read,
  not edited.

## The proof
1. D's bar: a table at the picked W for both shapes and both runs. Beside it, s9's lines, S10-08's at W 4, and the
   board's fastest quarter, as `day0.md` B.1 lays them.
2. C's curve, and the picked W with the reason.
3. The first wall crossed in each shape: the chain's goals in order (set, craft levels, trainings), with the days they
   were reached, from the road's `serves`.
4. The speed table; the 42 fixtures: a step for every decision, no throw.
5. Season 9 unchanged: 215 of 215 (or the fixtures' count), and the sha256.
6. The gate: `npm run typecheck`, `npm run check` (all), `npm run check -- check-docs`.
7. One commit, staged by path, pushed to `origin/rework`: `S10-10: the walls`.

## Report
`tasks/S10-10-the-walls.report.md`, **at most 45 lines**:
- Summary: the bar, met or not, line by line; the picked W; the speed; **restart needed: no** (season 9 plays the same;
  the next restart picks up the seams).
- C's curve in short.
- 3's chains in short.
- Where the code differs from part 12.
- What phase 3 (the opening: tools, bags, expansions, the fake game from an empty account) should take first.
- Files.

Add its row to `docs/tasks.md` as `| S10-10 | … |`.
