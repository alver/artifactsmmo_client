# 066 — The crafts in the background: report

## Summary
Started on `c7d0936` (065). Live World: `.ammo/storage.db` + `-wal` copied 13:58 UTC (synced 13:51): Second weapon 31,
Third gear 33, Fourth jewelry 35; checks on `world-2026-12-01-1252.json` (same levels). **Restart needed: yes.**
- **A.** `events.ts materialNeeds` takes the trainings of the lanes the stage names (`trainParents`); a training's item
  fits (the stage's call); where every fitting item is a training's alone no fighter goes ("a fighter: the demand is a
  training's"), beside an objective or a listed piece as before. No new step, interrupt class or rule.
- **B.** `xp.ts autoRecyclable`: a crafted ingredient is rare only when one of its own is (`rare`), any other by
  `unitActions` > 50 as before (`unitActions` and the offerings' copy unchanged). Of the 257 gear-craft recipes four turn
  true: **Royal Skeleton Pants, Armor, Helmet, Greater Dreadful Amulet**; the Greater Dreadful Staff (a crystal) and the
  greater gem amulets stay false. **Picks**: gearcrafting at 35, Snakeskin Legs (3,562 XP/h) → **Royal Skeleton Armor**
  (5,541; RS Pants 2,231, Helmet 1,153), at Third's 33 already; jewelry at 35 the Gold Ring (10,729), the Greater Dreadful
  Amulet (1,216) a new candidate.
- **Checks.** `check-event-train` (8): on `c7d0936` 1, 3, 6, 7, 8 fail (2 and 5 hold as before, 4 a guard); green. Four
  checks rode on the Snakeskin pick, now on the new one, same subject: `check-exchange` buys Skeleton Bone at 10 (was
  Snake Hide at 5), `check-full-bank` 3 takes the banked skeleton pieces out too, `check-handover` 4 reads First's fight
  set from the solve (its free step at 46 is now a gold-bar craft), `check-shield` 5 takes the training's leaf.
- **Gate:** typecheck clean; `npm run check` 171 of 171 ok (387 s); `check-docs` green.
- **Live lines** (zero-call scratch service, the copy without the token, weaponcrafting 35 in a copy of `stage.json`,
  a Portal from 14:09:52): `plan: event portal_demon … demand: 18 Demon Horn for weaponcrafting 31 → 32 (Gold Sword
  ×11) (180 kills); members: Fourth (≈92 kills in 52 min …), Third (≈80), Second (≈81); not: First — a fighter: the
  demand is a training's, Fifth — the same`; each trip: a reset into the Demon set, the fight to the spawn's end, a reset
  back. Then (live World, 27 horns banked) Fourth's 71 gold bars (`need`), Second's Gold Sword ×5 (`train`). Camp: skins.

## Decisions for Alex
1. Raise weaponcrafting in stage 3 to 35 after the restart (at 31 every spawn stays "nobody needs it").
2. The visit's horns go to whichever training takes them first: Third's gearcrafting (33 < 36) also sees a covered Gold
   Helm batch (2 a run), as before 066. Holding an event's drop for its training is a small follow-up.
3. Third trains the Royal Skeleton Armor now, not Snakeskin Legs to 35 first (064): no snake hide wanted (065's buy
   moot); Second hunts skeleton bones by rule `gate`. A recycled RS piece may hand back its inner piece (3 of 15 units).

## How Alex verifies (after the restart, the number at 35)
- Next Portal: `plan: event portal_demon … (Gold Sword ×N) … not: First — a fighter: the demand is a training's`;
  trips for Second, Third, Fourth; then Fourth's `mat:gold_bar` and Second's `lvl:weaponcrafting:35` "a batch from the bank:
  … Gold Sword ×5" (Second's block of 08:55 ends 14:55 UTC). Third's steps: "Royal Skeleton Armor".

## Files
`src/plan/xp.ts`, `src/plan/planner/events.ts` · `scripts/check-event-train.mts` (new), `check-exchange`, `-full-bank`,
`-handover`, `-shield` · `docs/arch/planner/` events, training, prices, money; `runner.md`, `checks.md`; `docs/tasks.md`.
