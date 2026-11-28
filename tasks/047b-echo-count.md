# 047b — A call is counted at its echo; the offering retry's hour is a category's

Read first: `tasks/047-no-stall.report.md` (decision 1), `tasks/045-carries.report.md` (C, decision 2), `CLAUDE.md` (the
runner's items, the re-attach at boot, the offerings' retry), `src/state/queue.ts` (the `craft` and `recycle` items),
`src/state/exec.ts` (`runStep`), `src/state/planner.ts` (`catchUpOfferings`, `retryOffering`).

## Where this starts
The top of `origin/rework`: 047's commit `ca18220`; if it is not there, say so and stop. The working tree may hold the
planning chats' files (`docs/rework.md`, `docs/season-plan.md`, `stage.json`, this file, another chat's task files).
Anything else uncommitted: say so and stop.

## What is
- **047's decision 1.** A craft's or a recycle's `done` is written when `runStep` returns, after the call's cooldown
  (queue.ts, the `craft` item: `const r = await runStep(…); if (r.did === "crafted") patchItem(…, { done: it.done +
  r.produced })`). A restart inside the cooldown loses the call from `done`: the step makes one bagful more than
  planned, and where the bank holds just the step's units it ends "no Trout (need 1) for Cooked Trout in bag + bank"
  at 308 of 462 — a 6 h block and a strike on the kitchen, which 047's B does not drop. The cook is sized to the
  bank's raw whenever the raw is under its cap, so with a low stock this is the usual case; a bagful cools down
  693 s, and every task ends in a restart.
- **045's C.1.** The retry is once an hour a character (`o.retry`). On 11-28 Fourth and Fifth were retried at
  21:52:31 for the combat offering. The alchemy offerings' potions were banked at 22:21; First and Second, not
  retried that hour, did theirs at 22:24–22:25; Fourth and Fifth wait for 22:52:31 with their 20 Minor Health Potions
  in the bank, where a fighter's next step may take them (045's decision 2b) — and near the day's end the hour is
  the offering.

## A. The call counted at its echo
1. A craft's and a recycle's units are in `done` as soon as the game has answered the call, before its cooldown is
   waited out: a restart at any moment of the step loses nothing and makes nothing twice.
2. In the report: every other item whose counter is written after a cooldown (a training's batch, a buy, a task's
   turn-in, an offering, a use), and for each whether a restart can lose a call there. Where the same loss can end
   a step in an error, it is fixed the same way; where it only repeats a harmless call, it is named and left.

## B. The retry's hour
The hour between retries is a category's, not the character's: a category whose item is banked and that was not
tried in the last hour is tried at the next tick, whatever other category this character was retried for. One
interrupt takes all such categories. The stored `offered` of the running day is still read (its one `retry` counts
for every category).

## Proof
1. Checks, red first on `ca18220`: `stall-bagful-restart` with the bank holding exactly the step's units ends done at
   462 of 462 with 462 trout used (today: the error at 308); with more in the bank no bagful beyond the plan is
   made; the same restart inside a recycle's cooldown; a character retried for combat at T is retried for alchemy at
   T + 30 min when its potions are banked then, and not again for combat before T + 1 h.
2. The gate: `npm run typecheck`, `npm run check`, the build into a temp directory.
3. `CLAUDE.md` follows. Commits, staged by path, pushed to `origin/rework`: `Rework notes` if the notes differ from
   `HEAD`, then `047b: a call counted at its echo, the retry's hour a category's` (yours, this file).

## Rules
- Only `G:\alex\projects\artifactsmmo\` is changed; scratch in `D:\Temp`. The live service keeps running: no start,
  stop or restart, no build into `dist/`; no request to the game; nothing you run writes under `logs/`.
- No new dependencies, no new constants. Do not edit `docs/rework.md`, `docs/season-plan.md` or `stage.json`.
- Nothing else is changed: not the stall guard of 047, not the blocks, not what an offering asks.
- Everything you write is in English.

## Report
`tasks/047b-echo-count.report.md`, **at most 20 lines**: Summary (A.2's list; what is committed; the gate's line) ·
Decisions for Alex · How Alex verifies · Files.
