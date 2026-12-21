# The weight W of season 10's core (S10-11)

The walls priced by the hours their roots wait, the next milestone's wall seen ahead (L = 10) and the tasks as a source
(`docs/arch/s10.md`, `design.md` part 12) played by `scripts/season/day0.mts --core s10 --w <W>` from S10-05's day-0 World
(`logs/world/2026-12-18.json`'s), 28 days, shapes `defaults` and `even`, W ∈ {3, 4, 6}, one run each (S10-10: a run an hour later
crosses every level on the same tenth of a day). Six runs at once, below normal priority, on 12-21; season 9's line played again
beside them (its `defaults` day lines `d7d8af9e…`, `baseline.md`'s).

## The curve
Days are season days (decimal, day 1 = 10-31), the k-th character's first at that combat level ("—": not by day 28). Crafts:
the best holder's weapon-, gear- and jewelrycrafting when the 1st first stood at 30. `none`: a hero's mean hours a day of steps
serving no goal (Fi First, Se Second, Th Third, Fo Fourth, Fi Fifth). Seconds beside five other runs; the day lines' sha256.
S10-10's rows from its table (n/r: not read there).

| W | shape | 1st 25 / 30 / 35 / 36 / 40 | 3rd | 5th | crafts at the 1st's 30 | points d7 / d14 / d28 | combat d28 | none h a hero a day: max (each) | steps | s | day lines |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 3 | defaults | 10.4 / 13.7 / 19.8 / 20.7 / 26 | 21.2 / 28.9 / — / — / — | — | 18/18/19 | 13 / 31 / 53 | 44/30/26/19/43 | 3.0 (Fi 2.9 Se 0.0 Th 0.0 Fo 0.0 Fi 3.0) | 4633 | 1447 | f0defbd1 |
| 3 | even | 13.5 / 17.2 / 24.9 / 25.9 / — | 13.5 / 17.5 / 27.9 / — / — | 13.6 / 19.4 / 28.5 / — / — | 11/16/26 | 8 / 21 / 38 | 35/35/35/38/39 | 2.3 (Fi 0.0 Se 0.0 Th 0.0 Fo 1.3 Fi 2.3) | 3854 | 1418 | ac180cf4 |
| **4** | defaults | 6.3 / 9.4 / 17.2 / 17.7 / — | — | — | 19/17/17 | 20 / 31 / 45 | 39/19/18/20/39 | 6.1 (Fi 6.1 Se 0.0 Th 0.0 Fo 0.0 Fi 5.9) | 3640 | 584 | 797560fb |
| **4** | even | 7.6 / 11.7 / 21.7 / 23 / — | 7.8 / 11.9 / 22.2 / 24.8 / — | 7.9 / 12.7 / 24.1 / 28.5 / — | 10/16/15 | 15 / 15 / 29 | 36/36/36/38/38 | 0.3 (Fi 0.0 Se 0.0 Th 0.3 Fo 0.2 Fi 0.0) | 3650 | 1134 | 0b4d3873 |
| 6 | defaults | 6.5 / 9.9 / 18.8 / 19.4 / — | — | — | 10/10/13 | 18 / 28 / 43 | 39/22/18/20/39 | 6.1 (Fi 6.1 Se 0.0 Th 0.0 Fo 0.0 Fi 5.7) | 4010 | 529 | 6e73fac3 |
| 6 | even | 7.8 / 12.8 / 26.1 / 26.9 / — | 8.6 / 12.9 / 26.7 / — / — | 8.7 / 18.5 / 28.2 / — / — | 14/16/12 | 15 / 16 / 29 | 35/35/36/35/36 | 2.9 (Fi 0.0 Se 0.0 Th 2.9 Fo 0.0 Fi 1.4) | 3710 | 938 | 5c6a9131 |
| s9 | defaults | 5.5 / 8.5 / 12.9 / 13.7 / — | 17.9 / — / — / — / — | — | 20/24/17 | 16 / 23 / 44 | 36/24/21/25/36 | not counted | 3623 | 367 | d7d8af9e |
| s9 | even | 10.9 / 15.5 / — / — / — | 12.1 / 16.9 / — / — / — | 13.3 / 20.9 / — / — / — | 13/18/12 | 6 / 17 / 36 | 30/31/32/31/31 | not counted | 2462 | 307 | 8d22cfcc |
| S10-10, 4 | defaults | n/r / 8.9 / 20.9 / 21.6 / — | — | — | 10/11/14 | 20 / 34 / 41 | 36/15/17/17/36 | 13.1 | 3404 | 309 | df3c6b6e |
| S10-10, 4 | even | n/r / 12.7 / 21.9 / 22.9 / — | n/r / 13.5 / n/r / 25.8 / — | n/r / 13.8 / n/r / 28 / — | 10/15/15 | 15 / 16 / 32 | 36/36/36/36/36 | 6.8 | 3518 | 715 | 9e556a95 |

Beside them, on the code before two of its parts (the better parent of a shared piece and the fleet's cut, `design.md` part 12's
differences): W 4 `defaults` 6.3 / 9.8 / 18.8 / 19.4 / **24.1** (44 on day 28, points 53, 1,855 s), `even` 8.8 / 13.0 / 22.9 /
23.8 / — (points 27); and 10 days of `defaults` with no look-ahead (`--ahead 0`): 25 on 5.7, 30 on **8.4**, crafts at 30 10/15/10
(L 10: 9.8, 14/15/15). One change of score moves a milestone by days (S10-08): 40 on 24.1 there, a stall at 39 here.

## The bar and the pick
- **No W meets the bar.** Season 9's line, level by level: every run trails it by hours at levels 6–11 (the opening, both shapes);
  `defaults`' 1st at 25 / 30 / 35 / 36 trails at every W (W 4: 6.3 / 9.4 / 17.2 / 17.7 against 5.5 / 8.5 / 12.9 / 13.7), and its
  3rd and 5th (workers, whom s9 fights to 24–25) stay under 20. `even` at W 4 and 6 is ahead of s9 at 25 and 30 for the 1st, 3rd and
  5th (s9 reaches no 35); at W 3 behind (30 on 17.2).
- Past 36 by day 28 in both shapes: W 3 (44; 39) and W 4 (39; 38); W 6 `even` stops at 36. 40: W 3 `defaults` alone (26.0).
- The crafts at the 1st's 30: under season 9's 20 / 25 / 18 at every W (best W 4 `defaults` 19/17/17, W 3 18/18/19).
- `none` ≤ 2 h: W 4 `even` alone (0.3); `defaults` W 4 and 6 at 6 h (the fighters at 39, below), W 3 at 3.
- Points on day 28 ≥ 42 / 34: W 3 both (53 / 38); W 4 and 6 in `defaults` (45, 43), not in `even` (29).
- **The pick: W = 4** (`book.ts BOOK.weight`, unchanged): the nearest to s9's line (the only W that meets it at 25 and 30 in `even`
  and that is within a day of it at 30 in `defaults`), both shapes past 36, the least `none` in `even`. W 3 has the points and the
  40, but is 4–5 days behind s9 to 30 in `defaults` and 1.7 in `even`.

## The stalls (W 4)
| shape | from | who | the goal | the cause | class |
|---|---|---|---|---|---|
| both | levels 6–11 | the 1st | `lvl:*:combat:10`, `:20` | a few hours behind s9 in the opening: phase 3's (tools, the first sets) | engine (phase 3) |
| defaults | day 9.4 to 14.7 | First, Fifth at 30 | `lvl:*:combat:35` | the chain (Skull Staff, Steel Ring, Skeleton Armor …; crafts 20) waits on its trainings: the holders take their own lane goals (fishing, mining, woodcutting 30 → 35, W over ~35 h) and achievements before them, which pay more an hour than the walled pair's price (W ÷ their ~100 h goal, pooled); the fighters, their chain's kills done, do `tasks_farmer` (74 h each) | engine (part 12: a lane goal's W is the size of its own goal) |
| defaults | day 22.3 on | First, Fifth at 39 | `lvl:*:combat:40` | no set of the pool ≤ 35: every level-30 piece waits on a level-24–30 monster's drop no fighter wins on its set (owlbear, cyclops, bandit lizard, the death knight's red cloth: `wait:depth`), the demon horn an event's; 24 h a day of the filler `tasks_coins_fan` (`none:filler`) | engine (depth: a drop's monster is a wall of its own) |
| even | day 11.7 to 21.7 | the five at 30 | `lvl:*:combat:35` | five sets of the level-20 tier: 120–150 h of kills each for the materials (Steel Ring ×10, Snakeskin Legs ×5 …) | engine (the board wore the level-30 tier) |

## S10-10: the walls' curve (history)

Phase 2's core (the walls, `docs/arch/s10.md`) played by `scripts/season/day0.mts --core s10 --w <W>` from S10-05's day-0 World
(`logs/world/2026-12-18.json`'s), 28 days, shapes `defaults` (First and Fifth fighters, three workers) and `even` (five
fighters), W ∈ {3, 4, 5, 6, 8}, two runs a W: the second's day-0 World an hour later (`--shift`). Twenty runs, four at a time,
below normal priority, on 12-18. W is what a level goal is worth in points against the achievements; every leaf it roots — a
wall's chain included — scores today's score × W.

### The curve
Days are the run's (decimal, day 1 its start; season days for the first run); "—": not by day 28. Crafts are the best holder's
weapon-, gear- and jewelrycrafting when the 1st first stood at 30. `none` is a hero's mean hours a day of steps serving no goal
(Fi First, Se Second, Th Third, Fo Fourth, Fi Fifth). Seconds beside three other runs; the day lines' sha256, first 8.

| W | shape | start | 1st 30 / 35 / 36 / 40 | 3rd 30 / 36 | 5th 30 / 36 | crafts at the 1st's 30 | points d7 / d14 / d28 | combat d28 | none h a hero a day: max (each) | steps | s | day lines |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 3 | defaults | 0 | 9.7 / 20.2 / 20.9 / — | — / — | — / — | 14/14/15 | 20 / 34 / 42 | 36/17/19/16/36 | 13.0 (Fi 13.0 Se 0.0 Th 0.0 Fo 0.0 Fi 10.5) | 3525 | 324.044 | 12c4edc3 |
| 3 | defaults | +1 h | 9.7 / 20.2 / 20.9 / — | — / — | — / — | 14/14/15 | 20 / 34 / 42 | 36/17/19/16/36 | 13.0 (Fi 13.0 Se 0.0 Th 0.0 Fo 0.0 Fi 10.5) | 3522 | 326.763 | b70fab76 |
| 3 | even | 0 | 12.9 / 22 / 22.7 / — | 13.3 / 27 | 15.4 / 27.6 | 10/16/3 | 15 / 20 / 34 | 36/36/36/36/36 | 8.0 (Fi 0.0 Se 0.0 Th 8.0 Fo 0.0 Fi 7.7) | 3847 | 618.186 | f3bc10f3 |
| 3 | even | +1 h | 12.9 / 22 / 22.7 / — | 13.3 / 27 | 15.4 / 27.6 | 10/16/3 | 15 / 20 / 34 | 36/36/36/36/36 | 8.0 (Fi 0.0 Se 0.0 Th 8.0 Fo 0.0 Fi 7.7) | 3843 | 617.501 | 1f015fb2 |
| 4 | defaults | 0 | 8.9 / 20.9 / 21.6 / — | — / — | — / — | 10/11/14 | 20 / 34 / 41 | 36/15/17/17/36 | 13.1 (Fi 12.4 Se 0.0 Th 0.0 Fo 0.0 Fi 13.1) | 3404 | 308.69 | df3c6b6e |
| 4 | defaults | +1 h | 8.9 / 20.9 / 21.6 / — | — / — | — / — | 10/11/14 | 20 / 34 / 39 | 36/15/17/17/36 | 13.1 (Fi 12.4 Se 0.0 Th 0.0 Fo 0.0 Fi 13.1) | 3401 | 307.366 | 5becdbf4 |
| 4 | even | 0 | 12.7 / 21.9 / 22.9 / — | 13.5 / 25.8 | 13.8 / 28 | 10/15/15 | 15 / 16 / 32 | 36/36/36/36/36 | 6.8 (Fi 0.0 Se 0.0 Th 6.8 Fo 6.3 Fi 0.0) | 3518 | 715.27 | 9e556a95 |
| 4 | even | +1 h | 12.7 / 21.9 / 22.9 / — | 13.5 / 25.8 | 13.8 / 28 | 10/15/15 | 15 / 16 / 32 | 36/36/36/36/36 | 6.8 (Fi 0.0 Se 0.0 Th 6.8 Fo 6.3 Fi 0.0) | 3515 | 715.208 | 9282c33d |
| 5 | defaults | 0 | 9.8 / — / — / — | — / — | — / — | 11/12/15 | 21 / 34 / 39 | 30/15/14/9/30 | 16.5 (Fi 16.5 Se 0.0 Th 0.0 Fo 0.0 Fi 16.4) | 2954 | 200.388 | 76d84173 |
| 5 | defaults | +1 h | 9.8 / — / — / — | — / — | — / — | 11/12/15 | 21 / 34 / 39 | 30/15/13/9/30 | 16.5 (Fi 16.5 Se 0.0 Th 0.0 Fo 0.0 Fi 16.4) | 2951 | 199.715 | b4c84c78 |
| 5 | even | 0 | 13.8 / 25.1 / 25.9 / — | 14.2 / 28.3 | 16.3 / — | 10/16/15 | 11 / 17 / 30 | 35/35/36/36/36 | 7.4 (Fi 0.0 Se 0.0 Th 7.4 Fo 4.7 Fi 0.0) | 3509 | 719.12 | 5a397522 |
| 5 | even | +1 h | 13.8 / 25.1 / 25.9 / — | 14.2 / 28.3 | 16.3 / — | 10/16/15 | 11 / 17 / 30 | 35/35/36/36/36 | 7.4 (Fi 0.0 Se 0.0 Th 7.4 Fo 4.7 Fi 0.0) | 3506 | 721.861 | 208b41a2 |
| 6 | defaults | 0 | 10.1 / 18.5 / 19.2 / — | — / — | — / — | 14/14/15 | 16 / 34 / 40 | 36/19/17/17/36 | 12.0 (Fi 11.2 Se 0.0 Th 0.0 Fo 0.0 Fi 12.0) | 3368 | 289.628 | f4f9ec01 |
| 6 | defaults | +1 h | 10.1 / 18.5 / 19.2 / — | — / — | — / — | 14/14/15 | 16 / 34 / 40 | 36/19/17/17/36 | 12.0 (Fi 11.2 Se 0.0 Th 0.0 Fo 0.0 Fi 12.0) | 3364 | 290.819 | 2af275da |
| 6 | even | 0 | 12.9 / 24.4 / 25.4 / — | 13.2 / 28.3 | 13.3 / — | 10/16/11 | 13 / 15 / 30 | 35/35/36/36/36 | 7.1 (Fi 0.0 Se 0.0 Th 7.1 Fo 5.8 Fi 0.0) | 3610 | 570.659 | c73e03fd |
| 6 | even | +1 h | 12.9 / 24.4 / 25.4 / — | 13.2 / 28.3 | 13.3 / — | 10/16/11 | 13 / 15 / 30 | 35/35/36/36/36 | 7.1 (Fi 0.0 Se 0.0 Th 7.1 Fo 5.8 Fi 0.0) | 3603 | 568.1 | b0c844b2 |
| 8 | defaults | 0 | 14.4 / 20.4 / 21.1 / — | — / — | — / — | 10/16/18 | 11 / 33 / 38 | 36/9/9/9/36 | 11.2 (Fi 11.2 Se 0.0 Th 0.0 Fo 0.0 Fi 10.5) | 3402 | 239.811 | aa326508 |
| 8 | defaults | +1 h | 14.4 / 20.4 / 21.1 / — | — / — | — / — | 10/16/18 | 11 / 33 / 38 | 36/9/9/9/36 | 11.2 (Fi 11.2 Se 0.0 Th 0.0 Fo 0.0 Fi 10.5) | 3400 | 239.908 | 16354c9f |
| 8 | even | 0 | 13.4 / 24 / 24.9 / — | 14.3 / 25.6 | 16.2 / 25.9 | 10/17/13 | 13 / 16 / 24 | 36/36/36/36/36 | 8.9 (Fi 0.0 Se 7.3 Th 8.9 Fo 6.3 Fi 0.0) | 3186 | 586.631 | 2dcd5225 |
| 8 | even | +1 h | 13.4 / 24 / 24.9 / — | 14.3 / 25.6 | 16.2 / 25.9 | 10/17/13 | 13 / 16 / 24 | 36/36/36/36/36 | 8.9 (Fi 0.0 Se 7.3 Th 8.9 Fo 6.3 Fi 0.0) | 3185 | 591.257 | 62926570 |

Beside it: s9 (S10-05) `defaults` 1st at 30 on 8.5, 36 on 13, no 40, 3rd and 5th under 30; `even` 1st at 30 on 15.5. S10-08 at W 4:
`defaults` 30 on 9.7, then 30 to day 18 and 36 from 22; `even` 30 on 15.1, all five at 30 to day 28. The board's fastest quarter
(`board/pace.json`): the 1st at 30 by day 11, 40 by 21, 50 by 36.

### The two runs of a W
They differ (2 to 7 steps a run, other day lines: the midnights move with the hour) but cross every combat level on the same
tenth of a day, with the same crafts at 30 and the same `none` to the tenth of an hour: the forward model is nearly
invariant under an hour's shift, so the second run says little more than the first. The plateau is read across the Ws.

### The bar and the pick
- No W passes part 12's bar. In both shapes at every W: the 1st reaches 36 on day 19–26 and nobody passes it (W 5 `defaults`
  stays at 30), none at 40, the crafts at the 1st's 30 at 10–14 / 11–17 / 3–18 against the board's 30 / 30 / 25, and 7–17 h of
  `none` a hero a day. `defaults`' 1st at 30 by day 8.5 at no W: 8.9 at W 4, 9.7 to 14.4 at the others.
- **The pick: W = 4** (`book.ts BOOK.weight`, unchanged), the best: the nearest to day 8.5 (8.9), both shapes at 36 (W 5
  `defaults` is not), the most points on day 28 after W 3 (41 and 32), and the least `none` in `even`. Not monotone: W 5 holds
  `defaults` at 30 to day 28, W 8 delays its 30 to day 14.4.
- The speed at W 4, alone: the 28-day `defaults` run 278.5 s (bar 15 min); `even` 715 s beside three runs.

### The stalls that stop it (W 4)
| shape | from | who | the goal | the cause | class |
|---|---|---|---|---|---|
| defaults | day 8.9 to 19.4 | First, Fifth at 30 | `lvl:*:combat:35` | their chain (the Tromatising Mask, Steel Ring, Skull Staff …) asks crafts 20, asked from day 12 and reached on 14.2 (weapon, jewelry) and 18.7 (gear): the workers' own lane goals (× W too: W cancels) and achievements outscore the chain's W ÷ (G + H1), H1 the road to 35 (~150 h); the fighters own no lane, so their chain's own leaves are kills alone — 12–13 h a day of `none:wall` | engine |
| defaults | day 21.6 on | First, Fifth at 36 | `lvl:*:combat:40` | no set of the pool (≤ 35) the fleet can make: every one asks the Tasks Trader's jasper or astralyte crystal or magical cure (tasks are left out of the core), an event's demon horn, a boss's orb or crown, or a monster nobody wins (`wait:depth:*`, `wait:cycle:death_knight_sword:death_knight`, …) | engine (the core's scope); model (no market) |
| even | day 12.7 to 18.4 | the five at 30 | `lvl:*:combat:35` | the same chain, First (a fighter) training weaponcrafting 20 and gearcrafting 25 at full weight, done by 17.9 | engine |
| even | day 22.9 on | the five at 36 | `lvl:*:combat:40` | as `defaults` at 36 | engine (scope); model |

## S10-08: phase 1's curve (history)

Phase 1's core (`src/plan/s10/`, `docs/arch/s10.md`) played by `scripts/season/day0.mts --core s10 --w <W>` from S10-05's day-0
World (`logs/world/2026-12-18.json`'s), 28 days, shapes `defaults` (First and Fifth fighters, three workers) and `even` (five
fighters), at W ∈ {0.5, 1, 2, 4, 8, 16}: twelve runs, four at a time, below normal priority, on 12-18. W is what a level goal
(a fighter's combat to the milestone, a holder's lane to its number) is worth in points against the achievements; every leaf it
roots scores today's score × W.

### The curve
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

### The bar and the pick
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

### The `none` hours at W = 4
`defaults`: First and Fifth 11.4 h a day each, the others 0. Every hour of it is the fighters' fallback (mining) at their
walls: 30 from day 9.7 to 18, 36 from day 21–22 (no admitted fight that gives XP, nothing their capabilities serve).
`even`: Third 10.6 h (the filler `the_planet_thanks_you`'s recycling, days 20–28), Fourth 9.8 h (the fallback), the others 0:
the five stand at the wall at 30 from day 21.

### The first stall: where `defaults` loses its 1.2 days
The fighters reach 20 on s9's day (3.7) and 25 a day earlier (5.4 against 5.5); then each level from 25 to 30 takes 20–25 h of
the XP pick, against s9's 25 → 30 in three days. Their sets are the crafts' tier: on day 7 the crafts stand at weaponcrafting
13, gearcrafting 15, jewelrycrafting 15 (s9's workers train theirs to `craftTarget` 30 in their rule `craft-ahead`). A craft's
lane goal is worth W over all its hours (13 → 30: 68–83 h by the atlas), which the workers' achievements (the gathering bundles,
`professional_*`) outscore. Class: **engine** (S10-05's B.3) — phase 2's propagation: the XP pick's rate → its set → the craft
levels → the trainings.

### The first stall past 30 (phase 2's input)
| shape | from | who | the goal | the cause | class |
|---|---|---|---|---|---|
| defaults | day 9.7 to 18 | First, Fifth at 30 | `lvl:First:combat:35`, `lvl:Fifth:combat:35` | no fight gives XP on their set at 30 (`bundleOf` wall 30); the pieces gear by need asks (Skull Staff, Tromatising Mask, Steel Ring: the crafts at 20; Snakeskin Legs Armor: gearcrafting 25) wait for crafts at 15/16/17 on day 10, 20/24/20 on day 14, gearcrafting 27 on day 18. Meanwhile `amateur_alchemist` (14 h), then the fallback | engine |
| defaults | day 22 on | First, Fifth at 36 | `lvl:*:combat:40` | the same wall a tier up: s9's wall at 36 (S10-05), crafts 21/30/26 on day 28 | engine |
| even | day 15.3 on, all five from day 21 | the five at 30 | `lvl:*:combat:35` | gearcrafting's holder is First, a fighter: its training is work outside its role (× 0.5) and its lane goal W ÷ its hours; it stands at 12–13 to day 28, under the pieces 30 asks (Tromatising Mask, Skeleton Armor and Pants: gearcrafting 20) | engine |
