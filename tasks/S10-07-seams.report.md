# S10-07 — Phase 0, the seams: report

## Summary
- From `origin/rework` 7bf1931. The core is a `types.ts Core`, a parameter of `forward` and `road`, named by `stage.json`'s optional
  `engine` (absent: `s9`) through `road.ts CORES` (`s9: rank` alone); `decide.ts`' builders are exported. No `src/plan/s10/` code.
- **Decisions unchanged: 215 of 215** rows of `rank(name, world).step` (key, rule, units, why) on the 42 fixtures' 43 Worlds, the
  parent in a scratch worktree with its own `node_modules` against this tree (`scripts/season/s9-decisions.mts --compare`).
- **Restart needed: yes**: nothing that plays changes; any restart outside 20:30–22:15 UTC on a raid day (Tue, Thu, Sat, Sun).
## The baselines (`docs/season10/own/baseline.md`)
- A decision: median **227.5 ms**, p90 7.1 s, max 30.9 s (parent 231.1 ms). The first on its World (it fills that World's caches;
  the slowest of its World 43 of 43 times) 7.1 s median, the rest 49 ms. The table by World is in the file.
- `day0.mts --core s9 --shape defaults --days 28`: **362 s** wall, 3,623 steps. 3-day day lines' sha256 **`b2da5c1c…ed4e762`**,
  the same at the parent; `day0.mts` now prints it on its run's line.
## The builders exported, and what stays inside `rank`
- Exported unchanged: `chunk`, `cutTo`, `planMake`, `planObjective`, `planLevel` (`levelCand`'s plan), `wearOf`, `noXp`, `SLIVER`,
  `refused` (now given the core, default `rank`), types `Plan`, `Parts`; `Ranking`, `Candidate`, `Beat`, `Cut` moved to `types.ts`.
- Lifted with their captured values as arguments, `rank`'s call sites unchanged: `stepOfFor(name, last)` (`stepOf`),
  `fightPlanFor(world, ch)` (`fightPlan`). **Left inside for phase 1:** `levelCand` (role filters, the stage's cap, `cutOff`).
## Where a seam differs from `design.md` (part 1's table now says so)
- `Core` is `(name, world, free?, asCap?) => Ranking`, `rank`'s whole signature, not part 5's `(name, world)`.
- `CORES`/`coreOf` live in `road.ts`, not `state/planner.ts`: the child, the scripts and `state/stage.ts` read one map, and an s10
  core imported at the top of `src/plan/planner/` makes no cycle. `refused` and the flapping ceiling use the step's core.
## The proof
- (2) `day0.mts --core s9 --shape defaults --days 3`: day lines byte-identical to the parent's. (3) `npm run outlook -- --world
  logs/world/2026-12-18.json --days 3 --json`: 7 lines identical at both commits, seconds aside (312 / 300 s).
- (4) `scenarios/stage-engine.mts`: absent, `"s9"`, `"bogus"` → s9 (bogus: one `defect` a read, the card's "engine bogus (not a
  core: s9 plays)"); a probe core set mid-step: no decision at the change, the step ends as issued, the next is the probe's.
- (5) Smoke (zero-call mock, scratch tree and seed, ports 5197/5196): no `engine`, 187 steps; `"engine": "bogus"`, 286 steps, the read's
  line "engine bogus … left out: engine bogus (not a core: s9 plays)", one `defect`, the card's `file.unknown`; the first five
  decisions of both runs identical; no "no step" or "uncaught". (6) typecheck clean; `npm run check` 254 of 254 (834 s); check-docs ok.
- Not done: `docs/journal.md`'s `defect` line does not name the engine's case (not among this task's files).
## Files
`src/plan/planner/{decide,forward,road,types}.ts`, `src/server/outlook-run.ts`, `src/state/{planner,outlook,stage}.ts`;
`scripts/outlook.mts`, `scripts/season/{day0,s9-decisions}.mts`, `scripts/scenarios/stage-engine.mts`; `docs/arch/{outlook,scenarios}.md`,
`docs/arch/planner/{core,stage}.md`, `docs/season10/{design.md,own/baseline.md}`, `docs/tasks.md`.
