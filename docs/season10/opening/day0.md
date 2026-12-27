# Day 0 in the outlook

S10-16: the runs with the stage file `docs/season10/opening/stage.json`, each beside its base (the same shape with no stage). S10-16, written by `scripts/season/day0.mts` from `G:/alex/projects/artifactsmmo/logs/world/2026-12-27.json`'s day-0 World (assumptions at the end of the run table's notes). A probe, not a verdict: the forward model has no bank slots, market, merchants or offerings (`docs/arch/outlook.md`). Board cells: best/q1/median of `board/pace.json` for the same track and season day (day 1 = 10-31; "—": no cell — before day 23 the board dates only cb1 and the points); ours are the road's day lines (a day's end).

## The runs

| shape | roles | days asked | days played | steps | seconds | end |
|---|---|---|---|---|---|---|
| defaults base | First fighter; Second worker (weaponcrafting, woodcutting); Third worker (gearcrafting, cooking, fishing); Fourth worker (jewelrycrafting, mining, woodcutting); Fifth fighter | 28 | 28 | 3642 | 335.077 | whole |
| defaults file | First fighter; Second worker (weaponcrafting, woodcutting); Third worker (gearcrafting, cooking, fishing); Fourth worker (jewelrycrafting, mining, woodcutting); Fifth fighter | 28 | 28 | 2883 | 85.54 | whole |
| today | First fighter; Second worker (weaponcrafting, woodcutting); Third worker (gearcrafting, cooking, fishing); Fourth worker (jewelrycrafting, mining, woodcutting); Fifth fighter | | | | | the same roles as defaults: the same World, its road |
| even base | First fighter; Second fighter; Third fighter; Fourth fighter; Fifth fighter | 28 | 28 | 2476 | 294.178 | whole |
| even file | First fighter; Second fighter; Third fighter; Fourth fighter; Fifth fighter | 28 | 28 | 2233 | 42.603 | whole |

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
| 17 | 36 · 43/36.8/33 | 24 · — | 20 · — | 36 · — | 35 · — | 26 · — | 26 · — | 31 · — | 24 · — | 41 · — | 12 · — | 32 · 52/38.8/29 |
| 18 | 36 · 45/37.8/34 | 24 · — | 20 · — | 37 · — | 36 · — | 28 · — | 26 · — | 31 · — | 24 · — | 41 · — | 12 · — | 35 · 58/40/30.5 |
| 19 | 36 · 46/38/35 | 24 · — | 20 · — | 38 · — | 38 · — | 30 · — | 26 · — | 31 · — | 24 · — | 41 · — | 12 · — | 36 · 60/42/33 |
| 20 | 36 · 47/39/35.5 | 24 · — | 20 · — | 40 · — | 39 · — | 33 · — | 26 · — | 31 · — | 24 · — | 41 · — | 12 · — | 36 · 61/45/33 |
| 21 | 36 · 48/40/36 | 24 · — | 20 · — | 41 · — | 41 · — | 34 · — | 26 · — | 31 · — | 24 · — | 41 · — | 12 · — | 39 · 67/46/35.5 |
| 22 | 36 · 49/40/37 | 24 · — | 20 · — | 43 · — | 42 · — | 36 · — | 26 · — | 31 · — | 24 · — | 41 · — | 12 · — | 40 · 76/47/38.5 |
| 23 | 36 · 49/41/38 | 24 · 46/41.3/37.5 | 20 · 43/26.5/22 | 44 · 50/45.5/41 | 44 · 50/49/41.5 | 38 · 50/47.8/42 | 26 · 41/39.3/34 | 31 · 45/40/34 | 24 · 40/35/31 | 41 · 50/50/50 | 12 · 50/50/49.5 | 40 · 80/49.8/39 |
| 24 | 36 · 50/41/39 | 24 · 50/40.5/36.5 | 20 · 43/35.3/23 | 45 · 50/44.3/41 | 45 · 50/44.8/40.5 | 39 · 50/48/42 | 26 · 41/35/31 | 31 · 46/39/33.5 | 24 · 41/35/31 | 41 · 50/50/46.5 | 12 · 50/50/42 | 42 · 82/52/41.5 |
| 25 | 36 · 50/42/39 | 25 · 50/39.8/33.5 | 20 · 45/34.8/27.5 | 46 · 50/42.8/40 | 46 · 50/45/41 | 41 · 50/45/39 | 27 · 41/35/30 | 31 · 46/36/32 | 24 · 41/35/30.5 | 41 · 50/50/42 | 12 · 50/50/43 | 43 · 84/53.5/42.5 |
| 26 | 36 · 50/43/39.5 | 25 · 50/40/35 | 20 · 48/36/26 | 48 · 50/43/41 | 48 · 50/45.5/41 | 43 · 50/46.5/39 | 27 · 45/35.5/31 | 31 · 47/38/32 | 24 · 41/35/31 | 41 · 50/50/43 | 12 · 50/50/44 | 43 · 94/55/43.5 |
| 27 | 36 · 50/44/40 | 25 · 50/40.5/35 | 20 · 50/38/27 | 49 · 50/44.5/41 | 49 · 50/47/41 | 45 · 50/47.5/40 | 27 · 45/37/31 | 31 · 47/38.5/33 | 24 · 44/35/31 | 41 · 50/50/45 | 12 · 50/50/44 | 43 · 97/56.8/45.5 |
| 28 | 36 · 50/44/41 | 25 · 50/41/36 | 20 · 50/38/31 | 50 · 50/46/41 | 50 · 50/48.5/42 | 46 · 50/49/41 | 27 · 50/37.5/31 | 31 · 48/39/35 | 24 · 44/38/31 | 41 · 50/50/48 | 12 · 50/50/47 | 44 · 100/59/47 |

### defaults file: by day

Combat of the 1st, 3rd and 5th character, the best in each skill, the points: ours, then the board's best/q1/median.

| day | cb1 | cb3 | cb5 | minin | woodc | fishi | weapo | gearc | jewel | cooki | alche | points |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 13 · —/—/— | 1 · — | 1 · — | 12 · — | 9 · — | 9 · — | 5 · — | 6 · — | 5 · — | 13 · — | 1 · — | 2 · 0/0/0 |
| 2 | 18 · —/—/— | 10 · — | 1 · — | 15 · — | 11 · — | 11 · — | 12 · — | 10 · — | 11 · — | 17 · — | 1 · — | 4 · 1/0/0 |
| 3 | 21 · 10/10/10 | 13 · — | 8 · — | 19 · — | 12 · — | 12 · — | 13 · — | 14 · — | 14 · — | 22 · — | 1 · — | 4 · 4/2/1.5 |
| 4 | 23 · 22/16/14 | 14 · — | 11 · — | 21 · — | 12 · — | 12 · — | 13 · — | 18 · — | 16 · — | 31 · — | 1 · — | 9 · 7/3/3 |
| 5 | 25 · 25/19/17 | 15 · — | 13 · — | 21 · — | 12 · — | 14 · — | 14 · — | 20 · — | 16 · — | 31 · — | 1 · — | 16 · 10/5/4 |
| 6 | 27 · 26/21.8/19.5 | 16 · — | 13 · — | 21 · — | 12 · — | 19 · — | 15 · — | 21 · — | 16 · — | 31 · — | 1 · — | 20 · 14/7/5 |
| 7 | 29 · 28/23.8/21 | 16 · — | 13 · — | 21 · — | 17 · — | 23 · — | 15 · — | 21 · — | 16 · — | 31 · — | 1 · — | 21 · 21/10.8/7 |
| 8 | 30 · 30/25/22.5 | 17 · — | 13 · — | 22 · — | 19 · — | 26 · — | 20 · — | 21 · — | 21 · — | 31 · — | 1 · — | 22 · 26/13/9.5 |
| 9 | 30 · 31/27.8/24 | 17 · — | 13 · — | 25 · — | 24 · — | 29 · — | 21 · — | 21 · — | 21 · — | 31 · — | 1 · — | 22 · 27/17/11.5 |
| 10 | 30 · 32/29/25 | 17 · — | 13 · — | 28 · — | 27 · — | 31 · — | 21 · — | 21 · — | 21 · — | 31 · — | 1 · — | 25 · 32/20/13.5 |
| 11 | 30 · 35/30/26 | 17 · — | 13 · — | 30 · — | 29 · — | 33 · — | 21 · — | 21 · — | 21 · — | 31 · — | 1 · — | 25 · 35/22.8/17 |
| 12 | 30 · 36/31.8/27.5 | 17 · — | 13 · — | 32 · — | 32 · — | 35 · — | 21 · — | 21 · — | 21 · — | 31 · — | 1 · — | 25 · 37/24/19.5 |
| 13 | 30 · 38/33/28.5 | 17 · — | 13 · — | 34 · — | 34 · — | 37 · — | 21 · — | 21 · — | 21 · — | 31 · — | 1 · — | 28 · 41/27/22 |
| 14 | 30 · 39/34/29.5 | 17 · — | 13 · — | 35 · — | 36 · — | 38 · — | 21 · — | 21 · — | 21 · — | 31 · — | 1 · — | 29 · 43/30.8/23 |
| 15 | 30 · 41/35/30.5 | 17 · — | 13 · — | 37 · — | 37 · — | 39 · — | 21 · — | 21 · — | 21 · — | 31 · — | 1 · — | 29 · 46/32.8/25 |
| 16 | 30 · 42/36/31.5 | 17 · — | 13 · — | 38 · — | 39 · — | 40 · — | 21 · — | 22 · — | 21 · — | 40 · — | 1 · — | 29 · 48/36.8/28 |
| 17 | 30 · 43/36.8/33 | 17 · — | 13 · — | 39 · — | 40 · — | 42 · — | 21 · — | 22 · — | 21 · — | 40 · — | 1 · — | 29 · 52/38.8/29 |
| 18 | 30 · 45/37.8/34 | 17 · — | 13 · — | 41 · — | 42 · — | 43 · — | 21 · — | 22 · — | 21 · — | 40 · — | 1 · — | 31 · 58/40/30.5 |
| 19 | 30 · 46/38/35 | 17 · — | 13 · — | 42 · — | 43 · — | 45 · — | 21 · — | 22 · — | 21 · — | 40 · — | 1 · — | 31 · 60/42/33 |
| 20 | 30 · 47/39/35.5 | 17 · — | 13 · — | 43 · — | 45 · — | 46 · — | 21 · — | 22 · — | 21 · — | 40 · — | 1 · — | 34 · 61/45/33 |
| 21 | 30 · 48/40/36 | 17 · — | 13 · — | 45 · — | 46 · — | 47 · — | 21 · — | 22 · — | 21 · — | 40 · — | 1 · — | 34 · 67/46/35.5 |
| 22 | 30 · 49/40/37 | 17 · — | 13 · — | 46 · — | 47 · — | 48 · — | 21 · — | 22 · — | 21 · — | 40 · — | 1 · — | 34 · 76/47/38.5 |
| 23 | 30 · 49/41/38 | 17 · 46/41.3/37.5 | 13 · 43/26.5/22 | 47 · 50/45.5/41 | 48 · 50/49/41.5 | 50 · 50/47.8/42 | 21 · 41/39.3/34 | 22 · 45/40/34 | 21 · 40/35/31 | 40 · 50/50/50 | 1 · 50/50/49.5 | 34 · 80/49.8/39 |
| 24 | 30 · 50/41/39 | 17 · 50/40.5/36.5 | 13 · 43/35.3/23 | 48 · 50/44.3/41 | 49 · 50/44.8/40.5 | 50 · 50/48/42 | 21 · 41/35/31 | 22 · 46/39/33.5 | 21 · 41/35/31 | 50 · 50/50/46.5 | 1 · 50/50/42 | 34 · 82/52/41.5 |
| 25 | 30 · 50/42/39 | 19 · 50/39.8/33.5 | 16 · 45/34.8/27.5 | 50 · 50/42.8/40 | 50 · 50/45/41 | 50 · 50/45/39 | 21 · 41/35/30 | 22 · 46/36/32 | 21 · 41/35/30.5 | 50 · 50/50/42 | 1 · 50/50/43 | 34 · 84/53.5/42.5 |
| 26 | 30 · 50/43/39.5 | 23 · 50/40/35 | 20 · 48/36/26 | 50 · 50/43/41 | 50 · 50/45.5/41 | 50 · 50/46.5/39 | 21 · 45/35.5/31 | 22 · 47/38/32 | 21 · 41/35/31 | 50 · 50/50/43 | 1 · 50/50/44 | 34 · 94/55/43.5 |
| 27 | 30 · 50/44/40 | 25 · 50/40.5/35 | 22 · 50/38/27 | 50 · 50/44.5/41 | 50 · 50/47/41 | 50 · 50/47.5/40 | 21 · 45/37/31 | 22 · 47/38.5/33 | 21 · 44/35/31 | 50 · 50/50/45 | 1 · 50/50/44 | 34 · 97/56.8/45.5 |
| 28 | 30 · 50/44/41 | 26 · 50/41/36 | 24 · 50/38/31 | 50 · 50/46/41 | 50 · 50/48.5/42 | 50 · 50/49/41 | 21 · 50/37.5/31 | 22 · 48/39/35 | 21 · 44/38/31 | 50 · 50/50/48 | 1 · 50/50/47 | 34 · 100/59/47 |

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
| 20 | 30 · 47/39/35.5 | 30 · — | 30 · — | 22 · — | 22 · — | 21 · — | 20 · — | 24 · — | 12 · — | 30 · — | 12 · — | 26 · 61/45/33 |
| 21 | 30 · 48/40/36 | 30 · — | 30 · — | 26 · — | 25 · — | 24 · — | 20 · — | 24 · — | 12 · — | 30 · — | 12 · — | 26 · 67/46/35.5 |
| 22 | 30 · 49/40/37 | 30 · — | 30 · — | 28 · — | 28 · — | 27 · — | 20 · — | 24 · — | 12 · — | 30 · — | 12 · — | 27 · 76/47/38.5 |
| 23 | 30 · 49/41/38 | 30 · 46/41.3/37.5 | 30 · 43/26.5/22 | 30 · 50/45.5/41 | 30 · 50/49/41.5 | 30 · 50/47.8/42 | 20 · 41/39.3/34 | 24 · 45/40/34 | 12 · 40/35/31 | 40 · 50/50/50 | 12 · 50/50/49.5 | 29 · 80/49.8/39 |
| 24 | 30 · 50/41/39 | 30 · 50/40.5/36.5 | 30 · 43/35.3/23 | 33 · 50/44.3/41 | 32 · 50/44.8/40.5 | 32 · 50/48/42 | 20 · 41/35/31 | 24 · 46/39/33.5 | 12 · 41/35/31 | 41 · 50/50/46.5 | 12 · 50/50/42 | 29 · 82/52/41.5 |
| 25 | 30 · 50/42/39 | 30 · 50/39.8/33.5 | 30 · 45/34.8/27.5 | 35 · 50/42.8/40 | 34 · 50/45/41 | 34 · 50/45/39 | 20 · 41/35/30 | 24 · 46/36/32 | 12 · 41/35/30.5 | 41 · 50/50/42 | 12 · 50/50/43 | 30 · 84/53.5/42.5 |
| 26 | 30 · 50/43/39.5 | 30 · 50/40/35 | 30 · 48/36/26 | 36 · 50/43/41 | 35 · 50/45.5/41 | 36 · 50/46.5/39 | 20 · 45/35.5/31 | 24 · 47/38/32 | 12 · 41/35/31 | 41 · 50/50/43 | 12 · 50/50/44 | 33 · 94/55/43.5 |
| 27 | 30 · 50/44/40 | 30 · 50/40.5/35 | 30 · 50/38/27 | 37 · 50/44.5/41 | 35 · 50/47/41 | 36 · 50/47.5/40 | 22 · 45/37/31 | 25 · 47/38.5/33 | 21 · 44/35/31 | 44 · 50/50/45 | 12 · 50/50/44 | 36 · 97/56.8/45.5 |
| 28 | 31 · 50/44/41 | 31 · 50/41/36 | 31 · 50/38/31 | 37 · 50/46/41 | 35 · 50/48.5/42 | 36 · 50/49/41 | 23 · 50/37.5/31 | 25 · 48/39/35 | 21 · 44/38/31 | 44 · 50/50/48 | 12 · 50/50/47 | 36 · 100/59/47 |

### even file: by day

Combat of the 1st, 3rd and 5th character, the best in each skill, the points: ours, then the board's best/q1/median.

| day | cb1 | cb3 | cb5 | minin | woodc | fishi | weapo | gearc | jewel | cooki | alche | points |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 10 · —/—/— | 10 · — | 10 · — | 8 · — | 6 · — | 1 · — | 5 · — | 3 · — | 1 · — | 1 · — | 1 · — | 2 · 0/0/0 |
| 2 | 12 · —/—/— | 12 · — | 12 · — | 8 · — | 6 · — | 1 · — | 7 · — | 3 · — | 1 · — | 1 · — | 1 · — | 2 · 1/0/0 |
| 3 | 14 · 10/10/10 | 13 · — | 13 · — | 8 · — | 6 · — | 1 · — | 7 · — | 3 · — | 1 · — | 1 · — | 1 · — | 2 · 4/2/1.5 |
| 4 | 15 · 22/16/14 | 14 · — | 14 · — | 8 · — | 6 · — | 1 · — | 7 · — | 6 · — | 1 · — | 1 · — | 1 · — | 2 · 7/3/3 |
| 5 | 16 · 25/19/17 | 15 · — | 15 · — | 16 · — | 6 · — | 1 · — | 10 · — | 8 · — | 1 · — | 1 · — | 1 · — | 4 · 10/5/4 |
| 6 | 18 · 26/21.8/19.5 | 15 · — | 15 · — | 21 · — | 6 · — | 1 · — | 10 · — | 8 · — | 1 · — | 1 · — | 1 · — | 7 · 14/7/5 |
| 7 | 18 · 28/23.8/21 | 16 · — | 15 · — | 24 · — | 6 · — | 1 · — | 10 · — | 8 · — | 1 · — | 1 · — | 1 · — | 8 · 21/10.8/7 |
| 8 | 18 · 30/25/22.5 | 18 · — | 15 · — | 27 · — | 6 · — | 1 · — | 10 · — | 8 · — | 1 · — | 1 · — | 1 · — | 8 · 26/13/9.5 |
| 9 | 18 · 31/27.8/24 | 18 · — | 15 · — | 29 · — | 6 · — | 1 · — | 10 · — | 8 · — | 1 · — | 1 · — | 1 · — | 8 · 27/17/11.5 |
| 10 | 18 · 32/29/25 | 18 · — | 17 · — | 29 · — | 6 · — | 1 · — | 10 · — | 8 · — | 1 · — | 1 · — | 1 · — | 8 · 32/20/13.5 |
| 11 | 18 · 35/30/26 | 18 · — | 18 · — | 31 · — | 6 · — | 1 · — | 10 · — | 8 · — | 1 · — | 1 · — | 1 · — | 9 · 35/22.8/17 |
| 12 | 18 · 36/31.8/27.5 | 18 · — | 18 · — | 33 · — | 6 · — | 1 · — | 10 · — | 8 · — | 1 · — | 1 · — | 1 · — | 9 · 37/24/19.5 |
| 13 | 18 · 38/33/28.5 | 18 · — | 18 · — | 35 · — | 6 · — | 1 · — | 10 · — | 8 · — | 1 · — | 1 · — | 1 · — | 9 · 41/27/22 |
| 14 | 18 · 39/34/29.5 | 18 · — | 18 · — | 36 · — | 6 · — | 1 · — | 10 · — | 8 · — | 1 · — | 1 · — | 1 · — | 9 · 43/30.8/23 |
| 15 | 18 · 41/35/30.5 | 18 · — | 18 · — | 38 · — | 6 · — | 1 · — | 10 · — | 8 · — | 1 · — | 1 · — | 1 · — | 9 · 46/32.8/25 |
| 16 | 18 · 42/36/31.5 | 18 · — | 18 · — | 39 · — | 6 · — | 1 · — | 10 · — | 8 · — | 1 · — | 1 · — | 1 · — | 9 · 48/36.8/28 |
| 17 | 18 · 43/36.8/33 | 18 · — | 18 · — | 40 · — | 6 · — | 1 · — | 10 · — | 8 · — | 1 · — | 1 · — | 1 · — | 9 · 52/38.8/29 |
| 18 | 18 · 45/37.8/34 | 18 · — | 18 · — | 42 · — | 6 · — | 1 · — | 10 · — | 8 · — | 1 · — | 1 · — | 1 · — | 10 · 58/40/30.5 |
| 19 | 18 · 46/38/35 | 18 · — | 18 · — | 43 · — | 6 · — | 1 · — | 10 · — | 8 · — | 1 · — | 1 · — | 1 · — | 10 · 60/42/33 |
| 20 | 18 · 47/39/35.5 | 18 · — | 18 · — | 44 · — | 6 · — | 1 · — | 10 · — | 8 · — | 1 · — | 1 · — | 1 · — | 10 · 61/45/33 |
| 21 | 18 · 48/40/36 | 18 · — | 18 · — | 45 · — | 6 · — | 1 · — | 10 · — | 8 · — | 1 · — | 1 · — | 1 · — | 10 · 67/46/35.5 |
| 22 | 18 · 49/40/37 | 18 · — | 18 · — | 47 · — | 6 · — | 1 · — | 10 · — | 8 · — | 1 · — | 1 · — | 1 · — | 10 · 76/47/38.5 |
| 23 | 18 · 49/41/38 | 18 · 46/41.3/37.5 | 18 · 43/26.5/22 | 48 · 50/45.5/41 | 6 · 50/49/41.5 | 1 · 50/47.8/42 | 10 · 41/39.3/34 | 8 · 45/40/34 | 1 · 40/35/31 | 1 · 50/50/50 | 1 · 50/50/49.5 | 10 · 80/49.8/39 |
| 24 | 18 · 50/41/39 | 18 · 50/40.5/36.5 | 18 · 43/35.3/23 | 49 · 50/44.3/41 | 6 · 50/44.8/40.5 | 1 · 50/48/42 | 10 · 41/35/31 | 8 · 46/39/33.5 | 1 · 41/35/31 | 1 · 50/50/46.5 | 1 · 50/50/42 | 10 · 82/52/41.5 |
| 25 | 18 · 50/42/39 | 18 · 50/39.8/33.5 | 18 · 45/34.8/27.5 | 50 · 50/42.8/40 | 6 · 50/45/41 | 1 · 50/45/39 | 10 · 41/35/30 | 8 · 46/36/32 | 1 · 41/35/30.5 | 1 · 50/50/42 | 1 · 50/50/43 | 10 · 84/53.5/42.5 |
| 26 | 18 · 50/43/39.5 | 18 · 50/40/35 | 18 · 48/36/26 | 50 · 50/43/41 | 6 · 50/45.5/41 | 1 · 50/46.5/39 | 10 · 45/35.5/31 | 8 · 47/38/32 | 1 · 41/35/31 | 1 · 50/50/43 | 1 · 50/50/44 | 10 · 94/55/43.5 |
| 27 | 18 · 50/44/40 | 18 · 50/40.5/35 | 18 · 50/38/27 | 50 · 50/44.5/41 | 6 · 50/47/41 | 1 · 50/47.5/40 | 10 · 45/37/31 | 8 · 47/38.5/33 | 1 · 44/35/31 | 1 · 50/50/45 | 1 · 50/50/44 | 10 · 97/56.8/45.5 |
| 28 | 18 · 50/44/41 | 18 · 50/41/36 | 18 · 50/38/31 | 50 · 50/46/41 | 6 · 50/48.5/42 | 1 · 50/49/41 | 10 · 50/37.5/31 | 8 · 48/39/35 | 1 · 44/38/31 | 1 · 50/50/48 | 1 · 50/50/47 | 10 · 100/59/47 |

### The day the 1st, 3rd and 5th pass a combat level

Ours: the season day (decimal) the k-th character first stood at the level; the board's: the first day whose best, q1 and median stand there (a day's end).

| who | 10 | 20 | 25 | 30 | 40 | 50 |
|---|---|---|---|---|---|---|
| defaults base 1st | 1.6 | 3.7 | 5.5 | 8.5 | — | — |
| defaults file 1st | 1.6 | 3.5 | 5.6 | 8 | — | — |
| even base 1st | 1.8 | 8.6 | 10.9 | 15.5 | — | — |
| even file 1st | 1.8 | — | — | — | — | — |
| board cb1 best/q1/med | 3/3/3 | 4/6/7 | 5/8/10 | 8/11/15 | 15/21/27 | 24/36/48 |
| defaults base 3rd | 3.5 | 12.7 | 25.2 | — | — | — |
| defaults file 3rd | 2.7 | 26.1 | 27.8 | — | — | — |
| even base 3rd | 1.9 | 9.4 | 12.1 | 16.9 | — | — |
| even file 3rd | 1.9 | — | — | — | — | — |
| board cb3 best/q1/med | 23/23/23 | 23/23/23 | 23/23/23 | 23/23/23 | 23/23/34 | 24/43/— |
| defaults base 5th | 4.7 | 13.6 | — | — | — | — |
| defaults file 5th | 4.5 | 26.9 | — | — | — | — |
| even base 5th | 2.6 | 9.9 | 13.3 | 20.9 | — | — |
| even file 5th | 1.9 | — | — | — | — | — |
| board cb5 best/q1/med | 23/23/23 | 23/23/23 | 23/23/25 | 23/24/28 | 23/31/— | 27/—/— |

### C. The base and the file

The day (decimal) the 1st, 3rd and 5th character first stands at a combat level, and the points at day line 7, 14, 21 and 28: each run, the board's best/q1/median (pace.json: the first day whose cell stands there, a day's end; ≤23: the board's first cell), and S10-05's record of 12-18 (own/day0.md; ≤d: own/day0.json's day lines).

| | defaults base | defaults file | even base | even file | board best/q1/med | S10-05 defaults | S10-05 even |
|---|---|---|---|---|---|---|---|
| 1st to 10 | 1.6 | 1.6 | 1.8 | 1.8 | 3/3/3 | 1.6 | 1.8 |
| 1st to 20 | 3.7 | 3.5 | 8.6 | — | 4/6/7 | 3.7 | 8.6 |
| 1st to 25 | 5.5 | 5.6 | 10.9 | — | 5/8/10 | 5.5 | 10.9 |
| 1st to 30 | 8.5 | 8 | 15.5 | — | 8/11/15 | 8.5 | 15.5 |
| 1st to 35 | 13 | — | — | — | 11/15/19 | ≤13 | — |
| 1st to 40 | — | — | — | — | 15/21/27 | — | — |
| 3rd to 10 | 3.5 | 2.7 | 1.9 | 1.9 | ≤23/≤23/≤23 | 3.5 | 1.9 |
| 3rd to 20 | 12.7 | 26.1 | 9.4 | — | ≤23/≤23/≤23 | 12.2 | 9.4 |
| 3rd to 25 | 25.2 | 27.8 | 12.1 | — | ≤23/≤23/≤23 | 17.9 | 12.1 |
| 3rd to 30 | — | — | 16.9 | — | ≤23/≤23/≤23 | — | 16.9 |
| 3rd to 35 | — | — | — | — | ≤23/≤23/≤23 | — | — |
| 3rd to 40 | — | — | — | — | ≤23/≤23/34 | — | — |
| 5th to 10 | 4.7 | 4.5 | 2.6 | 1.9 | ≤23/≤23/≤23 | 4.7 | 2.6 |
| 5th to 20 | 13.6 | 26.9 | 9.9 | — | ≤23/≤23/≤23 | 14.2 | 9.9 |
| 5th to 25 | — | — | 13.3 | — | ≤23/≤23/25 | — | 13.3 |
| 5th to 30 | — | — | 20.9 | — | ≤23/24/28 | — | 20.9 |
| 5th to 35 | — | — | — | — | ≤23/24/35 | — | — |
| 5th to 40 | — | — | — | — | ≤23/31/— | — | — |
| points d7 | 16 | 21 | 6 | 8 | 21/10.8/7 | 16 | 6 |
| points d14 | 24 | 29 | 17 | 9 | 43/30.8/23 | 23 | 17 |
| points d21 | 39 | 34 | 26 | 10 | 67/46/35.5 | 39 | 26 |
| points d28 | 44 | 34 | 36 | 10 | 100/59/47 | 44 | 36 |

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
| 36–40 | imp (1.5 h, 100%) | spider (3.3 h, 70%) · imp (1.4 h, 30%) |  | battlestaff · 19 | battlestaff · 17.7 |  |

### defaults base: the gear pieces and tools made (60)

d1.1 copper_axe×1 for Second by Second · d1.1 copper_axe×1 for Second by Second · d1.1 copper_axe×1 for Second by Second · d1.1 fishing_net×1 for Third by Second · d1.1 copper_pickaxe×1 for Fourth by Second · d1.1 copper_boots×1 for Fifth by Third · d1.1 fishing_net×1 for Third by Second · d1.1 fishing_net×1 for Third by Second · d1.1 wooden_shield×2 for Fifth by Third · d1.1 copper_helmet×2 for Fifth by Third · d1.1 copper_ring×2 for First by Fourth · d1.1 copper_pickaxe×1 for Fourth by Second · d1.2 copper_boots×1 for First by Third · d1.2 copper_axe×1 for Second by Second · d1.3 copper_legs_armor×2 for First by Third · d1.3 feather_coat×2 for Fifth by Third · d1.3 copper_ring×2 for First by Fourth · d1.5 copper_pickaxe×1 for Fourth by Second · d1.5 sticky_dagger×1 for Fifth by Second · d1.6 sticky_sword×1 for First by Second · d2 life_amulet×2 for First by Fourth · d2.3 greater_wooden_staff×2 for Fifth by Second · d2.6 iron_boots×2 for Fifth by Third · d2.6 adventurer_vest×2 for Fifth by Third · d2.9 iron_shield×1 for First by Third · d3 iron_shield×1 for Fifth by Third · d3.3 adventurer_pants×1 for Fifth by Third · d4.2 air_and_water_amulet×1 for First by Fourth · d4.2 lucky_wizard_hat×2 for First by Third · d4.3 mushmush_jacket×2 for Fifth by Third · d4.7 adventurer_boots×1 for Fifth by Third · d6 air_ring×1 for Fifth by Fourth · d6.4 skeleton_helmet×2 for Fifth by Third · d6.4 skeleton_pants×2 for Fifth by Third · d6.9 hard_leather_pants×1 for Fifth by Third · d7 air_and_water_amulet×1 for Fifth by Fourth · d7.1 hard_leather_pants×1 for First by Third · d7.2 tromatising_mask×2 for Fifth by Third · d7.4 air_and_water_amulet×1 for Fifth by Fourth · d7.8 fire_and_earth_amulet×1 for First by Fourth · d7.8 skull_staff×1 for Fifth by Second · d8.1 hard_leather_boots×1 for Fifth by Third · d8.5 hard_leather_boots×1 for Fifth by Third · d8.6 skeleton_armor×1 for First by Third · d8.9 skeleton_armor×1 for Fifth by Third · d9 snakeskin_legs_armor×1 for First by Third · d9.6 steel_ring×4 for First by Fourth · d9.7 magic_wizard_hat×1 for Fifth by Third · d9.8 battlestaff×1 for Fifth by Second · d9.8 steel_boots×2 for Fifth by Third · d9.8 magic_wizard_hat×1 for First by Third · d9.8 snakeskin_boots×1 for First by Third · d9.8 hard_leather_armor×1 for Fifth by Third · d9.9 steel_armor×1 for First by Third · d10 steel_helm×1 for Fifth by Third · d10.1 snakeskin_legs_armor×1 for First by Third · d25.2 steel_pickaxe×1 for Fourth by Second · d25.2 steel_axe×1 for Second by Second · d25.2 steel_fishing_rod×1 for Third by Second · d25.3 satchel×5 for First by Third

### defaults base: the gathering skills' road to 30

Resource (hours, share) by the gatherer's band in the skill; the board's from opening.md.

| skill | band | ours | board |
|---|---|---|---|
| alchemy | 1–5 | sunflower_field (4.4 h, 100%) | sunflower_field 1 (24, 100%) |
| alchemy | 6–10 | sunflower_field (9 h, 100%) | sunflower_field 1 (24, 86%) · nettle 20 (15, 14%) |
| alchemy | 11–15 | sunflower_field (38.4 h, 100%) | nettle 20 (23, 90%) · sunflower_field 1 (21, 10%) |
| fishing | 1–5 | gudgeon_spot (4.5 h, 100%) | gudgeon_spot 1 (24, 100%) |
| fishing | 6–10 | gudgeon_spot (22.5 h, 83%) · shrimp_spot (4.5 h, 17%) | gudgeon_spot 1 (24, 92%) · shrimp_spot 10 (16, 8%) |
| fishing | 11–15 | shrimp_spot (27 h, 100%) | shrimp_spot 10 (24, 90%) · gudgeon_spot 1 (22, 10%) |
| fishing | 16–20 | gudgeon_spot (44.4 h, 49%) · shrimp_spot (41.9 h, 46%) · trout_spot (4.5 h, 5%) | shrimp_spot 10 (24, 77%) · trout_spot 20 (18, 23%) |
| fishing | 21–25 | trout_spot (57.1 h, 54%) · gudgeon_spot (45.1 h, 43%) · shrimp_spot (3 h, 3%) | trout_spot 20 (24, 99%) · bass_spot 30 (2, 1%) |
| fishing | 26–30 | trout_spot (37.5 h, 81%) · bass_spot (9 h, 19%) | trout_spot 20 (22, 57%) · bass_spot 30 (16, 43%) |
| mining | 1–5 | copper_rocks (7.8 h, 100%) | copper_rocks 1 (24, 100%) |
| mining | 6–10 | copper_rocks (43.1 h, 91%) · iron_rocks (4.5 h, 9%) | copper_rocks 1 (24, 90%) · iron_rocks 10 (17, 10%) |
| mining | 11–15 | copper_rocks (144.4 h, 86%) · iron_rocks (23.4 h, 14%) | iron_rocks 10 (24, 92%) · copper_rocks 1 (22, 8%) |
| mining | 16–20 | iron_rocks (56.5 h, 99%) · copper_rocks (0.5 h, 1%) | iron_rocks 10 (24, 93%) · coal_rocks 20 (12, 7%) |
| mining | 21–25 | iron_rocks (129.3 h, 79%) · coal_rocks (35.1 h, 21%) | coal_rocks 20 (24, 99%) · gold_rocks 30 (3, 1%) |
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
| jewelrycrafting | 20–29 | steel_ring 20 (52, 66%) · air_and_water_amulet 10 (21, 27%) · water_ring 15 (4, 5%) · air_ring 15 (2, 3%) | steel_ring 20: 2094 (23) · skull_amulet 20: 461 (20) · dreadful_amulet 20: 190 (19) · ring_of_chance 20: 58 (11) |
| weaponcrafting | 1–9 | fire_staff 5 (26, 30%) · ash_rolling_pin 1 (18, 20%) · sticky_dagger 5 (18, 20%) · water_bow 5 (10, 11%) | apprentice_gloves 1: 3164 (24) · sticky_dagger 5: 421 (21) · sticky_sword 5: 330 (23) · water_bow 5: 309 (23) |
| weaponcrafting | 10–19 | iron_dagger 10 (129, 59%) · greater_wooden_staff 10 (69, 31%) · sticky_dagger 5 (14, 6%) · fire_bow 10 (8, 4%) | iron_dagger 10: 1357 (23) · fire_bow 10: 1061 (22) · greater_wooden_staff 10: 835 (23) · iron_sword 10: 789 (23) |
| weaponcrafting | 20–29 | battlestaff 20 (69, 53%) · steel_battleaxe 20 (40, 31%) · iron_dagger 10 (9, 7%) · steel_axe 20 (5, 4%) | battlestaff 20: 1400 (23) · steel_battleaxe 20: 856 (24) · shuriken 20: 640 (19) · hunting_bow 20: 596 (22) |

### defaults file: what each fighter fought and wore, by band of combat

Monster (hours, share of the band's kill hours); worn: the weapon of most hours and the armour's mean level (shield, helmet, body, legs, boots; empty 0), hours-weighted.

| band | First: fought | Fifth: fought | board (opening.md) | First: worn | Fifth: worn | board worn |
|---|---|---|---|---|---|---|
| 1–5 | yellow_slime (1.5 h, 100%) | yellow_slime (1.5 h, 100%) | chicken 1 (24, 96%) · yellow_slime 2 (3, 3%) · green_slime 4 (1, 1%) · sheep 5 (1, 0%) | copper_dagger · 0.2 | copper_dagger · 0.2 | weapon 1, armour 0.2 — read, 4 acc. (day 31.4) |
| 6–10 | green_slime (7.5 h, 56%) · blue_slime (3 h, 22%) · yellow_slime (1.5 h, 11%) | green_slime (6.1 h, 43%) · blue_slime (3 h, 22%) · chicken (1.9 h, 13%) | chicken 1 (24, 88%) · green_slime 4 (7, 6%) · yellow_slime 2 (11, 5%) · blue_slime 6 (3, 1%) · red_slime 7 (1, 0%) · cow 8 (1, 0%) | copper_dagger · 1.4 | copper_dagger · 1.4 | weapon 5, armour 1.2 — read, 4 acc. (day 31.7) |
| 11–15 | red_slime (9.4 h, 51%) · green_slime (7.7 h, 41%) · blue_slime (1.5 h, 8%) | green_slime (10.1 h, 55%) · red_slime (8.2 h, 45%) | green_slime 4 (24, 35%) · sheep 5 (24, 25%) · yellow_slime 2 (24, 15%) · chicken 1 (24, 11%) · red_slime 7 (9, 6%) · blue_slime 6 (15, 6%) | sticky_sword · 2.6 | sticky_sword · 2.6 | weapon 10, armour 4.2 — read, 14 acc. (day 29.9) |
| 16–20 | red_slime (13.3 h, 31%) · cow (11.2 h, 26%) · mushmush (6.9 h, 16%) | highwayman (19 h, 59%) · red_slime (10 h, 31%) · cow (3 h, 9%) | mushmush 10 (24, 38%) · cow 8 (24, 21%) · red_slime 7 (24, 17%) · blue_slime 6 (24, 12%) · flying_snake 12 (18, 8%) · highwayman 15 (9, 2%) | highwayman_dagger · 3.8 | greater_wooden_staff · 5.6 | weapon 10, armour 10.2 — read, 18 acc. (day 29.6) |
| 21–25 | pig (22.4 h, 55%) · skeleton (10.4 h, 26%) · wolf (5.6 h, 14%) | highwayman (36.9 h, 72%) · pig (6 h, 12%) · flying_snake (3.5 h, 7%) | highwayman 15 (24, 37%) · flying_snake 12 (24, 24%) · wolf 15 (21, 19%) · king_slime 15 (21, 11%) · skeleton 18 (13, 4%) · pig 19 (6, 3%) | highwayman_dagger · 12.6 | highwayman_dagger · 11.1 | weapon 20, armour 15 — read, 28 acc. (day 29.9) |
| 26–30 | pig (40.6 h, 88%) · skeleton (5.5 h, 12%) | pig (38.1 h, 81%) · skeleton (8.8 h, 19%) | skeleton 18 (24, 38%) · pig 19 (24, 25%) · corrupted_ogre 20 (23, 14%) · ogre 20 (18, 9%) · vampire 24 (10, 3%) · spider 20 (15, 3%) | highwayman_dagger · 15 | highwayman_dagger · 16 | weapon 20, armour 18 — read, 37 acc. (day 28.1) |

### defaults file: the gear pieces and tools made (35)

d1.1 wooden_shield×2 for First by Third · d1.1 copper_dagger×2 for Fifth by Second · d1.1 copper_helmet×2 for Fifth by Third · d1.1 copper_boots×2 for Fifth by Third · d1.3 copper_legs_armor×2 for First by Third · d1.5 sticky_dagger×2 for Fifth by Second · d1.5 sticky_sword×2 for First by Second · d1.5 copper_ring×4 for First by Fourth · d1.6 feather_coat×2 for First by Third · d1.6 copper_pickaxe×1 for Fourth by Second · d2.1 life_amulet×1 for Fifth by Fourth · d2.2 greater_wooden_staff×1 for First by Second · d2.5 iron_dagger×1 for First by Second · d2.7 air_and_water_amulet×1 for Fifth by Fourth · d2.8 iron_boots×1 for Fifth by Third · d2.9 air_and_water_amulet×1 for First by Fourth · d2.9 iron_ring×3 for First by Fourth · d3 leather_hat×1 for Fifth by Third · d3 iron_armor×1 for Fifth by Third · d3 greater_wooden_staff×1 for Fifth by Second · d3.1 iron_dagger×1 for Fifth by Second · d3.1 air_and_water_amulet×1 for Fifth by Fourth · d3.1 adventurer_vest×1 for Fifth by Third · d3.2 adventurer_vest×1 for Fifth by Third · d4.1 copper_axe×1 for Second by Second · d4.1 fishing_net×1 for Third by Second · d4.1 leather_boots×1 for First by Third · d4.2 lucky_wizard_hat×2 for First by Third · d4.2 mushmush_jacket×1 for First by Third · d4.3 iron_boots×1 for First by Third · d4.3 iron_shield×1 for First by Third · d4.3 iron_shield×1 for First by Third · d5.3 skeleton_helmet×2 for First by Third · d5.4 skeleton_pants×2 for First by Third · d5.4 skeleton_armor×1 for First by Third

### defaults file: the gathering skills' road to 30

Resource (hours, share) by the gatherer's band in the skill; the board's from opening.md.

| skill | band | ours | board |
|---|---|---|---|
| fishing | 1–5 | gudgeon_spot (1.5 h, 100%) | gudgeon_spot 1 (24, 100%) |
| fishing | 6–10 | gudgeon_spot (7.5 h, 83%) · shrimp_spot (1.5 h, 17%) | gudgeon_spot 1 (24, 92%) · shrimp_spot 10 (16, 8%) |
| fishing | 11–15 | shrimp_spot (10.5 h, 100%) | shrimp_spot 10 (24, 90%) · gudgeon_spot 1 (22, 10%) |
| fishing | 16–20 | shrimp_spot (15 h, 77%) · trout_spot (4.5 h, 23%) | shrimp_spot 10 (24, 77%) · trout_spot 20 (18, 23%) |
| fishing | 21–25 | trout_spot (28.5 h, 100%) | trout_spot 20 (24, 99%) · bass_spot 30 (2, 1%) |
| fishing | 26–30 | trout_spot (34.5 h, 77%) · bass_spot (10.5 h, 23%) | trout_spot 20 (22, 57%) · bass_spot 30 (16, 43%) |
| mining | 1–5 | copper_rocks (7.1 h, 100%) | copper_rocks 1 (24, 100%) |
| mining | 6–10 | copper_rocks (38 h, 96%) · iron_rocks (1.5 h, 4%) | copper_rocks 1 (24, 90%) · iron_rocks 10 (17, 10%) |
| mining | 11–15 | iron_rocks (32.7 h, 57%) · copper_rocks (24.8 h, 43%) | iron_rocks 10 (24, 92%) · copper_rocks 1 (22, 8%) |
| mining | 16–20 | iron_rocks (72.8 h, 94%) · coal_rocks (4.5 h, 6%) · copper_rocks (0.4 h, 1%) | iron_rocks 10 (24, 93%) · coal_rocks 20 (12, 7%) |
| mining | 21–25 | coal_rocks (64 h, 63%) · iron_rocks (37.8 h, 37%) | coal_rocks 20 (24, 99%) · gold_rocks 30 (3, 1%) |
| mining | 26–30 | coal_rocks (74.8 h, 77%) · gold_rocks (22.5 h, 23%) | gold_rocks 30 (22, 64%) · coal_rocks 20 (24, 36%) · strange_rocks 35 (1, 0%) |
| woodcutting | 1–5 | ash_tree (8.6 h, 100%) | ash_tree 1 (24, 100%) |
| woodcutting | 6–10 | ash_tree (20.6 h, 93%) · spruce_tree (1.5 h, 7%) | ash_tree 1 (24, 94%) · spruce_tree 10 (11, 6%) |
| woodcutting | 11–15 | ash_tree (28.4 h, 76%) · spruce_tree (9 h, 24%) | spruce_tree 10 (24, 87%) · ash_tree 1 (24, 13%) |
| woodcutting | 16–20 | spruce_tree (30 h, 100%) | spruce_tree 10 (24, 68%) · birch_tree 20 (18, 32%) |
| woodcutting | 21–25 | birch_tree (44.9 h, 100%) | birch_tree 20 (24, 92%) · dead_tree 30 (10, 8%) |
| woodcutting | 26–30 | birch_tree (73.3 h, 100%) | dead_tree 30 (19, 73%) · birch_tree 20 (22, 24%) · magic_tree 35 (5, 3%) |

### defaults file: what each craft trained on up to 30

Units made by craft and train steps, by the crafter's decade in the skill ("code level (units, share)"; the units are counted as hours in the share).

| skill | decade | ours | board |
|---|---|---|---|
| cooking | 1–9 | cooked_gudgeon 1 (171, 64%) · cooked_chicken 1 (84, 31%) · fried_eggs 5 (14, 5%) | cooked_chicken 1: 522480 (24) · cooked_gudgeon 1: 224396 (24) · cooked_beef 5: 175102 (23) · fried_eggs 5: 13636 (9) |
| cooking | 10–19 | cooked_chicken 1 (1429, 45%) · cooked_gudgeon 1 (855, 27%) · cooked_shrimp 10 (300, 9%) · cooked_beef 5 (246, 8%) | cooked_shrimp 10: 253601 (23) · cooked_wolf_meat 15: 111979 (23) · cheese 10: 35752 (22) · mushroom_soup 15: 7227 (18) |
| cooking | 20–29 | cooked_chicken 1 (1662, 62%) · apple_pie 20 (518, 19%) · cooked_beef 5 (193, 7%) · cooked_porkchop 20 (173, 7%) | cooked_trout 20: 382422 (23) · cooked_porkchop 20: 102747 (23) · apple_pie 20: 16404 (21) |
| gearcrafting | 1–9 | feather_coat 5 (31, 32%) · copper_boots 1 (25, 26%) · copper_helmet 1 (21, 22%) · copper_legs_armor 5 (17, 18%) | feather_coat 5: 833 (24) · wooden_shield 1: 483 (22) · copper_helmet 1: 480 (24) · copper_armor 5: 315 (22) |
| gearcrafting | 10–19 | iron_boots 10 (151, 71%) · iron_armor 10 (19, 9%) · leather_hat 10 (17, 8%) · feather_coat 5 (9, 4%) | iron_boots 10: 893 (24) · leather_hat 10: 665 (21) · leather_boots 10: 459 (19) · iron_armor 10: 417 (21) |
| gearcrafting | 20–29 | skeleton_armor 20 (8, 24%) · hard_leather_boots 20 (8, 24%) · skeleton_helmet 20 (6, 18%) · lucky_wizard_hat 15 (6, 18%) | snakeskin_legs_armor 25: 1427 (20) · skeleton_armor 20: 1289 (24) · skeleton_pants 20: 901 (23) · skeleton_helmet 20: 892 (24) |
| jewelrycrafting | 1–9 | life_amulet 5 (56, 60%) · copper_ring 1 (37, 40%) | life_amulet 5: 2222 (24) · copper_ring 1: 1434 (24) |
| jewelrycrafting | 10–19 | life_amulet 5 (88, 56%) · iron_ring 10 (49, 31%) · air_and_water_amulet 10 (15, 10%) · air_ring 15 (5, 3%) | iron_ring 10: 948 (24) · air_ring 15: 823 (23) · air_and_water_amulet 10: 628 (23) · fire_ring 15: 516 (21) |
| weaponcrafting | 1–9 | sticky_dagger 5 (25, 30%) · copper_axe 1 (23, 27%) · water_bow 5 (16, 19%) · fire_staff 5 (15, 18%) | apprentice_gloves 1: 3164 (24) · sticky_dagger 5: 421 (21) · sticky_sword 5: 330 (23) · water_bow 5: 309 (23) |
| weaponcrafting | 10–19 | iron_dagger 10 (59, 46%) · fire_bow 10 (47, 36%) · sticky_dagger 5 (16, 12%) · fire_staff 5 (3, 2%) | iron_dagger 10: 1357 (23) · fire_bow 10: 1061 (22) · greater_wooden_staff 10: 835 (23) · iron_sword 10: 789 (23) |
| weaponcrafting | 20–29 | fire_bow 10 (28, 67%) · steel_battleaxe 20 (12, 29%) · battlestaff 20 (2, 5%) | battlestaff 20: 1400 (23) · steel_battleaxe 20: 856 (24) · shuriken 20: 640 (19) · hunting_bow 20: 596 (22) |

### even base: what each fighter fought and wore, by band of combat

Monster (hours, share of the band's kill hours); worn: the weapon of most hours and the armour's mean level (shield, helmet, body, legs, boots; empty 0), hours-weighted.

| band | First: fought | Second: fought | Third: fought | Fourth: fought | Fifth: fought | board (opening.md) | First: worn | Second: worn | Third: worn | Fourth: worn | Fifth: worn | board worn |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1–5 | chicken (2.5 h, 100%) | yellow_slime (1.5 h, 50%) · chicken (1.5 h, 50%) | yellow_slime (1.5 h, 50%) · chicken (1.5 h, 50%) | yellow_slime (1.5 h, 100%) | yellow_slime (1.5 h, 100%) | chicken 1 (24, 96%) · yellow_slime 2 (3, 3%) · green_slime 4 (1, 1%) · sheep 5 (1, 0%) | copper_axe · 0.3 | fishing_net · 0.5 | copper_axe · 0.4 | copper_dagger · 0.2 | copper_dagger · 0.4 | weapon 1, armour 0.2 — read, 4 acc. (day 31.4) |
| 6–10 | chicken (37.6 h, 83%) · yellow_slime (7.5 h, 17%) | yellow_slime (13.5 h, 43%) · green_slime (12 h, 38%) · chicken (6 h, 19%) | green_slime (21 h, 67%) · chicken (7.2 h, 23%) · yellow_slime (3 h, 10%) | green_slime (12 h, 53%) · chicken (6 h, 27%) · yellow_slime (4.5 h, 20%) | green_slime (10.5 h, 47%) · yellow_slime (6 h, 27%) · chicken (6 h, 27%) | chicken 1 (24, 88%) · green_slime 4 (7, 6%) · yellow_slime 2 (11, 5%) · blue_slime 6 (3, 1%) · red_slime 7 (1, 0%) · cow 8 (1, 0%) | copper_pickaxe · 0 | fishing_net · 0.6 | copper_axe · 0.4 | copper_dagger · 0.4 | copper_dagger · 0.4 | weapon 5, armour 1.2 — read, 4 acc. (day 31.7) |
| 11–15 | yellow_slime (39 h, 51%) · green_slime (24 h, 31%) · red_slime (8.4 h, 11%) | green_slime (56.8 h, 73%) · blue_slime (10.5 h, 13%) · yellow_slime (4.5 h, 6%) | green_slime (49.4 h, 65%) · sheep (15 h, 20%) · blue_slime (4.5 h, 6%) | green_slime (38.8 h, 42%) · yellow_slime (25.5 h, 28%) · chicken (14.9 h, 16%) | green_slime (37.3 h, 49%) · yellow_slime (25.5 h, 33%) · blue_slime (9.1 h, 12%) | green_slime 4 (24, 35%) · sheep 5 (24, 25%) · yellow_slime 2 (24, 15%) · chicken 1 (24, 11%) · red_slime 7 (9, 6%) · blue_slime 6 (15, 6%) | fishing_net · 0.1 | copper_pickaxe · 0.6 | copper_axe · 0.4 | copper_dagger · 0.4 | copper_dagger · 0.4 | weapon 10, armour 4.2 — read, 14 acc. (day 29.9) |
| 16–20 | cow (19.5 h, 34%) · highwayman (13.6 h, 24%) · red_slime (12 h, 21%) | red_slime (16.6 h, 22%) · blue_slime (14.9 h, 20%) · mushmush (14.9 h, 20%) | red_slime (18.1 h, 25%) · cow (15 h, 21%) · blue_slime (13.4 h, 19%) | flying_snake (16.9 h, 35%) · highwayman (9 h, 19%) · blue_slime (6 h, 12%) | red_slime (20.3 h, 28%) · cow (16.4 h, 23%) · highwayman (14.9 h, 21%) | mushmush 10 (24, 38%) · cow 8 (24, 21%) · red_slime 7 (24, 17%) · blue_slime 6 (24, 12%) · flying_snake 12 (18, 8%) · highwayman 15 (9, 2%) | highwayman_dagger · 5 | sticky_dagger · 3.6 | sticky_dagger · 3.1 | greater_wooden_staff · 7.2 | sticky_dagger · 3.6 | weapon 10, armour 10.2 — read, 18 acc. (day 29.6) |
| 21–25 | highwayman (91.1 h, 99%) · flying_snake (1 h, 1%) | pig (37.6 h, 61%) · highwayman (13.5 h, 22%) · skeleton (10.5 h, 17%) | highwayman (43.6 h, 63%) · pig (23.9 h, 35%) · wolf (1.3 h, 2%) | pig (33 h, 58%) · highwayman (12 h, 21%) · skeleton (9.4 h, 17%) | highwayman (82.5 h, 97%) · wolf (1.5 h, 2%) · flying_snake (1.5 h, 2%) | highwayman 15 (24, 37%) · flying_snake 12 (24, 24%) · wolf 15 (21, 19%) · king_slime 15 (21, 11%) · skeleton 18 (13, 4%) · pig 19 (6, 3%) | highwayman_dagger · 7 | highwayman_dagger · 9.6 | highwayman_dagger · 7.6 | highwayman_dagger · 9.5 | highwayman_dagger · 6.8 | weapon 20, armour 15 — read, 28 acc. (day 29.9) |
| 26–30 | pig (94.5 h, 67%) · cow (16.3 h, 11%) · spider (15.2 h, 11%) | pig (99 h, 70%) · rat (14.8 h, 10%) · cow (10.1 h, 7%) | pig (97.7 h, 76%) · ogre (10.5 h, 8%) · rat (5.8 h, 4%) | pig (85.5 h, 59%) · ogre (22.6 h, 16%) · cow (13.5 h, 9%) | pig (80.6 h, 59%) · cow (19.4 h, 14%) · ogre (12.8 h, 9%) | skeleton 18 (24, 38%) · pig 19 (24, 25%) · corrupted_ogre 20 (23, 14%) · ogre 20 (18, 9%) · vampire 24 (10, 3%) · spider 20 (15, 3%) | highwayman_dagger · 11.5 | highwayman_dagger · 10.6 | highwayman_dagger · 10 | highwayman_dagger · 11.7 | highwayman_dagger · 10.5 | weapon 20, armour 18 — read, 37 acc. (day 28.1) |
| 31–35 | rat (10.4 h, 87%) · vampire (1.5 h, 13%) | rat (13.4 h, 100%) | rat (13.4 h, 64%) · vampire (7.4 h, 36%) | spider (1.5 h, 59%) · wolf (1 h, 41%) | rat (19.4 h, 100%) |  | wooden_club · 16.1 | wooden_club · 17 | wooden_club · 17.9 | skull_staff · 16.2 | wooden_club · 17 | weapon 30, armour 21.1 — read, 43 acc. (day 30) |

### even base: the gear pieces and tools made (62)

d1.1 copper_axe×1 for Fifth by First · d1.1 copper_boots×4 for Fifth by Second · d1.1 copper_pickaxe×1 for First by First · d1.1 copper_helmet×4 for Second by Second · d1.1 fishing_net×1 for First by First · d1.1 wooden_shield×1 for Fifth by Second · d1.1 copper_dagger×2 for Fifth by First · d4.9 sticky_dagger×3 for Fifth by First · d7.3 greater_wooden_staff×1 for Fourth by First · d7.3 fire_bow×1 for Second by First · d7.3 copper_legs_armor×1 for Fourth by Second · d7.3 feather_coat×1 for Fourth by Second · d7.3 life_amulet×2 for First by Third · d7.4 life_amulet×1 for First by Third · d7.4 adventurer_vest×1 for First by Second · d7.5 leather_hat×1 for Second by Second · d7.5 leather_boots×1 for Second by Second · d7.5 leather_hat×1 for Second by Second · d7.6 leather_boots×2 for Fifth by Second · d7.7 greater_wooden_staff×2 for Second by First · d7.7 leather_armor×2 for First by Second · d7.7 fire_bow×2 for Third by First · d7.7 leather_armor×1 for Second by Second · d7.8 leather_legs_armor×2 for Fifth by Second · d8.3 leather_boots×1 for First by Second · d8.5 leather_boots×1 for First by Second · d9.3 lucky_wizard_hat×2 for Fourth by Second · d9.4 mushmush_jacket×1 for Second by Second · d9.4 mushmush_wizard_hat×2 for Fourth by Second · d9.5 mushmush_wizard_hat×1 for Third by Second · d9.6 lucky_wizard_hat×1 for Second by Second · d20.2 skeleton_pants×4 for First by Second · d20.3 hard_leather_boots×2 for First by Second · d20.4 hard_leather_pants×2 for Second by Second · d20.4 skeleton_armor×5 for Fifth by Second · d20.4 tromatising_mask×1 for Second by Second · d20.4 iron_shield×1 for First by Second · d20.4 skeleton_helmet×4 for Fifth by Second · d20.4 fire_and_earth_amulet×2 for Second by Third · d20.4 iron_shield×1 for First by Second · d20.5 tromatising_mask×2 for First by Second · d20.6 hard_leather_boots×2 for Fifth by Second · d21 skull_staff×2 for First by First · d21 battlestaff×1 for Fifth by First · d21.1 hard_leather_pants×1 for Fifth by Second · d27.1 hard_leather_helmet×3 for First by Second · d27.2 skull_ring×10 for Fifth by Third · d27.2 steel_ring×1 for Third by Third · d27.3 snakeskin_boots×1 for Fifth by Second · d27.3 steel_pickaxe×1 for Fourth by First · d27.3 battlestaff×3 for Fifth by First · d27.3 snakeskin_boots×1 for Fifth by Second · d27.4 magic_wizard_hat×5 for Third by Second · d27.5 snakeskin_boots×1 for Third by Second · d27.5 steel_boots×2 for Third by Second · d27.5 shuriken×2 for Fourth by First · d27.5 hunting_bow×1 for Third by First · d27.6 hard_leather_armor×1 for Fourth by Second · d28.1 steel_axe×1 for Third by First · d28.1 piggy_pants×1 for Third by Second · d28.1 steel_boots×3 for Second by Second · d28.2 piggy_pants×1 for Third by Second

### even base: the gathering skills' road to 30

Resource (hours, share) by the gatherer's band in the skill; the board's from opening.md.

| skill | band | ours | board |
|---|---|---|---|
| alchemy | 1–5 | sunflower_field (7.5 h, 100%) | sunflower_field 1 (24, 100%) |
| alchemy | 6–10 | sunflower_field (31.5 h, 100%) | sunflower_field 1 (24, 86%) · nettle 20 (15, 14%) |
| alchemy | 11–15 | sunflower_field (12.8 h, 100%) | nettle 20 (23, 90%) · sunflower_field 1 (21, 10%) |
| fishing | 1–5 | gudgeon_spot (7.5 h, 100%) | gudgeon_spot 1 (24, 100%) |
| fishing | 6–10 | gudgeon_spot (39.5 h, 87%) · shrimp_spot (6 h, 13%) | gudgeon_spot 1 (24, 92%) · shrimp_spot 10 (16, 8%) |
| fishing | 11–15 | gudgeon_spot (94.5 h, 80%) · shrimp_spot (23.1 h, 20%) | shrimp_spot 10 (24, 90%) · gudgeon_spot 1 (22, 10%) |
| fishing | 16–20 | shrimp_spot (22.5 h, 72%) · gudgeon_spot (8.7 h, 28%) | shrimp_spot 10 (24, 77%) · trout_spot 20 (18, 23%) |
| fishing | 21–25 | trout_spot (30 h, 76%) · shrimp_spot (5.2 h, 13%) · gudgeon_spot (4.5 h, 11%) | trout_spot 20 (24, 99%) · bass_spot 30 (2, 1%) |
| fishing | 26–30 | trout_spot (34.6 h, 77%) · bass_spot (10.5 h, 23%) | trout_spot 20 (22, 57%) · bass_spot 30 (16, 43%) |
| mining | 1–5 | copper_rocks (8.7 h, 100%) | copper_rocks 1 (24, 100%) |
| mining | 6–10 | copper_rocks (36.5 h, 96%) · iron_rocks (1.5 h, 4%) | copper_rocks 1 (24, 90%) · iron_rocks 10 (17, 10%) |
| mining | 11–15 | iron_rocks (19.4 h, 52%) · copper_rocks (18 h, 48%) | iron_rocks 10 (24, 92%) · copper_rocks 1 (22, 8%) |
| mining | 16–20 | iron_rocks (25.4 h, 100%) | iron_rocks 10 (24, 93%) · coal_rocks 20 (12, 7%) |
| mining | 21–25 | coal_rocks (26.8 h, 52%) · iron_rocks (25.2 h, 48%) | coal_rocks 20 (24, 99%) · gold_rocks 30 (3, 1%) |
| mining | 26–30 | coal_rocks (36 h, 100%) | gold_rocks 30 (22, 64%) · coal_rocks 20 (24, 36%) · strange_rocks 35 (1, 0%) |
| woodcutting | 1–5 | ash_tree (4.5 h, 100%) | ash_tree 1 (24, 100%) |
| woodcutting | 6–10 | ash_tree (23.9 h, 89%) · spruce_tree (3 h, 11%) | ash_tree 1 (24, 94%) · spruce_tree 10 (11, 6%) |
| woodcutting | 11–15 | ash_tree (25.5 h, 65%) · spruce_tree (13.5 h, 35%) | spruce_tree 10 (24, 87%) · ash_tree 1 (24, 13%) |
| woodcutting | 16–20 | spruce_tree (36 h, 89%) · birch_tree (4.5 h, 11%) | spruce_tree 10 (24, 68%) · birch_tree 20 (18, 32%) |
| woodcutting | 21–25 | birch_tree (56 h, 75%) · spruce_tree (18.9 h, 25%) | birch_tree 20 (24, 92%) · dead_tree 30 (10, 8%) |
| woodcutting | 26–30 | birch_tree (74.8 h, 78%) · dead_tree (21 h, 22%) | dead_tree 30 (19, 73%) · birch_tree 20 (22, 24%) · magic_tree 35 (5, 3%) |

### even base: what each craft trained on up to 30

Units made by craft and train steps, by the crafter's decade in the skill ("code level (units, share)"; the units are counted as hours in the share).

| skill | decade | ours | board |
|---|---|---|---|
| alchemy | 1–9 | small_health_potion 5 (200, 100%) | small_health_potion 5: 46428 (24) · recall_potion 5: 46330 (20) |
| cooking | 1–9 | cooked_chicken 1 (1080, 100%) | cooked_chicken 1: 522480 (24) · cooked_gudgeon 1: 224396 (24) · cooked_beef 5: 175102 (23) · fried_eggs 5: 13636 (9) |
| gearcrafting | 1–9 | copper_armor 5 (58, 72%) · copper_boots 1 (13, 16%) · wooden_shield 1 (6, 7%) · copper_helmet 1 (4, 5%) | feather_coat 5: 833 (24) · wooden_shield 1: 483 (22) · copper_helmet 1: 480 (24) · copper_armor 5: 315 (22) |
| gearcrafting | 10–19 | leather_hat 10 (124, 69%) · leather_boots 10 (17, 9%) · mushmush_jacket 15 (11, 6%) · mushmush_wizard_hat 15 (11, 6%) | iron_boots 10: 893 (24) · leather_hat 10: 665 (21) · leather_boots 10: 459 (19) · iron_armor 10: 417 (21) |
| gearcrafting | 20–29 | leather_hat 10 (34, 29%) · skeleton_helmet 20 (27, 23%) · hard_leather_boots 20 (12, 10%) · mushmush_wizard_hat 15 (5, 4%) | snakeskin_legs_armor 25: 1427 (20) · skeleton_armor 20: 1289 (24) · skeleton_pants 20: 901 (23) · skeleton_helmet 20: 892 (24) |
| jewelrycrafting | 1–9 | copper_ring 1 (75, 66%) · life_amulet 5 (38, 34%) | life_amulet 5: 2222 (24) · copper_ring 1: 1434 (24) |
| jewelrycrafting | 10–19 | air_and_water_amulet 10 (128, 62%) · life_amulet 5 (49, 24%) · air_ring 15 (28, 14%) · fire_and_earth_amulet 10 (2, 1%) | iron_ring 10: 948 (24) · air_ring 15: 823 (23) · air_and_water_amulet 10: 628 (23) · fire_ring 15: 516 (21) |
| jewelrycrafting | 20–29 | skull_ring 20 (14, 93%) · steel_ring 20 (1, 7%) | steel_ring 20: 2094 (23) · skull_amulet 20: 461 (20) · dreadful_amulet 20: 190 (19) · ring_of_chance 20: 58 (11) |
| weaponcrafting | 1–9 | apprentice_gloves 1 (138, 87%) · copper_axe 1 (13, 8%) · sticky_dagger 5 (3, 2%) · copper_dagger 1 (2, 1%) | apprentice_gloves 1: 3164 (24) · sticky_dagger 5: 421 (21) · sticky_sword 5: 330 (23) · water_bow 5: 309 (23) |
| weaponcrafting | 10–19 | fire_staff 5 (98, 38%) · fire_bow 10 (85, 33%) · greater_wooden_staff 10 (38, 15%) · iron_dagger 10 (36, 14%) | iron_dagger 10: 1357 (23) · fire_bow 10: 1061 (22) · greater_wooden_staff 10: 835 (23) · iron_sword 10: 789 (23) |
| weaponcrafting | 20–29 | hunting_bow 20 (22, 50%) · battlestaff 20 (13, 30%) · shuriken 20 (5, 11%) · skull_staff 20 (2, 5%) | battlestaff 20: 1400 (23) · steel_battleaxe 20: 856 (24) · shuriken 20: 640 (19) · hunting_bow 20: 596 (22) |

### even file: what each fighter fought and wore, by band of combat

Monster (hours, share of the band's kill hours); worn: the weapon of most hours and the armour's mean level (shield, helmet, body, legs, boots; empty 0), hours-weighted.

| band | First: fought | Second: fought | Third: fought | Fourth: fought | Fifth: fought | board (opening.md) | First: worn | Second: worn | Third: worn | Fourth: worn | Fifth: worn | board worn |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1–5 | yellow_slime (1.5 h, 100%) | yellow_slime (1.5 h, 100%) | yellow_slime (1.5 h, 100%) | yellow_slime (1.5 h, 100%) | yellow_slime (1.5 h, 100%) | chicken 1 (24, 96%) · yellow_slime 2 (3, 3%) · green_slime 4 (1, 1%) · sheep 5 (1, 0%) | copper_dagger · 0.6 | copper_dagger · 0.4 | copper_dagger · 0.2 | copper_dagger · 0.2 | copper_dagger · 0.4 | weapon 1, armour 0.2 — read, 4 acc. (day 31.4) |
| 6–10 | green_slime (12 h, 53%) · chicken (9 h, 40%) · yellow_slime (1.5 h, 7%) | green_slime (10.5 h, 47%) · yellow_slime (7.5 h, 33%) · chicken (4.5 h, 20%) | yellow_slime (15 h, 59%) · green_slime (6 h, 23%) · chicken (4.5 h, 18%) | yellow_slime (15 h, 59%) · green_slime (6 h, 23%) · chicken (4.5 h, 18%) | green_slime (13.6 h, 50%) · yellow_slime (9 h, 33%) · chicken (4.5 h, 17%) | chicken 1 (24, 88%) · green_slime 4 (7, 6%) · yellow_slime 2 (11, 5%) · blue_slime 6 (3, 1%) · red_slime 7 (1, 0%) · cow 8 (1, 0%) | copper_dagger · 0.6 | copper_dagger · 0.6 | copper_dagger · 0.2 | copper_dagger · 0.2 | copper_dagger · 0.2 | weapon 5, armour 1.2 — read, 4 acc. (day 31.7) |
| 11–15 | green_slime (38.8 h, 54%) · yellow_slime (25.6 h, 36%) · blue_slime (6 h, 8%) | green_slime (37.3 h, 53%) · yellow_slime (25.5 h, 36%) · red_slime (4.5 h, 6%) | green_slime (40.2 h, 54%) · yellow_slime (27 h, 36%) · blue_slime (7.5 h, 10%) | green_slime (40.2 h, 53%) · yellow_slime (27 h, 36%) · blue_slime (7.5 h, 10%) | green_slime (43.1 h, 58%) · yellow_slime (24 h, 32%) · blue_slime (7.5 h, 10%) | green_slime 4 (24, 35%) · sheep 5 (24, 25%) · yellow_slime 2 (24, 15%) · chicken 1 (24, 11%) · red_slime 7 (9, 6%) · blue_slime 6 (15, 6%) | copper_dagger · 0.7 | copper_dagger · 0.7 | copper_dagger · 0.3 | copper_dagger · 0.5 | copper_dagger · 0.4 | weapon 10, armour 4.2 — read, 14 acc. (day 29.9) |
| 16–20 | blue_slime (9 h, 50%) · red_slime (9 h, 50%) | red_slime (10.5 h, 54%) · blue_slime (9 h, 46%) | blue_slime (9 h, 50%) · red_slime (9 h, 50%) | red_slime (10.5 h, 58%) · blue_slime (7.5 h, 42%) | blue_slime (9 h, 50%) · red_slime (9 h, 50%) | mushmush 10 (24, 38%) · cow 8 (24, 21%) · red_slime 7 (24, 17%) · blue_slime 6 (24, 12%) · flying_snake 12 (18, 8%) · highwayman 15 (9, 2%) | iron_dagger · 1.6 | iron_dagger · 1.6 | iron_dagger · 1.6 | iron_dagger · 1.6 | iron_dagger · 1.6 | weapon 10, armour 10.2 — read, 18 acc. (day 29.6) |

### even file: the gear pieces and tools made (7)

d1.1 wooden_shield×2 for First by Second · d1.1 copper_boots×5 for First by Second · d1.1 copper_helmet×1 for Fourth by Second · d1.1 copper_dagger×5 for First by First · d1.2 copper_helmet×1 for Second by Second · d4.9 copper_legs_armor×1 for First by Second · d5.5 iron_dagger×1 for Fifth by First

### even file: the gathering skills' road to 30

Resource (hours, share) by the gatherer's band in the skill; the board's from opening.md.

| skill | band | ours | board |
|---|---|---|---|
| mining | 1–5 | copper_rocks (7.5 h, 100%) | copper_rocks 1 (24, 100%) |
| mining | 6–10 | copper_rocks (45.8 h, 92%) · iron_rocks (4.1 h, 8%) | copper_rocks 1 (24, 90%) · iron_rocks 10 (17, 10%) |
| mining | 11–15 | iron_rocks (52.3 h, 100%) | iron_rocks 10 (24, 92%) · copper_rocks 1 (22, 8%) |
| mining | 16–20 | iron_rocks (86.7 h, 79%) · coal_rocks (22.4 h, 21%) | iron_rocks 10 (24, 93%) · coal_rocks 20 (12, 7%) |
| mining | 21–25 | coal_rocks (164.6 h, 100%) | coal_rocks 20 (24, 99%) · gold_rocks 30 (3, 1%) |
| mining | 26–30 | coal_rocks (202 h, 79%) · gold_rocks (52.5 h, 21%) | gold_rocks 30 (22, 64%) · coal_rocks 20 (24, 36%) · strange_rocks 35 (1, 0%) |
| woodcutting | 1–5 | ash_tree (2.7 h, 100%) | ash_tree 1 (24, 100%) |
| woodcutting | 6–10 | ash_tree (0.5 h, 100%) | ash_tree 1 (24, 94%) · spruce_tree 10 (11, 6%) |

### even file: what each craft trained on up to 30

Units made by craft and train steps, by the crafter's decade in the skill ("code level (units, share)"; the units are counted as hours in the share).

| skill | decade | ours | board |
|---|---|---|---|
| gearcrafting | 1–9 | copper_helmet 1 (62, 78%) · copper_boots 1 (9, 11%) · copper_legs_armor 5 (6, 8%) · wooden_shield 1 (2, 3%) | feather_coat 5: 833 (24) · wooden_shield 1: 483 (22) · copper_helmet 1: 480 (24) · copper_armor 5: 315 (22) |
| weaponcrafting | 1–9 | apprentice_gloves 1 (56, 54%) · sticky_dagger 5 (43, 41%) · copper_dagger 1 (5, 5%) | apprentice_gloves 1: 3164 (24) · sticky_dagger 5: 421 (21) · sticky_sword 5: 330 (23) · water_bow 5: 309 (23) |
| weaponcrafting | 10–19 | iron_dagger 10 (1, 100%) | iron_dagger 10: 1357 (23) · fire_bow 10: 1061 (22) · greater_wooden_staff 10: 835 (23) · iron_sword 10: 789 (23) |

### Four achievements

The season day (decimal) each completes on the road; the board's median and q1 day (opening.md C.1).

| achievement | defaults base | defaults file | even base | even file | board median | board q1 |
|---|---|---|---|---|---|---|
| feather_me_impressed | 2.8 | 2.5 | 1.6 | 2 | 4.2 | 3.6 |
| in_every_color | 1.6 | 1.6 | 5.2 | 5.6 | 4.9 | 3.9 |
| novice | 1.6 | 1.6 | 1.8 | 1.8 | 4 | 3.7 |
| adept | 5.5 | 5.6 | 10.9 | — | 12 | 8.8 |

All completions on the road: **defaults base** in_every_color d1.6, novice d1.6, amateur_miner d2.6, feather_me_impressed d2.8, miner d3.7, highway_patrol d3.8, adept d5.5, i_want_bacon d5.5, amateur_lumberjack d5.7, king_of_the_forest d6.1, a_helping_hand d6.1, tanners_exchange d8.6, ecologist d9.5, intermediate_lumberjack d12.1, intermediate_miner d12.1, arachnophobia_conquered d13.9, fisherman d14.8, lumberjack d15.2, amateur_fisherman d15.2, worker d16.1, bite_oh_algae d16.7, cabinet_maker d16.8, intermediate_fisherman d18.1, expert_miner d18.5, amateur_alchemist d18.6, expert_lumberjack d19.3, diamond_in_the_sky d21.7, expert_fisherman d22.6, professional_miner d24.3, professional_lumberjack d24.7, tasks_farmer d25.2, professional_fisherman d28.2; **defaults file** novice d1.6, in_every_color d1.6, amateur_miner d2.2, feather_me_impressed d2.5, highway_patrol d4.2, miner d4.3, king_of_the_forest d4.7, slimed_to_none d5.4, i_want_bacon d5.5, adept d5.6, a_helping_hand d6.1, tanners_exchange d6.8, amateur_lumberjack d7.4, ecologist d8.8, intermediate_fisherman d10.2, intermediate_miner d10.6, intermediate_lumberjack d10.9, cabinet_maker d13.2, expert_fisherman d13.3, expert_miner d13.8, expert_lumberjack d14, bite_oh_algae d18.2, professional_fisherman d20.1, professional_lumberjack d20.2, professional_miner d20.3; **even base** feather_me_impressed d1.6, novice d1.8, in_every_color d5.2, a_helping_hand d6.1, amateur_miner d6.9, king_of_the_forest d8.8, highway_patrol d9.8, i_want_bacon d10.2, adept d10.9, tanners_exchange d14.3, amateur_lumberjack d14.8, amateur_fisherman d16.7, fisherman d16.8, lumberjack d19.4, miner d19.6, bite_oh_algae d20.1, amateur_alchemist d20.9, intermediate_lumberjack d22.7, intermediate_miner d23.5, intermediate_fisherman d23.8, worker d25.6, expert_lumberjack d26.2, cabinet_maker d26.3, expert_fisherman d26.9, tasks_farmer d27, expert_miner d27.1, ecologist d27.2; **even file** novice d1.8, feather_me_impressed d2, amateur_miner d5.6, in_every_color d5.6, a_helping_hand d6.1, miner d6.2, intermediate_miner d7.8, expert_miner d11.9, professional_miner d18.5

## B.4 Sizes for what the model leaves out

The most codes in the road's bank in the day (the game's bank starts at 50 slots; the road has none), its gold at the day's end, and the road's task steps and purchases.

| shape | codes d1 | codes d3 | codes d7 | codes d14 | codes d21 | codes d28 | gold d1 | gold d3 | gold d7 | gold d14 | gold d21 | gold d28 | task steps (h) | buy steps (h) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| defaults base | 23 | 44 | 66 | 98 | 114 | 120 | 4458 | 28790 | 58058 | 145695 | 155230 | 127260 | 192 (374.4) | 105 (6.9) |
| defaults file | 23 | 49 | 74 | 82 | 86 | 87 | 6280 | 32254 | 36771 | 38215 | 38215 | 7168 | 21 (41) | 24 (20.1) |
| even base | 19 | 16 | 45 | 60 | 83 | 110 | 7291 | 26370 | 61644 | 105637 | 152377 | 190847 | 91 (163.9) | 34 (1) |
| even file | 20 | 18 | 28 | 29 | 30 | 30 | 8496 | 31840 | 50507 | 62072 | 62072 | 62072 | 0 (0) | 0 (0) |

## B.3 Where it stalls

Spans of 6 h or more in which a character's levels do not move (the rule and target of the most hours in it, its first step's why), and steps of 12 h or more outside one; the ten longest a shape. The class of each cause is in the part by hand below.

### defaults base (169 in all)

| # | who | from (day) | hours | kind | steps | rule | target | why |
|---|---|---|---|---|---|---|---|---|
| 1 | First | 19.1 | 237 | no level | 128 | free | ach:tasks_coins_fan:0 (91.3 h) | fighter, no fight admitted: filler (nothing else scores): Tasks Coins Fan: 902 tasks left, +5 pts in ~1759 h; 1 now (1.9 h) |
| 2 | Fifth | 19.1 | 237 | no level | 128 | free | ach:tasks_coins_fan:0 (91.2 h) | fighter, no fight admitted: filler (nothing else scores): Tasks Coins Fan: 900 tasks left, +5 pts in ~1757 h; 1 now (1.9 h) |
| 3 | Fifth | 14.6 | 55.3 | no level | 37 | free | ach:bite_oh_algae:0 (35.2 h) | fighter, no fight admitted: objective: Bite! Oh, algae!: 1198 Algae left, +2 pts in ~96 h; 19 now (1.5 h) |
| 4 | First | 14.8 | 47.3 | no level | 31 | free | ach:bite_oh_algae:0 (35.2 h) | fighter, no fight admitted: objective: Bite! Oh, algae!: 1236 Algae left, +2 pts in ~98 h; 19 now (1.5 h) |
| 5 | First | 16.8 | 42.8 | no level | 28 | free | ach:amateur_alchemist:0 (38.9 h) | fighter, no fight admitted: objective: Amateur Alchemist: 5600 Sunflower left, +1 pts in ~49 h; 170 now (1.5 h) |
| 6 | Second | 13.7 | 41.7 | no level | 40 | today | ach:lumberjack:0 (15.7 h) | worker: objective: Lumberjack: 2160 Spruce Wood left, +1 pts in ~20 h; 164 now (1.5 h) |
| 7 | Fourth | 4.5 | 33.6 | no level | 25 | need | src:iron_ore (23.9 h) | worker, a need: supply: Iron Ore: 1737 actions short for jewelrycrafting 14 → 15 (Fire & Earth Amulet ×11) (+3 pts, chain ~1.1 h); Iron Rocks: 0 mining XP a gather; 163 gathers now (1.5 h) |
| 8 | Fourth | 13.2 | 29.7 | no level | 26 | need | src:cowhide (20.7 h) | worker, a need: supply: Cowhide: 1151 actions short for gearcrafting 29 → 30 (Hard Leather Boots ×30) (+2 pts, chain ~9.9 h); Cow: 0 combat XP a kill; 204 kills now (1.5 h); rests (the bank's cooked food is the fighters': 138k HP against their day's 1831k); wins 100% of fights, 26 s a win |
| 9 | Third | 16.6 | 27.4 | no level | 20 | need | mat:cooked_gudgeon (12.1 h) | worker, a need: supply: Cooked Gudgeon: 12080 short for Cooked Gudgeon ×12172 for Fifth's road to combat 50 (Imp, the raw in the bank) (+3 pts, chain ~295 h); 1080 made now (1.7 h) |
| 10 | Fourth | 24.1 | 26.8 | no level | 17 | today | ach:tasks_farmer:0 (20.5 h) | worker: objective: Tasks Farmer: 36 tasks left, +1 pts in ~74 h; 1 now (1.9 h) |

### defaults file (196 in all)

| # | who | from (day) | hours | kind | steps | rule | target | why |
|---|---|---|---|---|---|---|---|---|
| 1 | Fifth | 25.9 | 73.7 | no level | 50 | xp-pick | lvl:combat:25 (73.7 h) | fighter: the XP pick: combat 24 → 25: +2 pts behind it (adept), 6.9 h to the gate; Pig at 0.44 XP/s, 66 now (1.5 h) with 15 Cooked Wolf Meat from the bank; wins 100% of fights, 81 s a win |
| 2 | First | 27 | 46.6 | no level | 32 | xp-pick | lvl:combat:26 (46.6 h) | fighter: the XP pick: combat 25: Skeleton at 0.35 XP/s, 27 now (0.5 h) with 50 Cooked Porkchop from the bank; the bag caps it at 27 kills (1.54 Cooked Porkchop a kill, 50 is half of 100); wins 100% of fights, 49 s a win |
| 3 | Fourth | 24.6 | 23.1 | no level | 15 | today | lvl:mining:50 (20.1 h) | worker: level: mining 48 → 50: +2 pts behind it (master_miner), 29 h to the gate; Mithril Ore at 2386 XP/h, 102 now (1.5 h) |
| 4 | First | 26.1 | 21.8 | no level | 15 | xp-pick | lvl:combat:26 (21.8 h) | fighter: the XP pick: combat 25: Skeleton at 0.35 XP/s, 27 now (0.5 h) with 50 Cooked Porkchop from the bank; the bag caps it at 27 kills (1.54 Cooked Porkchop a kill, 50 is half of 100); wins 100% of fights, 49 s a win |
| 5 | Second | 24.2 | 21.8 | no level | 14 | today | lvl:woodcutting:50 (21.8 h) | worker: level: woodcutting 49 → 50: +2 pts behind it (master_lumberjack), 13 h to the gate; Maple Wood at 2695 XP/h, 116 now (1.5 h) |
| 6 | Fourth | 27.8 | 21.7 | no level | 14 | lone | lvl:combat:26 (18.7 h) | worker, its free hours: combat 25 → 50: Highwayman, 20 XP a kill (0.23 XP/s), 63 now (1.5 h); rests (eating is not faster: Apple Pie 3 s against 50 s of rest); nothing asks its Mithril Ore (27,472 banked); wins 100% of fights, 86 s a win |
| 7 | Fourth | 17.4 | 21.7 | no level | 14 | today | lvl:mining:40 (21.7 h) | worker: level: mining 39 → 40: +1 pts behind it (professional_miner), 13 h to the gate; Gold Ore at 1688 XP/h, 115 now (1.5 h) |
| 8 | First | 24.4 | 21.7 | no level | 15 | xp-pick | lvl:combat:26 (21.7 h) | fighter: the XP pick: combat 25: Skeleton at 0.35 XP/s, 27 now (0.5 h) with 50 Cooked Porkchop from the bank; the bag caps it at 27 kills (1.54 Cooked Porkchop a kill, 50 is half of 100); wins 100% of fights, 49 s a win |
| 9 | Fourth | 22.8 | 21.6 | no level | 14 | today | lvl:mining:50 (21.6 h) | worker: level: mining 46 → 50: +2 pts behind it (master_miner), 56 h to the gate; Mithril Ore at 2386 XP/h, 102 now (1.5 h) |
| 10 | Fourth | 23.7 | 21.6 | no level | 14 | today | lvl:mining:50 (21.6 h) | worker: level: mining 47 → 50: +2 pts behind it (master_miner), 43 h to the gate; Mithril Ore at 2386 XP/h, 102 now (1.5 h) |

### even base (179 in all)

| # | who | from (day) | hours | kind | steps | rule | target | why |
|---|---|---|---|---|---|---|---|---|
| 1 | Second | 20.8 | 152.8 | no level | 82 | free | ach:tasks_farmer:0 (144.4 h) | fighter, no fight admitted: objective: Tasks Farmer: 84 tasks left, +1 pts in ~164 h; 1 now (1.9 h); task: cancels 0 of 225 Mushmush for a coin first (2.8 h left, a fresh draw 1.9 h + a coin 0.5 h) |
| 2 | Second | 16.8 | 79.3 | no level | 51 | free | ach:bite_oh_algae:0 (74.8 h) | fighter, no fight admitted: objective: Bite! Oh, algae!: 1300 Algae left, +2 pts in ~103 h; 19 now (1.5 h) |
| 3 | Fourth | 27.3 | 38.9 | no level | 29 | xp-pick | lvl:combat:31 (23.6 h) | fighter: the XP pick: combat 30 → 31: +2 pts behind it (arachnophobia_conquered), 27 h to the gate; Ogre at 0.21 XP/s, 40 now (1.5 h); rests (no food in the bank; raw for Cooked Rat Meat waits for the cook); wins 96% of fights, 136 s a win |
| 4 | Fourth | 18.5 | 38.4 | no level | 25 | free | ach:miner:0 (25.8 h) | fighter, no fight admitted: objective: Miner: 2740 Iron Ore left, +1 pts in ~25 h; 163 now (1.5 h) |
| 5 | First | 16.3 | 34.3 | no level | 23 | xp-pick | lvl:combat:30 (24.6 h) | fighter: the XP pick: combat 26 → 50: +3 pts behind it (grand_master), its road ends at 30 (no XP source there; 857 h to the gate at the pace before it); Pig at 0.13 XP/s, 30 now (1.5 h); rests (no food in the bank; raw for Apple Pie waits for the cook); wins 86% of fights, 182 s a win |
| 6 | Fifth | 8.4 | 33.1 | no level | 29 | free | src:ash_wood (8.2 h) | fighter, no fight admitted: supply: Ash Wood: 1485 actions short for Adventurer Pants for Second (i_want_bacon (pig)) (+2 pts, chain ~50 h); Ash Tree: 0 woodcutting XP a gather; 189 gathers now (1.5 h) |
| 7 | Fourth | 6.1 | 29.2 | no level | 19 | free | ach:amateur_miner:0 (15 h) | fighter, no fight admitted: objective: Amateur Miner: 3166 Copper Ore left, +1 pts in ~25 h; 188 now (1.5 h) |
| 8 | Third | 15.7 | 29.1 | no level | 19 | xp-pick | lvl:combat:30 (29.1 h) | fighter: the XP pick: combat 29 → 50: +3 pts behind it (grand_master), its road ends at 30 (no XP source there; 580 h to the gate at the pace before it); Pig at 0.18 XP/s, 43 now (1.5 h); rests (no food in the bank; raw for Apple Pie waits for the cook); wins 100% of fights, 125 s a win |
| 9 | Fifth | 15.6 | 26.1 | no level | 17 | xp-pick | lvl:combat:30 (15.6 h) | fighter: the XP pick: combat 26 → 50: +3 pts behind it (grand_master), its road ends at 30 (no XP source there; 604 h to the gate at the pace before it); Pig at 0.21 XP/s, 44 now (1.5 h); rests (no food in the bank; raw for Apple Pie waits for the cook); wins 100% of fights, 121 s a win |
| 10 | Fifth | 18.6 | 26 | no level | 17 | xp-pick | lvl:combat:30 (26 h) | fighter: the XP pick: combat 29 → 50: +3 pts behind it (grand_master), its road ends at 30 (no XP source there; 516 h to the gate at the pace before it); Pig at 0.21 XP/s, 46 now (1.5 h); rests (no food in the bank; raw for Apple Pie waits for the cook); wins 100% of fights, 116 s a win |

### even file (182 in all)

| # | who | from (day) | hours | kind | steps | rule | target | why |
|---|---|---|---|---|---|---|---|---|
| 1 | First | 25.8 | 76.8 | no level | 50 | free | fallback:mining (76.8 h) | fighter, no fight admitted: fallback (nothing else is open to First): Mithril Ore at mining 50, 102 now |
| 2 | Fourth | 25.9 | 75 | no level | 49 | free | fallback:mining (75 h) | fighter, no fight admitted: fallback (nothing else is open to Fourth): Mithril Ore at mining 50, 102 now |
| 3 | Third | 25.9 | 74.8 | no level | 49 | free | fallback:mining (74.8 h) | fighter, no fight admitted: fallback (nothing else is open to Third): Mithril Ore at mining 50, 102 now |
| 4 | Fifth | 25.9 | 74.3 | no level | 49 | free | fallback:mining (74.3 h) | fighter, no fight admitted: fallback (nothing else is open to Fifth): Mithril Ore at mining 50, 102 now |
| 5 | Second | 25.9 | 73.2 | no level | 48 | free | fallback:mining (73.2 h) | fighter, no fight admitted: fallback (nothing else is open to Second): Mithril Ore at mining 50, 102 now |
| 6 | First | 23.9 | 23.1 | no level | 15 | free | fallback:mining (23.1 h) | fighter, no fight admitted: fallback (nothing else is open to First): Mithril Ore at mining 48, 102 now |
| 7 | First | 24.8 | 23.1 | no level | 15 | free | fallback:mining (23.1 h) | fighter, no fight admitted: fallback (nothing else is open to First): Mithril Ore at mining 49, 102 now |
| 8 | Second | 25 | 23.1 | no level | 15 | free | fallback:mining (23.1 h) | fighter, no fight admitted: fallback (nothing else is open to Second): Mithril Ore at mining 49, 102 now |
| 9 | Third | 24 | 23.1 | no level | 15 | free | fallback:mining (23.1 h) | fighter, no fight admitted: fallback (nothing else is open to Third): Mithril Ore at mining 48, 102 now |
| 10 | Third | 24.9 | 23.1 | no level | 15 | free | fallback:mining (23.1 h) | fighter, no fight admitted: fallback (nothing else is open to Third): Mithril Ore at mining 49, 102 now |

<!-- by hand below: day0.mts keeps everything after this line -->

## S10-16b: the runs (by hand, on the runs above and those under `D:\Temp\s10-16b`)

The part above is `day0.mts`'s, written from S10-16b's runs on 2aaa9f5: the base (no stage) and the kept file (v6, now
`stage.json` beside this page) in both shapes. Its "S10-16" and "file" labels are the script's. Every run below plays the
day-0 World of `G:/alex/projects/artifactsmmo/logs/world/2026-12-27.json` for 28 days, in `defaults` unless named. A
file run used its scratch copy (`D:\Temp\s10-16b\v6.json`): it differs from `stage.json` here only in `about`, which the
parser does not read (3 days each: the same sha256, 1ecf8859…).

**A. The base and v3 on today's engine (after task 136).**
- Base: the same days as S10-16's to 10, 20, 25, 30 and 35, and the same points, in both shapes. Only `defaults`' 3rd
  moved: it reaches 25 on day 25.2 (S10-16: never). Day lines sha256 35c7dca1… (S10-16: 80aabfc6…); `even` 24da4dbd…
  (8d22cfcc…), with the same days.
- v3: S10-16's road byte for byte, sha256 c06fd2ad… (`defaults`) and ad96e408… (`even`).

**The files.** Each is the best so far with one change, named before its run. The criteria, in order: the 1st at 30, the
1st at 40, the 5th at 30, the points on day 28.

| file | the change | 1st to 10·20·25·30 | 3rd·5th to 20 | points d28 | kept |
|---|---|---|---|---|---|
| base | no stage | 1.6·3.7·5.5·8.5 (35 on 13) | 12.7·13.6 | 44 | — |
| v3 | S10-16's file | 1.4·—·—·— (18 from 2.9) | —·— | 17 | — |
| v4 | v3, no `pieces` in the four opening stages | 1.6·—·—·— (18) | —·— | 16 | no |
| v5 | v3, + W (below) in each opening stage's `pieces` | 1.4·3.5·5.3·8.4 (30 from 8.9) | 25.2·26.4 | 28 | yes |
| v6 | v5, no `gathering` in the four (Third's 102 h of days 1.4–9 on the stage's fishing lane) | 1.6·3.5·5.6·8.0 | 26.1·26.9 | 34 | **yes** |
| v7 | v5, amateur_miner "to 20" → "to 25", tasks_farmer and amateur_lumberjack out of "to 30" | 1.4·—·—·— (18) | —·— | 17 | no |
| v8 | v6, no `train.gearcrafting` in "to 25" and "to 30" ("Skeleton Armor ×10 … chain ~∞ h") | 1.6·3.5·5.6·8.3 | 27.2·28.2 | 29 | no |
| v9 | v6, + amateur_miner in "to 10" | 1.5·—·—·— (18) | —·— | 18 | no |
| v10 | v6, no tasks_farmer in "to 30" (41 h from day 5.9; board q1 11.1) | 1.6·3.5·5.6·8.1 | 26.1·26.8 | 34 | no |
| v11 | v6, no `crafts` in the four (21/22/21 from day 10 against 30) | 1.5·—·—·— (18) | —·— | 17 | no |

v7 was run beside v6 from v5 (the same round). Its find: with no gathering achievement in "to 20" no worker's tool is made
by day 4 (v5: three pickaxes, a net, an axe) and gearcrafting stays at 5. No file passes 30: the 1st at 40 and the 5th at
30 are reached by none. v6 is kept on the 1st at 30.

**S10-16b: v5's pieces (W).** The base's fighters, by their own combat band, the piece of each slot worn the most kill
hours (a tool skipped: fishing_net 15 h and copper_axe 6 h came before sticky_dagger at 1–9).

| road | weapon | shield | helmet | body | legs | boots | rings | amulet | rune |
|---|---|---|---|---|---|---|---|---|---|
| 1–9 ("to 10") | sticky_dagger 4.5 | wooden_shield 25.5 | copper_helmet 25.5 | feather_coat 16.5 | copper_legs_armor 16.5 | copper_boots 24 | copper_ring 18 | — | — |
| 10–19 ("to 20") | greater_wooden_staff 40.6 | wooden_shield 66.4 | copper_helmet 100.6 | adventurer_vest 56 | copper_legs_armor 90.1 | iron_boots 56 | copper_ring 100.6 | life_amulet 83.5 | — |
| 20–24 ("to 25") | highwayman_dagger 101.8 | iron_shield 108.2 | lucky_wizard_hat 85 | mushmush_jacket 80.3 | copper_legs_armor 63.8 | iron_boots 75.9 | copper_ring 108.2 | life_amulet 78.3 | healing_rune 29.9 |
| 25–29 ("to 30") | highwayman_dagger 104.7 | iron_shield 134 | skeleton_helmet 83 | mushmush_jacket 122.7 | skeleton_pants 84.9 | iron_boots 113.3 | air_ring 72.1, copper_ring 123.6 | life_amulet 86.1 | healing_rune 132.5 |

**E. The table: base, v3, the kept file, the board.** The day (decimal) the 1st, 3rd and 5th character first stands at a
combat level; points at day lines 7, 14, 21, 28; the board's best/q1/median from `pace.json` (≤23: its first cell).

| | defaults base | defaults v3 | defaults kept | even base | even v3 | even kept | board best/q1/med |
|---|---|---|---|---|---|---|---|
| 1st to 10 | 1.6 | 1.4 | 1.6 | 1.8 | 1.8 | 1.8 | 3/3/3 |
| 1st to 20 | 3.7 | — | 3.5 | 8.6 | — | — | 4/6/7 |
| 1st to 25 | 5.5 | — | 5.6 | 10.9 | — | — | 5/8/10 |
| 1st to 30 | 8.5 | — | 8 | 15.5 | — | — | 8/11/15 |
| 1st to 35 | 13 | — | — | — | — | — | 11/15/19 |
| 1st to 40 | — | — | — | — | — | — | 15/21/27 |
| 3rd to 10 | 3.5 | 3.4 | 2.7 | 1.9 | 1.9 | 1.9 | ≤23/≤23/≤23 |
| 3rd to 20 | 12.7 | — | 26.1 | 9.4 | — | — | ≤23/≤23/≤23 |
| 3rd to 25 | 25.2 | — | 27.8 | 12.1 | — | — | ≤23/≤23/≤23 |
| 3rd to 30 | — | — | — | 16.9 | — | — | ≤23/≤23/≤23 |
| 5th to 10 | 4.7 | 22.7 | 4.5 | 2.6 | 1.9 | 1.9 | ≤23/≤23/≤23 |
| 5th to 20 | 13.6 | — | 26.9 | 9.9 | — | — | ≤23/≤23/≤23 |
| 5th to 25 | — | — | — | 13.3 | — | — | ≤23/≤23/25 |
| 5th to 30 | — | — | — | 20.9 | — | — | ≤23/24/28 |
| points d7 | 16 | 9 | 21 | 6 | 8 | 8 | 21/10.8/7 |
| points d14 | 24 | 12 | 29 | 17 | 9 | 9 | 43/30.8/23 |
| points d21 | 39 | 17 | 34 | 26 | 10 | 10 | 67/46/35.5 |
| points d28 | 44 | 17 | 34 | 36 | 10 | 10 | 100/59/47 |

(35 and 40 for the 3rd and 5th: no run; the board ≤23/≤23/≤23 at 35, ≤23/≤23/34 and ≤23/31/— at 40.)

**E. S10-16's part D again (base / v3 / the kept file / the board).**
1. Where the roads end, the crafts (weapon/gear/jewelry) on day 28: 36 from day 14.4, 27/31/24 / 18 from 2.9, 12/2/20 /
   **30 from 8.1**, 21/22/21 / the 1st at 30 by day 8/11/15. `even`: 31 on day 28 / 18 from 11.6 / 18 from 11.1.
2. Tools as weapons: 21 kill-hours on a tool, 10 tools by day 4 / none, copper_dagger on day 1.0 / none, copper_dagger on
   1.1 / apprentice_gloves (a tool) was the board's most made weapon at 1–9. **Cured, and kept.**
3. Food at 0 XP: 62.4 h of cooking (35,577 units) / 6.2 h / 24.6 h (12,752) / —.
4. `even`'s crafts with nobody to source them: 1,288 h on `free` (gear crafts 25 on day 28) / 2,733 h from 18 / 2,746 h
   from 18 (gearcrafting 8) / —.
5. Gathering: mining 11–15 copper 86% / iron 60% / iron 57% / iron 92%; mining 21–25 iron 79% / coal 97% / coal 63% /
   coal 99%; woodcutting 11–15 ash 70% / spruce 100% / **ash 76%** / spruce 87%; fishing 16–20 gudgeon 49% / shrimp 78% /
   shrimp 77% / shrimp 77%. Iron and coal kept; spruce lost with `gathering`.
6. Cooking 10–19 chicken 87% / gudgeon 55% / **chicken 45%** / shrimp. Jewelrycrafting 10–19 air_and_water_amulet 37% /
   iron_ring 100% / life_amulet 56%, iron_ring 31% / iron_ring. Gearcrafting 20–29 hard_leather_boots 53% / not reached /
   skeleton_armor 24%, hard_leather_boots 24% / snakeskin legs, the skeleton set. Weaponcrafting 20–29 battlestaff 53% /
   not reached / fire_bow 67% / battlestaff.
7. The first span of 6 h or more; gold on days 7 and 14: Fourth on day 2.0, 7.5 h (feathers for an Iron Dagger), 58,058
   and 145,695 / Fourth on 1.9, 17 h on amateur_miner's copper, 47,618 and 59,093 / Fourth on 1.8, 7.2 h on
   amateur_miner, 36,771 and 38,215 / amateur_miner closed at q1 day 5.2.

**E. The wall at 36, with `stage.json`'s stages 1 to 4 after the opening's.**
- `defaults`: the 1st stands at 30 on day 28, from day 8.0 (Fifth 8.05, First 8.14). The gear crafts by day 7, 10, 14, 21, 28:
  15/21/17, 21/21/21, 21/21/21, 21/22/21, 21/22/21. The fighters stop at 30, not 36. The step: "fighter, no fight
  admitted: fallback (nothing else is open to First): Iron Ore at mining 10" from day 8.9, 1,000 h in all. The cause is
  stage 1 ("1: fighters to 35"). Its `pieces` are nine level-20/30 pieces (slime_shield, greater_dreadful_staff,
  conjurer_cloak and _skirt, flying_boots, obsidian_helmet, gold_shield, gold_helm, greater_dreadful_amulet), made of
  imp, demon, cyclops, owlbear and vampire drops at gearcrafting 30. None is held, and a set takes only listed pieces, so
  no set wins an XP monster at 30. On day 28 both fighters wear a copper_pickaxe, an adventurer_vest and copper_boots;
  the bank holds 58 highwayman daggers.
- `even`: the fighters stop at 18 from day 11.1 (gearcrafting 8): S10-16's F.2 meets the narrowed list.
- The probe for F (not a file; `D:\Temp\s10-16b\open30.json`): one bare stage "none to 30" (no field: it narrows nothing),
  then stages 1 to 4. To 30 it is the base's road (1.6·3.7·5.5·8.5; `even` 1.8·8.6·10.9·15.5). Then stage 1 stops the
  fighters at 30 there too, from day 9.1 (956 h on `free`) and day 20.9 (`even`). Points on day 28: 30 and 32.

**F.** No. In `defaults` the kept file beats the base at the 1st's 20 and 30 (3.5 and 8.0 against 3.7 and 8.5). It trails
at the 1st's 25 (5.6 against 5.5), the 3rd's 20 and 25 (26.1 and 27.8 against 12.7 and 25.2) and the 5th's 20 (26.9
against 13.6). It stops at 30, not past 36. In `even` it stops at 18. **So the opening is played with no stage until 30.**
From 30, stage 1 as it stands stops the fighters at 30 whatever the opening (the probe).

**G. The engine's list with the kept file** (hours in 28 days, `defaults` / `even`; ranked by the kept file's):
1. No need where no listed set wins an XP monster: 1,000 / 2,146 h on `free` from the wall (v3: 1,253 / 2,091). Place:
   `gear.ts piecesFor`, `decide.ts` rule 3. Added by the runs: v4 (no `pieces`) still stops at 18, so the list alone is not
   the wall at 18. With W (v5) it moves to 30, where stage 1's list leaves the fighters naked (above, and the probe).
2. Nobody sources an even fleet's crafts: base 1,288 h; with the file it meets find 1 at 18 (the 2,146 h there). Place:
   `decide.ts` rule `train`.
3. **Added**: the gear crafter's tier 3 ranks the kitchen ahead of its gear craft (`decide.ts tier3`, the levels' fit). With
   the kept file Third spends 385 h on the kitchen to 30, 40 and 50 and 5.6 h on gearcrafting levels. Gearcrafting stands
   at 21 from day 6.1 against "to 25"'s 25, "to 30"'s 30 and stage 1's 30. `even`: no kitchen.
4. No workers' tools while the stage lists no gathering achievement: one pickaxe by day 4 with the kept file. 918 of
   2,453 gathering hours with no tool, ~90 h at a tool's 10% (base 68 h with no tool). v7 shows it worse: with no gathering
   achievement in "to 20", no tool and the wall at 18.
5. Food sized to combat 50 (`consumables.ts`): 24.6 h of cooking at 0 XP (base 62.4, v3 6.2); `even` ~0.
6. The wall at 36 (`train.ts trainScore`): base 698 h from day 14.4 (`defaults`); the kept file stops at 30 first.

No `src/` file was edited.

## What the model cannot say of an opening (S10-16, still so; for the rehearsal on the sandbox server)

- The starting kit: whether a character starts with the wooden_stick. v1's stall at combat 1 turns on it.
- The 50 bank slots against 44, 66 and 98 codes on days 3, 7 and 14 (base `defaults`).
- The exchange, and the gold it would spend: 58k to 146k lies unspent by day 7 to 14. The merchants' ore and wood for gold.
- The achievements' reward items: ring_of_the_adept ×6, golden eggs, the novice guide.
- The offerings and their favors (a_helping_hand).
- Fight seconds, rests and food at levels 1–20: the model is calibrated on 22–50.
- The tasks master's coins, behind which jasper and astralyte gate ring_of_chance, skull_wand and hard_leather_helmet.
- Whether the stage's narrowing plays as it does here once the runtime can buy a piece.
