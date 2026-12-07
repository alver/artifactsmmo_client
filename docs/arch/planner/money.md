# The planner: gold, the market, tolls

- The market read (the standing poll of the Grand Exchange's orders) and the merchants' standing order (the sell list,
  the wishlist, `npcBuys`) are told in `docs/arch/sync.md`.
- Tasks coins earned by tasks are told in `docs/arch/planner/tasks.md`.

## The market: a need may be bought
- The runtime's World carries the last read's sell orders (id, code, price, quantity, account) and the references read
  so far as `world.market` (`state/market.ts marketOf`); before the first read there is none.
- The forward model's World has none (`road.ts` drops it): the outlook, the roads and the replay buy nothing, and a
  World with no `world.market` decides as if there were no market.
- `config.market`'s day at 0: nothing is bought (`market.ts marketOffers` and `marketQuote` answer nothing).
- The needs judged (`decide.ts rank` → `market.ts marketOffers`): a gear piece of the plan, one copy a wearer, less the
  units in flight; every supply leaf but the tasks coins, its shortfall in items; an intermediate (a plank, a bar: `market.ts
  rawOf`) for the units its stock and the bank's raw do not make (`rawCovers`), its own chain their gather and craft;
  bought or in flight they close the raw's leaf (`decide.ts srcInFlight`).
- Only a code with a sell order of another account is judged (`market.ts bestOrder`: the lowest ask, then the most
  units, then the id).
- The market buys only for a need: nothing for stock but the salmon's and the raid's kit's (below); it sells nothing; a buy
  order is placed only for a code the stage's `bids` lists ("A buy order", below).
- Rule 1: never a potion, a food or their ingredient — a consumables parent's leaf, the leaf of an objective that makes
  one, a leaf of the raid's way in (`offer:raid:`), an item of type utility or consumable.
- Its first exception (Alex, 12-02): the salmon of the raid's way in (the Enchanted Potion), bought to a stock:
  while a listed raid the service has read is reached by an item brewed of salmon and nobody that is on fishes 40
  (`train.ts salmonStock`), the bank keeps `SALMON_STOCK` 50 — under half of it the difference is wanted, the potion's need
  open or not, and stays wanted until the stock is whole; fished from then on. No step buys it (`decide.ts` leaves the
  salmon out of the needs judged while the stock stands); the stock is no cook's (`consumables.ts parentMats`) and no
  merchant's sale (`bank.ts soldKept`).
- Its purchase (`market.ts stockBuy`): the nearest worker by its walk to the exchange that is on and in no party, the
  salmon judged as a material with no chain of ours (`MarketNeed.bought`: rule 2 has nothing to compare with, the
  reference from 3 trades at least), rules 3 and 4 as any but beside the party's wanted runes (their gold is not kept
  from the stock's purse: the floor, the fares and the other reserves are); a smaller order taken whole, the rest still
  wanted. In play
  `state/planner.ts salmonCheck` on the five-minute tick, with the last ten-minute read: the `merchant` interrupt of that
  worker [deposit-all, the `ge-buy`, deposit-all], one at a time (a `spend` `market` record as any purchase); the salmon's
  reference read ahead while the stock is wanted (at most once an hour). Else the stock's wanted line, "Salmon ×50 wanted:
  no sell order stands" or the refusing rule's why ("… ask 5 above 1.25 × 2 (…)", "… the ask 2 — the bank's gold after it
  would not cover …"), in the synced `marketState.stock` (the Roadmap's season strip) and a raw line each time it changes.
- Its second (Alex, 12-04): the raid's kit (`market.ts kitBuy`, task 082) — each potion of a listed raid's kit the fleet
  brews, short of its window (`party.ts kitPotions`), and each leaf of its chain the fleet lacks for that shortfall
  (`supply.ts billOf`, the bank's first; today Greater Health, egg, glowstem, algae) is judged as any need's leaf
  (`MarketNeed.kit`: rule 1 lifted) under rules 2 to 4 — the potion against its whole chain's hours, the purse beside the
  party's runes kept, the floor on worth (below) only while the raid's window is more than `RAID_SOON_H` away. The one of the most hours saved a gold is bought on the salmon's tick and pattern, after it (one purchase
  at a time for both, the nearest free worker, a smaller order taken whole, the rest still wanted; its codes' references
  read ahead). What it banks closes the same shortfall; the hunt, the gather and the brew never wait for it, and a step in
  flight is not dropped. Else the wanted lines, a why each (codes with one why on one line: "Greater Health Potion ×419,
  Egg ×203 wanted: no sell order stands"), after the salmon's in `marketState.stock`. No other potion's ingredient and no food moves: rule 1 holds for them. A raid piece's leaves
  (`offer:kit:<raid>:<piece>`, the Snakeskin Armor's Jasper Crystal) are no potion's: a decision judges them as any need's.
- Rule 2, it pays where gold is faster (Alex, 11-29): the purchase's gold at the fleet's measured income
  (`World.merchants.income`, below; none, or 0: `config.goldPerHour`) plus the trip (bank → the exchange → bank,
  `cost.ts stepSec`) is at most `MARKET_PAYS` 1 × the hours the plan's own chain takes for the same units.
- The why says both sides: "Snake Hide ×79 at 5 (reference …): 395 gold is 0.2 h with the trip against 1.2 h to make";
  refused, "… — more than to make".
- A bought piece's G (`gear.ts makeHours`), a no-source material's quote (`marketQuote`) and a fare keep `goldPerHour`.
- The own chain (`market.ts ownHours`): `billOf` with the code itself opened, no market in it, a level road left out;
  ∞ when it cannot be had.
- A kill of the own chain is priced only where someone of ours hunts it: a worker or a character with no role that is
  on and admitted, a fighter at the level cap admitted, or a fighter admitted that gets combat XP from it — for a
  training's need alone only with `TRAIN_HUNT`; or a monster's stock plan (not for a training's alone); else ∞, "no source
  of ours".
- The tasks coins of the own chain at the cap (`market.ts capCoins`): while a fighter at the level cap is on, the coins
  the chain lacks (the bank's above `COIN_FLOOR` taken first) cost nothing where the capped fighters' measured take a day
  (`World.merchants.coins`, below) brings them within the hours the parent's other leaves take (`MarketNeed.chain`, the
  parent's chain, less this code's own); else, or with no capped fighter on, they are priced as any coin. The why says
  which: "15,000 gold is 9.7 h with the trip against 0.0 h to make (the 24 coins short are First's task (30 a day),
  within the 117 h its other leaves take) — more than to make". No ban: a bill waiting on the coin material alone buys it
  as any.
- Rule 3, a fair price: the ask is at most `MARKET_FAIR` 1.25 × the code's reference; no reference, or none read yet:
  not bought.
- The reference (`state/market.ts refOf`, `MARKET_WINDOWS`): the median unit price of the code's trades of 7 days
  (`GET /grandexchange/history/{code}`, every page, a public data endpoint); with none, the median of its lowest ask
  over 72 h of `logs/market/` once it has been on sale 24 h (`asksOf`); else none.
- A reference is read only for a code that passed rules 1 and 2 and lacks one (`noteOffers` → `wantRefs`), one code
  at a time, at most once an hour a code; a failed read waits its hour too.
- With no chain of ours to compare with (a material with no source of ours, a bought piece) the reference holds an ask
  only as the median of at least `MARKET_MIN_TRADES` 3 trades of 7 days; one from asks or fewer trades: "n trades in
  7 days, no price to hold the ask against". With a chain of ours any reference serves.
- Rule 4, the purse (`config.market`; `MARKET_DAY_GOLD` 50,000 a UTC day, `MARKET_PIECE_GOLD` 20,000 a purchase; two
  rows on the Roadmap's Priorities card): a purchase at most the piece's gold; the day's purchases, the others' in
  flight counted, at most the day's gold; the bank's gold after it covers the floor and the reserves.
- The floor (Alex, 12-04): `src/plan/events.ts GOLD_FLOOR` 5,000 gold and `COIN_FLOOR` 5 tasks coins. The bank's gold
  for rule 4 is `stock.ts available` of gold — the bank's gold less the others' reservations (their fares among them)
  less the floor — less the reserves.
- The reserves (`party.ts reservesOf`): what waits for gold, by name — the next expansion while it would be bought but for
  the gold (`bank.ts expansionDue`: under `EXPAND_BELOW` 10 free slots, nothing left to tidy, its price at most
  `config.expansionCap`; else a line of 0 gold says why: "… not due — 15 slots free"); a due
  expansion's is not kept from the bids (below) nor from the raid's kit inside `RAID_SOON_H` (`market.ts keptFor`); the
  party's wanted runes (the stage's listed runes short of their count among them); a stage's
  `buy` whose `when` is banked or worn, its copies short at its `max` each, not kept from its own purchase; our bids' locked gold, named, of 0 gold (it is out of the bank
  already): "bids: Lizard Skin ×100 at 158 — 15,800 locked". Nothing else is kept behind the floor. Every gold
  purchase keeps them: the exchange's, the healing rune's, the merchants' order (`reservedGold`); the salmon's stock all
  but the runes.
- A purchase the purse refuses names what refused it: "the bank's gold after it would not cover the reserve: Mithril
  Ring ×2 (40,000: the stage's purchase, a Cultist Cloak held)", or under the floor, "… would go under the floor (5,000)
  with the fares".
- Served by worth (Alex, 12-04): the lines rules 1–3 admit at a decision are served by their hours saved a gold (`worth`:
  own hours less the gold's, over the gold; no chain of ours first), the best first, whatever order they came in — at
  equal worth, with the stage's `gateOrder`, the first gate's line first (`MarketNeed.gate`, decide.ts's rank); each
  takes the gold of the ones before it, so a line is not bought while a better one on sale would then fail the purse.
  One that no longer fits is wanted and names them: "Jasper Crystal ×3 at 5,000 wanted (7.7 h it would save, 0.51 h a
  1,000 gold): … ; the purse serves first Lizard Skin ×25 at 175 (6.29 h a 1,000 gold)".
- The floor on worth (Alex, 12-04): a line with a chain of ours is bought only where it saves at least `WORTH_FLOOR` 0.5
  hours a 1,000 gold (`config.ts`; a stage's `worthFloor` overrides it, 0 switches it off). Under it the line is wanted
  and takes no gold of the purse: "Jasper Crystal ×3 at 5,000 wanted (2.3 h it would save): saves 0.15 h a 1,000 gold,
  under the floor on worth (0.5)". A batch cut by the purse is judged again.
- The floor does not judge a line with no chain of ours (worth ∞: a material or a piece nobody of ours makes, a stage's
  `buy`, the salmon's stock); the raid's kit while its window is open or opens within `RAID_SOON_H` 36 h (`market.ts
  kitSoon`: a leaf whose parent is `offer:kit:<raid>:…`, and `kitBuy`'s lines); a leaf that is the last one a listed
  piece's bill lacks (`market.ts lastOf`: a stage's `pieces` or a raid piece of the kit — the parent's bill with the
  leaf's units in the bank has no leaf but its own craft, nothing out, no craft level short; `MarketNeed.last`, from
  `decide.ts rank`). Bought under it, the why says why: "…; 0.15 h a 1,000 gold, under the floor on worth (0.5): the
  last the Snakeskin Armor's bill lacks". The runes and the merchants' order are not the exchange's; a spawn's stock is a
  potion's (rule 1).
- A batch larger than rule 4 allows is cut to the units that fit and judged on rule 2 again; a purchase is at most 100
  units (the exchange's most a buy).
- Wanted: a need that passes rules 1–3 and fails only rule 4 is never bought; it is a `market` record `wanted` once a
  code a UTC day and a row of the wanted list.
- The day's gold (`state/market.ts spentToday`): today's `spend` records of the market and of a resource bought from a
  merchant for gold, so one budget holds both.
- The synced `marketState` and the status's `market` show the day's gold of the budget, the purchases, the wanted list
  and the reserves (each: the name, the gold, why — one of 0 gold by its why alone; from the last decision's World, a raw
  line when they change); the Roadmap shows them as one line in the season strip ("· reserved: Mithril Ring ×2 40,000 (…)").

## The buy step
- `buy:<code>`: `Work` `buy` with `order` and `ref`, `Step.as` `"supply"`, scored by its parent; the best offer the four
  rules pass, by hours saved a gold (rule 4's order), then fit, points per hour, key.
- It is a worker's rule `market`, and a fighter's only while no worker is on (`docs/arch/planner/order.md`).
- A leaf whose every parent is a piece bought itself is not bought: the piece is.
- The others' steps count its units in flight (`decide.ts rank`'s `buying`), and `bestOrder` takes off an order the
  units the others' purchases in flight take from it.
- It compiles to [deposit-all, `ge-buy`, deposit-all] (`compile.ts`).
- `ge-buy` (`state/queue.ts`) withdraws exactly price × quantity from the bank, walks to the exchange, reads the order
  again by its id (`GET /grandexchange/orders/{id}`) and buys (`actions.geBuy`) only at the planned code and price, at
  most what the order still holds and the bag takes.
- Not bought — 404, 434, 435, 436, another price, the bank short of the gold, no room in the bag: the item ends
  (`ended`), a `market` record `not bought`, the order dropped until the next read (`dropOrder`); the need stays and the
  step ends empty.
- A purchase is recorded on the item (`bought`) before its cooldown and is a `spend` record (what `market`: the gold,
  `item`, `units`, `price`, `ref`, `order`).
- A purchase leaves the kept order with what the counter read less what was bought (`state/market.ts soldFrom`): the
  next decision does not take those units again before the next read.
- `scripts/market-list.mts [--world <file>] [--market <file>] [--orders <file>] [--refs <file>] [--json]` prints the
  shopping list, read-only: `rank()`'s market verdicts of every character that is on, by code, the largest gain first,
  then what passes and what fails only the purse against the day's purse, on the newest `logs/world/` and
  `logs/market/`.

## A buy order
- A code the stage's `bids` lists is bid for on the exchange: `docs/arch/planner/bids.md`.

## The market beside a source
- With a source of ours, rule 2 compares the purchase's gold with the chain's hours, and the cheaper way is taken.
- A need's own step's why names the market's refusal for rules 2–4 ("; market: …").
- No source of ours: a `src:` leaf no character that is on sources (`supply.ts fleetSec` ∞), not an event's. A bill
  prices it by the market (`market.ts marketQuote`): its fair sell orders hold the units, cheapest first, and the purse
  takes one unit today; a reference unread yet counts as fair there, the purchase itself waits for it.
- Its purchase skips rule 2 ("— no source of ours").
- Refused (an ask above `MARKET_FAIR` × the reference, a thin reference, too few on sale at a fair price, the purse):
  the material is out with the market's answer — the piece is no need and no leaf waits; a code the stage's `bids` lists
  is had by a bid at its `max` instead (`marketQuote`, "…; a bid, 4 at the stage's 1,500"): the leaf waits for the bid.
- The fighter's why says that answer once a material, with the pieces it stops ("market, no source of ours: … (for …)").
- `billOf(…, market = false)` is the own chain alone (`ownHours`).
- Without a market (the forward model) a material with no source of ours stays ∞.

## What the fleet cannot make is bought
- A wearable a character may equip, in `candidatesOf`'s level window, that is no craftable candidate (no recipe, no
  crafter, a bill out or infinite) and is on sale in `world.market` is a bought candidate when its lowest ask passes
  `marketQuote` (`gear.ts candidatesOf`).
- "Cannot make" is that, and never a piece whose crafter makes it within the stage's number (its recipe's level at or
  under `stage.ts stageCraft` of its skill): its bill out or infinite (a drop nobody of ours sources yet, the Mithril
  Ring's Dark Essence) rejects it with the bill's why, it is not bought (Alex, 11-30: the rings are made).
- The one exception, a stage's `buy` (Alex, 12-02: the pair of Mithril Rings once a Cultist Cloak is held): the piece is a bought candidate (`gear.ts stageBuys`) while a copy of its `when` is banked or
  worn and the fleet holds (banked, in a bag or worn) fewer copies than its `count` — one fighter's, the one holding a
  copy, else the first fighter that is on. No reference is asked: an ask above its `max` is refused, its `max` is the
  piece's budget a copy; the day's purse, the floor, a due expansion and the
  runes' gold are kept as for any purchase. Its need asks every copy it lacks at once, up to the count.
- Whatever gear by need asks (Alex, 12-07: the platelegs bought so the collars are hunted at the gate): `when` met and a
  fighter at the cap on, its copies short of `count` are a need of their own (`stage:<code>`), bought.
- Never a tool, a utility, a bag, a rune or an artifact; with a stage's `pieces`, only a listed one.
- At most `BOUGHT_PER_SLOT` 2 a slot beside `PER_SLOT`'s 3 made ones: the highest level, then the lowest ask; the
  rest rejected "beyond the 2 bought candidates a slot"; one below the window only for a slot with nothing inside it.
- Its G (`gear.ts makeHours`): its gold at `goldPerHour` plus the trip — no bill, crafter or level road.
- It is a need by gear by need's rules (`docs/arch/planner/needs.md`), one copy a wearer; its parent has no recipe
  demand (`Need.bought`, `Piece.bought`, `MarketNeed.bought`): no craft step, no craft level, no training score.
- It is bought by the buy step with rule 2 void ("— no source of ours"); refused, its wearer's why says the market's
  answer.
- No market: no bought candidate; a piece bought already reaches the forward model as the bank's stock.
- Checks: `check-market`, `check-boss`, `check-bought`, `check-cap`, `check-purse`; scenarios `market-buy`, `market-counter`,
  `market-bought-piece` (`docs/arch/checks.md`).

## Bought where gold is faster
- A kill's drop or an event-only material that an event's merchant sells for gold (`supply.ts sellerOf`) is bought
  when its hours to buy are no more than its hours to hunt, or its event's calendar for an event-only material.
- Only an event's merchant is a seller: no standing NPC sells such a material, and its purchase rides the merchants'
  interrupt (a shortcut in `sellerOf`).
- Hours to buy: the gold the bank does not hold (`available("gold")`) at the fleet's income (`World.merchants`); the
  wait for the merchant is not counted — the need waits for the next visit and nobody hunts (task 050).
- Hours to hunt: `pick.ts hunterSec` (the worker that is on and makes the drop in the fewest seconds, the cooking
  holder under the stage's fishing aside); with none, the bill's price.
- A merchant the journal has not seen come twice is no seller while it is not up (task 050).
- The purse: a purchase at most `config.market`'s piece gold — a piece's purchase one a copy (`supply.ts buysOf`) —
  and all of them within the day's gold left (`World.merchants.spent`, and the bill's own `$gold` and `$spent` over its
  parents).
- `billOf(…, buys)` returns them in `Bill.buys`; buying is opt-in, for a piece and an objective (`Parent.buys`).
- In a decision (`supplyNeeds(…, buys)`, the bank shared from the best parent down) such a parent waits for the
  merchant, as a piece waits for an event's drop: none of its leaves is opened, nobody hunts.
- An event whose content drops such a material still counts it in its demand (`docs/arch/planner/events.md`).
- The merchant's order buys the sum (`supply.ts npcBuys`; the order: `docs/arch/sync.md`), with the bank's gold less the
  reserves (`party.ts reservedGold`, `state/eventorders.ts`).
- `World.merchants` is the runtime World's only (`state/income.ts incomeOf`): the income is the `end` and `int-end`
  records' gold in (`m.gin`) over the last 24 h ÷ 24; each event's mean gap between visits is (last − first) ÷
  (visits − 1) of its `event` records' keys, two visits at least; and its last visit; `coins`, the tasks coins each
  character's `end` and `int-end` records banked over the last 24 h (`m.dep.tasks_coin`); `heal`, what each healed over
  them — its rest's seconds (`m.by.rest`) and the units it ate (`m.used`): the fighters' burn
  (`docs/arch/planner/food.md`).
- `state/income.ts hydrateIncome` reads every journal day at boot (`journal.ts journalDays`); records written after it
  feed it as they come.
- The forward model has no `World.merchants` (`road.ts`), so it hunts; the page's needs keep the live one.
- The Stage card says it (`needs.ts NeedShort.buy`, `state/stage.ts waitsOf`): "N <item> (buy: <merchant> (event),
  up|not up, last came <time> UTC, every N h — N at <price>; would go: <who>; N h to buy against N h to hunt)".
- Who would go is the nearest character that is on.
- Checks: `check-merchant`, `check-cheese` (`docs/arch/checks.md`).

## Conditions as the game gives them
- `cost` with gold is a fare; `cost` with an item a key (consumed); `has_item` a carried item (bag or worn, kept);
  `achievement_unlocked` the account's.
- A `layer` gate is met when a route exists through the transitions the character's plan may open (`reach.ts mayOf`):
  the free ones, and one whose every condition the plan meets.
- An achievement that is done; a key or carried item it may take (`available` plus its own bag, plus its worn set for a
  carried item); a fare the gold budget covers with the way back.
- The gold budget is `available("gold")`: the bank's gold less the others' reservations less `GOLD_FLOOR`.
- `nearestSpot(…, world, name)`, `gates.ts met`, `gates.ts outOfReach` (another layer only while nobody that is on may
  open it) and `pick.ts` follow it.
- `config.tolls` 0 (the replay's row only): `mayOf` opens the free transitions alone, no coins are spent, the sliver is
  off and the forward model's gold does not move.

## A tolled step
- A spot behind conditional transitions carries its round trip's toll (`reach.ts tollOf`: bank → place → bank — the
  fares, the keys, the carried item, the seconds, the transitions' tiles).
- Its step is at most one bag and two chunks (`decide.ts chunk`, `cost.ts bagActions`), so one fare pays one trip.
- It withdraws and so reserves the toll (`reach.ts withToll`) and carries it in `Step.toll`.
- A fare's gold is hours at `config.goldPerHour` (`cost.ts fareSec`) in `walkPerAction`, so in every score and chain;
  the step's own hours leave it out (`fareShare`).
- The reset is never skipped: the walk out carries the bag; the island's conditional bank is never a reset's.
- `itemsOf`: a fight item's `take` holds the toll too (`gold`, the keys, the carried item); a gather item's `take` is
  the toll.
- The reset withdraws the fares (`queue.ts` gear case; `jobgear.ts` leaves `opts.gold` in the pocket); keys and
  carried items ride `keep`; `bankOff` and `depositAll` leave the fares in the pocket.
- The forward model pays the fares, consumes the keys and earns its kills' mean gold; its expected losses pay the way
  back's fares.
- A tolled step's character ends at the bank its round trip starts from (`forward.ts advance`, `reach.ts homeBankOf`),
  as in play: it is never left behind a paid transition (task 023).
- Checks: scenarios `transition-key`, `transition-toll`, `transition-carried`, `transition-no-way-back`,
  `transition-refused` (`docs/arch/checks.md`).
- An item's way in (task 072): a spot on restricted tiles that an item's `teleport` reaches (`reach.ts teleportsInto`: the
  Enchanted Potion lands on (−5, 9), inside the Enchanted Forest) is reached by it where the stock pays the trip
  (`reach.ts wayIn`: the bank's, the others' reservations off, and the bag's, less the party's next window, `RAID_WAYS`
  6, for any trip but the raid's while a listed raid read is reached by it) — before the fare. Its toll is the item,
  consumed as a key (`keys`, `via` "use:<code>"): the reset withdraws it, the runner `use`s it from anywhere and walks
  on the restricted tiles; the way out is the free transition. No other teleport is used (the recall and the forest bank
  potions land on standard tiles).
- A raid's way in is the Enchanted Potion where the stock pays every member's entry, else a tolled step's (the
  Beastmaster's transition to the Enchanted Forest: 5,000 gold a member an entry, out free); a lost raid fight wakes the
  party at (0, 0) and each member goes in again. `config.raidGold` (Priorities; 0 by default: no entry by the fare unless
  Alex opens it) is the most one window's fares may take, the bank's floor kept: short of an entry there is no party that
  window, or the step ends (`docs/arch/planner/party.md`, the raid).
- The brewer's trip for the raid's way in (`docs/arch/planner/needs.md`) pays its fare ahead of the party's wanted runes:
  a rune is bought only where the bank frees its gold and that trip's fare (`party.ts partyRune`, `wayFare`).

## In play
- A `pl:` fight step and an event trip wear their planned set (`wear` on the gear and fight items,
  `queue.ts plannedSet`); a planned piece the bank no longer holds: the executor's own solve, one raw line a step.
- An unreachable bank in a reset or a bank-off is a `NoRouteError` (`exec.ts`): the item is skipped.
- Past the brake's ceiling, a character whose steps end at once waits `SPIN_HOLD` (a minute) before its next decision
  (`state/planner.ts`, a `flap` record with `spin`).
- `bank.ts tidyLeft` counts a tidy step in flight, so no expansion is bought during a character's last tidy step.
- The status is built inside a try: one that cannot be built is dropped, the next minute's goes through.

## Bosses as sources
- A boss's kill objective keeps its `group` gate (a party: `docs/arch/planner/party.md`).
- As the source of a drop a boss is a monster like any other (`targets.ts killGates` with `solo`: a `win` gate):
  admitted alone, its drop's `src:` leaf is a kill step by the rules for a need's kill.
- With `POTIONS` off it is judged on the pool without the bank's potions, as that step would fight it
  (`consumables.ts bossWorld`, in `supply.ts fleetSec` and `pick.ts pickSource`).
- Nobody admitted: no source of ours — the market's (above).
- A drop's source is fought alone; a raid boss stays out (`killGates`).
- Events keep `eventMembers`' free routes.

## Tasks coins as a trade
- A material the Tasks Trader sells is a `mat:` buy step (`supply.ts tradeOf` with coins, `coinsOn`): an objective's
  own material (`targets.ts inputsOf`), a needed piece's (`billOf`).
- Its coins come from the bank down to `COIN_FLOOR` 5, a cancel a character (task 046).
- With no fighter on, the coins short are out of the bill: "tasks coins: N of M" (`waitingOf` says it); with one,
  they are a `src:tasks_coin` leaf (`docs/arch/planner/tasks.md`).
- A coin costs a task's seconds (measured, else `TASK_SEC`) ÷ `COINS_PER_TASK` 3.69 where a price needs one
  (`cost.ts codeSec`).
- `config.tolls` 0 spends no coins (`coinsOn`).
- Checks: scenario `coins-own-material` (`docs/arch/checks.md`).

## What is spent
- Every unit spent is a `spend` record, from the echo (`src/lib/journal.ts spent`): `fare` and `key` (a transition's
  `cost`, with the tile), `coins` and `gold` (an NPC purchase), `expansion`, `way` (an item's teleport used as a way in,
  with the tile it was used on).
- `market` is written by the `ge-buy` item when the purchase succeeds, with its reference and the order's id; by the claim of
  a bid's fill, with `bid` (its gold counted in the day it was locked, not again).

## The sliver
- A potion the bank holds (the others' running steps off) for less than a third of a kill step's chunk and fewer than
  `SLIVER` 5 kills is a sliver (`decide.ts fightPlan`, `Take.stocks`).
- The step is planned with the set without that potion where it is still admitted (`fightTake(…, without)`); else it
  is no candidate.
- `config.sliver` overrides `SLIVER` for the replay only (0 = off).
- A rank's candidate dropped for its score (0 or NaN: no tier takes it) is said in the step's why: "dropped for its
  score: …".
- Checks: scenario `kill-sliver` (`docs/arch/checks.md`).

## The healing rune
- It is part of a step's `wear` (`decide.ts WEAR_SLOTS`).
- A worn one stays on through every reset and every non-fight job; only a set that names another rune takes it off
  (`jobgear.ts PINNED_RUNE`). The forward model's `wear` keeps it unless a step names one.
- The planner buys one (`consumables.ts runePays`, memoised per World and name) for a character that is on, of level 20
  or more, holding none worn or in its bag.
- It pays when the character's fight work — its XP pick, its running kill step — costs at least `RUNE_GAIN` 5% fewer
  expected seconds a win with it, or crosses the floor with it; with no XP pick, when the rune admits one.
- The fleet's runes (worn, carried, banked: `runesHeld`) stay within `RUNE_GOLD` 50,000 at the vendor's catalog price
  (`runeOffer`), and the bank's gold after it covers the floor, the fares and the reserves by name.
- A party's runes (the aura rune) are bought by the party's rule, not this one (`docs/arch/planner/party.md`, "The
  party's runes"): the stage's listed count (`party.runes`), else where the party passes only with them, its gold kept
  aside until they are bought.
- In play `state/planner.ts runeCheck` on the five-minute tick, one at a time, a character in a party aside: the
  `merchant` interrupt [buy one at the Rune Vendor, wear it], a `rune` record and a raw line; the buy's `spend` record
  comes from the echo.
- The forward model buys it with `runeBought` before the decision: the bank pays, the character wears it.
- Checks: `check-verdict`; scenarios `rune-stays`, `rune-bought` (`docs/arch/checks.md`).
