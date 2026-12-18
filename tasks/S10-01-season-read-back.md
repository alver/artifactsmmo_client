# S10-01 — Season 9 read back: the rules' ledger and where the hero-hours went (read-only)

**A task of the season-10 preparation (`docs/season10/README.md`), not of the fleet's planning chat: it runs beside
the numbered tasks (119 and on) and touches none of their files. The preparation's question: next season the client
is to play from day 1 with no daily steering by hand. This season the fleet was steered once or twice a day through a
chat, and rules decided earlier were forgotten and later held the fleet back until somebody noticed. Before anything
is built against that, this task measures it on what the project already holds: 118 tasks with their reports, the
decisions' files and their git history, and the journal since 11-21. It writes two reusable scripts and their
tables; nothing under `src/` changes; no restart.**

Read first: `docs/season10/README.md`; `docs/state.md`, `docs/decisions.md`, `docs/parked.md`, `docs/tasks.md`;
`docs/archive/rework-2026-11-30.md` (the decisions d1–d89 with their reasons; 390 kB: read by its headings);
`docs/journal.md`, `docs/digest.md`; `scripts/digest.mts` (`ruleOf`, `LEADS`, the minutes down, the holds),
`scripts/journal-read.mts`; `scripts/board/README.md` ("The roads": `ours.csv`, `bands.csv`).

## Why (the preparation chat's read of 12-17)
- `docs/decisions.md` holds only what is in force: a replaced rule is deleted there. Its history is in git (the file
  exists since 11-30, task 059), in the archive (before it) and in the task files and reports ("Decisions for Alex").
  Nobody has the whole list: what was decided, how long it stood, what ended it.
- Rules known to have turned, as examples of what the ledger must find by itself, not as its list:
  "nothing is bought for potions, food or their ingredients" (11-23) with five exceptions by 12-16; "workers are not
  levelled in combat" (11-24) reversed 12-13; "the fighters fed first" (11-29, 055) removed 11-30 (061); "no fighter's
  fight without XP" with its exceptions (048, 053); "backpacks are not bought" (005) → the crafters (11-28) → all
  (12-15); the bank expansion's cap raised and lowered (12-06) while it held a raid and every purchase; "raids last"
  (11-28) → attended (12-01); "every skill at 50, then the achievements" (11-28) → beside (12-13); its_malefic kept on
  the list only because nothing else asked the kit (080); the aim itself: points an hour (11-18) → levels first
  (11-27).
- The digest's `days.md` shows a day's `wait` in percent and the blocks' count, a day at a time. Nobody has summed the
  season: of 120 hero-hours a day, how many went where, and which share a rule that was later removed had sent.

## Where this starts
The top of `origin/rework` — name it. The working tree may hold other sessions' files (a numbered task may be running
beside this one): stage only your own paths, never `git add -A`.

## The work
A. **The rules' ledger** — `docs/season10/own/rules.json` and `rules.md`. A row a rule that ever steered the fleet,
   whoever set it (Alex, the chat, a task's default): an id; its subject (the headings of `docs/decisions.md`); the
   rule in one line; whose word; **set** (date, source: `dN`, a task, a commit); every **change, exception and end**
   (date, source, and what was observed that caused it — quoted from the report or the commit, one line); in force
   today or not; the days it stood; where it lives (a constant of `src/`, a `stage.json` field, the documents only);
   and its **kind**: `lasting` (Alex's standing preference, true of any season: the fight floor of 75%, nothing by
   hand, "bought where gold is faster"), `season` (true of a level, a date or a stock of this season: a stage's list,
   a cap in gold), `repair` (a rule that only works around a defect).
   The sources are read, not guessed: `git log -p --follow` of `docs/decisions.md`, `docs/state.md`, `stage.json`
   (each list's and number's changes with their dates — this part is a script, `scripts/season/decisions.mts`, which
   prints the dated adds and removals by heading and by `stage.json` field); the archive for d1–d89; the task files'
   preambles ("Alex, 12-13: …") and the reports' "Decisions for Alex". The reading and the joining are yours; where a
   date or a cause is not on file, the cell says "not on file".
B. **Where the hero-hours went** — `scripts/season/hours.mts`, tables in `docs/season10/own/hours.md` and
   `hours.json`. From `logs/journal/*.jsonl`, `logs/world/*.json` and `logs/digest/days.json`, read only, for every
   UTC day since the journal's first and for each hero, the day's 24 hours split once, with no hour counted twice:
   - down (no run covers it: the digest's rule) · the game's outages (`hold`) · inside interrupts by class ·
     a step's metered hours by the meter's groups (fight, rest, eat, gather, craft, walk, bank, wait) · not metered;
   - and the same step hours by `rule` (the record's, else the digest's `ruleOf`), by `as` and by `work.kind`;
   - the ends by `how` with the hours they closed (`blocked`, `empty`, `noslot`, `braked`, `dropped`), blocks and
     flaps with the hours they held a target, fights lost with their cost (the rest and the way back).
   Then the season's sum, a row a week, and **the ranking**: the twenty largest heads of hours that moved neither a
   level the stage asked nor a listed objective nor a need of either — named by rule and target, with their dates.
C. **The two joined** — `docs/season10/own/cost.md`. For every ledger row that was changed or ended: the hero-hours
   the fleet spent under it that the change made unnecessary, where the journal can say (the hours of the rule's own
   steps between two dates: the food hunts before 061, the potions brewed before 031, a fighter's training kills
   before 033, the objectives chased ahead of the stage before 036, the workers' fallbacks while their combat was
   barred, the hours the 12-06 cap held the purse); else "not measurable from the journal" and what record would have
   made it measurable. The other side as one table: the hours lost to defects and outages (down, stalls, spins,
   steps ended empty) and to plain waiting (merchants, events, the raid's windows). One closing number each, with its
   bounds: lost to rules that turned · lost to defects · lost to waiting · of all hero-hours.
D. **Against the board** — in `hours.md`: each fighter's days in each band of five levels (from the Worlds) beside
   the board's median and fastest third for that band (`logs/board/roads/ours.csv`, read only; if it is stale, run
   `roads.mjs` into a scratch directory, never into `logs/`), and the same for the crafts and gathering tracks: the
   days this fleet left in each band.
E. **What the engine never played** — `docs/season10/own/never.md`, from the journal and the Worlds: the lowest
   combat and skill level at which each rule of `decide.ts ORDER`, each `work.kind`, each interrupt class and each
   stage field was ever exercised; the bank's fewest slots and least gold seen; what of an opening no record shows
   (levels 1–20, the first tools, the first four expansions, an empty exchange). A list, nothing built.
F. **What the records lack** — in the report: the fields whose absence left a cell of C empty (a refused candidate's
   rule, a purchase held by a cap or a reserve with its name, an idle hour's cause, a party member's wait), each as
   one line "record, key, where it would be written", sized. Not built.

## Rules
- **Read-only for the engine**: nothing under `src/`, `scripts/check-*`, `scripts/scenarios/`, `scripts/digest.mts`,
  `scripts/board/` or `docs/arch/` changes. New files only: `scripts/season/decisions.mts`, `scripts/season/hours.mts`
  (their usage in each file's header: `node --import tsx scripts/season/<name>.mts [--from <day>] [--to <day>]
  [--out <dir>]`; no `package.json` or `CLAUDE.md` change) and `docs/season10/own/`. No new dependency.
- The scripts are for re-running in January and February: no clock but the newest record's (two runs give the same
  bytes), `--out` defaults to `docs/season10/own`, nothing is written under `logs/` or `.ammo/`; they read `logs/`
  in place and tolerate a torn last line and a day with no journal. The committed tables stay under 2 MB together;
  a larger table is written only with `--full` to a directory outside the repo.
- **No request to the game**; the storage is not opened; `.env` is not read. The raw log (`logs/raw/`) is opened only
  for a named day where the journal cannot answer.
- `docs/state.md`, `docs/decisions.md`, `docs/parked.md`, `docs/season-plan.md`, `stage.json` and
  `docs/season10/README.md` are read, not edited.
- A number the data cannot give is named as missing; an estimate says that it is one and gives its bounds. No rule is
  judged right or wrong here: the ledger says what happened and what it cost.

## The proof
1. A: every line of today's `docs/decisions.md` maps to a ledger row (the count printed); ten rows checked by hand
   against their sources, the ten named in the report; the examples of "Why" are all found.
2. B: for three days named in the report a hero's split sums to 24 h and agrees with that day's digest (its metered
   hours, minutes down, `wait` percent) within a percent; the season's rows sum to the days × 120.
3. C's table with its four closing numbers; D's bands; E's and F's lists.
4. The gate: `npm run typecheck`, `npm run check -- check-docs`; nothing else changed.
5. One commit, staged by path, pushed to `origin/rework`: `S10-01: season 9 read back`.

## Report
`tasks/S10-01-season-read-back.report.md`, **at most 60 lines**: Summary (the four closing numbers; the five rules
that cost most; **restart needed: no**) · The ledger in numbers (rows by kind and subject, the median days a
`season` rule stood, the rules with three or more exceptions) · The ranking of B (ten rows) · C · D · E · F ·
What the preparation chat should decide from this · Files. Its row in `docs/tasks.md` as `| S10-01 | … |` (at most
200 characters; `check-docs` counts only numbered rows and reports, so it asks for none: add it all the same).
