# 129 — Items tasks from the bank; a stay eats

**Two changes of the free hours, after 128 (the `fleet` copy runs one task at a time). A is +5 points in days; B doubles
what a spawn's hour gives. What turns out bigger than it reads here is left out and said. An engine change: a restart
(Alex's), not inside 20:30–22:30 UTC (a raid's night, every day now).**

Read first: `docs/strategy/achievements-210.md` (2.2, 2.3; this is its item 3); `docs/arch/planner/tasks.md`,
`docs/arch/planner/farm.md` (a worker's free hours), `docs/arch/planner/order.md` (a worker's rules 13–13b, "No step for
food alone"), `docs/arch/planner/food.md` (the price, the take's food, `Fed.day`, the cook ahead),
`docs/arch/planner/events.md` (a member's take at a spawn), `docs/arch/runner.md` (the task's visit), `docs/game-actions.md`.

## Why
- **tasks_coins_fan (5 points): 672 of 1,000 on 12-24**, 12–19 a day over 12-21 → 12-23 — about 20 days at that pace.
  `tasks.md`: "Items tasks are taken by nobody."
- **The board trades them** (`logs/board/counters/totals.csv`, the members' `action` counters): br_lemes 975 tasks
  completed with 1,493 `task_trade`, ront_tv 899 with 1,537, Myoto 733 with 1,096, krolov 382 with 260. The three at 210
  cancel instead: uaprsf 7,627 taken, 4,020 cancelled, 3,602 completed.
- **Our bank fills them** (the World of 12-24 00:00 against `public/data/tasks.json`'s 47 items tasks): maple_wood 31,103
  (a task asks 100–400), adamantite_bar 488 (10–30), palm_plank 478 (10–30), torch_cactus_flower 3,252, strange_ore 2,681,
  magic_wood 1,490, adamantite_ore 1,057, palm_wood 900; maple_plank (10–30) is one woodcutting craft from the maple wood.
  The items master stands at (4, 13), three tiles from the bank at (7, 13). An items task pays 2–4 coins, a cancel costs one.
- **A spawn's hour is mostly rest.** 12-24 05:51 UTC, the efreet portal (`logs/journal/2026-12-24.jsonl`, the `int-end` of
  06:53): Fifth, 35 kills in 57 min — fight 1,125 s, **rest 2,231 s**, eat 15 s, 68 Cooked Chicken eaten — while the bank
  held 3,538 Cooked Chicken (80 HP) and 849 Cooked Hellhound Meat (600 HP; 585 of them Fourth's `own`, its lone kills'
  drops, and Fourth reached 50 at 00:09). Second's task step the same morning: "rests (no food in the bank; raw for Maple
  Syrup waits for the cook)". The digest of 12-24: rest 17–25% of every hero's metered hours. The board's quick ones eat:
  Turbofish 194,598 `use` to 3,270 rests, ront_tv 141,572 to 8,660, br_lemes 81,656 to 12,790 (aropan rests: 228,150).
- The gate is 465 efreets and ~225 grimlets of spawns that come 0.56 and 0.47 times a day; the Red Dragon's 0.51: an
  hour of them is what the season's end hangs on.

## Where this starts
The top of `origin/rework` after 128 — name it.

## The change
- **A. Items tasks from the bank** — a worker's rule `task` (`decide.ts rank`'s `tasked`), while an achievement whose
  objective is tasks done is open, in the place it holds today:
  - At the items master: with no task or a finished one, an items task is taken. One the bank fills — what `available`
    leaves after this decision's needs, the floors and `taskKeep` (below) — or makes in **one craft of a skill the worker
    holds from what the bank holds** (the plank, the bar) is worked: [withdraw a bagful, (craft), walk, `task_trade`] until
    its count, then completed and the next taken; as many tasks a step as a chunk holds. One the bank does not fill is
    cancelled for a coin and another drawn, under `tasks.md`'s coin rule (`COIN_FLOOR` and the coins the needs ask kept; a
    worker's `MAX_CANCELS` does not count these draws — say what does bound them: the coins).
  - It is preferred to the worker's monsters task where its tasks an hour are more (they will be); a held monsters task is
    cancelled or finished by the rule that gives the more tasks. One worker at a time holds the rule: the one whose pool
    the bank fills best (the draw's pool by its skills — the game's docs state none: read the first draws on the fake's
    model of `public/data/tasks.json`, and say after a live day what the pool looks like).
  - **Never traded away**: a code a listed piece's bill, a brew of the stage's `potions`, a kill's belt or the raid's kit
    reads (the glowstem leaf, the algae, the palm planks and adamantite bars of the staffs, boots and shields) below what
    they ask; and `stage.json`'s new top-level `taskKeep` (`{ "<code>": <units the bank keeps> }`, read and named as `sell`'s
    counts are; the chat writes it).
  - The capped fighters' standing monsters task (rule 5) stays as it is. The forward model counts an items task at the
    measured seconds, else leaves them out and says so.
  - Say: tasks an hour and coins a hundred draws on the fake at the bank of the copy; the date of tasks_coins_fan.
- **B. A stay eats.** First the cause, measured on the journal of 12-22 → 12-24: rest seconds by the step's kind (a spawn's
  trip, a tolled trip, a task, a farm) beside the bank's cooked HP at that hour; why Fifth's take at the portal held 68
  chickens and no hellhound meat; what `Fed.day` is today and why a worker is told "no food in the bank". Then:
  - `own` food is its owner's while its owner's lone fights run; at the cap, or with its `lone` off, it is the fleet's.
  - A member's take at a spawn, on a tolled trip and in a farm's or raid's step holds the food its stay's expected losses
    ask — the HP lost a win × the kills ÷ the heal, the best food first, in the bag's room after the potions and the drops
    — and is topped up at each visit to a bank; eating it is one `use`, as now.
  - A worker's fight eats from the stock where the fighters' day stays covered — say the number that covers it.
  - "No step for food alone" stands: nothing is hunted or fished for food here.
  - The aim, on the fake with the portal's numbers: a member's rest under a tenth of the spawn's seconds while the bank
    holds the food; its kills an hour before and after.
  - **Say, for the one paid spawn** (Alex holds 50 gems: one spawn, and wants the fleet ready for it): on the copy, fed,
    what the five bring in an hour at the efreet portal, the corrupted portal, the Red Dragon's spawn and the Magic
    Apparition in what is held — the kills or gathers, the drops a listed objective counts, the potions and the food the
    hour takes, and who is not admitted and why.
- **C. Left to the chat**: `noCookAhead`, `taskKeep`'s codes, the lists.

## Rules
- **No request to the game.** The live World from a copy of `.ammo/storage.db` and its `-wal` in `D:\Temp\ammo-129` (never
  opened in place; `ammo:v1:token` never printed, logged or copied further); deleted at the end. `stage.json` and the stored
  config are not edited.
- The live service is not stopped, restarted or debugged; nothing of a test uses port 5173.
- **No whole-road run**; B's cause gets two hours, then what is found is repaired and the rest said.
- Not here: an items task worked by gathering (only the bank and one craft), fishing by a second hand, the Empress (130),
  the `use` of teleports (131).

## The proof
1. A scenario on the fake, red before: a worker with the rule — the bank holds the task's wood: withdrawn, traded, completed,
   the next taken; a task the bank cannot fill: cancelled for a coin; at `COIN_FLOOR`: no cancel, the monsters task as
   before; a code under `taskKeep` or a need's count: not traded. `check-tasks` holds.
2. A scenario, red before: the efreet portal's hour with the food banked — the member's rest under a tenth of its seconds,
   its kills counted; a worker's task step eating where the fighters' day is covered.
3. `s9-decisions.mts --compare`: the rows A and B move, named with their reason; none else.
4. The gate: `npm run typecheck`, `npm run check` whole; the reference follows: `tasks.md`, `farm.md`, `order.md`,
   `food.md`, `events.md`, `stage.md` (`taskKeep`), `runner.md` where they change; `check-docs` green.
5. Commits, staged by path: `Rework notes`, `129: items tasks from the bank; a stay eats`; `npm run land`.

## Report
`tasks/129-items-tasks-from-the-bank-a-stay-eats.report.md`, **at most 30 lines**: Summary (A with its numbers and the
date; B's cause and what changed, the portal's hour before and after; **restart needed: yes — Ctrl+C, then Enter in the
console; not inside 20:30–22:30 UTC**) · Decisions for Alex (none is expected) · How Alex verifies · Files. Its row in
`docs/tasks.md`; the Run line.
