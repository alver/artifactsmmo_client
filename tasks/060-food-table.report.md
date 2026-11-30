# 060 — The food table: report

## Summary
Read-only. The World of 11-30 12:54 (055's `scripts/fixtures/world-2026-11-30-1254.json`; the status of 16:57 has the same levels, but Third's alchemy is 42), with no step in flight and no bag stock. Each chain is priced on a bank without its foods and their raw (`D:\Temp\ammo-060\table.mts`, output `table.txt`). **No restart**: nothing under `src/` changed.
- **Top rows**, in HP per worker-second over the whole chain (the cook as measured): Cooked Wolf Meat 7.7 (Second at the wolf), Cooked Beef 6.5, Cooked Trout 5.9 (Second or Third), Cooked Porkchop 5.7, Cooked Rat Meat 5.2. Worker-hours per fighter-hour fed: rat 1.1–1.2, wolf 1.5–1.7, beef 1.8–2.1, trout 1.3–2.6. Per second of rest a fighter saves, the wolf is cheapest: 1.4 worker-seconds (First), 1.7 (Fifth).
- **The fleet's sum**: the burn is 104.6k HP an hour (First 50.8k at the Cursed Tree, the engine's fed pick; Fifth 53.8k at the Cultist Acolyte) = 2.51M a day. All three workers' whole time on their best rows brings 66.4k an hour (Second wolf 27.8k; Third trout 21.3k, since it hunts nothing; Fourth shrimp 17.3k) = **63%**. Covering the burn at the wolf's rate takes 90.6 worker-hours a day; the fleet has 72.
- **What a level buys**: fishing 30 (bass, 8.9) saves 12 worker-hours a day at the burn; fishing 40 (salmon or fish soup, 10.7) saves 25. The fishing on the way there is itself food. **At one price no food pays**: resting heals 10–12 HP a second, so a food breaks even only at 11–13 HP a worker-second (D).

## A. The table, today
Raw: `pickSource` at the best worker (a kill unfed, as sent while under the burn, over the drop; a gather the measured node; a bag's trip in each). Cook: the `craft:` sample. The engine's bill (5 s a run) in brackets. Fighter columns (u, trip, fed s) = units a kill, kills a trip under the half bag (First 98, Fifth 85), seconds a win fed. Resting: First 106 s a win, Fifth 90.

| food (HP) | raw, s a unit | cook s | HP/ws Second · Third · Fourth [bill] | First u, trip, fed s | Fifth u, trip, fed s | wh/fh First · Fifth | ws per fighter-s saved |
|---|---|---|---|---|---|---|---|
| Rat Meat (400) | rat, Second 70.8 | 5.7 | 5.2 · 3.1 · 2.4 [5.2] | 1, 98, 72 | 1, 85, 62 | 1.1 · 1.2 | 2.3 · 2.8 |
| Wolf Meat (200) | wolf, Second 20.5 | 5.4 | **7.7** · 6.3 · 3.4 [7.6] | 3, 32, 52 | 3, 28, 45 | 1.5 · 1.7 | **1.4 · 1.7** |
| Beef (150) | cow, Second 18.4 | 4.7 | 6.5 · 6.5 · 3.8 [6.2] | 4, 24, 52 | 4, 21, 45 | 1.8 · 2.1 | 1.7 · 2.1 |
| Trout (225) | node, Second = Third 28.2 | 9.9 [5.7] | 5.9 · 5.9 · — [6.6] | 3, 32, 45 | 2, 42, 57 | 2.6 · 1.3 | 1.9 · 2.3 |
| Porkchop (225) | pig, Second 34.7 | 4.9 | 5.7 · 5.2 · 2.9 [5.6] | 3, 32, 45 | 2, 42, 57 | 2.7 · 1.4 | 1.9 · 2.4 |
| Shrimp (150) | node, any 26.5 | 4.7 | 4.8 · 4.8 · 4.8 [4.7] | 4, 24, 52 | 4, 21, 45 | 2.4 · 2.8 | 2.3 · 2.8 |
| Chicken (80, `noCookAhead`) | chicken, any 10.3 | 6.1 | 4.9 · 4.9 · 4.9 [5.0] | 9, 10, 42 | 8, 10, 42 | 3.6 · 3.2 | 2.3 · 2.7 |

Lower rows: cheese 3.8, apple pie 3.4, gudgeon 2.7, cookie 2.2, fried eggs 1.8, mushroom soup 1.0 HP/ws. Their worker-hours per fighter-hour run 3.1–15.5. Third's wolf and beef are kills, and Third hunts nothing (`noHunt`: fishing under the stage's 45). The **fleet's sum** is in the Summary.

## B. What the engine asks, and where it parts from the table
- **The ask (`fedNeed`)** weighs every food that both fighters may eat, that heals no more than the least loss (665), and that the cook can make at its level. That is every row of A except mushroom soup: the mushroom feeds the life ring (`gearMaterial`). Bass, salmon, fish soup, maple syrup and hellhound meat are weighed but priced ∞, since no worker gets their raw. With no bags, it asks for wolf meat at 7.6 (Second's bill). With the 93 trout in Third's bag at 12:54 it asks for trout at 29.2 (055 decision 2), and that is what sent Second to fish on 11-30.
- **Where it parts from the table**: it weighs only the worker-second. It does not weigh the fighter's units a kill or fed seconds, or the measured cook (trout 9.9 s against its 5 s a run). It does not weigh the kill as run either: the digest has Second's wolf at 13 s a win against the model's 10, and Fourth's at 40 against 26, which makes 6.4 and 2.3 HP/ws. It names one food for every free worker: Fourth hunts the wolf at 3.4, while its best rows are shrimp 4.8 and chicken 4.9.
- **Who brings a raw**: Fourth (fishing 18) can fish shrimp but not trout. Second fishes trout at Third's 28.2 s, and the food-first rank breaks that tie by name, so Second goes first. By the Worlds (00:00 → 12:54), Second gained 10.3k fishing XP and Third 2.6k. The meter shows 227 for Third because three restarts cut its 3 h trout step. Third, the lane's holder, is at 24 against the stage's 45: 557k XP, 169 h by the engine.
- **11-30's food steps (the digest) against the best rows**: Second's trout, 2.8 h (395 trout, 89k HP) plus its cook 1.1 h, would take 3.2 h on Second's wolf row instead of 3.9 h (−0.7 h). Fourth's wolf, 5.5 h (about 359 meat, 72k HP) plus its cook 0.5 h, is 3.3 HP/ws; on its shrimp row it would take 4.2 h (−1.8 h). Second's wolf, 3.7 h (99k HP), is already its best row (6.2 HP/ws as run). About 2.5 h of the day's 23 food hours, in all. Third's 6.8 h cooking the banked raw chicken and gudgeon (5,212 units, 406k HP, 4.7 s a unit) were the day's cheapest HP. That raw was banked earlier, but it feeds First 9 a kill, 10 kills a trip.

## C. What a level buys (the burn of 2.51M HP a day: 90.6 worker-hours at the wolf's 7.7)
| the level | row | HP/ws | XP, hours (holder) | worker-h a day saved | paid |
|---|---|---|---|---|---|
| fishing 30 (Third) | Cooked Bass 300; a gather 27.8 s; no cook sample (5.7) | 8.9; 2 a kill: First 52 s, Fifth 45 s | 84k XP: 24 h at Second's measured 3.5k XP/h (the engine's 36 h), all of it trout, itself food at 77% of the wolf's rate | 12.2 | ≈ 0.5 d net (2 d gross) |
| fishing 40, cooking 40 held | Cooked Salmon 400 (31.5 s); Fish Soup 3 × 500 (milk at Second 73.7 s, salmon, trout) | 10.7 · 10.7; 1 a kill: First 72 · 62 s, Fifth 62 · 53 s | 353k XP from now (the engine's 122 h); from 30 the fishing is bass, the best row itself | 25.4 | as it goes |
| woodcutting 40 (Second) | Maple Syrup 2 × 450: 2 sap at 1 in 10 gathers (260 s) | 1.7 | 75k XP (the engine's 33 h) | none as a row: 45 HP a maple gather, a byproduct of stage 3's woodcutting 45 | — |
| the rat, no level | Cooked Rat Meat 400 | 5.2 (Second) | every worker wins it today: p 1; Second loses 137 of 1,065, Third 284, Fourth 314 | none: below the wolf. At 1 a kill, First's trip is 98 kills | — |
| the hellhound (a fighter) | Cooked Hellhound Meat 600, 1 in 2 | — | p 0 for First and Fifth, today and in the stage-3 wall set (they lose 1,080–1,190 of 1,080–1,190 HP): no XP, no meat | — | — |

## D. The fighter's side
- **Resting against eating**: resting heals 1% of max HP a second (First 10.2 HP/s, Fifth 12.0). Counting the rest a unit saves, less the 4.5 s use, a food pays at one price only above 10.8–11.3 HP/ws for First and 12.9–13.6 for Fifth. Today's best chain gives 7.7, so at one price none pays; salmon and fish soup (10.7) come just under. Put the other way, a worker-second buys 0.4–0.7 fighter-seconds.
- **Lowering the burn without a worker's hour**: the healing rune is already worn by all five. A backpack (+20 over the satchel) lifts First's half bag from 98 to 108 (wolf kills a trip 32 → 36), and Fifth's from 85 to 95 (28 → 31). That is one bank trip fewer per ~10% more kills: by estimate 1–2% of a fighter's seconds, for 50,000 gold. 055 C's second food: −9% seconds a win at the Acolyte.
- **At the walls** (stage 3's pieces in the bank, two each): at the Goblin Guard, First loses 678 a fight (wolf 3, trout 3, rat 1 a kill) and wins in 58 s fed against 107 resting, a burn of 42k HP/h; Fifth loses 723 (3, 3, 1), 62 s, 42k. At the Goblin Wolfrider, First loses 894 (4, 3, 2), 71 s against 134, 37k; Fifth loses 895 (4, 3, 2), 72 s, 37k. The bat: p 0 for both, on either set. So the pair's burn falls from 105k to 85k (the Guard) and 74k HP/h (the Wolfrider).

## E. The board (`summary.json` of 11-30 16:02; bags from its derived reads, a bag's five largest stacks, 11-22 → 11-30)
| fleet (2–3 fighters at 40–48, workers under combat 35) | fighters | fishing / cooking workers | fishing 30+ |
|---|---|---|---|
| Big_Shark | IronMan 42, Hulk 43, Rocket 48 | BlackWidow fi 50 co 50 | 1 |
| Elemental | Ron 46, Fredrick 45, George 45 | Percy fi 49 co 50, Molly fi 50 co 42 | 2 |
| automode | cruise 47, daemon 41 | macro fi 50 co 50 | 1 |
| chewbaccoin | Chewbaccoin 41, Vador 41 | Solo fi 50, Leia co 50 | 1 |
| krolov | Zarina, Marina (fi 40), Tarina 47 | Karina fi 38 co 42, Darina fi 38 | 3 |
| alverus | First 42, Fifth 41 | Second fi 24, Third fi 24 co 40, Fourth fi 18 | 0 |

The fighters' bags at 40–44 (436 reads): salmon 105, apple 134, bass 25, chicken 25, wolf 22, porkchop 13, none 130. At 45–48 (467 reads): salmon 104, bass 28, apple 25, chicken 19, hellhound 6, none 295. By character: Rocket salmon 38 and bass 17, Ron salmon 35, cruise salmon 34; Chewbaccoin and Vador carry apples (74, 69); ours carry trout (13 each). Across the board, 46 of 53 accounts have a character at fishing 30 or over; ours has none.

## F. The proposal (ranked by worker-hours saved a day)
1. **Level fishing to 30, then 40, with the holder doing the fishing.** Saves 12 h a day at 30 and 25 at 40, at the burn: today's 23 food hours bring 16% and 39% more HP. No `stage.json` change is needed (stage 3 asks fishing 45). Engine, a few lines: the food-first rank gives a fish leaf to the lane's holder at a tie instead of by name. Third then fishes and Second hunts the wolf, its best row. About 24 h of Third's fishing reaches 30, and those hours are food. Risk: Third's other lanes (the gearcrafting gate, alchemy 45) wait as they do under the burn now (055 decision 1).
2. **Send Fourth to its own best row, not the ask's food.** Saves 1.8 h a day: on 11-30, Fourth's wolf ran at 3.3 HP/ws, against 4.8 for shrimp. Engine, medium: the food-first rule sends each free worker to its best row by its own `pickSource` seconds and the measured cook, and `check-fed-first` gets a case. Risk: more kinds of cooked food in the bank (8 slots free); the `noCookAhead` foods stay out.
3. **Price the ask without the bags and with the measured cook.** Saves 0.7 h a day: Second's trout of 11-30 at the wolf's rate (055 decision 2). Engine, small: `judgeFed`'s bare World also clears `bags`, and its cook reads the `craft:` sample, plus a check case with trout in a bag. Risk: without 2, the ask turns to wolf meat, which Fourth hunts at 3.4.

## Decisions for Alex
1. **What a fighter's second is worth.** Today it costs 1.4–2.3 worker-seconds, and at one price nothing pays below 11–13 HP/ws. The fed rule (055) feeds at any price. Keep that, or set a ratio (a `stage.json` field) above which the fighters rest?
2. Who fishes: Third, the holder (F.1), or move the lane to Second (`DEFAULTS.roles`, an engine constant). 3. Which parts of F to build, and whether as one task or three.

## How Alex verifies
- From the repo: `node --import tsx --experimental-webstorage --localstorage-file=D:\Temp\ammo-060\t.db D:\Temp\ammo-060\table.mts` (2 s; A–D, as in `D:\Temp\ammo-060\table.txt`) and `node D:\Temp\ammo-060\board.mjs` (E).
- Missing, or estimates: there is no cook sample for bass, salmon, fish soup or maple syrup (the engine's 5 s a run stands in). Fishing XP an hour above 30 is the engine's (24 XP a bass at 27.8 s). The board's bags are their five largest stacks only. The backpack's gain is an estimate.

## Files
`tasks/060-food-table.md`, this report, `docs/tasks.md` (its row). Scratch: `D:\Temp\ammo-060\{table.mts, table.txt, board.mjs}`.
