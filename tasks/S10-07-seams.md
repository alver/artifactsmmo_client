# S10-07 — Phase 0: the seams (shared code; season 9's decisions unchanged; restart)

**A task of the season line (`docs/season10/README.md`, `docs/season10/design.md` part 7, phase 0). The season-10 core
will be a second function beside `rank`, chosen by `stage.json`. This task makes room for it without changing one
decision of season 9:
- the core becomes a parameter of `forward` and `road`;
- `state/planner.ts` calls the core that `engine` names (`s9` alone exists after this task);
- `decide.ts`'s step builders are exported for the new core to reuse;
- `day0.mts` takes `--core`;
- a reusable script proves season 9's decisions unchanged, and measures how long they take, which is the speed bar of
  phases 1–2 (`design.md` § 11).
No `src/plan/s10/` code yet. Restart needed; it changes nothing that plays.**

Read first: `docs/season10/design.md` (parts 1, 5, 7, 8, 11); `tasks/S10-03-records.report.md` (its decisions-unchanged
method); `tasks/S10-05-day-zero-outlook.report.md`; `scripts/season/day0.mts` (its loader hook); `docs/arch/outlook.md`;
`docs/arch/planner/core.md`; `docs/arch/planner/stage.md`; `src/plan/planner/{decide,forward,road,types}.ts`;
`src/server/outlook-run.ts`; `src/state/{planner,outlook,stage}.ts`.

## Where this starts
- The top of `origin/rework`: name it.
- **Not beside a numbered task that changes `src/`.** If `tasks/` holds a numbered task file without its report, or
  the tree has uncommitted changes under `src/`, stop and say so in one line. Stage only your own paths.

## The work
A. **`scripts/season/s9-decisions.mts`**, reusable, with its usage in its header:
   `node --import tsx scripts/season/s9-decisions.mts [--out <file>] [--compare <file>]`.
   - For every `scripts/fixtures/world-*.json` and each of its characters, it prints `rank(name, world).step`'s key,
     rule, units and why, plus the milliseconds the call took.
   - It also prints the median, p90 and max milliseconds a decision, by fixture and overall.
   - `--compare` reads an earlier output and names every row that differs: the count of identical rows, then each
     difference.
   - Times never count as a difference; they are only measured.
   - Run it first at the starting commit, in a scratch worktree in `D:\Temp` with its own copy of `node_modules`.
B. **The core as a type and a parameter.**
   1. `type Core = (name: string, world: World, …rank's other arguments) => Ranking`, in `types.ts` with `Ranking`
      (re-exported from `decide.ts` so that no import breaks).
   2. `forward(…, core = rank)` and `road(…, core = rank)`: `road` passes the core on to `forward`, and `forward` calls
      it wherever it calls `rank` or `decide`.
   3. `src/server/outlook-run.ts` takes the core's name from its stdin document (`engine`, default `s9`), and
      `src/state/outlook.ts` sends it.
   4. `scripts/outlook.mts` gets `--core`, and `day0.mts` gets `--core` (its loader hook stays only for its watching).
C. **The switch.**
   - `state/stage.ts` reads an optional top-level `"engine"` from `stage.json`: `s9` when absent.
   - `state/planner.ts start` calls `CORES[engine]` where it calls `rank` today. Today `CORES` holds `s9: rank` alone.
   - An unknown value plays `s9`, with one line on the Stage card and a `defect` record once a re-read.
   - A change acts at the next decision; a step in flight runs as issued.
   - `stage.json` itself is not edited: absent means `s9`.
D. **The builders exported.** `decide.ts`'s step builders and guards, as `design.md` part 1 names them (`chunk`, `cutTo`,
   `planMake`, `planObjective`, `fightPlan`, `stepOf`, `wearOf`, `levelCand`'s plan, `noXp`, `SLIVER`, `refused`), are
   exported unchanged. Where one is a closure inside `rank`, it is lifted out with its captured values made arguments
   only if that changes nothing; else it stays inside, and the report names it for phase 1.
E. **The baselines** for phases 1–2, written into `docs/season10/own/baseline.md` (new, small):
   - A's timing table;
   - the wall seconds of `day0.mts --core s9 --shape defaults --days 28` at this commit;
   - the 3-day `defaults` day lines' checksum (sha256), so phase 1 can show s9 unchanged under the new parameter.
F. **The reference.**
   - `docs/arch/outlook.md` (the core as a parameter; the child's `engine`);
   - `docs/arch/planner/core.md` (the switch);
   - `docs/arch/planner/stage.md` (the `engine` field);
   - `docs/season10/design.md` part 1's table, where a seam differs from the design.
   `CLAUDE.md` changes only if a command changes, and none should.

## Rules
- **Season 9's decisions stay the same, to the letter.** A's `--compare` must give every row identical: 215 of 215 or
  whatever the fixtures hold today, said. The page's whys stay unchanged (`check-onepage`).
- Files this task may change: `src/plan/planner/{decide,forward,road,types}.ts`, `src/server/outlook-run.ts`,
  `src/state/{planner,outlook,stage}.ts`, `scripts/outlook.mts`, `scripts/season/{day0,s9-decisions}.mts`, a check or
  scenario for the switch, `docs/arch/` as in F, and `docs/season10/{design.md,own/baseline.md}`. No new dependency.
- No request to the game. The smoke test is the `verify` skill's: a spare port, throwaway storage, the zero-call
  mock. The live service is not started, stopped or restarted; nothing is written under `logs/` or `.ammo/`; nothing
  is built into `dist/`.
- `stage.json`, `docs/state.md`, `docs/decisions.md`, `docs/parked.md`, `docs/season-plan.md` and
  `docs/season10/README.md` are read, not edited.

## The proof
1. A's `--compare`: the parent commit against this one, every row identical (the count printed).
2. `day0.mts --core s9 --shape defaults --days 3`: day lines byte-identical to the same run at the parent commit.
3. The outlook from the newest `logs/world/` snapshot, `npm run outlook -- --days 3 --json`: the same lines at both
   commits, measured seconds aside.
4. The switch, as a scenario or a check:
   - `engine` absent → s9;
   - `"s9"` → s9;
   - `"bogus"` → s9, with one `defect` record and the Stage card's line;
   - a change while a step runs → the next decision.
5. The smoke test: the service decides with no `engine`; a scratch `stage.json` with `"engine": "bogus"` gives the line
   and still decides.
6. The gate: `npm run typecheck`, `npm run check` (all), `npm run check -- check-docs`.
7. One commit, staged by path, pushed to `origin/rework`: `S10-07: the seams`.

## Report
`tasks/S10-07-seams.report.md`, **at most 35 lines**:
- Summary: the decisions-unchanged count; **restart needed: yes** — nothing that plays changes, so the next convenient
  restart will do, outside 20:30–22:15 UTC on a raid day (Tue, Thu, Sat, Sun).
- The baselines (E).
- The builders exported, and any left inside `rank` for phase 1.
- Where a seam differs from `design.md`.
- Files.

Add its row to `docs/tasks.md` as `| S10-07 | … |`.
