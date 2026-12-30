# 143 — A party's three artifact slots: report

## Summary
- **Start** `4e2bd4f`: 142's landing `b60e59b` plus the chat's notes (`Rework notes`: the task file, `docs/state.md`, `S10-20`). No request
  to the game. Nothing written under `logs/` or `.ammo/`; `stage.json` not edited.
- **Restart needed: yes** (planner code). Alex's, by 19:00 UTC on 01-01 (the Sun's window is 21:00 UTC), never 20:30–22:30 UTC. If
  142's restart has not happened yet, one restart covers 141, 142 and 143.
- **A.** A party's member follows its fight alone's rule (`stage.ts wisdomAsked`): where its combat XP is not asked (every hero today),
  the party's search, the farm's, a raid's splits and kits and an event's boss fix no wisdom artifact; its share names the three
  slots (the solve's combat artifacts, then the kit's prospecting, else `""`), and its reset (which already had `unpin`) banks a
  worn guide or map the party's solve did not pick. A member under its cap keeps the pinned two, as before.
- **B.** The plan no longer moves with what a member wears. It took A and one more repair: the party's solve counted the members
  before it against a later member's **own** artifacts (First's own star "used up" Fifth's), so a guide worn or banked changed
  who could take what. Now, for artifacts, a member's own copies are its own and the others' takes count against the bank's
  (the raid's `holds` already did this). That also removes a set naming the star twice (the start's Sun plan for Fourth).
- **C.** The star and the totem as 142's C (neither short on the 12-30 World). The Life Crystal moves either raid's damage by about
  0.1%: no rule; said below.
- **D.** Four checks' premises moved: `check-raid-parties` 5, `check-raid-pieces` 3, `check-traded` 4 and `check-sap-craft` 1 and 4,
  each repaired by its point (below). `s9-decisions`: 229 of 235 rows identical, six moved through the raids' kits.
- **E.** The Sun's split plays 99.3% at 22,133 damage a won fight, 7 fights (was 99.5%, 20,019, 5); the Empress's trio 94.0% at 198 s a
  win and about 8.5 Enhanced Health Splash a win (was 70.0%, 274 s, 46). Why the 12-30 Sun fielded Third + Fourth: E.3.
- **Within the cap** (four hours): A to E and the gate in about 2 h 40.

## A — the rule, as built
- `reach.ts wornPinned(ch, world, party)`: nothing fixed where `wisdomAsked(ch, world, "combat")` is false, whether a party's or
  not. Where it is asked, a party's member fixes the ones it wears (as before), a fight alone also the pool's.
- `decide.ts memberWear(ch, slots, world)` — a party member's share as its reset wears it: `wornAs` with the World (the solve's
  combat artifacts, a guide the solve picked as a piece) and, where nothing is pinned, the kit's artifacts in the other slots
  (`wears.ts kitOf`: prospecting, else `""`, which banks a worn guide or map). Every member's share uses it — the boss's party
  (`party.ts choiceOf`), the raid's (`raidChoice`), an event's boss (`events.ts bossParty`, on the World with the members before it
  out) — so a pulled member's step (`state/planner.ts joinParty`, `m.wear`) names its three slots too. The deciding member's step
  adds the bag as before (`kitOf` in `decide.ts`, `s10/index.ts`); `kitOf` lost its `party` flag.
- **The executor needed nothing.** A party member's reset item has `job: { kind: "fight" }`, so `exec.ts unpinned` already gave it
  `unpin`; a round's mid-job swap leaves artifacts alone (`queue.ts midJob`). Before 143 its `wear` left the pinned slots unnamed, so
  the guide and the map stayed on.
- **The party's solve** (`party.ts setOf`, `partyPlan`): with stages, a member's own artifacts (worn, in its bag) are its own; what
  the members before it took counts against the bank's copies. A World without stages decides as before (`.claude/rules/planner.md`). Other gear (runes, potions, weapons) still counts against the stock whoever
  holds it, as before (`shortcut:` in `setOf`): opening it moved `check-farm`, `check-party-event` and four raid checks — the
  event's party picking a potion the bank held 11 of. That is a task of its own.
- **A fight's kit adds no combat artifact its set left out** (`jobgear.ts artifactsFor` under `unpin`, the review's point): 142's
  rule for the guide, extended to the star and the totem, which the kit would otherwise take by their prospecting. A party's plan may
  have given the last banked star to another member; a fight alone's solve left it out because it moves nothing there. So the kit is
  the set's combat artifacts, then prospecting that moves no fight (the pearl), then `""`. `s9-decisions` and `check-slots` unchanged.
- The planner and the executor judge the same set: `check-party-slots` 3 rates the sets each member wears after its reset at the
  Sun's pull and gets the plan's p (99.5% = 99.5%).

### What a member wore, before → after (the 12-30 snapshot, five totems banked; the snapshot has every hero in the guide and the map)
| | the Sun's party with Fourth (start: First + Fourth) | after (First + Fourth) | the Empress's trio, the plan's artifacts | after |
|---|---|---|---|---|
| First | guide, totem, map (one slot) | totem, star, pearl | guide, map, totem | totem, crystal, star |
| Fourth | guide, crystal, map | guide, star, pearl (the guide's 25 HP picked) | — | — |
| Second | — | — | guide, map, star | totem, star (+ the kit's prospecting) |
| Fifth | — | — | guide, map, totem | totem, star (+ the kit's prospecting) |

Each reset at the pull is one unequip and one equip (`check-party-slots` 3).

## B — the plan the same whatever is worn
`check-party-slots` 1: the Sun's plan (split, each member's set as worn, take, potions a fight, p, damage, fights, the kit's potions)
with Fourth in the guide and the map, in the guide alone and in a doll and a pearl; the Empress's with Second in the same three: all
identical. On the start the Sun's moves with each (`Fifth + Second + Third | First + Fourth` at 98.0% / 98.5% for the second party).
- Without the own-artifacts repair (A alone) the Sun's still moved: 25,936 → 24,318 damage, 4 → 3 fights.
- A World made by hand must move a member's stats with its gear (the game does): `baseStats` is the totals less the worn items, so
  a guide taken off by its slot alone leaves its 25 HP in the base. The first B run read that as a difference.

## C — who gets which while one is short
- The star and the totem: 142's rule (`star.ts starOut`), unchanged. On the 12-30 World neither is short (five stars held, five
  totems banked), so nothing moves.
- **The Life Crystal** (`c143` probe: each party of the split with the crystal on each member in turn, in the slot of an artifact
  that does nothing in a fight; p and damage a won fight):

| | as planned | none | on each member |
|---|---|---|---|
| the Sun, Fifth + Second + Third | 99.3%, 22,133 (on Fifth) | 99.3%, 22,104 | Fifth 22,133 · Second 99.5%, 22,106 · Third: no idle slot (a combat piece out: 92.8%) |
| the Sun, First + Fourth | 99.5%, 17,551 (none) | — | Fourth 98.8%, 17,570 · First: no idle slot |
| the Fairy, First + Second + Third | 100%, 20,926 (on First) | 100%, 20,942 | Third 20,910 · Second 99.8%, 19,015 |
| the Fairy, Fifth + Fourth | 99.0%, 22,465 (none) | — | Fourth 99.3%, 22,488 · Fifth 97.3% |

  It serves Fifth best at the Sun (+29 damage, what the plan does) and Fourth at the Fairy (+0.3 points, +23). Either way it is
  about 0.1% of a won fight's damage: not worth a rule. Moving it between the parties of a split would mean solving the split
  again; it goes, as before, to the first party solved on the whole bank.

## D — the checks whose premises moved
Four, each repaired by its case's point (two found by the area's run, two by gate 1):
- **`check-raid-parties` 5** (a party of workers alone): with the members' three slots the Fairy's search on `copy-2026-12-26-1220`
  settles on First + Second + Third | Fifth + Fourth, so no party of workers is in it. The case now puts the start's split (First +
  Fifth + Second | Third + Fourth) in force in the World and tests its point: Third's decision is the raid step, Fourth's none,
  First's the raid with its party. The move it stands for: a stronger trio wins the split.
- **`check-raid-pieces` 3** (a banked raid piece): the raid's plan on `world-2026-12-04-1240` now does better without the Snakeskin
  Armor (99.5% crossed, more damage a second, against 99.8% in it). The case asks that it be worn by the raid's tank or nobody, and
  that the why name it where worn; case 2 still has the kit plan wearing it on its tank. Every pool, a fight alone, the lich and the
  tidy as before.
- **`check-traded` 4** (banked totems worn with no trade): it asked First's party step to keep "the pinned left on" — the 142 premise 143
  removes, First being capped. It now asks that First wear no Lost World Map (the guide only where the plan picks it) and no artifact
  twice, and no longer counts a `""` strip as an artifact. The totems, no trade and the farm as before.
- **`check-sap-craft` 1 and 4** (task 140's sap from the wood): its numbers are the Sun kit's ask on 12-29. With the members' three
  slots the split search lays the kit in for two parties there, and the ask from the drink record (16 a fight × 11 fights × the
  parties) doubles: 176 → 352 Enhanced Health Splash, 55 → 110 sap short, and the kit's Health Splash goes short too, so Fourth gathers
  nettles where it made planks. The check's World now has `party.raidParties` 1 — the kit's one party, as on the start — and holds its
  point (the sap crafted from the wood, then the planks). The same move is s9's 12-29 Magic Sap rows.
- Every other party, raid, farm and key check holds as it stood. A first cut counted a member's own copies of every piece (runes,
  potions) as its own; that moved 13 checks — the event's party onto a potion the bank held 11 of, the farm's cloaks — and was
  narrowed to the artifacts (A, "What was left").

## E — said, nothing changed (the 12-30 World, five totems banked, each raid at its pull, its split searched as the runtime does)
Probe: `D:/Temp/claude/s/216538824145/scratchpad/p143.mts` (scratch), on the start's `src/` and on 143's.

### 1. The raids
| | before | after |
|---|---|---|
| **the Sun**, the split | Fifth + Second + Third / First + Fourth | the same |
| Fifth + Second + Third | 99.5%, 20,019 a won fight, 5 fights | 99.3%, 22,133, **7 fights** |
| a fight: Fifth · Second · Third | 1.0 HB + 1.0 FR · 5.6 HS · 17.4 HS + 0.4 GH | 1.0 FR + 1.0 HB · 14.3 HS · 3.5 HS + 0.5 GH |
| First + Fourth | 96.8%, 15,455, 1 fight (the held search) | 99.5%, 17,551, 1 (the held search) |
| a fight: First · Fourth | 1.0 FR + 9.7 GH · 32.0 EHS + 1.0 HB | 1.0 FR + 9.5 GH · 32.0 EHS + 1.0 HB |
| **the Fairy**, the split | First + Second + Third / Fifth + Fourth | the same |
| First + Second + Third | 99.3%, 18,735, 5 fights | 100%, 20,926, 5 |
| a fight: First · Second · Third | 1.0 AR + 1.0 HB · 16.9 HS · none | 1.0 HB + 1.0 AR · 0.5 GH · 13.7 HS |
| Fifth + Fourth | 99.8%, 21,434, 5 | 99.0%, 22,465, 5 |
| a fight: Fifth · Fourth | 1.0 AR + 25.7 GH · 6.7 HS + 0.5 GH | 1.0 AR + 26.0 GH · 8.4 HS + 0.6 GH |

(EHS Enhanced Health Splash, HS Health Splash, GH Greater Health, HB Health Boost, FR Fire Res, AR Air Res.)

**The Sun's kit** (`kitPotions`, the drink record cleared, 6 and 8 fights the most on record):

| | EHS | HS | GH | HB | FR |
|---|---|---|---|---|---|
| a window of 11, before → after | 352 → 352 | 254 → 197 | 112 → 111 | 22 → 22 | 22 → 22 |
| a window of 14, before → after | 448 → 448 | 323 → 251 | 142 → 141 | 28 → 28 | 28 → 28 |

The EHS is the kit split's First + Fourth (Fourth's 32 a fight), the same plan before and after; the Health Splash falls with the
first party's.

**The Magic Sap a win** (an Enhanced Health Splash is half a sap) — every party the split search weighs, each on the whole bank,
and the splits of two of them:

| party | before: p, damage, sap a win | after |
|---|---|---|
| First + Fifth | 99.8%, 13,013, 11.3 | 97.8%, 17,677, 15.7 |
| First + Fifth + Second | 99.3%, 20,027, 3.7 | 100.0%, 24,318, 0.0 |
| First + Fifth + Third | 100.0%, 15,850, 3.7 | 100.0%, 22,012, 0.0 |
| First + Fifth + Fourth | 99.3%, 20,027, 3.7 | 100.0%, 24,318, 0.0 |
| First + Second | 97.0%, 15,861, 13.0 | 98.3%, 18,858, 8.8 |
| First + Second + Third | 100.0%, 19,372, 3.4 | 100.0%, 21,491, 3.1 |
| First + Second + Fourth | 100.0%, 19,266, 3.4 | 100.0%, 22,628, 3.1 |
| First + Third | 83.5%, 11,270, 0.0 | 78.8%, 15,169, 0.0 |
| First + Third + Fourth | 99.8%, 19,580, 0.0 | 100.0%, 21,788, 0.0 |
| First + Fourth | 97.0%, 15,861, 13.0 | 98.3%, 18,858, 8.8 |
| Fifth + Second | 99.5%, 18,042, 7.6 | 99.0%, 20,504, 7.3 |
| Fifth + Second + Third | 99.5%, 20,019, 0.0 | 99.3%, 22,133, 0.0 |
| Fifth + Second + Fourth | 99.3%, 21,683, 0.0 | 99.3%, 25,374, 0.0 |
| Fifth + Third | 83.3%, 16,055, 0.0 | 91.0%, 18,365, 0.0 |
| Fifth + Third + Fourth | 100.0%, 19,189, 0.0 | 100.0%, 21,639, 0.0 |
| Fifth + Fourth | 99.5%, 18,042, 7.6 | 99.0%, 20,504, 7.3 |
| Second + Third + Fourth | 100.0%, 19,600, 7.7 | 98.0%, 20,255, 3.7 |
| Second + Fourth | 97.0%, 17,438, 14.9 | 93.5%, 18,232, 13.6 |
| Third + Fourth | 97.8%, 12,356, 11.2 | 92.5%, 16,496, 8.3 |

| split | sap a win before | after |
|---|---|---|
| First + Fifth / Second + Third + Fourth | 19.0 | 19.4 |
| First + Fifth / Second + Fourth | 26.3 | 29.2 |
| First + Fifth / Third + Fourth | 22.5 | 24.0 |
| First + Fifth + Second / Third + Fourth | 14.9 | 8.3 |
| First + Fifth + Third / Second + Fourth | 18.6 | 13.6 |
| First + Second / Fifth + Third | 13.0 | 8.8 |
| First + Second / Fifth + Third + Fourth | 13.0 | 8.8 |
| First + Second / Fifth + Fourth | 20.6 | 16.1 |
| First + Second / Third + Fourth | 24.1 | 17.1 |
| First + Second + Third / Fifth + Fourth | 11.0 | 10.5 |
| First + Second + Fourth / Fifth + Third | 3.4 | 3.1 |
| First + Third / Fifth + Second | 7.6 | 7.3 |
| First + Third / Fifth + Second + Fourth | 0.0 | 0.0 |
| First + Third / Fifth + Fourth | 7.6 | 7.3 |
| First + Third / Second + Fourth | 14.9 | 13.6 |
| First + Third + Fourth / Fifth + Second | 7.6 | 7.3 |
| First + Fourth / Fifth + Second | 20.6 | 16.1 |
| First + Fourth / Fifth + Second + Third | 13.0 | 8.8 |
| First + Fourth / Fifth + Third | 13.0 | 8.8 |
| Fifth + Second / Third + Fourth | 18.8 | 15.6 |
| Fifth + Third / Second + Fourth | 14.9 | 13.6 |

### 2. The Empress's trio (First + Second + Fifth, the engine's "held" search, no raid's window kept — 142's E.2)
| | p | a win | potions a fight | potions a win | the kit for the 24 pages (400 wins) |
|---|---|---|---|---|---|
| before | 70.0% | 274 s | 32.2 EHS + 1.9 HS + 1.0 each of water, health and air boost | 46.0 EHS + 2.8 HS + 1.4 each boost | 18,415 EHS, 1,115 HS, 572 of each boost |
| after | 94.0% | 198 s | 17.7 GH + 8.0 EHS + 1.0 AR + 1.0 water boost | 18.8 GH + 8.5 EHS + 1.1 AR + 1.1 water boost | 7,538 GH, 3,390 EHS, 426 AR, 426 water boost |

E.2's three-slot column, reached on the pieces held (`check-party-slots` 2). The Sun's First + Fifth + Fourth: the raid's plan in
what is held 100%, 24,318 a won fight (E.2: 99.3%, 22,117); the "held" search alone reads 99.5%, 20,893 — First's tank set there
takes the map where E.2's took the star (turns survived tie; the raid's crossing takes the star back).

### 3. Why the Sun of 12-30 fielded Third + Fourth and left First out
The window opened at 21:00 UTC. At the pull (20:48:24) the split in force was the one settled at 20:44, Fifth + Second | Third + Fourth,
so Third's decision was the raid with Fourth (90% crossed, 11,160 a won fight, 6 fights) and Fifth + Second waited ("the kit: 0
Enhanced Health Splash Potion held, a fight drinks 26": Fourth's take, 30.8 a fight, had the bank's). They played 5 fights, 3 won, 2
lost, 39,015 damage, 118 Enhanced Health Splash and 49 Health Splash drunk. First was free — on, not blocked, on its Imp task since
18:30 — so it was in the search's pool every time. The split changed eleven times between 18:44 and 21:35 as the bank moved (Third
brewed Enhanced Health Splash all day, 66 → 288 held): with First at 18:44, 19:09 and 19:55 (First + Third + Fourth | Fifth +
Second) and at 20:10 and 20:19 (First + Second | Fifth + Fourth), without it at 18:49, 19:45, 20:29 and 20:44. The search ranks a
split by the fights the stock pays first, then damage. First's raid sets drink Greater Health (9.7 a fight in the 00:00 World's First
+ Fourth), and the 19:02 event line says the bank was short of it for a window with First in it: "Greater Health Potion: 205 held,
the raid's next window keeps 276; Health Boost Potion: 45 held, … keeps 64". So the last splits before the pull, built on the day's
Enhanced Health Splash and not on Greater Health, paid more fights without First. This is read from the journal and the raw log;
the World at 20:44 is not on file (the snapshot is 00:00's), so the tally itself was not replayed. 143 does not change that
reason: First's Greater Health a fight is 9.5 after it.

## `s9-decisions --compare` against the start (`docs/strategy/123/s9.sh` on both trees): 229 of 235 rows identical
Six rows move, in two Worlds, all through the raids' kit plans (the members' three slots):
- **12-27, Fifth's Sonnengott keys:** ×8 "an entry and 2 ways back for each of 5" → ×6 "an entry and 1 way back": the kit split's plans
  win more often, so fewer losses are kept for.
- **12-27, First's why:** the Fennec's belt waits for 82 more Greater Health (146 of 228 free) instead of 176 (52): the raids' windows
  keep less Greater Health.
- **12-29, Fifth and First:** the Red Slimeball step for the Red Dragon's Fire Res belt (320 kills each) is gone — the raids keep less
  Fire Res, the belt is not short — and they take Draconic Harvest (Fifth) and the monsters task (First).
- **12-29, Second's and Fourth's Magic Sap:** 55 → 116: the Sun's kit split is now two parties, so the record-based ask (16 EHS a
  fight drunk at most × 11 fights) counts twice: 176 → 352 EHS.

## Proof
1. **`check-party-slots`** (new, 4 cases, the 12-30 fixture with five totems): all pass. On the start 1, 2 and 3 fail; 4 holds.
2. **`slots-raid`** (new scenario): a capped Ann goes lone fight → the Fairy's window with Ben and Cy → gather. Artifacts change only
   at the three resets, one unequip and one equip each; seven moves; nobody stands; the first raid fight at the opening. It passes
   on the start too: the executor already unpinned a member's reset there, and the scenario hands it the new `wear` — what 143
   moved is that `wear`, which `check-party-slots` 3 holds.
3. **`s9-decisions --compare`**: above.
4. **The gate**: run 1 (`e82307b`) 304 of 306 in 1,005 s — `check-traded` 4 and `check-sap-craft` 1, 4, premises repaired (D); run 2
   306 of 306 in 974 s on `ee497f3`.
5. **The reference**: `docs/arch/gear.md` (the pin for a party's member, `memberWear`, the checks), `docs/arch/planner/party.md` (the
   sets: the bank's artifacts, the share's `wear`), `docs/arch/fight.md` (the fixed pieces), `docs/arch/scenarios.md`,
   `docs/arch/checks-party.md`; `check-docs` green.

## The review
**Round 1** (the diff of `5a416a1` + `4ead0ca`): 11 findings, 5 repaired, 6 answered.
- **Repaired:**
  1. *The same set (CLAUDE.md): a member's kit could add a star or a totem by its prospecting that the party's plan left to another
     member* — at the next shortage two resets would name one banked copy, the second fall back to its solo set, and the gate judge a
     set the plan never rated: `jobgear.ts artifactsFor` (A).
  2. *B for the Empress compared p, combat artifacts and potions only:* now its whole sets and each member's wear (`memberWear`).
  3. *B for the Sun's split rode the search's cache* (its key is the fleet's gear wherever it is, so a variant reuses the base's
     search): case 1 now compares every pair and trio the search weighs, each solved on the variant — 20 of 20 equal.
  4. *`gear.md` said a pinned member's artifacts are fixed in the farm's search:* `farmGen` moves every piece it holds (before 143 too);
     the line no longer says it.
  5. *The own-artifacts count applied in Worlds without stages* (`.claude/rules/planner.md`): now only with stages.
- **Answered:**
  - *The Empress through the farm's path:* the 12-30 stage has no `party.farm`, so no farm is on that World; the farm's search starts
    from the held plan's ends (`farmGen`), which B now holds whole.
  - *The kit keeps a worn artifact worth nothing (a doll, `artifactsFor` rank 3):* in a slot the kit would leave empty — no swap for
    nothing (044). It moves no fight and no take.
  - *C:* in this report.
  - *D: the Fairy's new split is asserted nowhere:* `check-raid-parties` 1 holds its points (two parties at the floor, disjoint, each
    member's choice its party's); no case's point is the composition.
  - *Proof 1.3 uses its own differ loop:* it applies the real differ's (`nextGearAction`) actions one by one, as `check-slots` 5 does;
    `plannedSet` only drops a kit piece the bank lacks, and all are held here.
  - *Proof 2 hands the scenario its `wear`:* as `slots-capped`; `memberWear` on the real snapshot is `check-party-slots` 3's.

**Round 2** (the diff to `e82307b`): 8 findings, none repaired, 8 answered (no `src/` change, so no third round).
- *The report, its row, C:* written.
- *D's moves to name:* above (the Fairy's split; the armour; and the two gate 1 found).
- *`check-raid-pieces` 3 weakened:* its point — out of every pool, no fight alone, no boss's party, the tidy — holds; case 2 holds the
  kit plan wearing it on its tank. What moved is the raid plan's own pick, said in D.
- *Proof 1.3 is modelled (unpin passed, the gate rebuilt, the scenario's wear hand-made):* the real reset's `unpin` for a party's fight
  item is `slots-raid`'s (the queue's reset, the hook saying not asked); offline the gate is rated as the plan is (`applyGear` on the
  member's base), the API's stats being the game's.
- *A pinned leader (a fighter under the cap) can still get a star in its kit by prospecting:* true, before 143 too; "What was left".
- *The kit rule reaches lone fights and the executor's sets:* yes, on purpose (A); `s9-decisions` shows no row of it (the same six).
- *One more unequip and equip at the pull:* no — the three slots ride the reset's one batched unequip and one equip (`check-party-slots`
  3, `slots-raid`); the guide and the map ride its deposit. `raid-pull-free` and `raid-loop` pass.
- *The Fairy's split moved and `checks-party.md` now says "two parties":* the composition was no case's point (D).

## What was left
- **Other gear in the party's solve** still counts against the stock whoever holds it (a rune or potion a member holds can be "used
  up" by the member before it). Opening it is right but moves the event's party onto a potion held in tens (`check-party-event` 1:
  11 Small Health Potions, 21.7 a win) and the farm's cloaks — the kit pass does not weigh a potion's stock. A task of its own.
- **The Life Crystal** across a split's parties: left to the first party solved (C).
- **The "held" search's tank solve** can fill a slot with an artifact that does nothing (the map, the pearl) where a star ties on
  turns survived; the raid's crossing repairs it, a boss's held plan does not (E.2).
- **A pinned member's kit** (a fighter under the cap leading a party) can still add a star or a totem by its prospecting, outside the
  plan's count — the review's round 2, unchanged by 143 and rare while the fighters are capped.
- **The Sun's splits churn**: on 12-30 the split in force changed eleven times between 18:44 and 21:35 UTC (E.3).

## Files
- `src/plan/planner/{reach,decide,wears,party,events}.ts`, `src/plan/s10/index.ts`.
- New: `scripts/check-party-slots.mts`, `scripts/scenarios/slots-raid.mts`. Changed: `scripts/check-raid-parties.mts` (5),
  `scripts/check-raid-pieces.mts` (3).
- `docs/arch/{gear,fight,scenarios,checks-party}.md`, `docs/arch/planner/party.md`; `docs/tasks.md`.

Run: 22:05–00:45 (local, 12-30 22:05 – 12-31 00:45) · claude-opus-5-5 · gate 2 runs, 1,005 / 974 s (304 of 306: two moved premises; then 306 of 306 on `ee497f3`) · review: 19 findings in two rounds, 5 repaired / 14 answered
