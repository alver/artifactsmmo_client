# S10-10 — Phase 2, the walls: report
## Summary
From `origin/rework` c1c5444 (S10-09); no numbered task open beside it, no change under `src/plan/planner/` or `src/state/` (the planning chat's
`docs/decisions.md`, `docs/state.md`, `stage.json` left unstaged). The s9 3-day sha `b2da5c1c…ed4e762` first and last; the compare's base at c1c5444.
**The bar (part 12) at W 4, both runs: not met** — not bent to it (D):
1. `defaults`, the 1st at 30 by day 8.5: **8.9** in both runs (S10-08: 9.7). ✗
2. Both shapes past 30 (8.9; `even` 12.7) ✓; past 36 ✗: the 1st reaches 36 on 21.6 / 22.9, nobody passes it.
3. The crafts at the 1st's 30: 10 / 11 / 14 (`defaults`), 10 / 15 / 15 (`even`), against 30 / 30 / 25. ✗
4. The 1st at 40 by day 21: no 40. ✗ 5. Stalls classed `engine`: yes, below. ✗ 6. `none` a hero a day: 13.1 (`defaults`: First, Fifth `none:wall`), 6.8 (`even`). ✗
7. Speed ✓ (alone, as `baseline.md`): the first decision on a World median **6.3 s** (bar 21.3), the rest **23.1 ms** (bar 147); the 28-day `defaults`
   run **278.5 s** (bar 15 min). The 42 fixtures: a step for all 215 decisions, no throw.
**W = 4** kept (the best; none passes). **Season 9 unchanged:** 215 of 215 rows (`s9-decisions.mts --compare`), the sha at the end. **Restart needed: no**
(season 9 plays the same; the next restart picks up the seams). The gate: below, under Files.
| W 4 | 1st 30 / 35 / 36 / 40 | 3rd 30 / 36 | crafts at the 1st's 30 | points d28 | none max |
|---|---|---|---|---|---|
| `defaults`, run 1 / run 2 (+1 h) | 8.9 / 20.9 / 21.6 / — (both) | — | 10 / 11 / 14 | 41 / 39 | 13.1 |
| `even`, run 1 / run 2 | 12.7 / 21.9 / 22.9 / — (both) | 13.5 / 25.8 | 10 / 15 / 15 | 32 / 32 | 6.8 |
| s9 `defaults` / `even` (S10-05) | 8.5 / 12 / 13 / — (day lines); 15.5 | — ; 16.9 / — | 20 / 25 / 18 (day 8) | 44 / 36 | — |
| S10-08, W 4, `defaults` / `even` | 9.7, 36 from 22; 15.1 | — ; 15.6 / — | 13 / 15 / 15 (day 7) | 43 / 41 | 11.4 / 10.6 |
| board, fastest quarter | 30 by 11, 40 by 21 | — | 30 / 30 / 25 (A) | 59 | — |
## C's curve in short (`docs/season10/own/core-w.md`)
The 1st at 30 / 36, `defaults` · `even`; `none` max; points d28: W 3 9.7/20.9 · 12.9/22.7, 13.0 · 8.0, 42 · 34; **W 4 8.9/21.6 · 12.7/22.9, 13.1 · 6.8,
41 · 32**; W 5 9.8/— · 13.8/25.9, 16.5 · 7.4, 39 · 30; W 6 10.1/19.2 · 12.9/25.4, 12.0 · 7.1, 40 · 30; W 8 14.4/21.1 · 13.4/24.9, 11.2 · 8.9, 38 · 24.
Not monotone (W 5 holds `defaults` at 30). A W's two runs differ by 2–7 steps and their day lines, but cross every level on the same tenth of a day.
## The first wall crossed (W 4, the road's `serves`)
- `defaults`: First and Fifth at 30 from day 8.9. The set: Tromatising Mask, Steel Ring, Skull Staff, Adventurer Pants, Iron Shield, Skeleton Armor and
  Pants, Steel Helm and Boots, Hard Leather Pants. Craft levels: jewelrycrafting 20 (Fourth) and weaponcrafting 20 (Second) asked 12.0, reached 14.2;
  gearcrafting 20 (Third) asked 12.6, reached 18.7. Trainings: fire bow ×92, iron dagger ×55, air ring ×50, leather boots ×50, leather hat ×64. Past 30: 19.4.
- `even`: at 26 (day 9.1) gearcrafting 15 for First, a fighter (full weight), and jewelrycrafting 15 for Third, reached 9.5 / 9.4, past 26 on 10.4. At 30
  (12.7): weaponcrafting 20 and gearcrafting 25 for First, asked 13.9, reached 17.9 / 15.3 (fire bow ×145, leather hat ×61); Fifth past 30 on 18.4.
## Where the code differs from part 12 (said in `design.md`)
`wallRoad` takes the milestone as its end and solves the first wall alone; what the fleet cannot make leaves the pool before the solve (every cut named),
not one round at a time; a training's kills priced at whoever hunts them (`even` had no priced gearcrafting recipe at 18); the role's weight 1 under any
fighter's combat goal; the food's horizon the milestone, not with the chain's set; no director's `Stage`; the speed bounds (the solve keyed on the pool, the
monsters' bound). Not foreseen: at 36 no set of the pool is makeable — the Tasks Trader's crystals and cure (tasks are left out), demon horn, a boss's drop
or a monster nobody wins; the chain's W ÷ (G + H1), H1 ~150 h to the milestone, loses to the achievements and, W cancelling, to the workers' lane goals;
a `defaults` fighter owns no lane, so its own chain is kills alone (`none:wall`); the wall at 30 is seen only once every fighter stands at 30 (crafts lag).
## What phase 3 should take first
1. In the fake game from an empty account: tasks and coins as a chain's leaves, and the exchange (past 36 the tier asks the Tasks Trader's crystals and cure;
the board bought 9–15% of its pieces) — neither is in the forward model, and nothing passes 36 without them.
2. A walled fighter's hours (no lane of its own: 12–13 h a day idle while the chain waits on the workers' lane goals). 3. Crafts ahead of the wall (the
board's 30 / 30 / 25 at the first 30). Then tools, bags and expansions.
## Files
`src/plan/s10/walls.ts` (new), `{index,order,goals}.ts`; `src/plan/planner/{gear,train,consumables,types}.ts`; `scripts/season/day0.mts`, `scripts/check-s10-{core,day0}.mts`;
`docs/arch/{s10,gear}.md`, `docs/arch/planner/{training,food}.md`, `docs/season10/{design.md,own/core-w.md}`, `docs/tasks.md`. Gate: typecheck clean; `npm run check` 256 of 256 ok (1,109 s); `check-docs` ok.
