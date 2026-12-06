# 090 — A fight is fought on the HP in hand; the cook ahead counts the rest and a day

**After 089. Medium: the executor's heal between fights and its price in the solves (A), the cook ahead's burn
and horizon (B). Not dated; the raid's and a party's fights are not touched.**

Read first: `docs/arch/planner/food.md` ("No step for food alone", "The price": `healSeconds`, `Price.food`; the
cook: `stockCook`, `fedNeed`, `fedOver`, `nextFoodTier`), `docs/arch/gear.md` ("Food for a character the planner
does not own", `exec.ts healOnce`, `recoverFirst`), `docs/arch/fight.md` (the executor's gate, `gateP`),
`docs/arch/planner/events.md` ("One stock for a member's take"), `tasks/087-emperor-food-gates.report.md`
(decision 1), `tasks/088-workers-at-a-spawn.report.md` (the camp as played; decision 4), `tasks/060-food-table.report.md`,
`tasks/061-no-hunt-for-food.report.md`, `logs/journal/2026-12-05.jsonl` and `2026-12-06.jsonl` (the `end` and
`int-end` records: `m.by`, `m.n`).

## Why
- **A third of a fighter's day is rest** (the journal, 12-05, hours): Fifth — fight 12.1, rest 7.9, eat 0.4 (3,788
  fights, 2,301 rests, 485 units eaten); First — fight 13.7, rest 7.2, eat 0.2 (4,824 fights, 3,010 rests, 201
  units). The workers: Second 2.0 of fights and 3.2 of rest (33 s a fight), Fourth 2.1 and 1.8.
- **At a spawn** (`int-end`): the camp of 12-06 — First 93 kills, fight 1,470 s, rest 1,731 s, 27 units; Fifth 139
  kills, 1,780 s, rest 1,095 s, 106 units. The ogre of 12-05 08:19 — First rested 1,333 s of 3,643; of 10:09 —
  First 1,304 s, Fifth 1,413 s, on 2 and 6 units. Since 088 the three workers stand there too ("Second (≈108
  kills, with 2 Apple Pie)").
- **Why it rests** (`food.md`, `gear.md`): after every fight the deficit is healed — a food only where the loss
  covers a whole unit, else a rest. First's mean rest is 5.4 s a fight (about 27 HP at 5 HP a second; a rest is
  3 s at least); at the camp 18.6 s (about 93 HP of 1,005). No food in hand heals so little (the Cooked Wolf Meat
  200, the Cooked Bass 300), so nearly every fight ends in a rest, with the food in the bag (087's decision 1: at
  the ogre a fight loses 213, the bass heals 300 — never eaten).
- **The kitchen** (`logs/world/2026-12-06.json`, 00:00 UTC): cooked — Wolf Meat 219, Bass 58, Maple Syrup 75,
  Apple Pie 2; **raw — Bass 1,892, Raw Rat Meat 817, Salmon 244** (300, 400, 400 HP a unit: about 990k HP).
  Third cooks at 4.5 s a unit (470 bass in 2,114 s on 12-05; they were eaten in a day) and fishes 20 hours a
  day for its lane (127 salmon in the camp's hour).
- **The sum**: the two capped fighters' rest of 12-05 is about 272k HP — some 700 units of rat meat or salmon:
  under an hour of Third's cooking and under an hour of eating, for 15 fighter-hours of rest. Every kill of the
  kit, of a task's coins, of a spawn and of the gold's fights is in those hours.
- **The decisions in force** (`docs/decisions.md`): nothing is fished or hunted for food (Alex, 11-30, task 061);
  the cook runs ahead while the bank's cooked food is under the fighters' burn of 3 h, the most healing raw
  first (11-29, tasks 048, 050); a worker takes cooked food only from the stock over that burn (Alex, 11-29).
  B keeps all three and widens the second. **Alex, 12-06: yes** to the kitchen cooking the raw the bank holds for
  a day of the fighters' burn.
- **What B costs**: about an hour of Third once and under an hour a day after (700 units at 4.5 s) off its
  fishing; the bass and the rat meat pay no cooking XP at cooking 47 (the journal's cook steps), the salmon does;
  two more codes in a bank with 11 slots free (Cooked Rat Meat, Cooked Salmon) while their raw lasts.

## Where this starts
The top of `origin/rework`: 089's commit or later — name it. The working tree holds the planning chat's files.

## Found first (in the report, with the lines)
- The executor's heal as it runs: when a fight is followed by a rest, by a `use`, by neither; what `healOnce`
  does with a deficit under the smallest unit in hand; the HP a fight is entered with.
- 12-05 replayed from the journal for First and Fifth: the fights by monster, the HP lost a fight (from the rests
  and the units), the rest by monster; what the day would have been under A with the food then in hand, and with
  food for all of it.
- Why 1,892 Bass, 817 Raw Rat Meat and 244 Salmon stand raw: what the fighters' burn of 3 h read on 12-05 and
  12-06, the cook step that made the 470 bass at 04:46 on 12-05 and what stopped it there.

## A. A fight is fought on the HP in hand
- **Between fights nothing heals while the next fight is still the planned one**: its win chance at the HP in
  hand (the gate's own solve, entered at that HP) is not under the chance at full HP by more than a point, and
  never under the floor (`risk.minWin`). Then it fights on.
- **When it does heal**: a food in hand first — whole units, every unit the deficit takes in one `use`, the best
  heal a second; with no food in hand, or the deficit under every unit and the next fight not admitted on it, a
  rest (as today). A step's last fight leaves the character as it is; a bank visit, a craft or a gather never
  waits for HP.
- **The price follows** in every solve that prices a fight's healing (`healSeconds`, `Price.food`, the event's
  calendar, the forward model): the loss of a fight is healed by its share of a unit (the loss ÷ the heal ×
  `USE_SEC`), not by a rest, wherever the pool holds a food; with none, the rest as today. A take is the fights'
  whole loss in units, as today's batch rule, up to half the bag at a spawn (087 B).
- Not here: a party's and a raid's fights (their potions, their own gate), a boss, a fight whose planned chance
  is under 90% (it is entered at full HP as today).

## B. The cook ahead counts the rest and a day
- **The burn is what the fighters heal, not what they ate**: the HP a fighter-hour heals by food and by rest
  together (the journal's records the World carries, else the model's) — so the cook runs ahead for what A will
  eat, and not for the little the old rule ate.
- **The cook runs ahead to a day of it** (24 h for today's 3): while the bank's cooked food is under the fighters'
  burn of 24 hours, the raw the bank holds is cooked — the most healing first, a batch at a time (`noCookAhead`
  as today). A worker's take, a spawn's member's too, comes from the stock over the fighters' burn of 3 h, as
  today.
- Nothing is fished, hunted or bought for it (061 holds); a raw that a listed need takes (the salmon of the raid's
  way in and of the Enchanted Potion, a spawn's stock) keeps that count; the cook's dated work goes first (the
  raid's kit, a spawn's stock), its fishing lane after the cook as today's order has it.
- The why names it: "the kitchen: Cooked Salmon ×120 from the bank's raw — the fighters' burn of a day 272k HP,
  94k cooked".

## Rules
- No request to the game. The live World from a copy of `.ammo/storage.db` and its `-wal` made in `D:\Temp`
  (never opened in place; `ammo:v1:token` never printed, logged or copied further); the copy is deleted when the
  task ends.
- `stage.json` is not edited. The raid is not changed: its party, sets, take and pull read the same on 089's
  commit and on this task's.
- A lost fight under A is an outcome under the brake's rule as today; A never lowers a fight's planned chance by
  more than the point it names.
- Nothing heavy runs between 20:30 and 22:15 UTC on a raid's day.

## The proof
1. Checks, red before the change (show it):
   - A, on the harness's fake: First (1,005 HP) at the bandit lizard losing about 93 HP a fight with Cooked Bass
     in hand — it fights on, eats one unit when the deficit reaches 300, no rest in the hour; with no food — it
     rests only when the next fight is not admitted on its HP; a fight planned at 80% — entered at full HP; a
     party's fight — as today; the step's last fight — no heal after it.
   - A's price: `check-food` (or the check that holds `healSeconds`) — the seconds a win of that fight with the
     bass in the pool are the fight plus 93 ÷ 300 × 4.5 s; with an empty pool, the rest as today.
   - B: the copy's bank (the raw above), the burn of 12-05 read with its rest — a cook step for Third up to the
     day's burn, the most healing first; the cooked food over it — no step; the salmon a listed need keeps — not
     cooked; Third on the raid's kit — the kit first; a worker's take at a spawn from the stock over the 3 h.
2. The camp of 12-06 replayed on the fake with the food of that hour and with Cooked Salmon in the take: First's
   and Fifth's kills in the hour, beside the 93 and 139 played.
3. The live plan lines from a zero-call scratch service on the copy: each character's step and why; a Bandit
   Camp assumed up — the members, their kills and takes, beside 089's line.
4. The forward model, 7 days from the copy, on 089's commit and on this task's: the points by day, the tasks
   coins a day, the gold a day, the day weaponcrafting and gearcrafting stand at 40, Third's cooking hours a day
   and its fishing XP a day.
5. The gate: `npm run typecheck`, `npm run check` whole; the reference follows: `docs/arch/planner/food.md`,
   `docs/arch/gear.md`, `docs/arch/fight.md`, `docs/arch/planner/events.md`, `docs/arch/planner/order.md`,
   `docs/arch/checks.md`; `check-docs` green.
6. Commits, staged by path, pushed to `origin/rework`: `Rework notes`, then `090: a fight on the HP in hand; the
   cook ahead counts the rest and a day` (this task with it).

## Report
`tasks/090-fed-fights.report.md`, **at most 45 lines**: Summary (the three findings; A as built and its gate; B
as built; 12-05 and the camp replayed; the live lines; the 7-day roads side by side; the checks red
and green; the gate's line; **restart needed: yes — not inside a raid's window**) · Decisions for Alex · How Alex
verifies (after the restart: a fighter's `end` record with rests far under its fights; the kitchen's why; the
next spawn's kills) · Files.
