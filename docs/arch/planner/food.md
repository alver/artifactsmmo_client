# The planner: consumables and food

- **Consumables (task 014, `src/plan/planner/consumables.ts`)**: one writer for an owned character, the plan. **The
  price** (`consPrice`, behind `reach.ts potionPrice` with `config.consumables` 1): a potion or food the pool holds
  costs nothing, any other its chain (`chainSec`: `billOf` for 100 units ÷ 100 by the best-placed maker with its tools,
  a level road left out; ∞ when nobody that is on may make it); healing is eating when the pool holds a food (`bis.ts
  killSeconds(f, price, food)` / `healSeconds`: one `use` of `USE_SEC` 4.5 s — the log's median — the units the HP
  missing takes, then rest), rest by the docs otherwise; `KILL_LOG` 1 on that reading (0.88, `KILL_LOG_013`, with
  consumables 0 — `config.ts killLog`); the solver is solved resting (the food is priced where a kill is priced). **By
  need** (`consumableNeeds`, memoised per World and name), four works — (a) each fighter's road to its next combat gate
  (the pick, two flips and — task 027e — the XP pick with the pool's potions, so a pick admitted only with a potion
  makes it a need of the road; ten levels; a walled level at the pace of the last level priced, so a walled road scores
  a finite number — `gear.ts` (a) likewise), (b) a kill objective nobody wins on the gear alone, (c) a parent's `src:`
  kill leaf likewise, (d) an event with open demand that can still pay (one spawn per member, a reserve) — a potion or
  food is needed when G + H1 ≤ `NEED_RATIO` × H0 (H0 on the pool without the potions, `gearWorld`; H1 with it free,
  `potionSet` = `reach.ts potionRec`: the gear with every potion a candidate at the chain's stock-ignored price, up to
  `POTION_REACH` 3 levels up; G its bill, a recipe or a gathering source nobody meets a level road of the lane's role
  holders — `supply.ts billOf` takes a gathering source's level into the roads with consumables 1); a food never from an
  open parent's own material (`parentMats`). Each need is a parent of supply (`consParents`, key `cons:<code>:<work>`,
  the work's score, demand = `HORIZON` 2 chunks + `MARGIN` a fifth, at most the work's own kills; an event's at most a
  slot's 100 a member, served first: `Parent.reserve`). **The fight step** (`fightTake` from `rank()`'s kill plans): its
  kills capped at what the stock a work of its score may reserve covers (`reservable`: an event's reserve and every
  better work's demand off; at most a utility stack), its potions and food its `withdraw` (+ a fifth), compiled into the
  fight item's `take`; nothing covered: the set without them at its own price, or no candidate; the why says "with 72
  Small Health Potion … from the bank" or "rests (…)". **The forward model** drinks and eats through the bank
  (`consumed`: a kill step's `withdraw` ÷ `MARGIN`, an event step's likewise); `config.consumables` 0 is report 013's
  model whole (potionK's rules; the replay's row C). **Bag stock** (settled point 9): the runtime's World carries `bags`
  (the owned characters' bags less their running steps' inputs); `billOf` and `planMake`'s field sourcing count it, a
  withdrawal and `feedable` do not. The trip of an event member carries its `take` (`tripOf(…, take)`). Bounds for the
  one thread (shortcuts in `reach.ts`, consumables 1 only): a level above a character's own and a bundle's win gates are
  solved on the gear alone; a level above, the road's pace at the character's own level (`cost.ts levelHoursEstimate`)
  and whether a character can ever be an event's member on the fleet's gear (`openOf`: every worn set counted as the
  bank's — task 027: but a fighter's, each fighter plans its own set; a need's potion set and every step's set stay on
  the character's own pool); a need's potion set is keyed on its prices like every solve (task 020: the reuse rules for
  a potion gained or lost are gone). A combat level whose pick's potions are all held for better works goes on at the
  pick of the gear alone (`decide.ts levelCand`). **Task 015, the food**: the food in a fight's plan is the best-healing
  food of the stock (the price: the pool; the step: what its score may reserve) that the fight's loss covers at least
  once (`poolFood(world, name, lost)`; `Price.food` is a function of the loss), and a step's planned food is at most a
  third of its character's bag (task 029, B.3: **half**, the event member's take too) — its kills are capped by it as by
  a potion stack ("the bag caps it at N kills (…, 74 is half of 148)"); the reset never takes more than half the bag
  whatever the item says (`queue.ts` gear case); the forward model eats what the step withdrew, so its cap moves with
  it. **Task 027g (Alex: the workers hunt the materials; nothing is kept in the bank for a later fight — whoever fights
  eats)**: `reservable` holds a food back for no work and no event (potions keep the rule above); a food the pool holds
  (a whole unit — the forward model banks fractions) costs nothing to eat (`consPrice`; its chain prices making more);
  `restWhy` says what is ("eating is not faster: Cooked Gudgeon 8 s against 4 s of rest", "no food in the bank; raw for
  Cheese waits for the cook", "…, nor raw food to cook"). **`FOOD_FISHING`** (`config.ts`, false; `config.foodFishing`
  overrides it for the roads and the checks only): off, a food need opens no gather or kill step (`Parent.noField`:
  `supplyNeeds` drops its `src:` leaves), `foodFor` takes only a food the bank's raw feeds, and the road's food need
  (work (a)) is for the raw food the bank holds — judged at the XP pick eating it would make (the World with what the
  raw makes cooked) against the pool's own pace without that food, per level (`road(…, true, ownF)`), its demand what is
  cooked plus what the raw makes, the raw going to one fighter's road (`rawTaken`) — so the cook (a worker's first tier)
  cooks the by-products (the trout of the algae step, the hunts' meat) a chunk at a time; on, today's chain. **The take
  carries every potion of its set a fight may drink** (027g, C): one the expected fight does not drink but the
  pessimistic pass does (a second restore only rolled crits bring on — the orc's Health Potion of report 027d) at one
  attempt of that pass's use; one the stock cannot give (a worn stack of its own): the set where it is admitted without
  it (`admittedWithout`), else the gear alone; and a set the solve could not get admitted on the whole pool (the search
  is a heuristic: First at the Goblin Wolfrider in row A, 73.5% where the gear alone solves to 77%) takes the gear alone
  too, so the step's verdict is at the floor. Scenario `food-level-eats`. **Task 031 (Alex: the other players get next
  to nothing from potions — do not make them; Third is the kitchen instead of the alchemist)**: **`POTIONS`**
  (`config.ts`, **false**; `config.potions` overrides it for the roads and the checks only) — off, no potion is a need:
  `potionSet` solves none (so (a) names no potion, (b) and (c) — a monster nobody is admitted to on the gear alone — are
  skipped, (d) judges its food only), no potion is a parent of supply, `waitingOf` says "gear", an event member is
  admitted on its pool; a fight is admitted on the gear, the rune and food, and what that does not win is no candidate
  (`fightTake`'s gear alone). The potions the bank holds are drunk as before (`fightTake` from the stock at the chain's
  price) until they are gone; nothing brews more, nothing sells or recycles them; an achievement whose own target is
  brewing stays an objective. **`KITCHEN`** (`config.ts`, **true** since task 031b — task 031 committed it off by its
  rule D.3, on one day: from the World of 11-26 the later fighter reaches combat 50 on road day 34 with it, 33 without;
  play of 11-26/27 then showed the fighters resting beside the bank's uncooked raw food; reports 031, 031b;
  `config.kitchen` overrides it for the roads and the checks only — the roles stay `DEFAULTS.roles'`, a road with the
  other value passes its roles in its patch). On: Third holds cooking and fishing, alchemy is nobody's lane ("The
  roles"); the road's food need (work (a), whether it is one stays `consumableNeeds`' test) is a worker's (1a) — its
  cook step, and its fishing where `FOOD_FISHING` opens one; **the stock first** (`hungry`, `stockCook`; task 048 (C.2,
  C.3): and **ahead** — while the bank's cooked food in HP, of the foods a fight of the fighters eats (`Fed.cooked`,
  `Fed.eat`), is under their burn of the kitchen's horizon (`Fed.total`), whatever the last fight step took: the bank's
  raw of every one of those foods, the most healing first — after rat meat, trout and wolf meat the beef, shrimp and
  cheese, then chicken and gudgeon; apple pie, fried eggs and the cookie only where eggs are —, a chunk at a time, "… is
  under the fighters' burn of 3 h (274k)"; `check-planner` invariant 14 holds it open too): while a fighter's running
  fight step rests (its take holds no food and its loss, on the set it wears, is one a food heals faster than resting)
  or its food take is short of what its kills eat, and the bank does not already hold that much of what it would eat,
  the bank's raw food (fish, milk, the meat a fight drops — rat, wolf, beef, chicken, hellhound) that the cook may make
  (`mayCraft` at the recipe's level) is the cook's step before the rest of (1a): the food that heals most first, a chunk
  (`CHUNK_SEC` of crafts) at a time, no parent (rule `cook`, "worker, the stock first: …"; `check-planner` invariant 14
  holds it open while a fighter still rests); the road's food need with `FOOD_FISHING` off is judged only for a food the
  kitchen can make at its levels (`cookable`); **the kitchen's levels** (`foodTiers`: where a fish and its food open
  together — trout 20, bass 30, salmon 40, swordfish 50, from the catalog): the holder's fishing and cooking rise to the
  next tier above the lower of the two in its tier (3), beside its gear craft, today's scoring among them (each lane's
  best rule-3 level candidate; none scores: the gear craft first) — "worker, the kitchen to 30: fishing 22 → 30: …".
  `scripts/check-kitchen.mts` (the World of 11-26, `scripts/fixtures/world-2026-11-26.json`).

- **The fighters fight fed (task 038; `docs/season-plan.md` 5: the workers are for the fighters' food first)**,
  `consumables.ts`: **the kitchen's ask** (`fedNeed`, `fedParents`; `KITCHEN` on, consumables 1): per fighter the burn
  of its pick as it would be fed (`pickMonster` on the World with every food it eats plentiful — short of food a pick
  moves to a monster that loses little): `burnOf`, HP lost a win (the fight's loss and, (1 − p) ÷ p times, waking at 1
  HP) × the wins of `HORIZON` chunks at the fed seconds; against the HP the bank holds of the foods every fighter eats
  (cooked, and the raw the kitchen cooks now); short of it, the food with the most healing a worker-second — its chain
  at the quickest worker that is on (a kill it is admitted to and reaches, a gather it has the level for), the cook at
  the level now, each eaten once a win at least (`hp` ≤ the least loss) — sized to the shortfall: a parent
  `cons:<food>:fed` (never bought: market rule 1), its `src:` leaves a worker's gather or kill, its `mat:` leaf the
  cook's as the raw comes, scored by the fighters' combat bundles over its making hours. **A worker's order**: the
  market, the stock's cook step, a lane holder's tool (task 046: rule `tool`), then **the fighters' food** (task 055:
  while the stock is under the burn, before `gate` and `tool` — "The roles"; rule `fed`, "worker, the fighters' food:
  …": the ask's leaves and a piece on the stage's `pieces` or a leaf of one — `Candidate.fed`, `.staged` —, today's
  scoring, a food leaf with no score by its key; task 044: and a bag's piece or leaf, `.bag`, with no score by its key
  too, "worker, a bag: …"), then the batch from the bank and the rest of the order; no fighter's step (a fighter fights
  for XP or its stage set). **The split** (`foodShare`): a fight step's share of a food is the stock it may plan with
  plus what the others' running steps took of it, × its HP lost a second fed ÷ everyone's (the running kill steps' on
  the set they wear, an idle fighter's at its pick), at most the stock — so a fighter that decides first no longer takes
  the other's (11-28: Fifth's Death Knight step "with 15 Cooked Trout" for 105 kills after First's 84); a worker's hunt
  is one more mouth. **The pick sees the food** (`fedPlan`, `reach.ts fightSecOf`): a kill's seconds over a chunk — of
  the foods the pool holds that its loss covers once and that heal faster than resting, the one that leaves the least
  rest: its share feeds `share ÷ n` kills at the fed seconds, the rest of the chunk rests; the fight step takes that
  food (`fightTake`), and its verdict's seconds count the rest past its take (`sentSec`, `verdictOf(…, sent)`) — the
  why's "34 s a win" of 11-28 is 80 s with its 15 trout. **A fighter's kill is priced by the model, not the measured
  mean** (`cost.ts measuredFor`, consumables 1): one mean a monster mixed both fighters' fed and unfed steps
  (`kill:owlbear` 81 s of First's 63–69 fed and Fifth's 110–162 resting); task 048 (B.1): a worker's kill too (11-29:
  the Imp's mean was Second's 74–96 s, so Third's "51 kills (1.5 h)" at 222 s a win ran 3.1 h) — a role-less character's
  kills, and every gather, craft and task keep the mean. **Task 048 (C.1): a worker eats only what the fighters leave**
  — its share of a cooked food (`foodShare`) is at most what the bank holds cooked over the fighters' burn of the
  kitchen's horizon (`fedOver`: `Fed.cooked` − `Fed.total`), so under it a worker's fight step is sent with none and
  priced resting, its why "rests (the bank's cooked food is the fighters': 102k HP against their 274k over 3 h)".
  `scripts/check-fed.mts` (the World of 09:46 on 11-28, `scripts/fixtures/world-2026-11-28-0946.json`: the Rat for raw
  rat meat ahead of the training; one stock split by the burns; 5 trout and the pick moves to the Rat); the fixtures
  re-recorded on this tree: `whys-038.json`, `boss-none-038.json`, `bought-none-038.json` (task 045:
  `boss-none-045.json`, `bought-none-045.json` — the same targets, a craft's walks once a bagful in their hours). Task
  048: `scripts/check-demon.mts` (the World of 09:34 UTC on 11-29, `scripts/fixtures/world-2026-11-29-0934.json`, a
  zero-call service's snapshot: the demon's demand and members — a fighter at 0 XP among them —, the Stage card's event,
  the cloak waiting for its horns, one hunter a drop, a worker's kill at its own seconds, the cooking holder's fishing,
  the cook ahead, a worker's food), scenario `event-covered`; re-recorded on this tree: `whys-048.json`,
  `alchemy-none-048.json`, `bought-none-048.json`; task 049 (B; Alex, 11-29): **a piece first** — a piece of the cooking
  holder's craft whose materials are banked (a `gear:` craft the bank feeds) goes before the cook **ahead**
  (`decide.ts`, "worker, a piece first (the bank holds its materials): …"; today's scoring among them), and the cook
  ahead leaves out the cooked foods `stage.json`'s `noCookAhead` names (`World.noCookAhead`, chicken and gudgeon: their
  raw stays; the cook behind a resting fighter still counts them; task 050 (D): the kitchen's ask (`judgeFed`'s stock)
  no longer counts their raw — it is no food to wait for, so the fighters' raw, trout, is asked for and fished beside
  it; task 052 (E, 049's decision 3; 11-30: all 3,052 chicken cooked as a need of First's road, then 1,080 gudgeon): a
  road's food need (consumables work (a), `FOOD_FISHING` off) names no `noCookAhead` food while a food off that list can
  be had — cooked in the bank, its raw banked and cookable now, or a chain a worker that is on gets from the field now
  (`consumables.ts workerGets`, `judgeFed`'s `workerSec` moved out) — with none, as before; `check-cheese` E); **task
  050 (B): the cook's next food** — `stockCook` passes over a food whose cook is blocked (`mat:<food>@<name>`, the
  cheese of 11-29) and takes the next of its list, for a hungry fighter and the cook ahead alike (`check-cheese` B and
  D) — `check-merchant` cases 4–5; `check-tools`' tool cases and `check-kitchen`'s tier (3) walk bank no raw food or
  step past the cook (the cook ahead is not what they test).
