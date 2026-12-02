# 076 — The salmon is bought to a stock, at the first read that shows it: report

## Summary
- From `3d80c89` (074, docs only; the code is 075's). **A and B are built. Restart needed: yes.** No request to the game.
- **A.** `train.ts salmonStock`: while a listed, read raid is reached by an item brewed of salmon and nobody that is on fishes 40,
  the bank keeps `SALMON_STOCK` 50. Under 25 the rest is wanted, need open or not, until whole (30 bought, 20 still wanted).
  No step buys salmon any more (072's `raidSalmon` is gone). The stock is no cook's (`parentMats`) and no sale's (`soldKept`).
- **B**, on the rune's pattern (no new class): `market.ts stockBuy` and `state/planner.ts salmonCheck` run on the five-minute
  tick. The nearest worker by its walk, on and in no party, gets a `merchant` interrupt [deposit-all, `ge-buy`, deposit-all],
  one at a time, `spend` `market` as now; 072's rules (≥3 trades, ≤1.25 × median, rule 4). Otherwise the reason is in
  `marketState.stock` (the season strip; a raw line on change). The reference is read ahead: after a restart, ~10 min to buy.
- **Red on `21c2871`** (`D:\Temp\ammo-076\red.txt`): `check-salmon-stock` 6/6; the `salmon-stock` scenario hits its limit with
  nothing bought; `check-raid-way` 5 (Third's `buy:salmon ×7` step; re-pinned). **Gate:** typecheck clean; **182 checks: 182
  ok, 0 failed — 430.8 s**; the UI builds clean into `D:\Temp\ammo-076\dist`; `check-docs` green.
- **Proof 2** (zero-call, `D:\Temp\ammo-076\logs-*`; trades at 2 laid in). The copy: newest `log` 16:43:28 UTC, 24,875 gold,
  salmon 0, mushrooms 7, Enchanted Potions 0. **Today:** "Salmon ×50 wanted: no sell order stands". **Order of 100 at 2:**
  "Salmon ×50 wanted: the ask 2 — the bank's gold after it would not cover the floor, the fares, the next expansion and the
  party's runes (25,000)". At 50,000 gold Fourth (nearest) gets the interrupt for 50; with 50 banked Third brews next.

## Decisions for Alex
1. **Today the purse refuses the salmon, Thursday included:** the bank frees 4,875, the second aura rune keeps 25,000 — none
   bought before ~45,000 is banked. Let its ~100 gold skip the runes' reservation (one line in `stockBuy`), or the rune off?

## How Alex verifies
- After the restart: the season strip's `Salmon ×50 wanted: …`. On a purchase: an `int` `merchant` `salmon0`, a `spend`
  `market` salmon ×50, then Third's `mat:enchanted_potion` and 14 Enchanted Potions banked. `npm run check -- salmon-stock`.

## Files
`src/plan/planner/{train,market,decide,consumables,bank,config}.ts`, `src/state/{planner,market}.ts`, `src/ui/RoadmapTab.tsx`; `scripts/
check-salmon-stock.mts`, `scenarios/salmon-stock.mts` (new), `check-raid-way.mts`; `docs/arch/` money, needs, checks(-party), scenarios; `docs/tasks.md`.
