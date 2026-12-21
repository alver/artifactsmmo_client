# 120 — A throw never leaves a hero standing: the stack overflow of 12-21, a defect skipped, the watchdog

**Urgent: the fleet stands now. A first, then B and C. An engine change: a restart (Alex's), not inside 20:30–22:15
UTC on 12-22 (the raid's window). The long holidays follow: the service is to run unattended for days after this.**

Read first: `docs/arch/service.md` (the supervisor, the uncaught handler), `docs/arch/planner/core.md` (the decision,
the brakes, `fallback`), `docs/arch/runner.md` (holds, waits), `docs/journal.md` (`nostep`, `defect`, `server`,
`flap`), `docs/digest.md` (Trouble); `tasks/S10-07-seams.report.md` (`s9-decisions.mts --compare`).

## Why
- **12-21 07:29:41 UTC** the first `server uncaught exception: RangeError: Maximum call stack size exceeded`
  (`logs/raw/2026-12-21/07.log`, line ~1075), then every 5 minutes (a timer's path: `consumables.ts:282 → chainSec →
  billOf → need → fleetSec → actionSec → tollFare → reach.ts nearestSpot`; others through `gear.ts gearPieces`,
  `party.ts raidParty`, `reach.ts wayIn`, `wears.ts lacking`, `roles.ts rolesOf` — the top frame differs each time).
- **Every decision throws the same.** `nostep` "Maximum call stack size exceeded" ×1,819 by 09:30: First from 07:32:42
  (right after its Craft 83× Mithril Bar ended), the others as their running steps ended — Second 08:50, Third 08:55,
  Fourth 09:18, Fifth 09:24. From 09:24 to 12:38 UTC no hero acted. Nothing restarted it: the process lived, the
  supervisor (`serve.mjs`) restarts on an exit only.
- **A restart does not cure it.** Alex restarted at 12:38 UTC (run `b3g8`, `d9ab650`): all five decided at boot
  (12:38:24–29), then First at 12:41:33 and Fourth at 12:41:49 threw again — each right after a Mithril Bar craft ended
  (First 22 bars, Fourth 19; the bars of weaponcrafting 48 → 49's Mithril Axes). A lead, not a conclusion: the bars
  covered, the next branch recurses without end.
- The outlook's child played the World of 10:33 UTC and wrote its forecast at 10:59 (135): it threw nothing or
  swallowed it — a lead too.
- The traces stop at 10 frames (Node's default `Error.stackTraceLimit`): the recursion's base is in no line, and
  `nostep` keeps only the message.

## Where this starts
The top of `origin/rework` — name it (the live run `b3g8` runs `d9ab650`). The working tree holds the planning chat's
files (this task, `tasks/121-*.md`, `docs/state.md`): commit them first as `Rework notes`. Task 121 (read-only) may run
beside this one; its commits are its own files only.

## The change
- **A. The cause.** Reproduce on a copy of the live storage (the World of now, its bank's bars) with the whole stack
  (`Error.stackTraceLimit = Infinity` in the reproduction). Name the recursion: the functions of its repeating part and
  the data that makes it endless. Repair it where it starts — a depth cap or a seen-set alone is not the repair unless
  the reason it recursed is named and is the cap's to stop. Show the throw on the start's commit and each of the five
  heroes' decision on the copy after.
- **B. A throw never leaves a hero standing.**
  - B.1 The record: the service raises `Error.stackTraceLimit` (50 is enough); `nostep` and the uncaught/unhandled
    records carry the stack. A message's stack is written once an hour; its repeats are counted.
  - B.2 Where the decision scores its targets one by one, a target whose scoring throws is left out of this decision and
    named — a `defect` record (who, the target, the stack, once an hour a target) — and the decision goes on with the
    rest. If the decision throws outside any one target, the hero takes its role's fallback (a worker's lane gather, a
    fighter's task — the `fallback` rule's own step), its line "fallback after a defect: <message>". Whatever the shape,
    the rule is: a throw in the decision never leaves an owned, switched-on hero without a step for more than a
    minute, while its fallback can be taken.
  - B.3 The timers (the event refresh and its orders, the status, the market's and the raids' reads) catch their own
    throws, a line an hour: a throw there stops nothing else.
- **C. The watchdog.** If no owned hero has sent an action for 20 minutes while the game answers (no runner hold, no
  outage), and no known wait explains it (a raid window's wait, every hero in a bank or `noslot` wait — what the code
  knows as a wait), the service writes a `wedge` record (who has stood since when, the last `nostep`/`defect` message)
  and exits with a code of its own; `serve.mjs` restarts it with its doubling delay and one line `[serve] wedged —
  restarting`. A hero without a step for 30 minutes shows in `logs/status.json` and on the page. The digest's Trouble
  table counts `wedge` and `defect`.
- **D. Say, change nothing:** from the journal of 12-14 to 12-21, what else left a hero without a step for more than
  30 minutes (kinds, counts, the longest) — for the planning chat.

## Rules
- **No request to the game from the task.** The live World from a copy of `.ammo/storage.db` and its `-wal` made in
  `D:\Temp` (never opened in place; `ammo:v1:token` never printed, logged or copied further); deleted at the end.
- `stage.json` and the stored config are not edited.
- Where nothing throws, every decision reads as on the start's commit: `s9-decisions.mts --compare` 215 of 215 (outside
  the branch A repairs, said with its rows).

## The proof
1. A: the throw on the copy at the start's commit, the repeating frames of the whole stack (a few lines), green after;
   the five decisions on the copy.
2. Checks or scenarios, red before, green after, on the fake: a target whose scoring throws (injected) — the decision
   taken without it, a `defect` with a stack; the whole decision throwing — the fallback step; a timer's throw —
   caught, the rest runs; the watchdog — no action for 20 minutes, the exit code; a raid window's wait or bank waits —
   no exit.
3. `s9-decisions.mts --compare`: 215 of 215.
4. The gate: `npm run typecheck`, `npm run check` whole; the reference follows: `docs/arch/service.md`,
   `docs/arch/planner/core.md`, `docs/arch/runner.md`, `docs/journal.md`, `docs/digest.md`, `docs/arch/checks.md`;
   `check-docs` green.
5. Commits, staged by path, pushed to `origin/rework`: `Rework notes`, then `120: a throw never leaves a hero standing`.

## Report
`tasks/120-a-throw-never-stands-a-hero.report.md`, **at most 30 lines**: Summary (the cause in two lines and its
repair; B; C; D's table; the gate's line; **restart needed: yes — not inside 20:30–22:15 UTC on 12-22**) · Decisions
for Alex (none is expected) · How Alex verifies (after the restart: all five step on; the digest's Trouble without
`nostep` storms; a `defect` or `wedge` line names its stack) · Files. Its row in `docs/tasks.md`.
