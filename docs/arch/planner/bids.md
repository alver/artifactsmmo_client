# The planner: buy orders on the Grand Exchange

The market's rules, the purse and the reserves are `docs/arch/planner/money.md`'s; the poll that reads the book,
`docs/arch/sync.md`; the `ge-bid` item and the claim of a fill, `docs/arch/runner.md`. Alex, 12-06: buy orders for the
trainings' event drops, "be careful with prices".

## A bid
- Only a code the current stage's `bids` lists (`{ "lizard_skin": { "max": 200 } }`), at most its `max` a unit; left out, no
  bid is placed and one of ours standing is taken back ("… taken back: the code left the stage's bids"); `config.market`'s day
  at 0 takes them all back.
- The need (`market.ts bidsOf`): a stage training under its gate (`train.ts stageGates`' gate, else its craft number) whose
  recipe at the holder's level takes the code — the training's own picker's among those that take it (`trainPick` `only`, its
  event taken as up), else the recipe a run of which it would make were the code bought (the most XP an hour of the run's
  other materials). Its count: the runs left to the gate, each counted once across the listed codes, the cheaper gold a run
  (units × max) first — what one code's held units and bid cover leaves its XP to the next; less the bank's and the bags'
  units, the others' purchases in flight (`buy:<code>`) and a fair ask's units: a sell order rules 1–4 pass is bought first by
  the buy step, and one that covers the whole count places no bid. A listed piece's leaf of the code (a decision's
  `MarketNeed` with a listed `gear:` parent) adds its units.
- An intermediate may be listed (`"dead_wood_plank": { "max": 60 }`): its count is less the units the bank's raw makes too
  (`market.ts rawCovers`: its Dead Wood ÷ 10), and its own chain, for rule 2 and the floor, is their gather and craft
  (`rawOf`, as a decision judges it: `docs/arch/planner/money.md`).
- "Each run counted once" holds between recipes (the skin's Elderwood Staff against the horn's Gold Sword); a recipe's own
  codes (its skins and its planks) each count all its runs — from the lane's XP left when its first code was counted — and
  the lane's XP left for the other recipes goes down by the most runs any of them covers.
- shortcut (`bidsOf`): a code serves one training — the one where its max buys the most XP, its holder's craft set counted
  (12-07: gearcrafting's, Third's 445 wisdom against Second's 395).
- The price: one above the best bid of another account, at most `max`; no other bid, the code's reference (the 7 days'
  median: read as rule 3's, `wantRefs`), at most `max`; none read yet: no bid ("no other bid and no reference read yet").
  Judged as a purchase at that price: rule 2 against the own chain (a training's), the floor on worth; refused, "… not
  placed (… h it would save): …".
- Ours is raised (taken back and placed anew for the count, at one above) only when another's bid stands above it and under
  `max`, and `BID_RAISE_H` 4 hours after it was placed; another's at or above `max`: it stands ("another's bid 205, above the
  listed 200"). One order a code.
- The purse: an order at most 100 units (as the exchange's other orders; the buy order's schema names no most) and
  `config.market.piece`; the gold locked in all our bids at most `config.market.day`; the day's (`market.spent`: a bid's gold
  counts the day it is locked, a same-day cancel gives it back); the bank's gold after the floor, the fares and the reserves
  but a due expansion's — the expansion is bought from what the bids leave (`bank.ts expansionOk` keeps the gold of the bids
  placed now: "… after the bids' 35,744 …").
- Refused by the exchange (any game code: 433, 437, 492, 598, …): a `market` record `not placed` with it, no strike; the code
  is not bid for for `BID_HOLD_H` 6 hours (`market.hold`, from the journal's records: a restart keeps it). A code with another's
  bid step in flight waits for it.
- The step `bid:<code>`: rule `market` after a purchase — the nearest worker by its walk to the exchange that is on and in no
  party (`market.ts buyer`; `World.away`, a party's step), a fighter only while no worker is on; `Work` `buy` with `bid`,
  `price` (0: a cancel alone), `max`, `cancel` (ours taken back first); compiled to [deposit-all, `ge-bid`, deposit-all].
- Our bids are the poll's buy orders with our account (`state/market.ts`, no read of the account's own orders); what we place
  or take back is kept at once (`bidPlaced`, `bidGone`). A bid whose open units went down at the next read, not by a cancel
  of ours, was filled: the pending items are read once and the claim interrupt claims and banks them (`docs/arch/runner.md`).
- Seen: `market` records `bid`, `filled`, `cancelled`, `not placed`, a fill's `spend` (`docs/journal.md`); `marketState.bids`
  (standing: code, units, price, gold, order), `locked`, `filled`, `bidLines` (the last decision's line a code); the Roadmap's
  season strip ("· bids: Lizard Skin ×100 at 158 (15,800 locked)", the lines in its tooltip); the digest's market part.
- `check-bids` (`world-2026-12-06-1027.json`; C's plank cases on `world-2026-12-07-1006.json`; stage 5's `bids` skins ≤ 200 and horns ≤ 700, the book of 12-05 12:36): 100
  skins at 158 and the horns' 36 at 554 inside the 50,000, the nearest free worker's step; a fair ask of 30 bought first,
  the bid 31 for 61; another's at 199, ours 200; ours at 158 under another's 205 stands; the need closed, taken back; no
  `bids`, every step as on 088; an expansion due and the gold short of both, the bids placed and the expansion not; a 433
  within 6 h, none for the code; a fill of 40, the raise's count 40 less. `check-purse` E: the expansion's reserve.
- Scenarios `market-bid` (placed, a partial fill claimed and banked, raised after 4 h, taken back when the need closed) and
  `market-bid-refused` (a 433: one `not placed` record, no strike, the next bid 6 h later).

