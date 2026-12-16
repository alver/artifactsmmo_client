# 116 — The open achievements again: what hangs, what gold buys: report

## Summary
- **Start** `915b020` (115, the top of `origin/rework`; the tree clean). The chat wrote `stage.json` (`lone` {Third: 4}, 14:35) and `docs/state.md` while this ran: committed first as `Rework notes`. **The copy** (`D:\Temp\ammo-116`, deleted): 14:25 UTC 12-16, 403,736 gold. No request to the game; nothing under `src/`; heavy runs 14:39–15:50 UTC. **Restart needed: no.**
- **37 open, 114 points; 54 done, 96 — 210, the catalog's** (five rows checked against it, `points.md`). Stage 5 lists 12 (32 points).
- **By F's lines** (the road `f`, 21 days): 12-23 **116** (base 119: the model's noise, the miner's three a day later), 12-30 **131** (125), 01-05 **135** (129); to the season's end F's +6 hold (the base road takes neither line's codes). The model puts weaponcrafting and jewelrycrafting at 50 on 12-21/22; live, weaponcrafting has stood at 46 since 12-13 and jewelrycrafting is 43 (~28 days, `docs/state.md`), so the model's miner's three (12-21 → 12-24) lean on `need` ending: live they wait for the engine (B).

## A — the rows that changed since 106 (`points.md`)
| code | 106 (12-13) | now |
|---|---|---|
| master_miner (2) ✓ | 3,174 of 6,000 | 4,557; 1,443 ore = **10.8 h** of Fourth (26.8 s an ore, the journal); the planner prices 54 h |
| making_a_nether_portal (2) | 381 pieces, 133,350 | **410 pieces, 143,500** (a crafting counter: the 12 banked bars count nothing); listed, a `config.ts FILLER`: no hunter, no purchase |
| potion_brewer (2) | "the Lava Fish is another layer" | the Lava Fish lies **north of the Sun's gate**: a `sonnengott_key` an entry; the Enhanced half is 0.9 h of chickens and the bank |
| art_of_teleportation (2) | 40,000 at the Herbal Merchant | **19,400** on the exchange (Recall 35, Forest Bank 159); 25 of 100 Enchanted; still the `use` path |
| the lumberjack's two (4) · master_alchemist (2) | 52,708 · 52,000–61,000 of fares | the island's bank: Second's 34 h, Third's ~36 h, a sailing each |
| done since | — | blood_of_the_cursed, secure_the_island, life_lover, gourmet_chef, eat_the_forbidden_fruit (16) |

## B — what stands still (`still.md`)
- **master_miner**: 9.0 h of Fourth in 7 days (12-14/15). Above it `need` 92.7 h (Mithril Ore and Bars: gearcrafting 49 → 50, then jewelrycrafting 43 → 44) and the farm 23.7 h (Fourth the listed third). The service's cascade: `need` ×3, then `today` master_miner → Alexandrite Stone → shining_secrets → adamantite_mastery. **adamantite_mastery** (450 bars banked) and **shining_secrets** (the first gem banked): 0 h; `short`'s wholeNow asks the whole and stands below `need`. No stage line alone frees Fourth (jewelrycrafting at 43 hands it to weaponcrafting's bars; both held take Fifth off the Dark Essence).
- **The Magic Apparition** of 12-14: "members: none … Second — in a party's step" (the farm held the one woodcutter); Second went on 12-16. The rest move: the fisherman's two (Third on them since 10:44), strange_miner, its_malefic, the queen, the worm tonight.

## C — what gold buys (`gold.md`, `lines.md`)
- **The portal is the one real purchase**: 410 Pieces of Obsidian at the Gemstone Merchant (350), **143,500 for 2 points**. Listed: Fourth smelts the 39 bars the bank feeds, last in `today`; no hunter, no merchant's order. With FILLER lifted and a purse of 200,000 the bill buys them (40.7 h to buy against 138 h to hunt); at 20,000 a purchase it is hunted (074's imps). Inside the day's 30,000: ~6 visits, 6–7 days, the whole day's gold on each. Outside it: one visit.
- art_of_teleportation's two bought potions: 19,400 for half of 2 points, once the `use` path exists. The rest buys only what the hands bring anyway (catch_and_cook's 61 swordfish 9,150; adamantite_mastery's ore 49,300; palm_paradise's wood 365,500) or nothing that counts (an Alexandrite bought is no craft).

## D — the level-50 ones (`fifty.md`)
- **potion_brewer**: one key for one entry (50 fish in ~20 min); the key ~1 fighter-hour + 34–69 h of potions (114). **art_of_teleportation**: the potion path; a Sandwhisper Potion saves the 1,000 of a sailing in (12 since 12-13). **The lumberjack's two** from combat 50 (12-17): +4 by 12-19, Second's 50 kept (listed now: 12-18, Second's 50 on 12-19). **master_alchemist**: +2 by 12-20, the fisherman's unmoved. **carnivore** ~272 h of potions; **heartbound** 30 Duskworm wins; **magic_power** 32 fennecs behind the key: not now.

## The stage's lines the chat is to write (F; `road.md`)
1. On 12-17, when Second stands at combat 50 — +4 by 12-19; weaponcrafting 50 +11 to +19 h: `{"achievements": ["master_lumberjack", "palm_paradise"]}`
2. Once master_fisherman and catch_and_cook are done (~12-18 21:00) — +2 by 12-20; Third's kitchen −5 to −9 h: `{"achievements": ["master_alchemist"]}`

## Decisions for Alex
1. **The portal's obsidian**: 143,500 gold for +2, one Gemstone Merchant visit, outside the day's gold. It needs engine item 3 below.
2. **The teleport potions**: 19,400 gold (100 Recall, 100 Forest Bank on the exchange) for half of +2, with engine item 2. They are no fight potions; your rule of 11-23 ("nothing bought for potions") is yours to lift for them. No other purchase moves a point.

## What the engine lacks, in order
1. **R1 + R2** (+6, small): a listed objective a worker ends within 12 h at its measured rate goes ahead of `need` (wholeNow too); `achHours` prices an island gather from the island's bank.
2. **The potion `use` path** (+2, medium; 106 D's five files): plus the Sandwhisper Potion as the island's way.
3. **A listed code is no filler + an event merchant's purchase named by the stage, outside the day's gold** (+2 for 143,500, small–medium: 113's path).
4. **The key as the way in** (114 E, medium): potion_brewer +2 (one key), magic_power's fennecs.
5. **R3** (small): the farm pulls no listed event's only member while its spawn is up (magic_lumberjack, magic_harvester: 5).

## Files
`docs/strategy/116/`: `world.mts` → `world.json`; `points.mts` → `points.md`, `points.json` (A); `still.mts` → `still.md` (B); `probe.mts` (B, C); `svc.sh`, `mock.mjs`, `mksnap.mjs`, `rmtoken.mjs`, `clearcur.mjs`, `lines.mjs` → `lines.md` (C); `gold.md` (C); `fifty.md` (D); `road.mts` (the roads, scratch), `roads.mts` → `road.md` (E, F). `docs/tasks.md`; this report.
