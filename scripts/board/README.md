# Board watch (task 026)

A raw snapshot of the leading accounts, every two hours, kept on disk. Nothing here analyses: it collects for the
planning chat (how other fleets develop, an account like this one to learn from). Standalone: nothing of `src/`, no
dependency, no token.

| File | What it is |
|---|---|
| `watch.mjs` | One read, then exit. `node scripts/board/watch.mjs [--no-guard] [--dry] [--home <dir>]` (`--dry`: no request, nothing written — the pick from the newest read's saved ladder, printed) |
| `run.vbs` | The scheduled task's wrapper: starts `watch.mjs` with its console hidden (no window on the screen), then the page's rebuild |
| `register.ps1` | Registers, re-registers (`-NoGuard` for a one-off test) or removes (`-Remove`) the scheduled task |
| `derive.mjs` | Task 034: the reads taken apart — one small file a read, the page's data, the planning chat's summary |
| `verify.mjs` | Task 034: replays the derived files and compares them field by field with every raw read |
| `view/` | Task 034: the page's sources (`index.html`, `app.js`) and `build.mjs`, which puts the page beside its data (085b: and the roads' rows) |
| `roads.mjs` | Task 085: the derived reads as tables — every character's way up (`npm run board:roads`) |
| `counters.mjs` | Task 092: the members' counters as tables — kills, gathers, crafts, actions (`npm run board:counters`) |
| `season.mjs` | Task 092b, S10-14: each read's season, each season's day 1 and dataset folder, and `--home` for every script (below: the seasons) |
| `book.mjs` | S10-15: the book of the day — the season's fastest fleets at each milestone, ours beside them, the next stage in `stage.json`'s words (below) |
| `rehearse/` | S10-14, S10-15: `mock.mjs` (a fake clock and server for `watch.mjs`) and `rehearse.mjs` (a season from level 1, the chain after each read) |

Every script takes `--home <dir>`: the board's folder (default `logs/board`), so a proof runs in a scratch folder.
`derive.mjs`, `roads.mjs`, `counters.mjs`, `verify.mjs` and `book.mjs` take `--season <n>` (default the newest).

## A read
0. Task 092b: `GET /` — the server's status: the online count, the season (number, name, `start_date`).
1. `GET /leaderboard/accounts?sort=achievements_points&size=100&page=N`, every page the first answer names (the whole
   ladder: 448 accounts on 5 pages on 2026-11-24); then (S10-14: before the pick)
   `GET /leaderboard/characters?sort=combat&size=100&page=N`, every page, at most 10 (1,000 characters: levels and XP of
   the nine tracks, gold, `member`).
2. The accounts to read (S10-14), in this order of keeping:
   - the leaders of `logs/board/leaders.json` that are on today's ladder (below: the roads), and `alverus`: never dropped
     (a leader off the ladder is left to the list: a deleted account would answer 404 in every read);
   - today's rule: positions 1–50 and every account within 10 positions of `alverus`. While the ladder's 50th account
     has no point (a new season), positions 1–50 are the 50 accounts with the best `total_xp` on the characters' ladder.
     No date switch: the rule follows the ladder;
   - every account on `logs/board/accounts.json` (task 085: an account once read stays read, so its road does not break
     when it slips).

   At most 80, sorted by today's position (off the ladder last; while the 50th has no point, by `total_xp`): above that
   the list's worst placed leave first, then the rule's.
3. Each one's `GET /accounts/{a}/characters` — all of them first, so the characters are one moment — then (task 092b)
   `GET /characters/active?size=100&page=N` (every online character's account, map and x/y), every page, at most 10;
   then (task 092) `GET /characters/{name}/stats` for every character of every picked account the ladder marks `member`
   (092b: an account off today's ladder takes `member` from its newest kept card, this day's first; with none, no
   counters), the names from this read's characters bodies; then `GET /accounts/{a}/achievements?size=100&page=N`, every
   page its first answer names.
4. Task 092: `GET /accounts/{a}` (the card: `member`, `status`, `badges`, `skins`) for every picked account no read of the
   same UTC day holds a card of (so all of them in the day's first read); `GET /seasonal_offerings` (092b) and
   `GET /raids?size=100`, every page, when no read of the day holds them; then every raid's
   `GET /raids/{code}/leaderboard?size=100&page=N` up to 3 pages, in every read (the codes from this read's raids, else
   the day's newest).
5. S10-14: `GET /leaderboard/characters?sort=<skill>&size=100&page=N` for each of the eight skills, every page, at most
   10, when no read of the same UTC day holds that sort's first page (the day's first read); `GET /grandexchange/stats`
   and `GET /events/active?size=100&page=N` (every page) in every read.

The counters (a character's lifetime kills, gathers, crafts and actions this season) answer only while the account has an
active subscription: a non-member's character answers 404 `Character stats not found.` The probe of 12-07 asked one
character of each of the 57 picked accounts: the ladder's `member` predicted the 200s and the 404s, 57 of 57. The card's
`status` does not: a member can be `standard`, a non-member `founder`.

Public GETs to `https://api.artifactsmmo.com` only: no `Authorization` header, `.env` is never read. The buckets, by
the answers' `x-ratelimit-*` headers with no token (S10-14, 12-27 10:04 UTC, while the watch's 10:00 read ran):
- **`/accounts/{a}/characters`, `/accounts/{a}/achievements`, `/accounts/{a}`** (every `/accounts/…` path): limit 300
  an hour and 10 a second, no minute limit. Its remaining stood at 300 with its reset one second ahead, though the
  watch's own account reads ran that minute: as S10-04 saw on 12-17, the watch's reads do not visibly count down this
  bucket.
- **`/characters/{name}`, `/characters/{name}/stats`, `/leaderboard/…`** and every other public path: the data bucket,
  2,000 an hour, 200 a minute, 10 a second per IP. It counts down, shared with the service's public polls; its hour is
  a fixed window (`x-ratelimit-reset-hour`: an epoch time).

The docs' rate-limit page lists all five under the data bucket; the headers say otherwise for `/accounts/…`. A read
asks about 125 account-bucket paths (characters and achievements of each picked account) and 160 data ones, and in the
day's first read 63 cards and 80 skills' ladder pages more (proof 3 of S10-14's report). One request at a time, at
least 1.3 s from start to start, at most 600 a read, 30 s each; a 429,
a 5xx or no answer ends the read (not retried); any other non-200 (a member's 404 included) is noted in the line and
skipped; after 15 minutes no request is started. 57 accounts, 23 of them members with 115 characters: 295 requests in
6 min 25 s in the day's first read (12-07 12:00, the cards and the raids), about 237 and 5¼ minutes in the others; since
task 092b 253 in 5 min 37 s (12-07 14:00, the offerings included), about 311 in the day's first.

## On disk (`logs/`, gitignored)
- `logs/board/<YYYY-MM-DD>/<HHMM>Z/` — the read's UTC start. Every 200 body byte for byte, gzipped:
  `leaderboard-<page>.json.gz`, `acc-<account>-characters.json.gz`, `acc-<account>-achievements-<page>.json.gz`, and
  (task 092) `acc-<account>-char-<name>-stats.json.gz`, `acc-<account>-card.json.gz`, `raids-<page>.json.gz`,
  `raid-<code>-leaderboard-<page>.json.gz`, (task 092b) `status.json.gz`, `active-<page>.json.gz`,
  `characters-ladder-<page>.json.gz`, `offerings.json.gz`, (S10-14) `characters-ladder-<skill>-<page>.json.gz` (S10-04's
  names), `grandexchange.json.gz`, `events-active-<page>.json.gz` (report 024's file names + `.gz`; `zcat`, or `zlib.gunzipSync` in Node, gives the API's bytes back). A read that got
  no 200 leaves no folder.
- `logs/board/reads.jsonl` — one line a run:
  - a read: `start`, `end` (ISO), `skipped: null`, `guard` (false under `--no-guard`), `dir`, `requests`, `files`,
    `raw` and `gz` (bytes of the 200 bodies before and after gzip), `ladder` (accounts on the board), `picked`
    (accounts chosen), `accounts` (accounts whose characters came back), `members` (picked accounts the ladder marks
    `member`), `stats`, `cards`, `raids`, `active`, `ladderChars`, `offerings` (bodies kept of each: counters, cards,
    raids' and their ladders' pages, the online list's and the characters' ladder's pages, the offerings; S10-14: `sorts`,
  `exchange`, `events`: the skills' ladder pages, the exchange's stats, the active events' pages), `season`
    (`GET /`'s `number`, `name`, `start_date`, else null), `online` (its `characters_online`), `seasonChanged: true` (only
    on a read whose `season` differs from the newest line's before it; nothing acts on it), `me` (`alverus`'s `position`,
    `points`),
    `first` (the first non-200 status, 0 = no answer, else null), `stopped` (why it ended early, else null), `non200`
    (`path`, `status`, `at`, `error`), `error` (only after a crash);
  - nothing done: `start`, `end`, `skipped` (the reason), `last` (the start of the read it found).
- `logs/board/accounts.json` — the watch's list: every account a whole read has held (a JSON array of names). Seeded on
  the first run without it from the account files of the whole reads' folders; after each read that was not stopped it
  is rewritten as that read's pick less the accounts whose characters did not come back (a 404 leaves the list, so the
  next read can be whole again).
- `logs/board/leaders.json` — the leaders' list (S10-14), written by `roads.mjs` (below: the roads); the watch keeps
  its accounts first.
- **The guard**: a run that finds a read started less than 90 minutes ago — the newest `start` of a read line, or the
  newest read folder (made before the first request, so a read still running counts) — writes a `skipped` line and
  exits. A manual run, a missed start caught up or two triggers never double the data. `--no-guard` lifts it.
- Exit code: 0 a whole read or a skip, 2 a read that ended early (429 / 5xx / no answer / cap / 15 minutes), 1 a crash.
  The scheduler shows it as the task's last result.

About 490 KB a read gzipped (2.46 MB raw; 620 KB on disk with 4 KB clusters), 12 reads a day: about 7.5 MB a day on
disk, about 0.75 GB for 100 days (report 026). Since task 092 (12-07 12:00, measured): 701 KB a read gzipped (3.09 MB
raw), 1.46 MB on disk in the day's first read (115 counters bodies 471 KB, 57 cards 233 KB), about 1.22 MB in the
others. Since task 092b (12-07 14:00, measured): 1.31 MB on disk in a later read (the status, 4 online and 10 ladder
pages, the offerings: 88 KB), about 1.55 MB in the day's first: about 1.26 GB from 12-07 16:00 to the season's end
(2027-02-24), 952 reads.

## The schedule
The task `ArtifactsMMO board watch`, for the current user: every 2 hours from the next even UTC hour (written as local
time with its UTC offset, so it stays on even UTC hours through a daylight-saving change), indefinitely; run as soon
as possible after a missed start; starts and keeps running on battery; stopped after 25 minutes; a second instance is
not started while one runs. Its action: `C:\WINDOWS\System32\wscript.exe //B //NoLogo
"<project>\scripts\board\run.vbs" "<node.exe>"`, working directory the project root, node.exe's full path resolved at
registration. **It runs only while the user is logged on** (Interactive, not elevated; a locked screen is fine, a
sleeping PC is not — it catches up on wake, and the guard keeps the catch-up and the next start from both reading).

Register (or re-register, e.g. after a reinstall or after node moves to another folder), from the project root:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\board\register.ps1
```

Remove:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\board\register.ps1 -Remove
# or: schtasks /Delete /TN "ArtifactsMMO board watch" /F
```

Look at it, run it now (the guard still applies), see its last result:

```powershell
schtasks /Query /TN "ArtifactsMMO board watch" /V /FO LIST
schtasks /Run /TN "ArtifactsMMO board watch"
```

What `register.ps1` runs (the values resolved when it runs):

```powershell
$action = New-ScheduledTaskAction -Execute "$env:SystemRoot\System32\wscript.exe" `
  -Argument '//B //NoLogo "<project>\scripts\board\run.vbs" "<node.exe>"' -WorkingDirectory '<project>'
$trigger = New-ScheduledTaskTrigger -Once -At <the next even UTC hour, local> -RepetitionInterval (New-TimeSpan -Hours 2)
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries `
  -ExecutionTimeLimit (New-TimeSpan -Minutes 25) -MultipleInstances IgnoreNew
$principal = New-ScheduledTaskPrincipal -UserId <DOMAIN\user> -LogonType Interactive -RunLevel Limited
Register-ScheduledTask -TaskName 'ArtifactsMMO board watch' -Description '…' -Action $action -Trigger $trigger `
  -Settings $settings -Principal $principal -Force
```

`run.vbs` is VBScript (Windows Script Host). Windows 11 24H2 made VBScript an optional feature that Microsoft plans to
remove; on Windows 10 it is part of the system. If it ever goes, the action can be `conhost.exe --headless "<node.exe>"
"<project>\scripts\board\watch.mjs"` instead.

## The seasons (S10-14)
`season.mjs` gives each read its season: its own `GET /` (the line's `season`), else that of the line before it that names
one, else 9 (the reads before task 092b). A season's day 1: season 9's is the planning chat's 2026-10-31 (the server's
`start_date` says 10-24, a week before the first achievement on the whole ladder, 11-01), every later one's its own
`start_date`. `derive`, `roads` and `counters` treat each season as its own dataset (the newest by default,
`--season <n>` another): season 9's stays in `logs/board/{derived,roads,counters}`, a later season's goes to
`logs/board/s<N>/{derived,roads,counters}`. The raw reads stay in `logs/board/<day>/<HHMM>Z/` whatever their season. A read
whose raw folder is gone stays in its season's dataset by its derived and counters files (a scratch copy of the newest
days). The page opens on the newest season and links to the one before (`index.html?season=<n>`).

## The dataset and the page (task 034)
`npm run board:view` = `node scripts/board/derive.mjs`, then `node scripts/board/roads.mjs` (a failure there is printed and
the build goes on), then `node scripts/board/view/build.mjs`. Offline, no request; the raw reads are only read. Everything it writes is under `logs/` (gitignored):
- `logs/board/derived/reads/<day>-<HHMM>Z.json` — one file a whole read (every picked account's characters came back,
  `accounts === picked`, not stopped, 90 minutes after the read kept before; 024's reads of 11-22 and 11-23 first):
  what changed since the read before, codes through a dictionary (the format: `derive.mjs`'s header). A read already derived is
  not opened again; a missing or older-format file makes it and every later one derived again (`--all`: all of them).
- `logs/board/derived/data.js` — the page's data (the files in order and the catalog's names for their codes), a script.
- `logs/board/derived/summary.json` — for the planning chat: a day a row for every account and character (levels, XP gained,
  hours by monster, the set worn longest, points), at most 1 MB (the oldest days are left out first; `from` says where it starts).
- `logs/board/view/index.html` — the page: double-click it (Chrome, `file://`, no network). S10-14: `seasons.js` lists the
  seasons shown; the newest's data is `data.js` and `roads.js`, the one before's `data-<n>.js` and `roads-<n>.js`. Five views: everyone, an account,
  a level, two accounts side by side, and the roads (task 085b); the state is in the URL's `#…`.
- `logs/board/view/roads.js` — `logs/board/roads/roads.json` as a script, loaded when the Roads view is first opened (none
  when `roads.mjs` never ran: the view says so). 2.8 MB on 123 reads, 8.2 MB on 085's synthetic season (1,100 reads).

The Roads view draws `roads.mjs`'s rows and computes no number of its own: (1) the race — a line a character, its level from
a start to 50 against the hours since the start or the season's day, ours bold, the accounts of the fastest third by the
track's rate (accounts.csv's `third_cb3`, `third_skill`) blue, an open road ending hollow at its hours so far; (2) the fleets'
map — an account a row on the season's days (the days before the watch drawn narrower), its combat and skill milestones at
their level's height, its points checkpoints as ticks, and `order.csv` under it; (3) a band — every character's hours, the
thirds' edges (`bands.csv`'s `third`), the thirds' time shares and the other features from `styles.csv`, the ten fastest;
(4) a checkpoint — the accounts that have it, the board's median and best quarter (`ours.csv`) on top; (5) `accounts.csv`,
the watch or a week, and a scatter of two of its columns; (6) ours, as `roads.md` prints it. Grey is thin.

`run.vbs` starts the same steps after each read without waiting for them (`derive && (roads & counters & build & book)`),
so a failure there changes neither the read nor its exit code, and a failed `roads.mjs` or `counters.mjs` still leaves the
page built; the book (S10-15) comes last.

## The roads (task 085)
`npm run board:roads` = `node scripts/board/roads.mjs [--to <day>/<HHMM>Z] [--no-interp] [--home <dir>] [--season <n>]`. Offline, plain Node, nothing of
`src/`. It reads `logs/board/derived/reads/*.json` (running `derive.mjs` first when the newest whole read has no file)
and the catalog in `public/data/`, recomputes everything (0.6 s on 122 reads; 3 s on a synthetic season of 1,100 reads
and 80 accounts) and writes `logs/board/roads/` (gitignored): a CSV a table, `roads.json` (the same rows: `tables.<name>
= { cols, rows }`) and `roads.md` (the summary tables). No clock but the newest read's: two runs give the same bytes.
`--to` cuts the reads after that read; `--no-interp` takes a level's time as the first read at or above it.

| Table | A row |
|---|---|
| `levels.csv` | a character, track and level walked from 20: entered, left, wall and active hours, XP an active hour, ends, `res_h`, `hole_h`, where it stood, the character and account at entry |
| `bands.csv` | the same a band of five levels (20–25 … 45–50): its place among the complete rows and its third, the places in the order first used, the weapon in and out, the share of hours by kind |
| `checkpoints.csv` | an account at the top fighter's 35/40/45/50, the third fighter's 40/45/50, the points' 30…80: time, season day, source, the fleet's state |
| `milestones.csv` | an account and milestone (the 1st/3rd/5th character at combat 30…50, the best of each skill at 30…50, every achievement): time, source, its number in the account's order |
| `order.csv` | a milestone: accounts, median number and season day, for all and the fastest third |
| `accounts.csv` | an account for the whole watch and a season week: points (and a day), XP a day, hours by kind, tasks, favors, event kills, raid reads, food, its style; on the watch row its third by each account outcome (`third_points`, `third_cb3`, `third_skill`) |
| `styles.csv` | an outcome (a band's wall hours, points a day, the top three's combat XP a day, skill XP a day) and a feature: its median or share in the fast, middle and slow thirds |
| `ours.csv` | this fleet's every band beside the fastest third, then every checkpoint an account has: ours (empty where not yet) beside the board's median and best quarter |

Definitions (the same as `roads.mjs`'s header):
- **Tracks**: combat and the eight skills. A level comes from the total XP by derive's curve.
- **An interval**: two consecutive reads of a character. Over 6 h it is a hole: its XP counts, its hours are kept apart
  (`hole_h`), nothing is said about where the character stood.
- **The time a level was reached**: interpolated by XP inside the interval that crossed it (`--no-interp`: its end).
  `res_h` is the longer of a row's two crossing intervals, so a row timed across a hole shows. At 50 the XP stops at the
  cap, so an interpolated 50 is its interval's end; an achievement (`novice`, `adept`, `grand_master`) dates the first
  character's 10, 25 and 50 exactly.
- **A row's ends**: `complete`, `open-left` (already there at the first read), `open-right` (still there at the last),
  `open-both`. An open row's `wall_h` is its hours seen so far; open rows are never in a median of hours, which always
  says its rows and the rows still inside.
- **Active hours** in a track: the hours of the non-hole intervals that gained XP in it; an interval with XP in several
  tracks is split evenly, one with none is "none". Kinds: combat = fight; mining, woodcutting, fishing = gather (smelting
  and planks included); the five crafts = craft (alchemy's herbs included).
- **Where it stood**: 034's rule (the monster of the tile at the interval's end, else its start, else the one kill
  counter that moved where it was the account's only fighter); for a skill, its resource or workshop at the end, else the
  start. `?` = none of these.
- **The character at entry**: the first read at or above the level. Gear: the nine slots weapon … amulet, an empty one
  as level 0; `gear_gap` = combat level − their mean; food = a cooked food among the bag's five largest stacks.
- **Shape** (034's rule): a character 12+ combat levels under the top makes "fighters and workers", the fighters within
  8 of the top; else "even". A gear craft's holder leads the account's next character by 5+ levels: "one each", "one for
  two", "one for three", else "spread".
- **Before the first read**: a checkpoint or milestone is dated by an achievement where one does (points by the
  achievements' completions), else `before` (no time, no number, no state). Season day 1: `season.mjs` (above: the
  seasons; `roads.md` prints it beside the server's `start_date`).
- **Thirds**: a band's complete rows by wall hours, the accounts by a watch rate; an open row whose hours so far pass the
  slowest third's edge counts in the slowest third; a third under 8 rows is `thin`. `gap_sd` = (fast − slow) ÷ the
  standard deviation of all rows (a share: fast − slow) ranks the features; it tests nothing.
- **This fleet** (`alverus`) is `me = 1` in every table.
- **The leaders' list** (S10-14), `logs/board/leaders.json` = `{ season, built, accounts: [{ account, why }] }`: the
  accounts of the fastest third by each watch rate (`accounts.csv`'s `third_points`, `third_cb3`, `third_skill` = 1),
  the newest read's top 20 by points, and `alverus`. Rewritten after each run (not under `--to`) from the season's own
  reads; `built` is the newest read. At a season change the last list of the season before stays as it is until the
  new season has 7 days of reads; a run of an older season never replaces a newer list.

## The counters (task 092)
`npm run board:counters` = `node scripts/board/counters.mjs [--home <dir>] [--season <n>]`. Offline, plain Node, nothing of `src/`. It takes every read
folder that holds counters apart once into `logs/board/counters/reads/<day>-<HHMM>Z.json` (a character's counters changed
since its read before; a file already there is not opened again in the raw read), then reads the characters' XP from
derive's files and the catalog in `public/data/`, and writes `logs/board/counters/` (gitignored): a CSV a table,
`counters.json` (`tables.<name> = { cols, rows }`: the totals, the crafts and the rates; the days and the intervals only
in their CSVs — 1.6 MB on 092's synthetic season of 1,000 reads, 93 MB with them) and `counters.md` (who answers, the
crafts at 45+, the pace; at most 60 KB; its header prints day 1 and the server's `start_date`). No clock but the newest
read's: two runs give the same bytes. Definitions: its header.

| Table | A row |
|---|---|
| `totals.csv` | a character and code (kind monster, resource, item, action, deaths): the newest count, the catalog's level and skill, the first read that held it |
| `days.csv` | a character, UTC day and code: the day's gain (a counter that falls counts again from 0, `reset` = 1) |
| `crafts.csv` | a character, craft skill and decade of the item's level (`refine` for mining and woodcutting): items made, recipes, the top three and the top's share; its level in the skill |
| `rates.csv` | a character: season days, seconds an action, a day: fights, gathers, crafting actions, items made, recycles, uses, rests, moves, bank actions, tasks done and cancelled, offerings, exchange buys and sells, items given and received, raid fights, deaths; rests a fight, items a crafting action |
| `intervals.csv` | a character and two consecutive reads with its counters: hours, XP gained in the nine tracks (derive's, where both reads are derived), fights, gathers, crafts, deaths, and the gains by code |

## The book of the day (S10-15)
`node scripts/board/book.mjs [--home <dir>] [--season <n>] [--to <day>/<HHMM>Z] [--stage <file>]`, run by `run.vbs` after
each read (1.3 s on season 9's 396 reads). S10-12's season book (`scripts/season/book.mjs`, a study of season 9 run by
hand) rebuilt from the season's own reads, with this fleet beside it. Offline, no request; it writes only
`<dataset>/book/` (season 9's `logs/board/book/`, a later one's `logs/board/s<N>/book/`) and never `stage.json`. No clock
but the newest read's: two runs give the same bytes. Definitions and `book.json`'s shape: its header.

| File | What it is |
|---|---|
| `day.md` | The page, at most 200 lines and 25 KB, for a session that knows nothing else: where we stand, the road to the next milestone and the one after, that road as a stage, the news, each shape's milestones, ours |
| `book.json` | The same in S10-12's shape, `v` 2 (its header lists what changed from the study's `v` 1) |
| `next-stage.json` | `{ built, milestone, reference, stage, against }`: the next road as a stage of `stage.json` and, field by field, what it and the stage in force hold |
| `days/<UTC day>.md` | The day's last page, kept |

- **A milestone**: an account's first character enters combat 5, 10, 15 … 50, or the cap; its band is the road to it.
  The day it was entered: dated by `novice`, `adept`, `grand_master`, else interpolated by XP between the reads.
- **The read accounts**: every account the season's reads hold, less ours. **The reference**: their fastest quarter (at
  least 5), by the mean rank of the days to the three newest milestones half of them have entered (none yet: by the first
  character's combat XP). The page names its accounts and the rule in force.
- **A row**: the reference accounts of one shape (034's rule, at the milestone's own read) that have entered it, from the
  first one; `†` under 5. Its values come from the reads (the state at the milestone's read; the fighters' intervals in the
  band for the XP sources by hours, the set, what they carried; the members' counters around the band for the kills, a
  day's actions and the recipes trained); where no read holds them, the study's bounds (`≤`, `≥`), the slower accounts'
  reads in brackets and the kills placed by the lowest-first rule.
- **The stage's words**: the next milestone's row of our shape at the newest read — `fighters`, `crafts`, `gathering`
  (medians), `pieces` (a third or more of the row's fighters on this road or the next, and at least two of its accounts:
  a row of one account lists none, the engine's own, and the page says so), `achievements` (new by it), `train` (the
  recipes making half of the members' items, at most three) — against the first stage of `--stage` (default the project's
  `stage.json`) whose number our top fighter has not reached: its `fighters`, or in a `"v": 2` file its `until.level` (not
  a skill's). A stage that ends by another kind of `until` is in force while it is the first; past a v2 file's last stage
  none is (the page says so), past season 9's the last stands. A code the catalog does not know is printed and kept out of
  the stage. `npm run plan -- apply` puts it into a v2 `stage.json` through the gate (`docs/arch/outlook.md`).
- **The news**: the season's firsts among the read accounts in the 24 h to the newest read (a track's highest level, an
  achievement, a wearable, a monster or resource tile, an item made, a raid's ladder, an event, an unknown code), at most
  30 lines, the levels and the achievements first.
- **Season 9's reads** test it from 30 to 50 only (the watch began on day 23); `rehearse/rehearse.mjs` plays ten days of a
  season from level 1 on the mock (S10-15's report).

## The API: what is public (S10-14)
Every public GET of the OpenAPI document (`https://api.artifactsmmo.com/openapi.json`, 12-27) that shows other accounts or
the world. The bucket was measured on the paths marked ✓ (above); the others are as the docs say. "Proposed" is not read.

| Path | Read by | Bucket | What it tells about the leaders |
|---|---|---|---|
| `/` | the watch, every read | data | the season (number, `start_date`), the online count, the version, the community event |
| `/leaderboard/accounts` | the watch, every read; the service daily (`leaders.ts`) | data | each account's position, points, `member`, gold: the pick |
| `/leaderboard/characters?sort=` ✓ | the watch: combat every read, the eight skills daily | data | 1,000 characters a track, levels and XP of all nine tracks and gold: many more accounts than the pick, every two hours |
| `/accounts/{a}/characters` ✓ | the watch, every read; the service daily (`leaders.ts`) | account | every character: levels, XP, combat and elemental stats, effects, every slot (rune, bag, artifacts, utilities), inventory, task, position |
| `/accounts/{a}/achievements` ✓ | the watch, every read; the service daily (`leaders.ts`) | account | each achievement's objectives and `completed_at`: when points came, kill and task counters |
| `/accounts/{a}` | the watch, the day's first read | account | the card: `member`, status, badges, skins, points, `banned` |
| `/characters/{name}` ✓ | neither | data | one character, the same body as its account's list |
| `/characters/{name}/stats` ✓ | the watch, members' characters every read | data | lifetime counters: monsters, resources, items crafted by code, 33 action kinds, deaths (members only; 404 otherwise) |
| `/characters/active` | the watch, every read | data | who is online, and where |
| `/raids`, `/raids/{code}` | the watch daily; the service daily, every 5 min around a raid | data | the raids and their schedules |
| `/raids/{code}/leaderboard` | the watch, every read | data | each account's raid points |
| `/events/active` | the watch, every read; the service every 5 min | data | the events up and where: what a leader's characters may stand on |
| `/grandexchange/stats` | the watch, every read | data | the exchange's size: items listed, orders, the last 24 h's and 7 d's trades |
| `/grandexchange/orders` (`code`, `account`, `type`) | the service, by code | data | open orders, each with its `account`; proposed: `?account=<a>` for each leader, what it sells and buys now |
| `/grandexchange/history/{code}` (`account`) | the service, a code's trades at most hourly | data | each trade's `seller`, `buyer`, quantity, price, time; proposed: a leader's trades by code |
| `/grandexchange/orders/{id}` | the service, its own orders | data | one order |
| `/seasonal_offerings` | the watch, daily | data | the day's offerings (season 9's altar) |
| `/season_rewards`, `/skins`, `/gems_shop/` | neither (`/season_rewards` once by S10-04) | data | the reward track, the skins, the shop: nothing of an account |
| `/achievements`, `/badges`, `/effects`, `/events`, `/items`, `/maps…`, `/monsters`, `/npcs…`, `/resources`, `/tasks…` | `scripts/fetch-data.mjs` (the catalog in `public/data/`) | data | the world's content, nothing of an account |
