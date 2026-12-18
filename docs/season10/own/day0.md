# Day 0 in the outlook

S10-05, written by `scripts/season/day0.mts` from `logs/world/2026-12-18.json`'s day-0 World (assumptions at the end of the run table's notes). A probe, not a verdict: the forward model has no bank slots, market, merchants or offerings (`docs/arch/outlook.md`). Board cells: best/q1/median of `board/pace.json` for the same track and season day (day 1 = 10-31; "—": no cell — before day 23 the board dates only cb1 and the points); ours are the road's day lines (a day's end).

## The runs

| shape | roles | days asked | days played | steps | seconds | end |
|---|---|---|---|---|---|---|
| defaults | First fighter; Second worker (weaponcrafting, woodcutting); Third worker (gearcrafting, cooking, fishing); Fourth worker (jewelrycrafting, mining, woodcutting); Fifth fighter | 28 | 28 | 3623 | 374.898 | whole |
| today | First fighter; Second worker (weaponcrafting, woodcutting); Third worker (gearcrafting, cooking, fishing); Fourth worker (jewelrycrafting, mining, woodcutting); Fifth fighter | | | | | the same roles as defaults: the same World, its road |
| even | First fighter; Second fighter; Third fighter; Fourth fighter; Fifth fighter | 28 | 28 | 2462 | 324.568 | whole |

Assumptions of the day-0 World:

- now 2026-10-31T00:00Z — scripts/board/season.mjs SEASON0 (day 1 = 10-31)
- combat and every skill 1, XP 0, max_xp 150 — the atlas's xpNeeded[1]
- max HP 120 (115 + 5 a level), HP full — forward.ts's level-up rule; scripts/harness/fake.mts newCharacter
- nothing worn — assumed: domain-rules.md and openapi.json say nothing; the catalog's wooden_stick (not craftable, not tradeable, "a start for budding adventurers") hints it is the starting weapon
- inventory empty, 20 slots, 100 items — the snapshot: inventory_max_items less the bag = 98 + 2 a level on all five (level 1: 100); fake.mts guesses the same
- 0 gold on each character and in the bank — assumed
- the bank empty, 50 slots — the snapshot's bankDetails: 190 slots after 7 expansions of 20 (docs/game-actions.md)
- base stats 0, initiative 100, threat 0, no effects; speed as the snapshot — src/sim/stats.ts BASE_INITIATIVE (task 025); the rest assumed
- at (0,0) in the overworld, map 271 (Spawn) — public/data/maps.json
- every achievement at 0, none completed; no task, coins, events, stocks, runes, bags, step in flight, measured costs or blocks; stages [], no priorities — the task
- config: DEFAULTS with the shape's roles — src/plan/planner/config.ts

## B.1 The pace

### defaults: by day

Combat of the 1st, 3rd and 5th character, the best in each skill, the points: ours, then the board's best/q1/median.

| day | cb1 | cb3 | cb5 | minin | woodc | fishi | weapo | gearc | jewel | cooki | alche | points |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 13 · —/—/— | 5 · — | 1 · — | 13 · — | 10 · — | 1 · — | 7 · — | 6 · — | 5 · — | 8 · — | 1 · — | 2 · 0/0/0 |
| 2 | 17 · —/—/— | 7 · — | 7 · — | 16 · — | 12 · — | 1 · — | 12 · — | 14 · — | 6 · — | 15 · — | 1 · — | 4 · 1/0/0 |
| 3 | 21 · 10/10/10 | 11 · — | 9 · — | 20 · — | 12 · — | 1 · — | 14 · — | 16 · — | 14 · — | 15 · — | 1 · — | 7 · 4/2/1.5 |
| 4 | 23 · 22/16/14 | 14 · — | 11 · — | 21 · — | 12 · — | 1 · — | 15 · — | 19 · — | 14 · — | 25 · — | 1 · — | 7 · 7/3/3 |
| 5 | 25 · 25/19/17 | 14 · — | 13 · — | 21 · — | 15 · — | 1 · — | 16 · — | 21 · — | 14 · — | 29 · — | 1 · — | 12 · 10/5/4 |
| 6 | 26 · 26/21.8/19.5 | 16 · — | 14 · — | 22 · — | 20 · — | 1 · — | 18 · — | 21 · — | 16 · — | 31 · — | 1 · — | 16 · 14/7/5 |
| 7 | 28 · 28/23.8/21 | 17 · — | 14 · — | 22 · — | 22 · — | 1 · — | 20 · — | 23 · — | 17 · — | 31 · — | 1 · — | 16 · 21/10.8/7 |
| 8 | 30 · 30/25/22.5 | 19 · — | 15 · — | 22 · — | 25 · — | 9 · — | 20 · — | 25 · — | 18 · — | 31 · — | 1 · — | 18 · 26/13/9.5 |
| 9 | 31 · 31/27.8/24 | 19 · — | 17 · — | 24 · — | 26 · — | 15 · — | 21 · — | 25 · — | 20 · — | 33 · — | 1 · — | 19 · 27/17/11.5 |
| 10 | 32 · 32/29/25 | 19 · — | 17 · — | 27 · — | 29 · — | 15 · — | 21 · — | 26 · — | 20 · — | 38 · — | 1 · — | 19 · 32/20/13.5 |
| 11 | 33 · 35/30/26 | 19 · — | 17 · — | 29 · — | 30 · — | 15 · — | 21 · — | 27 · — | 20 · — | 41 · — | 1 · — | 21 · 35/22.8/17 |
| 12 | 35 · 36/31.8/27.5 | 20 · — | 19 · — | 30 · — | 31 · — | 15 · — | 22 · — | 29 · — | 21 · — | 41 · — | 1 · — | 21 · 37/24/19.5 |
| 13 | 36 · 38/33/28.5 | 21 · — | 19 · — | 30 · — | 31 · — | 16 · — | 24 · — | 31 · — | 21 · — | 41 · — | 1 · — | 21 · 41/27/22 |
| 14 | 36 · 39/34/29.5 | 23 · — | 20 · — | 31 · — | 31 · — | 20 · — | 25 · — | 31 · — | 22 · — | 41 · — | 1 · — | 23 · 43/30.8/23 |
| 15 | 36 · 41/35/30.5 | 23 · — | 20 · — | 33 · — | 32 · — | 21 · — | 25 · — | 31 · — | 22 · — | 41 · — | 1 · — | 26 · 46/32.8/25 |
| 16 | 36 · 42/36/31.5 | 23 · — | 20 · — | 35 · — | 35 · — | 24 · — | 25 · — | 31 · — | 22 · — | 41 · — | 1 · — | 30 · 48/36.8/28 |
| 17 | 36 · 43/36.8/33 | 25 · — | 21 · — | 36 · — | 35 · — | 25 · — | 25 · — | 31 · — | 23 · — | 41 · — | 12 · — | 32 · 52/38.8/29 |
| 18 | 36 · 45/37.8/34 | 25 · — | 21 · — | 37 · — | 36 · — | 27 · — | 26 · — | 31 · — | 24 · — | 41 · — | 12 · — | 35 · 58/40/30.5 |
| 19 | 36 · 46/38/35 | 25 · — | 21 · — | 38 · — | 38 · — | 29 · — | 26 · — | 31 · — | 24 · — | 41 · — | 12 · — | 36 · 60/42/33 |
| 20 | 36 · 47/39/35.5 | 25 · — | 21 · — | 39 · — | 39 · — | 31 · — | 26 · — | 31 · — | 24 · — | 41 · — | 12 · — | 36 · 61/45/33 |
| 21 | 36 · 48/40/36 | 25 · — | 21 · — | 41 · — | 40 · — | 33 · — | 26 · — | 31 · — | 24 · — | 41 · — | 12 · — | 39 · 67/46/35.5 |
| 22 | 36 · 49/40/37 | 25 · — | 21 · — | 43 · — | 42 · — | 35 · — | 26 · — | 31 · — | 24 · — | 41 · — | 12 · — | 39 · 76/47/38.5 |
| 23 | 36 · 49/41/38 | 25 · 46/41.3/37.5 | 21 · 43/26.5/22 | 44 · 50/45.5/41 | 43 · 50/49/41.5 | 37 · 50/47.8/42 | 26 · 41/39.3/34 | 31 · 45/40/34 | 24 · 40/35/31 | 41 · 50/50/50 | 12 · 50/50/49.5 | 40 · 80/49.8/39 |
| 24 | 36 · 50/41/39 | 25 · 50/40.5/36.5 | 21 · 43/35.3/23 | 45 · 50/44.3/41 | 45 · 50/44.8/40.5 | 38 · 50/48/42 | 26 · 41/35/31 | 31 · 46/39/33.5 | 24 · 41/35/31 | 41 · 50/50/46.5 | 12 · 50/50/42 | 42 · 82/52/41.5 |
| 25 | 36 · 50/42/39 | 25 · 50/39.8/33.5 | 21 · 45/34.8/27.5 | 46 · 50/42.8/40 | 46 · 50/45/41 | 40 · 50/45/39 | 26 · 41/35/30 | 31 · 46/36/32 | 24 · 41/35/30.5 | 41 · 50/50/42 | 12 · 50/50/43 | 43 · 84/53.5/42.5 |
| 26 | 36 · 50/43/39.5 | 25 · 50/40/35 | 21 · 48/36/26 | 47 · 50/43/41 | 47 · 50/45.5/41 | 42 · 50/46.5/39 | 26 · 45/35.5/31 | 31 · 47/38/32 | 24 · 41/35/31 | 41 · 50/50/43 | 12 · 50/50/44 | 43 · 94/55/43.5 |
| 27 | 36 · 50/44/40 | 25 · 50/40.5/35 | 21 · 50/38/27 | 49 · 50/44.5/41 | 49 · 50/47/41 | 44 · 50/47.5/40 | 26 · 45/37/31 | 31 · 47/38.5/33 | 24 · 44/35/31 | 41 · 50/50/45 | 12 · 50/50/44 | 43 · 97/56.8/45.5 |
| 28 | 36 · 50/44/41 | 25 · 50/41/36 | 21 · 50/38/31 | 50 · 50/46/41 | 50 · 50/48.5/42 | 45 · 50/49/41 | 26 · 50/37.5/31 | 31 · 48/39/35 | 24 · 44/38/31 | 41 · 50/50/48 | 12 · 50/50/47 | 44 · 100/59/47 |

### even: by day

Combat of the 1st, 3rd and 5th character, the best in each skill, the points: ours, then the board's best/q1/median.

| day | cb1 | cb3 | cb5 | minin | woodc | fishi | weapo | gearc | jewel | cooki | alche | points |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 10 · —/—/— | 10 · — | 8 · — | 8 · — | 7 · — | 1 · — | 7 · — | 3 · — | 1 · — | 1 · — | 1 · — | 2 · 0/0/0 |
| 2 | 12 · —/—/— | 11 · — | 10 · — | 8 · — | 7 · — | 1 · — | 9 · — | 3 · — | 1 · — | 1 · — | 1 · — | 2 · 1/0/0 |
| 3 | 14 · 10/10/10 | 13 · — | 12 · — | 8 · — | 7 · — | 1 · — | 9 · — | 3 · — | 1 · — | 1 · — | 1 · — | 2 · 4/2/1.5 |
| 4 | 15 · 22/16/14 | 14 · — | 13 · — | 8 · — | 7 · — | 1 · — | 9 · — | 4 · — | 1 · — | 1 · — | 1 · — | 2 · 7/3/3 |
| 5 | 17 · 25/19/17 | 16 · — | 14 · — | 11 · — | 7 · — | 1 · — | 10 · — | 4 · — | 1 · — | 18 · — | 1 · — | 3 · 10/5/4 |
| 6 | 18 · 26/21.8/19.5 | 17 · — | 15 · — | 12 · — | 8 · — | 11 · — | 10 · — | 4 · — | 1 · — | 18 · — | 1 · — | 6 · 14/7/5 |
| 7 | 19 · 28/23.8/21 | 18 · — | 16 · — | 12 · — | 14 · — | 15 · — | 11 · — | 11 · — | 10 · — | 18 · — | 1 · — | 6 · 21/10.8/7 |
| 8 | 20 · 30/25/22.5 | 19 · — | 18 · — | 12 · — | 14 · — | 15 · — | 12 · — | 14 · — | 12 · — | 18 · — | 1 · — | 8 · 26/13/9.5 |
| 9 | 22 · 31/27.8/24 | 21 · — | 20 · — | 12 · — | 14 · — | 15 · — | 13 · — | 17 · — | 12 · — | 18 · — | 1 · — | 10 · 27/17/11.5 |
| 10 | 25 · 32/29/25 | 23 · — | 22 · — | 12 · — | 14 · — | 15 · — | 13 · — | 17 · — | 12 · — | 18 · — | 1 · — | 14 · 32/20/13.5 |
| 11 | 26 · 35/30/26 | 24 · — | 23 · — | 12 · — | 14 · — | 15 · — | 13 · — | 17 · — | 12 · — | 18 · — | 1 · — | 14 · 35/22.8/17 |
| 12 | 27 · 36/31.8/27.5 | 26 · — | 24 · — | 12 · — | 14 · — | 15 · — | 13 · — | 17 · — | 12 · — | 18 · — | 1 · — | 14 · 37/24/19.5 |
| 13 | 28 · 38/33/28.5 | 27 · — | 25 · — | 12 · — | 14 · — | 15 · — | 13 · — | 17 · — | 12 · — | 18 · — | 1 · — | 14 · 41/27/22 |
| 14 | 29 · 39/34/29.5 | 28 · — | 26 · — | 12 · — | 14 · — | 17 · — | 13 · — | 18 · — | 12 · — | 18 · — | 1 · — | 17 · 43/30.8/23 |
| 15 | 30 · 41/35/30.5 | 29 · — | 26 · — | 12 · — | 14 · — | 20 · — | 13 · — | 21 · — | 12 · — | 18 · — | 1 · — | 17 · 46/32.8/25 |
| 16 | 30 · 42/36/31.5 | 30 · — | 26 · — | 12 · — | 14 · — | 21 · — | 13 · — | 21 · — | 12 · — | 25 · — | 1 · — | 19 · 48/36.8/28 |
| 17 | 30 · 43/36.8/33 | 30 · — | 27 · — | 18 · — | 18 · — | 21 · — | 13 · — | 21 · — | 12 · — | 30 · — | 1 · — | 21 · 52/38.8/29 |
| 18 | 30 · 45/37.8/34 | 30 · — | 28 · — | 21 · — | 21 · — | 21 · — | 13 · — | 21 · — | 12 · — | 30 · — | 1 · — | 21 · 58/40/30.5 |
| 19 | 30 · 46/38/35 | 30 · — | 29 · — | 21 · — | 21 · — | 21 · — | 13 · — | 21 · — | 12 · — | 30 · — | 1 · — | 23 · 60/42/33 |
| 20 | 30 · 47/39/35.5 | 30 · — | 30 · — | 22 · — | 22 · — | 21 · — | 20 · — | 23 · — | 12 · — | 30 · — | 12 · — | 25 · 61/45/33 |
| 21 | 30 · 48/40/36 | 30 · — | 30 · — | 26 · — | 26 · — | 25 · — | 20 · — | 23 · — | 12 · — | 30 · — | 12 · — | 26 · 67/46/35.5 |
| 22 | 30 · 49/40/37 | 30 · — | 30 · — | 28 · — | 28 · — | 27 · — | 20 · — | 23 · — | 12 · — | 30 · — | 12 · — | 27 · 76/47/38.5 |
| 23 | 30 · 49/41/38 | 30 · 46/41.3/37.5 | 30 · 43/26.5/22 | 30 · 50/45.5/41 | 31 · 50/49/41.5 | 30 · 50/47.8/42 | 20 · 41/39.3/34 | 24 · 45/40/34 | 12 · 40/35/31 | 41 · 50/50/50 | 12 · 50/50/49.5 | 29 · 80/49.8/39 |
| 24 | 30 · 50/41/39 | 30 · 50/40.5/36.5 | 30 · 43/35.3/23 | 33 · 50/44.3/41 | 33 · 50/44.8/40.5 | 32 · 50/48/42 | 20 · 41/35/31 | 24 · 46/39/33.5 | 12 · 41/35/31 | 41 · 50/50/46.5 | 12 · 50/50/42 | 29 · 82/52/41.5 |
| 25 | 30 · 50/42/39 | 30 · 50/39.8/33.5 | 30 · 45/34.8/27.5 | 35 · 50/42.8/40 | 35 · 50/45/41 | 34 · 50/45/39 | 20 · 41/35/30 | 24 · 46/36/32 | 12 · 41/35/30.5 | 41 · 50/50/42 | 12 · 50/50/43 | 30 · 84/53.5/42.5 |
| 26 | 30 · 50/43/39.5 | 30 · 50/40/35 | 30 · 48/36/26 | 36 · 50/43/41 | 36 · 50/45.5/41 | 36 · 50/46.5/39 | 20 · 45/35.5/31 | 24 · 47/38/32 | 12 · 41/35/31 | 41 · 50/50/43 | 12 · 50/50/44 | 33 · 94/55/43.5 |
| 27 | 30 · 50/44/40 | 30 · 50/40.5/35 | 30 · 50/38/27 | 37 · 50/44.5/41 | 36 · 50/47/41 | 36 · 50/47.5/40 | 23 · 45/37/31 | 26 · 47/38.5/33 | 15 · 44/35/31 | 41 · 50/50/45 | 12 · 50/50/44 | 34 · 97/56.8/45.5 |
| 28 | 32 · 50/44/41 | 31 · 50/41/36 | 30 · 50/38/31 | 37 · 50/46/41 | 36 · 50/48.5/42 | 36 · 50/49/41 | 23 · 50/37.5/31 | 26 · 48/39/35 | 15 · 44/38/31 | 41 · 50/50/48 | 12 · 50/50/47 | 36 · 100/59/47 |

### The day the 1st, 3rd and 5th pass a combat level

Ours: the season day (decimal) the k-th character first stood at the level; the board's: the first day whose best, q1 and median stand there (a day's end).

| who | 10 | 20 | 25 | 30 | 40 | 50 |
|---|---|---|---|---|---|---|
| defaults 1st | 1.6 | 3.7 | 5.5 | 8.5 | — | — |
| even 1st | 1.8 | 8.6 | 10.9 | 15.5 | — | — |
| board cb1 best/q1/med | 3/3/3 | 4/6/7 | 5/8/10 | 8/11/15 | 15/21/27 | 24/36/48 |
| defaults 3rd | 3.5 | 12.2 | 17.9 | — | — | — |
| even 3rd | 1.9 | 9.4 | 12.1 | 16.9 | — | — |
| board cb3 best/q1/med | 23/23/23 | 23/23/23 | 23/23/23 | 23/23/23 | 23/23/34 | 24/43/— |
| defaults 5th | 4.7 | 14.2 | — | — | — | — |
| even 5th | 2.6 | 9.9 | 13.3 | 20.9 | — | — |
| board cb5 best/q1/med | 23/23/23 | 23/23/23 | 23/23/25 | 23/24/28 | 23/31/— | 27/—/— |

## B.2 The opening's content

### defaults: what each fighter fought and wore, by band of combat

Monster (hours, share of the band's kill hours); worn: the weapon of most hours and the armour's mean level (shield, helmet, body, legs, boots; empty 0), hours-weighted.

| band | First: fought | Fifth: fought | board (opening.md) | First: worn | Fifth: worn | board worn |
|---|---|---|---|---|---|---|
| 1–5 | chicken (1.5 h, 50%) · yellow_slime (1.5 h, 50%) | yellow_slime (3 h, 100%) | chicken 1 (24, 96%) · yellow_slime 2 (3, 3%) · green_slime 4 (1, 1%) · sheep 5 (1, 0%) | copper_axe · 0.2 | fishing_net · 0.6 | weapon 1, armour 0.2 — read, 4 acc. (day 31.4) |
| 6–10 | green_slime (6 h, 44%) · chicken (3 h, 22%) · blue_slime (1.5 h, 11%) | green_slime (4.5 h, 43%) · sheep (1.6 h, 15%) · blue_slime (1.5 h, 14%) | chicken 1 (24, 88%) · green_slime 4 (7, 6%) · yellow_slime 2 (11, 5%) · blue_slime 6 (3, 1%) · red_slime 7 (1, 0%) · cow 8 (1, 0%) | fishing_net · 2.2 | fishing_net · 2.3 | weapon 5, armour 1.2 — read, 4 acc. (day 31.7) |
| 11–15 | red_slime (10.5 h, 47%) · blue_slime (4.5 h, 20%) · sheep (3 h, 13%) | cow (9 h, 40%) · red_slime (4.5 h, 20%) · sheep (4.2 h, 19%) | green_slime 4 (24, 35%) · sheep 5 (24, 25%) · yellow_slime 2 (24, 15%) · chicken 1 (24, 11%) · red_slime 7 (9, 6%) · blue_slime 6 (15, 6%) | sticky_dagger · 3 | sticky_sword · 2.8 | weapon 10, armour 4.2 — read, 14 acc. (day 29.9) |
| 16–20 | highwayman (21.2 h, 58%) · mushmush (4.6 h, 12%) · red_slime (4.6 h, 12%) | highwayman (23.5 h, 75%) · red_slime (4.9 h, 16%) · flying_snake (2.3 h, 7%) | mushmush 10 (24, 38%) · cow 8 (24, 21%) · red_slime 7 (24, 17%) · blue_slime 6 (24, 12%) · flying_snake 12 (18, 8%) · highwayman 15 (9, 2%) | highwayman_dagger · 6.9 | highwayman_dagger · 7.5 | weapon 10, armour 10.2 — read, 18 acc. (day 29.6) |
| 21–25 | highwayman (60.2 h, 95%) · wolf (1.5 h, 2%) · skeleton (1.5 h, 2%) | pig (29.3 h, 53%) · highwayman (10.5 h, 19%) · skeleton (10 h, 18%) | highwayman 15 (24, 37%) · flying_snake 12 (24, 24%) · wolf 15 (21, 19%) · king_slime 15 (21, 11%) · skeleton 18 (13, 4%) · pig 19 (6, 3%) | highwayman_dagger · 12.3 | highwayman_dagger · 12.7 | weapon 20, armour 15 — read, 28 acc. (day 29.9) |
| 26–30 | pig (43.9 h, 65%) · spider (11 h, 16%) · skeleton (4.5 h, 7%) | pig (47 h, 75%) · rat (6.5 h, 10%) · ogre (4 h, 6%) | skeleton 18 (24, 38%) · pig 19 (24, 25%) · corrupted_ogre 20 (23, 14%) · ogre 20 (18, 9%) · vampire 24 (10, 3%) · spider 20 (15, 3%) | highwayman_dagger · 16.2 | highwayman_dagger · 16 | weapon 20, armour 18 — read, 37 acc. (day 28.1) |
| 31–35 | vampire (82.4 h, 81%) · rat (18.8 h, 19%) | rat (82.6 h, 94%) · vampire (5.6 h, 6%) |  | battlestaff · 19 | wooden_club · 19 | weapon 30, armour 21.1 — read, 43 acc. (day 30) |
| 36–40 | imp (1.2 h, 100%) | spider (7.9 h, 85%) · imp (1.2 h, 13%) · ogre (0.2 h, 2%) |  | battlestaff · 19 | battlestaff · 18.9 |  |

### defaults: the gear pieces and tools made (58)

d1.1 copper_axe×1 for Second by Second · d1.1 copper_axe×1 for Second by Second · d1.1 copper_axe×1 for Second by Second · d1.1 fishing_net×1 for Third by Second · d1.1 copper_pickaxe×1 for Fourth by Second · d1.1 copper_boots×1 for Fifth by Third · d1.1 fishing_net×1 for Third by Second · d1.1 fishing_net×1 for Third by Second · d1.1 wooden_shield×2 for Fifth by Third · d1.1 copper_helmet×2 for Fifth by Third · d1.1 copper_ring×2 for First by Fourth · d1.1 copper_pickaxe×1 for Fourth by Second · d1.2 copper_boots×1 for First by Third · d1.2 copper_axe×1 for Second by Second · d1.3 copper_legs_armor×2 for First by Third · d1.3 feather_coat×2 for Fifth by Third · d1.3 copper_ring×2 for First by Fourth · d1.5 copper_pickaxe×1 for Fourth by Second · d1.5 sticky_dagger×1 for Fifth by Second · d1.6 sticky_sword×1 for First by Second · d2 life_amulet×2 for First by Fourth · d2.3 greater_wooden_staff×2 for Fifth by Second · d2.6 iron_boots×2 for Fifth by Third · d2.6 adventurer_vest×2 for Fifth by Third · d2.9 iron_shield×1 for First by Third · d3 iron_shield×1 for Fifth by Third · d3.3 adventurer_pants×1 for Fifth by Third · d4.2 air_and_water_amulet×1 for First by Fourth · d4.2 lucky_wizard_hat×2 for First by Third · d4.3 mushmush_jacket×2 for Fifth by Third · d4.7 adventurer_boots×1 for Fifth by Third · d6 air_ring×1 for Fifth by Fourth · d6.4 skeleton_helmet×2 for Fifth by Third · d6.4 skeleton_pants×2 for Fifth by Third · d6.9 hard_leather_pants×1 for Fifth by Third · d7 air_and_water_amulet×1 for Fifth by Fourth · d7.1 hard_leather_pants×1 for First by Third · d7.2 tromatising_mask×2 for Fifth by Third · d7.4 air_and_water_amulet×1 for Fifth by Fourth · d7.8 fire_and_earth_amulet×1 for First by Fourth · d7.8 skull_staff×1 for Fifth by Second · d8.1 hard_leather_boots×1 for Fifth by Third · d8.6 skeleton_armor×1 for First by Third · d8.6 hard_leather_boots×1 for Fifth by Third · d9.2 snakeskin_legs_armor×2 for First by Third · d9.4 steel_ring×4 for First by Fourth · d9.5 magic_wizard_hat×1 for Fifth by Third · d9.5 battlestaff×1 for Fifth by Second · d9.6 snakeskin_boots×1 for Fifth by Third · d9.6 steel_boots×1 for First by Third · d9.6 skeleton_armor×1 for First by Third · d9.6 steel_armor×1 for Fifth by Third · d9.6 hard_leather_armor×1 for Fifth by Third · d9.8 steel_helm×1 for Fifth by Third · d25.5 steel_pickaxe×1 for Fourth by Second · d25.5 steel_axe×1 for Second by Second · d25.5 steel_fishing_rod×1 for Third by Second · d25.5 satchel×5 for First by Third

### defaults: the gathering skills' road to 30

Resource (hours, share) by the gatherer's band in the skill; the board's from opening.md.

| skill | band | ours | board |
|---|---|---|---|
| alchemy | 1–5 | sunflower_field (5.9 h, 100%) | sunflower_field 1 (24, 100%) |
| alchemy | 6–10 | sunflower_field (7.5 h, 100%) | sunflower_field 1 (24, 86%) · nettle 20 (15, 14%) |
| alchemy | 11–15 | sunflower_field (38.4 h, 100%) | nettle 20 (23, 90%) · sunflower_field 1 (21, 10%) |
| fishing | 1–5 | gudgeon_spot (4.5 h, 100%) | gudgeon_spot 1 (24, 100%) |
| fishing | 6–10 | gudgeon_spot (22.5 h, 83%) · shrimp_spot (4.5 h, 17%) | gudgeon_spot 1 (24, 92%) · shrimp_spot 10 (16, 8%) |
| fishing | 11–15 | shrimp_spot (27 h, 100%) | shrimp_spot 10 (24, 90%) · gudgeon_spot 1 (22, 10%) |
| fishing | 16–20 | gudgeon_spot (45.1 h, 51%) · shrimp_spot (39 h, 44%) · trout_spot (4.5 h, 5%) | shrimp_spot 10 (24, 77%) · trout_spot 20 (18, 23%) |
| fishing | 21–25 | trout_spot (57.1 h, 55%) · gudgeon_spot (44.4 h, 42%) · shrimp_spot (3 h, 3%) | trout_spot 20 (24, 99%) · bass_spot 30 (2, 1%) |
| fishing | 26–30 | trout_spot (39 h, 81%) · bass_spot (9 h, 19%) | trout_spot 20 (22, 57%) · bass_spot 30 (16, 43%) |
| mining | 1–5 | copper_rocks (7.8 h, 100%) | copper_rocks 1 (24, 100%) |
| mining | 6–10 | copper_rocks (43.1 h, 91%) · iron_rocks (4.5 h, 9%) | copper_rocks 1 (24, 90%) · iron_rocks 10 (17, 10%) |
| mining | 11–15 | copper_rocks (140.5 h, 86%) · iron_rocks (23.4 h, 14%) | iron_rocks 10 (24, 92%) · copper_rocks 1 (22, 8%) |
| mining | 16–20 | iron_rocks (56.5 h, 99%) · copper_rocks (0.5 h, 1%) | iron_rocks 10 (24, 93%) · coal_rocks 20 (12, 7%) |
| mining | 21–25 | iron_rocks (131.5 h, 79%) · coal_rocks (35.5 h, 21%) | coal_rocks 20 (24, 99%) · gold_rocks 30 (3, 1%) |
| mining | 26–30 | coal_rocks (36.3 h, 89%) · iron_rocks (3.1 h, 8%) · gold_rocks (1.5 h, 4%) | gold_rocks 30 (22, 64%) · coal_rocks 20 (24, 36%) · strange_rocks 35 (1, 0%) |
| woodcutting | 1–5 | ash_tree (7.5 h, 100%) | ash_tree 1 (24, 100%) |
| woodcutting | 6–10 | ash_tree (24.1 h, 95%) · spruce_tree (1.2 h, 5%) | ash_tree 1 (24, 94%) · spruce_tree 10 (11, 6%) |
| woodcutting | 11–15 | ash_tree (41.9 h, 70%) · spruce_tree (18.4 h, 30%) | spruce_tree 10 (24, 87%) · ash_tree 1 (24, 13%) |
| woodcutting | 16–20 | spruce_tree (16.5 h, 97%) · birch_tree (0.6 h, 3%) | spruce_tree 10 (24, 68%) · birch_tree 20 (18, 32%) |
| woodcutting | 21–25 | birch_tree (20.8 h, 91%) · spruce_tree (2.1 h, 9%) | birch_tree 20 (24, 92%) · dead_tree 30 (10, 8%) |
| woodcutting | 26–30 | birch_tree (41.3 h, 96%) · ash_tree (1.5 h, 4%) | dead_tree 30 (19, 73%) · birch_tree 20 (22, 24%) · magic_tree 35 (5, 3%) |

### defaults: what each craft trained on up to 30

Units made by craft and train steps, by the crafter's decade in the skill ("code level (units, share)"; the units are counted as hours in the share).

| skill | decade | ours | board |
|---|---|---|---|
| alchemy | 1–9 | small_health_potion 5 (200, 100%) | small_health_potion 5: 46428 (24) · recall_potion 5: 46330 (20) |
| cooking | 1–9 | cooked_chicken 1 (214, 92%) · cooked_beef 5 (19, 8%) | cooked_chicken 1: 522480 (24) · cooked_gudgeon 1: 224396 (24) · cooked_beef 5: 175102 (23) · fried_eggs 5: 13636 (9) |
| cooking | 10–19 | cooked_chicken 1 (2793, 87%) · cooked_beef 5 (265, 8%) · cheese 10 (142, 4%) · cooked_wolf_meat 15 (26, 1%) | cooked_shrimp 10: 253601 (23) · cooked_wolf_meat 15: 111979 (23) · cheese 10: 35752 (22) · mushroom_soup 15: 7227 (18) |
| cooking | 20–29 | cooked_chicken 1 (928, 41%) · cooked_porkchop 20 (543, 24%) · cooked_beef 5 (507, 22%) · cheese 10 (252, 11%) | cooked_trout 20: 382422 (23) · cooked_porkchop 20: 102747 (23) · apple_pie 20: 16404 (21) |
| gearcrafting | 1–9 | wooden_shield 1 (36, 34%) · copper_armor 5 (33, 31%) · copper_helmet 1 (19, 18%) · copper_boots 1 (12, 11%) | feather_coat 5: 833 (24) · wooden_shield 1: 483 (22) · copper_helmet 1: 480 (24) · copper_armor 5: 315 (22) |
| gearcrafting | 10–19 | iron_boots 10 (125, 56%) · iron_armor 10 (48, 22%) · feather_coat 5 (23, 10%) · iron_helm 10 (16, 7%) | iron_boots 10: 893 (24) · leather_hat 10: 665 (21) · leather_boots 10: 459 (19) · iron_armor 10: 417 (21) |
| gearcrafting | 20–29 | hard_leather_boots 20 (139, 55%) · iron_boots 10 (35, 14%) · steel_armor 20 (20, 8%) · hard_leather_pants 20 (19, 7%) | snakeskin_legs_armor 25: 1427 (20) · skeleton_armor 20: 1289 (24) · skeleton_pants 20: 901 (23) · skeleton_helmet 20: 892 (24) |
| jewelrycrafting | 1–9 | life_amulet 5 (56, 62%) · copper_ring 1 (35, 38%) | life_amulet 5: 2222 (24) · copper_ring 1: 1434 (24) |
| jewelrycrafting | 10–19 | air_and_water_amulet 10 (136, 58%) · life_amulet 5 (72, 31%) · air_ring 15 (12, 5%) · fire_and_earth_amulet 10 (10, 4%) | iron_ring 10: 948 (24) · air_ring 15: 823 (23) · air_and_water_amulet 10: 628 (23) · fire_ring 15: 516 (21) |
| jewelrycrafting | 20–29 | steel_ring 20 (38, 47%) · water_ring 15 (38, 47%) · skull_ring 20 (5, 6%) | steel_ring 20: 2094 (23) · skull_amulet 20: 461 (20) · dreadful_amulet 20: 190 (19) · ring_of_chance 20: 58 (11) |
| weaponcrafting | 1–9 | fire_staff 5 (26, 30%) · ash_rolling_pin 1 (18, 20%) · sticky_dagger 5 (18, 20%) · water_bow 5 (10, 11%) | apprentice_gloves 1: 3164 (24) · sticky_dagger 5: 421 (21) · sticky_sword 5: 330 (23) · water_bow 5: 309 (23) |
| weaponcrafting | 10–19 | iron_dagger 10 (129, 59%) · greater_wooden_staff 10 (69, 31%) · sticky_dagger 5 (14, 6%) · fire_bow 10 (8, 4%) | iron_dagger 10: 1357 (23) · fire_bow 10: 1061 (22) · greater_wooden_staff 10: 835 (23) · iron_sword 10: 789 (23) |
| weaponcrafting | 20–29 | battlestaff 20 (70, 64%) · steel_battleaxe 20 (23, 21%) · iron_dagger 10 (7, 6%) · hunting_bow 20 (5, 5%) | battlestaff 20: 1400 (23) · steel_battleaxe 20: 856 (24) · shuriken 20: 640 (19) · hunting_bow 20: 596 (22) |

### even: what each fighter fought and wore, by band of combat

Monster (hours, share of the band's kill hours); worn: the weapon of most hours and the armour's mean level (shield, helmet, body, legs, boots; empty 0), hours-weighted.

| band | First: fought | Second: fought | Third: fought | Fourth: fought | Fifth: fought | board (opening.md) | First: worn | Second: worn | Third: worn | Fourth: worn | Fifth: worn | board worn |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1–5 | chicken (2.5 h, 100%) | yellow_slime (1.5 h, 50%) · chicken (1.5 h, 50%) | yellow_slime (1.5 h, 50%) · chicken (1.5 h, 50%) | yellow_slime (1.5 h, 100%) | yellow_slime (1.5 h, 100%) | chicken 1 (24, 96%) · yellow_slime 2 (3, 3%) · green_slime 4 (1, 1%) · sheep 5 (1, 0%) | copper_axe · 0.3 | fishing_net · 0.5 | copper_axe · 0.4 | copper_dagger · 0.2 | copper_dagger · 0.4 | weapon 1, armour 0.2 — read, 4 acc. (day 31.4) |
| 6–10 | chicken (37.6 h, 83%) · yellow_slime (7.5 h, 17%) | yellow_slime (13.5 h, 43%) · green_slime (12 h, 38%) · chicken (6 h, 19%) | green_slime (21 h, 67%) · chicken (7.2 h, 23%) · yellow_slime (3 h, 10%) | green_slime (12 h, 53%) · chicken (6 h, 27%) · yellow_slime (4.5 h, 20%) | green_slime (10.5 h, 47%) · yellow_slime (6 h, 27%) · chicken (6 h, 27%) | chicken 1 (24, 88%) · green_slime 4 (7, 6%) · yellow_slime 2 (11, 5%) · blue_slime 6 (3, 1%) · red_slime 7 (1, 0%) · cow 8 (1, 0%) | copper_pickaxe · 0 | fishing_net · 0.6 | copper_axe · 0.4 | copper_dagger · 0.4 | copper_dagger · 0.4 | weapon 5, armour 1.2 — read, 4 acc. (day 31.7) |
| 11–15 | yellow_slime (39 h, 51%) · green_slime (24 h, 31%) · red_slime (8.4 h, 11%) | green_slime (56.8 h, 73%) · blue_slime (10.5 h, 13%) · yellow_slime (4.5 h, 6%) | green_slime (49.4 h, 65%) · sheep (15 h, 20%) · blue_slime (4.5 h, 6%) | green_slime (38.8 h, 42%) · yellow_slime (25.5 h, 28%) · chicken (14.9 h, 16%) | green_slime (37.3 h, 49%) · yellow_slime (25.5 h, 33%) · blue_slime (9.1 h, 12%) | green_slime 4 (24, 35%) · sheep 5 (24, 25%) · yellow_slime 2 (24, 15%) · chicken 1 (24, 11%) · red_slime 7 (9, 6%) · blue_slime 6 (15, 6%) | fishing_net · 0.1 | copper_pickaxe · 0.6 | copper_axe · 0.4 | copper_dagger · 0.4 | copper_dagger · 0.4 | weapon 10, armour 4.2 — read, 14 acc. (day 29.9) |
| 16–20 | cow (19.5 h, 34%) · highwayman (13.6 h, 24%) · red_slime (12 h, 21%) | red_slime (16.6 h, 22%) · blue_slime (14.9 h, 20%) · mushmush (14.9 h, 20%) | red_slime (18.1 h, 25%) · cow (15 h, 21%) · blue_slime (13.4 h, 19%) | flying_snake (16.9 h, 35%) · highwayman (9 h, 19%) · blue_slime (6 h, 12%) | red_slime (20.3 h, 28%) · cow (16.4 h, 23%) · highwayman (14.9 h, 21%) | mushmush 10 (24, 38%) · cow 8 (24, 21%) · red_slime 7 (24, 17%) · blue_slime 6 (24, 12%) · flying_snake 12 (18, 8%) · highwayman 15 (9, 2%) | highwayman_dagger · 5 | sticky_dagger · 3.6 | sticky_dagger · 3.1 | greater_wooden_staff · 7.2 | sticky_dagger · 3.6 | weapon 10, armour 10.2 — read, 18 acc. (day 29.6) |
| 21–25 | highwayman (91.1 h, 99%) · flying_snake (1 h, 1%) | pig (37.6 h, 61%) · highwayman (13.5 h, 22%) · skeleton (10.5 h, 17%) | highwayman (43.6 h, 63%) · pig (23.9 h, 35%) · wolf (1.3 h, 2%) | pig (33 h, 58%) · highwayman (12 h, 21%) · skeleton (9.4 h, 17%) | highwayman (82.5 h, 97%) · wolf (1.5 h, 2%) · flying_snake (1.5 h, 2%) | highwayman 15 (24, 37%) · flying_snake 12 (24, 24%) · wolf 15 (21, 19%) · king_slime 15 (21, 11%) · skeleton 18 (13, 4%) · pig 19 (6, 3%) | highwayman_dagger · 7 | highwayman_dagger · 9.6 | highwayman_dagger · 7.6 | highwayman_dagger · 9.5 | highwayman_dagger · 6.8 | weapon 20, armour 15 — read, 28 acc. (day 29.9) |
| 26–30 | pig (94.5 h, 61%) · spider (26.8 h, 17%) · cow (15.3 h, 10%) | pig (99 h, 63%) · ogre (16.5 h, 11%) · cow (9.1 h, 6%) | pig (97.7 h, 75%) · ogre (10.5 h, 8%) · rat (7.7 h, 6%) | pig (85.5 h, 64%) · cow (10.5 h, 8%) · ogre (10.4 h, 8%) | pig (80.6 h, 56%) · cow (21.7 h, 15%) · ogre (16.5 h, 12%) | skeleton 18 (24, 38%) · pig 19 (24, 25%) · corrupted_ogre 20 (23, 14%) · ogre 20 (18, 9%) · vampire 24 (10, 3%) · spider 20 (15, 3%) | highwayman_dagger · 12 | highwayman_dagger · 11.5 | highwayman_dagger · 9.9 | highwayman_dagger · 11.5 | highwayman_dagger · 10.2 | weapon 20, armour 18 — read, 37 acc. (day 28.1) |
| 31–35 |  | sheep (0.6 h, 100%) | rat (24 h, 100%) | rat (19.4 h, 100%) | rat (17.9 h, 100%) |  |  | wooden_club · 17 | wooden_club · 17.8 | wooden_club · 17.2 | wooden_club · 16.5 | weapon 30, armour 21.1 — read, 43 acc. (day 30) |

### even: the gear pieces and tools made (57)

d1.1 copper_axe×1 for Fifth by First · d1.1 copper_boots×4 for Fifth by Second · d1.1 copper_pickaxe×1 for First by First · d1.1 copper_helmet×4 for Second by Second · d1.1 fishing_net×1 for First by First · d1.1 wooden_shield×1 for Fifth by Second · d1.1 copper_dagger×2 for Fifth by First · d4.9 sticky_dagger×3 for Fifth by First · d7.3 greater_wooden_staff×1 for Fourth by First · d7.3 fire_bow×1 for Second by First · d7.3 copper_legs_armor×1 for Fourth by Second · d7.3 feather_coat×1 for Fourth by Second · d7.3 life_amulet×2 for First by Third · d7.4 life_amulet×1 for First by Third · d7.4 adventurer_vest×1 for First by Second · d7.5 leather_hat×1 for Second by Second · d7.5 leather_boots×1 for Second by Second · d7.5 leather_hat×1 for Second by Second · d7.6 leather_boots×2 for Fifth by Second · d7.7 greater_wooden_staff×2 for Second by First · d7.7 leather_armor×2 for First by Second · d7.7 fire_bow×2 for Third by First · d7.7 leather_armor×1 for Second by Second · d7.8 leather_legs_armor×2 for Fifth by Second · d8.3 leather_boots×1 for First by Second · d8.5 leather_boots×1 for First by Second · d9.3 lucky_wizard_hat×2 for Fourth by Second · d9.4 mushmush_jacket×1 for Second by Second · d9.4 mushmush_wizard_hat×2 for Fourth by Second · d9.5 mushmush_wizard_hat×1 for Third by Second · d9.6 lucky_wizard_hat×1 for Second by Second · d20.2 skeleton_pants×4 for First by Second · d20.3 hard_leather_boots×2 for First by Second · d20.4 hard_leather_pants×2 for Second by Second · d20.4 skeleton_armor×5 for Fifth by Second · d20.4 tromatising_mask×1 for Second by Second · d20.4 iron_shield×1 for First by Second · d20.4 skeleton_helmet×4 for Fifth by Second · d20.4 fire_and_earth_amulet×2 for Second by Third · d20.4 iron_shield×1 for First by Second · d20.5 tromatising_mask×1 for First by Second · d20.5 air_and_water_amulet×1 for Third by Third · d20.5 air_and_water_amulet×1 for First by Third · d20.7 skull_staff×3 for Third by First · d27.1 hard_leather_helmet×3 for First by Second · d27.1 hard_leather_boots×1 for Second by Second · d27.1 piggy_pants×5 for Fifth by Second · d27.1 battlestaff×3 for Third by First · d27.2 steel_pickaxe×1 for Fourth by First · d27.3 hunting_bow×2 for Third by First · d27.4 shuriken×2 for Fifth by First · d27.5 steel_armor×1 for Second by Second · d27.6 steel_armor×1 for Fourth by Second · d27.7 steel_axe×1 for Third by First · d27.8 steel_armor×3 for First by Second · d27.9 magic_wizard_hat×2 for Third by Second · d27.9 snakeskin_legs_armor×1 for Third by Second

### even: the gathering skills' road to 30

Resource (hours, share) by the gatherer's band in the skill; the board's from opening.md.

| skill | band | ours | board |
|---|---|---|---|
| alchemy | 1–5 | sunflower_field (7.5 h, 100%) | sunflower_field 1 (24, 100%) |
| alchemy | 6–10 | sunflower_field (33 h, 100%) | sunflower_field 1 (24, 86%) · nettle 20 (15, 14%) |
| alchemy | 11–15 | sunflower_field (11.3 h, 100%) | nettle 20 (23, 90%) · sunflower_field 1 (21, 10%) |
| fishing | 1–5 | gudgeon_spot (7.5 h, 100%) | gudgeon_spot 1 (24, 100%) |
| fishing | 6–10 | gudgeon_spot (39.5 h, 87%) · shrimp_spot (6 h, 13%) | gudgeon_spot 1 (24, 92%) · shrimp_spot 10 (16, 8%) |
| fishing | 11–15 | gudgeon_spot (94.5 h, 80%) · shrimp_spot (23.1 h, 20%) | shrimp_spot 10 (24, 90%) · gudgeon_spot 1 (22, 10%) |
| fishing | 16–20 | shrimp_spot (22.5 h, 72%) · gudgeon_spot (8.7 h, 28%) | shrimp_spot 10 (24, 77%) · trout_spot 20 (18, 23%) |
| fishing | 21–25 | trout_spot (30 h, 76%) · shrimp_spot (5.2 h, 13%) · gudgeon_spot (4.5 h, 11%) | trout_spot 20 (24, 99%) · bass_spot 30 (2, 1%) |
| fishing | 26–30 | trout_spot (34.6 h, 77%) · bass_spot (10.5 h, 23%) | trout_spot 20 (22, 57%) · bass_spot 30 (16, 43%) |
| mining | 1–5 | copper_rocks (8.7 h, 100%) | copper_rocks 1 (24, 100%) |
| mining | 6–10 | copper_rocks (32 h, 96%) · iron_rocks (1.5 h, 4%) | copper_rocks 1 (24, 90%) · iron_rocks 10 (17, 10%) |
| mining | 11–15 | iron_rocks (19.4 h, 52%) · copper_rocks (18 h, 48%) | iron_rocks 10 (24, 92%) · copper_rocks 1 (22, 8%) |
| mining | 16–20 | iron_rocks (25.4 h, 100%) | iron_rocks 10 (24, 93%) · coal_rocks 20 (12, 7%) |
| mining | 21–25 | coal_rocks (27.6 h, 52%) · iron_rocks (25.2 h, 48%) | coal_rocks 20 (24, 99%) · gold_rocks 30 (3, 1%) |
| mining | 26–30 | coal_rocks (36.6 h, 100%) | gold_rocks 30 (22, 64%) · coal_rocks 20 (24, 36%) · strange_rocks 35 (1, 0%) |
| woodcutting | 1–5 | ash_tree (6 h, 100%) | ash_tree 1 (24, 100%) |
| woodcutting | 6–10 | ash_tree (23.9 h, 89%) · spruce_tree (3 h, 11%) | ash_tree 1 (24, 94%) · spruce_tree 10 (11, 6%) |
| woodcutting | 11–15 | ash_tree (25.5 h, 65%) · spruce_tree (13.5 h, 35%) | spruce_tree 10 (24, 87%) · ash_tree 1 (24, 13%) |
| woodcutting | 16–20 | spruce_tree (37.5 h, 96%) · birch_tree (1.5 h, 4%) | spruce_tree 10 (24, 68%) · birch_tree 20 (18, 32%) |
| woodcutting | 21–25 | birch_tree (41.9 h, 71%) · spruce_tree (17.4 h, 29%) | birch_tree 20 (24, 92%) · dead_tree 30 (10, 8%) |
| woodcutting | 26–30 | birch_tree (77.9 h, 80%) · dead_tree (19.2 h, 20%) | dead_tree 30 (19, 73%) · birch_tree 20 (22, 24%) · magic_tree 35 (5, 3%) |

### even: what each craft trained on up to 30

Units made by craft and train steps, by the crafter's decade in the skill ("code level (units, share)"; the units are counted as hours in the share).

| skill | decade | ours | board |
|---|---|---|---|
| alchemy | 1–9 | small_health_potion 5 (200, 100%) | small_health_potion 5: 46428 (24) · recall_potion 5: 46330 (20) |
| cooking | 1–9 | cooked_chicken 1 (1080, 100%) | cooked_chicken 1: 522480 (24) · cooked_gudgeon 1: 224396 (24) · cooked_beef 5: 175102 (23) · fried_eggs 5: 13636 (9) |
| gearcrafting | 1–9 | copper_armor 5 (58, 72%) · copper_boots 1 (13, 16%) · wooden_shield 1 (6, 7%) · copper_helmet 1 (4, 5%) | feather_coat 5: 833 (24) · wooden_shield 1: 483 (22) · copper_helmet 1: 480 (24) · copper_armor 5: 315 (22) |
| gearcrafting | 10–19 | leather_hat 10 (124, 69%) · leather_boots 10 (17, 9%) · mushmush_jacket 15 (11, 6%) · mushmush_wizard_hat 15 (11, 6%) | iron_boots 10: 893 (24) · leather_hat 10: 665 (21) · leather_boots 10: 459 (19) · iron_armor 10: 417 (21) |
| gearcrafting | 20–29 | leather_hat 10 (34, 25%) · hard_leather_boots 20 (28, 20%) · skeleton_pants 20 (22, 16%) · skeleton_helmet 20 (18, 13%) | snakeskin_legs_armor 25: 1427 (20) · skeleton_armor 20: 1289 (24) · skeleton_pants 20: 901 (23) · skeleton_helmet 20: 892 (24) |
| jewelrycrafting | 1–9 | copper_ring 1 (75, 66%) · life_amulet 5 (38, 34%) | life_amulet 5: 2222 (24) · copper_ring 1: 1434 (24) |
| jewelrycrafting | 10–19 | life_amulet 5 (49, 53%) · air_and_water_amulet 10 (42, 45%) · fire_and_earth_amulet 10 (2, 2%) | iron_ring 10: 948 (24) · air_ring 15: 823 (23) · air_and_water_amulet 10: 628 (23) · fire_ring 15: 516 (21) |
| weaponcrafting | 1–9 | apprentice_gloves 1 (138, 87%) · copper_axe 1 (13, 8%) · sticky_dagger 5 (3, 2%) · copper_dagger 1 (2, 1%) | apprentice_gloves 1: 3164 (24) · sticky_dagger 5: 421 (21) · sticky_sword 5: 330 (23) · water_bow 5: 309 (23) |
| weaponcrafting | 10–19 | fire_staff 5 (98, 38%) · fire_bow 10 (87, 33%) · greater_wooden_staff 10 (38, 15%) · iron_dagger 10 (37, 14%) | iron_dagger 10: 1357 (23) · fire_bow 10: 1061 (22) · greater_wooden_staff 10: 835 (23) · iron_sword 10: 789 (23) |
| weaponcrafting | 20–29 | shuriken 20 (25, 45%) · battlestaff 20 (20, 36%) · hunting_bow 20 (5, 9%) · skull_staff 20 (3, 5%) | battlestaff 20: 1400 (23) · steel_battleaxe 20: 856 (24) · shuriken 20: 640 (19) · hunting_bow 20: 596 (22) |

### Four achievements

The season day (decimal) each completes on the road; the board's median and q1 day (opening.md C.1).

| achievement | defaults | even | board median | board q1 |
|---|---|---|---|---|
| feather_me_impressed | 2.8 | 1.6 | 4.2 | 3.6 |
| in_every_color | 1.6 | 5.2 | 4.9 | 3.9 |
| novice | 1.6 | 1.8 | 4 | 3.7 |
| adept | 5.5 | 10.9 | 12 | 8.8 |

All completions on the road: **defaults** in_every_color d1.6, novice d1.6, amateur_miner d2.6, feather_me_impressed d2.8, miner d3.7, highway_patrol d3.8, adept d5.5, i_want_bacon d5.5, amateur_lumberjack d5.7, king_of_the_forest d6.1, a_helping_hand d6.1, tanners_exchange d8.6, ecologist d9.1, intermediate_lumberjack d11.6, intermediate_miner d11.8, arachnophobia_conquered d14.1, fisherman d15.2, lumberjack d15.3, amateur_fisherman d15.6, worker d16.2, cabinet_maker d16.9, bite_oh_algae d17.1, intermediate_fisherman d18.5, expert_miner d18.7, amateur_alchemist d18.9, expert_lumberjack d19.6, diamond_in_the_sky d22, expert_fisherman d23.2, professional_miner d24.6, professional_lumberjack d24.9, tasks_farmer d25.5, professional_fisherman d28.6; **even** feather_me_impressed d1.6, novice d1.8, in_every_color d5.2, a_helping_hand d6.1, amateur_miner d6.9, king_of_the_forest d8.8, highway_patrol d9.8, i_want_bacon d10.2, adept d10.9, tanners_exchange d14.3, amateur_lumberjack d14.8, amateur_fisherman d16.7, fisherman d16.8, lumberjack d19.4, miner d19.6, bite_oh_algae d20.1, amateur_alchemist d21.1, intermediate_lumberjack d22.8, intermediate_miner d23.5, intermediate_fisherman d23.7, worker d25.7, expert_lumberjack d26.2, cabinet_maker d26.3, expert_fisherman d26.8, tasks_farmer d27.1, arachnophobia_conquered d28.8

## B.4 Sizes for what the model leaves out

The most codes in the road's bank in the day (the game's bank starts at 50 slots; the road has none), its gold at the day's end, and the road's task steps and purchases.

| shape | codes d1 | codes d3 | codes d7 | codes d14 | codes d21 | codes d28 | gold d1 | gold d3 | gold d7 | gold d14 | gold d21 | gold d28 | task steps (h) | buy steps (h) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| defaults | 23 | 44 | 66 | 95 | 115 | 118 | 4458 | 28790 | 58058 | 160287 | 173657 | 155727 | 186 (362.7) | 120 (6.3) |
| even | 19 | 16 | 45 | 60 | 81 | 104 | 7291 | 26370 | 61644 | 105637 | 152981 | 197587 | 93 (163.9) | 33 (1) |

## B.3 Where it stalls

Spans of 6 h or more in which a character's levels do not move (the rule and target of the most hours in it, its first step's why), and steps of 12 h or more outside one; the ten longest a shape. The class of each cause is in the part by hand below.

### defaults (168 in all)

| # | who | from (day) | hours | kind | steps | rule | target | why |
|---|---|---|---|---|---|---|---|---|
| 1 | Fifth | 19.5 | 229.1 | no level | 128 | free | ach:tasks_farmer:0 (84.6 h) | fighter, no fight admitted: objective: Tasks Farmer: 99 tasks left, +1 pts in ~195 h; 1 now (1.9 h) |
| 2 | First | 19.5 | 228.8 | no level | 124 | free | ach:tasks_coins_fan:0 (85.5 h) | fighter, no fight admitted: filler (nothing else scores): Tasks Coins Fan: 902 tasks left, +5 pts in ~1759 h; 1 now (1.9 h) |
| 3 | Fifth | 15 | 54.5 | no level | 36 | free | ach:bite_oh_algae:0 (35.9 h) | fighter, no fight admitted: objective: Bite! Oh, algae!: 1197 Algae left, +2 pts in ~96 h; 19 now (1.5 h) |
| 4 | First | 15.2 | 46.4 | no level | 30 | free | ach:bite_oh_algae:0 (35.9 h) | fighter, no fight admitted: objective: Bite! Oh, algae!: 1246 Algae left, +2 pts in ~99 h; 19 now (1.5 h) |
| 5 | First | 17.2 | 41.8 | no level | 28 | free | ach:amateur_alchemist:0 (38.2 h) | fighter, no fight admitted: objective: Amateur Alchemist: 5600 Sunflower left, +1 pts in ~49 h; 170 now (1.5 h) |
| 6 | Fourth | 24.4 | 36 | no level | 23 | today | ach:tasks_farmer:0 (20.5 h) | worker: objective: Tasks Farmer: 36 tasks left, +1 pts in ~74 h; 1 now (1.9 h) |
| 7 | Third | 17.2 | 33.8 | no level | 26 | need | mat:cooked_gudgeon (16.2 h) | worker, a need: supply: Cooked Gudgeon: 12460 short for Cooked Gudgeon ×12571 for Fifth's road to combat 50 (Imp, the raw in the bank) (+3 pts, chain ~296 h); 1080 made now (1.7 h) |
| 8 | Fourth | 4.5 | 33.6 | no level | 25 | need | src:iron_ore (23.9 h) | worker, a need: supply: Iron Ore: 1737 actions short for jewelrycrafting 14 → 15 (Fire & Earth Amulet ×11) (+3 pts, chain ~1.1 h); Iron Rocks: 0 mining XP a gather; 163 gathers now (1.5 h) |
| 9 | Second | 14.4 | 30.3 | no level | 21 | today | ach:lumberjack:0 (15.7 h) | worker: objective: Lumberjack: 2160 Spruce Wood left, +1 pts in ~20 h; 164 now (1.5 h) |
| 10 | Second | 24.7 | 27.5 | no level | 19 | today | ach:tasks_farmer:0 (12.6 h) | worker: objective: Tasks Farmer: 23 tasks left, +1 pts in ~51 h; 1 now (1.9 h) |

### even (176 in all)

| # | who | from (day) | hours | kind | steps | rule | target | why |
|---|---|---|---|---|---|---|---|---|
| 1 | Second | 16.8 | 79.3 | no level | 51 | free | ach:bite_oh_algae:0 (74.8 h) | fighter, no fight admitted: objective: Bite! Oh, algae!: 1300 Algae left, +2 pts in ~103 h; 19 now (1.5 h) |
| 2 | Second | 24 | 75.6 | no level | 40 | free | ach:tasks_farmer:0 (72.2 h) | fighter, no fight admitted: objective: Tasks Farmer: 49 tasks left, +1 pts in ~96 h; 1 now (1.9 h); task: cancels 0 of 225 Pig for a coin first (2.3 h left, a fresh draw 1.5 h + a coin 0.5 h) |
| 3 | Second | 21.1 | 69.8 | no level | 40 | free | ach:tasks_farmer:0 (69.6 h) | fighter, no fight admitted: objective: Tasks Farmer: 84 tasks left, +1 pts in ~164 h; 1 now (1.9 h); task: cancels 0 of 225 Mushmush for a coin first (2.8 h left, a fresh draw 2.1 h + a coin 0.5 h) |
| 4 | Fourth | 18.5 | 38.4 | no level | 25 | free | ach:miner:0 (25.8 h) | fighter, no fight admitted: objective: Miner: 2740 Iron Ore left, +1 pts in ~25 h; 163 now (1.5 h) |
| 5 | Fifth | 26.7 | 36.7 | no level | 23 | xp-pick | lvl:combat:31 (21.6 h) | fighter: the XP pick: combat 30 → 50: +3 pts behind it (grand_master), its road ends at 31 (no XP source there; 406 h to the gate at the pace before it); Ogre at 0.26 XP/s, 51 now (1.5 h) with 1 Cooked Bass from the bank; wins 100% of fights, 107 s a win |
| 6 | First | 16.3 | 34.3 | no level | 23 | xp-pick | lvl:combat:30 (24.6 h) | fighter: the XP pick: combat 26 → 50: +3 pts behind it (grand_master), its road ends at 30 (no XP source there; 857 h to the gate at the pace before it); Pig at 0.13 XP/s, 30 now (1.5 h); rests (no food in the bank; raw for Apple Pie waits for the cook); wins 86% of fights, 182 s a win |
| 7 | Fifth | 8.4 | 33.1 | no level | 29 | free | src:ash_wood (8.2 h) | fighter, no fight admitted: supply: Ash Wood: 1485 actions short for Adventurer Pants for Second (i_want_bacon (pig)) (+2 pts, chain ~50 h); Ash Tree: 0 woodcutting XP a gather; 189 gathers now (1.5 h) |
| 8 | Fourth | 6.1 | 29.2 | no level | 19 | free | ach:amateur_miner:0 (15 h) | fighter, no fight admitted: objective: Amateur Miner: 3166 Copper Ore left, +1 pts in ~25 h; 188 now (1.5 h) |
| 9 | Third | 15.7 | 29.1 | no level | 19 | xp-pick | lvl:combat:30 (29.1 h) | fighter: the XP pick: combat 29 → 50: +3 pts behind it (grand_master), its road ends at 30 (no XP source there; 580 h to the gate at the pace before it); Pig at 0.18 XP/s, 43 now (1.5 h); rests (no food in the bank; raw for Apple Pie waits for the cook); wins 100% of fights, 125 s a win |
| 10 | Second | 27.8 | 27.8 | no level | 22 | xp-pick | lvl:combat:31 (23.2 h) | fighter: the XP pick: combat 30 → 50: +3 pts behind it (grand_master), its road ends at 31 (no XP source there; 585 h to the gate at the pace before it); Spider at 0.19 XP/s, 40 now (1.5 h); rests (no food in the bank; raw for Cooked Rat Meat waits for the cook); wins 96% of fights, 134 s a win |

<!-- by hand below: day0.mts keeps everything after this line -->

## B.3 The classes (by hand, 12-18, on the runs above)

Most of the hours are one loop, read on each run's last World (`--out`'s `<shape>-last.json`) with a scratch probe calling
`train.ts trainPick` and `trainParents` and `decide.ts decide`:
- **defaults.** From day 12 each fighter's XP pick says "its road ends at 36 (no XP source there)": nothing past 36 gives XP on
  the gear the crafts make (battlestaff 20, armour 19). From day 17 the gear crafts stand at weaponcrafting 26, gearcrafting 31,
  jewelrycrafting 24, below `craftTarget` 40. `trainPick` finds a recipe for each (skull_wand ×17, snakeskin_legs_armor ×5,
  wisdom_amulet ×22), but `trainParents` returns none. `trainScore` scores a training only through a fighter's combat bundle
  with a finite time to its gate, the lane's own level candidate, or an asked piece above the holder's level, and a road that
  ends at 36 has none of the three. So there is no `need`, `train` or `craft-ahead` step: the workers fall to `today`
  (objectives at 0 XP) and the fighters to `free` (tasks, algae, sunflowers).
- **even.** The training parents exist (some fighter's road still has a gate). But a fighter that holds a craft trains only on
  a batch the bank already covers, and its materials stay "the workers' needs" (`order.md`, rule `train`). With no worker,
  the crafts are at 23/26/15 on day 28 and the fighters' roads end at 30–36.

| shape | # | class | the cause |
|---|---|---|---|
| defaults | 1–5 | engine | the loop above (`train.ts trainScore`): fighters on `free` filler from day 15 |
| defaults | 6, 9, 10 | engine | the same loop: workers on `today` objectives (tasks, spruce at 0 XP) |
| defaults | 7 | engine | the road's food need: 12,571 cooked gudgeon (cooking 41, 0 XP) sized to "Fifth's road to combat 50 (Imp)", a road that ends at 36 |
| defaults | 8 | game, then not told | the miner (mining 21) supplies iron (level 10, 0 XP) for three crafts' trainings. The game's XP rule is real; a run with a second miner, or with the market, would tell whether coal and the market pay better |
| even | 1–4, 7 | engine | no crafter in an even fleet (rule `train` from the bank only): `free` filler and 0-XP gathers |
| even | 5, 6, 8, 9, 10 | engine | the same: the XP pick on gear of about level 15 ("road ends at 18/30/31"), 0.10–0.26 XP/s |

Not a stall but a caveat, class **model**: up to the wall the road outruns the board. Its 1st character reaches 25 on day 5.5,
when the board's best did so on day 5 and its q1 on day 8, and it completes novice, in_every_color and feather_me_impressed in
1.6–2.8 days against the board's 4.0–4.9. The forward model is calibrated on levels 22–50 (`outlook.md`), and its steps at
1–20 pay no bank slots or market, and nothing caps them at a 100-item bag.

## B.4 What the model cannot say about the opening (by hand)

- **Bank slots.** The road's bank holds 44 codes on day 3, 66 on day 7 and 95 on day 14 (defaults; even: 16, 45, 60), against
  50 slots at day 0. The 50 are full between days 3 and 7. Play's tidy and expansions (`bank.ts`) are neither played nor paid.
- **The market.** The road's bank gold is 58k on day 7 and 160k on day 14 (defaults; even: 62k, 106k), and nothing spends it.
  Play's market rule (`MARKET_DAY_GOLD` 50k a day) could buy the next tier's pieces and a training's drops, which is the B.3
  wall, so the walls at 36 and 30 are partly the model's. The board's median account bought 1.5 times a day and sold 0.6
  (opening.md, season average).
- **Merchants.** No event merchant buys or sells on the road. At day 0 they matter only for gold.
- **Offerings.** The road loses 10 offerings × 20 min a day (`forward.ts finish`) and counts no favor XP. The board's median
  account made 20.2 offerings a day (opening.md).
- **The events' calendar.** No event is live at day 0. The model attends events by expectation on season 9's calendar, and
  season 10's events are not known.
- **Tasks.** The road holds them: 186 task steps, 363 h, in defaults (93 steps, 164 h, in even), mostly fighters' filler after
  the wall. The board's median account did 11.5 tasks a day at 150–300 gold each (tasks.json, levels ≤ 20): 12–24k gold in
  week 1, against the road's 58k (its kills' and tasks' gold, not split).
- **The starting weapon.** Nothing worn is assumed. Until day 1.5 the road's fighters fought with the workers' copper axe and
  fishing net, and those tools were made again (copper axe ×4, pickaxe ×3, net ×3 on day 1.1). A starting wooden_stick
  changes the first hours only.
- **The achievements.** Season 9's 91 (210 points) are played; season 10's list is not known.
