# 047 — A bagful's cooldown is not a stall: report

## Summary
- **Cause**: a craft (or recycle) item's `done` is written after its call's cooldown, so a restart during a cooldown loses that call from the counter. After the boot the runner waits out the cooldown, banks the bagful it finds and makes the next call: two cycles with no move (about 24 min) against a 20-min bound.
- **The guard now** (`state/planner.ts`, `cost.ts callSec`): **A.1** when a step re-attaches at a boot, its stall clock starts again (`movedAt` = `run`). Level steps are excluded: 027f's meter counts at the echo. **A.2** the bound is max(20 min, 5 × unit, 2 × the step's longest call with its trip). The call is priced as the planner prices it: one bagful's craft, one bagful's recycle or a training's half-bag batch at `CRAFT_SEC` a run, plus `stepSec`'s round trip. **A.3** a counter that stands still for that bound is still ended and blocked. **B** at boot, a block still in force whose why starts with "stalled: its counter still" is dropped, with its target's strikes set to 0, when the target is a craft (`mat:` with a recipe, `gear:`, `cut:`, an `ach:` crafting objective). Each drop writes one raw line, `plan: block of … dropped at boot`. Kept: level-step stalls, kill-step stalls, fight blocks, and blocks that have already run out (with their strikes).
- **A.4** (World of 21:07 UTC on 11-28; 5 s a run, the doll's 10% left out as the planner does). Old bound 20 min for both kinds:

  | step | who | longest call | new bound |
  |---|---|---|---|
  | the cook | Third | a bagful of 154 (trout, chicken…): 770 s + 72 s walk = 842 s | 28 min |
  | a tidy | anyone, by bag (152–172) | 822–922 s | 27–31 min |

  Everything else stays under 10 min and keeps 20 min: a brew as a `mat:` craft (recall potion) 467 s, a smelt (obsidian bar) 302 s, a piece 177–217 s, a cut 142 s. Training batches and the alchemy lane's brew are level steps (60 min, unchanged); their calls are 112–457 s.
- **Checks** (scenarios): `stall-bagful-restart` (693-s calls, restart mid second cooldown, done with no block), `stall-bagful` (no restart), `stall-craft-still` (a craft that never lands is stalled at its 28-min bound), `stall-boot-drop` (B). On `4fa5579`, three are red: the restart step ended "blocked" at 154 of 462, the stuck craft stalled at 20 min, and the blocks stayed. `stall-bagful` is green on both. The harness can restart inside a cooldown. It counts no downtime, so the check restarts right after the 5-minute tick counted the cooldown, as play did on 11-28.
- **Gate**: `npm run typecheck` clean; `npm run check` 145 checks, 145 ok, 0 failed (314 s); `vite build` into `D:\Temp` built.
- **Committed**: `Rework notes` (docs/rework.md, docs/season-plan.md), then `047: a bagful's cooldown is not a stall`. `stage.json`'s uncommitted potions list belongs to the planning chat and is left as it is.

## Decisions for Alex
1. **The lost bagful is made again, or the step dies at its end.** The call lost at a restart is never added to `done`, so the step crafts one bagful more than planned (the check: 616 trout for 462). If the bank holds exactly the step's units, the step ends "no Trout (need 1) for Cooked Trout in bag + bank" at 308 of 462: a 6 h block and a strike, which this task's B does not drop. Reproduce it by setting `stall-bagful-restart`'s bank to 462. The fix would count the call at its echo (queue.ts "craft"/"recycle", exec.ts `runStep`); not built here (rule: nothing else changed).
2. The live block `mat:cooked_trout@Third` (until 02:24 UTC on 11-29, 2 strikes) is dropped only if the service boots on this commit before 02:24.
## How Alex verifies
`npm run check -- stall-bagful-restart` prints its trace: the 499 after the boot, the bagful banked, the step done. In play: after a restart during a cook, no `block` record "stalled: its counter still" on `mat:cooked_trout`. At a boot before 02:24 on 11-29, the raw line `plan: block of mat:cooked_trout@Third dropped at boot`.

## Files
`src/state/planner.ts`, `src/plan/planner/cost.ts`, `scripts/scenarios/stall-{bagful-restart,bagful,craft-still,boot-drop}.mts`, `CLAUDE.md`, `tasks/047-no-stall.md`, this report.
