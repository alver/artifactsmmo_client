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

## Now (2026-12-02, 12:10 UTC)
- `origin/rework`: `9aafc4b` (071). The service ran `0bc19e0` (070, run `cbel`, up since 10:22) at 11:58: **a
  restart is due for 071 and Alex is told (12:10).** Written and not run: 072 (the raid's way in). **The raid is not
  listed**: the chat adds `party.raids` after 072's report (072 sets the toll's purse to 0).
- `stage.json` (unchanged since 10:20): stage 4 has `party.third` Fourth and lists `lich_please` and
  `take_her_down`; stage 5 has the third and no lists. weaponcrafting stays 40 (the longest lane).
- **The party played** (10:29–11:10): the lich once, the priestess nine times, all won — +4 points (56); 647 XP a
  fight a fighter, Fourth 693; 12 hideout keys for 9 kills (30 left; 315 tomb keys).
- **A boss's fight drinks a potion a proc** (071's D, from our own fights; the chat's "overcount" of 10:20 was
  wrong): the ten fights drank 191 Greater Health (209 → 18). With the stock gone 070's rule bought an aura rune at
  11:24 (25,000) and wants the second; the party waits for its gold (about 14 h of income), the fighters are back
  at the wolfrider. Left to run: the runes stay, replace the potions and are the raid's kit.
- **071 as built**: the raids' public read, `party.raids`, the pull 10 min ahead, a win standing at turn 100, XP on
  the damage, the toll and `config.raidGold`, the rewards' claim, the `raid` record. A raid fight counts a potion a
  fight **on the board's reading only**: the first window's `party` records (the stacks before and after) settle
  it. Its "live" verdict (78 / 95 / 99% with 0 / 1 / 2 aura runes) read the bank of about 10:55 (82 Greater
  Health): today's is 072's proof.
- The fleet at 11:58: First 46, Fifth 45 at the Goblin Wolfrider (the cap about 12-04); Second 34, Third 31, Fourth
  31. Crafts 32 / 36 / 37; fishing 32, mining 42, woodcutting 40, alchemy 45, cooking 42.
- The bank: 170 slots, 37 free, gold 24.0k (the floor 20k; fights bring 31–36k a day; the next expansion, 224,000,
  is over the cap). Greater Health ×18, Health Splash ×609, Health Boost ×232, one aura rune; no egg, no salmon.
- **The raid** (069): the Enchanted Fairy, Tue Thu Sat Sun 21:00 UTC until its pool is empty (8.5 h on 11-29, 1 h
  50 min on 12-01); about 950 XP a member a fight, 13.5 fights an hour; a coin a 5,000 damage (25 a window; a
  fabric costs one), the queen's 3 points at 75 won fights. The way in: 5,000 gold a member an entry, or an
  Enchanted Potion (alchemy 40: a mushroom that grows only inside, a salmon; lands inside). The Pixie hits the tank
  for 675 air a turn: the tank's Greater Health is its kit.
- What the party and the raid are for (12-02): not the fighters' levels — the first kills (done), the queen (+3),
  the coins (the Cultist Cloak: Rosenblood's door) and the workers' combat, which no lane levels.
- The crafts rise in the background (066); Alex marks the bank by hand (`config.letGo`): `docs/decisions.md`.
- Levels, points, gold and the bank change by the hour: `logs/digest/<today>.md`, `logs/status.json`.

## Next
- Alex restarts for 071, then runs 072: A a boss's party step pays for its potions (their chain's seconds) and
  leaves the raid's window stock alone; B the Enchanted Potion brewed (Third's one tolled trip, the salmon bought;
  a stock of 13); C the potion as the way in, `raidGold` 0; D the worktree rule (071's incident).
- On 072's report the chat lists `"raids": ["enchanted_fairy"]` in stages 4 and 5. The first window is Thu 12-03
  21:00 UTC if the potions are banked, else Sat 12-05. It is the experiment: the raid's potion count. Then 073: the
  raid's fight potions brewed back (Greater Health: 2 glowstem, 1 egg, 1 algae → 2).
- **Stage 5 is owed before the cap (about 12-04)**: with no `achievements` list the party plays no boss
  (`partyChoice` asks a listed one) — its lists, the third's rotation, what the fighters do at 50. With 072's report.
- To watch: the second rune's purchase and the priestess after it (the potions a win); weaponcrafting 32 (the
  cyclops' eyes); the art of teleportation (100 uses of four potions, the enchanted one among them: 2 points).
- Waiting by Alex's word: package 5 (the island, the layers, `use`) from about 45; the recall and forest bank
  potions (045's A).
- Left by the reports, no task written:
  - 070: a pulled member's why is the deciding fighter's;
  - the XP pick's fed price — the chunk price 15–40% under, the step's trip left out (051 A.3, 052 D, 055 C);
  - a banked axe above a fighter's level left out of the capped three-weapon solve (053's decision 4);
  - 063's half-bag threshold; the plan's text behind later words — § 3, § 6 and § 5 (059).
- The rest: `docs/parked.md`.

## Waiting for an answer
- Nothing is asked of Alex now. Offered, no answer needed: a window by the toll (15,000 an entry) is his purse to
  open (`raidGold`).
- No answer on file, the default stands: 054.1 the craft road out of a piece's G (`makeHours`); 054.3 the model's
  First at 50 18 h later; 054.4 C not built; 054.5 `logs/port-5199/` left by run `hie1`; 055.4 a task on the pick's
  fed price, not written. 062: the wolf ears stay (worn; the word of 11-28).
