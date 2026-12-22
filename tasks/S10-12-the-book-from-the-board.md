# S10-12 — The season book from the board, and the core as a milestone scheduler: the design (read-only; no code)

**A task of the season line (`docs/season10/README.md`). Alex (12-22) chose plan A after S10-11's checkpoint:
- S10-08 to S10-11 tried to derive the road from prices, which made four rounds of formulas, each revealing the next.
  S10-11's report named the root: no common unit. A short lane goal outprices a fighter's 100-hour wall.
- Instead, the road is **read from the data**. The board has played the season, and the collected reads say, for every
  stage and level, where the fleets that went fastest stood:
  - their crafts and gathering when their fighters entered each band (`board/walls.md`: 30 / 30 / 25 at 30,
    30 / 31 / 27 at 35, 31 / 33 / 32 at 40);
  - what they wore and where they fought;
  - which achievements they closed, and when.
- In Alex's words: build the fleet's strategy for each stage and level from the data collected; do not repeat
  today's engine, which is "a system rebuilt every day with small fixes by the situation, not a global engine"; think
  from the original data and redo it fully.

This task has two parts, and writes no code under `src/`:
1. A reusable script that derives the **season book** from the data: `docs/season10/book.json`, plus a readable
   `book.md`.
2. The design of the core that plays it, as a new part 13 of `design.md`: the core as a **scheduler of milestones**.
   - A milestone is every level the book asks of the five at that stage: combat, crafts, gathering.
   - The core finishes it as early as it can: each character's step is the one that most shortens the milestone's
     remaining time, its critical path. Work off the critical path fills the slack; the achievements come there.
   - The common unit is hours to the milestone. The weight `W` goes.

S10-08–11's code is kept where it serves, as the fallback for what the book does not cover. Part 13 says which.**

Read first:
- `docs/season10/README.md`, `design.md` (parts 3, 4, 7, 11, 12);
- the reports of S10-02, S10-05, S10-08, S10-09, S10-10, S10-11, with `own/core-w.md` (the stalls);
- `docs/season10/board/{pace.md,opening.md,points.md,walls.md}`, `pace.json`'s and `walls.json`'s headers;
- `docs/season10/s9/README.md`;
- `scripts/board/README.md` (the roads: `levels.csv`, `bands.csv`, `checkpoints.csv`, `milestones.csv`, `styles.csv`,
  `order.csv`; the counters);
- `scripts/season/{pace,walls}.mjs`, `docs/arch/s10.md`.

## Where this starts
The top of `origin/rework`: name it. This task changes nothing under `src/`, so it may run beside a numbered task.
Stage only your own paths.

## The work
A. **The data a book needs, checked first.** One table in the report, by stage, of what is known and from where:
   `read` (the watch's reads, from day 25), `dated` (the achievements' dates), `totals` (the members' counters),
   `final` (S10-04's last read), `ours` (this fleet's own journal), or not known. The stages:
   - combat 1–10, 10–20, 20–25, 25–30, 30–35, 35–40, 40–45, 45–50, and at the cap;
   - for each, the crafts, gathering, cooking and alchemy levels, the sets, the XP sources, the parties, the tools, the
     bank, the gold, and the achievements.
   - `walls.mjs` covers 25–44: extend it to 45–49 and to the cap (its bands, nothing else).
B. **`scripts/season/book.mjs`**: plain Node, reusable on January's and February's data and on season 10's own
   watch. Usage in its header. It writes `docs/season10/book.json` and `book.md`.
   1. **The reference.** The accounts the book follows: the fastest quarter by the first fighter's days to 30, 40
      and 50 (`pace.json`, `checkpoints.csv`), split by shape (even, fighters and workers, as `roads.mjs` tells
      them). The book holds a road for each shape. Say who is in each, and how many.
   2. **The milestones.**
      - Each is the combat level of the fleet's fighters (the shape says which characters fight): 10, 20, 25, 30, 35,
        40, 45, 50, then the cap.
      - At each, from the reference accounts at the moment their first fighter entered it (the median, and the
        quarter's spread):
        - every craft's and gathering skill's best level, and who in the account held it (a fighter or not);
        - the others' combat;
        - the set worn: each slot's item and level, with its share;
        - the XP sources of the band: monsters, and bosses in a party, with their shares;
        - the tools;
        - the achievements closed by then, with the median day each closed;
        - the band's days.
      - Each value carries its source (A's) and its count, and `thin` under five. Where the data is silent, the value
        is `null` with the reason. **Nothing is invented.**
   3. **Our own road beside it**, from this fleet's journal and Worlds (`alverus`, from day 22), marked apart: where
      it was faster and where slower.
   4. **The format.**
      - `book.json`'s shape is documented in `book.mjs`' header, stable for the core to read: milestone → per role,
        the level goals (`combat`, each skill); the set by slot; the sources; the achievements; the band's days.
      - `design.md` part 4's book (milestones, conditions, shape, policies) is its superset. Say what of part 4 the
        derived book fills and what is still written by hand: the money policy, `dropped`, the season's dates.
   5. `book.md`: one table per shape, a row per milestone. The fleet's levels, the set in short, the XP sources in
      short, the achievements by then, the days. Readable on one screen per shape.
C. **Part 13 of `design.md`: the core as a milestone scheduler**, at most 8 KB. Each choice names the finding or the
   data it rests on.
   - **The goals.**
     - The current milestone's level goals, per character, from the book: the shape's roles mapped onto First …
       Fifth by the rules the book states (who holds a craft or a gathering skill).
     - A milestone is done when all its goals are; then the next.
     - A goal ahead of its milestone counts nothing extra.
   - **The estimate.** For each goal:
     - its remaining hours: XP to go ÷ its rate, as `bundle.ts`, `cost.ts` and the atlas price them today, on the set
       the book names for that band;
     - its inputs (materials, a set's pieces, a craft level) as dependencies with their own hours;
     - the milestone's ETA is its longest chain, the critical path.
   - **The choice.**
     - Each character takes the step that most shortens the milestone's ETA: its own goal on the critical path first,
       then the inputs others' critical goals wait on.
     - A character off the critical path (slack: the ETA minus its own goal's end) fills the slack. First with inputs
       of the next milestone (the look-ahead, replacing S10-11's `L`), then with the achievements the book lists by
       that milestone, then with any achievement by points an hour.
     - Say how the slack is measured, and how a step is cut so it does not run past a re-plan.
   - **The sets.** The book's set for the band is the target. `wallRoad` and S10-10's chain are the fallback when a
     piece cannot be made in the fleet's scope; tasks stay as a source (S10-11).
   - **What goes:** the weight `W`; S10-11's pooled price and the wall's price; the craft lane goals' own worth.
     **What stays:** `goals.ts`' leaves, the exported builders, the tasks' source, the walls as the fallback, the
     records (`serves`, `none:*`).
   - **The speed.** One ETA per milestone per World, cached as `wallMemo` is; § 11's bars stand (S10-11: 133.6 ms the
     rest, near its 147).
   - **What the book cannot say and the core must decide**: the first hours (tools, bags, expansions: phase 3), the
     events, the raids, the market, the cap's achievements. Name each, and the phase it belongs to.
   - **The bar for the code (S10-13)**, on `day0.mts`, 28 days, both shapes:
     - no worse than season 9's line at every level to 36;
     - past 36;
     - the crafts at each milestone within 5 of the book's;
     - points by day 28 at least season 9's;
     - `none` ≤ 2 h a hero a day;
     - the speed bars.
     State it with the book's numbers.
   - **The build order** for S10-13 and the tasks after it, one line each, replacing `design.md` part 7's phases 2–4
     where they differ.
D. **Check the book against what happened.**
   - Play the book's milestones against this fleet's own season 9 journal: at each of our fighters' 30, 35, 40 and
     45, our crafts against the book's.
   - Play it against S10-11's best run (W 3 `defaults`) the same way.
   - One table: where the book would have asked earlier.

## Rules
- **No code under `src/`.** Nothing under `src/`, `scripts/board/`, `scripts/check-*`, `scripts/scenarios/` or
  `docs/arch/` changes.
- New: `scripts/season/book.mjs`, `docs/season10/book.{json,md}` (under 1 MB together).
- Edited:
  - `scripts/season/walls.mjs` (bands 45–49 and the cap only; same bytes for the bands it had, on the same data);
  - `docs/season10/board/walls.{md,json}`, rewritten by it;
  - `docs/season10/design.md` (part 13, and one line in part 4 and part 7 pointing to it).
- No request to the game. Nothing is written under `logs/` or `.ammo/`; a stale derived read is rebuilt into
  `D:\Temp`. The live service is not started, stopped or restarted. No new dependency. Two runs of each script give
  the same bytes.
- `docs/season10/README.md`, `stage.json` and the planning chat's files are read, not edited.

## The proof
1. A's table.
2. For two milestones (30 and 40) and two reference accounts each, the crafts' levels at the first fighter's entry,
   checked by hand against the raw read, named in the report.
3. `book.md` printed whole in the report's appendix, or linked if it is over 40 lines.
4. D's table.
5. The gate: `npm run check -- check-docs`.
6. One commit, staged by path, pushed to `origin/rework`: `S10-12: the book from the board`.

## Report
`tasks/S10-12-the-book-from-the-board.report.md`, **at most 45 lines**, plus `book.md` as its appendix:
- Summary: the reference accounts by shape; what the book knows and does not; part 13's core in three lines;
  **restart needed: no**.
- A's table in short.
- D's table.
- Part 13's choices, one line each.
- S10-13's first step.
- Files.

Add its row to `docs/tasks.md` as `| S10-12 | … |`.
