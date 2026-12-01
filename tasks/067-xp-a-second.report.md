# 067 — The XP pick by XP a second; a training at its set's wisdom: report (stopped at A)

## A. The number
Live World from a copy of `.ammo/storage.db` + `-wal` taken 14:54 UTC (synced 14:52): First 44 (wisdom 145), Fifth 43 (125); the bank holds the pieces of the task (Wolf Ears, Wisdom Amulets, one Old Boots, two Piggy Armors, two Forest Rings). Each set is judged as the step is: p rolled at the 75% floor, `fightSecOf` (fed from the fighter's share of the bank's food over a chunk, resting past it) plus the walks, the XP at the set's wisdom. "Then" is the best of a climb over the whole pool, every wisdom piece a candidate, from the set now, from the four wisdom pieces worn, and from 12 random starts (784–950 sets a monster).

| fighter | monster | the set now → then | p | s a win | wisdom | XP/s | gain |
|---|---|---|---|---|---|---|---|
| First | Cursed Tree (L34, its pick) | same | 100% | 63.4 | 145 | 0.977 | 0.0% |
| First | Goblin Guard (L35) | same | 100% | 93.4 | 145 | 0.920 | 0.0% |
| Fifth | Cultist Acolyte (L33, its pick) | Royal Skeleton Armor → Piggy Armor | 100% → 100% | 54.5 → 55.5 | 125 → 155 | 1.081 → 1.098 | +1.5% |
| Fifth | Goblin Guard (L35) | same | 99.5% | 92.1 | 125 | 0.922 | 0.0% |
| Fifth | Cursed Tree (L34) | same | 100% | 69.2 | 125 | 0.880 | 0.0% |

First is admitted at only two monsters that pay it XP. With every kill rested instead the result is the same (Fifth +2.2%, First 0%). **Neither fighter gains 3% at its best monster, so the task stops here: B and C are not built.**

Why, one piece at a time in the set of the pick:
- First at the Cursed Tree (19 turns, 723 of 1,120 HP lost): Old Boots +70 wisdom, 62 → 66 XP, but 820 HP lost and 63.4 → 68.7 s: −1.8%. Wolf Ears −13.9% (21 turns), Wisdom Amulet −10.5%, Piggy Armor −23.0% (p 97%), Skeleton Helmet −19.2%.
- Fifth at the Acolyte (17 turns, 629 HP lost): Piggy Armor +1.5%, Wisdom Amulet −7.6%, Wolf Ears −14.2%, Old Boots −14.9%.
- The picks are long fights at a 9–10-level gap (×0.7 XP). Each wisdom piece gives up HP or damage. 30–70 wisdom pays 3–7% more XP, but the fight runs two turns longer or loses 100+ HP more, and the seconds a win rise 8–20%: more food a kill, then rest once the food share runs out.

## Summary
- Started on `a522dd3` (066). To measure A, I built the XP objective in the solver: in `bis.ts` the admitted tier ranks by seconds a win over 1 + wisdom/1000, and each slot's wisest pieces are kept past the caps; `reach.ts fightRec` got an `xp` flag. It found what the climb found: nothing for First, the Piggy Armor for Fifth. I reverted it, so `src/` equals 066's.
- C, measured but not built: Third's gearcrafting 34 trains Royal Skeleton Armor at 785 XP a run priced at wisdom 0 (22 runs, 2.82 h). Its craft set wears 415 wisdom, so play pays 1,111 a run: 16 runs, about 2.05 h. Fourth's jewelrycrafting 35 trains Gold Ring: 874 → 1,193 a run at 365 wisdom, 30 → 22 runs, 2.79 → about 2.04 h. The journal's sample matches: 12:21:26, two Stormforged Armors at 33 paid 1,916 = 2 × 677 × 1.415.
- In C the wisdom is the holder's, one factor for every recipe of a lane, so the picker's order would not move. Only the training's hours would shrink, by 27–29%: its score, the gate's road, the far road.
- Fixtures moved: none. The 6-day road was not run (nothing changed). Gate: `npm run typecheck` clean, `check-docs` ok (only the report and the row are new).
- **No restart.**

## Decisions for Alex
1. **B is not worth building now.** At today's picks every wisdom piece but one lowers the XP an hour; the one exception (Fifth's Piggy Armor) gains 1.5%. It could pay where a fight is short and loses little HP. Re-measure when the picks change (a new monster admitted, a fighter at a new wall): run `xpsec.mts` below on that day's World.
2. **C on its own** is a small change in `train.ts` that makes every training's hours a quarter shorter and moves no pick. If you want it, send it as its own task.
3. The untracked `tasks/062-bank-cleanup.md` and `063-full-bank-trainings.md` are left out of `Rework notes`, as 064–066 left them.

## How Alex verifies
- A's table, from the repo: `node --import tsx --experimental-webstorage --localstorage-file=D:\Temp\ammo-067\x.db D:\Temp\ammo-067\xpsec.mts D:\Temp\ammo-067\world-live.json "" step`. Pass `rest` instead of `step` for the rested variant. `swaps.mts` prints the one-piece lines and `probeC.mts` prints C's numbers (same command, no arguments). None of these calls the game.
- C's sample: `logs/journal/2026-12-01.jsonl` at 12:21:26, Third's `gear:stormforged_armor` end, `xp.gearcrafting` 1,916.

## Files
`tasks/067-xp-a-second.report.md`, `docs/tasks.md` (the row). Scratch, not kept: `D:\Temp\ammo-067\`, holding the `live.db` copy, `world-live.json` (`mkworld.mts`), `xpsec.mts`, `swaps.mts`, `probeC.mts`, and `bis.xp.ts` / `reach.xp.ts` (the objective as built for A).
