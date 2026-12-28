# The runner: the queue

## The queue
- One runner per character executes everything: the queue (`src/state/queue.ts` runs it; the item vocabulary is
  `src/plan/queue.ts`), paced only by the cooldown each action returns (`setTimeout` chains). It runs in the service:
  closing the tab does not touch it.
- A queue is a stored document (`QueueState`: `items`, `running`, the head's live `note`) under `ammo:v1:queue`; being
  in the `queues` signal is not running, `running` is.
- The items are the only execution vocabulary: the planner compiles its steps down to them
  (`src/plan/planner/compile.ts`) and never runs machinery of its own.
- Every item checks its completion before it acts, so a satisfied item is skipped and a restart resumes mid-item;
  progress lives on the item, and every increment goes through the signal.
- A craft's, a recycle's, a sale's and a training batch's units are counted at the call's echo, before its cooldown
  (`StepCtx.crafted`, the recycle and sell items inside `step()`), so a restart loses no call and makes none twice; a
  fight, a gather and a task-loop's turn-in count after the cooldown (task 047b).
- Shared risky mechanics — the bank-off, food-first healing, the fight gate, gear swaps — live once in
  `src/state/exec.ts`; the cooldown-paced primitives (wait, move, nearest tile, deposit) in `src/state/loopkit.ts`.

## The items
- `fight` ×`times` (0 = forever): `gear` re-derives the set each round and swaps when it improves; `food` (on unless
  `false`) eats between fights and provisions when the hand runs dry; `take` and `wear` are a planner step's planned
  consumables, toll and set (`docs/arch/gear.md`); `party` is a boss fought together (`planner/party.md`);
  `ended` ends it. A lost fight is an outcome, the gate's refusal or the brake ends the item (`docs/arch/fight.md`).
- A take's potion past a slot's 100: the reset wears 100, the rest rides in the bag (`keep` through a bank-off); the runner tops
  the slot up from it under `SHORT_STACK` between fights (`queue.ts topUp`; `planner/party.md`, what rides).
- A reset's take never fills the bag: its toll — the way in and back (an item with a `teleport`), a key, a carried
  item — is withdrawn first, then the potions and the food (`queue.ts eaten`), each withdrawal leaving a unit of the bag
  free. A bag short of the plan costs the last potions of the take, never the entry: `runParty`'s full-bag end is the
  drops' rule and a take alone does not reach it.
- A party's end (`runParty`) is a line in every member's log ("the party vs Pixie ends: Fourth's bag is full"); the
  planner keeps that reason as the member's `end` record's `why`, and as its block's where the step ended with no unit
  ("ended empty: Fourth's bag is full").
- `gather` ×`times` (0 = forever): `gear` keeps the bank's gathering set for the resource's skill on; `take` is a toll.
- `craft` ×`quantity` (0 = forever: a bagful from the bank, craft, deposit, until the bank cannot feed the recipe; it
  completes then). A finite order no bag + bank can feed fails at once, naming the missing ingredient.
- A craft fits what it makes: the game checks the bag after the craft, so a bagful is ⌊bag ÷ the more of a run's
  materials and its products⌋ runs — the craft item, `exec.ts produceOnce` and the planner's `cost.ts craftTrips`
  (task 050).
- The craft item's bag is the room beside what the bank has no slot for (`noSlotFor`: a swap's pieces in a full bank),
  so two or three refused pieces end nothing; only a bag with no room for one run and nothing bankable ends it
  (`bankOff`'s `BankFullError`).
- A finite craft whose products the bag already holds is done at once, with a skip line saying so ("… holds N already
  (the bank has no slot for it)"), so a planner step that made none ends with that reason.
- A craft answered 497 while the bag holds only its own materials marks the item `full` (runLoop banks the bag; the
  next batch takes the room of materials and products together); a second such 497 pauses it, and the planner blocks
  the step.
- `craft` with `wait` holds and looks again every 15 s when bag + bank cannot feed one run, instead of pausing;
  nothing writes it now.
- `withdraw`: done when the bag holds the quantity, or when a full bag holds nothing else; no stock left in the bank
  pauses it.
- `withdraw` of `gold`: a fare into the pocket at the nearest bank — done when the pocket holds the quantity; the bank short, the
  item is skipped (a buy behind a paid way: `compile.ts`, the island's trader).
- `deposit-all`: done when nothing the bank has a slot for is left in the bag and the pocket is empty (but the way back's
  fare behind a fare, below).
- `buy` (an NPC): self-funds from the bank's gold; done only once `bought` is on the item — set the moment `npc/buy`
  succeeds and checked first on every tick, so the tick that withdraws the gold is not the purchase, and a discarded
  tick or a restart never buys twice. One call buys the whole quantity.
- `sell`: to the NPC that buys the code (`acquire.ts npcForSell`), pulling bank stock a bagful at a time when the
  hand is empty; each sale a `sale` record; `partial` completes when the stock runs out instead of pausing.
- `recycle`: at the workshop that crafts the code, pulling bank stock as `sell` does.
- `delete` ×`quantity`: the bag's copies deleted with the game's `delete` (`actions.deleteItem`; counted at the echo, a
  `delete` record each), then the next bagful withdrawn; done when `quantity` are gone or the bank holds none. Only the
  planner's delete step writes it, for a code of the stage's `drop` or one Alex marked (`planner/bank.md`); off the
  list, or the mark taken off, drops it.
- `use` ×`quantity` (the drink step's): teleport potions used one a call (counted at the echo), each landing the hero, a bagful at
  a time; a landing behind a paid way: the way back's fare in the pocket first (`loopkit.ts fareBack`); a 490 on the landing: a
  tile beside it between two (`off`); a 404, 476, 478, 496: one line, ended.
- `train`: a crafting level (below).
- `gear`: `desired` (a frozen slot map), `job` (a live spec solved at run time), `wear` (a planner step's set),
  `reset` (a full bank reset first), `keep`; done when the worn set matches what is to be had (`docs/arch/gear.md`).
- `task-loop` ×`times` (0 = forever): accept → work the current task → turn in, one item; `done` counts turn-ins.
  A bank reset into the task's set once a task (`geared` remembers it), then the monster is fought, or the item got
  in the field — gathered, or gathered and crafted — and handed to the items master a bagful at a time: task stock
  never moves through the bank.
- A task-loop's dead end (`giveUpTask`: no field source, or the gate or the brake refuses its monster): an items
  task's bank stock is handed over, then the task is cancelled for a tasks coin, fetched from the bank when not in
  hand; only with no coin anywhere does the queue pause.
- `task-visit`: one visit to the tasks master — a finished task turned in, `cancel` cancelled while it is the task
  held (a coin from the bag or the bank; with none, the task is kept), a monsters task taken when none is held
  (`planner/tasks.md`).
- `task-bank` (the planner's items tasks from the bank, `planner/tasks.md`), one action a tick (`queue.ts runTaskBank`): a
  finished task turned in at its master (`done` counts them, the item ends at `times`), an items task taken at the items master; the
  held monsters task the step names (`cancel`) given back for a coin, any other monsters task ends the item. An items task `fill`
  holds units of: its units in the bag traded at the items master once they make its count (or fill the bag); a code of `make` crafted
  at the workshop from the materials in the bag (at most what `make` allows); else a withdrawal of it; else its recipe's materials for
  whole runs withdrawn — `fill` counting down what is traded (the bag's units are part of it: a spawn's reset that banks them takes
  nothing off), `make` what is crafted; one it does not hold enough of is given back for a coin while `coins` last (no coin left: the
  task is kept and the item ends).
- Cancelling fetches the coin, walks and cancels in one call (`cancelTask`, every leg with `walkTo`): a no-win
  verdict exists only on the monster's tile, so returning between the legs walked straight back there.
- `offering`: today's seasonal offerings (below).
- `claim`: every pending reward claimed at the bank, then what it claimed (`got`) deposited — a bid's fill (source
  `grand_exchange`) writes a `market` `filled` record and its `spend` (`bid`, the order's price); a sold order's gold (the same
  source, `gold` and no item) is claimed as no income (`journal.ts notIncome`) and banked; a reward that does not fit the bag
  is a 497 the full-bag path banks first.
- `expand`: one bank expansion at the agreed `price`: a higher price at the bank skips it; the gold is withdrawn to the
  pocket, `buyExpansion`, then one read of `/my/bank`; `bought` as for `buy` (`planner/bank.md`).
- `ge-buy`: one Grand Exchange purchase — exactly price × quantity withdrawn, the order read again by its id at the
  exchange and bought only at `price`; `bought` (the units) at the echo; `ended` is the market's answer, nothing bought
  (`planner/money.md`).
- `ge-bid` (task 089): a buy order — exactly price × quantity withdrawn, ours taken back first at the exchange (`cancel`:
  `cancelled` at the echo, a `market` `cancelled` record; 404, filled meanwhile, counts as taken back), the code's buy
  orders read again (another's above `price` and under `max`: not placed, the decision prices anew), `create_buy_order`
  (`placed`, the order's id, at the echo; a `market` `bid` record); `quantity` 0 is the cancel alone. Any game code ends it
  `not placed` (a `market` record with the code; the code held 6 h: `planner/bids.md`); counted as one unit, so
  it is no strike.
- `ge-sell` (task 100): an offer — the units withdrawn at the bank (what it holds, what the bag takes), the code's orders read
  again at the exchange: another's buy order at `min` or more filled, the highest first, at most its units and 100 a call
  (`grandexchange/fill`: the gold to the pocket at once; `done` at the echo, a `market` `filled into` record), the book read
  again after each; else, `price` above 0, one sell order at `market.ts offerPrice` from that read (`create_sell_order`:
  `placed` and `done` at the echo, `sellPlaced`, a `market` `offer` record). Any game code, the bank short, no price or (fills
  only, nothing sold) no buy order left ends it `not offered` (a `market` record with the code; the code held 6 h); counted as one unit, so it is no strike. The step's
  deposit-all banks the fill's gold and any unsold unit (a refused order's units: a bounce the harness expects).
  Task 102: with `cancel` (a stale order of ours) it takes that one back first at the exchange (`grandexchange/cancel`; `cancelled` at
  the echo, before the cooldown; `sellGone`; a `market` `taken back` record; 404: gone already) — the units to the bag; of quantity
  0 that alone. With `under` the order's price is `market.ts stepDown`'s under it (at its min: the min).

## Pause, skip, hold
- A failure pauses the queue: the item stays at the head with its error, `running` drops to false, a `pause` record
  is written; the pause text ends in `(code N)` for a game code. The planner removes a paused interrupt and blocks a
  paused step (`planner/core.md`).
- A missing map target — no monster, resource, NPC, workshop, master or bank on the map, e.g. an expired event — skips
  the item with a log line (`skipItem`), so queues survive events ending.
- No route to the item's place (a `NoRouteError` from `moveTo`, `bankOff` or a gear swap) skips it the same way.
- 598 "not found on this map" at action time is a vanished target: the item runs once more and picks its tile
  again; a second 598 in a row skips it.
- A full bag (497) inside an item: runLoop banks the bag (`bankOff` with the item's `keep`) and goes on; a bag full of
  codes the bank has no slot for (`BankFullError`) ends the item, never a pause (`planner/bank.md`).
- A bank race never pauses: a withdrawal answered 404 or 478 (another character took the stock) drops the code from
  the local `bankItems` and re-plans next tick (`gearSwapStep`, `runStep`); 461 is waited out inside `api()`.
- 486 "an action is already in progress" (the answer to the retry after a server 500) is held `BUSY_WAIT_S` 5 s and
  retried `BUSY_RETRIES` 24 times in a row (two minutes) before it pauses.
- An outage is held 60 s and retried, never paused (`isOutage`): code 0 (the client gave up on the transport or on a
  bad answer, or `act()` refused an answer with no echo: `docs/arch/sync.md`), or a code ≥ 500 that
  `docs/api/openapi.json` does not define (500, 502, …); its note is `OUTAGE_NOTE`, which the planner's watchdog reads as the
  game not answering (no wedge while one holds: `planner/core.md`).
- A code ≥ 500 the document defines (`GAME_CODES`: 550–552, 560–567, 570–577, 595, 596, 598) is the game's answer and
  takes the ordinary error path.
- A `move` answered 595 or 596 where `route()` found a path pauses with "the map's regions are wrong".

## Movement: layers and transitions
- The map has three layers (overworld, underground, interior) joined by transition tiles. `move`
  path-finds inside one layer; `transition` is the only way between layers.
- `src/plan/route.ts` (pure) builds regions once a catalog — the tiles `move` travels between: never `blocked`;
  `restricted` only with restricted (the Enchanted Forest is entered by its toll transition); `conditional` a
  destination, never a corridor.
- `route(from, to, may)` returns walk and transition legs through the transitions `may` opens; `FREE` opens those
  without conditions.
- `travelSec`: 5 s a map crossed plus 5 s a transition.
- The runner's `loopkit.ts mayFor(ch)` opens `FREE` plus every transition whose conditions the character meets now:
  an achievement of the account, the key in its bag, the carried item in its bag or worn, the fare in its pocket —
  twice the fare where the way back is paid too, so nobody is stranded.
- The planner's `reach.ts mayOf` opens what the plan can meet (`planner/money.md`); from behind a fare the
  reset walks back on the pocket's fare whatever its step is, and the planner decides there as at that bank
  (`reach.ts homed`, `planner/order.md`).
- `nearest(type, code, character)` considers only tiles with a route, ranked by travel time; live event tiles count,
  on their own layer. `nearestBank` picks a conditional (achievement-gated) bank only once the account's achievement is
  done (`access.ts tileGate`: the island's, `secure_the_island`) — then whoever stands on its side banks there.
- Behind a fare no deposit sweeps the way back's fare from the pocket (`loopkit.ts wayBackFare`: the gold fares to the
  nearest bank no achievement gates, 0 on free tiles — `depositAll`, the reset's gold, the `deposit-all` and `claim` items):
  at the island's bank nobody is stranded.
- `moveTo(name, place)` walks one leg a call and returns true once there, so a route is interruptible between legs;
  callers re-derive the target every tick and check a full bag before walking toward work, so a bank trip of several
  legs never turns back.
- A teleport into restricted tiles (task 072, `loopkit.ts teleportFor`): a target on restricted tiles, the character outside
  their region and an item in its bag whose `teleport` lands in it (`reach.ts teleportsInto`: the Enchanted Potion) — its
  `use` (the bags' action) is `moveTo`'s leg before any route, the fare's way included; then the walk on the restricted
  tiles. `nearest` counts that way (5 s and the walk). No other teleport is used. A toll's teleport rides `keep` as a key
  does: it is no food (`queue.ts eaten`) and never "ran dry".
- `walkTo` walks every leg (at most 12) for the one sequence that must not split: the coin fetch and the cancel.
- `isAt` compares x, y and layer. No route: no candidate from `nearest` (`missingText` says "only on another layer")
  or a `NoRouteError` from `moveTo`.
- An item's stored x, y without `layer` is on the overworld (`pinnedAt`); a `runStep` target carries a `Place` (`at`).

## The offering item
- The `offering` item does today's seasonal offerings at the Seasonal Altar: combat and two rotating skills a day.
- Today's offerings are read once a character a UTC day (`offerings.ts todayOfferings`, `loadOfferings`; the cache
  `offerings` in `store.ts`, persisted, folded from the accept and complete echoes in `apply.ts`) — never polled. A
  read answered 575 (none today) skips the item, and no read is tried for an hour.
- At the altar it completes what the bag covers, then accepts every open category first — the favor's ×1.5 XP and
  drops help the farming — then gets the first owed requirement, then back to the altar.
- It accepts only what it can complete: `canObtainOffering` dry-runs the same sources (the bank, the favored target —
  or another monster with the drop when the favored one is off the map —, the field source, the fight's verdict).
- `offeringPick` takes the character's own bracket, else the next lower one that clears (the game accepts a lower
  bracket; the reward is a share of the character's level XP either way); with none, the category is skipped for the
  day, not accepted.
- A requirement comes from the bank, else the favored target, else its field source, a craft two levels deep. A craft
  offering never takes its product from the bank (banked gear is the fleet's) — but a potion (`queue.ts offeringBank`).
- A dead end skips the category for the day (`day`, `skip` on the item; `offeringSkips` says why) instead of pausing.
- What an offering may give away (`offerings.ts keptFromOfferings`, `offeringMayTake`): never from the bank — as the
  requirement or as a craft's ingredient at any depth — a code some recipe uses that cannot be had again at will:
  event-only (every node or monster that drops it stands on an event's tiles, or only an achievement pays it), a boss
  or raid drop, bought with tasks coins, or rare (over `RARE_ACTIONS` actions a unit).
- The bank it reads is the bank less what the planner's running steps reserved (`exec.ts freeQty`). A code it may not
  take from the bank comes from the favored target or the field, else a lower bracket, else the category is skipped.
- An owned character's offering fights wear the one verdict's set, brew and cook nothing, eat what is in hand and
  rest (`queue.ts ctxOf`; `docs/arch/gear.md`).
- Its own codes: 575 at the altar skips the category; 574, 576, 577 (the cached day is stale) read the day again; 598
  is any item's: looked for again, skipped at the second in a row.
- The trigger is the planner's (`catchUpOfferings`; the offerings day starts at 00:05 UTC; a removed interrupt comes
  back an hour later, three times a day at most: `planner/core.md`).
- An offering left open is tried again that day once its item is in the bank (`queue.ts offeringsBanked`: a category
  not done whose bracket item, or a lower bracket's, the bank holds for it — `freeQty`, `offeringMayTake`,
  `offeringBank`): the five-minute tick's `catchUpOfferings` → `retryOffering`, at most once an hour a category
  (`PlannerState.offered[name].retried`), every such category in one interrupt, the others in its `skip`; a dev-log
  line `offering tried again: <categories> — its item is in the bank`.
- The day's alchemy offerings' potions an owned character cannot brew itself (`state/planner.ts offeringAsks`, from the
  day's cache, the runtime's World only) are a need of the alchemy holder (`train.ts offeringParents`, key
  `offer:alchemy`, no points), taken by a worker's rule `fed` (`planner/order.md`); the brew goes to the bank
  and the next retry takes it.
- The favors feed A Helping Hand (50 → 5 `altar_doll`, −10% gather and craft cooldown) and A Favored Champion (500 → 5
  `altar_totem`, Lv 40).

## The `train` item
- It levels a crafting skill — a workshop skill or alchemy (`isCraftSkill`) — in a self-contained loop
  (`runTrainCraft`): `toLevel` (0 = forever) or `levels` = +N from the level it started at (`from`, recorded on its
  first run). The planner's train step writes it with `levels: 1` and `gear` (`planner/training.md`).
- A planner's item names its recipe and runs (`code`, `runs`, `done` — the one picker's, `plan/planner/train.ts`):
  the loop crafts that recipe (`loopPick`) and ends when its runs are made (the last batch's products recycled first)
  or the level is reached.
- It ends — never a pause — where an ingredient the bank lacks is one the crafter cannot get itself: its skip line ends
  "— the fleet supplies it" (`FLEET_SUPPLIES`), and the planner writes no block for such an end. With `bank` it takes its
  batch from the bank only and never gathers or hunts; a code in its `fleet` (a capped fighter's kill, the planner's) it
  takes from the bank only, else it ends the same way ("…: none in the bank, and the hunter's — the fleet supplies it").
- A batch is half a bag of direct materials (`batchRuns`); a one-deep sub-craft is staged through the free half a
  bagful at a time, so a batch's raw ore never has to fit at once.
- `sourceOne` fills a short ingredient: the bank → a gather → a hunt → a one-deep sub-craft.
- Its hunt wears the one verdict's fight set (`fightGear`; `docs/arch/gear.md`) and is priced at its verdict's
  seconds a win (`huntSec`; `FIGHT_SEC` for a character the planner does not own).
- An owned character's hunt eats the bank's best food, withdrawn (`exec.ts provisionFood`: the bank only — nothing
  cooked or gathered), eaten where the deficit covers a unit; any other train loop's fights rest.
- An owned character's hunt never takes more than the bag holds beside its batch (`StepCtx.room` from `trainRoom`: a
  third each, to the potion stacks and the food, of the bag less the batch's direct materials and a set's 12 pieces).
- Before a batch's craft, where the loop has hunted or gathered in another set, it wears the craft's set (`craftSet`:
  `desiredForJob`'s craft job, wisdom and the cut) when the XP the set's wisdom adds to the batch (`xp.ts craftXp` × the
  wisdom gained ÷ 1000 × its runs) pays the swap's seconds — the detour by the bank and `STEP_BANK_SEC` — at the level's
  XP an hour (the item's `xph`, the planner's); else, and without `xph`, the weapon slot alone takes the best
  `<skill>_crafting` tool (`craftGear`; it alternates with the gathering tool in the bag, since `trainKeep` holds spare
  tools). The differ equips last, so a swap begun is worn whole: no bounce. The recycle wears whatever is on.
- After a craft the product is recycled, or banked when it is not to be recycled; then the loop repeats. A recipe the
  stage's `train` names (the item's `listed`) is recycled wherever the game recycles it, less a tool's copy kept for its
  lane's holder (`keep`, `trainSpare`: `planner/training.md`).
- An item without `code` (the harness's) picks with `trainRecipe`: the best XP per fleet-second among the recipes the
  crafter can feed — `xp.ts craftXp` (tier base by item level, a √ingredients multiplier, zero more than 10 levels
  above the item) over `CRAFT_SEC` plus the materials' field seconds (a gather, a one-deep smelt of gathers, or a drop
  fight it is admitted to, `canBeat`), less recycling's floor((n−1)/5)+1 units back (`recycleReturn`).
- In `trainRecipe` stock on hand is already paid for: over one batch only the runs `stockOf` cannot cover cost field
  time; an ingredient nobody can produce counts free while bag + bank cover a run and caps the batch at that stock.
- Automation never recycles a product of a rare ingredient (`xp.ts autoRecyclable`): recycling hands back random
  units, so a gem or a tasks-coin crystal is mostly lost — but the train loop's product holding a coin's material
  (`xp.ts trainRecycles`: a run's product is made for its XP, its coins counted as spent). An ingredient over
  `RARE_ACTIONS` (50) actions a unit from its cheapest source (the best drop rate, a craft's ingredients summed, an NPC
  trade priced in drops; gold prices do not count) keeps the product banked — in the train picker (no candidate unless a
  coin's material is in it), the train loop and the recycling achievement; one that is itself crafted only when one of its own ingredients is rare (a gem by its stone; a skeleton
  piece or a Dreadful Amulet, many common actions, is not). The `recycle` item (the planner's tidy step) is not gated.
- Branches only the deleted helper and combat-training shapes reach stay inside surviving functions: `helpersOf`, the
  `for` reads of `trainKeep` and `sourceOne`, the combat-train terms of `keepOf` and `ctxOf` (task 018).

## Running and stopping
- `runQueue` starts a stopped queue (clearing a paused head's error); `startQueue` is the same for the harness, refused
  for an owned character. A queue with no items left stops itself ("queue complete").
- `haltQueue` (the planner's take-over and hand-back) persists `running: false` at once, so a reload never resurrects
  a stopped queue, while the loop drains its in-flight action; `liveLoops` covers that gap, so a `runQueue` during the
  drain cancels the stop instead of launching a second loop. Never two loops a character.
- `resumeQueue()` re-launches the queues that were running, from `boot()` in `sync.ts` after the sync; a
  queue whose character is gone is demoted to stopped, its items kept.
- In dev the supervisor restarts the whole service on an engine edit (a hot swap would leave the old runLoop running
  against old objects); `queue.ts` and `planner.ts` reload the tab on HMR so its mirror signals stay single.

## The runner pattern
- The pattern for a runner: a `signal<Record<name, Job>>`, a module-level `stopFlags` Set, `step()` = one action then
  `waitCooldownFull` (`src/state/loopkit.ts`).
- A cooldown is waited by the game's clock (`lib/util.ts cooldownLeft`): the local clock corrected by the skew of the
  latest echo, its `cooldown.started_at` less its arrival (`noteEcho` in `act()`); before a character's first echo of
  the run, the local clock (task 032).
- Reload-resume: the job signal is hydrated from its own `localStorage` key at module load, an `effect()` writes it
  back on change, and `resumeQueue()` re-launches after the boot sync. Hydrate before the persisting `effect` first
  runs or it overwrites the saved jobs; both only `if (IS_SERVER)`.
- Runner persistence never goes through `persist.ts` (the import cycle persist → queue → actions → apply → persist):
  the runner owns its key.

## Who writes a queue
- The planner is the only writer: `src/state/planner.ts` appends a step's items to an empty owned queue (`itemsOf`, ids
  `pl:<step.key>:<i>`) and puts `interrupt()` ahead of the step (ids `pl:int:<cls>:<what>:<i>`, classes `group` ›
  `event` › `merchant` › `bank` › `offering` › `claim`; `planner/core.md`).
- It writes through `insertItem`, `dropItem`, `runQueue`, `haltQueue`, `resetQueue` (`queue.ts`, not exposed). Its
  event standing orders (`src/state/eventorders.ts`) issue their trips through `interrupt()` and drop a trip's items
  with `dropItem` when its demand is covered.
- A character whose planner is off gets no item from anyone — no offering, event trip, merchant order or training.
  Switched off (the stage file's `priorities.on`, or the stored config's `on`), its queue is emptied and stopped and it stands still.
- `addItem` and `startQueue` survive, not exposed, for the harness (`t.queue`); they refuse an owned character with one
  log line. The tab edits no queue and plays no character.
- What the tab can ask the service for: `importLocal` (the one-time migration) alone (task 109).
- Stored state of the deleted features is dropped at boot, one raw line each (`sync.ts dropOld`): the keys
  `ammo:v1:hive` and `ammo:v1:offeringsDaily`, the pins in `ammo:v1:state`, and from a stored queue (`queue.ts
  loadStored` → `droppedAtLoad`) every item of a deleted kind (`move`, `rest`, `accept-task`, `work-task`, `deliver`,
  `turn-in`, `prepare`), a `train` of combat or a gathering skill or with `for`, and the 🔁 flag.

## Gone, not to come back
- Decision 15 (`docs/decisions.md`; its text in `docs/archive/rework-2026-11-30.md`) and the clean-ups after it
  (task 018, task 028) removed, for good:
- The old planner and campaign layer (goal compiler, task and train-craft phase machines, acquisition resolver):
  `src/plan/acquire.ts` keeps only `npcForSell`.
- The hive (pipelined crafts across characters); the craft item's `wait` is its leftover.
- The pins (skill pins, craft pins, "Train pins").
- The `train` item of combat and of a gathering skill: the planner trains crafts only.
- The helpers ("Fleet helps", a `train` with `for`).
- The queue's 🔁 repeat flag.
- The queue editor and every "+ Queue" button, the Fleet offerings fold and the altar drawer's manual accept and
  complete.
- The Group fight fold's `prepare` item: a boss is fought by the planner's party step.
- Direct play from the tab: the action bar, gear slots, the drawer's actions, claiming a reward, walking by a map
  click; `act` and `move` are not exposed.
- The old daily offerings trigger: the planner's catch-up issues the offering interrupt.
- The old Roadmap tab (milestones to Lv 40, fleet analysis): today's Roadmap is drawn from the planner and the outlook.
- The gear coverage view: the planner's gear by need answers what the fleet lacks.
- The standing orders of a character the planner does not own.

## Checks
- `check-offering`, `check-recycle`, `check-carries`; scenarios `craft-fits-products`, `craft-full-twice`,
  `bank-full-craft`, `bank-delete`, `cooldown-skew`, `offering-keeps-lizard-eyes`, `offering-drained-stack`, `offering-retry`, `offering-retry-category`,
  `train-from-bank`, `train-bank-only`, `train-gear-loop`, `cleanup-boot` (`docs/arch/checks.md`).
