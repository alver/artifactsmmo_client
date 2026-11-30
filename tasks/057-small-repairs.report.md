# 057 — Small repairs: report

## Summary
- A. `sync.ts reconcile()`: a failed `/my/bank/items` keeps `bankItems` (at boot the stored bank, on Refresh the current
  one) and writes one raw line `sync: /my/bank/items not read (<message>) — the known bank kept: <n> codes`. A read
  that succeeds with no item is still an empty bank. No retry, no new read.
- B. `runOffering`: the 598 line is gone, so an altar 598 reaches `runLoop` (looked for again; twice in a row, skipped).
  The comment above `loadOfferings` now says why 575 is caught; `offeringLater`'s "(a 598 at the altar)" now says "(an
  error at the altar)". `planner-offering-catchup` used a 598 to make the altar pause; it now uses a 422 (still a
  pause), so its removed → back-in-an-hour path is still tested.
- C. `ORDER.fighter`: `first › market › party › wall › …` (before: `first › party › market › …`). No fixture holds it.
- D. Comments made true: the `fake.mts` head (tasks new/complete/cancel and group fights are modelled), `types.ts`
  `gathering`, `loopkit.ts nearest` (the transitions it may take now), `check-planner.mts` (five rows). The Bank tab's
  "by hand" footer is deleted. `availableMonsters`, `availableResources` and their helper are deleted (no caller).
  `024/tools/model.mts` is **repaired**, not deleted, because 024's README tells you to run it. It calls
  `reach.admitted` (025's successor of `safeWin`) and exits 0. E: `.gitignore` ignores `docs/ideas/`, with its comment.
- Scenarios. `boot-bank-read-fails`: red on `554eceb` (boot 2's bank `[]`; with that check off, Pia's first step was
  `src:copper_ore`, mining for a dagger, instead of `ach:chicken_hunt`), green now. `offering-598`: red (the first 598
  paused the queue), green now. The fake has `world.readFail` (a path's next reads answer 503, kept over a restart).
- Committed on `554eceb` (056's second; untracked only `docs/ideas/`, this file): `057: small repairs`, pushed to
  `origin/rework`. No `Rework notes` commit: `docs/season-plan.md` and `stage.json` match `HEAD`.
- Gate: `npm run typecheck` clean; `npm run check`: 161 checks, 161 ok, 0 failed (396 s, `check-docs` OK); build into a temp directory OK.
- **A restart is needed** (`npm start`, which rebuilds the UI): A and B are engine code; C and the footer are on the page.

## Decisions for Alex
- After B, two 598s at the altar skip the offering instead of pausing it. So `offeringLater` (back in an hour, three
  times a day) no longer follows a 598. The day's `retryOffering` brings it back once its item is banked or carried.
- Left stale, because D names only what it names: the Items tab's footer (`TableTabs.tsx:423`, "by hand") and
  `stage.ts`'s head (`gathering` "nothing").
- My run of `model.mts` overwrote `024/tables/3*.md` (my redirect of its writes did not work). I restored them from
  `HEAD`. Today's numbers differ from report 024's (a newer World, today's planner).

## How Alex verifies
- `npm run check -- boot-bank-read-fails` and `npm run check -- offering-598`: `ok`, each with its trace.
- After the restart, a fighter's hero card lists `market` before `party`.

## Files
`src/state/` `sync`, `queue`, `planner`, `events`, `loopkit`; `src/plan/planner/` `decide`, `types`; `src/ui/TableTabs.tsx`;
`scripts/` `harness/fake`, `check-planner`, `scenarios/` `boot-bank-read-fails`, `offering-598`, `planner-offering-catchup`;
`docs/arch/` `sync`, `runner`, `planner/order`, `scenarios`, `data`; `024/tools/model.mts`; `.gitignore`; 057's two.
