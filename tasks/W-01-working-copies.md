# W-01 — Agents work in copies of their own: two standing worktrees, the landing, a faster gate, a reviewer

**A task of the process line (`docs/process.md`). Run it after 127 is accepted, in the live folder: the last task that
edits there. No engine change, no restart.**

Read first: `docs/process.md`; `CLAUDE.md` (Working rules); `docs/arch/checks.md` (Running them); `scripts/check.mts`;
`scripts/check-docs.mts`; `.claude/skills/verify/SKILL.md`; `docs/arch/service.md` (The process).

## Why
- **A task edits the folder the service runs from.** Since 120 and 126 the service restarts by itself, and
  `scripts/serve.mjs` starts `src/server/main.ts` of that folder: a restart in the middle of a task boots half-written
  code. The outlook's child and the hourly digest start from the same files on every run.
- **Two sessions in one folder meet.** S10-09 committed the preparation chat's open files; 106 had to commit
  `docs/tasks.md` without 106b's row; `check-onepage` ran past its 300 s beside other runs (122, 123).
- **The gate has grown**: `CLAUDE.md` says about 6 min; the reports say 757 s (112), 1,109 s (S10-10), 851 s (S10-11),
  1,162 s (126). It runs four at a time on 16 cores.
- **Heavy runs starve each other**: the live outlook is killed at 90 min, half its runs of 12-22/23 among them.

## Where this starts
The top of `origin/rework` after 127 — name it. The working tree may hold the chats' files (`docs/state.md`,
`docs/process.md`, this task, perhaps `stage.json`): commit them first as `Rework notes`.

The names used below: the **live folder** is `G:\alex\projects\artifactsmmo`, on `rework`; a **copy** is a git
worktree of it.

## The change
- **A. Two standing copies** under `D:\Herdr\worktrees\artifactsmmo\` (Alex's Herdr keeps its worktrees there):
  `fleet` (branch `fleet`: the engine, the stages; one task at a time) and `season` (branch `season`: the S10 tasks, the
  model's runs, read-only studies), both from `rework`.
  1. Made with `herdr worktree create` where a Herdr server answers, so Herdr lists them (its `--help` first: this file
     quotes no flag as proven); else with `git worktree add`, and the report gives Alex the line that opens them in Herdr.
  2. Each has its own `node_modules` by `npm ci`. Never a link or a junction to the live folder's (task 071).
  3. A copy has no `.env`, no `.ammo/`, no `logs/`: the real service cannot start from it, and it stays so. Say whether
     `.claude/settings.local.json` is tracked; if not, copy it once, so an agent there is not stopped by questions
     already answered.
  4. The live `logs/` and `.ammo/` are read by the live folder's absolute path (`.ammo` through a copy, as always). List
     the scripts that read `logs/` relative to their folder; give a way to name the live one, reading only, to those that
     `npm run outlook` and `tasks/S10-14-the-watch-from-day-one.md` need. The rest are only listed.
- **B. The landing**: `npm run land` (`scripts/work/land.mjs`), run in a copy; the only way code reaches the live folder.
  1. It refuses, with one line that says why, when the copy has uncommitted files; the live folder is not on `rework`;
     the copy's branch does not hold `rework`'s top (then: merge `rework` in, first); the gate was not green on this
     code; or a file it would change is changed and uncommitted in the live folder.
  2. "The gate was green": a whole green `npm run check` on a clean tree, `npm run typecheck` before it, notes its
     commit in the worktree's git directory. Commits after it that touch only `docs/`, `tasks/`, a `.md` or the chats' data
     (`stage.json`, `watch/`) need `check-docs` alone; anything else, a merge of the other copy's code too, the gate again.
  3. Then: `git merge --ff-only` in the live folder, the push to `origin/rework`, and one line: the commits landed, and
     whether they touch what the running service loads (`src/`, `public/data/`, `package.json`: "a restart is due").
     It starts, stops and builds nothing, and never forces a push. `--dry-run` says all of it and does nothing.
  4. Two landings at once: the second waits for the first.
  5. `docs/tasks.md merge=union` in `.gitattributes`: two copies each add a row at its end.
- **C. The gate's minutes.**
  1. Measure the whole run at 4, 8 and 12 at a time, below normal priority: total seconds, the five longest checks, any
     that nears its timeout; say whether the live outlook ran beside it. Take the fastest that leaves every check under
     half its limit (raise a limit rather than lose the speed, and say so). `AMMO_CHECK_PARALLEL` overrides it.
  2. `npm run check -- a b c` runs several by name: a task runs its own area's checks while it works and the whole gate
     once at the end.
  3. `CLAUDE.md`'s and `docs/arch/checks.md`'s "about 6 min" and "four at a time" follow what you measured.
- **D. One heavy run at a time**: a machine-wide lock (`scripts/work/heavy.mjs`: a file outside every copy with the pid,
  the command, the start; a dead pid's lock is taken over). Taken by the whole gate, `npm run outlook`,
  `scripts/season/day0.mts` and `s9-decisions.mts`; a named check takes none. Who waits says for whom, once a minute.
  The live service neither takes nor reads it.
- **E. How a task runs**: a project skill `.claude/skills/task/SKILL.md`, at most 80 lines, for "run task <file>":
  1. Start in the right copy (`fleet` or `season`, by the task's name or its word); the chats' open files in the live
     folder committed there as `Rework notes` first (by path, only the task files, `docs/state.md`, `docs/decisions.md`,
     `docs/parked.md`, `docs/season-plan.md`, `docs/process.md`, `docs/season10/README.md`, `stage.json`, `watch/`);
     then `rework` merged into the copy's branch.
  2. The work; the area's checks by name; the whole gate once.
  3. **The review**, when `src/` or `scripts/serve.mjs` changed: a second agent with a fresh context gets the task file and
     the diff against `rework`, not the executor's story, and changes nothing. It answers: what the task asks and the
     diff lacks; what the diff does unasked; a hard rule of `CLAUDE.md` or `.claude/rules/` broken; a way a hero could
     be left standing. Each finding with its `file:line`. Inside Herdr (`HERDR_ENV=1`) it is an agent in a pane beside,
     so Alex sees it; elsewhere a subagent. The executor repairs or answers each finding; one round, a second only
     after a repair in `src/`.
  4. The report and its row; the commit; `npm run land`.
  5. The report ends with one line, `Run:` — start and end (local time), the model, the gate's runs and seconds, the
     review's findings (repaired / answered). It is what the choice of models will later be judged on.
- **F. The rules follow.** `CLAUDE.md`'s Working rules: a task changes its copy, never the live folder, except by
  `npm run land`; scratch stays in `D:\Temp`; the live folder's `node_modules` as it stands. `npm run land` among the
  Commands. `docs/arch/checks.md`; `docs/arch/service.md`, one line: what the live folder is.

## Rules
- The service, its console, the watchdog, the logon task, the digest's and the board watch's scheduled tasks stay exactly
  as they are, in the live folder. Nothing under `src/`, `scripts/serve.mjs` or `scripts/service/` changes.
- No request to the game. `npm ci` may read the npm registry; no new dependency.
- Herdr's own configuration and the files in Alex's home folder are not changed. No other project's worktree is touched.
- A worktree that is there already (127 kept one in `D:\Temp\ammo-127`) is left alone.
- The tests of B run on a throwaway clone in `D:\Temp` with a bare repository as its remote: never a trial push to `origin`,
  never a trial merge in the live folder.
- Not here (`docs/process.md`, Later): a dispatcher, a queue for the night, the choice of models, other agents than
  Claude Code.

## The proof
1. In the throwaway clone, a check (`scripts/check-land.mts`): each refusal of B.1; a landing; a docs-only commit after
   the gate; two copies that each add a row to `docs/tasks.md`; two landings at once; an open file of the chat's in the live
   folder is still there, unchanged, after a landing that does not touch it.
2. D: two heavy runs started together, one waits; the holder killed, the other goes on.
3. **The whole gate green in both copies**: nothing in it may lean on the live folder. C's table.
4. This task's own last commit is made in `fleet`, once the copies stand, and arrives by `npm run land`.
5. Commits, staged by path: `Rework notes`, `W-01: working copies, the landing, a faster gate, a reviewer`.

## Report
`tasks/W-01-working-copies.report.md`, **at most 30 lines**: Summary (A–F a line or two each, C's table; **restart needed:
no**) · Decisions for Alex (none is expected) · How Alex starts a task in Herdr, step by step, for an engine task and for
a season task beside it · Files · the `Run:` line. Its row in `docs/tasks.md` (`| W-01 | … |`).
