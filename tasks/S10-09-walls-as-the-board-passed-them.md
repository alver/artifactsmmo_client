# S10-09 — Phase 2, part 1: the walls as the board passed them, and P1's propagation specified (read-only; no code)

**A task of the season line (`docs/season10/README.md`; `docs/season10/design.md` phase 2 and § 11). S10-08's core plays
to combat 30. All three of its stalls have one cause: the crafts stand behind the fighters' sets (`own/core-w.md`):
- at 30, the gear by need asks Skull Staff, Tromatising Mask, Steel Ring (the crafts at 20) and Snakeskin Legs Armor
  (gearcrafting 25), while the crafts stand at 15/16/17;
- at 36, season 9's wall stands again.
Phase 2 is meant to make the blocker a goal: the wall → the set past it → the craft levels → the trainings.

Before that is coded, this task asks the board how it passed the same walls. In season 9 the board went past 36 in
three-character parties at bosses (lich 30, goblin priestess 35, Rosenblood 40: 9–25k XP an hour a member against
6–10k alone, `docs/season-plan.md`), and its fighters at 28–47 wore a level-30 weapon and old armour. If that holds,
the answer at 36 is a party, not a craft, and phase 5's party moves ahead of phase 2's bar.

The task has three parts:
- a reusable read of the board through levels 25–45;
- P1's propagation, specified in `design.md`;
- the preparation chat's pending files, committed.
No code under `src/`; no restart.**

Read first:
- `docs/season10/README.md`; `docs/season10/design.md` (parts 3, 7, 11); `docs/season10/own/core-w.md`,
  `own/day0.md`; the S10-08 report;
- `docs/season10/board/opening.md` and `pace.json`'s header (`scripts/season/pace.mjs`);
- `docs/season10/s9/README.md` (the last read, S10-04);
- `scripts/board/README.md`: a read, the files, the derived reads, the roads, the counters;
- `docs/season-plan.md` §§ 1–4: the board as the planning chat read it by hand in November;
- `docs/strategy/024/tables/2c-wear-*.md`, `3b-fights.md` (11-23: wear and fights by level band);
- `tasks/111-locked-as-the-board-fights.report.md` with `docs/strategy/111/{kit,opens}.md`;
- `tasks/039-party.report.md`, `tasks/068-party-today.report.md`, `tasks/106b-party-road.report.md`;
- `docs/arch/planner/party.md` (the party's XP: the floor of the members' mean level, a boss ×2).

## Where this starts
The top of `origin/rework`: name it. Other sessions may work in the same tree, so stage only your own paths.

## The work
A. **`scripts/season/walls.mjs`**: plain Node, reusable, written for January's and February's runs.
   - It reads `logs/board/` in place: the raw reads' `acc-*-characters`, levels, gear and position every two hours
     since 11-24; the members' counters; the derived reads.
   - Usage in its header: `node scripts/season/walls.mjs [--out <dir>]`.
   - It writes `docs/season10/board/walls.md` and `walls.json`.
   - For each account of the board and each fighter (a character whose combat leads its account's), take every read in
     which it stood in a band, 25–29, 30–34, 35–39 and 40–44. The watch began on season day 25, so a band entered
     before it is "not seen", counted apart. From those reads:
     1. **Worn.** The weapon and each armour slot's item and level, and the jewellery. The share of fighters by item,
        and the median level of a slot against the fighter's level.
     2. **Made or bought.** The account's best craft level in the piece's craft at that read (its own characters).
        Below the piece's level means bought or received; at it or above, made or bought.
     3. **Where it fought.** The tile's monster, or the tile's boss. For a boss, the account's characters on that tile
        in the same read are its party, with their levels: the mean and its floor, and the spread. The XP an hour from
        the combat XP's change between two reads on the same tile.
     4. **How long the band took**, in days: for the board's median and fastest quarter, by fleet shape (`roads.mjs`'s
        even against fighters and workers), with the count behind each number and `thin` under five.
     5. **The crafts at the band's entry:** the account's best weaponcrafting, gearcrafting and jewelrycrafting when its
        first fighter entered the band. This is the board's answer to "how far ahead of the fighters were the crafts".
   - The pieces S10-08's core asks at 30 (Skull Staff, Tromatising Mask, Steel Ring, Snakeskin Legs Armor) and at 36
     (S10-05's wall): how many of the board's fighters at that band wore them.
   - Nothing under `logs/` is written. A stale derived read is rebuilt into `D:\Temp`, never in place. Two runs give
     the same bytes.
B. **One answer, with its numbers:** how the board passed combat 30 and 36. In one of three ways, or a mix by shape:
   - by crafted gear (crafts ahead of the fighters);
   - by bought gear;
   - by parties at bosses (and from which level, with what spread, carrying whom).

   Say what share of the board's fighters did each, and how long the band took for each way. If parties are the
   board's way past 36, say so plainly, with the levels: phase 2's bar ("the 1st at 40 by day 21") then needs phase 5's
   party, and the report proposes the order.
C. **P1's propagation**, a new part of `docs/season10/design.md` (part 12), at most 6 KB. Each choice names the
   finding it rests on: A, B, S10-05, S10-08.
   - **The chain.** A level goal with no XP source at its fighter's set → the set past the wall (which pieces;
     `gear.ts wallsOf` / `wallRoad`) → each piece's craft level → the training → its materials. Where B says a party,
     the chain's other branch is the party at a boss that gives XP at the floor of the mean.
   - **The score along the chain:** the root's, as `supply.ts` does today.
   - **Aggregation.** A blocker that serves several roots (one training under three fighters' walls): the sum, the
     max, or the max plus a share, and why.
   - **Cycles.** A fighter waits on a set, the set on a drop, the drop on that fighter's level. How a cycle is cut, and
     what the cut names.
   - **Depth and caching:** how far a chain is unrolled in one decision; what is cached across decisions of one World
     and across Worlds. The speed bars of § 11 stand.
   - **A holder that fights** (the `even` shape): a blocker's work is never weighted down by the role.
   - **A walled hero's hours.** What it does while the chain runs (its own leaves of the chain first, never a fallback
     in a lane another owns), and how a wait is counted (`none:wall`).
   - **The road's food sized to the road's end**, not combat 50 (S10-05 B.3 #7, S10-08: Cooked Bass ×11,306).
   - **`W` again.** A plateau, not a spike: the grid {3, 4, 5, 6, 8} in both shapes, the pick in the middle of the
     values that pass.
   - **Phase 2's bar, restated** with B's numbers:
     - `defaults` 1st at 30 ≤ day 8.5 (phase 1's debt);
     - both shapes past 30 and 36;
     - the 1st at 40 by a day B justifies (the design's 21, or a later day if the board's way past 36 is a party and
       the party is phase 5's);
     - no stall classed `engine`.
D. **The preparation chat's pending files.** `git status` shows which of these are uncommitted: `docs/season10/README.md`,
   `docs/season10/design.md` (the 12-18 answers, § 11, and the notes S10-08 left unstaged), and `tasks/S10-0*.md`.
   Commit them as they are, before C's edit, in their own commit: `S10: the preparation chat's files`.

## Rules
- **Read-only for the engine.** Nothing under `src/`, `scripts/board/`, `scripts/check-*`, `scripts/scenarios/` or
  `docs/arch/` changes. New: `scripts/season/walls.mjs`, `docs/season10/board/walls.{md,json}` (under 2 MB together);
  edited: `docs/season10/design.md` (part 12 only, after D). No new dependency.
- No request to the game. Nothing is written under `logs/` or `.ammo/`. The live service is not started, stopped or
  restarted.
- `docs/season10/README.md`, `stage.json` and the planning chat's files are read, not edited (D only commits them).
- Every number carries its count of fighters or accounts and its source. A band an account entered before the watch
  began is said as "not seen", never guessed. Members are not the board: where the counters speak for 44 accounts,
  say for which.

## The proof
1. For three fighters named in the report, a band's entry day and its worn weapon, checked by hand against the raw read.
2. For two parties named in the report, the members on the tile in the same read, with their levels, and the XP an hour
   against `party.md`'s formula.
3. C's part 12 cites A or B for every choice.
4. D's commit holds only the pending files, listed.
5. The gate: `npm run check -- check-docs`; `npm run typecheck` if a `.mts` was added.
6. Commits, staged by path, pushed to `origin/rework`: D's first, then `S10-09: the walls as the board passed them`.

## Report
`tasks/S10-09-walls-as-the-board-passed-them.report.md`, **at most 40 lines**:
- Summary: B's answer in three lines; **restart needed: no**.
- A's table for the bands 30–34 and 35–39, in short.
- C's choices, one line each.
- The order proposed for S10-10 (the code): phase 2 as designed, or the party moved ahead.
- Files.

Add its row to `docs/tasks.md` as `| S10-09 | … |`.
