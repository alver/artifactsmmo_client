# 074 — Stage 5 rehearsed (read-only): the fleet with both fighters at 50

Read first: `docs/season-plan.md` (§ 4 "Stage 5", § 5, § 8), `stage.json`, `docs/arch/planner/stage.md`,
`docs/arch/planner/order.md` (a fighter's order, the no-XP guard), `docs/arch/planner/party.md`,
`tasks/004-achievement-map.report.md`, `tasks/026b-board-reading.report.md`, `tasks/068-party-today.report.md`,
`tasks/069-raid.report.md`, `public/data/achievements.json`, the board watch's reads (`logs/board/`).

## Why
The fighters stand at 46 and reach 50 about 12-04; stage 5 then comes into force. As written it names the crafts and
the gathering skills at 50, the party's third, its raid and runes, and **no `achievements` list** — so every
achievement is an objective again, the party plays no boss (a listed achievement asks), and a fighter at the cap has
no XP to pick. Nobody has looked at what the planner does then. The account holds 56 of 210 points. The planning
chat writes stage 5 from this report; nothing is built here.

## A. The rehearsal
A copy of the live World with First and Fifth set to combat 50 (XP 0; nothing else changed) and `stage.json` as it
stands, so stage 5 is in force:
- a zero-call scratch service's plan lines: each character's first steps and whys; then a played day — what a
  fighter does with no XP to gain (the no-XP guard, the XP pick, the fed rule, its tasks, an event, a need's kill),
  what the party does, what the workers' lanes do; whatever is blocked, idle or loops;
- the 14-day road: the points by day, each skill's level by day, each character's hours by kind of work.

## B. The points left
One table, every achievement not done: its code, points, what it asks, the count today, its gates (a combat or skill
level, a boss and its party, an event, a key or a paid way, a drop and its rate), whether the planner can take it
today in what the fleet holds — the fight at the floor alone, as a pair, as a trio with Fourth; the source known —
and its hours by the planner's own estimate; ordered by points an hour.
The sums: what is open at the cap with no new gear; what waits for a craft or gathering level (which, how far); what
waits for a boss the party cannot pass (which, and what passes it: 068's tables with the fighters at 50); what only
time gives (the counters).

## C. The board at the cap
From `logs/board/`, the accounts whose fighters stood at 50 (uaprsf, hunter2 and whoever else has them), for the days
after their cap:
- the achievements they closed, in order, with the dates;
- where their capped characters fought (the reads' positions, the kill counters, the gear worn) and with whom;
- how their other characters' combat levels moved: who was carried, where, how fast;
- what they wore at 50: the level 40–50 pieces and the craft levels those imply.

## D. What stage 5 needs — proposed, nothing built
- the `achievements` order: the first twenty the fleet can take by points an hour, the bosses among them;
- the `pieces` a fighter at 50 wants (from C, and what the solver prefers at B's monsters);
- the third: which worker gains the most from the party's fights (the XP a fight at each worker's level against its
  lanes' hours) — one worker or a rotation;
- what the engine lacks for it: a list of tasks with their sizes.

## Rules
- Read-only: no code and no docs change but this task's report, its table and the row in `docs/tasks.md`. Scratch in
  `D:\Temp\ammo-074`, a worktree of its own (it may run beside 073's session; CLAUDE.md's rule for the link to
  `node_modules`).
- No request to the game. The live World from a copy of `.ammo/storage.db` and its `-wal` made in `D:\Temp` (never
  opened in place; `ammo:v1:token` never printed, logged or copied further).
- Every number carries its source: the board's read and character, the planner's line, the catalog.

## Report
`tasks/074-stage-5-rehearsal.report.md`, **at most 120 lines**: A (the lines that matter, the oddities, the road's
points by day) · B (the sums and the top thirty rows) · C · D · **restart needed: no**. The whole table of B in
`tasks/074-stage-5-rehearsal.points.md`.
