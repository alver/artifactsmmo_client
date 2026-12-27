# The work: the copies, the gate's mark, the landing, the heavy lock

## The live folder and the copies
- The live folder `G:\alex\projects\artifactsmmo`, on `rework`, is the repository's main worktree. The service, its
  console and watchdog, the outlook's child, the hourly digest and the board watch run from it, with its `.env`,
  `.ammo/`, `logs/` and `node_modules`. Code reaches it only by `npm run land`; the chats' files are committed there.
- Two standing copies, git worktrees of it under `D:\Herdr\worktrees\artifactsmmo\`, each a Herdr workspace of its name:
  `fleet` (branch `fleet`: the engine, the stages; one task at a time) and `season` (branch `season`: the S10 tasks, the
  model's runs, read-only studies). Each has its own `node_modules` (`npm ci`, never a link: task 071) and its own copy of
  .claude/settings.local.json (untracked, copied once). No `.env`, `.ammo/` or `logs/`: the service cannot start from a copy.
- How a task runs in them: `.claude/skills/task/SKILL.md`.
- From a copy the live folder is the parent of `git rev-parse --path-format=absolute --git-common-dir`. Its `logs/` and
  `.ammo/` are read there by that path (`.ammo/`'s files through a copy), never written.
- `npm run outlook` (`scripts/outlook.mts`) takes the newest snapshot of the live folder's `logs/world/`.
- Read `logs/` beside themselves, so name the live path where they take one: `digest.mts --dir`, `journal.mts` and
  `market.mts` `--dir`/`--file` (the market's snapshot no), `market-list.mts --world --market`, `party.mts`,
  `party-kit.mts` and `day0.mts` `--world`, `scripts/season/{pace,walls,book}.mjs` `--home` (they write only their
  `--out`). `scripts/board/`'s scripts take `--home` but write their tables there: a scratch copy of the board, never the
  live one (the watch writes there: live only). With none: `hours.mts`, `decisions.mts`, `final-read.mjs`,
  `final-derive.mjs`; `serve.mjs` and `stack.mjs` are the service's.

## The gate's mark
- The whole `npm run check` (`docs/arch/checks.md`), green, on a tree with no uncommitted or untracked file at its start
  and the same commit and status at its end, writes that commit into `ammo-gate` in the copy's git directory
  (`git rev-parse --absolute-git-dir`) and says so. A named run notes nothing.

## The landing (`npm run land`, `scripts/work/land.mjs`)
- Run in a copy; in the live folder it refuses. One landing at a time: `ammo-land.lock` in the common git directory
  (`heavy.mjs hold`); the second waits, saying for whom, then checks everything afresh.
- It refuses, one line each, when: the copy has an uncommitted or untracked file; the live folder is not on `rework`; the
  copy's branch does not hold `rework`'s top ("merge rework in, first"); no mark; a file outside `land.mjs DOCS`
  (`docs/`, `tasks/`, a `.md`, `stage.json`, `watch/`) differs between the marked commit and the copy's (any commit, a
  merge too: "npm run check again"); docs differ and `npm run check -- check-docs` fails; a file the landing changes is
  modified or untracked in the live folder.
- Then `git merge --ff-only` of the copy's commit in the live folder, `git push origin rework` (never forced), and one
  line: the commits landed, and "a restart is due" when they change `src/`, `public/data/` or `package.json`
  (`land.mjs LOADED`), else "no restart". It starts, stops and builds nothing. A failed push is said; the merge stays.
- `--dry-run`: the same refusals and the line it would land; nothing changed.
- `.gitattributes` gives `docs/tasks.md` the union merge (`merge=union`), so two copies that each add a row merge
  without a conflict.

## The heavy lock (`scripts/work/heavy.mjs`)
- One heavy run at a time on this machine: `ammo-heavy.lock` in the temp dir (`AMMO_HEAVY_LOCK` names another), a JSON
  of the holder's pid, command, folder and start, created only when absent. A waiter says for whom at once, then once a
  minute; a dead pid's lock (or an unreadable one a minute old) is taken over. Released at the holder's exit.
- Taken by the whole `npm run check`, `npm run outlook`, `scripts/season/day0.mts` (not `--report`) and
  `scripts/season/s9-decisions.mts`. `AMMO_HEAVY_HELD` (set by the holder, and by `check.mts` in every check's process)
  skips it: a holder's children and a named check take none. The live service neither takes nor reads it.

## The checks of the work
- `check-docs` — budgets: `CLAUDE.md` 150 lines and 12,000 characters, no `@` import; a rule file 40 lines and 4,000
  (no frontmatter); a `docs/arch/` file 30,000. There a backticked name with an extension of `check-docs.mts EXT` is a
  repo file by path or tail, a symbol after it in that file (skipped: names with `<`, `*` or `{`, under `logs/`,
  `.ammo/`, `dist/`, `node_modules/`, outside the repo); `paths:` match, a rule file ends on a reference,
  `docs/arch/README.md` lists every file, the map's paths exist; `docs/tasks.md` has a row ≤ 200 characters a report.
  `docs/state.md`, `docs/decisions.md`, `docs/parked.md` over budget: a `NOTE` only.
- `check-land` — on a throwaway repository in the temp dir (a bare `origin.git`, its clone on `rework`, worktrees
  `fleet` and `season`, a stub `npm run check`): each refusal of the landing, one
  line; `--dry-run`; a landing of code and docs after the mark beside the chat's open files, left as they were; two
  copies each adding a row to `docs/tasks.md`; two landings at once (a slow `pre-receive`), the second waiting then
  refused; two heavy runs at once, the holder killed, the other taking over.
