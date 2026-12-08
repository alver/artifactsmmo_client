# 096 — A day's gold: one ceiling on what the fleet spends; the fallback pays no fare

**After 094; it does not wait for 095 (it starts at the top of `origin/rework`, whichever that is). Small. Alex is
away 12-10 → 12-14 with the computer on and nobody watching: the fleet goes on levelling, slower if it must, and no
misjudged rule may spend more than a number he sets. A: `config.goldDay`, one ceiling on the gold the fleet's
decisions spend in a UTC day (built). B: a fallback gather pays no fare (built). C: what still pays a fare with the
four master_ off the list (read-only). Dated: the raid's windows (12-08, 12-10, 21:00 UTC; the pull 20:45) keep
their party, take, way in and kit — the raid stands outside the ceiling.**

Read first: `docs/arch/planner/money.md` (whole: the purse, the reserves by name, "Conditions as the game gives
them", "A tolled step", "What is spent"), `docs/arch/planner/core.md` (the switches' table; Priorities),
`docs/arch/planner/bids.md` (a bid's lock and the day it counts), `docs/arch/planner/bank.md` ("The expansion"),
`docs/arch/planner/order.md` (a worker's rule 14, the fallback), `docs/arch/planner/party.md` (the raid's way in,
the kit; the runes), `docs/arch/outlook.md`, `docs/arch/ui.md` (Priorities), `docs/arch/sync.md` (the status, the
digest), `tasks/094-island-worker-door-solve.report.md` (the fares' table, Decision 2), `logs/journal/2026-12-08.jsonl`
(the `spend` and `market` records), `logs/digest/2026-12-08.md` (Gold).

## Why
- **One night, two leaks** (12-08): the exchange's purse went whole in 80 minutes (49,907 gold: skins and horns for
  a training nobody had agreed), and the island's bags cost 17,000 gold of fares by 08:15. The bank fell from
  77,700 to 27,100 while the fights brought some 14,600 in 8 hours (about 44,000 a day).
- **Report 094's road spends about 192,000 gold of fares in 7 days** (Second 31 trips, Fourth 23, Third 42) on the
  Master Miner, Lumberjack and Alchemist — 2 points each.
- **Each channel has its own limit or none**: the exchange `market.day` and `market.piece`; an expansion
  `expansionCap`; the raid's fares `raidGold`; a merchant's purchase, a rune and a stage's `buy` the floor and the
  reserves by name; **a fare nothing but the floor**. No number bounds the day as a whole.
- **Alex, 12-08**: away four days from 12-10; "something surer — the fleet levels on quietly, slower if need be,
  and spends no gold into nowhere"; a day's ceiling of 20,000 is fine; the raid aside. The four master_ are off
  stage 5's list until the island's bank is open; the exchange's purse goes to 20,000 a day (his, Priorities).

## Where this starts
The top of `origin/rework` (094's commit, or 095's if it is in) — name it. The working tree holds the planning
chat's files.

## Found first (in the report, with the lines)
- Every place gold leaves by a decision of the planner: the `spend` kinds the journal knows, and any gold spent
  with no `spend` record (name it and give it one).
- With the four master_ off the list (the working tree's `stage.json`): each worker's step from a zero-call
  service on a copy of the storage, and the 7-day road's fares by rule and by character — what still pays a fare
  and what asks it (C).

## A. A day's gold
- `config.goldDay` (Priorities, "A day's gold"; a whole number from 0; **0, the default: no ceiling**, every line
  as on the start's commit). The most gold the fleet spends by its own decisions in one UTC day, all channels
  together: a fare, an exchange purchase and a bid's lock (counted the day it is locked, given back by a same-day
  cancel, as the purse counts it), a merchant's purchase, a rune, a stage's `buy`, a bank expansion.
- The day's sum is the journal's `spend` records of gold since 00:00 UTC, kept so a restart does not lose it.
- What is left is the ceiling less the day's sum. A candidate that spends gold is one only where its whole gold
  fits in what is left — a tolled round trip with both fares, a purchase with its price, an order with its lock;
  the planner's gold budget (`available("gold")`) is never more than what is left. A step in flight ends as it
  is; a character behind a paid transition always has its way back (its fare was counted when the trip was taken).
- **The raid stands outside**: its way in, its kit's purchases and `raidGold` go by the rules that stand and are
  not refused by the ceiling; they are counted in the day's sum and shown apart.
- Reached, the fleet does what costs no gold, by the order that stands. It is never silent: the refused
  candidate's line and the waiting list say "the day's gold: 19,400 of 20,000 spent"; one `journal` record a day
  when it is first reached (the time, the first candidate refused).
- The forward model spends by the same ceiling, a UTC day at a time.
- Shown: the status (`gold.day`: the ceiling, the sum, what is left, the sum by kind, the raid's apart), the
  digest's Gold section ("the day's gold: N of M — fares a, the exchange b, merchants c; the raid d"), the Roadmap
  beside the market's card.

## B. The fallback pays no fare
- A worker's fallback gather (rule 14) is no candidate where reaching its node or banking its bag costs a fare: a
  paid way is taken for an objective, a need, a training or a stock — something that asks for it — never for
  filler. A character already behind a paid transition gathers there as its fallback only while that costs no
  fare beyond the way back it already holds.
- The fighters' fillers the same, where a rule of theirs can reach a paid place.

## C. What still pays a fare (read-only)
The table of Found first, and after B: the 7-day road's fares by rule on this task's commit with the working
tree's `stage.json` and `goldDay` 20,000 — each fare that is left, named with what asks it.

## Rules
- **No request to the game from the task.** The live World from a copy of `.ammo/storage.db` and its `-wal` made in
  `D:\Temp` (never opened in place; `ammo:v1:token` never printed, logged or copied further); deleted at the end.
- `stage.json` is the planning chat's: not edited. `goldDay` is Alex's to set in Priorities after the restart: the
  task leaves the stored config alone.
- The raid is not changed: its party, sets, kit, take, way in and pull read the same on the start's commit and on
  this task's, with `goldDay` 0 and with it reached.
- The floor (`GOLD_FLOOR` 5,000), the reserves by name, `market`, `expansionCap`, `worthFloor` and `raidGold` stay
  as they are: the ceiling is one more bound, the tightest wins.
- Nothing heavy runs between 20:30 and 22:15 UTC on a raid's day (12-08, 12-10).

## The proof
1. Checks, red before the change (show it):
   - `goldDay` 20,000, the day's sum 19,000: a 2,000 round trip is no candidate and says why, a 500 purchase is
     one; the sum 20,000: no gold step at all, the free work as it stands; `goldDay` 0: every step and line as on
     the start's commit.
   - A bid's lock counts the day it is locked and comes back on a same-day cancel; an expansion and a rune count.
   - The raid's way in and kit with the ceiling reached: as with `goldDay` 0.
   - The day's sum after a restart in the middle of the day; the sum at 00:00 UTC.
   - B: a fallback gather behind a fare is no candidate, the same node for an objective is; a worker on the island
     with its way back held.
2. A scenario on the fake: a day's spends reach the ceiling, the next gold step is refused and said, free work
   goes on, the first gold step after 00:00 UTC is taken.
3. The live plan lines from a zero-call scratch service on the copy with `goldDay` 20,000 and the day's journal as
   it is: each character's step and why; the status's `gold.day`; the digest's line.
4. The forward model, 7 days from the copy, `goldDay` 0 against 20,000 (the working tree's `stage.json`, the
   exchange's purse 20,000): the points by day, the bank's gold at each day's end, the gold spent by kind, the day
   the cloak is made and the first alchemist kill, each worker's hours by rule — what the quiet days cost.
5. The gate: `npm run typecheck`, `npm run check` whole; the reference follows: `docs/arch/planner/money.md`,
   `docs/arch/planner/core.md`, `docs/arch/planner/order.md`, `docs/arch/planner/bids.md`,
   `docs/arch/planner/bank.md`, `docs/arch/planner/party.md`, `docs/arch/outlook.md`, `docs/arch/sync.md`,
   `docs/arch/ui.md`, `docs/arch/checks.md`, `docs/arch/scenarios.md`; `check-docs` green.
6. Commits, staged by path, pushed to `origin/rework`: `Rework notes` (the chat's files), then `096: a day's gold;
   the fallback pays no fare` (this task with it).

## Report
`tasks/096-a-days-gold.report.md`, **at most 50 lines**: Summary (where gold leaves and what had no record; A as
built, the raid apart; B; C's table — what still pays a fare; the live lines; the two 7-day roads side by side;
the checks red and green; the gate's line; **restart needed: yes — not inside a raid's window (20:30–22:15 UTC on
12-08 and 12-10)**) · Decisions for Alex (only what is spent or what the game is played for) · How Alex verifies
(after the restart: Priorities, "A day's gold" set to 20,000 and the exchange's purse to 20,000; the Roadmap's line
"the day's gold: N of 20,000"; the next morning's digest, Gold: the day's sum at or under 20,000 with the raid
apart; no `fare` record for a fallback) · Files.
