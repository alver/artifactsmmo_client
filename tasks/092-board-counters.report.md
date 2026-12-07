# 092 — The board watch keeps a member's counters, the card, the raids' ladders; the counters as tables: report

## Summary
- **The watch keeps now**, beside the ladder, the characters and the achievements: the counters (`GET /characters/{name}/stats`) of every character of every picked account the ladder marks `member`, between the characters and the achievements; each picked account's card (`GET /accounts/{a}`) and `GET /raids` in the first read of a UTC day (an account with no card yet that day gets one in the next read); each raid's leaderboard, up to 3 pages, every read. A non-200 there is noted and skipped; derive's rule is unchanged. Cap 400, no request after 15 min, the scheduled task's limit 25 min. `reads.jsonl` gains `members`, `stats`, `cards`, `raids`.
- **The first scheduled read, 12-07 12:00Z:** `requests 295, files 295, picked 57, accounts 57, members 23, stats 115, cards 57, raids 3, non200 []`, 6 min 25 s, raw 3.09 MB, gz 701 KB. Derive kept it (`2026-12-07-1200Z.json`), `verify.mjs`: 157 reads, 39,950 character-reads, 0 mismatches; the page was built (13:06 local), and the roads and the counters were written. A later read of the day is 237 requests and about 5¼ min (`--dry`: ladder 6, characters 57, stats 115, achievements 57, cards 0, raids 0, raid leaderboards 2).
- **Disk:** the day's first read is 1.46 MB on 4 KB clusters (it was 0.74 MB; counters 471 KB, cards 233 KB); a later read is about 1.22 MB. 953 reads to 2027-02-24: about 1.18 GB (0.70 GB at the old size). `counters/reads/` holds 248 KB for the first read and only the changed codes after it.
- **Run** `npm run board:counters` (`run.vbs` runs it after derive, beside the roads): `logs/board/counters/` = `totals.csv` (13,901 rows), `days.csv`, `crafts.csv` (1,336), `rates.csv` (115), `intervals.csv`, `counters.json`, `counters.md` (14 KB). 0.4–0.5 s now; the scheduled run's output and two runs by hand have the same sha256 for all seven files. Synthetic season (1,000 reads, 120 characters): 35.3 s cold, 13.6 s warm, same bytes; `days.csv` 40 MB, `intervals.csv` 32 MB, `counters.json` 93 MB, `reads/` 38 MB (an upper bound: its codes change more than real play).
- **D, a season's change:** no read is lost: `accounts.json` carries over, a 404 account leaves after one read, and derive, the roads and the counters each fail alone (`run.vbs`). A fallen counter counts from 0, flagged `reset`, never negative. The list for the season's last week is in Notes.
- **No restart of the service:** nothing of `src/` changed. Registered again: before limit PT15M, start 2026-11-24 11:00 local; after PT25M, start 2026-12-07 13:00 local (12:00 UTC), every 2 h. `schtasks` after the read: Stop Task 00:25:00, last run 13:00 result 0, next run 15:00 local.

## Found first (83 public requests of 90, no token, 1.3 s apart, 10:50–10:53 UTC; bodies in `D:\Temp\claude\s\815023607860\scratchpad\probe`)
- `/characters/{name}/stats`, one character of each of the 57 picked accounts: 23 × 200 `{data:{monsters_killed, resources_gathered, items_crafted, action_counts (code → count), deaths}}`, 34 × 404 `{"error":{"code":404,"message":"Character stats not found."}}` (61 B; `alverus` one of them). The ladder's `member` predicted 57 of 57; the card's `member` agrees with it on all 57 cards of the 12:00 read; `status` does not predict (`Alrick00` is `founder`, not a member; `Everywon` is `standard`, a member). The docs: collected for every character, visible only while the account is subscribed.
- Bucket: the docs' "Rate Limits" page lists it among the data endpoints (200 a minute, 2,000 an hour per IP); the headers `x-ratelimit-limit-minute: 200`, `-hour: 2000` with the remaining counts falling together across every path. Size, 115 bodies at 12:00: raw 970 / 1,976 (median) / 6,528 B, 253 KB in all; gzipped 122 KB.
- `/accounts/{a}`: `{username, member, status (standard, founder, vip_founder, gold_founder), badges[], skins[], achievements_points, banned, ban_reason}`, 142–440 B; points move daily, the rest rarely. `/raids`: 2 raids (god_of_the_sun Mon/Wed/Fri 21:00 UTC, enchanted_fairy the other days), schedule, rewards, status, `next_start_at`, `participant_count`, `latest_instance`; 1 page, 2.5 KB. `/raids/{code}/leaderboard`: the latest instance's damage by account (god_of_the_sun 2 rows: Wudagem 957,939 + uaprsf 543,226 = 2,000,000 − 498,835 left; enchanted_fairy 12 rows, 1,200,000, `alverus` 7th with 90,136), 151 and 661 B, 1 page; the same at 10:51, 10:53 and 12:00 (both finished).
- The other public GETs no one keeps: `/characters/active` (every online character's account, skin, map and x/y; 394 online, 4 pages, 10 KB raw / 1.8 KB gz a page; changes every action) · `/leaderboard/characters?sort=` combat or one of 8 skills (1,000 characters, 10 pages of 51 KB / 6.5 KB; levels and XP of 9 tracks, gold, `member`; every read) · `/leaderboard/accounts?sort=gold` · `/` (online count, season 9 "Altar of Sacrifice", `start_date` 2026-10-24; 4.5 KB) · `/seasonal_offerings` (3.3 KB, daily). The rest is the catalog or the market's (already read). Live `openapi.json` 9.0.0 has the GET paths of `docs/api/openapi.json`.
- The chat's numbers, from the 12:00 bodies: all equal (gathering 50,487, crafting 1,375, recycling 453, offering 207, raid_fight 108, buy_ge 22, receive_item 20, deaths 110, every item made it lists, mithril 34,517 rocks / 3,524 bars, `frtFish` 37,004 `swordfish_spot`, none on `frtCraft`) except what the character did since: fight 75,679 (74,990), use 20,111 (20,034), rest 5,561 (5,560).

## C. What the counters say (the 12:00 read; season day 1 = 2026-10-31, 37.5 days; all of it in `counters.md`)
**Who answers:** 23 members among 57 picked, 45 among 531 on the ladder; 115 characters with counters. The rule: 200 when the ladder (or the card) says `member`, else 404.

**The crafts**, characters at 45+: weaponcrafting 6, gearcrafting 7, jewelrycrafting 2, cooking 45, alchemy 47. A decade's top recipes (characters whose top it is, median made):
- weaponcrafting: 30–39 elderwood_staff 3 (122), gold_sword 2 (88.5), perfect_bow 1 (218); 40–49 mithril_pickaxe 2 (159), mithril_axe 2 (95), mithril_gloves 2 (45.5); 50 adamantite_pickaxe, adamantite_sword 1 each (3).
- gearcrafting: 20–29 snakeskin_legs_armor 4 (72); 30–39 royal_skeleton_armor 4 (121.5), gold_platelegs 2 (38.5), gold_helm 1 (85); 40–49 mithril_platelegs 6 (134), mithril_shield 1 (112); 50 adamantite_boots 1 (4), adamantite_shield 1 (3).
- jewelrycrafting: 20–29 steel_ring 2 (111); 30–39 gold_ring 2 (132.5); 40–49 mithril_ring 2 (156); 50 adamantite_ring 1 (2).
- cooking: 1–9 cooked_chicken 25 (6,957); 10–19 cooked_shrimp 38 (2,894); 20–29 cooked_trout 42 (4,470); 30–39 cooked_bass 43 (7,699); 40–49 cooked_salmon 42 (3,712), fish_soup 2, maple_syrup 1; 50 cooked_swordfish 13 (1,086).
- alchemy: 30–39 health_potion 32 (1,145), health_splash_potion 15 (940); 40–49 greater_health_potion 44 (1,840), health_boost_potion 2, enchanted_potion 1; 50 sandwhisper_potion 7 (200).

**Their bills, level 30+:**
- The mithril pieces (axe, gloves, pickaxe, platelegs, shield, ring): 7–8 mithril_bar each (mining 40, 10 ore from mithril_rocks; the gemstone merchant event sells the ore), plus 1–5 each of four drops. The drops: owlbear claw or hair (owlbear; corrupted_owlbear an event), vampire tooth or blood, cultist_alchemist's dark_essence or cursed_flask, goblin_wolfrider's hair or ponytail, imp, hellhound, cyclops, goblin, bat_heart. lizard_eye and lizard_skin come only from bandit_lizard, an event.
- The gold pieces: 8 gold_bar plus drops (imp, death_knight's red_cloth, vampire, owlbear, ogre); demon_horn and lizard parts come only from events. royal_skeleton_armor also takes a skeleton_armor (gearcrafting 20). gold_platelegs takes vermin_leather from the tailor. gold_ring takes 3 dead_wood_plank, wolf, vampire and skeleton drops. elderwood_staff and perfect_bow are planks or bars plus four drops.
- Adamantite (50): 10–12 bars plus drops of event monsters (efreet_sultan, duskworm, sea_marauder), sandwarden and dusk_beetle, a task-coin crystal or fabric, a diamond.
- Cooking and alchemy 30+: one fish each, except fish_soup (milk, salmon, trout). greater_health_potion is 2 glowstem_leaf, an egg and algae; sandwhisper is a torch_cactus_flower and a swordfish.
- Named: "Past 40" names mithril_platelegs and gold_ring. `stage.json` names gold_sword, gold_helm, gold_platelegs, royal_skeleton_armor, mithril_platelegs, mithril_shield, mithril_ring, greater_health_potion, health_boost_potion and health_splash_potion. Neither names the mithril tools, mithril_gloves, elderwood_staff, perfect_bow, the adamantite pieces or the cooking.

**The pace** (members' median · best quarter · uaprsf's frtCombat, frtCraft, frtFish, frtMiner, frtWood):
| | median | best quarter | uaprsf's five |
|---|---|---|---|
| seconds an action | 25.3 | 21.4 | 18.1 · 17.8 · 18.9 · 16.7 · 16.8 |
| fights / gathers a day | 985 / 1,284 | 1,387 / 1,738 | 1,949 · 2,018 · 1,279 · 1,594 · 1,751 / 1,557 · 1,346 · 2,315 · 2,658 · 2,205 |
| items made / crafting actions a day | 514 / 19.3 | 895 / 43.1 | 450 · 1,352 · 815 · 790 · 3,887 / 15.4 · 36.7 · 8.5 · 12.9 · 40.7 |
| rests a fight · deaths | 0.14 · 74 | 0.05 · 10.5 | 0.09 · 0.07 · 0.07 · 0.06 · 0.05 · 108 · 110 · 108 · 46 · 30 |
| offerings · tasks done a day | 4.1 · 1.8 | 4.6 · 2.95 | 5.2 · 5.5 · 5.2 · 5.2 · 5.2 · 3.7 · 6 · 2.7 · 2.1 · 3.7 |
| exchange buys · sells · given · received · raid fights a day | 0.1 · 0 · 0 · 0 · 0 | 0.55 · 0.25 · 0.6 · 0.55 · 0.2 | buys 0.3–1.5, given 0.1–4.4, received 0.5–2.6, raid 0–2.9 |

**What the counters cannot say:** one read means season totals with no dates, so no rate by week or level. No time spent, no XP or gold, no drops (kills by monster only), no place or gear, and nothing of the 34 non-member accounts (`alverus` among them). A crafting action counts once whatever its quantity (frtCraft: 1,375 actions, 50,697 made). A rate a day depends on the season's day 1 (below). From the second read on, `intervals.csv` sets each interval's gains beside its XP in each track. After a week that dates a craft or a kill, gives XP a kill or a craft, rates an hour by activity, and shows when a character changes trade.

## Decisions for Alex
- **The season's day 1:** the server says season 9 started 2026-10-24; the roads and the counters count from 2026-10-31 (`SEASON0`, docs/parked.md). From 10-24, every rate a day above is 16% lower.
- **The other public GETs** (Found first): `/characters/active` (4 requests, 7 KB gz a read: who plays where, when) and `/leaderboard/characters` (10 pages a sort, 9 sorts) would be the next to keep; this task added none.
- **`alverus`'s counters** need a subscription: with one, the ladder says `member` and the next read keeps them, no change needed.
- **`counters.json` at the season's end**: up to ~90 MB with the days' and intervals' rows; it can be cut to totals, crafts and rates if that is too much for the chat.

## How Alex verifies
- `node scripts/board/watch.mjs --dry` (no request): the pick, `members 23 of 57`, the requests by kind.
- After a read: `tail -1 logs/board/reads.jsonl` (`members`, `stats`, `cards`, `raids`, `non200`), then `node scripts/board/verify.mjs` (0 mismatches).
- `npm run board:counters`, then read `logs/board/counters/counters.md`; `schtasks /Query /TN "ArtifactsMMO board watch" /V /FO LIST` (Stop Task 00:25:00).

## Files
`scripts/board/watch.mjs`, `scripts/board/counters.mjs` (new), `scripts/board/run.vbs`, `scripts/board/register.ps1`, `scripts/board/README.md`, `package.json`, `CLAUDE.md`, `docs/tasks.md`, `tasks/092-board-counters.md`, this report. `derive.mjs`, `verify.mjs`, `roads.mjs` unchanged.

## Notes
- Hand checks against the raw gz, all equal: totals (frtCraft cooked_swordfish 20,989, cooking 50; Fox_1 mithril_bar 1,788, mining 40; Karina cooked_bass 25,493). crafts gearcrafting 40–49 (frtCraft 194 made, 31 recipes, mithril_shield 112, 0.577; Fox_1 240, mithril_platelegs 150; Karina 70, mithril_platelegs 70). rates (fights a day 2,018.1 / 1,583.1 / 116.6, rests a fight 0.073 / 0.084 / 0.879, seconds an action 17.79 / 18.73 / 31.42).
- Tested before the live read: a mock API made the day's first read (297 requests, one injected 404 noted, exit 0) and a later one (239, 0 cards). Derive, verify, the roads and the page ran on a copy with those reads. A small made-up set had a reset and a vanished code (counted from 0, flagged), and accounts "a" and "a-b" kept apart.
- **For the season's last week:**
  - (1) A listed account off the new ladder gets no counters, since `member` comes from the ladder; fallback: the newest card's `member`.
  - (2) `SEASON0` changes in both `roads.mjs` and `counters.mjs`.
  - (3) derive throws when the new season's XP curve differs from the atlas. The raw is kept; re-derive after `npm run atlas`.
  - (4) The roads' self-check may stop at a fallen level; they need a season cut.
  - (5) A deleted character's counters stay with their `last_read`. A renamed one starts as a new character; one remade under its name gets `reset`. (6) `first_read` and the page keep the old season's reads; the page shows a negative XP a day at the boundary.
- The 14:00 read had not run when this was written.
