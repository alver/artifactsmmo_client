# 114 — The second raid: the God of the Sun for our trio (read-only)

**After 113 (`fe38192`, live since 12-15 10:02 UTC). Alex, 12-12: after the island, the second raid — what can be
done there. 069 counted 0% for every trio of ours on 12-01 (the fighters at 43–44) and saw nobody attend; 111
(12-14) found the board's 50s standing there and our solve passing only at 50/50/50 in the whole level-50 kit.
Since then gearcrafting is 50 and Second is 48. This task says where between "today" and "fifty" the Sonnengott
opens for ours, what a window pays, and from which day to go. Nothing under `src/` changes; no restart. Its heavy
runs keep out of tonight's Duskworm (12-16, 21:00–22:30 UTC) and the Fairy's windows (12-17, 12-19, 12-20,
20:30–22:15 UTC).**

Read first: `tasks/069-raid.report.md` (A's table, B's XP rule, C's method, D);
`tasks/111-locked-as-the-board-fights.report.md` with `docs/strategy/111/board.md` (A.1's Sonnengott row, "###
Sonnengott", A.3's rows) and `kit.md` (C.1's and C.2's rows, C.4), `fights.mts` and `kit.mts` (how C solved);
`docs/arch/planner/party.md` ("The raid's kit", "The raid"), `docs/arch/fight.md`, `docs/arch/planner/stage.md`
(`party.raids`, `raidPieces`, `potions`); `tasks/071-raid-step.report.md`, `tasks/072-raid-way-in.report.md`,
`tasks/082-raid-potions-a-proc.report.md`, `tasks/098-party-bag-in-its-set.report.md`; `docs/arch/data.md` (the
catalog, the board's files), `scripts/board/`.

## Why
- **The catalog** (`public/data/`, of 11-04): the Sonnengott — level 55, `raid_boss`, 2,000,000 shared HP, 1,100
  fire a hit, 20% crit, initiative 700; res fire −20, earth 10, water −20, air 5; `sun_shield` 50 (the first hit
  it takes each turn is halved), `burn` 20 on its first turn, `barrier` 350 at the start and every 5 played turns — on
  (7, 1) and (8, 1) underground (maps 344 and 347). 069 A, 12-01: Mon, Wed and Fri at 21:00 UTC for 12 h; a
  `sonnengott_coin` for every 10,000 damage (25 at most), a `bag_of_gold` (2,500) for every 30,000 (3 at most), 3,
  2 and 1 coins by rank. The Sorceress sells for those coins the Powerful Rune (150) and the Sonnengott Cloak (245;
  body armour, level 50). `sonnengott_key` (a resource, level 50): the chat does not know what it opens.
- **Nine points**: king_of_the_sun — 100 fights survived, 5 points (2 of the 62 watched accounts held it on
  12-14) — and ultimate_rune — a Powerful Rune bought from an NPC, 4 points: the Sorceress's, 150 coins, six
  windows at 25 coins a window. Ours stand at 96 of 210.
- **The board** (111 A, the reads to 12-14 16:00): 26 sightings on the tiles, every one at combat 50; uaprsf's trio
  79 wins with no death at 10.5 an hour in the level-50 kit (hell_reaper or dust_sword, fire_shield, the darkforged
  and adamantite pieces, life_crystal, sandwhisper_codex, greater_healing_rune). The commonest pieces by slot:
  **fire_shield 20 of 26** and hell_reaper 13 — but also mithril_sword 9, mithril_shield 5, mithril_platebody 7,
  mithril_boots 6, mithril_ring 31, jester_hat 9, amulet_of_the_grand_master 6, healing_aura_rune 10: some members
  stand there in what we hold. 111 did not say who they are, in which role, or beside whom.
- **Ours** (111 C, the World of 12-14): held — no trio passes (best 4.5%); today's crafts — none (7.5%); fifty —
  First + Fifth + Second 99.8%, 656 fighter-s a win, on 1 Fire Res, 11.6 Enhanced Health, 42.8 Health Splash and
  0.5 Greater Health Potion a win (4.47 h of their chain: 447 h for the 100). 111 solved the whole 50/50/50 kit, not
  the fewest pieces that pass; its report: "the Sonnengott is a raid no stage lists, not checked here".
- **Today** (12-16 10:00 UTC): First and Fifth 50; Second 48 (its lone fights, 5.7k XP an hour: 50 in about two
  days); Fourth 42, Third 36. Weaponcrafting 46, **gearcrafting 50 since 12-15**, jewelrycrafting 43; mining and
  alchemy 50; 4,507 Adamantite Ore banked (master_miner 4,557 of 6,000), no bar smelted yet (adamantite_mastery 0 of
  500). 396,000 gold banked, +75,000 a day, and
  nothing asks it: the next expansion (448,000) is above its cap.
- **The Fairy's windows now last a quarter of an hour** (12-15: 21:00 → 21:15:29, ours 5 fights; the queen 40 of
  75). If nobody empties the Sun's pool its window is the whole 12 h: the 100 fights may be two or three windows,
  not thirty.

## Where this starts
The top of `origin/rework` (`fe38192`, 113) — name it. The working tree holds the planning chat's files (this
task, 115, `stage.json`, `docs/state.md`): commit them first as `Rework notes`.

## The work
A. **The raid as the game gives it now** (public, no token): `GET /raids`, the Sun's raid and its leaderboard —
   the weekdays, `next_start_at`, the instances since 12-01 where the answers hold them (status, participants, the
   pool left, how long each lasted), the rewards as today. If a window is open while this runs (Wed 12-16, Fri
   12-18, Mon 12-21, from 21:00 UTC): three reads ten minutes apart — the pool's speed and who is there. The way in
   and out for a character of ours from the catalog's maps and transitions: the tiles' access, a fare or a key
   (what `sonnengott_key` is, who makes or drops it), where a lost fight wakes and what the way back costs; where
   the Sorceress stands and when (an event's NPC or a standing one).
B. **The board at the Sonnengott**, the raw reads to today: every character on maps 344 and 347 a row — account,
   level, HP, the set by slot, the rune, the belt, the bag's potions, food and coins; by the account's
   king_of_the_sun counter and the members' counters, the fights and the deaths a window; the trios as they stood
   together and each member's role (who has the threat). **The weakest member that stood** and the weakest whole
   trio, by kit. Who holds a Powerful Rune or the cloak, since when, and where it is worn.
C. **Ours under the raid's rule** (say in one line how the sim judges it: a member standing at turn 100 wins, as
   `party.md` reads, or not): First and Fifth with Second (at 48 and at 50) and with Fourth (42), in scratch, 1,000
   rolls a row —
   - held;
   - held and what gearcrafting 50 makes today, one piece at a time in the order of what each adds to p: the Fire
     Shield first, then B's other pieces — each with its recipe's leaves, who brings them, the hours and the gold;
   - the same at weaponcrafting 50, then at jewelrycrafting 50; fifty (111's row) last;
   - the belt as the party's pool holds it and as alchemy 50 brews it (the Fire Res Potion, the restore and boost
     potions B shows); with one and with two aura runes; with a Powerful Rune.
   For each row: p, the damage a won fight (the coins a fight), the potions a fight by kind and their chain, who
   falls. **The cheapest row at the floor (0.75)**, and the day it is reached by the pace as it stands
   (`logs/digest/days.md`).
D. **A window for ours** in that row, at A's pace and B's fights an hour (an estimate, said as one): the fights,
   the wins, the coins and bags, the potions against the stock and their hours, the way in's gold; the windows to
   the 100 and to the rune's 150 coins (ultimate_rune). What the coins buy and what it adds: the Powerful Rune and
   the cloak in C's sets, and at the Empress and Flameche by 111's solves.
E. **What the engine lacks** for a second listed raid, a line each with its size: `party.raids` with two codes
   (the windows on alternating days, the kit's stock and `raidPieces` a raid, the pull, the way in), what of the
   raid's search is the Pixie's alone (`RAID_SHARE`, the tank's rule), the rewards' claim, the journal.
F. **The proposal**: go or not, from which date, who goes, the pieces to make in their order, the stage's lines
   the chat would write (as JSON), and what is Alex's to decide (the gold, the potions' hours against the crafts'
   last levels, which raid a night with both).

## Rules
- **Read-only**: nothing under `src/`, `scripts/check-*`, `scripts/scenarios/` or `docs/arch/` changes; the scripts
  and tables live in `docs/strategy/114/`. No restart.
- **Requests allowed**: A's public raids endpoints (no token), 12 at most, a second apart; the game's public
  documentation. Nothing else is asked of the game.
- The live World from a copy of `.ammo/storage.db` and its `-wal` in `D:\Temp` (never opened in place;
  `ammo:v1:token` never printed, logged or copied further); deleted at the end.
- `stage.json`, `docs/state.md`, `docs/decisions.md` are the planning chat's: not edited.
- The heavy runs keep out of 12-16 21:00–22:30 UTC and of 20:30–22:15 UTC on 12-17, 12-19 and 12-20.
- A number the data cannot give is named as missing; an estimate says that it is one. Every line about the board
  carries its count and named characters.

## The proof
1. A's table with the requests counted; B's table and its script, five rows spot-checked by hand against a raw
   read.
2. C's table (`docs/strategy/114/kit.md`, its solves as JSON beside it): 111's "held" and "fifty" rows reproduced
   first on today's World, then the rows between them.
3. D's window and E's lines; F's lines as JSON.
4. The gate: `npm run typecheck`, `npm run check -- check-docs`; nothing else changed.
5. Commits, staged by path, pushed to `origin/rework`: `Rework notes`, then `114: the God of the Sun, read`.

## Report
`tasks/114-god-of-the-sun.report.md`, **at most 45 lines**: Summary (does the Sonnengott open for ours, in which
kit and from which day; what a window pays; **restart needed: no**) · A to E, the tables in it · The stage's lines
the chat is to write (F) · Decisions for Alex (only what is his) · Files. Its row in `docs/tasks.md`.
