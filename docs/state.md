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

## Now (2026-12-08, 11:00 UTC)
- `origin/rework`: 093 is live (`819d3f9`, `ark1`, up 15:36 UTC 12-07). **094 is done and waits for its restart**
  (Alex's; not 20:30–22:15 UTC on a raid's day). The raid's windows: 12-08, 12-10, 21:00 UTC: the plan 100%, the
  kit held (Greater Health 758, splash 1,012, Air Res 25, Enchanted Potion 11), 41 coins.
- **Alex is away 12-10 → 12-14** (the computer on, nobody watching): the fleet plays quietly — the four master_
  are off stage 5's list until the island's bank is open, the skins' and horns' bids are off, the exchange's purse
  goes to 20,000 a day and `goldDay` (096) to 20,000 (both his, Priorities). 095's switches (`train`,
  `secure_the_island`) are the chat's: `train` on after its report, the island's event only on a convincing table.
- **The fleet, 10:50**: 71 points; First and Fifth 50, on their tasks; Second 39 (weaponcrafting 40, woodcutting
  50); Third 34 (gearcrafting 40 since 00:13, now on the Mithril Platelegs; cooking 50, alchemy 50, fishing 46);
  Fourth 37 (jewelrycrafting 41, mining 50). Gold 32k (77.7k at 00:00: the purse 49,907 on skins and horns by
  01:20, the island's fares 2,000 a bag). The next expansion 224,000, `expansionCap` 120,000.
- **The bank is full** (167–170 codes of 170 since 09:06): with no slot free no step that brings a new code is a
  candidate — the rings, the sword's crystals, the cloak's 2 Enchanted Fabric, the cloak, the Diamonds wait.
  Nothing is left to tidy: slots come from Alex's marks (18 codes named to him 12-08), `sell`, or the cap.
- **094's findings**: a craft, a purchase and a bid looked for their place by a free route from the character's
  tile, so a worker on the island had the island's bag alone (now it decides as at its bank); a measured gather
  behind a fare was 0 hours and the road freed Fourth at once (repaired: 1.6 h); the Diamonds' two crafts were
  priced from the field (now rule `short`); the Stage card's needs follow the works; a place behind an
  achievement not done is no place (Rosenblood). Not repaired: a kill step's hours carry the potions' chain
  (First's hellhound 1,398 s a win against 128 run; ≈ 30 lines, the next repairs task).
- **The island**: its bank at (−2, 19) opens on `secure_the_island` (3 points: 50 Sea Marauders, the event
  Attacking The Island; level 45, 2,900 HP, fire 190 + air 190). The code takes no conditional bank and an event
  behind a fare has no members (095). 094's road: about 190,000 gold of fares in 7 days for the master_.
- **The board's crafts 40 → 50** (`logs/board/counters/counters.md`, 23 of 57 accounts): weaponcrafting on
  mithril_pickaxe, mithril_axe, mithril_gloves; jewelrycrafting on mithril_ring; gearcrafting on mithril_platelegs
  (6 of 7) — no coins; 3 Dark Essence a pickaxe, axe or ring (093 F: 18–28 h of a 50 a level; 087 D: the
  platelegs 8.4–13.6 h).
- **The lab** (093): the alchemist: the cloak alone 0%, with the pair of rings 81–88% (the `buy`: two Mithril
  Rings, at most 20,000 each, once the cloak is held). Rosenblood's room opens on `clean_the_lab`.

## Next
- **096 (written 12-08; before Alex leaves)**: `goldDay`, one ceiling on a day's gold, the raid apart; the
  fallback pays no fare; what still pays a fare. Then Alex sets 20,000 in Priorities.
- **095 (written 12-08)**: D — a stage's `train`, the gearcrafting table; E — the Sea Marauder's table, an event
  behind a fare, the island's bank. After its report the chat writes `train` (the board's recipes unless the table
  says otherwise); `secure_the_island` and the four master_ come back with the island's bank.
- After 094's restart the chat puts `blood_of_the_cursed` back on stage 5's list.
- **12-14, Alex back**: the four days are read (the digest's days, the day's gold, the raid 12-10 and after: the
  fights a window, the coins — the fabric, the rune at 150); the expansion (224,000) against the gold saved.
- **Then**: a kill step's hours without the potions' chain; at the cap the stage's `pieces` asked for themselves
  (080's decision 1), the raid's coins in the forward model; a boss farmed at the cap; `party.third` as a list
  (074 D.3); the kit's surplus and the trained pieces sold on the exchange.
- After the windows: `RAID_WAYS` and the members' bags (082.1); a slot left empty (075.3); the vendor's runes.
  Then package 5 (the layers, `use`), the 45 pieces.
- Stage 5's old pieces that may leave the list (077 C): gold_sword, gold_shield, conjurer_skirt,
  greater_dreadful_staff, flying_boots, stormforged_armor, topaz_amulet, dreadful_shield.
- Left by the reports: 070 a pulled member's why; 063's half-bag threshold; 080.4. The rest: `docs/parked.md`.

## Waiting for an answer
- From Alex before 12-10: the restart for 094 (and after 096, 095); the bank's marks; Priorities — the purse
  20,000, then "A day's gold" 20,000. No daily watch from the chat (his word).
- 12-08 (Alex): the skins' and horns' bids off; the master_ off until the island's bank; `secure_the_island` after
  095's count. 12-07: the ring `buy` stays; no planks are bought. Earlier ones: `docs/decisions.md`.
- 082's decisions are the chat's: 1 — `RAID_WAYS` stays 6 until the windows are read; 2 — no plan without a short
  potion is searched; 3 — `potSec` keeps 072's price.
