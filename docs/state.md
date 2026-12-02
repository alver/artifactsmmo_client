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
- The road (`docs/season-plan.md`): stages 1–4 take the fighters 31 → 35 → 40 → 45 → 50; stage 5 every skill to the
  cap; then the walk through the achievements at the cap.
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

## Now (2026-12-02, 13:55 UTC)
- `origin/rework`: 072 is built (its report). The service ran 071 (`9aafc4b`, run `2z8r`, up since 12:21) at 13:47:
  **a restart is due for 072 and Alex is told (13:55).** Written and not run: 073 (the raid's kit) and 074 (stage 5
  rehearsed, read-only, a session of its own).
- `stage.json` (13:55): stages 4 and 5 carry `"party": { "third": "Fourth", "raids": ["enchanted_fairy"], "runes":
  { "healing_aura_rune": 2 } }` (`runes` is 073's: ignored until then); **`lich_please` and `take_her_down` are off
  stage 4** until 073 (both done; the farm would drink the raid's stock).
- **The party played** (10:29–12:10): the lich twice, the priestess nine times, all won — +4 points (56); 647 XP a
  fight a fighter, Fourth 693. **A boss's fight drinks a potion a proc**: the eleven fights took Greater Health
  209 → 8. One aura rune was bought at 11:24 (070's rule, 25,000).
- **072 as built**: a boss's step pays for its potions at their chain (Greater Health 442 s, splash 207 s, boost
  432 s) and a listed raid's window stock is kept from the bosses; the Enchanted Potion is Third's need (13 held,
  opens under 7: the first trip by the 5,000 fare, the salmon bought) and the way in (`use`, 1–3 spares a member);
  `raidGold` is 0. A lost boss fight is priced at its 24 h block, so the priestess is planned on 24 splash a win
  (073's C).
- **The raid in today's bank** (072's proof, the 12:25 copy): one aura rune 77% (9,777 damage a won fight, 17
  fights an hour), two 98%; **no plan passes without Greater Health**, and the 8 held pay 7–8 fights. A raid fight
  counts a potion a fight on the board's reading only: the first window's `party` records settle it.
- The fleet at 13:47: First 46, Fifth 46 at the Goblin Wolfrider (the cap about 12-04); Second 34, Third 31, Fourth
  31. Crafts 32 / 36 / 37; fishing 32, mining 42, woodcutting 40, alchemy 45, cooking 43.
- The bank: 170 slots, 32 free, gold 26.0k (the floor 20k; fights bring 31–36k a day). Greater Health ×8, Health
  Splash ×609, Health Boost ×232, one aura rune; glowstem ×126, no egg, no salmon; 31 hideout keys, 312 tomb keys.
- **The raid** (069): the Enchanted Fairy, Tue Thu Sat Sun 21:00 UTC until its pool is empty (8.5 h on 11-29, 1 h
  50 min on 12-01); about 950 XP a member a fight; a coin a 5,000 damage (25 a window; a fabric costs one), the
  queen's 3 points at 75 won fights. It is for the queen, the coins (the Cultist Cloak: Rosenblood's door) and the
  workers' combat, not for the fighters' levels.
- The crafts rise in the background (066); Alex marks the bank by hand (`config.letGo`): `docs/decisions.md`.
- Levels, points, gold and the bank change by the hour: `logs/digest/<today>.md`, `logs/status.json`.

## Next
- Alex restarts for 072. To see: Third's trip (a `spend` `fare` 5,000, 7 mushrooms), the salmon's purchase — it
  waits for its reference read (3 trades) — the brew, 14 potions banked.
- 073, dated by Thursday: A the raid's fight potions are the brewer's need (Greater Health to 60: 2 glowstem, 1
  egg, 1 algae → 2; the eggs a worker's chicken hunt); B `party.runes` (the second aura rune bought when the bank
  frees it); C a boss's loss by the brake's rule and at its real price, the pick test paying for its potions. On
  its report the two bosses come back to stage 4's list.
- 074 (read-only): the planner with both fighters at 50, the points left, the board at the cap. **The chat writes
  stage 5 from it before the cap**: its `achievements`, the party's bosses and third, what a fighter at 50 does.
- The first window, Thu 12-03 21:00 UTC (the pull 20:45), is the experiment: the raid's potion count; then Sat
  12-05 and Sun 12-06.
- To watch: weaponcrafting 32 (the cyclops' eyes); the alchemy pick gathers enchanted mushrooms through a potion
  above 6 held (kept: 4,809 XP an hour); the art of teleportation (100 uses of four potions: 2 points).
- Waiting by Alex's word: package 5 (the island, the layers, `use`) from about 45; the recall and forest bank
  potions (045's A).
- Left by the reports, no task written:
  - 070: a pulled member's why is the deciding fighter's;
  - the XP pick's fed price — the chunk price 15–40% under, the step's trip left out (051 A.3, 052 D, 055 C);
  - a banked axe above a fighter's level left out of the capped three-weapon solve (053's decision 4);
  - 063's half-bag threshold; the plan's text behind later words — § 3, § 6 and § 5 (059).
- The rest: `docs/parked.md`.

## Waiting for an answer
- Asked 12-02 13:55: may the ingredients of the raid's fight potions (the eggs first) be bought on the exchange
  under the market's rule? The default: no, a worker hunts them (Alex's rule of 11-23).
- Told, his to strike: the second aura rune (25,000) is listed by the chat (`party.runes`). Offered: a window by
  the toll (15,000 an entry) is his purse to open (`raidGold`).
- No answer on file, the default stands: 054.1 the craft road out of a piece's G (`makeHours`); 054.3 the model's
  First at 50 18 h later; 054.4 C not built; 054.5 `logs/port-5199/` left by run `hie1`; 055.4 a task on the pick's
  fed price, not written. 062: the wolf ears stay (worn; the word of 11-28).
