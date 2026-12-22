# Season 10's core — the design (S10-06)

A design for review, no code yet. On 12-18 Alex decided to build a decision core for season 10 beside season 9's, without
touching what plays season 9 (`README.md` § Decided). This says what it keeps and replaces, how it decides, what data it
reads, how it is proven and in what order it is built.

Sources: the reports `tasks/S10-0N-*.report.md` (S10-01 … S10-05); `own/`, `board/` under `docs/season10/`; "ledger" is
`own/rules.json` (192 rules, each dated). The probe is this task's scratch run (part 7). A bare file name is in
`src/plan/planner/`.

## In one page
- **Today:** season 9's role orders (`decide.ts ORDER`, 31 rules) choose among candidates, and the hand-written `stage.json`
  (33 fields) supplies the goals they lack: craft targets, pieces, training recipes. With no stage, day 0 walls at combat 36
  (an even fleet at 30): nothing scores the training past it (S10-05).
- **The new core is goal-driven.** A tree of the season's achievements and levels; a goal that cannot move names its
  blocker, which becomes a goal. Craft targets, pieces and trainings are derived, not written. Whoever can do a piece of
  work may take it. Each remaining rule is data with its condition. Each hour records the goal it serves.
- **Built from what exists.** About 0.97 MB of `src/plan/` stays shared (solver, costs, supply, gear, training's picker,
  reach, bundles, the forward model), as do the runner and sync. The new code is an order and a director in `src/plan/s10/`, with `rank`'s
  interface (a World in, a `Ranking` out). `stage.json`'s `engine` line picks the core that plays.
- **The build:** seven phases, about 17 tasks, 12-19 to day 1 (part 7). The first is the smallest core that plays day 0 to
  combat 30 in `scripts/season/day0.mts`; the probe shows a core can already be swapped under it with no `src/` change.

## 1. What is kept, shared, replaced, dropped
Sizes are file bytes as of 12-18. In the interface column, a `seam:` entry is a change the file needs first, proven not to
change season 9's decisions (part 8).

| file | KB | what it does | verdict | the interface the new core calls, or what it still needs |
|---|---|---|---|---|
| `src/plan/acquire.ts` | 1 | which NPC buys a code | shared as is | `npcForSell` |
| `src/plan/bis.ts` | 37 | the best-in-slot fight solver | shared as is | `bestInSlot`, `winP`, `killSeconds` |
| `src/plan/consumables.ts` | 9 | the runner's food choice | shared as is | the runner's (`bestFood`) |
| `src/plan/events.ts` | 8 | a merchant event's sell and buy order | shared as is | the runtime's (`merchantOrder`) |
| `src/plan/jobgear.ts` | 36 | a job's set from the bank | shared as is | `jobGear`, `ownedQtyOf` |
| `src/plan/objectives.ts` | 3 | an objective's text on the page | shared as is | the UI's |
| `src/plan/queue.ts` | 16 | the queue items | shared as is | `QueueItem` (through `compile.ts`) |
| `src/plan/route.ts` | 7 | routes across the map's layers | shared as is | `route`, `travelSec` |
| `src/plan/types.ts` | 2 | gear and food records | shared as is | `GearRecommendation` |
| `src/plan/xp.ts` | 13 | XP and price formulas | shared as is | `fightXp`, `craftXp`, `potionSec`, `trainRecycles` |
| `bank.ts` | 38 | tidy, delete, bag, cut, expansion | shared as is | `tidyStep`, `deleteStep`, `bagStep`, `cutStep`, `bankStuck`, `newCodes`, `expansionDue` |
| `bundle.ts` | 10 | the points behind a gate over the hours | shared as is | `bundleOf`, `bundleScore`, `achHours` |
| `compile.ts` | 10 | a step as at most four queue items | shared as is | `itemsOf` |
| `config.ts` | 17 | constants, `DEFAULTS`, switches | shared as is | the constants. Season 9's switches are set through their config keys (`kitchen`, `gearFirst`, `trainHunt`, `potions`). `DEFAULTS.roles` gives way to the book's shape |
| `consumables.ts` | 113 | consumables by need, the take, the cook, stocks, runes | shared behind an interface | `fightTake`, `foodHp`, `burnOf`, `stockPlans`, `potionSet`, `runePays`; seam: the caller gives `consumableNeeds` its horizon |
| `cost.ts` | 21 | unit costs, hours to a level | shared as is | `unitSec`, `hoursToLevel`, `levelOf`, `stepSec` |
| `decide.ts` | 157 | `rank`: the candidates, the role orders, the why | replaced | the step builders (`chunk`, `cutTo`, `planMake`, `planObjective`, `fightPlan`, `stepOf`, `wearOf`, the plan of `levelCand`); the guards (`noXp`, `SLIVER`); `Ranking` and `refused`. Seam (S10-07): the builders exported unchanged; `stepOf` and `fightPlan` lifted out of `rank` as `stepOfFor(name, last)` and `fightPlanFor(world, ch)`, `levelCand`'s plan is `planLevel` (`levelCand` stays in `rank`: role filters); `refused` takes the core |
| `events.ts` | 78 | a spawn's demand, its members, the calendar | shared behind an interface | `eventMembers`, `calendar`, `tripOf`, `sharesOf`; seam: the demand's leaves become a parameter |
| `forward.ts` | 36 | the forward model | shared behind an interface | `advance`, `forward`; seam: the core becomes a parameter |
| `gates.ts` | 4 | whether a gate is met | shared as is | `met`, `unmetGates` |
| `gear.ts` | 53 | gear by need, the walls | shared as is | `gearNeeds`, `wallsOf`, `wallRoad`, `candidatesOf`, `handOver` |
| `market.ts` | 67 | the exchange: purchases, bids, offers | shared as is | `marketOffers`, `bidsOf`, `offersOf`, `worth` |
| `needs.ts` | 8 | the needs as the page shows them | shared as is | `needsOf` |
| `party.ts` | 101 | the party's solver, choice, raid, kit, runes | shared behind an interface | `partyPlan`, `smallestParty`, `raidPlan`, `kitPotions`; seam: the bosses, raids and thirds become arguments |
| `pick.ts` | 13 | the XP pick, the node, the source | shared as is | `pickMonster`, `pickNode`, `pickSource`, `dropSec` |
| `reach.ts` | 56 | reach, fares, fight verdicts | shared as is | `admitted`, `nearestSpot`, `fightRec`, `homed`, `stayOf`, `winLevel` |
| `road.ts` | 9 | the outlook's road | shared behind an interface | `road`; seam: the core becomes a parameter, passed on to `forward`. S10-07: `CORES` (the cores by name) and `coreOf` live here, read by the runtime, the child and the scripts |
| `roles.ts` | 6 | roles and lanes | shared as is | `roleOfCh`, `crafterOf`, `rolesFor`, fed by the book's shape |
| `stage.ts` | 36 | stage.json parsed, the current stage | shared as is | `stageOf`, which reads `World.stages`: the director writes its milestone there |
| `stock.ts` | 8 | reservations, a day's gold | shared as is | `available`, `dayLeft`, `poolBank` |
| `supply.ts` | 38 | bills of materials, leaves | shared as is | `billOf`, `supplyNeeds`, `objectiveParents`, `gateRoad` |
| `targets.ts` | 15 | objectives as targets, level gates | shared as is | `targetsOf(world, true)`, `unhandledOf` |
| `tasks.ts` | 9 | tasks and coins | shared as is | `monstersTask`, `startVisit`, `cancelOf` |
| `train.ts` | 47 | training: target, picker, parent, step | shared behind an interface | `trainPick`, `trainPlan`, `supplierSec`, `capHunters`; seam: the caller gives the target and the score |
| `types.ts` | 32 | `World`, `Step`, `Reason`, … | shared as is | gains `Core`, `World.book` and `Reason.serves` (all optional). S10-07: `Core` is `(name, world, free?, asCap?) => Ranking`, `rank`'s whole signature; `Ranking`, `Candidate`, `Beat`, `Cut` moved here |
| `wears.ts` | 5 | the bag and the pearl | shared as is | `kitOf`, `lacking` |
| `xp.ts` | 2 | gather and craft XP | shared as is | `gatherXp`, `craftXpOf` |
| `src/state/planner.ts` | 105 | the runtime | shared behind an interface | seam: `start` calls the core that `engine` names; everything else is runtime (part 5) |
| `src/state/eventorders.ts` | 16 | merchants' orders, events' interrupts | shared as is | `reactToEvents`, which takes the leaves from the core once `events.ts` has its seam |
| `src/state/market.ts` | 30 | the market read, reserves, held purchases | shared as is | `marketOf`, `held` |
| `src/state/stage.ts` | 13 | stage.json read, the Stage card | shared behind an interface | seam: also reads `engine` and `book.json` |
| `src/state/offerings.ts` | 7 | the daily offerings read | season 9 only | its header names season 9's Seasonal Altar. The book turns it on if season 10's catalog has an altar |
| `src/state/raids.ts` | 12 | the raids' read and windows | shared as is | `raidsOfWorld` |

**43 files:** 33 shared as is, 8 shared behind an interface, 1 replaced, 1 season 9 only.

**Where a file mixes a mechanism with a policy, and the cut:**
- **`decide.ts rank`:** its first half (to `today()`) builds candidates, which is mechanism, but for the role filters
  (`outside`, `fishOut`, `workerHunts`, `capGather`); its second half, the role tiers (worker, `if (capped)`, fighter), is
  all policy. The new core keeps the step builders and replaces both halves.
- **`consumables.ts`:** `fightTake`, `burnOf`, `potionSet`, `brewedPlan`, `stockPlans` are mechanism; the policy is
  `consumableNeeds`' horizon (combat 50: 12,571 cooked gudgeon for a road ending at 36, `own/day0.md` B.3 #7), `stockCook`'s
  day of burn (`COOK_HOME`) and `RUNE_GOLD`. Cut: these become arguments.
- **`party.ts`:** the solver (`partyPlan`, `smallestParty`, `raidPlan`, `kitPotions`) is mechanism; `partyChoice` and
  `raidChoice` read the boss and raid from the stage. Cut: the book's bosses, raids and thirds as arguments (season 9 passes
  `stageOf`'s).
- **`events.ts`:** `calendar`, `tripWin`, `membersAt`, `tripOf`, `stretch` are mechanism; `eventDemand` (stage-listed
  objectives and parents, capped fighters first: task 088) is policy. Cut: `eventPlans(world, leaves)`, season 9 passing
  `openLeaves(world)`, the new core its goals' open leaves.
- Also policy: `train.ts craftTarget` (highest fighter + 5) and `trainScore`, S10-05's wall (a training scored only through
  a fighter's road that still has a gate). Season 9 keeps both; the new core passes its own through `train.ts`'s seam.

## 2. The rules
### 2.1 `ORDER`: 46 entries in four lists, 31 distinct rules
"In" gives the lists a rule appears in: f fighter, c cap, w worker, n none. The middle column cites the task that added
the rule (docs/tasks.md) and its ledger row. P1–P7 refer to part 3.

| rule | in | what it was for (task, date; ledger) | season 10 |
|---|---|---|---|
| first | f c n | Alex's knob: these achievements first (011, 11-19; `aim.points-an-hour`) | data: the book's `first` |
| market | f c w | a need bought on the exchange, a bid, an offer (032, 11-27; `gold.gold-faster`) | principle P1: a purchase is one more source of a leaf, priced in hours; its limits are money rules |
| party | f c | a boss's first kill, the raid (039c, 11-28; `party.plays`, `party.raid-attended`) | data: the book's bosses and raids |
| wall | f | at its wall, its piece's drops, also at 0 XP (053, 11-30; `gear.wall-ahead`) | principle P1 |
| forging | f | a fighter that holds a gear craft forges by need (027b, 11-24; `gear.weapons-as-needed`) | principle P2 |
| need-kill | f | a kill a road need asks, when no worker is admitted (027d/027g, 11-24/25; `fights.workers-need-kills`) | principle P2 |
| train-kill | f c w | a training's kill: a fighter's with `TRAIN_HUNT` (029; that use ended 11-27, `fights.fighters-train-kills`), at the cap (077) | principle P2 |
| train | f w | a craft's batch from the bank (029, 11-26; 039b, 11-28) | principle P2 (S10-05: the even fleet's wall) |
| xp-pick | f | the combat level's monster (027e, 11-25; design E) | principle P1: the level goal's own leaf |
| free | f c | no admitted fight, or nothing left at the cap: today's rule (027b; 077) | principle P5, counted; with no admitted fight, P1's wall |
| kit | c w | the capped hunter's kit kills (077, 12-02; 084, 12-04; `fights.cap-hunter`) | principle P2 and P6 |
| objective | c w | a listed objective's kills at the cap (077) | principle P1 |
| farm | c | a listed boss farmed with the thirds (107, 12-13; `party.farm-thirds`) | data: a rule with a condition (while the thirds gain XP there, or a listed drop is open) |
| ahead | c w | a kill one gate ahead (093, 12-07) | principle P1 |
| gate-gather | c | the gate's gathers (078, 12-02) | principle P1 and P2 |
| train-gather | c | a listed training's gathers, beside its lane's holder (104, 12-13) | principle P2 |
| train-ahead | c w | a listed training's kills for the levels ahead (105, 12-13) | principle P1 |
| task | c | the monsters task as the standing work (077; `work.tasks-filler`: 64–128 h, `own/cost.md`) | principle P5: a task is a coin leaf, or counted filler |
| isle | w | the island's runs (104, 12-13; `work.island-runs`) | dropped: season 9's content. `reach.ts stayOf` still prices where a step runs |
| cook | w | the bank's raw food, cooked while a fighter rests (031, 11-26; 048, 11-29; `food.kitchen`, `food.cook-ahead`) | data: a rule with a condition (a fighter rests for want of food, and the bank holds raw) |
| gate | w | the craft level an asked piece waits on (054, 11-30; `gear.gate-training`) | principle P1 |
| tool | w | a lane holder's tool (046, 11-28; `gear.tools-first`) | principle P3 |
| fed | w | a listed piece the bank feeds; the day's offerings; the cook's fishing; a bag (038, 045, 048, 061) | principle P1; the offerings are the interrupt's |
| short | w | a listed objective done within 12 h, ahead of the needs (117, 12-16; `work.short-window`) | dropped: it patched the order, and P1's points over hours ranks such an objective anyway |
| need | w | the weapons and armour of the fighters' road (027e; 030, 11-26; `gear.gear-first`) | principle P1 |
| need-cons | w | the road's consumables (030) | principle P1, sized to the road's end |
| farm-kit | w | the farm's potions (107) | data: with `farm` |
| craft-ahead | w | a gear craft to `craftTarget` (027e; 029; `gear.craft-to-stage`) | principle P1: a craft rises because a wall asks for it (S10-05) |
| today | w n | today's rule (design A.2; 011) | principle P1: the scoring stays |
| lone | w | a worker's free hours fight (107; `fleet.worker-free-combat`; its absence cost 191–195 h) | principle P2 and P6 |
| fallback | w n | gather in its lanes (design C.4) | principle P5, counted |

**The count: 24 by principle, 5 by data, 2 dropped.** Three more steps go before every rule: `bag`, `tidy` and `cut` (`bank.ts`). They
are shared mechanism, and P3 puts the bank's slots into the opening's goals.

### 2.2 `stage.json`: 33 fields read (12 top-level, 21 a stage; the `about…` fields are not read)
| field | what it was for (ledger) | season 10 |
|---|---|---|
| `sell` | what the merchants may buy, down to a count kept (`gold.sell-list`, d38) | data |
| `cut` | stones the miner cuts into gems (`gold.cut`, task 041) | principle P1: a gem is a leaf of a goal |
| `drop` | what leaves the bank for good (`gold.drop`, task 101) | data: Alex's list |
| `bank.slots` | the slots to buy up to (`bank.expansion`, d39) | principle P3: slots are an opening goal; the cap on price is data |
| `priorities.minWin` | the fight's floor, 0.75 (`fights.floor`) | data: Alex's number |
| `priorities.market` | the purse a day and a purchase (`gold.day`) | data: Alex's number |
| `priorities.goldDay` | the day's gold, 30,000 (`gold.day`) | data: Alex's number |
| `priorities.expansionCap` | the most an expansion costs (`bank.expansion`) | data: Alex's number |
| `priorities.raidGold` | the raid's fares (`party.no-toll`) | data: Alex's number |
| `priorities.on` | who is played (`page.all-five`) | data: Alex's |
| `potions` | the potions the fleet uses (`food.raid-kit`) | data |
| `noCookAhead` | no chicken or gudgeon cooked ahead (`food.no-cook-ahead`, task 049) | dropped: it patched a need sized past the road's end (P1) |
| `name` | the stage's name | data: the milestone's id |
| `fighters` | the fighters' level that ends the stage (`aim.levels-first`) | data: the milestone's condition, a state (P4) |
| `crafts` | the gear crafts' targets (`gear.craft-to-stage`, task 027) | principle P1: derived |
| `gathering` | the gathering targets, alchemy as a lane (`fleet.alchemy`) | principle P1: derived. Whether alchemy is a lane is the shape's call |
| `pieces` | the fighters' wearables (`gear.stage-pieces`, task 036) | principle P1: derived from the wall's set. The book may exclude a piece (`gear.board-mass`) |
| `achievements` | the only objectives (`aim.stage-list-only`, task 027) | principle P1: every achievement is a goal. The book's `exclude` keeps the rest |
| `party.third` | the worker who joins the party, or the farm's thirds (`party.third`, `party.farm-thirds`) | data: the shape |
| `party.raidThird` | the raid's third | data |
| `party.raids` | the raids attended (`party.raid-attended`) | data |
| `party.runes` | the party's runes (`party.aura`) | data: Alex's gold |
| `party.raidPieces` | the snakeskin armour for the raid (`food.raid-kit`) | dropped: season 9's content. The party solver picks pieces |
| `buy` | a piece bought though it could be made (`gear.board-mass`) | data: a money rule with its `when` |
| `worthFloor` | the hours a purchase saves per 1,000 gold (`gold.worth-floor`) | data: a money rule |
| `gateOrder` | the order the crafts pass their gates in (`gear.gates-one-at-a-time`) | principle P1: the score sets the order (080's default) |
| `bids` | the codes for buy orders (`gold.exchange-shortfall`) | data: a money rule |
| `offers` | the codes sold on the exchange (`gold.exchange-shortfall`) | data: a money rule |
| `train` | the only recipes a craft trains on (`gear.train-past-40`) | principle P1: the picker and the sourcing (S10-05) |
| `alone` | party potions a fight alone may drink (task 103) | data |
| `lone` | the cook's lone hours a day (`fleet.cook-lone`) | principle P2 and P6 |
| `short` | the workers' `short` window (`work.short-window`) | dropped: P1 |
| `merchant` | a merchant's purchase for a listed achievement (`gold.obsidian`) | data: a money rule |

**The count: 9 by principle, 21 by data, 3 dropped.**

**Before and after.** Before: 31 rules in four orders, plus 33 fields written by hand each season. After: 7 principles in
code and 26 data entries in the book (5 from `ORDER`, 21 from the fields). Each data entry carries its condition, its reason
and its owner. Five are dropped. No craft target, piece list, training list or gate order is written by hand any more.

## 3. The principles of the new core
Each principle comes with the finding that asks for it and the way the code would show it.

| # | principle | the finding that asks for it | in the code |
|---|---|---|---|
| P1 | **Goals, not orders.** The achievements and levels form a tree. A goal that cannot move names what blocks it, and the blocker becomes a goal. | S10-05 B.3: from day 12 the fighters' roads "end at 36". `trainScore` then gives no training a score, so the crafts stop at 26/31/24, and First and Fifth spend 229 h each on filler. In season 9, the hand-written craft targets and `train` lists in `stage.json` did this scoring (README). | `s10/goals.ts`. Roots are the open achievements (`targetsOf(world, true)`) and the book's level milestones. A level with no XP source is a wall, `gear.ts wallsOf` / `wallRoad`, giving the set's pieces; a piece's craft level is a training, `train.ts trainPick`; its materials are `supply.ts billOf` leaves. A blocker takes its root's score, so the same number holds along the chain, as `supply.ts` already does (task 009). The director writes the current milestone into `World.stages` as a season 9 `Stage` (crafts, gathering, pieces, train), so every reader of `stageOf` (16 lines of `party.ts`, 8 of `market.ts`, 7 of `gear.ts`, …) follows it unchanged. |
| P2 | **Roles are capabilities, not monopolies.** | S10-05: an even fleet stops at 30. Rule `train` takes only batches already in the bank, and nobody sources a fighter's craft. S10-02: 12 of the 16 accounts with a 3rd character at 50 by day 45 are even fleets. `fleet.no-worker-combat` cost 191–195 h (`own/cost.md`), the costliest that turned. | A leaf is a candidate for any character that `reach.ts admitted`, `gates.ts met` and its levels allow. The book's shape adds a preference weight to the score, never a ban. What stays is one owner for each gathering lane, as shape data (`fleet.lane-owner`: a move pays its levels again). |
| P3 | **The opening from an empty account:** tools, the first expansions, the first sets, the 50 slots, no gold. | `own/never.md`: levels 1–20, an empty bank and an empty exchange were never played. README: the 1st character reached 25 on day 21, against the board's median of 12. S10-05 B.4: the 50 slots are full between days 3 and 7, 58k gold sits unspent on day 7, and the tools are made ×4. | Tools, bags and expansions are goals worth the hours they save (`gear.ts` work (c); `bank.ts expansionDue` as a goal). A lane holder's tool stays out of the fighters' pools (`reach.ts poolOf`, the ×4). The checks start from a day-0 World (`day0.mts`, the harness from empty). |
| P4 | **Every rule is data**, with its condition (a state, not a date), its reason and its owner. | S10-01: 571 h were lost to rules that turned. A `season` rule stood for a median of 15 days, and 347 of the 369 h that moved nothing asked came after the cap. README 12-17: a rule is tied to a state, not a date. | The book's `rules[]`: `{ id, when, until, does, why, owner }`. `when` and `until` come from a closed set of state predicates (part 4), and `does` from a closed set of effects. A rule whose condition fails does nothing, and the step's record says so. `check-s10-book` validates the codes against the catalog. |
| P5 | **Every hour names what it serves.** A step that serves no goal is the exception, and it is counted. | S10-01 B: 369 h moved nothing asked (`src:tasks_coin` 127.6 h; fallbacks in lanes already at 50). S10-03's digest line flags 3 h or more (⚑). | `Reason.serves`: the root goal of the step's leaf, or `none` with its cause (filler, fallback). The road counts the `none` hours per hero and per day, and `check-s10-day0` sets a bar on them (S10-08: the road's steps carry `serves` and `day0.mts` counts them; the bar is 2 h a hero a day). |
| P6 | **The cap.** A reached goal ends its rules. | S10-01: the two costliest turned rules ran after the cap: workers not levelled in combat (193 h) and the capped fighters' monsters task (96 h). | A rule's `until` is a reached goal (a lane at 50, a fighter at the cap). The tree drops a reached goal and every rule scoped to it. A character at the cap keeps its capabilities for the goals that are left. |
| P7 | **Observable:** a step's why, what it beat, what a rule cut, what a purchase waited for. | S10-01 C: 7 of the 20 rows with a cost were not measurable for want of a record. S10-03 added `beat`, `cut`, `held`, `tick` and `spin`. | The core returns `Ranking`'s `beat`, `cut` and `cutTop` as season 9's does, plus `serves`, `rules` (the book rules that acted or cut, by id) and `waits`. The road emits them too, so `day0.mts` and the regression read the same fields as the journal. |

**What of today's scoring stays:** today's rule (points × fit ÷ hours against the deadline, `core.md`; +10% for the last
target, ties to the key); the bundles (`bundle.ts`); the gates (`gates.ts met`, a win gate by `reach.ts winLevel`); unit
costs, measured or estimated (`cost.ts`); `NEED_RATIO` 0.85; the 90-minute chunk; the market's rules 1–4; the fight's
floor, `minWin` 0.75 on one set for planner and executor (`exec.ts fightSetFor`, `setMinWin`); no XP, no fight (`noXp`).
What changes is where a score comes from: P1 hands a blocker its root's score, where season 9 did so only through a
fighter's gated road. Alone the scoring does not level the fighters (the probe, part 7): the milestones' levels are goals.

## 4. The season book
### Its format: `book.json` at the repo's root, owned by the season line
S10-12 derives its data from the board (`docs/season10/book.json`, played by part 13): the milestones, the shape's roles, each one's levels, set, XP sources and achievements. By hand stay `rules` (the money policy), `exclude` (what is dropped), the bosses and raids attended, the names behind the roles, the season's dates.

```jsonc
{ "season": 10, "deadline": "2027-06-…",
  "shape": { "First": "fighter", "Fifth": "fighter", "Second": { "craft": ["weaponcrafting"], "gather": ["woodcutting"] }, … },
  "milestones": [                        // in order; the first whose `done` is false is current
    { "id": "30", "done": { "level": { "who": "fighters", "lane": "combat", "min": 30 } } },
    { "id": "cap", "done": { "level": { "who": "fighters", "lane": "combat", "min": 50 } },
      "shape": { "Fourth": { "third": true } }, "party": { "raids": ["…"], "bosses": ["…"] } } ],
  "rules": [ { "id": "farm.goblin", "when": { "done": "…first kill…" }, "until": { "level": { "who": "thirds", "lane": "combat", "min": 50 } },
               "does": { "farm": { "boss": "goblin_priestess" } }, "why": "task 107, 12-13", "owner": "Alex" } ],
  "exclude": ["…"], "first": [] }
```
- **Conditions** form a closed set of predicates on the World: `level` (by name, role or `all`, a lane, `min`/`max`), `done`
  (an achievement), `banked` and `held` (a code and a count), `slotsFree`, `gold`, `live` (an event or raid window, which is
  World state). Dates are not allowed (P4).
- **Effects** form a closed set: `farm`, `cook`, `buy`, `bid`, `offer`, `merchant`, `sell`, `noBuy` (a kind of item),
  `weight` (a goal ×), `forbid` (a kind of work for a role, with the `why` that justifies it).
- **The order of milestones** is the list. A milestone's `done` is a state, so a road moves through them as its levels move,
  as `stageOf` does today.
- **The fleet's shape for each milestone** is the book's `shape`, with each milestone's changes on top. It feeds
  `config.roles` (`roles.ts` reads it unchanged) and the party's thirds.
- **Lists that stay data elsewhere.** Alex's numbers stay in `stage.json`'s `priorities` (`minWin`, `market`, `goldDay`,
  `expansionCap`, `raidGold`, `on`), and so do the account's lists `drop` and `sell`. Both cores' runtime reads them there
  (part 5). `potions` and `alone` move into the book because they are season content.

### Season 9's stages 1–5 written in it
| stage | `fighters` → milestone `done` | derived, no longer written | still written in the book |
|---|---|---|---|
| 1 | fighters at 35 | crafts 30/30/30; gathering 30/38/37/40; 9 pieces; 12 achievements | nothing |
| 2 | 40 | crafts 31/31/30; 13 pieces; 14 achievements | nothing |
| 3 | 45 | 35/36/35; 19 pieces | nothing |
| 4 | 50 | 40/41/39; 19 pieces; 17 achievements | `party`: Fourth as the third, the enchanted fairy, two aura runes |
| 5 | every lane at 50 | 50/50/50; `gateOrder`; `train` lists; 31 pieces; `lone` Third 8; `short` 12 | the farm's thirds; `alone` (2 monsters); the obsidian merchant; `buy` (2); `bids`; `offers`; `exclude` |

The derived numbers must reproduce the hand's where the hand was right. Phase 5 checks the director's milestone on season 9's
Worlds against the `stage.json` of the same day.

### How a new season's content enters
- **Day 0:** `fetch-data.mjs` writes the new catalog, diffed against season 9's (`docs/season10/s9/catalog/`, S10-04); the
  atlas is re-run (`npm run atlas`, about 6 min).
- **Derived, no hand:** every new achievement is a goal; new monsters, resources and items move the XP sources, walls, sets,
  trainings and tools, and so every craft and gathering target, piece list, training recipe and gate order.
- **By hand** (the season line, on the diff): the shape, the bosses and raids attended, the money rules, the exclusions (an
  achievement not worth its hours, on Alex's word), the event merchants' purchases. `check-s10-book` names a code the
  catalog lacks, as `parseStages` does.

## 5. The interfaces and the switch
- **The core's type** is `rank`'s: `type Core = (name: string, world: World) => Ranking`, moved into `types.ts` with
  `Ranking`; its `.step` is the World → Step `forward` and the page need. The runtime also reads `market`, `bids`, `sales`,
  `asked`, `beat`, `cut`, `cutTop` and the four candidate lists (the flapping ceiling, `state/planner.ts start`).
- **`forward` and `road` take it:** `forward(world, until, onDecide?, onEnd?, seed?, keep = true, core = rank)`,
  `road(live, running, until, emit, n = 3, core = rank)`; the outlook's child (`src/server/outlook-run.ts`) gets `engine` in
  its stdin document, `day0.mts` a `--core`.
- **The switch:** `stage.json`'s `"engine": "s9" | "s10"`, default `s9` (an unknown value named on the Stage card), read by
  `state/stage.ts` with the book; `state/planner.ts start` calls `CORES[engine]` where it calls `rank`. It acts at the next
  decision; a step in flight runs as issued.
- **What of `state/planner.ts` is core and what is runtime:**

| part | today | under s10 |
|---|---|---|
| the decision, the day's ceiling | `start` → `rank`, `refused` | the core `engine` names |
| interrupts, blocks, brake, ceiling, stalls, samples, records | `interrupt`, `observe`, `blockStep`, `meterTicks` | runtime, both |
| offerings, claims, achievements reads | `catchUpOfferings`, `claimRewards`, `readAchievements` | runtime; the book turns the offerings on or off |
| purchases outside a step | `bankCheck` (`expansionDue`), `runeCheck` (`runePays`), `partyRuneCheck`, `pearlCheck`, `salmonCheck` | runtime on the shared verdicts; under s10 their limits are the book's money rules (phase 4); the salmon (season 9's) off |
| the merchants, an event's members | `eventorders.ts` (`merchantOrder`, `eventPlans`) | runtime; the core gives the event's leaves |
| the raid's pull | `raidPull` → `party.ts raidChoice` | runtime timing, shared choice, the book's raids |
| the World | `worldOf` | runtime, plus `book`; the director's milestone is computed in the core |

- **Where the code lives:** `src/plan/s10/` (`book.ts`, `goals.ts`, `director.ts`, `order.ts`, `index.ts` exporting `rank10`; S10-08,
  phase 1: no `director.ts` yet — the milestone is `book.ts milestoneOf`, nothing is written into `World.stages`; the book is a typed
  constant there).
  It is pure, imports `src/plan/planner/*` and `src/catalog`, and nothing of `src/state/`, which is CLAUDE.md's rule for
  `src/plan/`. Its checks are `scripts/check-s10-*.mts`, found by `npm run check` by their names. Its reference is
  `docs/arch/s10.md`, once there is code.

## 6. The tests
- **`day0.mts` playing both cores** (`--core s9|s10`, shapes `defaults` and `even`, 28 days, S10-05's day-0 World). The bar: to
  combat 30, no later than s9's lines (the 1st at 30 by day 8.5 in `defaults`, 15.5 in `even`); past it, the board's fastest
  quarter (`board/pace.json`: the 1st at 40 by day 21, 50 by 36; 25 points by day 13, 50 by 24); no B.3 stall classed
  `engine`.
- **The harness's fake game from an empty account**, 7 then 14 days (README, January): the runtime, the queue, the 50 slots
  and an exchange, which the forward model lacks (`outlook.md`; S10-05 B.4). The bar: no `no step` or `spin`, no hour lost
  to a full bank (`noslot`), gold spent only as the book allows.
- **Season 9's Worlds as an end-game regression:** each of the 28 snapshots in `logs/world/` (11-21 → 12-18) played 3 days
  by `road` with each core. On each, s10 is no worse than s9 by: M1, points at the end ≥ s9's − 1; M2, the XP of the levels
  reached (the atlas's `xpNeeded`, over five heroes and nine lanes) ≥ 95% of s9's; M3, hours serving no goal (P5; for s9,
  S10-03's classifier in `scripts/journal-read.mts` on the road's steps) ≤ s9's. A World that fails is explained before the
  go. The 42 `scripts/fixtures/world-*.json` run `check-planner`'s 21 invariants with `core = rank10`.
- **The beta server's week**, with the membership (Q2): 3 days of s10 on season 10's content; no engine defect record, and a
  milestone covering the new content's goals.
- **Today's checks as they are** (grep, 12-18): for both cores, the 18 of 88 `check-*.mts` that call neither `rank`/`decide`
  nor `road`/`forward` (solver, stats, effects, atlas, docs, the events' and party's mechanisms), `check-road`'s exactness and
  `check-planner`'s invariants given a core, and the 34 of 165 scenarios that never name the planner (runner, sync,
  journal). The other 67 checks call `rank` or `decide`, many pinning a rule or a why (`check-onepage`, `check-cap`,
  `check-gate-order`, `check-third`, …): season 9's alone.

## 7. The build order
S10-12: phases 2–4 are re-ordered by part 13's build order (the milestone scheduler), where they differ.

| phase | what it builds | its proof | tasks | shared code |
|---|---|---|---|---|
| 0 | The seams: `Core` in `types.ts`; `forward`/`road` take a core; the step builders exported from `decide.ts`; `engine` read and dispatched; `day0.mts --core`; `scripts/season/s9-decisions.mts` | 215 of 215 `rank(name, world).step` identical on the 42 fixtures (S10-03's method); `npm run check` green; `check-onepage` unchanged | 2 | yes, proven identical |
| 1 | The smallest core: the milestone's levels as goals (the probe: scoring alone stalls at 19), the achievements, candidates by capability, today's scoring, `serves` | `day0.mts --core s10`, `defaults` and `even`: day 0 to combat 30 with no stage, no later than s9's lines (8.5 / 15.5) | 3 | no |
| 2 | The walls: blockers propagated through sets, craft levels, trainings and materials (P1); the director's derived `Stage` | `day0.mts`: both shapes past 36 and 30; the 1st at 40 by day 21; no B.3 stall classed engine | 3 | the `train.ts` and `consumables.ts` seams, proven identical |
| 3 | The opening: tools, bags, expansions as goals; the gold of the first days; the harness from an empty account | the fake game, 7 days then 14, by part 6's bar | 3 | the harness (`scripts/harness/`) |
| 4 | Rules as data: `book.json`, its parser and conditions, `check-s10-book`; the ledger's rules seeded (`own/rules.json`); the money rules read by the runtime's purchases; `Reason.rules`, `waits` | season 9's stages 1–5 written as a book, and the director's milestone matching the hand on the day's Worlds | 3 | the `events.ts` and `party.ts` seams, proven identical |
| 5 | The end game: parties, raids and events through goals; the regression | M1–M3 on the 28 Worlds; the 21 invariants on the 42 fixtures | 2 | no |
| 6 | Day 1: the switch to s10 and season 9's order deleted (Alex, 12-18: no fallback kept) | the bar below, on the beta's week if there is one | 1 | yes: the s9 order, its pinned checks and `stage.json`'s stages removed |

**The calendar**, against a season 9 end around 2027-02-24 (not published; an announcement comes about 7 weeks ahead):

| phase | dates |
|---|---|
| 0 | 12-19 → 12-23 |
| 1 | 12-24 → 01-06 |
| 2 | 01-07 → 01-17 |
| 3 | 01-18 → 01-28; README's January run of the scripts beside it |
| 4 | 01-29 → 02-07 |
| 5 | 02-08 → 02-15 |
| 6 | 02-16 → day 1 |

About 17 tasks, one every 3–4 days; an earlier end shortens phase 5, not 6.

**Day 1 (Alex, 12-18: "if something does not fly, we refactor at once, as we do now; a day or two lost is not
critical — this is for fun"):**
- No fallback is kept. Season 9's core plays season 9 to its end; at season 10's day 1 the s10 core is the only one, and
  season 9's order (`decide.ts`'s role tiers and `ORDER`), the checks that pin its rules and whys, and `stage.json`'s
  stages are deleted in the same task. The shared mechanism stays (part 1).
- Part 6's bar is the target before day 1, not a gate: what misses it is fixed in the season's first days, in play.

**Phase 1 can run as written.** This is the probe, `D:\Temp\s10-06\core-hook.mjs`. It is a loader hook that hands
`forward.ts` a `decide` chosen by an environment variable, with no file under `src/` changed. It is the same seam
`day0.mts` uses for `forward`.
- (a) A pass-through core under `day0.mts --shape defaults --days 3` gave 513 of 513 steps identical to the plain run, the
  same last World, and the same road lines apart from the measured seconds (35.7 s against 35.5 s). All 513 decisions went
  through the hook.
- (b) Today's scoring alone (the real `decide` on a World with no roles: `ORDER.none`), 28 days, 2,871 steps in 409 s: combat
  19/19/19/18/17 on day 7, all five at 19 from day 10 to 21, 28 by day 28 (the 1st's 25 on day 25.4, no 30), 43 points against s9 `defaults`'
  44 (S10-05). Days 8–21 held no combat level step: gathering levels 735 h, objectives 501 h, supply 270 h. Points an hour alone
  does not level the fighters, so phase 1 carries the milestone's level as a goal (the ledger's `aim.levels-first`, 11-24).

So a core can be measured in `day0.mts` before phase 0 lands, and phase 1's bar comes from that script's output alone.

## 8. Living beside the planning chat
- **The season line owns** `src/plan/s10/**`, `scripts/check-s10-*.mts`, `scripts/season/**`, `docs/season10/**`, `book.json`,
  `docs/arch/s10.md` and the `S10-*` reports. The planning chat keeps `stage.json`, its `engine` line written on Alex's word.
  Shared code (`src/plan/planner/**`, `src/state/**`, `src/server/**`, `scripts/harness/**`) is changed by the season line
  only in turn with the numbered tasks.
- **A shared module's change:** `scripts/season/s9-decisions.mts` (phase 0) prints `rank(name, world).step`'s key, rule, units
  and why for every character of the 42 fixtures (215 rows), before and after, in a scratch worktree with its own
  `node_modules` (S10-03's method): identical, and `npm run check` green (`check-onepage` holds the whys). It is no check
  of the plain run: the planning chat changes season 9's decisions on purpose.
- **What the planning chat must not break:** the exports `src/plan/s10/` imports (a signature: `npm run typecheck`) and their
  behaviour: the `check-s10-*` checks assert bars, not recorded outputs (one World one road, the 21 invariants, a 3-day
  `day0.mts` past combat 10), so a shared change fails one only when it breaks the new core, by name. The planning chat does
  not edit `src/plan/s10/`.
- **`npm run check`'s time:** 251 checks in 880 s, four at a time (S10-03). The new checks add about 75 s of CPU, 20–40 s of
  wall: `check-s10-core` and `check-s10-book` (seconds), `check-s10-day0` (two shapes × 3 days, about 36 s each: the
  probe; S10-08 built it on `defaults` alone, about 40 s). The 28-World regression and the 28-day runs are named runs only (`npm run check -- s10-regress`).

## 9. The alternative, honestly
|  | rewrite `ORDER` in place | a new core beside it (recommended) |
|---|---|---|
| costs | 31 rules reworked inside `decide.ts` (157 KB) and `train.ts`. 67 of 88 checks call `rank` or `decide`, and many pin a why, so they are re-recorded at each change | the seams (phase 0, 2 tasks); a second order to maintain until season 9's is removed |
| risks | each change moves season 9's live fleet, which is still played to the season's end, and collides with the planning chat's tasks in the same file; a regression is found in live play | shared mechanisms drift under the planning chat's changes (typecheck and the `check-s10` bars catch it); two orders to read |
| keeps | one core, and every check's coverage | season 9 untouched, and a fallback one line away; a proof by comparison, with both cores on the same Worlds and the same `day0.mts` |

**A cheaper variant**, "season 9 plus a derived stage" (the director writes stages, season 9's `rank` plays them), would
likely clear the wall at 36 as the hand did, but not the even fleet's (`ORDER`'s rule `train`), nor P4–P7. It is kept as
the fallback's source of stages, not as the plan.

**Recommended: the new core beside it.** Season 9's play does not change (Alex, 12-18); day 1 has a fallback; each phase is
measured against season 9's own lines; and it keeps `work.no-rewrite`: it replaces the order (`rank`'s second half and two
policy functions of `train.ts`) and reuses the 0.97 MB of mechanism around them.

## 10. Open questions for Alex
1. **The fleet's shape from day 1** (12-18: decided after phase 2): (a) even, five fighters with the crafts as capabilities; (b) season 9's, 2 fighters and
   3 workers; (c) the outside research's, 3 and 2. Book data: no code waits for it. Recommended: decide after phase 2 plays
   (a) and (b) in `day0.mts` (mid-January); I lean to (a): 12 of the 16 fastest accounts are even (S10-02), and P2 makes it
   playable.
2. **A month's membership for the beta server's week** (12-18: Alex decides in February): yes or no. Recommended: yes, the only run on season 10's content
   before day 1; phase 6's bar runs there.
3. **How much gold the opening may spend** (12-18: (b), 10,000 a day to rehearse): (a) expansions only until day 7; (b) expansions first, then the next tier's
   pieces and a training's drops on the exchange inside a day's ceiling; (c) no ceiling. Recommended: (b), the ceiling Alex
   names, 10,000 a day to rehearse in phase 3 (58k lay unspent on the road's day 7, S10-05).
4. **What may be thrown away:** answered 12-18 — nothing is kept as a fallback: season 9's order, its pinned checks and
   `stage.json`'s stages are deleted at season 10's day 1 (phase 6).
5. **A live rehearsal** (12-18: yes, after phase 5): `engine: s10` on the account at season 9's cap for a day in February, one character first, the
   fallback one line away. Recommended: yes, after phase 5.

## 11. The review (12-18)
Accepted by Alex with part 10 answered as marked there. Three points the phases' tasks take up before code:
- **P1's propagation, specified first (phase 2's first part).** Cycles: a fighter waits on a set, the set on a drop, the
  drop on that fighter's level — how a cycle is cut and what the cut names. Aggregation: a blocker that serves several
  roots (one training under three fighters' walls) — the sum, the max, or the max plus a share, and why. Depth: how far a
  chain is unrolled in one decision, and what is cached across decisions.
- **A speed bar (phases 1 and 2).** Phase 0 measures today's: the milliseconds a decision takes on the 42 fixtures and the
  seconds of `day0.mts`' 28-day `defaults` run (S10-05: 375 s). The s10 core keeps a decision within 3× of s9's median, and
  the 28-day run within 15 minutes; a phase that breaks it says why and what it buys.
- **The main knob: a milestone's level goal against the achievements** (the book's `weight`). Season 9 lost its first
  weeks on this balance (`aim.points-an-hour` → `aim.levels-first`, 11-27). Phase 1 tunes it on `day0.mts` against the
  board's pace and writes the value and the curve it gave.

## 12. P1's propagation (S10-09)
Specified before phase 2's code. A is `board/walls.md`'s tables (the board's fighters through combat 25–44), B its answer:
the board passed 30 and 36 mostly alone in the level-30 tier made at crafts of about 30 (85–89% of fighters at 30–39); a party
at a boss was 0–1% of them and 0–3% of the XP, though four to eleven times the median rate alone where used.
- **The chain.** A level goal whose fighter has no XP source on its set (`bundleOf`'s wall at its level) → the set past the
  wall, `gear.ts wallRoad` (the least G + H1) → each piece's craft level, `lvl:<holder>:<craft>:<piece's level>` → its
  training, `train.ts trainPick` → the materials, `supply.ts billOf` leaves. `wallsOf` is empty without a stage's `pieces`
  (B: at 36 the engine asks no piece), so the director gives it the pool: every wearable of level ≤ the milestone − 5, its
  drops included (`candidatesOf` keeps only crafted or offered pieces; A: 22–23% of the weapons worn at 30–39 were drops, the
  death knight sword first). A piece above the holder's craft may be bought (A: 9–15% of fighters); the forward model has no
  market, so the road's default is the craft. **The party's branch**, specified now and coded in phase 5 (B): where the
  fighter and one or two others win at a boss at the floor of their mean (`party.ts partyPlan`), the party is a second XP
  source of the same root, its rate `fightXp` at that floor with each member's wisdom (proven on two parties, S10-09).
- **The score along the chain:** the root's, as `supply.ts` hands a parent's score to its leaves: the root's points (× W)
  over the chain's hours, G (the set: trainings, materials, crafts) + H1 (the road to the milestone with it). The craft level
  is not a root of its own: S10-08's craft lane goal, W over 68–83 h alone, lost to the workers' achievements; through the
  chain it carries the fighter's W, its hours counted once in G.
- **Aggregation: pooled.** A blocker serving roots r1…rn scores Σ points ÷ (its own hours once + each root's own hours). The
  sum counts the shared hours n times too few; the max ignores that one training lifts every fighter behind it. A: one craft
  tier serves the fleet (weapon- and gearcrafting 30 / 30 when the first fighter entered 30, 30 / 31 at 35, 31 / 33 at 40); S10-08: `even`'s
  five fighters waited on one gearcrafting holder.
- **Cycles.** A node already on the path (a fighter's level, a piece, a monster's kill at a level) is not unrolled again. The
  cut leaf keeps only the sources outside the cycle (another character admitted, a drop the fighter already kills); with none,
  the piece leaves the set, `wallRoad` takes the next set without it, and the decision records `wait:cycle:<piece>:<monster>`
  in `Ranking.waits` (P7): what was cut and the level it waits for.
- **Depth and caching.** One decision unrolls four steps (set, craft level, training, materials); a deeper need (a material
  behind another wall) is a wait, as a cycle. Cached per World, as `wallMemo` and `needMemo` are: one unroll serves the five
  decisions of a World. Across Worlds only what the catalog alone fixes (a tier's candidate recipes and craft levels): no
  memo serves an unequal key (`planner.md`). § 11's speed bars stand (S10-08: 45.8 ms a decision, 243 s for 28 days).
- **A holder that fights** (`even`): a leaf of a chain whose root is any fighter's takes the role's weight 1, never 0.5.
  S10-08: `even`'s First held gearcrafting at 12–13 to day 28 under the 0.5; A: the even fleets passed 30–34 and 35–39 as
  fast as the others (6.4 / 3.4 and 7.6 / 4.7 days against 5.6 / 4.7 and 8.8 / 5.0).
- **A walled hero's hours:** its own leaves of the chain first (its craft's training, the chain's materials it gathers, the
  wall's drops it kills: `noXp`'s exception), then another root's leaves it may do (P2); never a fallback in a lane another
  owns. Hours with none of these count `none:wall` (S10-08: 10–11 h of `none` a walled hero a day, mining another's lane).
- **The road's food sized to the road's end:** `consumableNeeds`' horizon is the current milestone with the chain's set, not
  combat 50 (S10-05 B.3 #7: 12,571 cooked gudgeon; S10-08: Cooked Bass ×11,306 in `defaults`, days 10–18).
- **`W` again, a plateau:** W ∈ {3, 4, 5, 6, 8}, both shapes, two runs a W (S10-08: one run did not tell 4 from 8, and one W
  apart moved a milestone by days); the pick is the middle of the Ws that pass the bar below.
- **Phase 2's bar, restated with B:**
  - `defaults`: the 1st at 30 by day 8.5 (phase 1's debt: 9.7 at W 4);
  - both shapes past 30 and 36; the crafts at the 1st's 30 within 5 of the board's (30 / 30 / 25, A: 12 accounts);
  - the 1st at 40 by day 21, the design's day, kept without phase 5's party: the board's mass did it alone (B), and Eloimaya
    reached 40 by day 21 (`pace.json`) with no lich, priestess or Rosenblood killed in the season;
  - no stall classed `engine`.
- **The price of a wall (S10-11).** A root at its wall loses its goal's pace: each hour its chain is not done costs an hour of
  its level goal, 1 ÷ H points (× W), H the goal's hours from the wall at the better of its rate before the wall (the XP an
  hour of the level under it) and its rate with the chain's set. Its price is the hours it waits, the chain's G, at that rate:
  P = G ÷ H points, over the chain's hours G: every node of the chain scores 1 ÷ H (× W), what its goal paid before the wall.
  W ÷ (G + H1) charged the chain the root's own road, hours the fighter spends anyway; the chain's hours are the fleet's.
- **A root not yet at its wall** (its road t hours from it): P × G ÷ (G + t), its hours given back t hours later, as a goal is
  priced over the hours to it. A chain with no root at its wall is priced so, never as a waiting root's.
- **Pooled:** a node scores the more of Σ P ÷ (its own hours once + Σ each root's G less its own) and each root's own rate
  G ÷ (G + t) ÷ H: roots waiting on one chain add, and a root far off never lowers a waiting one's.
- **The wall seen ahead:** while the fleet's 1st fighter stands within L levels of the milestone after the current one (M+),
  each fighter with no wall before M is a root to M+: its chain on the pool ≤ M+ − 5, t its road to that wall. L = 10: the
  board's crafts stood on a band's floor when its first fighter entered it (30 / 30 / 25 at 30), so they climbed in the band
  before; the look-ahead opens when the 1st enters it.
- **Tasks as a source:** the Tasks Trader stands behind `tasks_farmer` (100 tasks). A piece whose bill buys from it is solved on
  the World with that gate met, its G with the gate's tasks and the coins; that set is taken where its G + the gate + H1 beats
  the set without. The gate is a node of the chain (its task steps at the chain's score), the coins a leaf (the held monsters
  task's kills, `tasks.ts`), the trade a buy step.
- **Where the code differs (S10-10, `docs/arch/s10.md`):**
  - `wallRoad` takes the milestone as its end besides the pool, and solves the first wall alone: H1 is the road to the milestone,
    past the set's end at the pace before it (the next wall is the next World's chain).
  - A piece the fleet cannot make alone (its G ∞: a trade behind a gate, an event's or a boss's drop, a monster nobody wins)
    leaves the pool before the set is solved, and every such cut is named — not cut from the chosen set one round at a time:
    at 36 the cuts are many (the Tasks Trader's crystals and cure, which the core leaves out) and four rounds found no set.
  - A training's kills are priced at whoever hunts them (`train.ts`' `any`), not at the workers alone (`TRAIN_HUNT`): with
    no worker, `even`'s gearcrafting had no recipe with a price at 18 (S10-05's `even` stall, not foreseen here).
  - The role's weight is 1 for every candidate whose root is a fighter's combat goal, a chain's or not.
  - A walled hero's second tier is any fighter's road (a combat goal), not only a chain's leaves.
  - The food's horizon is the milestone; the road to it is priced on the pool as it is, not with the chain's set.
  - Not built: the director's derived `Stage` (part 7, phase 2); the pool is the director's only part.
  - The wall's solve keys on the pool, not on the bank (the character stripped of its gear, its pieces among the candidates),
    and its monsters go in the order of the road their full set walks, the drop pass only while that bound beats the best
    (a shortcut: a set of more wisdom that kills slower is not bounded so) — the speed bar's.
- **Where the code differs (S10-11, `docs/arch/s10.md`):**
  - What the fleet cannot make is judged once a World and pool, on its first fighter that is on, not once a root (the speed
    bar's; a piece's G ∞ is the fleet's, not a fighter's).
  - A piece both gear by need and a wall's set ask is the better-scored parent's: a look-ahead's discounted price took the
    pieces of the road to 30 from it (one 10-day `defaults` run: 30 on 9.8, with the better parent 9.4).
  - The gate's hours are `achHours` of its tasks at a task's measured hours (`TASK_SEC`), and the coins of the trade are in G
    besides: the coins the gate's tasks pay are not credited (a shortcut, a few hours a crystal).
  - A fighter with an XP pick takes no task step and no task's kill of no XP (`noXp`): a task is its monster's, not its pick.
  - A node a fighter's own root asks serves that root in its decision (else the root of least G + t).
  - Pooled as part 12 says, a node most of whose chain it is scores up to n × a root's rate and a small node of the same shared
    chain about one: `tasks_farmer`'s 195 h outscored the trainings of the chain it gated (not corrected; the report).

## 13. The milestone scheduler (S10-12)
Plan A (Alex, 12-22): the road is read from the data, not derived from prices. The data is the derived book, `book.json` and
`book.md` beside this file (`scripts/season/book.mjs`; B below): the fastest quarter of the board, 6 even fleets and 10 of
fighters and workers. What it can and cannot say decides the choices:
- **B1.** The fastest passed 30, 35 and 40 on days 11, 14–15 and 19–21, before the watch. Their crafts there are bounds:
  medians of 31 / 35 / 31 (fighters and workers) and 36 / 39.5 / 37 (even) on days 23–25, the 1st at 40–49 by then: at most
  this earlier.
- **B2.** `walls.md`'s 30 / 30 / 25 "at the first fighter's 30" are not the fastest fleets', nor mostly a first fighter's: in
  10 of its 13 accounts another fighter stood past 30. Truly first: 24 / 26 / 22 (3 accounts, day 33: thin).
- **B3.** Season 9's own crafts were level with the book at our 30–40 (D of S10-12); it lost days 1–27, 3–5 days a band to
  30.

**The goals.**
- The milestone is the first whose goals are not all done; when they are, the next. A goal past its number counts nothing.
- A goal's number: the reference's read (`v`). Where it is null: a gear craft min(`seen`, `most`); a gathering skill,
  cooking and alchemy `least`, what the reference's dated achievements ask; a fighter's combat min(`seen`, `most`); a
  worker's none. `seen` is never a gathering goal: slower fleets had three times the days (43 / 47 / 40 at 30, on day 33;
  the reference had 41 / 43 / 46 on day 24, its 1st past 40), and as a gate it would hold the fighters.
- To 25 the book has the fighters' combat, the XP sources and the achievements alone: the crafts there are the sets' inputs.
- The mapping: the shape names the fighters; the k-th by combat takes the book's k-th role. The gear crafts go to one
  character under fighters and workers (8 of 10 accounts), one each under even (3 of 6: a tie, the hours spread). Which rank
  holds a lane is weak in the data (`share` 0.3–0.4, half the crafters fight): it is the day-0 deal only, then the holder is
  the highest in the skill (`fleet.lane-owner`: a move pays its levels again).

**The estimate**, in hours, one graph a World:
- A node is a goal or an input: a level (`cost.ts hoursToLevel`; a fighter's by `bundleOf`'s road on the band's set; a
  craft's by `trainPick`), a piece (`makeHours`), a material (`billOf`'s leaves × `unitSec`), a gate (`achHours`). A drop
  whose monster no fighter wins on its set asks that win as a node, its set or level: S10-11's stall at 39 was this step,
  cut at depth four. No depth limit; part 12's cycles stay (a node on the path is not unrolled, `wait:cycle` names it).
- A character does one thing at a time, so the longest chain alone is too short: one crafter's three crafts add up. The ETA
  is a list schedule: a node starts after its inputs and its doer's earlier nodes, the longest tail first (tail: the hours
  from its start to the milestone's end). The milestone's ETA is the last end; the critical path is the chain that ends
  there.
- The monster is the engine's pick on that set; the book's sources check it, they do not choose. A set enters only if it
  pays: the goal's hours without it against its chain's plus those with it (`wallRoad`'s comparison).

**The choice.**
- A character takes the ready node of the longest tail among those it may do (P2: capability, the holder for a lane), its
  own goal at a tie. That is its own critical goal first, then the inputs others' critical goals wait on. A node another
  could take goes to the one that ends it sooner. Role weight and `W` are not needed: S10-11's short lane goal outpriced a
  100-hour wall because each was worth `W`; here it has a short tail.
- **The slack** of a character: the least float (latest start less now) over its nodes not yet done, less a margin of one
  chunk (1.5 h, `CHUNK_SEC`: the estimate is not exact); no node, the ETA less now. A slack step is cut (`cutTo`) to the
  least of the chunk and the slack, so a re-plan always comes before its critical node must start. Under 15 minutes it is no
  slack.
- It is filled in this order: (1) the next milestone's goals and inputs, longest tail first (the look-ahead; `L` goes); (2)
  the achievements the book lists by this milestone and not done, by points an hour; (3) any achievement, by points an hour.
  S10-08's W 0.5 let achievements lead and the 1st stood at 20 on day 24: they lead nothing here.

**The sets.** The target is the band's `set`, slot by slot (`seen`'s where the reference's is thin: the band 30–35). A piece
out of the fleet's scope (an event's or a boss's drop, a gate past the milestone) gives way to the slot's second and third,
then to `wallRoad`'s pool (part 12, S10-10's chain). Under 25 no set was read: gear by need, as now. Tasks stay a source
(S10-11: the Trader's crystals).

**What goes:** `book.ts weight`, `role`, `ahead`; `walls.ts rateOf`, `pooled` and the discount; a craft lane goal's own
worth.
**What stays:** `goals.ts`' leaves, `decide.ts`' exported builders, `chainOf` and `poolOf` as the fallback, the tasks, the
food's horizon (the milestone), `serves` (now `<milestone>:<goal>`; slack `ahead:`, `ach:`) and `none:*`.

**The speed.** One graph and ETA a World and milestone, cached as `wallMemo` is; a book's set needs no solve, the fallback's
does. § 11's bars stand: the first decision 21.3 s, the rest 147 ms (S10-11: 133.6), the 28-day run 15 minutes.

**What the book cannot say, and the core decides:**

| what | why the book is silent | phase |
|---|---|---|
| the first hours: tools, bags, the sets to 25 | nothing was read before day 23 | 3 |
| the bank's expansions | the count alone (reference members: 5–11 by day 48), no day | 3 |
| the market, the gold's use | banks are private; 9–15% of fighters wore mostly bought pieces (S10-09), no price | 4 |
| events | the calendar is the season's | 5 |
| parties and raids | bosses gave 0–15% of the XP past 35; whom to bring is ours to solve | 5 |
| the cap's achievements | listed with days, not how | 5 |

**The bar for S10-13**, `day0.mts`, 28 days, both shapes:
1. No worse than season 9's line at each level to 36: the 1st at 25 / 30 / 35 / 36 by day 5.5 / 8.5 / 12.9 / 13.7
   (`defaults`), at 25 / 30 by 10.9 / 15.5 (`even`), its 3rd by 12.1 / 16.9. The book's 1st: 8.2 / 10.8 / 14.9 and 8.3 /
   10.7 / 14.2 — the model's `defaults` line outruns the board's fastest, so this bar is a model's, not a forecast.
2. Past 36 by day 28 (the book's 40: day 20.7 and 19.1).
3. The crafts at the 1st's entry at least the book's less 5: at 30 19 / 21 / 17 in both; at 35 24 / 21 / 17 (`defaults`), 25
   / 26 / 25 (`even`); at 40 25 / 26 / 23 and 26 / 28 / 25. It replaces part 12's 30 / 30 / 25 (B2), and at 30 it is thin.
4. Points on day 28 ≥ 44 (`defaults`), 36 (`even`); `none` ≤ 2 h a hero a day; the speed bars.

**The build order**, in place of part 7's phases 2–4 where they differ:
- S10-13: `World.book` (day0 gives it the file), the goals, the graph, the ETA and the choice; `W` out; slack (1)–(3).
- S10-14: the book's sets, a drop's monster as a node; the bar in both shapes. Not at season 9's line to 36 by then: the
  fallback of 12-22 (season 9's core, stages written from this book).
- Phase 3, as in part 7: the opening's tools, bags and expansions as inputs; the fake game from an empty account.
- Phase 4: the root's `book.json`, the derived book merged with the hand's part; conditions, `rules[]`, `check-s10-book`.
