# 082 — A raid fight drinks a potion a proc: the count, a whole window's stock, the kit bought where it is sold

**Dated: the next window's pull is Sat 12-05, 20:45 UTC, and the stock is hours of hunting after the restart — run
it now. Medium: one rule goes (071's decision 4 named it), four things follow.**

Read first: `tasks/071-raid-step.report.md` (D and decision 4), `tasks/073-raid-kit.report.md` (A),
`tasks/076-salmon-stock.report.md` (B: the pattern for E), `docs/arch/fight.md` (potions and food in a fight, the
effects' readings), `docs/arch/planner/party.md` (the kit, the raid's kit, the raid, the runner),
`docs/arch/planner/money.md` (rule 1 and its exception), `docs/arch/planner/needs.md` (the raid's kit),
`logs/journal/2026-12-03.jsonl` from 20:53Z to 21:56Z (the `party`, `block`, `end` and `raid` records).

## Why
- **The first window (Thu 12-03, 21:00 UTC), the journal's records.** The pull at 20:53, three Enchanted Potions,
  two fights (21:00:01 and 21:03:14, 193 s apart), both won at turn 100, 11,102 and 10,668 damage (the plan: 10,969),
  XP 1,041 / 1,002 a fighter (1,029) and 1,198 / 1,153 for Fourth (1,185). The fight's model holds.
- **The potions do not.** The step's why: "potions a fight: First 1.0 Greater Health Potion and 1.0 Health Boost
  Potion, Fifth 0.8 Health Splash Potion, Fourth 1.0 Health Splash Potion", 47 fights. Play, by the `party`
  records' `before` and `after`: First's Greater Health 57 → 36 → 12 (21 and 24 a fight), Fourth's Health Splash
  57 → 44 → 27 (13 and 17), Fifth's Health Splash 46 → 46 → 44 (0 and 2) and one Greater Health; a boost one a fight.
- 071's decision 4: "If the first window's `party` records show more than one unit a fight, `combat.ts usedOf`'s
  raid rule goes." They show it.
- **What it cost.** With 12 Greater Health left the gate's forecast was 56%: the brake at 21:06:30, `kill:pixie`
  blocked for each member until 12-04 21:06Z, the party home at 21:08. The pool was empty at 21:54:07: two fights
  of about 17. A block of that kind set on a Saturday evening takes Sunday's window with it.
- **The window is short.** 54 minutes on 12-03, 107 on 12-01 (the `raid` `status` records): 17 and 33 fights at
  193 s, not `RAID_STOCK` 60 nor the step's 47.
- **A stack is four fights.** A utility slot holds 100 (`docs/game-actions.md`, 484); at 22 a fight the tank's
  slot ends after four.
- 069's board reading (aropan's tank: 24 Greater Health in 27 fights) is, under a count a proc, a tank that is
  rarely under half its HP. Ours was under half on 21 to 24 turns of 100.
- **Alex, 12-04**: the raid is planned for the whole window; its potions and their ingredients may be bought on
  the exchange; a surplus may be sold there later (not this task).
- **The book** (`logs/market/`, 11-28 → 12-04 08:03 UTC): no sell order for `greater_health_potion`, `egg` or
  `glowstem_leaf` stood in the week; `algae` sold at 2 to 11 until 12-03 21:09; the bids that stand: egg 20 (1,535
  wanted, 8 orders), glowstem leaf 10, algae 13. So the hunt cannot wait for the book.
- **The bank** (`logs/world/2026-12-04.json`, 00:00 UTC): Greater Health 14, Health Splash 577, Health Boost 230,
  glowstem leaf 334, algae 876, no egg (the chicken's, 1 in 12), Enchanted Potions 9, salmon 43. Gold 20,004 at
  07:58 — at the floor. Nothing brews Greater Health now: the kit's need counts one a fight.

## Where this starts
The top of `origin/rework`: 081's commit (`5f40c55`, the running service's) or later — name it. The working tree
holds the planning chat's files (`docs/state.md`, `docs/decisions.md`, this file). `stage.json` is as 080 left
it. The live storage holds the three `kill:pixie` blocks until 12-04 21:06Z.
Every proof on the live World names its copy (the newest `log` line's time, the gold, Greater Health, eggs).

## A. The count: one a proc (first)
- `combat.ts usedOf`'s raid rule goes: in a raid's fight a restore or a splash potion costs one unit a proc, as in
  a boss's party fight and a fight alone. What reads it follows: `potSec`, the kit's units a fight, the step's
  share, the plan's choice (`raidBetter`), the why's "potions a fight".
- Then the model against play: Thursday's two fights replayed on the sets the three `block` records name and the
  takes of the `end` records — the model's units a fight for each member against 21 and 24, 13 and 17, 0 and 2.
  Where a member's count is off by more than a quarter, find why (the order of turns, the splash's target, the
  aura) and correct the reading in `effects.ts` or `combat.ts`; if it cannot be found, say so and let B and C use
  the measured units for that member.
- The kept plan (`raidPlans`) is rolled again once: its potions' price changed.

## B. The window's stock, and what rides
- `RAID_STOCK` 60 → 33 fights: the longer of the two windows read (107 minutes at 193 s). The kit's stock is 33 ×
  each potion's units a fight, wearer by wearer, less the bank's and the bags'.
- Its need is open whenever the stock is short of the whole (not only under half): the next window can be the
  next evening (Sat → Sun), and a window drinks half of it.
- A member's take for the window is not a stack: the slot's 100 worn, the rest of its share in the bag, and the
  slot is topped up from the bag on the tile between fights (`equip` with a quantity; 484 over 100). The entry's
  fights are capped by what rides — slot and bag, the bag's room said in the why where it binds — not by a stack.
  If the runner already does this, say where. If the game refuses to add to a worn stack (the fake answers as
  `docs/api/openapi.json` reads; only play can tell), the entry ends as C says, with no block.
- The window's fights in the step: to the window's end as now, but never more than what rides pays.

## C. Potions gone is not the brake's
- A raid's entry ends with no block when the potions that ride no longer pay a fight: the gate's forecast under
  the floor on what is worn and in the bag, where the same sets with the planned units pass. Its `end` reads as
  `ranDry` ("the kit: 12 Greater Health Potion left, a fight drinks 22"); no `block` record.
- After it, the window still open: the bank holds a further take and the way back in is paid (the Enchanted
  Potion) — the party goes in again; else each member returns to its own steps and the raid's why names the kit
  short of its window, as `kitWhy` does.
- The brake stays what 073 C made it: it blocks where play loses under its forecast with the planned potions in hand.

## D. The kit bought where it is sold (Alex, 12-04) — last
- Rule 1 lifts for the raid's kit alone: each potion of the kit and each leaf of its chain (today
  `greater_health_potion`, `egg`, `glowstem_leaf`, `algae`) is judged by the exchange under rules 2, 3 and 4 as
  any need's leaf — the potion itself against its whole chain's hours.
- It is taken at the first read that shows an order the rules admit, on the salmon's pattern (`stockBuy`, the
  five-minute tick, the nearest worker that is on and in no party, one at a time; a smaller order taken whole, the
  rest still wanted); the refusing rule's why in `marketState.stock`.
- The hunt, the gather and the brew do not wait for the book — this is not 049's "it waits for the merchant".
  What is bought closes the same shortfall; a step in flight is not dropped for it.
- Nothing else of rule 1 moves: no food, no other potion's ingredient. No buy order is placed and nothing is sold.
- If D endangers the date, commit A to C first and say where D stands.

## Rules
- `stage.json` is the planning chat's: not edited; a proof may use a scratch copy.
- No request to the game. The live World from a copy of `.ammo/storage.db` and its `-wal` made in `D:\Temp` (never
  opened in place; `ammo:v1:token` never printed, logged or copied further).
- A boss's party fight and a fight alone count as they do now; every recorded plan of theirs stays.

## The proof
1. Checks and scenarios, red before the change (show it):
   - A: a raid's fight with the tank under half on N turns names N units of its restore potion; a boss's party
     fight and a fight alone as before; Thursday's replay, a row a member: the model's units a fight, play's.
   - B: Greater Health ×14 and no egg — the need asks 33 × the tank's units less 14, the eggs' hunt with its
     hunter and hours, and stays open until whole; a take of 400: 100 worn, 300 in the bag, the slot topped up
     after the fights that empty it, the entry capped by the 400; a bag too small: the cap and its why.
   - C: Thursday's entry (57 Greater Health at the proc count): no `block`, the members' next steps; the bank
     holding another take and three Enchanted Potions: back in; two losses under a forecast of 95% with the
     potions in hand: the brake's block as before.
   - D: an egg order at a fair ask between two decisions — bought at the tick, the hunt's count falls by it; an ask
     over rule 3 — the wanted line; a Greater Health order against its chain; a food's ingredient — still refused.
2. The live plan lines from a zero-call scratch service on the live World (the copy named):
   - the raid's plan as the bank stands and with the window's stock laid in: p, the damage a won fight, each
     member's units a fight, the potions' seconds a fight, the fights the stock pays;
   - **the table of kits**, a row each: the plan kept on Thursday; the best plan at the proc price; the best with
     Enhanced Health and Air Res added to the stage's `potions` (073's decision 2); the best with the tank's set
     chosen for the fewest procs that still passes — p, the damage a fight, each member's units a fight, their
     chain's seconds a fight, the coins of a window of 17 and of 33 fights, the fleet's hours to refill each;
   - the needs' lines: who hunts how many chickens, who gathers the glowstem, the brew, the hours; and the hour
     the stock for Saturday's window stands if the restart is at the report's time;
   - a window assumed open on the whole stock: the step's line, its fights, what each member wears and carries.
3. The gate: `npm run typecheck`, `npm run check` whole, a UI build into a temp directory if the page changes; the
   reference follows: `docs/arch/fight.md`, `docs/arch/planner/party.md`, `docs/arch/planner/needs.md`,
   `docs/arch/planner/money.md`, `docs/arch/runner.md`, `docs/arch/checks-party.md`, `docs/arch/scenarios.md`,
   `docs/journal.md` if a record changes; `check-docs` green.
4. Commits, staged by path, pushed to `origin/rework`: `Rework notes` (the planning chat's files where they differ
   from `HEAD`), then `082: a potion a proc` (this task with it).

## Report
`tasks/082-raid-potions-a-proc.report.md`, **at most 50 lines**: Summary (A to D as built, or where one stopped;
Thursday's replay; the table of kits; the needs with their hours and the hour Saturday's stock stands; the checks
red and green; the gate's line; **restart needed: yes**) · Decisions for Alex · How Alex verifies (after the
restart: the eggs' hunt and the brew in the workers' whys, Greater Health climbing; Saturday 20:45 UTC: the pull,
"potions a fight" with the proc's units, the slot topped up in the raw log, no `block` when the potions end) ·
Files.
