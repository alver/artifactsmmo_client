# 142 — The three artifact slots: no wisdom pinned where it earns nothing; the star, the totem and the pearl together

**Every hero wears a Novice Guide and a Lost World Map in two of its three artifact slots in every job, for their wisdom
(`PINNED_ARTIFACTS`; 123's report: "one slot a hero"). The fleet is at its caps, so the wisdom earns nothing, and one
slot is left for five New Year's Stars, five Perfect Pearls (all banked, never worn), five Altar Dolls, a Life Crystal
and, from 12-31, five Altar Totems. The board's leaders fight in totem + star + a third and gather in doll + star +
pearl. This task frees the two slots where a job earns no XP the stage asks — 124's D, left out then as a change of its
own. A cap: three hours — A to D whole, then E. An engine change: a restart (Alex's), one for 141 and 142, on 12-31
before 20:30 UTC; never 20:30–22:30 UTC, nor in the two hours before a Sun window.**

Read first: `docs/arch/gear.md` ("Artifacts, the bag, the rune", "What a planner's kill step wears beside its set"),
`docs/arch/fight.md` (the solve's pool and its fixed pieces), `docs/arch/planner/needs.md`,
`tasks/124-the-shattered-star.report.md` (D: the seven places the pin is read, the churn guard; F.1's D column),
`tasks/123-runes-artifacts-hands-tasks-magic.report.md` (A), `tasks/141-a-spawns-hands.report.md` (the row's bill),
`tasks/133-the-empress-farm.report.md` (the trio with the totems), `logs/board/derived/summary.json` (`sets`, and each
account's `chars.<name>.<day>.set`), `logs/world/2026-12-30.json`.

## Why
- **What we hold** (the World of 12-30 00:00): 5 `new_year_star` (2 worn, 3 banked), 5 `perfect_pearl` (all banked),
  5 `altar_doll` (3 worn, 2 banked), 1 `life_crystal`. 5 `altar_totem` come with a_favored_champion (482 of 500 favors
  at 00:00, ~13 a day: 12-31).
- **What we wear.** The board's read of our own five, the last four days' sets (20): `altar_doll` + the two wisdom
  artifacts 12, `life_crystal` + the two 4, `new_year_star` + the two 4. `novice_guide`: hp 25, wisdom 25, prospecting
  25; `lost_world_map`: wisdom 100. Combat is 50 for four of the five (Third 46, `lone` 0) and every skill of the
  stage's `crafts` and `gathering` is at its level: no job earns XP the stage asks.
- **What the board wears** (the same four days): Turbofish `altar_totem` + `new_year_star` + `perfect_pearl` (9 of 20);
  br_lemes `altar_totem` + `life_crystal` + `new_year_star` (8); Wudagem the totem, the star, the Corrupted Skull and
  the Sandwhisper Codex three at a time (20); Trobyss totem + star + codex (7); uaprsf and Fox___ `altar_doll` +
  `new_year_star` + `perfect_pearl` (8 each: the gather's three). Of the first five only Fox___ shows both wisdom
  artifacts on a hero (4 of 20).
- **What it costs.**
  - A fight: the totem is dmg +20, critical strike +5, the four resistances +5, prospecting +50. With one free slot it
    takes the star's place or is not worn. 124's F.1 (held → the star → three slots): the hellhound 43 → 39 → 35 s a
    win, the efreet for Fifth 84% → 97% → 100% at 39 s, the sandwarden's Enhanced Health 14 → 11 → 9 a win.
  - A drop: prospecting is +1% of a drop's chance for 10. A fight has 125 today (the star, the guide) against 250
    (the star, the totem, the pearl); a gather 25 (the guide, beside the doll) against 200 (the star, the pearl,
    beside the doll). The rows that are drops: magic_harvester (253 sap left, 34 in the 257 gathers of 12-30's spawn),
    draconic_harvest (86 red scales, 1 in 10), corruption_eradicator (188 gems), secrets_in_the_sand (24 pages),
    carnivore (84 meats).

## Where this starts
The top of `origin/rework` (141's landing, `4e5ad78`, plus the chat's notes) — name it.

## The change
- **A. A wisdom artifact is pinned only where its XP is asked.** `novice_guide` and `lost_world_map` stay pinned in a
  job whose XP the stage still asks of that hero: a fight of a fighter under the stage's `fighters`, a fight of a
  worker with `lone` hours, a gather or a craft of a skill under its `crafts`, `gathering` or `hands` level or on
  `train`. In every other job they are artifacts as any: the three slots are the job's, and the differ manages all
  three (a worn guide or map leaves at that job's reset, to the bank).
- **B. The three slots, by job** (`artifactsFor`'s order without the pinned and the wisdom tiers):
  - a fight: the solve's combat artifacts on all three slots of its pool (the star, the totem, the Life Crystal, any
    listed one), then prospecting (the pearl) in a slot no combat artifact betters the verdict from;
  - a gather: the cooldown's cut (the doll) and prospecting (the star, the pearl), as today's order has them;
  - a craft: the cut; a combat artifact goes back to the bank, as today.
- **C. Who gets which while one is short** (`wears.ts lacking`, `star.ts starOut`): as the star today — the fighters,
  then the party's thirds, then Third. The banked guides and maps are kept (never on `drop`, sold or recycled).
- **D. No churn.** Artifacts change at a job's reset, in the bank visit that reset makes anyway: no trip of their own,
  and no reset for a set that differs only in a slot the job does not feel. Say the equip actions a fight ⇄ gather
  change gains, in seconds. 120's rule holds: an artifact the bank lacks at the reset is a missing piece as any, and
  never leaves a hero standing.
- **E. Say, change nothing** (the full solve on the 12-30 World, the five totems banked; today's one slot → three):
  1. the Red Dragon's row as 141's bill has it (First, Fifth: p, seconds, Greater Health and Fire Res a win);
  2. the Empress's trio as 133 has it (p, Health Splash a win), and the Sun's party (damage a won fight);
  3. the island's three for a_peaceful_island (the sand snake, the desert scorpion, the sandwarden) for First, Fifth,
     Second and Fourth: p, seconds and potions a win — the chat lists the row from it;
  4. the same fights with a Champagne (+25% damage of the four elements for a fight; 1 Star Dust at the Nomadic
     Merchant until 01-17; 898 dust banked), and what the engine lacks to buy one and to drink it. Alex decides on
     the dust: nothing is built for it here.

## Rules
- **No request to the game.** The logs, journals and `logs/world/` are read from the live folder, never written.
  `stage.json` is read, not edited. No whole-road run. `decide()` stays pure on the World.
- A hunt for a cause has a cap of 30 minutes: past it, say what was read and repair by the rule.

## Proof
1. Checks, red on the start (a fixture from `logs/world/2026-12-30.json` with five `altar_totem` banked):
   - First's and Fifth's fight sets hold the star, the totem and a third, and neither wisdom artifact;
   - Second's gather set at the Magic Tree holds the doll, the star and the pearl;
   - a fighter at 49 under `fighters` 50, and a gather of a skill on `train`, keep the pinned two as today;
   - with four totems banked, the fifth hero's set falls back and its step is made.
2. A scenario on the fake: a capped hero goes fight → gather → fight. The artifacts change only at the resets, the
   differ converges in one pass, and no bank trip is added.
3. `s9-decisions --compare` against the start: say every row that moves and why (a verdict on a stronger set is
   expected to move; a step that changes its target is named).
4. The gate; the reference follows: `docs/arch/gear.md`, `docs/arch/fight.md`, `docs/arch/planner/needs.md`;
   `check-docs` green.

## The report
`tasks/142-the-three-artifact-slots.report.md`, its row in `docs/tasks.md`: A to D — the rule, the sets before and
after for the five, the seconds a change of job gains; E's table; what was left; whether a restart is needed.
