# CLAUDE.md

## What this is
- A local client for [ArtifactsMMO](https://play.artifactsmmo.com/): TypeScript, Preact, `@preact/signals`.
- One Node service on this PC (`src/server/main.ts` under `tsx`) plays the account: the queue runners, the planner,
  every call to the game API (`https://api.artifactsmmo.com`, the token from `.env`). The browser tab is only a view.
- Five heroes (First, Second, Third, Fourth, Fifth); the planner plays every one that is switched on.
- Alex steers through the planning chat, which writes `stage.json` (the season's stages) and `docs/season-plan.md`.

## Commands
- `npm start` — build the UI, then `scripts/serve.mjs` supervises the service on http://localhost:5173/ (Alex's).
- `npm run dev` — the same with Vite HMR; an engine `.ts` edit restarts the service.
- `scripts\service\console.cmd` — `npm start` in a window that stays (Ctrl+C stops, Enter starts again, Q closes);
  the scheduled task `ArtifactsMMO service` opens it at logon (`scripts/service/README.md`).
- `scripts\sandbox\start.cmd` — in the sandbox's home `G:\alex\projects\artifactsmmo-sandbox`: the service on the game's
  sandbox (`AMMO_API`), port 5174, its own console (`scripts/sandbox/README.md`).
- `npm run build` — the UI into `dist/` (`vite build`).
- `npm run typecheck` — `tsc --noEmit` over `src/` and `scripts/`.
- `npm run check` — the typecheck, then every `scripts/check-*.mts` and `scripts/scenarios/*.mts`, offline, eight at a
  time below normal priority, one whole run on the machine at a time: about 9 min.
- `npm run check -- <name>` — one of them with its whole output (a scenario prints its action trace); `-- <a> <b> …`
  several, as the whole run prints them.
- `npm run check -- planner` — the planner's replay rows to the deadline: over an hour.
- `npm run journal` — the journal's tables, the last 24 h by default (`-- --from <ISO> --to <ISO> --file <f>`).
- `npm run digest` — the digest into `logs/digest/`, as the hourly task runs it (`-- --day <YYYY-MM-DD> --rebuild`).
- `npm run market` — the market read's tables (`-- --from --to --code a,b --all --file`).
- `npm run outlook` — a day's World snapshot played to the deadline (`-- --world <file> --days N --json`):
  tens of minutes.
- `npm run plan -- gate --new <file>` — a stage file against the one in force (`docs/arch/outlook.md`).
- `npm run atlas` — the offline fight sweep into `public/data/atlas.json`: about 6 min.
- `npm run leaders` — the leaders' tables from `logs/leaders/`.
- `npm run board:view` — the board watch's reads derived, the roads' tables, and its page built into `logs/board/view/`.
- `npm run board:roads` — the derived reads as tables (levels, bands, checkpoints, styles) into `logs/board/roads/`.
- `npm run board:counters` — the members' counters (kills, gathers, crafts, actions) as tables into `logs/board/counters/`.
- `npm run assets` — re-download the icons and map tiles into `public/assets/`.
- `npm run land` — in a copy: its branch into the live folder's `rework`, pushed; a refusal says why in one line
  (`-- --dry-run`; `docs/arch/work.md`).
- The gate: `npm run check` (the typecheck first; green on a clean tree it notes the commit for `npm run land`), and for
  a UI change a build into a temp directory (`npm run build -- --outDir <temp>`), never into `dist/`.

## Working rules
- A task changes its copy, `fleet` or `season` under `D:\Herdr\worktrees\artifactsmmo\` (the `task` skill), never the
  live folder `G:\alex\projects\artifactsmmo` but by `npm run land` (and the chats' notes committed there). Scratch
  goes to `D:\Temp`, a scratch worktree too, with its own copy of `node_modules`, never a link to another's (task 071: a
  recursive delete through a junction emptied it).
- The live folder's `node_modules` is the running service's, the outlook's child's and the hourly digest's: as it
  stands, never removed, reinstalled or rebuilt (12-02: gone for a night, every outlook and digest run failed at start).
- The live service on port 5173 is Alex's: no start, stop or restart, no build into `dist/`; nothing you run writes
  under `logs/` or `.ammo/`. A report says whether its change needs a restart.
- No request to the game unless the task allows it (its public documentation may be read). A smoke test is the
  `verify` skill's: a spare port, throwaway storage, the zero-call mock.
- The planning chat's files are read, not edited: `tasks/*.md` (the reports are yours), `docs/state.md`,
  `docs/decisions.md`, `docs/parked.md`, `docs/season-plan.md`, `stage.json`. `docs/tasks.md` is yours.
- Commits are staged by path in the copy; `npm run land` pushes them to `origin/rework`, never `main`.
- No new dependency. Everything is written in English.
- Text files are LF (`.gitattributes`; the Task Scheduler's `.ps1`/`.vbs` CRLF on disk): a script that edits a file writes
  its bytes (Python's text mode on Windows writes CRLF).

## Rules of the code
- One sync at boot, then no polling of the account: `boot()` in `src/state/sync.ts` reads the characters, the bank,
  its items, the events and the pending items once (`reconcile()`; again only at the next boot).
- After that, state comes from action echoes: every answer goes through `applyActionResult` (`src/state/apply.ts`).
  No GET after a write.
- The standing polls, all public data endpoints: `refreshEvents` (`src/state/sync.ts`, every 5 min, 2 while event
  demand is open), the market read (`src/state/market.ts`, every 10 or 20 min; a code's trades at most hourly), the
  raids' read (`src/state/raids.ts`, daily; every 5 min from 30 min before a listed raid opens to its end) and the
  leaders' daily read (`src/state/leaders.ts`). Never add a poll or a GET loop on the account.
- Account reads past the boot are rationed: achievements at most six an hour (`READS_AN_HOUR` in
  `src/state/planner.ts`), the offerings once a character a UTC day, the bank after a 462 (at most once in ten minutes)
  and after an expansion is bought. The account has ~300 reads an hour and ~2,000
  actions; the runners are paced by each action's cooldown.
- `src/api/client.ts` is the only `fetch` to the game; every action goes through `act()` in `src/api/actions.ts`.
- The tab never runs the engine (`IS_SERVER`, `src/lib/remote.ts`). An engine function the UI calls starts with
  `if (!IS_SERVER) return rpc("name", [args]);` and its module ends with `expose({ … })` — else it runs on the
  tab's mirror.
- A server-owned signal the UI shows is in `SYNCED` (`src/state/synced.ts`); the tab never writes one.
  Nothing in the tab makes a character act.
- The planner (`src/state/planner.ts`, and `src/state/eventorders.ts` for its event trips) is the only writer of a
  queue. Queue items (`src/plan/queue.ts`) are the only execution vocabulary: a plan compiles down to them and never
  runs machinery of its own.
- Gear comes from the bank only: a job's set is what the bank holds at its reset (`src/plan/jobgear.ts`); a piece the
  plan makes or buys goes to the bank first.
- The planner and the executor judge a fight on the same set at the same floor: `exec.ts fightSetFor`, the floor
  `config.risk.minWin` given to the executor by `setMinWin`.
- `decide()` (`src/plan/planner/decide.ts`) is pure on a World alone; the runtime, the outlook and the forward model
  decide through it. Nothing under `src/plan/` imports `src/state/`.
- Shared engine code never reads `import.meta.env` (undefined under `tsx`).

## The map
Rule files are in `.claude/rules/` and load with a file of their area; the reference is in `docs/arch/` (its index:
`docs/arch/README.md`).

| area | code | rule file | reference |
|---|---|---|---|
| service, browser and server | `src/server/`, `src/lib/remote.ts` | `service-ui.md` | `docs/arch/service.md` |
| sync and the polls | `src/api/`, `src/state/sync.ts`, `src/state/apply.ts` | `sync.md` | `docs/arch/sync.md` |
| the queue runner | `src/state/queue.ts`, `src/plan/queue.ts` | `runner.md` | `docs/arch/runner.md` |
| gear from the bank | `src/plan/jobgear.ts`, `src/state/exec.ts` | `runner.md` | `docs/arch/gear.md` |
| the fight | `src/sim/`, `src/plan/bis.ts` | `fight.md` | `docs/arch/fight.md` |
| the UI | `src/ui/`, `src/app.tsx` | `service-ui.md` | `docs/arch/ui.md` |
| the outlook | `src/state/outlook.ts`, `src/plan/planner/road.ts` | `planner.md` | `docs/arch/outlook.md` |
| data, atlas, leaders | `public/data/`, `src/catalog/`, `scripts/atlas.mts` | — | `docs/arch/data.md` |
| the checks | `scripts/check.mts`, `scripts/check-*.mts` | `checks.md` | `docs/arch/checks.md` |
| the copies, the landing | `scripts/work/` | — | `docs/arch/work.md` |
| the scenarios, the fake | `scripts/harness/`, `scripts/scenarios/` | `checks.md` | `docs/arch/scenarios.md` |
| planner: core, switches | `src/plan/planner/`, `src/state/planner.ts` | `planner.md` | `docs/arch/planner/core.md` |
| planner: the two orders | `src/plan/planner/decide.ts` | `planner.md` | `docs/arch/planner/order.md` |
| planner: needs, supply | `src/plan/planner/gear.ts`, `supply.ts` | `planner.md` | `docs/arch/planner/needs.md` |
| planner: prices | `src/plan/planner/cost.ts`, `src/plan/xp.ts` | `planner.md` | `docs/arch/planner/prices.md` |
| planner: food | `src/plan/planner/consumables.ts` | `planner.md` | `docs/arch/planner/food.md` |
| planner: the bank | `src/plan/planner/bank.ts` | `planner.md` | `docs/arch/planner/bank.md` |
| planner: gold, market | `src/plan/planner/market.ts` | `planner.md` | `docs/arch/planner/money.md` |
| planner: a day's gold | `src/plan/planner/stock.ts`, `src/lib/goldday.ts` | `planner.md` | `docs/arch/planner/gold.md` |
| planner: the budget | `src/plan/planner/budget.ts` | `planner.md` | `docs/arch/planner/budget.md` |
| planner: events | `src/plan/planner/events.ts`, `eventorders.ts` | `planner.md` | `docs/arch/planner/events.md` |
| planner: tasks, coins | `src/plan/planner/tasks.ts` | `planner.md` | `docs/arch/planner/tasks.md` |
| planner: crafts' training | `src/plan/planner/train.ts` | `planner.md` | `docs/arch/planner/training.md` |
| planner: the stage | `src/plan/planner/stage.ts`, `stage.json` | `planner.md` | `docs/arch/planner/stage.md` |
| planner: a party | `src/plan/planner/party.ts` | `fight.md` | `docs/arch/planner/party.md` |
| season 10's core | `src/plan/s10/` | `planner.md` | `docs/arch/s10.md` |

- `docs/journal.md` — the journal's records and the raw log, field by field.
- `docs/digest.md` — the digest: a day of the journal in one small file, written every hour.
- `docs/game-actions.md` — the game's actions as this client calls them.
- `docs/design/planner.md` — the planner's design.
- `docs/audit/domain-rules.md` — the game's rules as read from its documents.
- `docs/season-plan.md` — the season's plan, the planning chat's.
- `.claude/skills/verify/SKILL.md` — drive the real service and its page on a spare port.

## Where knowledge goes
- A change of behaviour edits its area's file under `docs/arch/`: the old statement is replaced by what the code does
  now, never a "task NNN: …" line beside it.
- What was measured, tried or decided on a date goes in the task's report only.
- A task adds its row to `docs/tasks.md` with its report: number · what it did · date · restart.
- A rule file gets a line only for a must or a never that a change in its area can break.
- This file changes when a command, a rule above or the map changes, and for nothing else.
- `npm run check -- check-docs` holds the budgets: this file ≤ 150 lines and 12,000 characters, a rule file ≤ 40
  lines and 4,000, a reference file ≤ 30,000, a row of `docs/tasks.md` ≤ 200 characters and one for every report.
