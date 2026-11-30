# 054 — The shield first: report

## Summary
Started on `de0767e` (`origin/rework` `ac8b3fd` + Alex's unpushed Bank-tab commit, pushed with this one). Uncommitted at start: this
task only; `stage.json`, `docs/season-plan.md` equal `HEAD`: no `Rework notes`. Live state: `/events` of 11:33 UTC through a zero-call
scratch service (the journal copied read-only for the merchants), now `scripts/fixtures/world-2026-11-30-1135.json`.
- **Why the road never asked for the shield before the wall**: with a wall ahead gear work (a) priced the road with H0 ∞, so its drop
  pass walked to the cheapest set and a speed-up whose walled levels went at the pace before them (027e) outscored a flip — Fifth's
  Jester Hat speed-up (G + H1 203 h) beat the Wolfrider flip with the shield (227 h); for First the level-30 axe sat outside (a)'s
  ten-level window, so no flip was admitted. **Fixed where it is**: (a) on a walled road is priced as the plan walks it (`gear.ts
  wallRoad`: the walls' pieces banked and in every solve, each level's hours as `wallsOf` walks them).
- **D was generous**: its 109–115 h saved rest on a 233 h base road (every level by the capped 3/3 solve: the Cursed Tree at 42–44);
  the engine's road is 143 / 153 h, and on it the shield saves 41 h (First) and 38 h (Fifth) for a G of 10.3 h.
- **A**: a wall's set is the least G + H1 of every monster's admitted sets the drop pass visits (`leastSets`); an event's drop was
  already in G as its calendar (the Gold Shield's horns: 29 of its 30.1 h). **Decision 1**: a craft level the stage trains to anyway
  is no piece's G (`makeHours`; the shield 62.1 → 11.4 h). A merchant's purchase is one a copy inside the 20,000 (`Parent.copies`).
- **The card, before → after** (`D:\Temp\ammo-054\card-before.txt`, `card-after.txt`):
  - `dreadful_shield`: not asked → **asked First, Fifth** (the Goblin Wolfrider from 42 / 41): "gearcrafting 35 (Third at 31); 16
    Obsidian Bar; 64 Piece of Obsidian (buy: Gemstone Merchant (event), not up — 64 at 350); 2 Astralyte Crystal; 24 Tasks Coin".
  - `obsidian_battleaxe`: the walls at 45, 40 obsidian bought → **the walls at 46** (the Goblin Wolfrider), 56 bought.
  - `gold_shield` (both walls at 46, 8 horns) and `gold_platelegs` (Fifth's wall at 45) → **not asked**.
  - Walls: 45 the Goblin Guard with Jester Hat + Stormforged Armor + Ancient Jean (+2 Royal Skeleton Rings First), 46 the Wolfrider
    with the axe; "then to the gate (143 / 153 h)" (171 / 178 before).
  - **The order** (merchant up): 80 → **136 obsidian, 47,600 gold** (shields 64, axes 56, jean 16); the cloak's 24 do not fit the
    day's 50,000 (no points: last). The task's 128 counted the bank's 16 twice.
- **B**: worker rule `gate` after the kitchen's `cook`: an asked piece whose craft level the stage trains to and the holder lacks — the
  holder's covered batch, else the training's leaves (any worker), else its own train step; the why: "worker, gearcrafting 31 → 35
  for the Ancient Jean: the wall at 45: the Goblin Guard (Fifth); the Jester Hat: …; the Dreadful Shield: the Goblin Wolfrider from
  42 (First): …". **Gearcrafting 35 by the forward model: 12-02 10:40 → 12-01 07:38 UTC** (36: 12-03 13:26 → 12-02 05:07).
- **C, a reading**: no worker wears a listed piece — the Gold Platelegs is on First (a reset already handed it over) — and nothing asks
  one: none is made. Not built (no live case).
- **Steps** (`proof-before.txt`, `proof-after.txt`; the fighters' unchanged now and the road's first three; seen too in the zero-call
  service's raw log):

| who | before (now; road 2, 3) | after |
|---|---|---|
| First, Fifth | XP pick Cultist Acolyte ×9 / ×8; ×66, ×67 / ×17, ×23 | the same |
| Second | tool coins (Mushmush ×205); fed wolf ×528, ×374 | **gate** Flying Snake ×413 (snake hide); gate buy snakeskin ×2; fed wolf ×528 |
| Third | need Vermin Leather; road: cook trout, cook wolf, need Vermin Leather | **gate** gearcrafting (Snakeskin Legs Armor ×15); road: cook trout, cook wolf, gate |
| Fourth | tool coins (Ogre ×67); road: fed wolf ×206 ×3 | the same now; road: gate Flying Snake ×7, fed wolf ×206 ×2 |

- **Gate**: typecheck clean; `npm run check` **157 checks: 157 ok, 0 known, 0 failed — 422.3 s**; the build into `D:\Temp\ammo-054\dist`
  ok. **Committed** to `origin/rework`: `054: the shield first` (with `de0767e`). **Restart needed: yes**, before the Gemstone Merchant
  (about 20:30–22:00 UTC): the order and rule `gate` reach play only then.

## Decisions for Alex
1. **The stage's craft road is out of a piece's G**: with it in (50.7 h) no gearcrafting-35 piece pays on the engine's road, the
   shield included. It also makes the Jester Hat and Ancient Jean cheap: the wall at 45 asks them. Undo: one condition in `makeHours`.
2. **The day's 50,000 binds**: 136 of 160 obsidian fit; the cloak's 24 wait for the next visit (56,000 takes all).
3. **The forward model** (no merchants: the shields' obsidian hunted) has Fifth at 47 and 48 a day sooner, First at 50 18 h later
   (12-06 08:53 against 12-05 15:02); the 6-day roads are `gc-before.txt` and `gc-after.txt`.
4. **C** is not built: a worker wearing an asked piece would still see a new one made.
5. `logs/port-5199/` in the repo is run `hie1` of 11:31 UTC (commit `ac8b3fd`, Fifth only, actions refused) — before this session's
   first service; not mine, left as it is.

## How Alex verifies
- `npm run check -- check-shield` (6 cases; 1–5 fail on `de0767e`: `D:\Temp\ammo-054\shield-red.txt`), `-- check-wall`.
- `D:\Temp\ammo-054\{card,proof}.mts`, `tools\gc.mts` (`node --import tsx --experimental-webstorage --localstorage-file=<x.db> <script>
  D:\Temp\ammo-054\world-live.json`; env `TREE`, `PIECES`, `DAYS`).
- After the restart: the card's `dreadful_shield` "asked: First, Fifth"; Second and Third "worker, gearcrafting 31 → 35 for …"; the
  Gemstone Merchant buys about 136 obsidian.

## Files
`src/plan/planner/{gear,decide,supply,needs,types}.ts`; `scripts/check-shield.mts` (new), `check-{alchemy,demon,merchant,wall}.mts`;
`scripts/fixtures/world-2026-11-30-1135.json`, `alchemy-none-054.json` (new); `CLAUDE.md`; the task; this report.
