# The checks

## Commands

There is no test framework. The correctness gate is `npm run typecheck` + `npm run check` (+ `npm run build` for UI
changes). `npm run check` (`scripts/check.mts`) runs each check in its own Node process with fresh scratch storage in
the temp dir — never `.ammo/`. **Runner scenarios** (`scripts/scenarios/*.mts`, API in `scripts/harness/index.mts`) boot
the real engine through `boot()` against a fake game behind `fetch` (`scripts/harness/fake.mts`: a world of characters +
bank, actions with the game's response shapes and error codes, fault injection) on a virtual clock
(`scripts/harness/clock.mts`), run queues to the end and assert on the world, the action trace and the queue; every
scenario ends with a mirror check (engine state = the fake's world). A scenario marked `known: "<audit ref>"` reproduces
a recorded defect: it must fail ("known defect reproduced"), and the run fails once it passes until the marker is
removed. Three more checks run on every scenario: the mirror check above, the bounce check (a withdraw of a code
followed by a deposit of it with only moves between fails the scenario unless it declares `bounces: true`) and the layer
check (any action the fake answers 598 — the right x, y on the wrong layer — fails the scenario unless it declares
`expect598: true`). The fake walks `move` on its own path-finding (596 blocked, 595 no path, 5 s per map crossed) and
has `transition` with its conditions; it has no XP/levels and no task / recycle actions (`use` covers food and, task
052, the bags of gold; achievements, pending rewards + `claim_item` and the altar's `offering` actions answer from what
the scenario wrote) — an unimplemented call ends the scenario with an error. `ScenarioDef.planner` sets the planner's
config before boot; `t.restart()` boots a second engine in a new process on the same storage and world
(planner-restart). To smoke-test the service without disturbing the real one, run it on a spare port with throwaway
storage: `PORT=5199 node --import tsx --experimental-webstorage --localstorage-file=<scratch>/test.db
--disable-warning=ExperimentalWarning src/server/main.ts` (it syncs once with the `.env` token; with no queues it makes
no actions), then curl `/events` + `/rpc` or drive it with puppeteer-core.

## The planner

- **Checks**: the `planner-*` and `event-*` scenarios (`npm run check -- planner-picks-kill` …, `planner-supply-step`,
  `event-fleet-monster`, `planner-inflight-left`; task 014: `consumables-fight-takes`, `-no-field-brew`, `-run-dry`,
  `-supply-chain`, `-not-owned`, `-event-trip`; task 015: `bank-full-deposit`, `bank-not-owned`, `bank-tidy`,
  `bank-expand`, `bank-full-stuck`, `merchant-keeps-sap`, `consumables-food-bag`, `consumables-food-fits`; task 017:
  `transition-key`, `-toll`, `-carried`, `-no-way-back`, `-refused`, `coins-own-material`, `fight-wears-plan`,
  `event-trip-takes-plan`, `kill-sliver`, `market-poll`; task 018: `cleanup-boot`; task 019: `check-road`,
  `check-outlook-child` — the one check that starts the real child —, `outlook-service`; task 020: `check-road` two runs
  in one process give the same lines, a character that is off is not played, and a speed guard — its first road, six
  hours of the made-up world cold, at most three times report 020's —, `check-planner` the caches off against on — a
  child beside the rows — and `AMMO_PLANNER_ROW=6,4,2,1,0` plays rows in that order in one process; task 021:
  `check-solve` — the fight solve is right, below —, and `buy-with-bank-gold` asserts a gold purchase's `spend` record;
  task 023: `check-event-stock`, `event-take-pays`, `train-hunt-verdict`, `offering-drained-stack`,
  `offering-keeps-lizard-eyes`, and `check-planner`'s case "gold for one way only"; task 025: `check-stats`,
  `check-verdict`, `loss-fight-step`, `loss-offering`, `loss-train-hunt`, `fight-brake`, `rune-stays`, `rune-bought`,
  `leaders-daily`, and invariant 3 on the step's own verdict — `Step.fight` at the floor); `npm run check -- planner`
  prints the core's first steps, the first week, the made-up worlds, the invariants, and the replay rows to the deadline
  (task 014: A default — consumables by need through the bank; B consumables free; C `config.consumables` 0 — report
  013's row A, the anchor; D a win is enough; E no events; F all five hold the alchemy role; run as child processes
  started first, so they have the whole backstop; task 015: A, B, C and E by default, D and F only with
  `AMMO_PLANNER_ROWS=all`) with the "safe: a wall or a price" tables, what a pig fight drinks (the log against the
  simulator), the potion table on the real sets, the by-products and every gear need, task 012's tables (fight XP
  against the log, the kill samples against the repaired estimate, a kill step's parts, healing as it is, a step's fixed
  cost, stock covered against the field price, the node and the gate), and task 013's (the spawns of the log against the
  docs, every logged spawn under the new rule, events in the score per code, what events add to the bundles and the
  bills, what the events cost: row A against row E), and task 014's (what consumables cost, every fighter on its road,
  the levers, what gold would buy, the kill samples on the new healing, what the round paid: row A against row C); task
  015's (the bank of 23:32:55 UTC on 11-20, `scripts/fixtures/bank-2026-11-20.json`: the slots by kind, every gear
  code's verdict, the tidy today, the price ladder; per row the fights that ate against those that rested and the kill
  steps the bag capped; rows A and C the bank's distinct codes on the check days); task 017's (row G, `config.tolls` 0 —
  report 016's model; task 021 removed its pin to report 016's row A, 86, the row stays in the line; row A's transitions
  used, its bank gold over the season, First's hours per ten days by answer; made-up cases for a keyed place, a fare
  inside and outside the budget, the fare's price, a carried item, a boss behind a key, tolls 0, a tidy step in flight);
  the plain `npm run check` plays the first week only (the whole plain run about 3 min with four checks side by side,
  task 021 — the real-time backstop of `scripts/check.mts` is 5 min a check, 15 min for `check-planner`, 75 min for one
  named check; task 025: the plain run 346.5 s, `check-planner`'s first week 345 s of it — 672 s beside another job that
  held most of the machine, near that 15-minute backstop). **Task 031b (`KITCHEN` on): `OK (641874 invariant checks, 97
  made-up cases; deadline points 87 / 95 / 91 / 74 / 58)`** in 4,979 s without the backstop (row B 4,957 s; report
  031b). **Task 031 (`POTIONS` off, `KITCHEN` off): `OK (640537 invariant checks, 97 made-up cases; deadline points 90 /
  99 / 94 / 80 / 62)`** in 5,220 s without the backstop (row B alone 5,201 s; report 031). **Task 030 (`GEAR_FIRST`
  `all`): `OK (802105 invariant checks, 97 made-up cases; deadline points 78 / 112 / 94 / 87 / 86)`** in 4,856 s without
  the backstop, beside the roads (`pick`: 96 / 112 / 94 / 86 / 86; report 030). **Task 029 (the crafts' training): `OK
  (838785 invariant checks, 97 made-up cases; deadline points 91 / 114 / 96 / 87 / 80)`** in 5,303 s run without the
  backstop (row B alone 5,281 s — over the named backstop of 4,500 s, so `npm run check -- planner` is killed; report
  029, decision 2). **Task 027 (the roles, with 027b's forging): the replay's line is `OK (625032 invariant checks, 97
  made-up cases; deadline points 97 / 117 / 83 / 72 / 85)`** for rows A / B / C / E / G, in 2,336 s (beside two long
  runs; 027 without the forging: `651170 … 86 / 109 / 88 / 73 / 83`) — task 025's beside it: `OK (629839 invariant
  checks, 97 made-up cases; deadline points 95 / 123 / 100 / 81 / 85)`; the made-up cases that test a mechanism on five
  even characters run on the pins before 027 (`EVEN`). Task 025: the replay's line was `OK (629839 invariant checks, 97
  made-up cases; deadline points 95 / 123 / 100 / 81 / 85)` for rows A / B / C / E / G, in 3,595 s (60 min; not alone: a
  light job of the user's beside it; row D is the floor 0.5 now — "a win is enough" ended — and invariant 3 holds the
  step's own verdict at the floor too). Task 023's was `OK (681887 invariant checks, 97 made-up cases; deadline points
  92 / 121 / 102 / 84 / 89)` for rows A / B / C / E / G, in 2,855 s alone (the stranding lifted, the event members'
  kills capped by their takes, the atlas of 11-23; one case more: the stranding's). Task 021's was `OK (694523 invariant
  checks, 96 made-up cases; deadline points 88 / 121 / 108 / 86 / 81)` (report 020: 90 / 121 / 108 / 81 / 86, 731,517
  checks, 99 cases — the repaired solver moved the numbers once more; three cases went: row G's pin to 86 and the two
  `KILL_LOG` pins, whose medians the solver's sets moved — they are printed now), in about 56 minutes alone (report 020:
  81). The named backstop of `scripts/check.mts` is 4,500 s.

## The fight round

- **Checks**: `check-stats` (024's 40 fight sets: no stat differs), `check-verdict` (the floor, the price by hand, a
  toll, the potion's price, the rune's rule, food), scenarios `loss-fight-step`, `loss-offering`, `loss-train-hunt`,
  `fight-brake`, `rune-stays`, `rune-bought`, `leaders-daily`. The forecast against play:
  `docs/strategy/025/tools/forecast.mts` (report 025).

## The roles

- **Checks**: task 038: `check-fed` (the kitchen's ask, the split, the pick that sees the food); `check-seconds`,
  `check-train`, `check-level` and `check-fighters` case 6 moved where the model's fed or resting price moved a pick
  (each says so). Task 031: `check-kitchen` (no potion parent, the fight a potion alone admits, the stock's cook step,
  the kitchen's roles and levels on the World of 11-26); the older mechanism checks (`check-gear-first`, `check-level`,
  `check-roles`, `check-seconds`, the scenarios `consumables-no-field-brew`, `consumables-supply-chain`, `kill-sliver`)
  run with `potions: true` (and `kitchen: false` where 030's roles or tiers are what they test); `check-onepage`
  compares `scripts/fixtures/whys-050.json` (task 050: a cheese cook walks a trip for every 95 milk, so its hours; 049:
  `whys-049.json`, task 049: a banked piece before the cook ahead, the 11-25 road moves; 048: `whys-048.json`; 045:
  `whys-045.json`, task 045: a craft's walks once a bagful, the party's potions out of a fight alone; 044's
  `whys-044.json`: the bags and the doll's gather cut; 038's `whys-038.json`; task 036: a training's kill at a worker's
  seconds, five chains' hours; 033's, `whys-033.json`, the fighters' XP pick where they took a training's kill; 032b's,
  `whys-032b.json`, a boss admitted alone a source of its drops; 031b's, `whys-031b.json`, the kitchen on; its road from
  the World of 11-27 under DEFAULTS, 18 h — the first piece at 14.3 h; from 11-25's it comes at 151 h now). Task 033:
  `check-fighters` (the World of 11-27: a training's no-XP kill a worker's and the fighter's step its pick; no worker
  admitted → the fighter's by (3) — task 033b: still no fighter's for a leaf of a training alone; on the live World of
  16:35 UTC on 11-27, a zero-call service's snapshot (`scripts/fixtures/world-2026-11-27-1635.json`), the jewelry
  training's King Slimeball with the fighters admitted alone: Fifth's XP pick, a worker's purchase where the market's
  rules pass, nobody's step with none on sale, and — task 035 — no fighter's kill where Fifth's own Greater Dreadful
  Amulet asks it too (033b had it the fighters', at 0 XP); the coins of a no-XP task a worker's candidate, of the pick's
  monster riding on the pick; a banked Perfect Bow left by a worker's kill step and worn by the fighter's next pick
  step); `check-train`'s A.3 sets `trainHunt: true` (task 035: `check-market`'s case 2 no longer — a worker's own step
  carries its why). Task 030: `check-gear-first` (the two halves on one World of the 11-26 road,
  `scripts/fixtures/world-gear-first.json`); `check-roles` (made-up worlds of the 11-21 fixture: a fighter with a
  gathering objective fights; a worker trains its craft over an admitted monster; a 3-hour objective before the craft,
  not a 10-hour one; a `src:` kill to the fighter, to a worker only with no fighter admitted; Second at weaponcrafting
  29 and 30, Fourth's woodcutting; 027b: a fighter forges a needed piece, trains the level it asks, fights with no need
  and while a worker gathers the materials, First never forges, with no admitted fight it takes an objective; the golden
  egg's hunt, sale and stop; a short stack at the gate); `check-planner` invariant 11 (roles change only with a role),
  invariant 6 (a worker's first three tiers), the roles table.

## The stage

- **Checks**: `check-stage` (the World of 16:35 on 11-27: crafts, pieces, achievements, the stage's advance, the file,
  gathering, a stage that narrows nothing, B.1, B.2; case 6: the workers' free hours on their lanes' best nodes; case
  10, task 037: the slime shield at The Reaper a need at 4.6% saved, the gold shield's 29 h none); `check-fighters`
  cases 5, 7, 8 read the training on Skull Amulet where it is bought.

## A party

- **Checks**: `check-party-kit` (task 042: the aura turns a loss into a win and heals no caster; the splash heals the
  other member that lost the most, under half its HP; shell against a boss only; the solver's kit admits the trio of
  14:04 where its pool does not, healing_rune in place of the aura loses; `POTIONS` off keeps the kit out of a fight
  alone); `check-party` (the solo equivalence, a turn an actor, whom the boss strikes, a pair where one loses, the
  solver's party on the World of 09:46 on 11-28 and Second's lowest level); `check-third` (task 039b, the World of 14:04
  on 11-28, `scripts/fixtures/world-2026-11-28-1404.json`: Second a fighter, its batch from the bank, the party's
  needs); `check-party-step` (task 039c: the first kill, every member's share and key, the boss as every member's pick,
  none at 45 or blocked, the forward model's pull); scenarios `party-step` (participants, a key a member an entry, the
  echoes, no other interrupt, a `party` record a fight) and `party-loss` (a loss ends the step for all).
