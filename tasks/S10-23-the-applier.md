# S10-23 — The applier: the book's stage goes into the plan file through the gate

**A task of the season line (`docs/season10/README.md`). The other half of phase 3 of S10-18's design
(`docs/season10/plan-file.md`, C and E's row 3). `npm run plan -- apply` puts the book of the day's next stage into a
v2 `stage.json`, takes out what has ended, and writes the file only when the gate accepts it. It is rehearsed on
season 9's own days. No `src/` change. It is not put on a schedule here. No request.**

What the chat knows (01-01):
- **The plan for season 10** (Alex, 12-22): watch the fastest fleets and repeat their best steps a day or two later.
  Today the chat does the repeating by hand from the book's page. The applier is that step with no hand.
- **The book of the day** (`scripts/board/book.mjs`, S10-15) writes `logs/board/book/next-stage.json` after every
  read: `built`, `milestone`, and the `stage` in the first reading's words (`name` "book: fighters to N",
  `fighters`, `crafts`, `gathering`, `pieces`, `achievements`, `train`). With no row of our shape: `milestone` null.
- **It cannot read a v2 file.** The stage in force is found by `s.fighters`, which a v2 stage does not have. On
  season 10's first day the live file is v2.
- **A thin road floods `pieces`** (S10-15): a piece enters when a third of the row's fighters wore it, so a row of
  one account lists that account's whole wardrobe (the road to 45: thirteen of fourteen from one fleet).
- **The gate** (S10-21) plays a new file beside the file in force from a snapshot, 7 days, and refuses the slower.
  From a snapshot it swaps only `stages` and `budget`.
- **A `held` until does not latch** (S10-19, S10-22's `planChanges`: "in force again"): a line that ended on a count
  comes back when the count falls.
- **In the model our opening is at the board's best pace**, so early in a season the book often has no row for our
  next milestone. Then the file's own stages stand, and that is right.
- **Decided by the chat, 01-01:**
  - **What may be replaced**: a stage whose `from` begins with "book". A stage whose `from` begins with "chat", and
    every line, is kept byte for byte: the chat's stands over the book's until its `until` comes.
  - **What ended is taken out**: a line or a stage whose `until` has come on the World leaves the file. That is the
    latch.
  - **No row, nothing put.** A milestone behind the stage in force is not put either.
  - **Only the gate writes.** Refused: the file stays, the log has the gate's line. A file that differs only by what
    ended is written with no play.
  - **A piece needs two accounts**: it enters the book's stage when a third of the row's fighters wore it and at
    least two of the row's accounts did. A row of one account lists no pieces: the engine's own.
  - **The schedule waits for the reset's task.** Until then the live file has no `v`, and `apply` refuses it.

Read first:
- `docs/season10/plan-file.md`: C, and E's row 3;
- `tasks/S10-21-the-gate.report.md` ("The applier will find") and `tasks/S10-15-the-book-of-the-day.report.md` (E 1);
- `scripts/season/plan.mts`, `docs/arch/outlook.md` (the gate);
- `scripts/board/book.mjs` (its head, `WORDS`, `INFORCE`, the writer of `next-stage.json`), `scripts/board/README.md`;
- `docs/arch/planner/stage-v2.md` (the `until` kinds, how far, `planView`).

## Where this starts
- The top of `origin/rework`: name it.
- **In the `season` copy** (the `task` skill). Scratch is under `D:\Temp`.
- **The board's chain runs `book.mjs` from the live folder every two hours.** Land between :10 and :50 of an odd UTC
  hour, as S10-15 did.

## The work
A. **`npm run plan -- apply`** (`scripts/season/plan.mts`).
   - `--file <stage.json>` (the project's when left out), `--stage <next-stage.json>` (the live folder's
     `logs/board/book/next-stage.json`), `--world <snapshot>` (the newest), `--out <dir>`, `--log <file>`, `--write`.
     With no `--write` nothing outside `--out` is written: the candidate and the gate's table go there.
   - A file with no `"v": 2` is refused in one line, exit 2.
   - **The candidate**, by one pure function of the file, the book's stage and the World:
     1. what ended is taken out, each named with its `until` as the view words it;
     2. the book's stage in v2 words: `name` "to N", `from` "book <built>", `until` `{ "level": N }`, and its
        `crafts`, `gathering`, `pieces`, `achievements` and `train` as the book gives them;
     3. its place: it replaces the stage in force when that one is the book's for the same milestone and a field
        differs; it goes in by its level where no stage in force holds that milestone; under a chat's stage in force
        it is not put, and the line says "chat over book: <name>";
     4. everything else as written: the top's fields, every line, every chat's stage, the order of the keys.
   - **Nothing to apply**: one line, exit 0, no play.
   - **The gate**: the candidate against the file as it stands (`--old` the file, not the snapshot's own), from
     `--world`, 7 days. Accepted with `--write`: the file is written whole (a temp file, then a rename; LF).
     Refused: nothing is written, exit 1.
   - **The log**, a JSON line an apply: the time, the file, the snapshot, the book's `built` and `milestone`, what
     was taken out, what was put, replaced or left ("chat over book", "no row", "behind"), the verdict with its
     line, the file's sha256 before and after. `logs/plan/applied.jsonl` of the file's project when `--log` is left
     out and `--write` is given.

B. **The book** (`scripts/board/book.mjs`).
   - `--stage` may be a v2 file: a stage's number is its `fighters`, or its `until.level`; a stage that ends by
     another kind of `until` is in force while it is the first. "Against the stage in force" compares as today.
   - A piece needs two accounts (above). The page says so where a row lists none for that.
   - Nothing else of the page changes.

C. **The rehearsal on season 9's days.** S10-15's four cuts, our entries to 30, 35, 40 and 45 (11-25, 11-28,
   11-29, 12-01), each through `apply` into scratch:
   - the World: that UTC day's snapshot (`logs/world/2026-11-25.json` …), read from the live folder, never written;
   - the book: `book.mjs --to` the newest read before the snapshot, on a copy of the dataset;
   - the file: the snapshot's own stages written as v2 (`fighters` to `until.level`, the rest as it is), the stage
     in force marked as the book's of an older read, so the new one replaces it;
   - the table: the cut, our fighters then, what the book's stage changes against the chat's (crafts, pieces and
     achievements: both, the book's only, the chat's only), the gate's verdict with its line, the fighters' day of
     the next milestone and the points at the end, old beside new, and the day we really entered it.

D. **The reference**: `docs/arch/outlook.md` (the applier beside the gate: the candidate's rules, the log, the exit
   codes), `scripts/board/README.md` (the v2 `--stage`, the two accounts), and `docs/arch/data.md` if it names the
   book's rule for pieces.

## Rules
- **Files this task may change:** `scripts/season/plan.mts`, `scripts/board/book.mjs`, the checks of this change,
  the reference files D names, `docs/tasks.md` and its report. A file the candidate's function must share with
  `src/` (the `until`'s reading) is imported, not copied; if that needs a change under `src/`, say so and stop at
  A's dry run.
- **Not touched:** `stage.json`, `docs/season10/opening/**`, `scripts/board/run.vbs` and the scheduled tasks, the
  gate's terms, `scripts/sandbox/**`, `src/`. Nothing is written under the live folder's `logs/`. The live service
  is not started, stopped or restarted.
- **Requests to the game:** none.
- **Plays**: C's four cuts, two sides each, 7 days. No other road is played; no cause is hunted. What the rehearsal
  shows about the book's stages is the report's, for the chat.
- **Restart needed:** no (no `src/` change). The chain reads the new `book.mjs` at its next read.

## The proof
1. **The live book has not moved but for the rule.** On a copy of the live dataset, before and after: `day.md`,
   `book.json` and `next-stage.json` byte for byte, or each differing row named with the pieces the two-accounts
   rule took out. Two runs give the same bytes. S10-15's four cuts before and after: the pieces that left each.
2. **The candidate**, in a check on made-up files and Worlds (`check-plan-apply`), no play:
   - a file with no `v` refused;
   - nothing to apply;
   - a line ended by `held` taken out, and still out when the count has fallen; an ended stage taken out;
   - the book's stage put where no stage holds its milestone, in its place by level;
   - the book's older stage replaced, and left when no field differs;
   - a chat's stage in force: "chat over book", nothing put;
   - `milestone` null: "no row"; a milestone behind: "behind";
   - every line and chat's stage byte for byte, the keys' order kept;
   - a verdict given to the writer: accepted writes and logs; refused writes nothing and logs the line; only what
     ended: written with no play.
3. **The book on a v2 file**: `book.mjs --stage docs/season10/opening/stage.json` on the dataset's copy: the page's
   "against the stage in force" names the right stage for our top fighter; on the live `stage.json` the page is as
   before.
4. **C's table**, and one of its cuts shown whole: the candidate's diff against the file, the gate's print, the
   log's line.
5. **The whole gate** green once on the clean tree, one commit staged by path (`S10-23: the applier`), and
   `npm run land` at the minute above. After the next read of the chain: the live `next-stage.json` and `day.md`
   are written and the chain's log has no error (read, not run).

## Report
Write `tasks/S10-23-the-applier.report.md`, at most 40 lines:
- what was built, and the lines changed in each file;
- proofs 1 to 3 and 5, a line each;
- C's table, and in five lines what it says: where the book's stage would have been accepted over the chat's, where
  refused and on which line, and what the two-accounts rule changed;
- what the reset's task must do to put it on the schedule (where in the chain, how often, what the log's reader
  needs), and what a sandbox account would need from the book (`ours` is `alverus` on the live board today);
- the restart's line, and the `Run:` line.

Add its row to `docs/tasks.md` as `| S10-23 | … |`.
