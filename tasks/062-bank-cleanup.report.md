# 062 — The bank's clean-up: report

## Summary
Started on `06bae05` (= `origin/rework`). The live World is a copy of `.ammo/storage.db` and its `-wal` taken at 09:40 UTC. It has 149 codes in 150 slots, so 1 slot is free. The fighters are First 44 and Fifth 43, so the margin keeps gear of level 34 and over. The achievements and events come from `logs/world/2026-12-01.json`, and the stages from the working tree's `stage.json`. All of this is saved as `scripts/fixtures/world-2026-12-01-0940.json` (without the market's orders). **Restart needed: yes.**
- **A (before).** The bank holds 47 gear codes and the tidy called none of them outdated. They were kept by: a rare ingredient 18 · not recyclable 10 · worn 8 · an ingredient 6 · in a solve 4 · a new slot for what comes back 1. The 4 gear codes on the sell list (forest staff, forest ring, highwayman dagger, wooden club) were all "not recyclable": they have no recipe.
- **B (built).** Three clauses no longer keep a piece: a rare ingredient (`autoRecyclable`, still used by training), "not recyclable / no recipe" and "nobody on may recycle it". A new clause keeps the pieces the current or a later stage lists. The tidy takes codes on the sell list last (`World.sell`, runtime only). These stay as they were: the margin, worn, a running step's `wear`, an ingredient, objectives/bills, today's solves, the new-slot rule, `TIDY_BELOW`. One more clause: `bank.ts KEPT` keeps the wolf ears, by Alex's word of 11-28 (see Decisions).
- **C (built).** Each piece's way out (`Verdict.way`) is recycled by someone who is on, else sold to its buyer, else "no way out". **Every buyer for gold in the catalog is an event merchant** (Nomadic, Fish, Gemstone, Timber, Herbal; `check-tidy` case 0 fails if a standing buyer ever appears). So no "sell now" step was built: a sale waits for the merchants' order. That order now sells `bank.ts letGoSales` whole, list or not, and `MIN_SALE` holds none of these sales back. `bankStuck` now counts only what can be recycled.
- **D (built).** `config.letGo` is the list of marks. Each bank tile has a 🗑 toggle (it asks for a confirm), a "show" filter and a marks row with ✕. Each tile's verdict comes from `bankView` (synced, rebuilt every minute and at once on a mark). A marked code that a running step holds (its `withdraw`, or a `wear` the character doesn't own yet: `stock.ts reserved`) waits until that step ends. Not built: the Items table column.
- **F.2, the live World before → after** (verdicts for all 47 codes: `D:\Temp\ammo-062\a-before.txt`, `a-after.txt`):

| code ×n (lv) | before | after |
|---|---|---|
| forest_staff ×18 (10), forest_ring ×2 (10) | not recyclable | **goes: sold** to the Nomadic Merchant (100 each) |
| wooden_staff ×2 (1), mushmush_bow ×5, mushstaff ×5 (15) | rare ingredient | **goes: recycled** by Second |
| skull_ring ×17 (20) | rare ingredient | kept: in a solve (event corrupted_ogre, First's set) |
| wisdom_amulet ×15 (15) | worn (Second, Third) | the same |
| skeleton_helmet ×10 (20) | an ingredient (Royal Skeleton Helmet) | the same |
| iron_axe, iron_pickaxe, spruce_fishing_rod ×5 (10) | rare ingredient | kept: in a solve (Fifth's woodcutting, Second's mining, First's fishing tool) |
| wolf_ears ×38 (15), ring_of_the_adept ×5 (25) | not recyclable | worn (Second, Third / Third) |
| dreadful_ring ×1, steel_gloves ×1, forest_whip ×2 (20) | rare ingr. / rare ingr. / new slot | recycled by Fourth / Second / still kept: King Slimeball needs a new slot |
| highwayman_dagger ×1 (15), wooden_club ×2 (25) | not recyclable | **goes: sold** to the Nomadic Merchant (350 each) |

- After, by clause: in a solve 15 · worn 12 · an ingredient 6 · a stage lists it 3 (death_knight_sword, flying_boots, greater_dreadful_staff) · the margin 1 · goes by recycling 6 · goes by sale 4 · no way out 0.
- **Free slots**, the tidy played in order on the live bank (`D:\Temp\ammo-062\order.mts`): 1 → 6. The next Nomadic Merchant visit sells the 4 pieces for 3,050 gold: 10 free. The sell list's shells (Fish Merchant) and golden eggs (Nomadic) make 12.
- **F.1.** `check-tidy` (9 cases) fails cases 1–8 on `06bae05` (`D:\Temp\ammo-062\red.txt`) and passes on the change. Seven checks met a tidy step first now that the rare-ingredient pieces go. `check-carries`, `check-fed-first`, `check-merchant`, `check-shield` and `check-third` got a roomy bank. `check-gold` case 7 now looks for the ring's step. `check-alchemy` is re-recorded as `alchemy-none-062.json`: only the tidy steps changed. `bank-tidy` and the merchant scenarios pass unchanged.
- **F.3**, a zero-call scratch service on port 5199, storage seeded from the copy without the token, the mock serving a Fish Merchant from a file:
  - 149 tiles each show a verdict. "show: goes" lists 12 codes (the 10 above, golden eggs, shells).
  - Gudgeon and Wisdom Amulet were marked on the page, then the Skull Ring. Each tile turned to "goes".
  - The Fish Merchant spawned and its order was `First: sell 87 Shell · sell 33 Gudgeon` (33 gold, under `MIN_SALE`).
  - `plan Fourth: tidy:skull_ring@Fourth#1 — tidy: Skull Ring ×17 (marked) recycled`.
  - The Wisdom Amulet waited: in the mock's churn every fallback gather step wears one from the bank.
  - The marks were taken off with ✕ and the verdicts went back.
- **Gate:** `npm run typecheck` clean; `npm run check` 163 checks, 163 ok (384 s); a UI build into `D:\Temp\ammo-062\build-final`; `check-docs` green.

## Decisions for Alex
- **No way out (E.1):** none today. The only gear with neither recycling nor a buyer is ring_of_the_adept ×5, and Third wears it.
- **E.2, no gear and no recipe, or only recipes under level 20** (to mark yourself if you want them gone): golden_egg ×3 (no recipe; Nomadic 3,000; already on the sell list) · shell ×87 (recipe ≤ 10; Fish 10,440; on the list) · copper_ore ×5,881 (≤ 1; Gemstone 5,881) · gudgeon ×33 (≤ 5; Fish 33) · raw_chicken ×1,393 (≤ 1) · feather ×1,113 (≤ 10) · mushroom ×160 (≤ 15) · copper_bar ×181 (≤ 5) · spruce_plank ×25 (≤ 15) · cowhide ×10 (≤ 15). The last six have no buyer, so a mark has no way out for them. Also listed, with no recipe and no buyer: lich_tomb_key ×285, priestess_hideout_key ×2, tasks_coin ×10, satchel ×3, altar_doll ×1.
- **Wolf ears ×38:** Second and Third wear them, so they stay anyway. If nobody wore them, `KEPT` would still keep them, by your word of 11-28, against "everything outdated by level" of 12-01. Marking them sells the 38 for 11,400.
- **The iron tools** are kept by a solve that is unchanged (B.6): every character that is on gets a tool for every gathering lane, fighters included. One kept copy holds the slot.
- **E.3:** the five wear 32 codes, and the bank holds no stack of 18 of them. A full set swap needs up to 18 free slots.

## How Alex verifies
- After the restart, the boot line `plan: bank — 149 of 150 … outdated: Wooden Staff ×2, Forest Ring ×2, Forest Staff ×18, …`.
- Then the tidy steps, one at a time. Second: `tidy:wooden_staff` (Wooden Staff, Mushmush Bow, Mushstaff), then `tidy:steel_gloves`. Fourth: `tidy:dreadful_ring`, then `tidy:skull_ring` once the solves stop picking it.
- By the next digest about 6 free slots. About 10 after the next Nomadic Merchant visit, whose order then also names Forest Staff ×18, Forest Ring ×2, Highwayman Dagger and Wooden Club ×2.
- The mark is on the Bank tab: 🗑 on each tile, with a confirm, and ✕ in the "🗑 let go" row above the filter. A marked tile reads "goes: recycled by Fourth" or "goes: sold to Fish Merchant at its next visit". A running step's plan line names the piece as "×17 (marked)".

## Files
`src/plan/planner/bank.ts` (verdicts, `tidyStep`, `soldKept`, `letGoSales`, `bankFates`, `KEPT`), `types.ts`, `config.ts`, `road.ts` · `src/plan/events.ts` · `src/state/planner.ts`, `eventorders.ts`, `synced.ts` · `src/ui/TableTabs.tsx` · `scripts/check-tidy.mts`, `scripts/fixtures/world-2026-12-01-0940.json`, `alchemy-none-062.json`; `check-alchemy`, `-carries`, `-fed-first`, `-gold`, `-merchant`, `-shield`, `-third` · `docs/arch/planner/bank.md`, `core.md`, `stage.md`, `docs/arch/sync.md`, `ui.md`, `checks.md` · `docs/tasks.md`. Scratch: `D:\Temp\ammo-062\` (`table.mts`, `order.mts`, `seed.mjs`, `mock2.mjs`, the service's logs), `D:\Temp\ammo-028-pptr\bank062.mjs`.
