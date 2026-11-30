# 056 — CLAUDE.md is the rules and the map: report

## Summary
- **`CLAUDE.md`**: 203,329 characters, 619 lines, 21 sections → **8,767 characters, 112 lines**: what this is, commands,
  working rules, rules of the code (checked against it), the map (22 rows), where knowledge goes. No `@` import.
- **Rule files** (`.claude/rules/`, each with `paths:`): `sync.md` 1,462 · `service-ui.md` 1,458 · `runner.md` 2,089 ·
  `fight.md` 1,596 · `planner.md` 1,765 · `checks.md` 1,139 characters (13–23 lines).
- **`docs/arch/`** (characters): `README.md` 2,279 · `service.md` 6,975 · `sync.md` 10,352 · `runner.md` 22,093 ·
  `gear.md` 15,222 · `fight.md` 13,752 · `ui.md` 10,123 · `outlook.md` 7,336 · `data.md` 9,977 · `checks.md` 29,890 ·
  `scenarios.md` 24,710 (split from `checks.md`: every check and all 114 scenarios, read from the code) · `planner/`:
  `core.md` 16,748 (the switches table) · `order.md` 13,773 (the two orders from `decide.ts`) · `needs.md` 15,676 ·
  `prices.md` 5,087 · `food.md` 17,763 · `bank.md` 9,470 · `money.md` 17,901 · `events.md` 7,844 · `tasks.md` 3,184 ·
  `training.md` 5,282 · `stage.md` 7,130 · `party.md` 14,040. Every line ≤ 120 characters; nothing merged.
- **The ledger** (`tasks/056-claude-md.ledger.md`): 120 rows, 202,570 characters of text; by first destination a file
  115 (194,189), history 4 (7,691: the old Roadmap, the road of 027b, what the lich asks, the replay's lines), stale 0,
  told in another row 1 (690). Of the rows carried, 56 (152,615) left part as history, 29 (94,500) carry a stale clause.
- **`check-docs`** (`scripts/check-docs.mts`, offline, 0.9 s): red on `2ad2795` — `CLAUDE.md` 203,329 / 12,000 and 619 /
  150, 11 names of deleted files, no map (13 FAILs); green at the end — 1,259 file names and 581 symbols in 30 files.
- **D's stale points** (29 rows of the ledger): e.g. the item list (`prepare` gone, `ge-buy` missing), the offerings' UI
  and hooks gone, `KILL_LOG` 1, a potion priced at its chain held or not, an event member's food half a bag, the fake
  answers tasks, recycling and group fights. The rules were corrected the same way: `eventorders.ts` also writes a
  queue (its event trips), the bank is read after a 462 and an expansion, a refused gate blocks a fight too, rule
  `wall` fights at 0 XP, a `known` scenario exits 3.
- **Pointers**: the `verify` skill and `README.md` point at the new places. Left: `docs/journal.md:277` (not to be
  edited; "The stage" is `docs/arch/planner/stage.md`), `docs/audit/*.md` (they audit the old file), the old brief
  `docs/tasks/roadmap-tab.md`; under `src/` none; under `tasks/` 259 lines in 131 files.
- **Committed** to `origin/rework`: `056: CLAUDE.md is the rules and the map` (A, B, C moved word for word — every word
  of the old file accounted for), `056: the reference states the present` (D, E). No `Rework notes`: `stage.json` and
  `docs/season-plan.md` equal `HEAD`. An untracked `docs/ideas/` appeared meanwhile: not mine, left.
- **Gate**: typecheck clean; `npm run check` **159 checks: 159 ok, 0 known, 0 failed — 387.9 s**; no build.
- **Restart needed: no** — no file under `src/` changed.

## Decisions for Alex
- A failed `/my/bank/items` read in `reconcile()` sets `bankItems` to `[]` (`sync.ts:129`, `:144`): the planner and the
  runners see an empty bank until the next bank echo; the other boot reads keep their value.
- `runOffering` rethrows a 598 at the altar as a plain error (`queue.ts:1508`): the offering pauses where any other
  item looks for its tile again (the planner removes the paused interrupt and issues it an hour later).
- `ORDER.fighter` lists `party` before `market`, but `rank` applies the market first (`decide.ts:101`, `:961`): the
  page's order only. `docs/strategy/024/tools/model.mts` calls `safeWin`, which `reach.ts` no longer has.
- Stale comments and text, not play: `fake.mts:18–22` (no tasks, group fights), `types.ts:213` (gathering "narrows
  nothing"), `queue.ts:1467`, `loopkit.ts nearest`, `check-planner.mts:5` ("four" rows: five), the Bank tab's footer
  (`TableTabs.tsx:204`, "by hand"); `availableMonsters` and `availableResources` have no caller.

## How Alex verifies
- A new Claude Code session starts without the "over the 150.0k-char limit" warning; `/context` lists `CLAUDE.md`
  under Memory files, and a rule file joins it once a file of its area is read.
- `npm run check -- check-docs` prints the table of sizes and `OK`.

## Files
`CLAUDE.md`, `README.md`, the `verify` skill, `.claude/rules/` (6), `docs/arch/` (23), `check-docs.mts`; 056's 3.
