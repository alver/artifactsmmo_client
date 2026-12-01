# 066 — The crafts in the background: an event's drops for a training; the Royal Skeleton recipes train

Read first: `tasks/064-crafts-roads.report.md` (C, E, F), `docs/strategy/064/B-roads.md` and `C-events.md`,
`docs/arch/planner/events.md` ("The demand", "The members of a live spawn"), `docs/arch/planner/training.md` ("One
picker", "The train step"), `docs/arch/planner/order.md` (the worker's `train`), `src/plan/xp.ts` (`autoRecyclable`,
`unitActions`).

## Why
064 and the board (Alex, 12-01): the crafts are not what carries a fighter to 50 — of the board's 26 fighters at
46–49, 18 fight in a level-30 weapon, and hunter2's Viconia and Aerie stand at 50 in the Obsidian Battleaxe. So no
crafts' package is built. Two small defects keep the crafts from rising by themselves, in the background:
- **No stock is taken at an event for a training** (064's E): `events.ts materialNeeds` builds on the objectives'
  and the pieces' parents, never on a training's. The probe (stage 3 with weaponcrafting 35, a Portal up) picks the
  Gold Sword and the demand is 0: "nobody needs it". The Portal came 9 times in ten days, the Bandit Camp 17; a
  workers' visit brings about 27 horns, or 37 skins and 37 eyes — about 12k weaponcrafting XP in Gold Swords, whose
  other materials the bank holds for 46 runs.
- **`autoRecyclable` misreads a crafted ingredient**: it sums the inner piece's actions (a skeleton piece, a
  Dreadful Amulet: 166 and more) and calls it rare, so the Royal Skeleton set and the Greater Dreadful Amulet are no
  trainings. They are the board's main road for gear and jewelry: no coin, no event (064's A: 340k XP on 18
  characters).

## Where this starts
The top of `origin/rework`: 065's commit — name it; if 065 has not landed, stop. The working tree may hold the
planning chat's files (`docs/state.md`, `docs/decisions.md`, `docs/parked.md`, `docs/season-plan.md`, `stage.json`,
this file).

## A. A training's event drop is the event's demand
- A trained lane whose holder stands under the stage's number: with the spawn up its picker may take a recipe with
  that event's drop (as now). What that recipe is short of, of an event-only material this content drops, for the
  runs its level still takes, is an item of the event's demand beside the objectives' and the pieces' — its line
  names it ("for weaponcrafting 31 → 32 (Gold Sword ×N)"). It fits as a listed piece's does: the stage's call.
- **Its members are the workers.** A fighter is no member for a training's demand alone; where the spawn also serves
  an objective or a listed piece, the fighters go as now.
- After the visit the bank covers a batch and the holder's train step is rule `train`, as now: no new step, no new
  rule of the order.
- A lane at its number asks nothing. `stage.json` stays the switch: the planning chat raises weaponcrafting when this
  has landed; this task does not edit it.

## B. A crafted ingredient is rare only by what it is made of
- In `autoRecyclable`'s verdict, an ingredient that is itself crafted is rare when one of its own ingredients is
  rare, not by the sum of its actions. A gem (its stone), a crystal and a cure (no field source) stay rare.
- Only that verdict changes: `unitActions` as the offerings and the other callers read it stays as it is.
- The report lists every recipe of the three gear crafts whose verdict changes. Expected: the Royal Skeleton Pants,
  Armor and Helmet and the Greater Dreadful Amulet become trainings, and nothing with a gem, a crystal or a cure
  does. Another kind of change: say so before going on.

## Rules
- The live World from a copy of `.ammo/storage.db` and its `-wal` made in `D:\Temp` (never opened in place;
  `ammo:v1:token` never printed, logged or copied further). No request to the game.
- Each part is a few lines. If A needs a new step, an interrupt class or a rule of the order, say so and stop on A.

## The proof
1. Checks, red on the start's commit before the change (show it), on a fixture of the live World:
   - A: stage 3 with weaponcrafting 35 and the Portal up — the demand's line names the training, the members are
     the admitted workers and no fighter; with weaponcrafting at its number, "nobody needs it"; the Bandit Camp up —
     its line, whichever lanes' pickers take its drops; with the visit's horns banked, Second's next step is the
     Gold Sword batch by rule `train`.
   - B: `autoRecyclable` of the Royal Skeleton Pants is true, of a gem's ring false; gearcrafting at 35 and
     jewelrycrafting at 35 on the fixture: the picker's candidates and its pick, before and after.
2. The live plan lines from a zero-call scratch service on the live World, with weaponcrafting 35 in a scratch copy
   of `stage.json` and a Portal assumed up: the event's line, each member's trip, the step after it.
3. The gate: `npm run typecheck`, `npm run check` whole; the reference follows: `docs/arch/planner/events.md`,
   `docs/arch/planner/training.md`, `docs/arch/planner/prices.md`, `docs/arch/checks.md`; `check-docs` green.
4. Commits, staged by path, pushed to `origin/rework`: `Rework notes` (the planning chat's files where they differ
   from `HEAD`), then `066: an event's drops for a training, the Royal Skeleton recipes train` (this task with it).

## Report
`tasks/066-crafts-background.report.md`, **at most 40 lines**: Summary (A and B as built, B's list of changed
verdicts, what gearcrafting and jewelrycrafting pick now, the checks red and green, the gate's line; **restart
needed: yes**) · Decisions for Alex · How Alex verifies (after the restart and the stage's number raised: the
event's line at the next Portal, who goes, Second's batch after it) · Files.
