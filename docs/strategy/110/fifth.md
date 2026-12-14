# 110 A.7 — Fifth at the Sea Marauder: play against the sim

Written by `docs/strategy/110/fifth.mts` from `logs/journal/2026-12-12…14.jsonl` (Fifth's `loss` records at sea_marauder; each attacking_the_island trip's `int-end`: fights, won, lost, drunk, `m.by.fight`), the raw logs of the trips' hours (the gap after each fight) and Fifth's base from `scripts/fixtures/world-2026-12-14-0941.json` (level 50). Sim: `applyGear(baseStats(Fifth), set)`, utilities as full stacks, against Sea Marauder (level 45, 2900 HP, berserker_rage); p = `winRate` (400 seeded rolls), the forecast = `simulate`'s expected pass (what `bis.ts` gives the planner), the rolled means over 4000 fights on the same seed.

| day | Fifth's trips | fights | wins | losses | mean p (winRate) | P(≥ losses) | mean p (4000 rolls) | P(≥ losses) |
|---|---|---|---|---|---|---|---|---|
| 2026-12-12 | 0 | 0 | 0 | 0 | — | — | — | — |
| 2026-12-13 | 1 | 10 | 10 | 0 | 96.8% | 100.0% | 96.7% | 100.0% |
| 2026-12-14 | 2 | 8 | 6 | 2 | 91.3% | 15.1% | 92.9% | 10.6% |
| **three days** | 3 | 18 | 16 | 2 | 94.3% | 27.4% | 95.0% | 22.8% |

| set | trips (won/fights) | p: winRate · 4000 rolls · the gate at the loss (= record) | forecast: turns · potions | rolled turns: all · win · loss | rolled potions a fight: all · loss | observed: turns a fight · potions a fight | observed losses: turns · drunk |
|---|---|---|---|---|---|---|---|
| S1 | 12-13 10:46Z (10/10) | 96.8% · 96.7% | win in 23 · 8.0 GH | 24.0 · 24.0 · 23.2 | 8.5 GH · 7.6 GH | 23.7 · 8.4 GH | none |
| S2 | 12-14 13:09Z (5/6) | 90.0% · 92.1% · 94.5% | win in 32 · 14.0 GH + 10.0 SH | 32.6 · 32.8 · 30.6 | 14.3 GH + 9.4 SH · 12.8 GH + 8.5 SH | 32.5 · 14.2 GH + 9.0 SH | 29 · 12 GH + 10 SH |
| S3 | 12-14 13:36Z (1/2) | 95.0% · 95.3% · 96.5% | win in 35 · 1.0 FR + 14.0 GH | 35.6 · 35.7 · 33.4 | 1.0 FR + 14.3 GH · 1.0 FR + 12.7 GH | 35.3 · 1.0 FR + 14.0 GH | 34 · 1 FR + 13 GH |

The sets on Fifth's base (S1 rebuilt: no record names it; S2, S3 the `loss` records'; each also novice_guide, lost_world_map, satchel):
- S1: mithril_sword, healing_rune, mithril_shield, mithril_helm, mithril_platebody, mithril_platelegs, cultist_boots, mithril_ring, mithril_ring, amulet_of_the_grand_master, perfect_pearl, greater_health_potion — 1825 HP, haste 13
- S2: mithril_sword, healing_rune, goblin_guard_shield, obsidian_helmet, mithril_platebody, mithril_platelegs, cultist_boots, royal_skeleton_ring, royal_skeleton_ring, greater_dreadful_amulet, perfect_pearl, greater_health_potion, small_health_potion — 1400 HP, haste 13
- S3: bloodblade, healing_rune, mithril_shield, mithril_helm, mithril_platebody, mithril_platelegs, cultist_boots, royal_skeleton_ring, royal_skeleton_ring, masterful_necklace, altar_doll, fire_res_potion, greater_health_potion — 1540 HP, haste 13

The gap after each fight in the raw log (its cooldown plus the latency; ✗ a loss):
- 12-13 10:46Z: 40, 40, 38, 40, 45, 40, 41, 44, 44, 44 s; `m.by.fight` 413 s over 10 (41.3 s a fight)
- 12-14 13:09Z: 56, 60, 59, 59, 57, 51✗ s; `m.by.fight` 339 s over 6 (56.5 s a fight)
- 12-14 13:36Z: 64, 60✗ s; `m.by.fight` 123 s over 2 (61.5 s a fight)

- **12-12: no fight.** The journal has 1 attacking_the_island record that day (03:10Z, members: 0), no trip and no loss of Fifth's; the raw log no Sea Marauder fight. `events.md`'s "on 12-12 it lost Fifth's 96.5% set" is the capped search losing the set (`reach.ts admitted` said 0%, task 103's report), not a lost fight. Fifth's record: 16 of 18 on 12-13 and 12-14 (others: First 27 of 27, Fourth 8 of 8).
- **Turns: the sim's.** Observed a fight (`m.by.fight` ÷ fights ÷ 1.74 s a turn at haste 13) against the rolled mean: S1 23.7 vs 24.0, S2 32.5 vs 32.6, S3 35.3 vs 35.6; the losses at turn 29 and 34 against the sim's lost fights 30.6 and 33.4.
- **Potions: the sim's.** Drunk a fight against the rolled mean: S1 8.4 GH vs 8.5 GH; S2 14.2 GH + 9.0 SH vs 14.3 GH + 9.4 SH; S3 1.0 FR + 14.0 GH vs 1.0 FR + 14.3 GH (12-13 drank its whole stack of 84 in 10); in the losses 12 GH + 10 SH vs 12.8 GH + 8.5 SH; 1 FR + 13 GH vs 1.0 FR + 12.7 GH.
- **p: the seed's noise, not the fight.** The records' p (94.5%, 96.5%) are the gate's on the short stacks the losses were entered with, rebuilt here to the unit; the full-stack fight rolls 90.0%, 95.0% on its own seed and 92.1%, 95.3% over 4000. A stack under 50 that the fight does not empty changes the seed, not the odds, and 400 rolls carry ±1.4 points (one standard error): one fight, two readings up to 4.5 points apart.
- **Chance.** 2 losses in 8 fights on 12-14 at a mean 91.3%: P(≥ 2) = 15.1%; over the 18 fights 27.4% (22.8% at the 4000-roll p). The brake (at least 3 losses, tail under 5%) is far off.
- **Verdict: within chance — no misread effect.** The turns, the potions a fight and the losses' turns and drinks are the sim's to within a turn and a potion on all three sets; Fifth at the Sea Marauder is a ~92–97% fight, and 2 losses in 18 is what such a fight gives about one time in 4.
