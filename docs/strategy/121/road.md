# 121 B, C, D, H — the phases to 02-24, the engine's list, Alex's decisions, the potions' chain

**The model** (`road.mts`, 116's: the forward model as the outlook plays it — no market, no live events, no raid, no
merchants; every step in flight seeded) on the World of 12-21 13:28 UTC, 30 days, one road a phase's lines:
`base` (stage 5 as it stood at 13:28), `alch` (+ master_alchemist), `brew` (+ master_alchemist, potion_brewer, 50 Lava
Fish banked), `book` (+ elementary_book), `both` (+ elementary_book, master_alchemist), `heart` (+ those and heartbound,
`alone.sandwarden`). The chat's lines of 12-21 13:50 (master_alchemist, potion_brewer, `bids.lava_fish`) are `brew`'s
without the fish. A date from the model is "model"; the rest is an estimate ("est."), from the trends in `open.md` and
the sims in `weapons.md` / `sun.md`. **The model has no raid and no event: the queen, the magic, the gate, the
corrupted events and the Sun are estimates in every row.**

The roads were cut at 14:00 UTC (the farm's party steps make a model day ~12 min): `base` played to 01-03, `alch` to
01-07, the four with the farm to 12-24 … 12-27. Points at each day's end (`roads.mjs`):

| road | 12-23 | 12-26 | 12-28 | 12-31 | 01-03 | 01-07 | played to |
|---|---|---|---|---|---|---|---|
| base | 125 | 125 | 130 | 131 | 135 | — | 01-03 |
| alch | 127 | 127 | 132 | 133 | 137 | 137 | 01-07 |
| brew (the fish banked) | 129 | — | — | — | — | — | 12-25 |
| book · both | 125 · 127 | 125 · 127 | — | — | — | — | 12-27 · 12-26 |
| heart | 127 | — | — | — | — | — | 12-24 |

| code | the day (model) |
|---|---|
| potion_brewer | 12-21 with the 50 fish banked (`brew`) |
| master_alchemist | 12-23 (`alch`, `both`, `brew`, `heart`) |
| tasks_coins_fan | 12-28 (~58 tasks a day; live ~25 when the 50s are free) |
| pearl_fisher | 12-29 (`base`), 12-30 (`alch`: Third on the flowers two days) |
| a_favored_champion | 01-02 |
| elementary_book | 7 → 9.5 (`book`), 10.3 (`both`), 11.9 (`brew`) pages by 12-25/27: potion-bound, ~0.5–1 a day |
| heartbound | 0 by 12-24: no sandwarden hunted (`alone` named, no belt for a standing monster: E3) |

**What the road's hours say** (`base`, 12-21 → 01-03): after weaponcrafting 50 (model 12-22) Second spends ~300 h on
fallback maple wood, Fourth ~250 h on fallback mithril ore, Third ~155 h on fallback salmon, the 50s on tasks — **~700
hero-hours with nothing asked** in 13 days. That is the capacity phases 7–9 take (E's kills, the farm, the gate).

## B. The phases

Each phase is the last stage's fields as data. A stage whose `fighters` (50) stand is passed at once, so the chat
writes each phase as the new last stage (or edits stage 5's lists in place); the lines below are only what changes.

### Phase 6 — the lines of today (12-21 → ~12-30)

- **Goal**: what stands in the bank and the counters: master_alchemist, potion_brewer, elementary_book,
  corruption_eradicator; weaponcrafting 50 (Second, live ~12-25; model 12-22), Fourth's and Third's combat (`lone`;
  model: Fourth 50 on 12-23, Third 48 on 12-26). The pieces from the bank for phase 7 (Fire Shield, Darkforged Shield,
  White Knight Pants, Greater Emerald Amulet; the Life Crystal by E5).
- **Lines** (beside the chat's of 13:50):
  ```json
  {"achievements": ["elementary_book", "corruption_eradicator"]}
  ```
- **Engine**: **120** (the stack overflow; restarted 13:45 as run `ngv5`); **E1** (small) only if `bids.lava_fish` buys
  nothing by 12-22 (G: by the code it will not).
- **Takes**: master_alchemist +2 (model 12-23), potion_brewer +2 (the day the fish is banked; model `brew`: the same
  day), pearl_fisher +1 (model 12-29), tasks_coins_fan +5 (model 12-28; live est. ~01-03: the live tasks ran at ~25 a
  day, the model's at ~58), a_favored_champion +4 (model +10 a day: ~12-31), queen +3 (est. ~01-01 … 01-05),
  elementary_book +4 (listed now it is potion-bound: the model's farm takes one win at a time — "1 now", Second drinking 9.3 Health Splash a win — and rolls ~0.5–1 page a day, 7 → 10.3 by 12-25 in `both`; with the four of phase 7 it drinks none, ~380 wins ≈ 17 h of the trio: **est. ~01-05**), corruption_eradicator +4 (est. ~01-02: 11 days of corrupted spawns). **Up to +25.**
- **Hours**: Third ~30 h (the flowers) and ~3 h (the brews); the trio ~30 h (the farm: 380 wins); the 50s ~1 h a
  corrupted spawn (~1.5 a day).

### Phase 7 — the weapons (~12-25 → ~01-10)

- **Goal**: the Adamantite Sword and the three bank pieces → **the gate listed the day they stand** (est. ~12-30); the
  Heart Amulet and the Adamantite Boots (E's kit) → heartbound; the four (the Fire Shield, Life Crystal, Enchanted Rune,
  the Altar Totems of a_favored_champion).
- **Lines** (the pieces first; the gate's two the day the sword is made):
  ```json
  {"pieces": ["adamantite_sword", "darkforged_shield", "white_knight_pants", "greater_emerald_amulet", "heart_amulet", "adamantite_boots", "fire_shield"],
   "achievements": ["heartbound"],
   "alone": {"dusk_beetle": ["enhanced_health_potion", "greater_health_potion", "health_boost_potion", "minor_health_potion"],
             "sandwarden": ["greater_health_potion", "enhanced_health_potion", "health_boost_potion"]}}
  ```
  then
  ```json
  {"achievements": ["closing_the_gate", "welcome_to_hell"], "pieces": ["hell_reaper"],
   "alone": {"efreet_sultan": ["minor_health_potion", "health_boost_potion", "enhanced_health_potion"], "grimlet": ["enhanced_health_potion", "health_boost_potion"]}}
  ```
  (`alone` is replaced whole by a patch: the chat keeps stage 5's `sea_marauder` and `grimlet` entries in it.)
- **Engine**: **E3** (small–medium), **E5** (small), R3 (small).
- **Takes**: heartbound +3 (est. ~01-05), closing_the_gate +4 (est. ~01-07: efreets in 2 portals, grimlets in ~3),
  welcome_to_hell +3 (the day after: the Book is the gate's reward, 4 efreet cloth from the 500), magic_lumberjack +2
  (on the road, est. ~01-12). **+12.**
- **Hours**: the 50s ~4 h at ~56 beetles and 60 sandwardens; ~70–110 h of potions' chain (the planner's price); the
  gate ~3–5 spawns × three 50s ≈ 15 hero-hours, no potion.

### Phase 8 — the Empress (~01-08 → ~01-25)

- **Goal**: two Moonlight Staffs and two more Adamantite Boots (the three totems held) → the Empress's trio at 84% (sim)
  → around_the_world and sands_of_power in one kill. art_of_teleportation beside it (E2).
- **Lines**:
  ```json
  {"pieces": ["moonlight_staff"], "achievements": ["sands_of_power"],
   "merchant": {"diamond": {"for": "sands_of_power", "max": 50000, "gold": 150000}}}
  ```
  (around_the_world is listed already; the boots' count is three wearers'.)
- **Engine**: **E6** (medium: the party's slot search — `partyPlan` passes the kit at 84% but 0% for hunter2's, 114 E),
  **E2** (medium).
- **Takes**: sands_of_power +3 and around_the_world +5 (est. ~01-20, **at risk**: the sim's search), art_of_teleportation
  +2 (with E2 and the 19,400 gold of 12-16). **+10.**
- **Hours**: ~145 beetles (0 h in E's kit, ~2 h of fights), 60 sandwardens (~50 h of potions); 1–2 tries at 5.4 h; 3
  sandwhisper keys an entry (4 held).

### Phase 9 — the Sun (~01-20 → 02-24)

- **Goal**: the keys in E's kit (~30 h of the 50s), 8 windows from the first ≤ 02-01; the fennecs (magic_power), the
  Sunsting's solar scorpions (carnivore) in E's kit.
- **Lines**: `sun.md` F.5's (the second raid, `achievements` + king_of_the_sun, ultimate_rune), then
  ```json
  {"achievements": ["magic_power", "carnivore"], "pieces": ["magic_shield"],
   "alone": {"desert_scorpion": ["enhanced_health_potion", "greater_health_potion"], "fennec": ["enhanced_health_potion", "greater_health_potion"], "solar_desert_scorpion": ["enhanced_health_potion", "greater_health_potion"]}}
  ```
- **Engine**: **E4** (medium) with 114 E's two small items.
- **Takes**: king_of_the_sun +5, ultimate_rune +4 (est. ~02-08 … 02-15 from a first window 01-22 … 02-01), magic_power +3
  (est. ~02-10: 30 scorpions + 32 fennecs, ~70 h of potions), carnivore +2 (est. ~02-15: 100 solar scorpions at 0.86 h ≈
  86 h), magic_harvester +3 (on the road, est. 02-05 … 02-10, at risk). **+17.**
- **Hours**: ~240 fleet-hours for the Sun (`sun.md` F.5) + ~160 h of potions for the other two.

### Silver (158) and the forecast

| by | the model (`alch`, + 2 for the fish of `brew`) | est., phases on time | est., the at-risk ones late (the gate, the Empress, the Sun) |
|---|---|---|---|
| 01-01 | 133 (135) — alch, tasks, pearl | 140–143: + the queen, corruption_eradicator | 135 |
| 01-15 | 137 (139) by 01-05 — + favors | **~162**: + elementary_book, heartbound, the gate 7, magic_lumberjack | ~148 |
| 02-01 | — | ~172: + the Empress 8, art_of_teleportation | ~162 |
| 02-24 | — | ~189: + the Sun 9, magic_power, carnivore, magic_harvester | ~168 |

- **Silver (+33)** — the cheapest 33: phase 6's 25 (no new piece; 120 and perhaps E1) + heartbound 3 + magic_lumberjack 2
  + closing_the_gate 4 (= 34). **Est. ~01-08 (d70)** on time; ~01-20 … 01-25 if the gate waits. The board went 125 →
  158 in 3–8 days (uaprsf d33 → d36, Wudagem d35 → d39, Fox___ d37 → d43, br_lemes d43 → ~d51): ours is ~20 days.
- **Above silver, the Sun's road**: the Empress 8, then the Sun 9 + magic_power 3 + carnivore 2 (the keys' way), with
  art_of_teleportation 2 and magic_harvester 3: up to ~189 by 02-24.
- **The board's pace** (7 days to 12-21): the accounts at 139–174 +24 … +46 a week (br_lemes, Turbofish, aropan,
  hunter2, Alrick00), at 118–131 +8 … +23 (TheCarriedOne, _zero_, Elaus_, ront_tv); ours +39. Holding 11th needs ~+15 a
  week; the 5th–8th (139–148) are ~+30 a week now and slow as they reach the island's and the dragons' 250s.
- **What makes it uncertain**: the model's tasks run twice the live pace (tasks_coins_fan 12-28 against ~01-03); the
  queen's wins a window fall (5, 5, 4, 3); the magic spawns (0.43 a day: magic_harvester at the edge); the corrupted
  and portal spawns' kills (est., never played); `partyPlan` is not monotone (114 C) — the Empress may need E6 first;
  E3–E6 are not written; the farm's potions until the four; the season's end (02-24, or a week later).

## C. The engine's list, in order of points a day of work

| # | task | what | size | points it unlocks |
|---|---|---|---|---|
| 1 | **120** | the stack overflow; a throw never stands a hero; the watchdog (in work, restarted 13:45) | — | all: the fleet stood 09:24–12:38 |
| 2 | **E1** | a stage line buys a material for a listed objective (rule 1, "no potion's ingredient", lifted for it as for the raid's kit; `bids` today serve only a training's codes) — only if `bids.lava_fish` buys nothing | small | potion_brewer 2 |
| 3 | **E3** | the belt for a listed kill at a **standing** monster (112's `beltOf` serves an event's monster only), and a listed piece asked for the kills of its own leaves (the dusk beetle's shells, the sandwarden's dust); with 094's open defect (a kill step's hours carry the potions' chain) looked at in it | small–medium | heartbound 3; opens the gate 7, the Empress 8, carnivore 2, the cheap keys |
| 4 | **E5** | a stage-named NPC trade for an artifact or a rune (the Life Crystal: 24 shards at the Archaeologist; the Enchanted Rune: 150 enchanted coins at the Beastmaster) — `gear.ts` never asks a rune or an artifact, `party.runes` buys gold runes only | small | none alone; Rosenblood with no potion (elementary_book), Flameche, the Sun 93 → 100% |
| 5 | **R3** (116) | the farm pulls no listed event's only member while its spawn is up | small | magic_lumberjack 2, magic_harvester 3 (one spawn in six) |
| 6 | **E6** (114 E) | the party's search: a slot search over the pool where `partyPlan` stops at the candidates' own pieces | medium | the Empress 8 (and the Sun's kit) |
| 7 | **E2** (106 D, 116) | the potion `use` path; the Sandwhisper Potion as the island's way (saves 1,000 a sailing) | medium | art_of_teleportation 2 |
| 8 | **E4** (114 E) | the `sonnengott_key` as the way in: the dragon's kills sourced for the keys a window asks; with 114 E's two small items (`raidPieces` a raid, the Sun's shield read as the first hit of a round) | medium | the Sun 9, magic_power 3 |
| — | older, from `docs/state.md` | 098 (a raid step ended empty is blocked 6 h: a Sun window lost is ~1/8 of 9 points) — with E4; 101, 119 A.5 cost no points | small | — |

## D. Decisions for Alex

Gold (Alex, 12-21: not saved, spent for points; the purse now 50,000 a day, 30,000 a purchase, 60,000 a day's gold):

| what gold buys now | gold | points | note |
|---|---|---|---|
| 50 Lava Fish at 500 (157 on sale) | 25,000 | potion_brewer +2 | written (`bids.lava_fish`); G: not bought by the code's reading — E1 |
| 100 Recall + 100 Forest Bank Potions (exchange 35, 159) | 19,400 | art_of_teleportation (half of +2) | decided 12-16; waits for E2 |
| 2–3 Diamonds at the Gemstone Merchant (50,000 each), or 48–72 diamond stones | 100,000–150,000 | the Empress's boots (part of +8) | outside the day's gold, as the obsidian (118's `merchant` line) |
| Health Splash at 45 (110–358 on sale) for the Sun's windows | ~13,500 a window, ~110,000 for 8 | the Sun (+9) faster: ~22 h of potions' chain a window less | the raid's kit may be bought (12-04) |
| eggs (19–36, bids at 31) for the Greater Health | ~1,500–3,000 a week | half a Greater Health's chain | potions' ingredients: Alex's rule of 11-23 lifted for the raid's and the farm's kit only |
| not: Pages from Hell (5,000–19,999, ≤12 on sale), the expansion (448,000), a Fire Shield at 44,850 | — | none the gate does not give | — |

1. **The diamonds**: 100,000–150,000 for the Empress's boots (phase 8, +8 with the staffs) — yes or no.
2. **The Sun**: after the Empress (his order), the first window no later than 02-01, 8 windows, ~240 fleet-hours in E's
   kit (+9); on the Fire Shield alone ~1,950 h — not. Yes or no.
3. **The gate** is the chat's (12-21): recommended the day the Adamantite Sword and the three stand (~12-30); no gold, no
   gem, no potion.
4. **Gems**: the 54 corrupted gems are not needed (the sword does what the Skull and Crown do: `weapons.md` E.2b) —
   kept. **Risk**: the floor stays 0.75; the Empress at 84% (sim) risks 3 sandwhisper keys a loss (4 held).

## H. The potions' chain

- **Third's day now** (the journal, 12-18 → 12-20): `lone` 3–10 h, fallback salmon 8–9 h, the kitchen 3–5 h, the
  island's swordfish (12-18); its brewing (`fed:health_splash_potion`) **0.1–0.2 h a day**. The chain is spread: Fourth
  gathers the nettles (`fed:nettle_leaf` 0.5–0.9 h a day), Second and Fourth the sunflowers (0.1–0.3 h), the 50s kill
  for eggs (`kit:egg` 0.3–1.0 h each on 12-19/20). The brewing itself is 5 s a brew.
- **By phase** (est.): phase 6 — Third ~30 h of flowers (master_alchemist; the model ends it in two days), ~3 h of
  brews; the farm's Fire Res and Health Boost (0.31 h a win held: ~118 h of chain for 380 wins, **0 with the four**);
  phase 7 — E's kit ~700–1,000 potions (Greater Health past the stock: the Enhanced Health is capped at ~194 by 151
  magic sap and 97 enchanted mushrooms), ~70–110 h of chain spread as above; phase 8 ~50 h; phase 9 ~22 h a Sun window
  (~300 Health Splash) — ~66 h a week of chain, Third's brewing ~1 h of it.
- **The cheaper of**: (a) a second alchemist — not needed: the brew is minutes, the ingredients are any worker's
  already (nettle alchemy 20, sunflower 1, algae fishing; Fourth holds alchemy 21); (b) the exchange — the Health Splash
  at 45 and eggs at 19–36 cut the Sun's chain by ~22 h a window for ~13,500 gold; (c) **fewer potions by E's pieces —
  first**: the Sun 5.07 → 1.66 h a fight, a key's dragon 1.18 → 0 h, the island 1.97 → 0.86 h, the efreet 0.81 → 0 h.
  Order: (c), then (b) for the Sun's splash; Third's `lone` ends at 50 (model ~12-29), which frees ~8 h a day of it.
