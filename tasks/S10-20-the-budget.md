# S10-20 — The plan file's budget: one reserve, one day, the free slots and an order of spending

**A task of the season line (`docs/season10/README.md`). Phase 2 of S10-18's design (`docs/season10/plan-file.md`,
parts D and E, row 2). A v2 `stage.json` gets its `budget`. A file with no `v`, and a v2 file with no `budget`, hold
gold as today, move for move. An engine change. No request.**

What the chat knows (12-30, from the design and S10-19's report):
- **Today nine limits in four places hold gold** (the design's D): the floor, `goldDay`, `market.day` and
  `market.piece`, `worthFloor`, `expansionCap`, `raidGold`, `RUNE_GOLD`, a code's own cap, and the reserves by name
  (`party.ts reservesOf`). No list gives the order of spending: it follows from who keeps whose gold.
- **Four purchases stand outside the day today** (`gold.md`): the raid, an expansion, the wishlist's backpack and a
  stage's `merchant` line. Each was an exception made on a date in season 9.
- **S10-19 left for this task**: `budget` is named and left out; in a v2 file the gold keys, `bank`, `worthFloor`
  and the codes' caps are still read the first way; a top field on a line (`noCookAhead` in `plan/opening.json`) is
  named and left out.
- **The model cannot prove this task.** It has no market, no merchant and no bank slots. The proof is the checks on
  kept Worlds; the sandbox plays it from 01-04.
- **Decided by the chat, 12-30** (the design's D, made exact):
  - A key the budget leaves out is the engine's own number, and no `order` is today's reserves. So a v2 file with no
    `budget` plays gold as no file does.
  - In a v2 file `priorities.market`, `goldDay`, `expansionCap` and `raidGold`, the top's `bank` and a stage's
    `worthFloor` are named and not read, with a budget or with none. `priorities.minWin` and `on` stay.
  - `day` is one sum for every channel but `bank`. The raid, the backpack and a `merchant` line are inside it.
  - The order has a seventh channel, `fares`: the design's six gave a transition's cost no place.
  - With an `order`, an expansion has no cap of its own. Its place in the order holds it, and off the order none is
    bought.
  - What the top's numbers refuse is the hand's to open: a line may carry a `budget`, and its keys win while the
    line stands (the backpacks: a line with `day` and `piece` raised until five are held).
  - The day is first come, first served. The order rules only the gold above the reserve.
  - A line's `count`, `when` and `merchant.gold` are read as today where a file writes them. Only `max` becomes
    optional.

Read first:
- `docs/season10/plan-file.md`: D whole, then E's row 2;
- `tasks/S10-19-the-second-reading.report.md`;
- `docs/arch/planner/gold.md`, `money.md` (the purse, the floor, the reserves) and `bank.md` (the expansion);
- `src/plan/planner/stock.ts`, `party.ts reservesOf`, `market.ts purseOf`, `bank.ts expansionDue` and `expansionOk`;
- `scripts/check-goldday.mts` and the Worlds it reads.

## Where this starts
- The top of `origin/rework`: name it.
- **In the `season` copy** (the `task` skill). Scratch is under `D:\Temp`.
- **The fleet's tasks change the same files** (142 and 143 are in turn). Merge `rework` in before the gate. Where a
  merge conflicts in a gold reader, keep the first reading as it lands from `rework`, and say which lines you joined.

## The work
A. **The reading** (`stage.ts`, and one function that every reader asks).
   - The top's `budget` in a v2 file: `reserve`, `day`, `piece`, `worth`, `free`, `order`. A value of the wrong kind
     and a channel the order does not know are named and left out, as the parser names what it leaves out today.
   - A line may carry two of the top's fields: `budget` (a key of it wins over the top's; its `order` whole) and
     `noCookAhead` (its list adds). Between two lines the earlier wins, as for a stage's fields.
   - The budget in force is read on the World alone, so a road reads the same one as the service.
   - The v1 gold keys in a v2 file are named and not read (above).

B. **The readers**, for a v2 World only. Each reads the budget in force where it reads its own number today.
   - `reserve`: the bank's gold never spent, wherever `GOLD_FLOOR` is read for gold.
   - `day`: one sum a UTC day (0 or left out: none). The exchange's day is this sum, with no purse of its own. Only
     an expansion reads the World with the day lifted. The raid's, the backpack's and a `merchant` line's gold are
     counted in the sum and bound by it.
   - `piece`: the most one purchase takes, on the exchange and at a merchant. A code a line names in `buy`, `bids`
     or `merchant` is bound by its own `max` a unit, and with no `max` by the market's fair price
     (`market.ts marketQuote`).
   - `worth`: where `worthFloor` is read.
   - `free`: the tidy works below it; with nothing left to tidy below it, the next expansion is due. It takes the
     place of `bank.slots`, `TIDY_BELOW` and `EXPAND_BELOW`.
   - `order`: while the gold above the reserve does not cover everything due, a channel's purchase keeps the due
     gold of the channels before it and none of those after it. A channel off the order spends nothing, and its
     refusal says so ("runes: off the budget's order"). An expansion is bought when the gold above the reserve holds
     its price, at `bank`'s place.
   - The forward model reads the same budget where it spends today (the floor, the day, the fares, the runes).

C. **The channels**: every place that spends gold is in exactly one, in one table in the code and in the reference.
   - `bank`: an expansion.
   - `runes`: a hero's rune and the party's.
   - `raid`: a raid window's fares, its kit and its stock.
   - `pieces`: a wearable bought or bid for, and a merchant's (the backpack).
   - `materials`: a material bought or bid for, a merchant's material, a `merchant` line.
   - `food`: food and potions bought outside a raid's kit.
   - `fares`: a transition's cost, a key, an item's teleport used as a way in, outside a raid.
   - A place that fits none goes to the nearest, and the report names it. No eighth channel.

D. **The ratio's probe** (scratch only, nothing committed; two runs, no cause hunt).
   - S10-19: under a v2 list a set with a piece off it is needed by the engine's 0.85 (`gear.ts ratioOf`), and a set
     wholly on it by 1. With 1 for every set D's file ends at 39 against 36, with the same 46 points, and its last
     hero's 20 comes on day 18.6 against 14.2. Season 9 played 1 from task 037 on; 0.85 has never been live.
   - On a scratch copy where `ratioOf` gives 1 always, day 0, 28 days, `defaults`: no file, and the kept file as v2.
     The opening's file at 1 is S10-19's probe (`D:\Temp\s10-19\runs6`): read it there, or run it again if it is gone.
   - The table, each of the three at 0.85 (S10-19's runs) and at 1: every hero's days to 10, 20 and 30 by name, the
     1st's 35 and its level on day 28, the points on days 14 and 28.

E. **The examples and the reference.**
   - `docs/season10/plan/opening.json` and `to-35.json` parse with nothing of their budgets left out.
   - A new `docs/arch/planner/budget.md`: the budget in force, each key's reader, the channels' table, and what
     stands outside the day in each reading. It gets its row in `CLAUDE.md`'s map. `money.md` and `stage.md` are at
     their size: each gets a pointer, not the text. `gold.md` and `bank.md` say which reading each rule is.
   - `.claude/rules/planner.md` if a must or a never of this change belongs there.

## Rules
- **Files this task may change:** `src/plan/planner/stage.ts`, a new `src/plan/planner/budget.ts` if it helps, the
  gold readers (`stock.ts`, `market.ts`, `bank.ts`, `party.ts`, `consumables.ts`, `supply.ts`, `src/plan/events.ts`,
  `src/lib/goldday.ts`, `src/state/market.ts`, `src/state/planner.ts`, the forward model's, and any other reader B
  reaches: name it), the checks and scenarios of this change, `docs/season10/plan/**`, `docs/arch/planner/*.md`,
  `CLAUDE.md` (the map's row only), `.claude/rules/planner.md`, `docs/tasks.md` and its report.
- **Not touched:** `stage.json`, `docs/season10/opening/**`, the card's words (phase 4), `scripts/season/plan.mts`
  (phase 3), `src/plan/s10/`, the sandbox's home. The service is not started, stopped or restarted. No new dependency.
- **Requests to the game:** none.
- **No run of a whole road** beyond the proof's and D's. A finding outside the budget is a line of the report, not
  a repair.
- **Restart needed:** no. The landing will say one is due, because `src/` changes; the live file has no `v`, so the
  service does the same before and after it. The report says so, with proof 1.

## The proof
1. **Nothing without a budget has moved.**
   - The whole gate is green. The gold checks and scenarios pass with no edit: `check-goldday`, `check-backpack`,
     `check-stage-merchant`, `gold-day`, `gold-day-rune`, `bank-expand`, `stage-merchant`, `stage-merchant-boot`.
   - The newest snapshot's road on the live `stage.json`, 3 days: the same sha256 before and after the change.
   - Day 0, 28 days, with no file and with the opening's file (`docs/season10/opening/stage.json`): the same sha256
     before and after.
2. **The order**, in a check on a kept World with the gold short. An expansion due and a piece on sale:
   `["bank", "pieces"]` buys the expansion, and the piece waits behind it by name; `["pieces", "bank"]` buys the
   piece; `["pieces"]` buys no expansion and says why. A hero's rune against a raid's kit, both ways.
3. **The day**, in a check: one sum; a purchase cut to what is left; the raid's kit, a backpack and a `merchant`
   line refused by it and said; an expansion bought with the day spent.
4. **`free`, `reserve`, `piece`, `worth`**, in a check: at 50 slots and `free` 10 the tidy works from the 41st code,
   and the expansion is due once nothing is left to tidy; the reserve is kept after an expansion; a purchase above
   `piece` is refused, and a line's code with its `max` is bought above it; a line under `worth` is wanted and not
   bought.
5. **A line's budget**, in a check: its keys over the top's while it stands; the top's again once its `until` has
   come; the earlier of two lines wins; a line's `noCookAhead` adds and ends.
6. **The channels**: a check that fails when a place that spends gold names no channel.
7. **The model**: the opening's file with `plan/opening.json`'s budget, day 0, 28 days, with `runes` on the order
   and off it: the 1st's days to 20, 25 and 30, the gold on days 7 and 14 (58,000 and 146,000 with no file) and what
   was bought.
8. **The gate again after the merge of `rework`**, the fresh-context review of the change, one commit staged by
   path (`S10-20: the plan file's budget`), and `npm run land`.

## Report
Write `tasks/S10-20-the-budget.report.md`, at most 40 lines:
- what is read now, and the lines changed in each file;
- proofs 1 to 6, a line each; proof 7's two rows;
- C's table as built, and any place that fit no channel;
- D's table;
- what the sandbox must show that no check can (the first expansions' prices, the tidy at 50 slots, a thin
  exchange);
- what phase 3 will find here;
- the restart's line, and the `Run:` line.

Add its row to `docs/tasks.md` as `| S10-20 | … |`.
