# S10-01 — Season 9 read back: report

## Summary
- From `origin/rework` at `5d3a0e2` (118); S10-02 (`fc0ba51`) landed beside it. Of **3,134.7 hero-hours** (11-21 11:43 → 12-17 14:39 UTC):
  **lost to rules that turned 571 h** (bounds 453–690, 18.2%; 13 measurable rows) · **to defects and outages 35 h** (1.1%), up to
  385 h (12.3%) if all 351 h not metered before a restart were lost · **to waiting 204 h** (6.5%), up to 279 h (8.9%).
- Costliest (the bounds' middle): workers not levelled in combat 193 h (their fallback at a lane of 50, no XP, 12-08 → 12-13) ·
  the capped fighters' monsters task as standing work 96 h (64–128) · potions brewed for fights until 031, 67 h (56–79) ·
  the fighters fed first, 038 → 061, 51 h (34–68) · objectives ahead of the stage (points an hour) 41 h (0.1–81).
- The 351 h hide defects: Fourth's `lvl:jewelrycrafting:25#3` lived through four restarts (11-23 22:23 → 11-25 09:17, 33.7 h, 0.11 h
  metered); the raw log of 11-24 shows a withdraw-gear / deposit loop, ~77 cycles an hour all day. **Restart needed: no.**

## The ledger in numbers (`rules.json`, `rules.md`)
- 192 rows: 95 `lasting`, 83 `season`, 14 `repair`; 167 in force, 25 ended, 138 changed or ended. Aim 15, fleet 14, fights 13, gear 31,
  food 20, gold and bank 32, offerings and events 15, party 20, page 8, work 24. **132 of 132** bullets of today's `decisions.md` map
  to a row (`decisions.mts` prints it). A `season` rule stood a median 15 days; one that ended, 6.
- Three or more exceptions: `gold.no-food-potions` 11 (the salmon 12-02, the raid's kit 12-04, the farm's potions 12-13, the workers'
  food 12-14, the teleport potions 12-16 …), `gold.spend-by-itself` 5, `fights.no-xp` 4, `gold.day` 4, `page.by-hand` 4.
- The examples of "Why", all found: `gold.no-food-potions`, `fleet.no-worker-combat` (ended 12-13), `fleet.fed-first` (ended 11-30),
  `fights.no-xp`, `gear.backpacks`, `bank.expansion` (the cap 112k → 250k → 120k on 12-06 → 250k on 12-08, from the journal's stored
  config), `party.raids-last` (ended 12-01), `aim.all-50` (beside, 12-13), `stage5.its_malefic`, `aim.points-an-hour` (ended 11-27).
- By hand against their files: `fleet.fed-first`, `fleet.no-worker-combat`, `fights.fighters-train-kills`, `bank.expansion`,
  `gear.backpacks`, `party.raids-last`, `aim.all-50`, `stage5.its_malefic`, `fights.safe-win`, `gold.hard-material`. Two of my citations
  named the wrong file, one reader's quote was `stage.json`'s, not task 080's: fixed; then **all 400 quoted causes** found verbatim by script.

## The ranking of B: what moved neither an asked level nor a listed objective nor a need of either
1 task · src:tasks_coin 127.6 h (First, Fifth, 12-04 → 12-13) · 2 fallback · woodcutting at 50, 109.8 (Second, 12-08 → 12-13) ·
3 fallback · fishing at 50, 66.4 (Third, 12-11 → 12-16) · 4 fallback · mining at 50, 42.9 (Fourth, 12-08 → 12-12) · 5 the offerings
with no asked XP, 14.2 (all five, 11-23 → 12-17) · 6 today · src:green_slimeball 1.8 (Third, 11-27) · 7 today · src:blue_slimeball 1.0
(Fourth, 11-25) · 8 cut · ruby 0.7 (Fourth, 12-02 → 12-16) · 9 today · src:cowhide 0.5 (Fourth, 11-25) · 10 cut · sapphire 0.4 (Fourth).
347 of these 369 h came after the cap (12-04). The metered hours: need 43%, level 34%, objective 9%, none 13%.

## C, D, E
- C: 20 rows with a cost, 13 measured, 7 naming the record missing. The other side: down 6.9 h, outages 19.6, steps ended
  empty/blocked/noslot 8.1; events 163.8, a party's slack 31.4, the raid's windows 5.7, merchants 2.1, idle 0.8.
- D: the fighters crossed each band 25–50 in 1–3 days, places 1–18 of 29–79 (35–40: Fifth 1.1 d, 1st of 72; the board's median 7.3,
  its fastest third 3.5). Slowest: mining 35–40 8 d (53rd of 64, median 4.6), alchemy 35–40 6 d (46th of 53, median 0.5), cooking
  45–50 3.6 d (55th of 73, median 1.3). Open: jewelrycrafting 40–45 11.3 d (median 16.5), weaponcrafting 45–50 5.4 d (3.9).
- E: the journal starts at combat 22–25, the bank at 110 slots, the exchange at 959 orders: levels 1–20, the first tools and
  expansions, an empty exchange were never played. `kit`, `objective`, `task`, `ahead`, `gate-gather`, `train-ahead` ran only at
  combat 50; `lone` from 40, `farm` from 39. Never shown acting: `minWin`'s `miss` record, `merchant`.
- B's proof: every hero's split of 11-22, 12-04 and 12-16 sums to 24.0 h; its metered hours given to the day begun equal the digest's
  to 0.1 h, down to the minute, the fleet's `wait` within 0.6 points; spread over the steps' wall time they move up to 1.5 h across
  midnight. The season sums to the days' spans × 5. Two runs on frozen logs gave the same bytes.

## F. What the records lack
1. The meter across a restart (351 h, 11.2%): a `tick` {who, key, m} every 15 min a step (`src/lib/journal.ts`), ~120 kB a day.
2. A refused candidate's rule: `step.refused` [{target, rule, why}], the top three it beat (`planner.ts start`), ~50 kB a day.
3. A purchase held by a cap or a reserve: `held` {who, code, gold, by: expansionCap | reserve:<name> | goldDay} once a code a day, < 5 kB.
4. A rest's or idle hour's cause: `end.fed` {rest s, short code} on a kill step (`planner.ts next`), ~50 B a step.
5. A party member's wait: `party.waited` {who: s, for} (`queue.ts runParty`), ~40 B a fight.
6. The stage's lists at a step: a `stage` record at every list change, its codes added and removed (`stage.ts`), a few a day.
7. A loop no meter sees: `spin` on an item repeating the same two actions 20 times (`queue.ts`), once a loop.

## What the preparation chat should decide from this
- Whether F1 comes before any registry: it bounds both the defects (35 → 385 h) and part of the rules. Whether January adds F2 and
  F3, which would make 4 of C's 7 empty rows measurable. The two costliest rows ran after the cap, where 347 h moved nothing asked.

## Files
`scripts/season/{decisions,hours}.mts`; `docs/season10/own/` (rules, history, hours, cost, never; 1.2 MB); `docs/tasks.md`.
