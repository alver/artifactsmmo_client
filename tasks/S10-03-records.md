# S10-03 — The records the season's review lacked, and the hours that moved nothing (journal only; restart)

**A task of the season-10 preparation (`docs/season10/README.md`). S10-01 read season 9 back from the journal and
named what the journal does not record (its report's F). Because of those gaps, its main numbers stay open:
- 351 hero-hours (11.2%) were lost to the meter at restarts, so the defects lie anywhere between 35 h and 385 h;
- no record keeps a candidate that a rule refused;
- no record keeps a purchase that a cap or a reserve held back.
S10-01 also found the one signal that would have caught the four largest leaks, 347 of its 369 h after the cap: the
hours a hero spends on work that moves nothing asked. On 12-08, Second's woodcutting at 50 would have shown up on the
first morning instead of after 110 h.
This task writes those records from now on, so that every day left of season 9 gives January's run what this run
lacked. It also puts the signal into the digest, which the planning chat reads every morning. **The records only
describe: no decision of the planner changes.** Restart needed.**

Read first: `tasks/S10-01-season-read-back.report.md` (F) with `docs/season10/own/cost.md`;
`scripts/season/hours.mts` (`NEED_RULES`, `askedOf`, "what a step moved"); `docs/journal.md`, `docs/digest.md`;
`docs/arch/service.md` (the raw log and the journal), `docs/arch/planner/core.md`, `gold.md`, `money.md`, `bank.md`,
`stage.md`, `party.md`; `src/lib/journal.ts` (the meter: `meterStart`, `meterEcho`, `meterCut`), `src/state/planner.ts`
(`start`, `begin`, `endRecord`, `resumePlanner`, the stage's re-read), `src/state/market.ts` (`dayRefused`, the
reserves, the wanted lines), `src/state/queue.ts` (`runParty`), `scripts/digest.mts`, `scripts/journal-read.mts`,
`scripts/check-digest.mts`.

## Where this starts
- The top of `origin/rework` — name it. **Do not run this beside a numbered task that changes `src/`.** If `tasks/`
  holds a numbered task file without its report, or the working tree has uncommitted changes under `src/`, stop and
  say so in one line: the planning chat's task goes first. Other sessions' files may be in the tree, so stage only
  your own paths.
- Run `npm run typecheck` first. S10-02 saw it fail in `scripts/season/hours.mts` while S10-01 was still running,
  and S10-01's report does not say whether it passes now. If it fails, fix it in its own commit, `S10-01: typecheck`,
  without changing what the script writes: two runs on the same logs give the same bytes as before.

## The work
Each record below is one line in `docs/journal.md` (its kind, its keys, when it is written). Each is written only by
the service on port 5173 or another port's `logs/port-<N>/`, as every record is.
A. **The meter across a restart** (F1). A `tick` record {`who`, `key` (the bucket's `pl:` key), `m` (the meter so
   far, in `meterCut`'s shape, read without cutting or forgetting the bucket)}, every 15 min, for each running step
   and each open interrupt. No tick is written while nothing changed since the last one. A step re-attached at boot
   keeps its `end` `partial`. A reader adds the last `tick` of the same key before that boot; `scripts/journal-read.mts`
   gives that sum as one function that the digest and `hours.mts` both use.
B. **What a decision refused** (F2). On the `step` record:
   - `beat`: the three candidates the ranking put just below the chosen one, each with {`target`, `rule`, `score`};
   - `cut`: the candidates a rule removed before the ranking, as a count by the filter's name, plus `cutTop`, the three
     of highest score (where they have one) with {`target`, `by`}.
   The filters are the role's (outside a lane, fishing, a fighter's training kill), `noXp`, the stage's narrowing,
   the brake and the blocks, and the day's gold (task 096's `refused`). A filter is counted where the code can name
   it without changing what it decides. Each name is a constant listed in `docs/journal.md`. `rank()`'s result may
   gain these fields. `src/plan/` stays pure and imports nothing of `src/state/`.
C. **A purchase held** (F3). A `held` record {`who`, `code`, `gold`, `by`, `why`}. `by` is one of `goldDay`,
   `market` (the purse), `reserve:<name>`, `expansionCap`, `worthFloor`, `floor`. It is written once per (code, by)
   per UTC day, and again when its gold moves by more than a tenth. It is written from the places that already say it
   on the page or in a raw line: `dayRefused`, the wanted lines, the reserves.
D. **A rest's cause** (F4). On a kill step's `end`, `fed` {`rest` (s), `eat` (units), `short` (the food code the step
   wanted that the bank lacked, if any)}.
E. **A party member's wait** (F5). On a party step's `end`, `party` {`waited`: {member: s}, `for`: the reason}. The
   meter itself is unchanged (`docs/parked.md`, service: the farm reads as standing); the record only says what the
   wait was.
F. **The stage's lists** (F6). A `stage` record {`field`, `added`, `removed`, `from`, `to`} at every re-read of
   `stage.json` that changes a list or a number of a stage. This covers achievements, pieces, crafts, lanes, `train`,
   `short`, `merchant`, `alone`, `lone`, `party`, `bids`, `offers`, `drop`, `sell`, `cut`, `potions`, `noCookAhead`
   and `bank`. It works the way task 109's `config` record does for `priorities`.
G. **A loop no meter sees** (F7). A `spin` record {`who`, `key`, `actions` (the two), `n`} when a queue item repeats
   the same two actions 20 times running with no unit of its own. The 11-24 withdraw-gear / deposit loop ran about 77
   cycles an hour for 33.7 h. It is written once per loop, with a raw line. Nothing stops the loop here: this task
   only describes it.
H. **The digest: the hours that moved nothing asked.**
   1. Move S10-01's classification (a step's metered hours as `level`, `objective`, `need` or `none`; `NEED_RULES`,
      `askedOf`) into `scripts/journal-read.mts`, and import it from there in both `digest.mts` and `hours.mts`.
   2. In a day's file, each hero's part gets the line "moved nothing asked: N h — the three largest rule · target".
      It is marked ⚑ **nothing asked** at 3 h or more in the UTC day (for today: so far).
   3. `days.md` gets a column of the fleet's `none` hours a day. Trouble counts `spin` records, and the market counts
      `held` records.
   4. A re-attached step's metered hours are its last tick plus its partial end.
   5. `check-digest`'s fixtures are recorded again, after reading the difference. Add a ⚑ to the list of marks in
      `docs/digest.md`.
I. **`hours.mts` reads the new records.**
   - `tick`: the "not metered before a restart" head keeps only what came before this task.
   - `beat`, `cut` and `held`: used in `cost.md`'s measures where a row can use them. A row stays "not measurable" for
     the days before this task.
   - On the logs up to this task's first record, it writes the same bytes as before.

## Rules
- **Records only: no decision changes.** The planner's choice, its items, its prices and the runner's actions stay
  the same.
- Files this task may change:
  - `src/lib/journal.ts`, `src/state/planner.ts`, `src/state/queue.ts`, `src/state/market.ts`;
  - in `src/plan/planner/`, only `decide.ts` and `stage.ts`, and only so that they can say what a filter removed or
    what a re-read changed;
  - `scripts/journal-read.mts`, `scripts/digest.mts`, `scripts/season/hours.mts`, the checks and scenarios this
    task adds or re-records;
  - `docs/journal.md`, `docs/digest.md`, and the `docs/arch/` files of the places touched.
- All the new records together add at most 300 kB a day to the journal. Project the size from the smoke test and
  from a check.
- No request to the game. The smoke test is the `verify` skill's: a spare port, throwaway storage, the zero-call
  mock. The live service is not started, stopped or restarted; nothing is written under `logs/` or `.ammo/`; nothing
  is built into `dist/`.
- `docs/state.md`, `docs/decisions.md`, `docs/parked.md`, `docs/season-plan.md`, `stage.json` and
  `docs/season10/README.md` are read, not edited.

## The proof
1. **Decisions unchanged.** Run `rank(name, world).step` (key, rule, units, `why`) for every
   `scripts/fixtures/world-*.json` and each of its characters, at the parent commit and at this one, and compare. Do
   it in a scratch worktree in `D:\Temp` with its own copy of `node_modules`, never a link. Print the count; it must
   be identical.
2. **Scenarios** on the virtual clock (`scripts/scenarios/`):
   - a 40-minute step writes two ticks; with a restart at minute 35 and the end at 40, the reader's sum equals the
     step's whole meter within one action;
   - a pair of actions repeated 20 times writes one `spin`;
   - a `stage.json` change adding one code writes one `stage` record with that code;
   - a purchase refused by the day's gold writes one `held` a day, not one a decision.
3. **check-digest.** The re-recorded fixtures have been read. A made-up day with 4 h of `fallback` at a lane of 50
   shows ⚑ nothing asked.
4. **hours.mts.** Run on the logs to 2026-12-17 14:39 UTC (`--to`), it gives the same bytes as before this task.
5. **The smoke test.** A step's record with `beat` and `cut`; a `stage` record after a scratch `stage.json` is edited.
6. **The gate.** `npm run typecheck`, `npm run check` (all), `npm run check -- check-docs`. The reference follows:
   `docs/journal.md`, `docs/digest.md`, `docs/arch/service.md`, `docs/arch/checks.md`, `docs/arch/scenarios.md`;
   `check-docs` green.
7. **Commits**, staged by path, pushed to `origin/rework`: `S10-01: typecheck` (if needed), then
   `S10-03: the records and the hours that moved nothing`.

## Report
`tasks/S10-03-records.report.md`, **at most 45 lines**:
- Summary, ending **restart needed: yes**. The restart must fall outside 20:30–22:15 UTC on a raid day (Tue, Thu,
  Sat, Sun) and outside a spawn or a Duskworm the fleet is on.
- Each record with its size a day, measured or projected.
- What the digest now shows, with one example line.
- What is still not recorded.
- Files.

Add its row to `docs/tasks.md` as `| S10-03 | … |`.
