# 125 — The farm plays again: the cloaks, the kitchen off the potions' raw, a steady belt, a dead task cancelled

**An engine change: a restart (Alex's), not inside 20:30–22:15 UTC of a Fairy's night (Tue, Thu, Sat, Sun). The service
runs unattended over the holidays, Alex looks in once a day: 120's rule holds — nothing here may leave a hero standing.**

Read first: `tasks/123-runes-artifacts-hands-tasks-magic.report.md` and `124-the-shattered-star.report.md` (Summaries);
`docs/arch/planner/farm.md`, `food.md` (the cook step, a kill's belt), `needs.md`, `tasks.md` (Cancel), `bank.md` (the
stage's drop); `docs/arch/gear.md`; `docs/arch/outlook.md`.

## Why — the journal of 12-22, 00:00 → 12:51 UTC (runs `oj4d`, `3fs2`, `duh2`)
- **The farm has not played since 12-18 01:48** (one win of four, before 119's repair of the forecast): elementary_book
  (4 points) stands at 7 of 30 pages, and the outlook still says 12-25. "The party (Rosenblood: …) waits" 22 times on
  12-22 — "the potions" 18, "the cloaks" 4:
  - **The cloaks.** Three Cultist Cloaks are all we have, the bank holds none: at 12:51 Second fells maple in one, Third
    gathers cactus in one, Fifth fights wolves in one. The door asks one a member. A fourth costs 8 maple planks, 2
    malefic cloth (48 banked), 3 red cloth (3), 4 hellhound collars (747) and 2 Enchanted Fabric (raid coins, none held).
  - **The potions.** "1 Fire Res Potion held, a win drinks 1.00", all day, and no step ever asks a Fire Res Potion or its
    Maple Sap: `party.ts farmPotions` solves its plan on 10,000 of each listed potion and asks that plan's (Health Splash
    ×4,014 … ×5,668), while the plan "held" waits for another's. 557 Health Splash are banked, ~549 of them the raid's.
  - 123's solves: First + Second + Fourth with **no potion** 80% as banked, 100% at 143 s a win with the Life Crystal —
    made 10:32, on Fourth for its lone hellhounds.
- **The kitchen eats the potions' raw.**
  - Eggs: Second (504 chickens, 10:47–11:39, for Enhanced Health ×80, the Sandwarden's belt) and Fifth (600, 10:57–11:58,
    for Greater Health ×8, the raid's kit) banked 124; Third made all but one into Apple Pie (11:42) and Fried Eggs
    (11:57, 12:00), the Fried Eggs then deleted by the drop. No potion was brewed of them: ~1.9 hero-hours.
  - Maple Sap: 339 banked on 12-21 and 12-22, every one made into Maple Syrup. It is the resistance potions' leaf.
  - `stockCook` keeps what an open parent asks (`parentMats`); the parent was gone when the raw came home (next point).
- **The Sandwarden's belt changes its potion before it is full**: Greater + Minor (00:31), Health (00:51), Greater (01:06),
  Minor (04:03 → 10:06), Small (10:38), Enhanced (10:57). No Sandwarden since 06:27, none since 123's five a trip went
  live: heartbound (3 points, "12-23") waits for 6–12 dust.
- **Two hunters on one leaf**: Fifth's 600 at 10:57 were Second's running 504 asked again and 96 more; eight Greater Health
  take 4 eggs, ~48 chickens.
- **A dead task for good**: at 12:29 Second drew 196 Desert Scorpions (level 50) and fells maple until somebody drops the
  task (30,329 banked; 7.6 h of it on 12-22). 25 tasks coins are banked. 123's D forbade the coin; the chat lifts that.
- **The drop against a need**: First deleted 16 Orc Skins at 11:38, hunted Orcs for the Fire Shield's from 11:45 to 12:24,
  deleted 9 at 12:24 — the need's ask comes and goes with the party's choice. The chat took the skins off `drop`.
- **The outlook**: the runs of 08:05 and 10:27 were killed at 90 min; the last whole one (03:39) took 62. Tasks 123 and 124
  ran their checks beside both.

## Where this starts
The top of `origin/rework` after 124 — name it (live `duh2`, `89b1d64`). The working tree holds the planning chat's files (this
task, `stage.json`, `docs/state.md`): commit them first as `Rework notes`. On the stage since 12-22 as a stopgap:
`noCookAhead` + fried_eggs, apple_pie, maple_syrup, cheese.

## The change
- **A. The farm.**
  1. A plan that passes the floor on what is held with no potion, or with fewer, is played, not left for one that waits.
     Say first, on the copy, each party asked, its plan, and what stops it.
  2. A way-in item (`has_item`: the cloak) is not left on a hero whose job does not need it: a gather's, a craft's and a
     fight's set where another banked body piece does as well sends it back to the bank at the reset; the farm asked while
     one is out that way gets it at the next decision instead of waiting for days. A fourth cloak is a need of the farm only
     if three still fall short — say.
  3. The farm's potions asked are those of the plan it waits for, their leaves sourced (the Maple Sap from its tree),
     and the raid's window is not taken for it.
- **B. The kitchen leaves the potions' raw.** A raw that is a potion's leaf too (egg, milk, maple sap, and the fish of the
  teleport potions) and was gathered or hunted for a brew stays that brew's until it is brewed or its need is closed for
  good, not for one decision; the cook ahead and the hungry fighter's cook take what is over. With it say whether the
  stopgap's three foods may leave `noCookAhead`.
- **C. A belt once begun is filled.** A kill's belt (and a spawn's) keeps its potions while the fight still passes the floor
  with them: another belt replaces it only where it is ready sooner, counting what is banked and running. What a second
  step asks of a leaf is less the others' running units on it, whoever's parent asked first.
- **D. A dead task is cancelled by a worker too.** In rule `task`, a held task the worker is not admitted to, behind a fare
  or over `TASK_FREE_H` is cancelled for one coin at the master (`tasks.ts cancelOf`, the visit as a capped fighter's), the
  bank keeping `COIN_FLOOR` and what an open purchase of coins asks; at most three cancels a hero a UTC day, then the
  fallback. A task it can finish is never cancelled.
- **E. The drop waits.** A code on `drop` that a need asked within the last 24 h, or that is a leaf of a piece the stage
  lists and nobody has made yet, is not destroyed.
- **F. Say, change nothing (unless a line does it):**
  1. The outlook on the copy, alone on the machine: its minutes on this commit and on `b3bb47f`; what grew. Over 60: the
     first thing to cut.
  2. The Moonlight Staff for First waits for 4 Marauder Hands (an event's drop) while Fifth pays 2,000 a trip for its shells
     (12:06); the boots ask the same shells and wait for dust. Is a paid leaf worth it while another leaf has no open source?
  3. The road, 14 days, before and after: the days of elementary_book, heartbound, tasks_coins_fan; the points on 01-01.

## Rules
- No request to the game. The live World from a copy of `.ammo/storage.db` and its `-wal` in `D:\Temp\ammo-125` (never
  opened in place; `ammo:v1:token` never printed, logged or copied further); deleted at the end. `stage.json` is not
  edited: its lines are named in the report.
- The raid's kit and its window stand above all of it; tonight's Fairy is 21:00 UTC.
- A run of checks does not starve the live service's outlook: below normal priority.
- Not here: a capped fighter's three artifact slots (124's D) and the Empress's search (E6) — task 126.

## The proof
1. Checks or scenarios, red on the start's commit, green after, on the fake: the farm's trio with three cloaks on two
   gatherers and a fighter plays within a decision each; a no-potion plan over the floor plays with no potion held; eggs
   hunted for a brew are not cooked while the brew's parent flickers for a decision, and the raw over it is; a belt half
   full is filled, not replaced; two heroes on one leaf share its count; a worker's dead task cancelled once, a live one
   kept, no coin under the floor; a drop code asked an hour ago stays.
2. On the copy with the stage as it is: the five decisions and their whys; the farm's party, or the one thing it lacks.
3. The gate: `npm run typecheck`, `npm run check` whole; `s9-decisions.mts --compare`: a row that differs named with its
   reason; the reference follows: the files of "Read first" that change; `check-docs` green.
4. Commits, staged by path, pushed to `origin/rework`: `Rework notes`, `125: the farm, the potions' raw, a steady belt, a
   dead task`.

## Report
`tasks/125-the-farm-and-the-potions-raw.report.md`, **at most 30 lines**: Summary (A–E a line or two each, F's answers;
**restart needed: yes — not inside 20:30–22:15 UTC of a Fairy's night**) · The stage's lines the chat is to write ·
Decisions for Alex (none is expected) · How Alex verifies · Files. Its row in `docs/tasks.md`.
