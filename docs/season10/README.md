# Season 10 — the preparation

The preparation chat's file. It is a chat apart from the fleet's planning chat, opened 2026-12-17 and run again at
the end of January and of February 2027. A fresh preparation chat reads this first. It is not about what the fleet
does today: `docs/state.md` is.

## The aim (Alex, 12-17)
- Next season the client runs in the background and moves the fleet along a good road to every achievement, with no
  daily steering by hand. Season 9 was steered once or twice a day through a chat; rules decided earlier were
  forgotten and later held the fleet until somebody noticed.
- Not a full solution now: season 10 brings events and additions nobody knows yet. The base is laid now; what can be
  planned well today is the fleet's road to 50 in combat and the skills.
- Material in hand:
  - the tasks and their reports (118 on 12-17);
  - the decisions' files;
  - the journal since 11-21;
  - the board watch since 11-24: about 70 accounts every two hours, with characters, achievements and their dates,
    members' counters, the ladders, raids and events.
- Means: tasks for Claude Code, and scripts kept for running again as the material grows.

## How this works
- The preparation's tasks are named `S10-NN`, so they never meet the fleet's numbered tasks. They are read-only for
  the engine unless one says otherwise (S10-03 does), and the read-only ones may run in a parallel Claude Code
  session.
- Scripts live in `scripts/season/`. Tables live in `docs/season10/own/` (this fleet's season),
  `docs/season10/board/` (the board) and `docs/season10/s9/` (season 9's last read). Each script runs again on newer
  data and writes the same files.
- The live engine and `stage.json` are the planning chat's. A preparation task that changes `src/` runs in turn with
  the numbered tasks, never beside one.

## What December found (S10-01, S10-02)
- **The season was lost in days 1–21, not after.**
  - The first character reached 25 on day 21; the board's median did on day 12, its fastest quarter on day 9.
  - From 25 to 50 it took 14.3 days, the fastest of 26 accounts (uaprsf 15.6). These were levels the board had
    already walked, with its tables and its market in hand.
  - The current engine has never played levels 1–20, an empty bank or an empty exchange (`own/never.md`).
- **The second leak was at the cap.**
  - Of 369 hero-hours that moved nothing asked, 347 came after 12-04.
  - The costliest rule that turned was "workers not levelled in combat": 193 h, their lanes already at 50.
- **Of 3,135 hero-hours (11-21 → 12-17), where the losses went** (`own/cost.md`):
  - to rules that turned: 571 h (18%);
  - to defects: between 35 and 385 h, open because 351 h were lost to the meter at restarts;
  - to waiting: 204 h.
  - A `season` rule stood a median of 15 days. "Nothing bought for potions or food" collected 11 exceptions.
- **The board's pace** (`board/pace.json`, fastest quarter): the first character at 25 by day 9, 30 by 11, 40 by 21,
  50 by 36; 25 points by day 13, 50 by day 24. The best had the first character at 50 on day 24.
- **The opening as the board played it** (`board/opening.md`):

  | levels | monsters |
  |---|---|
  | 1–10 | chickens (the feather_me_impressed achievement, day 4) |
  | 11–15 | green and yellow slimes, sheep |
  | 16–20 | mushmush, cows, red slimes |
  | 21–25 | highwayman, flying snakes, wolves |
  | 26–30 | skeletons, pigs, corrupted ogres |

  Two or more characters took a gathering skill to 30 in most fleets. Cooking and alchemy reached 50 before the
  first combat 50.

## The sessions
| when | what |
|---|---|
| December 2026 | Done: S10-01, S10-02. Running: S10-03 (the records the review lacked, the "moved nothing asked" signal in the digest; restart), S10-04 (season 9's last read, as insurance). |
| end of January 2027 | Re-run the scripts on six more weeks, now with S10-03's records. The opening book's first draft as data. A season-from-zero scenario in the harness: levels 1–25 from an empty bank. The registry of rules with conditions instead of dates, seeded from `own/rules.json`. The season-10 announcement, if it is out. |
| end of February 2027 | Freeze the opening book. The watch's day-1 mode (S10-02 E 1, 3, 4). S10-04's read again, in the season's last 48 hours. The day-0 checklist. |

## Decided
- 12-17 (Alex): the scripts over our own material and the board are written now. The data collection is not rebuilt
  now: the watch already reads what is needed, and its day-1 mode is February's work.
- 12-17 (the chat, Alex told): the costliest rules did not linger forgotten in the documents. Their condition expired
  (a lane at 50, a fighter at the cap) while they went on steering. So January's rules registry ties a `season` rule
  to a state condition, not a date, and the first watchdog is the hours that moved nothing asked.
- 12-17 (Alex): S10-03 — the records (the meter across a restart, refused candidates, held purchases, a rest's cause,
  a party's wait, the stage's changes, loops) and the digest's "moved nothing asked" line. It changes `src/`, needs a
  restart, and runs in turn with the numbered tasks.
- 12-17 (Alex): S10-04 — season 9's last read (every ranked account's dated achievements, every member's counters, the
  skill ladders, the catalog; about 2,300 public requests) now, and again before the reset.

## Open
- The fleet's shape from day 1. Of the 16 accounts whose third character was at 50 by day 45, 12 are even fleets and
  4 are fighters-and-workers; how they started is not dated. The outside research proposed three fighters and two
  workers. To decide in January.
- A month of membership for the beta server's week before season 10, the only rehearsal on the new season's data:
  Alex's call, asked in February.
- The outside research of 12-17 (season mechanics, XP formulas, other players' clients) is in the Claude project's
  documents, not in this repository.
