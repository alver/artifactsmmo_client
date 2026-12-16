# The planner: roles and the two orders

## The roles
- `DEFAULTS.roles` pins each character's role and lanes; the values are tabled in `docs/arch/planner/core.md`.
- The role is read in one place, `roles.ts roleOfCh`: `role`, or a fighter once a worker reaches its `fighterFrom`
  level of a skill (a mechanism of `types.ts RoleConfig`, pinned by nobody now); no `role`: neither (the made-up
  worlds), and such a character decides by today's rule alone (`ORDER.none`: first, today, fallback).
- A character's lanes come from `roles.ts rolesOf` (once a World, `rolesFor`); every character has combat.
- A craft goes to every character that pins it, a fighter too; a craft nobody pins to the highest level of the
  characters that are not fighters. `roles.ts crafterOf` is a craft's holder: the first character whose lanes carry it.
- A gathering lane pinned by several goes to the first worker that pins it (one owner a gathering skill), never to a
  fighter; one nobody pins to the highest level of the non-fighters that hold no gathering lane yet (else of them all).
- With `KITCHEN` on, alchemy nobody pins is nobody's lane, unless the current stage names it (`stage.ts alchemyStaged`):
  then it goes as any unpinned gathering lane (`docs/arch/planner/training.md`).
- A gathering lane nobody pins gets a second and a third gatherer while an open target behind it needs a live event.
- A fighter that holds a gear craft forges with it (rule `forging`) and trains it only in whole batches from the bank
  (rule `train`: a `train` item with `bank`, whose loop, `queue.ts runTrainCraft`, withdraws from the bank and never
  gathers or hunts — short, the item ends); its materials stay the workers' needs. `DEFAULTS.roles` gives no fighter a
  craft.
- The steps in flight at a restart end as they are; a changed role acts from the next decision.

## Before either order
- `decide.ts rank` is the order: a candidate the role forbids is no candidate; a role adds no scoring term.
- A bagful the full bank refuses crafted where it is (`bank.ts bagStep`, rule `bag`), the tidy (`bank.ts tidyStep`, then
  the delete step `deleteStep`, rule `tidy`) and then the cut (`bank.ts cutStep`, rule `cut`) go before any rule of any
  role (`docs/arch/planner/bank.md`); a fighter tidies only pieces of a gear craft it holds.
- A target with an event gate is never a step (`docs/arch/planner/events.md`); with no bank slot free and nothing to
  tidy, a step that would bring a new code is no candidate (`docs/arch/planner/bank.md`).
- Today's rule (how a tier picks: fit, then points per hour) is told in `docs/arch/planner/core.md`.
- A character behind a paid way decides as at its bank (`reach.ts homed`, the first line of `rank`): it stands where no
  free route leads to a bank (the island), the way back's fares in its pocket or reserved by the step it runs or just
  ended (`reach.ts backOf`, `Step.toll`) — the World of its decision, and of the others' view of it, has it at the bank
  its reset goes to (`homeBankOf`), so no rule's candidate is dropped for where it stands: a craft, a purchase, a piece
  the bank feeds, a cook, a bid. Its step's hours carry the walk back (`waySec`; a tolled step's round trip holds it);
  the fare is its pocket's, paid once by the reset whatever step follows, so no candidate is priced for it. With no
  better candidate it gathers there as before. Without the way back (an empty pocket, a key): no candidate from there.
- A place behind an achievement waits for it: a tile whose access asks `achievement_unlocked` of an achievement the
  account has not done is no place (`reach.ts nearestSpot` passes it over: no kill, party, need, kit or stock there),
  and its targets carry the achievement's gate whether or not a free route reaches the tile (`targets.ts placeGates`).
  Done by the achievements' read, it opens at the next decision.
- A bank behind an achievement that is done (the island's, `secure_the_island`: `reach.ts openBanks`) is a bank for who
  stands on its side, never a reset's from the mainland. From there (`reach.ts stayOf`, the character's real place under
  `homed`) that side's kills and gathers are reached by its free route — no toll, no bag's fare, a step of the usual
  chunks, the fallback's node among them; the runner banks at it and no deposit sweeps the way back's fare from the pocket
  (`docs/arch/runner.md`). A step on the other side is decided as at the mainland's bank, as above: the pocket pays the way
  back once. From the mainland a step there withdraws both fares (the way in, the way back for the pocket). So a fare is
  paid when the work changes sides, never a bag.
- A fighter's candidates: no gathering, supply-gather or filler step; an objective only a kill; its supply leaves are
  `src:` kills; a level is combat, or its own gear craft where a need asks it; a `gear:` craft only of
  its own craft and of a piece a fighter needs or a tool.
- A worker's candidates: never a combat level or a kill objective; a filler only inside its lanes; a work outside its
  lanes (`Candidate.out`) is left out of today's rule only; a `src:` kill it is admitted for, within the guards below.

## A fighter's order
The why starts "fighter"; the rule's id is `ORDER`'s and the step's `Step.reason.rule`.
1. `first` — "fighter, first: …": an achievement on `config.first` in reach, by today's scoring.
2. `market` — "fighter, the market: …": the market's best purchase (`docs/arch/planner/money.md`), then a bid for a code
   the stage's `bids` lists, then an offer of one its `offers` lists (`docs/arch/planner/bids.md`), only while no worker is on.
3. `party` — "fighter, the party's first kill: …": a boss a listed achievement asks, as soon as the party passes
   (`party.ts partyChoice`, `docs/arch/planner/party.md`); not ahead of `first` or `market`. A party that waits (its
   keys, its runes' gold) is no step: the step taken says "; the party (<boss>: <members>) waits: …"; a boss whose room
   waits for an achievement has no party, and where that alone keeps the fighter out (its other gates met: the door's
   cloak held) the step says "; the party (Rosenblood) waits for clean_the_lab (0 of 100)" (`party.ts partyGated`).
4. `wall` — "fighter, at its wall (<level>): …": at its wall (`gear.ts wallsOf`: a wall at its own level, its pieces not
   made), its wall pieces' drops, also at 0 XP; in its own decision those pieces' materials do not wait for a merchant
   (`docs/arch/planner/needs.md`).
5. `forging` — "fighter, forging: …": a fighter that holds a gear craft — a `gear:` craft the bank feeds of a piece a
   fighter needs or a lane holder's tool, or the craft level such a piece asks; today's scoring.
6. `need-kill` — "fighter, a need's kill: …": a `src:` kill leaf of a parent on a fighter's road — gear work (a), the
   road's consumables, by any parent the leaf serves (`supply.ts SupplyNeed`'s `via`, `Candidate.road`; a craft's
   training is none) — not of its own XP pick's monster, and only when no worker that is on is admitted and reaches it
   (`workerHunts`); or `src:tasks_coin`, only where its held monsters task's monster is its XP pick
   (`docs/arch/planner/tasks.md`). Either fighter's piece counts: a fighter hunts for the other's piece too.
   `train-kill` — "fighter, a training's kill: …": with `TRAIN_HUNT` on only, a training's kill leaf, whoever else is
   admitted.
7. `train` — "fighter, a batch from the bank: …": its gear craft's train step whose batch the bank covers (its `train`
   work `bank`), when no rule above took a step.
8. `party` — "fighter, the party, the boss every member's pick: …": after the first kill, in the XP pick's place while
   the boss is every member's XP pick, its potions paid (the stage's third's pick is not asked).
9. `xp-pick` — "fighter: the XP pick: …": the combat level's candidate — `pickMonster`'s monster, a chunk; its bonus
   (×1.25) holds an open objective's monster, the held task's and a road need's `src:` kill monster (by the fighter's
   own `pickSource`), so within 25% of the pick's rate their kills and drops come along; where the pick's potions are
   held for better works, the pick of the gear alone (`docs/arch/planner/food.md`).
10. `free` — "fighter, no fight admitted: …": below the cap, with no step above and no XP pick (no admitted fight gives
    XP): `rank(name, world, true)` — today's rule over the whole list, kill objectives included, the role's filters off,
    its task visit and coins candidates kept. A kill objective's materials, a tool's kill materials and their coins reach
    a fighter below the cap only here.
- A fighter's kill step then starts with a visit to the tasks master where its task asks one
  (`docs/arch/planner/tasks.md`).

## A fighter at the cap
A fighter whose combat level is the cap (the atlas's `xpNeeded` length, 50), in whichever stage is in force: the why
starts "fighter, at the cap"; the step's `Reason.cap` is set and the page lists `ORDER.cap`. It stays a fighter — a
fighter's candidates only: no gather, no smelt or craft but the gate's and a listed training's (rules 4b, 4c), no worker's
leaf, no filler; it has no XP pick, so the no-XP guard has nothing to guard. Its order:
1. `first`, `market` (only while no worker is on), `party` (the raid, a listed boss's first kill), as above; an event
   that can still pay is the interrupt's, as for anyone. The wall, forging and a batch from the bank are not its rules.
2. `kit` — "fighter, at the cap: the kit's kill: …": a `src:` kill leaf, and the tasks coins, of a listed piece
   (`Candidate.staged`), of a tool (`tool`), of the training a listed piece waits on (`gate`, rule `gate`'s leaves), of
   the raid's kit and of a spawn's stock (`kit`: `train.ts raidKitParents` and `consumables.ts eventStockParents` are a
   capped fighter's parents too, their kills alone its candidates — the chicken for the eggs); today's scoring, the
   kit's unscored leaves by key. The coins rule 2 asks are its own leaf: they wait for nothing below.
   - The kit is dated: a raid's leaf whose window is open or opens within `RAID_SOON_H` 36 h (`Candidate.kit` 2) goes
     before every other leaf of the rule; further off it stands with them, after a scored one. Next, a kill at a monster
     whose stock was brewed for this fighter (`Candidate.stocked`: the hunter of `consumables.ts stockPlans`,
     `docs/arch/planner/events.md`): the stock does not wait in the bank.
   - First the level: a listed piece whose craft level does not stand yet (its crafter under the recipe's level) is no
     parent of a capped fighter's decision — no kill, coin or gather of it is asked; only its gate (the training's
     leaves) and, one gate ahead, its kills (rule 4a). Once the level stands its bill is asked. An event's drop of it at its spawn is the event's
     (`docs/arch/planner/events.md`: the demand counts it whatever the level, and the spawn's stock with it).
   - Among the gates, the craft more listed pieces wait on first (`Candidate.gate`: the count of asked pieces its
     gating craft holds back): in rules 2, 3, 4 and 4b a gate's leaf whose craft holds back fewer than another gate
     that has a leaf here waits (a listed piece's, a tool's or an objective's leaf is not held back). A gather never
     holds a kill back: in rules 2–4 a later gate's kill waits only behind an earlier gate's kill (`killTop`), never
     behind its gather or smelt; rule 4b's gathers wait behind every leaf of the gate ahead (`gateTop`). With only
     gathers open at the gate ahead, the hunter hunts for the next gate first, then gathers.
   - With the stage's `gateOrder` (`docs/arch/planner/stage.md`) the list replaces the count (`stage.ts gateRank`: the
     first on it the highest, a craft off it after them): the first craft on it still under its gate goes first. A craft
     on the list is under its gate when a listed piece it makes waits on a level above its holder's, up to the stage's
     number, asked or not (`train.ts stageGates`; its training carries the asked pieces' best score, `trainScore`); in rule
     2 a later gate's leaf waits though it serves a listed objective too (rule 3 takes it).
3. `objective` — "fighter, at the cap: a listed objective's kill: …": a kill or drop objective it is admitted to, and a
   kill leaf of a listed objective (`Candidate.obj`: an `ach:` parent); today's scoring.
3a. `farm` — "fighter, at the cap: the farm: Goblin Priestess with Second and Fourth (First leads; …)": with the stage's
   thirds listed, a listed boss after its first kill farmed with them (`docs/arch/planner/farm.md`) — under the kit and a
   listed objective, above every rule below.
4. `train-kill` — "fighter, at the cap: a training's kill: …": the other trainings' kill leaves (`Candidate.train`), and
   the coins any other bill lacks.
4a. `ahead` — "fighter, at the cap: a kill one gate ahead: …": a listed piece whose only craft level short is the gate in
   hand (`train.ts oneGateAhead`: its lane the stage's first gate, its level the gate's; no other level of its chain short)
   offers its `src:` kill leaves — on a bank of their own, no craft, coin, purchase or gather of it — below rules 2–4: no
   kill of a gate, a training or an objective waits for it, only the gathers and the task ("… Hellhound Collar: 24 actions
   short for Cultist Cloak for Fifth (…) (gearcrafting 39 → 40 in hand) …"). Its monster's stock is asked with it
   (`docs/arch/planner/events.md`).
4b. `gate-gather` — "fighter, at the cap: the gate's gather: …": a gather or a smelt (a bar, a plank: mining or
   woodcutting) leaf of a listed piece (`staged`) or of the training a listed piece waits on (`gate`) that its own
   skill allows; today's scoring. Never a lane's gather, an objective's, a cook's, fishing or a filler.
4c. `train-gather` — "fighter, at the cap: a training's gather: …": a gather or a smelt (mining, woodcutting) leaf of a
   training the stage's `train` names that its own skill allows ("… Mithril Ore: 761 actions short for weaponcrafting 45 → 46
   …"), still short after its lane holder's step in flight (the leaf's short counts the others' steps); no gate's leaf (rule
   4b's), none behind a fare; today's scoring. The holder keeps its own leaf (the workers' guard below reads the gate's
   alone): the two gather the same need, the bank counts both. It levels no skill for it (mining 39 at the Mithril Rocks of
   40: no candidate). Never fishing, a cook's, a lane's fallback.
4d. `train-ahead` — "fighter, at the cap: a training's kill ahead: …": a kill leaf of the levels after the one in hand of a
   training the stage's `train` names, to the stage's number, on its picked recipe (`train.ts nextParents`,
   `docs/arch/planner/training.md`: "… Demoniac Dust: 688 actions short for gearcrafting 49 → 50 (Mithril Platelegs ×36) …"),
   on the bank every other parent of its decision leaves (the bank's units once across the levels); the stage's gateOrder
   first. Below every gather (4b, 4c): only the task waits for it. No gather, coin, purchase or fare; no event's drop (a
   spawn's demand asks it to the number, `docs/arch/planner/events.md`); a kill no capped fighter is admitted to: none.
5. `task` — "fighter, at the cap: its task: …": its monsters task, the standing work — the held task's kills a chunk at a
   time, turned in, the next taken (`docs/arch/planner/tasks.md`; its cancel rule holds), with no parent short.
- Nothing of these (no task it can work or take): the free pass, "fighter, at the level cap: …".
- The party's boss after its first kill (rule 8) asks every member's XP pick, which a capped fighter has none of: with the
  stage's thirds listed it is rule 3a's, else left as it is.

## A worker's order
The why starts "worker"; the rules are applied in this order (`decide.ts rank`, the worker's branch).
0. `isle` — "worker, on the island: …; stays on the island: 1389k of 1778k HP cooked, the next offering 00:00Z": on the
   island with its bank open (`reach.ts stayOf`), a gather of a listed objective (the stage's `achievements`) whose tile its
   free route reaches there — it stays bag after bag, banking at the island's bank, ahead of every rule below. It sails home
   for dated work (the day's offerings, the raid's kit and way in, a spawn's stock: rule 4's `dated`) or a cook while the
   bank's cooked food is under `config.ts COOK_HOME` (half) of the fighters' burn of a day (`Fed.day`; the cook's why ends
   "; sails home: the cooked stock 303k under 889k"); at home the cook ahead (rule 4) cooks to the day before it sails out. With
   the island's bank shut, or no such objective: the order below as it was. Such a worker is no buyer of the market's bids
   and offers (`market.ts buyer`).
- The stage's third (`stage.json` `party.third`) takes the party's step only when a fighter member's decision pulls it
  (`docs/arch/planner/party.md`): its own decision has no party rule, and after the party's step it decides by this
  order again. The farm (rule 3a) pulls a listed third only from a step it stands above (`docs/arch/planner/farm.md`).
1. `market` — "worker, the market: …": the market's best purchase (`docs/arch/planner/money.md`), then a bid for a code
   the stage's `bids` lists, then an offer of one its `offers` lists — the nearest worker that is on and in no party
   (`docs/arch/planner/bids.md`).
2. `cook` — "worker, the stock first: supply: …" (`KITCHEN` on): `consumables.ts stockCook`'s food behind a fighter —
   a fighter's running fight step rests or takes too little food, and the bank's raw makes a food it eats that this
   worker may cook; the most healing first, a chunk of crafts (`docs/arch/planner/food.md`).
3. `fed` — "worker, a piece first (the bank holds its materials): …": a `gear:` craft of its craft that the bank feeds,
   of a piece on the stage's `pieces` — or of any piece while the cook (4) would run ahead; today's scoring, a piece
   with no score by its key.
4. `cook` — "worker, the stock first: supply: the kitchen: …": the cook ahead — while the bank's cooked food, in HP, is
   under the fighters' burn of a day (`consumables.ts fedNeed`, `Fed.day`), the raw of every food a fight of theirs
   eats, the most healing first, not a food `stage.json`'s `noCookAhead` names; a food whose `mat:` cook is blocked is
   passed over for the next. With dated work of its own (the day's offerings, the raid's kit or way in, a spawn's stock:
   rule 7's), that goes first, and the gate (5) and the tool (6) wait behind it as behind the cook.
5. `gate` — "worker, <lane> <level> → <level> for the <piece>: …": no cook — the craft level an asked piece (made, not
   bought) waits on, up to the stage's number: the holder's train step whose batch the bank covers, else the
   training's leaves (any worker), else the holder's own train step; the why names every piece it gates
   (`docs/arch/planner/needs.md`). With the stage's `gateOrder` the training's leaves are the first gate's: a later
   gate's leaf waits while the first still under its gate has a leaf this worker can take (its own lane's too); a lane
   holder's batch from the bank still goes first. The order moves the free hands only: the holders keep their train steps,
   their gathering lanes and their dated work.
6. `tool` — "worker, a tool: …": a lane holder's tool — its `gear:` craft first, else every leaf of its chain (a
   material, a purchase, its coins, a kill the worker is admitted to: `Candidate.tool`); today's scoring.
7. `fed` — the day's alchemy offerings' leaf first ("worker, the day's offerings: …", `Candidate.offer`, by its key; the
   raid's kit's the same way), then, for the brewer of a spawn's stock, its brew and plants ("worker, a spawn's stock: …", "… a spawn's belt: …",
   `docs/arch/planner/events.md`: dated work, before its fishing lane);
   the cooking holder below the stage's fishing (`pick.ts noHunt`): its fishing to the stage's `gathering.fishing` on
   the node that gives it the most fishing XP an hour at its level (`pickNode`), a chunk a step, whatever the kitchen's
   stock holds ("worker, the fishing lane: …"; the fish is banked, the cook cooks it); else a listed piece or its leaf
   (`Candidate.staged`; the cooking holder's only a craft), a bag's piece or leaf (`Candidate.bag`) — "worker, a piece
   of the stage's set: …" / "worker, a bag: …"; today's scoring, the unscored by key.
8. `train` — "worker, a batch from the bank: …": its gear craft's (or the stage's alchemy) train step whose batch the
   bank covers.
9. `need` — "worker, a need: …": with `GEAR_FIRST` `all` or `pick`, weapons and armour of the fighters' road
   (`Candidate.gear`: gear work (a) of a piece that is no tool, the craft level such a piece asks, a craft's training
   and its leaves; an event's stock of potions for the capped fighters, `stock:<potion>`
   (`docs/arch/planner/events.md`); with `KITCHEN`, the road's food need — the cook of the bank's raw, no field leaf; with `pick`, the
   consumables of a fighter's XP pick of today), today's scoring, then its own train step the bank does not cover (it
   sources what the bank lacks); with `off`, every need (`Candidate.need`) in this one tier.
10. `need-cons` — "worker, a need (consumables): …": only when `need` has none (not with `off`) — the other needs of
    the road, its consumables.
10a. `farm-kit` — "worker, the farm's potions: …": their brew and leaves (`docs/arch/planner/needs.md`), by key.
11. `short` — "worker, done within 6 h: …": an objective whose achievement completes within `WORKER_SHORT_H` 6 h of
    its work (`bundle.ts achHours`), any lane, never a kill — or whose one craft or purchase the bank feeds whole now
    and ends it (`wholeNow`: the two Diamonds of the banked stones, which `achHours` prices from the field).
12. `craft-ahead` — "worker, craft to <N>: …" / "worker, the kitchen to <T>: …": its gear craft (or the stage's
    alchemy) to `train.ts craftTarget` (`docs/arch/planner/training.md`); with `KITCHEN` and its cooking lane, beside it
    its fishing and cooking to the next food tier (`consumables.ts nextFoodTier`); the lane whose level candidate scores
    best, none scoring: the gear craft.
13. `today` — "worker: …": today's rule over its candidates inside its lanes (a work of no lane — a task, a trade —
    included; a kill or drop objective's needs and an event's rank here); `first` when an ⭐ achievement is what it
    takes; `fallback`: a gather in its own gathering lanes.
13a. `lone` — "worker, its free hours: combat 40 → 50: Goblin Guard, 123 XP a kill …; nothing asks its Maple Wood (27,071
    banked); fed from the cooked stock above the fighters' day: 0k of 70k HP": in the fallback's place alone, under the cap, its
    fallback's lane at the stage's number and its product asked by nothing — or asked, inside the stage's `lone` hours of the
    day: "…; 1.5 of 4 h today (the stage's lone)" — its XP pick alone (`docs/arch/planner/farm.md`).
13b. at the cap, in 13a's place (its test) — "worker, at the cap: a training's kill ahead: …": the capped fighter's kill rules in
    their order (2, 3, 4, 4a, 4d; `decide.ts rank`'s `asCap` pass), never their gathers, coins or task; a leaf shared as theirs; a
    way in as the farm counts it (no cloak left: no candidate there); fed as 13a; inside 13a's count. Still a worker (`farm.md`, `events.md`).
- No fare for filler: a paid way is taken for what asks it — an objective, a need, a training, a stock. The fallback's
  node is one no fare stands before (the maples, not the island's palms: `pick.ts pickNode`); a filler achievement's step
  behind a fare is no candidate; a capped fighter's standing task (rule 5) whose monster is behind a fare is cancelled
  for a bank coin as one it is not admitted to ("… is behind a fare, which the standing task does not pay"; no coin: no
  candidate) — the coins a bill asks still take the fare. A worker on the island, its way back held, takes its fallback as at its bank.
- No step for food alone (task 061): no worker and no fighter takes a kill or a gather for the fighters' food, in any
  rule — a food's parent opens no field leaf (`docs/arch/planner/food.md`); the cook steps (rules 2, 4, and the road's
  food need in 9) cook what the bank holds.
- The cooking holder's lanes share its hours (task 061): below the stage's fishing, its fishing and each of its own
  trainings under the stage's numbers (the gearcrafting train step, the stage's alchemy: its batch and its plants) take a
  turn each by the chunk of the World's clock (`CHUNK_SEC`), in that order (fishing, then its trainings by name); in a
  lane's turn the other two lanes' steps — their train step, the gate's, their leaves, the fishing — are no candidates,
  so its fishing goes ahead of the gate in its own turn; a lane with no step passes its turn to the next.

## The guards
- No XP, no fight (`decide.ts noXp`; task 035): while a fighter has an XP pick, a candidate whose work is a kill this
  fighter gets no combat XP from (fight XP's gap rule: more than 10 levels above the monster) is no candidate of rule
  `first` or `need-kill` / `train-kill`, whatever asked — a training, a need, an objective, a task; the next rule is
  taken, down to the XP pick, which never fights such a monster (`pickMonster`). The wall rule's drops are exempt,
  the free pass and a fighter at the cap (no XP pick) are not guarded, and a party counts its XP at its average level
  (`docs/arch/planner/party.md`).
- A no-XP drop no worker is admitted to has no hunter of ours: the market may buy it (`docs/arch/planner/money.md`),
  else a training takes its next recipe (`docs/arch/planner/training.md`).
- A worker hunts a `src:` kill it is admitted for, but not a monster another fighter's XP pick fights now (`along`: each
  fighter's pick with its road kills in its bonus — the drops come along), nor, with `TRAIN_HUNT` on, a training's kill
  a fighter that is on is admitted to; it wears, drinks and eats as any fight step.
- The capped fighter is the hunter (task 077): a worker takes no kill leaf of a capped fighter's rules 2–4 (a listed
  piece's, a tool's, a training's, a listed objective's, the raid's kit's, a spawn's stock's) that a fighter at the cap
  that is on, free (in no party: no party step running; on no spawn's trip: `World.away`, the runtime's queues) is
  admitted to and reaches, whatever `TRAIN_HUNT` says, and no tasks coins while such a fighter is on (`train.ts
  capHunters`); `train.ts supplierSec` prices such a kill at that fighter's seconds, and a train step sources none of it
  inside its loop (`docs/arch/planner/training.md`). At an event's spawn it goes first while it is free to come,
  and the workers follow it only for a training's or a listed piece's drop it leaves (`docs/arch/planner/events.md`). The road's other consumables' and the bags' kills stay the workers', as do
  the cooking holder's rule and one hunter a drop, among the workers, for what no capped fighter takes; so do the kit's
  gathers (the glowstem, the algae, the nettle, the sunflower) and its brews.
- The gate's gathers are the capped fighter's: a worker takes no gather or smelt leaf of a listed piece or of
  a gating training that the skill of a fighter at the cap that is on allows (`decide.ts capGather`); it goes back to its
  lane. A listed training's gather (rule 4c) is no gate's: its lane holder keeps it beside the capped fighter. At an event's spawn the capped fighters are the first members (`docs/arch/planner/events.md`).
- One hunter at a stock's monster (task 093): a capped fighter takes no kill leaf at a monster of `consumables.ts
  stockPlans` whose hunter is another that is on, in no party and on no trip — the stock is brewed for the hunter.
- One hunter a drop (task 048): a worker's kill for a listed piece's drop (`Candidate.staged`) is the worker's that
  makes the drop in the fewest seconds (`pick.ts dropSec`, its own `pickSource`; a tie to the name; the cooking holder
  below the stage's fishing aside); a slower one takes it only when each of its lanes stands at the stage's number.
- The cooking holder hunts nothing (`pick.ts noHunt`; task 048): a worker that holds cooking, while the stage names a
  `gathering.fishing` level its fishing is below — no kill leaf, no tasks coins.
- Fishing is its holder's alone (task 061): a worker without the fishing lane takes no fishing objective and no fishing
  leaf (`decide.ts fishOut`).
- A worker takes the tasks coins (`coinCand`) only while no fighter's held task is that fighter's XP pick, and not the
  cooking holder.
- A fighter's weapon stays a fighter's (`stock.ts setPoolOut`, set in `decide.ts`; task 033): a worker's pool leaves out
  every piece that an on fighter's (below the cap) solved set for its XP pick holds and the fighter does not own, and a
  banked pearl while a fighter lacks one; a fighter's pool leaves out a banked backpack while a worker that is on wears
  none (`wears.ts lacking`). Shortcut: a road need's kill monster is not in that pick's bonus. The executor's own solves
  (`exec.ts freeQty`) do not read it.
- A fighter's copy of a listed piece stays the fighter's (`World.hand`, `docs/arch/planner/needs.md`): a worker's pool
  leaves out the copy it hands over (its fights solved without it; one admitted only with it is no candidate) and the
  bank's copies handed to a fighter, a fighter's pool the bank's copies handed to another; a worker's step carries them in
  `Step.off`, which its reset leaves in the bank.
- The forward model decides through `decide()` (`forward.ts`), so every rule and guard holds on the roads.

## On the page
- A hero card's Why (`HeroCard.tsx`) lists `decide.ts ORDER` of its role (a fighter at the cap: `ORDER.cap`), each rule
  with its label, and marks the rule that took the step; a tidy or a cut step shows one line instead.
- `ORDER`'s worker list follows `KITCHEN` (the `cook` rule, `need`'s label) and `GEAR_FIRST` (`need` and `need-cons`,
  or one `need`).
