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
  crafts to 40 and the level-40 kit, then the elites, the lab and Rosenblood; the crafts 40 → 50 beside it, the
  level-50 resources after (Alex, 12-04).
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

## Now (2026-12-13, 08:30 UTC)
- `origin/rework`: **104 is live** (`9b20b64`; Alex restarted 12-13 08:02 UTC; the five running, no error). 80
  points. The bank 190 slots (47 free); gold 157,011; the next expansion 448,000, above Alex's cap: nothing is
  saved for it.
- **The island is on** (the chat, 12-12 22:14 UTC): stage 5 lists `secure_the_island` and carries
  `"alone": { "sea_marauder": ["greater_health_potion"] }`. 103's rehearsal: done 12-19 (6–7 spawns of Attacking
  The Island, ≈8 kills each, First 89.5% and Fifth 88.8%), ≈620 of the 746 Greater Health (the raid's next
  window keeps its 3), Third brews 74 Minor and 100 Small Health once, fares ≤ 26,000; the crafts lose nothing.
- **The night of 12-13** (on 103): no block, 1,941 fights and one loss; no Attacking The Island spawn yet (the
  outlook of 07:27 UTC: the island 12-21, 99 points by 01-03, 103 before: 105 A.4). The raid: 12-13 21:00 UTC.
- **Alex is back (12-12)**. His Priorities stand as set 12-08 (a day's gold 30,000, the market 25,000, an expansion
  at most 250,000). Off stage 5 still: the four master_, the skins' and horns' bids, `blood_of_the_cursed`.
  The second Mithril Ring was bought 12-12 (12,000).
- **The mushrooms** (12-11 00:01–00:40 UTC): `enchanted_mushroom` stood on `drop` (the watch's entry of 12-09;
  332 destroyed), its tile behind a 5,000 fare; three trips, 15,000 gold, two deletes of 4 (the first of 4 banked
  before), one batch of 8 potions that took 4. Off `drop` and in `watch/keep.json` since 12-12 18:59 UTC; the
  engine's part is 102's A and B.
- **The crafts**: weaponcrafting 46 (3.8 days to 50 on 54k XP a day), gearcrafting 48, jewelrycrafting 41 (the
  ring in `train` since 12-13 08:29 UTC, Alex's yes: ×22 to 42). The Bandit Camp of 12-12 22:53 banked 118 Lizard Eyes: the platelegs' road to 50 is covered, 104's
  shield is not taken. **Mithril Ore is every craft's pace** (3,819 gathers short for
  gearcrafting 48 → 49; the ring's road 17,375): Fourth mines alone, Fifth between its kills since 104; Second
  (mining 26) stood on the fallback 91% of the night, Third (27) 73%; 26,556 Maple Wood banked.
- **The fleet**: First and Fifth 50 (their tasks 6–20 h a day, the trainings' kills); Second 40; Third 35; Fourth
  38. Fifth's Mithril Helm waits for Silent Night (3 Echoless Bat Wings) and 5 Jasper Crystals.
- **The exchange**: the stale orders stepped down 12-13 (Lizard Skin 100 at 100 + 446 banked, the capes 100 at
  56, the planks at 40); Cyclops Eye ×39 went at 10 again (its `min` 7 is too low; none banked).
- **The bank watch is paused** (Alex, 12-13; its scheduled task disabled, not deleted): 13 runs from 12-10 added
  one offer; 47 slots free. The chat reads the bank at its checks.
- Not repaired, named: a kill step's hours carry the potions' chain (094); a raid step ended empty is blocked
  6 h (098); a delete's "frees" can count a slot a running step holds (101).

## Next
- **The island's bank opens ≈ 12-21**: then Master Miner and Lumberjack go on the list (4,000 gold of fares for
  4 points, 104). Fisherman and Alchemist not yet (104's decision 3: fares 58,000 and 36,000 while `COOK_HOME`
  calls Third home). Then `blood_of_the_cursed`.
- `enchanted_mushroom` may leave `watch/keep.json` once F has run a day.
- **Then the second raid** (Alex, 12-12: what can be done there): a read-only task — what the game lists, its
  boss, the way in, the rewards.
- **Task 105 is written** (`tasks/105-ore-eyes-ahead.md`), to run 12-13: A the ore the three roads take and who
  could mine it; B a worker's filler hours level mining (only if a craft is at 50 a day sooner); C a spawn
  asks a listed training's drop to the stage's number; D a training's kills ahead before the task, and one drop
  on two listed recipes. The ring's road: ≈14 days (104 A). `gateOrder` serves the ring before the axe:
  weaponcrafting 50 may slip a day or two (not modelled; one line turns it).
- After them: at the cap the stage's `pieces` asked for themselves (080's decision 1), the raid's coins in the
  forward model (the fabric, the rune at 150); a boss farmed at the cap; `party.third` as a list (074 D.3);
  `RAID_WAYS` and the members' bags (082.1; 12-10 used 3 ways); the small pearls traded for perfect pearls.
- Stage 5's old pieces that may leave the list (077 C): gold_sword, gold_shield, conjurer_skirt,
  greater_dreadful_staff, flying_boots, stormforged_armor, topaz_amulet, dreadful_shield.
- Left by the reports: 070 a pulled member's why; 063's half-bag threshold; 080.4. The rest: `docs/parked.md`.

## Waiting for an answer
- Nothing is asked. 12-13 (Alex): the ring's road yes; the bank watch paused. The Master Fisherman and
  Alchemist (asked 12-12) wait for the island's bank.
  12-12 (Alex): the bank to 190 (done); after the repairs the island (on), then the second raid; the island
  may drink the raid's Greater Health; Lizard Skin's `min` 95.
- 12-08, 12-07 (Alex): the skins' and horns' bids off; the master_ off until the island's bank; the ring `buy`
  stays; no planks are bought. Earlier ones: `docs/decisions.md`.
- 082's decisions are the chat's: 1 — `RAID_WAYS` stays 6 until the windows are read; 2 — no plan without a short
  potion is searched; 3 — `potSec` keeps 072's price.
