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

## Now (2026-12-22, 08:10 UTC)
- Live: run `oj4d`, `b3bb47f` (122), up 12-21 18:45 UTC. 127 points (potion_brewer 12-21). The bank 190 slots, 10 free
  before today's `drop` (+7 codes) and `sell` (Holey Boot); gold 331k. The expansion (448,000): not now — after the
  Empress's diamonds, or sooner when under 5 slots stay free (Alex, 12-22: planned if needed).
- **120** (live 12-21): the stack overflow repaired. A target whose scoring throws is left out as a `defect`, else the
  role's fallback; the watchdog writes `wedge` and exits (4) after 20 min with nobody acting, `serve.mjs` restarts it.
- **The fleet**: First, Second, Fifth combat 50; Fourth 46; Third 43 (the kitchen; `lone` 8 h a day). Every skill at its
  holder's 50 (weaponcrafting 12-22 03:40). Done since 12-18: master_fisherman, catch_and_cook,
  master_lumberjack, palm_paradise, making_a_nether_portal, its_malefic.
- The outlook (12-22): 149 by 01-12 — heartbound 12-23, master_alchemist 12-24, elementary_book 12-25,
  a_favored_champion and pearl_fisher 01-01.
- The raid of 12-20: success; the queen 52 of 75; next 12-22 21:00 UTC. The backpacks (113): First wears one.
- Alex's numbers are `stage.json`'s `priorities` (since 12-22 a day's gold 80,000, the market 50,000 and 30,000 a
  purchase; an expansion at most 250,000), changed on his word only; a control ever needed is a field there (12-14).
- The exchange: the capes sell at 56; the gold bars and bones stand stale. The bank watch is paused.
- Not repaired, older: a kill step's hours carry the potions' chain (094; 123 G); a raid step ended empty is blocked 6 h
  (098); a delete's "frees" can count a slot a running step holds (101); 119 A.5 (a lost answer's action sent again).

## Next
- Watch after 120: any `nostep` storm, `defect`, `wedge`, `server` line; the holidays follow, the service unattended.
- **121** (done 12-21; `docs/strategy/121/`: `open.md`, `road.md`, `weapons.md`, `sun.md`): 25 open, 85 points. The
  phases — 6 (now → ~12-30) the lines of 12-21, up to +25; 7 (→ ~01-10) the Adamantite Sword and the three from the
  bank, then the gate with no potion, heartbound: +12; 8 (→ ~01-25) the Empress, art_of_teleportation: +10; 9 (→ 02-24)
  the Sun from a window ≤ 02-01, magic_power, carnivore: +17. Forecast on time 140–143 / ~162 / ~172 / ~189 by 01-01 /
  01-15 / 02-01 / 02-24 (135 / 148 / 162 / 168 if the gate, the Empress and the Sun slip); silver ~01-08.
- **122** (live 12-21 18:45 UTC): a kill's belt at a monster always up that `alone` names; a `bids` code bought for a
  listed objective (the Lava Fish bought 19:31); `alone` with an empty list = no potion alone there.
- Listed 12-21 (the plan's chat): master_alchemist, potion_brewer, elementary_book,
  corruption_eradicator (to watch); **phase 7 at 19:00 UTC** — `pieces` + the
  Adamantite Sword, White Knight Pants, Greater Emerald Amulet, Heart Amulet, Adamantite Boots, Fire Shield;
  heartbound, closing_the_gate; `alone` + dusk_beetle, sandwarden, `efreet_sultan: []`. One sword, the Pants and the
  Amulet stand since 12-22: watch who goes to the next efreet portal.
- **welcome_to_hell and the Hell Reaper off the list (12-22)**: the market bought 2 Pages from Hell (35,000) for a book
  the gate gives. Listed again the day closing_the_gate is done.
- **The Darkforged Shield is off the list** (5 hands). The plan needs 12 Marauder Hands, 4 held (two Moonlight Staffs 8,
  the Magic Shield 4): the Sea Marauder's, an event's drop — 123 C.
- **123** (to run 12-22; G added: the Sandwarden's one-kill trips, a loss blocked 6 h):
  the rune and the artifacts as pieces (E5), R3, a listed piece's event drop (the
  hands), a task before a fallback (tasks_coins_fan: 122's road leaves it at 946 on 01-04), a second hand at the
  magic tree (magic_harvester). Then **E6** (the Empress's search) · **E2** (`use`) · **E4** (the key).
- 121's decisions are taken (Alex, 12-21: the chat decides, the gold is spent): the Empress's diamonds bought in phase
  8; the Sun after the Empress; its Health Splash bought at the exchange's ask; the corrupted gems kept.
- This chat: small repairs and fixes (Alex, 12-21); the planning of the next steps goes to 121.

## Waiting for an answer
- Nothing is asked. 12-21, the plan's chat (Alex): the weapons and the Empress first, the Sun after; the gate is the
  chat's to decide, past blocking decisions are looked at again; gold is not saved, it is spent for points as the chat
  sees best. 12-21 (Alex): the service may restart itself when wedged (120 C); the plan of the rest is a separate
  task on Fable (121); small repairs stay in this chat.
- 12-18 (Alex): Third's `lone` 8 h. 12-16 (Alex): the portal's obsidian bought; the teleport potions may be bought
  (19,400); the Sun's raid put off; no bids for raw fish.
- 12-15 (Alex): the backpacks (113); the gate not now. 12-14: a spawn's take has no cap of its own; the workers'
  food bought inside the day's ceilings; the page's controls out (109). 12-13: the ring's road; the bank watch
  paused; the farm's potions bought.
- Earlier: `docs/decisions.md`.
- 082's decisions are the chat's: 1 — `RAID_WAYS` stays 6 until the windows are read; 2 — no plan without a short
  potion is searched; 3 — `potSec` keeps 072's price.
