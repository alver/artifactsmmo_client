# 100 — Sell orders for the codes the stage offers

**Medium-small: two exchange actions, one runner item, one planner step, their check. Dated by Alex's leave only:
he is away 12-10 → 12-14 and wants the bars sold before he goes — run it on 12-09; the restart is not due inside
the raid's window (12-10, 20:30–22:15 UTC). The engine ships dark: with no `offers` line in `stage.json` every
step reads as on the start's commit; the planning chat adds the line after this task's report (the stage is
watched: no second restart). Nothing else is touched: no refactor, no repair riding along. Independent of 099.**

Read first: `docs/arch/planner/bids.md` (the bid: this task is its mirror), `docs/arch/planner/money.md` (the
reference: the 7 days' median, `wantRefs`), `docs/arch/runner.md` (`ge-bid`, `ge-buy`, `claim`),
`docs/arch/sync.md` (the market read; ours by our account), `docs/arch/planner/stage.md` (`bids`: how a stage
field is read and its bad lines named), `docs/api/openapi.json` (`grandexchange/create_sell_order`,
`grandexchange/fill`, `GET /my/pending_items`, their error codes), `tasks/089-bids.md` and its report.

## Why
- Alex, 12-09: the bank is 163 codes of 170 slots; what the fleet will not use should bring gold where somebody
  buys it — "sell the bars today" — and be destroyed where nobody does (task 099). The exchange's 100 orders an
  account are few, so the selling is limited to named codes.
- The client buys on the exchange and places buy orders (`geBuy`, `geBid`, `geCancel` in `src/api/actions.ts`);
  it cannot sell there. The decision in force until today: "nothing is sold there yet".
- The book and the trades of the three bars the bank holds for nothing (no recipe on the road uses them):

  | code | banked | lowest ask, 12-09 | on sale | trades of 7 days (`GET /grandexchange/history/<code>`, read 12-09) |
  |---|---|---|---|---|
  | iron_bar | 50 | 242 | 65 | 161 units, median 249 (162–252), sold every day |
  | steel_bar | 29 | 248 | 408 | 27 units at 150–250, none since 12-06 |
  | gold_bar | 37 | 238 | 251 | 565 units, 442 of them at 10–13; 100 at 199 on 12-06, none since |

  No buy order stands for any of them. Old gear has buy orders (12-09: Gold Sword 1,095 ×3, Slime Shield 1,077
  ×5, Wooden Club 260 ×15, Highwayman Dagger 210 ×15): selling into one pays at once and takes no order of ours.
- The exchange stands on (5, 1), the City's bank on (4, 1): the trip is one step.
- By the spec an order takes at most 100 units and a price of 1 to 1,000,000,000 a unit; `create_sell_order`
  names no gold error and its answer no tax; `fill`: "You will receive the gold immediately".

## Where this starts
The top of `origin/rework`: 098's commit (`e3ee883`), or 099's if it has run — name it. The working tree holds the
planning chat's files (this task, `tasks/099-cheap-marks-deleted.md`, `docs/decisions.md`, `docs/state.md`).

## The change
1. **Only a listed code, never under its listed price.** A stage field `offers` (the planning chat's):
   `{ "iron_bar": { "min": 200 }, "steel_bar": { "min": 180 }, "gold_bar": { "min": 150 } }`; an optional `keep`
   (units the bank keeps, 0 left out). Left out: nothing is ever sold on the exchange. A bad line is named and
   left out as a `bids` line is (an unknown code, a `min` that is no whole number from 1).
2. **What is sold**: the banked units of a listed code that are free to the planner (`stock.ts available`: never
   what a running step holds), less `keep`; none while an open need of the decision asks the code (the offers'
   line says so: "Iron Bar: not offered — a need asks 20").
3. **Into a buy order first.** Another account's buy order at `min` or more: sold into it (`fill`), the highest
   first, at most its open units and 100 a call. Never ours (435).
4. **Else one sell order a code**, placed when none of ours stands for it: the free units, at most 100, at the
   lower of one under the lowest ask of another account and the code's reference (the 7 days' median), never
   under `min`. No other ask and no reference read yet: no order ("no ask and no reference read yet"); a
   reference read and none (no trade of 7 days) with no ask: no order (nobody trades it).
5. **A standing order is left alone**: never re-priced, never taken back — it stands until it is sold. At most
   `OFFERS_MAX` 10 sell orders of ours stand; one `offer` step at a time in the fleet, at most one an hour.
6. **Refused by the exchange** (433, 434, 435, 436, 437, 478, 598, any other code): a `market` record
   `not offered` with it, no strike; the code is held 6 hours as a refused bid is (`BID_HOLD_H`). Never a loop.
7. **The step** `offer:<code>`: rule `market`, after a purchase and a bid; the nearest worker that is on and in no
   party (`market.ts buyer`), a fighter only while no worker is on; compiled to [deposit-all, `ge-sell`,
   deposit-all]. The `ge-sell` item: the units withdrawn at the bank; at the exchange the code's orders read
   again — a buy order of another at `min` or more: `fill`; else `create_sell_order` at the price priced anew
   from that read (rule 4); a `market` record at each echo. A fill's gold is in the pocket: the deposit banks it.
8. **A sale of a standing order** is seen at the poll: ours with fewer open units, or gone, not by us — a
   `market` record `sold` (code, units, price, gold). Where that gold lands is not in the spec
   (`GET /my/pending_items` names the exchange among its sources and a pending item carries `gold`): the pending
   items are read once, as after a bid's fill, and the claim interrupt claims and banks a gold one. None pending:
   no further read — the next bank read shows the gold.
9. **Seen**: the journal's `market` records `offer` (code, units, price, the order's id), `filled into` (a buy
   order: units, price, gold), `sold`, `not offered`; `marketState.offers`; the Roadmap's season strip
   ("· offers: Iron Bar ×50 at 241") with the decision's lines in its tooltip; a line in the digest's market
   part. A sale's gold is no part of the measured income (`state/income.ts`): a one-off must not raise what a
   purchase may cost. The day's gold (`gold.md`) does not move.

Not in this task: a marked code sold on the exchange (a mark's ways: after 12-14); taking a sell order back or
re-pricing it; the exchange as storage; `stage.json`'s `sell` list and the merchants' order; the stored config.

## Rules
- **No request to the game from the task** — not a read of our orders, not an order. The actions are built from
  `docs/api/openapi.json` and proved on the harness's fake (`scripts/harness/fake.mts` learns the sell order, the
  fill of a buy order with its gold at once, a sale as a pending item with gold, the error codes). The first real
  order is the live service's, after the restart and the chat's stage line; rule 6 is what makes that safe.
- The live World from a copy of `.ammo/storage.db` and its `-wal` made in `D:\Temp` (never opened in place;
  `ammo:v1:token` never printed, logged or copied further); deleted at the end.
- `stage.json` is the planning chat's: not edited; a proof uses a scratch copy with `offers`.
- The purse, the floor, the reserves, the bids and every purchase read as on the start's commit.
- Nothing heavy runs between 20:30 and 22:15 UTC on 12-10 (the raid's window).

## The proof
1. `check-offers` (new), red before the change (show it), on the live copy's World with a scratch `offers` (the
   three lines above) and the book of 12-09 (`logs/market/2026-12-09.jsonl`, a full read), the references 249
   (iron_bar), 199 (steel_bar), 13 (gold_bar):
   - iron_bar: one sell order, 50 units at 241, the nearest free worker's step; steel_bar: 29 at 199; gold_bar:
     37 at 150 (the reference is under `min`);
   - another's buy order for iron_bar at 210, 30 units: 30 filled first, 20 offered; one at 190: not filled;
   - ours standing for a code: no second order; ten of ours standing: none placed;
   - a need asking iron_bar: not offered, the line says why; `keep` 10: 40 offered;
   - no `offers`: every step as on the start's commit; a bad line named and left out, the others kept;
   - a 433 at the exchange: one `not offered` record, no strike, none for the code for 6 hours;
   - a sale of 20 seen at the poll: a `sold` record, the pending gold claimed and banked; ours stays for 30.
2. Scenarios `market-offer` (placed; partly sold, claimed and banked; sold out) and `market-offer-fill` (a buy
   order filled: the gold in the bank at the step's end, no order of ours).
3. The live lines from a zero-call scratch service on the copy with the scratch stage: the offers' lines, the
   worker and the prices; and with the stage as it stands (no `offers`): the steps as on the start's commit.
4. The gate: `npm run typecheck`, `npm run check` whole (a check the plain run's backstop kills is run by name and
   said); the reference follows: `docs/arch/planner/bids.md` (a part "An offer", or `offers.md` beside it),
   `docs/arch/planner/stage.md`, `docs/arch/runner.md`, `docs/arch/sync.md`, `docs/arch/ui.md`, `docs/journal.md`,
   `docs/game-actions.md`, `docs/arch/checks.md`, `docs/arch/scenarios.md`; `check-docs` green.
5. Commits, staged by path, pushed to `origin/rework`: `Rework notes` (the chat's files, if any are uncommitted),
   then `100: sell orders for the codes the stage offers`.

## Report
`tasks/100-offers.report.md`, **at most 30 lines**: Summary (the check red and green; the live lines — each bar's
order and price; the gate's line; **restart needed: yes — not inside the raid's window (20:30–22:15 UTC on
12-10); nothing is offered until the chat adds the stage's line**) · Decisions for Alex (none is expected; a rule
above that could not be built as written is named here) · How Alex verifies (after the restart and the stage's
line: the season strip's "offers: …"; the activity log's "offered Iron Bar ×50 at 241"; `npm run market` shows
ours among the sell orders; a sale: a `sold` record and the bank's gold up by it) · What the first live sale has
to show (where a sold order's gold lands) · Files.
