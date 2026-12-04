# 083 — The raid's tank against the air: report

## Summary
- From `8062499` (082). **A: row 4 wins. B built. Restart needed: yes.** No game request. Copy `D:\Temp\ammo-083\live.db` (+wal, 12:40:09
  UTC; GH 136, splash 577, 13 tasks coins), Fifth set to 50 (stage 5). **Calibration:** Thursday's replay, First 23.52 GH (play 21, 24).
- **A** (a window 33 fights; lay-in: the fleet's bill from today's bank, `billOf`; the game pays 25 coins a window at most):

| kit | p | damage | units a fight | chain | coins 17/33 | lay-in 17/33 h | pieces |
|---|---|---|---|---|---|---|---|
| 1 kept since 11:11Z | 93.0% | 11,627 | First 23.0 GH + 1 boost; Fifth 23.9 splash; Fourth 3.3 splash | 16,214 s | 37/71 | 1.4/6.0 | — |
| 2 row 1, First's boost → Air Res | 94.5% | 11,618 | First 19.0 GH + 1 Air Res; Fifth 24.1 splash; Fourth 0.8 splash | 14,177 s | 37/72 | 1.3/5.3 | — |
| 3 Air Res listed, the search's | 93.0% | 12,078 | First 1 Air Res + 4.4 GH; Fifth 1 boost + 24.0 splash; Fourth 19.9 splash | 12,105 s | 38/74 | 0.8/6.7 | — |
| 4 row 3, First's set for fewest procs | 98.5% | 12,049 | First 1 Air Res + 16.3 GH; Fifth 1 boost + 24.2 splash; Fourth 0.4 splash | 13,382 s | 40/78 | 0.9/4.4 | 0.04 h |
| 5 row 4, a Protection Rune on First | 94.5% | 12,067 | First 1 Air Res + 17.1 GH; Fifth 1 boost + 22.1 splash; Fourth 0.5 | 13,335 s | 39/75 | 1.0/4.4 + 30,000 g | 0.04 h |
| 6 row 4, Air Res on Fourth (Fifth: 90.8%, 8.0 h) | 98.3% | 12,081 | as 4; Fourth 1 Air Res | 13,975 s | 40/78 | 1.5/5.5 | 0.04 h |
| B the kit plan, both lines in | 97.3% | 12,051 | First 16.9 GH + 1 Air Res; Fifth 1 boost + 24.3 splash; Fourth none | 13,594 s | 40/77 | 1.0/4.5 | 0.04 h |

- Row 3 puts the Air Res on the tank (First); in 082's row Fifth was the tank (13.3 Enhanced Health; First drank splash). Row 4
  searched every wearable held or made at today's levels (gear 37, weapons 35, jewels 39), any level: one piece moves, **Snakeskin
  Armor** (air res 10) for the Royal Skeleton Armor (hat, boots, shields lower nothing; held to 95% of row 1's damage, the same set):
  2 snakeskin, 5 bones, 4 capes (held), a Jasper Crystal (8 tasks coins; 13 held, 5 kept); Third crafts it (gearcrafting 25).
- **B's test:** row 1 lays in 33 fights in 6.0 h, row 4 in 4.5 h (−25%), p 98.5%, damage +3.6%: **wins** (2 −11%, 5 −26%, 6 −8%, 3 +12%).
- **B.** `raidBetter` did not lose it: with the armour banked the raid's plan takes it alone (99.8%). It lost as a candidate — held
  nowhere, made by nobody (off `pieces`), let go by the tidy, unranked by the tank's solve (every set stands 100 turns; the kit plan
  does not cross). Now `party.raidPieces` (`stage.ts`): the kit's World lays in one copy, `kitPass` tries a held raid piece in its slot,
  `kitPieces` → every worker's need "made by Third", the why "its pieces: …"; the tidy keeps it; out of every pool but the raid's
  (`decide.ts setPoolOut`, worn `reach.ts soloQty`, `exec.ts`; `stockOf` puts it back). Field left out: nothing changes. 072's price stays.
- **Lines for `stage.json`:** `potions` ends `"forest_bank_potion", "recall_potion", "air_res_potion"`; stage 5:
  `"party": { "third": "Fourth", "raids": ["enchanted_fairy"], "runes": { …as now… }, "raidPieces": ["snakeskin_armor"] },`
- **The need** (12:40 bank, 4.6 fleet-h): Third brews 17 Air Res (1.2 h: 16 maple sap, Second's, the one woodcutter at 40), 211 GH
  (3.0 h: 149 eggs, a worker's chickens; want 558, live 762), 114 splash (0.4 h), crafts the armour. Service (`logs-n`): Third "Air Res
  Potion ×33 … brewed by Third — 0 held of 33", a worker "Jasper Crystal … Snakeskin Armor ×1 …, made by Third — 0 held of 1". Lines in
  by 16:00 UTC: all stands about 19:00 today (my estimate). Open on it (`logs-w`): "wins 100% (crossed), 11,638 … First 16.0 Greater
  Health Potion and 1.0 Air Res Potion, Fifth 24.1 …, Fourth 0.4 …; its pieces: Snakeskin Armor on First".
- **Checks:** `check-raid-pieces` (new, `world-2026-12-04-1240.json`): 5 ok; on `8062499` (own-`node_modules` worktree) 2–4 fail, 1
  and 5 hold (B built nothing there). **Gate:** typecheck clean; **190 checks: 190 ok — 447.1 s**; `check-docs` green; no page change.

## Decisions for Alex
1. **The two lines go together:** the potion alone is row 3, 6.7 h a window against 6.0 now (072's price likes Fourth's splash).
2. **One raid piece's copy:** a copy a member put the armour on all three (99.3%), three jaspers (24 coins, 8 free). A count if wanted.
3. **The Protection Rune stays at 0:** 30,000 gold for 0.1 h a window and 4 points of p less.
4. **Found, not changed:** in an open window the service's kit want swings (Greater Health 764, then 1,055, on one bank), the field
   in or out (`logs-p`); offline the kit plan holds 558. Before 083; a task if it moves the workers mid-window.

## How Alex verifies
- After the lines and the restart: Third's "the raid's kit: Air Res Potion ×33 … brewed by Third"; a worker's "Jasper Crystal … made by Third — 0 held of 1", then Third's craft; the Bank tab: "the raid's pieces". At the pull: "… 1.0 Air Res Potion …; its pieces:
  Snakeskin Armor on First". Saturday 20:45 UTC: First's "potions a fight" ~16–17 Greater Health, ~16 drunk in `party` (21, 24).

## Files
`src/plan/planner/{party,stage,decide,bank,train,reach,types}.ts`, `src/state/exec.ts`; `scripts/check-raid-pieces.mts`, fixture `world-2026-12-04-1240.json`; `docs/arch/` fight, gear, checks-party, planner/{party,needs,stage,bank}; `.claude/rules/fight.md`; `docs/tasks.md`.
