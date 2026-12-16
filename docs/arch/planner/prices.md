# The planner: prices

## What a fight costs
- A fight's forecast says what it consumes (`FightForecast.used`): a restore potion one a proc, any other potion one a
  fight.
- A potion drunk costs what making another takes (`xp.ts potionSec`): its ingredients' field seconds and the craft over
  the recipe's quantity; with no recipe, the rest its heal would buy (5 HP a second; 0 for a boost), a floor.
- That price is in `bis.ts killSeconds` — the fight's cooldown, the healing back, each potion drunk — so in the
  solver's objective, every planner price (`cost.ts`, `gear.ts`, `supply.ts`) and the executor's choice of set
  (`docs/arch/gear.md`); which set is admitted and what a win costs: `docs/arch/fight.md`.
- The price the core passes (`reach.ts potionPrice`): with `config.consumables` on, the chain's
  (`consumables.ts consPrice`, `docs/arch/planner/food.md`); off, `xp.ts potionPriceOf` over what the character may
  plan with, × `config.potionK`, the field price always with `config.potionStock` 0.
- `xp.ts potionPriceOf` (stock is free): an ingredient the stock holds for `COVER_RUNS` 100 runs of the recipe costs
  nothing, any other its field seconds, plus the craft over the quantity; the executor's solves price with it over the
  bank they are given (`jobgear.ts`).
- `config.potionK` 0 (the replay's row B): every consumable free and at hand (`consumables.ts consFree`); the
  executor's solves ignore it.
- Rest is 1 s per 1% of max HP healed, at least `MIN_COOLDOWN` 3 s (`sim/cost.ts restSeconds(hp, maxHp)`); eating
  where it beats rest: `bis.ts healSeconds` (`docs/arch/planner/food.md`). `consumables.ts gatherPays` (the
  executor's food for a character the planner does not own) keeps its 500-HP default.
- A kill's seconds carry the log factor `config.ts killLog`: `KILL_LOG` 1, `KILL_LOG_013` 0.88 with
  `config.consumables` 0.
- The forward model drinks what a step's fights drink: with `config.consumables` on, its withdrawal
  (`docs/arch/planner/food.md`); off, `forward.ts drinksOf` — the forecast's potions × the kills, the brewed stack down
  to one unit, then its ingredients, never what a running step reserved.

## XP
- Fight XP is the docs' formula with the gap rule the log shows (`xp.ts fightXp`): × 0.7 more than 5 levels above the
  monster, nothing more than 10 above. A raid fight's is the boss's formula with the party's damage in the boss's HP's
  place, at the party's average level (report 069: within 0.1% of the board's); `xp.ts raidDamage` turns it back.
- Its wisdom is that of the set the fight is planned with (`reach.ts setWisdom`: the solved set plus a worn pinned
  artifact); the forward model counts the worn set's `wisdom`.
- A craft's XP (`planner/xp.ts craftXpOf`): the docs' formula × (1 + 0.1% a point of wisdom) of the craft's set
  (`reach.ts craftWisdom`: jobGear's craft set on the pool, the worn pinned artifacts); the forward model counts the same
  (`docs/arch/planner/training.md`). The far road (`craftTrain` × `config.craftK`) is not re-fitted to it.
- An active offering favor multiplies its target's XP in `pick.ts pickMonster`, `pickNode` and `pickSource`
  (`World.favors`, from today's offerings cache); the forward model drops the favors.

## A gather's walk
- An action's seconds carry its share of the walk a bag (`cost.ts walkPerAction`): the round trip from its tile to the nearest
  bank by a free route, an open bank behind an achievement among them (`reach.ts bankSecOf`); behind a paid way the toll's
  round trip and its fares as hours (`docs/arch/planner/money.md`), one trip a bag.
- A gather on the side of an open bank behind an achievement (the island, its bank open: `reach.ts openBanks`) is priced as the
  runner plays it from there (`reach.ts stayOf`): its bags banked at that bank (twice the walk a bag), the paid way's seconds
  once in and once back in the target's hours (`cost.ts hoursOf`), its fare no hours (`cost.ts bagFare` 0: the step's toll
  pays it, as before); a measured mean adds nothing. One price reads it: `bundle.ts achHours`, today's score, the bundle, the
  chains and the forward model. The island's bank shut: the round trip a bag as before. On 12-16: master_miner 54 → 9.5 h
  (Fourth measured 10.8 h), master_lumberjack 177 → 36 h, master_fisherman and master_alchemist from home 235 → 38 h.
  shortcut: a kill there keeps the round trip a bag; a craft's inputs carry no paid way's seconds.

## A step's fixed seconds
- A craft, trade or gear step costs its fixed seconds (`cost.ts stepSec(place, from, trips)`): the walk from `from` to
  the bank, then `trips` times the round trip bank ↔ workshop or trader and `STEP_BANK_SEC` 42 s of bank moves.
- `cost.ts craftTrips(code, runs, world, ch?)`: ⌈runs ÷ ⌊bag ÷ a run's materials or products, the more⌋⌉ — the craft
  item's bagful (`docs/arch/runner.md`); the bag is `ch`'s, else the recipe's crafter's.
- Priced so in `decide.ts planMake`, `rank()`'s gear, mat and cook steps, `gear.ts makeHours`, a bill's `mat:` leaves
  (on the leaf's whole quantity once the bill is open) and an objective's own craft; a train step and a cut count their
  trips themselves.
- A craft is `xp.ts CRAFT_SEC` 5 s a run; a trade in a bill 5 s a buy of up to 50 and its step's fixed seconds once.
- A `sample`'s estimate of a craft step is the craft alone (`cost.ts unitSec`): it leaves the walks out.

## Where a material comes from
- A `src:` leaf's node or monster is the deciding character's (`pick.ts pickSource`): of the sources it reaches and
  meets the gates of (a boss admitted alone; no raid), the least net seconds an item — the action's seconds × actions
  an item × (1 − the XP share).
- The XP share is the source's XP a second over the character's best of the lane (`pickNode`, `pickMonster` without the
  bonus), at most 1, and counts only for a holder of the lane's role (combat is everyone's).
- Ties go to fewer gross seconds, then the code; a source of more than two chunks an action is none.
- `targets.ts sourceFor` stays the static answer for gates, inputs and bills.
- A training's run gets back part of its common materials (`xp.ts recycleReturn`, by expectation; `spentShare`) only
  where the loop recycles the product (`xp.ts trainRecycles`: `autoRecyclable`, or a coin's material in it — its rare
  ones counted as spent; `docs/arch/planner/training.md`). `autoRecyclable`: no rare ingredient — over `RARE_ACTIONS` 50 actions a unit from its cheapest
  source (`unitActions`), and for an ingredient that is itself crafted, one of its own ingredients rare (a gem by its
  stone, a crystal or a cure by having no field source; the Royal Skeleton set's skeleton piece is none). The actions a
  unit, as the offerings (`state/offerings.ts`) read them, are unchanged.
- A craft of a chain (a `mat:` leaf or an objective's own) at a level nobody that may craft it has puts the road to it,
  for whoever gets there first, into the parent's hours (`supply.ts gateRoad`); the level is a candidate of the lane's
  role holders with the parent's score; with no road the parent waits (`forward.ts waitingOf`: "a level with no XP
  source on the way").

## The forecast against play
- `src/sim/validate.ts recordFight(prev, monster, fight, after)`, called from `apply.ts`, records per fight the potions
  the forecast drinks and the ones really drunk (the worn stacks before and after, from the fight's echo).
- `simAccuracy` gives the fights with a potion and the median error, signed: a forecast that drinks too much reads
  positive.
