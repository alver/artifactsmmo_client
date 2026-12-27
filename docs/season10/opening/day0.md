# Day 0 in the outlook

S10-16: the runs with the stage file `docs/season10/opening/stage.json`, each beside its base (the same shape with no stage). S10-16, written by `scripts/season/day0.mts` from `G:/alex/projects/artifactsmmo/logs/world/2026-12-27.json`'s day-0 World (assumptions at the end of the run table's notes). A probe, not a verdict: the forward model has no bank slots, market, merchants or offerings (`docs/arch/outlook.md`). Board cells: best/q1/median of `board/pace.json` for the same track and season day (day 1 = 10-31; "—": no cell — before day 23 the board dates only cb1 and the points); ours are the road's day lines (a day's end).

## The runs

| shape | roles | days asked | days played | steps | seconds | end |
|---|---|---|---|---|---|---|
| defaults base | First fighter; Second worker (weaponcrafting, woodcutting); Third worker (gearcrafting, cooking, fishing); Fourth worker (jewelrycrafting, mining, woodcutting); Fifth fighter | 28 | 28 | 3630 | 346.994 | whole |
| defaults file | First fighter; Second worker (weaponcrafting, woodcutting); Third worker (gearcrafting, cooking, fishing); Fourth worker (jewelrycrafting, mining, woodcutting); Fifth fighter | 28 | 28 | 2538 | 28.82 | whole |
| today | First fighter; Second worker (weaponcrafting, woodcutting); Third worker (gearcrafting, cooking, fishing); Fourth worker (jewelrycrafting, mining, woodcutting); Fifth fighter | | | | | the same roles as defaults: the same World, its road |
| even base | First fighter; Second fighter; Third fighter; Fourth fighter; Fifth fighter | 28 | 28 | 2462 | 294.814 | whole |
| even file | First fighter; Second fighter; Third fighter; Fourth fighter; Fifth fighter | 28 | 28 | 2244 | 39.754 | whole |

Assumptions of the day-0 World:

- now 2026-10-31T00:00Z — scripts/board/season.mjs SEASON0 (day 1 = 10-31)
- combat and every skill 1, XP 0, max_xp 150 — the atlas's xpNeeded[1]
- max HP 120 (115 + 5 a level), HP full — forward.ts's level-up rule; scripts/harness/fake.mts newCharacter
- nothing worn — assumed: domain-rules.md and openapi.json say nothing; the catalog's wooden_stick (not craftable, not tradeable, "a start for budding adventurers") hints it is the starting weapon
- inventory empty, 20 slots, 100 items — the snapshot: inventory_max_items less the bag = 98 + 2 a level on all five (level 1: 100); fake.mts guesses the same
- 0 gold on each character and in the bank — assumed
- the bank empty, 50 slots — the snapshot's bankDetails: 210 slots after 8 expansions of 20 (docs/game-actions.md)
- base stats 0, initiative 100, threat 0, no effects; speed as the snapshot — src/sim/stats.ts BASE_INITIATIVE (task 025); the rest assumed
- at (0,0) in the overworld, map 271 (Spawn) — public/data/maps.json
- every achievement at 0, none completed; no task, coins, events, stocks, runes, bags, step in flight, measured costs or blocks; the stage file docs/season10/opening/stage.json (--stage) — the task
- config: DEFAULTS with the shape's roles — src/plan/planner/config.ts

## B.1 The pace

### defaults base: by day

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
| 8 | 30 · 30/25/22.5 | 19 · — | 16 · — | 22 · — | 25 · — | 9 · — | 20 · — | 25 · — | 17 · — | 31 · — | 1 · — | 18 · 26/13/9.5 |
| 9 | 30 · 31/27.8/24 | 19 · — | 18 · — | 23 · — | 25 · — | 17 · — | 21 · — | 25 · — | 20 · — | 32 · — | 1 · — | 19 · 27/17/11.5 |
| 10 | 32 · 32/29/25 | 19 · — | 18 · — | 26 · — | 28 · — | 17 · — | 21 · — | 26 · — | 20 · — | 36 · — | 1 · — | 19 · 32/20/13.5 |
| 11 | 33 · 35/30/26 | 19 · — | 18 · — | 28 · — | 30 · — | 17 · — | 21 · — | 27 · — | 20 · — | 41 · — | 1 · — | 19 · 35/22.8/17 |
| 12 | 34 · 36/31.8/27.5 | 20 · — | 19 · — | 30 · — | 31 · — | 17 · — | 23 · — | 28 · — | 20 · — | 41 · — | 1 · — | 21 · 37/24/19.5 |
| 13 | 36 · 38/33/28.5 | 21 · — | 20 · — | 30 · — | 31 · — | 18 · — | 25 · — | 30 · — | 20 · — | 41 · — | 1 · — | 23 · 41/27/22 |
| 14 | 36 · 39/34/29.5 | 22 · — | 20 · — | 31 · — | 31 · — | 21 · — | 25 · — | 31 · — | 21 · — | 41 · — | 1 · — | 24 · 43/30.8/23 |
| 15 | 36 · 41/35/30.5 | 22 · — | 20 · — | 34 · — | 33 · — | 21 · — | 25 · — | 31 · — | 21 · — | 41 · — | 1 · — | 28 · 46/32.8/25 |
| 16 | 36 · 42/36/31.5 | 22 · — | 20 · — | 35 · — | 35 · — | 24 · — | 25 · — | 31 · — | 22 · — | 41 · — | 12 · — | 32 · 48/36.8/28 |
| 17 | 36 · 43/36.8/33 | 24 · — | 20 · — | 36 · — | 35 · — | 25 · — | 26 · — | 31 · — | 24 · — | 41 · — | 12 · — | 32 · 52/38.8/29 |
| 18 | 36 · 45/37.8/34 | 24 · — | 20 · — | 37 · — | 36 · — | 28 · — | 26 · — | 31 · — | 24 · — | 41 · — | 12 · — | 35 · 58/40/30.5 |
| 19 | 36 · 46/38/35 | 24 · — | 20 · — | 38 · — | 38 · — | 30 · — | 26 · — | 31 · — | 24 · — | 41 · — | 12 · — | 36 · 60/42/33 |
| 20 | 36 · 47/39/35.5 | 24 · — | 20 · — | 40 · — | 39 · — | 32 · — | 26 · — | 31 · — | 24 · — | 41 · — | 12 · — | 36 · 61/45/33 |
| 21 | 36 · 48/40/36 | 24 · — | 20 · — | 41 · — | 41 · — | 34 · — | 26 · — | 31 · — | 24 · — | 41 · — | 12 · — | 39 · 67/46/35.5 |
| 22 | 36 · 49/40/37 | 24 · — | 20 · — | 43 · — | 42 · — | 36 · — | 26 · — | 31 · — | 24 · — | 41 · — | 12 · — | 40 · 76/47/38.5 |
| 23 | 36 · 49/41/38 | 24 · 46/41.3/37.5 | 20 · 43/26.5/22 | 44 · 50/45.5/41 | 44 · 50/49/41.5 | 37 · 50/47.8/42 | 26 · 41/39.3/34 | 31 · 45/40/34 | 24 · 40/35/31 | 41 · 50/50/50 | 12 · 50/50/49.5 | 40 · 80/49.8/39 |
| 24 | 36 · 50/41/39 | 24 · 50/40.5/36.5 | 20 · 43/35.3/23 | 45 · 50/44.3/41 | 45 · 50/44.8/40.5 | 39 · 50/48/42 | 26 · 41/35/31 | 31 · 46/39/33.5 | 24 · 41/35/31 | 41 · 50/50/46.5 | 12 · 50/50/42 | 42 · 82/52/41.5 |
| 25 | 36 · 50/42/39 | 24 · 50/39.8/33.5 | 20 · 45/34.8/27.5 | 46 · 50/42.8/40 | 46 · 50/45/41 | 40 · 50/45/39 | 26 · 41/35/30 | 31 · 46/36/32 | 24 · 41/35/30.5 | 41 · 50/50/42 | 12 · 50/50/43 | 43 · 84/53.5/42.5 |
| 26 | 36 · 50/43/39.5 | 24 · 50/40/35 | 20 · 48/36/26 | 48 · 50/43/41 | 48 · 50/45.5/41 | 42 · 50/46.5/39 | 26 · 45/35.5/31 | 31 · 47/38/32 | 24 · 41/35/31 | 41 · 50/50/43 | 12 · 50/50/44 | 43 · 94/55/43.5 |
| 27 | 36 · 50/44/40 | 24 · 50/40.5/35 | 20 · 50/38/27 | 49 · 50/44.5/41 | 49 · 50/47/41 | 44 · 50/47.5/40 | 26 · 45/37/31 | 31 · 47/38.5/33 | 24 · 44/35/31 | 41 · 50/50/45 | 12 · 50/50/44 | 43 · 97/56.8/45.5 |
| 28 | 36 · 50/44/41 | 24 · 50/41/36 | 20 · 50/38/31 | 50 · 50/46/41 | 50 · 50/48.5/42 | 46 · 50/49/41 | 26 · 50/37.5/31 | 31 · 48/39/35 | 24 · 44/38/31 | 41 · 50/50/48 | 12 · 50/50/47 | 44 · 100/59/47 |

### defaults file: by day

Combat of the 1st, 3rd and 5th character, the best in each skill, the points: ours, then the board's best/q1/median.

| day | cb1 | cb3 | cb5 | minin | woodc | fishi | weapo | gearc | jewel | cooki | alche | points |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 14 · —/—/— | 6 · — | 1 · — | 12 · — | 11 · — | 13 · — | 10 · — | 2 · — | 7 · — | 21 · — | 1 · — | 2 · 0/0/0 |
| 2 | 18 · —/—/— | 6 · — | 1 · — | 16 · — | 18 · — | 19 · — | 11 · — | 2 · — | 9 · — | 21 · — | 1 · — | 4 · 1/0/0 |
| 3 | 18 · 10/10/10 | 15 · — | 1 · — | 20 · — | 20 · — | 23 · — | 11 · — | 2 · — | 9 · — | 21 · — | 1 · — | 5 · 4/2/1.5 |
| 4 | 18 · 22/16/14 | 17 · — | 1 · — | 23 · — | 20 · — | 26 · — | 11 · — | 2 · — | 9 · — | 21 · — | 1 · — | 5 · 7/3/3 |
| 5 | 18 · 25/19/17 | 18 · — | 1 · — | 26 · — | 23 · — | 29 · — | 11 · — | 2 · — | 9 · — | 21 · — | 1 · — | 6 · 10/5/4 |
| 6 | 18 · 26/21.8/19.5 | 18 · — | 1 · — | 29 · — | 25 · — | 30 · — | 11 · — | 2 · — | 15 · — | 30 · — | 1 · — | 9 · 14/7/5 |
| 7 | 18 · 28/23.8/21 | 18 · — | 1 · — | 30 · — | 25 · — | 32 · — | 11 · — | 2 · — | 20 · — | 30 · — | 1 · — | 9 · 21/10.8/7 |
| 8 | 18 · 30/25/22.5 | 18 · — | 1 · — | 32 · — | 26 · — | 34 · — | 11 · — | 2 · — | 20 · — | 30 · — | 1 · — | 9 · 26/13/9.5 |
| 9 | 18 · 31/27.8/24 | 18 · — | 1 · — | 34 · — | 28 · — | 35 · — | 11 · — | 2 · — | 20 · — | 30 · — | 1 · — | 10 · 27/17/11.5 |
| 10 | 18 · 32/29/25 | 18 · — | 1 · — | 35 · — | 29 · — | 37 · — | 11 · — | 2 · — | 20 · — | 30 · — | 1 · — | 12 · 32/20/13.5 |
| 11 | 18 · 35/30/26 | 18 · — | 1 · — | 37 · — | 31 · — | 38 · — | 11 · — | 2 · — | 20 · — | 30 · — | 1 · — | 12 · 35/22.8/17 |
| 12 | 18 · 36/31.8/27.5 | 18 · — | 1 · — | 38 · — | 32 · — | 39 · — | 11 · — | 2 · — | 20 · — | 30 · — | 1 · — | 12 · 37/24/19.5 |
| 13 | 18 · 38/33/28.5 | 18 · — | 1 · — | 39 · — | 33 · — | 40 · — | 11 · — | 2 · — | 20 · — | 40 · — | 1 · — | 12 · 41/27/22 |
| 14 | 18 · 39/34/29.5 | 18 · — | 1 · — | 41 · — | 34 · — | 42 · — | 11 · — | 2 · — | 20 · — | 40 · — | 1 · — | 12 · 43/30.8/23 |
| 15 | 18 · 41/35/30.5 | 18 · — | 1 · — | 42 · — | 35 · — | 43 · — | 11 · — | 2 · — | 20 · — | 40 · — | 1 · — | 14 · 46/32.8/25 |
| 16 | 18 · 42/36/31.5 | 18 · — | 1 · — | 44 · — | 36 · — | 44 · — | 11 · — | 2 · — | 20 · — | 40 · — | 1 · — | 16 · 48/36.8/28 |
| 17 | 18 · 43/36.8/33 | 18 · — | 1 · — | 45 · — | 37 · — | 45 · — | 12 · — | 2 · — | 20 · — | 40 · — | 1 · — | 17 · 52/38.8/29 |
| 18 | 18 · 45/37.8/34 | 18 · — | 1 · — | 47 · — | 38 · — | 47 · — | 12 · — | 2 · — | 20 · — | 40 · — | 1 · — | 17 · 58/40/30.5 |
| 19 | 18 · 46/38/35 | 18 · — | 1 · — | 48 · — | 38 · — | 48 · — | 12 · — | 2 · — | 20 · — | 40 · — | 1 · — | 17 · 60/42/33 |
| 20 | 18 · 47/39/35.5 | 18 · — | 1 · — | 49 · — | 39 · — | 49 · — | 12 · — | 2 · — | 20 · — | 40 · — | 1 · — | 17 · 61/45/33 |
| 21 | 18 · 48/40/36 | 18 · — | 1 · — | 50 · — | 40 · — | 50 · — | 12 · — | 2 · — | 20 · — | 44 · — | 1 · — | 17 · 67/46/35.5 |
| 22 | 18 · 49/40/37 | 18 · — | 13 · — | 50 · — | 40 · — | 50 · — | 12 · — | 2 · — | 20 · — | 50 · — | 1 · — | 17 · 76/47/38.5 |
| 23 | 18 · 49/41/38 | 18 · 46/41.3/37.5 | 16 · 43/26.5/22 | 50 · 50/45.5/41 | 40 · 50/49/41.5 | 50 · 50/47.8/42 | 12 · 41/39.3/34 | 2 · 45/40/34 | 20 · 40/35/31 | 50 · 50/50/50 | 1 · 50/50/49.5 | 17 · 80/49.8/39 |
| 24 | 18 · 50/41/39 | 18 · 50/40.5/36.5 | 18 · 43/35.3/23 | 50 · 50/44.3/41 | 40 · 50/44.8/40.5 | 50 · 50/48/42 | 12 · 41/35/31 | 2 · 46/39/33.5 | 20 · 41/35/31 | 50 · 50/50/46.5 | 1 · 50/50/42 | 17 · 82/52/41.5 |
| 25 | 18 · 50/42/39 | 18 · 50/39.8/33.5 | 18 · 45/34.8/27.5 | 50 · 50/42.8/40 | 40 · 50/45/41 | 50 · 50/45/39 | 12 · 41/35/30 | 2 · 46/36/32 | 20 · 41/35/30.5 | 50 · 50/50/42 | 1 · 50/50/43 | 17 · 84/53.5/42.5 |
| 26 | 18 · 50/43/39.5 | 18 · 50/40/35 | 18 · 48/36/26 | 50 · 50/43/41 | 40 · 50/45.5/41 | 50 · 50/46.5/39 | 12 · 45/35.5/31 | 2 · 47/38/32 | 20 · 41/35/31 | 50 · 50/50/43 | 1 · 50/50/44 | 17 · 94/55/43.5 |
| 27 | 18 · 50/44/40 | 18 · 50/40.5/35 | 18 · 50/38/27 | 50 · 50/44.5/41 | 40 · 50/47/41 | 50 · 50/47.5/40 | 12 · 45/37/31 | 2 · 47/38.5/33 | 20 · 44/35/31 | 50 · 50/50/45 | 1 · 50/50/44 | 17 · 97/56.8/45.5 |
| 28 | 18 · 50/44/41 | 18 · 50/41/36 | 18 · 50/38/31 | 50 · 50/46/41 | 41 · 50/48.5/42 | 50 · 50/49/41 | 12 · 50/37.5/31 | 2 · 48/39/35 | 20 · 44/38/31 | 50 · 50/50/48 | 1 · 50/50/47 | 17 · 100/59/47 |

### even base: by day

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

### even file: by day

Combat of the 1st, 3rd and 5th character, the best in each skill, the points: ours, then the board's best/q1/median.

| day | cb1 | cb3 | cb5 | minin | woodc | fishi | weapo | gearc | jewel | cooki | alche | points |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 10 · —/—/— | 10 · — | 10 · — | 7 · — | 1 · — | 1 · — | 6 · — | 3 · — | 2 · — | 1 · — | 1 · — | 2 · 0/0/0 |
| 2 | 12 · —/—/— | 12 · — | 12 · — | 7 · — | 1 · — | 1 · — | 7 · — | 3 · — | 2 · — | 1 · — | 1 · — | 2 · 1/0/0 |
| 3 | 13 · 10/10/10 | 13 · — | 13 · — | 7 · — | 1 · — | 1 · — | 7 · — | 3 · — | 2 · — | 1 · — | 1 · — | 2 · 4/2/1.5 |
| 4 | 15 · 22/16/14 | 14 · — | 14 · — | 7 · — | 1 · — | 1 · — | 8 · — | 3 · — | 2 · — | 1 · — | 1 · — | 2 · 7/3/3 |
| 5 | 16 · 25/19/17 | 15 · — | 15 · — | 16 · — | 1 · — | 1 · — | 10 · — | 9 · — | 2 · — | 1 · — | 1 · — | 4 · 10/5/4 |
| 6 | 18 · 26/21.8/19.5 | 15 · — | 15 · — | 21 · — | 1 · — | 1 · — | 10 · — | 9 · — | 2 · — | 1 · — | 1 · — | 7 · 14/7/5 |
| 7 | 18 · 28/23.8/21 | 15 · — | 15 · — | 25 · — | 1 · — | 1 · — | 10 · — | 9 · — | 2 · — | 1 · — | 1 · — | 8 · 21/10.8/7 |
| 8 | 18 · 30/25/22.5 | 17 · — | 15 · — | 27 · — | 1 · — | 1 · — | 10 · — | 9 · — | 2 · — | 1 · — | 1 · — | 8 · 26/13/9.5 |
| 9 | 18 · 31/27.8/24 | 18 · — | 15 · — | 29 · — | 1 · — | 1 · — | 10 · — | 9 · — | 2 · — | 1 · — | 1 · — | 8 · 27/17/11.5 |
| 10 | 18 · 32/29/25 | 18 · — | 16 · — | 30 · — | 1 · — | 1 · — | 10 · — | 9 · — | 2 · — | 1 · — | 1 · — | 8 · 32/20/13.5 |
| 11 | 18 · 35/30/26 | 18 · — | 18 · — | 31 · — | 1 · — | 1 · — | 10 · — | 9 · — | 2 · — | 1 · — | 1 · — | 9 · 35/22.8/17 |
| 12 | 18 · 36/31.8/27.5 | 18 · — | 18 · — | 33 · — | 1 · — | 1 · — | 10 · — | 9 · — | 2 · — | 1 · — | 1 · — | 9 · 37/24/19.5 |
| 13 | 18 · 38/33/28.5 | 18 · — | 18 · — | 35 · — | 1 · — | 1 · — | 10 · — | 9 · — | 2 · — | 1 · — | 1 · — | 9 · 41/27/22 |
| 14 | 18 · 39/34/29.5 | 18 · — | 18 · — | 36 · — | 1 · — | 1 · — | 10 · — | 9 · — | 2 · — | 1 · — | 1 · — | 9 · 43/30.8/23 |
| 15 | 18 · 41/35/30.5 | 18 · — | 18 · — | 37 · — | 1 · — | 1 · — | 10 · — | 9 · — | 2 · — | 1 · — | 1 · — | 9 · 46/32.8/25 |
| 16 | 18 · 42/36/31.5 | 18 · — | 18 · — | 39 · — | 1 · — | 1 · — | 10 · — | 9 · — | 2 · — | 1 · — | 1 · — | 9 · 48/36.8/28 |
| 17 | 18 · 43/36.8/33 | 18 · — | 18 · — | 40 · — | 1 · — | 1 · — | 10 · — | 9 · — | 2 · — | 1 · — | 1 · — | 9 · 52/38.8/29 |
| 18 | 18 · 45/37.8/34 | 18 · — | 18 · — | 41 · — | 1 · — | 1 · — | 10 · — | 9 · — | 2 · — | 1 · — | 1 · — | 10 · 58/40/30.5 |
| 19 | 18 · 46/38/35 | 18 · — | 18 · — | 43 · — | 1 · — | 1 · — | 10 · — | 9 · — | 2 · — | 1 · — | 1 · — | 10 · 60/42/33 |
| 20 | 18 · 47/39/35.5 | 18 · — | 18 · — | 44 · — | 1 · — | 1 · — | 10 · — | 9 · — | 2 · — | 1 · — | 1 · — | 10 · 61/45/33 |
| 21 | 18 · 48/40/36 | 18 · — | 18 · — | 45 · — | 1 · — | 1 · — | 10 · — | 9 · — | 2 · — | 1 · — | 1 · — | 10 · 67/46/35.5 |
| 22 | 18 · 49/40/37 | 18 · — | 18 · — | 46 · — | 1 · — | 1 · — | 10 · — | 9 · — | 2 · — | 1 · — | 1 · — | 10 · 76/47/38.5 |
| 23 | 18 · 49/41/38 | 18 · 46/41.3/37.5 | 18 · 43/26.5/22 | 48 · 50/45.5/41 | 1 · 50/49/41.5 | 1 · 50/47.8/42 | 10 · 41/39.3/34 | 9 · 45/40/34 | 2 · 40/35/31 | 1 · 50/50/50 | 1 · 50/50/49.5 | 10 · 80/49.8/39 |
| 24 | 18 · 50/41/39 | 18 · 50/40.5/36.5 | 18 · 43/35.3/23 | 49 · 50/44.3/41 | 1 · 50/44.8/40.5 | 1 · 50/48/42 | 10 · 41/35/31 | 9 · 46/39/33.5 | 2 · 41/35/31 | 1 · 50/50/46.5 | 1 · 50/50/42 | 10 · 82/52/41.5 |
| 25 | 18 · 50/42/39 | 18 · 50/39.8/33.5 | 18 · 45/34.8/27.5 | 50 · 50/42.8/40 | 1 · 50/45/41 | 1 · 50/45/39 | 10 · 41/35/30 | 9 · 46/36/32 | 2 · 41/35/30.5 | 1 · 50/50/42 | 1 · 50/50/43 | 10 · 84/53.5/42.5 |
| 26 | 18 · 50/43/39.5 | 18 · 50/40/35 | 18 · 48/36/26 | 50 · 50/43/41 | 1 · 50/45.5/41 | 1 · 50/46.5/39 | 10 · 45/35.5/31 | 9 · 47/38/32 | 2 · 41/35/31 | 1 · 50/50/43 | 1 · 50/50/44 | 10 · 94/55/43.5 |
| 27 | 18 · 50/44/40 | 18 · 50/40.5/35 | 18 · 50/38/27 | 50 · 50/44.5/41 | 1 · 50/47/41 | 1 · 50/47.5/40 | 10 · 45/37/31 | 9 · 47/38.5/33 | 2 · 44/35/31 | 1 · 50/50/45 | 1 · 50/50/44 | 10 · 97/56.8/45.5 |
| 28 | 18 · 50/44/41 | 18 · 50/41/36 | 18 · 50/38/31 | 50 · 50/46/41 | 1 · 50/48.5/42 | 1 · 50/49/41 | 10 · 50/37.5/31 | 9 · 48/39/35 | 2 · 44/38/31 | 1 · 50/50/48 | 1 · 50/50/47 | 10 · 100/59/47 |

### The day the 1st, 3rd and 5th pass a combat level

Ours: the season day (decimal) the k-th character first stood at the level; the board's: the first day whose best, q1 and median stand there (a day's end).

| who | 10 | 20 | 25 | 30 | 40 | 50 |
|---|---|---|---|---|---|---|
| defaults base 1st | 1.6 | 3.7 | 5.5 | 8.5 | — | — |
| defaults file 1st | 1.4 | — | — | — | — | — |
| even base 1st | 1.8 | 8.6 | 10.9 | 15.5 | — | — |
| even file 1st | 1.8 | — | — | — | — | — |
| board cb1 best/q1/med | 3/3/3 | 4/6/7 | 5/8/10 | 8/11/15 | 15/21/27 | 24/36/48 |
| defaults base 3rd | 3.5 | 12.7 | — | — | — | — |
| defaults file 3rd | 3.4 | — | — | — | — | — |
| even base 3rd | 1.9 | 9.4 | 12.1 | 16.9 | — | — |
| even file 3rd | 1.9 | — | — | — | — | — |
| board cb3 best/q1/med | 23/23/23 | 23/23/23 | 23/23/23 | 23/23/23 | 23/23/34 | 24/43/— |
| defaults base 5th | 4.7 | 13.6 | — | — | — | — |
| defaults file 5th | 22.7 | — | — | — | — | — |
| even base 5th | 2.6 | 9.9 | 13.3 | 20.9 | — | — |
| even file 5th | 1.9 | — | — | — | — | — |
| board cb5 best/q1/med | 23/23/23 | 23/23/23 | 23/23/25 | 23/24/28 | 23/31/— | 27/—/— |

### C. The base and the file

The day (decimal) the 1st, 3rd and 5th character first stands at a combat level, and the points at day line 7, 14, 21 and 28: each run, the board's best/q1/median (pace.json: the first day whose cell stands there, a day's end; ≤23: the board's first cell), and S10-05's record of 12-18 (own/day0.md; ≤d: own/day0.json's day lines).

| | defaults base | defaults file | even base | even file | board best/q1/med | S10-05 defaults | S10-05 even |
|---|---|---|---|---|---|---|---|
| 1st to 10 | 1.6 | 1.4 | 1.8 | 1.8 | 3/3/3 | 1.6 | 1.8 |
| 1st to 20 | 3.7 | — | 8.6 | — | 4/6/7 | 3.7 | 8.6 |
| 1st to 25 | 5.5 | — | 10.9 | — | 5/8/10 | 5.5 | 10.9 |
| 1st to 30 | 8.5 | — | 15.5 | — | 8/11/15 | 8.5 | 15.5 |
| 1st to 35 | 13 | — | — | — | 11/15/19 | ≤13 | — |
| 1st to 40 | — | — | — | — | 15/21/27 | — | — |
| 3rd to 10 | 3.5 | 3.4 | 1.9 | 1.9 | ≤23/≤23/≤23 | 3.5 | 1.9 |
| 3rd to 20 | 12.7 | — | 9.4 | — | ≤23/≤23/≤23 | 12.2 | 9.4 |
| 3rd to 25 | — | — | 12.1 | — | ≤23/≤23/≤23 | 17.9 | 12.1 |
| 3rd to 30 | — | — | 16.9 | — | ≤23/≤23/≤23 | — | 16.9 |
| 3rd to 35 | — | — | — | — | ≤23/≤23/≤23 | — | — |
| 3rd to 40 | — | — | — | — | ≤23/≤23/34 | — | — |
| 5th to 10 | 4.7 | 22.7 | 2.6 | 1.9 | ≤23/≤23/≤23 | 4.7 | 2.6 |
| 5th to 20 | 13.6 | — | 9.9 | — | ≤23/≤23/≤23 | 14.2 | 9.9 |
| 5th to 25 | — | — | 13.3 | — | ≤23/≤23/25 | — | 13.3 |
| 5th to 30 | — | — | 20.9 | — | ≤23/24/28 | — | 20.9 |
| 5th to 35 | — | — | — | — | ≤23/24/35 | — | — |
| 5th to 40 | — | — | — | — | ≤23/31/— | — | — |
| points d7 | 16 | 9 | 6 | 8 | 21/10.8/7 | 16 | 6 |
| points d14 | 24 | 12 | 17 | 9 | 43/30.8/23 | 23 | 17 |
| points d21 | 39 | 17 | 26 | 10 | 67/46/35.5 | 39 | 26 |
| points d28 | 44 | 17 | 36 | 10 | 100/59/47 | 44 | 36 |

## B.2 The opening's content

### defaults base: what each fighter fought and wore, by band of combat

Monster (hours, share of the band's kill hours); worn: the weapon of most hours and the armour's mean level (shield, helmet, body, legs, boots; empty 0), hours-weighted.

| band | First: fought | Fifth: fought | board (opening.md) | First: worn | Fifth: worn | board worn |
|---|---|---|---|---|---|---|
| 1–5 | chicken (1.5 h, 50%) · yellow_slime (1.5 h, 50%) | yellow_slime (3 h, 100%) | chicken 1 (24, 96%) · yellow_slime 2 (3, 3%) · green_slime 4 (1, 1%) · sheep 5 (1, 0%) | copper_axe · 0.2 | fishing_net · 0.6 | weapon 1, armour 0.2 — read, 4 acc. (day 31.4) |
| 6–10 | green_slime (6 h, 44%) · chicken (3 h, 22%) · blue_slime (1.5 h, 11%) | green_slime (4.5 h, 43%) · sheep (1.6 h, 15%) · blue_slime (1.5 h, 14%) | chicken 1 (24, 88%) · green_slime 4 (7, 6%) · yellow_slime 2 (11, 5%) · blue_slime 6 (3, 1%) · red_slime 7 (1, 0%) · cow 8 (1, 0%) | fishing_net · 2.2 | fishing_net · 2.3 | weapon 5, armour 1.2 — read, 4 acc. (day 31.7) |
| 11–15 | red_slime (10.5 h, 47%) · blue_slime (4.5 h, 20%) · sheep (3 h, 13%) | cow (9 h, 40%) · red_slime (4.5 h, 20%) · sheep (4.2 h, 19%) | green_slime 4 (24, 35%) · sheep 5 (24, 25%) · yellow_slime 2 (24, 15%) · chicken 1 (24, 11%) · red_slime 7 (9, 6%) · blue_slime 6 (15, 6%) | sticky_dagger · 3 | sticky_sword · 2.8 | weapon 10, armour 4.2 — read, 14 acc. (day 29.9) |
| 16–20 | highwayman (21.2 h, 58%) · mushmush (4.6 h, 12%) · red_slime (4.6 h, 12%) | highwayman (23.5 h, 75%) · red_slime (4.9 h, 16%) · flying_snake (2.3 h, 7%) | mushmush 10 (24, 38%) · cow 8 (24, 21%) · red_slime 7 (24, 17%) · blue_slime 6 (24, 12%) · flying_snake 12 (18, 8%) · highwayman 15 (9, 2%) | highwayman_dagger · 6.9 | highwayman_dagger · 7.5 | weapon 10, armour 10.2 — read, 18 acc. (day 29.6) |
| 21–25 | highwayman (60.2 h, 95%) · wolf (1.5 h, 2%) · skeleton (1.5 h, 2%) | pig (29.3 h, 53%) · highwayman (10.5 h, 19%) · skeleton (10 h, 18%) | highwayman 15 (24, 37%) · flying_snake 12 (24, 24%) · wolf 15 (21, 19%) · king_slime 15 (21, 11%) · skeleton 18 (13, 4%) · pig 19 (6, 3%) | highwayman_dagger · 12.3 | highwayman_dagger · 12.7 | weapon 20, armour 15 — read, 28 acc. (day 29.9) |
| 26–30 | pig (43.6 h, 70%) · spider (11.3 h, 18%) · skeleton (5.1 h, 8%) | pig (46.9 h, 77%) · skeleton (5 h, 8%) · rat (4 h, 7%) | skeleton 18 (24, 38%) · pig 19 (24, 25%) · corrupted_ogre 20 (23, 14%) · ogre 20 (18, 9%) · vampire 24 (10, 3%) · spider 20 (15, 3%) | highwayman_dagger · 16 | highwayman_dagger · 15.8 | weapon 20, armour 18 — read, 37 acc. (day 28.1) |
| 31–35 | rat (47.6 h, 51%) · vampire (45.8 h, 49%) | rat (78.8 h, 91%) · vampire (7.4 h, 9%) |  | battlestaff · 19 | wooden_club · 19 | weapon 30, armour 21.1 — read, 43 acc. (day 30) |
| 36–40 | imp (1.2 h, 100%) | spider (3.3 h, 65%) · imp (1.7 h, 33%) · ogre (0.1 h, 2%) |  | battlestaff · 19 | battlestaff · 17.8 |  |

### defaults base: the gear pieces and tools made (60)

d1.1 copper_axe×1 for Second by Second · d1.1 copper_axe×1 for Second by Second · d1.1 copper_axe×1 for Second by Second · d1.1 fishing_net×1 for Third by Second · d1.1 copper_pickaxe×1 for Fourth by Second · d1.1 copper_boots×1 for Fifth by Third · d1.1 fishing_net×1 for Third by Second · d1.1 fishing_net×1 for Third by Second · d1.1 wooden_shield×2 for Fifth by Third · d1.1 copper_helmet×2 for Fifth by Third · d1.1 copper_ring×2 for First by Fourth · d1.1 copper_pickaxe×1 for Fourth by Second · d1.2 copper_boots×1 for First by Third · d1.2 copper_axe×1 for Second by Second · d1.3 copper_legs_armor×2 for First by Third · d1.3 feather_coat×2 for Fifth by Third · d1.3 copper_ring×2 for First by Fourth · d1.5 copper_pickaxe×1 for Fourth by Second · d1.5 sticky_dagger×1 for Fifth by Second · d1.6 sticky_sword×1 for First by Second · d2 life_amulet×2 for First by Fourth · d2.3 greater_wooden_staff×2 for Fifth by Second · d2.6 iron_boots×2 for Fifth by Third · d2.6 adventurer_vest×2 for Fifth by Third · d2.9 iron_shield×1 for First by Third · d3 iron_shield×1 for Fifth by Third · d3.3 adventurer_pants×1 for Fifth by Third · d4.2 air_and_water_amulet×1 for First by Fourth · d4.2 lucky_wizard_hat×2 for First by Third · d4.3 mushmush_jacket×2 for Fifth by Third · d4.7 adventurer_boots×1 for Fifth by Third · d6 air_ring×1 for Fifth by Fourth · d6.4 skeleton_helmet×2 for Fifth by Third · d6.4 skeleton_pants×2 for Fifth by Third · d6.9 hard_leather_pants×1 for Fifth by Third · d7 air_and_water_amulet×1 for Fifth by Fourth · d7.1 hard_leather_pants×1 for First by Third · d7.2 tromatising_mask×2 for Fifth by Third · d7.4 air_and_water_amulet×1 for Fifth by Fourth · d7.8 fire_and_earth_amulet×1 for First by Fourth · d7.8 skull_staff×1 for Fifth by Second · d8.1 hard_leather_boots×1 for Fifth by Third · d8.5 hard_leather_boots×1 for Fifth by Third · d8.6 skeleton_armor×1 for First by Third · d8.9 skeleton_armor×1 for Fifth by Third · d9 snakeskin_legs_armor×1 for First by Third · d9.6 steel_ring×4 for First by Fourth · d9.7 magic_wizard_hat×1 for Fifth by Third · d9.8 battlestaff×1 for Fifth by Second · d9.8 steel_boots×2 for Fifth by Third · d9.8 magic_wizard_hat×1 for First by Third · d9.8 snakeskin_boots×1 for First by Third · d9.8 hard_leather_armor×1 for Fifth by Third · d9.9 steel_armor×1 for First by Third · d10 steel_helm×1 for Fifth by Third · d10.1 snakeskin_legs_armor×1 for First by Third · d25.2 steel_pickaxe×1 for Fourth by Second · d25.2 steel_axe×1 for Second by Second · d25.2 satchel×5 for First by Third · d25.3 steel_fishing_rod×1 for Third by Second

### defaults base: the gathering skills' road to 30

Resource (hours, share) by the gatherer's band in the skill; the board's from opening.md.

| skill | band | ours | board |
|---|---|---|---|
| alchemy | 1–5 | sunflower_field (5.9 h, 100%) | sunflower_field 1 (24, 100%) |
| alchemy | 6–10 | sunflower_field (7.5 h, 100%) | sunflower_field 1 (24, 86%) · nettle 20 (15, 14%) |
| alchemy | 11–15 | sunflower_field (38.4 h, 100%) | nettle 20 (23, 90%) · sunflower_field 1 (21, 10%) |
| fishing | 1–5 | gudgeon_spot (4.5 h, 100%) | gudgeon_spot 1 (24, 100%) |
| fishing | 6–10 | gudgeon_spot (22.5 h, 83%) · shrimp_spot (4.5 h, 17%) | gudgeon_spot 1 (24, 92%) · shrimp_spot 10 (16, 8%) |
| fishing | 11–15 | shrimp_spot (27 h, 100%) | shrimp_spot 10 (24, 90%) · gudgeon_spot 1 (22, 10%) |
| fishing | 16–20 | gudgeon_spot (44.4 h, 49%) · shrimp_spot (41.9 h, 46%) · trout_spot (4.5 h, 5%) | shrimp_spot 10 (24, 77%) · trout_spot 20 (18, 23%) |
| fishing | 21–25 | trout_spot (57 h, 54%) · gudgeon_spot (45.1 h, 43%) · shrimp_spot (3 h, 3%) | trout_spot 20 (24, 99%) · bass_spot 30 (2, 1%) |
| fishing | 26–30 | trout_spot (37.6 h, 81%) · bass_spot (9 h, 19%) | trout_spot 20 (22, 57%) · bass_spot 30 (16, 43%) |
| mining | 1–5 | copper_rocks (7.8 h, 100%) | copper_rocks 1 (24, 100%) |
| mining | 6–10 | copper_rocks (43.1 h, 91%) · iron_rocks (4.5 h, 9%) | copper_rocks 1 (24, 90%) · iron_rocks 10 (17, 10%) |
| mining | 11–15 | copper_rocks (144.5 h, 86%) · iron_rocks (23.4 h, 14%) | iron_rocks 10 (24, 92%) · copper_rocks 1 (22, 8%) |
| mining | 16–20 | iron_rocks (56.5 h, 99%) · copper_rocks (0.5 h, 1%) | iron_rocks 10 (24, 93%) · coal_rocks 20 (12, 7%) |
| mining | 21–25 | iron_rocks (128.8 h, 79%) · coal_rocks (34.5 h, 21%) | coal_rocks 20 (24, 99%) · gold_rocks 30 (3, 1%) |
| mining | 26–30 | coal_rocks (37.4 h, 94%) · iron_rocks (2.5 h, 6%) | gold_rocks 30 (22, 64%) · coal_rocks 20 (24, 36%) · strange_rocks 35 (1, 0%) |
| woodcutting | 1–5 | ash_tree (7.5 h, 100%) | ash_tree 1 (24, 100%) |
| woodcutting | 6–10 | ash_tree (24.1 h, 95%) · spruce_tree (1.2 h, 5%) | ash_tree 1 (24, 94%) · spruce_tree 10 (11, 6%) |
| woodcutting | 11–15 | ash_tree (42.6 h, 70%) · spruce_tree (18.4 h, 30%) | spruce_tree 10 (24, 87%) · ash_tree 1 (24, 13%) |
| woodcutting | 16–20 | spruce_tree (16.5 h, 97%) · birch_tree (0.6 h, 3%) | spruce_tree 10 (24, 68%) · birch_tree 20 (18, 32%) |
| woodcutting | 21–25 | birch_tree (21.6 h, 91%) · spruce_tree (2.1 h, 9%) | birch_tree 20 (24, 92%) · dead_tree 30 (10, 8%) |
| woodcutting | 26–30 | birch_tree (40.8 h, 96%) · ash_tree (1.5 h, 4%) | dead_tree 30 (19, 73%) · birch_tree 20 (22, 24%) · magic_tree 35 (5, 3%) |

### defaults base: what each craft trained on up to 30

Units made by craft and train steps, by the crafter's decade in the skill ("code level (units, share)"; the units are counted as hours in the share).

| skill | decade | ours | board |
|---|---|---|---|
| alchemy | 1–9 | small_health_potion 5 (200, 100%) | small_health_potion 5: 46428 (24) · recall_potion 5: 46330 (20) |
| cooking | 1–9 | cooked_chicken 1 (214, 92%) · cooked_beef 5 (19, 8%) | cooked_chicken 1: 522480 (24) · cooked_gudgeon 1: 224396 (24) · cooked_beef 5: 175102 (23) · fried_eggs 5: 13636 (9) |
| cooking | 10–19 | cooked_chicken 1 (2793, 87%) · cooked_beef 5 (265, 8%) · cheese 10 (142, 4%) · cooked_wolf_meat 15 (26, 1%) | cooked_shrimp 10: 253601 (23) · cooked_wolf_meat 15: 111979 (23) · cheese 10: 35752 (22) · mushroom_soup 15: 7227 (18) |
| cooking | 20–29 | cooked_chicken 1 (928, 41%) · cooked_porkchop 20 (543, 24%) · cooked_beef 5 (507, 22%) · cheese 10 (252, 11%) | cooked_trout 20: 382422 (23) · cooked_porkchop 20: 102747 (23) · apple_pie 20: 16404 (21) |
| gearcrafting | 1–9 | wooden_shield 1 (36, 34%) · copper_armor 5 (33, 31%) · copper_helmet 1 (19, 18%) · copper_boots 1 (12, 11%) | feather_coat 5: 833 (24) · wooden_shield 1: 483 (22) · copper_helmet 1: 480 (24) · copper_armor 5: 315 (22) |
| gearcrafting | 10–19 | iron_boots 10 (125, 56%) · iron_armor 10 (48, 22%) · feather_coat 5 (23, 10%) · iron_helm 10 (16, 7%) | iron_boots 10: 893 (24) · leather_hat 10: 665 (21) · leather_boots 10: 459 (19) · iron_armor 10: 417 (21) |
| gearcrafting | 20–29 | hard_leather_boots 20 (134, 53%) · iron_boots 10 (35, 14%) · steel_armor 20 (23, 9%) · hard_leather_pants 20 (15, 6%) | snakeskin_legs_armor 25: 1427 (20) · skeleton_armor 20: 1289 (24) · skeleton_pants 20: 901 (23) · skeleton_helmet 20: 892 (24) |
| jewelrycrafting | 1–9 | life_amulet 5 (56, 62%) · copper_ring 1 (35, 38%) | life_amulet 5: 2222 (24) · copper_ring 1: 1434 (24) |
| jewelrycrafting | 10–19 | air_and_water_amulet 10 (82, 37%) · life_amulet 5 (72, 32%) · fire_and_earth_amulet 10 (37, 17%) · water_ring 15 (17, 8%) | iron_ring 10: 948 (24) · air_ring 15: 823 (23) · air_and_water_amulet 10: 628 (23) · fire_ring 15: 516 (21) |
| jewelrycrafting | 20–29 | steel_ring 20 (53, 65%) · air_and_water_amulet 10 (21, 26%) · water_ring 15 (8, 10%) | steel_ring 20: 2094 (23) · skull_amulet 20: 461 (20) · dreadful_amulet 20: 190 (19) · ring_of_chance 20: 58 (11) |
| weaponcrafting | 1–9 | fire_staff 5 (26, 30%) · ash_rolling_pin 1 (18, 20%) · sticky_dagger 5 (18, 20%) · water_bow 5 (10, 11%) | apprentice_gloves 1: 3164 (24) · sticky_dagger 5: 421 (21) · sticky_sword 5: 330 (23) · water_bow 5: 309 (23) |
| weaponcrafting | 10–19 | iron_dagger 10 (129, 59%) · greater_wooden_staff 10 (69, 31%) · sticky_dagger 5 (14, 6%) · fire_bow 10 (8, 4%) | iron_dagger 10: 1357 (23) · fire_bow 10: 1061 (22) · greater_wooden_staff 10: 835 (23) · iron_sword 10: 789 (23) |
| weaponcrafting | 20–29 | battlestaff 20 (73, 60%) · steel_battleaxe 20 (31, 26%) · iron_dagger 10 (9, 7%) · hunting_bow 20 (4, 3%) | battlestaff 20: 1400 (23) · steel_battleaxe 20: 856 (24) · shuriken 20: 640 (19) · hunting_bow 20: 596 (22) |

### defaults file: what each fighter fought and wore, by band of combat

Monster (hours, share of the band's kill hours); worn: the weapon of most hours and the armour's mean level (shield, helmet, body, legs, boots; empty 0), hours-weighted.

| band | First: fought | Fifth: fought | board (opening.md) | First: worn | Fifth: worn | board worn |
|---|---|---|---|---|---|---|
| 1–5 | yellow_slime (1.5 h, 100%) | yellow_slime (1.5 h, 100%) | chicken 1 (24, 96%) · yellow_slime 2 (3, 3%) · green_slime 4 (1, 1%) · sheep 5 (1, 0%) | copper_dagger · 0 | copper_dagger · 0 | weapon 1, armour 0.2 — read, 4 acc. (day 31.4) |
| 6–10 | green_slime (3.5 h, 35%) · yellow_slime (2.5 h, 26%) · red_slime (2.4 h, 24%) | blue_slime (3 h, 36%) · yellow_slime (2.2 h, 26%) · green_slime (1.7 h, 20%) | chicken 1 (24, 88%) · green_slime 4 (7, 6%) · yellow_slime 2 (11, 5%) · blue_slime 6 (3, 1%) · red_slime 7 (1, 0%) · cow 8 (1, 0%) | copper_dagger · 0.2 | sticky_sword · 0.2 | weapon 5, armour 1.2 — read, 4 acc. (day 31.7) |
| 11–15 | green_slime (6.9 h, 41%) · red_slime (5.1 h, 30%) · blue_slime (4.9 h, 29%) | red_slime (8.8 h, 47%) · green_slime (7.6 h, 41%) · blue_slime (2.3 h, 12%) | green_slime 4 (24, 35%) · sheep 5 (24, 25%) · yellow_slime 2 (24, 15%) · chicken 1 (24, 11%) · red_slime 7 (9, 6%) · blue_slime 6 (15, 6%) | sticky_sword · 0.4 | sticky_sword · 0.2 | weapon 10, armour 4.2 — read, 14 acc. (day 29.9) |
| 16–20 | sheep (7.7 h, 34%) · red_slime (7.4 h, 32%) · blue_slime (5 h, 22%) | sheep (9 h, 40%) · red_slime (7.5 h, 34%) · blue_slime (5.6 h, 26%) | mushmush 10 (24, 38%) · cow 8 (24, 21%) · red_slime 7 (24, 17%) · blue_slime 6 (24, 12%) · flying_snake 12 (18, 8%) · highwayman 15 (9, 2%) | fire_bow · 0.3 | sticky_sword · 0.2 | weapon 10, armour 10.2 — read, 18 acc. (day 29.6) |

### defaults file: the gear pieces and tools made (12)

d1 copper_dagger×1 for First by Second · d1.1 copper_dagger×1 for Fifth by Second · d1.1 copper_helmet×1 for First by Third · d1.2 copper_ring×2 for First by Fourth · d1.2 copper_helmet×1 for First by Third · d1.3 sticky_sword×1 for First by Second · d1.3 sticky_sword×1 for Fifth by Second · d1.4 water_bow×1 for Fifth by Second · d1.4 wooden_shield×1 for Fifth by Third · d1.5 life_amulet×1 for Fifth by Fourth · d1.6 copper_pickaxe×1 for Fourth by Second · d2 fire_bow×1 for Fifth by Second

### defaults file: the gathering skills' road to 30

Resource (hours, share) by the gatherer's band in the skill; the board's from opening.md.

| skill | band | ours | board |
|---|---|---|---|
| fishing | 1–5 | gudgeon_spot (1.5 h, 100%) | gudgeon_spot 1 (24, 100%) |
| fishing | 6–10 | gudgeon_spot (7.5 h, 83%) · shrimp_spot (1.5 h, 17%) | gudgeon_spot 1 (24, 92%) · shrimp_spot 10 (16, 8%) |
| fishing | 11–15 | shrimp_spot (10.5 h, 100%) | shrimp_spot 10 (24, 90%) · gudgeon_spot 1 (22, 10%) |
| fishing | 16–20 | shrimp_spot (16.5 h, 78%) · trout_spot (4.5 h, 22%) | shrimp_spot 10 (24, 77%) · trout_spot 20 (18, 23%) |
| fishing | 21–25 | trout_spot (33.1 h, 100%) | trout_spot 20 (24, 99%) · bass_spot 30 (2, 1%) |
| fishing | 26–30 | trout_spot (39.1 h, 79%) · bass_spot (10.5 h, 21%) | trout_spot 20 (22, 57%) · bass_spot 30 (16, 43%) |
| mining | 1–5 | copper_rocks (8.1 h, 100%) | copper_rocks 1 (24, 100%) |
| mining | 6–10 | copper_rocks (35.2 h, 89%) · iron_rocks (4.5 h, 11%) | copper_rocks 1 (24, 90%) · iron_rocks 10 (17, 10%) |
| mining | 11–15 | iron_rocks (31.4 h, 60%) · copper_rocks (20.7 h, 40%) | iron_rocks 10 (24, 92%) · copper_rocks 1 (22, 8%) |
| mining | 16–20 | iron_rocks (50.9 h, 83%) · coal_rocks (10.5 h, 17%) | iron_rocks 10 (24, 93%) · coal_rocks 20 (12, 7%) |
| mining | 21–25 | coal_rocks (94.3 h, 97%) · iron_rocks (3 h, 3%) | coal_rocks 20 (24, 99%) · gold_rocks 30 (3, 1%) |
| mining | 26–30 | coal_rocks (115.2 h, 77%) · gold_rocks (27 h, 18%) · iron_rocks (7.4 h, 5%) | gold_rocks 30 (22, 64%) · coal_rocks 20 (24, 36%) · strange_rocks 35 (1, 0%) |
| woodcutting | 1–5 | ash_tree (4.9 h, 100%) | ash_tree 1 (24, 100%) |
| woodcutting | 6–10 | ash_tree (7.5 h, 83%) · spruce_tree (1.5 h, 17%) | ash_tree 1 (24, 94%) · spruce_tree 10 (11, 6%) |
| woodcutting | 11–15 | spruce_tree (10.5 h, 100%) | spruce_tree 10 (24, 87%) · ash_tree 1 (24, 13%) |
| woodcutting | 16–20 | spruce_tree (16.5 h, 79%) · birch_tree (4.5 h, 21%) | spruce_tree 10 (24, 68%) · birch_tree 20 (18, 32%) |
| woodcutting | 21–25 | birch_tree (33 h, 100%) | birch_tree 20 (24, 92%) · dead_tree 30 (10, 8%) |
| woodcutting | 26–30 | birch_tree (40.4 h, 79%) · dead_tree (10.5 h, 21%) | dead_tree 30 (19, 73%) · birch_tree 20 (22, 24%) · magic_tree 35 (5, 3%) |

### defaults file: what each craft trained on up to 30

Units made by craft and train steps, by the crafter's decade in the skill ("code level (units, share)"; the units are counted as hours in the share).

| skill | decade | ours | board |
|---|---|---|---|
| cooking | 1–9 | cooked_gudgeon 1 (342, 100%) | cooked_chicken 1: 522480 (24) · cooked_gudgeon 1: 224396 (24) · cooked_beef 5: 175102 (23) · fried_eggs 5: 13636 (9) |
| cooking | 10–19 | cooked_gudgeon 1 (684, 55%) · cooked_shrimp 10 (450, 36%) · cooked_chicken 1 (91, 7%) · fried_eggs 5 (14, 1%) | cooked_shrimp 10: 253601 (23) · cooked_wolf_meat 15: 111979 (23) · cheese 10: 35752 (22) · mushroom_soup 15: 7227 (18) |
| cooking | 20–29 | cooked_shrimp 10 (1950, 88%) · cooked_chicken 1 (222, 10%) · fried_eggs 5 (38, 2%) | cooked_trout 20: 382422 (23) · cooked_porkchop 20: 102747 (23) · apple_pie 20: 16404 (21) |
| gearcrafting | 1–9 | copper_helmet 1 (2, 67%) · wooden_shield 1 (1, 33%) | feather_coat 5: 833 (24) · wooden_shield 1: 483 (22) · copper_helmet 1: 480 (24) · copper_armor 5: 315 (22) |
| jewelrycrafting | 1–9 | life_amulet 5 (52, 54%) · copper_ring 1 (45, 46%) | life_amulet 5: 2222 (24) · copper_ring 1: 1434 (24) |
| jewelrycrafting | 10–19 | iron_ring 10 (218, 100%) | iron_ring 10: 948 (24) · air_ring 15: 823 (23) · air_and_water_amulet 10: 628 (23) · fire_ring 15: 516 (21) |
| weaponcrafting | 1–9 | sticky_dagger 5 (33, 39%) · copper_axe 1 (22, 26%) · fire_staff 5 (17, 20%) · sticky_sword 5 (7, 8%) | apprentice_gloves 1: 3164 (24) · sticky_dagger 5: 421 (21) · sticky_sword 5: 330 (23) · water_bow 5: 309 (23) |
| weaponcrafting | 10–19 | apprentice_gloves 1 (48, 69%) · fire_staff 5 (19, 27%) · iron_dagger 10 (2, 3%) · fire_bow 10 (1, 1%) | iron_dagger 10: 1357 (23) · fire_bow 10: 1061 (22) · greater_wooden_staff 10: 835 (23) · iron_sword 10: 789 (23) |

### even base: what each fighter fought and wore, by band of combat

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

### even base: the gear pieces and tools made (57)

d1.1 copper_axe×1 for Fifth by First · d1.1 copper_boots×4 for Fifth by Second · d1.1 copper_pickaxe×1 for First by First · d1.1 copper_helmet×4 for Second by Second · d1.1 fishing_net×1 for First by First · d1.1 wooden_shield×1 for Fifth by Second · d1.1 copper_dagger×2 for Fifth by First · d4.9 sticky_dagger×3 for Fifth by First · d7.3 greater_wooden_staff×1 for Fourth by First · d7.3 fire_bow×1 for Second by First · d7.3 copper_legs_armor×1 for Fourth by Second · d7.3 feather_coat×1 for Fourth by Second · d7.3 life_amulet×2 for First by Third · d7.4 life_amulet×1 for First by Third · d7.4 adventurer_vest×1 for First by Second · d7.5 leather_hat×1 for Second by Second · d7.5 leather_boots×1 for Second by Second · d7.5 leather_hat×1 for Second by Second · d7.6 leather_boots×2 for Fifth by Second · d7.7 greater_wooden_staff×2 for Second by First · d7.7 leather_armor×2 for First by Second · d7.7 fire_bow×2 for Third by First · d7.7 leather_armor×1 for Second by Second · d7.8 leather_legs_armor×2 for Fifth by Second · d8.3 leather_boots×1 for First by Second · d8.5 leather_boots×1 for First by Second · d9.3 lucky_wizard_hat×2 for Fourth by Second · d9.4 mushmush_jacket×1 for Second by Second · d9.4 mushmush_wizard_hat×2 for Fourth by Second · d9.5 mushmush_wizard_hat×1 for Third by Second · d9.6 lucky_wizard_hat×1 for Second by Second · d20.2 skeleton_pants×4 for First by Second · d20.3 hard_leather_boots×2 for First by Second · d20.4 hard_leather_pants×2 for Second by Second · d20.4 skeleton_armor×5 for Fifth by Second · d20.4 tromatising_mask×1 for Second by Second · d20.4 iron_shield×1 for First by Second · d20.4 skeleton_helmet×4 for Fifth by Second · d20.4 fire_and_earth_amulet×2 for Second by Third · d20.4 iron_shield×1 for First by Second · d20.5 tromatising_mask×1 for First by Second · d20.5 air_and_water_amulet×1 for Third by Third · d20.5 air_and_water_amulet×1 for First by Third · d20.7 skull_staff×3 for Third by First · d27.1 hard_leather_helmet×3 for First by Second · d27.1 hard_leather_boots×1 for Second by Second · d27.1 piggy_pants×5 for Fifth by Second · d27.1 battlestaff×3 for Third by First · d27.2 steel_pickaxe×1 for Fourth by First · d27.3 hunting_bow×2 for Third by First · d27.4 shuriken×2 for Fifth by First · d27.5 steel_armor×1 for Second by Second · d27.6 steel_armor×1 for Fourth by Second · d27.7 steel_axe×1 for Third by First · d27.8 steel_armor×3 for First by Second · d27.9 magic_wizard_hat×2 for Third by Second · d27.9 snakeskin_legs_armor×1 for Third by Second

### even base: the gathering skills' road to 30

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

### even base: what each craft trained on up to 30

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

### even file: what each fighter fought and wore, by band of combat

Monster (hours, share of the band's kill hours); worn: the weapon of most hours and the armour's mean level (shield, helmet, body, legs, boots; empty 0), hours-weighted.

| band | First: fought | Second: fought | Third: fought | Fourth: fought | Fifth: fought | board (opening.md) | First: worn | Second: worn | Third: worn | Fourth: worn | Fifth: worn | board worn |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1–5 | yellow_slime (1.5 h, 100%) | chicken (1.5 h, 100%) | chicken (1.5 h, 100%) | chicken (1.5 h, 100%) | chicken (1.5 h, 100%) | chicken 1 (24, 96%) · yellow_slime 2 (3, 3%) · green_slime 4 (1, 1%) · sheep 5 (1, 0%) | copper_dagger · 0 | copper_dagger · 0.2 | copper_dagger · 0.2 | copper_dagger · 0.2 | copper_dagger · 0.2 | weapon 1, armour 0.2 — read, 4 acc. (day 31.4) |
| 6–10 | green_slime (12 h, 50%) · yellow_slime (7.5 h, 31%) · chicken (4.5 h, 19%) | chicken (10.5 h, 41%) · green_slime (9 h, 35%) · yellow_slime (6.1 h, 24%) | green_slime (11.6 h, 46%) · yellow_slime (9 h, 36%) · chicken (4.5 h, 18%) | yellow_slime (11 h, 45%) · green_slime (9 h, 37%) · chicken (4.5 h, 18%) | yellow_slime (12.5 h, 51%) · green_slime (9 h, 37%) · chicken (3 h, 12%) | chicken 1 (24, 88%) · green_slime 4 (7, 6%) · yellow_slime 2 (11, 5%) · blue_slime 6 (3, 1%) · red_slime 7 (1, 0%) · cow 8 (1, 0%) | copper_dagger · 0.2 | copper_dagger · 0.2 | copper_dagger · 0.2 | copper_dagger · 0.2 | copper_dagger · 0.2 | weapon 5, armour 1.2 — read, 4 acc. (day 31.7) |
| 11–15 | green_slime (40.4 h, 54%) · yellow_slime (25.5 h, 34%) · blue_slime (7.5 h, 10%) | green_slime (38.9 h, 53%) · yellow_slime (25.5 h, 35%) · blue_slime (9 h, 12%) | green_slime (38.9 h, 53%) · yellow_slime (25.5 h, 35%) · blue_slime (9 h, 12%) | green_slime (40.4 h, 55%) · yellow_slime (25.5 h, 35%) · blue_slime (7.5 h, 10%) | green_slime (38.9 h, 53%) · yellow_slime (25.5 h, 35%) · blue_slime (9 h, 12%) | green_slime 4 (24, 35%) · sheep 5 (24, 25%) · yellow_slime 2 (24, 15%) · chicken 1 (24, 11%) · red_slime 7 (9, 6%) · blue_slime 6 (15, 6%) | copper_dagger · 0.2 | copper_dagger · 0.2 | copper_dagger · 0.2 | copper_dagger · 0.2 | copper_dagger · 0.2 | weapon 10, armour 4.2 — read, 14 acc. (day 29.9) |
| 16–20 | red_slime (10.6 h, 54%) · blue_slime (9 h, 46%) | red_slime (10.6 h, 54%) · blue_slime (9 h, 46%) | red_slime (10.6 h, 54%) · blue_slime (9 h, 46%) | red_slime (12.1 h, 57%) · blue_slime (9 h, 43%) | red_slime (10.6 h, 54%) · blue_slime (9 h, 46%) | mushmush 10 (24, 38%) · cow 8 (24, 21%) · red_slime 7 (24, 17%) · blue_slime 6 (24, 12%) · flying_snake 12 (18, 8%) · highwayman 15 (9, 2%) | iron_dagger · 0.2 | iron_dagger · 0.2 | iron_dagger · 0.2 | iron_dagger · 0.2 | iron_dagger · 0.2 | weapon 10, armour 10.2 — read, 18 acc. (day 29.6) |

### even file: the gear pieces and tools made (5)

d1.1 copper_dagger×1 for First by First · d1.1 copper_helmet×5 for Second by Second · d1.1 copper_dagger×4 for Third by First · d1.1 copper_ring×2 for First by Third · d5.4 iron_dagger×1 for Fifth by First

### even file: the gathering skills' road to 30

Resource (hours, share) by the gatherer's band in the skill; the board's from opening.md.

| skill | band | ours | board |
|---|---|---|---|
| mining | 1–5 | copper_rocks (8.3 h, 100%) | copper_rocks 1 (24, 100%) |
| mining | 6–10 | copper_rocks (42.8 h, 91%) · iron_rocks (4.1 h, 9%) | copper_rocks 1 (24, 90%) · iron_rocks 10 (17, 10%) |
| mining | 11–15 | iron_rocks (50.8 h, 89%) · copper_rocks (6 h, 11%) | iron_rocks 10 (24, 92%) · copper_rocks 1 (22, 8%) |
| mining | 16–20 | iron_rocks (88.2 h, 80%) · coal_rocks (22.4 h, 20%) | iron_rocks 10 (24, 93%) · coal_rocks 20 (12, 7%) |
| mining | 21–25 | coal_rocks (164.6 h, 100%) | coal_rocks 20 (24, 99%) · gold_rocks 30 (3, 1%) |
| mining | 26–30 | coal_rocks (200.5 h, 79%) · gold_rocks (54 h, 21%) | gold_rocks 30 (22, 64%) · coal_rocks 20 (24, 36%) · strange_rocks 35 (1, 0%) |

### even file: what each craft trained on up to 30

Units made by craft and train steps, by the crafter's decade in the skill ("code level (units, share)"; the units are counted as hours in the share).

| skill | decade | ours | board |
|---|---|---|---|
| gearcrafting | 1–9 | copper_helmet 1 (81, 81%) · copper_legs_armor 5 (15, 15%) · copper_boots 1 (4, 4%) | feather_coat 5: 833 (24) · wooden_shield 1: 483 (22) · copper_helmet 1: 480 (24) · copper_armor 5: 315 (22) |
| jewelrycrafting | 1–9 | copper_ring 1 (5, 100%) | life_amulet 5: 2222 (24) · copper_ring 1: 1434 (24) |
| weaponcrafting | 1–9 | apprentice_gloves 1 (63, 58%) · sticky_dagger 5 (39, 36%) · copper_dagger 1 (5, 5%) · copper_axe 1 (2, 2%) | apprentice_gloves 1: 3164 (24) · sticky_dagger 5: 421 (21) · sticky_sword 5: 330 (23) · water_bow 5: 309 (23) |
| weaponcrafting | 10–19 | iron_dagger 10 (1, 100%) | iron_dagger 10: 1357 (23) · fire_bow 10: 1061 (22) · greater_wooden_staff 10: 835 (23) · iron_sword 10: 789 (23) |

### Four achievements

The season day (decimal) each completes on the road; the board's median and q1 day (opening.md C.1).

| achievement | defaults base | defaults file | even base | even file | board median | board q1 |
|---|---|---|---|---|---|---|
| feather_me_impressed | 2.8 | 2.9 | 1.6 | 1.4 | 4.2 | 3.6 |
| in_every_color | 1.6 | 1.4 | 5.2 | 5.5 | 4.9 | 3.9 |
| novice | 1.6 | 1.4 | 1.8 | 1.8 | 4 | 3.7 |
| adept | 5.5 | — | 10.9 | — | 12 | 8.8 |

All completions on the road: **defaults base** in_every_color d1.6, novice d1.6, amateur_miner d2.6, feather_me_impressed d2.8, miner d3.7, highway_patrol d3.8, adept d5.5, i_want_bacon d5.5, amateur_lumberjack d5.7, king_of_the_forest d6.1, a_helping_hand d6.1, tanners_exchange d8.6, ecologist d9.5, intermediate_lumberjack d12.1, intermediate_miner d12.1, arachnophobia_conquered d13.9, fisherman d14.8, lumberjack d15.2, amateur_fisherman d15.2, worker d16.1, bite_oh_algae d16.7, cabinet_maker d16.8, intermediate_fisherman d18.1, amateur_alchemist d18.5, expert_miner d18.6, expert_lumberjack d19.3, diamond_in_the_sky d21.7, expert_fisherman d22.8, professional_miner d24.3, professional_lumberjack d24.7, tasks_farmer d25.2, professional_fisherman d28.3; **defaults file** novice d1.4, in_every_color d1.4, amateur_miner d2.6, feather_me_impressed d2.9, miner d3.9, intermediate_miner d5.8, intermediate_fisherman d6.1, a_helping_hand d6.1, expert_miner d9.7, expert_fisherman d10, intermediate_lumberjack d10.8, bite_oh_algae d15.3, professional_miner d16.1, expert_lumberjack d16.7, professional_fisherman d17.4; **even base** feather_me_impressed d1.6, novice d1.8, in_every_color d5.2, a_helping_hand d6.1, amateur_miner d6.9, king_of_the_forest d8.8, highway_patrol d9.8, i_want_bacon d10.2, adept d10.9, tanners_exchange d14.3, amateur_lumberjack d14.8, amateur_fisherman d16.7, fisherman d16.8, lumberjack d19.4, miner d19.6, bite_oh_algae d20.1, amateur_alchemist d21.1, intermediate_lumberjack d22.8, intermediate_miner d23.5, intermediate_fisherman d23.7, worker d25.7, expert_lumberjack d26.2, cabinet_maker d26.3, expert_fisherman d26.8, tasks_farmer d27.1, arachnophobia_conquered d28.8; **even file** feather_me_impressed d1.4, novice d1.8, amateur_miner d5.5, in_every_color d5.5, a_helping_hand d6.1, miner d6.2, intermediate_miner d7.7, expert_miner d12, professional_miner d18.6

## B.4 Sizes for what the model leaves out

The most codes in the road's bank in the day (the game's bank starts at 50 slots; the road has none), its gold at the day's end, and the road's task steps and purchases.

| shape | codes d1 | codes d3 | codes d7 | codes d14 | codes d21 | codes d28 | gold d1 | gold d3 | gold d7 | gold d14 | gold d21 | gold d28 | task steps (h) | buy steps (h) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| defaults base | 23 | 44 | 66 | 98 | 116 | 122 | 4458 | 28790 | 58058 | 145695 | 155673 | 125703 | 194 (378.3) | 101 (6.8) |
| defaults file | 26 | 37 | 40 | 43 | 44 | 44 | 8681 | 26730 | 47618 | 59093 | 70568 | 101963 | 450 (510.3) | 0 (0) |
| even base | 19 | 16 | 45 | 60 | 81 | 104 | 7291 | 26370 | 61644 | 105637 | 152981 | 197587 | 93 (163.9) | 33 (1) |
| even file | 16 | 14 | 24 | 25 | 26 | 26 | 8482 | 32217 | 49763 | 62256 | 62256 | 62256 | 0 (0) | 0 (0) |

## B.3 Where it stalls

Spans of 6 h or more in which a character's levels do not move (the rule and target of the most hours in it, its first step's why), and steps of 12 h or more outside one; the ten longest a shape. The class of each cause is in the part by hand below.

### defaults base (166 in all)

| # | who | from (day) | hours | kind | steps | rule | target | why |
|---|---|---|---|---|---|---|---|---|
| 1 | Fifth | 19.1 | 238.2 | no level | 132 | free | ach:tasks_coins_fan:0 (92.2 h) | fighter, no fight admitted: filler (nothing else scores): Tasks Coins Fan: 903 tasks left, +5 pts in ~1761 h; 1 now (1.9 h) |
| 2 | First | 19.1 | 237.5 | no level | 128 | free | ach:tasks_coins_fan:0 (91.7 h) | fighter, no fight admitted: filler (nothing else scores): Tasks Coins Fan: 901 tasks left, +5 pts in ~1759 h; 1 now (1.9 h) |
| 3 | Fifth | 14.6 | 55.6 | no level | 37 | free | ach:bite_oh_algae:0 (35.2 h) | fighter, no fight admitted: objective: Bite! Oh, algae!: 1198 Algae left, +2 pts in ~96 h; 19 now (1.5 h) |
| 4 | First | 14.8 | 47.3 | no level | 31 | free | ach:bite_oh_algae:0 (35.2 h) | fighter, no fight admitted: objective: Bite! Oh, algae!: 1236 Algae left, +2 pts in ~98 h; 19 now (1.5 h) |
| 5 | First | 16.8 | 42.5 | no level | 28 | free | ach:amateur_alchemist:0 (38.9 h) | fighter, no fight admitted: objective: Amateur Alchemist: 5600 Sunflower left, +1 pts in ~49 h; 170 now (1.5 h) |
| 6 | Second | 13.7 | 41.7 | no level | 40 | today | ach:lumberjack:0 (15.7 h) | worker: objective: Lumberjack: 2160 Spruce Wood left, +1 pts in ~20 h; 164 now (1.5 h) |
| 7 | Fourth | 24.1 | 35.9 | no level | 21 | today | ach:tasks_farmer:0 (20.5 h) | worker: objective: Tasks Farmer: 34 tasks left, +1 pts in ~70 h; 1 now (1.9 h) |
| 8 | Fourth | 4.5 | 33.6 | no level | 25 | need | src:iron_ore (23.9 h) | worker, a need: supply: Iron Ore: 1737 actions short for jewelrycrafting 14 → 15 (Fire & Earth Amulet ×11) (+3 pts, chain ~1.1 h); Iron Rocks: 0 mining XP a gather; 163 gathers now (1.5 h) |
| 9 | Fourth | 13.2 | 29.7 | no level | 26 | need | src:cowhide (20.7 h) | worker, a need: supply: Cowhide: 1151 actions short for gearcrafting 29 → 30 (Hard Leather Boots ×30) (+2 pts, chain ~9.9 h); Cow: 0 combat XP a kill; 204 kills now (1.5 h); rests (the bank's cooked food is the fighters': 138k HP against their day's 1831k); wins 100% of fights, 26 s a win |
| 10 | Third | 16.6 | 29.2 | no level | 21 | need | mat:cooked_gudgeon (13.8 h) | worker, a need: supply: Cooked Gudgeon: 12080 short for Cooked Gudgeon ×12172 for Fifth's road to combat 50 (Imp, the raw in the bank) (+3 pts, chain ~295 h); 1080 made now (1.7 h) |

### defaults file (133 in all)

| # | who | from (day) | hours | kind | steps | rule | target | why |
|---|---|---|---|---|---|---|---|---|
| 1 | Fourth | 7.9 | 358.8 | no level | 249 | task | src:tasks_coin (352.9 h) | worker, its free hours: its monsters task, the standing work; cancels task 0 of 225 Mushmush for a coin (not admitted to Mushmush), takes a monsters task at the master (0.0 h); nothing asks its Coal; 1 of 3 cancels today |
| 2 | First | 21.5 | 178.2 | no level | 116 | free | fallback:mining (178.2 h) | fighter, no fight admitted: fallback (nothing else is open to First): Mithril Ore at mining 50, 113 now |
| 3 | Second | 21.5 | 169.2 | no level | 118 | task | src:tasks_coin (153.6 h) | worker, its free hours: its monsters task, the standing work; cancels task 0 of 225 Cow for a coin (not admitted to Cow), takes a monsters task at the master (0.0 h); nothing asks its Maple Wood; 1 of 3 cancels today |
| 4 | Fifth | 22.5 | 154.4 | no level | 101 | free | fallback:mining (154.4 h) | fighter, no fight admitted: fallback (nothing else is open to Fifth): Mithril Ore at mining 50, 102 now |
| 5 | Third | 24.6 | 105.2 | no level | 97 | fallback | fallback:fishing (64.1 h) | worker: fallback (nothing else is open to Third): Salmon at fishing 50, 103 now |
| 6 | Second | 20 | 34.8 | no level | 31 | fallback | fallback:woodcutting (20.2 h) | worker: fallback (nothing else is open to Second): Dead Wood at woodcutting 39, 115 now |
| 7 | Second | 18.7 | 32.7 | no level | 27 | fallback | fallback:woodcutting (20.9 h) | worker: fallback (nothing else is open to Second): Dead Wood at woodcutting 38, 115 now |
| 8 | Second | 14 | 32.6 | no level | 32 | task | src:tasks_coin (16.8 h) | worker, its free hours: its monsters task, the standing work; cancels task 0 of 225 Mushmush for a coin (not admitted to Mushmush), takes a monsters task at the master (0.0 h); nothing asks its Dead Wood; 1 of 3 cancels today |
| 9 | Second | 16.1 | 31.2 | no level | 32 | task | src:tasks_coin (19.9 h) | worker, its free hours: its monsters task, the standing work; cancels task 0 of 225 Mushmush for a coin (not admitted to Mushmush), takes a monsters task at the master (0.0 h); nothing asks its Dead Wood; 1 of 3 cancels today |
| 10 | Second | 6.4 | 28.6 | no level | 24 | task | src:tasks_coin (17.8 h) | worker, its free hours: its monsters task, the standing work; cancels task 0 of 225 Flying Snake for a coin (not admitted to Flying Snake), takes a monsters task at the master (0.0 h); nothing asks its Birch Wood; 2 of 3 cancels today |

### even base (176 in all)

| # | who | from (day) | hours | kind | steps | rule | target | why |
|---|---|---|---|---|---|---|---|---|
| 1 | Second | 16.8 | 79.3 | no level | 51 | free | ach:bite_oh_algae:0 (74.8 h) | fighter, no fight admitted: objective: Bite! Oh, algae!: 1300 Algae left, +2 pts in ~103 h; 19 now (1.5 h) |
| 2 | Second | 24 | 75.6 | no level | 40 | free | ach:tasks_farmer:0 (72.2 h) | fighter, no fight admitted: objective: Tasks Farmer: 49 tasks left, +1 pts in ~96 h; 1 now (1.9 h); task: cancels 0 of 225 Pig for a coin first (2.3 h left, a fresh draw 1.5 h + a coin 0.5 h) |
| 3 | Second | 21.1 | 69.8 | no level | 40 | free | ach:tasks_farmer:0 (69.6 h) | fighter, no fight admitted: objective: Tasks Farmer: 84 tasks left, +1 pts in ~164 h; 1 now (1.9 h); task: cancels 0 of 225 Mushmush for a coin first (2.8 h left, a fresh draw 1.7 h + a coin 0.5 h) |
| 4 | Fourth | 18.5 | 38.4 | no level | 25 | free | ach:miner:0 (25.8 h) | fighter, no fight admitted: objective: Miner: 2740 Iron Ore left, +1 pts in ~25 h; 163 now (1.5 h) |
| 5 | Fifth | 26.7 | 36.7 | no level | 23 | xp-pick | lvl:combat:31 (21.6 h) | fighter: the XP pick: combat 30 → 50: +3 pts behind it (grand_master), its road ends at 31 (no XP source there; 406 h to the gate at the pace before it); Ogre at 0.26 XP/s, 51 now (1.5 h) with 1 Cooked Bass from the bank; wins 100% of fights, 107 s a win |
| 6 | First | 16.3 | 34.3 | no level | 23 | xp-pick | lvl:combat:30 (24.6 h) | fighter: the XP pick: combat 26 → 50: +3 pts behind it (grand_master), its road ends at 30 (no XP source there; 857 h to the gate at the pace before it); Pig at 0.13 XP/s, 30 now (1.5 h); rests (no food in the bank; raw for Apple Pie waits for the cook); wins 86% of fights, 182 s a win |
| 7 | Fifth | 8.4 | 33.1 | no level | 29 | free | src:ash_wood (8.2 h) | fighter, no fight admitted: supply: Ash Wood: 1485 actions short for Adventurer Pants for Second (i_want_bacon (pig)) (+2 pts, chain ~50 h); Ash Tree: 0 woodcutting XP a gather; 189 gathers now (1.5 h) |
| 8 | Fourth | 6.1 | 29.2 | no level | 19 | free | ach:amateur_miner:0 (15 h) | fighter, no fight admitted: objective: Amateur Miner: 3166 Copper Ore left, +1 pts in ~25 h; 188 now (1.5 h) |
| 9 | Third | 15.7 | 29.1 | no level | 19 | xp-pick | lvl:combat:30 (29.1 h) | fighter: the XP pick: combat 29 → 50: +3 pts behind it (grand_master), its road ends at 30 (no XP source there; 580 h to the gate at the pace before it); Pig at 0.18 XP/s, 43 now (1.5 h); rests (no food in the bank; raw for Apple Pie waits for the cook); wins 100% of fights, 125 s a win |
| 10 | Second | 27.8 | 27.8 | no level | 22 | xp-pick | lvl:combat:31 (23.2 h) | fighter: the XP pick: combat 30 → 50: +3 pts behind it (grand_master), its road ends at 31 (no XP source there; 585 h to the gate at the pace before it); Spider at 0.19 XP/s, 40 now (1.5 h); rests (no food in the bank; raw for Cooked Rat Meat waits for the cook); wins 96% of fights, 134 s a win |

### even file (177 in all)

| # | who | from (day) | hours | kind | steps | rule | target | why |
|---|---|---|---|---|---|---|---|---|
| 1 | Fifth | 25.9 | 74.5 | no level | 49 | free | fallback:mining (74.5 h) | fighter, no fight admitted: fallback (nothing else is open to Fifth): Mithril Ore at mining 50, 102 now |
| 2 | Third | 25.9 | 73.8 | no level | 48 | free | fallback:mining (73.8 h) | fighter, no fight admitted: fallback (nothing else is open to Third): Mithril Ore at mining 50, 102 now |
| 3 | Fourth | 26 | 72.8 | no level | 48 | free | fallback:mining (72.8 h) | fighter, no fight admitted: fallback (nothing else is open to Fourth): Mithril Ore at mining 50, 102 now |
| 4 | First | 26 | 72.3 | no level | 47 | free | fallback:mining (72.3 h) | fighter, no fight admitted: fallback (nothing else is open to First): Mithril Ore at mining 50, 102 now |
| 5 | Second | 26.2 | 68.4 | no level | 45 | free | fallback:mining (68.4 h) | fighter, no fight admitted: fallback (nothing else is open to Second): Mithril Ore at mining 50, 102 now |
| 6 | Fourth | 4.1 | 24.6 | no level | 16 | xp-pick | lvl:combat:15 (24.6 h) | fighter: the XP pick: combat 14: Green Slime at 0.05 XP/s, 41 now (1.5 h); rests (no food in the bank; raw for Fried Eggs waits for the cook); wins 100% of fights, 131 s a win |
| 7 | First | 24.1 | 23.1 | no level | 15 | free | fallback:mining (23.1 h) | fighter, no fight admitted: fallback (nothing else is open to First): Mithril Ore at mining 48, 102 now |
| 8 | Second | 24.2 | 23.1 | no level | 15 | free | fallback:mining (23.1 h) | fighter, no fight admitted: fallback (nothing else is open to Second): Mithril Ore at mining 48, 102 now |
| 9 | Second | 25.2 | 23.1 | no level | 15 | free | fallback:mining (23.1 h) | fighter, no fight admitted: fallback (nothing else is open to Second): Mithril Ore at mining 49, 102 now |
| 10 | Third | 24 | 23.1 | no level | 15 | free | fallback:mining (23.1 h) | fighter, no fight admitted: fallback (nothing else is open to Third): Mithril Ore at mining 48, 102 now |

<!-- by hand below: day0.mts keeps everything after this line -->

## D. What the stages cure and what stays (by hand, on the runs above: base, and the kept file v3)

Each find of S10-05 as base / with the file / the board. The base runs on today's engine (f50ca82) repeat S10-05's: the
same days to 10, 20, 25 and 30 for the 1st in both shapes. The tables above hold every number; the hours by rule are from
the runs' steps (`D:\Temp\s10-16`).

1. **Where the roads end, the crafts by day.** Base `defaults`: the fighters stop at 36 from day 13, with the gear crafts
   at 25/31/21 on day 14 and 26/31/24 on day 28. File: the fighters stop at **18 from day 2.8** to day 28. The gear crafts
   stay at 12/2/20 (`defaults`) and 10/9/2 (`even`). The file breaks before the wall it was written to cure. Board: the 1st
   at 30 by day 8/11/15 (best/q1/median), with crafts (24)/(26)/(22) at the 1st's 30.
2. **Tools remade as weapons.** Base `defaults`: 10 tools by day 4 (copper_axe ×4, copper_pickaxe ×3, fishing_net ×3) and
   21 kill-hours on a tool. Base `even`: one of each, worn for 262 kill-hours. File: copper_dagger comes first (day 1.0
   and 1.1), and no tool is worn: **cured** (round 2). Board: apprentice_gloves, a tool, was its most made weapon in 1–9.
3. **The food made at 0 XP.** Base `defaults`: 63 h of cooking at 0 XP (36,657 units). The need is still sized to
   combat 50 ("Cooked Gudgeon ×12,172 for Fifth's road to combat 50", day 17.2). File: 6 h (3,784 units), but its fighters
   never pass 18, so no cure is shown. `noCookAhead` touches only the cook ahead (`consumables.ts stockCook`), not this need.
4. **`even`'s crafts with nobody to source them.** Base: the roads end at 30–32, the crafts stand at 23/26/15 on day 28,
   and the five fighters spend 1,273 h on `free`. File: 2,733 h on `free`, from 18.
5. **Gathering against the board.** The file moves it toward the board's road:
   - mining 11–15: iron 60% (base: copper 86%; board: iron 92%);
   - mining 21–25: coal 97% (base: iron 79%; board: coal 99%);
   - woodcutting 11–15: spruce 100% (base: ash 70%);
   - fishing 16–20: shrimp 78% (base: gudgeon 49%; board: shrimp 77%).
   At 26–30 it is still short of gold (18%; board 64%) and dead wood (21%; board 73%).
6. **Cooking and gear crafts against the board.**
   - Cooking, file: gudgeon then shrimp at 10–29 (board: shrimp, wolf meat, trout). Base: cooked chicken 87% at 10–19.
   - Jewelrycrafting 10–19, with the `train`: iron_ring 100% (base: air_and_water_amulet 37%; board: iron_ring first).
   - Gearcrafting 20–29: not reached with the file (it stays at 2 and 9).
7. **The first span of 6 h or more, and the gold left unspent.**
   - Base `defaults`: Fourth on day 2.0, 7.5 h (feathers for an Iron Dagger); gold 58,058 on day 7 and 145,695 on day 14.
   - File `defaults`: Fourth on day 1.9, 17 h on amateur_miner's copper (listed in "to 20"); gold 47,618 and 59,093.
   - Base `even`: First on day 1.6, 7.7 h on chickens, resting with no food; 61,644 and 105,637.
   - File `even`: Third on day 1.6, 6.1 h; 49,763 and 62,256.

**What the file itself breaks.**
- *A piece nobody can make.*
  - v1: none of "to 10"'s weapons can reach a level-1 fighter. sticky_dagger, sticky_sword and water_bow each ask a
    slime's drop, and no fight is admitted with nothing worn. Both shapes stand at combat 1 for 28 days.
  - v2 and v3: no stage to 25 lists legs, "to 10" lists no boots, and the listed body armour is never made, since the
    fighters win every fight to 10 without it. At 18, `gear.ts piecesFor` finds no listed set that wins any XP monster,
    not even a cow (8). So nobody sources cowhide, and "to 20"'s iron_armor, leather_hat and leather_boots are rejected
    ("nobody that is on sources Cowhide yet"). air_ring and fire_ring are rejected too: no one wins a flying snake for its
    wings.
  - Base passes 18 on pieces off the list: copper_legs_armor, copper_boots and feather_coat by level 8, then
    adventurer_vest, iron_boots, iron_shield and a highwayman_dagger drop.
  - ring_of_the_adept is the adept's reward, an item the model never grants.
- *A target nothing trains.*
  - Gearcrafting 10 and 20 (it stays at 2 and 9), weaponcrafting 20 (12), and alchemy 20 and 40 (1).
  - No gathering achievement is listed in "to 10", so the workers' tools are never made (one pickaxe), probably because
    the tools' lane roads read the list (`stage.md`).
- *Hours on a listed achievement too early.* amateur_miner (6,000 copper ore): 25 h from day 1.5 (`defaults`) and
  15 h from day 5.2 (`even`). The board closed it on days 5.2 (q1) and 6.7 (median).

## E. The rounds on the file

| file | change | what its run moved |
|---|---|---|
| v1 | the rules of the task applied (`stage.md`) | both shapes stand at combat 1 for 28 days ("no fight admitted"); points on day 28: 14 and 6 |
| v2 | + copper_dagger in "to 10" (O-C.3 1–5: worn weapon 1; the one level-1 weapon made of gathered copper alone) | the 1st to 10: from never to day 1.4 (`defaults`) and 1.8 (`even`); then 18 from day 2.8; points on day 28: 17 and 10 |
| v3 | + king_of_the_forest and slimed_to_none ("to 20"), i_want_bacon ("to 25"), arachnophobia_conquered ("to 30"): the kills O-C.3 dates in those bands | nothing: the same sha256 of the day lines as v2. Stop |

Kept: v3. It ties v2 on the 1st at 30, the 1st at 40 and the 5th at 30 (none of them is reached), and its achievements
follow the board's dated kills. The next file's first change was found by the probe after round 3, and no round is left
to run it: a piece for every slot of each road, the pieces base wore past 18. For "to 10": copper_legs_armor and
copper_boots. For "to 20": iron_legs_armor, iron_helm, iron_shield and adventurer_vest.

## F. The engine's list (the finds that stay with the file, by the hours they cost in 28 days)

| # | find | hours: `defaults` / `even` | place | change proposed, size | the fleet at the cap |
|---|---|---|---|---|---|
| 1 | Where no listed set wins an XP monster, the fighter gets no need. The XP road asks no piece of its own, and a stage with no combat gate ahead (novice done, adept not listed yet) gives no bundle | 1,260 / 2,733 h on `free` (file) | `gear.ts piecesFor`, `gearNeeds`; `decide.ts` rule 3 (`bundleOf`: "no XP source up to the gate — no candidate") | Ask the walls' set from the whole catalog for the slots the list leaves empty, and name those slots on the Stage card. 2 files, ~25 lines | no: no combat road at the cap |
| 2 | Nobody sources an even fleet's crafts: rule `train` trains only from the bank | — / 1,273 h on `free` (base; the file does not get there) | `decide.ts` rule `train`, `docs/arch/planner/order.md` | A fighter that holds a craft sources its training's materials as a worker would. 2 files, ~20 lines | no: today's crafts are workers' |
| 3 | The wall at 36: no gear craft trains once every fighter's road ends | 762 / — h on `free` (base; not reached with the file). Alchemy 20/40 also trains nothing with the file | `train.ts trainScore` | A floor for a craft under `craftTarget` (alchemy too) while a fighter below the cap has no XP source, as `train` gets `LISTED_SCORE`. 1 file, ~10 lines | no: the crafts are at their targets |
| 4 | The workers' tools are not made while the stage lists no gathering achievement | ~190 / — h (a tool's 10% on 1,937 gathering hours; file) | `gear.ts`, the tools' lane roads on `targetsOf` | A lane holder's tool asked whatever the list holds. 1 file, ~5 lines | no: tools held |
| 5 | The food need is sized to combat 50, not to where the road ends | 63 / 0.4 h of cooking at 0 XP (base); 6 / 0 (file) | `consumables.ts` (the road's food need) | Size it to the road's end. 1 file, ~10 lines | no: the road ends at the cap |

## G. The shape

- With the file, `defaults` reaches 10 on day 1.4 and `even` on 1.8 (0.4 days). Neither reaches 20. Points on day 28:
  17 against 10.
- Base: `defaults` is ahead by 4.9, 5.4 and 7.0 days at the 1st's 20, 25 and 30. `even`'s 3rd and 5th reach 30 (days 16.9
  and 20.9), and `defaults`' never do. Points on day 28: 44 against 36.
- The board: 10 fighters-and-workers fleets and 6 even at the first read (`book.md`). The model prefers `defaults`, as
  10 of the 16 did.

## What the model cannot say of an opening (for the rehearsal on the sandbox server)

- The starting kit: whether a character starts with the wooden_stick. v1's stall at combat 1 turns on it.
- The 50 bank slots against 44, 66 and 98 codes on days 3, 7 and 14 (base `defaults`).
- The exchange, and the gold it would spend: 58k to 146k lies unspent by day 7 to 14. The merchants' ore and wood for gold.
- The achievements' reward items: ring_of_the_adept ×6, golden eggs, the novice guide.
- The offerings and their favors (a_helping_hand).
- Fight seconds, rests and food at levels 1–20: the model is calibrated on 22–50.
- The tasks master's coins, behind which jasper and astralyte gate ring_of_chance, skull_wand and hard_leather_helmet.
- Whether the stage's narrowing plays as it does here once the runtime can buy a piece.
