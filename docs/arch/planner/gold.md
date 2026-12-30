# The planner: a day's gold

Every rule below is the first reading: no file, a file with no `v`, or a v2 file whose `budget` leaves `day` out. A v2
`day` is one sum with the raid, the backpack and a `merchant` line inside it, an expansion alone outside (`budget.md`).

The purse, the floor and the reserves by name are `docs/arch/planner/money.md`'s; the bids' purse,
`docs/arch/planner/bids.md`; the expansion, `docs/arch/planner/bank.md`; the raid's way in and kit,
`docs/arch/planner/party.md`.

## What is spent
- Every unit spent is a `spend` record, from the echo (`src/lib/journal.ts spent`): `fare` and `key` (a transition's
  `cost`, with the tile), `coins` and `gold` (an NPC purchase: a merchant's material, a wishlist's map, a rune),
  `expansion`, `way` (an item's teleport used as a way in, with the tile it was used on).
- `market` is written by the `ge-buy` item when the purchase succeeds, with its reference and the order's id (`raid`:
  the raid's purchase); by the claim of a bid's fill, with `bid` (its gold counted in the day it was locked, not again).
- A bid's lock is the one gold that leaves the bank with no `spend` record: its `market` record `bid` carries the gold,
  a same-day `cancelled` (`same`) gives it back.

## The ceiling
- `config.goldDay` (the stage's `priorities.goldDay` in a file with no `v`, else the stored config; a v2 `day` first: `budget.ts dayCap`; 0, the default: no ceiling — nothing below reads anything): the most
  gold the fleet spends by its own decisions in one UTC day, every channel together — a fare, an exchange purchase, a
  bid's lock, a merchant's purchase, a rune, a stage's `buy`. The raid, a bank expansion, the wishlist's backpack and a
  stage's `merchant` purchase stand outside (below).
- It is one more bound: the floor, the reserves by name, `market`, `expansionCap`, `worthFloor` and `raidGold` stand as
  they are, the tightest wins.
- The day's sum (`src/lib/goldday.ts goldOfDay`, one function for the runtime and the digest): the day's `spend` records
  of gold (a bid's fill aside) plus the bids' locks less their same-day cancels, by kind (`fare`, `market`, `gold`);
  an expansion's apart (`DayGold.expansion`), a merchant's backpack too (`DayGold.backpack`: a `gold` record of the item
  `backpack` — the wishlist is its one buyer), a stage's purchase too (`DayGold.stage`, `goldday.ts stageRec`: a `gold` record of
  its own interrupt, `pl:int:merchant:stage:…`); the raid's records apart — a fare of the party's raid step (`pl:raid:…`), the merchant interrupt's
  salmon and kit (`pl:int:merchant:salmon…`, `…kit…`), a decision's purchase marked `raid`.
- In play `state/market.ts dayGold` reads the day's journal once and adds the records as they are written: a restart
  loses nothing, 00:00 UTC starts from none. `state/planner.ts worldOf` gives the fleet's sum to the World as
  `spentDay` (`{ day, gold }`; another day's counts as none) and `wayHeld`, only while a ceiling stands.
- What is left (`stock.ts dayLeft(world, name)`): the ceiling less the day's sum, less the gold the others' steps in
  flight still take from the bank (`Step.withdraw.gold`; a raid's party step and purchase aside), less the way-back
  fares the pockets behind a paid way hold (`World.wayHeld`, from `reach.ts homed`: withdrawn when the trip was taken —
  a tolled step in flight there has paid its way in, so its toll is not counted twice).
- `stock.ts available("gold")` is never more than what is left, so every rule that reads the gold budget is bound: a
  tolled step is a candidate only where both fares fit (`reach.ts mayOf`), a kill's way back, a merchant's material
  (`supply.ts`), a rune, a party's rune.
- A channel with its own purse reads the budget with the ceiling lifted (`stock.ts unbound`) and takes `dayLeft` as a
  bound of its own, so the refusal names what refused: the exchange's rule 4 and a bid's lock (`market.ts purseOf`'s
  `gold`: a batch is cut to what is left), a no-source material's quote (`askQuote`), the rune (`consumables.ts
  runePays`, judged last: a rune that does not pay names no day), the merchants' order (`events.ts merchantOrder`'s
  `spend`; its backpack and a stage's purchase aside).
- A step in flight ends as it is. A character behind a paid way keeps its way back: the fare is in its pocket, counted
  when the trip was taken, and no candidate is priced for it.

## The raid stands outside
- `party.ts raidChoice`, `raidParty` and `raidKit` read the World with the ceiling lifted (`unbound`): the plan (a
  potion's price is quoted through the purse), the way in, the fights' seconds, the entry's gold against `raidGold`.
- Its purchases are not bound (`market.ts raidNeed`: the kit — `MarketNeed.kit`, a leaf of `offer:kit:` or
  `offer:raid:` — and the salmon's stock); bought, the `Offer`, the `Work` and the `ge-buy` item carry `raid`.
- Its gold is counted and shown apart; nothing of it takes from what is left.
- A rune the raid's plan wears is bought inside the ceiling (`raidChoice`'s `free`), as is the brewer's trip for the way
  in's ingredients where it goes by the fare.

## A bank expansion stands outside
- `bank.ts expansionOk` and `expansionDue` read no ceiling (Alex, 12-08): an expansion is bound by `config.expansionCap` and
  the floor alone, due and reserving by name as any reserve (`docs/arch/planner/bank.md`, `docs/arch/planner/money.md`) — the
  stage's `bank` too (due at any number of free slots while the bank has fewer than it asks).
- Its gold is counted and shown apart, takes nothing from what is left of the day and writes no `goldday` record.

## The wishlist's backpack stands outside
- The merchants' order (`events.ts merchantOrder`, `docs/arch/sync.md`) buys a backpack (50,000, the Nomadic Merchant's
  alone) for each character that is on and may wear one, with the ceiling lifted (Alex, 12-15): bound by the floor and
  the reserves by name (`party.ts reservedGold`), from what the sales, the planner's purchases and the maps leave.
- Its gold is counted and shown apart and takes nothing from what is left of the day; the rest of the order stays
  inside the ceiling.

## A stage's purchase stands outside
- A stage's `merchant` line (`docs/arch/planner/stage.md`: a code → `for`, `max`, `gold`) names a code an event's
  merchant sells for gold, bought for `for`, a listed achievement (Alex, 12-16: the portal's obsidian). Its shortfall
  (`supply.ts namedBuys`): the objective's inputs for the units left less the units the others' steps in flight on it
  make, the bank's and the bags' first, at the merchant's price — 410 Pieces of Obsidian at 350 on 12-16.
- Bought at the merchant's next visit, whatever `market.piece`, `market.day`, `worthFloor`, the hours to hunt and the
  day's gold: the merchants' order (`docs/arch/sync.md`) buys it first, with the bank's gold less the floor and the other
  reserves; short of it, the units that fit, the rest at the next visit. Above `max` a unit, or the shortfall's gold above
  `gold`: nothing is bought, and its reserve line of 0 gold says why ("Piece of Obsidian: 410 at 350, 143,500 above the
  stage's 120,000").
- While it is short its gold is a reserve by name (`party.ts reservesOf`: "Piece of Obsidian ×410 143,500 (the stage's
  purchase at the Gemstone Merchant (not up, last came 12-13 06:47 UTC, every 27.7 h), 410 at 350)"), kept from the
  exchange, a rune and the other merchants' orders (the backpacks wait behind it where both do not fit), not from its own.
- Nobody hunts it for `for` (`docs/arch/planner/needs.md`); the bank's part is crafted meanwhile.
- Its gold is counted and shown apart (a `spend` of its own interrupt), takes nothing from what is left of the day nor
  from the market's day (`state/market.ts isBuy`).
- The forward model has no merchant: the objective waits there, "the stage's purchase" on the waiting list
  (`forward.ts waitingOf`: "Piece of Obsidian: the stage's purchase, 410 at the Gemstone Merchant's next visit (no
  merchant comes in the model)"), after what the bank feeds.

## Never silent
- Reached, the fleet does what costs no gold, by the order that stands.
- A refusal says "the day's gold: 19,400 of 20,000 spent" (`stock.ts dayLine`: the sum as that decision counts it — spent, in flight, held): a
  purchase's and a bid's wanted line, the rune's why, an event's fare ("the fare 2,000: the day's gold: … spent"), a leaf out of reach behind a fare the bank
  pays (`gates.ts outOfReach`), the waiting list (`forward.ts waitingOf`).
- The step taken names the one refused (`decide.ts refused`, the runtime's alone — a second decision with the ceiling
  lifted, only while the ceiling is what binds the character's gold): "…; the day's gold: 19,000 of 20,000 spent — not
  taken: ach:master_miner:0 (2,000 gold)".
- One `goldday` record a UTC day, the first time a candidate is refused — a decision's, a rune that pays
  (`state/market.ts dayRefused`: the ceiling, the sum, the first candidate; the day's journal is asked, so a restart
  writes no second one) — and a raw line. A decision's refused step is also a `held` record (`by` goldDay), once a step a
  day, and its step record's `cut` counts it (`goldDay`).

## The forward model
- It spends by the same ceiling, a UTC day at a time (`stock.ts withSpent`): a step's fares and its expected losses' are
  added to `spentDay` at its end (an event's trips' with the event's work; with the island's bank open the way in at the
  step's end, the way back when it sails home), a rune's price when it is bought; a raid's step adds nothing.

## Shown
- The status's `gold.day`: `cap`, `spent`, `left` (null with no ceiling), `by` (the sum by kind), `raid`, `expansion`,
  `backpack`, `stage`.
- The synced `marketState.gold` and the Roadmap's line before the market's (`goldday.ts goldLine`): "the day's gold:
  19,400 of 20,000 — fares 12,000, the exchange 7,400; the raid 1,200; an expansion 224,000; a backpack 50,000; the
  stage's purchase 143,500".
- The digest's fleet part, the same line (`docs/digest.md`).

## Checks
- `check-goldday` (`world-2026-12-08-0949.json`; the bid on `world-2026-12-06-1027.json`): the sum 19,000 of 20,000 —
  the island's bag is no candidate and the line names it, a 500 purchase is bought, a batch cut to the 1,000 left, a
  1,500 piece wanted; the sum 20,000 — no gold step, the free work a bank at its floor gives; `goldDay` 0 — every step
  and line as with no sum; the count (a lock, a same-day cancel, a fill, a rune; the raid's and an expansion's apart); a bid
  of 63 skins in 10,000; the expansion at 30,000 a day and a cap of 250,000 (bought with 229,000 banked and the ceiling reached, the
  day's sum and what is left unmoved; with 100,000 due and reserved by name, a purchase and a rune behind it, the raid's
  kit and a bid not; not due above its cap; `goldDay` 0 the same); the raid at its pull, by the potion and by the fare, as with no ceiling; what
  is left with gold in flight and a way back held; the runtime's sum after a restart and at 00:00 UTC; the fallback's
  node, the steps with the four master_ off the list, a worker on the island and a capped fighter's standing task behind
  a fare (`docs/arch/planner/order.md`).
- Scenarios `gold-day` (one island trip fits the day's 3,000, the next is refused and said, the fallback goes on, the
  first decision after 00:00 UTC sails again) and `gold-day-rune` (a rune that pays, above the ceiling: not bought,
  one `goldday` record); `bank-expand` runs under a day's gold of 10,000: its 28,000 expansion is bought, no `goldday`
  record, nothing in the day's own sum.
- `check-backpack` (`world-2026-12-14-1406.json`: the fighters in satchels, the workers in backpacks, the maps held; a day's
  gold 30,000 with 3,700 spent): 297,000 banked buy 2 Backpacks, the day's own sum and what is left unmoved, the 100,000
  apart; 60,000 buy 1; a reserve by name (an expansion due, a stage's buy held) leaving under 50,000 buys none, the same
  gold with no reserve one; `goldDay` 0 the same two; one banked, both fighters lacking: one kill step wears it, the
  other's pool after that booking does not hold it.
- `check-stage-merchant` (`world-2026-12-16-2029.json`: stage 5 lists the portal with its line; 30,000 a day, 9,080
  spent): the merchant up buys 410 (Fourth's 217-item bag: two buys, the bag banked between), the day's own sum and what is
  left unmoved, the line apart; none up, nobody hunts, gathers, buys or bids for the piece, Fourth smelts the bank's 38
  bars under `short`, the 143,500 reserved (a purchase behind it waits, the backpacks fit); `max` 349 and `gold` 120,000
  said; 105,000 banked buy 285; banked or done, nothing; with no line the portal's step hunts the imps; `goldDay` 0 the
  same; the reader's warnings. Scenario `stage-merchant`: the merchant on the second day, 410 in five buys, +2; `stage-merchant-boot`: up at the boot,
  the order waits for the first read and the smelt's end, then buys.
- `check-goldday` 15: a stage's purchase on sale with the expansion under its cap — the due question does not ask itself
  (`bank.ts dueKept`), with the ceiling lifted too; everyone has a step. 16: the stage's `bank.slots` 190 at 30 free — due, the
  day's gold unmoved (`world-2026-12-12-1918.json`).
