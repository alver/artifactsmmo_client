# 105 — The ore: who mines it, a spawn asks a training's drop to the stage's number, a training's kills ahead

**After 104 (`9b20b64`, live since 12-13 08:02 UTC). Since 12-13 08:30 UTC stage 5's `train` also names
jewelrycrafting (`["mithril_ring"]`, Alex's yes to 104's decision 2). Part A reads and counts; B, C and D are narrow
rules of the engine, each built only as its own paragraph says. No refactor. Nothing heavy runs, and the restart is
not due, between 20:30 and 22:15 UTC on a day the raids' read lists a window (it now lists one every day).**

Read first: `docs/arch/planner/training.md` (the training parent, the picker, the train step),
`docs/arch/planner/order.md` ("A fighter at the cap": rules 4, 4b, 4c, 5; the workers' rules 12–13, `fallback`),
`docs/arch/planner/events.md` ("The demand": a training's drop), `docs/arch/planner/needs.md` (the leaves: the bank
shared from the best-scoring parent down), `docs/arch/planner/stage.md` (`train`, `gateOrder`),
`tasks/104-free-hours.report.md` and `docs/strategy/104/roads.md`.

## Why
- Three trainings are listed and every one is paid in Mithril Bars (8 a run of the platelegs, the axe and the
  ring; 10 ore a bar). The live copy of 12-13 08:02 UTC: 3 bars and 251 ore banked; "Mithril Ore: 3819 actions
  short for gearcrafting 48 → 49 (Mithril Platelegs ×34)"; 104's table: 4,065 ore for gearcrafting to 50, 17,375
  for the ring's road; weaponcrafting 46 → 50 beside them.
- One character mines it: Fourth (mining 50), 744 ore in 4.5 h of the night (≈165 an hour). Fifth (41) mines
  under rule 4c only between its kills; First is 39 (104: 8.4 h at the gold rocks to 40, no step); Second 26,
  Third 27.
- The night of 12-13 (`logs/digest/2026-12-13.md`, to 07:05 UTC): Second on `fallback:woodcutting` 6.0 h of 6.3
  metered (26,556 Maple Wood banked, no plank asked); Third on `fallback:fishing` 4.5 h and the kitchen 1.1 h.
- The Bandit Camp of 12-12 22:53 UTC left 118 Lizard Eyes: the platelegs' road takes 107, the ring's 439 more
  (104: 7 spawns, one every ~29 h). A spawn's demand asks a listed training's drop for the level in hand only
  (104's report, "What the fleet lost").
- The ring's road is 256 hours of the capped fighters (Bat Heart 856, Dark Essence 618). A training parent asks one
  level's bill; once its kills are covered the fighters go back to their task until the holder has crafted the
  level — and the holder waits for bars. Alex, 12-12: the task hours are filler.
- Lizard Eye, Dark Essence, Vampire Tooth and the bars are each on two or three of the listed recipes.

## Where this starts
The top of `origin/rework`: 104's commit (`9b20b64`) — name it. The working tree holds the planning chat's files
(this task, `stage.json`, `docs/state.md`): commit them first as `Rework notes`.

## The work
A. **The ore and who could mine it — read and count, first.** `docs/strategy/105/` holds the tool and its tables.
   1. The ore the three listed roads still take from the live copy (each craft to the stage's number on its picked
      recipe, recycling's return off, the bank's bars and ore off), and the days that is on Fourth alone, on Fourth
      with Fifth's rule 4c hours as the journal shows them since 08:02 UTC, and with every hour of both.
   2. Each other character's road to mining 40: the XP left, the node and the tool it would mine with, the hours
      (its measured seconds a gather where the journal has them), and what those hours bring today — Second's
      fallback (who asks the Maple Wood, and how much of the 26,556), Third's (the Salmon the kitchen cooks a day
      against the Salmon it catches a day), First's task (104: 1,478 gold and 4.17 coins an hour).
   3. The verdict, one line a character: the days mining 40 takes it, the ore an hour it adds after, and the day
      each of the three crafts reaches 50 with and without it (the forward model from the copy, B off and on).
   4. Two lines on the outlook of 12-13 07:27 UTC against 04:27 (the journal's `outlook` records): 103 points
      expected became 99, `the_planet_thanks_you` left the list and `secure_the_island` moved 12-19 → 12-21 — which
      step moved them.
B. **A worker's filler hours level the gather a listed training is short of.** Only if A.3 shows a craft at 50 at
   least a day sooner for it; else no code, and the report says so. The rule, under `today`'s candidates and above
   `fallback`, for a worker whose only open step is its fallback: where a listed training's gather leaf is short
   for more hours than the level takes (the holder's and rule 4c's steps counted) and the leaf's skill is not the
   worker's own lane, it levels that skill to the node's level at the best node no fare stands before —
   "worker: levels mining 26 → 40: Mithril Ore N actions short for gearcrafting 48 → 49, H h to 40 against
   S h short" — and from that level it takes the leaf itself as a `need`. Its dated work, its craft's train step,
   the kitchen and every rule above stay as they are: it is taken only where the fallback is taken today. Nothing
   is bought for it; no fare. A fighter's skill is not levelled by it (rule 4c stays as 104 left it) unless A.3
   puts First's 8.4 h first — then say it and build that case alone.
C. **A spawn asks a listed training's drop to the stage's number.** `events.ts trainRoads`: for a lane the stage's
   `train` names, the drop of this content for the runs from the holder's level to the stage's number on the listed
   recipe that takes it (less the bank's), as a gate's road is asked today — not the level in hand. Two listed
   lanes on one drop (the platelegs and the ring on the Lizard Eye) add up. The line says it ("… demand: N
   Lizard Eye for jewelrycrafting 41 → 50 (Mithril Ring ×R), gearcrafting 48 → 50 covered by the bank …"). A lane
   the list leaves out, and a gate: as on the start's commit.
D. **A listed training's kills ahead, before the task.** Say first, from the live copy and the forward model, how
   many of the capped fighters' hours of 14 days go to rule `task` while a listed training stands under its number
   with its level in hand's kills covered. Then a rule `train-ahead`, below 4c and above `task`: the kill leaves of
   the following levels of a listed training on its picked recipe, to the stage's number, the bank's units counted
   once across the levels — "fighter, at the cap: a training's kill ahead: Bat Heart: N actions short for
   jewelrycrafting 42 → 50 (Mithril Ring ×R) …". No gather, no coin, no purchase, no fare, no event's drop (C's);
   rules 1–4c first as today; the stage's `gateOrder` first among the trainings; a kill no capped fighter makes: none.
   With it, say what one drop on two listed recipes does today: does a holder's train step
   (`train.ts trainPlan`: "the runs the bank covers") take units a better-scoring parent's bill holds — the ring's
   step the platelegs' Lizard Eyes, the axe's the ring's Dark Essence? If it does, the step counts the bank less
   what the better-scoring listed trainings' level in hand takes; its check red first.

## Rules
- **No request to the game from the task** beyond its public documentation and what the logs already hold. The
  live World from a copy of `.ammo/storage.db` and its `-wal` made in `D:\Temp` (never opened in place;
  `ammo:v1:token` never printed, logged or copied further); deleted at the end.
- `stage.json`, `docs/state.md`, `docs/decisions.md` are the planning chat's: not edited; a proof uses a scratch
  stage. The stored config is not edited.
- The heavy runs keep out of 20:30–22:15 UTC.

## The proof
1. A: the tables in `docs/strategy/105/` (their tool beside them); the report's table of at most eight lines.
2. B, if built (`check-fallback` or the nearest check, new cases; red on the start's commit): on the live copy's
   World Second's decision — the levelling step and its why; with the ore's shortfall under the level's hours — its
   fallback, as on the start's commit; with a train step of its own covered — the train step; Third with raw to
   cook — the kitchen. A scenario `filler-levels`: a worker levels to the node's level, then mines the leaf.
3. C (`check-events` or the nearest check, new cases; red on the start's commit): the Bandit Camp up on the live copy's World — the
   demand's line with both lanes and the members; jewelrycrafting off the list — the start's line; a gate — the
   start's line.
4. D (`check-cap`, new cases; red on the start's commit): the level in hand's kills covered and the next level's
   short — the kill ahead and its why; a kill of rules 1–4c open — that kill; the lane at its number — the task.
   The shared drop: the case as the copy stands, red first if repaired.
5. **The rehearsal** (the forward model from the copy, 14 days, the stage as it stands): the start's commit against
   this one — the day each of the three crafts reaches 50, the capped fighters' hours by rule, the ore mined by
   character, Second's and Third's hours by rule, the Lizard Eyes a spawn brings, the points by day, the tasks coins
   and the gold from fights.
6. The live lines from a zero-call scratch service on the copy, the stage as it stands: every difference against
   the start's commit named, each one of B, C or D.
7. The gate: `npm run typecheck`, `npm run check` whole; the reference follows (`docs/arch/planner/order.md`,
   `events.md`, `training.md`, `docs/arch/checks-cap.md`, `docs/arch/scenarios.md`); `check-docs` green.
8. Commits, staged by path, pushed to `origin/rework`: `Rework notes`, then
   `105: the ore's miners, a spawn's demand to the stage's number, a training's kills ahead`.

## Report
`tasks/105-ore-eyes-ahead.report.md`, **at most 40 lines**: Summary (A's table and verdicts; A.4's two lines; B
built or not and why; C's line before and after; D's count, its rule, and the shared drop's answer; the rehearsal's
table; the live lines; the gate's line; **restart needed: yes — not inside a raid's window**) · Decisions for Alex
(only what is his: whose hours go to mining and what they stop bringing; what the fighters' task hours — gold and
coins — give up to D) · How Alex verifies (after the restart: the lines to look for on the page) · Files.
