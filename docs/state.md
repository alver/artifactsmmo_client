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

## Now (2026-12-04, 16:00 UTC)
- `origin/rework`: **084 is live** (`75e63ac`). 085 (the roads, a second session): uncommitted. 086 is written.
- **The fleet at 12:19**: First 50 (grand_master, 59 points), Fifth 49 (50 about 19:30 UTC — stage 5 then); Second 36
  (weaponcrafting 35, woodcutting 44), Third 32 (gearcrafting 37, fishing 37, cooking 46, alchemy 46), Fourth 34
  (jewelrycrafting 39, mining 42). Gold 31.2k; 26 slots free of 170; the five Amulets of the Grand Master are banked.
- **The raid's kit holds the three workers**: Greater Health ×626 asked (136 held of 762), Health Splash ×534 or ×975
  (the plan still flips), the eggs 3,264 actions short — Second on chickens, Third on nettle, Fourth on sunflower,
  First on its Skeleton task. 082 as built: a potion a proc, the stock a window of 33 fights, a take in the slot and
  the bag, potions gone end an entry with no block, the kit bought at the salmon's tick.
- **The first window (Thu 12-03)**: 2 fights, both won (11,102 and 10,668 damage); First took 10,812 and 12,507 and
  drank 21 and 24 Greater Health; 4 Enchanted Coins (both cloaks' fabric), the queen 2 of 75.
- **The board, read 12-04** (120 reads, 50 accounts): we stand 22nd to 24th at 59, +17 in a week; the fighters' pace
  is the board's best (90k a day at 40–49). The 21 accounts above: the crafts' medians 40 / 41 / 40 (at 45 or over: 4,
  7 and 2 of them), gathering, cooking and alchemy 50; 17 have three characters at 42+. Worn, by accounts of 49:
  mithril_platelegs 27, mithril_ring 16 (7 bought them), mithril_sword 12, cultist_cloak 12, mithril_shield 10, the
  mithril helm, body and boots 6 to 7, cultist_hat 3. Held by them and not by us: diamond_in_the_sky 20 of 21,
  professional_fisherman 18, cult_destroyer 17, king_of_the_goblins 15, strange_miner 10; a master_ by 2 of 49.
- **Lost under stage 4's list** ("nobody needs it"): the Strange Apparitions of 11-28 and 12-01 (the ore 1,003 of
  3,000 since 11-27), the emperor and the bat on 12-03, the Magic Apparition of 12-04.
- **`stage.json`, 12:45 UTC**: the three event achievements on stage 4; cultist_hat off stage 5's pieces;
  shining_secrets, adamantite_mastery and catch_and_cook off its list; the four master_ stay.
- The skills' order (12-04): gearcrafting 40 → weaponcrafting 40 → fishing 40 (the salmon) → jewelrycrafting 40;
  alchemy and cooking by the raid's brews; mining and woodcutting by the mithril and the maple.
- The kit's order (078 D): the platelegs → the emperor's cloth and the raid's fabric → the cloak → the lab → the
  rings. The points left at the cap: `tasks/074-stage-5-rehearsal.points.md`.
- **The raid** (069, 075): the Enchanted Fairy, Tue Thu Sat Sun 21:00 UTC until its pool is empty; a coin a 5,000
  damage; the queen's 3 points at 75 won fights.

## Next
- **083** (its row 4): the tank's Air Res Potion and a Snakeskin Armor — First 16.3 Greater Health a fight for 23.0,
  98.5%, a window laid in in 4.5 h for 6.0. **084**: the floor 5,000 and named reserves, the purse by worth, a capped
  fighter's coins free, the raid kit's kills the capped fighters'. Its E: the master_ stay (93 points in 14 days
  against 82); the workers keep about 300 fallback hours. **086** (the worth floor), a restart.
- **Sat 12-05 21:00 UTC (the pull 20:45) the second window, Sun 12-06 the third, then 12-08 and 12-10.** To read: the
  fights a window, the Greater Health a fight, the top-up (`equip … quantity` on (−4, 10)), "the kit: …" with no
  `block`, the coins. **After 12-10 the raid is read with Alex**: every fight, or the 25 coins.
- After the cap (tonight): the events attended again (a Strange Apparition: First's mining is 33, the rocks ask 35);
  the amulets worn; the capped fighters' hours by rule.
- The next planner task, unless play says otherwise: at the cap the stage's `pieces` are asked for themselves (080's
  decision 1; its_malefic then leaves the list), with the raid's coins in the forward model.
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
  resources wait; the raid — every fight, read again in a week.
- 082's decisions are the chat's: 1 — `RAID_WAYS` stays 6 until the weekend's windows are read; 2 — no plan without a
  short potion is searched; 3 — `potSec` keeps 072's price; 4 — `potions`: now 083's question.
