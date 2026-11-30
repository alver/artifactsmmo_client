# 059 — The planning notes are four small files: report

## Summary
- Start: `314fc91 058: the digest`; the tree held only the chat's `docs/rework.md` edit and this task.
- Sizes: `docs/state.md` 97 lines, 7,610 characters (150 / 10,000; sections 10, 24, 12, 7, 14, 15 lines);
  `docs/decisions.md` 16,524 (30,000), 10 subjects; `docs/parked.md` 14,995 (15,000), 111 items in 21 areas;
  `docs/tasks.md` 73 rows (001–059), each ≤ 200. `docs/rework.md` is `docs/archive/rework-2026-11-30.md` (`git mv`).
- Ledger (`tasks/059-planning-notes.ledger.md`): 382 rows, each with a destination — decisions 89, state blocks 18,
  open questions 52, parked items 113, the task's list 28, 82 others (goal, how-we-work, UI, table, reports'
  left-overs). By destination: decisions.md 105, state.md 33, parked.md 119, replaced 52, history 125, gone 10,
  done 101 (a row may name several).
- `check-docs`: red first (no `docs/tasks.md`, 72 reports without a row), green now; the chat's three files over
  budget only print a `NOTE`. `CLAUDE.md`'s working rules name the chat's three files and `docs/tasks.md` as yours.
- Pointers moved: `docs/arch/runner.md`, `scripts/scenarios/598-is-an-answer.mts`, `scripts/design/achievement-map.mts`
  (to `docs/design/achievement-map.md`: its fact is not in the archive). Left: `tasks/` 284 mentions in 112 files,
  `docs/journal.md` 1, `docs/season-plan.md` 0; also `docs/design/` 9 and `src/sim/cost.ts` 1 (`src/` untouched).
- Commits on `origin/rework`: `b90a531 Rework notes`, then `059: the planning notes are four small files`.
- Gate: `npm run typecheck` clean; `npm run check`: "162 checks: 162 ok, 0 known defects reproduced, 0 failed".
- No file under `src/` changed: **no restart is needed**; the service runs `95b4de6` (057), run `mlfc`, since 15:05.

## Decisions for Alex
- Code and decision differ, not repaired: `market` 25,000 / 10,000 in `config.ts` and the switches' table, 50,000 /
  20,000 live (`logs/status.json`: your 11-30 raise on the page; `docs/decisions.md` has these); `LEADERS` "unset" in
  the table, `off` in `.env` (decisions 65, 67); `on` `{ Fifth: true }` in the code, all five on by 🧭 (decision 24);
  `gathering.alchemy` 40, 40, 45, 50 in `stage.json` against your "alchemy to 40". The rest match (`risk.minWin` 0.75).
- In force and contradicting (`docs/decisions.md` has the later): Second a worker while the party waits (you, 11-28)
  against plan § 3 ("the third fighter at weaponcrafting 30") and `stage.json`'s `about` (the lich's trio with
  Second); task 053's `wall` (a fighter at its wall takes its own pieces' drops at 0 XP) against plan § 6 ("a monster
  that is always there stays the workers'"); plan § 5 ("a worker holds a task all the time") against the code (none
  but a coins step's: `docs/arch/planner/tasks.md`).

## How Alex verifies
- Open `docs/state.md`. To see where an old decision or note went, look up its row in the ledger.

## Files
`docs/{state,decisions,parked,tasks}.md`, `docs/archive/rework-2026-11-30.md`, `CLAUDE.md`, `docs/arch/checks.md`,
`docs/arch/runner.md`, `scripts/check-docs.mts`, two script comments, the ledger, this report.
