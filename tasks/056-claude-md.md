# 056 — CLAUDE.md is the rules and the map; the reference moves to docs/arch

Read first: `CLAUDE.md` as it is on disk, the whole file (it is what this task takes apart);
`.claude/skills/verify/SKILL.md`; if it can be read, Claude Code's page on instruction files,
https://code.claude.com/docs/en/memory.md ("Write effective instructions", "Organize rules with `.claude/rules/`",
"My CLAUDE.md is too large") — what matters from it is under "What is".

## Where this starts
The top of `origin/rework`: 055's commit, `055: the fighters are fed first` (a later task's if one has landed: name
it). The working tree may hold the planning chat's files: `docs/season-plan.md`, `stage.json`, this file. Anything
else uncommitted: say so and stop. **No other task runs beside this one** — every task so far has written to
`CLAUDE.md`.

## What is (11-30)
- Claude Code warns at every start: "CLAUDE.md is over the 150.0k-char limit (182.4k chars)". On disk today:
  205,854 bytes, 203,329 characters, 619 lines, 21 `##` sections; single bullets run to 11,724 characters.
- By section, in characters: The planner 67.7k · The roles 25.9k · The automation runner 17.3k · A party 15.2k · The
  core invariant 13.5k · The gear model 12.8k · UI layout 8.0k · The fight round 7.4k · The outlook 6.9k · The stage
  6.1k · Commands 5.5k · the other ten 17k together.
- How it grew: every task's gate says "`CLAUDE.md` follows", and each task put its paragraph beside the ones before
  it. So the file is three things in one — rules, reference and history — and tells a thing several times, by date:
  the worker's order is told in "The fighters fight fed", in "The roles" and again in task 055's lines; "The planner
  (task 008: Fifth is on)" heads a planner that plays all five; "Commands" has `npm run check` at "~3 s" (report 055:
  158 checks, 384.7 s); "The roles" opens with what 039b did and 043 undid.
- What the page says: a root `CLAUDE.md` is loaded whole into every session and again after every compaction; the
  aim is under 200 lines, headers and bullets rather than dense paragraphs; an `@path` import loads at launch too, so
  it saves nothing; a `.claude/rules/*.md` file with `paths:` frontmatter loads only when a matching file is read or
  edited (and again on demand after a compaction); a plain file under `docs/` costs nothing until it is read.

## The shape after this task
| tier | where | loaded | holds | budget |
|---|---|---|---|---|
| 0 | `CLAUDE.md` | every session | what this is, commands, the rules that hold everywhere, the map | ≤ 150 lines, ≤ 12,000 characters |
| 1 | `.claude/rules/<area>.md` with `paths:` | when a file of the area is read or edited | the area's musts and nevers, the pointer to its reference | ≤ 40 lines, ≤ 4,000 characters each |
| 2 | `docs/arch/**/*.md` | when read | the reference: what the code does now | ≤ 30,000 characters each |
| 3 | `tasks/*.report.md` | when read | history: dates, measurements, before and after | as they are |

Bullets, one fact a bullet, lines to 120 characters, in every file this task writes.

## A. `CLAUDE.md`, written anew
No `@` import (a path is written in backticks); no task numbers, no dates, no measurements. Sections, in this order:
1. **What this is** (≤ 8 lines): the client; one Node service plays, the tab is a view; five heroes, the planner
   plays all of them; Alex steers through the planning chat, `stage.json` and `docs/season-plan.md`.
2. **Commands** (≤ 25 lines): one line a command, as `package.json` has them now (`leaders` and `board:view` too),
   with the real duration where it is over a minute; the gate — `npm run typecheck`, `npm run check`, a build into a
   temp directory for a UI change; `npm run check -- <name>` for one check.
3. **Working rules** (≤ 20 lines) — what every task's "Rules" has repeated, said once:
   - only this directory is changed; scratch goes to `D:\Temp`;
   - the live service on port 5173 is Alex's: no start, stop or restart, no build into `dist/`, nothing you run
     writes under `logs/` or `.ammo/`; a report says whether its change needs a restart;
   - no request to the game unless the task allows it (its public documentation may be read); a smoke test is the
     `verify` skill's spare port and zero-call mock;
   - the planning chat's files are read, not edited: `tasks/*.md` (the reports are yours), `docs/rework.md`,
     `docs/season-plan.md`, `stage.json`;
   - commits staged by path, pushed to `origin/rework`, never `main`; no new dependency; everything in English.
4. **Rules of the code** (≤ 35 lines): the ones that hold in every area and break play when missed, each checked
   against the code: one sync at boot, then no polling of the account (state comes from action echoes through
   `applyActionResult`; the standing polls there are, by name; the read and action budgets); `src/api/client.ts` the
   only `fetch` to the game and `act()` the only door for an action; the tab never runs the engine (the guard and
   `expose`, `SYNCED`, the tab writes no server-owned signal and makes no character act); the planner the only
   writer of a queue and queue items the only execution vocabulary; gear from the bank only; the planner and the
   executor judge a fight on the same set at the same floor; `decide()` pure on a World alone, and the runtime, the
   outlook and the forward model decide through it. Add one only where the old file marks it as a must.
5. **The map** (≤ 40 lines): a table — area · code · rule file · reference — one row an area of B and C; under it the
   older references that stay where they are (`docs/journal.md`, `docs/game-actions.md`, `docs/design/planner.md`,
   `docs/audit/domain-rules.md`, `docs/season-plan.md`) and the `verify` skill, one line each.
6. **Where knowledge goes** (≤ 10 lines):
   - a task that changes behaviour edits the area's file under `docs/arch/`: the old statement is replaced by what
     the code does now, never a "task NNN: …" line beside it;
   - what was measured, tried or decided on a date goes in the task's report only;
   - a rule file gets a line only for a must or a never that a change in its area can break;
   - this file changes when a command, a rule above or the map changes, and for nothing else; `check-docs` holds the
     budgets.

## B. The rule files, `.claude/rules/`
Each: YAML frontmatter with `paths:` (quoted globs), then at most 40 lines — the area's musts and nevers as they hold
in the code now, one line each (the old file's bold sentences are the first candidates: "A new UI-called mutator
needs the guard + expose…", "never add polling/GET loops", "never hard-block on it"), and a last line naming its
reference in backticks. A rule that holds everywhere is in `CLAUDE.md` and not repeated here.

| file | `paths:` |
|---|---|
| `sync.md` | `src/api/**`, `src/state/{sync,apply,persist,events,eventorders,market,leaders,offerings}.ts` |
| `service-ui.md` | `src/server/**`, `src/lib/remote.ts`, `src/state/{synced,store}.ts`, `src/ui/**`, `src/{app,main}.tsx` |
| `runner.md` | `src/state/{queue,exec,loopkit}.ts`, `src/plan/{queue,route,jobgear,consumables}.ts` |
| `fight.md` | `src/sim/**`, `src/plan/bis.ts`, `src/plan/planner/{reach,party}.ts` |
| `planner.md` | `src/plan/planner/**`, `src/state/{planner,stage,outlook}.ts`, `src/server/outlook-run.ts`, `stage.json` |
| `checks.md` | `scripts/**` |

## C. The reference, `docs/arch/`
`docs/arch/README.md` is its index: a file a line, with the question it answers. The layout is where to start —
merge two files that end under 3,000 characters, split one over its budget, and the README says what is.

| file | from the old file |
|---|---|
| `service.md` | "The local service", "Running"; "Dev forensics" and the journal's paragraph of "Commands" |
| `sync.md` | "The core invariant" (the standing polls, the event standing orders, `client.ts`), "State" |
| `runner.md` | "The automation runner", "Who writes a queue"; what is gone and is not to come back, a line a feature |
| `gear.md` | "The gear model" |
| `fight.md` | "The fight round", "The fight solve", "The fight simulator's effects" |
| `ui.md` | "UI layout" with the access-gated tiles and the last 24 hours |
| `outlook.md` | "The outlook", the step's reason, the forward model |
| `data.md` | "Static catalog", "The atlas", a new season's commands; "The leaders' base", the board watch, its viewer |
| `checks.md` | the harness's paragraph of "Commands"; every "Checks" bullet of every section (D.4) |
| `planner/core.md` | "The planner": the design, who is on, one writer, the loop, the dev log; the switches (D.1) |
| `planner/order.md` | the two orders (D.2) and their guards: no XP no fight, one hunter a drop, a fighter's weapon |
| `planner/needs.md` | gear by need, the supply chains, the walls, the gate; "Needs"; the golden egg |
| `planner/prices.md` | "What a potion costs", "Calibration", "Prices" |
| `planner/food.md` | "Consumables", `POTIONS` and `KITCHEN`, "The fighters fight fed" |
| `planner/bank.md` | "The bank" |
| `planner/money.md` | the market's rules, "Bought where gold is faster", "Keys, tolls and what is spent", the rune |
| `planner/events.md` | "Events" |
| `planner/tasks.md` | "Tasks and coins" |
| `planner/training.md` | "The crafts' training", "Alchemy, a lane" |
| `planner/stage.md` | "The stage" |
| `planner/party.md` | "A party" |

## D. The reference states the present
- **Carried**: a statement whose file and symbol exist and that nothing in the code plainly contradicts — reworded to
  the present tense, told once, in one file. Where the old file says two things by date, the one the code does.
- **Read from the code, not from the old text**:
  1. the switches — every switch and default the old file names (`DEFAULTS.on`, `DEFAULTS.roles`, `POTIONS`,
     `KITCHEN`, `GEAR_FIRST`, `TRAIN_HUNT`, `FOOD_FISHING`, `risk.minWin`, `HORIZON_DAYS`, `LEADERS`, the rest): one
     table — name · file · the value now · what it switches;
  2. the two orders — a fighter's and a worker's, one numbered list each from `decide.ts` (`ORDER`, `rank`): the
     rule's id, its why's first words, its condition, a line or two a rule. No other file retells an order;
  3. the commands and how long they run;
  4. the checks — every `scripts/check-*.mts` and every scenario family: what it holds and the fixture it uses now.
- **Kept with a pointer**: a reason that guards a mechanism — one clause and "(task NNN)", so the report can be found.
- **History, not carried**: what happened in play on a date, a road's or a snapshot's numbers, "before task N",
  which fixtures were re-recorded when, what a deleted feature did. It is in the reports already.
- **The old text against the code**: where they disagree the reference says what the code does and the ledger has the
  row. The code is not changed. One that looks like a defect in play goes under "Decisions for Alex".

## E. `scripts/check-docs.mts` — the budgets hold after this task too
One file, no dependency, offline, no engine, under a second; it joins `npm run check` as every `check-*.mts` does.
1. The budgets of the table above, in characters and lines; `CLAUDE.md` has no `@` import.
2. In tiers 0 to 2, every backticked name ending in `.ts`, `.tsx`, `.mts`, `.mjs`, `.json`, `.md` or `.css` is a file
   of the repo (from the root, or by its tail where the name is short); a `<file> <symbol>` pair finds the symbol in
   a file of that name. Not checked: a name with `<`, `*` or `{`, one under `logs/`, `.ammo/`, `dist/` or
   `node_modules/`, one outside the repo, a URL.
3. Every `paths:` glob matches a file; every rule file's reference exists; every file under `docs/arch/` is in its
   README; the map of `CLAUDE.md` names only files that exist.

## Proof
1. `check-docs` red on the starting tree (the budget of `CLAUDE.md`), green at the end; its table of sizes.
2. **The ledger**, `tasks/056-claude-md.ledger.md`: a row for every paragraph and top-level bullet of the old file
   (section · its first words · characters) → the file it went to, or "history: report NNN", or "stale: what the
   code says", or "told in row N". No row without one of the four; the totals of each, in characters.
3. Pointers: every "see CLAUDE.md …" in `scripts/`, `.claude/skills/`, `README.md` and `docs/` (not
   `docs/rework.md`) points at the new place; those under `src/` and `tasks/` are listed and left.
4. The gate: `npm run typecheck`; `npm run check` whole, once (159 checks). No build: nothing of the UI changes.
5. Commits, staged by path, pushed to `origin/rework`: `Rework notes` (`docs/season-plan.md`, `stage.json`) if they
   differ from `HEAD`; `056: CLAUDE.md is the rules and the map` (A, B, and C with the old text moved by topic, not
   yet reworded — from here the warning is gone and nothing is lost); `056: the reference states the present` (D, E).
   If D does not fit in this session, stop after the first of the two, say so: D and E become 056b.

## Rules
- Only `G:\alex\projects\artifactsmmo\` is changed; scratch in `D:\Temp`. The live service keeps running: no start,
  stop or restart, no build into `dist/`; no request to the game; nothing you run writes under `logs/`.
- **No file under `src/` is changed, not a comment** — so no restart. The code is not changed to fit the docs.
- Not edited: `docs/rework.md`, `docs/season-plan.md`, `stage.json`, `docs/journal.md`, `docs/game-actions.md`,
  `docs/design/**`, `docs/audit/**`, `docs/strategy/**`, and `tasks/*` but this task's report and ledger.
- Nothing is dropped silently (the ledger) and nothing is made up: what is neither in the old file nor read from the
  code is not written. Nothing is shortened to meet a budget — a file over its budget is split.
- No new dependency. Everything you write is in English.

## Report
`tasks/056-claude-md.report.md`, **at most 50 lines**: Summary (the sizes before and after — `CLAUDE.md`, each rule
file, each file of `docs/arch/`; the ledger's totals; what is committed; the gate's line; **whether a restart is
needed**) · Decisions for Alex (the disagreements between the old text and the code that look like defects, a line
each) · How Alex verifies (a new Claude Code session starts with no warning; `/context` lists `CLAUDE.md` under
Memory files; `npm run check -- check-docs`) · Files.
