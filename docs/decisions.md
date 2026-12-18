# Decisions in force

The planning chat's file, ≤ 30,000 characters: a decision replaced by a later one is deleted here, its successor kept.
A line: the rule · whose word · the date (2026) · its source — `dN` decision N (its text and reasons in
`docs/archive/rework-2026-11-30.md`), `task NNN` (`tasks/`), `11-NN list` or `the list` (Alex's words as task 059
listed them, dated or not), `plan` (`docs/season-plan.md`). `[…]` names the switch (`docs/arch/planner/core.md`) or the `stage.json` field.

## The aim and the strategy
- The client plays the season by itself; the aim is the most achievement points by the season's end, the working
  deadline 2027-02-24 [`deadline`] · Alex · 11-18 · d7
- Levels first, by a plan from the top (`docs/season-plan.md`): the characters are levelled the way the board's fleets
  did; achievements are closed on the way where the level allows; points an hour is not the goal · Alex · 11-27 · d89
  (d11, d71, d75)
- The target: the whole group at 50 in every category (combat and the eight skills). From 12-13 the points are
  worked beside the crafts' last levels, not after them (task 106's list) · Alex · 11-28, 12-13
- At the cap that is the direction, not the order: first the level-40 kit (the crafts to 40, both capped fighters
  feeding them), then in it the solo elites, the lab and Rosenblood; the crafts 40 → 50 and the workers' combat go on
  beside. A craft's recipes of 45–50 ask drops only the kit's fighters win, and the board's capped accounts made 17
  to 44 points in five to ten days in that kit · the chat, Alex told · 12-02 · task 074, plan § 4
- The near road, not the season's: what the next levels need is taken from the others' path · Alex · 11-27 · d86
- Alex cannot re-check the chat's calculations: what other accounts did is the check, so a plan line carries its count
  and named characters · Alex · 11-27 · d58, d89, 11-27 list
- A reference fleet is a yardstick and a check on the planner, not a script; where the planner parts from the fastest
  fleet of the same stage, the task says why · Alex · 11-23 · d64, d86
- The engine follows the current stage's targets as data; the chat changes the strategy by editing `stage.json`
  [`stages`] · the chat · 11-27 · d89, task 036
- No achievement is chased ahead of its stage: the stage's list is the only objectives [`achievements`] · the chat ·
  11-27 · plan § 6, task 036
- The counters that ask only time (favors, tasks, recycles, food and potions used) run from now beside the levelling,
  where they cost a fighter nothing · the chat · 11-28 · d11, plan § 4
- What play shows goes to a list and is fixed in batches, only where it costs the stage its hours · Alex, the chat ·
  11-27 · d4, d89
- Once a day four numbers against the plan: each fighter's combat XP of the day (floor 30k, target 60k), the levels,
  the crafts' and gathering levels, the points · the chat · 11-27 · d89, plan § 2, § 7

## The fleet's shape and roles
- First and Fifth are the fighters: no gathering or craft lane, fight work only [`roles.First`, `roles.Fifth`] · Alex
  · 11-23 · d63, d64, d66
- Second, Third and Fourth are workers; Second stays a worker (weaponcrafting, woodcutting) while the party waits
  [`roles.Second`] · Alex · 11-28 · 11-28 list, task 043
- Third holds the kitchen (cooking, fishing) and gearcrafting; Fourth jewelrycrafting and mining [`roles.Third`,
  `roles.Fourth`, `KITCHEN`] · the chat · 11-26 · d81, d82
- Who holds which lane is the chat's call; one owner a gathering skill; no craft changes hands (a move pays its levels
  again) · Alex, the chat · 11-23, 11-25 · d62, d64, d66, d78
- Alchemy to 40: a lane while the stage names it, held by the highest alchemy (Third), brewed in bulk from the bank to
  the stage's number and not past it [`gathering.alchemy`] · Alex · 11-28 · 11-28 list, task 043
- A worker's free hours go to its combat (the board's 30-point fleets have five at 50); its lane's work, the
  kitchen and the ore come first · Alex · 12-13 (11-24: not levelled) · tasks 106b, 107
- The cook is levelled bit by bit: a few hours a day of its lone fight in its fallback's place, the rest the
  fighters' fish; no bids for raw fish [`lone`] · Alex · 12-16 · task 115
- The workers' first job is the key skills — the stage's crafts and gathering numbers — not the fighters' pace ("we
  lose time and the fleet does not develop"): no worker hunts or gathers for the fighters' food, the fighters rest
  for what the kitchen lacks · Alex · 11-30 · tasks 060, 061
- Fishing is Third's lane and Third's alone: no other worker fishes · the chat · 11-30 · tasks 060, 061
- One hunter a drop: a listed piece's drop is hunted by the worker that gets it fastest; a slower one only once its
  own lanes stand at the stage's numbers · the chat · 11-29 · task 048
- The cooking holder hunts nothing while its fishing is under the stage's: it cooks, fishes the fighters' raw, makes
  its pieces from the bank, brews [`gathering.fishing`] · the chat · 11-29 · task 048

## Fights and risk
- A fight is taken at a 75–80% chance of winning, the floor 0.75 of its rolled win rate for the planner and the
  executor alike; risk is part of the game, no over-insurance [`risk.minWin`] · Alex · 11-23 · d61, d65, 11-23 list
- A loss is an outcome, not a stop: a monster is braked (24 h) for a character only when play misses its forecast and
  is not credibly above the floor · the chat · 11-23, 11-30 · d61, task 052
- A fighter's fight is for XP or for a key resource: no fight that gives it no XP, whoever asks for the drop; with an
  XP source it never leaves its pick for a material · Alex · 11-27, 11-29 · d88, task 035, 11-29 list, task 053
- The key resources at 0 XP: an event's monster while a listed piece is short of its drop (task 048), and at a
  fighter's wall its own wall pieces' drops (rule `wall`, task 053) · the chat · 11-29, 11-30 · tasks 048, 053
- A need's kills and a craft training's kills are the workers', never a fighter's below the cap [`TRAIN_HUNT`] ·
  Alex · 11-25, 11-27 · d74, d88, tasks 033b, 035
- At the cap both rules end — a 50 loses no XP by any fight: a capped fighter is the fleet's hunter (the kit's and
  the trainings' kills and their tasks coins, the listed objectives' kills), an event's member for their drops, and
  works its monsters task as the standing work, as the board's 50s do for their crafter; the raid kit's kills too
  (task 084). Of gathering it takes only
  the gate's leaves, before its task; never a lane's · the chat, Alex told · 12-02 · tasks 074, 077, 078
- A fighter works tasks coins only on a task whose monster gives it XP · the chat · 11-27 · d88
- An owned fight is chosen and admitted on one set with the same stacks, its kills what its take pays for; nothing is
  brewed, cooked or gathered inside it · the chat · 11-23 · d35, d57, d58

## Gear and tools
- Gear goes through the bank: a piece made or bought is banked first; supply is made for open demand only, the cook
  ahead and the gem cut excepted [`cut`] · the chat · 11-19 · d19, d20, d23
- A fighter's wearables come only from the stage's list, made or bought; a piece is made when it pays for itself in
  hours on the work it serves [`pieces`] · the chat · 11-27 · tasks 036, 037
- A listed piece a fighter's road set holds and the fighter lacks is the fighter's: a banked copy is held for it,
  else a worker's worn copy is banked at the worker's next reset; nothing is made for that copy; worker to fighter
  only · the chat · 12-01 · task 065 (053's decision 2)
- emerald_ring is off the stages' lists: none of the board's characters wears it · Alex · 11-29 · `stage.json`
- ancient_jean is off stages 3 and 4: the wall at 46 opens without it, a third of the board's wolfrider intervals
  wear the gold platelegs the fleet holds, and its magical cures cost a worker's hours in tasks coins; it comes back
  when the fighters stand at the wolfrider and the lanes are at their numbers · Alex, the chat · 12-01 · `stage.json`
- A wall is solved ahead: when a fighter's road ends below its gate for want of an XP source, the set that opens one is
  asked now, ahead of a speed-up of the pick; then the next wall · the chat · 11-30 · task 053
- A wall's set is the one that saves the most hours to the gate after its own cost; an event drop's wait counts in
  that cost · the chat · 11-30 · task 054
- An asked piece waiting on a craft level the stage trains to: that training ranks as the piece (rule `gate`); a
  listed piece the bank feeds is made at its crafter's next decision, after the kitchen's stock cook · the chat ·
  11-29, 11-30 · tasks 049, 054, 055
- A craft is trained only to the stage's level; no craft past 31 before the fighters pass 40 [`crafts`] · the chat ·
  11-27 · d89, plan § 6
- The crafts are not on the fighters' road to 50: of the board's 26 fighters at 46–49, 18 fight in a level-30 weapon,
  in armour of level 25–35; only gearcrafting 35 (the
  Dreadful Shield, the Jester Hat) is on it. No crafts' package: they rise in the background on the board's own
  recipes · Alex, the chat · 12-01 · tasks 064, 066
- Past 40 a craft trains on what the stage's `train` names, nothing bought: gearcrafting the Mithril Platelegs,
  weaponcrafting the Mithril Pickaxe and Axe, jewelrycrafting the Mithril Ring (≈14 days of the
  capped fighters' hours) [`train`] · the chat, Alex (the ring) · 12-08, 12-13 · tasks 095, 104
- The crafts reach their gates one at a time: the fleet's free hands (the capped fighters' kills, the workers
  outside their own lanes) feed one craft to 40, then the next; a lane's holder still crafts whatever the bank
  covers. The order is gearcrafting, jewelrycrafting, weaponcrafting: the platelegs wait on gearcrafting and it
  goes on to 50 on them at 8 to 14 h a level; jewelrycrafting stands at 40 since 12-06; weaponcrafting is the
  longest [`gateOrder`] · Alex (one at a time), the chat (the order) · 12-05 · task 087
- Weapons are made as the fighters need them: a fighter must not stick on weak monsters for want of one · Alex ·
  11-24 · d68
- A worker's needs: the fighters' weapons and armour before the rest [`GEAR_FIRST`] · the chat · 11-26 · d81
- A worker's fight step leaves the fighters' XP-pick weapons in the bank · the chat · 11-27 · d88
- The simple tools that speed gathering are made first: a lane's tool is the one that saves the most hours after its
  own cost; a tool is gated by its skill, not by the combat level · Alex · 11-28 · 11-28 list, task 046 (d69)
- Tools are made by the weaponcrafter, whatever its role · Alex · 11-24 · d70
- Every set wears the largest bag held; a satchel for one with none, a backpack for each, the fighters too (bought
  outside the day's gold, as an expansion) · Alex · 11-28, 12-15 · tasks 044, 113
- A perfect pearl is bought when 20 small pearls are banked and one is wanted, fighters first; a fight's artifacts:
  the pinned ones, then wisdom, then prospecting · the chat · 11-28 · task 044
- A healing rune is bought and worn where it pays for a character's fights; the fleet's runes within 50,000 gold ·
  Alex · 11-23 · d56, d61
- Where the mass of the board does not wear a thing, the fleet does not buy it. One pair of Mithril Rings may be
  bought (about 40,000) once the Cultist Cloak is held: with it a ring opens the lab at 95.8% and the Dark Essence
  makes the others. Not sooner for the raid: of 56 rings read on its tile 4 are mithril [`buy`] · Alex · 11-30,
  12-02, 12-04 · tasks 051, 078, 079
- Stage 5's pieces are the board's level-40 kit — a mithril sword or bloodblade, the mithril and cultist armour, two
  mithril rings, the cap's amulet — and stage 4's list (the tidy's margin is 40 at the cap). The rings are made at
  jewelrycrafting 40; a piece the fleet's crafter makes within the stage's number is made, not bought [`pieces`] ·
  the chat · 12-02 · task 074

## Food and potions
- No potion is a need: a fight alone is admitted on gear, rune and food; the bank's potions are drunk until gone
  [`POTIONS`] · Alex · 11-26 · d81
- The party's fight potions are kept: no fight alone takes one; the minor and plain health potions it may drink
  [`potions`] · the chat · 11-28 · task 045
- A boss's party fight drinks a restore or a splash potion a proc: a party's step pays for its potions at
  their chain's seconds and wears one only where it cannot pass
  without it or where it saves more than it costs; a listed raid's window stock is kept from the bosses · the chat
  · 12-02 · tasks 071, 072
- A raid's fight drinks one a proc too (12-03's window: 21–24 Greater Health and 13–17 Health Splash a fight
  against the plan's one) · play · 12-04 · task 082
- The raid's fight potions are the brewer's need — the one exception to "no potion is a need" — to a whole
  window's stock (33 fights: 107 minutes on 12-01, 54 on 12-03); potions gone end an entry with no block. The
  potions and their ingredients may be bought on the exchange under its rules, and the hunt does not wait for the
  book. A surplus may be sold there at a
  good price (not built) · Alex · 12-04 · tasks 073, 082
- The salmon is bought with a stock: 50 kept while the raid is listed and nobody of ours fishes 40, taken at the
  first read of the exchange that shows a sell order, beside the runes' reservation (the floor stays) · Alex, the
  chat · 12-02 · tasks 076, 077
- The raid's kit is the stage's `potions`. The tank carries air res
  as the board's do: an Air Res Potion and a Snakeskin Armor off the list [`party.raidPieces`] — 16 Greater Health a
  fight for 23, a window laid in in 4.5 h for 6.0, 98.5%; the Protection Rune stays at 0. A potion keeps 072's price.
  An entry is what the bags carry, about 9 fights; the Enchanted Potions' stock stays at two windows of 6 until the
  windows of 12-05 and 12-06 are read · the chat · 12-04 · tasks 082, 083
- The kitchen is on: the cook cooks the raw the bank holds and the fishing lane brings; no gather or kill step for
  food alone [`KITCHEN`] · Alex, the chat · 11-25, 11-27, 11-30 · d74, d77, d81, d82, task 061
- The kitchen cooks ahead only the filling foods (beef, shrimp, cheese, wolf meat, trout), not chicken or gudgeon; a
  road names those two only when no other food can be had [`noCookAhead`] · Alex · 11-29 · tasks 049, 052
- The cook runs ahead while the bank's cooked food is under a day of the fighters' burn, the rest counted (3 h
  before task 090), the most healing raw first · the chat, Alex · 11-29, 12-06 · tasks 048, 050
- A worker takes cooked food only from the stock over the fighters' burn; under it a worker's kill goes with none;
  no gold bids for raw food (12-14) · Alex · 11-29, 12-14 · task 048
- No food is held back for an achievement or an event: the fighters eat what the bank holds when eating beats
  resting; a listed `use` food is cooked and eaten first (110) · the chat · 11-25 · d74
- Weak food is worth nothing to keep (cooked gudgeon 75 HP, chicken 80, fried eggs 120). The cooked leftovers are eaten; the raw chicken and gudgeon no merchant buys are dropped
  · Alex · 12-01 · the catalog (`npc_items.json`)

## Gold, the market and the bank
- The planner spends gold, tasks coins and event currency by itself where that earns points sooner than work: a
  budget Alex may tighten, not approvals · the chat · 11-18 · d10
- The bank keeps 5,000 gold and 5 tasks coins. What waits for gold (a rune, a stage's `buy`, a due expansion) is
  reserved by name; the purse is served by hours saved a gold, none under 0.5 h a 1,000 [`worthFloor`]. No ban on coin materials: a coin is priced at its earner · Alex · 12-04, 12-07 · tasks
  084, 086, 091
- A day's gold 30,000, the raid and an expansion apart [`goldDay`]; the market's purse 25,000 a day, 20,000 a
  purchase [`market`] · Alex · 11-30, 12-08 · tasks 051, 053, 096
- Nothing is bought for potions, food or their ingredients · Alex · 11-23 · d56, d83
- The exceptions, on the exchange: the Enchanted Potion's salmon (the raid's way in), the raid's kit and a farmed
  boss's potions with ingredients, food for the workers' fights inside the day's ceilings, and the Recall and
  Forest Bank Potions art_of_teleportation drinks (19,400) · Alex · 12-02, 12-04, 12-13, 12-14, 12-16 · 072, 082,
  107, 108, 116
- The portal's obsidian is bought: 410 pieces at the Gemstone Merchant, 143,500 for making_a_nether_portal's 2
  points, one visit, outside the day's gold (as the backpacks) · Alex · 12-16 · task 116
- The exchange buys only a need's shortfall. A buy order only for a code `bids` lists, at most its price (Hellhound
  Collar 1,500 ×4; no skins, horns or planks past 40: Alex, 12-08), inside the day's purse and before a due
  expansion; no Jasper Crystal is bought for a training. Sold there: only a code `offers` lists, never under its
  price (12-09; task 100) · Alex ("be careful with
  prices"), the chat · 11-27, 12-06, 12-08 · d83, tasks 089, 091
- An exchange purchase pays when its gold at the fleet's measured income plus the trip is
  no more than its own chain's hours — Alex's rule of 11-29, one rule for the merchants and the exchange; the ask at
  most 1.25 × the 7 days' median; with no chain of ours, at least 3 trades; no reference, no purchase. The purse
  spends only what the bank holds above the floor and the reserves · the chat · 11-27, 12-01 · d83, d87, task 065
- A wearable on sale the fleet cannot make is a candidate, where the mass of the board wears it · Alex · 11-27, 11-30
  · d87, 11-30 list
- A hard-to-get material that can be bought (a kill's or an event's drop) is bought when its gold is earned as fast
  or faster than the hunt; it waits for the merchant's next visit, nobody hunts it · Alex · 11-29 · 11-29 list,
  tasks 049, 050
- A merchant's trade paid in items is a chain like a craft, not spending · the chat · 11-19 · d25
- Only the codes on the `sell` list are sold, to the merchants, down to the count kept; sap is not sold; diamonds,
  small pearls, strange ore and wolf ears are kept [`sell`, `cut`] · Alex · 11-28 · 11-28 list, task 041
- The gems are not spent by the planner (25 held; 50 opened Attacking The Island by hand, 12-14) · Alex ·
  12-06, 12-13
- The bags of gold and of gems are opened at once, never sold or kept · Alex · 11-30 · 11-30 list, task 052
- Keys and paid ways are open to the plan, fares from the bank's gold above the floor [`tolls`] · the chat · 11-21 ·
  d45
- Tasks coins are no limit, they are earned by tasks; they buy an objective's or a needed piece's material at the
  Tasks Trader · Alex, the chat · 11-21, 11-24 · d45, d69
- A craft is trained on a coin recipe too (a cure, a crystal, a fabric in it): the coins are the capped fighters'
  tasks'. 077's road stood at weaponcrafting 33 with 1,194 coins banked unused — every other candidate takes an
  event's drop, and the exchange sells none of them · the chat (on Alex's word of 11-24) · 12-02 · tasks 077, 078
- The tidy runs under 40 free slots. Gear of an old level (under the lowest fighter's less a margin) that nobody
  wears, no recipe uses as a component and no stage lists goes, whatever it is made of: recycled, or sold where it
  cannot be; a piece needed again is made again · Alex, the chat · 11-21, 11-28, 12-01 · d39, d41, tasks 041, 052,
  062
- What leaves the bank is the chat's to list in `stage.json`; the page only informs: `drop` — destroyed (gear
  recycled where somebody may), never sold, kept while a need asks it; `sell` — the merchants; `offers` — the
  exchange. The planner destroys nothing off `drop`; Alex's marks ended with task 101. The scheduled bank
  watch (`watch/README.md`) is paused (12-13); never a code gathered behind a fare on `drop`
  (`watch/keep.json`) · Alex · 12-01, 12-09, 12-12, 12-13 · tasks 062, 063, 101, 102
- No stock is kept for the offerings: what the road needs nowhere and a hero gets again in minutes is dropped, an
  offering takes its item from the field · Alex · 12-09 · task 101
- An expansion only under 10 free slots with nothing to tidy, at most the cap [`expansionCap`], the gold floor kept,
  outside the day's gold. The bank goes to 190 now, at any number of free slots [`bank.slots`]; nothing more is
  saved for it (the next: 448,000, above his cap): the gold is for other purchases · Alex · 11-20, 12-01,
  12-08, 12-12 · d39, d42, tasks 062, 063, 097, 102
- A full bank blocks nobody: what has no slot stays in the bag · the chat · 11-21 · d41

## Tasks, offerings and events
- The daily offerings are a priority: all five every day, caught up after a boot; an open one is tried again that day
  once its item is banked · Alex, the chat · 11-19, 11-28 · d24, task 045
- No skill is trained only to open an offering's bracket · Alex · 11-19 · d17, d24
- An offering never gives away a code a recipe uses that is event-only, a boss's or a raid's drop, bought with tasks
  coins or rare, nor what running steps reserve · the chat · 11-23 · d57, d58
- An event is attended only for open demand (an objective's work, an event-only material a bill lacks, a listed
  piece's drop); XP alone calls nobody; everyone admitted goes; an event that can still pay goes before any step ·
  the chat · 11-20, 11-29 · d33, task 048
- A listed piece that needs an event-only drop waits for the event; its other materials are not hunted ahead · the
  chat · 11-29 · task 048
- Stage 5's list: what the fleet takes in what it holds or in the kit; from 12-13 life_lover, master_miner,
  adamantite_mastery, shining_secrets; 12-14 gourmet_chef, eat_the_forbidden_fruit (the gems: it, a Skull, a
  Crown); 12-15 the_worm_turns, around_the_world; 12-16 master_fisherman, catch_and_cook; 12-17 master_lumberjack,
  palm_paradise (Second is 50), making_a_nether_portal (with its `merchant` line). Left off: the counters,
  tasks_coins_fan (the filler), elementary_book, loktar_ogar, the level-45 ones, the `use` potions,
  master_alchemist, the gate's two (112) [`achievements`] · the chat, Alex · 12-02, 12-13 to 12-17 · 074 to 118
- At a spawn a stage training's drop is the event's demand whenever a recipe of its lane takes it, and a training a
  listed piece waits on asks its whole road to the gate (391 Demon Horns for weaponcrafting 32 → 40): the members
  stay the hour. At the cap the fighters go first and, where a training's or a listed piece's drop is still short,
  the workers free to come beside them · the chat, Alex · 12-02, 12-06 · tasks 078, 079, 088
- A spawn is used to its end: one more sailing after a loss, the workers after the fighters for a listed
  objective's item, uncapped · Alex, the chat · 12-14 · 110
- An event's monster that a capped fighter passes only with a potion gets a stock of it for a spawn's hour, brewed
  ahead, nothing bought (the emperor, the echoless bat). The kit's order: the platelegs (two bought, at most 5,000
  each: Alex, 12-07) → the hellhound's collars (a bid too) → the cloak → the lab → the rings · the chat ·
  12-02, 12-07 · tasks 078, 079, 093
- At the cap, first the level, then the bill: a listed piece whose craft level does not stand asks only its gate;
  an event's drop at its spawn is the exception. The stock for a spawn is as large as its demand and is not drunk
  in other fights (079's road: gearcrafting 40 six days later, 77 h of Second on the stocks) · the chat · 12-03 ·
  tasks 079, 080
- its_malefic stays on stage 5's list although its 24 shards are about 30 spawns: a listed piece is asked only for
  a listed objective's fight, and with it off nothing asked the kit once cult_destroyer was done (080's road: no
  gear craft trained for 14 days). It may leave when the stage's pieces are asked for themselves at the cap · the
  chat, Alex told · 12-03 · tasks 079, 080

## The party and bosses
- The party plays (it waited from 11-28): the fighters and a worker as its third — Fourth, which stays a worker
  [`party.third`]. It is for the first kills (the lich, the priestess), the drops and the workers' combat, not for
  the fighters' levels: they cap alone about 12-04 · Alex · 12-02 · tasks 068, 070 (11-28 list, task 043)
- A party's Healing Aura Rune (25,000) is bought only where the party cannot pass without it, from income, beside
  the fleet's 50,000 of healing runes; while one is wanted its gold is kept aside from the market's purse ·
  Alex, the chat · 12-01, 12-02 · tasks 068, 070
- The second aura rune is listed by the chat [`party.runes`]: with it the raid passes at 98% against 77% (each lost
  raid fight is three Enchanted Potions and the way back); Alex is told and may strike it · the chat · 12-02 ·
  tasks 072, 073
- The raid's plan is kept between decisions (a level up re-rolls it, nothing drops it but a better plan or a
  piece gone), and an Enchanted Potion of a way back is priced at its chain, so the plan leans to the higher p. A
  slot left empty on purpose (the threat) is not searched before the first window · the chat · 12-02 · task 075
- The Rune Vendor's other gold runes (burn, lifesteal, protection) are listed at 0: the raid's search flipped under
  the floor on the live bank and 070's rule kept 30,000 aside for a Burn Rune the plan does not need. Looked at
  again once the solve holds and the first window is played · the chat · 12-02 · tasks 073, 075
- A listed boss stays the party's after its first kill while it is every member's pick; an entry's keys are counted
  across the members · the chat · 12-02 · task 070
- That pick pays for its potions (their chain's seconds a win), and a lost boss fight is an outcome under the
  brake's rule, priced at its way back and keys, not at a day's block. Under it neither boss is farmed (the
  priestess needs 8–16 Health Splash a win; the lich gives no XP at the party's average of 41): both are off stage
  4's list, their first kills done, and stage 5 decides the workers' carry · the chat · 12-02 · tasks 072, 073
- When a party's kit is gathered, the healing aura rune comes before the crafters' backpacks · Alex · 11-28 · 11-28
  list
- Fourth stays the third; Second takes the place in turn once its woodcutting is 50; Third never (the kitchen, the
  only brewer). At the cap the party is for the raid, Rosenblood (808 XP a fight for the third, the pages) and the
  workers' combat · the chat · 12-02 · task 074 D.3
- A boss a character wins alone at the floor is a source of its drops like any monster; the market stands beside it,
  the cheaper wins · Alex, the chat · 11-27 · d86
- The raid is attended (it was to come last, 11-28): the Enchanted Fairy, Tue, Thu, Sat and Sun at 21:00 UTC, every
  window, by the party — for the queen's 3 points, the coins (the Enchanted Fabric at 1: the Cultist Cloak — Rosenblood's
  door, the cultist alchemist, level-40 armour; the Enchanted Rune at 150) and the third's combat; every fight is played, read again after 12-10
  [`party.raids`] · Alex · 12-01, 12-02, 12-04 · tasks 069, 071
- Not by the toll (5,000 gold a member an entry and again after a lost fight: about 30,000 a window): the raid
  waits for the Enchanted Potion as the way in; Third pays the toll once for the mushrooms. The toll's purse is 0
  unless Alex opens it [`raidGold`]; the raid is listed since 12-02 13:55 · Alex, the chat · 12-02 · task 072
- The raids' schedule and pool are read by a standing public poll, no token · Alex · 12-02 · task 071
- The God of the Sun is put off (king_of_the_sun 5, ultimate_rune 4): one Fire Shield opens it in the sim (91–93%),
  but an entry and each re-entry takes a `sonnengott_key` a member — the Baby Red Dragon's, 1 in 40, 40–55 h of
  potions a key; the 9 points are 1,600–3,500 fleet-hours. Again once the level-50 kit cuts the dragon's potions ·
  Alex · 12-16 (12-01: 0%, not attended) · tasks 069, 114

## The page and play by hand
- Nothing is done by hand on the page: the chat steers the fleet (the bank's marks ended with task 101, the rest
  with 109). **A control ever needed is a `stage.json` field** the chat edits at once: no page control, no Claude
  Code run · Alex · 11-25, 12-09, 12-14 · d76, tasks 101, 109
- The planner is the only writer of the queues; the hive, pins, helpers, 🔁, the queue editor and the Roadmap's
  suggestions are deleted for good · Alex · 11-18 · d3, d15
- A planner defect is answered by a fix, or by `git revert` and a restart, never by handing a character back · Alex ·
  11-18 · d15
- All five are the planner's; who is played [`on`] and the Priorities are `stage.json`'s (the chat's, on Alex's
  word); the page has no control · Alex · 11-19, 12-14 · d24, d47, d49
- `docs/ideas/` is Alex's pictures, kept out of git · Alex · 11-30 · 11-30 list, task 057

## The work
- No rewrite from scratch; the solution may be reworked whole and functionality removed · Alex, the chat · 11-18 ·
  d1, the goal
- Alex is asked only what is his: what the game is played for, what is spent, what is deleted for good; questions to
  him in one place (`docs/state.md`) · Alex · 11-20, 11-30 · d38, d39, the list
- One topic a chat; a topic stays in its chat while it lasts · Alex · 11-27 · the list
- Work goes on the branch `rework`, pushed to `origin/rework`; `main` is not moved until the rework is finished · Alex
  · 11-20 · d38, d41
- Alex restarts the service himself, after a task's report, and is told each time one is due; no alert is built for
  a stopped service · Alex · 11-20 · d16, d28, d38, d42, d44, d48, the list
- A task may run many processes side by side (the physical cores less four, under 40 GB, unnoticed by the service);
  scratch in `D:\Temp` · Alex · 11-22, 11-30 · d55, the list
- A read-only task may run in a parallel Claude Code session · Alex · 11-25 · d79
- Simpler and more direct: the model's roads do not choose between fine variants · Alex, the chat · 11-24 · d65
- No task is judged by the far end: a task is proven by its checks and, where days matter, a road of at most 14 days;
  `npm run check -- planner` only when the invariants' own code is touched · the chat · 11-27 · d86
- The outlook plays 21 days; nothing waits for it [`HORIZON_DAYS`] · Alex · 11-24 · d65
- The reads of the game past the service's own: the board watch every two hours (public, no token, kept raw on disk),
  the exchange's public poll; the service's daily leaders' read is off [`LEADERS`] · Alex · 11-21, 11-24 · d45, d59,
  d65, d67
- Of other players' tools only what the chat needs to analyse and decide is taken: the digest (`logs/digest/`, hourly)
  · Alex · 11-30 · 11-30 list, task 058
- A change of behaviour edits its area's `docs/arch/` file; what was measured or decided on a date goes in the task's
  report only; a docs task changes no code to fit the docs · the chat · 11-30 · task 056
- The planning chat keeps `docs/state.md`, `docs/decisions.md`, `docs/parked.md`, `docs/season-plan.md` and
  `stage.json`; Claude Code adds a task's row to `docs/tasks.md` with its report · the chat · 11-30 · task 059
