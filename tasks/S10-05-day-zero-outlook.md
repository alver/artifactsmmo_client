# S10-05 — Day 0 in the outlook: the engine's opening against the board's (read-only)

**A task of the season-10 preparation (`docs/season10/README.md`). Season 9 was lost in its first 21 days:
- our first character reached 25 on day 21; the board's median did on day 12, its fastest quarter on day 9;
- this engine has never played levels 1–20, an empty bank or an empty exchange (`docs/season10/own/never.md`);
- the old client played those days.
The outlook already plays a World forward with the planner's own `decide()` (`road.ts road`). This task builds the
World of a season's first minute: five characters at level 1, an empty bank, no gold, no stage. It plays that World
four weeks with the code as it is, in three fleet shapes, and lays the result day by day beside the board's pace
(`docs/season10/board/pace.json`) and opening (`docs/season10/board/opening.md`).
The result is a first probe, not a verdict. The forward model is calibrated on this season's levels 22–50, and
leaves out the bank's slots, the market, the merchants and the offerings (`docs/arch/outlook.md`). Where it stalls,
what it picks and where it differs from the board is what January's work is built on. One reusable script; nothing
under `src/` changes; no restart.**

Read first:
- `docs/season10/README.md`;
- `docs/arch/outlook.md` whole, `scripts/outlook.mts`, `src/plan/planner/road.ts` (`road`, `RoadLine`, `LEVEL_KEYS`),
  `src/plan/planner/forward.ts` (what it plays, and what it leaves out);
- `docs/arch/planner/order.md` and `core.md` (the roles, `DEFAULTS`), `docs/arch/planner/stage.md` (a World with no
  stage);
- `docs/arch/fight.md` and `docs/arch/data.md` (does the atlas, `public/data/atlas.json`, cover levels 1–20?);
- `docs/audit/domain-rules.md` and `docs/api/openapi.json` (what a new character and a new account start with);
- `docs/season10/own/never.md`;
- `docs/season10/board/opening.md` § C.3 and `scripts/season/pace.mjs`'s header (the shape of `pace.json`, and how to
  ask it for "day N, track T").

## Where this starts
- The top of `origin/rework`: name it. Other sessions may work in the same tree, so stage only your own paths.
- The World to start from is the newest `logs/world/<day>.json`, read only: its catalog-side parts (achievements,
  events, maps, the account's name) are kept, and everything that belongs to play is reset (below).

## The work
A. **`scripts/season/day0.mts`**, with its usage in its header:
   `node --import tsx scripts/season/day0.mts [--world <file>] [--days N] [--shape <name>] [--out <dir>] [--json]`.
   It imports `src/` as `scripts/outlook.mts` does: no request, no storage, nothing written under `logs/`.
   1. **The day-0 World.** From the snapshot, keep the catalog-side parts. Reset the rest:
      - every character at combat 1 and every skill at 1 with 0 XP, its HP the level's, at (0,0) in the overworld;
      - each character's gear, inventory and inventory size, and gold, as the game gives a new character;
      - the bank empty with the game's starting slots and gold;
      - every achievement at 0, none completed;
      - no task held, no tasks coins, no events, no stocks, no runes, no bags;
      - `config` the code's `DEFAULTS` with the shape's roles (below);
      - no stage: `stages` empty, `priorities` none;
      - no `current` (nothing in flight).

      Take the starting kit, the gold, the inventory size and the bank's slots from `domain-rules.md` or the API's
      schemas and docs. Where they say nothing, use the plainest guess (nothing worn, 0 gold, 50 slots) and write it in
      the report's assumptions with its source or "assumed". The World's `now` is a season's first minute: the
      snapshot's season start from `scripts/board/season.mjs` (day 1 = 10-31). Only the calendar of the events and the
      raids hangs on it, and the road leaves out both where the model does.
   2. **Three shapes**, each played by `road(world, {}, now + days, emit)`:
      - `defaults`: the code's own roles in `DEFAULTS`;
      - `today`: the roles of the snapshot's config (two fighters, two workers, the kitchen);
      - `even`: all five as fighters.

      If the config cannot say a shape, it is skipped and the report says why. The script never changes a rule to
      make a shape fit.
   3. **Runs.** First, 3 days of `defaults`, to measure the speed. Then each shape for 28 days, or for as many days as
      fit in 90 minutes a run (said as such). Run the shapes in parallel, each at below-normal priority
      (`os.setPriority`): the live service runs on the same PC.
   4. **A run that throws or stops is a finding, not a defect to fix.** A `decide` with no step for a character, a
      fight with no estimate below the atlas's lowest level, a road that ends early: the script catches it, writes the
      World it stopped on into `--out`, and goes on with the other shapes. If one shape dies at once, it may be run
      again once with the smallest change that gets it past (a level-1 weapon in the bank, say), named as a variant
      with its change.

B. **The comparison**: `docs/season10/own/day0.md` and `day0.json` (the day lines of every run, and its `made` and
   `picks`).
   1. **The pace.** For each shape and each day: the 1st, 3rd and 5th character's combat, and the best character's
      level in each skill. Beside each, the board's best, fastest quarter and median from `pace.json`, for the same
      tracks and the same day. Then the day each shape's 1st, 3rd and 5th passes 10, 20, 25, 30 and 40 (and 50 if
      reached), beside the board's days. The points by day beside the board's (the road's completions, where the
      model completes any).
   2. **The opening's content.**
      - The monster each fighter fought in each band of five levels, from `picks` and the steps' targets, beside the
        board's (§ C.3: chickens 1–10; green and yellow slimes, sheep 11–15; mushmush, cows, red slimes 16–20; …).
      - The weapon and armour worn by level, and each `gear:` piece and tool made, with its day and maker (`made`).
      - The gathering skills' road to 30 beside the board's (copper → iron → coal → gold; ash → spruce → birch → dead;
        gudgeon → shrimp → trout → bass).
      - What each craft trained on up to 30.
      - Whether feather_me_impressed (1,000 chickens), in_every_color, novice and adept come, and on which day,
        beside the board's medians (days 4.2, 4.9, 4.0, 12).
   3. **Where it stalls.** Every span of 6 h or more in which a character's levels do not move, and every step of
      12 h or more. For each: when, who, the step's rule, its `why` (`Step.reason`), and the class of the cause:
      - **engine**: a rule or a price that judges the opening badly;
      - **model**: something the forward model leaves out or prices off its calibration;
      - **game**: a real gate, such as a level or a resource.
      The first ten, ordered by the hours they hold.
   4. **What the model cannot say about the opening**: each omission of `docs/arch/outlook.md` (no bank slots, no
      market, no merchants, no offerings, the events' calendar, tasks if the road holds none, …) with what it hides at
      day 0. One line each, sized where the play of season 9 or the board can size it. For example: the bank's 50 slots
      against the opening's stacks; the gold the board's fleets took from tasks and sales in week 1, from
      `opening.md`'s rates.

## Rules
- **Read-only for the engine.** Nothing under `src/`, `scripts/check-*`, `scripts/scenarios/`, `scripts/board/` or
  `docs/arch/` changes. Allowed: new files `scripts/season/day0.mts`, `docs/season10/own/day0.md` and `day0.json`
  (together under 2 MB; a World a run stopped on goes to `--out`, outside the repo), and the row in `docs/tasks.md`.
  No new dependency, no `package.json` or `CLAUDE.md` change.
- **No request to the game; `.env` and `.ammo/` are not opened; nothing is written under `logs/`.** The live service
  is not started, stopped or restarted.
- Scratch goes to `D:\Temp`. A scratch worktree, if one is needed, has its own copy of `node_modules`, never a link.
- `docs/state.md`, `docs/decisions.md`, `docs/parked.md`, `docs/season-plan.md`, `stage.json`, `docs/season10/README.md`
  and `docs/season10/board/` are read, not edited.
- Every number says where it comes from: the road, `pace.json`, `opening.md` or an assumption. A cause is classed
  `engine`, `model` or `game`, and where it cannot be told, it says "not told" and what would tell it.
- No fix. A finding that asks for a change to the engine is written as one line in the report's proposals, with the
  rule or the file it concerns.

## The proof
1. The day-0 World: the script prints its characters' levels, gear, inventory and gold, the bank's slots and gold, the
   completed achievements (none), the roles of each shape, and the assumptions with their sources.
2. Determinism: `defaults` played 3 days twice gives the same day lines.
3. Two cells of B.1 recomputed by hand from `pace.json` and the run's day lines, shown in the report.
4. The gate: `npm run typecheck`, `npm run check -- check-docs`; nothing else changed.
5. One commit, staged by path, pushed to `origin/rework`: `S10-05: day 0 in the outlook`.

## Report
`tasks/S10-05-day-zero-outlook.report.md`, **at most 50 lines**:
- Summary: by shape, the days of the 1st, 3rd and 5th character to 10, 25 and 30 against the board's fastest quarter
  and median; where each run first stalls and why; **restart needed: no**.
- The assumptions of the day-0 World.
- B.2 in fifteen lines.
- B.3's first ten.
- B.4.
- Proposals for January, two lists, each line naming its rule or file:
  - for the engine;
  - for the opening book (`stage.json`-like lines).
- Files.

Add its row to `docs/tasks.md` as `| S10-05 | … |`.
