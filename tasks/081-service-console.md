# 081 — The service's console: one window to stop and start it, opened at logon

**Small. `src/` is not edited: no restart.**

Read first: `scripts/serve.mjs`, `docs/arch/service.md`, `scripts/digest/README.md` and `scripts/digest/register.ps1`
(the pattern of a scheduled task here), `.claude/skills/verify/SKILL.md`.

## Why
- 12-03: Alex restarted the PC and the service stayed down 43 minutes (12:38 → 13:21 UTC) until he remembered to
  start it.
- Alex, 12-03: a job in the scheduler that starts it at logon — but the console has to stay visible to him, so he
  can stop and restart the service there; a batch file would do as well.
- A restart today is Ctrl+C, npm's "Terminate batch job (Y/N)?", then `npm start` typed again.

## Where this starts
The top of `origin/rework`: 080's commit or later — name it. The working tree may hold the planning chat's files
(`docs/state.md`, this file).

## A. The console
A wrapper under `scripts/service/` that Alex can also start by a double click:
- The window's title is `ArtifactsMMO service`; the working directory is the project root wherever it is started
  from.
- It runs what `npm start` runs — the build, then `scripts/serve.mjs` — with the same output in the window.
- Ctrl+C stops the service (the supervisor and its child, as now) and the window stays, with one prompt line:
  Enter starts it again, Q closes the window. A restart is Ctrl+C, Enter.
- No "Terminate batch job (Y/N)?" on the way, if it can be had simply (a Node wrapper that ignores SIGINT itself and
  spawns node, not `npm.cmd`, is one way). If the wrapper then repeats `start`'s two steps instead of calling it,
  `docs/arch/service.md` says the two go together.
- The supervisor's exit code 3 (the port is busy): one line saying a service already runs on 5173, then the
  prompt — never a loop. A failed build: its output stays, then the prompt.
- `npm start` itself stays as it is.

## B. At logon
`scripts/service/register.ps1` (with `-Remove`), on the digest's pattern: the scheduled task `ArtifactsMMO service`
for the current user.
- The trigger: at that user's logon, 30 seconds after it.
- Interactive, not elevated, **its console window visible** — the action is A's wrapper, nothing hidden.
- **No execution time limit** (the default 72 hours would stop the service on the third day); a second instance is
  not started while one runs; starts and keeps running on battery; not stopped at idle.
- If Windows refuses a logon trigger from a shell that is not elevated, the script says so in one line (register
  from an elevated PowerShell); the task still runs not elevated.
- A `-Show` switch prints the task's definition without registering it.
- `scripts/service/README.md`: the two files, the task, register / remove / run now, as the digest's README.
- You do not register it: that is outside this directory. Alex runs the command.

## Rules
- The live service is not touched: nothing here starts, stops or restarts it, nothing runs on port 5173, nothing
  writes under `logs/` or `.ammo/`. The wrapper is proved on the `verify` skill's footing (a spare port, throwaway
  storage, the zero-call mock); if the wrapper needs a way to be pointed there, it is an argument or an environment
  variable, off by default.
- No new dependency. The `.ps1` and any `.cmd` are CRLF on disk, as `CLAUDE.md` says.

## The proof
1. The wrapper on the spare port: it starts and the page answers; the child's end brings the prompt; Enter brings
   the service up again (a second boot line); Q closes it and no node process of it is left. The port busy: the
   line and the prompt, no loop. Say what was exercised and what was not — Ctrl+C by hand is Alex's to try.
2. `register.ps1 -Show`: the definition printed — the logon trigger and its delay, no time limit, the action, the
   working directory.
3. The gate: `npm run typecheck`; `npm run check -- check-docs` green (no engine or check file is touched, the whole
   `npm run check` is not needed); the reference follows: `docs/arch/service.md` (how the service is started and
   restarted), `CLAUDE.md`'s Commands (one line), inside their budgets.
4. Commits, staged by path, pushed to `origin/rework`: `Rework notes` (the planning chat's files where they differ
   from `HEAD`), then `081: the service's console`.

## Report
`tasks/081-service-console.report.md`, **at most 30 lines**: Summary (A and B as built; what the proof exercised;
the gate's line; **restart needed: no**) · Decisions for Alex · How Alex verifies (the register command; at his next
restart: Ctrl+C in the old console, then the window opened by a double click or by
`schtasks /Run /TN "ArtifactsMMO service"`; in it Ctrl+C, Enter; after the next logon the window is there by
itself) · Files.
