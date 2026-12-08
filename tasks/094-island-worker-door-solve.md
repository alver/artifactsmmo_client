# 094 — A worker behind a paid way decides as at its bank; a place behind an achievement waits for it; the solve with a piece worn

**After 093. Medium: three repairs, no new rule of play. A: since two workers gather on the island, live and the
road disagree — the rings, the cloak's fabric, the sword and the diamonds are not made (the cause found first, then
built). B: 093 E's stop — a room that opens on an achievement is no place until it is done (built). C: 093's search
miss with a piece worn, and the hellhound's seconds (built, or named with its size). Dated: the raid's windows
(12-08, 12-10, 21:00 UTC; the pull 20:45) keep their party, take and pull. 095 (the recipes past 40, the island's
bank) follows and stands on B.**

Read first: `docs/arch/planner/order.md` ("Before either order"; "A worker's order": rules 3, 7, 13),
`docs/arch/planner/money.md` ("Conditions as the game gives them", "A tolled step"), `docs/arch/runner.md`
("Movement: layers and transitions"), `docs/arch/outlook.md` (where a road starts; the needs),
`docs/arch/planner/stage.md` ("The Stage card"), `docs/arch/planner/bank.md` (a slot for a new code),
`docs/arch/planner/party.md` (a boss's first kill), `docs/arch/planner/events.md` ("Who can ever be a member",
"The members of a live spawn"), `docs/arch/fight.md` ("Admitted"; the set search), `docs/arch/gear.md`,
`tasks/093-lab-door.report.md` (the hellhound's table; E's stop), `logs/journal/2026-12-07.jsonl` and
`2026-12-08.jsonl` (Fourth from 12-07 13:31, Second from 12-08 05:03; the `outlook` records),
`logs/digest/2026-12-08.md`.

## Why
- **Two workers gather on the island and take nothing else.** Fourth since 12-07 13:31 UTC (Master Miner,
  Adamantite at (−5, 18) underground), Second since 12-08 05:03 (Master Lumberjack, Palm Wood at (−3, 20)): every
  step is rule `today`, "… — the round trip through 2 conditional transitions takes 2000 gold". A step ends at the
  node with the bag full; the next step's reset sails to the mainland's bank and back (Fourth's fares: 06:36:07 via
  (−2, 21), 06:37:43 via (2, 16); 08:12:50, 08:14:28).
- **The road takes other steps from the same state.** The outlook of 12-08 07:22 (`819d3f9`; the storage's
  `ammo:v1:outlook`): Fourth, at 07:22:10, "worker, a piece first (the bank holds its materials): … Royal Skeleton
  Ring ×2 for First (its_malefic (cultist_emperor))", then "worker, a piece of the stage's set: supply: Enchanted
  Fabric: 2.0 short for Cultist Cloak for Fifth"; Second at 08:13 "Buy 2× Astralyte Crystal", 08:14 "Craft 1×
  Mithril Sword" for First; Third at 09:11 "Craft 1× Cultist Cloak" for Fifth. Live, Second at 08:10 and Fourth at
  08:12 took `today` again. The road has 12-08 end at 79 points; live stands at 71 since 12-07.
- **The cloak waits on it.** Gearcrafting 40 stands since 12-08 00:13, 7 Hellhound Collars are held, the two
  Enchanted Fabric went into First's Cultist Boots at 02:52, 41 Enchanted Coins are banked. The cooking holder
  buys nothing (rule 7: "the cooking holder's only a craft"), so the fabric is Second's or Fourth's.
- **`diamond_in_the_sky`** (3 points: two Diamonds, 24 Diamond Stone each, mining 35; 107 stones banked, Fourth's
  mining 50): every road since 12-07 19:04 UTC completes it minutes after its own start (the `outlook` records
  of 19:04, 22:12, 01:16, 04:22, 07:26); live never crafts one; the outlook's waiting list says "does not fit".
- **Fourth's step reads "205 now (0.0 h)"** since 12-07 18:27 ("(1.7 h)" before; Second's: "200 now (1.6 h)"), and
  the road of 07:22 frees Fourth at 07:22:10 though its step ran 06:35 → 08:12.
- **The Stage card is blind**: every listed piece "not asked by the road", `asks` empty, the outlook's `needs`
  empty (07:22) — while that road's first steps name the rings, the sword, the cloak and the boots.
- **An event's line** of 12-08 05:40 (the emperor's spawn): "not: Second — no free route to the tile, Fourth — no
  free route to the tile". Where a character stands behind a fare, the events at least drop it.
- **093 E's stop**: `targets.ts placeGates` drops the `achievement_unlocked` of a tile no free route reaches — with
  a cloak held the party's rule sends First, Fifth and Fourth to Rosenblood ("wins 83%"), whose room opens on
  `clean_the_lab` (0 of 100). `blood_of_the_cursed` is off stage 5's list since 12-07 15:49 as the stopgap.
- **093's search miss**: with the pair of Mithril Platelegs worn the set search finds nothing against the hellhound
  (0%), with it banked the Elderwood Staff set (83%). Both fighters wear the platelegs now.
- **The hellhound's seconds**: First's forecast 1,398 s a win ("4 kills now (1.6 h) with 34 Minor Health Potion"),
  128 s run (12-08 05:31; 12-07: 1,294 against 92); Fifth's 47 against 73.

## Where this starts
The top of `origin/rework`: 093's commit (`819d3f9`) or later — name it. The working tree holds the planning
chat's files.

## Found first (in the report, with the lines)
On a copy of the storage taken while a worker stands on the island (else a fixture made from one: the worker at
its node, the bag full, 1,000 gold in its pocket):
- **Why live and the road differ** for Second and Fourth: each one's candidates by rule from the zero-call service
  as it stands, and the same with that character at the city's bank, its bag empty. What drops the rings, the
  fabric, the crystals and the sword: where it stands (which function reads the reach from the character's tile,
  and through which transitions), the bag, the slot rule, or something else. Where the road starts a character:
  its place, its step in flight.
- **The diamonds**: which rule would craft them live and what refuses it; why the road completes the achievement
  at once while the waiting list says "does not fit".
- **"(0.0 h)"**: where Fourth's step's hours come from since 12-07 18:27, and what the road does with them.
- **The needs**: why the outlook's `needs` is empty while its steps name needs.
- **C's two lines**: the search's pool with a piece worn; First's forecast at the hellhound (the potions' share).

## A. A worker behind a paid way decides as at its bank
- A character that stands behind a paid transition with the way back in its pocket (or reserved: `Step.toll`) has
  every candidate it would have at the bank its reset goes to: no rule's candidate is dropped for where it stands.
  A step's hours carry the walk and the fare it really pays — the way back is paid once, by the reset, whatever
  step follows, so leaving the island for a piece costs no fare the next bag would not have cost.
- With no better candidate it gathers on the island as today: the order of the rules does not change.
- The road and live decide alike: a road starts each character where it stands, its step in flight ended at its
  estimate (never at once), and a tolled step ends in the road where play ends it. The reference's line ("ends at
  the bank its round trip starts from, as in play") is made true or is replaced by what the code does — whichever
  costs no more fares and lets the next decision see the bank's work.
- A bag of gathers is never 0 hours: the cause found is repaired.
- The diamonds: what refused the objective's two crafts is repaired; if the refusal is right, the road stops
  completing it and the waiting list says what it waits for.
- The Stage card's rows follow the road's needs again: a piece the road makes for a wearer is asked, with what it
  waits for.
- An event on free tiles: a character behind a fare with the way back in its pocket is judged by the usual rules
  (its walk carries the fare it holds), not "no free route". Only this — an event behind a fare is 095's.

## B. A place behind an achievement waits for it
- A tile whose access, or whose only way in, asks `achievement_unlocked` of an achievement the account has not
  done is no place: no kill, party, need, kit, stock or bank there. Its objective is gated on that achievement and
  says so on the waiting list and in the party's line ("waits for clean_the_lab (0 of 100)"), never "another
  layer" alone. `placeGates` keeps the condition whether or not a free route reaches the tile.
- Done (the achievements' read): it opens at the next decision, by the rules that stand.
- Rosenblood, a cloak banked, `blood_of_the_cursed` on a scratch stage's list: no party, no rune and no potion
  asked for it, the line says why; with `clean_the_lab` done in the fixture: the party as 093 E saw it.
- The island's bank at (−2, 19) (`secure_the_island`) stays what it is today — never a reset's, never
  `nearestBank`'s; 095 opens it on this rule.

## C. The solve with a piece worn; the hellhound's seconds
- The set search's pool holds a worn piece as it holds a banked one: the same pieces give the same set and p
  wherever they are (093's `world-2026-12-07-1325.json`, the platelegs worn against banked: 83% both).
- First's seconds a win at the hellhound: the cause found is repaired where it is a few lines, else named with its
  size and left for the next task.

## Rules
- **No request to the game from the task.** The live World from a copy of `.ammo/storage.db` and its `-wal` made in
  `D:\Temp` (never opened in place; `ammo:v1:token` never printed, logged or copied further); deleted at the end.
- `stage.json` is the planning chat's: not edited; a proof uses a scratch copy.
- The raid is not changed: its party, sets, kit, take and pull read the same on the start's commit and on this
  task's; so do First's and Fifth's steps at the cap (the live lines of both commits, side by side).
- The floor stays `config.risk.minWin` (75%). Nothing here buys or sells.
- Nothing heavy runs between 20:30 and 22:15 UTC on a raid's day (12-08, 12-10).

## The proof
1. Checks, red before the change (show it):
   - A: the fixture — Fourth at (−5, 18) underground, bag full, 1,000 gold in the pocket: its decision is the one it
     takes at the bank (the rings, then the fabric), not `today`; Second the same (the crystals, the sword); with
     nothing better open, the island's bag as today; the road's first three steps a worker are the zero-call
     service's on the same World; no gather step of 0 hours; a spawn on free tiles judges the island's workers by
     the usual rules.
   - The diamonds: two Diamonds crafted on the fixture and the achievement counted, or the road and the waiting
     list agreeing on what it waits for.
   - B: Rosenblood with a cloak banked — no party while `clean_the_lab` is short, the party once it is done; the
     island's bank no reset's on either.
   - C: the platelegs worn against banked — one set, one p.
2. A scenario on the fake: a worker gathers a bag on the island, a piece's material comes into the bank, its next
   step sails home once and makes the piece; the fares paid are the way back alone.
3. The live plan lines from a zero-call scratch service on the copy: each character's step and why; the Stage
   card's rows for the cloak, the sword and the rings; the waiting list's lines for `diamond_in_the_sky`,
   `clean_the_lab` and (a scratch stage listing it, a cloak banked) `blood_of_the_cursed`.
4. The forward model, 7 days from the copy, on the start's commit and on this task's: the points by day, the day
   the cloak is made, the first alchemist kill, the fares' gold, each worker's hours by rule.
5. The gate: `npm run typecheck`, `npm run check` whole; the reference follows: `docs/arch/planner/order.md`,
   `docs/arch/planner/money.md`, `docs/arch/planner/events.md`, `docs/arch/planner/party.md`,
   `docs/arch/planner/stage.md`, `docs/arch/planner/needs.md`, `docs/arch/outlook.md`, `docs/arch/fight.md`,
   `docs/arch/runner.md`, `docs/arch/checks.md`, `docs/arch/scenarios.md`; `check-docs` green.
6. Commits, staged by path, pushed to `origin/rework`: `Rework notes` (the chat's files), then `094: a worker
   behind a paid way decides as at its bank; a place behind an achievement waits for it; the solve with a piece
   worn` (this task with it).

## Report
`tasks/094-island-worker-door-solve.report.md`, **at most 60 lines**: Summary (the cause of A, with the lines; what
was built; the diamonds; the "0.0 h"; the needs; B; C and the hellhound's seconds; the live lines; the 7-day
roads; the checks red and green; the gate's line; **restart needed: yes — not inside a raid's window (20:30–22:15
UTC on 12-08 and 12-10)**) · Decisions for Alex (only what is spent or what the game is played for; none is
expected) · How Alex verifies (after the restart: Second's or Fourth's next step off the island — the rings, "Buy
2× Enchanted Fabric" — then Third's "Craft 1× Cultist Cloak"; the Stage card's Cultist Cloak row; Diamond In The
Sky 2 of 2; the cloak made: a fighter's step at the Cultist Alchemist and no party to Rosenblood) · Files.
