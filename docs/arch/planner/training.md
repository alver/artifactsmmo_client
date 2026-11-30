# The planner: the crafts' training

- **The crafts' training (task 029, `src/plan/planner/train.ts`; Alex: send the whole fleet to level the crafts)**: a
  gear craft whose holder (a worker that is on) stands under the target (`craftTarget`: the highest fighter's level + 5,
  down to a multiple of 5, at least `WORKER_CRAFT` 30 — the worker's tier (3) above; task 036: the stage's number, "The
  stage") has its next level as a parent of supply, `train:<lane>`: the picked recipe's materials for the runs that
  level still takes, recycling's return off (`recycleReturn` ÷ the materials, by expectation); its leaves are needs of
  the fighters' road (`needs`, `road` in `rank`) — a worker's first tier, a fighter's (3) for a kill. **One picker**
  (`trainPick`) names the recipe for the parent and the step (`Work.train.code`, the train item's `code`, which the loop
  crafts): XP an hour at the seconds of whoever supplies a material under this task (`supplierSec`: the quickest fighter
  that is on and admitted for a kill, the lane holder for a gather, `fleetSec` else; the bank's stock free — `billOf`'s
  `sec0` hook), only recipes the loop recycles (`autoRecyclable`); a recipe whose batch (the loop's: half a bag of
  direct materials, or the level's last runs) the bank covers goes first, so banked materials are used before the choice
  moves; while the holder runs a train step every other character supplies that step's recipe for what is left of the
  level after it (`trainParents`' `fixed`; the runtime's `worldOf` counts the step's runs left). Its score is no new
  term: the best of a fighter's road (rule 3's combat bundle), the lane's own bundle and a gear need whose piece asks
  that craft above the holder's level; none: no parent, and tier (3) trains it as before. **The train step**
  (`trainPlan`, `planLevel`'s gear-craft branch, also the level a needed piece asks): `runs` of the picked recipe within
  its level — what the bank covers when that is a batch or more (its hours the crafts and recycles, 10 s a run, and a
  bank trip a batch), else a chunk (`CHUNK_SEC`) of the runs the bank covers free and those whose shortfall the crafter
  sources itself at its own seconds; undefined when it cannot source a shortfall (the fleet's work). The forward model's
  train step takes the batch from the bank — the share recycling does not return — and gives its runs' XP, crafts and
  recycles; the far road (`hoursToLevel` beyond the next level, the gated roads of the bills) stays the atlas's ×
  `craftK`. `scripts/check-train.mts`; scenarios `train-from-bank`, `train-hunt-eats`, `train-bag-room`.

- **Alchemy, a lane (task 043; Alex, 11-28: bring alchemy to 40 — potions are what a party runs on)**: where the stage's
  `gathering` names `alchemy` (`stage.ts alchemyStaged`, `stageCraft` gives its number) it has a holder (the highest
  alchemy of the workers, Third: `rolesOf`) and is trained as a gear craft is, to the number and not past it (`train.ts
  trainLanes`; `levelCand` refuses a level above it; the fallback never gathers it) — **brewed in bulk from the bank**,
  the board's way: the picker takes the recipe whose whole chain gives the most XP an hour (its plants at the holder's
  gathers, a drop at a worker's kill, else the market's quote — `supplierSec`, `billOf`), a product it banks (never
  recycled: `runSec` is the craft alone, no return), and among recipes within a tenth of the best (same cover) one the
  fleet will use (task 045: `stage.ts usedPotions`, stage.json's `potions`; a file with none: `USED` — the splash potion
  and the element boosts, the greater health and health boost potions, forest_bank and recall). Its training parent is
  the holder's alone (its plants are the holder's to gather; a kill drop too — a shortcut). In Third's order: a covered
  batch is rule `train` right after the fighters' food (`fed`), the gathering for it (the parent's leaves) in (1a), its
  train step that sources itself last in (1a), and tier (3) (`ahead`) as a backstop — all before fishing for its own
  level. `planLevel` gathers instead only where a node's XP an hour beats the brewing chain's (no node gives XP at
  37–39). The runtime's `train` item levels alchemy (`queue.ts isCraftSkill`); the forward model banks a product it does
  not recycle. A World with no stage, or a stage that names no alchemy, decides as before (`check-alchemy` case 5,
  `scripts/fixtures/alchemy-none-042.json`; task 044: `alchemy-none-044.json`, the doll's cut counted; task 045:
  `alchemy-none-045.json`, a craft's walks once a bagful). `POTIONS` stays off: the potions stay in the bank for a
  party.
