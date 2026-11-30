# 057 — Small repairs from 056's reading: the bank a failed read empties, a 598 at the altar, the fighter's order

Read first: `tasks/056-claude-md.report.md` ("Decisions for Alex"), `docs/arch/sync.md` (the boot's reads),
`docs/arch/runner.md` (a 598 at action time, the offering item), `docs/arch/planner/order.md` ("On the page").

## Where this starts
The top of `origin/rework`: 056's second commit, `056: the reference states the present` (a later task's if one has
landed: name it). The working tree may hold the planning chat's files (`docs/season-plan.md`, `stage.json`, this
file) and Alex's untracked `docs/ideas/` (E). Anything else uncommitted: say so and stop.

## What is (11-30)
- `src/state/sync.ts reconcile()`: the read of `/my/bank/items` ends `.catch(() => [] as BankItem[])` and then
  `bankItems.value = items` — a failed read empties the bank. The reads beside it keep what is known (`/my/bank`:
  `null`, not applied; the events and the pending items: their current value). So after a restart while the game
  answers badly (it was unavailable twice on 11-30) every hero decides its step on an empty bank, until the first
  bank echo.
- `src/state/queue.ts runOffering` (the accept or complete at the altar): `if (e.code === 598) throw new
  Error(e.message)` — the plain error pauses the queue. `runLoop` has since had its own answer to a 598 of any item:
  the item runs once more and picks its tile again, a second 598 in a row skips it. The line and the comment above
  `loadOfferings` ("runLoop treats every code ≥ 500 as an outage and retries forever") are from before `GAME_CODES`.
- `src/plan/planner/decide.ts ORDER.fighter` lists `first`, `party`, `market`, …; `rank` takes them `first`, `market`,
  `party` (`party` is false while `buy` holds). The hero card shows `ORDER`.
- Report 056 also names stale comments, one stale line of the page, two functions nobody calls and a tool that no
  longer runs (D).

## A. A failed read of the bank's items keeps the bank
In `reconcile()`, a failed `/my/bank/items` keeps `bankItems` as it is — at boot the stored bank of the last run, on
Refresh the current one — and writes one raw line that says so (the error's message, the count of codes kept). A
read that succeeds with no item is still an empty bank. Nothing else of the sync changes: no retry, no new read.

## B. A 598 at the altar is any item's 598
`runOffering` lets the 598 reach `runLoop` (the item looks for its tile again; twice in a row it is skipped). The
stale comment goes with it.

## C. The page's order is rank's
`ORDER.fighter`: `market` before `party`. If a fixture holds the list, re-record it and say so.

## D. What 056 found stale, and nothing more
- Comments made true or removed: `scripts/harness/fake.mts` (its head: tasks, group fights),
  `src/plan/planner/types.ts` (gathering "narrows nothing"), `src/state/loopkit.ts nearest`,
  `scripts/check-planner.mts` (its head: "four" rows).
- The Bank tab's footer (`src/ui/TableTabs.tsx`, "by hand"): what the page does now, or the line goes.
- `availableMonsters`, `availableResources`: deleted if no caller is left.
- `docs/strategy/024/tools/model.mts` (it calls `safeWin`, which `reach.ts` no longer has): if no script and no
  document tells anyone to run it, delete it — report 024 has its results; else repair the call.

## E. `.gitignore`
`docs/ideas/` (Alex's pictures) is ignored: one line with its comment.

## Proof
1. Red first, then green:
   - a scenario: a restart with `/my/bank/items` failing at the boot — the engine's bank is the stored one, the
     raw line is written, and the planner's first step is the one it takes when the read succeeds;
   - a scenario: the altar answers 598 once — the offering looks again and is completed, no pause
     (`expect598: true`); twice in a row — the item is skipped, the queue goes on.
2. C: the order a fighter's card lists, before and after.
3. The gate: `npm run typecheck`, `npm run check` whole, a build into a temp directory (D's footer). The reference
   follows: `docs/arch/sync.md` (A), `docs/arch/runner.md` (B), `docs/arch/planner/order.md` (C: the last bullet of
   "On the page" goes), `docs/arch/scenarios.md` (the two scenarios); `check-docs` green.
4. Commits, staged by path, pushed to `origin/rework`: `Rework notes` (`docs/season-plan.md`, `stage.json`) if they
   differ from `HEAD`, then `057: small repairs`.

## Rules
- `CLAUDE.md`'s working rules hold as they are.
- Each part is a few lines of code. If one asks for more — a new read, a retry, a new rule of the order — say so and
  stop on that part; the others go on.
- D touches only what it names: no other clean-up on the way.

## Report
`tasks/057-small-repairs.report.md`, **at most 40 lines**: Summary (A to E, a line or two each; the scenarios red
and green; what is committed; the gate's line; **whether a restart is needed**) · Decisions for Alex · How Alex
verifies · Files.
