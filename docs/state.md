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

## Now (2026-12-02, 15:20 UTC)
- `origin/rework`: 073 is built. The service ran 072 (`5cc8f79`, run `ijpr`, up since 13:55) at 15:12:
  **a restart is due for 073 and Alex is told (15:20).** Written and not run: **075 (the raid's plan holds — dated
  by Thursday's pull)** and 074 (stage 5 rehearsed, read-only, a session of its own).
- `stage.json` (15:20): stages 4 and 5 carry `"party": { "third": "Fourth", "raids": ["enchanted_fairy"], "runes":
  { "healing_aura_rune": 2, "burn_rune": 0, "lifesteal_rune": 0, "protection_rune": 0 } }`; `lich_please` and
  `take_her_down` are off stage 4 (done; neither is farmed under 073's pick test).
- **The raid's solve flips** (073's decision 1): in what is held the plan is 49.5% / 46.5% (one / two aura runes,
  the 13:57 copy with the potions laid in) where the kit's sets, all held but the second rune, give 84% / 97%;
  072's copy gave 77% / 98%; Fourth's rings banked, 0% / 75%. Live on 072 the raid "waits: 1 Healing Aura Rune, 1
  Burn Rune: 55,000 gold" — 070's rule asking runes the plan does not need (hence the counts of 0). **As it stands
  the party stays home on Thursday**: 075.
- **073 as built**: the raid's fight potions are a need to a window's 60 (Greater Health ×52: Second hunts 312
  chickens, 0.45 h; Third brews); `party.runes` (the second aura rune wanted, the fare first); a boss's loss under
  the brake, priced at its way back and keys; the pick test pays the plan's potions — the priestess needs 8–16
  Health Splash a win and is not played, the lich gives no XP at the party's average of 41.
- **072 as built**: a party's potions are priced at their chain (Greater Health 442 s, splash 207 s, boost 432 s)
  and the raid's window stock is kept from the bosses; the Enchanted Potion is Third's need (13 held; the first
  trip by the 5,000 fare, the salmon bought) and the way in (`use`, 1–3 spares a member); `raidGold` is 0.
- A boss's fight drinks a potion a proc (eleven fights took Greater Health 209 → 8); a raid fight counts one a
  fight on the board's reading only: the first window settles it.
- The fleet at 15:12: First 46, Fifth 46 at the Goblin Wolfrider, 0.8–1.2 XP a second by the food held (the cap
  12-04 or 12-05); Second 34, Third 31, Fourth 31. Crafts 32 / 36 / 37; fishing 32, mining 42, woodcutting 41,
  alchemy 45, cooking 43.
- The bank: 170 slots, 31 free, gold 28.2k (the floor 20k; fights bring 31–36k a day). Greater Health ×8, Health
  Splash ×609, Health Boost ×232, one aura rune; no egg, no salmon, no Enchanted Potion yet.
- **The raid** (069): the Enchanted Fairy, Tue Thu Sat Sun 21:00 UTC until its pool is empty (8.5 h on 11-29, 1 h
  50 min on 12-01); about 950 XP a member a fight; a coin a 5,000 damage (25 a window; a fabric costs one), the
  queen's 3 points at 75 won fights. For the queen, the coins (the Cultist Cloak) and the workers' combat.
- The crafts rise in the background (066); Alex marks the bank by hand (`config.letGo`).
- Levels, points, gold and the bank by the hour: `logs/digest/<today>.md`, `logs/status.json`.

## Next
- Alex restarts for 073. To see: Third's trip (a `spend` `fare` 5,000, 7 mushrooms), the salmon's purchase (it
  waits for a reference of 3 trades), 14 Enchanted Potions; Second's chickens and Greater Health back to 60; the
  aura rune's purchase once the bank frees 25,000 past the fare (about Thursday morning).
- **075 before Thu 20:45 UTC**: the raid's plan is the best of the held search, the kit's sets worn from what is
  held and the remembered plan, crossed; the plan is kept between decisions. Its table of small bank changes is
  the proof. Then a restart.
- 074 (read-only): the planner with both fighters at 50, the points left, the board at the cap. **The chat writes
  stage 5 from it before the cap**: its `achievements`, the party's bosses and third, what a fighter at 50 does.
- The first window, Thu 12-03 21:00 UTC, is the experiment: the raid's potion count and the simulator's verdict
  against play. After it: Enhanced Health and Air Res in the kit (073's decision 2: 96% / 99.5%, a mushroom and
  slimeball chain) — `stage.json`'s `potions`; the vendor's other runes.
- To watch: the fighters' food (their steps rest); the alchemy pick's mushrooms through a potion (kept).
- Waiting by Alex's word: package 5 (the island, the layers, `use`) from about 45; the recall and forest bank
  potions (045's A).
- Left by the reports, no task written: 070 a pulled member's why is the deciding fighter's; the XP pick's fed
  price (051 A.3, 052 D, 055 C); a banked axe above a fighter's level in the three-weapon solve (053.4); 063's
  half-bag threshold; the plan's text behind later words (059).
- The rest: `docs/parked.md`.

## Waiting for an answer
- Nothing is asked of Alex now. The eggs are hunted (0.45 h; no answer on buying them, his rule of 11-23 stands).
- Told, his to strike: the second aura rune (25,000, `party.runes`). Offered: a window by the toll (15,000 an
  entry) is his purse to open (`raidGold`).
- No answer on file, the default stands: 054.1 the craft road out of a piece's G (`makeHours`); 054.3 the model's
  First at 50 18 h later; 054.4 C not built; 054.5 `logs/port-5199/` left by run `hie1`; 055.4 a task on the pick's
  fed price, not written. 062: the wolf ears stay (worn; the word of 11-28).
