# The planner: gold, the market, tolls

## The core invariant: one sync, then no polling

- **Task 032 (Alex: let us try the market — be careful with prices): a need may be bought.** The last read's sell orders
  (id, code, price, quantity, account) are kept and go into the runtime's World as `world.market` (`marketOf`; the
  forward model's World has none — `road.ts` drops it — so the outlook, the roads and the replay buy nothing, and with
  no `world.market` every decision is the one of before). The core (`src/plan/planner/market.ts marketOffers`, from
  `decide.ts rank`) judges every need with a sell order — a gear piece of the plan, one copy a wearer; a `mat:`/`src:`
  leaf of a first-tier or an objective's parent, its shortfall: (1) never a potion, food or their ingredient (a
  consumables parent's leaf, an objective's that makes one), nothing for stock, nothing sold, no buy order; (2) it pays:
  its gold at `config.goldPerHour` plus the trip (bank → the exchange at (5, 1) → bank) at most `MARKET_PAYS` ½ of the
  hours its own chain gives the same units (`ownHours`: `billOf`, the code opened, a level road left out); (3) a fair
  price: the ask at most `MARKET_FAIR` 1.25 × the reference — the median unit price of the code's trades of 7 days (`GET
  /grandexchange/history/{code}`, every page — the API answers oldest first —, public, read at most once an hour a code
  and only for a code that passed 1 and 2: `wantRefs`, asked by each decision's verdicts, `noteOffers`), else the median
  of its lowest ask over 72 h of `logs/market/` once on sale for 24 h (`asksOf`), else none: not bought
  (`MARKET_WINDOWS`); (4) the purse, `config.market` (`MARKET_DAY_GOLD` 25,000 a UTC day, 0 = nothing;
  `MARKET_PIECE_GOLD` 10,000 a purchase; two rows on the Priorities card): a batch cut to what fits, the others'
  purchases in flight counted against the day, the bank's gold after it covering the floor, the fares and a due
  expansion (`runePays`' rule) — a need that passes 1–3 and fails only here is **wanted** (a `market` record once a code
  a day, the status's and the page's list), never bought. The buy step (`buy:<code>`, `Work` `buy` with `order` and
  `ref`, rule `market`) is a worker's first (`ORDER`), a fighter's only while no worker is on; a leaf whose every parent
  is a piece bought itself is not bought; the others' steps count its units in flight (`rank`'s `buying`). It compiles
  to [deposit-all, `ge-buy`, deposit-all]: `ge-buy` (queue.ts) withdraws exactly price × quantity, walks to the
  exchange, reads the order again by its id (`GET /grandexchange/orders/{id}`) and buys it (`actions.geBuy`, at
  most 100) only at the planned price, at most what it holds; 404, 434, 435, 436, another price or the bank short of the
  gold: nothing bought (`ended`, a `market` record `not bought`, the order dropped until the next read), the need stays,
  the step ends empty. A purchase is a `spend` record (`what` `market`: the gold, `item`, `units`, `price`, `ref`,
  `order`); the day's gold is counted from them (`today`; task 049: with a material bought from a merchant for gold — a
  `spend` record `gold` of a resource — so the day's budget holds both, `spentToday`); the synced `marketState` and the
  status's `market` show the day's gold of the budget, the purchases and the wanted list (the page: one line in the
  season strip). **Task 032b, the market beside a source** (Alex: a boss is a source of its drops, the market the other
  one): with a source of ours rule 2 compares the gold with the kills' hours and the cheaper way is taken (a need's own
  step's why names the market's refusal for rules 2–4: "the why names both"); with **no source of ours** — a `src:` leaf
  no character that is on sources (`fleetSec` ∞), not an event's — a bill prices the material by the market (`market.ts
  marketQuote`: its fair sell orders hold the units, cheapest first, and the purse takes one today — a reference unread
  yet counts as fair there, the purchase itself waits for it), its purchase skips rule 2 ("— no source of ours"), and
  refused (an ask above 1.25 × the reference, none on sale, the purse) the material is out with the market's answer: the
  piece is no need and no leaf waits, and the fighter's why says the answer once a material with the pieces it stops
  ("market, no source of ours: King Slimeball — ask … (for Slime Shield, …)"); `billOf(…, market = false)` is the own
  chain alone (`ownHours`). Without a market (the forward model) nothing of it: no source stays ∞. `check-boss` (the
  World of 11-26; case 4: nobody admitted, no market → the decisions recorded without one,
  `scripts/fixtures/boss-none-033.json` — 032's in `boss-none-032.json`). `scripts/market-list.mts` prints the shopping
  list of a snapshot (task 032's part A); `check-market` (the rules on the World of 11-26), scenarios `market-buy`,
  `market-counter` (the fake answers `grandexchange/buy`, an order by its id and `world.geHistory`). **Task 032c, what
  the fleet cannot make is bought** (Alex, decision 87: the market, carefully): a wearable a character may equip now, in
  `candidatesOf`'s level window, that is no craftable candidate (no recipe, no crafter, a bill out or infinite) and
  stands in `world.market` is a **bought candidate** when its lowest ask passes `marketQuote` (the fair price on a
  reference from trades, the purse; a reference unread yet counts as fair, the purchase waits for it) — never a tool, at
  most `BOUGHT_PER_SLOT` 2 a slot beside `PER_SLOT`'s (the highest level, then the lowest ask; the rest rejected "beyond
  the 2 bought candidates a slot"); its G is its gold at `goldPerHour` plus the trip (`makeHours`: no bill, crafter or
  level road), it is a need by today's rule ((a), (b)), one copy a wearer, its parent has no recipe demand
  (`Need.bought`, `Piece.bought`, `MarketNeed.bought`: no craft step, no craft level, no training score) and it is
  bought by 032's step with rule 2 void ("— no source of ours"); refused, its wearer's why says the market's answer as
  032b's ("market, no source of ours: Death Knight Sword — ask … above 1.25 × …"). **B: with no chain to compare** (a
  material with no source of ours, a bought piece) the reference must be the median of at least `MARKET_MIN_TRADES` 3
  trades of 7 days — one from asks or fewer trades holds no ask: "n trades in 7 days, no price to hold the ask against";
  with a chain of ours, as 032. `bestOrder(world, code, name)` counts the units the others' purchases in flight take
  from an order (two workers, two orders of one: a copy each), and a purchase leaves the kept order with what the
  counter read less what was bought (`state/market.ts soldFrom`), so the next decision does not take it again before the
  next read. No market (the forward model): no bought candidate; a bought piece reaches it as the bank's stock.
  `check-bought` (the Worlds of 11-26 and 11-27 — `scripts/fixtures/world-2026-11-27.json`; case 6: no market → the
  decisions recorded without one, `scripts/fixtures/bought-none-033.json` — 032b's in `bought-none-032b.json`), scenario
  `market-bought-piece`.

## The planner

- **Bought where gold is faster (task 049; Alex, 11-29: a material that is hard to get and can be bought is bought, when
  its gold is earned in the same time or faster than the material would be got)**: a kill's drop or an event's material
  that an event's merchant sells for gold (`supply.ts sellerOf`: the Gemstone Merchant's obsidian at 350; the Timber
  Merchant's cursed, magic wood and sap; no NPC that stands sells such a material — shortcut, a standing seller would
  need its own trigger) is bought when its hours to buy — the gold the bank does not hold (`available("gold")`, the
  floor off) at the fleet's measured income (**task 050 (C.1; Alex, 11-29: the time to earn the gold against the time to
  get the material)**: the wait for the merchant is not counted — 049 added the mean gap while it was not up, so Second
  hunted the Imp between visits; a merchant the journal has not seen come twice is no seller while it is not up) — are
  no more than its hours to hunt (`pick.ts hunterSec`: 048's hunter, the fastest worker; none: the bill's price) or its
  event's calendar, a purchase at most the market's piece budget and all within the day's left (`config.market`,
  `World.merchants.spent`; the bill's vb counts `$gold` and `$spent` over its parents) — `billOf(…, buys)`'s
  `Bill.buys`; opt-in for a piece and an objective (`Parent.buys`). In a decision (`supplyNeeds(…, buys)`, the bank
  shared from the best parent down) such a parent **waits for the merchant**, as a piece waits for an event's drop: none
  of its leaves is opened, nobody hunts; the event's demand opens them all (`materialNeeds`: the demon's hour still
  counts its obsidian first). The merchant's order buys the sum (`npcBuys`). `World.merchants` (the runtime's only —
  `state/income.ts`, hydrated at boot from every journal day and fed by the records: the `end` and `int-end` records'
  `m.gin` over 24 h ÷ 24, 1,771 gold an hour at 11:02 UTC on 11-29; each event's visits from its `event` records' keys,
  (last − first) ÷ (visits − 1), two at least — the Gemstone Merchant 6 visits from 11-22, 30.2 h; `journal.ts
  journalDays`); the forward model has none (`road.ts`; the page's needs keep it), so it hunts as before. The Stage card
  says it (`needs.ts NeedShort.buy`, `state/stage.ts waitsOf`): "22 Piece of Obsidian (buy: Gemstone Merchant (event),
  up — 22 at 350; would go: Fourth; 0.0 h to buy against 20.6 h to hunt)" — who goes, the nearest that is on; task 050
  (C.2): and when the merchant last came and its mean gap (`World.merchants.last`, `Buy.last`, `Buy.gap`): "24 Piece of
  Obsidian (buy: Gemstone Merchant (event), not up, last came 11-28 13:34 UTC, every 30.2 h — 24 at 350; …)".
  `scripts/check-merchant.mts` (cases 1–3; the World of 09:34 on 11-29; case 3's 30 h wait buys since 050),
  `scripts/check-cheese.mts` (task 050: B, C and D on the same World).

- **Keys, tolls and what is spent (task 017)**: a condition is read as the game gives it — `cost` with gold a fare,
  `cost` with an item a key (consumed), `has_item` a carried item (bag or worn, kept), `achievement_unlocked` the
  account's. A `layer` gate is met when a route exists through the transitions the character's plan may open (`reach.ts
  mayOf`: free; a done achievement; a key or carried item it may take, `available` plus its own; a fare the gold budget
  — `available("gold")` = bank gold less the others' reservations less `GOLD_FLOOR` — covers with the way back), so
  `nearestSpot(…, world, name)`, `met`, `outOfReach` (another layer only while nobody that is on may open it) and
  `pick.ts` follow it. A spot behind conditional transitions carries its round trip's `toll` (`tollOf`: bank → place →
  bank — fares, keys, carried item, seconds, the transitions' tiles); its step is at most one bag (`decide.ts chunk`,
  `cost.ts bagActions`), withdraws (reserves) the toll (`withToll`) and carries it in `Step.toll`; a fare costs hours at
  `config.goldPerHour` (300) in `walkPerAction`, so in every score and chain. The reset is never skipped: a tolled step
  is one bag, so its walk out carries the bag; the island's conditional bank is never a reset's. Bosses keep their
  `group` gate as a kill objective; task 032b (Alex: kill the boss ourselves): as the source of a drop a boss is a
  monster like any other (`targets.ts killGates(…, solo)`: a `win` gate) — admitted against alone, its drop's `src:`
  leaf is a kill step by today's rules for a need's kill; with POTIONS off it is judged on the pool without the bank's
  potions, as that step would fight it (`consumables.ts bossWorld`, in `supply.ts fleetSec` and `pick.ts pickSource`: on
  11-27 nobody wins the King Slime so, p 0); nobody admitted: no source of ours (the market's, below); no group fight is
  planned; a raid stays out; events keep `eventMembers`' free routes. `itemsOf`: a fight item's `take` holds the toll
  too (`gold`, the keys, the carried item), a gather item gets one; the reset withdraws the fares (`queue.ts` gear case;
  `jobgear.ts` reset leaves `opts.gold`), keys and carried items ride `keep`, `bankOff`/`depositAll` leave the fares in
  the pocket. **Tasks coins** (`supply.ts tradeOf(code, coins)`, `coinsOn`): a material the Tasks Trader sells is a
  `mat:` buy step with the coins from the bank down to `COIN_FLOOR` 5 (task 046, C: a cancel a character; 50 before, a
  guess that kept the steel tools waiting for coins from 11-25) (an objective's own material through `targets.ts
  inputsOf`, a needed gear piece's through `billOf`); short coins: `waitingOf` "tasks coins: N of M" (task 027d: only
  with no fighter on — else a fighter earns them, below); a coin costs a task's seconds ÷ `COINS_PER_TASK` 3.69 where a
  price needs one (`cost.ts codeSec`). Every unit spent is a `spend` record (`src/lib/journal.ts spent`, from the echo:
  `fare`, `key`, `coins`, `expansion`; task 032: `market`, written by the `ge-buy` item when the purchase succeeds, with
  its reference and the order's id). The forward model pays fares and keys and earns its kills' mean gold; task 023
  (022's `P0s`, without a key): a tolled step's character ends at the bank its round trip starts from (`forward.ts
  advance`, `reach.ts homeBankOf`), as in play — it is never left behind a paid transition (report 021's stranding: four
  characters on Sandwhisper Isle from 12-24; `check-planner`'s case "gold for one way only"). A potion the bank holds
  (the others' running steps off) for less than a third of a kill step's chunk and fewer than `SLIVER` 5 kills is a
  sliver (`decide.ts fightPlan`, `Take.stocks`): task 027e — the step is planned with the set without that potion where
  it is still admitted (`fightTake(…, without)`), else it is no candidate (a rank's candidate dropped for its score is
  said in the step's why: "dropped for its score: …"; `config.sliver` overrides it for the replay only, 0 = off).
  `config.tolls` 0 (the replay's row G only) is report 016's model whole. The runtime: a `pl:` fight step and an event
  trip wear their planned set (`wear` on the gear and fight items, `queue.ts plannedSet`; a piece nowhere to be had: the
  executor's solve, one raw line a step); an event member's `take` is capped at the stock and a third of the bag for
  food; an unreachable bank in a reset or bank-off is a `NoRouteError` (a skip); past the brake's ceiling a character
  whose steps end at once waits a minute (`flap` with `spin`); `tidyLeft` counts a tidy step in flight; the status is
  built inside a try.

## The fight round

- **The healing rune**: part of a step's `wear` (`decide.ts WEAR_SLOTS`); a worn one stays on through every reset and
  every non-fight job (`jobgear.ts PINNED_RUNE`; the forward model's `wear` keeps it unless a step names one). **The
  planner buys them** (`consumables.ts runePays`): for a character holding none whose fight work — its XP pick, its kill
  step — costs at least 5% fewer seconds a win with it or crosses the floor with it (no XP pick: one the rune admits),
  while the fleet's runes stay within Alex's 50,000 gold at the Rune Vendor's 10,000 and the bank's gold after it covers
  the floor, the fares and a due expansion; in play the merchant interrupt (`planner.ts runeCheck`, the 5-minute tick:
  buy at (8, 13), a `spend` record, wear it; a `rune` record), in the forward model `runeBought` before the decision.
