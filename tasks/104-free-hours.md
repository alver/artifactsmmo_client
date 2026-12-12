# 104 — The free hours: what holds gearcrafting and jewelrycrafting, a capped fighter's gather before its task, the island in runs

**After 103 (`57da233`, live since 12-12 22:06 UTC; the island is listed since 22:14). Part A reads and counts (its
table is the chat's ground for stage 5's `train` lines — nothing of the stage is edited here); B and C are two
narrow rules of the engine. No refactor. Nothing heavy runs, and the restart is not due, between 20:30 and 22:15
UTC on a day the raids' read lists a window (12-13 is one; the read now gives a window a day).**

Read first: `docs/arch/planner/order.md` ("A fighter at the cap": rules 4, 4a, 4b, 5; "No fare for filler"),
`docs/arch/planner/training.md` (the picker, `capHunters`, the ten-level cut), `docs/arch/planner/tasks.md`,
`docs/arch/planner/food.md` ("The kitchen": the cook ahead, what it waits behind), `docs/arch/planner/events.md`,
`tasks/095-train-list-island.report.md` (E3; "What the bank pays"; Decision 5), `tasks/103-island.report.md`
(the rehearsal's table), `tasks/092-board-counters.report.md`, `docs/decisions.md` ("The crafts").

## Why
- Alex, 12-12: why are the fighters kept in fights all day when they could be of use elsewhere — and the workers
  stand idle more than they do. The day of 12-12 (`logs/digest/2026-12-12.md`, 22 h):
  - First and Fifth (50, the cap): their monsters task 9.4 h | 9.2 h (Green Slime, Chicken, Rat: the standing
    work), the trainings' kills 10.4 h | 10.1 h, the raid 0.5 h. Gather 1%.
  - Second: the fallback (Maple Wood) 21.0 h of 22.1; weaponcrafting's own work 0.4 h. The bank holds 21,326
    Maple Wood and no Maple Plank.
  - Third: the fallback (Salmon) 15.0 h; the kitchen 3.9 h; gearcrafting 0.1 h.
  - Fourth: Mithril Ore 17.3 h — the pace of weaponcrafting 45 → 50 ("Mithril Ore: 1252 actions short for
    weaponcrafting 45 → 46"). Fifth's mining is 41 (the Mithril Rocks ask 40), First's 39; neither mined.
- 103's rehearsal: in 14 days gearcrafting stays at 48 and jewelrycrafting at 41. The status's gate line:
  "gearcrafting 48 → 49: none of the stage's recipes gives XP" with Mithril Platelegs (level 40) on `train`;
  jewelrycrafting has no `train` list (095: the ring's bat hearts, 121–175 fighter hours a level).
- The catalog's level 45 gear with no boss's drop: Sand Snakeskin Armor (10 Maple Planks, 5 Sand Snakeskin — the
  tailor's, 4 Sand Snake Hides each —, 2 Enchanted Fabric — an enchanted coin each —, 3 Cursed Flasks, 4
  Wolfrider Ponytails; the bank: 278 flasks, 665 ponytails, 45 enchanted coins before tonight's 17) and the Boots
  (… 3 Astralyte Crystals, 12 tasks coins each). Jewelry at 40: the Mithril Ring, the four Greater amulets
  (8 Maple Planks, the amulet of 25, 2 cut gems, 6 Cursed Flasks or Hellhound Collars, 2 Astralyte Crystals).
  The bank holds 253 tasks coins that nothing asks.
- The island (103's rehearsal, the four master_ from the bank's opening ≈ 12-19): Master Fisherman 58,000 and
  Master Alchemist 44,000 gold of fares for 4 points — Third's kitchen calls it home after every bag — against
  6,000 for the Miner and the Lumberjack. Third's day has 15 fallback hours.

## Where this starts
The top of `origin/rework`: 103's commit (`57da233`) — name it. The working tree holds the planning chat's files
(this task, `stage.json`, `docs/state.md`) and the bank watch's: commit them first as `Rework notes`.

## The work
A. **What holds the two crafts — read and count, first.** `docs/strategy/104/` holds the tool and its tables.
   1. Gearcrafting at 48: is "none of the stage's recipes gives XP" right for a level 40 recipe? Show the XP a
      Mithril Platelegs craft paid at 46, 47 and 48 from the journal's `sample` records and the raw log against
      `xp.ts craftXpOf` and the game's documented rule. If the picker or the line is wrong: repair it (narrow),
      its check red first, and say what the fleet lost.
   2. The roads, gearcrafting 48 → 50 and jewelrycrafting 41 → 50: for every recipe of the catalog that gives XP
      on the way and asks no boss's drop (and for the Mithril Ring) — the XP a run at each level, the runs to 50;
      a run's bill: the bank's part, the capped fighters' kill hours (their measured seconds, an admitted win;
      where the monster stands: a fare, an event, a level), the workers' hours (planks from the banked Maple
      Wood), tasks coins (253 banked; a task's measured seconds and coins), enchanted coins (banked, a window's),
      and its gold on the exchange where the market's read has the code (`npm run market`: the 7 days' trades
      and asks). Then, with the hours that are free today (the fighters' task hours, Second's and Third's
      fallback, Fourth's once weaponcrafting is 50): the days to 50 on the two cheapest roads of each craft, as
      hunted, and as bought within 100,000 gold.
   3. The fighters' task hours: the gold and the coins an hour they bring (the journal's fights of 12-10 → 12-12:
      the tasks' monsters against the trainings'), so the price of taking them is known.
   4. One paragraph from the board watch's counters (092): what the accounts with jewelrycrafting or gearcrafting
      at 50 crafted on the way, if the reads show it.
B. **A capped fighter gathers for a listed training before its task.** Say first why Fifth (mining 41) took no
   Mithril Ore on 12-10 → 12-12 under rule 4b (`gate-gather`: which gate, which leaf was the holder's). Then a
   rule `train-gather`, below 4b and above `task`: a gather or a smelt leaf (mining, woodcutting) of any listed
   training or listed piece that its own skill allows and that is still short after the lane's holder's step in
   hand — "fighter, at the cap: a training's gather: Mithril Ore: N actions short for weaponcrafting 45 → 46 …".
   Rules 1–4b come first as today (a kill of the kit, of an objective, of a training is never passed over for
   it; a spawn's trip, a party's pull and the raid as today). It levels no fighter's skill for it (First at 39
   stays out: say the hours 39 → 40 would take, no step). The holder's own leaf is not taken from it: the two
   gather the same need, the bank counts both. No fishing, no cook, no lane's fallback, no fare.
C. **A worker on the island works in runs.** Once the island's bank is open (095's E3), a worker whose listed
   objective's gather stands on the island stays there bag after bag — banking at the island's bank — and sails
   home only for dated work that is short (the day's offering, the raid's kit and way in, a spawn's stock) or
   when the cook ahead's stock (`Fed.cooked`) falls under `COOK_HOME` — half of the fighters' burn of a day
   (`Fed.day`); before it sails out it cooks the bank's raw up to the day. The why says it ("… stays on the
   island: 190k of 280k HP cooked, the next offering 00:00Z"; "sails home: the cooked stock 120k under 140k").
   With the bank not open, or no such objective listed: every line as on the start's commit.

## Rules
- **No request to the game from the task** beyond its public documentation and what `npm run market` reads from
  the logs. The live World from a copy of `.ammo/storage.db` and its `-wal` made in `D:\Temp` (never opened in
  place; `ammo:v1:token` never printed, logged or copied further); deleted at the end.
- `stage.json`, `docs/state.md`, `docs/decisions.md` are the planning chat's: not edited; a proof uses a scratch
  stage. The stored config is not edited.
- The heavy runs keep out of 20:30–22:15 UTC of a day with a raid's window.

## The proof
1. A: the tables in `docs/strategy/104/` (their tool beside them), the report's table of at most twelve lines.
2. B (`check-cap`, a new case; red on the start's commit): on the live copy's World Fifth's decision with its
   task and no kill of rules 1–4a open — the Mithril Ore step and its why; with a training's kill open — the
   kill, as on the start's commit; First (mining 39) — its task, as on the start's commit; with weaponcrafting
   at 50 and no listed training short of a gather — the task. The workers' five first decisions unmoved.
   A scenario `cap-gather`: a capped fighter mines to the need's count, banks, then takes its task.
3. C (`check-island`, new cases; red on the start's commit): the bank open and the Master Fisherman listed —
   Third's second bag is taken on the island with no fare between; the cooked stock under `COOK_HOME` — it sails,
   one fare; an offering due — it sails; the bank not open — the round trip a bag, as on the start's commit.
   A scenario `island-runs`: three bags and one way home, two fares in all.
4. **The rehearsal** (the forward model from the copy, 14 days, a scratch stage with `secure_the_island` done on
   day 1 and the four master_ listed): the start's commit against this one — the fares by master, the day each
   is done, the points by day, the cooked stock's low point and the fighters' rest hours, Third's hours by rule;
   and B's part: weaponcrafting's day at 50, the fighters' task hours, tasks coins and gold from fights.
5. The live lines from a zero-call scratch service on the copy, the stage as it stands: what moves against the
   start's commit is B's step alone (name each difference).
6. The gate: `npm run typecheck`, `npm run check` whole; the reference follows (`docs/arch/planner/order.md`,
   `food.md`, `events.md`, `training.md`, `docs/arch/checks-cap.md`, `docs/arch/scenarios.md`); `check-docs` green.
7. Commits, staged by path, pushed to `origin/rework`: `Rework notes`, then
   `104: what holds the crafts, a capped fighter's gather before its task, the island in runs`.

## Report
`tasks/104-free-hours.report.md`, **at most 40 lines**: Summary (A.1's answer in two lines; A's table; B's cause
and rule with red and green; C's rule; the rehearsal's table; the live lines; the gate's line; **restart needed:
yes — not inside a raid's window**) · Decisions for Alex (the road for gearcrafting 48 → 50 and for
jewelrycrafting 41 → 50 with its price in hours, coins and gold — which `train` lines and purchases the chat
should write; what the fighters' task hours were worth and what B takes from them; Master Fisherman and Master
Alchemist with C: the fares and the days) · How Alex verifies (after the restart: Fifth's "fighter, at the cap: a
training's gather: Mithril Ore …" between its hunts; no change in the workers' first steps) · Files.
