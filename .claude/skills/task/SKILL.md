---
name: task
description: Run a task file of this project ("run task tasks/<file>.md") in its working copy — fleet or season — with the area's checks, the whole gate once, a fresh-context review of an engine change, the report with its Run line, the commit and `npm run land`.
---

# Run a task

The live folder `G:\alex\projects\artifactsmmo` (on `rework`) runs the service and holds the chats' files; a task works in
a copy and reaches it only by `npm run land` (`docs/arch/work.md`). Note the start time (local) first.

## 1. Start in the right copy
- `season` (`D:\Herdr\worktrees\artifactsmmo\season`, branch `season`): an `S10-…` task, a task "of the season line",
  the model's runs, a read-only study. `fleet` (`…\fleet`, branch `fleet`): every other — the engine, the stages, `W-…`;
  one at a time. Not in that copy? Work there by its absolute path, or tell Alex to open it in its Herdr workspace.
- The chats' open files: `git -C G:/alex/projects/artifactsmmo status --short`. Of those, stage by path only the task files
  (`tasks/*.md`, not reports), `docs/state.md`, `docs/decisions.md`, `docs/parked.md`, `docs/season-plan.md`,
  `docs/process.md`, `docs/season10/README.md`, `stage.json`, `watch/`; commit them there as `Rework notes` and push
  (`git push origin rework`). Nothing else in the live folder is touched.
- In the copy: `git merge --no-edit rework`. Name the start: `git rev-parse --short rework`.

## 2. The work
- `CLAUDE.md` holds in the copy. It has no `.env`, `.ammo/` or `logs/`: the live ones are read by the live folder's path,
  never written; scratch goes to `D:\Temp`.
- While working, the area's checks by name: `npm run check -- <a> <b> …` (one name: its whole output). Commit by path.

## 3. The review — when `src/` or `scripts/serve.mjs` changed
- `git diff rework...HEAD > D:/Temp/<task>-review.diff`. A second agent with a fresh context gets the task file and that
  diff, not your story, and changes nothing. Its prompt:
  > Review a change against its task. Read `<task file>` and the diff `D:/Temp/<task>-review.diff`, with `CLAUDE.md`
  > and `.claude/rules/`; read the code the diff touches as you need. Change nothing. Write to
  > `D:/Temp/<task>-review.md` four lists, each finding with its `file:line`: (1) what the task asks and the diff lacks;
  > (2) what the diff does unasked; (3) a hard rule of `CLAUDE.md` or `.claude/rules/` broken; (4) a way a hero could be
  > left standing (no step, a throw, a wait that never ends). An empty list says "none".
- Inside Herdr (`HERDR_ENV=1`), a pane beside, so Alex sees it:
  `herdr pane split --current --direction right --cwd "$PWD" --no-focus` (its id: `.result.pane.pane_id`);
  `herdr agent start review-<copy> --kind claude --pane <id>`;
  `herdr agent prompt review-<copy> "<the prompt>" --wait --timeout 3600000`; then read `D:/Temp/<task>-review.md`.
  If it ends `blocked`, `herdr agent read review-<copy> --source recent-unwrapped --lines 80` and tell Alex; answer
  nothing for it. Elsewhere: a subagent (`general-purpose`) with the same prompt.
- Repair or answer each finding. One round; a second (same prompt, a new diff) only after a repair in `src/`.

## 4. The gate, the report, the landing
- Once, after the review's repairs, on a clean tree: `npm run check` — the typecheck, then every check; it waits for the
  machine's heavy lock and, green, notes the commit for the landing. A UI change also builds into a temp directory.
- The report and its row in `docs/tasks.md`, as the task says; the report says whether a restart is needed. Commits
  after the gate that touch only `docs/`, `tasks/`, a `.md`, `stage.json` or `watch/` need no second run.
- Stage by path, commit in the copy, then `npm run land` (`-- --dry-run` says what it would do). A refusal says why in one
  line: do what it says (merge `rework` in, run the gate again, ask Alex about the open file), never work around it.
- Its line says whether a restart is due; the service is never started, stopped or restarted by the task.

## 5. The Run line
The report's last line, what the choice of models will be judged on:
`Run: <start>–<end> (local, 12-23 14:05–16:40) · <model id> · gate <n> runs, <s> s each · review: <k> findings, <r>
repaired / <a> answered` — or `review: none (no src/ change)`.
