# 112 — A party at an event's boss, a spawn's belt, the gate priced: report

## Summary
**Start**: `f0d441b` (111, the top of `origin/rework`); the planning chat's files committed first as `Rework notes` (`8a9f516`). **The copy** (`D:\Temp\ammo-112`, deleted): `.ammo/storage.db` + `-wal` of 12-14 21:10 UTC (`scripts/fixtures/world-2026-12-14-2110.json`). No request to the game; nothing bought. **Restart needed: yes — not inside a raid's window (12-15 20:30–22:15 UTC).**
- **A** (`events.ts bossParty`, `eventorders.ts`, `queue.ts runParty`; `check-party-event` 8/8, scenario `party-at-event`): the_worm_turns listed and `out_of_the_ground` up, the event's line is "the party: First, Fourth, Fifth — 100% (the floor 75%), a win 181 s; potions a win: First 1.0 Water Res and 6.0 Greater Health, Fourth 14.7 Health Splash, Fifth 18.6 Health Splash; members: First (leads: ≈1 win in 3 min, … the fare 2,000), Fourth (the third, no fare, with 18 Health Splash Potion and 1 Greater Health Potion), Fifth (a fighter, … the fare 2,000)". **Why this trio**: the two fighters, and the thirds of `party.third` tried with no fare first — Fourth is on the island (the Duskworm's layer). Too late: "too far: 0 min would be left, a win takes 4"; covered or unlisted: "nobody needs it"; a listed raid opening before the spawn ends keeps its members; a lost fight takes the party's brake and `soloKept`; the trip is left alone once on it; `partyChoice` writes no step at an event-only boss. The forward model plays it (a win on the leader's step, the members' XP at the average).
- **B** (`consumables.ts beltOf`; `check-spawn-belt` 6/6, `check-cap-spawn`): closing_the_gate listed, the efreet's need is its members' `alone` potions for the next hour — "a spawn's belt: Minor Health Potion ×567 for the Efreet Sultan's next hour (First 38, Fifth 46 kills) — 0 held; … (8102 in all), brewed by Third" (Enhanced 390 of 5,570, Health Boost 216 of 1,533); held, it grows by an hour; at the count, no need. Third brews; the leaves are the fleet's (First's and Fifth's `src:egg`, kit); it waits behind a raid kit's short potion and a day of the farm's. At the spawn after an hour's belt: First ≈13 kills in 17 min, Fifth ≈11, Second ≈13 after them — **37 kills a spawn** (111's road: 91 in 21 days). Unlisted: nothing laid up for the efreet.
- **C** (`docs/strategy/112/gate.md`, the forward model, 21 days from the copy; no market, raid or offerings):

| run | 12-17 | 12-20 | 12-24 | 12-31 | 01-03 | efreets | grimlets (500 on) | Duskworm | belt brewed: Minor / Enhanced / Boost | farm's wins | Third on the belt |
|---|---|---|---|---|---|---|---|---|---|---|---|
| base | 95 | 102 | 112 | 118 | 122 | 0 | 43 (—) | 0 | 0 / 0 / 26 | 1,333 | 0.1 h |
| worm | 98 | 105 | 113 | 121 | 125 | 0 | 43 (—) | 1 (12-17 22:33) | 0 / 0 / 26 | 1,761 | 0.1 h |
| gate | 95 | 100 | 109 | 115 | 122 | 274 (259 count) | 655 (01-01) | 0.3 | 10,198 / 348 / 4,514 | 1,092 | 228 h gather + 20.5 h brew |

  Cooked HP a day 1.16M / 1.11M / 1.19M; Second's combat days 7.2 / 7.0 / 7.2, Fourth's 3.4 / 2.0 / 4.2; the ring's jewelrycrafting at 50 on 12-23 in all three runs, weaponcrafting 12-23 / 12-23 / 12-24; the raid's kit is not in the model, which plays no raid.
  **The line: the gate costs 3 points by 01-03 (122 against the worm road's 125: the_worm_turns is never won — the farm drinks the Duskworm's Health Splash and Third brews the belt) and 2–7 days mid-road (98 on 12-20, not 12-17; 110 on 12-29, not 12-23; gourmet_chef 01-01, not 12-15), and neither gate achievement falls in 21 days (259 of 500 efreets; the grimlets' 500 on 01-01).**
- **D** (`actions.ts`): each participant of a party's fight is metered from the leader's echo as its own fight, and its `wait` is only the slack. In `party-step` each member's `fight` equals the leader's (before: "Ben 0 s"). In `party-at-event`: First fight 160 s, wait 103.7; Fourth 160 / 115.4; Fifth 160 / 3.6.
- **C found two model defects, both fixed**: (1) the cook-ahead cooked the salmon that the listed Fish Soup's bill fished, 1,754 one-unit loops from 12-16 to 12-24 — `stockCook` now leaves a listed food's raw (`check-use-food` 3b); (2) a capped fighter's task at 224.59 of 225 (the model's expected kills) fell back to mining for 182 h — `coinCand` now counts whole kills left, the identity in play (`check-cap` 4b).
- **Live lines** (zero-call scratch services on the copy, both at 01:35 UTC 12-15, `f0d441b` against this code): Second (`mat:corrupted_fruit [today] ×51`) and Fourth (`ach:master_miner:0 [isle] ×220`) the same; no A (no spawn up), no D (no party fight yet); 0 blocks dropped, 0 uncaught, no "no step".
  - **B**, First: `src:mushroom [objective] ×615` → `src:milk_bucket [kit] ×16` "for a spawn's belt: Health Boost Potion ×19 for the Grimlet's next hour (First 38, Fifth 37 kills) — 130 held; for 49 Corrupted Gem for eat_the_forbidden_fruit".
  - **B**, Third: `mat:mushroom_soup [cook] ×1` → `mat:health_boost_potion [fed] ×40` ("worker, a spawn's belt").
  - **B**, Fifth: `src:mushroom [objective] ×644` → `src:milk_bucket [kit] ×288` for gourmet_chef, the kit's leaves in B's order.
- **The gate**: `npm run typecheck` clean; `npm run check` 239/239 (757 s); the reference follows (`party.md`, `events.md`, `needs.md`, `food.md`, `farm.md`, `order.md`, `tasks.md`, `journal.md`, `digest.md`, `checks-cap.md`, `scenarios.md`); `check-docs` green.

## The stage's lines the chat is to write
`{"achievements": ["the_worm_turns", "around_the_world"]}` — around_the_world also lacks the empress's kill and falls in no road. **The gate's lines, apart**, only on Alex's word: `{"achievements": ["closing_the_gate", "welcome_to_hell"], "alone": {"efreet_sultan": ["enhanced_health_potion", "health_boost_potion", "minor_health_potion"]}}` (111 F's; the grimlet's and the sea marauder's `alone` already stand).

## Decisions for Alex
1. **The gate** (C's price): listed now, it costs the_worm_turns (3) and 2–7 days of points, Third's 250 h, and 669 of the farm's wins, and still leaves both gate achievements open on 01-03. Unmeasured option: list it after the_worm_turns falls (12-17 in the worm road).
2. **The Duskworm's potions** belong to the pool alone (Health Splash ≈31 a win, 5–6 held), so the farm or the belt can starve them. Making them a need while the_worm_turns is listed, as the raid's kit is, would be its own task.

## How Alex verifies
- **The next `out_of_the_ground`** (≈ every 56 h; the last on 12-14 13:27 UTC), with the_worm_turns listed: the event's line names First, Fourth and Fifth; Fourth goes from the island with no fare, First and Fifth sail; one win, then the_worm_turns is done and nobody goes again.
- **The page's waiting**: a party member's fights now count under `fight`, not `wait` (the farm's Second and Fourth no longer stand 8 h).
- **Now**: Third brews Health Boost for "a spawn's belt" for the grimlet (eat_the_forbidden_fruit).

## Files
`src/api/actions.ts`, `src/plan/planner/{consumables,decide,events,forward,party}.ts`, `src/state/{eventorders,queue}.ts`; `scripts/check-{party-event,spawn-belt}.mts` (new), `scripts/check-{alone,cap,use-food}.mts`, `scripts/scenarios/party-at-event.mts` (new), `scripts/scenarios/{party-step,island-alone}.mts`, `scripts/fixtures/world-2026-12-14-2110.json`; `docs/strategy/112/` (`world.mts`, `road.mts`, `gate.mts` → `gate.md`), `docs/arch/…` as above, `docs/journal.md`, `docs/digest.md`, `docs/tasks.md`, this report.
