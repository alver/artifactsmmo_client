# 086 — A floor on a purchase's worth: half an hour a 1,000 gold

**Small: one rule in the market and its line in the why. Not dated.**

Read first: `tasks/084-gold-order-cap-hands.report.md` (A: `worth`, rule 4; the week's table; decision 2),
`docs/arch/planner/money.md` (the market's rules 1–4, the purse, the reserves), `logs/journal/` 11-28 → 12-04
(the `spend` records and their steps' whys).

## Why
- **084's week** (11-28 → 12-04): the exchange's lines with hours took 55,528 gold for 171.5 hours. By item, the
  lines under half an hour a 1,000 gold took 35,800 of that gold for 5.2 of the hours: the Jasper Crystal
  (25,000 for 3.9 h, 0.16), the Skeleton Armor (5,061 for 0.0 h), the Cyclops Eye (4,200 for 1.2 h, 0.29). The
  best took little: Lizard Skin 7,525 for 107.6 h (14.3), Lizard Eye 525 for 27.2 h (51.8).
- 084 A serves the purse in the order of worth, so a poor line no longer goes before a good one that stands
  beside it. A poor line that stands alone is still bought, and the gold is gone when a good one appears an hour
  later: 12-04, the jasper at 06:53 and 07:36, the Lizard Skins wanted after.
- **Alex, 12-04**: yes, a floor on worth. And before, on a ban of coin materials: there is sense in it, but it has
  to leave room for exceptions.

## Where this starts
The top of `origin/rework`: 084's commit (`75e63ac`, the running service's, up 14:56 UTC 12-04) or later — name
it. The working tree holds the planning chat's files (`docs/state.md`, `docs/decisions.md`, this file) and two
things to settle first:
- **085's files** — the second session's (`tasks/085-roads.report.md`, "Files", "To commit"): it made no commit.
  They go in as their own commit, `085: the roads`, before this task's.
- **`tasks/085-worth-floor.md`** — a stub left where this task was first numbered 085 by mistake; untracked.
  Delete it.

## The rule
- A line that has a chain of ours (rules 1–3 admit it because gold is cheaper than our own hours) is bought only
  where it saves at least **0.5 hours a 1,000 gold** — 084's `worth`. Under that it is wanted, not bought, and its
  why says so: "saves 0.16 h a 1,000 gold, under the floor on worth (0.5)".
- The number is a stage field beside the other gold switches (`worthFloor`, hours a 1,000 gold; left out: 0.5;
  0 switches the rule off). `stage.json` is the planning chat's: the report gives the line, the chat adds it only
  if the number is to differ.
- **What the floor does not judge** (as today): a line with no chain of ours (a piece bought because nobody of
  ours can make it, a stage's `buy`, the runes, the merchants' order); a stock (the salmon, the sunflower); the
  raid's kit and a spawn's stock inside their dated hours (`RAID_SOON_H`); a leaf that is the last one a waiting
  listed piece's bill lacks — there the hours saved are the piece's, and the why says which piece.
- The week again, in the report: 084's table replayed with the floor — each line bought or kept, the gold kept,
  the hours given up; and what those lines were for (the Skeleton Armor's 0.0 h: say what its why counted).

## Rules
- No request to the game. The live World from a copy of `.ammo/storage.db` and its `-wal` made in `D:\Temp`
  (never opened in place; `ammo:v1:token` never printed, logged or copied further); the copy is deleted when the
  task ends.
- The floor of 5,000, the reserves, the day's purse and a purchase's cap stay as 084 left them.

## The proof
1. `check-purse`, red before the change (show it): Jasper Crystal ×3 at 5,000 saving 2.3 h — wanted, the why
   names the floor on worth; Lizard Skin ×25 at 175 saving 26.2 h — bought; Cyclops Eye at 0.29 — wanted; a
   piece with no chain of ours — bought as before; the raid's kit inside 36 hours — bought as before; the last
   leaf of a waiting listed piece — bought, the why names the piece; `worthFloor` 0 — everything as on 084.
2. The live market lines from a zero-call scratch service on the live World (the copy named): wanted, bought,
   refused and why.
3. The gate: `npm run typecheck`, `npm run check` whole; the reference follows: `docs/arch/planner/money.md`,
   `docs/arch/planner/stage.md`, `docs/arch/checks.md`; `check-docs` green.
4. Commits, staged by path, pushed to `origin/rework`: `Rework notes` (the planning chat's files where they
   differ from `HEAD`), `085: the roads` (the files its report lists), then `086: a floor on a purchase's worth`
   (this task with it).

## Report
`tasks/086-worth-floor.report.md`, **at most 30 lines**: Summary (the rule as built; the week replayed; the
live market lines; the checks red and green; the gate's line; **restart needed: yes**) · Decisions for Alex ·
How Alex verifies (after the restart: a wanted line whose why names the floor on worth) · Files.
