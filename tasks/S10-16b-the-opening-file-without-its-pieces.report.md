# S10-16b — The opening's file without its pieces: report

## Summary
- **Start and files.** From `origin/rework` 2aaa9f5. Every run plays `G:\alex\projects\artifactsmmo\logs\world\2026-12-27.json` for 28 days, in `defaults` unless named; runs, files and scripts are in `D:\Temp\s10-16b`. Changed: `docs/season10/opening/stage.json` (the kept file, v6), `stage.md` (every field's source, with the runs behind the fields) and `day0.md`/`day0.json` (base and kept file in both shapes; S10-16b's part by hand at the end). No `src/` or `day0.mts` change, no request. **Restart needed: no.**
- **Proofs.** (1) `parseStages` on the kept file: 8 stages, nothing left out. (2) The kept file, `defaults`, 3 days, twice: sha256 1ecf8859… both. v6.json, which differs only in `about`, gives the same. (3) By hand from `v6/defaults.json`: 1st to 30 = min(Fifth 8.045, First 8.136) → 8.0; points d28 = 34, from 25 completions by day 28's end, as the day line says. (4) check-docs and the typecheck are green; the whole gate gives the landing its mark (Run line).
## A. The base and v3 on today's engine
- Base: the same days to 35 and the same points as S10-16, in both shapes. Only `defaults`' 3rd moved: it reaches 25 on day 25.2 (S10-16: never).
- v3: S10-16's road byte for byte (sha256 c06fd2ad… `defaults`, ad96e408… `even`). Task 136 moved nothing there.
## B and C. The runs (1st to 10·20·25·30; points on day 28)
- v4 = v3 with no `pieces`: 1.6·—, the wall at 18 again; 16. The list alone is not the wall: Third, the gear crafter, follows the stage's fishing and the kitchen, and gearcrafting stays at 4.
- v5 = v3 + W, the piece of each slot the base's fighters wore longest on that road: 1.4·3.5·5.3·8.4, then 30 from day 8.9; 28. Kept.
- v6 = v5 with no `gathering`, which held Third 102 h on the stage's fishing lane in days 1.4–9: 1.6·3.5·5.6·**8.0**; 34. **Kept.**
- v7 = v5 with amateur_miner moved to "to 25" and tasks_farmer and amateur_lumberjack out of "to 30" (ahead of the board's q1): no tool by day 4, the wall at 18; 17.
- v8 = v6 with no `train.gearcrafting` in "to 25"/"to 30": 8.3; 29. v9 = v6 + amateur_miner in "to 10": the wall at 18; 18.
- v10 = v6 with no tasks_farmer in "to 30": 8.1; 34. v11 = v6 with no `crafts`: gearcrafting 5, the wall at 18; 17. That is the six C runs; no file reaches 40, or the 5th at 30.
## E. Base / v3 / kept / board best·q1·median (`defaults`; `even` in brackets)
| | base | v3 | kept | board |
|---|---|---|---|---|
| 1st 10·20·25·30·35 | 1.6·3.7·5.5·8.5·13 (1.8·8.6·10.9·15.5·—) | 1.4·— (1.8·—) | 1.6·3.5·5.6·8.0·— (1.8·—) | 3/3/3·4/6/7·5/8/10·8/11/15·11/15/19 |
| 3rd 20·25·30; 5th 20·30 | 12.7·25.2·—; 13.6·— (9.4·12.1·16.9; 9.9·20.9) | — (—) | 26.1·27.8·—; 26.9·— (—) | ≤23 to 30; 5th 30: ≤23/24/28 |
| points d7·14·21·28 | 16·24·39·44 (6·17·26·36) | 9·12·17·17 (8·9·10·10) | 21·29·34·34 (8·9·10·10) | 21/10.8/7·43/30.8/23·67/46/35.5·100/59/47 |
- **Roads' end:** 36 from day 14.4 / 18 from 2.9 / **30 from 8.1** / board at 30 by 8/11/15. `even`: 31 on day 28 / 18 / 18.
- **Kept cures:** no tool worn as a weapon (copper_dagger on day 1.1); mining on iron at 11–15 (57%) and coal at 21–25 (63%). **Lost with `gathering`:** woodcutting spruce (now ash 76%) and cooking gudgeon/shrimp (chicken 45%); jewelrycrafting's iron_ring falls to 31%.
- **Food at 0 XP:** 62.4 / 6.2 / 24.6 h. **First 6 h span:** Fourth on amateur_miner, day 1.8, 7.2 h (board q1: day 5.2). **Gold on days 7 and 14:** 58k·146k / 48k·59k / 37k·38k.
- **The wall at 36:** the kept file stops at 30 from day 8.0 to 28, crafts 21/21/21 on day 10 and 21/22/21 on 28. Stage 1 lists nine pieces, all level 20–30 and made of imp, demon, cyclops and owlbear drops. None is held, so it's "no fight admitted" and 1,000 h of fallback mining; on day 28 the fighters wear a pickaxe. `even`: 18 from day 11.1.
- **Probe** (no stage to 30, then stages 1–4): the base's road to 30, then a stop at 30 from day 9.1 (`even` 20.9).
## F
**No:** behind the base at the 1st's 25 (5.6 vs 5.5), the 3rd's 20/25 and the 5th's 20; stopped at 30 (`even` 18). So the opening is played with no stage until 30, and from 30, stage 1 as it stands stops the fighters at 30 whatever the opening.
## G. The engine's list, kept file (hours `defaults` / `even`)
1. No need where no listed set wins an XP monster: 1,000 / 2,146 h on `free` (`gear.ts piecesFor`, `decide.ts` rule 3). At 30 the list is stage 1's.
2. Nobody sources an even fleet's crafts (rule `train`): base — / 1,288 h; with the file it meets find 1 at 18.
3. Added: the gear crafter's tier 3 ranks the kitchen first (`decide.ts tier3`): Third spends 385 h on the kitchen and 5.6 h on gearcrafting, which stays at 21 from day 6.1 against 25/30.
4. No tools without a listed gathering achievement: ~90 h (918 gathering hours with no tool); v7: the wall at 18.
5. Food sized to combat 50 (`consumables.ts`): 24.6 / ~0 h. 6. The wall at 36 (`train.ts trainScore`): base 698 h; the file stops first.

Run: 20:46–21:26 (local, 12-27) · claude-opus-5-5 · gate 1 run, 619 s · review: none (no `src/` change)
