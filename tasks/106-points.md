# 106 — The points: the table of today, the free hands, the kit that opens the rest, the stage's list

**Read-only: no engine change, no restart. After 105 (`d0beb9b`, live since 12-13 10:41 UTC). Alex, 12-13: the
points are worked beside the crafts' last levels, no longer after them. This task counts what that takes; the
planning chat writes the stage's list from its tables, and the engine's parts become the next task. Nothing heavy
runs between 20:30 and 22:15 UTC.**

Read first: `tasks/074-stage-5-rehearsal.report.md` and its `…points.md` (the table this task makes again, its
columns and how each was computed), `docs/season-plan.md` ("Stage 5 — at the cap"), `tasks/104-free-hours.report.md`
(the masters' fares, the island's runs), `tasks/105-ore-eyes-ahead.report.md`, `docs/arch/planner/stage.md`
(`achievements`, `pieces`, `party`), `docs/arch/planner/party.md`, `docs/arch/fight.md`.

## Why
- 80 points of 210; 130 open in 42 achievements; stage 5 lists 18 and six of them are open (17 points:
  strange_miner, magic_lumberjack, magic_harvester, its_malefic, queen_of_the_enchanted_forest,
  secure_the_island). The other 113 points stand as "unhandled: not in the stage" in the outlook's `waiting`.
- 105's road: 80 → 94 on 12-26; gearcrafting at 50 on 12-14, weaponcrafting 12-19, jewelrycrafting 12-22.
- The board (`logs/board/derived/summary.json`, 12-06 → 12-13): Elaus_ 63 → 93, automode 69 → 93, aropan 72 →
  101, ront_tv 77 → 107, br_lemes 92 → 122; ours 70 → 80. uaprsf stands at 206, Wudagem 198, Fox___ 158.
- Free hands (105): Second ~22 h a day on Maple Wood nothing asks; Fourth mines 171 h of ore in 14 days that no
  craft asks; the 50s keep 233 h of 672 on their task. Third's Salmon is the kitchen's (2,361 caught, 2,744 cooked
  a day): not free.
- Banked and asked by nothing (the live copy, 10:41 UTC): Palm Wood 1,345, Adamantite Ore 3,124, Piece of Obsidian
  135 and 12 Obsidian Bars; 162,153 gold, 359 tasks coins, 62 enchanted coins; the next expansion 448,000 is not
  bought.
- Held by decision, to be weighed again here: the four master_ until the island's bank is open (Alex, 12-08: 2,000
  gold of fares a bag); `blood_of_the_cursed`, life_lover, elementary_book (a boss farmed at the cap is not built);
  the level-45, island and `use` ones (074).
- 074's table is of 12-02: the crafts stood at 32/36/37 then; they stand at 46/48/41 and reach 50 inside ten days.

## Where this starts
The top of `origin/rework`: 105's commit (`d0beb9b`) — name it. The working tree holds the planning chat's files
(this task, `docs/state.md`, `docs/decisions.md`): commit them first as `Rework notes`.

## The work
All of it in `docs/strategy/106/`: the tools beside their tables (074's scratch tools made again there, not
fetched from `D:\Temp`). The World: a copy of `.ammo/storage.db` and its `-wal`, the stage as it stands.

A. **The table: every open achievement** (`points.md`; 074 B's columns, counted today). A row: the objectives and
   their counts · what it waits for (the planner's `waitingOf`, the unmet gates) · the fight — alone (each 50), a
   pair, a trio with each of Second, Third and Fourth as its third — three times: in what the bank and the heroes
   hold today, in the best kit the crafts make today (46/48/41), and at 50/50/50; the win rate, the seconds a win
   and the potions a win · the source and its rate · whose hours and how many (the fastest character with no unmet
   gate) · the gold it takes (fares, purchases, potions) · what those hours bring today (a fallback's nothing, a
   task's gold and coins, a training's day) · points an hour. Its sums by group, as 074's last line.
B. **The free hands** (`hands.md`). For Second, Fourth, Third and each 50: the hours a day no dated work, training,
   kitchen or raid takes on 105's road, by day to 12-27; and against them the rows of A those hands could take with
   no fight to win and no engine change, in the order of points an hour: the island's gathers (the four master_,
   palm_paradise, adamantite_mastery, shining_secrets) with their fares today and with the island's bank open, the
   banked Palm Wood and Adamantite Ore counted; making_a_nether_portal from the banked obsidian and the merchant's
   (the gold) with no kill of a 50; catch_and_cook and potion_brewer (what of each Third's day already makes).
   Say for each what listing it does to the roads beside it: the crafts' dates, the kitchen, the raid.
C. **The kit that opens the locked fights** (`kit.md`). For each fight of A no party wins today: the cheapest set
   that passes the floor (`config.risk.minWin`) — its pieces, the craft levels they ask, their materials and where
   each comes from (name a circle where a piece asks a drop of the fight it opens), the potions, the party and its
   third; the hours to make it once the craft is at its level. In one table by piece: the fights it opens and
   the points behind them. Then the order: which pieces first, for how many points, by which day.
D. **`use`** (`use.md`). What art_of_teleportation, carnivore, eat_the_forbidden_fruit and gourmet_chef still ask;
   for each item its source, its cost in hours and gold, and whether a hero's ordinary day would use it anyway
   (a food a 50 eats in place of its Cooked Salmon: the HP against the hours to cook it; a potion against its
   price). Then the engine's part, not built: where a `use` objective would enter (`src/plan/`), the files and the
   size, and what today marks the four "unhandled".
E. **The list and its rehearsal.** From A–D propose the stage's lists — `achievements`, and where C says so
   `pieces`, `party.third`, `buy` — as a JSON fragment in the report, not written to `stage.json`. Rehearse it on
   the forward model from the copy, 21 days, against the stage as it stands: the points by day, the day each craft
   reaches 50 (a list that moves one by more than a day says so and shows the variant that does not), each
   character's hours by rule, the gold and the fares by day against the day's ceiling (30,000), the tasks coins.
   One more run with everything of B listed at once and nothing of C: the upper bound of the free hands.

## Rules
- **No request to the game from the task** beyond its public documentation and what the logs already hold. The
  copy is made in `D:\Temp` (never opened in place; `ammo:v1:token` never printed, logged or copied further) and
  deleted at the end.
- Nothing under `src/` changes; no check changes. `stage.json`, `docs/state.md`, `docs/decisions.md`,
  `docs/season-plan.md` are the planning chat's: not edited. A scratch stage carries E's lists.
- A number the model cannot give is written as not counted, with what it would take; no estimate in its place.
- The heavy runs keep out of 20:30–22:15 UTC.

## The proof
1. The four tables and their tools in `docs/strategy/106/`; each table's first lines say the copy's time and how a
   column was computed.
2. E's two runs: the table of the points by day and the crafts' dates, the stage as it stands beside them.
3. `npm run check -- check-docs` green; `docs/tasks.md` has the row (restart: no).
4. Commits, staged by path, pushed to `origin/rework`: `Rework notes`, then
   `106: the points' table, the free hands, the kit, the list's rehearsal`.

## Report
`tasks/106-points.report.md`, **at most 45 lines**: Summary (A's sums by group and its ten best rows by points an
hour; B's table by character; C's table by piece and the order; D in four lines and the engine's size; E's
fragment and its two runs; **restart needed: no**) · Decisions for Alex (only what is his: the gold — fares,
purchases — a list spends; what gives way — a craft's date, the tasks' coins, a raid window; a hold of his the
list lifts) · What the engine lacks, sized, in the order the points ask for it · Files.
