# Where the hero-hours went

`scripts/season/hours.mts` (S10-01) on the journal from 2026-11-21T11:43 to the newest record 2026-12-17T14:39 UTC: 27 days (25 whole), 5 heroes, 3134.7 hero-hours. 0 torn line(s) skipped. Definitions in the script's header; a meter's hours are spread over its record's wall interval.

## The season's split

| bucket | hero-hours | % | First | Second | Third | Fourth | Fifth |
|---|---|---|---|---|---|---|---|
| down | 6.9 | 0.2 | 1.4 | 1.4 | 1.4 | 1.4 | 1.4 |
| outage | 19.6 | 0.6 | 3.9 | 3.9 | 3.9 | 3.9 | 3.9 |
| int: offering | 37.1 | 1.2 | 6.4 | 7.1 | 8.4 | 4.9 | 10.3 |
| int: event | 163.8 | 5.2 | 35.0 | 30.9 | 23.6 | 31.6 | 42.7 |
| int: merchant | 2.1 | 0.1 | 0.3 | 0.3 | 0.8 | 0.5 | 0.2 |
| int: bank | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| int: claim | 0.4 | 0.0 | 0.2 | 0.0 | 0.1 | 0.1 | 0.1 |
| int: group | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| step: fight | 664.4 | 21.2 | 255.1 | 98.3 | 29.2 | 56.9 | 224.9 |
| step: rest | 378.4 | 12.1 | 124.6 | 71.1 | 18.7 | 37.6 | 126.4 |
| step: eat | 23.1 | 0.7 | 10.8 | 1.3 | 0.2 | 0.4 | 10.3 |
| step: bank | 34.5 | 1.1 | 4.7 | 10.9 | 7.3 | 6.3 | 5.2 |
| step: walk | 127.8 | 4.1 | 21.7 | 21.6 | 28.0 | 32.6 | 24.0 |
| step: gear | 13.9 | 0.4 | 1.9 | 2.9 | 3.8 | 2.8 | 2.5 |
| step: gather | 1089.1 | 34.7 | 77.3 | 281.9 | 316.0 | 321.0 | 92.9 |
| step: craft | 101.9 | 3.2 | 1.0 | 4.5 | 86.1 | 8.7 | 1.6 |
| step: trade | 0.3 | 0.0 | 0.0 | 0.1 | 0.1 | 0.1 | 0.0 |
| step: task | 0.5 | 0.0 | 0.3 | 0.0 | 0.0 | 0.0 | 0.1 |
| step: other | 0.3 | 0.0 | 0.1 | 0.0 | 0.1 | 0.0 | 0.1 |
| step: wait | 111.9 | 3.6 | 20.0 | 26.7 | 13.5 | 29.5 | 22.2 |
| not metered: inside a step | 7.1 | 0.2 | 1.6 | 1.6 | 0.8 | 1.5 | 1.7 |
| not metered: before a restart | 350.9 | 11.2 | 60.5 | 62.1 | 84.7 | 87.1 | 56.5 |
| not metered: idle | 0.8 | 0.0 | 0.1 | 0.2 | 0.4 | 0.1 | 0.1 |
| **all** | 3134.7 | 100.0 | 626.9 | 626.9 | 626.9 | 626.9 | 626.9 |

The sum: 3134.7 h against the days' spans × 5 = 3134.7 h (whole days × 120 = 3000 h; metered over the hours left by down and outages, scaled to fit: 0.6 h).

## A row a week (the fleet, hero-hours; weeks from Monday)

| week | down | outage | interrupts | fight | rest | eat | gather | craft | walk | bank | wait | other groups | not metered | all |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2026-11-16 | 0.1 | 0.1 | 10.1 | 2.5 | 3.0 | 0.0 | 131.0 | 1.9 | 5.5 | 1.1 | 7.8 | 0.5 | 17.5 | 181.4 |
| 2026-11-23 | 1.5 | 5.8 | 24.5 | 181.8 | 149.1 | 4.1 | 204.6 | 20.8 | 29.3 | 12.9 | 28.4 | 3.6 | 173.6 | 840.0 |
| 2026-11-30 | 4.6 | 13.7 | 59.0 | 183.1 | 134.2 | 4.8 | 255.0 | 32.8 | 32.1 | 7.6 | 16.7 | 3.9 | 92.7 | 840.0 |
| 2026-12-07 | 0.3 | 0.0 | 61.7 | 191.1 | 44.2 | 10.6 | 377.8 | 28.8 | 40.6 | 8.6 | 32.2 | 4.6 | 39.5 | 840.0 |
| 2026-12-14 | 0.2 | 0.0 | 48.1 | 105.9 | 47.8 | 3.6 | 120.8 | 17.6 | 20.4 | 4.4 | 26.7 | 2.4 | 35.5 | 433.3 |

## A row a day (the fleet)

| day | down | outage | interrupts | fight | rest | eat | gather | craft | walk | bank | wait | other groups | not metered | all |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2026-11-21 | 0.1 | 0.0 | 0.0 | 1.4 | 1.6 | 0.0 | 42.9 | 0.6 | 2.3 | 0.4 | 1.9 | 0.2 | 9.9 | 61.4 |
| 2026-11-22 | 0.1 | 0.1 | 10.1 | 1.2 | 1.4 | 0.0 | 88.1 | 1.3 | 3.3 | 0.7 | 5.9 | 0.3 | 7.7 | 120.0 |
| 2026-11-23 | 0.6 | 0.3 | 2.4 | 5.4 | 7.2 | 0.0 | 84.9 | 1.3 | 4.2 | 1.2 | 5.1 | 0.5 | 6.8 | 120.0 |
| 2026-11-24 | 0.1 | 0.4 | 3.6 | 9.6 | 18.4 | 0.0 | 31.2 | 1.6 | 2.3 | 5.4 | 4.3 | 0.4 | 42.6 | 120.0 |
| 2026-11-25 | 0.4 | 0.8 | 2.3 | 24.5 | 24.4 | 0.6 | 17.0 | 1.8 | 3.9 | 1.7 | 4.1 | 0.5 | 37.9 | 120.0 |
| 2026-11-26 | 0.0 | 0.2 | 10.0 | 22.9 | 18.9 | 0.3 | 30.4 | 1.0 | 4.5 | 0.8 | 7.3 | 0.4 | 23.5 | 120.0 |
| 2026-11-27 | 0.2 | 0.3 | 2.2 | 31.1 | 21.2 | 0.4 | 21.1 | 2.8 | 5.1 | 1.5 | 5.8 | 0.8 | 27.6 | 120.0 |
| 2026-11-28 | 0.1 | 3.8 | 0.9 | 46.5 | 29.2 | 1.2 | 4.4 | 2.4 | 4.2 | 1.2 | 0.0 | 0.7 | 25.3 | 120.0 |
| 2026-11-29 | 0.1 | 0.1 | 3.1 | 41.7 | 29.9 | 1.6 | 15.6 | 9.8 | 5.0 | 1.1 | 1.8 | 0.4 | 9.8 | 120.0 |
| 2026-11-30 | 0.2 | 13.7 | 3.3 | 40.9 | 18.0 | 1.4 | 5.5 | 10.9 | 5.2 | 1.2 | 0.0 | 0.4 | 19.3 | 120.0 |
| 2026-12-01 | 0.1 | 0.0 | 7.6 | 28.9 | 25.2 | 0.9 | 31.9 | 5.3 | 4.6 | 1.2 | 2.5 | 0.6 | 11.2 | 120.0 |
| 2026-12-02 | 0.2 | 0.0 | 6.9 | 24.7 | 20.1 | 0.7 | 31.7 | 3.8 | 4.1 | 1.0 | 2.9 | 0.4 | 23.5 | 120.0 |
| 2026-12-03 | 4.1 | 0.0 | 11.7 | 21.0 | 21.8 | 0.5 | 39.7 | 3.4 | 3.6 | 0.8 | 1.9 | 0.3 | 11.1 | 120.0 |
| 2026-12-04 | 0.1 | 0.0 | 5.7 | 31.3 | 24.7 | 0.5 | 34.2 | 3.4 | 4.0 | 1.1 | 2.2 | 0.6 | 12.2 | 120.0 |
| 2026-12-05 | 0.0 | 0.0 | 5.1 | 27.4 | 18.8 | 0.6 | 52.2 | 1.7 | 4.9 | 1.1 | 4.2 | 0.7 | 3.3 | 120.0 |
| 2026-12-06 | 0.0 | 0.0 | 18.6 | 9.0 | 5.6 | 0.2 | 59.7 | 4.2 | 5.6 | 1.1 | 3.1 | 0.8 | 12.0 | 120.0 |
| 2026-12-07 | 0.1 | 0.0 | 15.7 | 13.1 | 3.8 | 0.9 | 67.7 | 1.5 | 5.8 | 1.2 | 2.5 | 0.7 | 6.9 | 120.0 |
| 2026-12-08 | 0.1 | 0.0 | 1.6 | 30.7 | 6.2 | 1.9 | 53.4 | 8.3 | 6.6 | 1.4 | 3.2 | 0.8 | 5.9 | 120.0 |
| 2026-12-09 | 0.1 | 0.0 | 9.5 | 32.5 | 1.8 | 1.6 | 50.6 | 4.3 | 6.2 | 1.3 | 2.8 | 0.9 | 8.3 | 120.0 |
| 2026-12-10 | 0.0 | 0.0 | 6.1 | 32.5 | 6.4 | 1.7 | 60.2 | 1.3 | 6.0 | 1.3 | 3.5 | 0.6 | 0.3 | 120.0 |
| 2026-12-11 | 0.0 | 0.0 | 9.8 | 28.1 | 9.8 | 1.5 | 56.5 | 4.6 | 5.5 | 1.1 | 2.7 | 0.5 | 0.1 | 120.0 |
| 2026-12-12 | 0.0 | 0.0 | 6.8 | 31.4 | 6.9 | 1.7 | 53.6 | 4.6 | 5.1 | 1.1 | 3.6 | 0.5 | 4.5 | 120.0 |
| 2026-12-13 | 0.0 | 0.0 | 12.2 | 22.8 | 9.4 | 1.1 | 35.8 | 4.1 | 5.3 | 1.1 | 14.1 | 0.6 | 13.4 | 120.0 |
| 2026-12-14 | 0.1 | 0.0 | 14.1 | 26.4 | 11.3 | 0.9 | 31.7 | 4.6 | 5.2 | 1.3 | 10.4 | 0.7 | 13.1 | 120.0 |
| 2026-12-15 | 0.0 | 0.0 | 18.9 | 34.9 | 8.6 | 0.6 | 24.3 | 4.9 | 5.6 | 1.5 | 11.9 | 1.0 | 7.8 | 120.0 |
| 2026-12-16 | 0.0 | 0.0 | 7.6 | 30.0 | 18.7 | 1.3 | 38.9 | 4.6 | 6.5 | 1.2 | 3.3 | 0.6 | 7.5 | 120.0 |
| 2026-12-17 | 0.1 | 0.0 | 7.5 | 14.6 | 9.2 | 0.8 | 25.8 | 3.5 | 3.1 | 0.4 | 1.0 | 0.2 | 7.0 | 73.3 |

## The metered hours by what they moved

A step's (or an interrupt's) metered hours, by the first that holds: `level` — XP in a skill the stage in force asked of that hero (a fighter's combat under the stage's `fighters`, a lane's skill under its `crafts`/`gathering` number; before the stages, 11-27, combat and the hero's lanes; a worker's `lone` step its combat); `objective` — a listed achievement its target or its why names (before the stages, any); `need` — a rule of `decide.ts ORDER` whose text is a need of either (a piece, a tool, a training, the kit, the kitchen, a bought need, a boss, an event's demand, a merchant), the offerings' supply excepted; `none` — the rest.

| moved | hero-hours | % of metered |
|---|---|---|
| need | 1196.3 | 43.4 |
| level | 946.5 | 34.3 |
| none | 369.4 | 13.4 |
| objective | 247.1 | 9.0 |

## Step hours by rule (season; interrupts as `int:<class>`)

| rule | hero-hours | % | First | Second | Third | Fourth | Fifth |
|---|---|---|---|---|---|---|---|
| other | 369.3 | 13.4 | 83.7 | 76.2 | 68.6 | 63.2 | 77.6 |
| need | 358.9 | 13.0 | 0.0 | 93.7 | 69.9 | 195.3 | 0.0 |
| xp-pick | 289.4 | 10.5 | 137.7 | 4.3 | 0.0 | 0.0 | 147.4 |
| fallback | 222.8 | 8.1 | 0.0 | 109.8 | 70.1 | 42.9 | 0.0 |
| today | 216.4 | 7.8 | 0.0 | 74.8 | 46.4 | 95.3 | 0.0 |
| fed | 211.6 | 7.7 | 0.0 | 39.3 | 143.3 | 29.1 | 0.0 |
| train-kill | 174.8 | 6.3 | 80.4 | 0.0 | 0.0 | 0.0 | 94.4 |
| int:event | 163.8 | 5.9 | 35.0 | 31.0 | 23.6 | 31.6 | 42.7 |
| task | 127.6 | 4.6 | 75.7 | 0.0 | 0.0 | 0.0 | 51.9 |
| cook | 85.0 | 3.1 | 0.0 | 0.0 | 85.0 | 0.0 | 0.0 |
| kit | 76.0 | 2.8 | 38.1 | 0.0 | 0.0 | 0.0 | 37.9 |
| farm | 74.4 | 2.7 | 17.6 | 21.1 | 0.0 | 22.2 | 13.6 |
| gate-gather | 52.9 | 1.9 | 23.8 | 0.0 | 0.0 | 0.0 | 29.0 |
| lone | 41.1 | 1.5 | 0.0 | 41.1 | 0.0 | 0.0 | 0.0 |
| train-ahead | 38.9 | 1.4 | 34.0 | 3.7 | 0.0 | 0.0 | 1.1 |
| gate | 37.3 | 1.4 | 0.0 | 24.3 | 1.1 | 11.8 | 0.0 |
| int:offering | 37.1 | 1.3 | 6.4 | 7.1 | 8.4 | 4.9 | 10.3 |
| need-kill | 36.4 | 1.3 | 14.5 | 0.7 | 0.0 | 0.0 | 21.2 |
| short | 34.5 | 1.2 | 0.0 | 18.7 | 5.2 | 10.5 | 0.0 |
| train-gather | 22.0 | 0.8 | 0.0 | 0.0 | 0.0 | 0.0 | 22.0 |
| isle | 19.3 | 0.7 | 0.0 | 2.3 | 4.4 | 12.6 | 0.0 |
| objective | 16.7 | 0.6 | 8.2 | 0.0 | 0.0 | 0.0 | 8.5 |
| party | 12.8 | 0.5 | 4.3 | 0.0 | 0.0 | 4.2 | 4.3 |
| craft-ahead | 10.7 | 0.4 | 0.0 | 5.0 | 3.9 | 1.8 | 0.0 |
| tool | 6.9 | 0.2 | 0.0 | 4.0 | 0.0 | 2.8 | 0.0 |
| train | 6.4 | 0.2 | 0.0 | 2.2 | 1.7 | 2.6 | 0.0 |
| (no step) | 3.8 | 0.1 | 0.0 | 0.1 | 0.9 | 1.4 | 1.4 |
| farm-kit | 2.6 | 0.1 | 0.0 | 0.0 | 2.6 | 0.0 | 0.0 |
| market | 2.4 | 0.1 | 0.0 | 0.7 | 1.1 | 0.6 | 0.0 |
| int:merchant | 2.1 | 0.1 | 0.3 | 0.3 | 0.8 | 0.5 | 0.2 |
| ahead | 1.9 | 0.1 | 0.9 | 0.0 | 0.0 | 0.0 | 1.0 |
| cut | 1.6 | 0.1 | 0.0 | 0.0 | 0.0 | 1.6 | 0.0 |
| tidy | 1.4 | 0.0 | 0.2 | 0.2 | 0.3 | 0.4 | 0.2 |
| int:claim | 0.4 | 0.0 | 0.2 | 0.0 | 0.1 | 0.1 | 0.1 |
| bag | 0.3 | 0.0 | 0.0 | 0.0 | 0.3 | 0.0 | 0.0 |
| forging | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| int:bank | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |

## Step hours by `as` and by `work.kind`

| as | hero-hours | % |
|---|---|---|
| supply | 1210.3 | 43.9 |
| level | 742.3 | 26.9 |
| objective | 372.3 | 13.5 |
| fallback | 222.8 | 8.1 |
| int | 203.5 | 7.4 |
| ? | 3.8 | 0.1 |
| tidy | 2.2 | 0.1 |
| cut | 1.9 | 0.1 |
| bag | 0.3 | 0.0 |

| work.kind | hero-hours | % |
|---|---|---|
| kill | 1163.3 | 42.2 |
| gather | 1159.3 | 42.0 |
| int | 203.5 | 7.4 |
| craft | 160.0 | 5.8 |
| train | 60.9 | 2.2 |
| buy | 4.8 | 0.2 |
| ? | 3.8 | 0.1 |
| recycle | 1.3 | 0.0 |
| task | 1.3 | 0.0 |
| delete | 0.9 | 0.0 |
| sell | 0.3 | 0.0 |

## The ends by `how`

The steps' ends (by the day a step began): how many, the metered hours of the steps they closed, their wall hours.

| how | ends | metered h | wall h |
|---|---|---|---|
| done | 4377 | 2469.2 | 2986.5 |
| dropped | 83 | 43.1 | 94.9 |
| braked | 37 | 35.5 | 41.5 |
| blocked | 25 | 7.7 | 10.2 |
| empty | 22 | 0.4 | 0.4 |
| noslot | 193 | 0.0 | 0.1 |

Stalls (a `blocked` end "stalled"): 7.

## Blocks and flaps

Blocks 88 (1276.4 target-hours held: a target barred for a hero, not hours the hero lost); flaps 318 (155.6 target-hours; 7 spins).

| record · target | n | target-hours held |
|---|---|---|
| flap · fallback:fishing | 294 | 147.0 |
| block · kill:goblin_priestess | 6 | 144.0 |
| block · kill:owlbear | 5 | 120.0 |
| block · kill:death_knight | 4 | 96.0 |
| block · kill:pixie | 3 | 72.0 |
| block · kill:imp | 3 | 72.0 |
| block · kill:lich | 3 | 72.0 |
| block · kill:rosenblood | 3 | 72.0 |
| block · kill:demon | 2 | 48.0 |
| block · kill:cultist_alchemist | 2 | 48.0 |
| block · kill:goblin_guard | 2 | 48.0 |
| block · kill:sea_marauder | 2 | 48.0 |
| block · lvl:gearcrafting:25 | 3 | 31.3 |
| block · buy:gold_bar | 5 | 30.0 |
| block · mat:cooked_trout | 4 | 24.0 |

## Fights lost

236 lost (the solo `loss` records and each member of a lost party fight), priced as the engine prices one (`bis.ts lossSeconds`: the fight, the rest from 1 HP, the way back from (0, 0) by the free route; a raid's or an event's way back is not priced): 13.6 h, 94 without a way back.

| hero · monster | lost | hours | no way back |
|---|---|---|---|
| Fifth · goblin_guard | 28 | 1.7 | 0 |
| Fifth · owlbear | 30 | 1.7 | 0 |
| Fifth · cultist_acolyte | 24 | 1.4 | 0 |
| First · rosenblood | 15 | 0.9 | 15 |
| Fifth · rosenblood | 15 | 0.9 | 15 |
| Fourth · rosenblood | 10 | 0.6 | 10 |
| Second · goblin_priestess | 8 | 0.5 | 8 |
| Fourth · goblin_priestess | 8 | 0.5 | 8 |
| Fifth · hellhound | 8 | 0.5 | 0 |
| Fifth · goblin_priestess | 6 | 0.4 | 6 |
| First · vampire | 6 | 0.4 | 0 |
| First · spider | 6 | 0.3 | 0 |
| First · cultist_alchemist | 7 | 0.3 | 7 |
| Second · rosenblood | 5 | 0.3 | 5 |
| First · goblin_wolfrider | 5 | 0.3 | 0 |

## Steps across a restart

A step re-attached at a boot keeps only the new run's meter: 376 steps, 374.5 h of their time before the restart unmetered ("not metered: before a restart" above, with the steps whose end never came). The longest: a step that lives through several restarts with little metered after them did not progress (the raw log of its days says what it did).

| hero | step | from | to | restarts | h before | metered h after | how |
|---|---|---|---|---|---|---|---|
| Fourth | lvl:jewelrycrafting:25@Fourth#3 | 11-23T22:23 | 11-25T09:17 | 4 | 34.7 | 0.11 | dropped |
| Third | lvl:gearcrafting:25@Third#2 | 11-24T01:48 | 11-24T16:06 | 2 | 11.7 | 2.58 | done |
| Third | lvl:gearcrafting:30@Third#1 | 11-25T20:15 | 11-26T07:45 | 1 | 11.2 | 0.33 | done |
| Third | lvl:gearcrafting:30@Third#1 | 11-25T09:57 | 11-25T19:31 | 2 | 8.9 | 0.66 | done |
| Second | lvl:weaponcrafting:25@Second#1 | 11-25T23:35 | 11-26T08:21 | 1 | 7.8 | 0.93 | done |
| Second | lvl:weaponcrafting:30@Second#1 | 11-25T13:48 | 11-25T23:35 | 2 | 5.1 | 4.73 | done |
| Fifth | src:tasks_coin@Fifth#1 | 12-06T13:22 | 12-06T17:19 | 2 | 3.8 | 0.05 | done |
| Second | lvl:weaponcrafting:25@Second#3 | 11-25T05:54 | 11-25T12:43 | 2 | 3.7 | 3.02 | done |
| Third | lvl:fishing:50@Third#1 | 12-06T13:49 | 12-06T17:23 | 2 | 3.4 | 0.09 | done |
| Fourth | lvl:mining:50@Fourth#5 | 12-06T13:52 | 12-06T17:23 | 2 | 3.3 | 0.09 | done |

## The ranking: the twenty largest heads that moved nothing asked

Rule · target (the step's, its `#n` and a source's count left out) of the metered hours classed `none` above: no XP in an asked skill, no listed objective, a rule that is no need. Its steps, heroes, first and last day.

| # | rule · target | hero-hours | steps | heroes | from | to |
|---|---|---|---|---|---|---|
| 1 | task · src:tasks_coin | 127.6 | 293 | First, Fifth | 2026-12-04 | 2026-12-13 |
| 2 | fallback · fallback:woodcutting | 109.8 | 77 | Second | 2026-12-08 | 2026-12-13 |
| 3 | fallback · fallback:fishing | 66.4 | 50 | Third | 2026-12-11 | 2026-12-16 |
| 4 | fallback · fallback:mining | 42.9 | 31 | Fourth | 2026-12-08 | 2026-12-12 |
| 5 | int:offering · offering | 14.2 | 79 | Fifth, Third, First, Second, Fourth | 2026-11-23 | 2026-12-17 |
| 6 | today · src:green_slimeball | 1.8 | 1 | Third | 2026-11-27 | 2026-11-27 |
| 7 | today · src:blue_slimeball | 1.0 | 1 | Fourth | 2026-11-25 | 2026-11-25 |
| 8 | cut · cut:ruby | 0.7 | 9 | Fourth | 2026-12-02 | 2026-12-16 |
| 9 | today · src:cowhide | 0.5 | 2 | Fourth | 2026-11-25 | 2026-11-25 |
| 10 | cut · cut:sapphire | 0.4 | 8 | Fourth | 2026-12-02 | 2026-12-17 |
| 11 | tidy · delete:raw_chicken | 0.3 | 50 | Second, First, Fourth, Third, Fifth | 2026-12-02 | 2026-12-14 |
| 12 | other · cut:topaz | 0.3 | 1 | Fourth | 2026-11-28 | 2026-11-28 |
| 13 | cut · cut:emerald | 0.3 | 7 | Fourth | 2026-12-03 | 2026-12-17 |
| 14 | bag · bag:cooked_salmon | 0.3 | 1 | Third | 2026-12-08 | 2026-12-08 |
| 15 | tidy · delete:raw_beef | 0.2 | 46 | First, Fifth, Third, Second, Fourth | 2026-12-08 | 2026-12-17 |
| 16 | fed · src:nettle_leaf | 0.2 | 1 | Third | 2026-12-10 | 2026-12-10 |
| 17 | fed · mat:minor_health_potion | 0.2 | 3 | Third | 2026-11-28 | 2026-12-10 |
| 18 | cut · cut:topaz | 0.1 | 6 | Fourth | 2026-12-06 | 2026-12-16 |
| 19 | tidy · tidy:gold_ring | 0.1 | 2 | Fourth | 2026-12-08 | 2026-12-08 |
| 20 | other · lvl:jewelrycrafting:25 | 0.1 | 1 | Fourth | 2026-11-25 | 2026-11-25 |

## The check against the digest

The fleet's day: metered hours spread over the steps' intervals (this table) and given whole to the day a step began (the digest's rule), beside `days.json`; minutes down; `wait` of the metered hours (outages included, as the meter counts them).

| day | metered (spread) | metered (begun) | digest | down min | digest | wait % | digest |
|---|---|---|---|---|---|---|---|
| 2026-11-21 (part) | 51.4 | 58.7 | 58.7 | 1 | 1 | 3.7 | 4.0 |
| 2026-11-22 | 112.3 | 108.8 | 108.8 | 1 | 1 | 5.3 | 5.9 |
| 2026-11-23 | 112.5 | 112.0 | 112.1 | 8 | 8 | 4.8 | 4.9 |
| 2026-11-24 | 77.2 | 77.2 | 77.2 | 1 | 1 | 6.0 | 6.1 |
| 2026-11-25 | 81.7 | 80.2 | 81.3 | 5 | 5 | 6.0 | 6.4 |
| 2026-11-26 | 96.5 | 99.4 | 98.2 | 0 | 0 | 7.7 | 7.9 |
| 2026-11-27 | 92.2 | 91.6 | 91.6 | 2 | 2 | 6.6 | 6.7 |
| 2026-11-28 | 93.0 | 94.4 | 94.4 | 2 | 2 | 2.4 | 2.4 |
| 2026-11-29 | 110.1 | 107.7 | 107.7 | 1 | 1 | 1.7 | 1.9 |
| 2026-11-30 | 91.9 | 89.7 | 89.7 | 2 | 2 | 5.5 | 5.7 |
| 2026-12-01 | 108.7 | 110.9 | 110.9 | 1 | 1 | 2.3 | 2.4 |
| 2026-12-02 | 96.3 | 97.2 | 97.2 | 2 | 2 | 3.0 | 3.1 |
| 2026-12-03 | 104.7 | 105.2 | 105.2 | 49 | 49 | 1.8 | 2.0 |
| 2026-12-04 | 107.8 | 107.1 | 107.1 | 1 | 1 | 2.1 | 2.3 |
| 2026-12-05 | 116.6 | 119.2 | 119.2 | 0 | 0 | 3.6 | 3.6 |
| 2026-12-06 | 108.0 | 105.9 | 105.9 | 0 | 0 | 2.9 | 3.3 |
| 2026-12-07 | 113.0 | 110.8 | 110.8 | 1 | 1 | 2.2 | 2.5 |
| 2026-12-08 | 114.0 | 114.5 | 114.5 | 1 | 1 | 2.8 | 2.8 |
| 2026-12-09 | 111.6 | 113.4 | 113.4 | 1 | 1 | 2.5 | 2.8 |
| 2026-12-10 | 119.7 | 118.8 | 118.8 | 0 | 0 | 2.9 | 3.1 |
| 2026-12-11 | 119.9 | 120.9 | 120.9 | 0 | 0 | 2.2 | 2.5 |
| 2026-12-12 | 115.4 | 115.4 | 115.4 | 1 | 1 | 3.1 | 3.2 |
| 2026-12-13 | 106.5 | 106.3 | 106.3 | 1 | 1 | 13.2 | 14.7 |
| 2026-12-14 | 106.8 | 105.0 | 105.0 | 1 | 1 | 9.8 | 9.1 |
| 2026-12-15 | 112.1 | 116.1 | 116.1 | 0 | 0 | 10.6 | 11.0 |
| 2026-12-16 | 112.5 | 111.5 | 111.5 | 0 | 0 | 3.0 | 3.1 |
| 2026-12-17 (part) | 66.2 | 61.7 | 60.4 | 1 | 0 | 1.6 | 2.1 |

Three days a hero (the first, the middle and the last whole day): its split's sum, its metered hours spread (outages back in), given to the day begun, the digest's day file, down (min), not metered.

| day | hero | sum h | metered (spread) | metered (begun) | digest | down min | not metered |
|---|---|---|---|---|---|---|---|
| 2026-11-22 | First | 24.0 | 22.0 | 22.1 | 22.1 | 0.6 | 2.0 |
| 2026-11-22 | Second | 24.0 | 22.5 | 21.0 | 21.0 | 0.6 | 1.5 |
| 2026-11-22 | Third | 24.0 | 22.0 | 21.0 | 21.0 | 0.6 | 2.0 |
| 2026-11-22 | Fourth | 24.0 | 22.9 | 22.5 | 22.5 | 0.6 | 1.1 |
| 2026-11-22 | Fifth | 24.0 | 22.9 | 22.2 | 22.2 | 0.6 | 1.1 |
| 2026-12-04 | First | 24.0 | 20.8 | 20.5 | 20.5 | 0.6 | 3.2 |
| 2026-12-04 | Second | 24.0 | 20.6 | 19.6 | 19.6 | 0.6 | 3.4 |
| 2026-12-04 | Third | 24.0 | 21.7 | 22.1 | 22.1 | 0.6 | 2.3 |
| 2026-12-04 | Fourth | 24.0 | 21.8 | 21.7 | 21.7 | 0.6 | 2.2 |
| 2026-12-04 | Fifth | 24.0 | 22.9 | 23.1 | 23.1 | 0.6 | 1.1 |
| 2026-12-16 | First | 24.0 | 22.7 | 21.5 | 21.5 | 0.4 | 1.3 |
| 2026-12-16 | Second | 24.0 | 22.1 | 22.2 | 22.2 | 0.4 | 1.9 |
| 2026-12-16 | Third | 24.0 | 23.6 | 22.7 | 22.7 | 0.4 | 0.4 |
| 2026-12-16 | Fourth | 24.0 | 21.8 | 21.4 | 21.4 | 0.4 | 2.2 |
| 2026-12-16 | Fifth | 24.0 | 22.3 | 23.8 | 23.8 | 0.4 | 1.7 |

## D. Against the board: days in a band of five levels

Ours from the Worlds (a snapshot a day, so ±1 day; `open-left`: already in the band at the first World, 11-21) and from the board's reads (`ours.csv`, every two hours since 11-24); the board's complete rows of other accounts (`bands.csv`): their median and the median of their fastest third, in days. The fighters' combat; a skill by its lane's holder (the Worlds' roles), else the fleet's highest.

| track | band | hero | days (Worlds) | days (board's read of us) | board median | fastest third | rows | our place |
|---|---|---|---|---|---|---|---|---|
| combat | 20-25 | First | ≤ 4 (open-left) | 1.9 (open-left) | 1.8 | 0.7 | 14 | — |
| combat | 25-30 | First | 2.0 | 1.3 (complete) | 3.4 | 1.3 | 25 | 5 of 29 |
| combat | 30-35 | First | 2.0 | 2.2 (complete) | 3.6 | 2.0 | 40 | 9 of 45 |
| combat | 35-40 | First | 1.0 | 1.3 (complete) | 7.3 | 3.5 | 68 | 3 of 72 |
| combat | 40-45 | First | 2.0 | 2.2 (complete) | 8.2 | 5.8 | 76 | 4 of 79 |
| combat | 45-50 | First | 3.0 | 2.5 (complete) | 5.9 | 3.9 | 73 | 6 of 76 |
| combat | 20-25 | Fifth | ≤ 4 (open-left) | 1.8 (open-left) | 1.8 | 0.7 | 14 | — |
| combat | 25-30 | Fifth | 1.0 | 1.4 (complete) | 3.4 | 1.3 | 25 | 6 of 29 |
| combat | 30-35 | Fifth | 3.0 | 2.8 (complete) | 3.6 | 2.0 | 40 | 18 of 45 |
| combat | 35-40 | Fifth | 1.0 | 1.1 (complete) | 7.3 | 3.5 | 68 | 1 of 72 |
| combat | 40-45 | Fifth | 3.0 | 2.2 (complete) | 8.2 | 5.8 | 76 | 3 of 79 |
| combat | 45-50 | Fifth | 2.0 | 2.7 (complete) | 5.9 | 3.9 | 73 | 8 of 76 |
| mining | 20-25 | Fourth | ≤ 0 (open-left) | — | 4.7 | 1.6 | 14 | — |
| mining | 25-30 | Fourth | ≤ 1 (open-left) | — | 2.4 | 1.1 | 17 | — |
| mining | 30-35 | Fourth | 2.0 | 0.6 (open-left) | 3.2 | 1.2 | 30 | — |
| mining | 35-40 | Fourth | 8.0 | 8.2 (complete) | 4.6 | 2.9 | 62 | 53 of 64 |
| mining | 40-45 | Fourth | 4.0 | 3.5 (complete) | 8.0 | 2.1 | 62 | 15 of 64 |
| mining | 45-50 | Fourth | 2.0 | 2.5 (complete) | 3.9 | 2.1 | 58 | 15 of 59 |
| woodcutting | 20-25 | Second | ≤ 0 (open-left) | — | 4.0 | 0.9 | 22 | — |
| woodcutting | 25-30 | Second | ≤ 2 (open-left) | — | 3.5 | 0.9 | 21 | — |
| woodcutting | 30-35 | Second | 2.0 | 1.5 (open-left) | 3.7 | 1.2 | 24 | — |
| woodcutting | 35-40 | Second | 8.0 | 7.8 (complete) | 6.2 | 2.7 | 41 | 26 of 42 |
| woodcutting | 40-45 | Second | 2.0 | 2.7 (complete) | 5.4 | 2.1 | 34 | 11 of 35 |
| woodcutting | 45-50 | Second | 4.0 | 3.4 (complete) | 4.5 | 2.1 | 24 | 11 of 25 |
| fishing | 20-25 | Third | 6.0 | 6.2 (complete) | 5.8 | 1.5 | 27 | 17 of 29 |
| fishing | 25-30 | Third | 1.0 | 1.0 (complete) | 4.7 | 1.7 | 38 | 2 of 39 |
| fishing | 30-35 | Third | 2.0 | 1.4 (complete) | 5.0 | 2.5 | 38 | 3 of 39 |
| fishing | 35-40 | Third | 2.0 | 2.5 (complete) | 5.4 | 2.4 | 52 | 10 of 53 |
| fishing | 40-45 | Third | 2.0 | 2.0 (complete) | 4.9 | 2.5 | 49 | 3 of 50 |
| fishing | 45-50 | Third | 2.0 | 1.9 (complete) | 4.7 | 2.7 | 39 | 5 of 40 |
| weaponcrafting | 20-25 | Second | 5.5 | 3.6 (open-left) | 1.0 | 1.0 | 1 | — |
| weaponcrafting | 25-30 | Second | 2.0 | 1.8 (complete) | 3.2 | 1.1 | 7 | 3 of 8 |
| weaponcrafting | 30-35 | Second | 6.0 | 6.0 (complete) | 15.0 | 11.2 | 3 | 1 of 4 |
| weaponcrafting | 35-40 | Second | 3.0 | 3.5 (complete) | 5.8 | 1.8 | 17 | 6 of 18 |
| weaponcrafting | 40-45 | Second | 5.0 | 4.5 (complete) | 10.1 | 7.8 | 13 | 1 of 14 |
| weaponcrafting | 45-50 | Second | 4.0+ (open) | 5.4 (open-right) | 3.9 | 0.8 | 10 | — |
| gearcrafting | 20-25 | Third | ≤ 4 (open-left) | 1.9 (open-left) | 9.3 | 9.3 | 1 | — |
| gearcrafting | 25-30 | Third | 3.0 | 2.8 (complete) | 6.9 | 2.6 | 4 | 2 of 5 |
| gearcrafting | 30-35 | Third | 4.0 | 4.4 (complete) | 5.0 | 1.0 | 5 | 3 of 6 |
| gearcrafting | 35-40 | Third | 7.0 | 6.1 (complete) | 7.3 | 1.9 | 19 | 9 of 20 |
| gearcrafting | 40-45 | Third | 1.0 | 1.8 (complete) | 7.6 | 4.8 | 13 | 1 of 14 |
| gearcrafting | 45-50 | Third | 6.0 | 5.8 (complete) | 5.0 | 0.2 | 13 | 9 of 14 |
| jewelrycrafting | 20-25 | Fourth | 5.5 | 4.1 (open-left) | 3.3 | 0.6 | 4 | — |
| jewelrycrafting | 25-30 | Fourth | 2.0 | 1.7 (complete) | 8.7 | 1.2 | 6 | 3 of 7 |
| jewelrycrafting | 30-35 | Fourth | 3.0 | 2.9 (complete) | 9.4 | 4.0 | 12 | 3 of 13 |
| jewelrycrafting | 35-40 | Fourth | 5.0 | 4.8 (complete) | 3.7 | 0.3 | 19 | 13 of 20 |
| jewelrycrafting | 40-45 | Fourth | 10.0+ (open) | 11.3 (open-right) | 16.5 | 10.4 | 8 | — |
| jewelrycrafting | 45-50 | Fourth | not yet | — | 1.8 | 0.1 | 5 | — |
| cooking | 20-25 | Third | ≤ 0 (open-left) | — | 0.8 | 0.0 | 14 | — |
| cooking | 25-30 | Third | 3.5 | 1.9 (open-left) | 0.7 | 0.1 | 18 | — |
| cooking | 30-35 | Third | 3.0 | 2.8 (complete) | 2.1 | 0.0 | 17 | 10 of 18 |
| cooking | 35-40 | Third | 1.0 | 1.3 (complete) | 0.5 | 0.0 | 42 | 29 of 43 |
| cooking | 40-45 | Third | 5.0 | 4.3 (complete) | 7.9 | 0.1 | 30 | 9 of 31 |
| cooking | 45-50 | Third | 3.0 | 3.6 (complete) | 1.3 | 0.1 | 72 | 55 of 73 |
| alchemy | 20-25 | Third | ≤ 0 (open-left) | — | 0.4 | 0.1 | 25 | — |
| alchemy | 25-30 | Third | ≤ 0 (open-left) | — | 0.5 | 0.1 | 37 | — |
| alchemy | 30-35 | Third | ≤ 3 (open-left) | 0.8 (open-left) | 1.9 | 0.2 | 34 | — |
| alchemy | 35-40 | Third | 6.0 | 6.0 (complete) | 0.5 | 0.1 | 52 | 46 of 53 |
| alchemy | 40-45 | Third | 2.0 | 1.6 (complete) | 3.2 | 0.5 | 47 | 17 of 48 |
| alchemy | 45-50 | Third | 3.0 | 3.5 (complete) | 1.5 | 0.2 | 58 | 42 of 59 |
