# 108 D — a worker's lone fight fed: its own drops, and food bought

Written by `docs/strategy/108/fed.mts` from the journal of 12-13 and 12-14 (run `is5o`), the World of the copy taken
2026-12-14T09:41Z (`scripts/fixtures/world-2026-12-14-0941.json`, 106b's `mkworld.mts`) and `logs/market/` of 12-07 → 12-14.
The fighters' day on the copy: 1,653k HP, 124k cooked (`consumables.ts fedNeed`): a worker's fight gets nothing above it.
A rest heals 1% of the max HP a second (Second 1,350 HP: 13.5 HP a second); the engine's price of an hour is the fleet's
income, 1,490 gold (`World.merchants.income`): a HP of rest saved is worth 0.031 gold to Second, the ceiling 0.03 binds.

## D.1 — Second's lone fight at the Hellhound (journal, 12-14 04:49 → 07:53 UTC)

| fights | hours | rest | XP an hour | Raw Hellhound Meat | its HP cooked an hour | the HP the fights cost an hour (rest) | drops ÷ cost |
|---|---|---|---|---|---|---|---|
| 85 | 3.05 | 6768 s (62%) | 7.0k | 73 (0.86 a fight) | 14.3k | 29.9k (1075 a fight) | 48% |

Its own meat eaten in place of rest: 3244 s of 6768 s saved — the same 85 fights in 2.15 h, 9.9k XP an hour against 7.0k.

| the model (the copy) | step | XP a second |
|---|---|---|
| resting (today) | 49 kills in 1.5 h | 1.52 |
| its own meat: 26 | 56 kills in 1.5 h with 17 Cooked Hellhound Meat from the bank | 1.73 |
| its own meat: 200 | 62 kills in 0.9 h with 108 Cooked Hellhound Meat from the bank | 3.08 |

## D.2 — the exchange, 2026-12-07 → 2026-12-14 (538 reads): every food, cooked or a raw that cooks into one

| code | the food | its level | HP a unit | lowest ask | highest | gold a HP at the lowest | reads under 0.03 | the most at that ask | Second (42) may eat |
|---|---|---|---|---|---|---|---|---|---|
| salmon | cooked_salmon | 40 | 400 | 2 | 3 | 0.005 | 359 of 359 | 141 | yes |
| raw_wolf_meat | cooked_wolf_meat | 15 | 200 | 1 | 2 | 0.005 | 35 of 35 | 100 | yes |
| raw_rat_meat | cooked_rat_meat | 30 | 400 | 3 | 3 | 0.007 | 2 of 2 | 82 | yes |
| raw_chicken | cooked_chicken | 1 | 80 | 1 | 3 | 0.013 | 250 of 335 | 273 | yes |
| cooked_swordfish | cooked_swordfish | 50 | 500 | 10 | 10 | 0.020 | 412 of 412 | 30 | no |
| shrimp | cooked_shrimp | 10 | 150 | 3 | 3 | 0.020 | 3 of 3 | 71 | yes |
| milk_bucket | cheese | 10 | 300 | 15 | 15 | 0.050 | 0 of 11 | 0 | yes |
| gudgeon | cooked_gudgeon | 1 | 75 | 4 | 19 | 0.053 | 0 of 234 | 0 | yes |
| raw_porkchop | cooked_porkchop | 20 | 225 | 13 | 15 | 0.058 | 0 of 191 | 0 | yes |
| coconut | coconut | 50 | 250 | 20 | 20 | 0.080 | 0 of 412 | 0 | no |
| mushroom | mushroom_soup | 15 | 110 | 15 | 15 | 0.136 | 0 of 69 | 0 | yes |
| egg | fried_eggs | 5 | 120 | 18 | 20 | 0.150 | 0 of 43 | 0 | yes |
| cooked_porkchop | cooked_porkchop | 20 | 225 | 70 | 72 | 0.311 | 0 of 538 | 0 | yes |

| a day's food (World.merchants.heal: the 24 h before the copy) | rest | its HP | its gold at 0.03 a HP | at the cheapest it may eat (7 days) |
|---|---|---|---|---|
| Second (42, 1350 HP) | 9059 s | 122.3k | 3,669 | 0.005 (cooked_salmon): 611, 141 units on sale at most |
| Fourth (40, 1070 HP) | 2838 s | 30.4k | 911 | 0.005 (cooked_salmon): 152, 141 units on sale at most |

## What it says
- **D.1**: Second's Hellhound kills drop 0.86 Raw Hellhound Meat a fight; cooked, 516 HP a fight against the 1,075 its rest
  heals — about half of what the fights cost. Eaten in place of rest the same fights take 2.15 h instead of 3.05: 9.9k XP an
  hour against 7.0k. The model on the copy: 1.52 XP a second resting, 1.73 with 26 of its own meat, 3.08 with enough.
- **D.2**: of the foods a worker of 40–42 may eat, the exchange held Raw Salmon all week at 2–3 gold (up to 141 at that
  ask), Raw Wolf Meat and Raw Chicken in lots of 100 and 273, Raw Rat Meat and Shrimp twice — 0.005–0.020 gold a HP once
  cooked, every one under 0.03; Cooked Swordfish (10, 0.020) is level 50's. Cooked food a worker may eat under 0.03: none.
  So what is bought is raw, cooked by the kitchen (5 s a unit).
- **A day's gold**: Second rests ~9,100 s a day (122k HP): 611 gold at Raw Salmon's 0.005 (3,669 at the ceiling); Fourth's
  share of the farm 152 (911). With the purse (25,000) and the day (30,000) the food takes under 1k a day at the week's prices —
  bounded by what is on sale (141 Raw Salmon at most at once: 56k HP).
