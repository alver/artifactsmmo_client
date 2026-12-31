# 144 — The Champagne: report

## Summary
- **Start** `9701c32` (`cf2c51b`, 143's landing and S10-20's, plus `Rework notes` of 12-31). **Restart needed: yes**, not in
  20:30–22:30 UTC and not in the two hours before a Sun window (01-01 19:00–21:00 UTC). No request to the game; the live `logs/` read only.
- **A — the purchase** (`stage.ts`, `supply.ts tradeBuys`, `events.ts merchantOrder`, `state/eventorders.ts`): a `merchant` line with a
  `count` and no `for` — `"champagne": { "count": 600, "keep": 0 }` — names a code an event's merchant sells for another currency. At the
  merchant's visit its order buys up to the count held (banked, bagged, worn) with the banked currency above `keep`, in the stage's
  interrupt of the nearest free hero: per batch `deposit-all`, `withdraw` the dust, `buy`; banked after. A batch is
  ⌊bag ÷ (price + 1)⌋ (106 in a 213-item bag): the dust and the bottles fit in the bag together, whichever order the game takes the
  dust and gives the bottles. No gold is read or spent (the queue's `buy` withdraws gold only for a gold price; the journal's `spend`
  records gold and coins only). The validator refuses a code no event's merchant sells for another currency ("merchant.backpack (no
  event's merchant sells it for another currency)"), a `count` or `keep` that is no whole number from 0. The Stage card says the line:
  "Champagne 0 of 600 held (buy: Nomadic Merchant (event), not up, last came 12-30 00:00 UTC, every 30.4 h — 966 Star Dust banked,
  0 kept: 600 at its next visit, 1 Star Dust each, no gold)". Nothing keeps the dust for the stars (the fifth star is made: `starPlan`
  reads none short); the line's `keep` is the only keep.
- **B — drunk only where named** (`stage.ts NAMED_ONLY`, `soloKept`, `partyPotions`; `party.ts stockOf`, `partyQty`; `decide.ts
  taskWorld`; `exec.ts fightSetFor`): the Champagne is out of every fight alone's pool but where the stage's `alone` names its monster;
  a task's fight there, and its rule-4 give-back, read the bank without it; it is never a party potion (off
  `partyPotions` even when `potions` lists it), and a member's stock holds it only at a boss whose `party.farm` line names it — no
  raid, no event's boss, no farm off the line. The executor's own solve (a step with no take) keeps it in the bank. Where named it
  is a utility of the solve like any potion of the belt, taken by the step's withdraw; a step with none banked is planned and fought
  without it (no wait).
- **C** (the 12-31 00:00 World, three slots, five totems, three Healing Aura Runes, state.md's lines): below. The rows by seconds
  saved a bottle: the sandwarden (Fifth) 2,310 s, the desert scorpion (Fifth) 760 s, the Red Dragon 192 s (First) / 98 s (Fifth);
  the baby red dragon and the sand snake ~0. The Empress's farm by its own path was not reached (below, what was left).

## The stage lines to enter (by C's order)
- The purchase, stage 5's `merchant` beside the obsidian's: `"champagne": { "count": 2000, "keep": 0 }` — every banked dust goes at
  each visit (nothing else spends it; a bottle bought before 01-17 keeps). The rows below drink about 1,270 to their ends; the dust
  is 966 now and ~150 a day (~3,500 by 01-17).
- `alone`: `"sandwarden": [..., "champagne"]`, `"desert_scorpion": [..., "champagne"]`, `"red_dragon": [..., "champagne"]` (each the
  line as it stands plus the Champagne). Not `sand_snake` or `baby_red_dragon`: a bottle a win for no second.
- `party.farm`: not yet — the farm's own path with the Champagne is unmeasured (below); 142's E.4 (the held search, the 12-30 World,
  every potion listed) read 94.0% → 97.5% at two a fight.

## C — said, nothing changed
Probe: `D:/Temp/claude/s/610255606948/scratchpad/c144.mts` (scratch) on 144's `src/`. The World: `logs/world/2026-12-31.json`
(00:00 UTC), five Altar Totems banked, a third Healing Aura Rune, the stage's lines plus state.md's (`secrets_in_the_sand`,
`sandwhispers_hidden_treasure`, `a_peaceful_island`; `party.farm` Health Splash, Health Boost, Fire Res, Air Res; `party.runes`
3), no raid's window kept (142's E.4). "With": 10,000 bottles banked and every row's line naming them.

### 1. With and without (p · seconds a win, `winSecOf`: the potions at their chain price · potions a win)
| row | without | with a Champagne |
|---|---|---|
| sandwarden, First | 0% | 0% |
| sandwarden, Fifth | 80.0% · 3,621 s · 1.25 Health Boost | 94.8% · 1,174 s · 1.06 Champagne + 1.06 Health Boost |
| desert scorpion, First | 65.3% (under the floor) · 7,216 s · 1.53 HB | 82.0% · 3,252 s · 1.22 Champagne + 1.22 HB |
| desert scorpion, Fifth | 89.0% · 1,559 s · none | 94.5% · 754 s · 1.06 Champagne |
| sand snake, First · Fifth | 100% · 39 s · none (both) | 100% · 39 s · 1.00 Champagne (both) |
| Red Dragon, First (at a spawn) | 100% · 3,387 s · 6.00 GH + 1.00 Fire Res | 98.8% · 3,193 s · 7.09 GH + 1.01 Champagne |
| Red Dragon, Fifth | 90.3% · 824 s · 1.11 Fire Res | 100% · 726 s · 1.00 Champagne + 1.00 Fire Res |
| baby red dragon, First · Fifth | 99.8% · 51 s · 100% · 51 s, none | 100% · 50 s · 1.00 Champagne (both) |
| the Empress's trio (First + Second + Fifth), the held search on the farm's bank | 0% (no plan passes on the line's four potions) | 46.3% · 432 s · a win 75.8 HS + 2.16 each of HB, FR, AR, Champagne |

- The Empress: the farm's own choice (`partyChoice` after `farmSearch` to its end) returned no choice on this World, with and without;
  the search itself kept 4 parties both times (each passing the floor on its own sets), not rated here. The held search on the farm's
  bank (every potion off the line held out, `party.ts farmBank`'s rule) passes neither way. The kit for the 24 pages (400 wins) is
  therefore not given; on the held plan with the Champagne it would be 30,336 Health Splash and 865 of each of the four others.
- The sandwarden here is 80% for Fifth without (142's E.3 on 12-30: 95%, 1,209 s): the 12-31 World's bank and sets.

### 2. The bottles each row drinks to its end, by seconds saved a bottle
| row | left | bottles | seconds saved | a bottle |
|---|---|---|---|---|
| sandwarden, Fifth | 169 kills (a_peaceful_island) | 179 | 413,543 (114.9 h) | 2,310 s |
| desert scorpion, Fifth | 223 kills | 236 | 179,515 (49.9 h) | 760 s |
| Red Dragon, First | 850 kills (85 scales at 1 in 10) | 859 | 164,900 (45.8 h) | 192 s |
| Red Dragon, Fifth | 850 kills | 850 | 83,300 (23.1 h) | 98 s |
| baby red dragon, either | 0 (its scales done; the 61 bones come with the Red Dragon's kills, 1 in 10 there) | — | ~1 s a win | ~1 s |
| sand snake, either | 201 kills | 201 | ~0 | ~0 |
| desert scorpion, First | 223 kills | 272 | opens it (65% → 82%), Fifth's row is faster | — |

The Red Dragon's two rows are one spawn's pair: its 850 kills split between them. The top three rows drink ~1,270 bottles.

### 3. The dust
- **A day's income** (the journal's `got` of each step and interrupt, counted once a bucket): 12-29 150, 12-30 131 (the bank: 805 →
  966, +161, on 12-30); the week 12-24…30 averages 200 (12-27 and 12-28 246 and 277). By hero, 12-29/30: First 39 and 38, Fifth 31
  and 46, Fourth 30 and 23, Second 25 and 18, Third 25 and 6.
- **The exchange** (`logs/market/`, 12-24 → 12-31 11:04 UTC): the lowest ask 64–74 on 12-24, 39–64 on 12-25, 41–60 to 12-28, 31–36
  since 12-29 (35 at the end, 13 on sale in 6 orders). Others' bids at 40–41 (279–300 units, 8–23 orders) stood 12-24 → 12-28, none
  since 12-29. The book fell from 347 on sale (12-26) to 12 (12-27): ~335 taken at 41–44. The dust's trades are not read (the market
  read takes a code's trades only for a code the planner asks).
- **1,000 more by `bids.star_dust` reopened** (max 50): one above another's bid — 41 a unit on the 12-26…28 book, ~41,000 gold; at
  the max 50,000; the 13 on sale at 35, 455. The fill is the question, as in 124's F.3: no bid stands now to sell into.

### 4. The Nomadic Merchant
- 31 visits on record (the journal's `event` records, 11-21 22:51 → 12-30 00:00 UTC); the gaps run from 3 h to 4 days (12-10 → 12-14,
  12-14 → 12-18). Mean gap 30.4 h (the World's `merchants.gaps`: 109,578 s). The last visit 12-30 00:00 UTC ("nothing to do"); the next
  expected about 12-31 06:25 UTC — none seen by 11:04 UTC (the 12-31 journal).

## Proof
1. `check-champagne` (new, the 12-30 snapshot): 4 of 4. Red on the start (`9701c32`'s `src/` in this tree): 1, 2 and 3 fail; 4 (none
   banked: planned without) holds on both.
   - 1: "buy 600 Champagne for 600 Star Dust (batches 106, 106, 106, 106, 106, 70); keep 500: buy 466"; no gold item; the five
     decisions the same with the line and without, the merchant down.
   - 2: 100 bottles, no line: none in any of the ten steps (with the raid's window and without), First's and Fifth's solves at the five
     monsters, the task's fight (a sandwarden, one kill left), the 40 raid plans (every pair and trio, the Sun and the Fairy at their
     pulls) or the Empress's trio.
   - 3: `alone.sandwarden` naming it, 600 banked: "ach:a_peaceful_island:0@Fifth#1 ×19 {champagne 23, health_boost 23, cooked wolf
     meat 71, gold 2000} 99.5%, 585 s" (without: ×18, 94.5%, 1,273 s); the task's fight there `{health_boost 2, …}`; the raids'
     plans byte-identical with the bottles and without; the Empress's trio 0 a fight off the line, 1.00 on it (96.0%).
   - The step's verdict against 142's E.4 (100%, 540 s): 99.5%, 585 s — the step's seconds carry the walk and the boat.
2. Scenario `champagne` (new): First (50, mithril) at the Owlbear for a listed objective, `alone.owlbear` naming the Champagne, 100
   dust: before the visit its steps take no bottle; the merchant comes — Second buys the 60 in one trip (one batch of its 233-item
   bag), 60 banked, the dust 100 → 40, no `spend` record; First's next owlbear step takes bottles, one drunk a fight over five fights; nothing paused. Red on the start:
   "nobody buys". **Not the sandwarden**: on the fake Fifth of the 12-30 snapshot passes it at 43% (its stats recomputed by the fake)
   with or without the bottles, so no sandwarden step comes; `check-champagne` 3 holds that step on the snapshot itself.
3. `s9-decisions --compare` (`docs/strategy/123/s9.sh`) against the start: 235 of 235 identical — no Champagne is banked in those Worlds.
4. The gate: `npm run check` 309 of 309 on `97c4f38` (1,045 s), the typecheck first; `rework` moved (S10-21: `gear.ts`, `stage.md`) — merged,
   `stage.md` trimmed under its budget, 310 of 310 on `c909de3` (1,028 s); the UI built into a temp directory. `check-docs` green; the reference: `docs/arch/planner/stage.md` (the line, the validator, `alone`, `party.farm`,
   `potions`), `food.md` (the pool), `money.md` and `docs/arch/sync.md` (the order), `checks-party.md`, `scenarios.md`.

## The review
One round (a fresh agent on the task and the diff): no hard rule broken, nothing done unasked but the Stage card's line (the line's
why; so a UI change — the build above). Repaired: (4.3) a task's rule 4 judged the task with the bottles while its fight takes none,
so a task admitted only with a bottle was neither worked nor given back — `cancelOf` now reads the same bank (`decide.ts taskWorld`);
"in one trip" now asserted (one spawn's order, the batches of the buyer's bag); a JSDoc moved back over `stockOf`. Answered:
- the scenario plays the owlbear, not the sandwarden — the fake's stats (Proof 2); `check-champagne` 3 holds the sandwarden's step;
- E.4's verdict checked as ≥ 99%, ≤ 600 s: the step's seconds carry the walk and the boat (99.5%, 585 s);
- the check calls `merchantOrder` directly; `eventorders.ts` (a live spawn, the nearest free hero) is the scenario's;
- `party.farm` is keyed by boss, not by the farm: a party at a boss the line names drinks it, the farm or not — only the farm stands
  at such a boss (the duskworm, the one boss of an event, has no farm line);
- (4.1) a batch assumes `deposit-all` empties the bag: with no bank slot for the bottles the next batch's withdraw or buy would
  pause the queue — as any merchant purchase's would (181 codes in 210 slots on 12-30);
- (4.2) the dust withdraw throws if the bank holds less than the order was cut from — nothing else spends dust since the fifth star.
No second round: the repairs are two lines and a comment.

## What was left
- **The Empress's farm by its own path** (C.1's first row): the farm's choice gave none on the probe World and the 4 kept parties were
  not rated; the row's p, seconds and the 24 pages' kit with and without the Champagne are for the next probe (`keptFarm` on the kept
  sets). Until then no `party.farm` line names it.
- **The game's order of a currency purchase** (the dust taken before or after the room for the bottles is checked) is unread: the batch
  is sized for both at once (106 a 213-item bag), twice the trips a bagful would take.
- The C rows are the full solve alone (no spawn's share, no walk for the island's rows beyond `winSecOf`'s).

## Files
- `src/plan/planner/{stage,supply,party,decide,types}.ts`, `src/plan/events.ts`, `src/state/{eventorders,exec,stage}.ts`,
  `src/ui/RoadmapTab.tsx`.
- New: `scripts/check-champagne.mts`, `scripts/scenarios/champagne.mts`.
- `docs/arch/planner/{stage,food,money}.md`, `docs/arch/{sync,checks-party,scenarios}.md`; `docs/tasks.md`.

Run: 10:45–13:23 (local, 12-31 10:45–13:23) · claude-opus-5-5 · gate 2 runs, 1,045 / 1,028 s · review: 9 findings, 3 repaired / 6 answered
