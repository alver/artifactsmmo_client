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

## Now (2026-12-09, 11:00 UTC)
- `origin/rework`: **098 is live** (`e3ee883`; up 10:20 UTC 12-09, no error, the five running). 78 points
  (`clean_the_lab` +3, 12-09 00:19). The raid's next window: 12-10, 21:00 UTC (the pull 20:45).
- **The raid of 12-08 was lost: 0 fights.** Fourth's raid set holds the Obsidian Battleaxe (`inventory_space` −25):
  the take was sized for a bag of 207, the bag in the set is 182; the withdrawal filled it and `runParty` ended the
  party on "bag is full" at 20:52, every step "ended empty", the raid blocked to 00:00. 12-06 passed by 4 units.
  **098 repaired it**: a bag is counted in the plan's set, a take leaves a unit free and the way in goes first, an
  end keeps its reason ("ended empty: <reason>"). Today's kept plan gives the splash to First ("in a bag of 213").
- **Alex is away 12-10 → 12-14** (the computer on, nobody watching): the fleet plays quietly. Priorities as he set
  them 12-08: a day's gold 30,000 (`goldDay`; the raid and an expansion apart), the market 25,000 a day, an
  expansion at most 250,000. The four master_, the skins' and horns' bids, `blood_of_the_cursed` and
  `secure_the_island` are off stage 5 until he is back.
- **The bank** (162 of 170 codes, 11:21): Alex, 12-09 — what the road needs nowhere and is had again in minutes
  is destroyed, no stock for the offerings. The chat named the codes (101's file); dropped, they are
  deleted at once and the expansion to 190 (224,000; 129k banked, 45,000 a day in) is no longer due: its reserve
  drops, the gold stays. Unmarked, it is bought about 12-11/12-12. One Mithril Ring was bought 12-09 01:36 (Fifth
  wears it); the second may follow (Alex allowed the pair).
- **`train` (since 12-08 18:10)**: gearcrafting 40 → 43 in the night (Mithril Platelegs; past 43 the Bandit Camp's
  Lizard Eyes — the 50s went to the camp of 08:23 — and Vampire Teeth, Demoniac Dust). Weaponcrafting 40 → 41: 9
  runs in 15 h, Second on the fallback (maple) meanwhile — the 50s' hours went to tasks' coins, the events and
  gearcrafting's kills; 095's "50 in six days" looks short. Jewelrycrafting 41, no XP (the picker's). Fishing 49.
- **The fleet, 08:50**: First and Fifth 50 (both in the Cultist Cloak, Mithril Platelegs, Mithril Shield); Second 39
  (weaponcrafting 41, woodcutting 50); Third 34 (gearcrafting 43, cooking 50, alchemy 50, fishing 49); Fourth 37
  (jewelrycrafting 41, mining 50).
- **The lab is clean**; Rosenblood's room is open (`blood_of_the_cursed` waits for Alex). The emperor's event of
  12-09 05:11: First and Fifth 148 fights, 3 Malefic Shards (`its_malefic` asks 20).
- **The island** (095): its bank at (−2, 19) opens on `secure_the_island` (3 points: 50 Sea Marauders). Nobody wins
  it by the rules that stand: 97% only with the raid's Greater Health (≈ 710 of 758 banked), every 40s piece made:
  56%. With the bank open the two master_ cost 20,000 gold of fares, not 106,000.
- Not repaired, named: a kill step's hours carry the potions' chain (094); `bidsOf` counts runs past the ten-level
  cut (095); the expansion's reserve drops at 10 free slots (above); a raid step ended empty is blocked 6 h (098
  leaves it: a retry can drink a teleport a try).

## Next
- **12-14, Alex back**: the four days are read (the digest's days, the day's gold, the raids of 12-10 and after:
  the fights a window, the coins — the fabric, the rune at 150; the expansion; weaponcrafting's pace); the island
  (Greater Health for the Sea Marauder, or the kit brewed deeper), the four master_ with it; `blood_of_the_cursed`.
- **Then, a repairs task**: `bidsOf`'s count before a skin or a horn goes back on `bids`; a kill step's hours
  without the potions' chain; the expansion's reserve once due. After it: at the cap the stage's `pieces` asked for
  themselves (080's decision 1), the raid's coins in the forward model; a boss farmed at the cap; `party.third` as
  a list (074 D.3); the kit's surplus and the trained pieces sold on the exchange.
- After the windows: `RAID_WAYS` and the members' bags (082.1); a slot left empty (075.3); the vendor's runes.
  Then package 5 (the layers, `use`), the 45 pieces.
- Stage 5's old pieces that may leave the list (077 C): gold_sword, gold_shield, conjurer_skirt,
  greater_dreadful_staff, flying_boots, stormforged_armor, topaz_amulet, dreadful_shield.
- Left by the reports: 070 a pulled member's why; 063's half-bag threshold; 080.4. The rest: `docs/parked.md`.

## Waiting for an answer
- Nothing is asked. 12-09 (Alex): 098 run, the service restarted; the second ring is left to be bought.
- **100 is live** (`d9ccbcb`, restarted 12-09 14:39 UTC; stage 5's `offers`: the three bars). **101 is written,
  not run**: the stage's `drop` list replaces Alex's marks (12-09: he is out of that loop), the Bank tab only
  informs; a restart, then the chat writes `drop`. 099: superseded.
- 12-08 (Alex): the skins' and horns' bids off; the master_ off until the island's bank; the bank to 190; a
  day's gold 30,000; no daily watch from the chat. 12-07: the ring `buy` stays; no planks are bought. Earlier
  ones: `docs/decisions.md`.
- 082's decisions are the chat's: 1 — `RAID_WAYS` stays 6 until the windows are read; 2 — no plan without a short
  potion is searched; 3 — `potSec` keeps 072's price.
