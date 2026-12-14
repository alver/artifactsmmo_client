# 108 — The farm holds: a party's break blocks no boss, a member inside an interrupt, the cloaks' count; a second trip to a spawn; a worker's fights fed

**After 107 (`92cd44b`, live since 12-13 16:13 UTC, no restart since). The farm fought for 8 hours and has stood
since 12-14 00:36 UTC: every listed boss is blocked for 24 h by a break that was no verdict. Parts A, B and C repair
it, in that order; E is small and comes next: the chat advised Alex to open his one Attacking The Island (50 gems)
after this task's restart; D last. No refactor. Nothing heavy runs, and the restart is not due, between 20:30 and
22:15 UTC.**

Read first: `tasks/107-workers-combat.report.md`, `docs/arch/planner/farm.md`, `docs/arch/planner/party.md` ("The
runner": a member gone, a member that never comes), `docs/arch/planner/core.md` (the blocks, the stall, what the
boot drops), `docs/arch/planner/events.md` ("One stock for a member's take"), `docs/arch/planner/food.md`
(`fedNeed`, the kitchen's order), `docs/arch/planner/money.md` and `bids.md`, `docs/arch/fight.md` (the brake).

## Why (the journal, `logs/journal/2026-12-13.jsonl` and `2026-12-14.jsonl`, run `is5o`)
- **What the farm pays when it plays**: the priestess, First + Second + Fourth, 12-13 21:51 → 12-14 00:36 UTC — a
  win every ~2.2 min at 98%, 451 XP to Second and 459 to Fourth a win (about 12k an hour each; Second alone at the
  Hellhound makes 7.0k, half of its time resting). Fourth has no other combat XP.
- **The lich, 12-13 20:53:12** (72 fights from 17:37): `block` ×3, `kill:lich@First|Second|Fourth` until 12-14
  20:53 — "First is not in the party any more"; the raid's party fought the pixie from 21:00:04 (the raid's
  step took First, by the times: say what did).
- **The priestess, 12-14**: 00:38:12 the day's offerings interrupted First, Second and Fourth together. Fourth's
  ended 00:41:20, First's 01:07:41, Second's 02:18:37 (6,025 s: its weaponcrafting offering — 34 fights, 50
  gathers, 2 crafts). 01:16:08 the farm's next step began for the three (`party:goblin_priestess@First#1`, 11
  units) with Second still inside its interrupt. First waited 1,072 s; 01:36:24 "stalled: its counter still for 20
  min of running" (`party:goblin_priestess@First` 6 h); 01:36:26 `kill:goblin_priestess@` ×3 for 24 h. Second's
  item began at 02:18 and ended 02:21 "braked … First is not in the party any more".
- **Rosenblood, 12-14 05:07:39**: with the two blocked the farm took Rosenblood with First, Fifth and Fourth.
  Each step's `wd` planned `"cultist_cloak": 1`; Fifth's `wear.body_armor` is the cloak. The resets: Fifth
  withdrew 2 cloaks (the worn one and the carried one), First none, Fourth none (it had banked the one it wore).
  05:10:15 First "ended empty: … (-1, 13) interior is not reachable from (7, 13) overworld … (no key, carried item
  or fare …)" (`party:rosenblood@First` 6 h); 05:10:42 `kill:rosenblood@First|Fifth|Fourth` for 24 h. On 12-13
  16:28 First + Fifth + Second fought it 17 times. The fleet holds three cloaks; a fourth is on its way (the kit
  asks its Red Cloth for First).
- So from 00:36 UTC no farm fight; the next daily offerings, the raid of 12-15 21:00 and any spawn that takes a
  member break it again for a day each. `party.md` today: "a member gone … end the party for all … and block the
  boss for each member as a fight alone's" — right for the gate under the floor, wrong for a member called away.
- **The island's spawn, 12-13 10:41 → 11:41**: First 8 kills (69 Greater Health, 69 Small Health; 852 s), Fifth
  10 (84 Greater Health; 961 s); both home by 11:02:39. For the 38 min left the verdict said "not: First — its
  trip to this spawn ended early, Fifth — its trip to this spawn ended early", with 600 Greater Health banked.
  `events.md`: a potion at one stack, no second take inside a spawn (task 023). 32 of 50 Sea Marauders are left:
  two spawns of 43 h each, or one spawn with a second trip. Banked 12-14: 593 Greater Health, ~166 Small Health.
- **A worker's lone fight rests**: Second, 12-14 00:00 → 08:00: fight 27%, rest 49% ("fed from the cooked stock
  above the fighters' day: 0k of 176k HP"). Its Hellhound kills drop Raw Hellhound Meat (23 in 34 fights; cooked
  600 HP — about 40% of what a fight costs it), and the cook made "Cooked Hellhound Meat ×39 … for First". The
  kitchen is full (Third: 4.5 h of 8 fishing Salmon, 900 cooked). The exchange, 12-14 08:57: no Salmon asked
  (another's bid 3 ×800), Cooked Swordfish ×15 at 10 (level 50), Cooked Porkchop ×82 at 70 (0.31 gold a HP).
  **Alex, 12-14: cooked food for the workers' fights may be bought on the exchange inside the day's ceilings.**
- The tidy and a need: Red Cloth was bought five times (×3 at 10) and killed for (24 Death Knights, twice), and
  the tidy destroyed it six times (12-13 18:07 → 12-14 05:11: `drop` listed it, the need was another character's).
  The chat took red_cloth off `drop` on 12-14.

## Where this starts
The top of `origin/rework` (`92cd44b`, 107) — name it. The working tree holds the planning chat's files (this
task, `stage.json`, `docs/state.md`, `docs/decisions.md`): commit them first as `Rework notes`.

## The work
A. **A break that is no verdict blocks no boss.**
   1. The 24 h `kill:<boss>@<name>` block is the brake's and the gate's alone (play not credibly above the floor;
      the party's verdict under the floor on the sets as worn). A member gone for any other reason — its item off
      its queue, an interrupt, the leader's step ended (stalled, empty, dropped, taken over, the raid's window) —
      ends the step for all with its why ("… First was called to the raid") and no block of the boss.
   2. The leader's own step: a stall that was a wait for a member, and an end with no unit because a member could
      not come, are not the target's fault — no 6 h block of `party:<boss>@<leader>`, no strike; the why names the
      member and what held it. (A party that cannot be formed now is B's and C's to see before the step.)
   3. At boot the blocks whose why is "… is not in the party any more", and a `party:` block of the two kinds
      above, are dropped with a raw line each (as `dropCraftStalls`): the restart brings the farm back.
B. **A member inside an interrupt is not free to come.** `farmPlan`'s "free to come" reads the member's queue:
   with an interrupt's item at its head (an offering's, a claim's, the bank's, the rune's, a merchant's, an
   event's trip) the member is not free — the next party is tried, else the decider takes its next work and the
   farm is asked again at the next decision; nobody stands at a boss waiting for a member that fishes for its
   offering. A running farm step whose members the day's offerings take apart: each comes back to it when its
   interrupt ends; the step's stall clock does not run while a member it waits for is inside an interrupt, and a
   wait past 10 min ends the step for all with no block (A). Say what the raid's party does in the same case.
C. **The cloaks are counted as the resets take them.** By the records the pass asks the cloak carried and a set
   that wears one takes a second (say what the game's condition reads). `farmPlan` counts, per member, the cloak carried and the cloak its set wears against the
   fleet's cloaks (worn, bagged, banked, less another running step's); short, the solve for that member is asked
   without the cloak in its set, else the next party is tried — the step is never begun with a member that
   cannot pass, and a reset never takes a cloak another member's plan counted. Proof on 05:07's World.
   Beside it, one line if it is one: the tidy keeps a `drop` code that any on character's decision asks.
E. **A second trip inside a spawn.** A member whose trip ended because its stacks ended (not by a lost fight)
   goes again while the spawn's time left and the stock pay at least `SLIVER` kills and the demand is open: a new
   take at its reset, the fare paid again inside the day's gold where the way is paid. Task 023's guard stands (no
   second take while a trip runs; the members after it never plan on what a reset has not withdrawn); the verdict
   says "its second trip: ≈N kills …". The forward model's kills a spawn follow. Count on 12-13's spawn and
   today's bank: the kills of one Attacking The Island with it, the Greater Health left above the raid's window.
D. **A worker's lone fight is fed** (the table first: `docs/strategy/108/fed.md`).
   1. What a worker's lone kills drop, cooked, is that worker's: its `fedNeed` counts it, the kitchen cooks it in
      its order as the bank's raw, the fighters' day does not take it. Table: the HP an hour it gives Second at the
      Hellhound against what the fights cost.
   2. Bought food (Alex, 12-14): for a worker's lone fight and the farm's thirds — cooked, or raw the kitchen cooks
      in what it has free — an ask taken or a bid placed where the gold is no more than the rest it saves at the
      engine's price of an hour (the floor on a purchase's worth as it stands), and never above 0.03 gold a HP
      (12 gold a Cooked Salmon); inside the day's gold and the market's purse, after the raid's kit and the farm's
      potions; a food the eater's level may eat. Nothing on sale: "… no food on the exchange under 0.03 gold a
      HP" and the fight rests as today. Table: a day's gold of it for Second and for the farm, the XP an hour
      fed against resting, what the exchange held over the last 7 days of `logs/market/`.
   The fighters' food rules stand (no hunt for food, the kitchen's order); the worker still calls no cook for
   anything but 1.

## Rules
- **No request to the game from the task** beyond its public documentation and what the logs hold. The live
  World from a copy of `.ammo/storage.db` and its `-wal` in `D:\Temp` (never opened in place; `ammo:v1:token`
  never printed, logged or copied further); deleted at the end.
- `stage.json`, `docs/state.md`, `docs/decisions.md` are the planning chat's: not edited. The stored config is
  not edited. Nobody's role changes.
- The heavy runs keep out of 20:30–22:15 UTC.

## The proof
1. A (`check-farm`, `check-party-step`, new cases; red on the start's commit): the three breaks replayed from
   the journal's records — the raid's window, the stall on Second's offering, the empty end at the cloak — each
   ends with its why and no `kill:` block; a gate under the floor and the brake still block 24 h; the boot drops
   the stored blocks of today's storage copy (name the lines).
2. B (`check-farm`; a scenario `farm-offering`): three in the farm, the day's offerings of different lengths —
   no stall, no block, the farm fights again when the last is back; a member on an event's trip — the next party
   or the decider's own work, and its why.
3. C (`check-farm`): 05:07's World — the party that can pass, or none, with the line that says which cloak is
   short; a reset's withdrawals equal the plan's.
4. E (`check-cap-spawn` or `check-island-bank`, new cases): the second trip and its verdict; a trip ended by a loss
   — none; a trip running — no second take; the day's gold short of the fare — the line.
5. D: `docs/strategy/108/fed.md`; (`check-free-hours`): Second fed from its own drops; an ask under the ceiling
   bought, one above it refused, none on sale — the line.
6. The rehearsal (the forward model from the copy, 14 days, the stage as it stands) against the start's commit:
   the five combat levels by day, the farm's hours by boss, the blocks, secure_the_island's day, the gold a day
   by line, the crafts' days — one table.
7. The live lines from a zero-call scratch service on the copy: the boot's dropped blocks, the five first
   decisions, every difference against the start's commit named A–E.
8. The gate: `npm run typecheck`, `npm run check` whole; the reference follows (`docs/arch/planner/farm.md`,
   `party.md`, `core.md`, `events.md`, `food.md`, `money.md`, the checks' and scenarios' files); `check-docs`
   green.
9. Commits, staged by path, pushed to `origin/rework`: `Rework notes`, then
   `108: the farm holds, a second trip to a spawn, a worker's fights fed`.

## Report
`tasks/108-farm-holds.report.md`, **at most 40 lines**: Summary (A–C: each break before and after; E: the kills
of one spawn; D: the table's lines; the rehearsal's table; the live lines; the gate's line; **restart needed: yes
— not inside a raid's window**) · Decisions for Alex (only what is his: the gold a day the food takes) · How Alex
verifies (after the restart: the boot's lines for the dropped blocks, First's "the farm: …", and at the spawn he
opens, the event's second verdict "its second trip: …") · Files.
