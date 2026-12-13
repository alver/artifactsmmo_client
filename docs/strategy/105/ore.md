# 105 A — the ore of the three listed trainings, who mines it, and the others' roads to mining 40

Written by `docs/strategy/105/ore.mts` from the live World of 2026-12-13T08:35Z (the copy's: `scripts/fixtures/world-2026-12-13-0835.json`), the catalog and the journal of 2026-12-12T00:00Z → 2026-12-13T09:15Z (33.3 h).

## A.1 The ore the listed roads still take

Each craft from its holder's level to the stage's number (50) on the recipe its picker takes now, the runs at each level in the holder's craft set; a run's 8 Mithril Bars recycling's return off; ten ore a bar.

| craft | holder, level (XP in) | recipe | runs to 50 | bars | ore |
|---|---|---|---|---|---|
| gearcrafting | Third 48 (545) | Mithril Platelegs | 70 | 448 | 4,480 |
| jewelrycrafting | Fourth 41 (4,948) | Mithril Ring | 272 | 1,741 | 17,410 |
| weaponcrafting | Second 46 (1,577) | Mithril Axe | 129 | 826 | 8,260 |
| **all three** | the bank's 3 bars and 251 ore off | | 471 | 3,015 | **29,869** |

- Fourth (mining 50, the Mithril Pickaxe): 4,323 ore in 26.1 h of ore steps (the journal's, 19 steps): **166 ore an hour** of its own steps, walks and bank trips in; ore steps 78% of its hours since 12-12. The ore alone at that rate: **7.5 days** of every hour, 9.6 days at its share of a day on ore today.
- Fifth (mining 41) under rule 4c since 08:02 UTC: 0.0 h of 1.2 h (0 steps, 0 ore mined or smelted). Its ore an hour: 165 (the engine's: 21.8 s a gather with Gold Pickaxe).
- The days: Fourth alone **7.5**; Fourth with Fifth's rule-4c share (0% of its hours) **7.5**; every hour of both **3.8**.

## A.2 The others' roads to mining 40

Level by level at the node `pickNode` takes (the most mining XP an hour, no fare), at the engine's seconds a gather with the tool jobGear takes from the bank (one Gold Pickaxe banked, mining 30; the Mithril Pickaxe is Fourth's, worn).

| character | mining (XP in) | XP to 40 | by level: node, tool, XP an hour | hours to 40 | ore an hour at 40 |
|---|---|---|---|---|---|
| First | 39 (18,471) | 16,229 | 39: Gold Rocks, Gold Pickaxe, 1,937 | **8.4** | 165 |
| Second | 26 (260) | 334,340 | 26: Coal Rocks, no tool, 2,295; 30: Coal Rocks, Gold Pickaxe, 2,174; 31: Gold Rocks, Gold Pickaxe, 2,113 | **162.0** | 165 |
| Third | 27 (2,212) | 317,788 | 27: Coal Rocks, no tool, 2,295; 30: Coal Rocks, Gold Pickaxe, 2,174; 31: Gold Rocks, Gold Pickaxe, 2,113 | **154.8** | 165 |

The journal has no mining of theirs since 12-12: the hours are the engine's (Fourth's measured 166 ore an hour against the engine's 165 for it).

What those hours bring today (the journal of the same span):

- **Second** (woodcutting 50, its lane): fallback 31.2 h of 33.3 (22.5 h a day), 5,370 Maple Wood (3,876 a day), no XP (50). Who asks the wood: no open parent's leaf; the stage lists no maple code (offers, bids, buy). 26,556 Maple Wood and 0 Maple Planks banked.
- **Third** (fishing 50, its lane; the cooking holder): fallback 20.6 h (14.9 h a day), 3,271 Salmon caught (2,361 a day); the kitchen cooked 3,802 Salmon (2,744 a day, 5.1 h); 179 Salmon and 86 Cooked Salmon banked at the copy.
- **First** (the cap, rule `task`): 15.8 h of its task in the span, 25,003 gold and 68 tasks coins banked: 1,586 gold and 4.31 coins an hour (104: 1,478 and 4.17 over both 50s' 64 h of 12-10 → 12-12).

## A.3 The day each craft reaches 50 (the forward model, 14 days from the copy, the stage as it stands, this task's C and D)

B on: a character's mining 40 from the start (XP 0) — the upper bound of what its levelling can bring, its hours to 40 (A.2) left out. "—": not by 12-27 08:35.

| road | gearcrafting 50 | jewelrycrafting 50 | weaponcrafting 50 | Mithril Ore by character |
|---|---|---|---|---|
| the start's commit (df060f7), for reference | 12-16 09:11 | — | 12-16 09:48 | Fourth 52,790, Fifth 2,097 |
| as it stands (B off) | 12-14 14:37 | 12-22 09:00 | 12-19 05:32 | Fourth 50,491, Fifth 1,924 |
| Second at mining 40 | 12-14 06:12 | — | 12-20 02:37 | Fourth 50,900, Second 6,279 |
| Third at mining 40 | 12-14 03:43 | — | 12-18 19:45 | Fourth 50,839, Third 5,884 |
| First at mining 40 | 12-14 12:33 | 12-22 02:58 | 12-22 12:15 | Fourth 50,091, Fifth 744, First 744 |

## A.4 The outlook's records of 12-13

| run at | from | points expected | the next completions |
|---|---|---|---|
| 01:23 | 01:19 | 103 | the_planet_thanks_you 12-16 03:49, secure_the_island 12-19 18:13, strange_miner 12-22 20:10, its_malefic 12-23 22:23, pearl_fisher 12-24 19:31, tasks_coins_fan 12-25 22:24, a_favored_champion 01-02 00:58 |
| 04:27 | 04:23 | 103 | the_planet_thanks_you 12-16 12:04, secure_the_island 12-19 21:41, its_malefic 12-22 22:57, strange_miner 12-22 23:41, pearl_fisher 12-24 13:19, tasks_coins_fan 12-25 20:27, a_favored_champion 01-02 00:51 |
| 07:31 | 07:27 | 99 | secure_the_island 12-21 02:47, strange_miner 12-22 23:22, its_malefic 12-23 05:14, pearl_fisher 12-24 11:28, tasks_coins_fan 12-26 15:28, a_favored_champion 01-02 00:57 |
| 08:08 | 08:04 | 99 | secure_the_island 12-19 23:21, strange_miner 12-23 03:11, its_malefic 12-23 08:05, pearl_fisher 12-24 15:03, tasks_coins_fan 12-25 21:09, a_favored_champion 01-02 01:37 |
| 08:33 | 08:29 | 103 | the_planet_thanks_you 12-16 05:40, secure_the_island 12-19 21:11, strange_miner 12-22 04:39, its_malefic 12-23 07:25, pearl_fisher 12-24 10:37, tasks_coins_fan 12-26 16:31, a_favored_champion 01-02 01:14 |
