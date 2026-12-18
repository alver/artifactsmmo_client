# S10-06 — The season core: the design (read-only, no code)

**A task of the season-10 preparation (`docs/season10/README.md`). Alex (12-18) decided to build a new decision core
for season 10 beside today's, without touching what plays season 9.
- It shares everything that is not about deciding: the runner, sync, the journal, the fight, the catalog, gear from
  the bank, the harness, the forward model.
- One line of `stage.json` chooses which core plays. Today's core stays the default until the new one has proven
  itself.

This task writes the design and nothing else: a document Alex and the preparation chat review before any code. It is
built on what December measured:
- S10-01: 192 rules in season 9; rules that turned cost 571 hero-hours; the leaks at the cap.
- S10-02: the board's pace and opening.
- S10-05: the engine with no stage runs into a wall at combat 36 by day 13. `train.ts trainScore` scores a training
  only through a fighter's road with a gate, so the crafts stop. An even fleet stops at 30: nobody sources a
  fighter's craft.
In season 9 those walls never showed, because the chat wrote craft targets and `train` lists into `stage.json` by
hand. The new core's job is to need no such hand.**

Read first:
- `docs/season10/README.md` (whole);
- the reports of `S10-01` … `S10-05`, with `docs/season10/own/{cost,never,day0}.md` and
  `docs/season10/board/opening.md` § C.3;
- `docs/season10/own/rules.md` (the ledger: what each rule was for, how long it stood, what ended it);
- `CLAUDE.md` and `docs/arch/README.md`, then every `docs/arch/planner/*.md`, `docs/arch/runner.md`, `gear.md`,
  `fight.md`, `outlook.md`;
- `docs/design/planner.md` (season 9's design, 11-18) and `docs/decisions.md`;
- the code's headers: every file of `src/plan/planner/`, `src/plan/*.ts`, `src/state/planner.ts`, `src/state/queue.ts`
  (the item kinds), `src/state/exec.ts`;
- `ORDER` in `src/plan/planner/decide.ts` and `rank()`'s pools.

## What the outside research of 12-17 found (it lives in the Claude project, not the repo)
- XP to 50 is one table for combat and every skill: 1→30 is 20% of it, 30→40 30%, 40→50 50%.
- A party's XP is computed at the floor of the members' mean level for all of them, so a low member is carried
  cheaply when the boss is no lower than that floor − 4. Bosses give ×2, elites ×1.4.
- A gather gives no XP 10+ levels under the skill; a craft's XP grows with the materials' count (a 1-material recipe
  ×0.5, 20 materials ×1.25).
- Achievements count per account. A season is about 4 months, announced about 7 weeks ahead. Members get a beta
  server about a week before a season, with sandbox commands.
- Rate limits are per IP: the account bucket 300 an hour (every `/accounts/…` path), the data bucket 2,000 an hour,
  actions 5,000 an hour.
- Other players' clients:
  - ammonite-bot (Rust): a hybrid of utility (L1) and GOAP/A* (L2) over an executor (L0); ADRs; an achievement
    planner by points an hour; an economy journal a season. Its ADR notes that cooldowns make a bot I/O-bound, so the
    CPU between actions is free.
  - blentz/artifactsmmo (Python): a GOAP loop per character, no coordination between them, a memory of blockers.
  - NChitty/archaeologist (Go): recursive craft "actors" that spawn gather subtasks — a job tree.
  - None is known to have played a whole season unattended.

## The work: `docs/season10/design.md`
Written in English, at most 40 KB, readable cold by a chat that has not seen this season. The parts:
1. **What is kept, shared, replaced, dropped.** A table, one row per file of `src/plan/`, `src/plan/planner/` and the
   `src/state/` files that decide (`planner.ts`, `eventorders.ts`, `market.ts`, `stage.ts`, `offerings.ts`, `raids.ts`).
   Columns: its size; what it does in one line; a verdict; for `shared`, the interface the new core calls; for
   `replaced`, what of it the new core still needs. The verdicts:
   - `shared as is`: the new core calls it;
   - `shared behind an interface`: it needs a seam first, named;
   - `replaced`: the new core has its own;
   - `season 9 only`: dropped or turned into data.

   Say where a file mixes a mechanism with a policy (`decide.ts`, `consumables.ts`, `party.ts`, `events.ts`) and
   where the cut would go.
2. **The rules.** Every rule of `ORDER` (fighter, cap, worker, none) and every `stage.json` field. For each: what it
   is for (the ledger's task and date), and how the new core covers it:
   - a **principle** (named in part 3);
   - **data** (the season book, part 4);
   - **dropped** (season 9's content, or a patch for a defect).

   The rule count before and after.
3. **The principles of the new core**, each with the finding that asks for it and how the code would show it:
   - **Goals, not orders.** The season's achievements and levels form a tree of goals. A goal that cannot move names
     what blocks it, and the blocker becomes a goal: a wall is a need for the gear past it, the gear for the craft
     level, the level for a training, the training for its materials. No hand-written craft target is needed.
   - **Roles are capabilities, not monopolies.** Any shape plays, an even fleet included: whoever holds a craft gets
     its materials sourced.
   - **The opening from an empty account**: tools, the first expansions, the first sets, the 50 slots, no gold.
   - **Every rule is data** with its condition (a state, not a date), its reason and its owner. A rule whose
     condition no longer holds stops acting; season 9's cap leak was rules outliving their condition.
   - **Every hour names what it serves.** A step that serves no goal is the exception, and is counted (S10-03's
     "moved nothing asked").
   - **The cap.** A goal reached ends its rules.
   - **Observable.** A step's why, what it beat, what a rule cut, what a purchase waited for (S10-03's records).

   Say what of today's scoring stays: the points an hour, the bundles, the gates, the fight's floor.
4. **The season book**: the data the director reads.
   - Its format: milestones with conditions; their order or prerequisites; the fleet's shape per milestone; the
     money policy as rules with conditions; the lists that stay data. Show how season 9's `stage.json` stages 1–5
     would be written in it.
   - How a new season's content enters it: a catalog diff at day 0 turned into new goals and gates; what is written
     by hand, and what is derived.
5. **The interfaces and the switch.**
   - The new core is a function of the same World to the same Step (`types.ts`), so `forward`, `road`, the runner and
     the page take it unchanged.
   - `road` and `forward` take the core as a parameter.
   - The runtime calls the core `stage.json` names (`engine`: `s9` | `s10`, default `s9`); say what of
     `src/state/planner.ts`'s runtime (interrupts, offerings, the merchant, the raid's pull) is core and what is
     runtime.
   - Where the code lives (`src/plan/s10/`, pure, importing nothing of `src/state/`), and how its checks run.
6. **The tests.**
   - `scripts/season/day0.mts` playing both cores: the bar is the s9 core's day lines and the board's pace.
   - The harness's fake game from an empty account, for N days.
   - Season 9's Worlds (`scripts/fixtures/world-*.json`, `logs/world/`) as an end-game regression: the s10 core is
     no worse than s9 on them, by a measure the document defines.
   - The beta server's week, if Alex takes the membership.
   - Which of today's checks and scenarios apply to the new core as they are.
7. **The build order.** Phases. Each one gives what it builds, its proof, about how many tasks, and whether it
   changes shared code (with the proof that s9's decisions stay the same).
   - The first phase is the smallest core that plays day 0 to combat 30 in `day0.mts` without a stage.
   - The last is the go / no-go for season 10's day 1, and the fallback to s9.
   - A calendar against the season's end (about 2027-02-24, not published).
8. **Living beside the planning chat.** Which paths the season line owns. How a shared module is changed: the 215
   fixtures' decisions stay the same, as in S10-03. What the planning chat must not break, and how a check tells it.
   How `npm run check`'s time grows.
9. **The alternative, honestly.** Rewriting `ORDER` in place against a fresh core: what each costs, risks and keeps.
   Recommend one, with the reasons.
10. **Open questions for Alex**: only what is his — the fleet's shape, the membership, how much gold the opening may
    spend, what may be thrown away. One place, each with the options and a recommendation.

## Rules
- **No code.** Nothing under `src/`, `scripts/` (but a read), `docs/arch/`, `CLAUDE.md`, `stage.json` changes. New:
  `docs/season10/design.md` and the report. A probe needed to answer a question may run in `D:\Temp` (a scratch
  script importing `src/` as `scripts/outlook.mts` does: no request, no storage, nothing under `logs/`). It is named
  in the report, and its numbers go in the document with their source.
- `docs/season10/README.md` and the planning chat's files are read, not edited.
- Every claim about today's code names its file and function. Every number names its source: a report, a table, a
  probe. A proposal says which finding asks for it.
- Keep it reviewable: tables over prose where a table fits, and no part longer than it needs.

## The proof
1. Part 1's table has a row for every file it names (the count printed). Part 2's table has a row for every rule of
   `ORDER` and every `stage.json` field (the counts printed).
2. Each principle of part 3 cites the finding that asks for it.
3. Part 7's first phase has a proof that a task can run as written.
4. `npm run check -- check-docs` is green; nothing else changed.
5. One commit, staged by path, pushed to `origin/rework`: `S10-06: the season core's design`.

## Report
`tasks/S10-06-season-core-design.report.md`, **at most 30 lines**:
- Summary: the recommendation in three lines; **restart needed: no**.
- The counts: files by verdict; rules covered by principle, by data, dropped.
- Part 7's phases, one line each.
- Part 10's questions.
- Files.

Add its row to `docs/tasks.md` as `| S10-06 | … |`.
