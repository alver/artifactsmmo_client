# 047b — A call counted at its echo; the offering retry's hour a category's: report

## Summary
- **A.1**: a craft's units go into `done` as soon as the game answers. `exec.ts runStep` calls `ctx.crafted`, as it already calls 045's `bought`, and the `craft` item passes it. The recycle item now writes `done` inside `step()`, also before the cooldown. A restart now loses no call and makes none twice. The one exception is a request still in flight when the process dies: there is no response to count.
- **A.2**, the other items whose counter was written after the cooldown. **Fixed the same way:** a training batch's runs (`train` with `runs`; a lost batch is made again, so a batch from the bank comes up short, and if it was the step's first, the step ends empty with a block and a strike), and a sale (`sell`; a lost count sells the bank's kept units too). **Left as they are**, because a restart only repeats one harmless call: a fight's win, a gather, a task-loop's turn-in (one more task), a claim's `got` (the items wait in the bag for the next reset). **Already safe:** buy, ge-buy and expand record before the cooldown; offering and task-visit read state from the response; a use counts nothing (food is eaten inside a fight).
- **B**: the hour between retries is now per category (`offered[name].retried`, a time for each category). The stored `retry` still counts for every category. Every banked category not tried in the last hour goes into one interrupt; the others go in its `skip`.
- **Checks** (before → now; all four red on `ca18220`):
  - `stall-bagful-restart`, exactly 462 trout in the bank: "no Trout (need 1) …" at 308 → done at 462 of 462, 462 used.
  - `stall-bagful-more`, 616 in the bank: four calls, 616 used → three calls, 154 left.
  - `recycle-restart`: paused on "nothing left to recycle" → one call of 40, done.
  - `offering-retry-category`: combat and alchemy both at T + 60 → combat at T, alchemy alone at T + 30, combat again at T + 60.
- **Gate**: `npm run typecheck` clean; `npm run check` 148 checks, 148 ok, 0 failed (320 s); `vite build` into `D:\Temp` built.
- **Committed**: `Rework notes` (docs/rework.md), then `047b: a call counted at its echo, the retry's hour a category's`. `stage.json` belongs to the planning chat and is left as it is.
## Decisions for Alex
1. The sale is fixed even though its loss ends no step in an error: it would sell the bank's kept units. Say if you want it left as it was.
## How Alex verifies
`npm run check -- stall-bagful-restart` (or `recycle-restart`, `offering-retry-category`) prints its trace. In play: after a restart during the cook, the step ends done with its units and no "no Trout" block. An offering whose item is banked is tried at the first tick after, not up to an hour later.
## Files
`src/state/exec.ts`, `src/state/queue.ts`, `src/state/planner.ts`, `src/plan/planner/types.ts`, `scripts/scenarios/{stall-bagful-restart,stall-bagful-more,recycle-restart,offering-retry-category}.mts`, `CLAUDE.md`, `tasks/047b-echo-count.md`, this report.
