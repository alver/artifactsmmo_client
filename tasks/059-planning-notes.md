# 059 — The planning notes are four small files; `docs/rework.md` goes to the archive

Read first: `docs/rework.md`, the whole file (it is what this task takes apart); `docs/season-plan.md`; `stage.json`;
`docs/arch/planner/core.md` (the switches' table); `tasks/056-claude-md.md` and its report (the same method: a ledger,
the present and not the history, a check that holds the budgets); the task files 043 to 058 (each cites the words of
Alex it carries out).

## Why
`docs/rework.md` is the file a planning chat that starts fresh is meant to read. It is 389,000 characters — a
quarter of a chat's whole window — and has not been kept since the night of 11-28/29: 048 to 055 are not in it, its
tasks' table stops at 042. So a fresh chat collects the state from the reports. Its reader is a model in a chat that
reads files of this directory and runs nothing: it must learn in one small file what is played for, how the work
goes, what runs now and what waits, and find the rest by name.

## Where this starts
The top of `origin/rework`: `058: the digest` if it has landed, else `057: small repairs` — name it. **If 058 is in
work in another session (files of it uncommitted in the tree), say so and stop: both tasks edit `CLAUDE.md` and
`check-docs`.** The working tree holds the planning chat's edit of `docs/rework.md` of 11-30 (its head note, "How we
work", three rows of the tasks' table) and may hold `docs/season-plan.md`, `stage.json` and task files. Anything else
uncommitted: say so and stop.

## What is (11-30)
`docs/rework.md` by section, in characters: "Decisions so far" 244k (89 numbered decisions, each with what came
after it) · "Tasks" 53k (a row a task to 042) · the dated state blocks at its head 33k · "Known and parked" 21k (20
groups, about 100 items) · "Open questions" 19k (52, most of them settled in their own text) · "The goal" 12k · "How
we work" 3k · "In the game's UI, for Alex" 1k (the tabs it names are gone).

## The files after this task
| file | whose | holds | budget |
|---|---|---|---|
| `docs/state.md` | the planning chat's | what a fresh chat reads first (A) | ≤ 150 lines, ≤ 10,000 characters |
| `docs/decisions.md` | the planning chat's | the decisions in force, by subject (B) | ≤ 30,000 characters |
| `docs/parked.md` | the planning chat's | what is known and waits, a line an item (C) | ≤ 15,000 characters |
| `docs/tasks.md` | Claude Code's | a row a task (D) | a row ≤ 200 characters |
| `docs/archive/rework-2026-11-30.md` | nobody's | `docs/rework.md` as it is, moved with `git mv`; three lines at its head: an archive, not kept, where the living notes are | — |

Bullets, one fact a bullet, lines to 120 characters. No sentence that only introduces.

## A. `docs/state.md`
Its first line says what it is and its budget: "what no longer holds is deleted here, not kept". Sections:
1. **The goal** (≤ 12 lines) as it stands now: "The goal" with what Alex has said since (11-22, 11-27: levels first —
   "better lose a week, then fly there in two hours"; 11-28: the whole group to 50 in every category, then the
   achievements). Not how it got there.
2. **How we work** (≤ 30 lines): "How we work" as the chat left it on 11-30, and from the list below.
3. **Where things are** (≤ 20 lines): the plan (`docs/season-plan.md`, its section of the engine's road) and
   `stage.json` (who writes which field); `docs/decisions.md`, `docs/parked.md`, `docs/tasks.md`, `tasks/`; what the
   chat reads of the fleet — `logs/status.json`, `logs/digest/` if 058 has landed, `logs/board/derived/summary.json`,
   the storage's copy ("How we work"); the code's reference (`docs/arch/README.md`).
4. **Now** (≤ 20 lines), dated: the top of `origin/rework`; the commit the service runs and since when (read
   `logs/status.json`), so whether a restart is due; the stage in force; the tasks written and not run. No level,
   no gold, no count that is stale in an hour: the line says where to read it.
5. **Next** (≤ 15 lines): what the plan's road names next, and what the last reports left for a later task.
6. **Waiting for an answer** (≤ 15 lines): for reports 054 to 058, each "Decisions for Alex" item in a line, with the
   task or file that answers it, or "no answer on file". Nothing guessed.

## B. `docs/decisions.md`
- **In force**: it still tells the planner, the chat or Claude Code what to do or not to do — a rule of play (what is
  fought, made, bought, kept, sold), a limit (gold, risk, reads of the game), a way of working. A line or two: the
  rule as it stands now · whose word (Alex, the chat) · the date · the decision's number or the task.
- **Not carried**: an order of tasks already run, a report accepted, a number since replaced, a feature since
  deleted, what was measured on a day. A decision replaced by a later one is not listed: its successor is.
- By subject, in this order: the aim and the strategy · the fleet's shape and roles · fights and risk · gear and tools
  · food and potions · gold, the market and the bank · tasks, offerings and events · the party and bosses · the page
  and play by hand · the work (the branch, the service, the reads allowed, what Alex is asked).
- Sources, the later date winning: `docs/rework.md` (its 89 decisions, its state blocks, the open questions that are
  settled), the task files 043 to 058, `docs/season-plan.md`, `stage.json`, and this list of Alex's words from the
  planning chats, which the files may not hold:
  - 11-21: gear with a rare ingredient is kept for now.
  - 11-23: do not over-insure — a fight is taken at a 75–80% chance of winning; risk is part of the game.
  - 11-25: nothing is done by hand on the page; the fleet is steered through the planning chat.
  - 11-27: Alex cannot re-check the chat's calculations: what other accounts did is the check.
  - 11-28: backpacks go to the crafters first, the fighters do without for now; sap is not sold; Second is a worker,
    the party waits, the bosses' achievements are taken later, without XP; alchemy to 40; when a party's kit is
    gathered, the healing aura rune comes before the crafters' backpacks; the simple tools that speed gathering are
    made first, and a tool is gated by its skill, not by the combat level; raids are looked into last.
  - 11-29: a fighter's fight is for XP or for a key resource (the exception to "no XP, no fight"); a material that
    is hard to get and can be bought is bought when its gold is earned in the same time or faster (obsidian from
    the merchant); the kitchen cooks ahead only the filling foods, not chicken or gudgeon; the fighters' food is the
    workers' first job.
  - 11-30: the bags of gold and of gems are opened at once; mithril rings are not bought — where the mass of the
    board does not wear a thing, the fleet does not buy it; Alex raised the market's limits himself (their values:
    from the code); of other players' tools only what the chat needs to analyse and decide is taken (the digest);
    `docs/ideas/` is Alex's pictures.
  - How we work: one topic a chat; Alex restarts the service himself and is told each time one is due; questions to
    him in one place; his computer is strong, a task may run many processes in parallel; scratch in `D:\Temp`.
- **Against the code**, only where it is cheap: a decision that names a switch or a number in the switches' table or
  in `stage.json` is compared with it. A difference is not repaired: it goes under "Decisions for Alex".

## C. `docs/parked.md`
"Known and parked" and the open questions that are still open, a line an item, under the area's name as
`docs/arch/README.md` has it. An item whose every named file or symbol is gone from the tree is dropped (the ledger:
"gone"); one a later task did is dropped ("done: task NNN"); the rest is carried as it is — its behaviour is not
verified again.

## D. `docs/tasks.md` and its check
- A row a task, 001 to this one: number · what it did, a line · the date · restart (yes, no). From the task's head,
  its report's Summary and `git log`. A task with no report yet: "written".
- From now on a task adds its own row with its report: one line in `CLAUDE.md`'s "Where knowledge goes".
- `check-docs`: every `tasks/NNN-*.report.md` has its row, a row ≤ 200 characters. The budgets of A to C are printed
  with a `NOTE` when over and never fail the gate — those files are the planning chat's to trim.

## E. Pointers
- `CLAUDE.md`'s working rules name the planning chat's files as they are now (`docs/state.md`, `docs/decisions.md`,
  `docs/parked.md` for `docs/rework.md`); `docs/tasks.md` is yours.
- Every `docs/rework.md` in `CLAUDE.md`, `.claude/`, `docs/arch/`, `scripts/` and `README.md` points at the file that
  holds the thing now ("decision N" keeps its number: `docs/decisions.md` carries it, the archive has its text).
  Those in `docs/season-plan.md`, `docs/journal.md` and `tasks/` are counted in the report and left.

## Proof
1. The sizes against the budgets. `check-docs` red first (no `docs/tasks.md`), green at the end.
2. **The ledger**, `tasks/059-planning-notes.ledger.md`: a row for each of the 89 decisions, each state block, each
   open question, each parked item and each line of this task's list → the file and section it went to, or
   "replaced by N", "history", "gone", "done: task NNN". No row without one; the totals.
3. B's differences against the switches' table and `stage.json`, a line each.
4. The gate: `npm run typecheck`, `npm run check` whole, once.
5. Commits, staged by path, pushed to `origin/rework`: `Rework notes` (`docs/rework.md` as the chat left it;
   `docs/season-plan.md` and `stage.json` if they differ from `HEAD`), then `059: the planning notes are four small
   files`.

## Rules
- `CLAUDE.md`'s working rules hold, with the one exception this task is: it moves `docs/rework.md` and writes the
  planning chat's three files once. `docs/season-plan.md` and `stage.json` are not edited.
- No file under `src/` is changed: no restart.
- Nothing is made up: a line of A to C comes from a file or from this task's list, and the ledger names which. Where
  two sources disagree the later date wins and the ledger has the row.
- Nothing is shortened into something it did not say. A decision that does not fit a line or two keeps its rule and
  leaves its reasons in the archive, with its number.

## Report
`tasks/059-planning-notes.report.md`, **at most 40 lines**: Summary (each file's size against its budget; the ledger's
totals; what is committed; the gate's line; **that no restart is needed**) · Decisions for Alex (B's differences; the
decisions in force that contradict each other, if any) · How Alex verifies (the file to open) · Files.
