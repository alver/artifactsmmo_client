# 112 — A party at an event's boss; a spawn's belt stocked for a listed count; the gate priced

**After 111 (read-only; the service still runs 110, `9c82e0a`). 111 found that the "locked" fights open in what is
held once a fight alone may drink from its belt, and that what stands between is the engine: a party attends no
event (the Duskworm: one win is 3 points), and a spawn's kills are what its members' takes pay while nothing brews
the belt ahead (91 efreets in 21 days against 86 a spawn-hour). Part A sends the party to an event's boss, B stocks
a spawn's belt for a listed count, C prices the gate on B's engine before Alex is asked, D is the meter's line.
No refactor. Its heavy runs and its restart keep out of a raid's window (12-15, 20:30–22:15 UTC).**

Read first: `tasks/111-locked-as-the-board-fights.report.md` with `docs/strategy/111/kit.md` (C.1, C.2), `opens.md`
(D, E) and `sim.md`; `tasks/110-spawn-whole-capped-worker-use-food.report.md`; `docs/arch/planner/party.md` (the
step, the pool, the third, "a party attends no event"), `events.md` ("The members of a live spawn", "One stock for
a member's take", the forward model's "A party step attends no event"), `farm.md`, `food.md` and `needs.md` (the
potions' need, the raid's kit brewed ahead), `docs/arch/fight.md` (a fight alone's potions, `alone`), `stage.md`
(`alone`, `party`), `docs/journal.md` (the meter's keys).

## Why
- **The Duskworm** (48, boss: 25,000 HP, water 550, a void drain; the island's mine, (-1, 19) underground, the event
  `out_of_the_ground`, an hour: 12-12 12:26 and 12-14 13:27 UTC, both "nobody needs it"): the_worm_turns 3 is one
  win, and around_the_world 5 lacks two kills, the Duskworm's and the empress's (king_slime, lich, goblin_priestess,
  rosenblood 1/1). 111 C, held: First+Fifth+Second 98.5%, First+Fifth+Fourth 91.3–94.8% (827 fighter-s; 1 Water Res,
  24 Small Health, 42 Health Splash, 1 Health Boost a win) — and Fourth stays on the island (rule `isle`,
  master_miner). Its drops (the Adventurer Skull, the Duskworm Skin, 1 in 10) are leaves of ten level-50 pieces (the
  Adamantite Sword and Shield; the Heart Amulet: heartbound 3). `party.md`: "a party attends no event"; 111's "what
  the engine lacks", 2.
- **A spawn's belt** (111's 1): the efreet held — First alone 95%, 90 s, 13 Minor Health and 1 Health Boost a win;
  First 40 and Fifth 46 kills a spawn-hour; `portal_efreet_sultan` 13 times in 23.2 days. In 111 D's road with F's
  lines the efreets are 91 in 21 days: a member's kills are what its take's stacks pay (`events.ts sharesOf`), the
  bank holds no Minor or Enhanced Health Potion, and the alchemist brewed Health Boost and Health Potions, not the
  Minor Health First's set drinks.
- **The gate's price is not known where it counts**: 111 counts 427 h of chain for the efreets' 6,800 Minor Health
  (2 Nettle Leaf + 1 Algae → 2: 192 s a unit) and 60 h for the grimlets' Health Boost, but its road never brewed
  them. Who gathers the leaves (alchemy: Third 50, First 20, the others 18–19) and what the kitchen, the farm's
  potions (12-14 20:40: Third gathers Algae, "8790 actions short … Health Splash Potion ×6365 for the goblin
  priestess") and the ring's road give up is Alex's to weigh before closing_the_gate is listed. Alex, 12-14: gold
  is held back ("the money may be needed") — nothing here buys.
- **The meter**: a party member's hours are metered `wait` (the leader alone acts). Alex read the page's 12-14 as
  Second and Fourth standing 8 h; they were the farm's members (213 and 207 party fights, 64k XP each).

## Where this starts
The top of `origin/rework` (111's commit) — name it. The working tree holds the planning chat's files (this task,
`stage.json`, `docs/state.md`, `docs/decisions.md`, `docs/parked.md`): commit them first as `Rework notes`.

## The work
A. **A party at an event's boss.** While an event is up whose monster is a boss that a listed objective asks (a
   `combat_kill` or a `combat_drop` item; a listed piece's leaf), the planner forms the party's step at its tile as
   an event's order:
   1. The members as a party's (two fighters, the third by `party.third`), a third already on the boss's layer first
      (Fourth on the island: no fare); the sets, the runes and the belt from the party's pool as any boss's;
      admitted at the floor as a party's step is.
   2. Inside the event's time: the sails (each member's fare inside the day's gold), the reset and one win's
      seconds — else "too far: N min would be left". It interrupts as a spawn's order does (a farm's step and a
      lone fight yield; a raid's member and a worker on dated work stay) and ends when the demand is covered or the
      event ends; the members go back to what they left.
   3. A lost fight: the party's own rules (the brake, `soloKept`); behind a fare, one sailing again as 110's.
   4. The forward model plays it (`forward.ts`: a party step attends an event), with the spawns the journal saw.
   5. Unlisted, nothing changes: the five first decisions equal the start's.
B. **A spawn's belt stocked for a listed count.** The potions a spawn's members drink at a listed objective's
   monster (the `alone` potions of their solved sets) are that objective's need, sized by its kills left and laid
   up a spawn's hour at a time: the next hour of all its members first (the efreet: First 40 and Fifth 46 kills),
   then the one after, never past the count; brewed by the alchemist and its leaves gathered as the raid's kit's
   are, after the raid's window and a day of the farm's potions. Its line: "a spawn's belt: Minor Health Potion
   ×N for the efreet's next hour (First 40, Fifth 46 kills) — M held". Nothing is bought. A spawn's take reads the
   stock as today (`sharesOf`); with no listed count nothing is laid up.
C. **The gate priced** (`docs/strategy/112/gate.md`; the forward model on A's and B's engine, 21 days from a copy):
   the stage as it stands · with the_worm_turns and around_the_world listed · with closing_the_gate and
   welcome_to_hell too, on 111 F's `alone` — the points by day; the efreets and grimlets killed and the day each
   500 falls; the potions laid up and drunk; the hours by character on their leaves and brewing; and what moved
   for it: the cooked HP a day, the farm's wins and Second's and Fourth's combat days, the ring's and
   weaponcrafting's days at 50, the raid's kit. One line: what the gate costs elsewhere, in points and days.
D. **The meter**: a party member's share of a party fight is metered as the party's fight, not `wait`; the page's
   and the digest's waiting no longer count it (`docs/journal.md`).

## Rules
- **No request to the game.** The live World from a copy of `.ammo/storage.db` and its `-wal` in `D:\Temp` (never
  opened in place; `ammo:v1:token` never printed, logged or copied further); deleted at the end.
- `stage.json`, `docs/state.md`, `docs/decisions.md`, `docs/parked.md` are the planning chat's: not edited. A and C
  are proved on scratch stages; the chat writes the real lines after the report. Nothing buys.
- The heavy runs and the restart keep out of a raid's window (12-15, 20:30–22:15 UTC).

## The proof
1. A (`check-party-event`, new; a scenario `party-at-event`): `out_of_the_ground` up with the_worm_turns listed —
   the trio's step with Fourth from the island, the fares of two, the belt, one win, home; too late in the event:
   the line; a loss; the demand covered: nobody goes again. Unlisted: no step.
2. B (`check-spawn-belt`, new; `check-cap-spawn`): closing_the_gate listed on the scratch stage — the need, its
   size by hours, the brew and the leaves' steps, the line; the efreet's spawn after it: the takes and the kills an
   hour against 111's 91 in 21 days; unlisted: nothing laid up.
3. C's table and its one line.
4. D (`check-journal` or the meter's check): a party step's member record — the fight's seconds under the party's
   key, `wait` only the slack.
5. The live lines from a zero-call scratch service on the copy: the five first decisions against the start's
   commit, every difference named A–D.
6. The gate: `npm run typecheck`, `npm run check` whole; the reference follows (`docs/arch/planner/party.md`,
   `events.md`, `needs.md`, `food.md`, `docs/journal.md`, `docs/digest.md`, the checks' and scenarios' files);
   `check-docs` green.
7. Commits, staged by path, pushed to `origin/rework`: `Rework notes`, then
   `112: a party at an event's boss, a spawn's belt, the gate priced`.

## Report
`tasks/112-party-at-an-event-spawn-belt-gate-priced.report.md`, **at most 40 lines**: Summary (A: the Duskworm's
step in lines, the trio it picks and why; B: the belt's need and the efreet's kills an hour with it; C's table and
its line; D; the live lines; the gate's line; **restart needed: yes — not inside a raid's window**) · The stage's
lines the chat is to write (the_worm_turns, around_the_world; the gate's, apart) · Decisions for Alex (the gate:
C's price) · How Alex verifies (the next `out_of_the_ground`: the party's lines; the page's waiting) · Files.
