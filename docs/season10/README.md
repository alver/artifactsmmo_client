# Season 10 — the preparation

The preparation chat's file. It is a chat apart from the fleet's planning chat, opened 2026-12-17. Since 12-18 it is
a standing line of work (a task every few days), not a monthly visit. A fresh preparation chat reads this first. It is not about what the fleet
does today: `docs/state.md` is.

## Where the line stands (01-01)
- **The plan**: season 9's engine plays season 10. The fleet watches the fastest fleets and repeats their steps a day
  or two later (Alex, 12-22). The file that steers it gets a second reading, in which a line prefers and does not
  forbid (Alex, 12-27; S10-18's design, `plan-file.md`).
- **Done**: the watch from day one (S10-14), the book of the day (S10-15), the opening played in the model (S10-16,
  S10-16b), the home on the sandbox (S10-17), the plan file: its design (S10-18), its second reading (S10-19), its
  budget (S10-20), its gate and the opening's file (S10-21), its records and card (S10-22).
- **Written, to run on any day**: S10-23, the applier. The sandbox's opening does not wait for it.
- **01-04, Alex's hands**:
  1. buy the membership;
  2. log in at play.artifactsmmo.com with the Sandbox server chosen (the login screen's bottom left: the game's
     page on the sandbox), and paste the sandbox's token after `TOKEN=` in
     `G:\alex\projects\artifactsmmo-sandbox\.env`;
  3. double click `scripts\sandbox\start.cmd` there; the page is http://localhost:5174/.
  The start brings the home to `rework`'s top and copies the opening's file itself. Where the token is shown, the
  game's pages do not say.
- **01-04, the chat**: it asks for the folder `G:\alex\projects\artifactsmmo-sandbox` (read) and reads there the
  status's `stage.plan`, `stage.ended` and `gold.day`, the journal's `stage` records and the raw log. The home has
  no digest task.
- **The sandbox's first days**: the levels 1 to 20 the client never played, the bank at 50 slots, the first
  expansions' prices, a thin exchange, against the model's days (the 1st at 10·20·30 on days 1.6·3.7·8.0). What
  breaks is repaired in the `season` copy, ahead of anything else.
- **After the sandbox's opening**: what it showed against the model, the engine's repairs that are real, and
  `src/plan/s10/` removed.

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
- Since 12-23 (W-01, `docs/process.md`) an `S10` task runs in the `season` copy
  (`D:\Herdr\worktrees\artifactsmmo\season`, the `task` skill), beside the fleet's task in `fleet`. It reaches the
  live folder only by `npm run land`. The two copies' gates and day-0 runs wait for each other.
- Scripts live in `scripts/season/`. Tables live in `docs/season10/own/` (this fleet's season),
  `docs/season10/board/` (the board) and `docs/season10/s9/` (season 9's last read). Each script runs again on newer
  data and writes the same files.
- The live engine and `stage.json` are the planning chat's. A preparation task that changes `src/` runs in turn with
  the numbered tasks, never beside one.
- The season core (12-18): a new decision core beside season 9's, in `src/plan/s10/`. It shares the runner, sync,
  the journal, the fight, the catalog, gear from the bank, the harness and the forward model. `stage.json` names which
  core plays (`s9` by default). Its design is `docs/season10/design.md` (S10-06), reviewed before any code.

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

- **The request budget** (S10-14, measured 12-27 with no token; `scripts/board/README.md`):
  - Every `/accounts/{a}/…` path answers a limit of 300 an hour, but the watch's reads do not count it down (189 in
    one read: 300 → 300). So the watch shares nothing with the service there.
  - The ladders, `/characters/{n}/stats`, the raids, the exchange and the events count against the data bucket: 2,000
    an hour and 200 a minute per IP, shared with the service's public polls. A read takes 124 to 230 of it.
  - The day's first read is about 420 requests in 9 minutes; the others are smaller.
- **Since S10-03** the journal holds `tick`, `step.beat`/`cut`, `held`, `end.fed`/`party`, `stage` and `spin`, and
  the digest has each hero's "moved nothing asked" line (⚑ at 3 h). On 12-17 it was 0.1–0.3 h a hero: the cap's
  leak was closed by then (tasks 107, 115).

- **Day 0 in the outlook** (S10-05, `own/day0.md`; a probe: the model is calibrated on levels 22–50 and has no bank
  slots, market or offerings). The code as it is, with no stage, plays 28 days from level 1 in about 6 minutes, with no
  throw.
  - The default roles reach the first character's 30 on day 8.5, at the board's best pace. Then a wall stands at
    combat 36 from day 13. Nothing past 36 gives XP on the gear the crafts make. `train.ts trainScore` scores a
    training only through a fighter's road with a gate, so once every road "ends at 36" no craft trains (26/31/24).
    The fighters then fall to filler (tasks, algae: about 230 h each to day 28).
  - In season 9 this loop never showed, because `stage.json`'s craft targets and `train` lists (written by hand in the
    chat) did the scoring the engine lacks.
  - An even fleet hits a wall at 30: a fighter holding a craft trains only from the bank, and nobody sources it
    (rule `train`). The engine cannot play the board's most common fast shape yet.
  - Smaller: the fighters wear the workers' tools on day 1 and the tools are remade ×4 (`reach.ts poolOf`); the food
    need is sized to combat 50 (12,571 cooked gudgeon); the bank's 50 slots are full between days 3 and 7; 58k gold
    lies unspent by day 7.
  - `scripts/season/day0.mts` is the opening's regression run: an opening fix is proven by re-running it.

## What the book found (S10-12, `book.md`)
- **The reference** is the board's fastest quarter: 16 of 62 accounts, 6 even fleets and 10 of fighters and workers
  (the shape at their first read). The book gives each milestone (10, 20, 25, 30, 35, 40, 45, 50, the cap): the levels,
  the sets, the XP sources, the points and the achievements, each with its count.
- **Their 30, 35 and 40 came before the watch.** They passed them on days 11, 14–15 and 19–21, and the first read is
  day 23. Their crafts there are bounds. The book shows the slower fleets' values beside them, marked apart.
- **`board/walls.md`'s 30 / 30 / 25 is not a first fighter's.** It is the slower fleets' value, and in 10 of its 13
  accounts another fighter already stood past 30. Truly first: 24 / 26 / 22 (3 accounts, day 33).
  - S10-09 to S10-11's craft bar at 30 rested on it.
  - S10-13's bar is the book's less 5: 19 / 21 / 17.
- **Season 9 against the book.**
  - Our crafts at the 1st's 30–40 were level with the book's.
  - We lost days 1–27, 3–5 days a band to 30.
  - Then we were 1–6 days faster than the reference in each band to 50.
- **The book does not know** the sets, crafts and tools below 25, the bank, the gold, or whom a party brings. These
  stay the core's (`design.md` part 13, its last table).

## What the book of the day found (S10-15, `scripts/board/book.mjs`)
- **The page is live**: after every read since 12-27 14:00 UTC, in `logs/board/book/` (`day.md`, `book.json`,
  `next-stage.json`, `days/`); a later season's in `logs/board/s<N>/book/`.
- **Against the stages the chat wrote by hand** (season 9, our roads to 30, 35, 40 and 45):
  - the crafts: the stage was right three times, the page once (jewelrycrafting 31 sufficed for the road to 45);
  - the pieces: the page named the road's own pieces well (to 30), and the next road's a band early (to 40);
  - the achievements: the page lists the reference's next ones, which were often ours already.
- **To repair with the task that applies the page's stage**: a thin next road floods `pieces` (one account's three
  fighters make every piece "a third"); `achievements` should hold only those ours lacks.
- **The page cannot say** the bank, the gold, the trades, or why a fleet chose a piece. Season 9's reads say nothing
  under 25 and little from 30 to 40. `alverus` is no member, so our own counters are empty.

## What the opening's file found (S10-16, `docs/season10/opening/`)
- **A stage file written by rule made the model's opening worse than no stage.**
  - No stage (`defaults`): the 1st at 10, 20, 25, 30 and 35 on days 1.6, 3.7, 5.5, 8.5 and 13, then a stop at 36. The
    board's best, fastest quarter and median are at 30 on days 8, 11 and 15.
  - With the file: the 1st at 10 on day 1.4, then the fighters stop at 18 from day 2.8.
- **Why**: a stage's `pieces` narrows what is asked. The board's most-crafted pieces hold no legs, no boots and no
  early body, so at 18 no listed set wins an XP monster and nobody sources the next armour.
- **What the file cured**: no tool made as a weapon; mining on iron and coal and woodcutting on spruce as the board;
  cooking gudgeon then shrimp; jewelrycrafting on `iron_ring`.
- **The engine's list** (hours in 28 days; none would be felt by the fleet at the cap): no need where no listed set
  wins (1,260 h with the file); an even fleet's crafts unsourced (1,273 h); the wall at 36 in `train.ts trainScore`
  (762 h); no workers' tools while the stage lists no gathering achievement (~190 h); food sized to combat 50 (63 h).
- **The shape**: the model prefers `defaults` (`config.ts DEFAULTS.roles`: two fighters, First and Fifth, and three
  workers), as the board's first read does.
- **The model cannot say**: the starting kit, the 50 bank slots, the exchange and the merchants, the achievements'
  reward items, and fights, rests and food at levels 1–20. These are the sandbox rehearsal's.

## What the rounds on the file found (S10-16b)
- **No file beats no file.** Eight more files were played. The best (a piece for every slot from what the base wore,
  no `gathering`) has the 1st at 30 on day 8.0 against 8.5, but it is behind at the 1st's 25 and far behind for the
  3rd and the 5th, with 34 points on day 28 against 44.
- **From 30, stage 1 as it stands stops the fighters at 30**, whatever the opening: its nine pieces are made of drops
  nobody holds, so no fight is admitted and 1,000 hours go to fallback mining.
- **One line flips a road**: with no `pieces` the wall at 18 stays (the gear crafter follows the stage's fishing and
  the kitchen); an achievement moved a stage later, or `crafts` left out, brings it back.
- **So**: the opening is played with no stage until 30 (the sandbox rehearsal too), and the file's way of working is
  designed again (S10-18).
- **The engine's list now**: no need where no listed set wins (1,000 h); an even fleet's crafts unsourced (1,288 h);
  the gear crafter's tier 3 ranks the kitchen first (385 h, new); no tools without a listed gathering achievement
  (~90 h); food sized to combat 50 (25 h); the wall at 36 (698 h with no file).

## What the sandbox's home is (S10-17, `scripts/sandbox/README.md`)
- **The home**: `G:\alex\projects\artifactsmmo-sandbox`, a clone of the live folder, port 5174, its own
  `node_modules`, `.env`, `.ammo/`, `logs/`, `dist/` and `public/data/`, and no `stage.json`. The page says `SANDBOX`.
- **The address** is `AMMO_API` (`.env` or the environment). Unset, the service is on the live server as before.
- **The sandbox runs season 9** (version 9.1.1 on 12-30): the opening is rehearsed on season 9's rules and content.
  Its limits are its own host's: data 2,000 an hour, actions 5,000 an hour.
- **The start** (`scripts\sandbox\start.cmd`) refuses the live address, port 5173, an empty token and a `stage.json`.
  It makes the five where the account has none (First … Fifth, or one suffix for all with the roles of their places).
  `update.cmd` brings the home to `rework`'s top.
- **A scheduled task** `ArtifactsMMO sandbox` starts it at logon. Until the token is in, each logon shows a window
  with "no token" that waits for a key.
- **Not tried without a token**: where the sandbox's token comes from, whether the names are free there, Reset
  Account, real play.

## What the plan file's design found (S10-18, `plan-file.md`)
- **The wall at 18 is the `achievements` list**, not `pieces`: "to 20" names no combat gate, so past 10 the fighters'
  road asks no gear. **The stop at 30 is the `pieces` list.**
- **With both read as preferences** (17 lines in a patched copy), S10-16's file ends with 46 points against no file's
  44, and no stage to 30 then season 9's stages 1 to 4 (po30n) takes the 1st to 39 by day 28 against a stop at 36.
- **The six points**: a line prefers (held, five fields); the floor (holds by construction; no second solve at each
  decision); the ends (held, three kinds of `until`); two layers in one file, `stages` and `lines` (held); one budget
  (held, not tried: the model has no market and no slots); the gate (changed: it must look past the 1st's next
  milestone).
- **The 41 fields' fates**: 9 as they are, 5 a preference, 12 with an `until`, 13 into the budget, 2 gone.
- **Four phases**, each a task: the second reading; the budget; `scripts/season/plan.mts`, the gate and the applier;
  the card and the records.

## What the plan file's phases found (S10-19 to S10-22)
- **Built, behind `"v": 2`** (`docs/arch/planner/stage-v2.md`, `budget.md`, `docs/arch/outlook.md`):
  - stages and lines end by `until`, the lines lie over the stage in force, `skip`, and five lists prefer (S10-19);
  - the `budget`: `reserve`, `day`, `piece`, `worth`, `free`, an `order` of seven channels, a line's over the top's
    (S10-20);
  - the ratio 1 while a stage's `pieces` stands; `npm run plan -- gate`; the sandbox's start updates its home and
    takes a v2 file (S10-21);
  - the plan's view (`view.ts planView`): the status's `stage.plan`, the journal's records, the digest's lines, the
    card (S10-22).
- **A file with no `v` has not moved** in any of the four: the same roads byte for byte, the same status and card.
- **The opening's file** (`docs/season10/opening/stage.json`) is S10-16b's kept file as v2: four stages to 10, 20,
  25 and 30, then season 9's stages 1 to 4, with the budget and no lines. Day 0, 28 days, `defaults`:

  | file | First to 30 · 35 | Fifth to 30 · 35 | levels | points | the gate |
  |---|---|---|---|---|---|
  | none | 9.1 · 13.8 | 8.5 · 13.0 | 36 · 36 | 44 | — |
  | S10-19's (no stage to 30) | 9.1 · 13.1 | 8.5 · 14.2 | 39 · 39 | 46 | refused: Fifth's 35 |
  | the kept file with `piece` 20,000 | 7.9 · 12.9 | 8.1 · 13.0 | 39 · 39 | 48 | accepted |
  | **the kept file, `piece` left out** | 8.0 · 12.8 | 8.1 · 13.7 | 40 · 41 | 55 | accepted |

- **The budget's seven points** were `piece` 20,000 binding the party's runes: King Slime's plan needs a Healing
  Aura Rune at 25,000, so the party's first kill was not taken on day 5.6. The reader did what the design says; the
  opening's budget leaves `piece` out (the exchange's 20,000 still stands, the runes are unbound).
- **`runes` on the order is worth 0.8 days** at the 1st's 30. The chat's two hand lines (the gudgeon until cooking
  20, the `skip` of amateur_miner) cost a point and three levels: the file has none.
- **The gate's terms hold on the old runs**: every file that stopped at 18 or at 30 is refused on its line.
- **One field names a hero**: stage 4's `party.third`, `"Fourth"`. With suffixed five it names nobody.
- **Not proven by any run**: the model has no market, no merchant and no bank slots. The sandbox shows the first
  expansions' prices (no cap under an order), the tidy and the expansion at 50 slots with `free` 10, and a thin
  exchange (no fair price, so no line bought).
- **What the chat reads** (S10-22's report has each key): the status's `stage.plan` (the stage with its `until` and
  how far, the lines, the rows set aside since when, the budget with the order's due gold), `stage.ended`,
  `gold.day`; the journal's `stage` records (`name`, `line` … `ended`, `aside`, `narrowed` with its hours, `field`);
  the digest's "stage:", "lines ended:", "set aside, the engine's own:" (⚑ at 24 h) and the day's gold.
- **Left for the applier** (S10-23): a `held` until does not latch; from a snapshot the gate swaps only `stages` and
  `budget`; the book reads no v2 file yet.

## The sessions
| when | what |
|---|---|
| December 2026 | Done: S10-01, S10-02, S10-03 (the records; live since the restart of 12-17 17:15 UTC), S10-04 (season 9's last read of 12-17 → 12-18, in `docs/season10/s9/`), S10-05 (day 0 in the outlook, `own/day0.md`). |
| from 12-18 | The season core: S10-06 (the design), S10-07 (the seams), S10-08 (the smallest core), S10-09/10/11 (the walls: priced, missed the bar). From 12-22, plan A: S10-12 (the book from the board, `book.md`; `design.md` part 13: the milestone scheduler); S10-13 (its code) parked the same day. Then the simpler plan: S10-14 (the watch from day one), done 12-27 and live from the 12:00 UTC read. S10-15 (the book of the day), done 12-27 and live from the 14:00 UTC read. S10-16 (the opening with its stages: the first `stage.json` played from day 0 in the outlook, no `src/` change), done 12-27. S10-16b (the file without its pieces), done 12-27. S10-17 (a home on the sandbox) and S10-18 (the plan file's design), done 12-30. S10-19 (the second reading, the design's phase 1), done 12-30. S10-20 (the budget, phase 2), done 12-31. S10-21 (the gate) and S10-22 (the budget's points, the records, the card), done 12-31. S10-23 (the applier) written 01-01. |
| January 2027 | S10-23 (the applier). The engine's repairs that the design and the sandbox show are real. The opening rehearsed on the game's sandbox server from 01-04, when Alex buys the membership (Decided, 12-27). The session that applies the page's stage (Decided, 12-27), with the page's two repairs. The season-10 announcement, if it is out. |
| end of February 2027 | Freeze the first stage. S10-04's read again in the season's last 48 hours (8–10 h, the PC awake). The reset day's list (below). |

## Decided
- 12-17 (Alex): the scripts over our own material and the board are written now. The data collection is not rebuilt
  now: the watch already reads what is needed, and its day-1 mode is February's work.
- 12-17 (the chat, Alex told): the costliest rules did not linger forgotten in the documents. Their condition expired
  (a lane at 50, a fighter at the cap) while they went on steering. So January's rules registry ties a `season` rule
  to a state condition, not a date, and the first watchdog is the hours that moved nothing asked.
- 12-17 (Alex): S10-03 — the records (the meter across a restart, refused candidates, held purchases, a rest's cause,
  a party's wait, the stage's changes, loops) and the digest's "moved nothing asked" line. It changes `src/`, needs a
  restart, and runs in turn with the numbered tasks.
- 12-18 (Alex): build a new decision core for season 10 beside today's, without touching what plays season 9; the
  layout left to the chat (the core in the same repository, chosen by `stage.json`). A task every few days instead of
  monthly. The design first (S10-06), no code before it is reviewed.
- 12-18 (the chat): the wall's fix (`train.ts trainScore`) is not made in season 9's core. Season 9's fleet is at the
  cap, so the fix would change nothing it plays; it becomes a principle of the new core instead.
- 12-18 (Alex): `design.md` accepted, with part 10 answered there. No fallback is kept: season 9's order is deleted at
  season 10's day 1. In his words: "if something does not fly, we refactor at once, as we do now; a day or two lost is not
  critical — this is for fun". Part 6's bar is a target before day 1, not a gate.
- 12-22 (Alex), at S10-11's checkpoint: plan A. The road is read from the data, not derived from prices. In his words:
  build the fleet's strategy for each stage and level from the data collected; do not repeat today's engine, "a system
  rebuilt every day with small fixes by the situation, not a global engine"; think from the original data and redo it
  fully. The book is derived from the board (S10-12), and the core becomes a scheduler of the book's milestones: the
  common unit is hours to the milestone, and `W` goes. If plan A does not reach season 9's line to 36 within two code
  tasks, fall back to season 9's core with stages written from the same book (`design.md` part 9's cheaper variant).
- 12-22 (Alex), the same day, after S10-12: plan A is too heavy. The simpler plan replaces it: at season 10's start we
  watch what the fastest fleets do and repeat their best steps a day or two later. Our 25→50 in season 9 was the
  fastest of 26 accounts on levels the board had already walked; days 1–21, where nobody was copied, lost the season.
  - Season 9's core (`s9`) with `stage.json` plays season 10. Part 6's "season 9's order deleted at day 1" no longer
    holds. The s10 core stays in the repository, unused (`engine` defaults to `s9`).
  - S10-13 (the scheduler's code) is parked.
  - The work before the reset:
    - the watch from the reset (S10-14, done 12-27): every two hours as now (the ladder itself is updated every 120
      minutes), a list of the leaders kept from season 9's data and followed from the first read, each season's data
      apart;
    - a daily "the leaders against us" report with a proposed stage change, rehearsed on season 9's board reads
      (S10-15, the book of the day: S10-12's book rebuilt after every read, ours beside it, the next stage in
      `stage.json`'s words);
    - the opening from an empty account on `s9` (S10-16: S10-05's defects, a first stage from `board/opening.md`).
  - Rules in the stages get conditions, not dates.
- 12-30 (the chat, on S10-18's open points; Alex, 12-29: the chat decides how best to do things and tells him only
  what needs his hands):
  - **The gate's terms** (phase 3): a new file is refused when the points at the horizon's end are fewer, or when a
    fighter's milestone inside the horizon comes more than half a day later or never. The workers' milestones are
    printed and refuse nothing. The horizon is 7 days from a snapshot and 28 from day 0.
  - **The opening**: no stage until every fighter is at 30, then season 9's stages 1 to 4 in the second reading, with
    no `achievements` lists, until the book of the day gives the leaders' own.
  - **`skip`** removes a code from the stage's `pieces` and `train` too, not only an achievement.
  - **`src/plan/s10/`** goes in one commit after the sandbox's opening.
- 01-01 (the chat, on S10-22's report):
  - **The applier** (S10-23): a stage whose `from` begins with "book" may be replaced by the book's newer one; a
    chat's stage and every line are kept and stand over the book's. What ended is taken out of the file (the latch).
    Only the gate writes. A piece enters the book's stage when two accounts wore it.
  - **The applier goes on a schedule in the reset's task**, not before: until then the live file has no `v`.
  - **For the reset's file**: season 9's stages 1 to 4 are marked as the book's, so a season-10 row replaces them.
    In the opening's file they are the chat's, and on the sandbox nothing applies.
- 12-31 (the chat, on S10-21's report): the budget's 7 points are found and repaired before the sandbox plays the
  file. A reader that misreads the budget is repaired; a key that does what it is written to do leaves the opening's
  budget when the gate accepts the file without it with more points. S10-22's order of value: that, the records and
  the status (the chat's eyes on the sandbox), then the card (Alex's).
- 12-31 (the chat, on S10-20's report):
  - **The ratio is 1 for every set while a v2 stage's `pieces` list stands**; with no list in force, the engine's
    0.85 (S10-21's line).
  - **The gate's terms**, in place of 12-30's: a new file is refused when, at the horizon's end, the points are fewer
    or a fighter's level is lower, or when a fighter's milestone the file in force reaches inside the horizon comes
    more than a day later or never. Half a day would have refused the kept file on one milestone while it ends four
    levels higher. The workers' milestones are printed and refuse nothing.
  - **The opening's file**: of those the gate accepts against no file, the most points on day 28. Its budget: no
    day's ceiling, `free` 10, the order bank, runes, pieces, materials, food, fares, and no raid.
  - **The sandbox's start** brings its home to `rework`'s top by itself and copies the opening's file where the home
    has none, so Alex's three steps of 01-04 stay.
  - **The applier is a task apart** (S10-23), after the card.
- 12-30 (the chat, on S10-19's report):
  - **The opening's file is the gate's to choose** (S10-21), among none, S10-19's and the kept file as v2. "No stage
    until 30" of the same day stands only if the gate keeps it.
  - **The budget** (S10-20): a key left out is the engine's own number; `day` is one sum for every channel but the
    bank; a seventh channel, `fares`; with an order an expansion has no cap, its place in the order holds it; a line
    may carry a `budget` with its `until`, which is how the hand opens what the top's numbers refuse (the backpacks).
  - **The ratio** stays as S10-19 built it until S10-20's probe is read.
  - **The sandbox's first opening** plays the chosen v2 file with its budget, not no file: one opening to 30 takes
    about nine days there, so it should be the one season 10 will start with.
- 12-27 (Alex): for season 10 the way the stage files and the limits work may be reconsidered and done differently.
  - The chat's proposal (12-27, 12-30), to be tested by S10-18's design against the code: a line prefers and does
    not forbid; the engine's own road is the floor; every line carries its end and its source; two layers, the
    book's and the hand's; gold and the bank as one budget; a file is played by the outlook before it is live.
  - `decide()` stays. No new core.
- 12-27 (Alex): a membership for a month or two, "for interest", bought after the New Year, on 01-04.
  - It opens the **sandbox server** at any time (the game's documents, read 12-27):
    `https://api.sandbox.artifactsmmo.com/`, with Give Gold, Give Item, Give XP, Spawn Event and Reset Account, apart
    from the main account. The engine plays the opening there from an empty account, on the real rules, while the
    fleet plays season 9. That is the rehearsal no model gives: levels 1–20, the 50 bank slots, no gold.
  - It opens the **beta server** in the week before season 10, the only rehearsal on the new season's data, if the
    membership still runs then.
  - It gives `alverus` its counters in the watch.
  - To play there, the client needs its game address from the environment (`src/api/client.ts API_BASE` is a
    constant), a second token, a spare port and its own storage: S10-17, written 12-30.
- 12-27 (the chat; Alex, the same day: the chat plans the fleet and he does what it says): after S10-16, a scheduled
  session applies the page's stage, as the bank watch does for `drop` and `offers` (`watch/README.md`). It changes
  `stage.json` only through a script that refuses what breaks its rules, and it logs each change. Until it is
  rehearsed, the planning chat applies the page.
- 12-22 (the chat, checked): the public site's leaderboard pages are rendered on the site's server from the same API;
  the browser makes no API call. The watch reads that API directly and keeps every body raw, which is more than the
  pages show. The site's new layout of 12-22 does not touch it.
- 12-17 (Alex): S10-04 — season 9's last read (every ranked account's dated achievements, every member's counters, the
  skill ladders, the catalog; about 2,300 public requests) now, and again before the reset.

## The reset day (from S10-14's report)
- The PC is awake and Alex is logged on through the reset: the watch runs only then.
- `public/data/` is refreshed before the first reads of the new season: `derive` stops on a level's `max_xp` the atlas
  does not hold. A code it does not know it keeps.
- The first read after the wipe must say season 10 in its `GET /`. If the server lags, the wiped reads fall into
  season 9's dataset: correct their lines' `season` in `logs/board/reads.jsonl`, then `derive --all`.
- Day 1 is the server's `start_date`. If it is again a week before the first completion, set it in `season.mjs`, as
  for season 9.
- Season 9's leaders are read from the first read; the new season's own list replaces them after 7 days of reads.

## Open
- The exchange in the watch (S10-14's proposal): the leaders' open orders (`/grandexchange/orders?account=<a>`, a
  request a leader) or the whole order book. To add with the next task that changes `watch.mjs`.
- The fleet's shape from day 1.
  - Of the 16 accounts whose third character was at 50 by day 45, 12 are even fleets. That is the shape at the newest
    read, after the workers caught up.
  - At the first read it is 10 fighters-and-workers and 6 even (S10-12). The book's reference is these 16, both shapes.
  - The outside research proposed three fighters and two workers.
  - To decide before the reset, from the leaders' first hours in the watch if not sooner.
- The outside research of 12-17 (season mechanics, XP formulas, other players' clients) is in the Claude project's
  documents, not in this repository.
