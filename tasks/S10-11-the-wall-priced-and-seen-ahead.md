# S10-11 — Phase 2b: a wall priced by the hours it costs, seen ahead, and the tasks as a source (s10 code; season 9 unchanged)

**A task of the season line (`docs/season10/README.md`; `docs/season10/design.md` part 12). S10-10 coded part 12 and
missed its bar. Worse, between 30 and 36 the new core is now **behind season 9's** on the same day-0 World:
- season 9 (S10-05): 36 on day 13;
- s10 at W 4: 30 on 8.9, 35 on 20.9, 36 on 21.6 (`own/core-w.md`).

S10-10 named three causes:
1. **A chain is priced like an achievement.** The root's points × W ÷ (G + H1), with H1 the whole road to the milestone
   (about 150 h), loses to the workers' achievements and their own lane goals, while the walled fighters stand idle
   12–13 h a day (`none:wall`). An idle fighter's hour is the price of the wall, and nothing in the score says so.
2. **The wall is seen only when every fighter stands at it.** The crafts start late: 10 / 11 / 14 at the 1st's 30,
   against the board's 30 / 30 / 25 (`board/walls.md`: the crafts stood on the band's floor when the first fighter
   entered it). Season 9's rule `craft-ahead` (fighter + 5) gave 20 / 25 / 18 by day 8, and got to 36 eight days
   sooner.
3. **Past 36, no set of the pool can be made inside the core's scope.** Every set asks the Tasks Trader's jasper or
   astralyte crystal or magical cure (tasks are left out), an event's demon horn, a boss's drop, or a monster nobody
   wins.

This task fixes the three, in that order.
The primary bar becomes **no worse than season 9's own line at every level**, and past 36 by day 28. The board's
numbers stay as the reference.**

Read first:
- `tasks/S10-10-the-walls.report.md` and `docs/season10/own/core-w.md` (the curve and the stalls);
- `docs/season10/design.md` parts 3, 11 and 12;
- `docs/season10/board/walls.md` (A and B: what the board wore at 35–39, the crafts at each band's entry);
- `docs/season10/own/day0.md` (s9's lines);
- `docs/arch/s10.md`;
- `docs/arch/planner/{tasks,training,needs}.md`, `docs/arch/outlook.md`;
- `src/plan/s10/*`;
- `src/plan/planner/{tasks,train,supply,gear,bundle,forward}.ts`.

## Where this starts
- The top of `origin/rework`: name it.
- **Not beside a numbered task that changes `src/plan/planner/` or `src/state/`.** If `tasks/` holds a numbered task
  without its report, or the tree has uncommitted changes there, stop and say so in one line. Stage only your own paths.
- First, `day0.mts --core s9 --shape defaults --days 3`. Its sha256 was `b2da5c1c…ed4e762` at S10-10.
  - If it differs, look at the numbered tasks committed since S10-10 (task 122 changes `decide.ts`,
    `consumables.ts` and `market.ts`). If one of them explains the difference, write the new sha256 into
    `docs/season10/own/baseline.md`, with the commit that changed it, and go on.
  - Stop only if nothing explains it.
  - Then run `s9-decisions.mts` and keep its output as the compare's base, at this task's starting commit.

## The work, in this order
A. **The price of a wall** (cause 1). Amend `design.md` part 12 first, at most 2 KB, then code it.
   - A root fighter at a wall loses the XP rate it had before the wall. A chain that lifts the wall is worth the hours
     it gives back: its roots' idle hours, or the hours at a lower rate, until the chain is done, × their rate past the
     wall. Count them in the root's level goal's points per hour × W, so W stays the one knob between levels and
     achievements.
   - Required properties, each shown by a check on a made-up World:
     - a fighter idle at its wall makes its chain outrank any achievement and any lane goal whose points an hour are
       below that fighter's level goal's at its rate before the wall;
     - the score grows with the number of roots waiting (pooled, as part 12 says) and with how long they would wait;
     - a chain with no root waiting yet is priced by B, never by A.
   - Say the formula, and why, in part 12.
B. **The wall seen ahead** (cause 2).
   - While the fleet's 1st fighter is within `L` levels of the next milestone, the core unrolls the next milestone's
     wall: the pool for that milestone's level − 5, the set, the craft levels, the trainings. The crafts climb before
     the fighters stand at the wall.
   - Its score: A's, discounted by the hours until a root would stand there.
   - Pick `L` by the board's answer: the crafts on the band's floor when the first fighter enters it. Say the value
     and why.
   - The bar for B: the crafts at the 1st's 30 no lower than season 9's 20 / 25 / 18, toward the board's 30 / 30 / 25.
C. **The tasks as a source** (cause 3).
   - A leaf the Tasks Trader sells (a crystal, the cure) becomes a coin need. Coins come from tasks, monsters' or items',
     taken and done by whoever may do them, through `tasks.ts`' shared mechanism (`monstersTask`, `startVisit`,
     `cancelOf`). The trader's exchange is a step.
   - First, say whether the forward model plays a task and the trader. `outlook.md` lists `tasks` as a material's
     source. If it does not, add the least that makes it play, as a seam that leaves season 9's decisions identical.
   - Then find which of the board's 35–39 sets (`walls.md`: the level-30 weapon, the royal skeleton rings, the level-30
     legs) the fleet can make with tasks in scope, and say what is still out of reach and why: an event's drop, a boss,
     the market.
   - Pieces whose source stays outside the core's scope leave the pool before the solve, each named, as S10-10 does.
D. **The bar**, at the W of E, `defaults` and `even`, 28 days:
   1. **No worse than season 9's line at every combat level the s9 run reaches.** In `defaults`: 30 by 8.5, 35 by 12,
      36 by 13. In `even`: 30 by 15.5, then s9's own days (S10-05's `day0.md` and `day0.json`).
   2. Both shapes past 36 by day 28. The 1st at 40 by day 21 is the stretch.
   3. The crafts at the 1st's 30: B's bar.
   4. `none` at most 2 h a hero a day.
   5. Points on day 28 at least s9's − 2: 42 in `defaults`, 34 in `even`.
   6. The speed bars of `baseline.md`.

   If the bar is not met, do not bend the core to it. Report the first stall against s9's line, with its goal, cause
   and class, and what part 12 still lacks.
E. **`W`.** One run each at W ∈ {3, 4, 6}, in both shapes. S10-10 showed that the hour's shift changes nothing, so
   there is no second run. The pick is the best by D. Rewrite `own/core-w.md` with this curve on top and the older
   curves below it as history.
F. **The checks and the reference.**
   - `check-s10-core` gets A's properties.
   - `check-s10-day0` keeps its 3-day bars.
   - `docs/arch/s10.md`: the price of a wall, the look-ahead, tasks as a source.
   - `docs/arch/planner/tasks.md` and `outlook.md`: one line each, if a seam was needed.
   - `design.md`: part 12's amendment, and each difference of the code from it.

## Rules
- **Season 9's decisions stay the same.** `s9-decisions.mts --compare` against this task's starting commit: every row
  identical. The 3-day sha256 at the end equals the one taken at the start.
- Files this task may change:
  - `src/plan/s10/**`;
  - `src/plan/planner/{tasks,forward,types}.ts`, only for C's seam;
  - `scripts/season/day0.mts`, `scripts/check-s10-*.mts`;
  - `docs/arch/{s10,outlook}.md`, `docs/arch/planner/tasks.md`, `docs/season10/{design.md,own/core-w.md}`,
    `docs/tasks.md`.
- No `engine` line; `stage.json` is not edited. No request to the game. The live service is not started, stopped or
  restarted; nothing is written under `logs/` or `.ammo/`; nothing is built into `dist/`. No new dependency.
- Scratch goes to `D:\Temp`. A scratch worktree has its own copy of `node_modules`.
- `docs/season10/README.md` and the planning chat's files are read, not edited.

## The proof
1. D's table at the picked W: s10 against s9's line level by level (the day of each of 25, 30, 35, 36 and 40 for the
   1st, 3rd and 5th), the crafts at the 1st's 30, `none`, points on days 7, 14 and 28, with S10-10's W 4 beside it.
2. A's checks; the formula in part 12.
3. B's `L`, and the crafts' days to 20, 25 and 30 against the fighters' days to 25 and 30.
4. C: whether the forward model plays tasks (and the seam if one was needed); the 35–39 sets now makeable; what stays
   out of reach.
5. The speed table; the 42 fixtures: a step for every decision, no throw.
6. Season 9 unchanged: every row identical, and the sha256.
7. The gate: `npm run typecheck`, `npm run check` (all), `npm run check -- check-docs`.
8. One commit, staged by path, pushed to `origin/rework`: `S10-11: the wall priced and seen ahead`.

## Report
`tasks/S10-11-the-wall-priced-and-seen-ahead.report.md`, **at most 45 lines**:
- Summary: the bar, line by line; the picked W and `L`; **restart needed: no** (or yes, if C's seam changed what the
  service runs, though season 9 plays the same).
- 1's table in short.
- What C found about tasks, and the sets.
- The first stall against s9's line, if any.
- Where the code differs from part 12.
- Files.

Add its row to `docs/tasks.md` as `| S10-11 | … |`.
