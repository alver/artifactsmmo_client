# Season 9's last read (S10-04)

Made by `node scripts/season/final-derive.mjs` from the read `logs/season9-final/2026-12-17T1639Z/` (gitignored), taken by `node scripts/season/final-read.mjs`: 2026-12-17 16:44 → 2026-12-18 02:31 UTC, 1674 requests in 1 run(s), 9.79 h; 27.4 MB raw, 5.9 MB gzipped. Public GETs only.

The server at the read: 2026-12-17T16:39:52.432Z — version 9.0.0, season 9 "Altar of Sacrifice" (start_date 2026-10-24T00:00:00.000Z), 438 characters online, levels to 50.

## The counts

- The accounts' ladder (`sort=achievements_points`): 595 accounts, 44 members, 144 with a point.
- Achievements: 54145 rows, 3449 completed and 50696 open, for 595 accounts.
- Characters: 1184 characters of 411 accounts; 184 accounts answered with none.
- Counters: 17366 rows for 157 characters of the 44 members.
- The characters' ladder: combat 1000, woodcutting 1000, mining 1000, fishing 1000, weaponcrafting 1000, gearcrafting 1000, jewelrycrafting 1000, cooking 1000, alchemy 1000.
- The catalog: items 531, monsters 58, resources 26, maps 1428, npcs 13, npc_items 105, tasks 85, task_rewards 12, effects 67, badges 35, achievements 91, events 20 (fetched 2026-12-18T02:31:36Z).
- The raw read's files by kind: achievements 595, characters 595, cards 200, stats 157, characters' ladder 90, ladder 6, offerings 1, raids 3, season rewards 1, status 1, catalog 13. Not here: the cards (`acc-*-card`), the raids and their ladders, the offerings and the season's rewards — raw only.
- Non-200s still open: 0.

## The points check

Each account's completed achievements' points against its ladder points: equal for 593 of 595. The ladder's newest counted completion: 2026-12-17 15:49. 2 of the 2 others differ by exactly the achievements completed after the ladder last counted (or after the ladder's page was read, 2026-12-17T16:39):

- br_lemes: 147 vs 143, not on the ladder yet: its_malefic 2026-12-17 16:38
- Silvercore: 25 vs 23, not on the ladder yet: cult_destroyer 2026-12-17 16:39

## The files

| file | raw | gzipped | a row |
|---|---|---|---|
| `achievements.csv.gz` | 1926 KB | 232 KB | account, code, points, current, total, completed_at — every achievement of every ladder account, the open ones too (current and total summed over its objectives; open: no completed_at) |
| `characters.csv.gz` | 184 KB | 36 KB | account, character, combat and the eight skills' level and XP (inside the level), gold, the 16 gear slots |
| `counters.csv.gz` | 505 KB | 91 KB | character, kind (monster, resource, item, action, deaths), code, count — a member's character's season totals |
| `ladder.csv.gz` | 332 KB | 94 KB | sort (combat or a skill), rank, character, account, level, XP (the track's total) |
| `catalog/*.json.gz` | 751 KB | 79 KB | `scripts/fetch-data.mjs`'s files as the read wrote them (`zcat`; `public/data/` is not touched) |

Every file fits the folder's 3 MB budget.

## Run it again

When season 9's end is announced, in its last 48 hours (the reset takes the characters, banks and achievements):

```
node scripts/season/final-read.mjs --dry
node scripts/season/final-read.mjs
node scripts/season/final-read.mjs --resume logs/season9-final/<dir>   # if it stopped
node scripts/season/final-derive.mjs logs/season9-final/<dir>
```

A new read folder, then `final-derive` on it, which overwrites this folder; git keeps the December copy. The read's pacing and windows are in `final-read.mjs`'s header (≥ 3 s a request, ≥ 18 s an `/accounts/…` one — the account bucket, 300 an hour, shared with the live service — no request in the raid poll's windows or while a board-watch read may run). About 1,750 requests, ~1,390 of them in the account bucket: 8–10 hours.
