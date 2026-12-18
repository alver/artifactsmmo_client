# The weight W of season 10's core (S10-08)

Phase 1's core (`src/plan/s10/`, `docs/arch/s10.md`) played by `scripts/season/day0.mts --core s10 --w <W>` from S10-05's day-0
World (`logs/world/2026-12-18.json`'s), 28 days, shapes `defaults` (First and Fifth fighters, three workers) and `even` (five
fighters), at W ∈ {0.5, 1, 2, 4, 8, 16}: twelve runs, four at a time, below normal priority, on 12-18. W is what a level goal
(a fighter's combat to the milestone, a holder's lane to its number) is worth in points against the achievements; every leaf it
roots scores today's score × W.

## The curve
Days are season days (decimal, day 1 = 10-31), the first the k-th character stood at that combat level ("—": not by day 28);
points at the end of days 7, 14 and 28; the five's combat on day 28; a hero's mean hours a day of steps serving no goal
(`none:<cause>`: Fi First, Se Second, Th Third, Fo Fourth, Fi Fifth); seconds of each run beside three others.

| W | shape | 1st 10/20/25/30 | 3rd 10/20/25/30 | 5th 10/20/25/30 | points d7 / d14 / d28 | combat d28 | none h a hero a day | steps | s |
|---|---|---|---|---|---|---|---|---|---|
| 0.5 | defaults | 1.5/24/24.9/26.5 | 16/28.2/—/— | 23.5/—/—/— | 15 / 24 / 44 | 30/30/21/20/17 | Fi 17.9 Se 0.2 Th 0.0 Fo 0.0 Fi 17.9 | 2833 | 192.659 |
| 0.5 | even | 2/19.4/21.7/27.3 | 2.2/19.6/22.3/28 | 2.4/19.8/23.6/— | 14 / 22 / 40 | 30/30/30/30/25 | Fi 0.0 Se 0.0 Th 0.0 Fo 9.6 Fi 11.9 | 2568 | 282.271 |
| 1 | defaults | 1.6/10.9/12.3/15.4 | 8.6/—/—/— | 26.5/—/—/— | 15 / 34 / 43 | 31/31/19/16/16 | Fi 14.6 Se 0.0 Th 0.0 Fo 0.0 Fi 15.6 | 3147 | 254.648 |
| 1 | even | 1.8/7/9.5/14.8 | 2.3/7.5/9.9/15.6 | 2.6/8.2/10.4/19.8 | 17 / 25 / 35 | 30/30/30/30/30 | Fi 0.0 Se 0.0 Th 10.4 Fo 11.9 Fi 10.3 | 2898 | 298.06 |
| 2 | defaults | 1.6/5.4/6.4/9.3 | 2.5/28.6/—/— | 5.7/—/—/— | 22 / 34 / 43 | 34/34/21/19/15 | Fi 13.9 Se 0.0 Th 0.0 Fo 0.0 Fi 14.1 | 3184 | 243.851 |
| 2 | even | 1.8/12.8/14.2/17.7 | 1.9/13.4/14.8/19.1 | 2/13.5/15.3/19.6 | 11 / 27 / 40 | 30/30/30/30/30 | Fi 0.0 Se 0.0 Th 0.9 Fo 13.5 Fi 14.5 | 2963 | 246.497 |
| 4 | defaults | 1.7/3.7/5.4/9.7 | 3.1/20.8/—/— | 19.3/—/—/— | 22 / 35 / 43 | 36/36/24/23/19 | Fi 11.4 Se 0.0 Th 0.0 Fo 0.0 Fi 11.4 | 3473 | 263.298 |
| 4 | even | 2.2/6.4/9.3/15.1 | 2.4/6.6/9.6/15.6 | 2.6/7.7/10.7/20 | 11 / 22 / 41 | 30/30/30/30/30 | Fi 0.0 Se 0.0 Th 10.6 Fo 9.8 Fi 0.0 | 2483 | 277.539 |
| 8 | defaults | 1.7/4.2/5.8/10 | 3.9/—/—/— | 17.8/—/—/— | 19 / 34 / 45 | 35/33/19/19/16 | Fi 11.3 Se 0.0 Th 0.0 Fo 0.0 Fi 11.2 | 3199 | 212.475 |
| 8 | even | 2.3/5.8/8.6/15.1 | 2.5/6.9/9.9/16.3 | 2.6/7.2/10.2/19.4 | 12 / 21 / 37 | 36/35/35/33/31 | Fi 0.0 Se 0.0 Th 5.0 Fo 6.1 Fi 0.0 | 3337 | 355.844 |
| 16 | defaults | 1.8/7.1/8.1/10.8 | 7.4/15.4/—/— | 8/—/—/— | 15 / 28 / 43 | 36/36/20/19/17 | Fi 13.5 Se 0.0 Th 0.0 Fo 0.0 Fi 12.3 | 3332 | 278.232 |
| 16 | even | 2.3/10.8/12.4/17.1 | 2.4/10.8/12.7/17.9 | 2.7/11.2/14.4/18.8 | 6 / 21 / 35 | 35/35/35/33/31 | Fi 0.0 Se 0.0 Th 6.5 Fo 6.4 Fi 0.0 | 3349 | 378.085 |
| s9 | defaults | 1.6/3.7/5.5/8.5 | 3.5/12.2/17.9/— | 4.7/14.2/—/— | 16 / 23 / 44 | 36/36/25/24/21 | not counted | 3,623 | 362 alone |
| s9 | even | 1.8/8.6/10.9/15.5 | 1.9/9.4/12.1/16.9 | 2.6/9.9/13.3/20.9 | 6 / 17 / 36 | 32/31/31/31/30 | not counted | | |
| board q1 | | 25 by 8, 30 by 11 (`board/pace.json`) | | | 25 by 13, 50 by 24 (points) | | | | |

## The bar and the pick
- The bar (the 1st at combat 30 no later than s9's lines, 8.5 in `defaults` and 15.5 in `even`) is met in `even` at W 1 (14.8),
  4 (15.1) and 8 (15.1); in `defaults` at no W: the nearest are W 2 (9.3, `even` 17.7) and W 4 (9.7).
- **No W meets it in both shapes.** The pick is the best: **W = 4** (`book.ts BOOK.weight`), which meets `even` and misses
  `defaults` the least of the Ws that meet `even` (by 1.2 days; W 8 by 1.5). Its points on day 28 are 43 (`defaults`, s9 44) and
  41 (`even`, s9 36), within the 5 allowed. Against the board's fastest quarter: `defaults` is ahead of it (25 on 5.4, 30 on 9.7),
  `even` behind (25 on 9.3, 30 on 15.1); W 8 is nearer it in `even` (25 on 8.6), and 8 and 16 alone take the `even` fleet past 30 by
  day 28 (36 and 35 to 31) — within noise of W 4 on the bar.
- The curve is not smooth: one W apart, a run's milestones shift by days (`even` at W 2: 20 on 12.8, at W 1 and 4 on 7.0 and 6.4).
  A small change of score reorders whole chains of steps, and walls are crossed or not on one piece. One run a W does not
  separate W 4 from W 8.

## The `none` hours at W = 4
`defaults`: First and Fifth 11.4 h a day each, the others 0. Every hour of it is the fighters' fallback (mining) at their
walls: 30 from day 9.7 to 18, 36 from day 21–22 (no admitted fight that gives XP, nothing their capabilities serve).
`even`: Third 10.6 h (the filler `the_planet_thanks_you`'s recycling, days 20–28), Fourth 9.8 h (the fallback), the others 0:
the five stand at the wall at 30 from day 21.

## The first stall: where `defaults` loses its 1.2 days
The fighters reach 20 on s9's day (3.7) and 25 a day earlier (5.4 against 5.5); then each level from 25 to 30 takes 20–25 h of
the XP pick, against s9's 25 → 30 in three days. Their sets are the crafts' tier: on day 7 the crafts stand at weaponcrafting
13, gearcrafting 15, jewelrycrafting 15 (s9's workers train theirs to `craftTarget` 30 in their rule `craft-ahead`). A craft's
lane goal is worth W over all its hours (13 → 30: 68–83 h by the atlas), which the workers' achievements (the gathering bundles,
`professional_*`) outscore. Class: **engine** (S10-05's B.3) — phase 2's propagation: the XP pick's rate → its set → the craft
levels → the trainings.

## The first stall past 30 (phase 2's input)
| shape | from | who | the goal | the cause | class |
|---|---|---|---|---|---|
| defaults | day 9.7 to 18 | First, Fifth at 30 | `lvl:First:combat:35`, `lvl:Fifth:combat:35` | no fight gives XP on their set at 30 (`bundleOf` wall 30); the pieces gear by need asks (Skull Staff, Tromatising Mask, Steel Ring: the crafts at 20; Snakeskin Legs Armor: gearcrafting 25) wait for crafts at 15/16/17 on day 10, 20/24/20 on day 14, gearcrafting 27 on day 18. Meanwhile `amateur_alchemist` (14 h), then the fallback | engine |
| defaults | day 22 on | First, Fifth at 36 | `lvl:*:combat:40` | the same wall a tier up: s9's wall at 36 (S10-05), crafts 21/30/26 on day 28 | engine |
| even | day 15.3 on, all five from day 21 | the five at 30 | `lvl:*:combat:35` | gearcrafting's holder is First, a fighter: its training is work outside its role (× 0.5) and its lane goal W ÷ its hours; it stands at 12–13 to day 28, under the pieces 30 asks (Tromatising Mask, Skeleton Armor and Pants: gearcrafting 20) | engine |
