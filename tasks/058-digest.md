# 058 — The digest: a day of the journal in one small file, written every hour

Read first: `docs/journal.md` (the records, the meter, the status, the reader), `scripts/journal.mts`,
`docs/arch/planner/stage.md` ("The Stage card": the status's `stage`), `scripts/board/README.md` (the schedule: the
hidden wrapper, `register.ps1`), `stage.json`.

## Why
The fleet is steered from the planning chat. The chat reads files of this directory and runs nothing; a day of the
journal is 300–450 kB, too much for it to read, and `npm run journal` needs a session here. So the chat sees what the
fleet did only when a task digs it out. The digest is the journal's day made small enough to read every morning: a
file a UTC day and one file of the days in a row, written by a scheduled run that is no part of the service — so it
is written while the service is down too, and says so.

Its reader is a model in a chat. From these files alone it has to answer: is the service up, and when was it not;
what went wrong since yesterday; do the fighters gain at the stage's pace; where did each hero's time go; which fights
run worse than their forecast; what has been asked for longest with nobody working on it. Where this text leaves a
choice open, choose for that reader: fewer, denser rows; numbers before words; nothing it would have to add up itself.

## Where this starts
The top of `origin/rework`: `057: small repairs` if it has landed, else 056's second commit — name it. The working
tree may hold the planning chat's files (`docs/season-plan.md`, `stage.json`, `tasks/*.md`) and, if task 057 is in
work in another session, its files: none of them is yours, leave them exactly as they are.

## What is (11-30)
- `logs/journal/<day>.jsonl`: ten days since 11-21, 119–445 kB a day. `scripts/journal.mts` prints its tables for a
  window to the console; nothing keeps them, and no table spans the days.
- `logs/status.json`: the fleet now, rewritten every minute; more than two minutes old means the service is down. Its
  `stage` holds the stage in force, the fighters' levels, each named skill (holder, level, `to`) and each listed piece:
  `worn`, `bank`, `asked` (for whom) and `waits` (the craft level, each short material with its source), from the
  outlook's needs of `needsFrom`.
- `logs/world/<day>.json`: the day's World. `logs/market/`: the market's reads.
- The scheduled task `ArtifactsMMO board watch` runs `scripts/board/run.vbs` every two hours with no window.
- No file holds a day's sums, a row a day, or since when a piece has been asked for.

## A. A day's file: `logs/digest/<YYYY-MM-DD>.md`
The UTC day of the journal's file of that name. **At most 12,000 characters.** Markdown: a table where rows repeat, a
line where one fact stands; no sentence that only introduces. Today's file is rewritten at every run and says "so far,
to hh:mm"; a past day's is written whole by the first runs after 00:00 UTC (until the steps that began in it have
ended) and then left alone. Its sections, in this order:

1. **Head.** The day, when written, the span of its records. The service: each run (id, the commit's first 7, from,
   to), the restarts, the minutes down — from a run's last record to the next `boot`, and at the end from the status's
   `t` when it is more than two minutes old. A service that is down now is the file's first line: "DOWN since hh:mm".
   The game's outages: the `pause` and `server` records — how many, the minutes held, by status.
2. **The fleet.** Points at the day's start → end and the achievements completed. Gold start → end, in and out by
   source as far as the records split it (fights, tasks, merchants, the exchange, a bank expansion); what they do not
   split is one line that says so. The bank: slots used and free, the next expansion's price. The stage in force, and
   the change if the day had one.
3. **Each hero**, five blocks of one shape. Its role. Combat and each lane's level start → end; XP by skill. XP an
   hour: a fighter's combat XP over its fight, rest and eating hours and over the day's hours; a worker's lanes
   likewise. The metered hours of the day's hours, and the meter's groups in percent. Its steps summed by the order's
   rule and the target — the `step` record has no rule id, so the rule is read from the why's lead-in against
   `decide.ts ORDER`'s labels, a why that matches none is "other": steps, hours run, units done of planned; the six
   largest by hours. What it is on at the end.
4. **Fights.** A row a hero and monster: fights, won, lost; the forecast's win rate against the rate won; the
   forecast's seconds a win against the seconds a win run; XP a fight; XP an hour. By fights, descending. A row is
   marked when it gave no XP, or when over 20 fights or more the rate won is more than 10 points under the forecast.
5. **Trouble.** The steps' ends by `how`. Then blocks, flaps, stalls, `nostep`, `defect`, stopped queues and `slow`
   samples: a count each, and its five most frequent lines (who, target, why).
6. **Asked longest** (C).
7. **The market.** Bought: code, units, price, for whom; the day's gold against the purse; the five most wanted.

A section that would not fit keeps its top rows and ends "… and N more"; an empty one is one line, "none".

## B. The days: `logs/digest/days.md`
**At most 10,000 characters.** Rewritten at every run from a row a day kept in `logs/digest/days.json`; a past day's
row is computed once. The first run fills every day the journal has.

1. **The pace.** The stage in force and the days left to the deadline. A fighter a row: level, the stage's `fighters`,
   XP left to it, XP a day (the mean of the last three whole days), the days at that pace and the date it lands. A
   named skill a row: holder, level, `to`, XP a day over the same three days, the days at that pace.
2. **A row a day**, the last 14 whole days and today so far; older days a row a week, as means. Metered hero-hours of
   120; minutes down; restarts; each fighter's level, combat XP gained and XP an hour; each named craft's level;
   fights won and lost; points; gold; the bank's free slots; blocks; `wait` in percent.

## C. Asked longest
What the planner has asked for and the fleet still lacks, by how long.
- The stage's pieces come from the status's `stage.pieces`: those with someone in `asked`. Nothing is computed.
- Tools and bags are needs too, and the status does not list them. If the service already leaves them on disk with no
  road played for it, take them from there. If not, they are left out, and the report says what carrying them would
  take.
- `logs/digest/needs.json` keeps, a need (the code and for whom): the first run that saw it asked, the last, and its
  `waits` then. A need a run no longer sees asked is dropped. Before the digest's first run there is no age: the table
  says "≥ N d" from that day on.
- The work on it: the journal's `step` records whose `target`, `parent` or `for` names it, over its age — steps,
  hours run, the last one's time.
- The table: the need, for whom, asked for (days), waits for, steps, hours, the last step. The oldest first, at most
  15. Marked: asked for two days or more with no step in the last 48 hours; and any need whose `waits` is "nothing: it
  can be made now" on two runs in a row.
- A missing or stale status: the last list seen, with its time.

## D. The run and the schedule
- `scripts/digest.mts` and `npm run digest` (`-- --day <YYYY-MM-DD>`, `--rebuild`: every day again, `--dir <logs>`,
  `--out <dir>`). It shares the reader's parsing and sums with `scripts/journal.mts` — one module both import; the
  reader's own output stays byte for byte.
- It reads `logs/journal`, `logs/status.json`, `logs/world`, `logs/market`, `stage.json` and the catalog. It writes
  only under `logs/digest/`, each file through a `.tmp` and a rename. No request to anything; `.env` is not read.
- The service writes those files while the digest reads them: a torn last line is skipped, a status that does not
  parse is read once more.
- A run writes today's file, yesterday's while it is not whole, `days.md` and the two `.json`; and a line in
  `logs/digest/runs.jsonl` (start, seconds, the files with their sizes, an error). An hourly run takes under 5 s, a
  rebuild of the ten days under 20 s.
- The scheduled task `ArtifactsMMO digest`, made as the board watch's is: the current user, every hour at minute 5,
  run as soon as possible after a missed start, stopped after 5 minutes, no second instance, **no window on Alex's
  screen**. Its wrapper, its `register.ps1` (register, remove) and a short README are in `scripts/digest/`.
  Registering this task is a system change outside the project folder: it is allowed for this task, and it is the
  only one.

## Proof
1. A check, `check-digest`, on fixtures (`scripts/fixtures/journal-2026-01-15.jsonl`, with a status, a World and a
   stage beside it, made up where none exists): the day's file and `days.md` are the ones the check holds, inside
   their budgets; a torn last line; a stale status gives "DOWN since"; a need seen asked on two runs a day apart is a
   day old; a need no longer asked is dropped; a second run on the same input changes no byte but "written at".
2. A real run over `logs/`: each file's size and the run's seconds. For one whole day and one hero, the time by
   group, the levels and the lost fights beside `npm run journal -- --from … --to …` for the same window: they agree.
3. The head of 11-30 names that day's runs (one is up since 13:36 UTC) and the game's outages (it was unavailable
   twice that day): the times as the digest gives them, one of them checked against the raw log.
4. The scheduled task registered and run once by `schtasks /Run`: the files' times moved and no window appeared (say
   how you know); `schtasks /Query /TN "ArtifactsMMO digest" /V /FO LIST` — the next run.
5. The gate: `npm run typecheck`, `npm run check` whole. `docs/digest.md` (new, short: the files, their sections, the
   commands, what the marks mean), its line in `CLAUDE.md`'s list under the map and the command's line;
   `docs/arch/checks.md` (the check); `check-docs` green.
6. Commits, staged by path, pushed to `origin/rework`: `058: the digest`.

## Rules
- `CLAUDE.md`'s working rules hold, with the one exception this task makes: the digest writes under `logs/digest/`,
  and nowhere else under `logs/`.
- `src/` is not edited, so nothing here asks for a restart. If a table needs a key the journal or the status does not
  carry, the table goes without it and the report names the key; a later task decides.
- No request to the game, no new dependency.
- The budgets are part of the task: a file over its budget is a failed check, not a longer file.

## Report
`tasks/058-digest.report.md`, **at most 50 lines**: Summary (A to D, a line or two each; the sizes and seconds of the
real run; the proof's points; what is committed; the gate's line; **that no restart is needed**) · What the digest
could not say and which key it lacks · Decisions for Alex · How Alex verifies (the file to open) · Files.
