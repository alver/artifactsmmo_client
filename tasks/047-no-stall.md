# 047 — A bagful's cooldown is not a stall: the kitchen kept through a restart

Read first: `CLAUDE.md` (the stall and the blocks, the strikes, the re-attach at boot, the kitchen),
`src/state/planner.ts` (`STALL_SEC`, `stallBound`, `stalled`, `observe`, `measure`).

## Where this starts
The top of `origin/rework`: 046's commit `4fa5579`; if it is not there, say so and stop. The working tree may hold the
planning chats' files (`docs/rework.md`, `docs/season-plan.md`, `stage.json`, this file, another chat's task files).
Anything else uncommitted: say so and stop.

## What is
- On 11-28 Third's `mat:cooked_trout` (1,080 trout, the fighters' food) was blocked twice for 6 h as "stalled: its
  counter still for 20 min of running": at 13:31:43 UTC (run `tojk`, 9 min after the boot of 13:22:42; 924 of 1,080
  made) and at 20:24:24 (run `f9ro`, 15 min after the boot of 20:09:31; 154 of 1,080; strikes 2, blocked until 02:24
  on 11-29). The same step ran clean at 04:10–05:37 with no restart in it (8 bagfuls, 5,232 s).
- The raw log of 19:52–20:24 (`logs/raw/2026-11-28/19.log`, `20.log`): one craft call makes a bagful, 154 trout, and
  its cooldown is 693 s; the step's counter moved when the first bagful was done (20:04:14). The second call
  (20:04:51) was cooling down at the restart. After the boot the runner waited the cooldown out (a 499, 411 s
  remaining), deposited the 154 at 20:16:40 — the counter did not move — and made the third call at 20:17:02. At
  20:24:24, 1,208 s of running after the counter's last move, the step was ended. A bagful's cycle is about 12 min;
  a restart inside it makes two cycles without a move, whenever it falls. `stallBound` is max(20 min, 5 × the
  step's seconds a unit) — 20 min here, a trout being 5 s.
- What it cost: the kitchen was blocked for 12 of the day's 24 hours. The bank's cooked trout ran out at about 21:36;
  Fifth's fights at the Owlbear went from one every 50 s to one every 90–120 s (the raw log of 21:21–21:50), First's
  step is priced at 68 s a win instead of 52. Every task ends in a restart, so this repeats.

## A. The guard
1. **A restart is not standing still.** A step that re-attaches at a boot is not ended as stalled for the time its
   in-flight action took: the cooldown it waits out and the work it finds done in its bag.
2. **The bound knows the step's longest call.** Where one call makes many units (a craft's bagful, a recycle, a
   bulk brew), the bound is no shorter than two such calls with their trip, as the planner prices them (045's B).
3. The guard stays: a step whose counter truly stands still for its bound is still ended and blocked.
4. In the report: on the live World, the steps the old bound could end the same way — every kind of step with one
   call longer than 10 min (the cook, a cut, a training batch, the alchemy lane's brew, a tidy), with its longest
   call's seconds and its new bound.

## B. What is already blocked
A block stores only its `until` and its why (`blockStep`), so the rule goes by the why: a block that stands at boot
with a why that begins "stalled: its counter still" on a target whose work is a craft is dropped, named in the raw
log, and its target's strikes are set to 0. **`mat:cooked_trout` stands at two strikes: a third ends the cooking for
the whole fleet until the UTC midnight (`blockStep`, n ≥ 3) — so the strikes go with the block.** If the block has
run out by the boot (the one of 20:24 ends at 02:24 UTC on 11-29) nothing is dropped: the first cook that ends
done clears the strikes as today. A level step's
stall ("no XP, kill, gather or craft of its own", 027f) and every other block are left as they are.

## Proof
1. Checks, red first on `4fa5579`: a craft step of several bagfuls whose call cools down 693 s, the service restarted
   in the middle of the second cooldown, runs to its end with no block; the same step with no restart, too; a craft
   step whose counter does not move for its bound is ended as stalled; a "stalled: its counter still" block on a
   craft's target is dropped at boot with its strikes, a level step's stall block and a fight's block are kept. If
   the harness cannot restart inside a cooldown, say so and prove A.1 on `observe`'s arithmetic with the raw log's
   times.
2. The gate: `npm run typecheck`, `npm run check`, the build into a temp directory.
3. `CLAUDE.md` follows. Commits, staged by path, pushed to `origin/rework`: `Rework notes` if the notes differ from
   `HEAD`, then `047: a bagful's cooldown is not a stall` (yours, this file).

## Rules
- Only `G:\alex\projects\artifactsmmo\` is changed; scratch in `D:\Temp`. The live service keeps running: no start,
  stop or restart, no build into `dist/`; no request to the game; nothing you run writes under `logs/`.
- No new dependencies. Do not edit `docs/rework.md`, `docs/season-plan.md` or `stage.json`.
- Nothing else is changed: not the brake, not a level step's stall (027f), not the block's six hours.
- Everything you write is in English.

## Report
`tasks/047-no-stall.report.md`, **at most 25 lines**: Summary (what the guard does now; A.4's table; what is
committed; the gate's line) · Decisions for Alex · How Alex verifies · Files.
