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

## Now (2026-12-12, 20:30 UTC)
- `origin/rework`: **102 is live** (`5f3d4f1`; Alex restarted 12-12 20:20 UTC; the five running, no error). 80
  points. **The bank is 190 slots** (bought 20:26 UTC for 224,000 by the stage's `bank.slots`; 143 codes, 47
  free); gold 123,389; the next expansion 448,000, above Alex's cap: nothing is saved for it. The raid's next
  windows: 12-12 and 12-14, 21:00 UTC.
- **Alex is back (12-12)**. His Priorities stand as set 12-08 (a day's gold 30,000, the market 25,000, an expansion
  at most 250,000). Off stage 5 still: the four master_, the skins' and horns' bids, `blood_of_the_cursed`,
  `secure_the_island`.
- **102 as built** (its report): A a `drop` code is kept while any character's need asks it (the way in was the
  brewer's need alone: First and Fifth deleted what Third had banked); B the way in's leaf behind a fare is
  gathered for the windows left, a bagful a trip (108 for 37 windows); C `bank.slots`; D an offer unsold 48 h is
  taken back and offered again, 10% under ours at least, never under its `min` ("stale at its min …" where it
  stands; no tax at the exchange); E `bidsOf` counts a recipe only where it gives XP; F the watch's "cheap" knows
  a fare and a way in's ingredient. To watch: the offers stepping down one an hour (Iron Bar 240 → 200 first).
- **The mushrooms** (12-11 00:01–00:40 UTC): `enchanted_mushroom` stood on `drop` (the watch's entry of 12-09;
  332 destroyed), its tile behind a 5,000 fare; three trips, 15,000 gold, two deletes of 4 (the first of 4 banked
  before), one batch of 8 potions that took 4. Off `drop` and in `watch/keep.json` since 12-12 18:59 UTC; the
  engine's part is 102's A and B.
- **The raid of 12-10**: 5 fights of 5 won (098 holds), 14 enchanted coins, 2 bags of gold; the window closed in
  15 minutes (the server's kill). The kit is sized for 14 fights; the potions keep.
- **The crafts**: weaponcrafting 45 (the Mithril Axe; Fourth's ore is the pace: 55k XP a day, 4–5 days to 50),
  gearcrafting 47 (1–2 days), jewelrycrafting 41 (not listed in `train`: the ring's bat hearts, 095), fishing 50.
  Second stands on the fallback 90% of its hours, waiting for bars.
- **The fleet**: First and Fifth 50 (their tasks 6–20 h a day, the trainings' kills); Second 40; Third 35; Fourth
  38. Fifth's Mithril Helm waits for Silent Night (3 Echoless Bat Wings) and 5 Jasper Crystals.
- **The exchange**: about 8,600 gold in three days; the orders stand (the bars, Skeleton Bone 64 + 248 banked,
  Lizard Skin 100 + 352 at its `min` 112 with the trades at 100–109, the capes 92 + 140). Cyclops Eye went at 10
  on 12-12 (55 before; its `min` 7 is too low).
- **The island** (095): its bank opens on `secure_the_island` (50 Sea Marauders); won only with the raid's Greater
  Health (≈ 710) or every 40s piece (56%). With the bank open the two master_ cost 20,000 of fares, not 106,000.
- Not repaired, named: a kill step's hours carry the potions' chain (094); a raid step ended empty is blocked
  6 h (098); a delete's "frees" can count a slot a running step holds (101).

## Next
- **Task 103 is written** (the island; `tasks/103-island.md`), to run 12-13: a stage's `alone` lets a fight alone
  drink the party's Greater Health against the Sea Marauder (Alex, 12-12: yes; 757 banked, the raid's window of
  12-10 drank 1), the Minor Health as the brewer's need, a 14-day rehearsal. **After its report the chat lists
  `secure_the_island` and writes `alone`**; the four master_ the day the bank opens; then `blood_of_the_cursed`.
- Lizard Skin's `min` is 95 since 12-12 20:32 UTC (Alex; 112 before, the trades at 100–109).
  `enchanted_mushroom` may leave `watch/keep.json` once F has run a day.
- **Then the second raid** (Alex, 12-12: what can be done there): a read-only task — what the game lists, its
  boss, the way in, the rewards.
- **The gold** (Alex, 12-12: other purchases now): to weigh with prices — bat hearts for the Mithril Ring
  (jewelrycrafting), mithril ore or bars for weaponcrafting's last levels, the Jasper Crystals; `bids` only after E.
- After them: at the cap the stage's `pieces` asked for themselves (080's decision 1), the raid's coins in the
  forward model (the fabric, the rune at 150); a boss farmed at the cap; `party.third` as a list (074 D.3);
  `RAID_WAYS` and the members' bags (082.1; 12-10 used 3 ways); the small pearls traded for perfect pearls.
- Stage 5's old pieces that may leave the list (077 C): gold_sword, gold_shield, conjurer_skirt,
  greater_dreadful_staff, flying_boots, stormforged_armor, topaz_amulet, dreadful_shield.
- Left by the reports: 070 a pulled member's why; 063's half-bag threshold; 080.4. The rest: `docs/parked.md`.

## Waiting for an answer
- Nothing waits for Alex. 12-12 (Alex): the bank to 190 (done) and no more saved for it; after the repairs
  (102, done) the island (103), then the second raid; the island may drink the raid's Greater Health.
- 12-08, 12-07 (Alex): the skins' and horns' bids off; the master_ off until the island's bank; the ring `buy`
  stays; no planks are bought. Earlier ones: `docs/decisions.md`.
- 082's decisions are the chat's: 1 — `RAID_WAYS` stays 6 until the windows are read; 2 — no plan without a short
  potion is searched; 3 — `potSec` keeps 072's price.
