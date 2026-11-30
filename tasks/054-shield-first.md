# 054 — The shield first: a wall's set by the hours it saves, the gating craft as the piece's need, a worker's piece to a fighter

Read first: `CLAUDE.md` (gear by need, the walls of 053, the trainings and the batch from the bank, the kitchen's rules,
the merchant's order), `tasks/053-wall-ahead.report.md` (B, D's table, decisions 2 and 3), `docs/season-plan.md` (stage
3: the check of 11-30), `stage.json`.

## Where this starts
The top of `origin/rework`: 053's commit `ac8b3fd`; the live service runs it (run `kf10`, up since 11:08:03 UTC on
11-30). The working tree may hold the planning chat's files: `docs/season-plan.md`, `stage.json`, this file. Anything
else uncommitted: say so and stop. **The game answers 500 "Fatal error (Get User)" to every account request since
10:23:56 UTC** (still at 11:10): the heroes wait and retry, nothing has moved since, and the service's stored state
(`/events`) is the live state for the proofs.

## What is
- 053's D: a Dreadful Shield saves 109.3 h (First) and 105.5 h (Fifth) of the road to 50 — the Goblin Wolfrider from 42
  and 41 — for a G of 61.3 h and 12 tasks coins. The card still reads `dreadful_shield`: "not asked by the road": a
  wall takes the set with the least G, at 46 Gold Shield + Gold Platelegs (First) and Gold Shield + Gold Helm +
  Stormforged Armor (Fifth), and Gold Shield and Gold Helm hang on demon horns, the Portal's event.
- The board (the season plan): `dreadful_shield` in 27 of the 30 intervals at the wolfrider at 44–48, `gold_shield` in
  none.
- With the walls' sets the Goblin Guard at 45 gives First 0.61 XP/s at 86% and Fifth 0.71: 18–20 h a level.
- The shield's gate is gearcrafting 35. Third stands at 31 (12,417 of 21,200 after 03:04 UTC), 81,400 XP short. A batch
  from the bank is quick (03:04: Snakeskin Legs Armor ×11 in 117 s, 8,789 XP); the hours are the materials', and any
  worker gathers them. Third's steps on 11-30: the kitchen 7.6 h, alchemy 1 h, gearcrafting 2 min — the training's
  supply ranks as one more training ("+3 pts, chain ~5.5 h").
- The shield's 48 obsidian have to be on the Gemstone Merchant's order when it comes (about 20:30–22:00 UTC by its mean
  gap; 350 each). With the axes' 40, the jean's 16 and the cloak's 24 that is 128 pieces, 44,800 gold: inside the day's
  50,000, each need inside the 20,000 a purchase.
- Second, a worker, wears a Gold Platelegs; Fifth's wall at 45 asks for one, and 053 would make a new one.

## A. A wall's set by the hours it saves
A wall's set is the one that saves the most hours of the road to the gate after its own G (046's rule for the tools),
not the one with the least G. A set that hangs on an event's drop counts the event's wait in its G. And say why the
road did not ask for the shield before the wall: 053's D has it opening the wolfrider from 42, a flip two levels up
that (a) should have seen — fix that where it is. **Expected on the live state:** `dreadful_shield` asked by First and
Fifth now, its waits on the card (gearcrafting 35, the obsidian at the merchant), its 48 obsidian on the merchant's
order.

## B. The gating craft is the piece's need
When an asked piece waits on a craft level, that training ranks as the piece does — by the hours the piece saves —
ahead of the stage's other trainings and gathering targets of every worker it needs: the batches' materials are
gathered by any worker that can, the batches made by the holder. The kitchen's stock rule stays first. The why names
it ("gearcrafting 31 → 35 for the Dreadful Shield: the wolfrider from 42"). Into the report: the day gearcrafting 35
is reached on the live state, before and after; the three workers' first three steps each, before and after.

## C. A worker's piece to a fighter
A piece a worker wears goes to the fighter whose wall or road asks for it; the worker wears its next best, and nothing
is made that a worker's hand-over covers. **Expected:** Second's Gold Platelegs to Fifth, no new Gold Platelegs.

## Proof
1. Checks red first for A, B and C.
2. The live state (the stored `/events`, no game request), before and after: the card's lines for `dreadful_shield`,
   `obsidian_battleaxe`, `gold_shield`, `gold_platelegs`; the merchant's order with the merchant up (128 pieces
   expected); the five heroes' first three steps. **The fighters' XP steps of today must not change.**
3. The gate: `npm run typecheck`, `npm run check`, the build into a temp directory; `CLAUDE.md` follows. Commits, staged
   by path, pushed to `origin/rework`: `Rework notes` (`docs/season-plan.md`, `stage.json`) if they differ from `HEAD`,
   then `054: the shield first`.

## Rules
- Only `G:\alex\projects\artifactsmmo\` is changed; scratch in `D:\Temp`. The live service keeps running: no start,
  stop or restart, no build into `dist/`; no request to the game (its public documentation may be read); nothing you
  run writes under `logs/`.
- No new dependencies, no new constants. Do not edit `docs/rework.md`, `docs/season-plan.md` or `stage.json`.
- **A and B are what play waits for**, before the Gemstone Merchant comes tonight. If C grows past a small change,
  leave it as a reading and say so.
- Everything you write is in English.

## Report
`tasks/054-shield-first.report.md`, **at most 60 lines**: Summary (A to C; the card's lines and the order after; the day
of gearcrafting 35; what is committed; the gate's line; **whether a restart is needed**) · Decisions for Alex · How
Alex verifies · Files.
