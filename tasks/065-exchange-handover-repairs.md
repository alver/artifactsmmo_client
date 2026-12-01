# 065 — Bought on the exchange where gold is faster; a worker's worn piece goes to the fighter; small repairs

Read first: `docs/arch/planner/money.md` ("The market: a need may be bought", "Bought where gold is faster"),
`docs/arch/planner/needs.md` (gear by need, the walls), `docs/arch/planner/order.md` ("The guards": a fighter's
weapon stays a fighter's), `docs/arch/planner/stage.md` ("The Stage card"), `docs/arch/planner/core.md` ("The
switches"), `docs/journal.md`, `docs/digest.md`, `tasks/053-wall-ahead.report.md` (decision 2),
`tasks/054-shield-first.report.md` (C), `tasks/058-digest.report.md` ("What the digest could not say"),
`tasks/063-full-bank-trainings.report.md` ("Decisions for Alex").

## Where this starts
The top of `origin/rework`: `0a2d060`, "The item card shows every line" (Alex's, on 063's `5f5a757`) — name it. The
working tree may hold the planning chat's files (`docs/state.md`, `docs/decisions.md`, `docs/parked.md`,
`docs/season-plan.md`, `stage.json`, `tasks/064-crafts-roads.md`, this file). Task 064 runs beside this one in a
second session, read-only: its report, `docs/strategy/064/` and its row in `docs/tasks.md` are not yours.

## A. The exchange buys where gold is faster
**What is.** Rule 2 of the market prices a purchase's gold at `config.goldPerHour`, 300 an hour, and asks that it be
at most half the own chain's hours (`MARKET_PAYS` 0.5). Second's step of 12-01 11:53 UTC, 414 flying snakes at 0 XP
for gearcrafting's hides, says: "market: Snake Hide ×100 at 5: 500 gold is 1.7 h with the trip against 1.5 h to make
— more than half". The same day's journal: 30.9k gold in over 12 hours (fights 20.5k, the merchants 10.4k), 119k
banked. The merchants' rule (049) already counts gold at the fleet's income; Alex's rule of 11-29 is one rule: a
material that can be bought is bought when its gold is earned in the same time or faster than it would be got.

**The change.** Rule 2 only:
- a purchase's hours are its gold at the fleet's measured income (`World.merchants`' income, `state/income.ts`) plus
  the trip; a World without it, or an income of 0, keeps `config.goldPerHour`;
- it pays when those hours are no more than the own chain's hours for the same units (`MARKET_PAYS` 1);
- the why says both sides as now ("… N gold is 0.2 h with the trip against 1.5 h to make").

Rules 1, 3 and 4 stand as they are: never a potion, a food or their ingredient; the ask at most 1.25 × the
reference; Alex's purse (the day's gold, a purchase's gold, the floor, a due expansion). A bought piece's G and a
fare keep `goldPerHour`. Nothing is sold, no buy order is placed.

## B. A worker's worn piece is the fighter's that asks it
**What is** (`logs/status.json`, 12-01 12:05 UTC). `gold_boots`: worn by Second and Fifth, asked by First, "waits: 8
Gold bar" — a third pair is to be made (a magical cure, 3 lizard eyes). `stormforged_armor`: worn by Fourth, asked
by First and Fifth, "nothing: it can be made now" — two are to be made (2 jasper crystals and 5 lizard skins each).
Both are First's wall at 46. 053's decision 2 and 054's C: a worker's piece handed to a fighter is not modelled.

**The change.**
- A piece on the current stage's `pieces` that a fighter's road asks and a worker wears is that fighter's copy. The
  need counts it as held: nothing is made or bought for that copy (two askers and one worn copy: one is still made).
- The worker's own sets leave it out, as `stock.ts setPoolOut` keeps a fighter's XP-pick weapon out of a worker's
  pool: the worker's next reset banks it, the fighter's next reset wears it.
- Worker to fighter only. Never a tool, a bag, an artifact or a rune; never a copy a fighter wears. One copy and
  two askers: the fighter with the fewer levels left to the wall that asks it, a tie to the name.
- A worker's running step ends as it is, nothing interrupts it. A worker's fight admitted only with that piece is
  no candidate while the fighter asks it.
- The Stage card's row says it: "worn: Fourth — goes to First at Fourth's next reset".
- If this takes more than the need's count and the pool's rule — a new step, an interrupt, a transfer item — say so
  and stop on B; the other parts go on.

## C. What the digest could not say (058)
- The status (`logs/status.json`): each character's gold; a step's rule (`reason.rule`) beside its `why`.
- The journal: the `step` record carries the rule; a `hold` record for an outage's hold (who, from, to, the
  status), so the digest reads no raw log for it.
- The Stage card and the status's `stage`: the tools and bags the road asks, beside the pieces (`stageTick`).
- `scripts/digest.mts`: the rule and the holds from those records (a day without them read as now); "⚑ no XP" only
  on a fighter's fights — a worker's hunt for a drop is 0 XP by design; a skill's XP of the day names the offerings'
  part apart where the journal holds it; the flap table's "the ceiling (undefined held)" gives its count or drops
  the bracket; "Asked longest" lists the tools and bags.

## D. Left by 057, 062 and 063
- `src/ui/TableTabs.tsx`: the Items tab's footer that still says "by hand" — what the page does now, or the line
  goes. `stage.ts`'s head: `gathering` no longer narrows "nothing".
- The Items table gets the 🗑 mark as a column: the Bank tab's mark, the same call (`config.letGo`).
- The Blocked card does not show a `noslot` block that has lifted.
- `delete`'s cooldown, guessed at 3 s: Alex's marks have deleted six codes since 12-01 11:49 UTC — take it from
  those calls in `logs/raw/2026-12-01/`.

## E. The defaults are the live values (059)
`DEFAULTS` in `config.ts`: `on` all five, `market` `{ day: 50000, piece: 20000 }`, `expansionCap` `112000` — what
the storage holds now, so a lost storage changes nothing in play. A check or fixture that leaned on an old default
passes its own patch. If `on` re-points more than a handful of checks, leave `on` as it is and say so.

## Not in this task
The XP pick's fed price (051 A.3, 052 D, 055 C), the wisdom pieces on the XP pick (044's C), the capped three-weapon
solve (053's decision 4), 063's half-bag threshold: each is its own task or stays as it is.

## Rules
- The live World from a copy of `.ammo/storage.db` and its `-wal` made in `D:\Temp` (never opened in place;
  `ammo:v1:token` never printed, logged or copied further); the journal and the raw log of 12-01 are read as
  evidence. No request to the game.
- C to E are a few lines each. One that asks for more: say so and stop on that part; the others go on.

## The proof
1. Checks, red on `0a2d060` before the change (show it), on a fixture of the live World of 12-01:
   - A: a worker's gearcrafting hides with Snake Hide on sale at 5 — the buy step, its why with both sides; an ask
     above 1.25 × the reference is still refused; a purchase over the day's purse is still "wanted"; a food's raw is
     still never bought; a World with no `merchants` decides as before.
   - B: no Gold Boots made for First while Second wears a pair; one Stormforged Armor made, not two; Fourth's next
     set is solved without the armor and banks it; First's next reset wears both; a copy Fifth wears is not taken.
2. **A's shopping list** (`scripts/market-list.mts` on the live World), before and after: every purchase that
   passes now — code, units, gold, for which need — and their sum against the day's purse. In the report, whole:
   the planning chat reads it before the restart.
3. The live plan lines from a zero-call scratch service on the live World: each worker's next step and its why;
   the Stage card's rows of `gold_boots` and `stormforged_armor`; the Items table's column; the status's new keys.
4. C: `check-digest` holds a day with the new records and a day without; `npm run digest -- --day 2026-12-01 --out
   <temp>` beside the file on disk — the Fights table's marks and the flap table.
5. The gate: `npm run typecheck`, `npm run check` whole, a UI build into a temp directory; the reference follows:
   `docs/arch/planner/money.md`, `docs/arch/planner/needs.md`, `docs/arch/planner/order.md`,
   `docs/arch/planner/stage.md`, `docs/arch/planner/core.md` (the switches' table), `docs/arch/planner/bank.md`,
   `docs/arch/ui.md`, `docs/arch/service.md`, `docs/journal.md`, `docs/digest.md`, `docs/arch/checks.md`;
   `check-docs` green.
6. Commits, staged by path, pushed to `origin/rework`: `Rework notes` (the planning chat's `docs/state.md`,
   `docs/decisions.md`, `docs/parked.md`, `docs/season-plan.md`, `stage.json` where they differ from `HEAD`), then
   `065: bought on the exchange where gold is faster, a worker's piece to the fighter, small repairs` (this task
   with it). If `docs/tasks.md` holds 064's uncommitted row, stage only your own.

## Report
`tasks/065-exchange-handover-repairs.report.md`, **at most 60 lines**: Summary (A to E, two or three lines each;
A's shopping list as a table; what was red and is green; the gate's line; **restart needed: yes**) · Decisions for
Alex · How Alex verifies (after the restart: the market line to expect, the two Stage card rows, where the Items
column is, what the status and the digest say now) · Files.
