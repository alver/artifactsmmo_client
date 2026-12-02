# 071 — The raid as the party's step: the Enchanted Fairy

Read first: `tasks/069-raid.report.md` (A to D; its scratch in `D:\Temp\ammo-069\`, if still there: `raid.mts`,
`calib.mts`, `runes.mts`, `api\*.json`), `tasks/070-party-third.report.md`, `docs/arch/planner/party.md`,
`docs/arch/planner/events.md` (the poll, a member's trip), `docs/arch/planner/money.md` ("A tolled step"),
`docs/arch/sync.md` (the standing polls, the pending items), `docs/arch/fight.md` (a loss in play, the brake), the
game's documentation (`concepts/raids`).

## Why
069: the Enchanted Fairy opens Tuesday, Thursday, Saturday and Sunday at 21:00 UTC and lasts until its pool of
1,200,000 HP is empty (8.5 h on 11-29, 1 h 50 min on 12-01). First, Fifth and Fourth win 94% of its fights in the
bank's gear and potions with one Healing Aura Rune, 96% with two. The fighters reach the cap about 12-04, so the
raid is not for their levels. It pays: `queen_of_the_enchanted_forest` (75 won fights, 3 points); 25 enchanted coins
a window — the fabric of the Cultist Cloak, which is Rosenblood's door, the way to the cultist alchemist and the
level-40 armour; and about 950 XP a fight to each member at 13.5 fights an hour — the carried worker's combat, which
no lane levels.
The engine has no raid: the Pixie gets a solo gate, the party's simulator calls a 100-turn fight lost (p 0), nothing
reads the schedule.
070 (12-02) adds: the trio passes the lich and the priestess with no rune — at the Pixie it needs one (069: 73% with
none) — and its road shows the party stopped by its own potions: a restore or a splash potion is counted one a
proc, so a priestess entry takes 73 Greater Health for 3 kills, an entry's keys buy 3–4 wins where 068 measured
8–12, and the bank's 209 are "gone" in an hour and a half.

## Where this starts
The top of `origin/rework`: 070's `0bc19e0` or later — name it. The working
tree may hold the planning chat's files (`docs/state.md`, `docs/decisions.md`, `docs/parked.md`,
`docs/season-plan.md`, `stage.json`, this file).

## A. The raid's read
- `GET /raids/<code>` (public, no token) for the raids a stage lists (B): a standing poll beside the events' and the
  market's — at boot, once a day, and from 30 minutes before `next_start_at` every 5 minutes until the instance has
  ended. Kept: the schedule, `next_start_at`, the instance's status, start, end and `remaining_hp`, the rewards.
- The runtime's World carries it; the status and the page's season strip show the next opening, and the pool while
  one is open. The forward model has none: the outlook plays no raid.
- A `raid` journal record at each change of status.

## B. The Pixie is the party's
- `stage.json`, a stage's `party`: `"raids": ["enchanted_fairy"]` — the raids the party attends while that stage is
  in force (read as 070's `third`; an unknown code reported and ignored).
- `targets.ts`: a `raid_boss` has the `group` gate a boss has, and a `raid` gate: its instance active.
- For a listed raid the party (070's: the fighters and the stage's third) plays every window while the instance is
  active and the pool is not empty, whatever the members' picks say and whether the queen's count is done or not.
  The step has no kill count: it lasts to the window's end.
- The kit ahead: while a raid is listed the party's plan for it is solved at a fighter's decision, and a rune it
  needs (070's B) is bought as soon as its gold is there — not at the pull.
- The pull: the heartbeat pulls the party so that its members stand on the tile at the opening — the reset, the
  walk and the way in (E) counted, at least 10 minutes ahead; a member's running step is dropped as a party's pull
  drops it. They wait on the tile; the leader fights from the opening (a 567 before it is a wait, not a fault).
- The end: a read says the instance has ended, or a fight answers 567 after the opening: the step ends for all,
  no block; the members bank and decide again.

## C. The raid's verdict, solve and XP
- `combat.ts simulateParty` against a `raid_boss`: won when a member stands at turn 100 or the boss falls, lost
  when every member has fallen; the fight's damage is what the party dealt. `partyRate` gives p and the mean damage
  of a won fight. A boss's party fight returns what it returned.
- The solve (`partyPlan`): at the floor first, then the most damage a second of the cycle (the fight, the slowest
  member's healing, a loss's way back in) — a tank keeps its weapon, a striker's share is damage while standing
  (069's `raid.mts` pass). The kit as 070 leaves it: the runes, the bank's potions.
- `xp.ts fightXp` for a raid boss: the docs' formula with the fight's damage in the place of the boss's HP —
  round((level ÷ ⌊average⌋ × 20 + 0.04 × D) × penalty × 2 × (1 + wisdom ÷ 1000)) (069's B, within 0.1%).
- The step's why: p, the damage and the XP a fight, the fights an hour.

## D. A potion a fight — settled from play
- The evidence, read first and given in the report: (a) the board's raid fights (069's B: aropan's stacks fell by
  about one a fight over 27 fights of 100 turns); (b) our own party fights since the restart for 070 (the lich's
  and the priestess's): each member's utility stacks before and after a fight, from the raw log's fight responses
  (`logs/raw/<day>/`); (c) our solo fights with worn potions (`sim/validate.ts`'s both sides, the journal of 11-20
  to 11-26).
- If (b) says one unit a fight: in every party fight, a boss's and a raid's, a restore or a splash potion is one
  unit a fight while it heals at every proc — `usedOf`, the step's take (`MARGIN`, the stack), an entry's kills,
  `kitSec`, the stock and the forward model count it so. If (c) says the same, a fight alone too; if (c) says one a
  proc, a fight alone stays as it is and the report says so.
- If (b) has no fight to read: a raid's fights count one a fight by (a), a boss's stay as they are.
- The `party` record gets each member's utility stacks before and after and the fight's damage (from the XP, by C's
  rule).

## E. The way in, and a loss
- The way is the tolled step's (`reach.ts tollOf`: the Beastmaster's transition, 5,000 gold a member an entry; out
  free). A lost fight wakes the three at (0, 0): the party walks in and pays again.
- `config.raidGold` (a row of Priorities, as the market's purse; default 30,000): the most gold one window's
  entries may take, the bank's floor kept. Short of an entry's gold: no party that window, or the step ends, and
  the why says so.
- A loss is an outcome: no block of the Pixie while play is credibly above the floor (the brake's rule); under it
  the party ends for the window.
- The Enchanted Potion as the way in is not this task's (072).

## F. The rewards
- After the instance's end one pending-items read (at `rewards_distributed_at`, else 15 minutes after the end; once
  more an hour later if nothing came), then the claims as built; a small bag of gold is opened as the bags are; the
  coins are banked, and nothing spends or sells them.
- A `raid` record at the window's end: fights, won, lost, the damage, each member's XP, the potions, the tolls'
  gold, the coins claimed.

## Rules
- `stage.json` is the planning chat's: not edited; the proofs use a scratch copy (stage 4: `party.third` Fourth,
  `party.raids` `enchanted_fairy`).
- Requests allowed: `GET /raids/enchanted_fairy`, 3 at most, for the read's shape (069's `api\*.json` serve too).
  Nothing else is asked of the game. The live World from a copy of `.ammo/storage.db` and its `-wal` made in
  `D:\Temp` (never opened in place; `ammo:v1:token` never printed, logged or copied further).
- These are small parts on one step. If C cannot be built without changing what a boss's party fight returns, or B
  needs more than the party's pull, say so and stop there; the other parts go on.

## The proof
1. The simulator against the board: 069's four trios as read (`calib.mts`'s sets) — the mean damage of a won fight
   within 5% of the measured 10,125 (aropan), 14,730 (_zero_), 9,357 (br_lemes) and 14,283 (hunter2); ours on the
   live World with one and with two aura runes (069: 94%, 96%, 10,100 a won fight).
2. Checks and scenarios, red before the change (show it). The fake gets the raid: a raid tile, a window, 567
   outside it, the shared pool, a fight won by standing 100 turns, the toll, the wake at (0, 0), the pending rewards.
   - a window: the pull before the opening, the three on the tile, fights from the opening; a lost fight, the way
     in again, the step goes on; `raidGold` spent: the step ends; the pool empty: the step ends, no block; the
     rewards read and claimed, the bag opened;
   - no raid listed, or no third: every recorded plan as before; the raid not active: no step; the gold short of
     an entry: no party, the why says so;
   - a raid fight's take: a potion a fight a slot; the XP by C's rule; the `party` record's stacks and damage; and,
     where D's (b) says so, a priestess entry's kills and take before and after (070: 3 kills, 73 Greater Health).
3. The live plan lines from a zero-call scratch service on the live World with the scratch stage and a window
   assumed open: the read's line, the pull, each member's set, rune and take, the toll, the why.
4. The gate: `npm run typecheck`, `npm run check` whole, a UI build into a temp directory; the reference follows:
   `docs/arch/planner/party.md`, `docs/arch/planner/stage.md`, `docs/arch/planner/money.md`,
   `docs/arch/planner/prices.md`, `docs/arch/planner/core.md` (the switches: `raidGold`), `docs/arch/sync.md`,
   `docs/arch/fight.md`, `docs/arch/ui.md`, `docs/journal.md`, `docs/arch/checks.md`, `docs/arch/scenarios.md`,
   `CLAUDE.md` (the standing polls' line); `check-docs` green. `docs/arch/checks.md` stands at 29,997 of its 30,000:
   make room by moving a group of checks into a reference file of its own, never by cutting text.
5. Commits, staged by path, pushed to `origin/rework`: `Rework notes` (the planning chat's files where they differ
   from `HEAD`), then `071: the raid as the party's step` (this task with it).

## Report
`tasks/071-raid-step.report.md`, **at most 60 lines**: Summary (A to F as built, or where it stopped; D's evidence
and what it settled; proof 1's table; the checks red and green; the gate's line; **restart needed: yes**) ·
Decisions for Alex · How Alex verifies (after the restart and the stage's line: the strip's next opening; at the
opening the pull's line, the three on (−4, 10), the first `party` records, the window's `raid` record, the coins in
the bank) · Files.
