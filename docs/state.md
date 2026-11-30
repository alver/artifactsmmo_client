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
  storage's copy (above).
- The code: `CLAUDE.md` (the rules and the map) and its reference `docs/arch/README.md`.
- `docs/archive/rework-2026-11-30.md`: the old notes, not kept — a decision's text and reasons by its number.

## Now (2026-11-30, 16:10 UTC)
- `origin/rework`: `059: the planning notes are four small files` on `Rework notes`, on `314fc91 058: the digest`.
- The service runs `95b4de6` (057) since 15:05:42 UTC, run `mlfc` (`logs/status.json`). 058 and 059 change nothing
  under `src/`: **no restart is due**.
- The stage in force: "3: fighters to 45" (`logs/status.json`, `stage`); its lists are stage 2's and the board's
  wolfrider set (`stage.json`, `about`).
- Tasks written and not run: none.
- Levels, points, gold and the bank change by the hour: read them in `logs/digest/<today>.md` and `logs/status.json`.

## Next
- The plan's road (`docs/season-plan.md` § 8): package 3, the crafts in batches — stage 3 is the crafts' stage
  (30 → 35–40); package 4, fishing and better food.
- Package 7's rest: teleport potions (045's A; the chat proposed to postpone, Alex's word open) and the wisdom pieces
  on the XP pick (044's C).
- Package 8: the bank near full under the tidy's 40 and the next expansion over the cap (052's decision 3).
- Waiting by Alex's word: the party (package 1), raids last; package 5 from about 45; stage 5 written by the chat when
  stage 3 ends.
- Left by the reports, no task written:
  - the XP pick's fed price — the chunk price 15–40% under, the step's trip left out (051 A.3, 052 D, 055 C);
  - a worker's worn piece handed to the fighter that asks it (053's decision 2, 054's C);
  - a banked axe above a fighter's level left out of the capped three-weapon solve (053's decision 4);
  - tools and bags on the Stage card, a journal `hold` record, the status's missing keys (058);
  - the Items tab's footer and `stage.ts`'s head (057).
- The rest: `docs/parked.md`.

## Waiting for an answer
- 054.1 the craft road out of a piece's G (`makeHours`); 054.3 the model's First at 50 18 h later → no answer on file.
- 054.2 the day's 50,000 binds, the cloak's 24 obsidian wait → `stage.json`: conjurer_cloak off stages 3–4 (11-30).
- 054.4 C not built: a worker's worn asked piece is made anew → no answer on file.
- 054.5 `logs/port-5199/` left by run `hie1` → no answer on file.
- 055.1 the gate waits while the fighters are hungry: keep, or let its holder train → no answer on file.
- 055.2 the ask names trout (bag trout priced free); 055.3 the burn moves with a step in flight → no answer on file.
- 055.4 C, a task on the pick's fed price (052's D) → no answer on file; not written.
- 055.5 the restart → done: run `m36f` on `2ad2795` (`logs/digest/2026-11-30.md`).
- 056's four (the bank read, the altar's 598, `ORDER.fighter`, stale text) → task 057.
- 057.1 two 598s at the altar skip the offering; 057.3 `model.mts` overwrote tables, restored → no answer on file.
- 057.2 the Items tab's footer and `stage.ts`'s head left stale → no answer on file.
- 058.1 the digest writes `logs/digest/` from a scheduled task → no answer on file; it runs (`runs.jsonl`).
- 058.2 the raw log beyond the inputs, or a `hold` record; 058.4 a day's meter by the steps begun → no answer on file.
- 058.3 11-30 had three outages, not two → no answer on file.
- 059: the decisions against the code and each other → `tasks/059-planning-notes.report.md`.
