# The planner: buy and sell orders on the Grand Exchange

The market's rules, the purse and the reserves are `docs/arch/planner/money.md`'s; the poll that reads the book,
`docs/arch/sync.md`; the `ge-bid` and `ge-sell` items and the claim of a fill or a sale, `docs/arch/runner.md`. Alex, 12-06: buy
orders for the trainings' event drops, "be careful with prices"; 12-09: the bars the fleet will not use sold ("An offer").

## A bid
- Only a code the current stage's `bids` lists (`{ "lizard_skin": { "max": 200 } }`), at most its `max` a unit; left out, no
  bid is placed and one of ours standing is taken back ("… taken back: the code left the stage's bids"); `config.market`'s day
  at 0 takes them all back.
- The need (`market.ts bidsOf`): a stage training under its gate (`train.ts stageGates`' gate, else its craft number) whose
  recipe at the holder's level takes the code — the training's own picker's among those that take it (`trainPick` `only`, its
  event taken as up), else the recipe a run of which it would make were the code bought (the most XP an hour of the run's
  other materials); with the stage's `train` naming the lane, none off its list (`stage.ts stageTrain`). Its count: the runs left to the gate —
  only of the levels its recipe gives XP at (`xp.ts craftXpOf`: none ten levels above the recipe's), each level at that level's XP a run,
  as the picker counts them (`train.ts trainRoad`): the Gold Mask (30) at gearcrafting 40 counts level 40's runs, none from 41 —, each counted once across the listed codes, the cheaper gold a run
  (units × max) first — what one code's held units and bid cover leaves its XP to the next; less the bank's and the bags'
  units, the others' purchases in flight (`buy:<code>`) and a fair ask's units: a sell order rules 1–4 pass is bought first by
  the buy step, and one that covers the whole count places no bid. A listed piece's leaf of the code (a decision's
  `MarketNeed` with a listed `gear:` parent) adds its units — an event's drop the island's fare pays for too
  (`events.ts paidDrop`, the Marauder Hand: bid for beside its spawns; nobody trading it, at the line's `max`); so does a listed objective's (`MarketNeed.bid`: an `ach:` parent,
  the Lava Fish of potion_brewer, "a listed objective's bill") — the larger of the two, one leaf — and its fair ask is judged
  as below: the 50 fish on sale at 500 are bought, no bid; at 600 none, "a bid, Lava Fish ×50 at 9 (one above another's 8, at
  most 500)".
- A listed objective's leaf (Alex, 12-21: the gold is spent for points; `MarketNeed.bid`, from `decide.ts rank`: a leaf with an
  `ach:` parent) is bought by the buy step though a potion's ingredient — market rule 1 lifted for that code alone, judged as the
  stage's `buy` is (`docs/arch/planner/money.md`): its `max` the price's check (above it rule 3, "ask 600 above the stage's 500";
  no reference asked), rule 2 void, up to its `count` less what the fleet holds and the others' buy steps carry; rule 4 as any
  (the market's day, the purse, the day's gold): "Lava Fish ×50 at 500 (the stage's bids line, at most 500 each): 25,000 gold
  is 19 h with the trip — no source of ours; for potion_brewer". A listed code no route of ours reaches (`gates.ts outOfReach`:
  the Lava Fish's spot, another layer) is priced by the market in a bill (`supply.ts billOf`, `market.ts marketQuote`), its
  `src:` leaf kept — the parent stands; without a market (the forward model) it is out, as before. Check: `check-listed-bid`. A listed `count` (`{ "max": 1500, "count": 4 }`) is the most
  units the fleet holds and bids for together, whatever asks them: the count is at most it less the held and the in flight
  — a training's runs never raise it (12-07: "Hellhound Collar ×1722 wanted", the jewelrycrafting runs past 40).
- A listed piece's leaf that is an event's drop, its event down (the Full Moon Vampire Cape of the Enchanter Pants): `supply.ts
  billOf` prices it by the market (`needs.md`) and it is judged as a listed objective's (`MarketNeed.bid`): a fair ask at the
  line's `max` at most bought now, up to its `count` less the held and in flight ("Full Moon Vampire Cape ×4 at 60 (the stage's
  bids line, at most 100 each)"); no such ask, a bid. The event up: its spawn's demand, as before. Check: `check-stage-make`.
- A listed raid's way-in key (`party.ts keyWants`: the Sonnengott Key, its next window's entries and ways back) asks its `want`
  less the held, "for a listed raid's way in"; priced and judged as any listed code below (no other bid and no reference: none placed).
- A leaf of a potion the decision's stocks, belts and kits ask (`decide.ts potionLeaves`: its `cons:`, `stock:`, `farm:`, `offer:kit:`
  parents — the Algae) on `bids` with a
  `count` asks the count less the held, "for the potions' leaves"; its leaf beside the decision's (`MarketNeed.bid`: a fair ask at the
  line's `max` at most bought, rule 1 lifted), else bid for as below; with no potion asking it, nothing. Check: `check-teleport-use`.
- The stars' dust (`star.ts starDust`: `bids.star_dust` with `new_year_star` on `pieces`, while stars are short, before the event's
  last day): the dust the stars short take less the fragments held, 100 a fragment — the held dust comes off as for any code,
  the line's `count` caps it; its leaf beside the decision's (`MarketNeed.bid`: a fair ask at the line's `max` at most is bought);
  "a bid, Star Dust ×81 at 41 (one above another's 40, at most 50): … — no source of ours; for the New Year's Star". Taken back
  ("the need has closed") once the fragments and dust held cover the stars short, and from 2027-01-17 00:00 UTC: the gold comes back.
- An intermediate may be listed (`"dead_wood_plank": { "max": 60 }`): its count is less the units the bank's raw makes too
  (`market.ts rawCovers`: its Dead Wood ÷ 10), and its own chain, for rule 2 and the floor, is their gather and craft
  (`rawOf`, as a decision judges it: `docs/arch/planner/money.md`).
- "Each run counted once" holds between recipes (the skin's Elderwood Staff against the horn's Gold Sword); a recipe's own
  codes (its skins and its planks) each count all its runs — from the lane's XP left when its first code was counted: the levels from
  where the codes counted before it reach — and the lane's XP left for the other recipes goes down by the XP of the most runs any of
  them covers.
- shortcut (`bidsOf`): a code serves one training — the one where its max buys the most XP, its holder's craft set counted
  (12-07: gearcrafting's, Third's 445 wisdom against Second's 395).
- The price: one above the best bid of another account, at most `max`; no other bid, the code's reference (the 7 days'
  median: read as rule 3's, `wantRefs`), at most `max`; none read yet: no bid ("no other bid and no reference read yet").
  A code nobody trades — no other bid, the reference read and none (no trade of 7 days, no ask of 24 h) — that a listed
  piece's or a listed objective's leaf lacks with no source of ours (no hunter, no monster's stock plan: `ownHours` ∞) and no fair ask: at the `max`,
  for the piece's units alone ("a bid, Hellhound Collar ×4 at 1,500 (no trade of 7 days, no ask: the stage's most): 6,000
  gold is 4.9 h with the trip — no source of ours"). A training's leaf gets no bid at the `max`.
  Judged as a purchase at that price: rule 2 against the own chain (a training's), the floor on worth; refused, "… not
  placed (… h it would save): …".
- Ours is raised (taken back and placed anew for the count, at one above) only when another's bid stands above it and under
  `max`, and `BID_RAISE_H` 4 hours after it was placed; another's at or above `max`: it stands ("another's bid 205, above the
  listed 200"). One order a code. Ours for a listed piece's leaf: lowered the same way when the price read now (another's
  bid, a reference read later) is under it ("Hellhound Collar lowered from 1,500: a bid, … ×4 at 20"); and, a source of ours
  standing (a monster's stock plan), judged at its price as any purchase — rule 2 against the own chain, the floor on worth —
  and taken back when it fails ("Hellhound Collar ×4 at 1,500 taken back: the Hellhound is hunted (…)").
- The purse: an order at most 100 units (as the exchange's other orders; the buy order's schema names no most) and
  `config.market.piece`; the gold locked in all our bids at most `config.market.day`; the day's (`market.spent`: a bid's gold
  counts the day it is locked, a same-day cancel gives it back); the bank's gold after the floor, the fares and the reserves
  but a due expansion's — the expansion is bought from what the bids leave (`bank.ts expansionOk` keeps the gold of the bids
  placed now: "… after the bids' 35,744 …"); and what the day's gold leaves (`docs/arch/planner/gold.md`): a lock counts
  the day it is locked, the units are cut to it, "… wanted: the day's gold: 20,000 of 20,000 spent".
- Refused by the exchange (any game code: 433, 437, 492, 598, …): a `market` record `not placed` with it, no strike; the code
  is not bid for for `BID_HOLD_H` 6 hours (`market.hold`, from the journal's records: a restart keeps it). A code with another's
  bid step in flight waits for it.
- The step `bid:<code>`: rule `market` after a purchase — the nearest worker by its walk to the exchange that is on, in no
  party and not on the island with its bank open (`market.ts buyer`; `World.away`, a party's step), a fighter only while no worker is on; `Work` `buy` with `bid`,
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
  within 6 h, none for the code; a fill of 40, the raise's count 40 less. `check-purse` E: the expansion's reserve. 21 (task 102,
  `world-2026-12-08-1507.json`): the Elderwood Staff and the Gold Mask at 40 — level 40's 15 and 18 runs, none from 41.
- `check-bids` 15–20 (task 093, `world-2026-12-07-1325.json`, the collar's line `{ max: 1500, count: 4 }`): A's plan out — ×4 at
  1,500, unread none yet; another's at 19 — ×4 at 20, 2 held ×2; A's plan standing — none, ours taken back; the line out — the
  steps as on 75e5e51; a reference of 20 read later — lowered after 4 h; a bad `count` named.
- Scenarios `market-bid` (placed, a partial fill claimed and banked, raised after 4 h, taken back when the need closed) and
  `market-bid-refused` (a 433: one `not placed` record, no strike, the next bid 6 h later).

## An offer
- Only a code the current stage's `offers` lists (`{ "iron_bar": { "min": 200, "keep": 10 } }`), never under its `min` a unit;
  left out, nothing is sold on the exchange. `market.ts offersOf`, a line a listed code.
- What is sold: the code's banked units free to the planner (`stock.ts available`: never what a running step holds) less `keep`.
  None while a need of the decision asks the code — its leaves' shortfall (a `src:` leaf's in units: its actions ÷ the drop's rate)
  and what its bills take from the bank (`supplyNeeds`' virtual bank, `decide.ts` `asked`), a piece that waits for an event's drop
  among them: "Gold bar: not offered — a need asks 128", "Full Moon Vampire Cape: not offered — a need asks 4".
- Into a buy order first: another account's at `min` or more, the highest first, at most its open units (never ours: 435). The
  rest in one sell order a code, placed while none of ours stands for it: at most 100 units, at `offerPrice` — the lower of one
  under another's lowest ask and the reference (the 7 days' median, read as rule 3's: `wantRefs`), never under `min`. No reference
  read yet: no order ("no ask and no reference read yet", or "another's ask 242, no reference read yet"); the reference read and
  none with no ask: "nobody trades it".
- A standing order is left alone — but a stale one: no unit sold for `OFFER_STALE_H` 48 hours (its creation, the read's `created_at`, and
  its last `sold` record of the journal's three days: `Market.soldAt`) is taken back and the code offered again with the bank's free
  units (at most 100) at `market.ts stepDown`'s price: today's rule (`offerPrice`) where it is under ours, else 10% under ours; never
  under `min` ("Iron Bar: ours ×50 at 240 stale since 12-07: taken back, ×100 offered at 216 (10% under ours, at least 200; the trades
  230–260)"). At its `min` it stands and says so ("Lizard Skin: ours ×100 at 112 stands — stale at its min 112 since 12-10: the trades
  100–109"). Neither placing nor taking back an order costs anything (`OFFER_TAX` 0: the spec and the public docs name no tax or
  fee; the units come back to the inventory); a step down whose cut a unit is not above the tax a unit a new order pays is not made.
  No second order a code.
- At most `OFFERS_MAX` 10 of ours stand; one offer step at a time
  in the fleet (another's `offer:` in flight: "… — waits: another's offer step in flight"), at most one in `OFFER_EVERY_H` (the last
  offer step's start or record, `market.offeredAt`: a step that failed before the exchange counts too).
- Refused (any game code, the bank short, no price at the exchange): a `market` record `not offered` with it, no strike; the code is
  not offered for `BID_HOLD_H` 6 hours (`market.sellHold`, from the journal's records).
- The step `offer:<code>`: rule `market` after a purchase and a bid, by the bids' buyer (`market.ts buyer`; a fighter only while no
  worker is on); `Work` `sell` at npc `grand_exchange` with `min`, `price` (0: fills only) and `ref`, the units reserved as its
  `withdraw`; compiled to [deposit-all, `ge-sell`, deposit-all]. A fill's gold comes to the pocket and is banked by the deposit.
  A stale order's step: `Work` `sell` with `cancel` (ours) and `under` (its price), the bank's part of the units reserved; compiled to
  [deposit-all, `ge-sell` of 0 with `cancel` (the take-back: the units to the bag, a `market` `taken back` record), deposit-all
  (banked), `ge-sell` (priced at the exchange under ours by `stepDown`)] — four items, the pocket's gold to the next deposit.
- Ours are the poll's sell orders with our account (with their creation); one placed is kept at once (`sellPlaced`), one taken back
  dropped at once (`sellGone`: not read as sold; the units sold since the read, a `sold` record). Ours with fewer open units at a
  read, or gone, was sold: a `market` `sold` record (code, units, price, gold) and one pending-items read; the claim interrupt claims
  a sale's gold and banks it (the game's spec does not say where a sold order's gold lands: the pending item is the guess).
- A sale's gold is no income (`state/income.ts`: the meter's `gin` leaves out `grandexchange/fill` and the claim of a sold order's
  gold, `journal.ts notIncome`); the day's gold (`docs/arch/planner/gold.md`) counts no sale.
- Seen: `market` records `offer`, `filled into`, `sold`, `not offered` (`docs/journal.md`); `marketState.offers` (ours standing),
  `sold` (the day's), `offerLines`; the Roadmap's season strip ("· offers: Iron Bar ×50 at 241", the lines in its tooltip); the
  digest's market part.
- `check-offers` (`world-2026-12-09-1345.json`, the three bars' lines `{ min: 200 / 180 / 150 }`, the references 249, 199, 13): Iron
  ×50 at 241, Steel ×29 at 199, Gold ×37 at 150, the nearest free worker's step; a buy order at 210 ×30 — 30 into it, 20 offered;
  ours standing, ten of ours; a need asking the code, `keep`; no `offers` — every step as on e3ee883; bad lines; a 6 h hold; one an
  hour; 8 (task 102): ours 49 h unsold — taken back, ×100 at 216; at its `min` it stands; 47 h, or a sale 20 h ago — left alone; the
  tax. Scenarios `market-offer` (placed, partly sold, claimed and banked, sold out), `market-offer-fill` (two buy orders, the
  highest first, no order of ours), `market-offer-refused` (a 433: one `not offered` record, no strike, offered 6 h later) and
  `market-offer-stale` (ours 49 h old taken back, the 30 banked, 50 offered at 216, sold).
