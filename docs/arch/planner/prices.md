# The planner: prices

- **What a potion costs (task 010)**: the forecast says what a fight consumes (`FightForecast.used`: a restore potion
  one a proc, any other potion one a fight) and a consumed potion costs what making another takes (`potionSec`,
  `src/plan/xp.ts`: ingredients' field seconds + the craft ÷ the recipe's quantity; no recipe: the rest its heal buys, a
  floor) — in `killSeconds` (`bis.ts`), so in the solver's objective, every planner price (`cost.ts`, `gear.ts`,
  `supply.ts`) and the executor's choice of set alike; task 025: the admitted tier (p at the floor) is the first, the
  price the expected seconds a win ("The fight round"). The brew batch is what the item's remaining fights drink by the
  forecast, at most 45 (`exec.ts`). An active offering favor multiplies its target's XP in `pickMonster` / `pickNode`
  (`World.favors`, from today's offerings cache; the forward model drops them).

- **Calibration (task 011)**: what a pig fight drinks was the sets, not the simulator — on the sets the log shows the
  forecast says 4–5 small health potions a pig fight (Monte Carlo 3.5–4.05, the log 3.0–4.8), report 010's 6 came from
  the snapshot pool's set, and at today's price those sets win the pig safely with no potion at all; the simulator is
  unchanged. `src/sim/validate.ts` records per fight the potions the forecast drinks and the potions really drunk (the
  worn stacks before and after, from the fight's echo — `recordFight(prev, monster, fight, after)` from `apply.ts`),
  `simAccuracy` the fights with a potion and the median error (signed). `config.potionK` (default 1, not in the UI, the
  executor keeps 1) scales `potionSec` in every solve and price of the core (`reach.ts potionPrice`) — for the replay's
  rows only.

- **Prices (task 012)**: fight XP is the docs' formula with the gap rule the log shows — × 0.7 only MORE than 5 levels
  above the monster, nothing more than 10 above (the pig gives XP to 29, none from 30) — and the wisdom of the set the
  fight is planned with (`reach.ts setWisdom`: the solved set + a worn pinned artifact; the forward model the worn set's
  `wisdom`). Rest is 1 s per 1% of max HP (`sim/cost.ts restSeconds(hp, maxHp)`; `consumables.ts gatherPays` keeps the
  500-HP default); `KILL_LOG` (0.88: most steps eat, and food is not modelled) is the median of measured ÷ the repaired
  estimate over every kill step of 11-19, printed by the check. A craft, trade or gear step costs its fixed seconds once
  a step (`cost.ts stepSec`: the walk to the bank, to the workshop or trader and back, `STEP_BANK_SEC` 42 s of bank
  moves) in `planMake`, `rank()`'s gear and supply plans, a bill's mat leaves and `makeHours`. Task 037 (read-only,
  nothing built): a craft's cooldown is the game's 5 s a unit (`xp.ts CRAFT_SEC` is right) less the altar doll's 10% all
  five wear — 4.5 s measured on 11-27 for steel bars, planks and pieces; a craft step of more than a bagful (a bar or
  plank takes 10 materials: about 14 a bag) walks one round trip bank ↔ workshop a bagful (70 s for steel, 100 s for
  planks) where the plan counts one a step, and a `sample`'s `est` is the craft alone — so `slow` fires on any such
  step. **Task 045 (B): priced as walked** — `stepSec(place, from, trips)` counts the workshop's round trip and its bank
  moves `trips` times, `cost.ts craftTrips(code, runs, world, ch?)` = ⌈runs ÷ ⌊bag ÷ a run's materials⌋⌉ (task 050: or
  its products, the more) (the craft item's bagful; the bag `ch`'s, else the recipe's crafter's): `planMake`, `rank()`'s
  gear, mat and cook steps, `makeHours`, a bill's mat leaves (priced on the leaf's whole quantity once the bill is open)
  and an objective's own craft (the train step and the cut already counted trips); 78 hardwood planks' crafts 532 →
  1,242 s (037 measured 1,022), 42 steel bars 322 → 546 s, an emerald ring's chain unchanged (`check-carries` case 1).
  The `sample`'s `est` is unchanged. **Stock is free** (task 025: no more for a restore or boost potion, nor a cooked
  food — their chain's price, held or not; "The fight round"): one price (`xp.ts potionPriceOf`) — an ingredient covered
  for 100 runs costs nothing, otherwise its field seconds — for the solver, the core (`reach.ts potionPrice(world,
  name)` over `available`; a solve is keyed on each potion candidate's price) and the executor (`jobgear.ts`, its bank);
  `config.potionStock` 0 = the field price always (the replay's row C). The forward model drinks (`forward.ts drinksOf`:
  a kill step's potions leave the bank at its end — the brewed stack down to one unit, so the potion stays plannable as
  the executor brews more, then its ingredients — never what a running step reserved). The node of a `src:` gather is
  the character's (`pick.ts pickSource`: the least net seconds an item, × (1 − the XP share) for a role holder; kills
  likewise with combat), in-flight steps counted in items; `sourceFor` stays the static answer for gates and bills. A
  craft of a chain (a mat leaf or the objective's own) gated at a level nobody that may craft it has puts the road to it
  into the parent's hours (`supply.ts gateRoad`), the level is a candidate of the lane's role holders with the parent's
  score, and with no road the parent waits (`waitingOf`: "a level with no XP source on the way").
