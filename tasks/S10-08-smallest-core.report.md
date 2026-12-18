# S10-08 — Phase 1, the smallest season core: report

## Summary
- From `origin/rework` cbd8f3c (S10-07), no numbered task open beside it (099: superseded); the s9 3-day sha `b2da5c1c…ed4e762` first. The core:
  `src/plan/s10/` (`index.ts rank10`, `book.ts`, `goals.ts`, `order.ts`), registered as `s10` in `road.ts CORES`, played by `day0.mts --core s10` only.
- **The bar: met in `even`, missed in `defaults`.** At the picked **W = 4** the 1st is at combat 30 on day **15.1** in `even` (bar 15.5) and **9.7** in
  `defaults` (bar 8.5: 1.2 days late), with no stage. No W of 0.5–16 meets both (`defaults`' best, 9.3 at W 2, takes `even` to 17.7); not bent to it
  (C.4). Points on day 28: 43 (`defaults`, s9 44), 41 (`even`, s9 36).
- **Speed** (each alone, as `baseline.md`): the first decision on a World, median **6.5 s** (bar 21.3); the rest **45.8 ms** (bar 147); the 28-day
  `defaults` run at W 4 **243 s** (bar 15 min; s9 362). The 42 fixtures: a step for all 215 decisions, no throw.
- **Season 9 unchanged:** 215 of 215 rows (`s9-decisions.mts --compare`, the starting tree as base); the 3-day sha `b2da5c1c…ed4e762` at the end.
  **The gate:** `npm run typecheck` clean; `npm run check` 256 of 256 (902 s; `check-s10-core` 24.5 s, `check-s10-day0` 45.5 s); `check-docs` ok. **Restart needed: no**
  (nothing that plays changes; the s10 code loads but is not called).
## C's curve in short (`docs/season10/own/core-w.md`)
| W | 0.5 | 1 | 2 | 4 | 8 | 16 |
|---|---|---|---|---|---|---|
| the 1st at 30, `defaults` / `even` (day) | 26.5 / 27.3 | 15.4 / 14.8 | 9.3 / 17.7 | 9.7 / 15.1 | 10.0 / 15.1 | 10.8 / 17.1 |
| points on day 28, `defaults` / `even` | 44 / 40 | 43 / 35 | 43 / 40 | 43 / 41 | 45 / 37 | 43 / 35 |
- Under 2 the achievements hold the fighters back (W 0.5: the 1st at 20 on day 24); past 4 nothing gains. Not smooth (`even` at 2): one run a W does
  not separate 4 from 8 (8 is nearer the board's q1 in `even`; 8 and 16 alone take `even` past 30 by day 28).
- `none` at W 4, hours a hero a day: `defaults` First and Fifth 11.4 (fallback at their walls), the rest 0; `even` Third 10.6 (filler), Fourth 9.8
  (fallback), the rest 0. Fixtures: 117 steps serve `ach:`, 51 `lvl:`, 35 `none:tidy`, 10 `none:fallback`, 1 `none:bank`, 1 `none:cut`.
## Where `defaults` loses 1.2 days, and the first stall past 30 (phase 2's input; all three class **engine**, S10-05 B.3)
- To 30: on time to 25 (5.4, s9 5.5), then 20–25 h a level on the XP pick, on the crafts' tier (13/15/15 on day 7; s9's workers train to `craftTarget`
  30 by rule). A craft's lane goal is W over all its hours (13 → 30: 68–83 h), so the achievements outscore it.
- `defaults`, day 9.7–18: First and Fifth at 30 (`lvl:*:combat:35`), no fight gives XP on their set; gear by need asks Skull Staff, Tromatising Mask,
  Steel Ring (crafts 20), Snakeskin Legs Armor (gearcrafting 25); the crafts stand at 15/16/17 on day 10. Then s9's wall at 36 from day 22.
- `even`, day 15.3 on (all five from 21): at 30 (`lvl:*:combat:35`); gearcrafting's holder is First, a fighter: its training is outside its role (× 0.5),
  its lane goal W over its hours; it stays at 12–13 to day 28, under the pieces 30 asks (gearcrafting 20).
## Where the code differs from `design.md` (said there: part 3 P5, parts 5, 8)
- No `director.ts`: the milestone is `book.ts milestoneOf`, nothing written into `World.stages`; the book is `book.ts`, a typed constant.
- `day0.mts` counts `serves` (the road's steps carry it), not `road`; `check-s10-day0` plays `defaults` alone, its `none` bar 2 h a hero a day.
- Open in the design, chosen (`docs/arch/s10.md`): a level goal is one goal worth W points, pro rata to a wall; a lane goal is s9's `craftTarget`; the role's
  weight 0.5; a craft anyone's with its level (s9's `mayCraft` keeps gear crafts to the holder); the no-XP guard only while a fighter has an XP pick, as
  `rank`'s — first written without it, it walled all five `even` fighters at 18 for want of feathers, fixed before the sweep; a coin trade left out.
- Against `rank`: its own level step (no stage cap, no `xpPick`); no tiers, `first` or `free` pass; what is left out: `docs/arch/s10.md`.
## What phase 2 should take first
1. The crafts behind the fighters' sets (P1): the XP pick's rate → its set → the craft levels → the trainings, at the root's score — the one cause of all
   three stalls and of the 1.2 days; a holder that fights (`even`) must not lose its training to the role's weight.
2. The walls' hours: 10–11 h of `none` a walled hero a day; the fallback mines in a lane another owns (counted; a `shortcut:` in `index.ts`).
3. The road's food sized to its end: Cooked Bass ×11,306 asked in `defaults`, days 10–18 (S10-05 B.3 #7). Then W again, two runs a W.
## Files
`src/plan/s10/{index,book,goals,order}.ts` (new); `src/plan/planner/{types,road}.ts`; `scripts/season/{day0,s9-decisions}.mts`; `scripts/check-s10-{core,day0}.mts`
(new); `docs/arch/s10.md` (new), `docs/arch/README.md`, `docs/season10/own/core-w.md` (new), `docs/season10/design.md` (three notes; the planning chat's
uncommitted edits left unstaged), `docs/journal.md`, `docs/tasks.md`, `CLAUDE.md`, `.claude/rules/planner.md`.
