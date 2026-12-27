# 134 — A party is free at the raid's pull: report

## Summary
- **Start** `aaabd58` (`Rework notes` on `452da72`, 133's report on its top `b99e17a`). No request to the game; no storage copy: the
  live fleet is the fixture of 12-26 12:20 UTC (`scripts/fixtures/copy-2026-12-26-1220.json`), the day's journal and raw log read from
  the live folder, nothing written there. **Restart needed: yes — Ctrl+C, then Enter in the console; not inside 20:30–22:30 UTC.
  Live before 19:00 UTC, it serves the Fairy of 12-27.**
- **A, whole.** A member of a party of the split in force cannot start a long call that ends after the pull. The date is the
  opening less `PULL_SEC`. A step with a long call is cut to end by it, or not taken. A raid step that ends because its window
  closed is no block and no strike; at boot last night's (Fifth's strike 2) are dropped.
- **B.** The kit's worth is a window's: the windows played × 1.5, no floor of 12. On the 12-26 fleet the Fairy's kit goes from
  12 fights to 6 and the Sun's from 12 to 9. Kit work still short: **39 → 3 hours** (the Fairy) and **41 → 24 hours** (the Sun).
- **C.** The split in force holds: it changes only for more fights a window, or when it no longer passes. A kept plan is
  dropped only for a piece that left the fleet. On 12-26 the Fairy's split settled **13 times before its window; by C, once**.
- **D.** A failed raid read is read again within a minute, and one poll's reads are 2 s apart. The Sun **was** unknown to the
  planner from 15:30:43 to 16:30:45.
- Nothing of B, C or D was left; what A leaves is under "What was left".

## A — free at the pull
**What changed.**
- `party.ts pullAt(world, name)` gives the date. It applies to a member of a listed, read raid's split in force: the kept split
  (`World.raidSplits`), else the one party (`raidMembers`). The date is the raid's `next` less `PULL_SEC`, while the opening is
  ahead. No solve.
- `decide.ts rank` is now a wrapper; `pulled` does the work:
  - A step with a long call is cut to end by the date with `cutBy`. A long call is `cost.ts callSec`'s, less its walks, over
    `SHORT_CALL_SEC` 60 s (a craft's, a recycle's or a training's batch; a one-piece craft is not), plus a training of no code
    and an items task.
  - `cutBy` keeps the reset and the walks whole (`stepSec`). It scales the units, a cut's or tidy's codes, a training's runs,
    the sources and the take.
  - Where not a unit fits, or the step has no count to cut (a level's training, an items task) and would outlast the date,
    it is not taken. The decision is made again with that target blocked until the date, three times at most, then the
    fallback's gather. A bank that leaves nothing else (`BankWait`) keeps the step as decided, so no hero waits at the pull.
  - The why says it: "cut to end by the raid's pull at 20:50Z", or "not taken before the raid's pull at 20:50Z: …".
  - A step of short calls is untouched: the pull drops it.
- The window's end:
  - `state/planner.ts next`: a raid step that ended empty with "the raid's window is over (…)" (`queue.ts WINDOW_OVER`) is
    not blocked and gets no strike ("— not blocked: the raid's window closed").
  - `dropPartyBlocks` at boot drops such blocks. A raid's strikes with no block of it standing are set to 0 and saved alone:
    the 12-26 blocks ran out at 03:08 UTC and are pruned. Fifth's `raid:enchanted_fairy` stood at strike 2: tonight's first
    real block would have been the third, the Fairy blocked for every hero till 00:00 UTC.
  - Since the end now blocks nothing, a 567 reads the raid **before** it ends the step. If that read is refused too, the
    service sets the raid's pool to 0 until the next read: not open, so no decision takes a closed raid again on a stale
    "active", and still read every 5 minutes.
- **The 12-26 window under A.** At 20:49:21 Third took the 200 Cooked Salmon 39 s before its date (20:50:00). The step no
  longer fits (its reset and walk alone are ~80 s), so Third takes other work, and a call that short is free within ~30 s of
  the pull at 20:50:52. Ten minutes before the date, the same step is cut to 104 units ending by it (case 7). On the fixture,
  Third's bagful of scorpion meat is cut to 94 units, ending 3 s before the pull (case 6).

**The longest cooldown, today and now.** Craft calls of 12-25/26 in the raw log (call to the next call):

| | seconds a run |
|---|---|
| cooking, planks (cooked porkchop, chicken, salmon, wolf meat, cheese, maple) | 4.49–4.55 |
| potions (Greater Health, Fire Res, the splashes) | 2.0–2.5 |

- One call today is at most a bagful, bounded by the bag alone (`queue.ts` craft: ⌊bag ÷ a run's materials or products⌋).
  Third's bag is 223: 223 Cooked Porkchop is about 1,004 s; the 200 Cooked Salmon of 12-26 took 946 s (20:49:47 → 21:05:33).
- Now a party member's long call ends by the date, priced at `CRAFT_SEC` 5 s a run against the 4.5 measured.
- What a member can still be in at the pull is a short call: a fight (2 s a turn, 200 s at the 100-turn cap), a gather
  (~20 s), a walk, or a rest. The reset would rest anyway (Third's 43 s on 12-26).

**`PULL_SEC` 10 minutes on the five-minute tick, two parties: it holds; not moved.**
- The pull's lead is `PULL_SEC` + `STEP_BANK_SEC` 42 + the slowest way (by the potion ~60 s): ~702 s.
- On the tick it fires at most 300 s late: ≥ 402 s before the opening. On 12-26 it fired at 20:50:47, 553 s before.
- Each member is free by the date (long calls) or within ~30 s (short ones).
- Third's 3 min 25 s from free to the tile (21:04:47 → 21:08:12: the walk to the bank, an unequip refused for HP, a 43 s
  rest, the bank, the potion and the walk) still lands ~170 s before the opening at the worst.
- Both parties are pulled in the same tick.

## B — the kit's worth is a window's
`raidStock`: the most fights a party of the last three windows × 1.5, at most 33, no floor (one fight at least). None on
record is as before (the last instance, 12–33). On the 12-26 12:20 fleet, at each raid's pull, the split settled, with the
windows on record as they stood (the Fairy 4 the most of three, the Sun 6):

| | the Fairy before | after | the Sun before | after |
|---|---|---|---|---|
| a window | 12 fights | 6 | 12 fights | 9 |
| Enhanced Health Splash | 250 (110 held) | 125 | 212 (110 held) | 159 |
| Health Splash | 690 (611 held) | 345 | 464 | 348 |
| Greater Health | 12 | 7 | 163 (17 held) | 123 |
| Health Boost | 48 (44 held) | 24 | — | — |
| Air Res / Fire Res | 24 (13 held) | 12 | 24 | 18 |
| algae short | 40 | 0 | 73 | 53 |
| what is short, at its chain (the kit's kills and brews) | 39.2 h | 3.4 h | 41.3 h | 24.2 h |

On the live split of 12-26 21:17 ("Greater Health Potion ×321 — 383 held of 704, a window of 12 fights: 4 the most"), the
Fairy's Greater Health becomes 352, so none is short.

## C — the split holds still
- **The split.** `raidSplitSearch` keeps the split in force (`World.raidSplits`, the running parties aside) while it passes
  and no split plays more fights a window: a tie of fights never moves it. The kit's split is kept likewise while it fields as
  many parties, and the kit's asks follow the split in force.
- **The kept plan.** A piece of `raidParty`'s kept plan that the fleet still holds (another hero wears it, or the party before
  took it) does not drop the plan. The fleet is counted as it stands, not on the bank a later party plays on, and by copies:
  fewer copies than the plan wears is gone. While away, the plan is not a candidate, and `raidKeep` does not replace it.
- **12-26 by the raw log.**
  - The Fairy's split settled 13 times before its window (15:37, 15:51, 15:56, 16:06, 16:36, 17:36, 17:47, 18:21, 19:06,
    19:11, 19:36, 19:46, 19:51), every time two parties of the same five. With a window of 4 fights a party, all are ties:
    **once (15:37) by C**, unless the split in force stopped passing, which the lines do not record. After the window, 5 more
    (21:11–21:46): **once** (the record of 21:11).
  - The Sun's plays went 1 ↔ 2 parties: more fights, or no longer passes, so allowed by C.
  - The Sun's kit took four compositions (17:03, 17:25, 17:48, 22:03): **once** by C.
- **The 75 "is dropped" lines of 12-26** (13 "Healing Aura Rune gone", 9 Moonlight Staff, 9 Heart Amulet, 6 Jester Hat, …)
  were pieces the fleet held: by C none drops a plan.
- **On the fixture, the kit laid in:** each other split of the same members, put in force, is kept on the tie; with a member
  switched off it is left (case 9). Without the kit laid in, the 12:20 fleet has no tie: the best plays 8 fights, the next 7.

## D — the boot's read
- **Was the Sun unknown? Yes**, for an hour. The boot of 15:30 read the Fairy at 15:30:43.281 and the Sun 200 ms later: 429.
  The raids' read is not stored, so `World.raids` held the Fairy alone until the hour's poll read the Sun at 16:30:45.
  Meanwhile:
  - no split was searched for the Sun, and neither its keys nor its kit were asked;
  - the status listed the Fairy alone;
  - Third spent a Sonnengott Key on 9 Lava Fish (15:54–15:57).
- **What the last read kept is kept for.** A read that fails later in a process's life (the window's five-minute reads):
  the previous read stays in force. At a boot there is nothing to keep, and the line now says "not read yet".
- **Now:** a failed read is read again within a minute, until it has failed 3 times in a row, then as before. One poll's
  reads are 2 s apart. The boot of 15:30 would have read the Sun at ~15:30:45, or again at ~15:31:45.

## What was left
- **A is decided on the step's estimate, not checked as each call starts.** A step that runs well behind its estimate can
  end its last batch after the date: `CRAFT_SEC` prices a run 10% over the measured. A step taken before its member joined
  the split in force is not cut either.
- **Interrupts are not dated:** offerings, an event's trip, a claim.
- **The scenario's worker does not decide.** `raid-pull-free` cuts Eve's step with `cutBy` and writes her queue as the planner
  would. The decision itself is proven in `check-raid-parties` 6 and 7.
- **D's case is a scenario** (`raid-read-retry`), not a `check-raid-parties` case: it needs the service's timers. The 2 s gap
  spaces the raids' reads only; the boot's other public reads share the bucket, and the retry within a minute is what carries a
  429.
- **Decision cost, not measured on a live copy.** Near the pull, a member whose step has a long call decides up to three more
  times, each on a new World whose memos are cold. A first decision on a fixture World runs 6.9 s median, 24 s at most
  (`s9-decisions`), so at most ~100 s, under `HANG_MS` 180 s. Only steps over `SHORT_CALL_SEC` near the date pay it.

## Proof
1. **`raid-pull-free`** (the fake, A).
   - Three parties at the Fairy. Eve, the second party's worker, starts 200 Cooked Salmon ten minutes before the pull, cut by
     `cutBy` to 108 runs: its call ends by the pull.
   - Ann + Ben and Dee + Eve fight from the tile at the opening.
   - Gus waits for Hal (500 uncut runs) until the window closes: their steps end empty with "the raid's window is over
     (finished_success)", no block and no strike ("— not blocked: the raid's window closed").
   - Red on the start: `cutBy` absent, and the blocks.
2. **`check-raid-parties`**, cases 6–10, red on the start:
   - **A (6):** each member of the Fairy's split, 10 minutes and 39 s before the pull. A long call ends by the pull; Third's
     bagful is cut.
   - **A (7):** `cutBy` on its own.
   - **B (8):** the worth by the record: the Fairy 3 → 5, the Sun 6 → 9; none on record as before.
   - **C (9):** the split in force kept on a tie; one with a member off is left.
   - **C (10):** a kept plan's piece moved to another hero keeps the plan; a piece gone from the fleet drops it.
   - D is the scenario **`raid-read-retry`**: the boot's 429, the read 60 s later, then the poll's pace.
     **`raid-over-strikes`**: last night's strikes are 0 at boot, the block run out or pruned; another target's stand.
3. **The area's checks.**
   - Green: `check-farm`, `check-empress-farm`, `check-raid-kit`, `check-party-kit`, `check-raid`, `check-raid-hold`,
     `check-raid-way`, `raid-parties`, `raid-window`, `raid-key`, `raid-reason`, `raid-potion`.
   - `check-sun-keys` and `check-alone` moved with B. Case 6: the Sun's kit on a record of 6 fights is 9 fights (Enhanced Health Splash 106 →
     80, Fire Res 12 → 9). Case 8: the Fairy on record 4 × 1.5 = 6, not the floor's 12. Both re-pinned. `check-alone` 5: its kit short of Air Res (10 of 12) is a record of 8 fights now.
   - **`s9-decisions --compare`** against the start: 211 of 215 rows identical. The 4 that differ are B's:
     - `world-2026-12-12-2120`: the Fairy's kit is 9 fights, not 12, so Air Res is not short. Second takes its free hours'
       combat for Maple Sap, Third fishes for an Air Res brew.
     - `world-2026-12-14-2110` (First, Fifth): the raid keeps fewer Health Boost from the pools, so the Grimlet's belt asks 16,
       not 19.
   - **The gate:** run 1 red only on `check-alone` 5 (B; re-pinned). Run 2 green on `966af2f`: 286 of 286, 576 s.

## The reviews
Two rounds, each a fresh agent given the task file and the diff (`D:/Temp/134-review.md`, `D:/Temp/134-review-2.md`).
- **Review 1: 20 findings, 12 repaired, 8 answered.**
  - Repaired:
    - a training of no code and an items task are now long;
    - case 6 must see a cut, and case 9's tie is strict (it could not fail);
    - a code is gone by copies, on the fleet as it stands;
    - last night's strikes;
    - `sync.md`'s count of tries;
    - the dated figures moved out of `raid.md`;
    - the "not taken" block holds past the date;
    - the homed World in `pulled`;
    - a 567 reads the raid before the end.
  - Answered:
    - the cut is on the estimate (left, above);
    - the scenario's worker does not decide (above);
    - D is a scenario;
    - the gap spaces the raids' reads only;
    - `cutBy` beside `cutTo`: that one scales the reset with the rest and leaves codes, runs and sources, and its callers'
      steps would move;
    - `raidKeep` stores nothing new while a piece is away: that is "not dropped";
    - a `BankWait` is bounded (repaired in round 2);
    - the decision cost.
- **Review 2: 17 findings, 9 repaired, 8 answered.**
  - Repaired:
    - the strikes' save had gone into `dropCraftStalls`; a raid's strikes are now cleared with no block standing (pruned);
    - case 6 reads "long" as `pulled` does;
    - a refused read after a 567 no longer writes a stale "finished": the fresh view's pool is 0, still hot;
    - a call is long over 60 s only, not every craft;
    - `failed` forgets an unlisted code;
    - `scenarios.md` and `checks-party.md` name the new proofs;
    - a `BankWait` keeps the step as decided;
    - a throw in the read no longer reaches the runner.
  - Answered:
    - the runner's call-time check (left);
    - proof 1's decision;
    - D as a scenario;
    - the 429 is carried by the retry, not the gap;
    - the report's list;
    - the fake's 429;
    - the boot drop goes past the letter, but is needed tonight;
    - the decision cost.

## Files
- `src/plan/planner/{party,decide,config}.ts`, `src/state/{planner,queue,raids}.ts`
- `scripts/check-raid-parties.mts`, `scripts/check-sun-keys.mts`, `scripts/check-alone.mts`, `scripts/harness/fake.mts` (an injected read fault reaches
  `/raids`, as a 429)
- `scripts/scenarios/{raid-pull-free,raid-read-retry,raid-over-strikes}.mts`
- `docs/arch/planner/{raid,core}.md`, `docs/arch/{sync,scenarios,checks-party}.md`, `docs/tasks.md`

Run: 23:54–01:36 (local, 12-26/27) · claude-opus-5-5 · gate 2 runs, 573 / 576 s · review: 37 findings, 21 repaired / 16 answered
