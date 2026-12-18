# S10-09 — The walls as the board passed them: report

## Summary
From `origin/rework` d7b45e4 (S10-08); D's commit first, f5dca43. Nothing under `src/` or `logs/` changed; no request. **Restart needed: no.**
- **B: the board passed combat 30 and 36 mostly alone, in the level-30 tier made at crafts of about 30.** Of its fighters, 89% at 30–34 and 85% at 35–39 wore
  pieces at or under their account's craft; 11% and 15% wore pieces above it (bought or received); a party at a boss carried 0 and 1 fighter, 0% and 3% of the XP.
- The crafts stood **on** the band's floor at the first fighter's 30 (30 / 30 / 25), not ahead, and did not move to 35 (30 / 31 / 27). Parties pay 4–11× the median
  alone where used (lich 8.8k an hour at a floor of 38, priestess 10.3k, Rosenblood 24.5k; alone 2.1k), but only 6–11 accounts used them inside the watch.
## A in short (`docs/season10/board/walls.md`; fighters, accounts; days: median / fastest quarter, n complete)
| band | fighters (accounts) | days | even / fighters and workers | crafts at entry wc/gc/jc (accounts) | crafted / bought / party | level-30 weapon | party XP |
|---|---|---|---|---|---|---|---|
| 30–34 | 105 (32); 61 entered before the watch, 117 passed it | 5.7 / 4.0 (19) | 6.4 / 3.4 (9) · 5.6 / 4.7 (10) | 30 / 30 / 25 (12) | 93 / 12 / 0 | 66% | 0% |
| 35–39 | 143 (44); 54 before, 60 passed | 7.7 / 4.9 (55) | 7.6 / 4.7 (46) · 8.8 / 5.0 (9) | 30 / 31 / 27 (30) | 121 / 21 / 1 | 91% | 3% |
- By way at 35–39: crafted 7.7 / 5.0 (52), bought 11.1 / 7.8 (2, thin), party 2.4 (1, thin). S10-08's pieces at 30 are the board's: of 105 fighters at 30–34 the
  steel ring 55, snakeskin legs 32, tromatising mask 31, skull staff 13. At 36 the engine asks no piece (a probe on S10-08's day-28 World: bags only; `wallsOf`
  empty without a stage's `pieces`); the board's set past 36: a level-30 weapon, royal skeleton rings, level-30 legs, shield, body and boots at 20–25.
- Not seen: the fastest passed 35–39 before day 25. Members' counters hold thousands of lich kills (Fox___ 3,348), but past a floor of 40 a kill pays 0 (ront_tv,
  12-07: 61 kills, 0 XP), so they do not measure party XP. Eloimaya (a member) had its 1st at 40 by day 21 with no lich, priestess or Rosenblood kill.
## The proof
1. Raw reads (a scratch reader of the gzipped bodies, not derive's files): Zetark/Ashmere 30 at day 25.59 (11-24 12:00 level 29 → 16:00 level 30), perfect bow in
   17 of 18 fight reads; Everywon/Everywon1 35 at 28.90, gold sword 21/21; Eloimaya/Elyon 35 at 29.90, elderwood staff 15 against gold sword 13. All as the script's.
2. Wudagem at Rosenblood, 11-27 22:00 → 11-28 00:00: Yuri 46→47, Wuda 43→45, Boris 41→42 on the tile at both reads; floor of the mean 44; +22.5k, 25.8k, 24.7k an
   hour. `fightXp(40, 8000, boss, 44)` with each one's wisdom (25 / 175 / 125) gives 65.0 kills for all three; at its own level Yuri would need 93.1. Trobyss at
   Rosenblood, 12-08 02:00 → 04:00: Trobyss 50, Proton 47, Higgs 47 (floor 48); counters 36 kills; Proton +18,759 = 37 × 507, Higgs +17,871 = 37 × 483 — `fightXp` at
   48 exactly (the stats are read minutes after the characters, so one kill falls outside the counter's window).
3. Part 12 cites A, B, S10-05 or S10-08 on every choice (4.9 KB). 4. D's commit: `docs/season10/README.md`, `docs/season10/design.md`, `tasks/S10-05…09-*.md`
   (7 files; `docs/decisions.md`, `docs/state.md`, `stage.json` left to the planning chat). 5. `check-docs` ok; no `.mts` added. The script: 0.4 s, two runs the same bytes; a stale derived read is derived into `D:\Temp`, the same `walls.json`.
## C: part 12's choices (`docs/season10/design.md`)
- The chain: wall → `wallRoad`'s set from a pool the director gives (wearables ≤ the milestone − 5, drops included: 22–23% of weapons) → craft level → training → materials; the party a second branch, coded in phase 5.
- The score: the root's points × W over G + H1, as `supply.ts` hands it down; the craft level is no root of its own (S10-08's lane goal lost at 68–83 h).
- Aggregation pooled: Σ points ÷ (the blocker's hours once + each root's own); one craft tier served the fleet (A).
- Cycles: a node on the path is not unrolled again; the cut piece leaves the set and `wait:cycle:<piece>:<monster>` names it. Depth four (set, craft level, training, materials), deeper is a wait; cached per World only, the catalog's tier recipes across Worlds; § 11's bars stand.
- A holder that fights: weight 1 on any fighter's chain (S10-08 `even`: First's gearcrafting at 12–13 under 0.5). A walled hero: its own chain's leaves, then others' (P2), never another's lane; idle hours `none:wall`.
- Food to the milestone, not combat 50 (S10-05, S10-08). W: {3, 4, 5, 6, 8} × both shapes × two runs, the middle of the passing Ws.
- Phase 2's bar: `defaults` 30 by 8.5; both shapes past 30 and 36, the crafts within 5 of 30 / 30 / 25 at the 1st's 30; the 1st at 40 by day 21; no `engine` stall.
## The order proposed for S10-10
**Phase 2 as designed**, the party not moved ahead: the board's way past 36 is the crafted level-30 tier (B), and day 21 for the 1st at 40 was reached without it.
S10-10 first: the director's pool and `wallRoad` with no stage, then the chain's score and the holder's weight; the food's horizon and W's plateau last.
## Files
`scripts/season/walls.mjs` (new); `docs/season10/board/walls.{md,json}` (new, 389 KB); `docs/season10/design.md` (part 12); this report; `docs/tasks.md`.
