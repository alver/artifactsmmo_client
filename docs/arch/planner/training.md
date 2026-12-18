# The planner: the crafts' training

## The target
- A gear craft is trained to `train.ts craftTarget(world, lane)`: with a stage that names crafts, the stage's number
  (a gear craft it does not name: 0, not trained — `docs/arch/planner/stage.md`); else the highest fighter's (on)
  combat level + 5, down to a multiple of 5, at least `WORKER_CRAFT` 30, at most the level cap.
- The lanes trained (`train.ts trainLanes`): the three gear crafts, and alchemy where the stage names it (below).
- No level candidate of a trained lane goes past the stage's number (`decide.ts levelCand`, `stage.ts stageCraft`).

## The training parent (`train.ts trainParents`)
- `by` (season 10's walls, `docs/arch/s10.md`): the caller's target and score for a lane, its kills priced at whoever hunts
  them (`trainPick`, `trainPlan`, `supplierSec`'s `any`); absent, `craftTarget` and `trainScore` as below.
- A trained lane whose holder (`roles.ts crafterOf`, on, with a role) stands under the target has its next level as a
  parent of supply, `train:<lane>`: the picked recipe's materials for the runs the level still takes, recycling's
  return off (`xp.ts recycleReturn` ÷ the materials, by expectation), each at least one run's (the return comes after
  the craft: a level's last run asks its whole recipe).
- While the holder runs a train step, every other character supplies that step's recipe for what is left of the level
  after it (`trainPick`'s `fixed`); the runtime's World counts the step's runs left (`state/planner.ts`).
- Its score is no new term (`trainScore`): the best of the fighters' combat bundles, the lane's own bundle and a gear
  need whose piece asks the craft above the holder's level; a craft the stage's `gateOrder` puts under a gate (a listed
  piece waits on its level, asked or not: `stageGates`) carries the best asked piece's. None scores: no parent, and the worker's rule
  `craft-ahead` still trains it — on what the bank happens to cover alone (past the gates no piece waits on a level).
- A craft the stage's `train` names (below) with no score above stands on a floor (`LISTED_SCORE` × `stage.ts gateRank`): its
  parent ranks under every scored need, the stage's `gateOrder` first among such trainings — its kills the capped fighters'
  rule `train-kill`, its gathers, bars and planks the workers' rule `need`.
- The levels ahead (`train.ts nextParents`): a craft the stage's `train` names, its holder on and two levels or more under
  the number, has one more parent, `next:<lane>`, a capped fighter's alone: the kill drops (no event's) of its levels after
  the one in hand on the picked recipe, to the number, recycling's return off ("gearcrafting 49 → 50 (Mithril Platelegs
  ×36)"); its leaves are opened on the bank every other parent leaves (the steps in flight past what those ask), its score
  the listed floor (the gateOrder first). Its kills are rule `train-ahead` (`docs/arch/planner/order.md`); no gather, coin,
  purchase or fare of it.
- Its leaves are needs of the fighters' road on the weapons-and-armour side, never a fighter's road kill
  (`Candidate.road` leaves `train:` out); who takes them: `docs/arch/planner/order.md`.
- A craft level an asked piece waits on ranks as that piece: `docs/arch/planner/needs.md` (the gating craft).

## One picker (`train.ts trainPick`)
- It names the recipe for the parent and the train step (`Work.train.code`), which the train item's loop crafts
  (`queue.ts loopPick`).
- Its candidates: the lane's recipes at or below the holder's level that give XP and that the loop recycles
  (`xp.ts trainRecycles`): of common stuff (`xp.ts autoRecyclable`: no rare ingredient — a crafted one is rare only when
  one of its own is, so the Royal Skeleton set and the Greater Dreadful Amulet train), or holding a coin's material (a
  Tasks Trader's cure, crystal or fabric, or a piece made of one: the Skull Wand, the Dreadful Staff, the Greater Dreadful
  Staff, the gold tools) where the game recycles the product (the catalog's `recyclable`); a recipe whose only rare
  ingredient is a gem is none. Alchemy's products are banked instead.
- The stage's `train` (`stage.ts stageTrain`, `docs/arch/planner/stage.md`): while it names the craft, from the level the
  first listed recipe is craftable at, the candidates are the list's alone, whatever `trainRecycles` says of them — the
  picker's own order among them (the cover, then the rate). A craft the field leaves out, or a holder below every listed
  recipe's level: the candidates above.
- A listed recipe's product is recycled wherever the game recycles it (`trainRecycles(code, listed)`), a rare ingredient
  counted as spent; a listed tool's first copy is kept for its lane's holder while the fleet holds none (`TrainPick.keep`,
  on the work and the item: the loop recycles only past it, the next reset banks it).
- None of the list can be made now (a bill out or with no price: the Dark Essence behind the cloak): the pick is the first
  such recipe of the list, with what it waits for (`TrainPick.waits`) — never a recipe off the list. A listed recipe whose
  event's drop is short of a batch is no candidate (below) and gives no pick; the Stage card's row says what it waits for
  (`train.ts trainLine`): "48 → 49: Mithril Platelegs (1604 XP a run) — Lizard Eye 1 of 10 for a batch: the Bandit Camp's
  drop, waits for its spawn". Its materials stay the
  parent's leaves; no train step without a batch the bank covers; not for `only` (an event's demand, a bid).
- A listed training buys only what the stage's `bids` lists: its other leaves are no need of the market (`decide.ts`).
- A run spends its materials less recycling's expected return (`xp.ts spentShare`): a common one `recycleReturn` ÷ the
  materials back; a rare one (the coin's cure or crystal, a gem) counted as spent. Such a run costs its coins whole: the
  Skull Wand and the Dreadful Staff 8 (a Jasper Crystal), the gold tools 16 (two Magical Cures); the bank gets back what
  recycling happens to return.
- A coin recipe's coins are a supply at a task's seconds (`docs/arch/planner/tasks.md`), the capped fighters' while one is
  on (`docs/arch/planner/order.md`); its cure or crystal a worker's trade from the bank's coins.
- It takes no recipe it cannot make now: a direct material that is an event's drop (its source gated on an event, the
  Gold Sword's Demon Horn) is to be had only while that event is up or the bank covers the batch's need of it; else the
  recipe is no candidate and the picker takes the next. None left: no parent, no train step, no block.
- At a spawn, the event's demand is the training's road on its drop (`train.ts trainRoad`: the picker among the recipes
  that take the drop, its event taken as up — `trainPick`'s `only`): the drop for the runs to the craft level an asked
  piece waits on (the gate), else, a craft the stage's `train` names, to the stage's number, else for the level in hand,
  less the bank's (`docs/arch/planner/events.md`). After the
  visit the bank covers a batch and the event recipe, covered, goes first (rule `train` or `gate`).
- Its rate: the level's XP over its hours — the bill (`supply.ts billOf` priced by `train.ts supplierSec`) and the runs
  (`CRAFT_SEC` the craft and as much the recycle; the craft alone for a banked product).
- A run's XP is `xp.ts craftXpOf` × (1 + 0.1% a point of wisdom) of the set the holder crafts in — `reach.ts craftWisdom`,
  jobGear's craft set on its pool with its worn pinned artifacts (the journal's runs of 12-06/07 fit it to 0.2%): in the
  picker's rate and runs, the training parent's bill, `bidsOf`'s count, `trainRoad` (an event's demand), the train step and
  the forward model's train and craft steps. The why's "(1213 XP a run)" is that XP.
- `supplierSec`: a field action at the seconds of whoever supplies it under this task — a kill at the quickest fighter
  at the level cap that is on, admitted and reaching it (it is the hunter, `docs/arch/planner/order.md`), else at the
  quickest such worker (a fighter with `TRAIN_HUNT`), a gather at its lane's holder; the bank's stock is free. Tasks
  coins at a task's seconds (`docs/arch/planner/tasks.md`). The hunters a train step leaves a kill to: `train.ts
  capHunters` (at the cap, on, free — in no party step, on no spawn's trip —, admitted, reaching; the quickest first).
- A kill none of them makes has no fleet price: the bill takes the drop's fair ask inside the purse
  (`market.ts marketQuote`), else the recipe is no candidate. A World whose characters hold no role prices by
  `supply.ts fleetSec`.
- A recipe whose batch the bank covers goes first (the loop's batch: half a bag of direct materials, or the level's last
  runs), so banked materials are used before the choice moves; then the rate, the fewer materials, the code.
- The bank a craft the stage's `train` names may count (the cover, the train step's runs and withdraw): the bank less what
  the listed trainings before it on the stage's gateOrder take in their level in hand (`train.ts heldBefore`: their
  picker's materials) — the axe's step leaves the Dark Essence the ring's level holds, the ring's the platelegs' Lizard
  Eyes. Without a gateOrder, or a craft off the list: the whole bank.
- Among the recipes within a tenth of the best rate (the same cover), one the fleet will use goes first
  (`stage.ts usedPotions`).

## The train step (`train.ts trainPlan`)
- `runs` of the picked recipe within its level: what the bank covers when that is a batch or more — the crafts, the
  recycles and a bank trip a batch; else about a chunk (`CHUNK_SEC`): the runs the bank covers free and those whose
  shortfall the crafter sources itself, at its own seconds.
- None without a run the bank covers (the picked recipe's direct materials for one run): the supply is the fleet's —
  the training parent's leaves, rule `gate` where a piece waits on the level — and the holder takes the training at its
  next decision once a run is covered.
- None when the crafter cannot source a shortfall itself: that is the fleet's work. A trade (the Tasks Trader's cure)
  and its coins are never sourced inside the loop: with such a shortfall the step is the runs the bank covers.
- A kill a capped fighter is the hunter of (`capHunters`) is never sourced inside the step: a direct material that is
  such a drop, or one craft above one, counts the bank's units alone, so the runs are those the bank covers and those
  whose shortfall is the crafter's own gather or sub-craft; the drop stays the training's kill leaf (the capped
  fighter's rule `kit` where a listed piece waits on the level, `train-kill` otherwise). The step's work carries those
  codes (`fleet`: the loop never sources them) and its why says "…; Cyclops Eye: the hunter's (First)". With no such
  fighter (none on, all in a party or on a trip, none admitted) the crafter sources the kill itself.
- The step's work carries the level's XP an hour (`xph`, the picker's rate): the loop's craft set pays at it
  (`docs/arch/runner.md`).
- A train step that ends with no unit because its material went between the decision and the craft (the train item's
  "— the fleet supplies it") writes no block and no strike; such a block standing at boot is dropped
  (`state/planner.ts dropCraftStalls`, a raw line each).
- It is `planLevel`'s gear-craft branch, also for the level a needed piece asks; it compiles to [reset, a `train` item
  with `code` and `runs`] (`compile.ts itemsOf`).
- The forward model's train step takes the batch from the bank, less the share recycling returns (`spentShare`), and
  gives its runs' XP, crafts and recycles; a product it does not recycle (a kept tool's copy too) is banked, as in play.
- The train loop recycles the product `trainRecycles` names (a listed recipe's: the item's `listed`, less its `keep`), else
  banks it (`state/queue.ts runTrainCraft`, `trainSpare`).
- The far road (`cost.ts hoursToLevel` past the next level, a bill's gated roads) is the atlas's `craftTrain` ×
  `config.craftK`, `config.craftAbove40` a level from 40; a measured `level:<lane>:<L>` replaces it.

## Alchemy, a lane
- Where the stage's `gathering` names `alchemy` (`stage.ts alchemyStaged`; `stageCraft` gives its number) it has a
  holder (the workers' highest alchemy, `roles.ts rolesOf`) and is trained as a gear craft is, to the number and not
  past it; the fallback never gathers it.
- It is brewed in bulk from the bank: the picker takes the recipe whose whole chain gives the most XP an hour (its
  plants at the holder's gathers, a drop at a worker's kill, else the market's quote).
- The products are banked, never recycled: the party's stock (`docs/arch/planner/party.md`).
- Its training parent is the holder's alone: its plants are the holder's to gather; a kill drop of the chain too,
  though priced at the quickest worker (a shortcut in `train.ts`).
- `planLevel` gathers instead only where a node's XP an hour beats the brewing chain's.
- The runtime's `train` item levels alchemy (`queue.ts isCraftSkill`).
- In the holder's order its batch, its leaves and its train step rank as a gear craft's training
  (`docs/arch/planner/order.md`).
- A World with no stage, or a stage that names no alchemy, decides as before.
