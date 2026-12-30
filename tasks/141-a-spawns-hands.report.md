# 141 — A spawn's hands: the report

Start: `23e5dfa` (the top of `rework`: 140's landing, `79a86d5`, plus the chat's notes). A, B and C are in. The night's Worlds
are the 00:00 snapshot of 12-30 (`logs/world/2026-12-30.json`, kept as `scripts/fixtures/world-2026-12-30-0000.json`) with the
journal's event records laid on it: each spawn's tile and times, the rows left, who was on which trip, the takes. No request was
made to the game. `stage.json` was read and not edited.

## A — a later spawn takes the hands worth more there

**The rule** (`events.ts` `eventPlans`, `membersOf`, `worthOf`):
- A hero on an earlier spawn's trip, or in an earlier spawn's plan of the same poll, is a candidate for a spawn that opened later.
  - It passes the member rule as it is: the gate, 15 minutes left after the walk from where it stands and the reset, the pool.
    A raid's member and a worker on dated work stay, as today (`holdOf` runs for it too).
  - A member of a boss's party stays, and a later boss's spawn takes nobody off a trip (its party is formed by `bossParty`, with no
  measure). The runner ends a party for all once a member is gone (`queue.ts runParty`, "left the
    party"), so a party that loses one does not fight on. "Only where the party still holds the floor without it" is met by
    never: re-forming a party in flight is not done (What was left).
- It leaves where what it brings there is worth more than what it still brings where it stands.
- **The measure** (`worthOf`): what n actions at a spawn are worth.
  - Each fitting row's points × the share of the row's whole that n brings, summed over the rows (one action serves every row at
    once, as the demand's actions say).
  - A listed objective's whole is its objective's total in actions here, one of the row's objectives: the efreet's 500 kills are a
    quarter of closing_the_gate's 2,000. Any other item's whole is what it asks (a piece's drop, a training's).
  - "What it still brings where it stands" is its whole time there: its kills or gathers in that spawn's time left, as that
    spawn's plan has it ("on the trip, ≈56 kills left"), and the kills its next trips' claim pays (B, `Verdict.next`). "What it
    brings there" is its pick in the new spawn's plan, with its own next trips' claim the same way.
- **Why the row's whole, not what is left of it.** `eventPlans` orders two spawns by their score: a row's points over the hours of
  what is left of it. Taken per member, that prices a share of what is left. Near a row's end, a few kills are worth most of the
  row's points.
  - At 07:51 that reading keeps Fourth at the efreet: 16 of the 99 kills left is 0.65 points, against 0.38 for 143 gathers at the
    tree.
  - The row's whole prices every action of a row alike. The efreet's last 99 kills are done at its next spawn by Fifth alone (≈87
    a spawn), and 24 spawns are expected by the deadline. The tree's 2,870 gathers need about nine spawns of the only two who
    can gather there.
  - So the measure reads the row's whole. The chat should know the two readings part at a nearly finished row.
- **The runtime.** The new trip is placed first, then the old trip's items are dropped, so a refused interrupt leaves the hero
  on its old trip.
- **No ping-pong.** A hero moves only from an earlier-created spawn to a later one, so the first spawn never takes it back by the
  measure.
  - The runtime drops its trip there (`eventorders.ts`: every item of that trip, the way back too; the new trip has its own).
  - It remembers the spawn the hero left (`Trips.left`, this process): it is not sent there again while that spawn is up, even if
    its new trip ends early.
- **A held trip** stays where it is: its offering queued after 22:00 UTC, or a group fight (`Trips.hold`, the same holds
  `busyOf` reads).
- **Two plans in one poll.** The pass runs as before. Where a later spawn took a hero that an earlier plan of the pass holds, the
  pass runs again with that hero bound for the later spawn ("leaves for magic_apparition" in the earlier one's line). Only where a
  later spawn with fitting demand stands beside an earlier one holding a member; one spawn is one pass, as before.

**The night replayed** (`check-spawn-hands` 1–2):

| | the hero | there (where it stands) | here (the new spawn) | goes |
|---|---|---|---|---|
| 05:07, the owlbear's trip → the apparition | Second | ≈56 kills, worth 0.008 | ≈169 gathers, worth 0.214 | the tree |
| | Fourth | ≈56 kills, worth 0.008 | ≈136 gathers, worth 0.172 | the tree |
| 07:51, the efreet's plan → the apparition | Second | ≈16 kills, worth 0.032 | ≈178 gathers, worth 0.226 | the tree |
| | Fourth | ≈16 kills, worth 0.031 | ≈143 gathers, worth 0.181 | the tree |

- **In words, at 05:07.** Second's hour at the owlbear is ≈65 kills, 2 Corrupted Gems: 0.24% of corruption_eradicator's 800, at 4
  points 0.010 an hour. At the tree, ≈181 gathers an hour: 3.6% of magic_harvester (≈18 sap of 500, 3 points) and 6.0% of
  magic_lumberjack (181 wood of 3,000, 2 points), 0.23 an hour. First, Third and Fifth stay at the owlbear (woodcutting 21–25 <
  35).
- **At 07:51.** On the night, the efreet (score 0.071) was planned before the apparition (0.0089) and took Fourth "after the
  fighters: ≈16 kills in 27 min with 25 Health Boost". The fixture banks the efreet's `alone` potions so that the workers are
  admitted at 76.75%, as Fourth was. Unbanked, the snapshot admits none of them. On the start, the efreet takes Second, Third and
  Fourth, and the tree has nobody. Now Second and Fourth are the tree's, Third the efreet's.
  - Fourth's hour at the efreet is ≈36 kills: 1.8% of closing_the_gate's whole, 0.071 an hour, against 0.19 at the tree.
- `check-spawn-hands` 2b: at 07:53, Fourth on the efreet's trip by then (as on the night): "leaves portal_efreet_sultan (there
  ≈0 kills worth 0.000, here worth 0.172)"; it is the tree's, no longer the efreet's.
  - On this fixture the trip's own verdict, on what Fourth carries, is no admitted win (with the night's 25 Health Boost and food
    in its bag too), so it reads 0 kills there. The case tests the move off a running trip; cases 1, 2 and 4 test the weighing.
- `check-spawn-hands` 3: at 05:20, with Second and Fourth on the tree's trip, the owlbear does not take them back.
- `check-spawn-hands` 4: with the owlbear's row weighted ×40, they stay: "on the trip to corrupted_owlbear (worth more there: ≈56
  kills worth 0.336; here ≈169 gathers worth 0.214)".
- **The scenario** (`spawn-hands`, on the fake):
  - Five are on a Bandit Camp's trip, 50,000 lizard kills asked. A Strange Apparition opens seven minutes later, 3,000 strange ore
    asked.
  - The two at mining 35 leave the camp: "Ann (leaves bandit_camp (there ≈239 kills worth 0.014, here worth 0.030): ≈45 gathers
    in 36 min)", and the runtime line "plan: event strange_apparition — Ann leaves bandit_camp: …".
  - They gather to the rocks' end (36 gathers each, the last in the rocks' final minutes) and are never on the camp's trip again
    while the rocks are up. The three others fight on at the camp.
  - On the start: "members: none; not: … Ann — on the trip to bandit_camp".

## B — a potion-bound spawn's potions go to those who kill most on them

**The rule** (`events.ts` `membersOf`: the claims):
- A member's whole time is a claim on the stock.
  - The claim is the potions of the kills its spawn's time holds past what its take carries: its next trips, `MARGIN` kept.
  - It never goes past what the demand still asks. Behind a fare it is one more trip at most: the kills before a loss, sailed once
    more after one.
- The members on the trip claim first, the fewest potions a kill first. Each one chosen claims right after it is chosen. A member
  dearer a kill (more potions a kill) is solved on the stock less the claims of the cheaper ones.
- The pick: where the stock ends either one's kills before the spawn's time, the candidate with the fewer potions a kill is
  chosen first; otherwise the most actions first, as before. So a dearer member never takes its first trip ahead of a cheaper
  one's whole time.
  - A cheaper one is never squeezed by a dearer one's claim: it reads the bank less the claims no dearer than its own.
- The lines say it.
  - On a member: "(its stacks buy 26; the bank keeps 25 Fire Res Potion and 200 Greater Health Potion for its next trips)".
  - On one left out: "Third — its stacks buy 0 kills (the stock after the whole time of Fifth and First: fewer potions a kill)".
- What was there before: the fighters' second trips were counted ahead of the workers, but only for a fighter chosen in that same
  poll ("none for one already on its trip").
  - At 08:40 that held: Third "its stacks buy 0 kills".
  - At 08:42 First and Fifth were on their trips, and Third took 208 Greater Health for 9 kills.

**The shares** (`check-spawn-hands` 5–6; the snapshot's sets, the raid's next window keeping 276 Greater Health):
- **08:42**: First and Fifth on their trips with the night's takes, Second and Fourth at the tree, 282 Greater Health above the
  raid's window (as the night's Third saw it).
  - On the start, Third takes 272 for 13 kills.
  - Now First's next trips keep 200 and Fifth's 71 (Fifth's time left needs no more), and Third gets none.
- **08:40**: nobody on the trip, 707 above the raid's window.
  - Fifth (8.2 Greater Health a kill on this set) takes 188 for 23 kills, and its next trips keep 181.
  - First (9.9 a kill) takes 228 for 23 kills, and its next trips keep 110 and 34 Fire Res.
  - Nobody after them.
- **The kills the night's 707 potions buy, at the night's rates** (First 7.9, Fifth 6.1, Third 20.8 a kill):
  - The night: First 33, Fifth 39, Third 10, so 82.
  - Under B, Third's 208 stay First's and Fifth's: ≈26 more kills at First's rate, so ≈98 for the same potions.
  - On the night itself, the first trips ran until 09:28 and 09:30. A second trip with 9–11 minutes left is "too far" (15 minutes
    after the walk and the reset), so those 26 kills would have come at the next spawn, the potions banked between.

## C — the Red Dragon's stock between spawns

**What the planner asks today** (the 12-30 snapshot, draconic_harvest at 159 bones and 14 scales):
- **The stock.** The Red Dragon's belt (`consumables.ts beltOf`: the stage's `alone` names it, a listed objective's count) is the
  next hour of First and Fifth: 51 and 44 kills (3,600 s over 70 and 82 s a kill).
  - It asks 866 Greater Health and 320 Fire Res (`MARGIN` 1.2), against 505 and 299 held above the raid's next window (276
    Greater Health and 22 Fire Res kept for the Sun).
  - It is laid up an hour at a time, the one after once that hour is held, never past the count: 8,261 Greater Health and 603 Fire
    Res for the 91 bones and 86 scales left. It carries no date.
- **Its need is never asked.** `eventStockParents` held the belt shut while a listed raid's kit was short, or a day of the farm's
  potions.
  - The Sun's kit is short on 12-30: Enhanced Health Splash, 66 of 352.
  - With three windows a week that is most of the time, so nobody hunted an egg for the dragon. First stood at "its task: the
    standing work", Third fished its salmon, and Second and Fourth made the kit's sap.
- **Who stocks it, once open.**
  - The eggs are a capped fighter's kills under rule `kit`, as "the kit's kill": "src:egg … Egg: 516 actions short for a spawn's
    belt: Greater Health Potion ×361 for the Red Dragon's next hour …; 516 kills now (0.7 h); 5 s a win". This is ahead of First's
    monsters task and Fifth's bones at the baby dragon, both of which serve draconic_harvest too.
  - The red slimeballs are the same kind of kill.
  - The Glowstem and the brew are Third's, as the brewer's dated work after the raid's kit (rule `fed`, "worker, a spawn's belt: …").
  - The Algae is banked (3,713, eleven spawns), and the maple sap is a woodcutter's.
  - The potions are never bought (`MarketNeed.cons`). A leaf is bought only through a stage `bids` line with a count (the Algae's;
    below).

**Repaired, a rule's line.** The raid's window and the farm's day hold the workers alone. That is the brew and the gathers, the
brewer's time the raid's kit needs first. A capped fighter's kills (the eggs, the slimeballs) take nothing of theirs, so the
belt's need opens to a capped fighter whatever the raid's kit holds (`consumables.ts eventStockParents`; for a kill's belt too).
- On the snapshot, First and Fifth now hunt eggs for the 361 Greater Health short: 516 kills each, 0.7 h. Third and the kit's
  workers are as before.
- On the bank as the night left it (0 above the raid's window), the belt asks the whole hour: 866 Greater Health, 433 eggs,
  5,940 chicken kills, in 1.5 h chunks.

**The row's bill** (the full solve, each hero alone on the whole bank with 10,000 of each potion; two may wear the same single
piece):

| | today | +2 Enchanter Pants | +5 Altar Totems | both |
|---|---|---|---|---|
| First | p 0.973, 70 s, 8.2 GH + 1.03 FR a win, 47 kills | 0.993, 67 s, 8.1 + 1.01, 50 | 1.000, 74 s, 8.0 + 1.00, 45 | 1.000, 66 s, 7.0 + 1.00, 51 |
| Second | 0.973, 70 s, 8.2 + 1.03, 47 | 0.993, 67 s, 8.1 + 1.01, 50 | 1.000, 66 s, 7.0 + 1.00, 51 | 1.000, 66 s, 7.0 + 1.00, 51 |
| Third | 0.965, 109 s, 15.5 + 1.04, 31 | 1.000, 106 s, 15.0 + 1.00, 32 | 1.000, 106 s, 14.0 + 1.00, 32 | 1.000, 106 s, 13.0 + 1.00, 32 |
| Fourth | 0.973, 70 s, 8.2 + 1.03, 47 | 0.993, 67 s, 8.1 + 1.01, 50 | 1.000, 66 s, 7.0 + 1.00, 51 | 1.000, 66 s, 7.0 + 1.00, 51 |
| Fifth | 0.882, 82 s, 6.8 + 0 FR, 41 | 1.000, 62 s, 5.0 + 1.00, 54 | 1.000, 62 s, 4.0 + 1.00, 54 | 1.000, 66 s, 4.0 + 1.00, 51 |

- The seconds a kill include the walk; the kills are a spawn's usable 3,328 s.

**A spawn of First and Fifth, and what it takes** (potions as drunk, before `MARGIN`; the chain seconds are the planner's own,
`chainSec`):

| | kills | scales | Greater Health | Fire Res | eggs (chicken kills) | Glowstem | brews | hours: with the bank's leaves and Algae / from the field |
|---|---|---|---|---|---|---|---|---|
| today | 88 | 8.8 | 664 | 49 | 332 (3,984) | 689 | 357 | 7.0 / 17.1 |
| +2 Enchanter Pants | 104 | 10.4 | 673 | 104 | 337 (4,044) | 725 | 389 | 7.8 / 20.0 |
| +5 Altar Totems | 99 | 9.9 | 578 | 99 | 289 (3,468) | 628 | 339 | 6.8 / 17.6 |
| both | 101 | 10.1 | 558 | 102 | 279 (3,348) | 609 | 330 | 6.7 / 17.3 |

- **The unit costs.** A Greater Health is 34 s of chain with the bank's leaves and Algae (the egg's 61.5 s for half an egg, and
  the brew), or 80 s from the field. A Fire Res is 49 s or 172 s.
  - The eggs alone are 5.7 h of a capped fighter a spawn today.
  - The Glowstem from the field is 4.4 h of Third (22.8 s a leaf). The 1,622 banked are about two and a half spawns.
- **The night's burn** was 707 Greater Health and 73 Fire Res for 82 kills. The belt's hour is the next 95 kills at 866 and 320.
- **The row.** 86 scales are about nine spawns of ten (16 days at the 42.6 h mean gap).
  - That is 6,450 Greater Health today (75 a scale): 3,225 eggs, about 38,700 chicken kills, ≈55 h of a fighter.
  - With the pants and the totems, 4,750 (55 a scale): 2,375 eggs, ≈41 h.

**The stage lines that would shorten it:**
- `pieces`: Enchanter Pants ×2 is already listed. Second and Fourth make its Magical Planks on 12-30. Fifth then goes from 41
  kills on 6.8 Greater Health to 54 on 5.0.
- The Altar Totems (banked ~12-31) put Fifth on 4.0. With both pieces, a scale costs 55 Greater Health against today's 75.
- `bids` on `glowstem_leaf` with a `count` would buy the belt's leaves.
  - Task 137's rule: a leaf of a potion that the decision's stocks, belts or kits ask is bid for, up to the line's count
    (`decide.ts potionLeaves`). `algae` is on the stage's `bids` today (max 30, count 3,000); `glowstem_leaf` is not.
  - With C's repair, the belt's need is a capped fighter's parent at once, so the line is read whenever First or Fifth decides.
  - At 24 gold a leaf, a spawn's 609–725 leaves are 15–17 thousand gold, against 3.9–4.6 h of Third's gathers (22.8 s a leaf).
  - The same line for `egg` would take the eggs off the fighters' 5.7 h a spawn, if the exchange sells them; its price was not
    read.
- `alone.red_dragon`: keep Greater Health and Fire Res. Fifth's set today wins only at 0.882 on Greater Health alone.
- The raid's kit keeps 276 Greater Health for the Sun's next window (`aloneKept`), and the belt counts only the bank above it. A
  `potions` line that keeps the Sun's kit off Greater Health would free those 276 for the dragon. That is the chat's trade between
  the two rows.

## The proofs
1. `check-spawn-hands` (new, 9 cases, the 12-30 fixture). On the start cases 1, 2, 2b, 3b, 4, 5, 6 and 7 fail; 3 holds (nothing took
   a hand off a trip). Case 3b: a trip held (its offering queued after 22:00 UTC) stays; a spawn a hero left is not sent to again. Case 7 pins C: on the snapshot, First and Fifth hunt the belt's eggs and Third's step is not the belt's. The scenario `spawn-hands` (new) fails on the start with "members: none".
2. B on the 08:40 and 08:42 Worlds: the table above (`check-spawn-hands` 5–6).
3. C: the asks before and after, on the snapshot and on the night's after-bank, and the bill's tables above. The probe is
   `D:/Temp/claude/s/513237206961/scratchpad/p141.mts` (scratch).
4. `s9-decisions --compare` against the start (a scratch worktree at `23e5dfa`, the new fixture copied in): **231 of 235 rows
   identical**. The four that move are C's repair; A and B move no decision row (a spawn's members are no step).
   - `world-2026-12-29-0000` First: was its task coin ("its monsters task, the standing work: 167 of 346 Yellow Slime"), now
     "the kit's kill: Egg: 204 actions short for a spawn's belt: Greater Health Potion ×205 for the Red Dragon's next hour (First
     52, Fifth 58 kills) — 711 held". Fifth: was its listed kill (171 Dragon Bone at the baby dragon, 92 s a win), now the same
     eggs.
   - `world-2026-12-30-0000` First: was its task coin (165 of 232 Cultist Acolyte), now the belt's eggs, 516 kills (0.7 h), for
     the 361 Greater Health short. Fifth: was its listed kill (107 Dragon Bone), now the same eggs.
   - In both the Sun's kit was short, which held the belt shut before.
- **The checks that moved with B**, each re-pinned to keep its subject:
  - `check-cap-spawn` 7 and `check-island-bank` 3 (the island's) first failed for real: a claim went past the demand (Fifth's
    whole time at the island, 41 kills of a 32-kill demand) and behind a fare past one more trip. Both caps are in the rule now,
    and `check-cap-spawn` passes unchanged.
  - `check-island-bank` 3 banks 600 Minor Health in place of 300. With 300, Fifth's next trip (one after a loss) is a claim before
    First, who is dearer a kill, and First's "its stacks buy 3 kills". The case is about the paid way of both, so the stock was
    raised and the case kept.
  - `event-trip-takes-plan` (found by gate run 1): its line now ends "; the bank keeps 3 Health Potion for its next trips"; the
    take (72 of 75) and the withdrawal are unchanged.
  - `event-take-pays` reads "the bank keeps 12 Health Potion for its next trips" on Ann. Bob and Cid stop at the gate on what is
    left, in place of "its stacks buy 0 kills": still no member, one trip.

## What was left
- A boss's party member is never taken off its trip: the party would have to be re-formed in flight. A later boss's spawn takes
  nobody off a trip.
- A member on its trip is valued on what it carries ("on the trip, ≈N kills left", as before 141). Where the full solve on that
  carry is no win, its worth there reads 0 and any later spawn that needs it takes it: Fourth on the efreet's trip in the 07:53
  fixture. Why the carry's solve loses there, when the bank's admits it at 76.75%, was not found inside the cap.
- An item with no row's whole (a listed piece's drop, a training's) is measured against what it still asks, so near its end a
  few actions there weigh much. On 12-30 none stood beside the night's rows.
- Buying the belt's leaves is the stage's `bids` line (above). No code compares their price with the gathers' hours.
- The measure prices a row's whole, not its calendar.
  - Two rows that both fit move a hero by points per action alone.
  - A row whose calendar does not fit gets no premium. The demand's `fits` gives none either way.
- A claim's next trips are not tested for time. A second trip with less than 15 minutes left is "too far" in play, so its potions
  stay banked for the next spawn. That is the point of B: potions bound a row whose spawns come 24 times by the deadline.
- The 07:51 World admits the workers at the efreet only with the efreet's `alone` potions banked. The snapshot's own stock does
  not, and the night's 07:51 keep (20 Health Boost) could not be rebuilt from it in the cause hunt's 30 minutes.

## The gate
- Run 1 (`952a5b3`): 300 of 301 in 827 s. `event-trip-takes-plan` failed on its line's text (B's kept potions); re-pinned above.
- Run 2 (`716805f`): 301 of 301 in 831 s, green.

## The reviews
Two rounds of a fresh-context review of the diff. Neither found a hard rule broken or a hero left standing.

**Round 1: 14 findings, 7 repaired, 7 answered.**
- Repaired:
  - The old trip was dropped before the new interrupt; a refused interrupt would have lost its way back. The new trip is placed
    first now.
  - The measure valued a hero where it stands on its current take, while B kept potions for its next trips. Both sides now read the
    whole time (`Verdict.next`).
  - B still picked most kills first, so a dearer member's first trip could come ahead of a cheaper one's whole time. Where a stock
    ends kills, the fewest potions a kill first.
  - The checks: 2b, Fourth off the efreet's trip; 6, First's kept potions too; 7, C pinned.
  - `events.md`: a hero "on another spawn's trip" was still said to be busy, and the Checks lines lacked the new names.
- Answered:
  - The report and its row: written after the diff was taken.
  - The measure: the row's whole, not the score (A, above). The chat should rule.
  - A boss's party member stays and a boss's spawn takes none (What was left).
  - C opens a kill's belt too: by design, the same reason.
  - The docs trimmed to the budget: examples, measurements and old pins went, no rule statement.
  - The island's 300 Minor Health: B's rule, named in Proof 5.
  - `order.md`: nothing in it is false now.

**Round 2: 15 findings, 4 repaired, 11 answered.**
- Repaired:
  - A could take off its trip a hero whose offering was queued after 22:00 UTC, or one in a group fight: `busyOf` records the trip
    first, so the take-over never saw them. `Trips.hold` now holds them (check 3b).
  - No ping-pong rested on the order of the live list. If the new trip ended early, the old spawn could take the hero back while the
    new one was up. `Trips.left` remembers it (check 3b).
  - B: with no win on the stock less every claim, the fair re-solve (less only the claims no dearer) never ran. It runs now.
  - A dangling "and," in `checks-cap.md`; `events.md` names the held trip and the boss's spawn.
- Answered:
  - The measure, the boss parties, the Glowstem's buying, case 2b's 0 kills, and the potions banked in cases 2 and 2b: above.
  - The fighters' second trips are counted on the bank before the claims: they count kills, not stock.
  - The belt's eggs come before Fifth's listed bones: rule `kit` comes before an objective's kill, as it did whenever the belt was
    open before. Both serve draconic_harvest.
  - `brewsOf` now keeps the belt's leaves (eggs, Glowstem, Algae) from the cook, the sales and the tidy while the Sun's kit is short.
    The belt asks them, so they are kept.
  - The second spawn plans on the bank less the first's claims: "what the first's left".
  - A hero taken off between its old trip's reset and its first fight banks what that reset withdrew: a bank move, no bounce.
  - The whys' fixtures: the gate.

## Restart
Needed: the planner (`events.ts`, `consumables.ts`) and the event orders' runtime (`eventorders.ts`) changed. Not before the Sun
of 12-30 is over (after 22:30 UTC), and never in the two hours before a Sun window (Mon, Wed, Fri 21:00 UTC).

Run: 10:58–13:00 (local, 12-30) · claude-opus-5-5 · gate 2 runs, 827 / 831 s · review: 29 findings in two rounds, 11 repaired / 18 answered
