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

## Now (2026-12-01, 13:25 UTC)
- `origin/rework`: `0a2d060` (Alex's "The item card shows every line") and 064's commit. **065 (the exchange, a
  worker's piece, small repairs) is running; 066 (an event's drops for a training, the Royal Skeleton recipes) is
  written and waits for it.**
- **The crafts are off the fighters' road (Alex and the chat, 12-01, on 064 and the board):** of the board's 26
  fighters at 46–49, 18 fight in a level-30 weapon; hunter2's Viconia and Aerie are at 50 in the Obsidian Battleaxe;
  Eloimaya/Daze is 49 with crafts 31/35/33. Only gearcrafting 35 is on the road. No crafts' package: 066 lets them
  rise in the background.
- The service runs `0a2d060` since 12-01 12:01:57 UTC, run `askl`: **a restart is due when 065 is accepted**.
- 062 and 063 as built: their reports, `docs/arch/planner/bank.md` and `training.md` (the 🗑 mark is `config.letGo`).
- The bank at 13:22: 133 codes of 150 (17 free), gold 132.3k. `expansionCap` is 112,000 (Alex, 11:48): **one
  expansion is bought** when fewer than 10 slots are free, nothing is left to tidy and the bank holds
  132,000; the next (224,000) is not. A set swap needs up to 18 free slots (062's E.3).
- **Alex marks by hand since 11:49.** Deleted: wool ×49, raw_chicken ×1,393, snakeskin ×39, snake_hide ×22,
  ash_plank ×35, cloth ×7. **Snakeskin and snake hide are gearcrafting's training** (19 runs went with them); both
  marks are off (the storage at 12:08) and Second hunts the hides again since 11:53. Marked and still banked, waiting
  for a way out: copper_ore, copper_bar, ash_wood, birch_wood, gudgeon, cooked_chicken, cooked_gudgeon, fried_eggs.
- What a mark is safe on: `docs/decisions.md` (the bank). Dead: copper_ore, copper_bar, gudgeon, raw_chicken, the
  weak cooked food. Not dead: the skeleton pieces (the royal skeleton recipes), feather, spruce_plank, flying_wing,
  green_cloth, mushroom, cowhide, the slimeballs, the tasks' crystals and cures.
- The stage in force: "3: fighters to 45". No ancient_jean in stages 3 and 4 since 09:35 (Alex). **weaponcrafting
  stands at 31 in stages 3 and 4 since 12:05** (the chat; 063: 31 → 35 on the Obsidian Battleaxe is about 1,519 h
  of the workers' hunts, every level 25–30 weapon takes a crystal, a cure, obsidian or an event's drop).
- The morning check of 12-01 (the plan's daily log): on 061's model. First 44, Fifth 43, about 2.6k XP an hour: 45
  about 12-01 23:00 and 12-02 15:00; First's 46 about 12-02 17:00. The wall at 46 waits only for gearcrafting 35 (33).
- Levels, points, gold and the bank change by the hour: read them in `logs/digest/<today>.md` and `logs/status.json`.

## Next
- 065's report: read A's shopping list (what the exchange would buy, the gold against the purse) before telling Alex
  to restart; then `docs/decisions.md` gets the exchange's rule and the handed-over piece.
- Then 066. Accepted and restarted: `stage.json` gets weaponcrafting 35 in stage 3 and 40 in stage 4; the digest
  shows Second's hours at the cyclops (the Elderwood Staff's eyes) — if they eat its lane the number goes back.
- Then 067, wisdom (Alex, 12-01: this order): the XP pick's set by XP a second (044's C; uaprsf's four at 50 wear old
  boots, the fleet's pieces are up to +18% XP a kill), the craft set's wisdom (the board's crafters 365–755, ours
  334–415) and a training priced at it (064 prices at wisdom 0).
- At 46–47 the party is put to Alex again: the board at 47–49 spends a tenth of its fight hours at Rosenblood.
- On the digests of 12-01 and 12-02: gearcrafting 35 before First's 46; the free slots and whether the expansion
  was bought; no `noslot` spin; the fighters at 45; Fourth's hours with the jean gone.
- If slots are short again: what the tidy's solves keep (the iron tools as the fighters' gathering tools, sets for
  events nobody attends); a marked code whose merchant is not up waits for it (the four Nomadic codes).
- The plan's § 6 gets 061's line. Stage 4 begins when Fifth reaches 45; its lists are stage 3's. Stage 5 is written
  by the chat when stage 3 ends.
- Waiting by Alex's word: the party (package 1), raids last; package 5 from about 45; teleport potions (045's A).
- Left by the reports, no task written (065 takes the rest of the old list):
  - the XP pick's fed price — the chunk price 15–40% under, the step's trip left out (051 A.3, 052 D, 055 C);
  - a banked axe above a fighter's level left out of the capped three-weapon solve (053's decision 4);
  - 063's half-bag threshold; the plan's text behind later words — § 3, § 6 and § 5 (059).
- The rest: `docs/parked.md`.

## Waiting for an answer
- Nothing is asked of Alex now. He started 065 knowing its A lets the exchange use his purse far more (12-01).
- No answer on file, the default stands: 054.1 the craft road out of a piece's G (`makeHours`); 054.3 the model's
  First at 50 18 h later; 054.4 C not built; 054.5 `logs/port-5199/` left by run `hie1`; 055.4 a task on the pick's
  fed price, not written. 062: the wolf ears stay (worn; the word of 11-28).
