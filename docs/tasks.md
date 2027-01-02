# Tasks

Claude Code's file: a row a task, added with the task's report (`check-docs`: a row for every report, a row ≤ 200
characters). The date is the commit's; "restart" says whether the change needed the service restarted.

| # | what it did | date | restart |
|---|---|---|---|
| 001 | Read-only code audit: `docs/audit/code-audit.md`, `docs/audit/domain-rules.md`; two runner defects confirmed (`buy` never buys, the helpers' ping-pong) | 2026-11-18 | no |
| 002 | Offline harness: a fake game behind `fetch`, a virtual clock, runner scenarios in `npm run check`; `src/` unchanged | 2026-11-18 | no |
| 003 | Runner fixes: `buy` buys, the gear swap's bank-tile sweep (the helpers' ping-pong) gone, a 486 held and retried | 2026-11-18 | yes |
| 004 | The achievement map, `docs/design/achievement-map.md`: what each achievement needs, its gates, the order by points an hour | 2026-11-18 | no |
| 005 | The planner's design, `docs/design/planner.md`: one pure `decide` a step, one `interrupt()`; the map checked against the leaderboard | 2026-11-18 | no |
| 006 | Movement knows layers (`src/plan/route.ts`), free transitions walked, 598 an answer; the `train` item's node | 2026-11-18 | yes |
| 007 | The planner's pure core, `src/plan/planner/*`, and `scripts/check-planner.mts` (first week, replay to the deadline); nothing imports it | 2026-11-18 | no |
| 008 | The planner's runtime, `src/state/planner.ts`: steps, blocks, stalls, `interrupt()`, the `claim` item; Fifth on the planner | 2026-11-18 | yes |
| 009 | The core's second round: gear by need, supply through the bank, alchemy, a level gate's price, roles, the forward model | 2026-11-19 | yes |
| 010 | The live round: a potion priced at what making it costs, the brake per target, offerings that catch up | 2026-11-19 | yes |
| 011 | The calibration round: what a fight drinks on the worn sets, filler before a road that does not fit, an objective is the fleet's work | 2026-11-19 | yes |
| 012 | The prices round: fight XP and kill seconds against the log, a step's fixed cost, stock is free, a gated craft in a chain | 2026-11-19 | yes |
| 013 | The fleet on events: who goes to a spawn, an event in the score, events in the forward model | 2026-11-20 | yes |
| 014 | Consumables by need: potions and food made through the bank and taken by the step that planned them; one price | 2026-11-20 | yes |
| 015 | The bank: a full bank answered, outdated gear recycled, an expansion under a cap; sap not sold from under recipes; branch `rework` | 2026-11-21 | yes |
| 016 | The journal: `logs/journal/`, the raw log in hourly files, `logs/status.json`, a daily World snapshot, `npm run journal` | 2026-11-21 | yes |
| 017 | Keys and tolls: conditional transitions with a fare budget, tasks coins on an objective's material, `spend` records, the market read | 2026-11-21 | yes |
| 018 | The clean-up: the planner the only writer; the hive, pins, training loops, helpers, queue editor, old Roadmap and their state deleted | 2026-11-21 | yes |
| 019 | The Roadmap as home; the outlook, a child process playing the live World 21 days; `npm run outlook` | 2026-11-21 | yes |
| 020 | The forward run exact, then fast: a solve keyed on what it reads, a new reference line; an off character is not played | 2026-11-22 | yes |
| 021 | The fight solve right, then fast: a fixpoint search; the wall at combat 23–26 was the model's stranding; `HORIZON_DAYS` 21 | 2026-11-22 | yes |
| 022 | The strategy experiment, read-only: the leaders' play, the policies played to the deadline by the forward model; none built | 2026-11-22 | no |
| 023 | Repairs: the model's stranding lifted, one verdict for a fight, an offering gives away no event, boss, coin-bought or rare material, a new atlas | 2026-11-23 | yes |
| 024 | The leaders' base, read-only: the top 25 accounts read once into `docs/strategy/024/`; the safe-win rule found too strict | 2026-11-23 | no |
| 025 | The fight round: a fight admitted at its rolled win rate (floor 0.75), a loss priced, the rune bought (≤ 50,000), the leaders read daily | 2026-11-23 | yes |
| 026 | The board watch: a script and a Windows scheduled task read the ladder and the first 50 accounts every two hours into `logs/board/` | 2026-11-24 | no |
| 026b | The board read whole, read-only: `docs/strategy/board/whole-1.md`, what the fast fleets do that ours can copy | 2026-11-26 | no |
| 027 | Roles: First and Fifth fighters, Second a worker to weaponcrafting 30, Third and Fourth workers; `decide` respects the role | 2026-11-24 | yes |
| 027b | Roles finished: a fighter with a gear craft forges by need, one with no admitted fight works by today's rule; the board's reader | 2026-11-24 | yes |
| 027c | Gathering tools: a tool is needed when it pays for itself over its lane's whole known work, one copy a lane holder | 2026-11-24 | yes |
| 027d | Tasks and coins: a fighter holds a monsters task, a long draw is cancelled, coins earned on purpose for a needed piece | 2026-11-24 | yes |
| 027e | Level first: the fighter's order (first, forging, a road's kill, the XP pick, today's rule at a wall); workers serve the fighters' road | 2026-11-25 | yes |
| 027f | Fourth's loop: the train item no longer banks and re-withdraws its own gear; a level step's stall counts over restarts | 2026-11-25 | yes |
| 027g | The fighter's seconds: a need's kill goes to a worker where one is admitted; a fight eats the bank's food; no fishing for food alone | 2026-11-25 | yes |
| 028 | One page: Roadmap, Fleet and Character in one page (hero cards, the plan in levels); every manual action and its code deleted | 2026-11-25 | yes |
| 029 | The fleet levels the crafts: a gear craft's next level is a parent of supply, the train step crafts from the bank; cooking to Fourth | 2026-11-26 | yes |
| 030 | Weapons before potions: `GEAR_FIRST`, gear work first in a worker's tier (1), consumables and tools after; the outlook killed at 90 min | 2026-11-26 | yes |
| 031 | No potions, a kitchen: `POTIONS` off, no potion is a need; `KITCHEN` built (Third cooks and fishes), committed off | 2026-11-26 | yes |
| 031b | The kitchen is on: `KITCHEN = true` | 2026-11-27 | yes |
| 032 | The market: a need's shortfall may be bought on the Grand Exchange at a fair ask, under per-purchase and daily gold caps | 2026-11-27 | yes |
| 032b | A boss is a source of its drops, the market the other: the slime shield a need, its king slimeballs bought | 2026-11-27 | yes |
| 032c | What the fleet cannot make is bought: a wearable on sale with no chain in reach is a candidate (the perfect bows) | 2026-11-27 | yes |
| 033 | A fighter fights for XP: `TRAIN_HUNT` off, a training's kill is a worker's; no fighter's coin task at 0 XP | 2026-11-27 | yes |
| 033b | A fighter takes no training's kill: a `train:` leaf is out of the fighter's rule (3) | 2026-11-27 | yes |
| 034 | The board, seen: `npm run board:view`, a dataset from the raw reads and a page in `logs/board/view/`; committed with 035 | 2026-11-27 | no |
| 035 | A fighter never takes a fight that gives it no XP: the guard `decide.ts noXp`; commits 034's files | 2026-11-27 | yes |
| 036 | The engine follows the stage: `stage.json` narrows crafts, pieces, achievements and lanes; the Stage card; re-read on change | 2026-11-27 | yes |
| 037 | A stage's listed piece is made when it pays for itself (`G ≤ H0 − H1`); a craft's 5 s found right, its walks the gap | 2026-11-27 | yes |
| 038 | The fighters fight fed: food is their first need, the kitchen asks a worker for raw, a fight step priced with its food's rest | 2026-11-28 | yes |
| 039 | A boss fought by two or three: the party's simulator, solver and verdict, the bosses' table; no step, nothing decides with it | 2026-11-28 | no |
| 039b | Second a fighter; a fighter holding a gear craft trains it in whole batches from the bank; a party's listed pieces are needs | 2026-11-28 | yes |
| 039c | The party's step: the smallest passing party, food shares, a key a member, the leader fights with `participants`, a `party` record | 2026-11-28 | yes |
| 040 | Gold, read-only: income and spending a day, the ways to earn ranked, the bank slot by slot, the plan's bill | 2026-11-28 | no |
| 041 | Gold in: `stage.json`'s `sell` list replaces the sell floors, gems cut (`cut`) and sold, the tidy below 40 free slots | 2026-11-28 | yes |
| 042 | The party's kit, in part: runes and potions in the party fight and its solver, the bosses' table; the kit's score, the boss, alchemy left | 2026-11-28 | yes |
| 043 | Second a worker again (weaponcrafting, woodcutting); alchemy a lane when the stage names it, brewed in bulk to its number | 2026-11-28 | yes |
| 044 | Every set wears the largest bag: a satchel for each, backpacks for the workers; the perfect pearl bought; artifacts by the step (wisdom pick left) | 2026-11-28 | yes |
| 045 | The party's fight potions kept from fights alone (`potions`); an open offering retried that day; a craft's walks priced a bagful (teleport potions left) | 2026-11-28 | yes |
| 046 | Tools first: the tool that saves most after its cost, a worker rule of its own, gold tools made from the bank; `COIN_FLOOR` 50 → 5 | 2026-11-28 | yes |
| 047 | A restart is not a stall: the stall clock restarts at a re-attach, the bound counts the longest call; craft stall blocks dropped at boot | 2026-11-28 | yes |
| 047b | A craft's, recycle's, training batch's and sale's units counted at the call's echo; the offering retry's hour per category | 2026-11-28 | yes |
| 048 | The demon's hour taken while a listed piece lacks its drop (fighters at 0 XP too); one hunter a drop; the cook runs ahead; workers eat over the burn | 2026-11-29 | yes |
| 049 | A hard-to-get material bought from an event merchant when its gold comes faster than the hunt; a banked piece before the cook; `noCookAhead` | 2026-11-29 | yes |
| 050 | A craft's batch fits its products (the cheese loop); a blocked food passed over; hours to buy without the merchant's wait; the ask skips `noCookAhead` | 2026-11-29 | yes |
| 051 | The road past 44: the fighters' table at 43–48 in four wardrobes, the bills, the answer (axe, then shield, jean); the simulator's barrier turn fixed | 2026-11-30 | yes |
| 052 | The brake looks at the floor; gold and gems bags opened at once; the tidy's margin by the fighters; a road's food honours noCookAhead; the atlas regenerated | 2026-11-30 | yes |
| 053 | The wall ahead: a road that ends below its gate asks now for the set that opens the next XP source, wall after wall; at its wall a fighter takes its piece's drops | 2026-11-30 | yes |
| 054 | The shield first: a wall's set by the hours it saves (the Dreadful Shield asked); the gating craft ranks as the piece (rule gate) | 2026-11-30 | yes |
| 055 | The fighters fed first: under the 3 h burn a worker's food step goes before gate and tool; a piece the bank feeds is made right after the cook | 2026-11-30 | yes |
| 056 | CLAUDE.md cut to the rules and the map; .claude/rules/ by area; the reference in docs/arch/; check-docs holds the budgets | 2026-11-30 | no |
| 057 | Small repairs: a failed bank read keeps the bank; an altar 598 is any item's; the page's fighter order is rank's; stale comments; docs/ideas/ ignored | 2026-11-30 | yes |
| 058 | The digest: a day of the journal in one small file and days.md under logs/digest/, written hourly by a scheduled task | 2026-11-30 | no |
| 059 | The planning notes: `docs/rework.md` archived; `docs/state.md`, `decisions.md`, `parked.md` and this file; `check-docs` holds a row a report | 2026-11-30 | no |
| 060 | The food table (read-only): HP a worker-second food by food, the fleet brings 63% of the burn, what fishing 30/40 buys, the board's food; three proposals | 2026-11-30 | no |
| 061 | No hunt for food: rule 5 and the kitchen's field ask gone, `FOOD_FISHING` gone; fishing is Third's lane alone, its lanes take a turn each by the chunk | 2026-11-30 | yes |
| 062 | The bank's clean-up: outdated gear goes whatever it is made of (recycled, else sold), a stage's pieces stay; `letGo`: the Bank tab's mark and verdicts | 2026-12-01 | yes |
| 063 | A full bank stops no step (batch beside refused pieces, a bagful crafted in place, `noslot` taken once); trainings that can be made; the mark deletes; the cap on the page | 2026-12-01 | yes |
| 064 | The crafts' roads (read-only): each gear craft 31→40 recipe by recipe and source, the board's crafters, events and offerings; three engine changes proposed | 2026-12-01 | no |
| 065 | Bought where gold is faster (rule 2 at the fleet's income); a worker's piece a fighter's road asks is that fighter's; holds, rules, tools in journal and digest; repairs | 2026-12-01 | yes |
| 066 | A training's event drop is the spawn's demand (workers go, no fighter); a crafted ingredient rare only by its own: the Royal Skeleton set and Greater Dreadful Amulet train | 2026-12-01 | yes |
| 067 | The XP pick by XP a second: stopped at A (First 0%, Fifth +1.5% at their picks), nothing changed; a training at its craft set's wisdom measured (−27% hours), not built | 2026-12-01 | no |
| 068 | The party at today's levels (read-only): lich and priestess trios with Fourth 10–13k XP/h vs ~3k alone; priestess key-bound; needs a worker third and aura runes | 2026-12-01 | no |
| 069 | The raid (read-only): XP on the party's damage; First, Fifth, Fourth win 94% with one aura rune, ~3× XP/h alone; tonight's pool lasted 1 h 50 min; toll ~30k a window | 2026-12-01 | no |
| 070 | A worker as the party's third (`party.third`); its runes bought where only they pass, gold kept aside; keys counted; a boss stays the party's after its first kill | 2026-12-02 | yes |
| 071 | The raid as the party's step: the read, the pull, a win standing at 100, XP on the damage, a potion a raid fight, the toll and `raidGold`, the rewards | 2026-12-02 | yes |
| 072 | The raid's way in: a boss party's potions priced (a loss at its block), the raid's kept; the Enchanted Potion brewed (salmon bought) and used to enter | 2026-12-02 | yes |
| 073 | The raid's kit: its fight potions a need to a window (Greater Health, eggs hunted); `party.runes`; a boss's loss under the brake, the pick paying its potions | 2026-12-02 | yes |
| 074 | Stage 5 rehearsed (read-only): +27 pts in 14 days, the 50s on fillers, no boss; 43 of 151 points open now; the level-40 kit; Fourth the third | 2026-12-02 | no |
| 075 | The raid's plan holds: the held search's ends, the kit's sets worn from what is held and the kept plan (`raidPlans`) crossed; the way in's potion priced | 2026-12-02 | yes |
| 076 | The salmon bought to a stock of 50 (under half: the rest wanted, the need open or not), at the tick after the read that shows an order: the nearest free worker's interrupt | 2026-12-02 | yes |
| 077 | At the cap: a fighter's own order (kit kills, objectives, trainings, its task), the hunter; a level's last run asks a run; a made ring not bought; salmon beside the runes | 2026-12-02 | yes |
| 078 | The cap's hours: coin recipes trained (recycled, the coins spent); at the cap the fighters are an event's members, the demand the road to the gate; the gate's gathers | 2026-12-02 | yes |
| 079 | The emperor's potions: an event's fight has its stock (brewed ahead, rule `need`); the hunter leaves a spawn it cannot attend; the digest's cap whys; a stage's `buy` | 2026-12-02 | yes |
| 080 | First the level: at the cap a piece whose craft level does not stand asks only its gate; the stock the size of its demand, its spawn's alone; the node_modules rule | 2026-12-03 | yes |
| 081 | The service's console: `scripts/service/console.mjs` runs the build and the supervisor, stays (Ctrl+C, Enter, Q); `register.ps1` its scheduled task at logon | 2026-12-03 | no |
| 082 | A raid's potion a proc (the mirror on its bearer's turns); the kit 33 fights, open to the whole; a take past a stack rides in the bag; kit gone, no block; kit bought | 2026-12-04 | yes |
| 083 | The raid's tank against the air: the table of kits; `party.raidPieces` (made one copy, kept, out of every pool but the raid's, tried in its kit pass) | 2026-12-04 | yes |
| 084 | Gold: the floor 5,000, reserves by name; the purse served by hours a gold; a coin material at the cap; the raid kit's kills the capped fighters' | 2026-12-04 | yes |
| 085 | The roads: `npm run board:roads` writes the board reads as tables (levels, bands, checkpoints, styles); the watch keeps every account once read (≤ 80) | 2026-12-04 | no |
| 085b | The roads, seen: a fifth view on the board's page (the race, the fleets' map, a band, a checkpoint, the styles, ours); `run.vbs` remakes the tables | 2026-12-04 | no |
| 086 | A floor on worth: a purchase with a chain of ours saving under 0.5 h a 1,000 gold (`worthFloor`) is wanted; spared: the raid's kit within 36 h, a listed piece's last leaf | 2026-12-04 | yes |
| 087 | The emperor's plan skips a sourceless potion, its stock brewed first; never silent; a member's food every food covered; `gateOrder`: the crafts' gates one at a time | 2026-12-05 | yes |
| 088 | At the cap the workers follow the 50s to a spawn for a training's or listed piece's drop; the raid's members and dated work stay; `check-cap-spawn` | 2026-12-06 | yes |
| 089 | Buy orders for the stage's `bids` (count to the gate, price, purse, raise, cancel, fills claimed); the raid's kit by its windows played; a reserve holds only its own | 2026-12-06 | yes |
| 090 | A fight on the HP in hand: a unit eaten once the deficit covers it, a rest only where the chance falls; the cook ahead to a day of the journal's burn, the 50s counted | 2026-12-06 | yes |
| 091 | A training's kill the hunter's in the train step, no gather ahead of a kill; a craft's XP by its set's wisdom, worn where it pays; a plank judged beside its wood | 2026-12-07 | yes |
| 092 | The board watch keeps a member's counters, the cards and the raids' ladders (cap 400, 25 min); `board:counters`: totals, days, crafts, rates, intervals | 2026-12-07 | no |
| 092b | The board watch keeps the server's status, who is online and where, the characters' ladder, the offerings; a member off the ladder by its card; day 1 in `season.mjs` | 2026-12-07 | no |
| 093 | A monster's stock and one hunter (the hellhound's collars); a kill one gate ahead; a bid at the most with `count`; a stage `buy` bought; a listed piece's wait said | 2026-12-07 | yes |
| 094 | A worker behind a paid way decides as at its bank; a fared bag's hours; a place behind an achievement waits for it; the needs ask listed pieces; the Diamonds by `short` | 2026-12-08 | yes |
| 095 | A stage's `train` recipes and their parent; an event behind a fare has members; the island's bank once secured; a bank expansion outside the day's gold | 2026-12-08 | yes |
| 096 | A day's gold: `config.goldDay`, one ceiling on every channel's gold in a UTC day, the raid outside it; the fallback, a filler and the standing task pay no fare | 2026-12-08 | yes |
| 097 | The expansion's due question no longer asks itself (a stack overflow with the cap at or above the price); the Priorities row's words; 095's F was already in | 2026-12-08 | yes |
| 098 | A party's bag is counted in the set its plan gives it; a reset's take never fills the bag, the way in first; a party's end keeps its reason | 2026-12-09 | yes |
| 100 | Sell orders for the codes the stage's `offers` lists: into another's buy order at its `min` first, else one order at the lower of one under the ask and the reference | 2026-12-09 | yes |
| 101 | The stage's `drop` list replaces Alex's marks: destroyed (gear recycled where somebody may), never sold, kept while a need asks it; the Bank tab only informs | 2026-12-09 | yes |
| 102 | A drop code any need asks is kept; a way-in trip behind a fare gathers to the deadline; the stage's `bank` slots; a stale offer steps down; bids count only XP levels | 2026-12-12 | yes |
| 103 | The stage's `alone`: a fight alone drinks the named party potions against that monster, above the raid's next window; the island's brewer need; a trip's full verdict | 2026-12-12 | yes |
| 104 | The crafts' roads past 48/41 tabled; the card names an event drop it waits for; a capped fighter gathers for a listed training before its task; the island in runs | 2026-12-13 | yes |
| 105 | Ore and miners tabled (no levelling: the ore holds no craft); a spawn asks a listed training's drop to 50; the 50s' kills ahead before their task; train steps share drops | 2026-12-13 | yes |
| 106 | The points tabled (130 open, fights in three kits); the free hands' listings and fares; no makeable kit opens a locked fight; `use` sized; a list proposed and rehearsed | 2026-12-13 | no |
| 106b | The party's road counted, read-only: Rosenblood's trios win on potions only, the workers 43–53 h to 50, two fortnights, the farm sized (engine.md) | 2026-12-13 | no |
| 107 | A worker's free hours fight (rule `lone`); a listed boss farmed with the thirds (`party.third` a list, rule `farm`); the farm's potions a need (`farm-kit`); A tabled | 2026-12-13 | yes |
| 108 | A party's break blocks no boss (the boot drops them); an interrupt's member not pulled, waited 10 min; a cloak a member; a spawn's second trip; a worker's own food, bought | 2026-12-14 | yes |
| 109 | The page only shows: stage.json's `priorities` (floor, market, day's gold, caps, who is played) over the stored config; no control, Refresh, Sign out, ↻; the token .env's | 2026-12-14 | yes |
| 110 | A spawn used whole (the farm's members, a short stack dry, again after a loss, the demand counted); workers after the fighters; a worker at 50 capped kills; `use` foods | 2026-12-14 | yes |
| 111 | Read-only: the locked fights as the board fights them — the sim agrees with it; a restore potion alone parts them: with the belt all but Flameche open; D, E, F | 2026-12-14 | no |
| 112 | A party at an event's boss (the Duskworm: the trio, two fares, one win); a spawn's belt laid up hourly to a listed count; the gate priced; party fights metered | 2026-12-15 | yes |
| 113 | A backpack for each character that is on, the fighters too; the wishlist's backpack bought outside the day's gold, counted apart | 2026-12-15 | yes |
| 114 | Read-only: the Sun opens on held gear + one Fire Shield (91–93%), but a key a member an entry (40 dragon kills) makes a window ~200–450 h for ~20 coins: not now | 2026-12-16 | no |
| 115 | The stage's `lone` { worker: h a UTC day }: the cook's lone fight though its Salmon is asked, a day's count from the journal, a step cut to it; the table for the number | 2026-12-16 | yes |
| 116 | Read-only: 37 open, 114 pts priced in hours and gold; the miner's three wait behind `need`; gold buys the portal (143,500, +2); F: the lumberjack's two, the alchemist | 2026-12-16 | no |
| 117 | Stage `short` ahead of `need`; a listed craft from the bank in part; island gathers priced from its bank (54 → 9.5 h); `isle` on a listed leaf; no farm pull off a fare | 2026-12-16 | yes |
| 118 | Stage `merchant` { code: for, max, gold }: bought at the merchant's visit outside the day's gold, reserved by name, never hunted; a listed code no filler | 2026-12-16 | yes |
| S10-02 | Read-only: `scripts/season/pace.mjs` → `docs/season10/board/`: the pace by season day (pace.json), points from day 1, the opening read back; ours 25 → 50 fastest of 26 | 2026-12-17 | no |
| S10-01 | Read-only: `scripts/season/` decisions.mts, hours.mts → `docs/season10/own/`: 192 rules ledger; 3,135 hero-h: rules that turned 571, defects 35–385, waiting 204–279 | 2026-12-17 | no |
| S10-03 | Records only: `tick` (meter across a restart), `step.beat`/`cut`, `held`, `end.fed`/`party`, `stage` lists, `spin`; digest: hours that moved nothing asked, ⚑ at 3 h | 2026-12-17 | yes |
| S10-04 | Read-only: season 9's last read, `scripts/season/final-read.mjs`, `final-derive.mjs` → `docs/season10/s9/`; 1,674 GETs in 9.8 h (`/accounts/`: 300/h) | 2026-12-18 | no |
| 119 | A bad answer (5xx not the game's, no JSON, no echo) retried, then held: no `loss` without a fight; digest counts retries; the bubble from its turn; party fights checked | 2026-12-18 | yes |
| 120 | 12-21 stack overflow: `emptyOf` a new World a round (repaired); a target's throw left out, the decision's → fallback; timers catch; watchdog exit 4; 215/215 | 2026-12-21 | yes |
| S10-05 | Read-only: `scripts/season/day0.mts` → `docs/season10/own/day0.*`: day 0 on the road, 28 d; fighters walled at 36 (defaults), 30 (even): crafts untrained (`trainScore`) | 2026-12-18 | no |
| S10-06 | Read-only: the season core's design, `docs/season10/design.md`: a goal-driven core beside s9 (`engine`), 43 files, 31 rules + 33 fields mapped, 7 phases; probe | 2026-12-18 | no |
| S10-07 | Phase 0 seams: the core a parameter (`Core`, `road.ts CORES`), `stage.json` `engine` (s9), builders exported, `s9-decisions.mts`; 215/215 same | 2026-12-18 | yes |
| S10-08 | Phase 1 core `src/plan/s10/` (`s10`, scripts only): levels as goals × W 4, by capability, `serves`; 1st at 30 d9.7/15.1 (bar 8.5 missed, 15.5 met); s9 215/215 | 2026-12-18 | no |
| S10-09 | Read-only: `scripts/season/walls.mjs` → `board/walls.*`: the board passed 30/36 alone in the crafted level-30 tier (85–89%), parties 0–1%; design part 12 | 2026-12-18 | no |
| S10-10 | Phase 2 walls (`s10/walls.ts`: pool, chain, pooled score, cuts, food to milestone; seams gear/train/consumables); W 4; bar missed: 36 needs tasks; s9 215/215 | 2026-12-18 | no |
| 121 | Read-only: 25 open, 85 pts grouped; sword + 3 bank pieces hold the efreet potion-free (the gate); phases 6–9: weapons, Empress, Sun; silver ~01-08; E1–E6 | 2026-12-21 | no |
| 122 | Kill's belt at an `alone` monster always up (fight-time steps); listed objective's `bids` leaf bought; `alone: []`; heartbound 12-22; sword stalls a Marauder Hand short | 2026-12-21 | yes |
| 123 | Rune, artifacts as pieces; a spawn's only hero kept; hands sailed and bid for; free hours' tasks; `hands`; 5 Sandwardens a trip; lost trip no block | 2026-12-22 | yes |
| S10-11 | Wall priced by its roots' waiting hours, next wall seen ahead (L 10), tasks as a source (Trader gate); W 4; bar missed: lane goals outprice walls; s9 215/215 | 2026-12-21 | no |
| S10-12 | Read-only: `scripts/season/book.mjs` → `docs/season10/book.*`: the fastest passed 30–40 unread (null, bounds); `walls.mjs` to the cap; part 13: milestone scheduler | 2026-12-22 | no |
| 124 | Catalog 9.1.1 (dust unread); the dust traded to fragments as it comes, six the New Year's Star, banked to fighters, thirds, Third; `bids.star_dust`; D left out; s9 215/215 | 2026-12-22 | yes |
| 125 | The farm plays with fewer potions, asks the played plan's; gathers bank the cloak; brews keep their raw a day; a begun belt filled; dead task cancelled; drop waits | 2026-12-22 | yes |
| 126 | A hang seen from outside: no beat for 3 min → its stacks (`stack.mjs`), the tree killed, restarted, a `hang` record; the cause not found; D left out | 2026-12-23 | yes |
| 127 | Draw value counts give-backs (V ~0.9 h); coins kept from standing cancels; partyWants solves nothing while off-list runes held; farm loop ended; tasks asked; C not found | 2026-12-23 | yes |
| 128 | The Sun's key as the raid's way in and back; its keys sourced a window ahead (the dragon's kills, their belt in the kit); the shield on a round's first hit; C not needed | 2026-12-24 | yes |
| 129 | Items tasks from the bank (one worker, the coins bound the draws: ~16 an hour); a stay eats: own the fleet's at the cap, a stay's take in the bag's room, topped up | 2026-12-24 | yes |
| 130 | The keys' belt soonest to their kills (Fire Res, not the banked Small Health), a stay at 66 s; the kit's window from the last instance; dated keys hold a member | 2026-12-24 | yes |
| 131 | A belt's kill goes on a trip's worth, its why says what it lacks or who is not free; a key's trip leaves an entry each, a bagful; the kit by a fight on record | 2026-12-26 | yes |
| 132 | Two parties at a raid: the best split of the five (raidSplit), each its step; the kit and keys for all; `raidParties`; the window counts the claim | 2026-12-26 | yes |
| 133 | The Empress's farm: one trio, no Lava Fish, a 3rd aura rune; the farm's search on the tick, `party.farm`, a stay, the island between stays, keys for coins, the bag | 2026-12-26 | yes |
| 134 | Free at the raid's pull: a long call cut to end by it or not taken, a closed window no block; the kit a window's worth, no floor; the split holds; a read again in a minute | 2026-12-27 | yes |
| 135 | `spawns`: a row off the list is demand at an event's spawn alone (Red Dragon: Fifth with a totem, ~2.6 scales a spawn); an extra gatherer's tool (Fourth: Gold Axe) | 2026-12-27 | yes |
| 136 | An event's demand asks the full solve (Red Dragon: First admitted); a take past a stack rides in the bag (Fennec 8 → 21 a trip); a raid's key on `bids`; the board's sets | 2026-12-27 | yes |
| W-01 | Copies `fleet`/`season` (Herdr), `npm run land` on the gate's mark, check 8 at a time longest first: 508 s (4: 865), heavy lock, `task` skill | 2026-12-23 | no |
| S10-14 | Watch from day one: `leaders.json` (thirds, top 20, alverus) never capped; 1–50 by total_xp while points are 0; skills' ladders, exchange, events; seasons apart | 2026-12-27 | no |
| S10-15 | Book of the day: `scripts/board/book.mjs` after each read — fastest quarter at 5…50 and ours, next road as a stage vs `stage.json`, the news; study `--home`/`--to` | 2026-12-27 | no |
| S10-16 | Opening as stages (`opening/stage.json`), `day0.mts --stage`: base repeats S10-05; the file walls the fighters at 18 (pieces too narrow), engine list of 5 | 2026-12-27 | no |
| S10-16b | Opening file again: no `gathering`, base-worn pieces (v6): 1st at 30 on day 8.0, then stage 1 walls at 30; F: no stage until 30; `even` walls at 18 | 2026-12-27 | no |
| 137 | Teleports' `use`: the potion brewed (bought where cheaper), a capped worker's drink step (`use` item); stage `fallbacks`; `bids` for a potion's leaf (Algae) | 2026-12-28 | yes |
| 138 | Stage `make` (a listed piece made to its count); an event drop bought on `bids` while down; a waiting piece's units no sale; 486 held 2 min; A: baby dragon pieces | 2026-12-28 | yes |
| 139 | Party loop: first call at the opening, a meal in one `use`, the tank eats, others as needed, every member fed, top-up by the plan, take +1; D: sap craft missing, said | 2026-12-29 | yes |
| 140 | The Magic Sap a woodcutter's craft of the banked wood while its tree is away (planks' wood kept); a kit leaf outside a worker's lanes no longer holds a make leaf | 2026-12-30 | yes |
| 141 | A later spawn takes a hero off an earlier trip where it brings more there; a member's whole time claims the stock, fewest potions a kill first; belts open to capped kills | 2026-12-30 | yes |
| 142 | Wisdom artifacts pinned only where the stage asks the XP (not in parties); fights: star, totem, crystal/guide/pearl; gathers: doll, star, pearl; crafts: doll | 2026-12-30 | yes |
| 143 | A party member unpinned as in its lone fight: its share names three slots; the solve counts others vs the bank's artifacts; no unpicked combat kit | 2026-12-31 | yes |
| 144 | The Champagne: a `merchant` line with a count buys it for dust at the merchant's visit, no gold; drunk only where `alone` or `party.farm` names it; C's rows | 2026-12-31 | yes |
| 145 | The Empress, read only: 11 closers on the board (one trio, a Greater Healing Rune each); our farm passes 97.5–99%, the potions bind; lines with five banked pieces | 2026-12-31 | no |
| S10-17 | AMMO_API sends every request to the sandbox; the home artifactsmmo-sandbox on 5174 (start.cmd, account.mjs, update.cmd, its logon task); the page says SANDBOX | 2026-12-30 | no |
| S10-18 | The plan file's design: a v2 reading behind `"v": 2` (lines prefer, end by `until`, the book's and the hand's layers, one budget, a gate before live); two examples | 2026-12-30 | no |
| S10-19 | The second reading behind `"v": 2`: stages and lines end by `until`, lines over the stage, `skip`; five lists prefer, not forbid; the opening's file in v2 | 2026-12-30 | no |
| S10-20 | The plan file's budget: a v2 `budget` (reserve, day, piece, worth, free, an order of seven channels) and a line's over it; every gold reader asks budget.ts | 2026-12-31 | no |
| S10-21 | The gate: `npm run plan -- gate`; the v2 ratio 1 while a list stands; the opening's file the kept one as v2 (48 points); the sandbox's start updates, takes a v2 file | 2026-12-31 | no |
| S10-22 | The budget's 7 points were `piece` binding the party's runes: the opening leaves it out (55 points); a v2 file's plan view, its records, digest lines and card | 2026-12-31 | no |
| 146 | A potion's leaves by the brews their held units pay, the brew first, none past the bound; a dated leaf its parent's units alone; a belt the bank pays opens | 2027-01-01 | yes |
| S10-23 | The applier: `npm run plan -- apply` puts the book's stage into a v2 `stage.json` through the gate; the book reads a v2 `--stage`, a piece needs two accounts | 2027-01-01 | no |
| 147 | The farm's plan: held or kept as the gate reads it, 6 points over the floor, least chain; a kill block holds its set only; the asks outlive it; the search now runs | 2027-01-02 | yes |
