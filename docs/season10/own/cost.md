# What the turned rules cost, against defects and waiting

`scripts/season/hours.mts` (S10-01): every ledger row of `rules.json` with a `cost` — its `measure` (the steps of a rule, a target, a why between two dates, as the journal records them) summed in metered hero-hours; the part the change made unnecessary between a low bound (`lo`, a narrower measure, or a `share`) and the whole; else what record would have made it measurable. A measure never counts a step twice; two rows can select the same hours only where their dates and rules overlap (none do here).

| row | rule | between | steps | hero-hours under it | made unnecessary (bounds) | how measured / what is missing |
|---|---|---|---|---|---|---|
| fleet.no-worker-combat | Workers are not levelled in combat and take no kill objective; they level the crafts | 2026-11-24T13:31 → 2026-12-13T16:13 | 284 | 194.8 | 191.2–194.8 | the workers' fallback gathering from 027 to 107; low bound: the fallback hours that gave no XP in an asked skill (a lane at 50) |
| work.tasks-filler | Tasks are filler, not the fleet's default work; at the cap a fighter's monsters task is its standing work | 2026-12-04T09:36 → 2026-12-13T08:02 | 293 | 127.6 | 63.8–127.6 | the capped fighters' monsters tasks as the standing work from the cap to 104 (a listed training's kills and gathers before the task, 12-12/13); low bound half: the coins bought coin recipes' materials (1,194 banked unused at 077) |
| aim.points-an-hour | Work is ranked by points an hour; the planner aims at no number and works down the list (Alex's knobs first / exclude / weight) | 2026-11-21 → 2026-11-27T19:29 | 90 | 81.0 | 0.1–81.0 | the objectives chased before 036 that stage 1's list (11-27) left off; low bound: the one never completed by 12-17 (closing_the_gate) — the others made their points anyway |
| food.potions-for-fights | Potions are brewed for fights (a fighter's own at an honest price, then supply through the bank) | 2026-11-21 → 2026-11-27T07:55 | 81 | 79.3 | 55.5–79.3 | the steps supplying potions (and their sap, eggs, plants) until 031 went live; low bound 70%: the potions made were drunk in fights |
| fleet.fed-first | The fighters are fed first: the fighters' food is the workers' first job while their cooked stock is under the burn | 2026-11-28T10:50 → 2026-11-30T21:22 | 89 | 67.5 | 33.7–67.5 | the workers' steps for the fighters' food from 038 to 061; low bound half: Third's fishing for the cook stayed its lane after 061 |
| gold.hard-material | A hard-to-get material that can be bought is bought when its gold is earned as fast or faster than the hunt; nobody hunts it | 2026-11-21 → 2026-11-29T13:01 | 27 | 32.1 | 28.9–32.1 | the Imp hunts for obsidian before 049 ("17.5 hero-hours to 559 Imp kills for 24 pieces — 8,400 gold at the merchant's price", task 049) |
| fights.fighters-train-kills | The whole fleet levels the crafts: a training's kills are a fighter's, before its XP pick (TRAIN_HUNT on) | 2026-11-25T15:56 → 2026-11-27T16:50 | 31 | 26.7 | 26.7 | the fighters' training kills at no combat XP from 027g/029 to 033b: fighter-hours that gave no XP (the drops were the workers' to hunt after) |
| food.cook-ahead | The cook runs ahead while the bank's cooked food is under a day of the fighters' burn, the rest counted (3 h before 090) | 2026-12-04T09:36 → 2026-12-06T17:11 (rest) | 151 | 26.7 | 13.4–24.1 | the capped fighters' rest from the cap to 090 ("some 700 units … under an hour of Third's cooking and under an hour of eating, for 15 fighter-hours of rest", task 090): an estimate |
| gold.coins | Tasks coins are no limit: they buy an objective's or a needed piece's material; the bank keeps 5 (50 until 11-28) | 2026-11-21 → 2026-11-28T21:52 | 39 | 18.4 | 9.2–18.4 | the workers' coin steps until 046 lowered the floor 50 → 5 ("19.7 hours … for 52 coins banked" on 11-28, task 046); low bound half: coins were used later |
| fights.workers-need-kills | A need's kills and a craft training's kills are the workers', never a fighter's below the cap | 2026-11-24T13:31 → 2026-11-25T15:56 | 38 | 16.3 | 16.3 | the fighters' supply kills (a need's) between 027 and 027g, the exception the change ended ("First spent 4.7 h on these kills against 4.1 h on its pick", 027g) |
| gear.stage3-no-lists | Stage 3 ran with no lists (a field left out narrows nothing) | 2026-11-29T00:00 → 2026-11-30T07:31 | 20 | 8.5 | 3.1–8.5 | the fighters' steps for unlisted level-35–40 pieces; low bound without the Jester Hat (listed again at 09:30) |
| gear.ancient-jean | ancient_jean is off stages 3 and 4 until the fighters stand at the wolfrider and the lanes are at their numbers | 2026-11-30T09:30 → 2026-12-01T09:35 | 11 | 8.2 | 8.2 | Fourth's tasks coins for the jean's magical cures while it was listed ("6.4 of 9.1 hours … still 19 coins short", stage.json `about`) |
| food.worker-surplus | A worker takes cooked food only from the stock over the fighters' burn; under it a worker's kill goes with none; no gold bids for raw food | 2026-12-13T16:13 → 2026-12-14T11:33 (rest) | 21 | 5.1 | 2.6–5.1 | the workers' rest in their own fights from 107 to 108 (their food then bought inside the day's ceilings): an estimate |
| fights.safe-win | A fight is taken only when it is a safe win (the pessimistic pass wins too) | — | — | not measurable from the journal | — | a refused candidate's rule: the fights the safe rule refused leave no record; report 025's road: combat 26 on day 14 against 40 |
| gear.backpacks | Backpacks: not bought (11-18) → the crafters first (11-28) → each hero, the fighters too, outside the day's gold (12-15) | — | — | not measurable from the journal | — | a hero-hour of a bag's size: no record says how many trips a smaller bag added (a step's bank trips are metered, not their cause) |
| bank.rare-kept | Gear with a rare ingredient is not recycled | — | — | not measurable from the journal | — | a `noslot` end's hours: 193 `noslot` ends hold no metered time; the wait they caused is the idle that followed, with no cause on the record |
| gold.no-food-potions | Nothing is bought for potions, food or their ingredients, but for the exceptions Alex names | — | — | not measurable from the journal | — | a purchase not made: the journal records what was bought, not a candidate refused by this rule (its rule and its price) |
| gold.no-exchange | Nothing is bought or sold on the Grand Exchange: its orders are only read | — | — | not measurable from the journal | — | the needs the exchange then held: the market read logs the book, not what the planner would have bought |
| bank.expansion | An expansion only under 10 free slots with nothing to tidy, at most the cap, the floor kept, outside the day's gold; the bank to 190 at any free count | — | — | not measurable from the journal | — | a purchase or a step held by a cap or a reserve, with the reserve's name: on 12-06 11:58 → 12-08 15:29 the journal shows the purse's refusals (`market wanted`) but not what the expansion's reserve held |
| party.raids-last | Raids are out of the planner's scope (11-18), to be looked into last (11-28) | — | — | not measurable from the journal | — | the raid's worth before 12-01: no record values a window not played |

## The other side

Defects and outages:

| head | hero-hours | % | what |
|---|---|---|---|
| down (no run covers it) | 6.9 | 0.2 | the digest's minutes down |
| the game's outages | 19.6 | 0.6 | `hold` records, else the digest's raw-log spans |
| steps ended `empty`, `blocked` or `noslot` | 8.1 | 0.3 | their metered hours; 7 stalls, 7 spins |

Waiting on the game's calendar and on each other:

| head | hero-hours | % | what |
|---|---|---|---|
| interrupts: merchants | 2.1 | 0.1 | a merchant's visit |
| interrupts: events | 163.8 | 5.2 | a spawn's trip, its fights included |
| the raid's windows: a member's wait in a `raid:` step | 5.7 | 0.2 | the window's slack |
| a party's wait in a `party:` step | 31.4 | 1.0 | a member's slack, the leader's gate |
| idle (no step) | 0.8 | 0.0 | no decision: `nostep`, `noslot`'s 10 min, a hero off |

What the records cannot place (the upper bounds below take the first two):

| head | hero-hours | % | what |
|---|---|---|---|
| not metered before a restart | 350.9 | 11.2 | a step's part before a boot, or a step whose end never came: its meter died with the run |
| the meter's other `wait` (outages taken out) | 74.8 | 2.4 | request latency, retries, the runtime between two actions |
| inside a step, not metered | 7.1 | 0.2 | the decision's moment |
| the interrupts' offerings, claims, bank | 37.5 | 1.2 | the day's offerings (a lasting rule) |
| fights lost (the fight, the rest, the way back) | 13.6 | 0.4 | 236 lost; inside the steps' metered hours (an outcome, not a defect) |

## The four numbers

- Lost to rules that turned: 571.2 hero-hours, bounds 452.7–689.7 (18.2% of all; the measurable rows only).
- Lost to defects and outages: 34.6, up to 385.4 if every hour not metered before a restart was lost (1.1–12.3%).
- Lost to waiting: 203.8, up to 278.6 with the meter's other wait (6.5–8.9%).
- Of all hero-hours: 3134.7 (27 days, 5 heroes).
