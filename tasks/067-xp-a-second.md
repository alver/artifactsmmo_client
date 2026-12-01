# 067 — The XP pick's set by XP a second; a training priced at its set's wisdom

Read first: `docs/arch/fight.md` ("The price of a kill", "The fight solve", "The solve cache"), `docs/arch/gear.md`
("A set for a job", "One verdict"), `docs/arch/planner/order.md` (a fighter's `xp-pick`),
`docs/arch/planner/prices.md`, `docs/arch/planner/training.md` ("One picker"), `tasks/044-wears.report.md` (C, left),
`tasks/064-crafts-roads.report.md` (its Summary, on wisdom), `src/plan/xp.ts` (`fightXp`, `craftXp`, `wisdomOf`).

## Why
Levels first: the fighters' XP an hour is the stage's clock. The solve ranks admitted sets by expected seconds a
win and the XP pick's rate is read afterwards, so no piece is ever worn for its wisdom — though the game pays 0.1%
more XP a point. 044 left it (its C).
- What is (the storage of 12-01 12:08 UTC): First fights at wisdom 145 (Gold Helm 20, the guide 25, the map 100),
  Fifth at 125. The bank holds Wolf Ears ×38 (+50), Wisdom Amulets ×15 (+60) and one pair of Old Boots (+70; Third
  and Fourth wear the other two). The workers' gather and craft sets already wear 305–355.
- The board: four of uaprsf's five at 50 fight in Old Boots; hunter2/Jaheira (50) and hunter2/Pablo (48) in Wolf
  Ears, Elemental/Ron (46) in both; the fastest quarter at 28–32 wore all three (the plan's § 4, stage 1).
- 064: the engine prices a training's runs at wisdom 0 while the craft set wears 334–415 — Third's Stormforged Armor
  paid 958 XP a run against the 677 priced — so every training looks a quarter to 40% dearer than it is.

## Where this starts
The top of `origin/rework`: 066's commit — name it; if 066 has not landed, stop. The working tree may hold the
planning chat's files (`docs/state.md`, `docs/decisions.md`, `docs/parked.md`, `docs/season-plan.md`, `stage.json`,
this file).

## A. First the number
On the live World, for First and for Fifth, at its XP pick's monster and at the two next best: the set and the XP a
second as now; and the most XP a second any admitted set of its pool gives, each fight judged as now (the floor, the
same expected seconds a win, fed as the step would be), the wisdom counted, the pool's wisdom pieces always
candidates. One table: monster · the set now → the set then · p · seconds a win · wisdom · XP a second · the gain.
**If neither fighter gains 3% at its best monster: stop, write the report with the table, change nothing else.**

## B. The XP pick's solve ranks by XP a second
- Only the combat level's candidate (a fighter's rule `xp-pick`, `pickMonster`): among admitted sets, the most XP an
  expected second — the win's XP at the set's wisdom over its expected seconds a win. Feasible first, then admitted,
  as now; below the floor as now.
- Its candidates: the caps' and, a slot, the pool's best wisdom pieces — the heuristic must not drop a level-15
  helmet before the objective sees it.
- The solve's key carries the objective. `pickMonster` compares monsters by that rate; the step wears that set
  (`wear`), `Step.fight` is its verdict, and the why names the wisdom ("… at 0.81 XP/s (wisdom 305) …").
- Every other solve keeps seconds: a need's kill, a worker's hunt, an event's trip, a wall's set, the executor's own.
- Nothing is handed over for wisdom: a worker's wisdom piece stays its own (its lanes' XP gains the same share); a
  fighter takes what the bank holds.
- The tidy keeps a piece the XP pick's solve wears.

## C. A training is priced at its set's wisdom
`train.ts`'s runs a level and its rate — and the far road's, where it reads `craftXp` — take the wisdom of the
holder's craft set on the pool (`jobGear`'s craft set), as play pays. Where the picker's order changes, say so.

## Rules
- The live World from a copy of `.ammo/storage.db` and its `-wal` made in `D:\Temp` (never opened in place;
  `ammo:v1:token` never printed, logged or copied further). No request to the game.
- B changes the solve for one caller. If it cannot be done without changing what the other solves return, say so and
  stop on B; C goes on.

## The proof
1. A's table, first in the report.
2. Checks, red on the start's commit before the change (show it), on a fixture of the live World: a fighter's XP
   pick wears the wisdom piece where that pays more XP a second and keeps its set where it does not (a monster near
   the floor); a worker's `src:` kill of the same monster keeps the seconds' set; the step's `wear` is the verdict's
   set; the tidy keeps the worn wisdom piece; `check-solve`'s guarantees (the fixpoint, the nested caps) hold under
   both objectives.
3. C: gearcrafting 33 → 34 on the fixture, its runs and hours before and after; the journal's sample of 12-01 12:21
   (1,916 XP for two Stormforged Armors) against the price.
4. The fixtures an XP pick's set moves: re-recorded and counted in the report.
5. The 6-day road from the live World before and after: each fighter's 45, 46 and 50.
6. The gate: `npm run typecheck`, `npm run check` whole; the reference follows: `docs/arch/fight.md`,
   `docs/arch/gear.md`, `docs/arch/planner/order.md`, `docs/arch/planner/prices.md`,
   `docs/arch/planner/training.md`, `docs/arch/planner/bank.md`, `docs/arch/checks.md`; `check-docs` green.
7. Commits, staged by path, pushed to `origin/rework`: `Rework notes` (the planning chat's files where they differ
   from `HEAD`), then `067: the XP pick by XP a second, a training at its set's wisdom` (this task with it).

## Report
`tasks/067-xp-a-second.report.md`, **at most 50 lines**: A's table · Summary (B and C as built, or why it stopped;
the fixtures moved; the road's dates; the gate's line; **whether a restart is needed**) · Decisions for Alex · How
Alex verifies (after the restart: each fighter's why with its wisdom, what it wears, the XP an hour to expect in the
digest) · Files.
