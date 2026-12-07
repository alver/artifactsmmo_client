# 092 — The board watch keeps everything public: a member's counters, the account's card, the raids' ladders; the counters as tables

Read first: `scripts/board/README.md` (a read, the files, the schedule, derive and the roads), `scripts/board/watch.mjs`,
`scripts/board/run.vbs`, `scripts/board/register.ps1`, `tasks/085-roads.report.md` (how the last change of the watch
was proved), `docs/state.md` ("Past 40": what this fleet's picker takes for the crafts 40 → 50).

**Alex (12-07):** he looked at the ladder's first account (`uaprsf`, hero `frtCraft`: 50 in six skills) and asked how
it is done. The game shows a member's lifetime counters and the watch never kept them: "I thought we already save
this for the accounts where it is open. It has to be done. Every detail that is available should be saved, for the
analysis later." Next season the collection runs from the season's first day.

## Where this runs
A **second Claude Code session**, beside task 091 in the main one. So: nothing under `src/`, `scripts/check*`,
`scripts/scenarios/`, `docs/arch/`; no `npm run check` (only `npm run check -- check-docs`), no build of the client,
the live service untouched. Git: see Rules.

## What the planning chat measured first (12-07, about 10:15 UTC, through a summarising fetch — check the raw bodies)
- `GET /characters/{name}/stats`, public, no token: `data.monsters_killed`, `resources_gathered`, `items_crafted`,
  `action_counts` (maps code → count) and `deaths`. The API's description: visible only while the account has an
  active subscription. Alex checked `alverus`: not available (no subscription).
- The ladder's rows carry `member`. In the 10:00 read 23 of the 57 picked accounts are members (20 of the first 50):
  about 115 characters, so a read goes from 120 requests to about 235.
- `uaprsf/frtCraft`: fight 74,990, gathering 50,487, crafting 1,375, recycling 453, use 20,034, rest 5,560, offering
  207, raid_fight 108, buy_ge 22, receive_item 20, deaths 110. Made: `mithril_ring` 199, `mithril_axe` 126,
  `mithril_shield` 112, `mithril_pickaxe` 38, `mithril_platelegs` 21, `mithril_sword` 1; `gold_ring` 145, `gold_helm`
  85, `elderwood_staff` 122, `gold_sword` 45, `royal_skeleton_ring` 58; one or two of every level-35 piece.
  `cooked_swordfish` 20,989 with no `swordfish_spot` of its own (`frtFish`: 37,004).
- The account's mithril: `mithril_rocks` 5,610 + 13,403 + 15,504 (frtCraft, frtCombat, frtMiner) = 34,517;
  `mithril_bar` 611 + 1,898 + 1,015 = 3,524.
- `docs/state.md` ("Past 40") has this fleet on the Mithril Platelegs, the Malefic Ring and the Mithril Sword.

## Found first (in the report, with the lines)
- What `/characters/{name}/stats` answers for a member's character and for a non-member's (status, body), its
  rate-limit bucket (the game's rate-limit page, the answer's headers), its size raw and gzipped, and which field
  predicts a 200: the ladder's `member`, the card's `member` or `status`. Probe: one character of every picked
  account, by hand, into `D:\Temp`.
- `GET /accounts/{a}` (the card: `member`, `status`, `badges`, `skins`) and `GET /raids`, `GET /raids/{code}/leaderboard`:
  what each holds, its pages and size, what changes between two reads.
- Every other public GET of `https://api.artifactsmmo.com/openapi.json` that neither the watch nor a poll of the service
  (events, market, raids, leaders) keeps: a line each — what it holds about other players, its size, how often it
  changes. This task adds only the three of A; the rest is the chat's to decide from that list.

## A. The watch keeps what is public (first — every read without it is lost)
1. **The counters**: after all the characters and before the achievements, `GET /characters/{name}/stats` for every
   character of every picked account the rule found above says will answer (the ladder's `member` unless the probe
   says otherwise); the names from that read's own characters bodies. `acc-<account>-char-<name>-stats.json.gz`.
2. **The card**: `GET /accounts/{a}` for every picked account in the first read of a UTC day.
   `acc-<account>-card.json.gz`.
3. **The raids**: `GET /raids` in the first read of a UTC day; each raid's leaderboard, every page up to three, in
   every read. `raids-<page>.json.gz`, `raid-<code>-leaderboard-<page>.json.gz`.
4. A non-200 on any of these is noted and skipped as today and never makes the read less whole: derive's rule
   (`accounts === picked`, not stopped) stays about the characters. A 429, a 5xx or no answer ends the read as today.
5. Pacing as today (one at a time, 1.3 s). The cap goes 200 → 400, "no request after" 12 → 15 minutes, the scheduled
   task's limit 15 → 25 minutes (`register.ps1`, registered again). `reads.jsonl`'s line gains `members`, `stats`,
   `cards`, `raids` (bodies kept of each kind). `--dry` prints the planned requests by kind.
6. `derive.mjs`, `verify.mjs`, `roads.mjs` and the page's build run as before on a folder with the new files
   (`verify.mjs`: 0 mismatches); they are edited only if the new files break them.
7. **The test is the next scheduled read**, not a read by hand: its line, its folder, the seconds. Edit `watch.mjs`,
   `run.vbs` and `register.ps1` only outside a read: not from five minutes before an even UTC hour until that read's
   line is in `reads.jsonl`.

## B. The counters as tables — `scripts/board/counters.mjs`, `npm run board:counters`
Plain Node, no dependency, nothing of `src/`; offline. It reads the raw counters (a read already taken apart is not
opened again: its own small files under `logs/board/counters/reads/`), the characters' levels from the derived reads
and the catalog in `public/data/` (an item's craft skill and level, its recipe; a monster's and a resource's level).
It writes `logs/board/counters/` (generated, untracked): a CSV a table, `counters.json` (the same rows) and
`counters.md` for the planning chat (C's tables, at most 60 KB). No clock but the newest read's: two runs give the
same bytes. `run.vbs` starts it after derive, beside the roads; its failure changes nothing else.
1. `totals.csv` — a character and code (monster, resource, item, action): the newest count, the catalog's level and
   skill, the first read that held it.
2. `days.csv` — a character, UTC day and code: the day's gain (from the first read with counters; a counter that
   falls is a new season or a new character: said, never negative).
3. `crafts.csv` — a character, craft skill and decade of the item's level (1–9 … 40–49, 50; bars and planks apart as
   `refine`): the crafts made, the top recipe, its count and share, the next two; the character's level in that skill.
4. `rates.csv` — a character and its account: the season's days (day 1 = 2026-10-31, the roads' constant, one place),
   seconds an action, and a day: fights, gathers, crafting actions and items made, recycles, uses, rests, moves, bank
   actions, tasks done and cancelled, offerings, exchange buys and sells, items given and received, raid fights;
   deaths; rests a fight; items a crafting action.
5. From the second read with counters on: `intervals.csv` — a character and interval (two reads): the gains by code
   beside the XP gained in each track (derive's). This is what dates a craft; before it only totals exist.

## C. What the counters say (into the report, at most 40 lines, no advice)
1. Who answers: members among the picked and on the whole ladder, characters with counters, the rule.
2. **The crafts.** For weaponcrafting, gearcrafting, jewelrycrafting, cooking and alchemy, the characters at 45 or
   more in it: a decade a row — the recipes that are somebody's top one, with the characters counted and the median
   made. For every such recipe of level 30 and up: its bill from the catalog, each material by its source (gathered
   and refined, a monster's drop, task coins, a merchant, an event), and whether `docs/state.md`'s "Past 40" or
   `stage.json` names it.
3. **The pace.** Seconds an action, fights, gathers and items made a day, rests a fight, deaths, offerings a day,
   exchange and give/receive counts: the members' median, their best quarter, `uaprsf`'s five.
4. What the counters cannot say, and what `intervals.csv` will add after a week.

## D. A season's change
By reading the code and a `--dry` on a made-up ladder (empty; 30 rows; `alverus` off it; listed accounts off it): what
a read does on a new season's first day, what happens to `accounts.json`, to a deleted or renamed character's counters,
to derive, the roads and the counters when levels and counts fall to zero. Fix only what would lose a read or a whole
read's place in the dataset; the rest goes into the report as a list for the season's last week.

## Rules
- **Requests to the game allowed here**: the probe of "Found first" — public GETs, no token, no `Authorization`
  header, `.env` never read, at most 90 in all, 1.3 s apart, not while a scheduled read runs — and the game's public
  documentation. Nothing else; no read by hand.
- Registering the scheduled task again is the one change outside the project; say its before and after.
- Written: `scripts/board/` (`watch.mjs`, `counters.mjs`, `run.vbs`, `register.ps1`, `README.md`; `derive.mjs`,
  `verify.mjs`, `roads.mjs` only for A.6 and D), `package.json` (the one script line), `CLAUDE.md` (the one command
  line), this task's report and its row in `docs/tasks.md` — re-read each shared file just before you write it: the
  main session writes there too. Generated: `logs/board/counters/`, and the watch's own files; for these "nothing you
  run writes under `logs/`" is lifted. The raw reads are never changed. Scratch in `D:\Temp`.
- Not edited: `docs/state.md`, `docs/season-plan.md`, `stage.json`, anything of task 091.
- **Git**: if the main session is idle when you finish (`tasks/091-hunter-set-planks.report.md` is committed and
  `git status --short` shows nothing of `src/`, `scripts/check*` or `docs/arch/`), commit your files by path and push
  to `origin/rework`: `092: the board watch keeps a member's counters, the card, the raids' ladders; the counters'
  tables`. Otherwise no git command that writes: the report's Files lists what the next main task commits.

## The proof
1. "Found first", with the bodies' shapes and the rule.
2. `node scripts/board/watch.mjs --dry`: the pick and the requests planned by kind.
3. The first scheduled read after the change, named: its line (requests, the four new counts, seconds, raw, gz), the
   non-200s named; derive kept it, `verify.mjs` 0 mismatches, the page built; the next read's line too if one passes.
4. `schtasks /Query /TN "ArtifactsMMO board watch" /V /FO LIST`: the limit, the next run.
5. `npm run board:counters` twice: the same bytes; the seconds now and on a synthetic season (1,000 reads, 120
   characters).
6. The chat's numbers above from the raw bodies, or which differ and why. Three rows of three tables checked by hand.
7. The disk a read and to the season's end (2027-02-24) with the new files.
8. `npm run check -- check-docs` green.

## Report
`tasks/092-board-counters.report.md`, **at most 70 lines**: Summary (what the watch keeps now, a read's requests and
minutes, the disk; what to run; D in three lines; **no restart of the service**) · C · Decisions for Alex · How Alex
verifies · Files (committed, or left for the next main task) · Notes.
