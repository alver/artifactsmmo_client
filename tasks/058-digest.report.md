# 058 — The digest: report

## Summary
- Start: `95b4de6 057: small repairs` (the top of `origin/rework`). `src/` is not edited: **no restart is needed**.
- **A.** `scripts/digest.mts` writes `logs/digest/<day>.md` (≤ 12,000 characters): head (runs, restarts, minutes down,
  the game's outages), the fleet, each hero, fights, trouble, asked longest, the market. Today's at every run; a past
  day's until every step begun in it has ended (6 h at most), then left alone. A table that would not fit is cut.
- **B.** `days.md` (≤ 10,000): the pace (XP left, XP a day over the last three whole days from the Worlds, days, the
  day it lands; the named skills alike) and a row a day (14 + today, older by week) from `days.json`.
- **C.** `needs.json`: each stage piece asked (by code, for whom), first and last sight, `waits`; dropped when no longer
  asked; the work on it from the steps naming it; the two marks. Tools and bags: left out (below).
- **D.** `npm run digest` (`--day`, `--rebuild`, `--dir`, `--out`); parsing and sums shared with the reader in
  `scripts/journal-read.mts`: `npm run journal`'s output is byte for byte the same (cmp on 11-29, 11-21 → 11-30 15:00 and
  the fixture). `.tmp` + rename; a `runs.jsonl` line a run. The schedule: `scripts/digest/` (wrapper, register, README).
- Real run over `logs/` (to a scratch `--out`: Decision 1): the first run, ten days, 0.65 s; hourly 0.14 s; `--rebuild`
  0.64 s. Day files 6,740–11,559 characters (11-27 the largest, cut to fit), `days.md` 2,395, `days.json` 28 kB.
- Proof 1: `check-digest` ok, 0.6 s: held files (4,098 / 1,074 chars), torn line, second run, DOWN, needs, cut, `ORDER`.
- Proof 2 (11-29, First): metered 21.5 h, fight 45 · rest 45 · eat 3 · bank 1 · walk 4 · wait 2 %; the reader: 21.46 h,
  45.5 / 44.7 / 3.0 / 0.7 / 3.8 / 2.0 %. Combat 37 → 41; the reader's levels 38, 39, 40, 41. No fight lost in either.
- Proof 3 (11-30): seven runs, `m36f` the one up 13:36–15:05 (a restart then started `mlfc`); 6 restarts, 2 min down.
  Outages 3, 164 min: 10:23–11:13, 11:39–11:55, 12:51–14:29, answers 500 ×741. The last against the raw log: first hold
  12:51:47 (Second), last 14:28:20 (Fourth), plus its 60 s.
- Proof 4: **not done** — the permission check refused the registration and the run writing `logs/digest/` (below).
- Proof 5: `npm run typecheck` clean; `npm run check` 162 checks: 162 ok, 0 failed — 387.5 s; `check-docs` green; `docs/digest.md` new, `CLAUDE.md` +2 lines (114 / 150), `docs/arch/checks.md` one line
  (29,985 / 30,000: the check's detail is in `docs/digest.md`). Committed `058: the digest` by path, pushed.

## What the digest could not say, and the key it lacks
- Tools and bags among the needs: `status.stage` lists only the stage's pieces. Carrying them takes `state/stage.ts
  stageTick` putting the outlook's tool and bag needs (its `NeedRow`s) beside `pieces`: a `src/` change, a later task.
- The game's outages: the journal has no record of a hold; they are read from the raw log's hold lines (the minutes down
  use the runs' last raw lines too). A journal `hold` record (who, from, to, status) would do without the raw log.
- The characters' gold is not in the status (the gold is the bank's); tasks' gold has no record ("not split").
- A step's rule: `step` carries none (the engine's `reason.rule`), so it is read from the why's lead-in; the tidy and
  pre-028 whys are "other". Today's XP: the status has levels only — estimated inside them. Event fights: no monster.

## Decisions for Alex
1. Let the digest write `logs/digest/` and register its task: the commands below (typed with `!` here, or in a shell).
2. The raw log is read beyond the task's inputs (the outages, the exact down time); or a `hold` record later.
3. 11-30 had three outages by the 3-minute rule, not two: 10:23–11:13 and 11:39–11:55 have 26 min of play between.
4. A day's meter counts the steps begun in it (as the "whole" rule implies): a step across midnight goes to its first day.

## How Alex verifies
- `npm run digest`; `powershell -NoProfile -ExecutionPolicy Bypass -File scripts\digest\register.ps1`;
  `schtasks /Run /TN "ArtifactsMMO digest"`: `logs/digest/runs.jsonl` gains a line, the files' times move, no window
  (wscript runs node hidden, as the board watch); `schtasks /Query /TN "ArtifactsMMO digest" /V /FO LIST`: the next hh:05.
  Then open `logs/digest/2026-11-30.md` and `logs/digest/days.md`.

## Files
`scripts/digest.mts`, `journal-read.mts`, `journal.mts`, `check-digest.mts`, `fixtures/digest/` (2), `digest/` (3);
`package.json`, `docs/digest.md`, `docs/arch/checks.md`, `CLAUDE.md`, this report.
