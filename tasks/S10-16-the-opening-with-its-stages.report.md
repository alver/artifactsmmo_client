# S10-16 — The opening with its stages: report

## Summary
- **Start and files.** From `origin/rework` f50ca82. Every run plays `G:\alex\projects\artifactsmmo\logs\world\2026-12-27.json`; runs in `D:\Temp\s10-16`. New: `day0.mts --stage <file> [--base <dir>]` and `docs/season10/opening/` (`stage.json`, `stage.md`, `day0.md` with D–G at its end, `day0.json`). `own/day0.*` are untouched. No `src/` change, no request. **Restart needed: no.**
- **The file, as the task's rules write it, breaks the model's opening.** Kept v3: the fighters stop at 18 from day 2.8 (base: at 36 from day 13). `pieces`, read as the board's four most-crafted per decade, leaves legs, boots and an early body out. At 18 no listed set wins an XP monster, so nobody sources cowhide and "to 20"'s armour is never made. Base on today's engine repeats S10-05's days.
- **Proofs.** (1) `defaults` 3 days without the flag, before and after: 513 steps, sha256 b2da5c1c… both. (2) The file parses whole; a bad copy fails with exit 1 ("crafts.cooking (not a gear craft)", "pieces bogus_piece (unknown)"). (3) `defaults` 3 days with the file, twice: b0e3630c… both. (4) By hand: `defaults` with the file, 1st to 10 = min(First 1.438, Fifth 1.471, …) → 1.4; `pace.json` `cb1`, first ≥ 30 at index 7/10/14 → 8/11/15. (5) The gate: the Run line.
## C. Days to a combat level (decimal) and points (day line 7·14·21·28)
| | defaults base | defaults file | even base | even file | board best/q1/med | S10-05 defaults / even |
|---|---|---|---|---|---|---|
| 1st 10·20·25·30·35·40 | 1.6·3.7·5.5·8.5·13·— | 1.4·— | 1.8·8.6·10.9·15.5·—·— | 1.8·— | 3/3/3·4/6/7·5/8/10·8/11/15·11/15/19·15/21/27 | 1.6·3.7·5.5·8.5·≤13·— / 1.8·8.6·10.9·15.5·— |
| 3rd | 3.5·12.7·— | 3.4·— | 1.9·9.4·12.1·16.9·— | 1.9·— | ≤23 to 35; 40: ≤23/≤23/34 | 3.5·12.2·17.9·— / 1.9·9.4·12.1·16.9·— |
| 5th | 4.7·13.6·— | 22.7·— | 2.6·9.9·13.3·20.9·— | 1.9·— | ≤23 to 20; ≤23/≤23/25·≤23/24/28·≤23/24/35·≤23/31/— | 4.7·14.2·— / 2.6·9.9·13.3·20.9·— |
| points | 16·24·39·44 | 9·12·17·17 | 6·17·26·36 | 8·9·10·10 | 21/10.8/7·43/30.8/23·67/46/35.5·100/59/47 | 16·23·39·44 / 6·17·26·36 |
## D. Cured and kept (base / file / board)
- **The roads' end.** Base stops at 36 from day 13, with crafts 26/31/24 on day 28. The file stops at 18 from day 2.8, with crafts 12/2/20 (`even`: 10/9/2). The board's 1st is at 30 by day 8/11/15.
- **Tools as weapons.** Base makes 10 by day 4 (`even`: 262 kill-hours on a tool). The file makes copper_dagger first (day 1.0) and wears no tool: **cured**.
- **Food at 0 XP.** Base spends 63 h of cooking at 0 XP: the need is still sized to combat 50 (12,172 gudgeon, day 17.2). The file spends 6 h, but its fighters never pass 18; `noCookAhead` does not touch a need.
- **`even`'s crafts.** Base spends 1,273 h on `free` (roads end at 30–32). The file spends 2,733 h on `free` from 18.
- **Gathering, toward the board.** mining 11–15: iron 60% (base copper 86%, board iron 92%). 21–25: coal 97% (base iron 79%). Woodcutting 11–15: spruce 100% (base ash 70%). Fishing 16–20: shrimp 78% (board 77%). Gold and dead wood at 26–30: still short.
- **Cooking and crafts.** Cooking goes gudgeon then shrimp (base: chicken 87% at 10–19). Jewelrycrafting 10–19 is iron_ring 100% with `train` (base: air_and_water 37%). Gearcrafting 20+ is never reached.
- **First 6 h span; gold on days 7 and 14.** Base: Fourth on day 2.0, 7.5 h (feathers); 58k and 146k. File: Fourth on day 1.9, 17 h on amateur_miner's copper; 48k and 59k.
- **What the file breaks: pieces.** v1's "to 10" weapons each need a slime's drop: combat 1 for 28 days. v2 and v3 have no legs, boots or makeable body: the wall at 18. ring_of_the_adept is a reward the model never grants.
- **What the file breaks: training and achievements.** Never trained: gearcrafting 10/20 (it stays at 2 and 9), weaponcrafting 20 (12), alchemy 20/40 (1). No workers' tools are made (no gathering achievement in "to 10"). amateur_miner takes 25 h from day 1.5, against the board's q1 of day 5.2.
## The four stages, and E's rounds
- **The four stages.** "to 10/20/25/30": fighters at the milestone. Crafts 10/10/15, 20/20/20, 25/25/20 and 30/30/30 (the next road's pieces). Gathering 10s, then 20s, then 30s, with alchemy 20 → 40 (`opening.md`'s bands). Pieces: the board's crafts of the road, plus the book's sets at 30. Achievements: the book's, cumulative. `train`: jewelrycrafting rings (10–19) and the skeleton set with snakeskin legs (20–29). Top: `noCookAhead` gudgeon and `bank` 90. Then `stage.json`'s stages 1–4 as at f50ca82. Sources line by line: `opening/stage.md`.
- **The rounds.** Round 2 put `copper_dagger` into "to 10": the 1st reaches 10 on day 1.4 / 1.8 instead of never, then stops at 18. Round 3 added the kills `opening.md` C.3 dates in each band to the achievements: it moved nothing (the same sha256), so I stopped. Kept v3: it ties v2 on every criterion.
- **The next file's first change (no round left).** List the pieces base wore past 18, a piece for every slot: copper_legs_armor and copper_boots; iron_legs_armor, iron_helm, iron_shield and adventurer_vest.
## F. The engine's list (hours in 28 days, `defaults` / `even`; none would be felt by the fleet at the cap)
1. **No need where no listed set wins an XP monster; no combat gate, no bundle:** 1,260 / 2,733 h (file). Place: `gear.ts piecesFor`, `decide.ts` rule 3. Change: ask the walls' set from the catalog for the empty slots, and name them on the card (2 files, ~25 lines).
2. **Nobody sources an even fleet's crafts (rule `train`):** — / 1,273 h (base). Change: a fighter that holds a craft sources its training (2 files, ~20 lines).
3. **The wall at 36 (`train.ts trainScore`; alchemy too):** 762 / — h (base). Change: a floor while a fighter below the cap has no XP source (1 file, ~10 lines).
4. **No workers' tools while the stage lists no gathering achievement:** ~190 h (file). Change: a lane holder's tool asked anyway (1 file, ~5 lines).
5. **Food sized to combat 50 (`consumables.ts`):** 63 / 0.4 h of cooking at 0 XP (base). Change: size it to the road's end (1 file, ~10 lines).
## G. The shape
- With the file, `defaults` passes 10 on day 1.4 and `even` on 1.8. Neither passes 20. Points on day 28: 17 against 10.
- Base: `defaults` is ahead by 4.9 / 5.4 / 7.0 days at the 1st's 20 / 25 / 30, but its 3rd and 5th never reach 30 (`even`'s do on days 16.9 and 20.9). Points on day 28: 44 against 36.
- The model prefers `defaults`, as the board's first read does: 10 fighters-and-workers fleets against 6 even (`book.md`).
## For the sandbox rehearsal: what the model cannot say
- The starting kit (the wooden_stick?), on which v1's stall turns. The 50 bank slots (44 / 66 / 98 codes on days 3 / 7 / 14). The exchange (58k–146k gold unspent) and the merchants.
- The achievements' reward items, the offerings, and the tasks' crystals. Fights, rests and food at levels 1–20. The stage's narrowing once a piece can be bought.

Run: 16:58–17:51 (local, 12-27) · claude-opus-5-5 · gate 1 run, 765 s · review: none (no `src/` change)
