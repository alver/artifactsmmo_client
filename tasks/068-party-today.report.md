# 068 — The party at today's levels: report (read-only)

## Summary
- **The World**: a copy of `.ammo/storage.db` + `-wal` at 17:01 UTC (First 44, Fifth 43, Second 34, Third 30, Fourth 30; alchemy 45; floor 75%), `stage.json` as committed, the 6-day outlook from it (no party in it). No request; nothing under `src/`, `scripts/`, `docs/arch/`, `stage.json` changed. **No restart.**
- **The lich — First, Fifth and Fourth (or Third), now, in what they hold**: 97% · 74 turns · **9.7–10.7k XP an hour each against 2.7–3.5k alone** (the forecast; measured 2.0k and 3.0k at today's picks, 4.1–4.6k forecast at the Goblin Wolfrider from tonight). It takes two healing aura runes (50,000), 1 health boost potion a win (the bank's 232 last 10 h) and a tomb key a member an entry (291 held). It pays while the average is ≤ 40: **5.6 h of play from now, 2.0 h if it starts 12-02 08:00, closed at 12-02 23:00** by the fighters' own levels.
- **The goblin priestess — the same trio**: 97% · 93 turns · **11.7–13.0k now** (×1 at average 39–40), 12.3–14.2k with the fighters at 45–46, 8.1–9.7k at 48–50 (×0.7): it pays to the cap while the third stays ≤ 37. It takes the same runes, 7–10 splash + 1 health boost potions a win (the bank's 672 splash last ~4 h) and **3 hideout keys an entry of 8–12 wins: 2 held**, none on the exchange, 1 in 30 Goblin Guards or Wolfriders.
- **Rosenblood** 85–97% · 12–14k from today, but its house opens on clean_the_lab (0 of 100 Cultist Alchemists, behind a held Cultist Cloak). **The duskworm**: 0% for every party and level. **The pair** takes no boss: 0% at the lich (it heals whole every 20 turns), the priestess only on 15 enhanced health potions a win (5 wins an entry).
- **E: the priestess with Fourth, a chunk per 3 keys, after a build of two pieces (a worker as a party's third, small–medium; the aura runes bought, small); the lich only if that lands before about 12-02 08:00.**

## A. The table today (`D:\Temp\ammo-068\table.mts`: party-kit.mts's row over the task's parties; `grid.txt`)
A cell: rolled p (✓ at the floor) · the members' XP an hour (min–max) · potions a win (hb health boost, spl splash, sh small health, GHP greater health, EHP enhanced health). "Now" is in what they hold plus the kit (runes; bank or brewable potions); the level rows wear the stage's pieces of their level, stage 4's lists at 50; the third at its level.

| boss · third | now (44/43) | fighters 45 | 46 | 48 | 50 |
|---|---|---|---|---|---|
| lich · pair | 0% (100 t) | 0% | 0% | 0% | 0% |
| lich · Second | 100% ✓ · 10.4–10.9k · 1 hb | 97% ✓ · 0 XP (avg 41) | 100% ✓ · 0 XP | 95% ✓ · 0 XP | 99% ✓ · 0 XP |
| lich · Fourth (Third: 98% · 10.0–11.5k now, the same after) | 97% ✓ · 9.7–10.7k · 1 hb | 100% ✓ · 10.5–10.9k · 1 hb | 78% ✓ · 8.3–8.7k | 77% ✓ · 0 XP | 99% ✓ · 0 XP |
| priestess · pair | 94% ✓ · 7.8–7.9k · 15 EHP + 2 boosts | 98% ✓ · 8.1–8.5k · 15 EHP | 96% ✓ · 0 XP | 94% ✓ · 0 XP | 93% ✓ · 0 XP |
| priestess · Second | 100% ✓ · 12.5–13.1k · 8.5 spl + 1 hb | 100% ✓ · 9.5–9.9k · 7 spl | 82% ✓ · 7.7–8.0k | 89% ✓ · 8.3–8.5k · 10 sh | 78% ✓ · 7.0–7.2k · 2 hb |
| priestess · Fourth (Third the same) | 97% ✓ · 11.7–13.0k · 9.5 spl + 1 hb | 99% ✓ · 12.3–13.0k · 9 spl | 100% ✓ · 13.4–14.2k · 7 spl | 88% ✓ · 8.1–8.4k · 11 sh | 100% ✓ · 9.3–9.7k · 7 spl |
| rosenblood · any third | 88–89% ✓ · 12.4–13.1k · 9–12 EHP + 3–4 boosts | 92–97% ✓ · 12.9–14.3k · 8–9 spl + boosts | 85–92% · 12.0–13.6k | 85–92% · 12.0–13.6k | 93–94% · 13.3–13.9k |
| duskworm · any | 0% (14–59 turns lived) | 0% | 0% | 0% | 0% |

- **Turns and falls**: the lich 71–76 turns, Fifth tanks and falls in 3–7% of wins; the priestess 82–95, nobody falls now (Fifth in 71–82% of two of Second's level cells); Rosenblood 92–96, the tank 0–4%. Two aura runes in every admitted trio, mostly First's and the third's. **The third +3 and +6**: the lich pays nothing from the fighters' 45 (average 41+); the priestess keeps 8.7–10.0k (×0.7) to 48, none at 50 with Second +6.
- **Alone today** (forecast `pickMonster` 2.7–3.3k First, 3.0–3.5k Fifth, 5.0k Second, 5.5–5.7k Third and Fourth; measured, the digest of 16:05): First 2.0k at the Cursed Tree (2.5k over the day), Fifth 3.0k at the Cultist Acolyte (3.1k), Second 3.1k and Fourth 3.5–3.8k at the Vampire and Death Knight, Third none.
- `scripts/party-kit.mts --world` gives the trio with Second the same rows (lich 88% · 8.7–9.0k, priestess 100% · 12.5–13.1k), but the two scripts level all three together and know only Second, hence `table.mts`; its `--bank` (the bank's potions only) and `--drop greater_health_potion` rows are the cheaper "now" kits above.

## B. What it takes
- **Runes**: the Rune Vendor at (8, 13), always there: healing_aura_rune 25,000 each, two: **50,000**. The bank: 133,590 − the 20,000 floor − the due 112,000 expansion = **1,590**; the fleet takes in ~2,250 an hour (the journal's 24 h), so ~22 h unless the runes go before the expansion. The engine buys only `healing_rune` (`consumables.ts runePays`).
- **Pieces**: none for a "now" cell — each passes in what it holds. At the level rows: First's Conjurer Skirt, ~43 h on one bill (`gear.ts makeHours`); the Dreadful Shield and Jester Hat are the walls' (the road makes two each at 17:44 today); the third's set (gold shield and helm, flying boots, two royal skeleton rings, the amulet) under 1 h more. 065's hand-over moves none of them.
- **Potions** (the bank: 672 splash, 209 greater health, 232 health boost, nothing else): the lich 1 health boost a win, 22 an hour: 10 h from stock, no brewing. The priestess 7–10 splash + 1 health boost: 140–190 an hour, 3.6–4.9 h from stock. Alchemy 45 brews what 042 could not (greater health, health boost, enhanced health and boost): **2.3 s a potion** (the journal, 11-30 01:23: 144 splash in 328 s), so 6–8 min a party-hour; behind it 2 nettle (27.6 s measured), a sunflower (24.9 s) and an algae (222 s gathered, or **2 gold on the exchange: 826 on sale**) a pair: **~1.9 worker-hours and ~180 gold a party-hour**, 7.3 h if the algae is gathered. The engine's chain says 206 s a splash (10–13 h a party-hour): it gathers the algae at the gudgeon spot and prices a monster's drop at 40 s a fight (a chicken takes 6 s).
- **The way in**: the lich — the Tomb (9, 8) underground through the Graveyard (9, 7), a tomb key a member an entry of ~33 wins: 2 an hour, 291 held (306 on the exchange at 1–3 gold). The priestess — the Mine (1, −4) through (3, −4), a hideout key a member an entry of 8–12 wins: 5–7 an hour, 2 held. Rosenblood — the House (−1, 13): clean_the_lab, and its door (0, 13) asks a Cultist Cloak held (gearcrafting 40, enchanted fabric from the raid's coins): 0 of 100, 0 cloaks. The duskworm — an event (Out of the Ground). **Food a win**: Fifth's loss, 690–970 HP — 3.2 (priestess) to 4.4 (lich) Cooked Trout; the bank holds 153 trout, 100 cheese.

## C. The windows (an estimate: `windows.mts` on the cells and the 6-day road; keys and potions not bounded)
Each fighter's 45 without a party: First 12-02 00h, Fifth 12-02 11h; with the lich or priestess trio of Fourth from 17:01: 12-01 18h and 21–22h.
| boss · party, from 17:01 | pays | wins | XP in it (alone the same hours) | third ends | First 46 · 50 without → with | Fifth 46 · 50 without → with |
|---|---|---|---|---|---|---|
| lich · Fourth (Third the same) | 5.6 h (open on the road to 12-02 23:00) | 119 | First +54k (11k), Fifth +52k (6k), Fourth +55k | 33 | 12-02 11h → 00h · 12-06 00h → 12-05 12h | 12-03 00h → 12-02 10h · 12-06 00h → 12-05 10h |
| lich · Fourth from 12-02 08:00 | 2.0 h | 47 | +21.5k / +21k (8k / 8k) | 32 | — | — |
| lich · Second | 1.3 h | 31 | +14k / +14k (2.5k / 1.3k) | 34 | 12-02 11h → 06h · → 12-05 18h | → 12-02 16h · → 12-05 16h |
| priestess · Fourth | 26 h, to the third's 40 (average 46) | 516 | +256k (89k), +251k (80k), +262k | 40 | → 12-01 22h · → **12-02 23h** | → 12-02 02h · → **12-03 18h** |
| priestess · Second | 23 h | 445 | +214k (79k), +206k (70k) | 41 | → 12-01 23h · → 12-03 15h | → 12-02 04h · → 12-04 02h |
| priestess · pair | 12 h | 221 | +103k (35k), +99k (28k) — on 3,300 enhanced health potions | — | → 12-02 00h · → 12-05 06h | → 12-02 05h · → 12-05 05h |

- Rosenblood, were it open: both fighters at 50 in 24 h. **The priestess is bound by keys**: 516 wins ask 130–195 hideout keys. From the fighters' Wolfrider hours alone (1 in 30, ~30 kills an hour each: ~2 keys an hour of both) one party hour (5–7 keys) comes per ~3 hours of the pair alone: ≈ (13.4k + 2.6 × 4.6k) ÷ 3.6 ≈ **7k an hour each against 4.6k** (+50%, an estimate on the forecasts).
- **Points**: lich_please +2 (the first lich win), take_her_down +2 (the first priestess win); life_lover asks 24 shards at 1 in 50: 119 lich wins give 2.4 at one roll a win, 7 if every member rolls (unread). Rosenblood's kill (+3) and elementary_book (30 pages at 1 in 50) wait on its door.

## D. What it costs the fleet
- **Fourth** (mining 40 → 43, jewelrycrafting 35 → 38 on the road; 35 is the stage's): a party-hour is an hour off Professional Miner (~136 mithril, 6,000 left) and the gold bars for gearcrafting 36 — 5.6 h: ~760 ore, ~0.1 mining level; nothing the fighters wait on.
- **Second** (woodcutting 38 → 44, weaponcrafting 31 → 32): an hour off Expert Lumberjack's dead wood (+1 point on the road at 12-02 05:07) and the Skeleton bones for gearcrafting 36.
- **Third** (the kitchen, the only brewer at alchemy 45, fishing 28 → 38, gearcrafting 34 → 39): its next three steps cook 390 pieces for the fighters (the bank's cooked food 65k HP, under their 3-hour burn) and it makes the walls' shield and hat today: an hour of Third stops the fighters' food and every potion. **Not the third.**
- **The brewer**: none for the lich (stock); for the priestess past ~4 h, 6–8 min of Third a party-hour and ~1.9 worker-hours of nettle and sunflower (algae bought). **The pieces**: none now.

## E. The proposal
**One road: the goblin priestess with First, Fifth and Fourth, a chunk per three hideout keys; the lich first only if the build lands before about 12-02 08:00; Rosenblood and the duskworm not yet.**
- **From when**: the build below plus the two runes. The priestess pays from today to the cap while Fourth stays ≤ 37 (×1 to the fighters' 46, ×0.7 after); the keys set the pace — the fighters' Wolfrider hours (their road's pick from tonight) bring them, nothing else to do. **Kit**: two healing aura runes, 50,000 (First and Fourth wear them). **`stage.json`**: stages 3 and 4 list `take_her_down` (and `lich_please`, `life_lover` for the lich) — the party's step plays only for a listed boss achievement, the first kill and then while the boss is every member's pick. **Roles**: none on the page — see (1).
- **Built first**: (1) **a worker as a party's third** — `partyChoice` takes fighters only, and Fourth made a fighter would put stage 1 in force (`stageOf` counts every fighter: 30 < 35) and give it a fighter's road; its pull, its lanes after, the forward model: small–medium. (2) **042's B, narrowed: the party's runes bought** as `runePays` buys the healing rune, at the floor and the due expansion: small. 042's C is not needed (one boss listed at a time); 042's E (alchemy a lane) only past the bank's splash (~4 h of party), with the algae bought: medium, later.
- **One live party fight settles** what `party.md` leaves unread: whether each member rolls the drops (life_lover in 400 or 1,200 wins), what a member that falls in a won fight loses and where it wakes (Fifth, 3–7% at the lich), the trio's XP at the average level (the priestess at 39: 648–720 a win with the members' wisdom) and a key a member an entry.

## Decisions for Alex
1. **The road**: the priestess with Fourth, key-bound (~+50% for the fighters at today's key supply, 3× while keys last) — go for builds (1) and (2)?
2. **50,000 gold for two aura runes before the 112,000 expansion** (1,590 free over the floor and the due expansion; ~22 h of income).
3. **The lich**: worth it only today or early tomorrow (5.6 h → 2 h → closed at 12-02 23:00; +2 points). Skip it if the build is later; after that only a trio averaging ≤ 40 takes it (not measured).
4. **Third stays out of any party** (the kitchen and the only brewer); Second is the spare third (1.3 h at the lich, 23 h at the priestess).

## How Alex verifies
- All from the repo root, no request, nothing written in the repo: `node --import tsx --experimental-webstorage --localstorage-file=D:\Temp\ammo-068\x.db D:\Temp\ammo-068\table.mts --boss lich --party Fourth --out D:\Temp\ammo-068\x.jsonl` (≈ 2 s a pair cell, 10–180 s a trio cell; `--bank`, `--drop greater_health_potion`, `--levels none`), then `node D:\Temp\ammo-068\show.cjs D:\Temp\ammo-068\x.jsonl`. With the same `node --import tsx …` prefix: `kit.mts <jsonl>` (B), `windows.mts <jsonl>` (C; `START=<hours>` delays the party), and the cross-check `scripts/party-kit.mts --world D:\Temp\ammo-068\world-live.json --boss lich,goblin_priestess --levels 45` (`party-kit.txt`); `node grid.cjs` (A's grid). The road: `npm run outlook -- --world D:\Temp\ammo-068\world-live.json --days 6 --json` (`road6.jsonl`, 280 s).

## Files
`tasks/068-party-today.report.md`, `docs/tasks.md` (the row). Scratch `D:\Temp\ammo-068\` (not kept): `live.db` (the copy; the token in it, never read), `mkworld.mts` → `world-live.json`, `table.mts`, `show.cjs`, `kit.mts`, `windows.mts`, `grid.cjs`; the cells `table-*.jsonl`, `gp-pair-second.jsonl`, `table-gp-*.jsonl`, `bank-*.jsonl`, `noghp-*.jsonl`, `best-*.jsonl`; `grid.txt`, `windows-*.txt`, `road6.jsonl`, `party-kit.txt`.
