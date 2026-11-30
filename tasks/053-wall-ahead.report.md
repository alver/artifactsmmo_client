# 053 — The wall ahead: report

## Summary
Started on `be54218` (= `origin/rework`, 052's commit; live run `k930`). Uncommitted at start: this task only; `stage.json` and
`docs/season-plan.md` equal `HEAD`, so no `Rework notes` commit. Live state: `/events` of 10:05 UTC through a zero-call scratch
service (052's way), kept as `scripts/fixtures/world-2026-11-30-1008.json`.
- **A (built), `gear.ts wallsOf`**: with a stage's `pieces`, a fighter whose road ends below its gate has the wall solved now. The
  fighter stands at the wall's level (its own pool, as play solves it there); every reachable non-boss monster ≤ wall + 2 that pays
  XP there; every listed piece a candidate whatever its level (032b's window hid the level-30 axe at 41–42); `leastSet` keeps the
  cheapest admitted set. It is a road need of each fighter ("the wall at 45: the Goblin Guard opens with …", H0 ∞, ranked by payback,
  points ÷ G, as the tools). The obsidian waits for the merchant (049) and is on its order: **24 → 80** (axes 40, jean 16, cloak 24).
  **Not 051's "axe alone"**: 051's 93% used the fleet's gear (Second's Gold Platelegs). On a fighter's own pool the axe banked alone
  gives neither an XP pick at 45. Fifth needs **axe + Gold Platelegs**; First **axe + Stormforged Armor + Gold Boots + 2 Royal
  Skeleton Rings**. With those banked the pick at 45 is the Goblin Guard (First 86%, 0.61 XP/s; Fifth 0.71 XP/s).
- **B (built)**: a wall's set counted as banked, the road walks on (the road as it is, or the wall's monster with its set) to the
  next level nothing pays, solved the same way: at 46 the Goblin Wolfrider, Gold Shield + Gold Platelegs (First), Gold Shield + Gold
  Helm + Stormforged Armor (Fifth); then the gate. A wall the pool already opens asks nothing ("opens with what it holds").
- **C (built)**: today a fighter at its wall has no XP pick and takes rule (5)'s free pass (at 45 on the live World First buys Vermin
  Leather for a Gold Platelegs; Fifth makes Gold Bars for weaponcrafting). Now that wall's materials do not wait for the merchant in
  its own decision, and their drops are its first fight after ⭐ first and the market: rule `wall`, "fighter, at its wall (45):
  supply: Piece of Obsidian … Imp: 0 combat XP a kill". The workers still wait for the merchant.
- **The card, before → after** (`D:\Temp\ammo-053\card.mts`): `obsidian_battleaxe` "not asked by the road" → asked by First, Fifth,
  "14 Obsidian Bar (craft: First, Fourth, Fifth); 40 Piece of Obsidian (buy: Gemstone Merchant (event), not up — 40 at 350; would
  go: Third; 0 h to buy against 32.3 h to hunt)". `dreadful_shield` not asked either way. `ancient_jean` First's (f) either way, now
  16 obsidian and 5 lizard skins short. Newly asked: `gold_platelegs`, `gold_shield`, `gold_helm`, `stormforged_armor`, `gold_boots`.
- **The whys** gain "the walls ahead, asked: 45: …; 46: …; then to the gate (154 h)" (Fifth 159 h). **The steps**: every decision
  now is unchanged (First Cursed Tree ×9, Fifth Cultist Acolyte ×8: their XP picks); the road's first three each too, but two later
  worker wolf hunts (×280 → ×282, ×170 → ×186).
- **Gate**: typecheck clean; `npm run check` **156 checks: 156 ok, 0 known defects reproduced, 0 failed — 387.1 s**; the build into
  `D:\Temp\ammo-053\dist` ok. **Committed** to `origin/rework`: `053: the wall ahead`. **Cost**: both walls 1,255 solve keys, ~0.1 s
  a World cached, 3 s cold; the 21-day road from this World 615 → 574 s (side by side), Grand Master (a fighter at 50) on day 6.5 →
  5.1, 68 → 67 points (Expert Lumberjack no longer fits). **Restart needed: yes**, before the Gemstone Merchant (about 20:30–22:00 UTC).

## D — unasked listed pieces: hours saved to 50, walls' pieces banked (`D:\Temp\ammo-053\d.mts`; its road 216 / 220 h, `wallsOf`'s 154 / 159 h; below 0: the solver ranks by seconds a win)
| piece | First | Fifth | G (h) | coins |
|---|---|---|---|---|
| Dreadful Shield | **109.3** (Wolfrider from 42) | **105.5** (from 41) | 61.3 | 12 |
| Conjurer Skirt | 2.3 | 0 (worn) | 48.0 | 0 |
| Flying Boots / Obsidian Helmet | −1.2 / −0.6 | −0.8 / 0 (worn) | 1.1 / 5.3 | 8 / 0 |
| Topaz Amulet, Gr. Dreadful Staff and Amulet, Slime Shield, Royal Skel. Pants and Armor, Death Knight Sword (no recipe) | 0 | 0 | 0–5.3 | 0–16 |

## Decisions for Alex
1. **The restart.** A–C reach play only after it; the merchant's order grows by 56 obsidian (about 19,600 gold).
2. **Walls are solved on each fighter's own pool**, so the extra pieces are what play needs at 45. Handing a worker's piece to a
   fighter is not modelled (Second wears a Gold Platelegs; the bank holds 2 Death Knight Swords).
3. **Least G takes events' pieces at 46**: Gold Shield and Gold Helm (demon horns), Stormforged Armor (a Bandit Camp lizard skin).
   D: a Dreadful Shield saves about 105 h a fighter for 61 h of G. Choosing by hours saved after cost (046's tool rule) is a rule choice.
4. **The road's capped solve (3 weapons) leaves a banked axe out above a fighter's level** (First: Death Knight Sword at p 0).
   `wallsOf` walks around it, but the bundle's "ends at 45" stays until 45. A task of its own.

## How Alex verifies
- `npm run check -- check-wall` (5 cases; 1–3 and 5 fail on `be54218`), `-- check-demon`, `-- check-alchemy`.
- `D:\Temp\ammo-053\{card,atwall,d}.mts` (`node --import tsx --experimental-webstorage --localstorage-file=<x.db> <script> <world>`).
- After the restart: the card's `obsidian_battleaxe` "asked: First, Fifth"; "the walls ahead" in the whys; the merchant buys about 80
  obsidian; at 45 before the set is made, "fighter, at its wall (45)" at the Imp.

## Files
`src/plan/planner/{gear,decide,types}.ts`; `scripts/check-wall.mts` (new), `check-demon.mts`, `check-alchemy.mts`;
`scripts/fixtures/world-2026-11-30-1008.json`, `alchemy-none-053.json` (new); `CLAUDE.md`; the task; this report.
