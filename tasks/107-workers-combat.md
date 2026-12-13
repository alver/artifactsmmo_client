# 107 — The workers' combat: a worker's free hours fight, a boss farmed with them, the farm's potions

**After 106 and 106b (both read-only; the engine is 105's, `d0beb9b`, live since 12-13 10:41 UTC). Alex, 12-13, of
Second's Maple Wood: "better it levelled its combat". Part A counts, first; B, C and D are rules of the engine. No
refactor. Nothing heavy runs, and the restart is not due, between 20:30 and 22:15 UTC (a raid's window every day).**

Read first: `tasks/106b-party-road.report.md` and `docs/strategy/106b/{engine,road,fights,five}.md` (the sizes and
the numbers this task builds on), `tasks/106-points.report.md` (B's free hours), `docs/arch/planner/party.md`,
`docs/arch/planner/order.md` (the fighters' order, "A fighter at the cap", the workers' order and `fallback`),
`docs/arch/planner/stage.md` (`party`), `docs/arch/planner/needs.md`, `docs/arch/fight.md`.

## Why
- The board, 12-06 → 12-13 (106b's Why): the fleets that took 30 points and more in the week brought all five to
  combat 50 in it; those that took a craft to 50 took 7–14. Here: First and Fifth 50, Second 40, Fourth 39, Third 36.
- 106 B: in 14 days Second has 320 h on Maple Wood nothing asks (26,556 banked), Fourth 157 h (from 12-17) on ore
  no craft asks, Third none (329 h of kitchen), the 50s none before the crafts are at 50 (12-22).
- 106b: a party is three at most. Rosenblood, the 50s with Second / Third / Fourth: 80% / 94% / 93%, the worker's
  XP 10.4k / 16.9k / 12.0k an hour, only on potions (with none 0–1%); First with two workers 81–93%, 11.7–15.9k an
  hour each. The cheapest road (`road.md`, "Together", the priestess first): First + Second + Fourth — the
  priestess 15.8 h (100%, no potion, 450–480 XP a win) while the party's average is 45 or less, then Rosenblood
  31.4 h: both at 50 in 47.2 h of First's, Fifth left to the trainings; 24 Greater Health, 152 Fire Res, 2,464
  Small Health and 408 Health Boost potions (72 h of chain beyond the bank), 4,819 Salmon; the 30 pages at 43.8 h.
  The lich: any trio 100% with no potion, 0 XP for all, 1.6–2.1 shards an hour (life_lover's 24 in 12–15 h).
- The cloaks (`engine.md` 5): three in the fleet (First worn and bagged, Second worn) cover one trio at
  Rosenblood; Fifth's kills at the alchemist beside the farm ask one more.
- The kitchen is full: Third cooks 2,744 Salmon a day of 2,361 caught, 329 h of 14 days. Alex, 12-13: the farm's
  potions may be bought on the exchange inside the day's ceilings (a day's gold 30,000, the market 25,000).
- What stops it today (`docs/strategy/106b/engine.md`): after a boss's first kill `partyChoice` asks nothing;
  `smallestParty` takes the pair of 50s; a 50's own pick (2.63 XP a second, though a 50 gains none) outranks the
  party; no potion is a boss's need; `party.third` is one name; a worker's `fallback` gathers.
- 106b D (2): a party above everything lost the fortnight's secure_the_island, strange_miner, its_malefic and
  pearl_fisher. The farm must stand under the dated work.
- Stage 5 lists blood_of_the_cursed since 12-13 (the chat); elementary_book is not listed yet: this task's
  rehearsal says what listing it does.

## Where this starts
The top of `origin/rework`: 106's and 106b's commits over `d0beb9b` — name it. The working tree holds the planning
chat's files (this task, `stage.json`, `docs/state.md`, `docs/decisions.md`): commit them first as `Rework notes`.

## The work
A. **A worker alone — count, first** (`docs/strategy/107/solo.md`, its tool beside). For Second, Fourth and Third
   at their level and at 45: the best XP pick alone at the floor (`config.risk.minWin`) in what the bank holds and
   in the bank plus the crafts' pieces a holder makes in under an hour — the monster, the win rate, the XP an hour,
   the food an hour against the kitchen's day (Third cooks 2,744 Salmon of 2,361 caught), the hours to 45 and to
   50. Beside it 106b's party hours for the same worker. One line a worker: alone, in the party, or both in turn.
   Also: the priestess, Rosenblood and the lich by First with one worker (a pair) and by workers with no 50 (Second
   + Fourth, the three) — the win rate, the XP and the drops an hour; and the food of each road against the
   kitchen's day and the cooked stock (what the farm and the lone fights may eat before a 50's kill goes unfed).
B. **A worker's free hours fight** (the rule Alex asked for). In the worker's order, in place of `fallback` and
   only there: where the fallback's gather is at the stage's number for its lane and nothing asks its product (no
   open parent, no listed objective, no offer), a worker under combat 50 takes its own XP pick alone — the set
   from the bank at the step's reset as any job's, the floor the fighters', fed as a fighter's kill is fed but
   from the cooked stock above the 50s' day only (it never calls the cook, never buys; unfed it rests) — "worker,
   its free hours: combat 40 → 50: Hellhound, N XP a kill …; nothing asks its Maple Wood (26,556 banked)". Every
   rule above `fallback` stands: its craft's train step, a need, the kitchen, dated work, an event's order. A worker
   whose fallback's product is asked (Third's Salmon) keeps its fallback. At 50 the rule ends (a worker at 50 is
   the next task's: 106b E.4).
C. **A boss farmed with the workers** (106b E.1 and E.3 as sized there).
   1. `party.third` is a name or a list: the chat names who is in. The farm's thirds are the listed workers that
      are on and under combat 50; dated work, an event's order, the kitchen's step and a covered train step of
      their own come first, a `need`'s gather (Fourth's ore) waits for the farm. The raid's party keeps today's
      third (Fourth) whatever the list's order: say how the stage tells it.
   2. After its first kill a boss of a listed achievement (done or open: the priestess, Rosenblood, the lich)
      stays a party's while a listed drop objective of it is open or a third under 50 gains XP there. Among them
      the farm takes, at each decision, the one that pays its thirds the most XP a second with its potions at
      their price (106b's road: the priestess while the average is 45 or less, then Rosenblood); a listed drop
      objective keeps its boss in turn once no third gains more elsewhere. A capped member's own pick and its XP
      count 0 against it; the third stays in (the trio, not `smallestParty`'s pair, while it gains); a listed drop
      lifts the 0-XP drop (the lich's shards).
   3. The party the farm takes, in this order of trying: First and two of the thirds; First and one third, if A
      shows the pair passes and pays; First, Fifth and one third; never a party under the floor. Fifth otherwise
      keeps the trainings' kills.
   4. Its place: for a 50, under rules 1–4 (the kit, the gates), under the raid and an event's order, above
      `train-kill`, `train-ahead` and `task`. For a worker: where B stands. Say in the report what the trainings
      lose to it (D's rehearsal).
   5. The cloaks (Rosenblood's house and the alchemist's, `has_item cultist_cloak`; First holds two, Second one):
      the farm's trio takes the three through the bank as any job's set; a step that lacks its cloak is not taken
      and the character's next work goes on — nothing stalls on a cloak (Fifth's alchemist kills while the farm
      stands at Rosenblood). Say what a fourth cloak takes (the recipe, its drops, the raid's fabric and its price
      in enchanted coins, who makes it); it is not made here: the coins are Alex's.
D. **The farm's potions a need** (106b E.2). The farm's plan's potions are brewed ahead as the raid's kit is — a
   day's wins of them, the raid's window kept first — by Third in what the kitchen leaves, and they or their
   leaves bought on the exchange as `market.ts kitBuy` buys the raid's kit (Alex, 12-13: yes; inside the day's
   ceilings as they stand, the floor on a purchase's worth as it stands; no new allowance, no food bought). The
   bank's stock is drunk first, less the raid's window and the island's Greater Health (`alone.sea_marauder`).
   With no potion and none coming the farm takes the boss that asks none (the priestess, the lich for a listed
   drop) or waits and says so; B's lone fights go on.

## Rules
- **No request to the game from the task** beyond its public documentation and what the logs already hold. The
  live World from a copy of `.ammo/storage.db` and its `-wal` made in `D:\Temp` (never opened in place;
  `ammo:v1:token` never printed, logged or copied further); deleted at the end.
- `stage.json`, `docs/state.md`, `docs/decisions.md` are the planning chat's: not edited; a proof uses a scratch
  stage (the list form of `party.third`, elementary_book listed). The stored config is not edited.
- The roles stand: a worker stays a worker (its lanes, the kitchen, the ore); nobody's role changes in `roles.ts`.
- The heavy runs keep out of 20:30–22:15 UTC.

## The proof
1. A: `docs/strategy/107/solo.md`.
2. B (`check-fallback` or the nearest check, new cases; red on the start's commit): on the copy's World Second's
   decision — the lone fight and its why; Third — its Salmon, as on the start's commit; Fourth with its ore asked —
   the need; Second with a train step covered — the train step; Second at 50 — the fallback. A scenario
   `free-hours-fight`: a worker fights alone from the bank's set, deposits, and takes its craft's batch when it comes.
3. C (`check-party-step`, `check-party-third`, `check-cap`, new cases; red first): the first kill done and a third
   under 50 — the farm with its two workers and its why; the thirds at 50 and no listed drop — no farm; the lich
   with life_lover listed — the farm at 0 XP; an event's order up — the event; the raid's window — the raid's party
   as on the start's commit; `party.third` a name — the start's behaviour.
4. D (`check-raid-kit`'s pattern, new cases; red first): the farm's potions as a need of Third's, the raid's kept
   first; the kitchen short — the kitchen first; no potion — "waits".
5. **The rehearsal** (the forward model from the copy, 14 days) against the stage as it stands on the start's
   commit — four scratch stages: `party.third` `["Second"]`; `["Second", "Fourth"]`; the second with
   elementary_book listed; the same with life_lover too. For each: the five combat levels by day, the day each
   craft reaches 50, the points by day, each
   character's hours by rule, the potions drunk, brewed and bought (the gold, by day against the ceilings), Third's
   kitchen hours and the cooked stock's low, the gold and the tasks coins, the kills of the Sea Marauder a spawn,
   the day master_miner's three are done.
6. The live lines from a zero-call scratch service on the copy, the stage as it stands (`party.third` a name) and
   the scratch stage: every difference against the start's commit named, each one of B, C or D.
7. The gate: `npm run typecheck`, `npm run check` whole; the reference follows (`docs/arch/planner/order.md`,
   `party.md`, `stage.md`, `needs.md`, the checks' and scenarios' files); `check-docs` green.
8. Commits, staged by path, pushed to `origin/rework`: `Rework notes`, then
   `107: a worker's free hours fight, a boss farmed with the workers, the farm's potions`.

## Report
`tasks/107-workers-combat.report.md`, **at most 40 lines**: Summary (A's lines; B's why before and after; C's
party and its place, the cloaks' answer; D's need; the rehearsal's table; the live lines; the gate's line;
**restart needed: yes — not inside a raid's window**) · The stage's lines the chat is to write (`party.third` as a
list, elementary_book, life_lover: the JSON fragment and what each does in the rehearsal) · Decisions for Alex
(only what is his: the gold the potions take; what the trainings and the tasks' coins give up) · How Alex verifies
· Files.
