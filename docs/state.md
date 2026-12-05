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

## Now (2026-12-05, 11:20 UTC)
- `origin/rework`: **086 is live** (`d955b87`, `irxg`, up 16:43 UTC 12-04, no restart since). **087 is written**
  (`tasks/087-emperor-food-gates.md`), not run.
- **The fleet at 10:47**: First and Fifth 50 (Fifth since 12-04 19:38; stage 5), 60 points, 22nd; Second 36
  (weaponcrafting 36, woodcutting 46), Third 32 (gearcrafting 38, fishing 39, cooking 47, alchemy 50), Fourth 35
  (jewelrycrafting 39, mining 46). Gold 68.1k; 17 slots free of 170 (the next 224,000). The night: 3,358 fights, none
  lost, no stall, one block (a gold bar order gone).
- **Near**: king_of_the_goblins 145 of 150, professional_lumberjack 5,632 of 6,000, professional_miner 4,185,
  crafted_with_honor 162 coins short. The outlook: 93 by 12-26 (96 at 02:45).
- **The raid's kit** for 12-05 21:00 UTC: Greater Health about 790 of 794, Health Splash 1,367 of 1,366 or 1,549 (the
  plan still flips; the nettle for the last 182 gathered at 09:36, not brewed at 10:12); nothing asked at 10:04.
- **The emperor was not fought** (12-04 23:13 UTC): "gate: no admitted win" for all five for 43 minutes. Its stock
  (Enhanced Health Potion ×200, 0 held) took the 50s' chickens and was never brewed; from 07:00 UTC 12-05 nothing
  names it. cult_destroyer 0 of 1. 087 A.
- **A member's food**: at the ogre's spawns First went with 16 Cooked Wolf Meat, then 2 Cheese, and rested 37% of the
  hour, with Cooked Bass banked. 087 B.
- **The crafts** (the board read 12-05, 132 reads): the steep lines of the Roads view are a stock crafted in one
  sitting, on our recipes (ShadyBliss 31 → 40 on 222 Elderwood Staffs); a level-30 recipe pays 1,220 XP a run from 31
  to 41, a level-40 one about 1,800, a level-45 one about 1,950. Our craft XP a day (85k) is the first six's (52k to
  120k). To 40 we lack 23 runs (jewelry), 52 (gear), 97 (weapon); then 113 runs for 40 → 45 and 130 for 45 → 50, a
  craft. The board's crafts at 40–44 stand there 5 to 12 days: the level-40 recipes ask drops of monsters of 35–45
  (ours today: the hellhound and the orc "no source of ours"). 14 of the 21 accounts above us have one crafter.
- **The first window (Thu 12-03)**: 2 fights, both won; First drank 21 and 24 Greater Health; 4 Enchanted Coins, the
  queen 2 of 75.
- **`stage.json`, 12-04 12:45 UTC**: the three event achievements on stage 4; cultist_hat off stage 5's pieces;
  shining_secrets, adamantite_mastery and catch_and_cook off its list; the four master_ stay.
- The kit's order (078 D): the platelegs → the emperor's cloth and the raid's fabric → the cloak → the lab → the
  rings. The points left at the cap: `tasks/074-stage-5-rehearsal.points.md`.
- **The raid** (069, 075): the Enchanted Fairy, Tue Thu Sat Sun 21:00 UTC until its pool is empty; a coin a 5,000
  damage; the queen's 3 points at 75 won fights.

## Next
- **087** (Alex, 12-05: one task): A the emperor's spawn is fought — the stock's cause found, a capped fighter a
  member at the floor or a stock asked, never silent; B a member's food from the bank's best; C `gateOrder`, the
  fleet's free hands on one craft's gate at a time; D the road past 40, read. **After its report the chat adds to
  stage 5: `"gateOrder": ["jewelrycrafting", "gearcrafting", "weaponcrafting"]`.** A restart then, not inside a window.
- **Sat 12-05 21:00 UTC (the pull 20:45) the second window, Sun 12-06 the third, then 12-08 and 12-10.** To read: the
  fights a window, the Greater Health a fight, the top-up (`equip … quantity` on (−4, 10)), "the kit: …" with no
  `block`, the coins. **After 12-10 the raid is read with Alex**: every fight, or the 25 coins.
- After 087 and the weekend's windows: at the cap the stage's `pieces` are asked for themselves (080's decision 1;
  its_malefic then leaves the list), with the raid's coins in the forward model; D's table says whether a stock for
  40 → 45 is laid in ahead.
- Then: a boss farmed at the cap for the third's XP and a listed drop; `party.third` as a list (074 D.3); buy orders
  on the exchange and the kit's surplus sold there — a Jasper Crystal sells at 5,000 (18 trades a week).
- After the windows: `RAID_WAYS` and the members' bags (082.1); a slot left empty (075.3); the vendor's runes; the
  Enchanted Rune. Then package 5 (the island, the layers, `use`), the 45 pieces.
- Stage 5's old pieces that may leave the list (077 C): gold_sword, gold_shield, conjurer_skirt,
  greater_dreadful_staff, flying_boots, stormforged_armor, topaz_amulet, dreadful_shield.
- Left by the reports: 070 a pulled member's why; 063's half-bag threshold; 080.4 the executor counts the bank alone
  for a stocked potion. The rest: `docs/parked.md`.

## Waiting for an answer
- Nothing is asked of Alex now. His words of 12-04: the gold floor is 5,000 with named reserves; no hard ban on coin
  materials; the rings stay after the cloak (no raid piece); three fighters are enough, not five; the level-50
  resources wait; the raid — every fight, read again in a week. Of 12-05: the crafts go to 40 one at a time.
- 082's decisions are the chat's: 1 — `RAID_WAYS` stays 6 until the weekend's windows are read; 2 — no plan without a
  short potion is searched; 3 — `potSec` keeps 072's price; 4 — `potions`: now 083's question.
