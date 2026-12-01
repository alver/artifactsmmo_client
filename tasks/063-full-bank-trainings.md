# 063 — A full bank stops no step; trainings that can be made; the mark deletes; the cap on the page

Read first: `docs/arch/planner/bank.md` ("No slot, nothing to tidy, no purchase", "A 462 is an answer", "The
expansion"), `docs/arch/planner/core.md` ("The loop": the blocks, the brake, the ceiling), `docs/arch/runner.md` (a
craft item's loop, `deposit-all`), `docs/arch/planner/training.md`, `docs/arch/planner/needs.md` (the gating
craft), `docs/arch/planner/food.md` (the cook), `docs/arch/ui.md` (Priorities; the Bank tab),
`docs/game-actions.md` (`delete`), `tasks/062-bank-cleanup.report.md`.

## Why
062 frees 5 slots now and about 11 after the merchants' visits; its report counts up to 18 slots a set swap needs.
The bank will stand near full for days yet, and a near-full bank must cost a step nothing. On 12-01 it cost hours:
- 02:17:33 UTC (`logs/raw/2026-12-01/02.log`): right after Third's gear swap, "bank full — Craft 150× Apple Pie
  ends: the bag is full and the bank has no slot for Flying Boots, Greater Dreadful Amulet"; the same step five more
  times within two seconds, then Cooked Beef ×213 the same way. The cook's steps ended `noslot` until 07:21.
- 10:32:58 UTC (the journal): Fourth's `mat:gold_bar` ×163, the bars of its own training, ended `noslot` six times
  in two seconds after the bank refused gold_helm, gold_boots and royal_skeleton_ring; `flap`, blocked 30 minutes.
- 03:04–03:21 (`03.log`): Third's bag held 128 trout the bank had no stack of. "Gather 200× Trout ends: the bag is
  full…", then 145 `fallback:fishing` starts in nine minutes ("every fallback is blocked, this one ends first") and
  158 "bank full" lines in that hour — while Third, the cook, could have cooked them where it stood.

The crafts' trainings stand for reasons that are no reasons:
- weaponcrafting, 31 since 11-29: "ended empty: Train Weaponcrafting: Gold Sword ×1 — no demon on the map (event
  over?)" at 02:00 and 08:55, 6 h blocked each time, two strikes; a third blocks it for everyone until the next day.
- gearcrafting, the gate of the fighters' wall at 46: "ended empty: … Snakeskin Legs Armor ×24 — Snakeskin: none in
  the bank, and Third cannot get it itself — the fleet supplies it" at 05:54, blocked to 11:54; 38 snakeskin were
  banked at 06:45.
- Fourth's `gear:greater_dreadful_amulet` "ended empty" at 07:57 with no reason at all.

Alex, 12-01: **a code he has marked that can be neither recycled nor sold is deleted — only under his mark; the
planner deletes nothing by itself.** And the expansion's cap is his to set: it is on no page.

## Where this starts
The top of `origin/rework`: `062: the bank's clean-up` (`49bdb38`) — name it. The working tree may hold the planning
chat's files (`docs/state.md`, `docs/decisions.md`, `docs/parked.md`, `docs/season-plan.md`, `stage.json`,
`tasks/063-full-bank-trainings.md`): they are not yours, leave them as they are.

## Rules
- The journal and the raw log of 12-01 are read as evidence. The live World may be read from a copy of
  `.ammo/storage.db` and its `-wal` made in `D:\Temp` (never opened in place; `ammo:v1:token` never printed, logged
  or copied further). No request to the game; its public documentation may be read for `delete`.

## A. A refused piece in the bag stops no step
- A step ends for the bank only when its own work cannot go on: the bag has no room for its next unit and nothing
  in it can be banked. Two or three pieces the bank refused, in a bag of 170–200 places, end nothing: the craft, the
  gather or the fight runs with them aboard. First say, from the raw log, what "the bag is full" tested at 02:17:33
  and at 10:32:58.
- What a swap leaves in the bag is offered to the bank again at every deposit, as now.
- A step whose product the bank holds no stack of, with no slot free, is no candidate, as now (`newCodes`).

## B. A bagful the bank refuses is worked where it is
- When a bag is full of a code the bank has no slot for, and its holder may craft that code into a product the bank
  holds a stack of (the cook's fish, the miner's ore), that craft is its next step, from the bag, with no
  withdrawal. The product is banked and the bag is free again.
- No such craft: it waits (C).

## C. A `noslot` end is taken once
- The step that ended `noslot` is no candidate for that character until the bank's set of codes or its own bag has
  changed, ten minutes at most. One raw line and one record say so; no `flap`, no brake, no ceiling for it.
- On the night's case the 158 lines of 03:00 become a handful.

## D. Trainings that can be made
1. **The picker takes no recipe it cannot make now.** A material that is an event's drop is to be had only while
   its event is up or the bank covers the batch: else the recipe is no candidate (the Gold Sword's horn) and the
   picker goes to the next one. With none left there is no train step and no block. The report says what
   weaponcrafting 31 → 35 trains on today and in how many hours.
2. **A training that waits for the fleet's material is not blocked.** No train step is planned without a covered
   run. The supply stays the workers' — rule `gate` where a piece waits on the level — and the holder takes the
   training at its next decision once a run is covered. An "ended empty" of this kind (the material went between the
   decision and the craft) writes no block and no strike. A standing block of this kind is dropped at boot.
3. Fourth's amulet: find why it ended empty, give that end its reason; fix it if it is A's defect or a third one.

## E. The mark deletes
- A marked code (`config.letGo`) with no way out is deleted with the game's `delete` (`deleteItem`): a step of the
  tidy's rank — withdraw a bagful, delete, again until the bank holds none.
- Only a marked code. Never a worn copy, never what a running step holds. A marked code with a buyer still waits for
  its buyer; one somebody may recycle is still recycled.
- A `delete` journal record (who, code, quantity). The Bank tile reads "goes: deleted", and the 🗑 confirm of a code
  with no way out says it will be deleted for good.
- In the report: how many cooked chickens carnivore has counted of its 100 (the achievements read on file) —
  raw_chicken ×1,393 is the first code Alex will mark.

## F. The expansion's cap on the page
- Priorities gets "a bank expansion may cost at most" (`config.expansionCap`), one `setPlannerConfig`, as the
  market's purse has. The Season card's bank line says why the next one is not bought: over the cap, under the gold
  floor, or something left to tidy.

## Not in this task
What the tidy keeps (the solves, the worn pieces, the ingredients), the Items table's column, the party.

## G. The proof
1. Checks and scenarios, red on `origin/rework`'s top before the change (show it):
   - a full bank, three refused pieces in the bag, a craft whose product holds a stack: it runs to its units (A);
   - the cook with a bagful of trout the bank refuses: it cooks from the bag (B);
   - a `noslot` end: within ten minutes of the fake's time the step starts once (C);
   - weaponcrafting on `scripts/fixtures/world-2026-12-01-0940.json` with no demon up: the pick is not the Gold
     Sword; with the batch's horns banked it may be (D1);
   - gearcrafting with no snakeskin banked: no train step, a worker's next step brings the hides; an empty end of
     this kind leaves no block (D2);
   - a marked code with no buyer and no recipe: the delete step; a worn copy stays; a marked code with a buyer is
     not deleted (E);
   - the cap written by the page's call changes `expansionOk` (F).
2. The live plan lines from a zero-call scratch service on the live World: each worker's next step and its why; what
   weaponcrafting and gearcrafting train on; the Priorities field and a marked tile with no way out.
3. The gate: `npm run typecheck`, `npm run check` whole, a UI build into a temp directory; the reference follows:
   `docs/arch/planner/bank.md`, `docs/arch/planner/core.md`, `docs/arch/runner.md`, `docs/arch/planner/training.md`,
   `docs/arch/planner/food.md`, `docs/arch/ui.md`, `docs/game-actions.md`, `docs/journal.md`, `docs/arch/checks.md`,
   `docs/arch/scenarios.md`; `check-docs` green.
4. One commit, staged by path, pushed: `063: a full bank stops no step, trainings that can be made, the mark deletes`.

## Report
`tasks/063-full-bank-trainings.report.md`, **at most 60 lines**: Summary (A's finding on "the bag is full", B–F as
built, what weaponcrafting trains on, carnivore's count, what was deleted from the code; the gate's line; **restart
needed: yes**) · Decisions for Alex · How Alex verifies (after the restart: the lines a full bank writes now, the
trainings' steps to expect, where the cap is and what the Season card says, what a marked tile with no way out
reads) · Files.
