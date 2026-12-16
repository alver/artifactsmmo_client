# 116 C — what gold buys

From A (`points.md`: every leaf at an NPC's gold price or the exchange's median lowest ask over the 7 days before the copy, after
the bank), the live planner's lines with the code listed (`lines.md`: the zero-call scratch service, run `ma0u` against `gs6u`)
and the probe (`probe.mts`: `decide()` and `supply.ts npcBuys` on `world.json` under a scratch stage and config). The purse as
stored: a day's gold 30,000 (`goldDay`), the market 25,000 a day and 20,000 a purchase (`market`), the bank 403,736 at 14:25,
+2,888 an hour (the journal's 24 h), the Gemstone Merchant every 27.7 h (9 visits in 7 days, 90 min each).

## C.1 A's rows with a leaf gold buys, by gold a point

| # | code (pts) | what gold buys | gold | a point | listed → the live planner | inside the day's 30,000 | outside the day's gold |
|---|---|---|---|---|---|---|---|
| 1 | catch_and_cook (2) ✓ | 61 Swordfish, Fish Merchant 150 (439 banked) | 9,150 | 4,575 | Third fishes them (`isle`; 22.9 s a fish: ~25 min); the cook is blocked to 17:29 ("no Swordfish … in bag + bank", tried before a fish), then the bank feeds the 500 whole (`short`'s wholeNow, or the kitchen at home: it heals 500) | never bought: `supply.ts buyOf` buys only a kill's drop or an event-only material | not needed |
| 2 | art_of_teleportation (2) | 100 Recall Potions on the exchange at 35 (103 on sale), 100 Forest Bank Potions at 159 (152 on sale); the Herbal Merchant 200 each (40,000) | 19,400 (part) | 9,700 for the gold half | no step anywhere (`cost.ts:198`: a non-food `use` target is priced ∞; no `use` queue item); the exchange buys only a need's shortfall and a `use` target has no bill | — | the half it buys is 19,400; the rest is the engine's (D) |
| 3 | adamantite_mastery (1) ✓ | 493 Adamantite Ore, Gemstone Merchant 100 (4,507 banked) | 49,300 | 49,300 | Fourth's `today`, below `need` (run `gs6u`'s cascade: `need` ×3 → master_miner → Alexandrite Stone → shining_secrets → adamantite_mastery); a gather's ore is never bought | master_miner's 1,443 ore cover it (5,950 ≥ 5,000): gold buys nothing the miner's hours do not | not needed |
| 4 | making_a_nether_portal (2) | 410 Pieces of Obsidian, Gemstone Merchant 350 (154 banked; none on the exchange in 7 days, a bid at 54) | **143,500** | 71,750 | Fourth's `today`, last: "141 Obsidian Bar left, +2 pts in ~0.8 h; 39 now" (the bank's 154 pieces; the price leaves the pieces out); **no hunter, no purchase**: it is one of `config.ts FILLER`'s five, so `supply.ts objectiveParents` makes it no parent (no kill leaf, no merchant's order: `npcBuys` empty) | with FILLER lifted and the cap ≥ the day: ~75 pieces a visit, 6 visits ≈ **6–7 days**, the day's whole gold on each (the fares, the workers' food beside it). At the stored cap (20,000 a purchase = 57 pieces) `buyOf` refuses 143,500 and the bill is hunted: the imps (074: 45% of the capped fighters' 14 days) | **one visit**, 143,500 (the probe, FILLER lifted, a purse of 200,000: the bill buys the 410, `buyH` 40.7 h against `huntH` 138 h); then 141 smelts, ~1 h of Fourth — `short`'s wholeNow, below `need` (B's rule) |
| 5 | palm_paradise (2) | 3,655 Palm Wood, Timber Merchant 100 (1,345 banked) | 365,500 | 182,750 | (with master_lumberjack) Second's `today`, then `isle`, in its lone hours' place | master_lumberjack's 4,605 wood cover it (5,950 ≥ 5,000) | not needed |
| 6 | potion_brewer (2) | 50 Eggs on the exchange at 20 (43 of 506 reads held one) | 1,000 (part) | — | First and Fifth hunt 600 chickens at once (`objective`, 0.9 h), though the splash half waits for the Lava Fish (D) | Alex 11-23: nothing is bought for potions or their ingredients | — |
| 7 | shining_secrets (3) ✓ | nothing that counts: the Alexandrite (Gemstone Merchant 75,000; the exchange 39,999, 2 on sale) is no craft, its stones no purchase | — | — | Fourth's `today` (B) | — | — |

The rest of A's 37 rows have no gold leaf: gathers, kills and drops (a counter counts the action, not the item held), the
counters, the Sandwhisper and Sonnengott coins.

## C.2 What a purchase outside the day's gold would need (the portal; sized, not built)

1. **A listed code is no filler** — `targets.ts build`: `filler: world.config.filler.includes(a.code)` while the stage lists it
   (one line and a check; the four other fillers are not listed).
2. **An event merchant's purchase named by the stage, outside the day's gold** — as 097's expansion and 113's backpacks: a
   stage field (e.g. `"merchant": { "piece_of_obsidian": { "count": 410, "max": 350 } }`) reserved by name (`party.ts
   reservedGold`), bought at the Gemstone Merchant's next visit by `state/eventorders.ts merchantOrder` past `dayLeft`, its
   `spend` record outside `goldDay` (`docs/arch/planner/gold.md`). Small–medium (113's path).
3. **The smelt**: 141 bars the bank then feeds whole — `short`'s wholeNow, which stands below `need` (B's rule) — about 1 h.

With the three: +2 the day after the merchant's next visit, 143,500 gold, ~1 h of Fourth. Without them, listing it gives Fourth
39 smelts after the miner's three and nothing else (run `ma0u`).
