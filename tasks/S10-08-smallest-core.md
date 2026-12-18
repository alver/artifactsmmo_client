# S10-08 — Phase 1: the smallest season core (new code; season 9's decisions unchanged)

**A task of the season line (`docs/season10/README.md`; `docs/season10/design.md`: phase 1 of part 7, principles P1, P2
and P5 of part 3, and the review in § 11). This is the first code of the season-10 core: `src/plan/s10/`, registered as
`s10` in `road.ts CORES`, played by `scripts/season/day0.mts --core s10`. It is never played live: no `engine` line is
written.

Its bar is the one S10-06's probe set. Season 9's scoring alone, with no roles, keeps all five at combat 19 from day 10
to day 21. Season 9's order with its default roles reaches the 1st character's 30 on day 8.5, and with five fighters on
day 15.5. The smallest core must play day 0 to combat 30 with **no stage**, no later than those lines, in both shapes:
- **the milestone's levels as goals**, against the achievements, with one weight between them tuned here (§ 11);
- **work taken by capability**, not by role (P2);
- **every step naming the goal it serves** (P5).
The walls past 30 are phase 2's, the opening's tools and expansions phase 3's, the book phase 4's, parties and events
phase 5's.**

Read first:
- `docs/season10/design.md`, whole: parts 3, 5, 7 and 11 closely; part 1's table for what is shared and how it is
  called;
- `docs/season10/own/baseline.md`, `docs/season10/own/day0.md` (S10-05: s9's lines, stalls and classes);
- `tasks/S10-07-seams.report.md` (the seams; `levelCand` left inside `rank`);
- `docs/arch/planner/core.md`, `order.md`, `needs.md`, `prices.md`, `training.md`, `docs/arch/outlook.md`;
- `src/plan/planner/{decide,types,road,forward,supply,targets,bundle,gear,cost,pick,reach,roles,stage}.ts`;
- `scripts/season/{day0,s9-decisions}.mts`.

## Where this starts
- The top of `origin/rework`: name it.
- **Not beside a numbered task that changes `src/plan/planner/` or `src/state/`.** If `tasks/` holds a numbered task
  without its report, or the tree has uncommitted changes there, stop and say so in one line. `src/plan/s10/` is this
  line's own. Stage only your own paths.
- Run `day0.mts --core s9 --shape defaults --days 3` first: its day lines' sha256 must still be `b2da5c1c…ed4e762`
  (`baseline.md`). If not, stop and say what changed.

## The work
A. **The core's skeleton**, in `src/plan/s10/`: pure, importing `src/plan/planner/*`, `src/plan/*` and `src/catalog`,
   nothing of `src/state/`.
   1. `index.ts` exports `rank10(name, world, free?, asCap?): Ranking`, which `road.ts CORES` registers as `s10`.
   2. `book.ts`: phase 1's minimal book, as a typed constant, not a file.
      - The milestones are the fighters' combat levels 10, 20, 25, 30, 35, 40, 45, 50; each is done when every fighter
        of the shape stands there.
      - The shape is read from `World.config.roles`, so `day0.mts`' shapes play as they are.
      - Phase 4 turns this into `book.json`; keep the type small and say what phase 4 will add.
   3. `goals.ts`: the goals of a decision.
      - **Level goals:** each fighter's combat to the current milestone; each lane holder's gathering and craft lanes to
        the lane level the shape implies. Season 9's `craftTarget` and `WORKER_CRAFT` are read as they are, and phase 2
        derives them.
      - **Achievement goals:** `targetsOf(world, true)`.
      - Each goal has an id (`lvl:First:combat:30`, `ach:<code>`), its points and its hours (today's `bundle.ts` and
        `cost.ts`).
      - A goal's open leaves are its work: kills, gathers, crafts, and the gear and supply needs its road has today
        (`gear.ts gearNeeds`, `supply.ts` parents). These are what `rank` builds today, through the exported builders.
   4. `order.ts`: the choice. Every leaf becomes a candidate for **every character that may do it**: `reach.ts
      admitted`, `gates.ts met`, its levels, the fight's floor and the `noXp` guard. No role filter, with two
      exceptions:
      - a gathering lane keeps one owner, as the shape names it (`design.md` P2);
      - the shape's role is a weight on the score, never a ban, and its value is said.

      The score is today's: points × fit ÷ hours against the deadline, `NEED_RATIO`, the chunk. Level goals are
      multiplied by `W`, the milestone weight (C). Ties are broken by the key, as `rank` breaks them.
   5. **The mechanics `rank` runs before any rule are kept as they are**: the bank's `bag`, `tidy` and `cut` steps
      when the bank asks for them (`bank.ts`), the set worn (`wearOf`), the food taken (`fightTake`), the brake and the
      flapping ceiling (the runtime's).
   6. **Left out, and said:** parties, raids, events' trips, the market's purchases, bids and offers, tasks and coins,
      offerings. The core returns no candidate of them. The `Ranking`'s other fields (`market`, `bids`, `sales`,
      `asked`) are empty, and `beat`, `cut` and `cutTop` are filled as season 9 fills them.
   7. `levelCand`, left inside `rank` by S10-07, is not lifted. The core writes its own level step, using `planLevel`
      and `wearOf`, and the report says where it differs.
B. **What a step serves.** `Reason.serves` is optional in `types.ts`: the root goal's id, or `none:<cause>` (filler,
   fallback, a mechanic: `bank`, `tidy`). `rank10` sets it on every step. `road` passes it into its step lines, and
   `day0.mts` counts each hero's `none` hours a day for s10 (P5). `rank` leaves it empty.
C. **The weight `W`.**
   1. Play `day0.mts --core s10` for 28 days, shapes `defaults` and `even`, at `W` ∈ {0.5, 1, 2, 4, 8, 16}: twelve
      runs, at most four in parallel, below normal priority.
   2. Pick the `W` that meets the bar in both shapes; among those, the one nearest the board's fastest quarter by day
      (`docs/season10/board/pace.json`: the 1st at 25 by day 8, 30 by 11) without losing more than 5 points by day 28
      against s9's lines (44 in `defaults`, 36 in `even`).
   3. Write the curve into `docs/season10/own/core-w.md`: for each `W`, the days of the 1st, 3rd and 5th to 10, 20, 25
      and 30, the points on days 7, 14 and 28, and the `none` hours.
   4. If no `W` meets the bar, do not bend the core to it. Report the best, and the first stall that stops it, with
      its goal and its cause, as S10-05's B.3 classes them.
D. **Speed** (`design.md` § 11, measured as `baseline.md` measures):
   - extend `s9-decisions.mts` with `--core <name>` (default `s9`), and run it for `s10` on the 42 fixtures;
   - the bars, against `baseline.md`'s s9 numbers:
     - the first decision on a World: median ≤ 3 × 7.1 s;
     - the rest: median ≤ 3 × 49 ms;
     - the 28-day `defaults` run at the picked `W`: ≤ 15 minutes.
   - A core over a bar says where the time goes and what it buys.
   - On the 42 fixtures (season 9's end-game Worlds), `rank10` must give a step for every character and throw nothing.
     Its steps are not judged here; tabulate their `serves` and kinds.
E. **The checks** (`docs/arch/checks.md`'s way, found by `npm run check` by name):
   - `check-s10-core.mts`, seconds: on the day-0 World and two fixtures, a step for each character, `serves` set,
     the same step twice;
   - `check-s10-day0.mts`: `day0.mts --core s10 --shape defaults --days 3` past combat 10 for the 1st, about 40 s.
   Both assert bars, not recorded outputs (`design.md` part 8).
F. **The reference.**
   - `docs/arch/s10.md` (new, ≤ 30,000 characters): what the core is, its files, its goals, the order, `W`, what it
     leaves out.
   - `CLAUDE.md`'s map gets one row for `src/plan/s10/`, with `planner.md` as its rule file and `docs/arch/s10.md` as
     its reference; `check-docs` holds its budget.
   - `.claude/rules/planner.md` gets one line: `src/plan/s10/` imports nothing of `src/state/`, and the planning chat
     does not edit it.
   - `docs/journal.md`'s `defect` line names the engine's case (S10-07's leftover).

## Rules
- **Season 9's decisions stay the same.** Shared files are touched only where B and E need them (`types.ts`,
  `road.ts`, `day0.mts`, `s9-decisions.mts`, the docs). `s9-decisions.mts --compare` against the starting commit must
  give every row identical, and the 3-day sha256 must stay `b2da5c1c…ed4e762`.
- No `engine` line in `stage.json`, which is not edited. The live service is not started, stopped or restarted;
  nothing is written under `logs/` or `.ammo/`; nothing is built into `dist/`. No request to the game. No new
  dependency.
- Scratch goes to `D:\Temp`. A scratch worktree has its own copy of `node_modules`.
- `docs/state.md`, `docs/decisions.md`, `docs/parked.md`, `docs/season-plan.md` and `docs/season10/README.md` are
  read, not edited. `docs/season10/design.md` is edited only where the code differs from it, each difference said.
- Where `design.md` and the code disagree, the code follows the design unless the design cannot work; then the report
  says why and what was done instead.

## The proof
1. The bar: `day0.mts --core s10` at the picked `W`, 28 days. The 1st at combat 30 no later than day 8.5 (`defaults`)
   and day 15.5 (`even`), with no stage. Beside it, the full pace table against s9's lines and the board's, as
   `day0.md` B.1 lays it.
2. C's curve, and the `none` hours a hero a day at the picked `W`.
3. D's speed table, and the 42 fixtures: a step everywhere, no throw.
4. Season 9 unchanged: 215 of 215, and the sha256.
5. The gate: `npm run typecheck`, `npm run check` (all), `npm run check -- check-docs`.
6. One commit, staged by path, pushed to `origin/rework`: `S10-08: the smallest season core`.

## Report
`tasks/S10-08-smallest-core.report.md`, **at most 45 lines**:
- Summary: the bar met or not, in both shapes; the picked `W`; the speed against the bars; **restart needed: no**
  (nothing that plays changes; the s10 code loads but is not called).
- C's curve in short.
- The first stall in each shape past 30, with its goal and class: phase 2's input.
- Where the code differs from `design.md`.
- What phase 2 should take first.
- Files.

Add its row to `docs/tasks.md` as `| S10-08 | … |`.
