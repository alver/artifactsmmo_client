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

## Now (2026-12-23, 09:15 UTC)
- Live: run `xm0u`, `c7f59ea`, up 12-23 09:00 UTC. 127 points. The bank 190 slots, 22 free; gold 351k. The expansion
  (448,000): after the Empress's diamonds, or under 5 free slots (12-22).
- **12-23 00:55 → 09:00 UTC the service hung** (alive, no exit, its watchdog hung with it; Third's decision the
  likely place, not proven): **126**, today.
- **The fleet**: First, Second, Fifth combat 50; Fourth 48; Third 44 (the kitchen; `lone` 8 h). Every skill 50.
- The raid of 12-22: success; the queen 56 of 75; next 12-24 21:00 UTC.
- Alex's numbers are `stage.json`'s `priorities` (since 12-22 a day's gold 80,000, the market 50,000 and 30,000 a
  purchase; an expansion at most 250,000), changed on his word only; a control ever needed is a field there (12-14).
- The outlook: 142 on 01-01, 146 by 01-12 — heartbound 12-23, elementary_book 12-24, tasks_coins_fan 12-30. It takes
  ~78 min alone, killed at 90 beside a task's checks: 127 cuts `partyWants` (parties are 81% of it).
- Not repaired, older: a raid step ended empty is blocked 6 h
  (098); a delete's "frees" can count a slot a running step holds (101); 119 A.5 (a lost answer's action sent again).

## Next
- Watch: any `nostep` storm, `defect`, `wedge`, `server` line.
- **121** (done 12-21; `docs/strategy/121/`: `open.md`, `road.md`, `weapons.md`, `sun.md`): 25 open, 85 points. The
  phases — 6 (now → ~12-30) the lines of 12-21, up to +25; 7 (→ ~01-10) the Adamantite Sword and the three from the
  bank, then the gate with no potion, heartbound: +12; 8 (→ ~01-25) the Empress, art_of_teleportation: +10; 9 (→ 02-24)
  the Sun from a window ≤ 02-01, magic_power, carnivore: +17. On time ~162 / ~172 / ~189 by 01-15 /
  02-01 / 02-24 (148 / 162 / 168 if they slip); silver ~01-08.
- Listed 12-21: master_alchemist, elementary_book, corruption_eradicator (to watch); **phase 7** — `pieces` + the
  Adamantite Sword, White Knight Pants, Greater Emerald Amulet (made), Heart Amulet, Adamantite Boots, Fire Shield;
  heartbound, closing_the_gate (1,210 of 2,000); `alone` + dusk_beetle, sandwarden, `efreet_sultan: []`.
- **welcome_to_hell and the Hell Reaper off the list (12-22)**: the market bought 2 Pages from Hell (35,000) for a book
  the gate gives. Listed again the day closing_the_gate is done.
- **The Darkforged Shield is off the list** (5 hands). 8 Marauder Hands to get, 0 held (a second Moonlight Staff 4, the
  Magic Shield 4): the Sea Marauder's, an event's drop.
- **123** (live 12-22 10:25 UTC): runes and artifacts as pieces; a spawn's only hero kept; the hands sailed and bid
  for; a task before a fallback; 5 Sandwardens a trip; a lost trip no block. Listed 10:30 UTC: `pieces` + life_crystal,
  enchanted_rune (150 coins, 121 held), altar_totem, moonlight_staff (one made 10:37);
  `bids` + marauder_hand 150 × 8. **`hands` for Fourth's woodcutting 35 when Fourth is combat 50** (magic_harvester 93%
  without, 99% with).
- **124** (live 12-22 12:07 UTC): the New Year event to 01-17 — 100 Star Dust = a fragment, 6 = the star, one a hero;
  534 dust, ~120 a day; the nearest free worker trades it. Listed 12:40: `pieces` + new_year_star, `bids` + star_dust
  50 × 600. Its D (a capped fighter's three artifact slots) left out. The server's goal: 2,027 fragments.
- **125** (live 12-22 16:53 UTC): the farm plays with no potion where it passes, cloaks off the gatherers; the brews' raw
  kept a day; a begun belt filled; a worker's dead task cancelled. Rosenblood 20 of 23 that night. Golden Dust 1 of 9.
- **126** (written 12-23): the supervisor restarts a hang, its stack kept, the cause. Before the holidays.
- **127, to write**: First and Fifth 9–10 h a day on tasks nothing asks (12-22) · the road's `partyWants` · a paid leaf waits while its pieces wait for a closed source
  (125 F.2) · 124's D (a capped fighter's slots) · **E6** (the Empress's search). Then **E2** (`use`), **E4** (the key).
- **A task asks no whole-road run** (125 took 3 h 50, ~2 h of it measuring): the live outlook gives the road.
- `drop` (12-22): orc_skin, goblin teeth and feet, snake_hide off again: a listed piece's leaf never goes there.
- 121 (Alex, 12-21: the chat decides): the Empress's diamonds bought in phase 8; the Sun after the Empress; its Health
  Splash bought at the ask; the corrupted gems kept.
- This chat: small repairs and fixes (Alex, 12-21); the planning of the next steps goes to 121.

## Waiting for an answer (earlier: `docs/decisions.md`)
- Nothing is asked. 12-21, the plan's chat (Alex): the weapons and the Empress first, the Sun after; the gate is the
  chat's to decide, past blocking decisions are looked at again; gold is not saved, it is spent for points as the chat
  sees best. 12-21 (Alex): the service may restart itself when wedged (120 C); the plan of the rest is a separate
  task on Fable (121); small repairs stay in this chat.
- 12-18 (Alex): Third's `lone` 8 h. 12-16 (Alex): the teleport potions may be bought
  (19,400); no bids for raw fish.
- 12-14 (Alex): a spawn's take has no cap of its own; the workers' food bought inside the day's ceilings.
- 082's decisions are the chat's: 1 — `RAID_WAYS` stays 6 until the windows are read; 2 — no plan without a short
  potion is searched; 3 — `potSec` keeps 072's price.
