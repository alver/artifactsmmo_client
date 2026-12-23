# 126 — A hang is restarted from outside: the supervisor's own look, the stack before the kill, the cause of 12-23

**Urgent: today, before the holidays — the service then runs unattended for days. A and B first, in a commit of their
own: Alex restarts on them even if C is not found. An engine change: a restart (Alex's), not inside 20:30–22:15 UTC on
12-24 (the raid's window).**

Read first: `docs/arch/service.md` (the supervisor, the process), `scripts/service/README.md`,
`docs/arch/planner/core.md` (the decision, `defectStep`, the watchdog), `docs/digest.md` (the head's lines, Trouble);
`tasks/120-a-throw-never-stands-a-hero.report.md`.

## Why
- **12-23 00:55:28 UTC the service (run `7gyd`, `d3094bb`, up 8 h) stopped doing anything** until Alex restarted it at
  09:00 (run `xm0u`): 8 h of five heroes. The last journal records: Third's `lvl:combat:44` ends (58 of 58) at
  00:55:28.850, its `sample` at .858, the status at .853 with Third's step null. No step for Third, no action of anybody,
  no status, no raw line after.
- **It was a hang, not an exit.** Alex's console window at 10:00 local: the last line is "[server] prod —
  http://localhost:5173/"; no "[serve] service exited", no "[console] the service stopped". The process lived. The
  computer was awake (the hourly digest and the board's reads ran all night); the page did not open.
- **Nothing we have sees it.** `serve.mjs` restarts on an exit only; 120's watchdog is a part of `minute()`, on the event
  loop that hung.
- The likely place, **not proven**: the synchronous decision for Third. Against reading too much into it: a step's end to
  the next step takes a median 2.1 s, 90% under 13.4 s, at most 38 s (387 of them, 12-22 00:00 → 12-23 00:55), so
  anything in those seconds fits. No `defect`, `nostep`, `wedge` or `server` record before it (two `defect` lines at
  00:44:13, the stage's pieces waiting for Golden Dust: ordinary).
- After the restart the same hero decided well: `mat:cooked_rat_meat` ×129 at 09:01:27. The World was not the same: the
  100 Star Dust of the bid had filled (claimed 09:01:30).
- The exact state is gone: the restart went on over `.ammo/storage.db`. What is left: `logs/world/2026-12-23.json` (the
  World of 00:00:23 UTC), `logs/journal/2026-12-22.jsonl` and `2026-12-23.jsonl`, `logs/raw/2026-12-22/`,
  `logs/raw/2026-12-23/00.log` (to 00:55:21: the rest was in the buffer), `logs/market/2026-12-23.jsonl`. The status of
  00:55:28 is overwritten; from it: bank 167 codes of 190, gold 351,164; First 78 of 122 Cultist Acolyte
  (`src:tasks_coin@First#9`); Second 0 of 233 Skeleton (`src:tasks_coin@Second#1`); Fourth 2 of 63 Hellhound
  (`lvl:combat:49@Fourth#1`), hp 699 of 1640; Fifth 0 of 5 Sandwarden (`src:golden_dust@Fifth#1`) at (-2, 21); Third at
  (1, 14), hp 831 of 1535, gold 793; the outlook idle.

## Where this starts
The top of `origin/rework` — name it (the live run `xm0u` runs `c7f59ea`). The working tree holds the planning chat's
files (this task, `docs/state.md`, perhaps `stage.json`) and `scripts/service/stack.mjs`: commit the chat's files first
as `Rework notes`; `stack.mjs` goes with A and B.

## The change
- **A. The supervisor looks from outside.**
  - A.1 The service sends a beat to `serve.mjs` over the IPC channel every 15 s, from a plain timer on its event loop.
    `serve.mjs` with no beat for **3 minutes** takes it for hung. Say the longest block of the event loop you can find
    in ordinary play (a decision, the boot); if it comes over 1 minute, raise the limit to three times it and say so.
  - A.2 The limit counts the supervisor's **own ticks** without a beat, not the clock's difference: a computer that slept
    wakes to no kill. From a start to the first beat the limit is longer (the catalog, the boot): 5 minutes.
  - A.3 Hung: the look of B, then the kill **of the whole tree** (the outlook's child must not live on: on Windows a hard
    kill runs none of the service's `exit` handlers), then a restart with the doubling delay and one line
    `[serve] hung — no beat for 3 min — restarting`. The look never holds the restart longer than 60 s, and its failure
    never stops it. Ctrl+C, exit codes 3 and 4 and `--watch` stay as they are.
  - A.4 The record: the next boot writes a `hang` record (the last beat, the kill, the stack's file, its top function);
    the digest's head and its Trouble count it. A few words the beat carries cheaply help most — who is being decided and
    since when — so the record names the hero even when the look fails.
- **B. The stack before the kill.** `scripts/service/stack.mjs` (the planning chat's, written 12-23) attaches to a live
  process by its pid, pauses it eight times and writes the JavaScript stacks with their source lines and the top frames'
  locals, and copies `.ammo` without the `-shm`. It was run on Linux only (a looping process: the loop's function and
  line named; an idle one: "nothing is looping"). **Prove it on Windows** on a throwaway process under `tsx` (never the
  live service), repair what fails, rewrite it as you like. The supervisor runs it with `--pid`; the stack goes to
  `logs/hang/<stamp>.txt`, the copy of `.ammo` to `.ammo/hang/<stamp>/` (the last three kept, never committed, and never
  a copy of `.ammo/hang` itself). By hand it stays `node scripts/service/stack.mjs`, a line in
  `scripts/service/README.md`.
- **C. The cause, at most two hours of looking.** Build Third's decision of 00:55:28 as near as the leftovers allow (the
  World of 00:00 carried on by the journal, or today's storage put back to it) and decide for each hero, varied over what
  is not known (the clock, hp, the bank's last deposits: 198 + 198 Sunflower, 35 Raw Hellhound Meat). Beside it read every
  loop a decision, an end of a step or a `sample` runs without a bound (`while`, `for (;;)`, a queue that can grow, a
  memo missed on a fresh World as in 120). A decision that takes minutes is a find as good as an endless one. Found:
  repaired where it starts, red before and green after. Not found: say so, with what was tried; B catches the next one.
- **D. A decision has a ceiling** — only if a cheap, deterministic place for it exists: a count of work (not the clock:
  `decide()` stays pure) far over any ordinary decision, past which it throws, so 120's B.2 leaves the target out with a
  `defect` and its stack, and the hero steps on without a restart. Say the count of ordinary decisions and the ceiling. If
  no such place covers the search's main loops, leave D out and say why.
- **E. Say, change nothing:** after a Windows restart in the night (an update), does the service come back with nobody
  logged on? The task `ArtifactsMMO service` starts at logon. What it would take, in three lines.

## Rules
- **No request to the game.** The live World from a copy of `.ammo/storage.db` and its `-wal` in `D:\Temp\ammo-126`
  (never opened in place; `ammo:v1:token` never printed, logged or copied further); deleted at the end.
- The live service is not looked at with the debugger, not stopped, not restarted; nothing of a test uses port 5173 or
  kills a process by its name: only by the pid the test started.
- `stage.json` and the stored config are not edited.
- No whole-road outlook run. A run of checks stays below normal priority: it does not starve the live outlook.
- Not here: `partyWants` in the road, a paid leaf whose pieces wait for a closed source (125 F.2), 124's D, the Empress's
  search (E6) — task 127.

## The proof
1. A and B with the real `serve.mjs` on a spare port, throwaway storage and the zero-call mock (the `verify` skill), the
   limit shortened by an environment variable: a service made to loop on purpose → the stack's file names the loop's
   function, the tree is gone (the outlook's child too), the new run boots, its `hang` record; the look made to fail →
   the restart comes all the same; a busy block under the limit → no kill; the supervisor's ticks stopped and resumed (a
   sleep) → no kill; Ctrl+C and exit codes 3 and 4 as before.
2. C: red before, green after, or the list of what was tried. D: an injected endless target → a `defect` with its stack,
   the hero's step taken.
3. `s9-decisions.mts --compare`: every row as on the start's commit, outside what C repairs (named).
4. The gate: `npm run typecheck`, `npm run check` whole; the reference follows: `docs/arch/service.md`,
   `docs/arch/planner/core.md` (C, D), `docs/journal.md`, `docs/digest.md`, `scripts/service/README.md`; `check-docs`
   green.
5. Commits, staged by path, pushed to `origin/rework`: `Rework notes`, `126: a hang is restarted from outside`, then C and
   D as `126: <the cause>`.

## Report
`tasks/126-a-hang-is-restarted.report.md`, **at most 30 lines**: Summary (A and B with the test's lines; C's cause and
repair, or what was tried; D or why not; E's three lines; **restart needed: yes — Ctrl+C, then Enter in the console; not
inside 20:30–22:15 UTC on 12-24**) · Decisions for Alex (none is expected) · How Alex verifies · Files. Its row in
`docs/tasks.md`.
