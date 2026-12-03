# 080 — First the level, then the bill; the outlook and the digest run again

**Dated: First reaches 50 about Sat 12-05 02:00 UTC, Fifth about 13:00. Small to medium: two repairs and two
corrections of 079, no new mechanism.**

Read first: `tasks/079-the-emperors-potions.report.md` (the road, decisions 1, 2, 3 and 5),
`tasks/078-the-caps-hours.report.md` (its road), `docs/arch/planner/order.md` (a fighter at the cap),
`docs/arch/planner/events.md` (an event's stock), `docs/arch/planner/needs.md` (the gating craft), `docs/digest.md`.

## Why
- **Two things stopped on the evening of 12-02.**
  - The outlook: the journal's `outlook` records of 12-03 00:30, 03:30 and 06:30 UTC read "the child exited with
    1 before the road was whole: Node.js v24.14.0" within a second. The Stage card had no forecast.
  - The digest: `logs/digest/runs.jsonl` ends at 12-02 22:05 UTC; no hourly run wrote after it, and
    `logs/digest/2026-12-03.md` did not exist at 07:25 UTC.
  - The likely cause is one: the working tree's `node_modules` was gone for the night (see A).
- **079's road trades the kit's first step for the emperor.** The emperor's kills went 23 → 248 and the Malefic
  Cloth stood at 2 from 12-05, but gearcrafting reached 40 on 12-14 instead of 12-08 and the platelegs with it:
  the 50s' coins for the Bloodblade and the Cultist Hat went before the gate's gold (93 h against 17 to 12-08).
  The cloak waits on gearcrafting 40 too, so the cloth stood nine days unused. Points end equal (88, 89).
- **The stock costs more than its demand**: Second gave 77 h to it (Maple Sap); 668 of 974 Small Health Potions
  brewed were drunk in other fights; it is asked a full hour for every spawn while the emperor's demand lasts.
- The planning chat took its_malefic off stage 5's list (12-03): 24 shards at one in 50 is about 30 spawns. The
  emperor's demand is now cult_destroyer and the listed pieces' cloth.
- The forward model is 1.9 times slower again (801 s for 14 days): the stock's potions sit in every pool.

## Where this starts
The top of `origin/rework`: 079's commit — name it. The working tree holds the planning chat's files (`stage.json`:
stage 5 without its_malefic, with `buy`; `docs/state.md`, `docs/decisions.md`, `docs/season-plan.md`; this file).
079's scratch is in `D:\Temp\ammo-079`: use it, with a fresh copy of the storage, named as 079 named its own.

## A. The outlook and the digest run again (first)
**Added 12-03 07:30 UTC**: Alex says `node_modules` of the working tree was removed during the evening's work and
is back; the service was restarted at 07:21 UTC (`970920b`) and its outlook's child is running, not gone within a
second. So A is a check first:
- The outlook: the first whole run after 07:21 in the journal, with its seconds and its expected points; if it
  failed, the error and the fix.
- The digest: the hourly runs after 07:21 in `logs/digest/runs.jsonl` and today's file; if none, run
  `npm run digest` as the scheduled task `ArtifactsMMO digest` runs it, show the error and fix it, or say what the
  task's last result is (`schtasks /query /tn "ArtifactsMMO digest" /v`). Do not change the scheduled task.
- A line in the working rules (`.claude/rules/` or `CLAUDE.md`, where such rules live): the working tree's
  `node_modules` is the running service's, the outlook's child's and the digest's — never removed, reinstalled or
  rebuilt in place; a scratch worktree gets its own.

## B. First the level, then the bill
- At the cap a listed piece whose craft level does not stand yet asks for nothing but its gate: the training's
  leaves (rule `kit`'s gate part, rule 4b `gate-gather`). Its coins and its kills are asked once the level stands.
- One exception stays: an event's drop of such a piece while its spawn is up (the hour cannot wait), and the
  spawn's stock for it.
- Among gates, the craft that more listed pieces wait on goes first where the 50s must choose.
- Nothing changes below the cap.

## C. The stock is as large as its demand, and it is the spawn's
- The stock is asked for the kills the demand still takes (the cloth the listed pieces lack at one in 20, the
  objective's kills), at most a spawn's hour of the capped fighters admitted — not a full hour while any demand lasts.
- A potion a stock asks is not drunk in another fight: it is out of the solo pool of every fight but its spawn's
  (take the stocks' list from the pass before the solves; no loop through the demand). The training's own product
  above the stock stays free.
- The brewed plan's potions enter the pools of the event monsters' solves only (079's decision 5): say what the
  14-day road costs then.

## Rules
- `stage.json` is the planning chat's: not edited; a proof may use a scratch copy.
- No request to the game. The live World from a copy of `.ammo/storage.db` and its `-wal` made in `D:\Temp` (never
  opened in place; `ammo:v1:token` never printed, logged or copied further).
- If C's second point cannot be done without the loop 079 named, leave it and say what it takes; the rest goes in.

## The proof
1. A: the journal's whole outlook after 07:21 with its seconds; the digest's runs after 07:21 and today's file; the
   rule's line. A fix and its check only if one of them still fails.
2. Checks, red before the change (show it): at the cap with gearcrafting 36 and a piece of weaponcrafting 40
   listed, no coins and no kills are asked for that piece, the gate's gold is; with the level standing, its bill is
   asked; a spawn up — the drop is taken whatever the level; the stock for 4 cloth short is about 80 kills' worth,
   and none once the cloth is banked; a stock's potion is not in another fight's plan.
3. The 50-World, `stage.json` as it stands, **the 14-day road against 078's and 079's**: points by day; the three
   crafts by day and the day each stands at 40; each kit piece's day made and worn; the emperor's kills and the
   cloth by day; the potions brewed and drunk, where; Second's and Third's hours on the stocks and on their lanes;
   the 50s' hours by rule; the road's seconds.
4. The gate: `npm run typecheck`, `npm run check` whole, a UI build into a temp directory if the page changes; the
   reference follows; `check-docs` green.
5. Commits, staged by path, pushed to `origin/rework`: `Rework notes` (the planning chat's files where they differ
   from `HEAD`), then `080: first the level` (this task with it).

## Report
`tasks/080-first-the-level.report.md`, **at most 50 lines**: Summary (A's two causes and fixes; B and C as built;
the road's table against 078's and 079's; the checks red and green; the gate's line; **restart needed: yes**) ·
Decisions for Alex · How Alex verifies · Files.
