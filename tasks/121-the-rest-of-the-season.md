# 121 — The rest of the season: the open achievements, the phases, the steps (read-only)

**Read-only: no change under `src/`, no request to the game, `stage.json` and the chat's files not edited. It may run
beside task 120 (an engine task); its commits are its own files only.**

Read first: `docs/state.md`, `docs/season-plan.md`, `docs/decisions.md`, `docs/parked.md`, `stage.json`;
`tasks/106-points.report.md`, `tasks/111-locked-as-the-board-fights.report.md`, `tasks/114-god-of-the-sun.report.md`,
`tasks/116-what-hangs-what-gold-buys.report.md` with `docs/strategy/116/` (`points.md`, `still.md`, `fifty.md`,
`road.md`), `tasks/S10-04-season9-final-read.report.md` with `docs/season10/s9/README.md`; `docs/season10/board/points.md`
and `pace.md`; `logs/status.json` (the account's achievements as the service reads them), `logs/digest/days.md`.

## Why
- **125 of 210 since 12-19** (its_malefic the last). The outlook of 12-21 sees 135 by 01-11: tasks_coins_fan and
  pearl_fisher ~12-28, a_favored_champion ~01-01. The season ends ~2027-02-24: about 65 days.
- **Stage 5 is nearly done**: First, Second, Fifth combat 50; every skill at its holder's 50 but weaponcrafting (Second
  48, 50 in ~5 days); Fourth combat 46, Third 43 (`lone` 8 h a day). From 12-14 to 12-19 the fleet took +39 (86 → 125),
  the third pace on the board; then the points on the road ran out.
- **The board, 12-21** (`logs/board/derived/summary.json`): uaprsf and Wudagem 210, Fox___ 192, br_lemes 174, aropan
  and Turbofish 148, hunter2 146, Alrick00 139, TheCarriedOne 131, _zero_ 127; ours 11th (alverus by the numbers —
  check it).
- **Alex (12-21):** stage 5 is practically done; look at every open achievement and plan how the fleet goes on — what is
  taken, how, in which phases and steps. master_alchemist's stage line (116 F, due since master_fisherman closed) is
  decided inside this plan, not apart.

## What to deliver
- **A. The open list** (`docs/strategy/121/open.md`): every open achievement — points; what it asks; our progress;
  what stands in its way (a level, a piece, a way in or a key, an event's calendar, a raid, the engine lacking a path,
  gold or gems above Alex's limits); its price in hero-hours and gold by the cheaper way, and who does it; how the
  accounts at 170+ took it (when in their season, at what levels and with what — from the dated achievements and the
  board's reads). Each in one group: (1) comes on the current road; (2) needs a stage line only; (3) needs an engine
  piece; (4) needs a decision of Alex's; (5) not worth it or out of reach — with the reason.
- **B. The phases** (`road.md`), from now to 02-24: stage 6, 7, … — each with its goal, the achievements it takes, its
  `stage.json` lines as data in the stage's own fields, the engine tasks it needs (one line each: what, size
  small/medium/large, the points it unlocks), its hours, and its points by date. Where `npm run outlook` can play a
  phase's lines on a copy, its points are the forecast; else the estimate, said as one. The forecast at 01-01, 01-15,
  02-01, 02-24 against the board's pace, with what makes it uncertain.
- **C. The engine's list in order** (points a day of work): 116's list (the potion `use` path, the key as a way in, R3)
  merged with what B asks and with the older defects in `docs/state.md` that cost points.
- **D. Decisions for Alex**, only his: gold above the day's limits, gems, the raids (the gate's two, the Sun's), risk —
  each with its price and its points.

## Rules
- No request to the game. A World, if needed, from a copy of `.ammo/storage.db` and its `-wal` made in
  `D:\Temp\ammo-121` (never opened in place; `ammo:v1:token` never printed, logged or copied further); deleted at the
  end. Heavy runs on copies only; nothing written under `logs/` or `.ammo/`.
- Keep it plain: lists and tables the planning chat acts on. No new engine design — what the engine lacks is named in
  a line, sized, and left to the numbered tasks. A number not measured or played is marked an estimate.
- Commits, staged by path, pushed to `origin/rework` after a rebase on it: `docs/strategy/121/`, the report, its row
  in `docs/tasks.md`.

## Report
`tasks/121-the-rest-of-the-season.report.md`, **at most 40 lines**: Summary (the open points by group; the phases a
line each; the forecast by date; restart needed: no) · Decisions for Alex · What the chat writes next (the stage
lines and the engine tasks, in order) · Files. Its row in `docs/tasks.md`.
