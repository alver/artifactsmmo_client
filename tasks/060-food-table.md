# 060 — The food table: what a fighter's hour costs the workers, food by food (read-only)

Read first: `docs/arch/planner/food.md`, `docs/arch/planner/order.md` (the worker's order: the food first, `fed`,
`cook`), `tasks/055-fed-first.report.md` (A, C, decisions 1 and 2), `docs/digest.md`, `logs/digest/2026-11-30.md`,
`logs/digest/days.md`, `docs/season-plan.md` (§ 5; § 8, package 4).

## Why
The plan's package 4 is "gathering and better food". The digest's first day says why it is next: feeding two fighters
takes most of the three workers' hours and the fighters still rest. Before anything is built the planning chat needs
the table that says which food, brought by whom, and what a level buys — as task 040 did for gold. Nothing is built
here.

## What is (11-30, to 16:00 UTC: the digest, the journal, the catalog)
- The fighters' burn as the engine counts it: 314k HP over 3 h (First 152k, Fifth 161k) — 29 HP a second.
- What a worker brings, by the kitchen's own lines: Cooked Wolf Meat 7.6 HP a worker-second (Second: a wolf 10–13 s
  a win, raw meat 1 in 2, 200 HP cooked); Cooked Trout 6.5–7.1 (Second: a gather about 29 s, 225 HP). At 7–8 HP a
  worker-second the burn is four workers' whole time. The fleet has three.
- The day: of the three workers' 39 hours run, 23 went to the fighters' food (Third 11.5 of 13.3, Second 6.4, Fourth
  5.5). The fighters ate about 6,900 units and rested 23% of their metered time (First 3.6 h of 11.6, Fifth 3.1 of
  10.8). 055's six days by the forward model: 97 and 106 of 144 hours on food for Second and Fourth.
- A trip's food is capped at half the bag: 98 units, 33 kills at 3 trout a kill; First loses 685 of 1,010 HP a fight
  at the Cultist Acolyte (055, C).
- The catalog (`public/data/items.json`, `monsters.json`): cooked trout 225 HP (fishing 20, cooking 20), bass 300
  (30, 30), salmon 400 (40, 40), swordfish 500 (50, 50); wolf meat 200 (the wolf, level 15, 1 in 2), porkchop 225
  (the pig, 19, 1 in 2), rat meat 400 (the rat, 25, 1 in 2; cooking 30), hellhound meat 600 (the hellhound, 40, 1 in
  2; cooking 40); a craft of apple pie makes 2 × 320 (2 apples, 1 egg; cooking 20), of maple syrup 2 × 450 (2 maple
  sap; cooking 40), of fish soup 3 × 500 (milk, salmon, trout; cooking 40).
- Levels: Third cooking 40, fishing 24; Second fishing 24, woodcutting 37, combat 33; Fourth fishing 18, combat 29.
  Fishing rose 2 levels in 4 days; on 11-30 Second took 9.9k fishing XP and Third, the lane's holder, 227.

## A. The table, today
A row a cooked food the fleet can make at today's levels and a worker that can bring its raw. The engine's own
numbers (the solver, `pickSource`, the measured samples), not the catalog's:
- the raw: seconds a unit at that worker — a kill: seconds a win as the step is sent (unfed, its rests in) over the
  drop rate; a gather: the node's seconds with its tool; the trip a bagful;
- the cook: seconds a unit as measured (the `craft:cooked_*` samples: cooked trout ran 12 s against 5), its trips;
- HP a worker-second over the whole chain, nothing counted free (no bag stock: 055's decision 2);
- on the fighter, for First and for Fifth at its XP pick: units a kill, kills a trip under the half-bag cap, seconds
  a win fed with it (055 C's method);
- **worker-hours a fighter-hour**: the fighter's HP an hour fed with it over the chain's HP a worker-hour.

Sorted by the last column. Under it the fleet's sum: the two fighters' burn an hour against what the three workers
bring an hour, each on its best row.

## B. What the engine asks, and where it parts from the table
- The fed ask's candidates (`fedNeed`, the cook ahead): which of A's rows it weighs, which it never does, and why.
- Who may bring a raw: Fourth (fishing 18) cannot fish trout; Second fishes beside Third. What the split costs the
  lane: Third's fishing against the stage's number.
- 11-30's food steps (the journal): what the table's best rows would have taken instead, in worker-hours.

## C. What a level buys
The same rows at: fishing 30 (bass); fishing 40 with cooking 40 (salmon, fish soup); woodcutting 40 (maple syrup); a
worker that wins the rat at today's sets (who, at what win rate); the hellhound for a fighter (its XP an hour beside
its meat). For each: the XP and the hours to the level at the holder's measured XP an hour, the worker-hours a day it
saves at today's burn, and the days until it has paid.

## D. The fighter's side
- Resting against eating: the HP a worker-second under which a food no longer pays, with a fighter's second and a
  worker's at one price.
- What lowers the burn with no worker's hour: the healing rune (who wears one), a backpack on a fighter (kills a
  trip), 055 C's second food.
- The burn at the next picks in the stage's wall sets (the Goblin Guard, the Goblin Wolfrider, the bat): HP lost a
  fight, units a kill of the table's best three foods.

## E. The board
From `logs/board/derived/summary.json`: for the fleets of our shape (two or three fighters at 40–48, the rest
workers) the food in the fighters' bags by level, the workers' fishing and cooking levels, and how many characters
of a fleet hold fishing 30 or over. Counts and named characters, as the plan's lines carry them.

## F. The proposal
At most three changes, ranked by worker-hours saved a day. Each with what it takes — a `stage.json` field, an engine
change and its size, a level and its hours — and what it risks.

## Rules
- Read-only: nothing under `src/`, `scripts/`, `docs/arch/` or `stage.json` changes; scratch scripts go to
  `D:\Temp\ammo-060`. It may run in a second session beside another task.
- The live World is read as 055 read it (a zero-call scratch service, or the day's snapshot with the status).
- A number the engine cannot give is named as missing; an estimate says that it is one.

## Report
`tasks/060-food-table.report.md`, **at most 70 lines**, the tables in it: Summary (the table's top rows, the fleet's
sum, **no restart**) · A to E, a table or three lines each · F · Decisions for Alex · How Alex verifies · Files. Its
row in `docs/tasks.md`; one commit, `060: the food table` (the task, the report, the row), staged by path.
