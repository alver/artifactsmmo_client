# The bank watch

Four times a day a scheduled Claude session looks at the fleet's bank and keeps two lists of `stage.json` up to
date: `drop` (what is destroyed) and the current stage's `offers` (what is sold on the exchange). Alex asked for it
on 2026-12-09: he no longer marks anything by hand, and the planning chat is only there when he opens it. This
file is the whole procedure. It is written for a session that knows nothing else about the project.

Nobody is watching a run. Ask nothing. When something is unclear or fails, change nothing, write it into the
log (step 6) and finish.

## What the project is, in five lines
- `G:\alex\projects\artifactsmmo` is Alex's client for the game ArtifactsMMO: a service on his computer plays five
  heroes through the game's API. The planner in it decides every step; nothing is done by hand.
- `stage.json` (watched by the service, read again within seconds, no restart) holds the lists the planner obeys.
  `drop`: codes destroyed whenever they are in the bank. A stage's `offers`: codes sold on the exchange, never
  under their `min`. `sell`: codes sold to the merchants. A code stands on one list at most.
- The bank has a slot a code. Slots are dear (448,000 gold for 20 from the second expansion on), so what the
  road needs nowhere must not sit there. The engine itself keeps a listed code while a need of the decision asks it.
- `docs/state.md` is the project's current state; `docs/decisions.md` the decisions in force.

## Hard rules
1. Use only the `mcp__remote-devices__` file tools on that folder. Write exactly two files and nothing else:
   `stage.json` (through `watch/bank.py apply`, never by hand) and `watch/log/<UTC day>.md`.
2. No source file, no `docs/`, no git, no restart, no command on the computer. No request to the game with Alex's
   account. The one outside read allowed: the public trades of a code, step 4.
3. `.ammo/storage.db` holds the account's token. Stage it, never print or copy its `ammo:v1:token`; the script
   reads only the state key from a private copy.
4. Only additions, only through the script: never remove an entry, never change a `min`, never touch another
   field. At most 8 codes a run. The script refuses what breaks its rules — a refusal is final for that run.
5. A code in `watch/keep.json` is never touched.
6. When the service looks down (step 3), change nothing.

## The run
1. **Stage** from the project folder (`device_stage_files`; the day is the UTC day; list `logs/market` and
   `logs/journal` first and take the last two market files and the last journal file):
   `watch/bank.py`, `watch/keep.json`, `watch/log/<today>.md` (when it exists), `stage.json`, `logs/status.json`,
   `.ammo/storage.db`, `.ammo/storage.db-wal`, `logs/market/<the last two>.jsonl`, `logs/journal/<the last>.jsonl`,
   and `public/data/` `items.json`, `monsters.json`, `resources.json`, `npc_items.json`, `events.json`,
   `achievements.json`, `maps.json`. Keep `stage.json`'s `mtimeMs` from the answer. The staged tree is `ROOT`
   (`/mnt/user-data/uploads/artifactsmmo`, or what the answer says).
2. **Report**: copy `ROOT/watch/bank.py` into a directory of your own and run
   `python3 -I <copy> report ROOT`. An error instead of a report: log its text (step 6), change nothing, stop.
3. **Health**, from the report's first lines. The status older than 15 minutes means the service is not running:
   write "SERVICE DOWN — status last written <time>" as the log entry's first line, change nothing, stop.
4. **Decide** (at most 8 codes, the classes in this order):
   - every `drop-candidate` goes to `drop`;
   - a `check-trades` code (at most 6 a run, the largest order first): read its 7 days' trades with WebFetch,
     `https://api.artifactsmmo.com/grandexchange/history/<code>?size=100` (public, no account). At least 20
     units sold in the 7 days at a median of 10 gold or more: it goes to `offers` with `min` = 75% of that median,
     rounded down. Otherwise: `drop` when its line shows 20 actions a unit or fewer, else leave it. The median is
     by unit, not by trade: every unit sold counts once at its trade's price (a trade of 50 units weighs 50);
   - every other class is left alone. `unneeded-not-cheap`, `kitchen` and `other` are for the planning chat:
     name in the log what is new there since the day's earlier entries.
5. **Apply**, when there is something to add:
   `python3 -I <copy> apply ROOT OUT --drop a,b --offer c:47,d:12` with `OUT` under `/mnt/user-data/outputs/`.
   "refused: …" names one code: drop it from the call, note it for the log, run again. Then put `OUT/stage.json`
   back with `device_commit_files` to `G:\alex\projects\artifactsmmo\stage.json`, `expectedMtimeMs` the value kept
   in step 1. Rejected because the file changed: stage it again and redo steps 2–5 once; a second rejection is
   logged and left.
6. **Log**: `python3 -I <copy> log ROOT OUT "<entry>"`, then commit `OUT/watch/log/<day>.md` to
   `G:\alex\projects\artifactsmmo\watch\log\<day>.md`. The entry, in English, a few lines:
   - the bank (codes of slots, free), the gold, the service's commit and since when it is up;
   - the exchange: what stands, what was sold today, any `not offered`;
   - what this run added and why (the trades' numbers for an offer), what was refused;
   - codes of `drop` or `offers` still banked in two entries running;
   - "For the chat:" anything odd — a block older than a day, under 5 slots free with nothing to add, an
     expansion bought, a class's new code that looks wrong to keep.
7. **Finish** with three to five lines in Russian for Alex: the bank's numbers, what changed, what needs him —
   or that nothing does.

## What counts as worth Alex's attention
The service down; 2 slots or fewer free with nothing to add; the same refusal or `not offered` in two entries
running; a report that could not be made. Say it in the first line of the final message.

## Who maintains this
The planning chat (the project's Claude conversation): this file, `bank.py`, `keep.json`. A rule that looks wrong
is not repaired by a run — it is named in the log under "For the chat:".
