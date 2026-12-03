# State — what a fresh planning chat reads first

The planning chat's file, ≤ 150 lines and 10,000 characters: what no longer holds is deleted here, not kept.

## The goal
- The client plays the season by itself (Alex, 11-18); the season holds 210 points; member-only rewards don't matter.
- The working target is the most points by the season's end; the working deadline is 2027-02-24 (11-18).
- Levels first (Alex, asked 11-22, decided 11-27 — decision 89): the characters are levelled the way the board's
  fleets did; achievements are taken on the way where the level allows — "better lose a week, then fly there in two
  hours".
- The target (Alex, 11-28): the whole group at 50 in every category — combat and the eight skills — then the
  achievements.
- The road (`docs/season-plan.md`): stages 1–4 take the fighters 31 → 35 → 40 → 45 → 50; stage 5, at the cap: the
  crafts to 40 and the level-40 kit, then the elites, the lab and Rosenblood; the crafts and the workers to 50 beside it.
- One planner decides what the fleet does next and moves on by itself; nothing is played by hand (11-18, 11-25).

## How we work
- Planning happens in the desktop chat, work in Claude Code. One topic a chat; a topic stays in its chat while it
  lasts (Alex, 11-27).
- The chat writes task files into `tasks/`; Claude Code runs one task, writes `tasks/NNN-name.report.md` and its row
  in `docs/tasks.md`; the report is discussed in the chat; then the next task is written.
- Claude Code makes every commit (leftovers too), one task at a time, and never writes the next task.
- Alex is asked only what is his: what the game is played for, what is spent, what is deleted for good. Technical
  choices and estimates are settled in the chat; a report's "Decisions for Alex" that are not his get their default.
- Questions to Alex are in one place: "Waiting for an answer" below.
- Alex cannot re-check the chat's calculations: what the board's accounts did is the check (11-27).
- Alex restarts the service himself (`npm start`); the chat tells him each time one is due — after a task that changes
  the engine (`src/`) is accepted.
- The working rules for Claude Code are in `CLAUDE.md` ("Working rules"): only this directory changes, scratch in
  `D:\Temp`; the live service is not started, stopped or restarted, nothing built into `dist/` or written under
  `logs/`; no request to the game unless the task allows it; the chat's files are read, not edited; commits staged
  by path, pushed to `origin/rework`, never `main`; no new dependency; English. A task's "Rules" names only its own
  rules and what it lifts.
- A task file's "Read first" names files of `docs/arch/` and reports; its gate ends "the reference follows:
  <the files of `docs/arch/`>; `check-docs` green". A report: Summary (with whether a restart is needed) · Decisions
  for Alex · How Alex verifies · Files.
- Alex's computer is strong: a task may run many processes in parallel.
- The chat reads the service's state from a copy: `.ammo/storage.db` and `.ammo/storage.db-wal` copied, opened with
  sqlite (never in place); table `nodejs_webstorage`, UTF-16 keys `ammo:v1:state`, `ammo:v1:planner`,
  `ammo:v1:simdev`. `ammo:v1:token` is never printed or copied.
- Nothing is handed to Alex to do by hand except what only he can do in the game's UI.

## Where things are
- `docs/season-plan.md` (the chat's): the stages, the fleet's shape, the daily log; its § 8 is the engine's road, what
  the engine still lacks, by package.
- `stage.json`: the stages as data, re-read by the service when it changes (no restart). `stages`, `potions`,
  `noCookAhead`: the planning chat's; `sell`, `cut`: the gold chat's (tasks 040, 041). The service only reads it.
- `docs/decisions.md` (the decisions in force, by subject) and `docs/parked.md` (what is known and waits, by area):
  the chat's. `docs/tasks.md`: a row a task, Claude Code's. `tasks/`: the task files and their reports.
- The fleet, read by the chat: `logs/digest/<day>.md` and `logs/digest/days.md` (a day of the journal in one small
  file, written hourly; `docs/digest.md`); `logs/status.json` (the run, its commit, up since, the stage, the bank, the
  market); `logs/board/derived/summary.json` (the board in one file; its page `logs/board/view/index.html`); the
  storage's copy (above); a night's detail in `logs/journal/<day>.jsonl` and `logs/raw/<day>/<hour>.log`; the
  catalog in `public/data/` (`items.json`, `npc_items.json`, `monsters.json`: recipes, buyers, drops).
- The code: `CLAUDE.md` (the rules and the map) and its reference `docs/arch/README.md`.
- `docs/archive/rework-2026-11-30.md`: the old notes, not kept — a decision's text and reasons by its number.

## Now (2026-12-03, 07:30 UTC)
- `origin/rework`: 079 is live (`970920b`, run `1n81`, up since 12-03 07:21; `stage.json` read whole, `buy`
  with it). Written and not run: **080 (first the level; the outlook and the digest checked)**.
- **The outlook and the digest were down for the night** (the outlook's child "exited with 1" at 00:30, 03:30 and
  06:30; no digest run after 12-02 22:05 UTC, no file for 12-03): the working tree's `node_modules` was removed
  during the evening's work and is back (Alex, 12-03). The outlook is running since 07:21; the digest's next run is
  08:05 — 080's A checks both. The night was read from `logs/journal/` and `logs/world/`.
- **The night on 078**: quiet. First 48 (04:44; 32 h to 50), Fifth 47 (38 h); Second 35 (woodcutting 44), Third 31
  (fishing 34, cooking 45, alchemy 46), Fourth 32. No worker left its lane for coins; Fourth mines the gold of
  jewelrycrafting 37 → 38 and weaponcrafting 32 → 33 (Gold Swords). Points 56. Gold 42.4k, 33 slots free.
- **The raid's kit for tonight** (the bank at 00:00): Enchanted Potions 13 of 14 (Third spent one at 06:49 on the
  way to the mushrooms, 195 more being gathered; salmon 43), Greater Health 60, Health Splash 609, Health Boost
  232, one aura rune (the second at 45,000 banked).
- **079 as built**: an event's fight has its stock (`eventStocks`: the potions a capped fighter's plan names, for a
  spawn's hour, a worker's need); the hunter keeps the workers out only while free to come; the digest reads the
  cap's whys; a stage's `buy`.
- **079's road: 88 points on 12-16** (078's 89). The emperor 248 kills (078: 23), the Malefic Cloth 2 from 12-05
  and 9.9 at the end; but gearcrafting 40 and the platelegs on 12-14 (078: 12-08), weaponcrafting 39: the 50s'
  coins for the Bloodblade and the Cultist Hat went before the gate's gold. Second 77 h on the stocks (Maple Sap);
  668 of 974 Small Health Potions were drunk in other fights. The cloak is never made in a road: its Enchanted
  Fabric is the raid's coin and the forward model plays no raid. The forward model is 1.9 times slower (801 s).
- **`stage.json` (07:30)**: stage 5 has `buy` (two Mithril Rings, 20,000 each at most, once a Cultist Cloak is
  held — **none is on the exchange since 12-02 08:17**); its_malefic is off stage 5's list (24 shards are about 30
  spawns; listed, it asks the spawn's potions every time).
- **The kit's order** (078 D): the platelegs (gearcrafting 40) → the emperor's Malefic Cloth and the raid's fabric
  → the Cultist Cloak → the lab → the Dark Essence → the rings. The lab's door (079): cloak + the pair of rings
  95.8% with the brewed potions (64.5% without), cloak + Bloodblade + platelegs 76–78%, all three 100%.
- **The raid** (069, 075): the Enchanted Fairy, Tue Thu Sat Sun 21:00 UTC until its pool is empty; about 950 XP a
  member a fight; a coin a 5,000 damage (25 a window; a fabric costs one); the queen's 3 points at 75 won fights.
- The points left at the cap: `tasks/074-stage-5-rehearsal.points.md`.

## Next
- **Alex**: 080 and a restart — before 20:00 UTC or after the raid's window.
- **Thu 12-03 21:00 UTC (the pull 20:45), the first window**: the experiment — the potions a raid fight, the
  simulator's p against play, the coins a window. An evening look before it: 14 Enchanted Potions, the second rune.
- **080**: the outlook's child and the digest's hourly run; at the cap a listed piece asks only its gate until its
  craft level stands (an event's drop at its spawn excepted); the stock as large as its demand and not drunk
  elsewhere; the brewed potions in the event monsters' pools only.
- **Then no planner task until the cap is played** (Sat 12-05) and the window's numbers are in: four tasks in a
  day moved the model's 14 days from 86 to 88–89; the next step is read from play.
- After that, by what play shows: the raid's coins in the forward model (a road cannot make the cloak without
  them); a boss farmed at the cap for the third's XP and a listed drop, `party.third` as a list (074 D.3); buy
  orders on the exchange for the event drops and the rings (the engine only takes sell orders).
- After the first window: Enhanced Health and Air Res in the raid's kit (073.2); a slot left empty (075.3); the
  vendor's other runes. Then package 5 (the island, the layers, `use`) and the level-45 pieces.
- Stage 5's old pieces that may leave the list (077 C): gold_sword, gold_shield, conjurer_skirt,
  greater_dreadful_staff, flying_boots, stormforged_armor, topaz_amulet, dreadful_shield — no slot is freed by it.
- Left by the reports: 070 a pulled member's why; 063's half-bag threshold. The rest: `docs/parked.md`.

## Waiting for an answer
- Nothing is asked of Alex now. Told on 12-02 and 12-03, his to strike: at the cap the fighters hunt the crafts'
  drops, go to the events, work tasks and take the gate's gathers; the kit of 40 comes before "everything at 50"
  and takes about two weeks by the road; coin recipes are trained; the second aura rune (25,000); its_malefic waits
  for the kit.
- 079's five decisions are the chat's: 1, 2, 3 and 5 are 080's; 4 (the raid's coins in the model) waits for play.
