# The opening's stages: each field and its source

S10-16, then S10-16b. `stage.json` beside this file: four stages to the fighters' 10, 20, 25 and 30, then `stage.json`'s
stages 1 to 4 copied as they stand (the same at f50ca82 and at 2aaa9f5, S10-16b's start). Each value comes from a row of
season 9's board, of S10-05's runs or of the base road (`day0.md`). A field with no source is left out, and so is a field a
run showed to cost a milestone (the last part, "S10-16b: the runs behind the fields").

The rules (S10-16's B.2; S10-16b's changes marked):
- `fighters`: the milestone.
- `crafts`: the level that makes the next road's pieces. It is never under the book's reference at the milestone, where
  the book has a value (only at 30, in brackets).
- `gathering`: **left out (S10-16b, v6)**. S10-16 wrote the level the next road's resource asks (O-gath's bands).
- `pieces`: what the board crafted on the road (`board/opening.md`, "What each craft was trained on, 1 to 30", the four
  most made of each decade) and what the reference wore (`book.md`, "the set on it"). A slot that the road's list leaves
  empty keeps the road before's piece. Tools are left out: the parser takes no tool, and a stage does not narrow them.
  **S10-16b (v5)**: and for every slot, the piece the base road's fighters wore longest on that road (**W**), when it is not
  listed already.
- `achievements`: what the board closed by the milestone (`book.md`, "achievements new by then", both shapes' rows,
  cumulative).
- `train`: only where S10-05 found the engine on another recipe than the board (`own/day0.md`, B.2 "what each craft
  trained on up to 30", the `defaults` rows).

Short names: **O-gath** = `board/opening.md` › "The gathering skills' road to 30"; **O-craft** = `board/opening.md` ›
"What each craft was trained on, 1 to 30"; **O-C.3** = `board/opening.md` › "C.3 The opening as the board played it";
**B-even** / **B-fw** = `book.md` › "Even (6 accounts)" / "Fighters and workers (10 accounts)"; **D0** = `own/day0.md`; **W** = the base road
(`defaults`, no stage, S10-16b's run on 2aaa9f5): the piece of each slot its fighters wore the most kill hours while their own
combat stood on that road (1–9, 10–19, 20–24, 25–29), a tool skipped (`day0.md`, "S10-16b: v5's pieces").

## The top

| field | value | source |
|---|---|---|
| `noCookAhead` | cooked_gudgeon | D0 B.3 `defaults` #7 (Third, day 17.2: "Cooked Gudgeon ×12571 for Fifth's road to combat 50") and the class line "the road's food need: 12,571 cooked gudgeon (cooking 41, 0 XP)" |
| `bank` | slots 90 | D0 B.4 `defaults`: 44 / 66 / 95 codes on days 3 / 7 / 14 against 50 slots; S10-05's report: "70 slots by day 3, 90 by day 7". Written for the day itself: the model has no slots (`road.ts` drops `bankTo`) |
| `potions`, `priorities`, `taskKeep` | left out | no run asks for them (the forward model has no market; `POTIONS` is off, so no potion is a need) |

## to 10

| field | value | source |
|---|---|---|
| `fighters` | 10 | the milestone; B-even and B-fw, row "10" (days 3.6 and 3.7) |
| `crafts.weaponcrafting` | 10 | the next road's weapons, O-craft "weaponcrafting 10-19": iron_dagger 10, fire_bow 10, greater_wooden_staff 10, iron_sword 10 |
| `crafts.gearcrafting` | 10 | O-craft "gearcrafting 10-19": iron_boots 10, leather_hat 10, leather_boots 10, iron_armor 10 |
| `crafts.jewelrycrafting` | 15 | O-craft "jewelrycrafting 10-19": iron_ring 10, air_ring 15, air_and_water_amulet 10, fire_ring 15 |
| `pieces` | copper_dagger, sticky_dagger, sticky_sword, water_bow, wooden_shield, copper_helmet, feather_coat, copper_armor, copper_ring, life_amulet; W: copper_boots, copper_legs_armor | O-craft "weaponcrafting 1-9" (apprentice_gloves, the first, is a tool: left out), "gearcrafting 1-9", "jewelrycrafting 1-9"; O-C.3 rows "1–5" and "6–10": worn weapon 1 → 5, armour 0.2 → 1.2. copper_dagger: S10-16's round 2 (the one level-1 weapon of gathered copper alone). **W** 1–9, added: copper_boots (boots, 24.0 h), copper_legs_armor (legs, 16.5 h); the rest of W is listed already (sticky_dagger, the weapon after two tools; wooden_shield, copper_helmet, feather_coat, copper_ring) |
| `achievements` | novice, feather_me_impressed, in_every_color | B-even row "10"; B-fw rows "10" and "20" |
| `train.jewelrycrafting` | iron_ring, air_ring, fire_ring | D0 `defaults` "jewelrycrafting 10–19": air_and_water_amulet 58%, life_amulet 31%; the board's O-craft "jewelrycrafting 10-19": iron_ring 948, air_ring 823, fire_ring 516 (its rings). From jewelrycrafting 10, the first's level |

## to 20

| field | value | source |
|---|---|---|
| `fighters` | 20 | the milestone; B-even and B-fw, row "20" (days 5.7 and 5.8) |
| `crafts` | weaponcrafting 20, gearcrafting 20, jewelrycrafting 20 | the next road's pieces, O-craft decade "20-29": battlestaff 20, steel_battleaxe 20; skeleton_armor 20, skeleton_pants 20, skeleton_helmet 20; steel_ring 20, skull_amulet 20 |
| `pieces` | iron_dagger, iron_sword, fire_bow, greater_wooden_staff, leather_hat, iron_armor, iron_boots, leather_boots, iron_ring, air_ring, fire_ring, air_and_water_amulet; wooden_shield; W: copper_helmet, adventurer_vest, copper_legs_armor, copper_ring, life_amulet | O-craft decade "10-19", all four of each craft; O-C.3 rows "11–15", "16–20": worn weapon 10, armour 4.2 → 10.2. The shield (no 10-19 shield made) keeps wooden_shield from "to 10". **W** 10–19, added: copper_helmet (100.6 h), adventurer_vest (body, 56.0 h), copper_legs_armor (90.1 h), copper_ring (both rings, 100.6 h), life_amulet (83.5 h); greater_wooden_staff, wooden_shield and iron_boots are listed |
| `achievements` | + amateur_miner; king_of_the_forest, slimed_to_none | B-even row "20" (amateur_miner 6). The other two: S10-16's round 3, the kills O-C.3 dates in bands 11–20 (mushmush, the slimes). amateur_miner is load-bearing: S10-16b v7 |
| `train.jewelrycrafting` | iron_ring, air_ring, fire_ring | as "to 10": jewelrycrafting rises 15 → 20 here, still decade 10-19 |

## to 25

| field | value | source |
|---|---|---|
| `fighters` | 25 | the milestone; B-even and B-fw, row "25" (days 8.3 and 8.2) |
| `crafts.weaponcrafting` | 25 | the next road's weapon: B-even row "30", the set: skull_wand 25 |
| `crafts.gearcrafting` | 25 | B-even row "30": snakeskin_legs_armor 25 (O-craft "gearcrafting 20-29": snakeskin_legs_armor 25, the most made) |
| `crafts.jewelrycrafting` | 20 | B-even and B-fw row "30": skull_amulet 20, dreadful_amulet 20 (ring_of_the_adept 25 is the adept's reward, not a craft) |
| `pieces` | battlestaff, steel_battleaxe, shuriken, hunting_bow, skeleton_helmet, skeleton_armor, skeleton_pants, steel_ring, ring_of_chance, skull_amulet, dreadful_amulet; wooden_shield, iron_boots, leather_boots; W: highwayman_dagger, iron_shield, lucky_wizard_hat, mushmush_jacket, copper_legs_armor, copper_ring, life_amulet, healing_rune | O-craft decade "20-29": the four weapons, three of gearcrafting's four (snakeskin_legs_armor 25 waits for "to 30"), the four of jewelrycrafting; O-C.3 row "21–25": worn weapon 20, armour 15. Shield and boots (none in 20-29's four) are kept from "to 20". **W** 20–24, added: highwayman_dagger (a drop, 101.8 h), iron_shield (108.2 h), lucky_wizard_hat (85.0 h), mushmush_jacket (80.3 h), copper_legs_armor (63.8 h), copper_ring (108.2 h), life_amulet (78.3 h), healing_rune (29.9 h); iron_boots is listed |
| `achievements` | + king_of_the_forest, lumberjack, slimed_to_none, adept, highway_patrol, miner, a_helping_hand, fisherman; i_want_bacon | B-even row "25"; B-fw row "25" (amateur_miner, miner, king_of_the_forest, adept). i_want_bacon: S10-16's round 3 (O-C.3 band 21–25: the pig) |
| `train.gearcrafting` | skeleton_armor, skeleton_pants, skeleton_helmet, snakeskin_legs_armor | D0 `defaults` "gearcrafting 20–29": hard_leather_boots 55%, iron_boots 14%; the board's O-craft "gearcrafting 20-29": snakeskin_legs_armor 1427, skeleton_armor 1289, skeleton_pants 901, skeleton_helmet 892 |

## to 30

| field | value | source |
|---|---|---|
| `fighters` | 30 | the milestone; B-even and B-fw, row "30" (days 10.7 and 10.8) |
| `crafts` | weaponcrafting 30, gearcrafting 30, jewelrycrafting 30 | the next road's pieces, B-even row "35": death_knight_sword 30, gold_shield 30, lich_crown 30, gold_platelegs 30, gold_boots 30, royal_skeleton_ring 30, prospecting_amulet 30; B-fw row "35": obsidian_battleaxe 30, gold_mask 30, obsidian_armor 30, topaz_ring 30. Over the book's row "30" (24)/(26)/(22), slower fleets' values |
| `pieces` | skull_wand, skull_staff, slime_shield, iron_shield, hard_leather_helmet, steel_helm, skeleton_armor, hard_leather_armor, snakeskin_legs_armor, skeleton_pants, steel_boots, leather_boots, ring_of_the_adept, skull_amulet, dreadful_amulet; steel_ring; W: highwayman_dagger, healing_rune, skeleton_helmet, mushmush_jacket, iron_boots, air_ring, copper_ring, life_amulet | B-even row "30", the set: skull_wand, slime_shield, hard_leather_helmet, skeleton_armor, snakeskin_legs_armor, steel_boots, ring_of_the_adept, skull_amulet; B-fw row "30": skull_staff, iron_shield, steel_helm, hard_leather_armor, skeleton_pants, leather_boots, ring_of_the_adept, dreadful_amulet. The rings keep steel_ring from "to 25" (the adept's ring is no craft, and the model gives no reward item). **W** 25–29, added: highwayman_dagger (104.7 h), healing_rune (132.5 h), skeleton_helmet (83.0 h), mushmush_jacket (122.7 h), iron_boots (113.3 h), air_ring (72.1 h), copper_ring (123.6 h), life_amulet (86.1 h); iron_shield and skeleton_pants are listed |
| `achievements` | + tasks_farmer, amateur_lumberjack, tanners_exchange; arachnophobia_conquered | B-even row "30"; B-fw row "30" (i_want_bacon, slimed_to_none, lumberjack, amateur_lumberjack, fisherman, highway_patrol, tasks_farmer). arachnophobia_conquered: S10-16's round 3 (O-C.3 band 26–30: the spider) |
| `train.gearcrafting` | as "to 25" | gearcrafting rises 25 → 30 here, still decade 20-29 |

## Stages 1 to 4

`stage.json`'s `stages[0..3]` ("1: fighters to 35" … "4: fighters to 50, the cap"), byte for byte as at f50ca82 and at 2aaa9f5. They
were season 9's fastest 25 → 50 of 26 accounts (`docs/season10/README.md`). In `even`, stage 4's `party.third` "Fourth"
is a fighter: the World names it ("no worker that is on") and it opens nothing.

## S10-16b: the runs behind the fields

Every run: `defaults`, 28 days, the day-0 World of `G:/alex/projects/artifactsmmo/logs/world/2026-12-27.json` on 2aaa9f5
(`day0.md`, "S10-16b: the runs"). The criteria, in order: the 1st at 30, the 1st at 40, the 5th at 30, the points on day 28.

| field | in the kept file | the run that showed it |
|---|---|---|
| `pieces` (S10-16's rules alone) | widened | v3: the 1st at 10 on day 1.4, then the fighters stop at 18. v4 (no `pieces` at all) stops at 18 too, with 1 point less |
| `pieces`: W | kept | v5: the 1st at 20, 25, 30 on days 3.5, 5.3, 8.4 (base 3.7, 5.5, 8.5) |
| `gathering` | **left out** | v6: the 1st at 30 on day 8.0 (v5 8.4), points 34 (28). With it, Third (the gear crafter) spent 102 h of days 1.4–9 on the stage's fishing lane |
| `train.gearcrafting` ("to 25", "to 30") | kept | v8 without it: the 1st at 30 on day 8.3, 29 points |
| `achievements`: amateur_miner in "to 20" | kept | v7 moved it to "to 25" (and tasks_farmer, amateur_lumberjack out of "to 30"): no worker's tool is made, the wall at 18 comes back. v9 put it in "to 10" as well: the wall at 18 |
| `achievements`: tasks_farmer in "to 30" | kept | v10 without it: the 1st at 30 on day 8.1, the same 34 points |
| `crafts` | kept | v11 without it: gearcrafting stays at 5, the wall at 18 |
