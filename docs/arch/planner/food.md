# The planner: consumables and food

- Code: `src/plan/planner/consumables.ts` (pure); the switches are in `src/plan/planner/config.ts`, their values in
  `docs/arch/planner/core.md`.
- When a worker takes a food step (the cook, the fighters' food, the kitchen's levels) is told only in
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
- `KITCHEN` on: the kitchen's ask (`fedNeed`), the cook step (`stockCook`), the kitchen's levels (`nextFoodTier`) and a
  worker's food cap (`fedOver`) exist, and with `FOOD_FISHING` off the road's food need is only a food a cook that is
  on may make now (`cookable`). Off: none of them, and `DEFAULTS.roles` take their other branch.
- `FOOD_FISHING` off: nothing is fished or hunted for food alone (task 027g) — a need's food parent opens no `src:`
  leaf (`Parent.noField`: `supplyNeeds` drops them), `foodFor` takes only a food the bank's ingredients feed
  (`supply.ts feedable`), and the road's food need is for the raw food the bank holds (below).
- `FOOD_FISHING` off leaves the kitchen's ask alone: its `src:` leaves open the field.
- `FOOD_FISHING` on: a food need's ingredients come from the field like any bill's.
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
- Healing is eating where the pool holds a food: `bis.ts healSeconds` — one `use` of `USE_SEC` 4.5 s for the whole
  units the HP missing takes, each at its price, then rest for what is left; rest by the docs otherwise
  (`sim/cost.ts restSeconds`).
- The food a fight eats (`Price.food(lost, maxHp)`): of the pool's foods the loss covers once (`poolFoods`, best heal
  first), the one that heals it fastest, only where that beats resting; else it rests. Without `maxHp`, and in the
  free row, `poolFood`: the best-healing food the loss covers.
- The solver ranks sets resting; the food is priced where a kill is priced (`reach.ts winSecOf`, `fightSecOf`).
- A kill's log factor is `KILL_LOG` 1 with `config.consumables` 1, `KILL_LOG_013` 0.88 with 0 (`config.ts killLog`).

## Needs by work
- `consumableNeeds(world, name)`: every consumable need of the World's works, memoised per World and deciding
  character; none with `config.consumables` 0 or in the free row.
- A potion or food is needed for a work when G + H1 ≤ `NEED_RATIO` × H0 (`NEED_RATIO` 0.85): H0 the work's hours on
  the pool without it, H1 with it made, G its bill for the units the work takes (`supply.ts billOf`, the level roads
  nobody meets yet in it).
- H0 is judged on the pool without its potions (`gearWorld`), so a need holds while its stock is drunk.
- H1's set is `potionSet`: `reach.ts potionRec`, the pool's gear with every potion the character may drink as a
  candidate at `chainSec` on an empty bank (the stock left out: its making is G), only up to `POTION_REACH` 3 levels
  above the character, a party's potions left out (`stage.ts partyPotions`), kept only when admitted.
- A need's food (`foodFor`) is the cheapest a HP by `chainSec` that the loss covers once, never one made of an open
  parent's own material (`parentMats`: the parents' demand and the open objectives' inputs).
- (a) Each fighter's road to its next combat gate (a fighter or a character with no role: `roles.ts fights`), judged
  on its next ten levels; H0 the levels on the pool without potions, a walled level at the pace of the last level
  priced, so a walled road scores a finite number. Scored by its combat bundle (`bundle.ts bundleScore`).
- (a)'s potions: at the pick on the pool without potions, today's XP pick with them (a pick admitted only with a
  potion makes it a need of the road) and two flips (non-boss monsters up to two levels above that give XP, reachable,
  not admitted); H1 per level the better of that monster's run and the pool's; the needs of the monster with the least
  G + H1 are kept.
- (a)'s food with `FOOD_FISHING` on: at the XP pick, `foodFor` eaten against the pool's healing now.
- (a)'s food with `FOOD_FISHING` off: for the raw food the bank holds — judged at the XP pick eating it would make (the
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
- With `FOOD_FISHING` off a food need is `noField`: its label says "the raw in the bank".

## The fight step's take
- `fightTake`: a kill step's potions and food are its `withdraw`, compiled into the fight item's `take` — the units
  for its kills plus `MARGIN`.
- Its potions: the units a win drinks (the forecast's ÷ p, `perWin`), out of what a work of its score may reserve; its
  kills are capped at what that covers, a potion at most a slot's `STACK`.
- `reservable`: the stock the character may plan with (`stock.ts available`), less the demand of an event's reserve
  and of every need of that code that scores better — never a need of this very fight (its monster, this character).
  A food is held back for no work and no event.
- `Take.stocks`: the kills each potion's bank stock covers, the others' running steps off — for the sliver test of
  `decide.ts fightPlan`, which plans the set without a sliver potion (`fightTake`'s `without`), else no candidate.
- The take carries every potion of its set a fight may drink: one only the pessimistic pass drinks (a second restore
  only rolled crits bring on) at what one attempt of that pass drinks (task 027g).
- A potion the stock cannot give leaves the set where it is admitted without it (`admittedWithout`), else the set of
  the gear alone (`gearWorld`); so do a set whose potions cover no kill and a set the solve could not get admitted on
  the whole pool (the search is a heuristic). The gear alone must be admitted with no potion, else no candidate.
- Its food: the one `fedPlan` sends it with (below), when its share holds a unit; the units a win eats (`foodPerWin`: a
  won attempt what its loss takes, a lost one what waking at 1 HP takes, (1 − p) ÷ p lost attempts a win).
- The planned food is at most half the character's bag, and its kills are capped by it as by a potion stack: "the bag
  caps it at N kills (…, B is half of M)".
- An event member's food take is capped at half the bag too (`events.ts`), and a step's reset never puts more than
  half the bag of a food into it, whatever the item says (`queue.ts`, the gear case).
- A set that changed carries its seconds (`fedPlan`'s, plus the walk) and the set (`Take.rec`): the step's `wear`.
- The why: "with <the take> from the bank", or "rests (…)" with `restWhy`'s reason: "eating is not faster: <food> N s
  against M s of rest", "the bank's food heals more than a fight loses", "no food heals so little", "no food in the
  bank; raw for <food> waits for the cook" (or "…, no cook is on"), "no food in the bank, nor raw food to cook", and for
  a worker under the fighters' burn "the bank's cooked food is the fighters': …".
- A combat level whose pick's potions are all held for better works goes on at the pick of the gear alone
  (`decide.ts levelCand`).

## The kitchen
- `cookable`: a cook that is on may make the food at the recipe's level now (`supply.ts mayCraft`).
- `hungry`: the foods the fighters' running kill steps lack — a fighter's kill step whose fight, on the set it wears,
  loses HP a food heals faster than resting, while its take holds no food or less than its kills eat (a win's units ×
  kills × `MARGIN`, at most half the bag), and its share of the bank's food it would eat does not cover that in HP;
  each such food, the most healing first, with its fighters.
- The cook step (`stockCook`): first a food a hungry fighter would eat; then, ahead, while the bank's cooked food in HP
  (`Fed.cooked`) is under the fighters' burn of the kitchen's horizon (`Fed.total`), each food a fight of theirs eats
  (`Fed.eat`), the most healing first.
- The cook ahead leaves out a food `stage.json`'s `noCookAhead` names (its raw stays in the bank); behind a hungry
  fighter it still counts.
- A food is cooked when the bank's raw feeds a run, the worker may cook it and it is made of no open parent's own
  material; a food whose cook is blocked for the worker (`mat:<food>`) is passed over and the next one cooked (task
  050).
- The step: target `mat:<food>`, a craft from the bank's raw, a chunk (`CHUNK_SEC` of crafts at `xp.ts CRAFT_SEC`) or
  what the bank feeds, no parent, score 0; its why "<food> ×n from the bank's raw for <fighters>: <the ahead clause,
  or 'their fight steps rest or take too little food'>"; rule `cook`.
- The food tiers (`foodTiers`): the levels where a fish and its cooked food open together, from the catalog (trout
  20, bass 30, salmon 40, swordfish 50).
- `nextFoodTier`: the first tier above the lower of the holder's fishing and cooking — the kitchen's level target.

## The fighters fight fed
- The kitchen's ask (`fedNeed`, memoised per World; `KITCHEN` on, consumables 1, the fighters that are on below the
  level cap): each fighter's burn at its pick as it would be fed — `pickMonster` on the World with every food all
  fighters eat plentiful. Short of food a pick moves to a monster that loses little, whose burn would never ask for the
  food that moves it back (task 038).
- `burnOf`: the HP a win loses (the fight's loss and, (1 − p) ÷ p times, waking at 1 HP) over the seconds a win fed
  (the most healing food the loss covers, eaten free); a fighter's burn (`Fed.burn`) is that rate over `HORIZON`
  chunks, `Fed.total` their sum.
- `Fed.stock`: the HP the bank holds of the foods every fighter eats — cooked, and the raw a cook may cook now, but not
  the raw of a `noCookAhead` food: it is no food to wait for (task 050). `Fed.cooked`: the cooked part, of the foods a
  fight of theirs eats.
- Short of the burn: the food with the most healing a worker-second — its chain on a bank without it or its
  ingredients, at the quickest worker that is on (`workerSec`: a kill it is admitted to and reaches, a gather it meets
  the gates of), the cook at its level now, no level road; eaten once a win at least (its heal at most the least
  loss) — `Fed.units` of it, sized to the shortfall.
- `fedParents`: the ask as a parent `cons:<food>:fed`, never bought (`market.ts`, rule 1); its `src:` leaves a
  worker's gather or kill, its `mat:` leaf the cook's as the raw comes; scored by the best of the fighters' combat
  bundles over its making hours. No fighter's rank opens it: a fighter fights for XP or its stage set.
- The split (`foodShare`): a step's share of a food is the stock it may plan with plus what the others' running steps
  took of it, × its HP lost a second fed ÷ everyone's (the running kill steps' on the sets they wear — a worker's hunt
  is one more mouth — and an idle fighter's at its pick), at most the stock; nobody else burning, the stock. A fighter
  that decided first took the other's food (task 038).
- A worker's share of a cooked food is at most what the bank holds over the fighters' burn (`fedOver`: `Fed.cooked` −
  `Fed.total`): under it a worker's kill step is sent with none and priced resting (task 048).
- The pick sees the food (`fedPlan`, `reach.ts fightSecOf`): a kill's seconds over a chunk — of the pool's foods the
  loss covers once and that heal faster than resting, the one that leaves the least rest; its share feeds share ÷ n
  kills at the fed seconds, the rest of the chunk rests.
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
- `check-kitchen`, `check-fed`, `check-cheese`, `check-demon`, scenario `food-level-eats` and the `consumables-*`
  scenarios (`docs/arch/checks.md`).
