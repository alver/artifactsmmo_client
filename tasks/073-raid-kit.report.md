# 073 — The raid's kit: report

## Summary
- From `5cc8f79` (072). **A, B, C built. Restart needed: yes.** No game request. **The 13:57 copy** (`D:\Temp\ammo-073\live.db`):
  newest `log` 13:57:28 UTC, 26,561 gold, Greater Health ×8, one aura rune; the scratch stage (both bosses on stage 4).
- **A.** `party.ts raidKit`: a listed, read raid's party on a bank holding the listed runes and a window of each of the
  stage's `potions` the fleet brews. Each potion it drinks with a brewer (`kitPotions`: 60 × units a fight, wearer by
  wearer) is every worker's need (`train.ts raidKitParents`, `offer:kit:…`, rule `fed`): open under half, in flight to the
  whole, made by recipe, nothing bought, a drop one hunter's (never a fighter's, not the cook's). Unbrewed: named in the
  raid's why (`kitWhy`). The raid still plays in what is held.
- **B.** `party.runes` parsed (bad code or count named, ignored); short of the count (worn, bags, bank) each copy is wanted
  first in `partyWants`, bought by the kit plan's wearer (else the first fighter), gold kept, the way in's fare first; a
  raw line "the party's runes wanted — …". 070's rule stays for unlisted codes.
- **C.** `lossSec` drops the 24 h block; a boss's loss: each member's next key from the bank, back in; the brake blocks.
  The pick test pays the plan's potions a win, shared among the members.
- **Kit** (zero-call service, `logs-k1`, `k1r`): kit plan 97% (two runes; First Greater Health + boost, Fifth splash +
  boost, Fourth splash). "Greater Health Potion ×52 … brewed by Third — 8 held of 60, for the window of 12-03 21:00Z":
  **Second hunts 312 chickens (0.45 h; fewest seconds an egg, a tie with Fourth by name; Third cooks)**; Third: the way in
  first, 34 glowstem (0.27 h; the alchemy training takes the bank's 126 first), brew 52 (0.06 h) once eggs are in. Rune:
  "the stage lists 2 Healing Aura Rune, 1 held: …25,000 gold; the raid's plan wears 1 Burn Rune: 30,000 gold; the bank
  frees 6,561" — Fifth buys the aura; 55,000 kept.
- **Bosses** (`c-before.txt`, `c-after.txt`): priestess, one rune: 072 100% on 20 splash + boost a win (4,342 s), played;
  073 96% on 16.3 + boost (3,791 s): ~1,100 XP/h a member with them (8,300–8,800 without) vs its pick 4,186, not played.
  Two runes: 8.2 splash + boost (2,121 s), 1,826–1,923 (8,833–9,302): 072 played, 073 not. The lich: no XP at average 41.
- **Raid, window open, 13 potions + 60 Greater Health** (`raid-open.txt`, `logs-k3`…`k5`): held **49.5%** / **46.5%** (one /
  two runes); the runes plan 87.5% / 85.3% on three aura runes, ~10,270 damage a won fight, 16.9 fights an hour, 4 potions
  a take, 60 fights on the Greater Health — **and waits**: the listing stops 070's rule buying a third. No Greater Health: none.
- **Red on `5cc8f79`** (`red.txt`): `check-raid-kit` 5 of 5, `party-loss`, `party-brake` (new), `check-party-step` 2.
  Re-pinned: `check-party-step` 2, `check-raid-way` 1–2. **Gate:** typecheck clean; **179 checks: 179 ok, 0 failed —
  423.4 s**; no page change; `check-docs` green.

## Decisions for Alex
1. **Thursday's raid does not pass in what is held** (072's 12:25 copy: 77% / 98%). The raid's solve flips on small bank
   changes, on 072's code too: Fourth's two royal skeleton rings banked → 0% / 75.3%; the kit's potions laid in → 84% /
   97% (wearing none of the boosts that moved it). A task before 20:45 (the raid takes the kit plan's sets where what is
   held wears them, or a steadier solve), list 3 aura runes, or leave it?
2. **The kit is bounded by the stage's `potions`** (Greater Health). Every brewed potion: Enhanced Health + Air Res,
   96% / 99.5%, a mushroom and slimeball chain. Add them to `potions`?
3. **070's rule keeps 30,000 for a Burn Rune** (the raid's runes plan). List `"burn_rune": 0`?
4. **No boss is farmed now** (no passing plan without potions on the fixtures; the lich gives no XP): back on stage 4?

## How Alex verifies
- `npm run check -- check-raid-kit` (and `party-loss`, `party-brake`). After the restart: Second's "worker, the raid's
  kit: … Egg" (312 kills), Third's `mat:greater_health_potion`, Greater Health back to 60; the raw "the party's runes
  wanted — …"; Fifth's `rune` record once the bank frees 25,000 past the fare. Thursday ~20:45: see decision 1.

## Files
`src/plan/planner/{party,train,decide,consumables,stage,types}.ts`, `src/state/{queue,planner}.ts`; `scripts/check-raid-kit`,
`scenarios/party-brake` (new), `party-loss`, `check-party-step`, `check-raid-way`; `docs/arch/` (party, needs, stage, money,
order, fight, checks, checks-party, scenarios), `docs/tasks.md`; scratch `D:\Temp\ammo-073`.
