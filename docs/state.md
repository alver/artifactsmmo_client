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

## Now (2026-12-04, 08:30 UTC)
- `origin/rework`: 081 is live (`5f40c55`, run `ycdb`, up since 12-03 15:58 in the logon console). Written: 082 (a
  raid fight drinks a potion a proc; a whole window's stock; the kit bought where sold), dated Sat 12-05 20:45 UTC.
- **The first window (Thu 12-03 21:00 UTC), the experiment's answers:**
  - The pull 20:53, three Enchanted Potions; 2 fights (21:00, 21:03; 193 s apart), both won at turn 100; the brake
    at 21:06 (forecast 56%), `kill:pixie` blocked for each member to 12-04 21:06 UTC. No fight lost.
  - **The potions: one a proc, not one a fight.** First drank 21 and 24 Greater Health (57 → 12), Fourth 13 and 17
    Health Splash, Fifth 0 and 2; the plan said 1.0, 1.0 and 0.8. That ended our window.
  - The simulator against play: p 100% → 2 of 2; damage 11,102 and 10,668 against 10,969; XP 1,041 / 1,002 a
    fighter against 1,029, Fourth 1,198 / 1,153 against 1,185.
  - The window: the pool was empty at 21:54 (54 min; 107 on 12-01) — 17 to 33 fights, not the step's 47.
  - Got: 4 Enchanted Coins (21,770 damage; a fabric costs one, a cloak takes two: both cloaks' fabric is in hand),
    the queen 2 of 75. Spent: 46 Greater Health, 32 Health Splash, 2 Health Boost, 3 Enchanted Potions.
- **The kit's stock** (the bank, 12-04 00:00 UTC): Greater Health 14, Health Splash 577, Health Boost 230, Enchanted
  Potions 9; glowstem 334, algae 876, no egg (a chicken's, 1 in 12); salmon 43, mushrooms 336. Nothing brews Greater
  Health until 082: the need counts one a fight.
- **The book for the kit** (`logs/market`, 11-28 → 12-04 08:03): no sell order for Greater Health, egg or glowstem
  in the week; algae sold at 2–11 until 12-03 21:09; the bids: egg 20 (1,535 wanted), glowstem 10, algae 13.
- **The fleet at 07:58**: First 49 (9k XP to 50) and Fifth 49 (41k), both today; Second 36 (weaponcrafting 35,
  woodcutting 44), Third 32 (gearcrafting 37, fishing 36, cooking 46, alchemy 46), Fourth 34 (jewelrycrafting 39,
  mining 42). Points 56; the outlook 99 in 21 days. Gold 20.0k — at the floor. 36 slots free of 170.
- Carried: the cloak is in no road (the forward model plays no raid); `buy` in stage 5 (two Mithril Rings, 20,000
  each at most, once a cloak is held); its_malefic stays on stage 5's list until the pieces are asked for
  themselves (080).
- **The raid** (069, 075): the Enchanted Fairy, Tue Thu Sat Sun 21:00 UTC until its pool is empty; a coin a 5,000
  damage; the queen's 3 points at 75 won fights.
- The kit's order (078 D): the platelegs → the emperor's cloth and the raid's fabric → the cloak → the lab → the
  rings. The points left at the cap: `tasks/074-stage-5-rehearsal.points.md`.

## Next
- **082, now; a restart after it.** Then its table of kits decides the stage's `potions` (Enhanced Health, Air
  Res — 073.2) and whether the tank's set changes.
- **Sat 12-05 21:00 UTC (the pull 20:45) the second window, Sun 12-06 the third**: the whole window on the stock;
  the slot's top-up on the tile is first tried there.
- **The cap is played from today.** The first task after 082, unless play says otherwise: at the cap the stage's
  `pieces` are asked for themselves, whatever the objectives (080's decision 1; its_malefic then leaves the
  list), with the raid's coins in the forward model (a road cannot make the cloak without them).
- Then, by what play shows: a boss farmed at the cap for the third's XP and a listed drop, `party.third` as a list
  (074 D.3; a raid fight gave Fourth about 1,170 XP in 193 s); buy orders on the exchange for the event drops and
  the rings, and the raid kit's surplus sold there (the engine only takes sell orders).
- After the windows: a slot left empty (075.3); the vendor's other runes; what 150 coins' Enchanted Rune is worth.
  Then package 5 (the island, the layers, `use`) and the level-45 pieces.
- Stage 5's old pieces that may leave the list (077 C): gold_sword, gold_shield, conjurer_skirt,
  greater_dreadful_staff, flying_boots, stormforged_armor, topaz_amulet, dreadful_shield — no slot is freed by it.
- Left by the reports: 070 a pulled member's why; 063's half-bag threshold; 080.4 the executor counts the bank
  alone for a stocked potion. The rest: `docs/parked.md`.

## Waiting for an answer
- Nothing is asked of Alex now. His word of 12-04: the raid is planned for the whole window; its potions and
  their ingredients may be bought on the exchange; a surplus may be sold there at a good price.
- Told on 12-02 and 12-03, his to strike: at the cap the fighters hunt the crafts' drops, go to the events, work
  tasks and take the gate's gathers; the kit of 40 comes before "everything at 50" and takes about two weeks by
  the road; coin recipes are trained; the second aura rune (25,000).
