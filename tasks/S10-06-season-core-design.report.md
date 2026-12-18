# S10-06 — The season core: the design: report

## Summary
- **Recommended: a new core beside season 9's** (`src/plan/s10/`, `rank`'s interface, `stage.json` `engine` s9 | s10), not `ORDER` rewritten in place. Season 9's play stays untouched and is a one-line fallback; each phase is measured against s9's own lines.
- It is goal-driven: a goal that cannot move names its blocker, which becomes a goal, so craft targets, pieces and trainings are derived. Roles become capabilities. Each remaining rule is data with a state condition. Each hour names the goal it serves.
- It reuses about 0.97 MB of `src/plan/` mechanism. The order (the second half of `rank`) and two policy functions of `train.ts` are replaced. `docs/season10/design.md` is 39,992 bytes. **Restart needed: no.**
## The counts
- Files (43): 33 shared as is; 8 shared behind an interface (`consumables.ts`, `events.ts`, `forward.ts`, `party.ts`, `road.ts`, `train.ts`, `state/planner.ts`, `state/stage.ts`); 1 replaced (`decide.ts`); 1 season 9 only (`state/offerings.ts`, season 9's altar).
- `ORDER`: 46 entries, 31 distinct rules. 24 are covered by a principle, 5 become data, 2 are dropped (`isle`, `short`).
- `stage.json`: 33 fields. 9 are covered by a principle (all craft and gathering targets, pieces, trainings and the gate order are derived), 21 become data, 3 are dropped (`noCookAhead`, `party.raidPieces`, `short`).
## Part 7's phases
0. Seams (12-19 → 12-23, 2 tasks): the core as a parameter of `forward` and `road`; the step builders exported; the `engine` switch. Proof: 215 of 215 s9 decisions identical.
1. The smallest core (→ 01-06, 3 tasks): the milestone's levels as goals, candidates by capability, today's scoring. Proof: day 0 to combat 30 in `day0.mts`, no later than s9 (8.5 / 15.5 days).
2. The walls (→ 01-17, 3 tasks): blockers propagated through sets, craft levels and materials, and a derived stage. Proof: past 36 and 30, the 1st at 40 by day 21.
3. The opening (→ 01-28, 3 tasks): tools, bags and expansions as goals, and the first days' gold. Proof: the harness's fake game from an empty account, 7 then 14 days.
4. Rules as data (→ 02-07, 3 tasks): `book.json`, its conditions, the ledger's rules seeded. Proof: season 9's stages 1–5 written as a book.
5. The end game (→ 02-15, 2 tasks): parties, raids and events through goals. Proof: M1–M3 against s9 on the 28 daily Worlds.
6. Go / no-go for day 1 (1–2 tasks). Fallback: `engine: s9` with stages written for day 0, rehearsed in `day0.mts`.
## Part 10's questions
1. The fleet's shape: even, 2+3 or 3+2? Decide after phase 2; I lean to even.
2. The beta week's membership: yes recommended.
3. The opening's gold: expansions first, then the market inside a day's ceiling, 10,000 a day to rehearse.
4. What may be thrown away: s9's core kept until season 10's day 14, then deleted with its rule checks.
5. A live day of s10 at season 9's cap in February: yes recommended.
## The probe
- `D:\Temp\s10-06\core-hook.mjs`: a loader hook that hands `forward.ts` another `decide`, run under `day0.mts`; `sum.cjs` summarises the runs.
- A pass-through core gave 513 of 513 steps identical over 3 days.
- `ORDER.none` (today's scoring alone, no roles) over 28 days: all five sit at combat 19 from day 10 to day 21, reach 28 by day 28 and 43 points (s9 `defaults`: 44). The milestones' levels must therefore be goals.
## Files
`docs/season10/design.md` (new) · this report · `docs/tasks.md` (its row). Gate: `npm run check -- check-docs` green; nothing under `src/`, `scripts/` or `stage.json` changed.
