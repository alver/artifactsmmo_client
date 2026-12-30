---
paths:
  - "src/plan/planner/**"
  - "src/plan/s10/**"
  - "src/state/{planner,stage,outlook}.ts"
  - "src/server/outlook-run.ts"
  - "stage.json"
---
# The planner
- A road is exact: the same World gives the same road in any process (`check-road`, `check-planner` with the caches
  off against on). No memo serves an unequal key; the core's only clock is the World's `now`.
- A step is never inserted ahead: whatever goes ahead of it is an `interrupt()`, behind one of the same or a higher
  class (`group` › `event` › `merchant` › `bank` › `offering` › `claim`).
- A character that is off gets no item from anyone.
- While a fighter has an XP pick, its step never kills a monster it gets no combat XP from (`noXp`), whatever asks,
  but by its rule `wall` (its wall piece's drops).
- A role is read in one place, `roles.ts roleOfCh`.
- A role's order is told once, in `docs/arch/planner/order.md`; `decide.ts ORDER` names its rules on the page.
- The why is the string of record: a change that moves a why re-records the fixture `check-onepage` compares.
- The forward model has no market, no bank slots, no merchants' income: a rule of the runtime's World alone does
  nothing there (`road.ts` drops them).
- A World without `stages` decides as before (the made-up worlds, the older fixtures).
- A stage file with no `v` is read as before; in a `"v": 2` file a list prefers (a slot, a craft, an objective is the
  engine's where the list has nothing to give), and nothing stands past its `until` (`stage.ts v2Of`).
- `stage.json` is the planning chat's: the service never writes it; a file that does not parse keeps the last good one.
- A switch of `config.ts` (`POTIONS`, `KITCHEN`, `GEAR_FIRST`, …) is overridden by its `config` key for the roads and
  the checks only.
- The outlook's child imports nothing of `src/state/`, opens no storage, writes no file, makes no request; nothing in
  play waits for it.
- A rule that spends gold reads the budget through `stock.ts available("gold")` or `dayLeft` (`budget.ts dayCap`), and
  its echo is a `spend` record; only the raid's reads (`raidWorld`) and a stage's `merchant` line go through `outside`.
- The planner reads a gold limit through `budget.ts` (no `GOLD_FLOOR`, `TIDY_BELOW`, `config.market` beside it), and every
  emitter of a gold purchase names its places of `budget.ts SPENDS` in a `spends:` comment (`check-budget` 6).
- `src/plan/s10/` (season 10's core) imports nothing of `src/state/`; the planning chat does not edit it.
- Reference: `docs/arch/planner/core.md` and the files beside it (`docs/arch/README.md`).
