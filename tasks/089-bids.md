# 089 — Buy orders for the trainings' event drops; the raid's kit by the windows played

**After 088. Medium: the exchange's buy order as a planner's step (A), two small repairs of the raid's kit (B).
Not dated; the raid's windows (12-06, 12-08, 12-10, 21:00 UTC) keep their party, take and pull.**

Read first: `docs/arch/planner/money.md` (the market's rules 1–4, the purse, the reserves, `buy:<code>`, `ge-buy`),
`docs/game-actions.md` ("Grand Exchange — not implemented in this client", the pending items), `docs/api/openapi.json`
(`grandexchange/create_buy_order`, `cancel`, `GET /my/grandexchange/orders`, `GET /my/pending_items`, their error
codes), `docs/arch/planner/party.md` ("The raid's kit", `RAID_STOCK`), `docs/arch/runner.md`, `docs/arch/sync.md`,
`tasks/086-worth-floor.report.md`, `tasks/082-raid-potions-a-proc.report.md` (B), `tasks/087-emperor-food-gates.report.md`
(decision 4), `tasks/088-workers-at-a-spawn.report.md`, `logs/market/2026-12-04.jsonl` → `2026-12-06.jsonl` (the
full reads: a code's `[ask, units, all units, orders, bid, units, all units, orders]`), the journal's `raid` and
`party` records of 12-03 and 12-05.

## Why
- **Nothing to buy**: a Lizard Skin stood on sale on 12-04 only (175, up to 133 units, 01:41 → 11:37 UTC — the
  purse refused it at 07:59: "the bank's gold after it would not cover the floor, the fares and the next
  expansion"); a Demon Horn on no read of 12-04 → 12-06. The bids stand all the time: Lizard Skin 157 (4 orders,
  14 units on 12-05 12:36), Demon Horn 553 (10 units). Whoever sells, sells into them; we read asks only.
- **The price of a run** (weaponcrafting 36: about 1,170 XP a level-30 run): the Elderwood Staff 4 skins — 800
  gold at 200; the Gold Sword 2 horns — 1,400 at 700; the Greater Dreadful Staff a Jasper Crystal — 4,999, which
  086's floor refuses (0.2–0.4 h a 1,000 gold). To the gate (40): 388 skins, or 248 horns.
- The bank holds 122k gold (09:10 UTC 12-06), about 50–60k a day coming in, and nothing to spend it on.
- **Alex, 12-06**: buy orders for skins and horns, "be careful with prices" (11-27) holding — a Lizard Skin at
  most 200, a Demon Horn at most 700, inside the day's purse (50,000); the skins go before the bank's expansion
  (he raised its cap himself that morning); no Jasper Crystal from the exchange.
- **The raid's kit**: the window of 12-05 was 9 fights (the pool empty in 27 min 45 s; 12-03: 2), the kit is laid
  in for `RAID_STOCK` 33 — Greater Health 789 held, 80 drunk. And at 01:10 UTC 12-06 the kit asked "Minor Health
  Potion ×534 for the enchanted fairy … 200 held of 734": the 200 are the emperor's spawn's stock (087 A); 087's
  decision 4 is the same flip with the Enhanced Health.

## Where this starts
The top of `origin/rework`: 088's commit or later — name it. The working tree holds the planning chat's files.

## A. A buy order
1. **Only a listed code, at most its listed price.** A stage field `bids` (the planning chat's; the report gives
   the line, the chat adds it): `{"lizard_skin": {"max": 200}, "demon_horn": {"max": 700}}`. Left out: no bid is
   ever placed. No other code is bid for, whatever the need.
2. **When.** A listed code is a market need as today (a stage training's road to its gate, a listed piece's bill)
   and no sell order of another account passes rules 3 and 4 for the whole shortfall. A fair ask is still bought
   first, as today; its units and a standing bid's open units both count as in flight.
3. **The price**: one above the best bid of another account, at most `max`; no other bid: the 7 days' median, at
   most `max`. Judged as a purchase at that price: rule 2 and 086's floor on worth hold (a bid that would be
   "wanted, not bought" is not placed). Raised only when another account's bid stands above ours and under `max`,
   and at most once in 4 hours — the trip is a worker's.
4. **How much.** The runs left to the gate, each run counted once across the listed codes, the cheaper gold a run
   first (skins before horns today), less what the bank holds and what is in flight. One order at most
   `config.market.piece` (20,000); the gold locked in all open bids at most `config.market.day` (50,000); gold
   locked counts in the purse of the day it is locked (a same-day cancel gives it back).
5. **Before the expansion.** A bid keeps the floor (5,000), the fares and the named reserves — except a due
   expansion's: the expansion is bought from what the bids leave (Alex: the skins first). The reserves' line names
   the locked gold ("bids: Lizard Skin ×100 at 158 — 15,800 locked").
6. **The step.** `bid:<code>`, rule `market`, the nearest worker that is on and in no party (a fighter only while
   no worker is on), as `buy:<code>`: withdraw exactly price × quantity, walk to the exchange, read the book
   again, place (`create_buy_order`); a cancel (`cancel`, the gold back to the bank) where the need has closed,
   the price is raised, or the code left `bids`. Our own orders are read with the market's poll
   (`GET /my/grandexchange/orders`); a fill arrives as pending items and is claimed by the claim interrupt that
   takes the raid's rewards today, then banked.
7. **Refused or failing** (433, 435, 437, 492, 598, any other): the step ends with a `market` record `not placed`
   and the game's code, no strike; the code is not bid for again for 6 hours. Never a loop, never a wait.
8. **Seen**: the journal — `market` records `bid` (code, units, price, gold locked, the order's id, for), `filled`
   (units, gold), `cancelled` (why), a fill's `spend`; `logs/status.json` `market.bids`; the digest's market
   table (bids standing, filled, gold locked); the Roadmap's season strip, the reserves' line.

## B. The raid's kit
- **A window's worth is what the windows were**: `RAID_STOCK` becomes the most fights of the raid's last three
  played windows (the journal's `raid` `window` records) × 1.5, at least 12, at most 33; no window on record: 33.
  Nothing held is thrown away; only the count asked changes. The why says it ("a window of 14 fights: 9 the most
  of the last three").
- **A spawn's stock is not the kit's**: the potions held for a dated spawn (087 A's `stock:<potion>`) and a potion
  off the stage's `potions` are out of the kit plan's pool, so banking them never changes what the kit asks.
  Found first, in the report: the plan that asked Minor Health ×734 at 01:10 UTC 12-06 and 087's Enhanced Health.
- The party, its sets, its take, the top-up and the pull are not changed: on the copy they read the same on 088's
  commit and on this task's, side by side.

## Rules
- **No request to the game from the task** — not a read of our orders, not a bid. The actions are built from
  `docs/api/openapi.json` and proved on the harness's fake (`scripts/harness/fake.mts` learns the buy order, the
  fill as a pending item, the cancel, the error codes). The first real bid is the live service's after the
  restart; A.7 is what makes that safe.
- The live World from a copy of `.ammo/storage.db` and its `-wal` made in `D:\Temp` (never opened in place;
  `ammo:v1:token` never printed, logged or copied further); the copy is deleted when the task ends.
- `stage.json` is the planning chat's: not edited; a proof uses a scratch copy with `bids`.
- The floor, the purse's numbers, 086's floor on worth and every reserve but the expansion's order stay as they
  are. Nothing is sold on the exchange (not built here).
- Nothing heavy runs between 20:30 and 22:15 UTC on a raid's day.

## The proof
1. Checks, red before the change (show it):
   - `check-bids` (new): the live copy's World with `bids` and the book of 12-05 12:36 — a bid for Lizard Skins
     at 158, 100 units at most (20,000), the horns' bid inside the 50,000 with it; a fair ask standing — bought
     first, the bid smaller; another's bid at 199 — ours 200; at 205 — ours stays, the why says "above the listed
     200"; the need closed — cancelled; no `bids` — every decision as on 088; an expansion due under the cap and
     the gold short of both — the bid placed, the expansion waits and its line says so; a 433 — one record, no
     strike, no bid for 6 hours; a fill of 40 — claimed, banked, the next bid's count less 40.
   - `check-raid-kit` (or the check that holds `RAID_STOCK`): the windows of 12-03 and 12-05 on record — a
     window of 14; none on record — 33; Minor Health ×200 banked as the emperor's stock — the kit's asks
     unchanged.
2. A scenario on the fake: bid → partial fill → claim → bank → re-bid → the need closes → cancel, the gold back;
   the journal's records of it.
3. The live lines from a zero-call scratch service on the copy with the scratch `stage.json`: the market's lines
   (wanted, bought, bid, refused and why), the reserves' line, the raid's kit's needs before and after.
4. The gate: `npm run typecheck`, `npm run check` whole, a UI build into a temp directory; the reference
   follows: `docs/arch/planner/money.md`, `docs/arch/planner/party.md`, `docs/arch/planner/stage.md`,
   `docs/arch/runner.md`, `docs/arch/sync.md`, `docs/arch/ui.md`, `docs/arch/checks.md`, `docs/game-actions.md`,
   `docs/journal.md`, `docs/digest.md`; `check-docs` green.
5. Commits, staged by path, pushed to `origin/rework`: `Rework notes`, then `089: buy orders for the trainings'
   event drops; the raid's kit by its windows` (this task with it).

## Report
`tasks/089-bids.report.md`, **at most 45 lines**: Summary (A as built, each of its eight points in a line; the
`stage.json` line; the live market lines; B's two causes and rules; the checks red and green; the gate's line;
**restart needed: yes — not inside a raid's window**) · Decisions for Alex · How Alex verifies (after the restart
and the chat's `bids` line: a `bid:lizard_skin` step, the reserves' line with the locked gold, the first
`filled` record) · Files.
