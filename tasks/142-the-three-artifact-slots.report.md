# 142 — The three artifact slots: report

## Summary
- **Start** `1216d14`: 141's landing `4e5ad78` plus the chat's notes `b90469e` and `1216d14`. No request to the game. Nothing was
  written under `logs/`, and `stage.json` was not edited.
- **Restart needed: yes.** One restart covers 141 and 142, on 12-31 before 20:30 UTC. Not between 20:30 and 22:30 UTC, and not
  in the two hours before a Sun window.
- **A.** The Novice Guide and the Lost World Map stay pinned only in a job whose XP the stage file still asks of that hero
  (`stage.ts wisdomAsked`). Today that is no job of the five, so in every job the three artifact slots belong to the job.
- **B.** The three slots, job by job:
  - a fight: the solve's combat artifacts first (the star, the totem, the Life Crystal), then prospecting (the pearl);
  - a gather: the doll, the star and the pearl;
  - a craft: the doll alone. The guide and the map go to the bank.
- **C.** A banked combat artifact goes to the fighters first, then the party's thirds, then Third. The star already worked this
  way; now the totem and the Life Crystal do too.
- **D.** Artifacts change only at a job's reset, inside the bank visit the reset makes anyway. A fight ⇄ gather change costs
  6 s (one artifact out and one in, 3 s each, batched with the weapon ⇄ tool swap). No bank trip is added.

## A — the rule
- `wisdomAsked(ch, world, lane)` (`src/plan/planner/stage.ts`) says whether a job's XP is asked:
  - **combat, a fighter:** asked while its level is under some stage's `fighters`;
  - **combat, a worker:** asked while the current stage gives it `lone` hours (`loneOf` > 0);
  - **a skill:** asked while the hero is under some stage's `crafts` or `gathering` level for a lane it holds (`roles.ts
    crafterOf`), or under its own `hands` level;
  - **no stages, or no lane:** asked, so the pin works as before.
- **Two readings of the task, chosen here:**
  - *"Under the stage's `fighters`" is read over every stage, not only the current one.* A fighter past the current stage's
    number still earns XP the next stage asks. Example: on 11-28, First at 36 waited for Fifth to reach stage 1's 35. On
    12-30 the last stage's 50 is the cap, so both readings give the same result.
  - *A skill counts only for its holder.* `gathering.fishing` 50 asks Third, the fishing holder. It does not ask Second's
    fallback fishing at 30. This matches the task's "every skill … is at its level". Fourth's woodcutting is asked up to its
    `hands` level of 35, not up to Second's 50.
  - *"On `train`"* is covered without its own test: a training only runs under its craft's stage level.
- **Where the rule is read:**
  - **The planner:** `reach.ts wornPinned` gives the fixed pieces of a solve (none where the XP is not asked) and the verdict's
    pinned codes (`decide.ts`, `s10/index.ts`). `fightOptions` leaves both wisdom artifacts out of the pool where they are not
    pinned. `decide.ts wornAs` treats a worn wisdom artifact as holding its slot only when the solved set holds it too.
    `wears.ts kitOf` calls `artifactsFor` with `unpin`.
  - **The executor:** the hook `exec.ts setAskedOf` is set in `state/eventorders.ts` from `wisdomAsked` on the live World, as
    the reservations are. `exec.ts unpinned(name, job)` (owned characters only) feeds `desiredForJob`, `fightSetFor` (its memo
    key includes it) and `ownedFightRec`. Only the two reset sites pass it to the differ: the gear item (`queue.ts`) and
    `taskGear`.
- **Why a fight's solve leaves the guide out.** Its 25 HP shortens a fight by a fraction of a second. That alone is enough for
  the solve to take a slot from the pearl. Where the guide's XP is not asked, it is instead placed by its prospecting (25), as
  any artifact.

## B — the sets, before and after (the 12-30 snapshot, five totems banked; the fight at the hellhound)

| | fight before | fight after | gather before | gather after | craft before | craft after |
|---|---|---|---|---|---|---|
| First | guide, map, star | crystal, star, totem | doll, guide, map | doll, pearl, star | doll, guide, map | doll |
| Second | guide, map, star | pearl, star, totem | doll, guide, map | doll, pearl, star | doll, guide, map | doll |
| Third | guide, map, totem | pearl, star, totem | doll, guide, map | doll, pearl, star | doll, guide, map | doll |
| Fourth | guide, map, star | pearl, star, totem | doll, guide, map | doll, pearl, star | doll, guide, map | doll |
| Fifth | guide, map, totem | crystal, star, totem | doll, guide, map | doll, pearl, star | doll, guide, map | doll |

- The bank holds one Life Crystal. First and Fifth each solve on a pool that holds it; the first step to book it takes it,
  and the other fighter's set falls back to the pearl.
- **Prospecting:**
  - a fight goes from 125 (the star and the guide) to 250 (the star, the totem, the pearl), or 150 for the hero wearing the
    crystal;
  - a gather goes from 25 to 200, beside the doll.

## C — who gets which
- `star.ts starOut(world, name, code)` now applies to every banked combat artifact (`decide.ts`'s pool hook, via
  `combatArtifact`). A banked copy stays out of a worker's pool while a fighter lacks one, and out of a non-third's pool while
  one of the party's thirds lacks one.
- `check-slots` 4: with four totems banked, the pools give First 4, Fifth 4, Second 2, Fourth 2 and Third 0. Third's step
  falls back to star, guide, pearl and is still made.
- **The banked guides and maps are kept.** Nothing new was needed:
  - the tidy recycles and deletes only gear slots, never an artifact (`bank.ts GEAR`);
  - no stage `sell`, `drop` or `offers` line names them;
  - the merchant's order counts banked copies before buying a map (`events.ts merchantOrder`).

## D — no churn
- **Where artifacts move:**
  - a worn wisdom artifact leaves only at a reset that has `unpin`;
  - a mid-job swap (the gather and fight items' self-heal, a train loop, an offering) keeps the old guard, so it never moves the
    guide or the map and never makes a trip for them;
  - a stale plan made pinned still keeps them on.
- **`slots-capped` (the fake):** a capped Ann goes fight → gather → fight.
  - The guide and the map are banked at the first reset.
  - Each reset converges in one unequip and one equip: 3 of each in all.
  - She makes five moves (bank → chickens → bank → rocks → bank → chickens): no trip added.
- **Seconds** (the game's batched equip and unequip cost 3 s per distinct item: `docs/game-actions.md`):
  - A fight ⇄ gather change swaps one artifact (totem ⇄ doll). It rides the weapon ⇄ tool swap, so it adds 3 s to the unequip
    and 3 s to the equip: **6 s a change**. The deposit and the withdrawal ride the reset's own requests.
  - The first reset after the restart takes off the two wisdom artifacts as well: about 6 s more, once.
  - What it buys, seconds a win (E): the Red Dragon 74 → 66 s (First), the hellhound 43 → 35 s (124's F.1), and 100
    prospecting more on every fight.
- **120's rule holds.** A combat artifact missing at the reset is a missing piece of the set (`plannedSet` falls back to the
  executor's solve, which never names an artifact the bank lacks). A kit artifact the bank lacks leaves its slot as it is.
  Nothing leaves a hero standing.

## E — the fights, one slot → three (the full solve on the 12-30 World, five totems banked; nothing changed for them)
Probe: `D:/Temp/claude/s/496801127257/scratchpad/p142.mts` (scratch), run against the start's `src/` and against 142's.

**1. The Red Dragon** (141's bill: each hero alone on the whole bank with 10,000 of each potion; seconds a kill with the
walk; a spawn's 3,328 usable s):

| | one slot (141's "+5 Altar Totems") | three slots |
|---|---|---|
| First | p 1.000, 74 s, 8.0 GH + 1.00 FR a win, 45.2 kills a spawn | 1.000, 66 s, 6.0 + 1.00, 50.7 |
| Fifth | 1.000, 62 s, 4.0 + 1.00, 54.0 | 0.930, 66 s, 0 + 1.08, 50.7 |

- A spawn of the pair goes from 99 kills to 101. Greater Health drops from 578 to 304 and Fire Res rises from 99 to 106.
  At 1 scale in 10 kills, Greater Health per scale drops from 58 to 30. The row's 86 scales cost about 2,600 Greater Health
  instead of about 5,000.
- Fifth's set gives up p 1.000 to drink no Greater Health. The solve counts each potion at its chain price; the walk seconds
  in this table do not.

**2. The parties** (the engine's "held" search, the stage's potions, the bank as it stands):

| | one slot | three slots |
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
| sand snake, three | 100%, 39 s, none | 100%, 39 s, none | 99%, 876 s, 1.01 Air Res | as Second |
| desert scorpion, one slot | 0% | 87%, 2,338 s, 1.15 Health Boost | 0% | 0% |
| desert scorpion, three | 87%, 2,370 s, 1.15 Health Boost | 99%, 236 s, none | 0% | 0% |
| sandwarden, one slot | 0% | 38%, 21,449 s, 2.67 Health Boost | 0% | 0% |
| sandwarden, three | 0% | 95%, 1,209 s, 1.06 Health Boost | 0% | 0% |

- With three slots, the sand snake is open to all four, the desert scorpion to First and Fifth, and the sandwarden to Fifth
  alone. The chat lists the row from this.

**4. With a Champagne** (10,000 banked; free in a fight alone, since no stage line keeps it; on the stage's `potions` for the
parties, as in 124's F.2):

| | one slot | three slots |
|---|---|---|
| Red Dragon, First | 1.000, 66 s, 7.0 GH + 1.0 FR, no Champagne | 0.988, 64 s, 7.1 GH + 1.0 Champagne (no FR) |
| Red Dragon, Fifth | 0.850, 86 s, 1.18 FR + 1.18 Champagne | 1.000, 54 s, 1.0 FR + 1.0 Champagne, 62 kills a spawn |
| sand snake, First · Fifth · Second/Fourth | 91% 1,317 s · 100% 42 s · 98% 946 s (each + 1 Champagne) | 100% 39 s · 100% 38 s · 99% 191 s (each + 1 Champagne) |
| desert scorpion, First · Fifth · Second/Fourth | 0% · 83% 2,593 s · 0% | 82% 3,252 s · 99% 200 s · 46% 15,435 s |
| sandwarden, Fifth (the others 0%) | 71%, 5,555 s, 1.40 Champagne + 1.40 Health Boost | 100%, 540 s, 1.01 + 1.01 |
| the Empress trio | 74.0%, 258 s; 2.0 Champagne, 26.9 EHS + 16.5 HS a fight | 97.5%, 175 s; 2.0 Champagne, 12.0 EHS + 1.0 HS |
| the Sun | 92.3%, 17,602 damage; none drunk | 95.5%, 23,264 damage; none drunk |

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

## `s9-decisions --compare` against the start (`docs/strategy/123/s9.sh` on both trees): 186 of 235 rows identical
49 rows move, every one through the unpinned solves:
- **The capped fighters' kill steps** (12-05 → 12-30): better sets.
  - The Sonnengott key on 12-27 goes from 78% at 110 s to 98% at 54 s (12 → 24 units).
  - The eggs on 12-29 and 12-30 go from 204 → 252 and 516 → 648 units at 5 s.
  - The Imp on 12-09 goes from 35 s to 32 s (153 → 169).
  - Rosenblood's farm on 12-16 goes from 35 to 36.
  - The cyclops on 12-07 drops by 1 unit (147 → 146, 121 → 120): its bag cap moves with the set's food a kill.
  - The rest of the 32 fighter rows move only in the why (25 → 26 s, 55 → 56 syrup, a party's numbers).
- **The workers' lone fights, 11 rows** (no `lone` hours in those stages): no pin, and the guide's 25 HP is out of the solve.
  They lose 1–2 s a win (Second 129 → 131 s, Fourth 69 → 70 s); units move by ±1 to 3.
- **Three tidy rows change target.** A worker's unpinned solve changes which old pieces some set still wears:
  - 11-28 Fourth: `tidy:water_ring` → `tidy:life_ring`;
  - 11-30 Fourth: `tidy:skull_ring` → `gear:royal_skeleton_ring` (rule `fed`; the skull rings are worn again);
  - 12-06 Fourth: `tidy:lost_amulet` → `delete:raw_chicken`.
- **Three worker rows move only in a number** (12-02 and 12-05 Second: a chain's tenth of an hour; 12-03 Second's eggs: 4,404 →
  4,368 actions short).

## Proof
1. **`check-slots`** (new, 5 cases, the 12-30 fixture with five totems): all 5 pass. On the start's `src/`, cases 1, 2, 4 and 5
   fail and 3 holds: both wisdom artifacts in every set, the totem in Third's pool, the differ keeping them.
2. **`slots-capped`** (new scenario): passes. On the start it fails: the fights wear the pearl beside the guide and the map,
   with no star and no totem.
3. **Updated checks:**
   - `check-wears` 6b: a worker's kill unpins (the map is banked, the guide stays for its prospecting).
   - `check-traded` 4: First at the cap wears the totem and the pearl, not the map.
4. **The area's checks pass:** `check-doll`, `check-wears`, `check-star`, `check-seconds`, `check-traded`, `check-party-step`,
   `pearl-bought`, `rune-stays`, `traded-worn`, `star-dust`.
5. **The reference:** `docs/arch/gear.md` (the pin by the stage's XP, `unpin`, `check-slots`), `docs/arch/fight.md` (the
   solve's fixed pieces), `docs/arch/planner/needs.md`, `docs/arch/checks-cap.md`, `docs/arch/scenarios.md`.

## What was left
- **`reach.ts setWisdom`** still counts a worn pinned artifact where the fight's XP is not asked. No XP is asked there, so
  nothing reads it. Marked `shortcut:`.
- **A party's other members** keep their own artifacts and bag as before (`joinParty`). Their combat artifacts come from the
  party's solve, which reads the unpinned pool.
- **The Champagne:** nothing built (E.4).
- **A fighter at the cap with the last stage above its level** would keep the pin. Not a case today: the last stage's
  `fighters` is 50, the cap.

## How Alex verifies
After the restart, each hero's next reset takes off the Novice Guide and the Lost World Map; the journal's `gear` lines show the
unequip and the deposit. After that:
- First's and Fifth's kill steps wear the star, a totem and the crystal or the pearl;
- the workers' gathers wear the doll, the star and the pearl;
- a craft wears the doll alone;
- the bank holds 5 Novice Guides and 5 Lost World Maps.

## Files
`src/plan/jobgear.ts`, `src/plan/planner/{stage,reach,decide,wears,star}.ts`, `src/plan/s10/index.ts`,
`src/state/{exec,queue,eventorders}.ts`; `scripts/check-slots.mts`, `scripts/scenarios/slots-capped.mts`,
`scripts/check-{wears,traded}.mts`; `docs/arch/{gear,fight,checks-cap,scenarios}.md`, `docs/arch/planner/needs.md`;
`docs/tasks.md`.
