# The planner: the stage's second reading (`"v": 2`)

- Code: the reading in `src/plan/planner/stage.ts` (`parseStages`, `v2Of`, `reached`); the plan's view in
  `src/plan/planner/view.ts` (pure); the records and the card in `src/state/stage.ts` (`keepPlan`, `stageTick`) and
  `src/ui/RoadmapTab.tsx` (`PlanRows`). The design: `docs/season10/plan-file.md`. A file with no `v`: `stage.md`.

## The reading
- `"v": 2` (another `v` does not parse): `stages` (may be empty) and `lines` (the hand's), each with an `until`:
  `{ "level": N }` (every fighter; with `"skill"` the fleet's highest in it; with `"hero"` its combat), `{ "done":
  "<achievement>" }` or `{ "held": { "<code>": N } }` (banked, in bags and worn). One with no `until`, or of no kind, is
  named and left out ("to 30: no until: left out"); a stage's `fighters`, `skip`, `budget` and `noCookAhead` (a
  line's) and a key that is no stage's field are named. The budgets, `priorities`' gold keys, `bank`, `worthFloor`: `budget.md`.
  `from` (a string) is kept; a line is named "line N". With no `v` those keys are named and the file read as `stage.md` tells it.
- The World holds the lines after the stages (`line`): `stage.ts reached` reads the World alone, so a road ends one on
  the service's step.
- `stageOf`: the first stage whose `until` has not come (past the last: none), the lines in force over it — a line's map
  key or number wins, a list adds, the earlier line over the later; no stage: the lines alone ("lines"). `v: 2` on it,
  one object a set in force. `stagesAhead`: it and the stages after it (the tidy).
- `skip` (a line's): its codes leave the merged `pieces`, `achievements`, `spawns` and `train`; such an achievement is no
  objective ("skipped by a line").
- Five fields prefer, not forbid:
  - `pieces`: a slot narrows only while a listed piece of it is in reach, made or bought (`gear.ts candidatesOf`); else
    it takes the pieces off the list, made or bought, as with none. While the list stands, every set is a need by the
    tools' rule, a piece on it or off it (`gear.ts ratioOf`, as v1). The other readers read the list as above.
  - `train`: a list stands while one of it can be made now (`train.ts trainPick` takes it); else the craft is the
    engine's for every reader (`stage.ts stageTrain`, `trainNamed`: the picker, the score on the stage's word, the bids).
  - `achievements`: every open one is an objective but a skipped one and a `spawns` code off the list ("at a spawn
    alone"); a listed one is no filler, takes a `use` input and is the only objective a stock's recipe walk reads
    (`consumables.ts stockMonsters`). With a list, only a listed kill's monster joins the XP pick's bonus and only a
    listed boss gets a party (`stage.ts preferred`: gear by need (d), `party.ts bossesOf`, `partyGated`).
  - `crafts`: a floor — `craftTarget` the higher of it and its own rule, no cut above it (`decide.ts levelCand`); a craft
    it does not name is the engine's, not 0. `gathering.alchemy` keeps its cap.
  - `gathering.fishing` holds no cook (`pick.ts noHunt` is v1's).
- A v2 stage with only its `until` plays the road of no stage (the tidy still keeps the later stages' pieces).
  `check-stage-v2` holds the reading.

## The plan's view
- `view.ts planView(world, prev)`, on the World alone; none with no v2 file. `prev`, the view before, keeps each row's `since`.
- `stage`: the stage in force — its name, its `place` among the stages (the lines aside) `of` them, its `from`, its `until`
  with how far (`untilText`: "every fighter at 20: First 17, Fifth 16", "the fleet's highest mining at 30: Fourth 24",
  "Third's combat at 20: 14", "lich_please done: 0 of 1", "held: Copper Ring 3 of 5"); past the last, null, and `none`: "no stage:
  the engine's own road".
- `lines`: every line, `on` while its `until` has not come, its `from` and `until` with how far, and what it lays over the stage
  in force: a key it wins with both values ("crafts.gearcrafting 40 over 30"; an earlier line in force holding it: "(line 1's
  stands)"), a list it adds to ("adds to pieces: iron_ring"), a budget key over the top's, its `skip`.
- `aside`: what a list sets aside, the engine's own there, each `since` the first World that saw it so —
  `pieces · <type>`: an item type of the merged `pieces` with no listed piece in reach for a fighter that is on
  (`gear.ts candidatesOf`'s `aside`: none made, bought or in the window; "nothing listed in reach for First, Fifth: the
  engine's own"; a rune or an artifact, a candidate from the list alone: "none off the list either"; a potion or a bag, no fight
  candidate, never); `train · <craft>`: a craft of `train` whose list does not stand (`stageTrain`: "nothing of the list to be
  made now", "the list from gearcrafting 25, Third at 21", "no holder").
- `budget` (a v2 file with one): each key in force — written (`line`: the line in force that gave it) or left out (`own`, the
  engine's number: `goldFloor`, `config.goldDay`, `pieceGold`, `worthOf`, `TIDY_BELOW`; the order "none: the reserves by
  name"); the day's sum (`World.spentDay`) against `dayCap`; the free slots against `free`; the bank's gold above the reserve;
  each channel of the order with its due gold and lines (`party.ts dueOf`) and `keeps`, the due lines before it its purchase waits
  behind (`orderKept`).
- `planChanges(a, b, now)`: a line ended (or in force again: a `held` until does not latch), a row set aside, a row narrowed
  again with the hours it stood. With no `a`, the base: each row standing set aside.

## The records
- The service keeps the view of each decision's World (`state/planner.ts`, the decision's notes: `stage.ts keepPlan`) and writes a
  `stage` record for each change (`docs/journal.md`): `{line, from, until, ended}`, `{aside, what}`, `{narrowed, hours}`. The
  run's first view is the base: what stands set aside is recorded, nothing ended.
- The stage in force (`stageTick`, at a status, once the first view is kept): `{name, from, until}` — `until` in place of a
  v1 file's `fighters`; past the last stage `name` null and `until` "no stage: the engine's own road".
- A re-read (`stage.ts stageChanges`): the top `budget` (its keys added, removed, a kept one from → to) and a line as a stage
  (`stages` added or removed by name; `line 1 · budget`, `line 1 · until`, …).
- `scripts/season/day0.mts --stage` with a v2 file prints the same at each decision, a
  `{"k":"plan", "at", "d"}` line on stdout each (`d`: the road's day, 1 the first), and keeps them in its run's `plan`.

## The day's line
- With the budget's `day` written, the status's `gold.day` and the Roadmap's line are against it: `cap` the budget's day (0: no
  ceiling), `spent` one sum with the raid's, the backpacks' and the stage's purchases inside, `all` true; `goldLine(cap, d, true)`:
  "the day's gold (the budget's day): 20,600 of 30,000 — fares 12,000, the exchange 7,400, the raid 1,200; an expansion 224,000".
  `day` left out, or no budget: as `gold.md`.

## The digest
- The fleet's part: the stage in force with its `until` (the status's today, else its last record) and its changes; "lines
  ended: line 1 at 14:05 (every fighter at 20: …; from: …)"; "set aside, the engine's own: pieces · helmet 6.2 h, ⚑ train ·
  gearcrafting 24.0 h" — the hours in the day, an aside lasting to its `narrowed` record of the same run, else that run's last
  record (the live run's: now); ⚑ once it has stood 24 h from its first record with no `narrowed` since (a restart's base records
  a standing row again); the day's gold against the budget's `day` (the status's `all` today, else
  the day's World's top budget).

## The card
- The Stage card (`docs/arch/ui.md`) with a v2 file: the stage's place among the stages, and the view as the last decision has it
  (`StageView.plan`, in the status's `stage` too) — the stage's `until` with how far and its `from`, or "no stage: the engine's
  own road"; each line in force with its `until`, what it lays and its `from`; the lines ended this UTC day (`StageView.ended`);
  each row set aside with since when; the budget's block (its keys, the day's sum, the free slots, the order's due and waits). The
  fighters' levels in place of "fighters to N". Plain rows, no control. A v1 file's card is as `stage.md` tells it.

## Checks
- `check-digest` 10: a v2 day's lines, a row standing since the day before across a restart ⚑.
- `check-stage-v2` holds the reading; `check-plan-view` the view on made-up Worlds: each kind of `until` with how far, past the
  last stage, a line that wins a key, adds to a list and skips, a slot and a craft set aside and narrowed again with their
  hours, a line's end, the budget with a line's key over the top's, the order's due gold with a purchase waiting, a re-read's
  budget and line.
