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

## Now (2026-12-18, 07:30 UTC)
- `origin/rework`: S10-04 is its top; S10-03 is live (`f62c89d`, run `5gfc`, up since 12-17 17:15 UTC). 107 points
  (12-17: master_miner, shining_secrets, adamantite_mastery, the_worm_turns); the bank 190 slots, 28 free; gold ~428k;
  the next expansion 448,000.
- **Backpacks for First and Fifth** (Alex, 12-15): the merchant's 50,000 each, outside the day's gold (113, live);
  not bought (no Nomadic Merchant since 12-14). **The portal's obsidian** (118, live): 406 pieces at 350 reserved
  (142,100); no Gemstone Merchant since 12-16 17:22 UTC.
- **The fleet**: First, Second (12-17) and Fifth 50; Fourth 43; Third 37 (the kitchen; `lone` 4 h a day, 115).
- master_fisherman: Third on the island's swordfish between its kitchen's hours; due ~12-18 19:00 UTC.
- **The crafts**: gearcrafting 50 (12-15); weaponcrafting 46 since 12-13 (~17 days at the pace); jewelrycrafting 46
  (12-18; ~60k XP a day, 50 by ~12-21: the capped fighters hunt the Mithril Ring's Bat Hearts, Dark Essence, Ore).
- **The stage's lists**: `party.third` `["Second", "Fourth"]`, `raidThird` Fourth; adamantite_mastery,
  shining_secrets (Fourth on its Alexandrite), the_worm_turns, around_the_world (4 of 6); written 12-17:
  master_lumberjack, palm_paradise (116 F), making_a_nether_portal with `merchant` piece_of_obsidian (118).
  `alone.grimlet`, `alone.sea_marauder`. Off stage 5: master_alchemist, the skins' and horns' bids.
  `drop` lost red_cloth on 12-14 (a fourth Cultist Cloak asks it).
- Alex's numbers are `stage.json`'s `priorities` (a day's gold 30,000, the market 25,000, an expansion at most
  250,000), changed on his word only; a control ever needed is a field there (Alex, 12-14).
- The exchange: the capes sell at 56; the gold bars and bones stand stale. The bank watch is paused.
- **112**: the Duskworm won 12-17 12:17 UTC (First, Second, Fifth, one fight). The raid of 12-17: 5 of 5, the
  instance ended 21:15 (15 coins); next 12-19 21:00 UTC.
- **117**: an island gather is priced from the island's open bank; `short` stands ahead of `need`, its window
  stage 5's `short` 12; `isle` holds its gather leaf; the farm pulls no third off a `short` or tolled step.
- Blocked to 12-19: `kill:rosenblood` for the farm's three (forecast 94%, won 1 of 4; 12-16 played its 76%) and
  `kill:bat@Fifth` (four losses that were a 502 minute's empty answers, 03:39 UTC) — both 119.
- Not repaired, older: a kill step's hours carry the potions' chain (094); a raid step ended empty is blocked 6 h
  (098); a delete's "frees" can count a slot a running step holds (101).

## Next
- **119** (written 12-18): a bad answer (5xx, no JSON) is retried, never an outcome — no loss without a fight, the
  digest counts it; the party's forecast against play (Rosenblood 12-16/12-18, the priestess 12-15: 6 of 13 at 79%).
  Restart after it, not 20:30–22:15 UTC on 12-19.
- Watch: the backpacks; the Gemstone Merchant; Third's fares in the day's gold (27,000 on 12-17).
- **The gate** (7) is not listed (Alex, 12-15: ok) — the worm is won and Second 50: asked again once Fourth is 50.
  The empress (sands_of_power 3, around_the_world's last kill) asks the 50s' kit (111 C.4).
- **The stage's line to write** (116 F): master_alchemist once master_fisherman is done (~12-18 19:00 UTC).
- **The second raid** (114; king_of_the_sun 5, ultimate_rune 4) is put off (Alex, 12-16) until the level-50 kit
  cuts the dragon's potions: a `sonnengott_key` a member an entry, 40–55 h of potions a key (`decisions.md`).
- **118** (live): the stage's `merchant` line. Next: the potion `use` path (art_of_teleportation, the Sandwhisper
  Potion as the island's way), then the Sun's key as a way in (potion_brewer; 114 E).
- **Third's combat** (Alex, 12-16: bit by bit): 115 is live, stage 5's `lone` `{ "Third": 4 }` (115 E: Third 50
  about 01-13, the points unmoved; 8 h: 01-01, a point later).
- After them: at the cap the stage's `pieces` asked for themselves (080's decision 1), the raid's coins in the
  forward model (the fabric, the rune at 150); `RAID_WAYS` and the members' bags (082.1); the small pearls
  traded for perfect pearls.
- Left by the reports: 070 a pulled member's why; 063's half-bag threshold; 080.4. Else: `parked.md`.

## Waiting for an answer
- Nothing is asked. 12-16 (Alex, on 116): the portal's obsidian is bought (143,500 for 2 points, outside the
  day's gold, beside the backpacks' 100,000); the teleport potions may be bought (19,400).
- 12-16 (Alex): the Sun's raid put off; Third is levelled bit by bit (an hour of its fish saves the eaters about an
  hour of rest: the fighters rest for its lone hours; no bids for raw fish — none stands on the exchange).
- 12-15 (Alex): the backpacks (113); the gate not now. 12-14: a spawn's take has no cap of its own; the workers'
  food bought inside the day's ceilings; the page's controls out (109). 12-13: the ring's road; the bank watch
  paused; the farm's potions bought.
- Earlier: `docs/decisions.md`.
- 082's decisions are the chat's: 1 — `RAID_WAYS` stays 6 until the windows are read; 2 — no plan without a short
  potion is searched; 3 — `potSec` keeps 072's price.
