# 076 — The salmon is bought to a stock, at the first read that shows it

**Dated: the first window's pull is Thu 12-03, 20:45 UTC. Small.**

Read first: `tasks/072-raid-way-in.report.md` (B), `docs/arch/planner/needs.md` (the raid's way in),
`docs/arch/planner/money.md` (rule 1's exception, the exchange's rules), `docs/arch/planner/party.md` (the party's
runes: `partyRuneCheck` on the five-minute tick is the pattern), `logs/market/2026-12-01.jsonl` and
`2026-12-02.jsonl` (the salmon's sell orders).

## Why
- The Enchanted Potion needs a salmon (fishing 40; Third is 32, days away). 072 buys it on the exchange: the 7 the
  open need asks, at a worker's decision.
- The exchange's reads: on 12-01 and the morning of 12-02 a sell order at 2 gold stood most of the time, 5 to 350
  units, each gone within tens of minutes; **none has stood since about 13:00 UTC on 12-02**. Third banked 7
  enchanted mushrooms at 15:34 and no potion is brewed yet.
- So two things: an order can come and go between two decisions (a worker's step runs up to 1.5 h), and seven at a
  time means the same wait before every refill. Alex, 12-02: buy with a stock; the cost is nothing (50 at 2 gold).

## Where this starts
The top of `origin/rework`: 075's commit or later — name it. The working tree may hold the planning chat's files
(`docs/state.md`, `docs/decisions.md`, this file). 074 (read-only) may be running in a session of its own.

## A. A stock
- While a raid is listed whose way in is the Enchanted Potion and nobody of ours fishes 40: the bank's salmon is
  kept at `SALMON_STOCK` 50. Under half of it, a purchase is wanted for the difference — whether or not the
  potion's need is open — under the exchange's rules as 072 built them (the ask at most 1.25 × the median, at
  least 3 trades, the day's purse); a smaller order is taken whole and the rest stays wanted.
- The stock stays out of the cook's hands (072's rule) and off the merchants' sale.
- Once the fishing holder is 40 nothing is bought: the salmon is fished for the need, as 072 says.

## B. At the first read that shows it
- When a ten-minute read of the exchange shows a sell order the rules admit while the purchase is wanted, the
  purchase is an interrupt on the next five-minute tick, as the party's rune is: the nearest worker that is on (not
  a member on a party's or the raid's step) goes to the exchange, buys, banks. One at a time; a `spend` `market`
  record as now.
- With no order, or one the rules refuse: the `wanted` line says which ("Salmon ×50 wanted: no sell order
  stands", "… the ask 5 is over 1.25 × the median 2").
- If the interrupt cannot be had on the rune's pattern without a new interrupt class in the runner, say so and
  leave B: A alone goes in.

## Rules
- `stage.json` is the planning chat's: not edited. No request to the game. The live World from a copy of
  `.ammo/storage.db` and its `-wal` made in `D:\Temp` (never opened in place; `ammo:v1:token` never printed, logged
  or copied further).
- Nothing else is bought for a potion: the exception stays the salmon of this recipe.

## The proof
1. Checks, red before the change (show it): with the raid listed, 0 salmon and an order of 100 at 2 — 50 bought;
   an order of 30 — 30 bought, 20 still wanted; 30 held — nothing; 20 held — 30 wanted; the fishing holder at 40,
   or no raid listed — nothing; an ask over the rule or fewer than 3 trades — the `wanted` line; the read showing
   an order between two decisions — the interrupt on the next tick, the nearest worker, the step resumed after it.
2. The live plan lines from a zero-call scratch service on the live World (the copy named: the newest `log` line's
   time, the bank's salmon, mushrooms and Enchanted Potions): the `wanted` line today; with an order of 100 at 2
   laid into the read: the interrupt, then the brew's step.
3. The gate: `npm run typecheck`, `npm run check` whole; the reference follows (`docs/arch/planner/needs.md`,
   `docs/arch/planner/money.md`, `docs/arch/checks.md` or `checks-party.md`, `docs/journal.md` if a record
   changes); `check-docs` green.
4. Commits, staged by path, pushed to `origin/rework`: `Rework notes` (the planning chat's files where they differ
   from `HEAD`), then `076: the salmon's stock` (this task with it).

## Report
`tasks/076-salmon-stock.report.md`, **at most 30 lines**: Summary (A and B as built, or where B stopped; the checks
red and green; the gate's line; **restart needed: yes**) · Decisions for Alex · How Alex verifies (after the
restart: the `wanted` line on the page; when an order stands, the interrupt's `spend` `market`, then Third's brew
and 14 Enchanted Potions in the bank) · Files.
