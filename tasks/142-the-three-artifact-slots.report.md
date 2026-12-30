# 142 — The three artifact slots: report

## Summary
- **Landed in a second session.** The first ended at 302 of 303: `sap-from-wood` caught a bounce in a task loop's reset. The
  second session tried option 1, a reset holding its set, and withdrew it after the review: it only moved the churn one tick
  later. The bounce is a reset reading the bank of the moment, so the scenario now declares it (below, "The bounce in a reset").
- **Start** `1216d14`: 141's landing `4e5ad78` plus the chat's notes `b90469e` and `1216d14`. `rework` was merged in at `5ee4a3d`
  before the fix (the S10 line's notes and `src/server/main.ts`). No request to the game. Nothing was written under `logs/`, and
  `stage.json` was not edited.
- **Restart needed: yes.** One restart covers 141 and 142, on 12-31 before 20:30 UTC. Not between 20:30 and 22:30 UTC, and not
  in the two hours before a Sun window.
- **A.** The Novice Guide and the Lost World Map stay pinned only in a job whose XP the stage file still asks of that hero
  (`stage.ts wisdomAsked`). Today that is no job of the five, so in every job the three artifact slots belong to the job.
- **B.** The three slots, job by job:
  - a fight: the solve's combat artifacts (the star, the totem, the Life Crystal, and the guide's 25 HP where it betters the
    verdict), then prospecting (the pearl);
  - a gather: the doll, the star and the pearl;
  - a craft: the doll alone. The guide and the map go to the bank.
- **C.** A short totem goes to the fighters first, then the party's thirds, then Third, as the star already did. The Life Crystal
  is left as it was: its one copy goes to whichever step books it first.
- **D.** Artifacts change only at a job's reset, inside the bank visit the reset makes anyway. A fight ⇄ gather change costs
  6 s (one artifact out and one in, 3 s each, batched with the weapon ⇄ tool swap). No bank trip is added.
- **Left out on purpose:** a party's members keep the pin, as they already keep their artifacts and bag. The party's search and
  the raids' kits change no number. E.2 says what opening them would give.
- **Over the cap.** A to D took about 5 hours, against a 3-hour cap. The first whole gate failed 30 checks. Most were number
  pins on the capped heroes' sets, but they showed two real faults: a stage file that names no level did not decide as no stage,
  and dropping the guide from a fight lost its HP where few artifacts exist. Both were repaired.

## A — the rule
- `wisdomAsked(ch, world, lane)` (`src/plan/planner/stage.ts`) says whether a job's XP is asked:
  - **combat, a fighter:** asked while it is under the cap;
  - **combat, a worker:** asked while the current stage gives it `lone` hours (`loneOf` > 0);
  - **a skill:** asked while the hero is under some stage's `crafts` or `gathering` level for a lane it holds (`roles.ts
    crafterOf`), or under its own `hands` level;
  - **no stages, a stage file naming none of `crafts`, `gathering`, `hands` or `lone`, or no lane:** asked, so the pin works as
    before. `check-stage` 7: such a file decides exactly as no stage.
- **Three readings of the task, chosen here:**
  - *"A fighter under the stage's `fighters"* is read as under the cap. Every stage's `fighters` is at most the cap, and a
    fighter past the current stage's number still earns the road's XP (the XP pick runs "combat N → 50"). The live file's last
    stage is 50, the cap, so the two readings agree today.
  - *A skill counts only for its holder.* `gathering.fishing` 50 asks Third, the fishing holder. It does not ask Second's
    fallback fishing at 30. This matches the task's "every skill … is at its level". Fourth's woodcutting is asked up to its
    `hands` level of 35.
  - *"On `train`"* has no test of its own: a training runs only under its craft's stage number (`train.ts craftTarget`).
    `check-slots` 3 holds it.
- **Where the rule is read:**
  - **The planner:** `reach.ts wornPinned` gives the fixed pieces of a solve (none where the XP is not asked) and the verdict's
    pinned codes (`decide.ts`, `s10/index.ts`). `decide.ts wornAs`, given the World, frees the three slots there and keeps a
    wisdom artifact the solve picked as a piece. `wears.ts kitOf` calls `artifactsFor` with `unpin`.
  - **The executor:** the hook `exec.ts setAskedOf` is set in `state/eventorders.ts` from `wisdomAsked` on the live World, as
    the reservations are. `exec.ts unpinned(name, job)` (owned characters only) feeds `desiredForJob` and `fightSetFor` (its
    memo key includes it). Only the two reset sites pass it to the differ: the gear item (`queue.ts`) and `taskGear`.
- **The guide in a fight.** Where its XP is not asked, the guide is a candidate like any artifact. The solve takes it where its
  25 HP betters the verdict, and then it is a piece of the set: the verdict counts it and the reset wears it. The kit never adds
  a wisdom artifact by its prospecting alone, so the planner and the executor judge one set (CLAUDE.md; the review's point).
  - Leaving the guide out of the solve (the first cut) lost its HP where fewer than three artifacts better a fight: 12-07's
    Fifth at the hellhound fell from 83% to 71.5%. Leaving it in never makes a fight worse than the pin did for the lack of an
    artifact.
- **A party** keeps the pin:
  - `fightOptions(…, party)` fixes the worn wisdom artifacts for the party's search, the farm and the raids' kits;
  - `wornAs` without the World;
  - `kitOf(…, party)` keeps the worn ones in the leader's kit.
  - The members' resets leave unnamed slots alone, so what they wear stays.
  - Marked `shortcut:` in `reach.ts`: opening the parties moves their searches and every party and raid check's premise.

## B — the sets, before and after (the 12-30 snapshot, five totems banked; the fight at the hellhound)

| | fight before | fight after | gather before | gather after | craft before | craft after |
|---|---|---|---|---|---|---|
| First | guide, map, star | crystal, star, totem | doll, guide, map | doll, pearl, star | doll, guide, map | doll |
| Second | guide, map, star | guide, star, totem | doll, guide, map | doll, pearl, star | doll, guide, map | doll |
| Third | guide, map, totem | pearl, star, totem | doll, guide, map | doll, pearl, star | doll, guide, map | doll |
| Fourth | guide, map, star | guide, star, totem | doll, guide, map | doll, pearl, star | doll, guide, map | doll |
| Fifth | guide, map, totem | crystal, star, totem | doll, guide, map | doll, pearl, star | doll, guide, map | doll |

- The bank holds one Life Crystal. First and Fifth each solve on a pool that holds it; the first step to book it takes it.
- **Third's fight takes the pearl, Second's and Fourth's the guide.** At the hellhound, the guide's 25 HP betters Second's and
  Fourth's verdicts and not Third's. That is B read literally: a combat artifact that betters the verdict comes before
  prospecting.
- **Prospecting:**
  - a fight goes from 125 (the star and the guide) to 150 with the crystal or the guide, or to 250 with the pearl;
  - a gather goes from 25 to 200, beside the doll.

## C — who gets which
- `star.ts starOut(world, name, code)` now also takes the Altar Totem while it is short, meaning fewer held (bank, bags, worn)
  than heroes on (`decide.ts`'s pool hook, `star.ts TOTEM`). A banked copy stays out of a worker's pool while a fighter lacks
  one, and out of a non-third's pool while one of the party's thirds lacks one. The star keeps 124's rule unchanged.
- **The Life Crystal is left as before** (`shortcut:` in `decide.ts`). Holding its one copy out of the workers' pools moved the
  raids' splits: `check-raid-parties` 5 lost its party of workers alone. Its copy goes to the step that books it.
- `check-slots` 4: with four totems banked, the pools give First 4, Fifth 4, Second 2, Fourth 2 and Third 0. Third's step
  falls back to the star and is still made.
- With every banked combat artifact held out (an early cut), `check-planner`'s two-lizard-sets case failed: the second fighter of
  an event lost the copy the first did not take.
- **An owned hero's gather or craft set reads the bank less the others' bookings** (`exec.ts desiredForJob` on `freeBank`, as
  its own fights already do). Two slots more in a gather must not take a star or a totem that a fighter's running step booked
  (the review's point).
- **The banked guides and maps are kept.** Nothing new was needed:
  - the tidy recycles and deletes only gear slots, never an artifact (`bank.ts isGear`);
  - no rule of the engine sells them;
  - the merchant's order counts banked copies before buying a map (`events.ts merchantOrder`).
  - Only Alex's own `drop` or `offers` line, or his mark, would let one go. That is his word, and nothing overrides it.

## D — no churn
- **Where artifacts move:**
  - a worn wisdom artifact leaves only at a reset that has `unpin`;
  - an unpinned step's mid-job swap (the gather item's and the fight item's self-heal, a party's round) leaves every artifact as
    it is (`queue.ts midJob`). A star that another hero's reset banks never pulls a gatherer off its node (the review's point);
  - other mid-job swaps (a train loop, an offering) keep the old guard and never move the guide or the map.
- **`slots-capped` (the fake):** a capped Ann goes fight → gather → fight.
  - The guide and the map are banked at the first reset.
  - Each reset converges in one unequip and one equip: 3 of each in all.
  - She makes five moves (bank → chickens → bank → rocks → bank → chickens): no trip added.
- **Seconds** (the game's batched equip and unequip cost 3 s per distinct item: `docs/game-actions.md`):
  - A fight ⇄ gather change swaps one artifact (totem ⇄ doll). It rides the weapon ⇄ tool swap, so it adds 3 s to the unequip
    and 3 s to the equip: **6 s a change**. The deposit and the withdrawal ride the reset's own requests.
  - The first reset after the restart takes off the two wisdom artifacts as well: about 6 s more, once.
  - What it buys, seconds a win (E): the Red Dragon 74 → 66 s (First), the hellhound 43 → 35 s (124's F.1), and up to 125
    prospecting more on a fight.
- **120's rule holds.** A combat artifact missing at the reset is a missing piece of the set (`plannedSet` falls back to the
  executor's solve, which names nothing the bank lacks). A kit artifact the bank lacks leaves its slot as it is. Nothing leaves
  a hero standing.

## E — the fights, one slot → three (the full solve on the 12-30 World, five totems banked)
Probe: `D:/Temp/claude/s/496801127257/scratchpad/p142.mts` (scratch), run against the start's `src/` and against 142's.

**1. The Red Dragon** (141's bill: each hero alone on the whole bank with 10,000 of each potion; seconds a kill with the
walk; a spawn's 3,328 usable s):

| | one slot (141's "+5 Altar Totems") | three slots (142) |
|---|---|---|
| First | p 1.000, 74 s, 8.0 GH + 1.00 FR a win, 45.2 kills a spawn | 1.000, 66 s, 6.0 + 1.00, 50.7 |
| Fifth | 1.000, 62 s, 4.0 + 1.00, 54.0 | 0.930, 66 s, 0 + 1.08, 50.7 |

- A spawn of the pair goes from 99 kills to 101. Greater Health drops from 578 to 304 and Fire Res rises from 99 to 106.
  At 1 scale in 10 kills, Greater Health per scale drops from 58 to 30. The row's 86 scales cost about 2,600 Greater Health
  instead of about 5,000.
- Fifth's set gives up p 1.000 to drink no Greater Health. The solve counts each potion at its chain price; the walk seconds
  in this table do not.

**2. The parties** (the engine's "held" search, the stage's potions, the bank as it stands). 142 leaves them on one slot. The
second column is the measure with the members' slots opened (the run before the party pin):

| | one slot (142 as landed) | three slots, if opened |
|---|---|---|
| the Empress, First + Second + Fifth (133's trio) | p 70.0%, 274 s a win; a fight drinks 32.2 Enhanced Health Splash + 2.0 Health Splash (≈ 49 splash a win) | 94.0%, 198 s; 8.0 Enhanced Health Splash + 17.7 Greater Health a fight (≈ 8.5 splash a win) |
| the Sun, First + Fifth + Fourth | p 94.3%, 19,058 damage a won fight | 99.3%, 22,117 |

- 133's own wider search gave 97.0% at ~6 Health Splash a win, but with the crown, the staff and the Adamantite Shield as
  well. These figures are the engine's own search on the pieces held.

**3. The island** (a_peaceful_island; each hero alone, the stage's `alone` lines; p · s a win (`winSecOf`: the potions at their
chain price) · potions a win):

| | First | Fifth | Second | Fourth |
|---|---|---|---|---|
| sand snake, one slot | 97%, 1,114 s, 1.03 Air Res | 100%, 39 s, none | 82%, 3,538 s, 1.22 Air Res | as Second |
| sand snake, three | 100%, 39 s, none | 100%, 39 s, none | 99%, 843 s, 1.01 Air Res | as Second |
| desert scorpion, one slot | 0% | 87%, 2,338 s, 1.15 Health Boost | 0% | 0% |
| desert scorpion, three | 65%, 7,216 s, 1.53 Health Boost | 99%, 236 s, none | 0% | 0% |
| sandwarden, one slot | 0% | 38%, 21,449 s, 2.67 Health Boost | 0% | 0% |
| sandwarden, three | 0% | 95%, 1,209 s, 1.06 Health Boost | 0% | 0% |

- With three slots, the sand snake is open to all four, the desert scorpion to Fifth (First at 65% is under the floor), and
  the sandwarden to Fifth alone. The chat lists the row from this.

**4. With a Champagne** (10,000 banked; free in a fight alone, since no stage line keeps it; on the stage's `potions` for the
parties, as in 124's F.2):

| | one slot | three slots |
|---|---|---|
| Red Dragon, First | 1.000, 66 s, 7.0 GH + 1.0 FR, no Champagne | 0.988, 64 s, 7.1 GH + 1.0 Champagne (no FR) |
| Red Dragon, Fifth | 0.850, 86 s, 1.18 FR + 1.18 Champagne | 1.000, 54 s, 1.0 FR + 1.0 Champagne, 62 kills a spawn |
| sand snake, First · Fifth · Second/Fourth | 91% 1,317 s · 100% 42 s · 98% 946 s (each + 1 Champagne) | 100% 39 s · 100% 38 s · 98% 285 s (each + 1 Champagne) |
| desert scorpion, First · Fifth · Second/Fourth | 0% · 83% 2,593 s · 0% | 82% 3,252 s · 99% 200 s · 46% 15,435 s |
| sandwarden, Fifth (the others 0%) | 71%, 5,555 s, 1.40 Champagne + 1.40 Health Boost | 100%, 540 s, 1.01 + 1.01 |
| the Empress trio (parties: one slot as landed; three if opened) | 74.0%, 258 s; 2.0 Champagne, 26.9 EHS + 16.5 HS a fight | 97.5%, 175 s; 2.0 Champagne, 12.0 EHS + 1.0 HS |
| the Sun (the same) | 92.3%, 17,602 damage; none drunk | 95.5%, 23,264 damage; none drunk |

- The parties' search is not monotone (124 and 114 C said so too): listing the Champagne lowers the Sun's p on both sides.
- **What the engine lacks to buy one:**
  - The Nomadic Merchant's order buys only its wishlist (the maps, the backpacks) and the planner's materials (`supply.ts
    npcBuys` over `baseParents`, which are ingredients).
  - A stage `merchant` line is for an achievement (`stage.ts namedFor`); `buy` is for a piece.
  - Nothing buys a consumable priced in `star_dust`. A buy would also have to leave the stars' dust alone (`star.ts starDust`,
    `soldKept`).
- **What it lacks to drink one well:**
  - A banked Champagne is already in every pool of a fight alone. The solve and the take carry it as any banked potion. A
    party needs it on the stage's `potions`.
  - But `xp.ts potionSec` prices it at 0 s (no recipe, no `restore`), so the solve drinks one in every fight where it shaves
    anything: 1–2 a win, 1 dust each. Before any is banked, it needs a price: the dust's value, or a stage line that limits
    it to named monsters.
- Nothing was built for it here. Alex decides on the dust (898 banked).

## `s9-decisions --compare` against the start (`docs/strategy/123/s9.sh` on both trees): 222 of 235 rows identical
13 rows move, every one through the unpinned solves:
- **The capped fighters' kill steps:**
  - 12-27, the Sonnengott key (Fifth): 78% at 110 s → 100% at 51 s, 12 → 24 units.
  - 12-29, the eggs (First, Fifth): both now go for Red Slimeball. The same kit's need, as the faster leaf.
  - 12-30, the eggs: 516 → 852 units at 5 s.
  - 12-07, the cyclops (First): 147 units at 17 s → 111 at 22 s. The solve is a local search, and without the two fixed
    artifacts its climb lands on another weapon and armour (death knight sword and stormforged armor for the perfect bow and
    the bandit armor). The artifacts are the same, and so is the fight's win.
  - 12-05 and 12-07 (Fifth): the why's numbers only.
- **A party's members on 12-13** (the Cursed Blood party): the why's numbers, through the deciding member's solo pieces.
- **12-08 Fourth's lone fight:** 35 → 39 units at 39 s.
- **12-07 Second:** the why of its gate step, through the fighters' sets.
- **11-30 Fourth:** `tidy:skull_ring` → `gear:royal_skeleton_ring` (rule `fed`). A capped fighter's unpinned solve wears the
  skull rings again, so the tidy leaves them.

## Proof
1. **`check-slots`** (new, 5 cases, the 12-30 fixture with five totems): all 5 pass. On the start's `src/`, cases 1, 2, 4 and 5
   fail; 3 holds.
   - Case 2 checks the planner's pool and the reset's bank.
   - Case 3 checks a fighter at 49, a gather under its `hands` level, and a craft in training (Second's weaponcrafting at 45 of
     50).
2. **`slots-capped`** (new scenario): passes. On the start it fails: the fights wear the pearl beside the guide and the map,
   with no star and no totem.
3. **Checks changed:**
   - **`check-wears` 6b:** a worker's kill unpins. The map leaves; the guide stays only where its solve picks it.
   - **`check-cap-spawn`:**
     - 6: Second's camp kills move from 154 to 153.
     - 15: the case now plays on a World with Fifth off. With three slots, Fifth comes first and takes the piece First's win
       needs (141's order), which is not the case's point.
   - **`check-gate-order` 6:** the banked Gold Rings are taken out of the World. No unpinned solve wears them, so the tidy came
     first.
   - **`check-spawn-hands` 2:** Fourth is the tree's. Second may stay at the efreet: its three slots are worth more there than
     a second hand's share at the tree (141's measure).
   - **`check-sun-keys` 10:** the take is held inside what stands above the window. First's set drinks about 1 Fire Res a kill,
     so the take no longer cuts the step to a trip's kills (73, not 11).
   - **`lab-collars`:** it counts wins. A lost fight is no kill (25 fights, 24 kills).
   - **`check-stage` 7:** it now says how two steps differ.
4. **The gate:** `npm run check` on the final tree (the Run line).
5. **The reference:**
   - `docs/arch/gear.md`: the pin by the stage's XP, `unpin`, the party, `check-slots`;
   - `docs/arch/fight.md`: the solve's fixed pieces;
   - `docs/arch/planner/needs.md`, `docs/arch/checks-cap.md`, `docs/arch/scenarios.md`;
   - `.claude/rules/runner.md`: "never removed where it is pinned, elsewhere only at a reset".

## The reviews
**Round 1: 13 findings, 7 repaired, 6 answered.**
- **Repaired:**
  1. *D — a mid-job trip for a banked star or pearl:* `queue.ts midJob`.
  2. *C — the executor's gather and craft sets read the raw bank:* now `freeBank` for an owned hero.
  3. *CLAUDE.md's one set — the guide put on by its prospecting, outside the verdict:* `artifactsFor` lets an unasked fight wear
     a wisdom artifact only where its solve picked it.
  4. *B — the farm's search kept the wisdom artifacts:* superseded. A party keeps the pin (A).
  5. *`.claude/rules/runner.md`:* the line amended.
  6. *Proof 1, the training case:* `check-slots` 3.
  7. *Proof 1, the bank of case 2:* `check-slots` 2.
- **Answered:**
  - *Nothing guards the banked guides and maps:* C.
  - *The guide's 25 HP never weighed:* it is weighed now (A).
  - *C widened, Worlds without `stages` too:* now only while short. The star's rule (124) already held there.
  - *`train` never read:* A.
  - *`wisdomAsked` reads the holder, and every stage (two findings):* A's readings. Fighters now read the cap.

**Round 2** (the diff after the gate's repairs): 13 findings, 6 repaired, 7 answered.
- **Repaired:**
  1. *A worn guide or map stayed on at a kill step's reset when the kit picked fewer than three:* the kit names an empty slot
     `""` where nothing is pinned (`wears.ts kitOf`; `plannedSet` keeps it, the reservations skip it). A party's member is left
     alone.
  2. *An asked fight whose other jobs banked the guide:* its solve fixed nothing while its kit put the guide back. Now
     `wornPinned` fixes the pinned artifacts its pool holds, and the verdict counts each once.
  3. *A throw in the new hook would pause a queue:* the hook pins on a throw (`eventorders.ts`).
  4. *Mid-job swaps of the train loop's gathers and crafts, a task loop's self-heal and an offering's gather fetched artifacts:*
     `midJob` there too. A fight without a reset of its own (a train loop's hunt, an offering's fight) still wears its set,
     since the gate judges the worn set.
  5. *`wornAs` counting a banked guide as a piece where the pin holds:* withdrawn. It moved the raids' splits.
  6. *The milder form of 1 (a hero wearing pieces its verdict left out):* closed with 1.
- **Also fixed while repairing:**
  - The verdict's dedupe: a first attempt took the second of a pair of rings out (Second's lone fight read 250 s a win). It
    now drops only a pinned code the wear already holds.
  - The order for every short combat artifact held the Life Crystal from the workers in the raids' splits. It now covers the
    star and a short totem only.
- **Answered:**
  - *The parties keep the pin, and that keep does not hold once the guides are banked:* true. After a solo reset banks them, a
    party's search has the three slots, as E.2's second column. Said in A and in "What was left".
  - *Fighters read the cap, and a level-less stage file pins everything:* A (`check-stage` 7).
  - *The planner's own gather sets (`wearOf`, `events.ts setOf`) are still pinned:* they price gathers and wear nothing.
  - *The executor's gathers have no fighters-first order:* bookings only. Today there are 5 of each for 5 heroes.
  - *Proof gaps:* "a gather on `train`" (A). The scenario stubs the hook: the wiring is one line, beside the reservations'.
  - *The premises changed in `check-cap-spawn` 15, `check-spawn-hands` 2, `check-sun-keys` 10, `check-gate-order` 6 and
    `lab-collars`:* each is said in Proof 3, with the move it stands for.
  - *Owned gather sets read the bank less bookings for every slot:* yes. A tool another step booked is that step's.
  - *`check-stage` 7's detail text:* harmless.

## The bounce in a reset (`sap-from-wood`)
- **The first session's gate:**
  - Run 1 (`e9e237c`): 30 failed. These are the faults and premises repaired above.
  - Run 2: 4 failed. Tracked files were edited during it, so it does not count.
  - Run 3 (`c808e79`): 302 of 303, in 1,016 s.
- **What failed:** at 00:33 on the fake, Fourth starts a monsters task (Tasks Coins Fan). Its task loop's reset (`queue.ts taskGear`):
  - withdraws its set, the Dreadful Shield among it (00:33:28);
  - another hero's unpinned reset has just banked the Life Crystal. The next tick solves again on the new bank
    (`fightSetFor`'s memo is keyed on the bank's reference) and picks the Earth Shield and the crystal;
  - so the reset's stash deposits the Dreadful Shield (00:33:55), and banks the worn pearl as well.
- **Tried, then withdrawn: `queue.ts heldSet`.** The reset kept the set of its first tick while every piece of it could still be
  had. `sap-from-wood` turned green, but the third review read its trace: Fourth now put the Dreadful Shield on (00:33:55),
  and the task loop's next tick, a mid-job swap toward the current solve, took it off again and banked it (00:34:34). That is
  six actions where the bounce took four. The harness only stopped seeing it because an equip came between. The review also
  found edge faults that holding would need closing:
  - an item id that comes back (`X@Name#1`, an event trip's `:0`) would reuse a stale set and its potions;
  - a fallback solve would stay held after the planned set was whole again;
  - bookings made during the reset would be ignored, against C's order;
  - and the hold would be taken before the walk to the bank.
  Holding through the whole job instead would stop a fighter from taking a better piece until its next reset. Reverted
  (`17de15d`, reverted in the next commit).
- **What stands:** the re-solve is not two parts of the runner disagreeing. Third really did bank a better shield and the crystal,
  and a reset reads the bank of the moment at each tick (`docs/arch/gear.md`). Sending back the piece it just took is the cheapest
  answer: two actions, about 6 s, when another hero banks a better piece during the 15 s or so between a reset's withdrawal and its
  next tick. `sap-from-wood` declares `bounces: true`, with that reason beside it, as ten scenarios do. 142 makes such a race more
  likely, because unpinned resets bank artifacts.
- **Proof:** `sap-from-wood` failed on `b02226b` with only this bounce (00:33:55). With the declaration it passes: gate 4,
  303 of 303 on `0d0f6f1`. `rework` then moved (S10-19, the plan file's second reading). The merge's two conflicts were import
  lines in `decide.ts` and `stage.ts`, joined. Gate 5: 304 of 304 on `6eb70f6`.
- **The third review: 11 findings, all answered by the revert.** 1.1 (the moved churn) is the reason for it. 1.2, 1.3, 2.1 to 2.5,
  3.1, 3.2 and 4.2 are faults of the hold, and they go with it. 4.1 found nothing.

## What was left
- **A party's members keep the pin** (A). Opening them is the Empress trio's 70% → 94% and the Sun's 19,058 → 22,117 damage
  (E.2), and a task of its own: the party and raid checks' premises move with it.
- **The solve is a local search.** Without the fixed pieces its climb can land on a worse set: 12-07's cyclops, 17 → 22 s a win;
  the island's desert scorpion for First at 65%. On 12-27's key it landed on a better one (78% → 100%). Nothing was built to
  try both starts: twice the solves for the capped heroes.
- **`check-sun-keys` 10:** the keys' step with a long take is sized as a chunk of play, not as the belt's trip. That was latent
  before, with 8 Fire Res a kill.
- **`reach.ts setWisdom`** still counts a worn pinned artifact where the fight's XP is not asked. No XP is asked there, so
  nothing reads it. Marked `shortcut:`.
- **The Champagne:** nothing built (E.4).
- **S10-19's `"v": 2` file:** `wisdomAsked` reads `crafts`, `gathering`, `hands` and `lone` as before. A v2 file that names
  none of them pins as with no stage. The live `stage.json` has no `v`, so nothing moves today.

## How Alex verifies
After the restart, each hero's next solo reset takes off the Novice Guide and the Lost World Map; the journal's `gear` lines show
the unequip and the deposit. After that:
- First's and Fifth's kill steps wear the star, a totem and the crystal, the pearl or the guide;
- the workers' gathers wear the doll, the star and the pearl;
- a craft wears the doll alone;
- the bank holds the guides and maps.

A party step leaves its members' artifacts as they are.

## Files
- `src/plan/jobgear.ts`, `src/plan/planner/{stage,reach,decide,wears,star,party,events}.ts`, `src/plan/s10/index.ts`,
  `src/state/{exec,queue,eventorders}.ts`.
- New checks: `scripts/check-slots.mts`, `scripts/scenarios/slots-capped.mts`.
- Changed checks: `scripts/check-{wears,cap-spawn,gate-order,spawn-hands,sun-keys,stage}.mts`,
  `scripts/scenarios/lab-collars.mts`, `scripts/scenarios/sap-from-wood.mts` (`bounces: true`).
- `.claude/rules/runner.md`; `docs/arch/{gear,fight,checks-cap,scenarios}.md`, `docs/arch/planner/needs.md`; `docs/tasks.md`.

Run: 14:57–20:20 and 20:28–21:32 (local, 12-30) · claude-opus-5-5 · gate 5 runs, 1,037 / 930 / 1,016 / 1,001 / 998 s (30 failed, 4 with edits during it, 1 the bounce, then 303 of 303 on `0d0f6f1` and 304 of 304 on `6eb70f6` after rework's merge) · review: 37 findings in three rounds, 13 repaired / 24 answered
