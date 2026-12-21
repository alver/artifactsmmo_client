# S10-11 — Phase 2b, the wall priced and seen ahead, tasks as a source: report
## Summary
From `origin/rework` b3bb47f (122); every numbered task has its report, nothing uncommitted under `src/plan/planner/` or `src/state/` (the planning
chat's task file left unstaged). The s9 3-day sha `b2da5c1c…ed4e762` first and last (no change since S10-10: `baseline.md` stands); the compare's base at b3bb47f.
**The bar (D) at W 4: not met** — not bent to it:
1. Season 9's line: ✗ in `defaults` (the 1st's 25/30/35/36 below; its 3rd and 5th, workers, under 20 where s9 fights them to 24–25); ✓ in `even` at 25
   and 30 for the 1st, 3rd and 5th (s9 reaches no 35). Level by level both shapes trail s9 by hours at levels 6–11 (the opening).
2. Past 36 by day 28 ✓ both (`defaults` 39/39, `even` 36–38); the 1st at 40 by day 21 ✗ (W 3 `defaults` 26.0; a W 4 run before two fixes 24.1).
3. The crafts at the 1st's 30 ✗: 19/17/17 (`defaults`), 10/16/15 (`even`) against s9's 20/25/18. 4. `none` ≤ 2 h: `even` 0.3 ✓, `defaults` 6.1 ✗.
5. Points on day 28: `defaults` 45 ✓ (≥ 42), `even` 29 ✗ (≥ 34). 6. Speed ✓ alone: the first decision on a World median **8.6 s** (bar 21.3), the rest
   **133.6 ms** (bar 147); the 28-day `defaults` run **514.8 s** (bar 15 min). The 42 fixtures: a step for all 215 decisions, no throw.
**W = 4** kept, **L = 10** (`BOOK.ahead`). **Season 9 unchanged:** 215 of 215 rows identical (`s9-decisions.mts --compare`), the sha at the end. **Restart needed: no** (scripts alone play s10; no `planner/` change).
## 1's table (W 4 · S10-10 W 4 · s9; `core-w.md` has all six runs)
| | 1st 25/30/35/36/40 | 3rd 25/30 | 5th 25/30 | crafts at the 1st's 30 | none max | points d7/d14/d28 |
|---|---|---|---|---|---|---|
| `defaults` | 6.3/9.4/17.2/17.7/— · n/r/8.9/20.9/21.6/— · 5.5/8.5/12.9/13.7/— | —/— · — · 17.9/— | — | 19/17/17 · 10/11/14 · 20/24/17 | 6.1 · 13.1 · — | 20/31/45 · 20/34/41 · 16/23/44 |
| `even` | 7.6/11.7/21.7/23/— · n/r/12.7/21.9/22.9/— · 10.9/15.5/—/—/— | 7.8/11.9 · n/r/13.5 · 12.1/16.9 | 7.9/12.7 · n/r/13.8 · 13.3/20.9 | 10/16/15 · 10/15/15 · 13/18/12 | 0.3 · 6.8 · — | 15/15/29 · 15/16/32 · 6/17/36 |
- **A** (part 12): a root's price P = G ÷ H points (G its chain's hours, H its goal's hours past the wall at the better of its rate before it and with the
  set) over G, t hours off × G ÷ (G + t); a node the more of Σ P ÷ (own + Σ (G − own)) and each root's own rate. `check-s10-core` (copper sets banked, First
  and Fifth at 15, their wall): every walled chain's node ≥ its goal's rate before the wall (0.144 vs 0.023 × W) and `choose` takes it against every
  achievement and lane goal set just under; a shared piece 0.0514 (the formula) > 0.0352 alone; at 14 (t 21.8 h) nobody walled, 0.0268 < 0.0514.
- **B**, L = 10: the board's crafts stood on a band's floor when its first fighter entered it (30/30/25 at 30), so they climbed in the band before. The
  crafts' first day to 20 / 25 (weapon, gear, jewelry): `defaults` 14.2/12.9/14.2 · 18.9/18.5/—, the 1st at 25 on 6.3 and 30 on 9.4; `even`
  17.6/13.3/17.7 · 25.2/14.4/25.9, 7.6 / 11.7 (s9 `defaults` 7.8/5.1/9.4 · 14.4/8.9/—); none to 30. Ten days with `--ahead 0`: 30 on 8.4, crafts 10/15/10.
## C: tasks
- The forward model plays them already, no seam: a task step (held or drawn, worked, turned in: coins banked, `task:` counted toward `tasks_farmer`), a
  visit's draw and cancel (`tasks.ts playVisit`), a buy paid in coins. s10 takes them now: an achievement's task steps, `src:tasks_coin` as `coinCandFor`
  (`monstersTask`, `startVisit`, `cancelOf`), the trade a buy step; no task for a fighter with an XP pick.
- The Tasks Trader stands behind `tasks_farmer` (100 tasks, 195 h): a set through it is solved on the World with the gate met and taken where G + the gate
  + H1 beats the set without. W 4: done on 15.7 (`defaults`, by the walled fighters) and 25.8 (`even`), then 48 and 57 trades (Jasper ×36 / ×44 …).
- The board's 35–39 pieces (its 20 most worn): 3 ask the Trader (Greater Dreadful Staff a Jasper Crystal; Gold Shield, Lizard Boots a Cure); all 17
  crafted ask gold bars and level-24–30 monsters' drops (owlbear, imp, cyclops, bandit lizard, vampire, the death knight's red cloth): on day 19 (the 1st
  at 37) only the Gold Ring is makeable, on day 28 of the run that reached 44 all 20. Out of scope: the demon horn (`portal_demon`), bosses' drops, the market.
## The first stall against s9's line (W 4)
- Levels 6–11, both shapes, hours behind (`lvl:*:combat:10`): the opening — engine, phase 3's. `defaults`, days 9.4 → 14.7, First and Fifth at 30 (`lvl:*:combat:35`): the chain (Skull Staff, Steel Ring, Skeleton Armor …, crafts 20) waits on its
  trainings while the holders take their lane goals (fishing, mining, woodcutting 30 → 35, W over ~35 h) and achievements, which pay more an hour than the
  pair's price (W ÷ their ~100 h goal, pooled). Engine. **Part 12 lacks** a common unit: a lane goal is worth W whatever its size, so a holder's short
  lane outprices any fighter's wall (a level's worth, or a lane's as what it opens). Then at 39 (day 22.3) no set of the pool ≤ 35: the level-30 pieces
  wait on drops of monsters no fighter wins on its set (`wait:depth`); four steps do not unroll a drop's monster as a wall; 24 h a day of the filler.
## Where the code differs from part 12 (said in `design.md`)
The pool's cut judged once a World on the shape's first fighter; a piece both gear by need and a chain ask is the better-scored parent's (the look-ahead
took the road's pieces: 30 on 9.8, with the rule 9.4); the gate's coins not credited against its tasks; no task step for a fighter with an XP pick; pooled
as written, a shared node that is most of its chain scores near n × a root's rate, a small one near one (`tasks_farmer` outscored the trainings it gated).
## Files
`src/plan/s10/{book,walls,order,index}.ts`; `scripts/season/day0.mts` (`--ahead`), `scripts/check-s10-core.mts`; `docs/arch/s10.md`, `docs/season10/{design.md,own/core-w.md}`, `docs/tasks.md`. No change under `src/plan/planner/`. Gate: typecheck clean; `npm run check` 263 of 263 ok (851 s); `check-docs` ok.
