# W-01 — working copies, the landing, a faster gate, a reviewer: report

From `origin/rework` `0216325` (`Rework notes` on 127's `f2d46b8`). **Restart needed: no**: no `src/` or `public/data/` change; `package.json` gains only the `land` script, which the service never reads (the landing's line says "a restart is due" for any `package.json` change).

## Summary
- **A.** `fleet` and `season` at `D:\Herdr\worktrees\artifactsmmo\` by `herdr worktree create` (Herdr's workspaces of those names), from `rework`, each `npm ci` (94 packages, no link), no `.env`/`.ammo/`/`logs/`. `.claude/settings.local.json` is untracked (Alex's global git ignore): copied once into each. `npm run outlook` in a copy reads the live folder's newest `logs/world/` (the parent of `git rev-parse --git-common-dir`; tried in `fleet`). S10-14 names the live `logs/board` by that path (its own `--home`, or the live folder's `watch.mjs --dry`, which writes nothing). The other scripts reading `logs/` beside themselves: `docs/arch/work.md`.
- **B.** `npm run land` (`scripts/work/land.mjs`): the five refusals, one line each; the gate's mark (`ammo-gate` in the copy's git dir, written by a whole green run on a clean tree); docs-only commits after it → `check-docs` alone; `--dry-run`; one landing at a time; the restart line; `docs/tasks.md merge=union`. `check-land` holds it on a throwaway repository (20 cases, 11 s) and caught one bug before it shipped: a trimmed `git status` hid the live folder's first open file (git itself refused that merge).
- **C.** The whole run now holds the typecheck (16 s) and runs below normal priority. Measured in `fleet`, the live outlook's child (pid 17988, 17:30–18:58) beside every run but the last two:

| at a time | 1: listing order, backstops 300/900 s | 2: the three longest first, 600/1,200 s |
|---|---|---|
| 12 | 638 s; planner 493, onepage **killed at 300**, farm 270, party-third 162, road 138 | 521 s; planner 521, onepage **395**, farm 270, party-third 141, cap 133 |
| 8 | 669 s; planner 441, onepage **killed at 300**, farm 230, party-third 130, cap 106 | **508 s**; planner 435, onepage 284, farm 212, party-third 104, cap 98 |
| 4 | 865 s; planner 375, onepage 244, farm 188, party-third 98, cap 85 | 890 s; planner 394, onepage 248, farm 193, party-third 101, cap 88 |

  Chosen: **8, the longest first** (`check.mts FIRST`). Backstops raised, so every check stays under half its limit: 600 s, 900 s for `check-onepage` (it took 329 s at 8 in a later run), 1,200 s for the planner. `AMMO_CHECK_PARALLEL` overrides; `npm run check -- a b c` runs several. The docs say "eight at a time … about 9 min".
- **D.** `scripts/work/heavy.mjs`: `ammo-heavy.lock` in the temp dir, taken by the whole gate, `npm run outlook`, `day0.mts`, `s9-decisions.mts`; a waiter says for whom at once, then once a minute; a dead pid's lock is taken over (`check-land`). Seen live: round 2 waited for round 1's last run.
- **E.** `.claude/skills/task/SKILL.md` (54 lines): the copy, the chats' notes, the checks, the review (a Herdr pane `review-<copy>` or a subagent, findings into `D:/Temp/<task>-review.md`), the gate after it, the landing, the `Run:` line.
- **F.** `CLAUDE.md` (Commands, Working rules, the map), `docs/arch/checks.md`, new `docs/arch/work.md` (`check-docs`' bullet moved there: `checks.md` was at 29,995 of 30,000), `docs/arch/service.md` one line. **The proof:** `check-land` green; the whole gate green in `fleet` (491 s) and in `season` (489 s, on this code but for `package.json`'s `land` line); landed from `fleet` by `npm run land`.

## Decisions for Alex: none.

## How Alex starts a task in Herdr
- **An engine task:** 1. Herdr's workspace `fleet` (closed? `herdr worktree open --cwd G:\alex\projects\artifactsmmo --path D:\Herdr\worktrees\artifactsmmo\fleet --label fleet`). 2. In its pane `claude`, then `run task tasks/<file>.md`. 3. If it changes `src/`, the reviewer opens in a pane to its right. 4. It ends with `npm run land`'s line; "a restart is due" → Ctrl+C and Enter in the service's console.
- **A season task beside it:** the same in workspace `season` (`…\season`), e.g. `run task tasks/S10-14-the-watch-from-day-one.md`. The two gates, outlooks and day-0 runs wait for each other (the line says for whom), and so do the landings.

**Files:** `package.json` (`land`); `scripts/work/{land,heavy}.mjs`, `heavy.d.mts`; `scripts/check.mts`, `scripts/check-land.mts`; `scripts/outlook.mts`, `scripts/season/{day0,s9-decisions}.mts`; `.gitattributes`; `.claude/skills/task/SKILL.md`; `CLAUDE.md`; `docs/arch/{work,checks,service,README}.md`; `docs/tasks.md`; this report.

Run: 12-23 17:25–19:37 (local) · claude-opus-5-5 · gate 11 runs: 638, 669, 865, 521, 508, 890 s (C), 550, 503, 491, 489, 491 s (the copies) · review: none (no `src/` change)
