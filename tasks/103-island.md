# 103 — The island: the Sea Marauder fought alone on the party's Greater Health, by the stage's word

**After 102 (`5f3d4f1`, live since 12-12 20:20 UTC). One narrow rule of the engine and its rehearsal on the live
copy; no refactor. It ships dark: the planning chat lists `secure_the_island` and writes the new field after this
task's report (the stage is watched, no second restart). Nothing heavy runs, and the restart is not due, inside a
raid's window: 20:30–22:15 UTC on 12-14 and on 12-16.**

Read first: `tasks/095-train-list-island.report.md` (the Sea Marauder's table, E2, E3, "What the bank pays",
Decision 1), `tasks/094-island-worker-door-solve.report.md`, `docs/arch/planner/events.md` (an event behind a
fare, its members), `docs/arch/planner/food.md` and `docs/arch/fight.md` (what a fight alone may drink),
`docs/arch/planner/party.md` ("The raid's kit": the window's stock kept from the bosses),
`docs/arch/planner/needs.md` (the raid's potions as the brewer's need), `docs/arch/planner/stage.md`,
`docs/decisions.md` ("Food and potions", "Tasks, offerings and events").

## Why
- The island's bank opens on `secure_the_island` (50 Sea Marauders: level 45, 2,900 HP, the monster of the event
  Attacking The Island). With it open the Master Miner and the Master Lumberjack cost 20,000 gold of fares instead
  of 106,000, and a worker on the island banks there (095, E3 — built, waiting for the achievement).
- 095: "under the rules that stand nobody wins it". First and Fifth win at the floor only as "held + Greater
  Health (the party's) + Minor Health": 97.0% | 96.5%, 16.5 + 12.4 | 12.4 + 9.3 potions a win; 11.6 kills a
  spawn, five spawns for the 50 kills (9–13 days), about 710 Greater Health, 530 Minor Health, 20,000 gold of
  fares. A fight alone may not drink a potion on the stage's `potions` (the party's are kept: task 045).
- Alex, 12-12: the island may drink them. The bank holds 757 Greater Health Potions (the World of 12-12 00:00
  UTC) and the raid no longer drinks them: its window of 12-10 took 1 (87 Health Splash, 5 Health Boost, 5 Air
  Res), its members carry 1 to 3. No Minor Health Potion is banked.
- Taking `greater_health_potion` off `potions` (095's Decision 1) would free it for every fight alone and take it
  out of the raid's kit: too wide. The word has to name the monster.

## Where this starts
The top of `origin/rework`: 102's commit (`5f3d4f1`) — name it. The working tree holds the planning chat's files
(this task, `stage.json`, `docs/state.md`) and the bank watch's (`stage.json`'s lists, `watch/log/`): commit them
first as `Rework notes`.

## The change
A. **A stage's field `alone`**: `{ "sea_marauder": ["greater_health_potion"] }` — against that monster a fight
   alone may wear and drink the named potions though the stage's `potions` lists them (the bank's copies in its
   pool, as a party's). Read and named as the stage's other fields (a monster or an item the catalog does not
   have, or a code that is no potion: named, left out). No field, or another monster: every line as on the
   start's commit. The fight's why names it ("… with Greater Health Potion (the stage's word for the Sea
   Marauder)").
B. **A listed raid's window stock is kept from it**, as from the bosses (`raidKit`'s units of the next window):
   the fight alone plans on what the bank holds above that; where that leaves it under the floor, its line says
   what it waits for.
C. **Its potions are the brewer's need while the objective is listed**: for the kills left of a listed
   objective on that monster (50 of `secure_the_island`), the potions the admitted fighters' plans drink and the
   bank is short of — the Minor Health first — are the need of every worker that is on, as the raid's kit is
   (bounded by the kills left; nothing bought for them). Not listed: no need.
D. Nothing else moves: the event's members by the tolled route (095's E2), the island's bank (E3), the raid.

## Rules
- **No request to the game from the task** beyond its public documentation. The live World from a copy of
  `.ammo/storage.db` and its `-wal` made in `D:\Temp` (never opened in place; `ammo:v1:token` never printed,
  logged or copied further); deleted at the end.
- `stage.json`, `docs/state.md` and `docs/decisions.md` are the planning chat's: not edited; a proof uses a
  scratch stage. The stored config is not edited.
- Nothing heavy runs between 20:30 and 22:15 UTC on 12-14 and on 12-16.

## The proof
1. `check-island-bank` (or a new `check-alone`), each case red on the start's commit, on the live copy's World
   with the event's spawn put in and a scratch stage 5 that lists `secure_the_island` and carries the field:
   - First and Fifth are the spawn's members by the tolled route: the line, the win of each (the floor is the
     config's), the potions a win, the kills this spawn, both fares; the Greater Health left in the bank after
     the take; the raid's next window's stock untouched (B) — and the same World with the bank's Greater Health
     cut to the window's stock: nobody goes, the line says why.
   - the field without the listing, the listing without the field, and neither: the event has nobody, word for
     word as on the start's commit; another monster's fight alone still wears no Greater Health.
   - C: with no Minor Health banked the brewer's need and its units; with the objective done or unlisted: none.
   - a bad field (an unknown monster, `iron_bar` as a potion): named, left out, the rest read.
2. A scenario `island-alone`: a spawn fought on the field to its end — the kills, the potions drunk against the
   plan's, the fares (two a member), the way home with a bag; a lost fight ends the trip (095).
3. **The rehearsal** (the forward model from the copy, 14 days, the scratch stage; then the same with the four
   master_ listed from the day the bank opens): the day `secure_the_island` is done, the spawns it took, the
   Greater and Minor Health drunk and what is left for the raid, the fares; the points by day against the stage
   as it stands; the fighters' hours taken from their tasks and the trainings' kills; the crafts' levels by day
   (weaponcrafting and gearcrafting must not be later than without the island: say it if they are, and by how
   much). A table of at most twelve lines in the report.
4. The live lines from a zero-call scratch service on the copy: with the stage as it stands — the first decisions
   and steps word for word as on the start's commit; with the scratch stage and no spawn up — the waiting list's
   line for `secure_the_island` ("waits for Attacking The Island …"), the brewer's need (C), no other step moved.
5. The gate: `npm run typecheck`, `npm run check` whole; the reference follows (`docs/arch/planner/stage.md`,
   `events.md`, `food.md`, `needs.md`, `party.md`, `docs/arch/fight.md`, `docs/arch/checks.md`,
   `docs/arch/scenarios.md`); `check-docs` green.
6. Commits, staged by path, pushed to `origin/rework`: `Rework notes`, then
   `103: the Sea Marauder alone on the party's Greater Health, by the stage's word`.

## Report
`tasks/103-island.report.md`, **at most 35 lines**: Summary (the rule as built with its red and green; the
rehearsal's table; the live lines; the gate's line; **restart needed: yes — not inside a raid's window; the
island is played only once the chat lists `secure_the_island` and writes `alone`**) · Decisions for Alex (the
rehearsal's price in one line each: the potions, the fares, the fighters' hours, what the crafts lose if anything;
whether the four master_ go back on the list the day the bank opens — Master Alchemist's bags stay round trips,
60,000 gold a week in 095) · How Alex verifies (after the restart and the chat's lines: at the next Attacking
The Island an `event` record with First and Fifth as members and two `spend` `fare` records each; the fight's
why with "(the stage's word for the Sea Marauder)"; the Season card's `secure_the_island` N of 50) · Files.
