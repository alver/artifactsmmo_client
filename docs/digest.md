# The digest

A UTC day of the journal (`docs/journal.md`) in one small markdown file, for the planning chat, which reads files and
runs nothing. `scripts/digest.mts` writes it every hour from the scheduled task `ArtifactsMMO digest`
(`scripts/digest/README.md`), no part of the service: it is written while the service is down too, and says so. No
request to anything, no `.env`; it writes only under `logs/digest/`, each file through a `.tmp` and a rename.

```
npm run digest -- [--day <YYYY-MM-DD>] [--rebuild] [--dir <logs>] [--out <dir>]
```
`--day` writes that day's file again; `--rebuild` every day and every row again; `--dir` the logs to read (default
`logs`), `--out` where to write (default `<dir>/digest`).

## The files (`logs/digest/`)
| file | what | written |
|---|---|---|
| `<YYYY-MM-DD>.md` | a day, at most 12,000 characters | today's at every run ("so far, to hh:mm"); a past day's by the runs after 00:00 UTC until every step begun in it has ended (at most 6 h), then left alone |
| `days.md` | the pace and a row a day, at most 10,000 characters | every run |
| `days.json` | the rows of `days.md`, a day each; a whole day's is computed once | every run |
| `needs.json` | each asked piece: since when, the last sight, its `waits` | every run, from a status not seen before |
| `runs.jsonl` | a line a run: `start`, `sec`, `files` (bytes), `error` | every run |

A file over its budget is a failed run: a table that does not fit keeps its top rows and ends "… and N more"; an empty
one is "none".

## A day's file
1. **Head.** "**DOWN since hh:mm**" first when the status is more than two minutes old (today's file). The runs (id, the
   commit's first 7, from, to) and the minutes down: the day's time no run covers, a run lasting from its first to its
   last record or raw line (the status's run to now while the status is fresh); time before the journal's first record is
   not counted; a run the supervisor killed hung (task 126, its `hang` record): its last beat → the kill, in whose decision.
   The game's outages: the journal's `hold` records (who, from, to, the status), or for a day with none the
   raw log's holds (`queue: network trouble — retrying in 60s`); a gap over 3 min ends one; their minutes and the answers
   that held them (a record each, or the raw log's answers); the client's retries of the day from the raw log, by kind
   (`network`, a bad answer's status, `not JSON`: an older client's page read as no JSON) with their first and last
   minute; the pauses and the server errors.
2. **The fleet.** Points from the day's World (`logs/world/<day>.json`) to the next day's (today: the status); the
   achievements. The bank's gold the same way, in (fights' gold less bags opened in them, merchants' purchases, bags,
   achievements) and out (the exchange, merchants, expansions, fares), and what the records do not split. Then the day's
   gold against its ceiling (`src/lib/goldday.ts`: "the day's gold: N of M — fares a, the exchange b, merchants c; the raid
   d; an expansion e; a backpack f; the stage's purchase g", the last four outside the ceiling; M today from the status, else the day's World's
   `config.goldDay`; "(no ceiling)" at 0; S10-22: with a v2 budget's `day` written, "the day's gold (the budget's day): …", one sum
   with the raid's, the backpack's and the stage's inside — the status's `all` today, else the day's World's top budget). The bank's
   slots, the next expansion, the stage and its change (a v2 file's with its `until`); a v2 file's "lines ended: …" and "set aside,
   the engine's own: pieces · helmet 6.2 h, ⚑ train · gearcrafting 24.0 h" — the hours in the day each row stood set aside, to its
   `narrowed` record of the same run, else that run's last record; ⚑ once it has stood 24 h (`docs/arch/planner/stage-v2.md`).
3. **Each hero.** Role and lanes; combat's and each lane's level start → end (the Worlds; today the status). XP by skill
   (the meter; the offerings' part named apart, ", of it offerings N", from their `int-end` meters); a fighter's combat XP an hour of fight+rest+eat and of the day's hours, a worker's lane XP an hour of the
   hours of its steps that gave it XP (0.1 h at least) and of the day's. The metered hours and the meter's groups in
   percent. S10-03: "moved nothing asked: N h — the three largest rule · target" — its metered hours classed `none` (below),
   ⚑ **nothing asked** at 3 h or more in the day (today: so far). The steps by rule and target (the six largest by hours
   run). What it is on (today: the status's queue head).
4. **Fights.** A row a hero and monster, from the kill steps' ends (`fight`): the forecast's win rate and seconds a win
   (weighted) against what was won and run, XP a fight, XP an hour of the steps' running hours. Then a line a raid window of
   the day (its `raid` record): its fights won, its parties, the seconds its fights waited past the slowest member's cooldown
   (`waited`) and the fights a loop with no wait fits (`fit`).
5. **Trouble.** The steps' ends by `how`; blocks, flaps, stalls, `nostep`, `defect` (with its target), `hang` (in whose decision, the loop's function, the
   last beat and the kill), `wedge` (who stood since when), stopped queues, `slow`, pauses, server errors (a timer's own catch among them), removed interrupts: the count and the five most frequent lines (numbers aside), the latest's text; a
   flap of the ceiling says how many targets it held, a spin "spinning"; S10-03: a `spin` record (two actions looping with no
   unit) is a row of its own.
6. **Asked longest.** Below.
7. **The market.** The exchange's purchases (`spend` `market`: code, units, price, the step's parent; a bid's fill aside),
   the gold against the day's purse, the refused orders; the bids (task 089: each `market` `bid`, `filled`, `cancelled`,
   `not placed` of the day, what stands now and the gold it locks); the offers (task 100: one line — each `market` `offer`,
   `filled into`, `sold`, `not offered` of the day, the gold they brought in, ours standing now); S10-03: "held by a cap or a
   reserve" — the day's `held` records by their `by`, and their codes; the five most wanted by hours saved.

A meter's record (`end`, `int-end`) belongs to the day its step began (an end with no step: its `wall` before it; an
interrupt: its `s` before it). S10-03: a re-attached step's meter is its partial end's and the last `tick` of each run before
it (`scripts/journal-read.mts withTicks`).

**What a meter moved** (S10-01's classification, `scripts/journal-read.mts classifier`, as `scripts/season/hours.mts` reads
it): `level` — XP in a skill the stage in force asked of that hero (a fighter's combat under the stage's `fighters`, a lane's
skill under its `crafts`/`gathering` number; with no stage, combat and its lanes; a worker's `lone` step its combat);
`objective` — a listed achievement its target or its why names; `need` — a rule of `NEED_RULES` (a piece, a tool, a training,
the kit, the kitchen, a bought need, a boss), an interrupt but an offering; `objective` too — a task's hours (`src:tasks_coin`)
while the day's World holds an achievement of tasks done open (`tasks_coins_fan`, listed or not: its count moves with them;
the whole days' rows kept from before stay as they were); `none` — the rest: work that moved nothing asked.
The stage in force is read from every day's `stage` records. A step's rule is its record's `rule` (the status's `step.rule`); a record without one (before
task 065) has it read from its `why`'s lead-in (`digest.mts LEADS`, one a rule of `decide.ts ORDER`; a fighter at the cap's
"fighter, at the cap: …" by its own rule — `kit`, `objective`, `train-kill`, `gate-gather`, `task`, and its `first`,
`market` and `party`); a why that matches none — the tidy, a why before task 028 — is "other".

## `days.md`
1. **The pace.** The stage in force (the status's; with none, `stage.json`'s first stage some fighter has not reached),
   the days to the config's deadline. A fighter a row: level, the stage's `fighters`, XP left to it, XP a day (the mean
   of the last three whole days, from the Worlds' XP), the days at that pace and the day it lands. A named skill a row
   the same way.
2. **A row a day**, newest first: the last 14 whole days and today; older days a row a week, as means. Metered
   hero-hours of 120, minutes down, restarts, each fighter's level, combat XP gained and XP an hour of fight+rest+eat,
   each named craft's level, fights won/lost (a party's fight on each member's meter), points, the bank's gold, free slots,
   S10-03's `none` (the fleet's metered hours that moved nothing asked; "—" for a whole day's row kept from before it),
   blocks, the meter's `wait` in percent (a party member's fights are its own, not `wait`: `docs/journal.md`).
   Today's XP is the day's World plus the meter's XP since, held inside the status's level.

## Asked longest
A need is a stage piece with someone in `asked` (the status's `stage.pieces`), or a tool or a bag the road asks (its
`stage.asks`, "<code> (tool)"), by code. `needs.json` keeps its first
and last sight and its `waits`; a need no longer asked is dropped; a status already seen (the same `t`) changes nothing.
Its age counts from the first sight: "≥ N" for a need the digest's first run already saw. The work on it: the `step`
records since then whose `target` or `parent` names its code (and whose `for`, if any, is one it is asked for) — steps,
hours run, the last one's time. The oldest first, at most 15. With a missing or stale status the last list seen stands,
with its time.

## The check
`npm run check -- digest` (`scripts/check-digest.mts`): `journal-2026-01-15.jsonl` with a made-up status, two Worlds, a
raw log and a day before it, in a scratch logs directory (never `logs/`). The day's file and `days.md` are the ones it
holds (`scripts/fixtures/digest/`; `AMMO_CHECK_RECORD=1` writes them anew — after reading the difference) and inside
their budgets; a torn last line changes nothing; a second run 20 s later changes only "written"; a stale status gives
"DOWN since"; a need asked on two runs a day apart is 1.0 d old and one no longer asked is dropped; a day of 300 fights
fits by "… and N more"; every rule of `LEADS` is one of `decide.ts ORDER`, and `ruleOf` reads the planner's lead-ins (a
capped fighter's by their own names); a
day with `hold` records, steps' `rule`, a worker's 0-XP hunt, an offering's XP, a spin, a `hang` and the status's tools reads them; a
made-up day (S10-03) with 4 h of a worker's fallback at its lane's 50 shows ⚑ nothing asked, a step re-attached at a boot
counts its tick and its partial end, a `spin` is Trouble's and two `held` the market's; the raw log's client retries
(network, a bad answer's status, an older client's "not JSON") are counted on the head's outages line with their minutes; a v2
file's day (S10-22) says the stage's `until`, the line that ended, the hours each row stood set aside (⚑ for one standing since the
day before across a restart) and the day against the budget's `day`.

## The marks (⚑)
- **no XP** (Fights): a fighter's row whose fights gave no combat XP (a worker's hunt for a drop is 0 XP by design).
- **under forecast** (Fights): 20 fights or more, and the rate won more than 10 points under the forecast's.
- **no step in 48 h** (Asked longest): asked for two days or more, and no step on it in the last 48 hours.
- **made now, twice** (Asked longest): its `waits` was "nothing: it can be made now" at two sights in a row.
- **nothing asked** (Each hero): 3 h or more of the hero's metered hours in the UTC day (today: so far) moved nothing asked.
