# S10-15 — The book of the day: what the fastest fleets did at each milestone, rebuilt after every read, ours beside it

**A task of the season line (`docs/season10/README.md`). The simpler plan (Alex, 12-22): in season 10 we watch the
fastest fleets and repeat their steps a day or two later. The watch reads them from the reset (S10-14). This task makes
the page that says what to repeat. It is S10-12's book, rebuilt after every read from the season's own reads, with this
fleet beside it, the next stage in `stage.json`'s words, and what a leader did for the first time. Offline: no request.
Nothing writes `stage.json`.**

What the chat knows (12-27):
- **The book is already the right table.** `scripts/season/book.mjs` gives, for each milestone of the first fighter's
  combat, where the fastest quarter stood: the day, the five combats, the crafts, the gathering, the XP sources, the
  set, the tools, the points and the achievements. This fleet stands apart in the same columns
  (`docs/season10/book.md`).
- **It is a study of season 9, not a live table.**
  - It is run by hand after `pace.mjs` and `walls.mjs`, and writes `docs/season10/`. The three read `logs/board` beside
    themselves and refuse to write under `logs/`.
  - Its reference is ranked by the days to 30, 40 and 50. A young season has none of them.
  - Its shape is the one at an account's first read. In a season read from its first hour, every fleet is level 1 there.
  - Under 25 it has no state, because season 9's watch began on day 23. Bounds (`seen`, `most`, `least`) and a
    lowest-first placing of the kills stand in for the reads. A season read from its start has the reads.
  - This fleet comes from the journal and `logs/world`. The watch reads `alverus` as it reads everyone.
- **Season 9 can test the bands from 30 to 50 only.** Our first fighter entered 30 on day 27.0, 35 on 29.3, 40 on 30.6,
  45 on 32.9 and 50 on 35.4. The planning chat wrote those stages by hand from the board, and they were the fastest
  25 → 50 of 26 accounts. So its `stage.json` is what the page is compared with. Levels 1–25 can be rehearsed only on
  made-up reads.

Read first:
- `scripts/season/book.mjs`, `walls.mjs` and `pace.mjs` (each one's header), and `docs/season10/book.md`;
- `tasks/S10-12-the-book-from-the-board.report.md` and `tasks/S10-14-the-watch-from-day-one.report.md`;
- `scripts/board/README.md` (the seasons, the roads, the counters), and the headers of `derive.mjs` and `counters.mjs`;
- `docs/arch/planner/stage.md` (a stage's fields) and `stage.json`'s `stages`;
- `docs/season10/README.md`.

## Where this starts
- The top of `origin/rework`: name it.
- **In the `season` copy** (the `task` skill; `docs/arch/work.md`). Scratch and every proof's `--home` are under
  `D:\Temp`. The live `logs/board` and `stage.json` are read by the live folder's path, never written.
- **The watch's chain runs from the live folder after every even UTC hour's read.** Run `npm run land` only once the
  proof is green, between :10 and :50 of an odd UTC hour. Say when.
- **Not beside a numbered task that changes `scripts/board/` or `scripts/season/`.** If one is open, stop and say so in
  one line.

## The work
A. **The three scripts take the board's arguments**: `--home <dir>`, `--season <n>`, `--to <day>/<HHMM>Z` and `--live`.
   - Without `--live` they do what they do today, and write where they write today.
   - With `--live` they write only into the season's dataset folder (`season.mjs dataDir`), under `book/`. That is the
     one place under a board's home they may write.
   - If one live script over the three is simpler, make it so, and say it.

B. **The live book of a season** (`--live`; the study stays as it is).
   1. **The milestones**: 5, 10, 15, 20, 25, 30, 35, 40, 45, 50 and the cap. 5 and 15 are new: at the opening a
      milestone is about a day.
   2. **The read accounts**: every account the season's reads hold, less ours.
   3. **The reference**: the fastest quarter of the read accounts, at least 5.
      - It is ranked by the mean rank of the days to the three newest milestones that half of the read accounts have
        entered.
      - With fewer than three such milestones, by those there are. With none, by the first character's combat XP at
        the newest read.
      - The page names the reference's accounts and the rule in force.
   4. **The shape** is the one at the milestone's own read, not at the account's first read. Both shapes keep their
      tables.
   5. **The state comes from the reads** wherever a read holds it: the set, the crafts, the gathering, the tools, and
      the XP sources (where the fighters stood, by hours; the members' kills between the reads around the band). A
      bound or a placing stays only where no read is, marked as today.
   6. **Two new columns**:
      - what the fighters carried: the utilities, and the food among the bag's stacks;
      - a day of the band for the reference's members, from their counters: fights, gathers, crafting actions, tasks
        done, exchange buys and sells.
   7. **A row is given from its first reference account.** Under 5 it is thin (†), as today.
   8. **This fleet** comes from the watch's reads of `alverus`, in the same columns.

C. **The page**: `<dataset>/book/day.md`, at most 200 lines and 25 KB, written for a session that knows nothing else.
   Beside it: `book.json` (S10-12's shape; raise `v` and list the changes in the header if it changes), and
   `days/<UTC day>.md`, the day's last page, kept.
   1. **Where we stand.**
      - For each milestone we have entered: our day, the reference's, and the days between.
      - Our levels now (the five combats, the eight skills' best, the points) beside the reference's on the same
        season day.
      - One line on the shapes: how many accounts of each, and which is ahead at the newest milestone both have 5 at.
   2. **The road to the next milestone, and to the one after.** One line a subject, the reference's value, ours, and
      a mark where they differ:
      - the band's days, and how far through it we are;
      - the XP sources, the five first;
      - the set, slot by slot, with ours worn now (a slot 5 levels or more under theirs is marked);
      - the three gear crafts, the gathering skills, cooking and alchemy at the milestone, against ours now;
      - the tools, what is carried, and the members' day;
      - the achievements new by the milestone, each with whether ours has it;
      - the points.
   3. **The stage's words.** The road to the next milestone as a stage of `stage.json`, from the reference of our
      shape at the newest read:
      - `fighters`: the milestone;
      - `crafts` and `gathering`: the medians at the milestone (alchemy under `gathering`);
      - `pieces`: for each slot, every wearable a third or more of the reference's fighters wore on this road or the
        next;
      - `achievements`: those new by the milestone;
      - `train`: for each gear craft, the recipes that make half or more of the members' items in the band, at most
        three.

      Then against the stage in force (`--stage <file>`, default the live folder's `stage.json`; the first stage whose
      `fighters` our top fighter has not reached): for each field, what both hold, what only the page holds, what
      only the stage holds. A code the catalog does not know is printed as its code and kept out of the stage.
      The same goes into `next-stage.json`: `{ built, milestone, reference, stage, against }`.
   4. **The news**: what a read account did for the first time in the season, in the 24 hours before the newest read.
      - A track's highest level; an achievement completed; a wearable worn; a monster or a resource stood on; an item
        made (members); a raid attended; an event up; a code the catalog does not know.
      - Each with its account and time. At most 30 lines: the levels and the achievements first.

D. **In the chain.** `scripts/board/run.vbs` starts the live book after `roads.mjs` and `counters.mjs` of the same
   read.
   - A failure there changes nothing else: the read, its exit code, the tables and the page's build stay as they are.
   - It takes under a minute on season 9's reads. Say its seconds.
   - `run.vbs` is CRLF on disk: write its bytes.

E. **The rehearsals** (in scratch).
   1. **Season 9.** The live book cut (`--to`) at the newest read before our first fighter's entry to 30, 35, 40 and
      45, each time for the road to the next milestone. For each cut, a row:
      - the reference's size, and whether its row is thin;
      - how many days before our entry that row first held 5 accounts;
      - `crafts`: the page, the stage `stage.json` holds for that band today, and S10-12's book;
      - `pieces` and `achievements`: in both, the page only, the stage only.

      Name the three largest differences of each cut and say which side was right, by what we and the reference then
      wore and did. Do not bend the page to the stage.
   2. **A season from level 1.** S10-14's mock (`D:\Temp\s10-14\p2`) is brought into `scripts/board/rehearse/` and
      kept; if it is gone, write it again.
      - Its fleets now level: a quarter by the fastest quarter of `docs/season10/board/pace.json`, the others by its
        median, `alverus` by the median. Gear follows the level (the catalog's wearable of each slot at or under it),
        a fighter stands on a monster of its level, and the achievements follow the pace.
      - Ten mocked days, a read every two hours, the chain after each read.
      - Show the page of days 1, 3, 6 and 10: the rows 5 to 25 appear as the fleets pass them, ours is beside them,
        `next-stage.json` parses as a stage, and nothing throws.
      - Season 9's files have the same SHA-1 before and after.

F. **The reference follows.**
   - `scripts/board/README.md`: a section on the book of the day (the files, the definitions, the chain).
   - `docs/arch/data.md`: the board's section, with today's numbers of a read (S10-14's report says it is stale).
   - `docs/arch/work.md`: the line that lists the scripts with no way to name the live `logs/`.

## Rules
- **Files this task may change:** `scripts/season/{pace,walls,book}.mjs`, `scripts/board/**`,
  `docs/arch/{data,work}.md`, `docs/tasks.md`, its report and the report's page.
- **Not touched:** `src/`, `public/data/`, `package.json`, `stage.json`, the schedule, and everything under
  `docs/season10/` (the study's files stay byte for byte). The service is not started, stopped or restarted. Nothing
  is built into `dist/`. No new dependency.
- **Requests to the game:** none.
- **Restart needed:** no. **Re-registration of the scheduled task:** not needed.

## The proof (all in scratch: nothing written under `logs/` or `.ammo/`)
1. **The study unchanged.** The three scripts without `--live`, on the reads to the committed book's `newest`, give
   `docs/season10/book.*`, `board/walls.*` and `board/pace.*` byte for byte. Say how the reads were cut.
2. **Season 9's dataset unchanged.** Copy the three newest days of reads and the derived, roads and counters files
   from the live folder's `logs/board` into scratch, twice. Run the whole new chain there. Every derived, roads and
   counters file is byte for byte the same as the one copied; `book/` is new.
3. **E's two rehearsals**: the table of E 1, and the four pages of E 2.
4. **Two runs give the same bytes**: the live book twice on the same reads.
5. **The gate:** the whole `npm run check`, and `node scripts/board/verify.mjs --home <scratch>`.
6. **One commit**, staged by path in the copy: `S10-15: the book of the day`. It reaches the live folder by
   `npm run land`, in the window above. The preparation chat's open files go first, as `Rework notes`.

## Report
Write `tasks/S10-15-the-book-of-the-day.report.md`, at most 45 lines:
- what the live book is built from, and where it differs from the study;
- E 1's table, with the differences named;
- E 2 in five lines;
- the chain's seconds, and the first live read it ran after;
- what the page cannot say, and what the reset day still asks;
- the `Run:` line.

Its appendix is `tasks/S10-15-the-book-of-the-day.page.md`: the page cut at the newest read before our entry to 40.

Add its row to `docs/tasks.md` as `| S10-15 | … |`.
