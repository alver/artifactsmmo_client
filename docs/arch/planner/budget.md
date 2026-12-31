# The planner: the budget (a v2 file's)

- Code: `src/plan/planner/budget.ts` (pure); the parse in `stage.ts parseStages`, the order's due gold in
  `party.ts orderKept`. The design: `docs/season10/plan-file.md` D.
- The first reading — no file, a file with no `v`, a v2 file with no `budget` — holds gold as `money.md`, `gold.md` and
  `bank.md` tell it. Every reader below asks `budget.ts` and gets that reading's number where no budget stands.

## The budget in force
- A `"v": 2` file's top `budget`: `reserve`, `day`, `piece` (whole numbers from 0), `free` (from 1), `worth` (hours a 1,000 gold
  from 0), `order` (channels, each once). A value of the wrong kind, an unknown key and a channel the order does not know
  are named and left out ("budget.order \"gold\" (not a channel)").
- A line may carry `budget`: its keys win over the top's while it stands, its `order` whole; between two lines the earlier
  wins (`stage.ts v2Of` lays them). A line may carry `noCookAhead` too: added to the top's while it stands
  (`stage.ts noCookOf`). A stage carrying either is named ("a line's only").
- `budgetOf(world)`: `World.budget` (the top's: `state/planner.ts worldOf`, `day0.mts`, the outlook's snapshot) with the
  lines in force over it. On the World alone, so a road reads the service's and ends a line on its step.
- A key left out is the engine's own number. In a v2 file `priorities.market`, `goldDay`, `expansionCap` and `raidGold`,
  the top's `bank` and a stage's `worthFloor` are named and not read, with a budget or with none: what stands is the
  stored config's, as with no file.
- A line's `buy`, `bids` and `merchant` keep `count`, `when` and `gold` as written; `max` is optional
  (`stage.ts stageBuy`, `stageBids`, `supply.ts namedBuy`: `budget.ts lineMax`). With none, the market's fair price
  (`MARKET_FAIR` × the reference; none read, or thin: nothing bought and no bid placed, "no max and no reference — no price to bid
  at"; at a merchant no cap of its own, `gold` holds it). In a v2 budget a line's code is bound by that alone, not by
  `piece` (a bid's order too).

## Each key and its reader
| key | takes the place of | read by |
|---|---|---|
| `reserve` | `GOLD_FLOOR` for gold | `stock.ts available`, `market.ts covers`, `bank.ts expansionOk`, the merchants' order (`party.ts merchantPurse`), the runner's way back into a raid (`PartyItem.raid.floor`) |
| `day` | `config.goldDay`, `market.day` | `dayCap` (`stock.ts dayLeft`, `dayLine`, `withSpent`, `unbound`; `forward.ts`; the runtime's `spentDay`) and `marketDay` (the exchange's own purse: none) |
| `piece` | `market.piece` | `pieceGold` (`market.ts purseOf`, bids, `supply.ts` a merchant's material); `pieceAt` (a merchant's wearable, a hero's and the party's rune: written only) |
| `worth` | `worthFloor`, `WORTH_FLOOR` | `worthOf` (`market.ts marketOffers`, `bidsOf`) |
| `free` | `bank.slots`, `TIDY_BELOW`, `EXPAND_BELOW` | `freeKept` (`bank.ts tidyStep`, `expansionDue`, `expansionLine`; `state/planner.ts bankCheck`) |
| `order` | the reserves by name, `expansionCap`, `raidGold` | `party.ts orderKept`, `offOrder`, `raidPurse`, `expansionCapOf` |

- `day` written (0: no ceiling) is one sum for every channel but the bank: the raid's fares, kit and stock, the
  backpack and a `merchant` line are inside it (`dayAll`). The raid's reads (`stock.ts raidWorld`) and a `merchant` line
  read the World itself (`stock.ts outside`), the raid's steps in flight count in `dayTaken`, the runtime's `spentDay` adds the raid's, the
  backpacks' and the stage's records (`goldday.ts`'s parts), the merchants' order takes them from its `spend` and says
  what it refuses ("not bought: 2 Backpack: the day's gold: 3,700 of 30,000 spent"). First come, first served.
- `free`: the tidy works below it; below it with nothing left to tidy, the next expansion is due.
- `order`, with gold above the reserve short of all that is due: a channel's purchase keeps the due gold of the channels
  before it on the order and none of those after it. Due gold (`orderKept`, each channel's lines once a World): an
  expansion due (bank), the party's wanted runes and a hero's rune that pays but for the gold, at most `piece`
  (`consumables.ts runeDue`; runes), the raid's kit lines the market admits, each whole at its ask (`market.ts kitDue`;
  raid), a stage's buy (pieces), a stage's merchant line (materials); food and fares hold none. A channel off the order
  spends nothing and says so ("runes: off the budget's order"): an expansion is never due, a raid's purse is 0, a bid is
  taken back, a fare is no way open (the raid's own fare is `raid`'s: World.fareChannel), a backpack is "not bought".
- A party's plan with the merchants' runes (`partyPlan` "runes") is none while `runes` is off the order or a rune it lacks
  costs more than `piece`: no party waits for a rune nobody buys.
- The merchants' order (`party.ts merchantPurse`): with an order, the bank's gold whole and by channel the due gold
  before it, this merchant's own stage line aside; a purchase takes the lower of the bank's less that and what the day leaves.
- With an order an expansion has no cap of its own: bought when the gold above the reserve, less the due gold before
  `bank` (the bids placed now among it only where their channel is), holds its price; a raid window's purse has none.
- With no order: the reserves by name, `expansionCap` and `raidGold` as `money.md` tells them.
- The forward model reads the same budget where it spends: the reserve, the day, the fares (off the order: no tolled
  way) and the runes (off the order or above `piece`: none bought).

## The channels
Every place that spends gold, in exactly one channel: `budget.ts SPENDS`. Each emitter of a gold purchase in `src/`
names its places in a `spends:` comment (or "no gold"); `check-budget` 6 fails on one that names none.

| channel | places |
|---|---|
| `bank` | an expansion (`bankCheck`) |
| `runes` | a hero's rune (`runeCheck`), the party's rune (`partyRuneCheck`) |
| `raid` | the raid's fare (a window's entries), the raid's kit, the salmon's stock |
| `pieces` | a wearable on the exchange, a wearable's bid, a stage's buy, a merchant's wearable (the backpack, the lost map) |
| `materials` | a material on the exchange (a no-source material's quote among it), a material's bid, a merchant's material, a stage's merchant line |
| `food` | food on the exchange (the workers'), a potion on the exchange (the farm's potions, a `use` objective's teleport potion) |
| `fares` | a fare (a transition's gold, `reach.ts withToll`) |

- Nearest, not exact: a key and an item's teleport used as a way in spend items, not gold (fares by the design, no
  place); a bid for a key is a material's bid; the farm's potions are food (outside the raid's kit).
- Shortcut: a fare keeps no due gold of the channels before `fares` (`mayOf` is asked inside their own lines).
- A channel's due lines are found once a World; one asked again while being found, on any World (the party's runes ask a
  raid's purse, which asks the runes), answers none.
- The runner's way back into a raid inside a window is bound by the reserve alone (no day, no order: the window was decided).

## What stands outside the day
- The first reading: the raid, an expansion, the wishlist's backpack and a stage's `merchant` line (`gold.md`).
- A v2 budget with `day`: an expansion alone. With `day` left out: as the first reading (`config.goldDay`).

## Shown
- With `day` written, the status's `gold.day`, the Roadmap's and the digest's day line (`goldday.ts goldLine(cap, d, true)`) are
  against it: one sum with the raid's, the backpacks' and the stage's purchases inside, as the decisions count it (`spentDay`);
  `day` left out, the fleet's own sum against `config.goldDay` as `gold.md` tells it.
- The budget in force, each key and the line that gave it, the day's sum, the free slots, the order's due gold and what waits behind
  what: the plan's view (`stage-v2.md`), on the Stage card and in the status's `stage.plan`.

## Checks
- `check-budget`: no budget reads today's numbers; the order (an expansion against a piece, a hero's rune against the
  raid's kit, both ways); the day (one sum, a cut, the kit, a backpack and a line refused and said, an expansion with the
  day spent); the merchants' order off the order and on it; `free` at 50 slots, the reserve, `piece` and a line's `max`,
  `worth`; no price, no bid; a rune above `piece` keeps nothing; the raid's fare with `fares` off; a line's budget and
  `noCookAhead`; the parser's words; the channels' scan.
