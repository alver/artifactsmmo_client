# 117 — A listed objective near its end goes ahead of a training's need; an island gather priced as it is played

**After 116 (read-only; the service runs 115, `915b020`). Small to medium: one price (a gather behind the island's
open bank), one rule of the worker's order moved and its window made a stage field, a craft the bank feeds in part,
`isle` for a listed objective's gather leaf, the farm's pull from a paid way. No refactor. Its heavy runs and its
restart keep out of 12-16 21:00–22:30 UTC (the Duskworm) and of 20:30–22:15 UTC on 12-17, 12-19 and 12-20 (the
raid's windows).**

Read first: `tasks/116-what-hangs-what-gold-buys.report.md` with `docs/strategy/116/still.md` (B.3 Fourth, B.4),
`lines.md` (run `gs6u`: Fourth's cascade) and `road.md`; `docs/arch/planner/order.md` ("Before either order": a
bank behind an achievement; the worker's order 0 `isle`, 8 to 13), `prices.md` (a gather's hours), `farm.md` ("The
farm": `pulled`), `events.md` ("The members of a live spawn"), `stage.md` (the fields and their warnings);
`tasks/104-free-hours.report.md` (C: `isle`), `tasks/094-island-worker-door-solve.report.md` (A: `wholeNow`),
`tasks/110-spawn-whole-capped-worker-use-food.report.md` (A.1: a farm's member at a spawn).

## Why
- **Six listed points stand behind rule `need`, not behind work** (116 B, the journal of 12-09 → 12-16):
  - master_miner (2): 1,443 Adamantite Ore left, **10.8 h of Fourth** at the journal's 26.8 s an ore. In 7 days
    Fourth gave it 9.0 h (12-14/15, the hours `need` had none) and `need` 92.7 h (Mithril Ore and Bars: gearcrafting
    49 → 50, then jewelrycrafting 43 → 44; the ring's road is ~28 days). The live cascade (run `gs6u`): `need`
    Mithril Bar → `need` Mithril Ore → `need` jewelrycrafting 50 → `today` master_miner: rule 9 above rule 13.
  - adamantite_mastery (1): 0 of 500 bars, 4,507 ore banked (450 bars), 0 h in 7 days: `short`'s `wholeNow` asks
    the whole 500 and `short` stands below `need` (11 under 9).
  - shining_secrets (3): 0 of 2 Alexandrite, 27 stones banked (24 a gem): the first gem lies in the bank uncut —
    `wholeNow` asks both; the second's stones come with ~2,800 more ore (≈ 21 h).
- **The price is five times the play.** `bundle.ts achHours` (through `cost.ts hoursOf`) gives master_miner 54 h
  (10.8 h measured), master_fisherman ~236 h for 6,000 Swordfish (22.9 s a fish: 38 h), master_lumberjack ~177 h
  for 4,605 Palm Wood (116: 34 h), master_alchemist ~234 h (116: ~36 h). 116's read: the gather is priced bag by
  bag from the mainland's bank though the island's bank is open and `reach.ts stayOf` banks there. `short`'s 6 h
  never sees master_miner; `today`'s points an hour and the roads read the same price.
- **`isle` holds only the objective's own gather** (`decide.ts isleC`: the `ach:` candidates of kind `gather`): the
  Alexandrite Stone's ore is a `src:` leaf of shining_secrets, so with master_miner done Fourth sails home with the
  second gem 21 h away (116's roads: 18 h of `today: src:alexandrite_stone`, after `need` ends).
- **Seen 12-15, not repaired**: the farm pulled Fourth five minutes after its fare to the island (2,000 gold for
  nothing): `farm.md`'s `pulled` takes a third from "today's rule", the step that had just sailed.
- No line of the stage frees Fourth (116 B.4: jewelrycrafting held at 43 hands it to weaponcrafting's bars; both
  held take Fifth off the Dark Essence). The miner's three are +6 for about 35 h of Fourth.

## Where this starts
The top of `origin/rework` — name it (116's commit). The working tree holds the planning chat's files (this task,
`docs/state.md`, `docs/decisions.md`): commit them first as `Rework notes`.

## The change
- **A. The price.** A gather a character plays from the island's open bank (`reach.ts openBanks`, `stayOf`) is
  priced as the runner plays it: its bags banked at the island's bank, the paid way once in and once back (their
  seconds; the fare is the step's toll as today), not a round trip a bag. Say first what the 5× is made of on the
  copy (the bag's trips, the fares as hours, a cooldown), then repair that. `achHours`, `today`'s score, the bundle
  and the forward model read the one price. A gather with the island's bank shut is priced as today.
- **B. `short` goes ahead of `need`.** In the worker's order the rule stands after 8 (`train`: a batch from the
  bank) and before 9 (`need`), `need-cons` and `farm-kit`; everything above it (the market, the cook steps, `fed`,
  the gate, the tool, the dated work) stands as it is. Its candidates: an objective of an achievement **the stage
  lists**, no filler, never a kill, any lane, whose achievement ends within the window (`achHours`, A's price). The
  window is the stage's **`short`** (a number of hours ≥ 0; a value that is no such number: left out with the
  reader's warning, as the other fields'); with no field `WORKER_SHORT_H` 6, as today. A paid way is taken for it
  as for any objective. The why: "worker, done within 12 h (the stage's short): objective: Master Miner: 1443
  Adamantite Ore left, +2 pts in ~11 h; …"; the page's `ORDER` shows the rule in its new place with the number.
- **C. A craft the bank feeds in part.** In `short`, beside `wholeNow`: a craft or smelt that is a listed
  objective's own target and that the bank feeds now for at least one run — on the bank the needs of the same
  decision leave (`stock.ts available`) — is a candidate for the runs it covers, a chunk a step, whether or not
  they end the achievement: adamantite_mastery's 450 bars of the 4,507 ore, shining_secrets' first Alexandrite of
  the 27 stones. Nothing is gathered, hunted or bought for it by this rule; what is short stays `today`'s (or B's,
  inside the window). Its why says the count: "…: 450 of 500 Adamantite Bar from the bank now …".
- **D. `isle` for a listed objective's gather leaf.** On the island with its bank open, a gather that is a `src:`
  leaf of a listed objective's bill (the ore the Alexandrite Stones come with) holds the worker as the objective's
  own gather does: the same stay, the same sailing home for dated work and the cook's floor (`COOK_HOME`). No leaf
  of a training, of a piece or of a filler.
- **E. The farm's pull.** `pulled` takes no third from a `short` step, nor from a step that paid a way in
  (`Step.toll` held) or stands behind one (`reach.ts homed`: on the island), whatever its rule; the next party is
  tried, else the party waits and says it ("…; Fourth is behind a fare (master_miner)"). The raid's pull, a
  spawn's order and a boss's spawn's party are not touched.
- **F. Confirm, build only if red.** The Magic Apparition of 12-14 14:37 UTC had "members: none … Second — in a
  party's step … Fourth — in a party's step" (the farm held the one woodcutter of 35+; magic_lumberjack 607 of
  3,000, magic_harvester 75 of 500). 110 A.1 went live after it. On the start's commit: that World (the 12-14
  snapshot and the journal's step, or the fake) with the farm's step running and the spawn up — Second is the
  spawn's member and the farm does not pull it back while the spawn is up. Green: say so, change nothing.
- **G. The road for the number** (`docs/strategy/117/road.md`; 116's `road.mts`, 14 days from a fresh copy, the
  stage as it stands plus 116 F's two lines at their days): the start's commit against this task with `short` 6,
  12 and 24 — the miner's three's dates, the points by date, the crafts' days of 50 (the ring's first),
  Fourth's hours by rule, the fares, the farm's wins. One line: what an hour of the window costs the ring.

## Rules
- **No request to the game from the task.** The live World from a copy of `.ammo/storage.db` and its `-wal` made in
  `D:\Temp` (never opened in place; `ammo:v1:token` never printed, logged or copied further); deleted at the end.
- `stage.json` is not edited: the chat writes `short` after the restart, by G's table.
- With no `short` field every worker's rule order but B's move reads as on the start's commit; a fighter's order
  is not touched. Each first decision that changes on the copy (A's price moves `today`'s scores) is named with
  its why, before and after.

## The proof
1. A: the four prices on the copy, before and after, beside the journal's measured rate (master_miner within 15%
   of 10.8 h; the fisherman's from Third's hours of 12-16); a check, red before: an island gather with the bank
   open against the same with it shut.
2. B, checks red before the change (show it) — Fourth at home, the ring's `need` open, master_miner 1,443 short:
   - no field: `need` (the price is above 6 h);
   - `"short": 12`: master_miner, rule `short`, the why's window; `"short": 8`: `need`;
   - dated work, a cook step, the gate, a tool or a batch from the bank open: that step first;
   - an objective the stage does not list, a filler, a kill objective: no candidate of the rule;
   - `"short": "x"`: left out, the warning.
3. C: with 4,507 ore banked the 450 bars are smelted under `short` and the step ends at 450; with the ring's need
   asking the same ore, only what it leaves; the first Alexandrite cut of 27 stones, the three left stay.
4. D: master_miner done, Fourth on the island, the second gem's stones short — `isle` on the ore's leaf; dated work
   open: it sails home; the bank shut or shining_secrets off the list: no stay.
5. E: 12-15's case red before (the farm takes Fourth from its sailed step), green after with the party's waiting
   line; Fourth at home on `need`: pulled as before; the raid's party and kit read the same on both commits.
6. F's case, and what it showed.
7. A scenario on the fake: Fourth from home with `"short": 12` — sails once, master_miner done, stays for the
   stones, shining_secrets done, sails home; the 500 bars smelted; no fare but the two.
8. The live lines from a zero-call scratch service on the copy (116's `svc.sh`) with a scratch stage holding
   `"short": 12`: the five's first decisions and cascades, the start's commit beside this task's.
9. G's table.
10. The gate: `npm run typecheck`, `npm run check` whole (a check the plain run's backstop kills is run by name
    and said); the reference follows: `docs/arch/planner/order.md`, `prices.md`, `farm.md`, `stage.md`,
    `docs/arch/checks.md`, `docs/arch/scenarios.md`; `check-docs` green.
11. Commits, staged by path, pushed to `origin/rework`: `Rework notes` (the chat's files, if any are uncommitted),
    then `117: a listed objective near its end, an island gather's price`.

## Report
`tasks/117-objective-near-its-end.report.md`, **at most 35 lines**: Summary (what the 5× was; the checks red and
green; the live lines; G's table; the gate's line; **restart needed: yes — not inside 12-16 21:00–22:30 UTC or a
raid's window, 20:30–22:15 UTC on 12-17, 12-19, 12-20**) · The stage's line the chat is to write (`short`, by G)
· Decisions for Alex (none expected; a first decision of another hero that A's price changed is named here) · How
Alex verifies (after the restart and the chat's line: Fourth's card "worker, done within 12 h (the stage's
short): … Master Miner …", then "worker, on the island: …"; the digest's rows `short` and `isle` under Fourth;
master_miner's counter moving) · Files. Its row in `docs/tasks.md`.
