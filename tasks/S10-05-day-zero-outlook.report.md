# S10-05 — Day 0 in the outlook: report

## Summary
- Started from `origin/rework` fc777d5 (119 B). New: `scripts/season/day0.mts`, `docs/season10/own/day0.md` (46 KB) and `day0.json` (55 KB). The day-0 World is built from `logs/world/2026-12-18.json`; its runs' Worlds and steps are in `D:\Temp\day0\full`. Nothing under `src/` changed. A loader hook (`module.registerHooks`) hands `road.ts` a `forward` that calls the real one and also reports each step's rule, gear and levels to the script. **Restart needed: no.**
- Shapes: `today` has the same roles as `defaults` (the snapshot's roles are `DEFAULTS.roles`), so it is the same World and was played once. Speed: 3 days of `defaults` took 37 s. The 28-day runs, in parallel at below-normal priority, took 375 s (`defaults`, 3,623 steps) and 325 s (`even`, 2,462 steps). Both runs completed all 28 days, with no throw and no step of 12 h or more.
- Proofs: (1) the day-0 World is printed (all five at level 1, nothing worn, inventory empty with a 100-item cap, 0 gold, bank 0 codes / 50 slots / 0 gold, no achievement completed, the shapes' roles, the assumptions). (2) Determinism: `defaults` for 3 days, run twice, gives the same 513 steps and day lines; the two 28-day runs give the same step counts. (3) Two B.1 cells checked by hand: `defaults` day 7 cb1: the combats are First 27, Second 14, Third 17, Fourth 17, Fifth 28, so the 1st is 28; `pace.board.cb1[6]` = [28, 23.8, 21] → "28 · 28/23.8/21". `even` day 14: 17 points; `pace.board.points[13]` = [43, 30.8, 23] → "17 · 43/30.8/23". (4) `npm run typecheck` passes; `npm run check -- check-docs` passes.
- Days to combat 10 / 25 / 30. 1st: defaults 1.6 / 5.5 / 8.5, even 1.8 / 10.9 / 15.5 (board q1 3 / 8 / 11, median 3 / 10 / 15). 3rd: 3.5 / 17.9 / — and 1.9 / 12.1 / 16.9 (the board has no cell before day 23). 5th: 4.7 / — / — and 2.6 / 13.3 / 20.9 (board q1 ≤23 / ≤23 / 24, median ≤23 / 25 / 28).
- **defaults** keeps pace with the board's best to 30 (day 8.5; the best was there by day 8), then its fighters stop at 36 from day 13. The first span of 6 h or more is Fourth on day 2.0 (7.5 h of copper supply). The one that holds starts on day 12: the fighters' road "ends at 36 (no XP source there)", and no gear craft is trained past 26/31/24 (B.3). By day 28: cb1 36 against the board's q1 44 and median 41; 44 points against 59 and 47.
- **even**: the 1st is near the board's median (30 on day 15.5, median 15), and the 5th is ahead of it (30 on day 20.9, median 28). The board has no cell for the 3rd before day 23. Its first stall is First on day 1.6 (7.7 h on the XP pick to 10, wearing a copper pickaxe and no armour). From day 16 its roads end at 30–36: nobody sources the crafts. By day 28: cb1 32, 36 points.

## The day-0 World's assumptions
Now is 10-31T00:00Z (`season.mjs`). Every level is 1, with 0 XP and max_xp 150 (atlas). HP is 120 (115 + 5 a level). Nothing is worn: *assumed* (the docs are silent; the catalog's wooden_stick hints at a starting weapon). The inventory is empty, with a 100-item cap: the snapshot's 98 + 2 a level holds on all five. Gold is 0: *assumed*. The bank has 50 slots: the snapshot's 190 less 7 expansions of 20. Base stats are 0, initiative 100 (`BASE_INITIATIVE`), threat 0 *assumed*. Every character stands on the Spawn map 271 at (0,0). There is no task, event, stock, rune, bag, step in flight, measured cost or block, `stages` is [] and the config is `DEFAULTS` with the shape's roles.

## B.2 in fifteen lines
1. Monsters, `defaults` (First / Fifth): 1–5 chicken and yellow slime (board: chicken 96%). 6–10 green slime 44%, chicken 22% (board: chicken 88%).
2. 11–15: red slime 47% / cow 40% (board: green slime 35%, sheep 25%). 16–20: highwayman 58–75% (board: mushmush 38%, cow 21%; highwayman 2%).
3. 21–25: highwayman 95% / pig 53% (board: highwayman 37%). 26–30: pig 65–75% (board: skeleton 38%, pig 25%). 31–35: vampire 81% / rat 94%.
4. `even` follows the board more closely: chickens at 6–10 (First 83%), green and yellow slimes at 11–15, red slime and cow at 16–20, then highwayman and pig.
5. Worn, `defaults` (weapon · mean armour level): copper_axe · 0.2 (1–5), fishing_net · 2.2 (6–10), sticky_dagger · 3, highwayman_dagger · 7 / 12 / 16, battlestaff · 19 (31–35). Board: weapon 1, 5, 10, 10, 20, 20, 30; armour 0.2, 1.2, 4.2, 10.2, 15, 18, 21.
6. Up to day 1.5 the fighters wear the workers' tools as weapons, and the tools are made again: copper axe ×4, pickaxe ×3, fishing net ×3 by day 1.1.
7. Made: 58 pieces (`defaults`) and 57 (`even`). The first real weapons came on day 1.5–1.6 (`defaults`: sticky dagger and sticky sword) and day 1.1 (`even`: copper dagger ×2); the list is in `day0.md`.
8. Mining stays on copper to 15 (86% at 11–15; board: iron 92%), then iron to 25 (79% at 21–25; board: coal 99%), then coal at 26–30 (board: gold 64%).
9. Woodcutting: ash, spruce, birch, as on the board; at 26–30 it stays on birch (96%) where the board went to dead trees (73%).
10. Fishing: gudgeon is 51% at 16–20 and 42% at 21–25 (raw for the road's cooked gudgeon); the board was on shrimp and trout. Alchemy stays at 12, on sunflowers only.
11. Cooking: cooked chicken up to 30 (87% at 10–19, 41% at 20–29); the board went shrimp → wolf meat → trout.
12. Weaponcrafting is as on the board: iron dagger and greater wooden staff, then battlestaff and steel battleaxe. Gearcrafting 20–29 is hard leather boots 55% (board: snakeskin legs, skeleton set).
13. Jewelrycrafting: life amulet and copper ring, then air-and-water amulet 58% (board: iron ring, air ring), then steel ring.
14. Achievements (`defaults` / `even` / board median): feather_me_impressed 2.8 / 1.6 / 4.2; in_every_color 1.6 / 5.2 / 4.9; novice 1.6 / 1.8 / 4.0; adept 5.5 / 10.9 / 12.
15. Up to the wall the road outruns the board's median about twice over. The model is calibrated on levels 22–50, so this is not a forecast.

## B.3's first ten (both shapes, ranked by hours; classes in `day0.md`)
- `defaults`, all `free`, **engine** (`train.ts trainScore` gives a gear craft's training no score once every fighter's road ends, so no worker trains past 26/31/24 and the wall at 36 stands): #1–2 Fifth and First from day 19.5, 229 h each (tasks_farmer, tasks_coins_fan); #6 Fifth from day 15, 54 h; #7 First from day 15.2, 46 h (algae); #8 First from day 17.2, 42 h (sunflowers).
- `even`, **engine** (nobody sources an even fleet's crafts: rule `train` only from the bank): #3–5 Second from day 16.8, 79 h (`free`, algae), from day 24, 76 h, and from day 21.1, 70 h (`free`, tasks); #9 Fourth from day 18.5, 38 h (`free`, iron ore for Miner); #10 Fifth from day 26.7, 37 h (the XP pick, "road ends at 31", Ogre at 0.26 XP/s). Next, #11: `defaults` Fourth from day 24.4, 36 h of `today` tasks (**engine**).

## B.4 (sized in `day0.md` B.4)
- No bank slots: 44 / 66 / 95 codes on days 3 / 7 / 14 against 50 slots. No market: 58k gold on day 7 and 160k on day 14, unspent; buying could likely break the wall. No merchants: they matter only for gold. No offerings: the road loses 200 min a day and counts no favor XP (the board's median account made 20 offerings a day).
- Events: season 9's calendar, played by expectation. Tasks: the road holds 186 task steps (363 h); at the board's season rate, week 1 would bring 12–24k gold from tasks. The starting weapon is assumed, and the achievements are season 9's.

## Proposals for January (engine; opening book)
- Engine, `train.ts trainScore`: give a gear craft under `craftTarget` a floor while a fighter below the cap has no XP source (as the stage's `train` gets `LISTED_SCORE`), to break B.3's loop.
- Engine, rule `train` (`order.md`, `decide.ts`): a fighter that holds a craft, in a fleet with no worker, should source its training's materials; otherwise the even shape needs a worker.
- Engine, `reach.ts poolOf`: keep a lane holder's tool out of the fighters' weapons (the ×4 remakes of day 1). `consumables.ts`: size the road's food need to where the road ends, not to combat 50 (12,571 cooked gudgeon at 0 XP).
- Engine, `forward.ts` / `road.ts`: calibrate levels 1–20 (fight seconds, rests, the 100-item bag) and model the 50 bank slots before a day-0 road is trusted.
- Book: `{ name: "1–10", fighters: 10, crafts: { weaponcrafting: 10, gearcrafting: 10, jewelrycrafting: 10 }, pieces: ["copper_dagger", "wooden_shield", "copper_helmet", "copper_boots", "copper_ring", "life_amulet", "feather_coat"] }`
- Book: `{ name: "11–25", fighters: 25, crafts: { weaponcrafting: 25, gearcrafting: 25, jewelrycrafting: 25 }, train: { weaponcrafting: ["iron_dagger", "battlestaff"], jewelrycrafting: ["iron_ring", "steel_ring"] } }`
- Book: `{ name: "26–35", fighters: 35, crafts: { weaponcrafting: 40, gearcrafting: 40, jewelrycrafting: 40 }, train: { … }, gathering: { mining: 30, fishing: 30 } }`, so the crafts reach 40 before the fighters reach 36. Also `noCookAhead: ["cooked_gudgeon", "cooked_chicken"]` past cooking 20, and `bank.slots` 70 by day 3, 90 by day 7.

## Files
`scripts/season/day0.mts` (new) · `docs/season10/own/day0.md`, `day0.json` (new) · `tasks/S10-05-day-zero-outlook.report.md` · `docs/tasks.md` (its row).
