# 122 — The weapons' road opens: a belt at a standing monster, a piece's own leaves, a listed objective's leaf bought: report

## Summary
- **Start** `07f4b87` (live `ngv5` runs `844a841`); the chat's files first as `Rework notes` (`638b8a8`). The copy: 12-21 14:35 UTC, the book of 15:05 (`D:\Temp\ammo-122`, deleted). No request to the game. **Restart needed: yes — not inside 20:30–22:15 UTC of a Fairy's night (Tue, Thu, Sat, Sun).**
- **A** (`consumables.ts standPlan`, `eventStocks`, `keptOf`; `decide.ts`; `reach.ts strands`): at a monster always up that `alone` names, 093's stock becomes a kill's belt — the set solved as its step will solve it, the potions of the hunter's step (a stack), the bank above the raid's window; Third brews it ("worker, a kill's belt: …"), the kill waits for it ("the Dusk Beetle's kill waits for its belt: …"), no worker takes it. 094's defect is this path's: the step's hours were the kill's price ("2 kills now (2.7 h)" at the beetle on `07f4b87`) — repaired here ("8 kills now (0.2 h) with 96 Greater Health Potion and 10 Health Boost Potion"), elsewhere as before. Found and repaired on the way: the step solved on the raid's Greater Health it may not take; `strands` budgeting a loss over a bag (1,864 beetles, 114,000 gold) — now over the belt's step.
- **B**: no new rule — 093's asks (the gear's pieces, heartbound's craft; one hunter, a capped fighter first) hunt once A admits the kill. On `07f4b87` the same lines hunt one sandwarden a step at 2.2 h (20 in 3 days, no heartbound).
- **C** (`supply.ts billOf`, `market.ts`, `decide.ts`): 121 G missed half — the splash half was no parent (the Lava Fish spot is another layer). A `bids` code out of reach is now the market's; rule 1 lifted for a listed objective's `bids` code, `max` the check, `count` less held and in flight: "Lava Fish ×50 at 500 (the stage's bids line, at most 500 each): 25,000 gold is 19 h with the trip — no source of ours; for potion_brewer" (the 15:05 book: 157 at 500); at 600, a bid (×50 at 9). potion_brewer done within ~2 h in the roads.
- **D**: as written the lines lay up the efreet's 079 stock (Health Potion ×200) and send First and Fifth to each portal for ≈6 kills — so the chat writes `"efreet_sultan": []` (new: an empty list = no potion alone; `stage.ts aloneNone`): no stock, nobody goes (a daily `defect` line "… (the stage's word: no potion alone)"); with the sword and the three banked First goes, no potion, ≈72 kills a spawn (one sword: one 50). The gate asks the Adamantite Sword, Darkforged Shield, White Knight Pants (Fifth); the grimlet's belt and kills run meanwhile (First ≈36, Fifth ≈29 a spawn).
- **The road** (forward model, events off, fish seeded; `docs/strategy/122/road.mts`, `roads.mjs`) — **cut short: the lines road reached 12-24 (3 days), not 14** (the copy's stage decides ~6 s a step): Fire Shield 12-21 15:18, White Knight Pants 16:23, Greater Emerald Amulet 22:53, Darkforged Shield 12-22 05:09, Heart Amulet 12-22 11:32 → **heartbound 12-22** (130 by 12-22; base 127, base 129 on 12-23, 143 by 01-04 with no piece made). The sword waits for its shells (8 banked by 12-23 of the sword's and both boots' asks). Belt's chain in 2.5 days: Third 11.5 h gathers + 2.5 h brews, Second 2.6 h, Fourth 1.1 h; First's kills 64 beetles 10 h, 39 sandwardens 14 h, fares ≈22,700. The gate's kills: none modelled (events off).
- **Gate**: `npm run typecheck` clean; `npm run check` 263/263 (`check-onepage` once alone: 300 s under the roads' load); `s9-decisions --compare` 215/215; `check-docs` green. Red on `07f4b87`: `check-kill-belt` 2/5, `check-listed-bid` 1/3.

## The stage's lines the chat is to write
```json
{"pieces": ["adamantite_sword", "darkforged_shield", "white_knight_pants", "greater_emerald_amulet", "heart_amulet", "adamantite_boots", "fire_shield", "hell_reaper"],
 "achievements": ["heartbound", "closing_the_gate", "welcome_to_hell"],
 "alone": {"dusk_beetle": ["enhanced_health_potion", "greater_health_potion", "health_boost_potion", "minor_health_potion"],
           "sandwarden": ["greater_health_potion", "enhanced_health_potion", "health_boost_potion"], "efreet_sultan": []}}
```
(beside stage 5's lists; `alone.sea_marauder` and `alone.grimlet` stay. Enhanced Health is left out of the belts: its Magic Sap is potion_brewer's.)

## Decisions for Alex
None. Information: the gear asks two Heart Amulets and two pairs of boots (First, Fifth for Rosenblood): ~150 sandwardens, ~2,000 potions, ≈2,000 gold of fares a 6-kill trip.

## How Alex verifies
- After the restart: a `market` record, Lava Fish ×50 at 500; Third brews the splash half; potion_brewer done.
- With the lines: First "the kit's kill: supply: Dusk Beetle Shell … N kills now (… h) with … from the bank", or its why "the Dusk Beetle's kill waits for its belt: …"; Third "worker, a kill's belt: …".

## Files
`src/plan/planner/{consumables,decide,market,reach,stage,supply,types}.ts`; `scripts/check-{kill-belt,listed-bid}.mts`, `scripts/fixtures/copy-2026-12-21-1435.json`; `docs/arch/planner/{food,events,needs,order,money,bids,stage}.md`, `docs/arch/checks-cap.md`; `docs/strategy/122/` (scratch tools); `docs/tasks.md`; this report.
