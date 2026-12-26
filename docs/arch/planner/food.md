# The planner: consumables and food

- Code: `src/plan/planner/consumables.ts` (pure); the switches are in `src/plan/planner/config.ts`, their values in
  `docs/arch/planner/core.md`.
- When a worker takes a food step (the cook, the kitchen's levels) is told only in
  `docs/arch/planner/order.md`; this file tells what is asked and how the step is built.
- For a character the planner owns, the plan is the one writer of potions and food: its fight item eats and drinks
  its `take`, and nothing is brewed, cooked or gathered inside an item (`docs/arch/gear.md`).

## The switches
- `POTIONS` on: a potion may be a need of a fight's work, a parent of supply, and a set is solved with potions for a
  need (`potionSet`).
- `POTIONS` off: no potion is a need — `potionSet` solves none, so the road's need names no potion, works (b) and (c)
  are not judged and an event's need (d) is judged for its food alone; `waitingOf` says "gear" where only a potion
  would admit a fight. Potions give next to nothing (task 031).
- `POTIONS` off: the potions the bank holds are drunk at their chain's price until they are gone, but a party's
  (`docs/arch/planner/party.md`); no need brews more (the alchemy lane's training banks what it brews:
  `docs/arch/planner/training.md`); nothing sells or recycles them; an achievement whose own target is brewing stays an
  objective.
- `POTIONS` off: a boss as the source of its drops is judged on the pool without the bank's potions, as its kill step
  is planned (`bossWorld`).
- `KITCHEN` on: `DEFAULTS.roles` give cooking and fishing to one worker, the kitchen, and alchemy nobody pins is
  nobody's lane unless the stage names it (`roles.ts rolesOf`, `docs/arch/planner/order.md`).
- `KITCHEN` on: the fighters' burn (`fedNeed`), the cook step (`stockCook`), the kitchen's levels (`nextFoodTier`) and a
  worker's food cap (`fedOver`) exist, and the road's food need is only a food a cook that is on may make now
  (`cookable`). Off: none of them, and `DEFAULTS.roles` take their other branch.

## No step for food alone
- Nothing is fished or hunted for food alone (tasks 027g, 061; no switch): a need's food parent opens no `src:` leaf
  (`Parent.noField`: `supplyNeeds` drops them), `foodFor` takes only a food the bank's ingredients feed
  (`supply.ts feedable`), the road's food need is for the raw food the bank holds (below), and the fighters' burn
  opens no parent at all.
- The raw comes from the fishing lane (its holder's alone, `docs/arch/planner/order.md`) and from what other work drops
  beside it (beef with a need's cowhide, chicken with the eggs); nothing asks for more.
- With less food a fighter's step rests, and its pick is priced with the food it has (below).
- A food a listed `use` objective asks (gourmet_chef's Fish Soup and Mushroom Soup, eat_the_forbidden_fruit's Corrupted Fruit;
  `targets.ts`: a food with its input, only where the stage lists it) is that objective's need, not food alone: its parent
  (`supply.ts objectiveParents`) asks the units left less the banked and the bagged, its cook, trade (the Cultist Wizard's fruit
  for a Corrupted Gem, a `mat:` leaf) and raw are the bill's leaves — a gather by the workers' rules (the fishing holder's fish),
  a kill by a capped fighter's rule `objective` or a capped worker's (the Cow's Milk Bucket, the Mushmush's Mushroom), an
  event's drop the event's (the gems); `cost.ts unitSec` prices it at the item's `codeSec` and its eating (`bis.ts USE_SEC`).
  The potions' `use` (art_of_teleportation): no input yet, ∞.
- `config.consumables` 0 (a replay row only) turns this file off: no need, no take, `reach.ts potionPrice`'s stock
  price and `KILL_LOG_013` (task 014).
- `config.potionK` 0 (the free row, a replay row only: `consFree`): every consumable is free and at hand — no need,
  no take, no ask.

## The price
- `reach.ts potionPrice` is `consPrice` with `config.consumables` 1: the price of a unit a fight drinks or eats, in
  every solve and price of the core.
- A restore or boost potion (a `utility`) costs its chain whether the pool holds it or not (`makeChain`: the
  ingredients' field seconds and the craft, `xp.ts potionSec`; ∞ when nobody that is on may make it at the recipe's
  level): a set drinks one only where it lowers the expected seconds a win or lifts p over the floor.
- `makeChain` is a static price, memoised per config and the makers' levels: a price that moved with the stock
  changed every solve key (task 025).
- A food the pool holds (a whole unit: the forward model banks fractions) costs nothing to eat; its chain
  (`makeChain`) prices making more. Whoever fights eats: no food is kept in the bank for a later fight (task 027g).
- Any other code costs nothing when the pool holds it, else `chainSec`.
- `chainSec`: the bill (`supply.ts billOf`) of `UNITS` 100 units ÷ 100 — the stock first, then the field by the
  quickest character that is on with its tools, the crafts and a step's fixed seconds — a level road left out; ∞ when
  nobody that is on may make it. It also prices a need's potion set (on an empty bank) and a need's food.
- Healing is eating where the pool holds a food: `bis.ts healSeconds`. A fight fought on the HP in hand (`bis.ts onHp`:
  its p at `ON_HP_P` 0.9 or more, no boss, no potion drunk; `docs/arch/fight.md`) heals its loss by its share of a unit — the
  loss ÷ the heal units at their price and as much of a `USE_SEC` 4.5 s `use` (one at most: a deficit over a unit is eaten in
  one), no rest (`healSeconds`' `part`: the deficit is eaten in whole units as it grows). Any other fight: one `use` for the whole units the HP missing takes, each at its price, then rest for what is
  left. Rest by the docs where no food is in the pool (`sim/cost.ts restSeconds`).
- The food a fight eats (`Price.food(lost, maxHp, part)`): of the pool's foods (`poolFoods`, best heal first) — every
  one on the HP in hand (`part`), else those the loss covers once — the one that heals it fastest, only where that beats
  resting; else it rests. Without `maxHp`, and in the free row, `poolFood`: the best-healing food the loss covers (on
  the HP in hand the pool's best).
- `consumables.ts partOf(r, monster)` is `onHp` of a set's p and its monster: every food rule below reads it.
- The solver ranks sets resting; the food is priced where a kill is priced (`reach.ts winSecOf`, `fightSecOf`).
- A kill's log factor is `KILL_LOG` 1 with `config.consumables` 1, `KILL_LOG_013` 0.88 with 0 (`config.ts killLog`).

## Needs by work
- `consumableNeeds`' `horizon` (`consParents`' `to`; season 10's milestone, `docs/arch/s10.md`): a fighter's road (a) ends
  there and its food is the kills to it; absent, the gate and all the raw, as below.
- `consumableNeeds(world, name)`: every consumable need of the World's works, memoised per World and deciding
  character; none with `config.consumables` 0 or in the free row.
- A potion or food is needed for a work when G + H1 ≤ `NEED_RATIO` × H0 (`NEED_RATIO` 0.85): H0 the work's hours on
  the pool without it, H1 with it made, G its bill for the units the work takes (`supply.ts billOf`, the level roads
  nobody meets yet in it).
- H0 is judged on the pool without its potions (`gearWorld`), so a need holds while its stock is drunk.
- H1's set is `potionSet`: `reach.ts potionRec`, the pool's gear with every potion the character may drink as a
  candidate at `chainSec` on an empty bank (the stock left out: its making is G), only up to `POTION_REACH` 3 levels
  above the character, a party's potions left out (`stage.ts soloKept`: but the stage's `alone` for that monster), kept
  only when admitted.
- A need's food (`foodFor`) is the cheapest a HP by `chainSec` that the loss covers once (on the HP in hand any, its
  share of a unit a kill), never one made of an open parent's own material (`parentMats`: the parents' demand and the
  open objectives' inputs).
- (a) Each fighter's road to its next combat gate (a fighter or a character with no role: `roles.ts fights`), judged
  on its next ten levels; H0 the levels on the pool without potions, a walled level at the pace of the last level
  priced, so a walled road scores a finite number. Scored by its combat bundle (`bundle.ts bundleScore`).
- (a)'s potions: at the pick on the pool without potions, today's XP pick with them (a pick admitted only with a
  potion makes it a need of the road) and two flips (non-boss monsters up to two levels above that give XP, reachable,
  not admitted); H1 per level the better of that monster's run and the pool's; the needs of the monster with the least
  G + H1 are kept.
- (a)'s food: for the raw food the bank holds — judged at the XP pick eating it would make (the
  World with what the raw makes cooked) against the pool's own pace without that food, level by level; its demand is
  what is cooked plus what the raw makes; one raw goes to one fighter's road (`rawTaken`).
- A food `stage.json`'s `noCookAhead` names is no road's food while one off that list the loss covers can be had:
  cooked in the bank, its raw banked and cookable, or a chain a worker that is on gets from the field now
  (`workerGets`); with none, it may be (task 052).
- (b) `POTIONS` on: an open kill objective (no filler, no event gate, no boss) nobody that is on is admitted to on the
  gear alone — the fleet's work, what is left less the others' running steps on it, judged for the highest-level
  fighter within ten levels that wins it with a potion; its hours add the rest of the achievement's.
- (c) `POTIONS` on: a parent's `src:` kill leaf (no event gate, no boss) nobody is admitted to on the gear alone,
  judged the same way, with the parent's score.
- (d) An event with open demand that can still pay (`events.ts eventDemand`; none with `config.events` 0): one
  spawn's fights for each member within ten levels.
- (b)–(d) are a fixed run (`judgeRun`): the potions of `potionSet` (H0 on the pool without that potion where it
  holds some), and the food of the set it fights with, against the pool's healing now.

## The needs as parents of supply
- `consParents`: each need a parent, key `cons:<code>:<work key>`, the work's score on every link.
- Its demand: `HORIZON` 2 chunks of the work plus `MARGIN` 1.2, at most the work's own kills.
- An event's need is a reserve (`Parent.reserve`): `supplyNeeds` serves it first, one spawn a member, a potion at most
  a utility slot's `STACK` 100 a member; no other bill or fight step takes it.
- A food need is `noField`: its label says "the raw in the bank".

## The fight step's take
- `fightTake`: a kill step's potions and food are its `withdraw`, compiled into the fight item's `take` — the units
  for its kills plus `MARGIN`.
- Its potions: the units a win drinks (the forecast's ÷ p, `perWin`), out of what a work of its score may reserve; its
  kills are capped at what that covers, a potion at most a slot's `STACK`.
- `reservable`: the stock the character may plan with (`stock.ts available`), less the demand of an event's reserve
  and of every need of that code that scores better — never a need of this very fight (its monster, this character) —
  and, of a potion the stage's `alone` frees against its monster, what a listed raid's next window keeps (`party.ts
  aloneKept`); the set is solved on that bank too (`consumables.ts keptOf`: the raid's Greater Health is no candidate of a
  step that may not take it). A food is held back for no work and no event.
- A step's hours are its kills at the seconds its source is priced at (`pick.ts pickSource`, a kill's potions at their
  chain): a step that drinks potions is cut to fewer kills than its time holds (task 094's hellhound: "4 kills (1.6 h)" ran
  510 s) — but at a kill's belt (below).
- `Take.stocks`: the kills each potion's bank stock covers, the others' running steps off — for the sliver test of
  `decide.ts fightPlan`, which plans the set without a sliver potion (`fightTake`'s `without`), else no candidate.
- The take carries every potion of its set a fight may drink: one only the pessimistic pass drinks (a second restore
  only rolled crits bring on) at what one attempt of that pass drinks (task 027g).
- A potion the stock cannot give leaves the set where it is admitted without it (`admittedWithout`), else the set of
  the gear alone (`gearWorld`); so do a set whose potions cover no kill and a set the solve could not get admitted on
  the whole pool (the search is a heuristic). The gear alone must be admitted with no potion, else no candidate.
- Its food: the one `fedPlan` sends it with (below), when its share holds a unit; the units a win eats (`foodPerWin`: a
  won attempt what its loss takes, a lost one what waking at 1 HP takes, (1 − p) ÷ p lost attempts a win — whole units,
  or on the HP in hand the loss ÷ the heal: the take is the fights' whole loss in units).
- The planned food is at most half the character's bag — on a stay behind a paid way (`decide.ts paidWay`) or a kill's belt's the bag's room instead
  (`foodRoom`: the bag less what rides beside it — its keys, its carried way in —, the drops its kills bring at their odds and mean
  quantity, and a unit) — and its kills are capped by it as by a potion stack: "the bag caps it at N kills (…, B is half of M)" / "(…,
  room for B of M beside the drops)". A farm's and a raid's member take the room too (`party.ts`), with the best food its loss covers
  for the HP its kills lose.
- An event member's food take is every food its stock holds that a fight's loss covers once (on the HP in hand every
  food), the best heal first, in the bag's room after its keys and carried way in and its kills' drops, a worker's only from
  the cooked food over the fighters' day (`foodsTake`, `docs/arch/planner/events.md`); a step's reset never puts more than half the
  bag of a food into it, whatever the item says, but a stay's — a spawn's trip, a tolled one, a party's, a kill's belt's: its whole take — and a stay's
  bank-off tops it back up (`queue.ts stayOf`, `docs/arch/gear.md`).
- While a listed `use` objective is open its food goes first (`consumables.ts useFoods`): a step's take (`fedPlan`: where the
  loss covers it and a unit a kill at least), a trip's (`foodsTake`, `poolFoods`' order) and the executor's bite (`exec.ts
  setUseFirst`, the last decision's); none on a full bar. The count is the read's, between reads the `use` echoes'
  (`docs/arch/planner/core.md`); the forward model counts what its steps eat (`forward.ts advance`).
- The executor eats where the deficit covers a unit in hand — every unit it takes, of the food that heals the most in one
  `use` (`plan/consumables.ts biteOf`, `exec.ts healOnce`) — and between fights rests only where the next fight is not
  fought on the HP in hand (`exec.ts fightsOn`, `docs/arch/fight.md`); a fight item keeps every food in hand its take
  names through a bank-off.
- A set that changed carries its seconds (`fedPlan`'s, plus the walk) and the set (`Take.rec`): the step's `wear`.
- The why: "with <the take> from the bank", or "rests (…)" with `restWhy`'s reason: "eating is not faster: <food> N s
  against M s of rest", "the bank's food heals more than a fight loses", "no food heals so little", "no food in the
  bank; raw for <food> waits for the cook" (or "…, no cook is on"), "no food in the bank, nor raw food to cook", and for
  a worker under the fighters' burn "the bank's cooked food is the fighters': …".
- A combat level whose pick's potions are all held for better works goes on at the pick of the gear alone
  (`decide.ts levelCand`).

## A kill's belt
- A monster always up (`docs/arch/planner/events.md`: `stockMonsters`, `stockPlans`) that the stage's `alone` names with a potion
  a brewer of ours makes from sources of ours (the dusk beetle, the sandwarden) — `consumables.ts standPlan` in `brewedPlan`'s
  place: the set solved as its step will solve it once the belt is laid up, the bank holding plenty of every potion a fight alone
  there may drink (the `alone` ones and the small ones, `soloKept`) that a brewer of ours makes, `sourceless` ones out (the
  Enhanced Health of the Magic Apparition's sap: potion_brewer's), none of the others; the potions it drinks, their units a win.
  `StockPlan.time`: its seconds a kill with them free (the step's time), `sec` with their chain (its price), `toll` its fare.
- Its stock (`EventStock.belt`): the potions of the hunter's step in hand — its kills a chunk at `time` (two behind a fare), a
  stack of each potion at most, the leaves' kills left at most — × its units a win, `MARGIN` kept; held, the bank's above what a
  listed raid's next window keeps (`party.ts aloneKept`), the bags', the worn stacks.
- Of the belts the solve gives (on every candidate, then without the potion it drinks most, while one is admitted) the plan is the
  one that brings its asks' kills soonest (`beltHours`), not the one the bank holds: the
  making of what it lacks (kills × units a win, `MARGIN` kept, less the held above the raid's window and the brews running: the
  bill's hours), the kills at its step's seconds a win (potions laid up) and a bank round trip a trip (a stack of each potion, its
  food in the bag's room). The kills: its asks' the pass before (`World.stocks.asks`), else the largest stack's. A belt begun gives way only to
  one sooner by more than its own making (the hours of what it holds); nothing held is thrown away. A spawn's belt begun
  (`keptBelt`) stays while it passes the floor, replaced only by one that drinks others and is ready sooner.
- Its asks: the open leaves there of a listed piece or objective, and a listed raid's keys short of its next window (`party.ts
  keyWants`: the baby dragon's kills for the Sonnengott Key, 40 a key).
- Its parent is a spawn's belt's (`eventStockParents`: open while short of the step's want, after the raid's window and a day of
  the farm's potions, each whole — a belt begun, some held or a step on it in flight, not after the farm's; a belt for a raid's
  keys alone is that raid's kit instead, `docs/arch/planner/needs.md`): "a kill's belt: Greater Health Potion ×96 for the Dusk Beetle's next step (First 8 kills) — 0
  held; for 11 Dusk Beetle Shell for Adamantite Sword for … (1056 in all), brewed by Third"; scored by its asks' points over their
  hours alone (they price the kills with the potions' chain once; a spawn's belt adds its making); the brewer's dated work
  ("worker, a kill's belt: …"), its leaves the fleet's (the capped fighters' kit kills, the workers' gathers).
- The kill (`decide.ts`, rule `kit`; the hunter's — cut `hunter` while it is free —, another capped fighter's while it is in a
  party or on a trip, never a worker's while a capped fighter is on): no candidate while the belt held is short of its next
  trip (`CUTS.belt`; `beltTrip`: `StockPlan.per` kills × units a win), the brewer filling the rest beside;
  the why says what it lacks ("waits for its belt: 4 more Fire Res Potion (8 of 12, a trip), brewed by Third"), or each
  capped fighter's ("waits for a hunter: First in a party, Fifth not admitted"). Held, a chunk at `time` (behind a fare its share on top: `fareShare`): its
  hours are its time (the potions' chain priced once, in the kill's price), its take the belt, its set solved on the belt's
  potions alone, a stay (`Step.stay`), its verdict at no potion price ("66 s a win").
- Behind a paid way — its toll, or the way back in for a hero already on the island (`decide.ts paidWay`) — any fight that drinks
  potions, a belt's or not, takes as many kills a trip as its potions held (a stack each), the bag and `CHUNK_SEC` of play carry
  by the fight's own seconds (`Take.time`: its potions free, a loss's walk without its fare): the Sandwarden 5 a trip, not one.
  Its hours are those seconds, its score the price with the chain and the fare; a fight with no potion is sized as before.
- `stocksOf` carries its step's kills (`World.stocks.steps`): `reach.ts strands` budgets a loss's fares over them, not over a bag
  (1,864 dusk beetles a bag at one shell in twelve).
- Checks: `check-kill-belt`, `check-traded`, `check-farm-raw`; scenario `loss-behind-fare`.

## The kitchen
- `cookable`: a cook that is on may make the food at the recipe's level now (`supply.ts mayCraft`).
- `hungry`: the foods the fighters' running kill steps lack — a fighter's kill step whose fight, on the set it wears,
  loses HP a food heals faster than resting (one its loss covers; on the HP in hand any), while its take holds no food
  or less than its kills eat (a win's units × kills × `MARGIN`, at most the bag's room), and its share of the bank's food
  it would eat does not cover that in HP; each such food, the most healing first, with its fighters.
- The cook step (`stockCook`): first a food a hungry fighter would eat; then a worker's own food (`World.own`, below) whose raw
  the bank holds beyond the cooked units of it, at most what its credits lack cooked ("Cooked Hellhound Meat ×30 from the bank's
  raw for Second: its own food (its lone kills' drops, its purchases): not the fighters' day"); then a listed `use` objective's food
  to its need ("the kitchen: Fish Soup ×51 from the bank's raw — for gourmet_chef: 300 to eat, 0 held", rule `cook` in the cook
  ahead's place; the cook ahead leaves the raw that food's runs ask: no Cooked Salmon while the Fish Soup waits for its Trout);
  then, ahead, while the bank's cooked food in HP
  (`Fed.cooked`) is under the fighters' burn of a day (`Fed.day`: `COOK_AHEAD_SEC` 24 h; Alex, 12-06), each food a
  fight of theirs eats (`Fed.eat`), the most healing first.
- The cook ahead leaves out a food `stage.json`'s `noCookAhead` names (its raw stays in the bank); behind a hungry
  fighter it still counts.
- A food is cooked when the bank's raw feeds a run and the worker may cook it; a raw an open parent asks keeps that count
  (`parentMats` by code: a parent's demand, the salmon's stock, every brew's inputs — `brewMats`: the raid's way in and kit, the
  farm's potions, a spawn's or a kill's belt (`brewsOf`, one a parent's key), each open now or in a decision of the last 24 h
  (`World.brews`, the runtime's `PlannerState.brews`: a brew whose parent flickered for a decision keeps the eggs its hunt banked),
  one recipe level at what its potion is short of the parent's demand (bank and bags), so a brewed potion frees its raw; an open
  objective's own input all of it) and only the raw over it is cooked; a food whose cook is blocked for the worker
  (`mat:<food>`) is passed over and the next one cooked.
- The step: target `mat:<food>`, a craft from the bank's raw, a chunk (`CHUNK_SEC` of crafts at `xp.ts CRAFT_SEC`) or
  what the bank feeds, no parent, score 0; rule `cook`. Its why behind a fighter: "<food> ×n from the bank's raw for
  <fighters>: their fight steps rest or take too little food"; ahead: "the kitchen: <food> ×n from the bank's raw — the
  fighters' burn of a day 472k HP, 15k cooked".
- The cook ahead waits behind the worker's dated work — the day's offerings, the raid's kit and way in, a spawn's stock
  (its belt too, to a listed count: `docs/arch/planner/events.md`) (`docs/arch/planner/order.md`).
- From the island (the worker's rule `isle`, its bank open) the cook ahead calls the cook home only while the bank's cooked
  food is under `COOK_HOME` (0.5) of `Fed.day` — its why ends "; sails home: the cooked stock 303k under 889k"; above it the
  cook stays on the island bag after bag. At home it cooks to the day (the cook ahead as above) before it sails out again.
- With no slot free in the bank, a cook whose bag is half full or more of a fish the bank holds no stack of cooks it
  from the bag first, into a food the bank holds (`bank.ts bagStep`, rule `bag`, `docs/arch/planner/bank.md`).
- The food tiers (`foodTiers`): the levels where a fish and its cooked food open together, from the catalog (trout
  20, bass 30, salmon 40, swordfish 50).
- `nextFoodTier`: the first tier above the lower of the holder's fishing and cooking — the kitchen's level target.

## A worker's own food
- `World.own` (the planner's `PlannerState.own`; the runtime's World alone, `road.ts`): a worker's food in cooked units by code —
  credited by its lone fight's drops at the step's end (a raw a cook of ours cooks alone into a food, `consumables.ts cookedOf`:
  its Raw Hellhound Meat, Cooked Hellhound Meat's), and by a food bought for it (`docs/arch/planner/money.md`: what the purchase
  banked of it, a raw as its food); debited by a step of its that takes it (`state/planner.ts begin`: what the step withdraws).
  Each credit is an `own` journal record.
- It holds while its owner's lone fights may run (`stock.ts ownLive`): under the combat cap, on, its `lone` not off; at the cap,
  switched off, or with the stage's `lone` naming it at 0 hours, it is the fleet's. While it holds, no one else plans on it (`stock.ts available` leaves the
  others' own out), the fighters' day does not count it (`Fed.cooked`) and no other step takes it; its own share is whole beside its
  part above the fighters' day (`foodShare`, `docs/arch/planner/farm.md`).
- shortcut: the ledger is debited only by its owner's steps — what the fleet ate of a credit that was the fleet's stays credited and
  holds again if its owner's lone fights come back (a `lone` back above 0); upgrade: debit the fleet's eating of it.
- shortcut: a credit names a code, not the units — a step's leftover goes back to the common stock at its next reset.

## The fighters fight fed
- The fighters' burn (`fedNeed`, memoised per World; `KITCHEN` on, consumables 1, every fighter that is on, at the cap
  too): what each fighter heals, by food and by rest together — the journal's 24 h where the World carries it
  (`World.merchants.heal`, `state/income.ts`: the `end` and `int-end` records' rest seconds at 1% of its max HP a second
  and the units they ate × their heal), else the model's: below the cap its pick as it would be fed (`pickMonster` on the
  World with every food all fighters eat plentiful, task 038), at the cap its running kill step's; an idle capped
  fighter none.
- `burnOf`: the HP a win loses (the fight's loss and, (1 − p) ÷ p times, waking at 1 HP) over the seconds a win fed
  (the most healing food the loss covers, on the HP in hand the best of all, eaten free); a fighter's burn (`Fed.burn`)
  is that rate over `HORIZON` chunks (3 h), `Fed.total` their sum, `Fed.day` the sum over `COOK_AHEAD_SEC`.
  `Fed.cooked`: the HP the bank holds cooked of the foods a fight of theirs eats (on the HP in hand, or with the
  journal's burn, every food they all may eat).
- It times the cook ahead (`Fed.cooked` against `Fed.day`, above) and a worker's food cap (`fedOver`: against
  `Fed.day`, below); it asks for no food from the field.
- The split (`foodShare`): a step's share of a food is the stock it may plan with plus what the others' running steps
  took of it, × its HP lost a second fed ÷ everyone's (the running kill steps' on the sets they wear — a worker's hunt
  is one more mouth — and an idle fighter's at its pick), at most the stock; nobody else burning, the stock. A fighter
  that decided first took the other's food.
- A worker's fight eats from the stock where the fighters' day stays covered: its share of a cooked food is at most what the bank
  holds over the fighters' day (`fedOver`: `Fed.cooked` − `Fed.day`) and its own (`ownLive`) — its lone fight, its
  task, its kills and its take at a spawn alike; under it a worker's kill step is sent with its own alone, else none and priced
  resting, its why "rests (the bank's cooked food is the fighters': 512k HP against their day's 568k)".
- The pick sees the food (`fedPlan`, `reach.ts fightSecOf`): a kill's seconds over a chunk — of the pool's foods the
  loss covers once (on the HP in hand every one) and that heal faster than resting, the one that leaves the least rest;
  its share feeds share ÷ n kills at the fed seconds, the rest of the chunk rests.
- The fight step takes that food (`fightTake`), and its verdict's seconds count the rest past its take (`sentSec`,
  `reach.ts verdictOf` with `sent`).
- A kill of a character with a role is priced by the model, not the monster's measured mean (`cost.ts measuredFor`,
  consumables 1): one mean mixed fed and resting steps (tasks 038, 048). A role-less character's kills and every
  gather, craft and task keep the mean.

## The forward model, bags and bounds
- The forward model drinks and eats through the bank (`consumed`): a kill step's `withdraw` ÷ `MARGIN` leaves the bank,
  never more than it holds less the others' reservations; a toll's gold, keys and carried item are paid as a toll.
- An event member's take (`useOf`, `useOfSet`, `takeOf`): its potions a win and its food a kill, × its kills plus
  `MARGIN`, a potion at most `STACK`; its trip carries it (`events.ts tripOf`).
- The runtime's World carries `bags` (`state/planner.ts bagsOf`): the owned characters' bags less their running steps'
  inputs — stock on its way, every step starting with a bank reset. `billOf` and `planMake`'s field sourcing count it;
  a withdrawal and `feedable` do not. The forward model banks it at its start (`road.ts`).
- Bounds of the service's one thread (consumables 1): a level above a character's own is solved without potions on
  the fleet's gear (`reach.ts openOf`: no step running, every worn set but a fighter's counted as the bank's), and so
  are the road's pace at its own level (`cost.ts levelHoursEstimate`) and whether a character can ever be an event's
  member; a bundle's win gates are judged on the gear alone (`gearWorld`).
- A need's potion set and every step's set stay on the character's own pool; a need's potion set is keyed on its
  prices like every solve.

## Checks
- `check-kitchen`, `check-fed`, `check-fed-first`, `check-cheese`, `check-demon`, `check-on-hp`, `check-stay-eats`, scenarios `spawn-stay-eats`, `food-level-eats`,
  `fight-on-hp` and the `consumables-*` scenarios (`docs/arch/checks.md`).
