# C. The events as a source (task 064, fork C/D)

Sources: `logs/journal/*.jsonl` `event` records (11-21 11:43 → 12-01 12:37 UTC, 10.04 days, 147 spawns; the journal has no
quiet stretch over 1.1 h, so a 60-minute spawn is not missed); `int-end` `cls:event` records and `end` records for the
measured trips; the live World `D:\Temp\ammo-064\world-live.json` (12:01 UTC) through the engine (`probe.mts`: `reach.ts
admitted / fightRec / winSecOf`, `events.ts possibleMembers`, a spawn assumed up by `events.ts spawnOf`; `probe2.mts`:
`events.ts eventMembers` with a forced demand of 10⁶ kills, so the member rule runs as in play); the board's raw reads
(87 reads, 11-24 09:17 → 12-01 12:00: characters' `map_id`, the `closing_the_gate` and `the_new_bandit` counters);
`public/data/*.json`; the public docs (URLs below). Scripts and outputs: `D:\Temp\ammo-064\CD\`.

## C.1 The calendar of the events whose drop a gear recipe of 20–40 takes

Scanned: every weapon/gear/jewelry recipe of level 20–40 whose ingredient (or its bar/plank) has only an event as a field
source. Five monster events and two resource events (their ore and wood are also sold by the Gemstone and Timber
merchants for 100 gold; the bank holds 1,003 strange ore and 235 magic wood).

| event (content, level) | its drop a recipe takes (rate) | spawns | mean gap (first → last) | engine's gap (`gapSec`) | minutes up a day | our planner's verdict a spawn |
|---|---|---|---|---|---|---|
| Portal (demon 30) | demon_horn 1/10; also piece_of_obsidian 1/12 ×1–2 | 9 | 21.2 h | 29.0 h | 54 | does not fit 6 (closing_the_gate, 500 kills), nobody needs it 2, sent 1 (11-24 23:09: Fifth, Second) |
| Bandit Camp (bandit_lizard 25) | lizard_skin 1/10, lizard_eye 1/10 | 17 | 14.3 h | 29.0 h | 102 | nobody needs it 7, demand with no member 3 (11-21/22), sent 7 (11-22 ×4, 11-26, 11-29, 12-01) |
| Full Moon (full_moon_vampire 24) | full_moon_vampire_cape 1/12 | 4 | 49.1 h | 42.6 h | 24 | nobody needs it 2, sent 2 (11-25, 11-26) |
| Silent Night (echoless_bat 38) | echoless_bat_wing 1/12 (gear 40 only) | 10 | 23.1 h | 42.6 h | 60 | nobody needs it 10 |
| Cult of Darkness (cultist_emperor 35, elite) | malefic_cloth 1/20 (35–40 only) | 3 | 92.4 h | 56.3 h | 18 | does not fit 2, nobody needs it 1 |
| Magic Apparition (magic_tree, woodcutting 35) | magic_wood 1/1 (magical_plank, 35–40) | 3 | 71.0 h | 56.3 h | 18 | sent Second 2, demand with no member 1 |
| Strange Apparition (strange_rocks, mining 35) | strange_ore 1/1 (strangold_bar, 35–40) | 7 | 31.9 h | 56.3 h | 42 | sent Fourth + Fifth 5, nobody needs it 2 |

- The calendar's own rate (1/1000 a minute, 60 min) gives about 1.36 spawns a day for the Portal and the Bandit Camp; we
  saw 0.90 and 1.69. 9 of the 147 spawns started at minute :28 of an hour (6 of them Bandit Camps: 11-21 15:28,
  11-26 00:28 and 13:28, 11-27 05:28, 11-29 14:28, 11-30 01:28); a uniform minute gives about 2.5. The cause is not in
  our data (a gem spawn on a schedule would look like this; it cannot be told from a natural one, see C.5).

## C.2 Who of ours is admitted today (the live World, a spawn assumed up)

All five are admitted to the three event monsters of 24–30, none to the echoless bat (38) or the cultist emperor (35
elite): p 0.000 for every one, `possibleMembers` empty. Engine figures (`winSecOf` with the event's potions free):

| monster | character (level) | p | s a win | combat XP a kill (set's wisdom) | the set the member rule gives it (weapon · body · legs · boots · rings) |
|---|---|---|---|---|---|
| demon 30 | Second (34) | 1.000 | 34 | 77 (wis 145) | obsidian_battleaxe · bandit_armor · gold_platelegs · flying_boots · emerald + royal_skeleton ring |
| demon 30 | Third (30) | 1.000 | 42 | 82 (175) | gold_sword · bandit_armor · conjurer_skirt · steel_boots · 2 royal_skeleton_ring |
| demon 30 | Fourth (30) | 1.000 | 39 | 79 (125) | obsidian_battleaxe · bandit_armor · gold_platelegs · lizard_boots · 2 royal_skeleton_ring |
| demon 30 | First (44) | 1.000 | 44 | **0** (gap 14) | greater_dreadful_staff · lizard_skin_armor · lizard_skin_legs_armor |
| demon 30 | Fifth (43) | 1.000 | 51 | **0** (gap 13) | perfect_bow · piggy_armor · piggy_pants · gold_boots |
| bandit_lizard 25 | Second / Third / Fourth | 1.000 | 30 / 23 / 26 | 38 / 56 / 55 | perfect_bow or death_knight_sword, bandit_armor |
| bandit_lizard 25 | First / Fifth | 1.000 | 29 / 29 | **0** / **0** | — |
| full_moon_vampire 24 | Second / Third / Fourth | 1.000 | 22 / 26 / 22 | 36 / 38 / 37 | — |
| full_moon_vampire 24 | First / Fifth | 1.000 | 26 / 26 | **0** / **0** | — |

A spawn by the member rule (`eventMembers`, forced demand; each member on the pool the ones before it left, its food
taken from the bank):

| spawn | workers alone (Second, Third, Fourth) | all five | measured, ours | the board, a fleet a spawn |
|---|---|---|---|---|
| Portal | 274 kills (Second 102, Fourth 89, Third 83) | 438 (+ First 90, Fifth 74) | First alone at combat 34, 11-28 04:47–05:28: 45 kills in 41 min (54–59 s a kill), 6 horns, 6 obsidian; 11-24: Second 5, Fifth 7 kills (joined late) | `closing_the_gate` demon counter a spawn: jowrjowr 220, ShadyBliss 178, Elaus_ 173, sqidking 135, Steavi 111, Eloimaya 109, joamus 111 (10–14 accounts a spawn; the 16 accounts at 500 from the first read do not show) |
| Bandit Camp | 366 (Third 154, Second 110, Fourth 103) | 605 | 12-01 04:32: Third 83 kills in 57 min, Fifth 68 in 47 min (lizard_skin 8 + 10, lizard_eye 10 + 8); 11-29: First 61 kills in 36 min (5 skins, 9 eyes); 11-22: 8–13 kills a member | not measurable (`the_new_bandit` stops at 100) |
| Full Moon | 451 | 712 | 11-26 21:54: Fifth 42, First 34 kills in 60 min (8 capes) | — |

**The engine's kills a spawn are 1.2–1.9× the measured ones** (Third 154 vs 83 on 12-01: the rest between fights is
44% of the trip's seconds, `m.by.rest`); the board's best fleets bring 110–220 demon kills a spawn. Below, "×0.6" is
that ratio, an estimate.

## C.3 Runs and craft XP a visit and a day

Drops a visit (engine, workers alone): Portal 27.4 demon horns and 34 pieces of obsidian (8.6 obsidian bars, against
200 imp kills a bar at the imp's 1/50); Bandit Camp 36.6 lizard skins and 36.6 lizard eyes; Full Moon 37.6 capes.
Visits a day as seen: Portal 0.90, Bandit Camp 1.69, Full Moon 0.40. Recipes the holder can make today (Second
weaponcrafting 31, Third gearcrafting 33, Fourth jewelrycrafting 35), XP by `craftXp` (sum of quantities):

| craft (holder) | recipe (lvl) | event drops a run | the rest [the bank holds] | coins | XP a run | runs a visit, workers / all five | XP a visit, workers | of the level | XP a day, workers: engine · ×0.6 |
|---|---|---|---|---|---|---|---|---|---|
| weaponcrafting (Second 31) | obsidian_battleaxe (30) | 3 lizard_skin | 7 obsidian_bar [17], 4 dead_wood_plank [163], 3 cyclops_eye [4], 3 imp_tail [224] | no | 882 | 12.2 / 20.2 | 10,771 | 51% | 18,238 · 10,943 |
| weaponcrafting (Second 31) | elderwood_staff (30) | 4 lizard_skin | 5 dead_wood_plank [163], 5 cyclops_eye [4], 3 red_cloth [139], 3 skeleton_skull [314] | no | 882 | 9.2 / 15.1 | 8,078 | 38% | 13,678 · 8,207 |
| weaponcrafting (Second 31) | gold_sword (30) | 2 demon_horn | 8 gold_bar [0; gold_ore 4,226], 4 imp_tail [224], 3 red_cloth [139], 3 dead_wood_plank [163] | no | 882 | 13.7 / 21.9 | 12,072 | 57% | 10,821 · 6,493 |
| weaponcrafting (Second 31) | perfect_bow (30) | 2 demon_horn | 8 gold_bar, 3 spider_leg [19], 4 ogre_eye [103], 3 red_cloth | no | 882 | 13.7 / 21.9 | 12,072 | 57% | 10,821 · 6,493 |
| weaponcrafting (Second 31) | gold_pickaxe (30) | 2 demon_horn | 7 gold_bar, 2 dead_wood_plank, 1 topaz [8], 2 magical_cure [1] | yes | 770 | 13.7 / 21.9 | 10,539 | 50% | 9,447 · 5,668 |
| weaponcrafting (Second 31) | vampire_bow (25) | 4 cape | 4 steel_bar [171], 4 vampire_blood [261], 2 vermin_leather [2], 1 magical_cure | yes | 664 | 9.4 / 14.8 | 6,237 | 29% | 2,485 · 1,491 |
| gearcrafting (Third 33) | gold_platelegs (30) | 3 lizard_eye | 8 gold_bar, 3 vermin_leather [2], 4 vampire_tooth [39], 2 ogre_skin [25] | no | 878 | 12.2 / 20.2 | 10,722 | 44% | 18,155 · 10,893 |
| gearcrafting (Third 33) | obsidian_helmet (30) | 5 lizard_skin | 6 obsidian_bar [17], 1 emerald [6], 3 owlbear_hair [238], 5 vampire_tooth | no | 878 | 7.3 / 12.1 | 6,433 | 27% | 10,893 · 6,536 |
| gearcrafting (Third 33) | obsidian_legs_armor (30) | 5 lizard_eye | 6 obsidian_bar, 1 sapphire [8], 3 owlbear_claw [167], 5 red_cloth | no | 878 | 7.3 / 12.1 | 6,433 | 27% | 10,893 · 6,536 |
| gearcrafting (Third 33) | gold_mask (30) | 2 demon_horn | 8 gold_bar, 2 red_cloth, 4 owlbear_claw, 4 skeleton_skull | no | 878 | 13.7 / 21.9 | 12,017 | 50% | 10,772 · 6,463 |
| gearcrafting (Third 33) | gold_helm (30) | 2 demon_horn | 8 gold_bar, 3 imp_tail, 3 vampire_tooth, 4 owlbear_hair | no | 878 | 13.7 / 21.9 | 12,017 | 50% | 10,772 · 6,463 |
| gearcrafting (Third 33) | gold_platebody (30) | 2 demon_horn, 3 cape | 8 gold_bar, 3 red_cloth, 4 demoniac_dust [195] | no | 878 | 12.5 / 19.8 | 10,996 | 45% | 4,381 · 2,628 |
| gearcrafting (Third 33) | piggy_helmet (25) | 2 cape | 6 steel_bar, 6 pig_skin [109], 2 cyclops_eye [4] | no | 677 | 18.8 / 29.7 | 12,718 | 53% | 5,067 · 3,040 |
| gearcrafting (Third 33) | conjurer_skirt / obsidian_armor (30) | 4 cape | 6 obsidian_bar + … | no | 878 | 9.4 / 14.8 | 8,247 | 34% | 3,286 · 1,971 |
| gearcrafting (Third 33) | gold_boots, lizard_boots, gold_shield (30); stormforged_*, lizard_skin_*, piggy_armor, snakeskin_armor (25) | lizard / horn / cape | a magical_cure or jasper crystals each | yes | 609–878 | 6.8–12.2 | 4,961–10,722 | 20–44% | 2,279–18,155 |
| jewelrycrafting (Fourth 35) | malefic_ring (35) | 2 lizard_eye | 8 strangold_bar [0; strange_ore 1,003], 4 cursed_plank [16], 2 ruby [8], 2 owlbear_claw, 2 astralyte_crystal [2] | yes | 1,016 | 18.3 / 30.2 | 18,611 | 68% | 31,513 · 18,908 |

- **Weaponcrafting from the two events alone, workers only, at the calendar seen**: the Bandit Camp's skins and the
  Portal's horns give about 18k + 11k a day by the engine, **about 11k + 6.5k a day at ×0.6** — about 0.8 of a level at
  31 (21,200) a day, if the rest of each bill is there. It is not: **cyclops_eye 4 in the bank** (Elderwood 5 a run,
  Battleaxe 3), obsidian_bar 17 (Battleaxe 7 a run; a Portal visit adds 8.6), gold_bar 0 (gold_ore 4,226 = 422 bars, 8
  a Gold Sword or Perfect Bow). The horn recipes' other materials are banked (imp_tail 224, red_cloth 139, dead_wood_plank
  163, ogre_eye 103, spider_leg 19).
- With the fighters too, a visit gives 1.6–1.7× the workers' drops; the fighters' XP there is 0 (C.4).
- Above the holders' levels today (not counted): enchanter_boots, enchanter_pants, ancient_jean, strangold_helmet,
  strangold_armor (gear 35); dreadful_battleaxe, magic_bow (weapon 35); mithril_platelegs, mithril_shield, diamond_skirt
  (gear 40); mithril_ring (jewelry 40) — the lizard eye and skin stay the events' drops on the road to 40.

## C.4 What an event hour costs a fighter

At the demon (30), the bandit lizard (25) and the full moon vampire (24) First (44) and Fifth (43) get **0 combat XP**
(more than 10 levels above; `xp.ts fightXp`). Their XP pick now (cultist_acolyte, cursed_tree): **3,029 XP an hour for
First, 3,374 for Fifth**, measured over their `lvl:combat` steps since 11-30 12:00 (29 and 34 steps, 17.9 and 19.6 h of the
steps' own seconds); the board's day totals 83.8k and 84.9k on 11-30. The atlas's plus-tier pick at 44 is none, the
special tier hellhound 7,200 an hour. So an event hour costs a fighter about 3,000–3,400 combat XP and brings, at
the Portal, about 9 demon horns (engine) or 5–7 (measured, First on 11-28): 2.5–4.5 Gold Swords, 2.2–4k weaponcrafting XP at 31.

## C.5 The board at the events, and opening one

- **Crowds only inside our spawns.** In the 87 raw reads, every read with three or more characters on a Portal or Bandit
  Camp tile falls inside a spawn our journal recorded: Portal 11-25 00:00 (58 characters, 19 accounts), 11-25 10:00 (68,
  21), 11-27 12:00 (84, 25); Bandit Camp 11-24 14:00 (26, 7), 11-26 14:00 (62, 18), 11-27 06:00 (54, 18), 11-28 04:00 (57,
  18), 11-29 22:00 (46, 20), 11-30 02:00 (39, 15). The 18 character-reads on a tile outside a spawn are 1–4 idle
  characters of five accounts (Upper3-Extinct6/aftzukuz, Big_Shark ×3 on 11-24 16:00, Steavi, shuxart).
- **The kill counters agree.** `closing_the_gate`'s demon objective rose only in read intervals that hold one of our
  journal's five Portal spawns of 11-24 23:09 → 11-28 18:29 (22 accounts, 3,355 kills; the 16 accounts already at 500 at
  the first read do not show).
- **So nobody stands longer than the calendar.** `summary.json`'s `h` counts a whole two-hour read interval (the tile at
  its end, else at its start), so one 60-minute spawn shows as 2–6 hours of a character (br_lemes 6–20 character-hours a
  day, ront_tv 30 on 11-25): that is the attribution, not time at the monster.
- **Opening an event (read, nothing spent).** `https://docs.artifactsmmo.com/concepts/gems-shop/`: "Buy and immediately
  spawn a community event with POST /gems_shop/spawn_event" (body `{code}`); it fails when "the event is already active,
  is on cooldown, or the maximum number of active events has been reached"; gems come "from season rewards, a paid
  subscription, or gem packs"; the balance is in `GET /my/details`. `docs/api/openapi.json`: `EventSchema.price` "Price in
  gems to spawn the event", `cooldown` "minutes before the event can be spawned with gems"; responses 563 insufficient
  gems, 564 already active / maximum reached, 566 on cooldown, 571 not purchasable. `public/data/events.json` (fetched
  11-04): **price 50 gems, cooldown 120 min, for every one of the 20 events** (the live catalog, `GET /gems_shop/`, was
  not read). A gem spawn is a community event: everyone sees it, so a spawn our journal lists may be one.
- **The gems this account holds: missing** — `GET /my/details` is an account read this task may not make; the stored
  `account` record has no `gems` field.
- `https://docs.artifactsmmo.com/concepts/events/`: a spawn rate ("1/rate chance per minute") and a duration; nothing on
  gems.
