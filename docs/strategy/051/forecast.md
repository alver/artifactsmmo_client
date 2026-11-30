# 051 — A.1: the forecast against the night

`node --import tsx docs/strategy/051/tools/forecast.mts` — the journal's fight steps of 11-29 and 11-30 against the Goblin Guard and the Cursed Tree, grouped by fighter, level and the set the step wore (every `loss` record's set equals the step's `wear`), put to the simulator: p over 20,000 rolled fights, the binomial tail of so few wins, the turns of the lost fights.

## Before (25b56cd: the barrier refreshed at the bearer's 6th, 11th… own turn, added)

| fighter | monster | level | set (legs, boots) | HP | forecast | fights | won | rate | sim p | P(≤ won) | loss turns, play | loss turns, sim | HP lost a win, sim |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Fifth | cursed_tree | 40 | royal_skeleton_pants, snakeskin_boots | 1130 | 99% | 170 | 166 | 98% | 98.6% | 0.204 | 23 (22–24, n 4) | 22 (22–24) | 868 |
| First | cursed_tree | 41 | lizard_skin_legs_armor, snakeskin_boots | 965 | 98% | 84 | 82 | 98% | 98.7% | 0.284 | 19 (19–19, n 2) | 19 (17–19) | 775 |
| First | cursed_tree | 41 | lizard_skin_legs_armor, flying_boots | 1015 | 100% | 241 | 241 | 100% | 99.8% | 1.000 | — | 18 (18–18) | 800 |
| Fifth | goblin_guard | 40 | gold_platelegs, gold_boots | 1160 | 76% | 18 | 11 | 61% | 73.7% | 0.172 | 30 (28–32, n 7) | 30 (24–32) | 1051 |
| First | cursed_tree | 42 | lizard_skin_legs_armor, flying_boots | 1020 | 100% | 181 | 180 | 99% | 99.9% | 0.210 | 18 (18–18, n 1) | 18 (18–18) | 799 |
| Fifth | goblin_guard | 41 | royal_skeleton_pants, gold_boots | 1165 | 76% | 58 | 37 | 64% | 73.8% | 0.059 | 32 (26–32, n 21) | 30 (26–32) | 1050 |
| Fifth | cursed_tree | 41 | gold_platelegs, snakeskin_boots | 1125 | 100% | 40 | 40 | 100% | 99.7% | 1.000 | — | 20 (20–20) | 884 |

all: 757 won of 792 (95.6%), the simulator expects 768.0 (97.0%)

## After (this tree: set back to 100 at the bearer's 5th, 10th… own turn — the King Slime's turn log of 11-11, `logs/dev.log` 411384–411595)

| fighter | monster | level | set (legs, boots) | HP | forecast | fights | won | rate | sim p | P(≤ won) | loss turns, play | loss turns, sim | HP lost a win, sim |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Fifth | cursed_tree | 40 | royal_skeleton_pants, snakeskin_boots | 1130 | 99% | 170 | 166 | 98% | 98.6% | 0.204 | 23 (22–24, n 4) | 22 (22–24) | 868 |
| First | cursed_tree | 41 | lizard_skin_legs_armor, snakeskin_boots | 965 | 98% | 84 | 82 | 98% | 98.7% | 0.284 | 19 (19–19, n 2) | 19 (17–19) | 775 |
| First | cursed_tree | 41 | lizard_skin_legs_armor, flying_boots | 1015 | 100% | 241 | 241 | 100% | 99.8% | 1.000 | — | 18 (18–18) | 800 |
| Fifth | goblin_guard | 40 | gold_platelegs, gold_boots | 1160 | 76% | 18 | 11 | 61% | 62.6% | 0.535 | 30 (28–32, n 7) | 30 (26–32) | 1038 |
| First | cursed_tree | 42 | lizard_skin_legs_armor, flying_boots | 1020 | 100% | 199 | 198 | 99% | 99.9% | 0.228 | 18 (18–18, n 1) | 18 (18–18) | 799 |
| Fifth | goblin_guard | 41 | royal_skeleton_pants, gold_boots | 1165 | 76% | 58 | 37 | 64% | 62.9% | 0.605 | 32 (26–32, n 21) | 30 (26–32) | 1038 |
| Fifth | cursed_tree | 41 | gold_platelegs, snakeskin_boots | 1125 | 100% | 40 | 40 | 100% | 99.7% | 1.000 | — | 20 (20–20) | 884 |

all: 775 won of 810 (95.7%), the simulator expects 777.6 (96.0%); N 20000 rolled fights a row
