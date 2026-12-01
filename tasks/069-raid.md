# 069 — The raid: the Enchanted Fairy for our trio (read-only)

Read first: the game's public documentation (`concepts/raids`, `concepts/stats_and_fights`: the monster types, the
multi-characters fight; `concepts/gems-shop`), `docs/arch/planner/party.md`, `tasks/042-party-kit.report.md`,
`tasks/068-party-today.md` (it may run beside this one), `docs/season-plan.md` (§ 8, package 9),
`docs/arch/planner/money.md` ("A tolled step"), `docs/parked.md` (runner: the Enchanted Forest, the teleport potions).

## Why
Alex, 12-01: the raids are looked at now, not last. The planning chat's reading of the documentation, the catalog
and the board's reads says the raid may be the fighters' best XP — check it, do not take it:
- **The rules** (docs): every player hits one boss with a shared HP pool; up to three of one account in a fight on a
  map of content type `raid`; **a fight is won by standing through all 100 turns** or by the kill, and only a won
  fight's damage counts; rewards come after the raid to the pending items — an item for every `damage_per_reward`,
  and by the account's rank. Two raids: the Enchanted Fairy and the God of the Sun.
- **The catalog**: the Pixie (level 40, `raid_boss`, 1,200,000 shared HP, 675 air a hit, 5% crit, initiative 800,
  lifesteal 20, enchanted mirror 50) on (−4, 10) of the Enchanted Forest (access `restricted`; a transition
  (−4, 9) → (−4, 8) costs 5,000 gold; the Enchanted Potion, alchemy 40, teleports there); the Sonnengott (level 55,
  2,000,000 HP, 1,100 fire) on (7, 1) and (8, 1) underground. `queen_of_the_enchanted_forest`: 75 fights survived,
  3 points; `king_of_the_sun`: 100, 5 points. An enchanted coin for every 5,000 damage (8.2.3); the Beastmaster sells
  an Enchanted Fabric for 1 coin (the level-40 armours' material) and the Enchanted Rune for 150.
- **The board** (`logs/board/derived/data.js`, the reads to 12-01 14:00; map 769 is the Pixie's tile):
  - **aropan's trio (45, 45, 46) stood on the tile at two reads running, 11-29 02:00 and 04:00 UTC, and gained
    25,734, 26,192 and 24,593 combat XP in those two hours**: about 12–13k an hour each, four times our fighters
    alone. Three near-equal gains are a party's. The docs do not say a raid fight pays XP ("raid fights use the raid
    reward system"), the monster types' table says ×2.
  - **br_lemes's trio, all three at 43**, was on the tile on 11-29 22:00 in level-30 gear (Obsidian Battleaxe, Gold
    Shield, Gold Mask or Helm, Snakeskin or Royal Skeleton Armor, Gold Platelegs, Snakeskin Boots; air resistance
    31–35%), +12.2–12.5k XP in the interval they arrived in. Also seen: hunter2's three (11-28 22:00, 11-29 22:00),
    _zero_'s three (+20.5–21.7k), Big_Shark's three (11-27 04:00).
  - The kit: a Healing Aura Rune on two members (25,000 gold each at the Rune Vendor), a Healing or Protection Rune
    on the third; Greater Health with Health Boost potions on one, Health Splash potions on the others; hunter2 and
    _zero_ wear an Air Res Potion (alchemy 40) and hunter2 a Snakeskin Armor and a Leather Hat (air 44%); recall and
    forest bank potions in the bags.
  - The schedule (the encyclopedia's pages, Alex's screenshots of 12-01): the Enchanted Fairy opens Tuesday,
    Thursday, Saturday and Sunday at 21:00 UTC for 12 hours — next 12-01 21:00; its instance of 11-29 ended a
    success with 8 participants. The God of the Sun opens Monday, Wednesday and Friday at 21:00 UTC; its instance of
    11-30 failed with 0 participants, the HP whole. Every read with characters on the Pixie's tile falls in a window.
- **Ours**: First 44, Fifth 43, Second 34, Third and Fourth 30; air resistance 22 and 21%; the bank holds Health
  Splash ×672, Greater Health ×209 and Health Boost ×232 potions (the party's stock) and no aura rune; alchemy 45.

## A. The raid as the game gives it
- `GET /raids`, `/raids/enchanted_fairy`, `/raids/god_of_the_sun` and their leaderboards: the weekdays, the start
  hour and the duration, `next_start_at`, the status and HP of the latest instance, the participants, the rewards
  (`damage_per_reward`, `max_rewards`, the leaderboard's tiers and items), the first accounts' damage.
- The raid's error codes (`docs/api/openapi.json`): an inactive raid, the raid's lock.
- If an instance is active while this runs (12-01 21:00 UTC on): `/raids/enchanted_fairy` three times, ten minutes
  apart — the pool's speed and the participants; and the board's reads of that night belong to B.
- The way in and out for a character of ours: the catalog's transitions and the `restricted` tiles, the toll, the
  Enchanted Potion (who brews it, the mushroom's node and its access), the way back; what the board's characters
  carry for it.

## B. The board at the raid
From the raw reads (`logs/board/<day>/<hh>00Z/`), every character on a raid tile (map 769; 344 and 347):
- a read a row: account, level, HP, the set by slot, the rune, the utilities, the bag's potions, food and coins;
- for an interval with the tile at both ends: the combat XP gained, the account's `queen_of_the_enchanted_forest`
  progress between the two reads (the fights survived), so **XP a fight and fights an hour**; the enchanted coins and
  fabric that appear afterwards;
- which formula gives that XP a fight (the docs' with the boss's HP, with the damage dealt, a fixed value): say
  which fits, or that none does;
- the windows the raid was open by the reads against A's schedule; the sets by role, counted.

## C. Ours against the Pixie
- The party's simulator with the raid's rule, in scratch (not in `src/`): the fight is won when a member stands at
  turn 100; the shared HP does not end it.
- The parties: the pair, and the trio with Second, with Third, with Fourth. Sets from the bank's pool with the kit —
  the runes sold for gold, the bank's potions, what alchemy 45 brews (the Air Res Potion, the Enhanced Health
  Potion): the rolled share of fights won, the damage a won fight (the coins), the potions a fight by kind, who
  falls; each member's set and what it lacks.
- The XP an hour each by B's measured XP a fight at our party's average level, beside each one's pick alone today
  (the digest); a worker's levels gained.
- One raid window for ours: the fights, the XP, the coins, the potions against the stock, the gold (runes, tolls),
  the hours to the 75 fights.

## D. What the engine lacks
A line each with its size: the raids' read and poll; a raid as the party's step (what of `party.ts` and
`queue.ts runParty` holds as it is: the gate, the verdict, the leader's fight with `participants`); the raid's win
rule in `combat.ts simulateParty`; the tile's access (the toll, a teleport potion); the rewards' claim after the raid;
the journal's records; what the third member's lanes lose in a window.

## E. The proposal
Go or not for the next opening: who goes, the kit to buy with its gold, the tasks to build in order, and what is
Alex's to decide (the runes' gold against the expansion's 112,000, the third member, the potions).

## Rules
- Read-only: nothing under `src/`, `scripts/`, `docs/arch/` or `stage.json` changes; scratch goes to
  `D:\Temp\ammo-069`.
- Requests allowed: the public raids endpoints of A (no token), 12 requests at most, a second apart; the game's
  public documentation. Nothing else is asked of the game.
- The live World from a copy of `.ammo/storage.db` and its `-wal` made in `D:\Temp` (never opened in place;
  `ammo:v1:token` never printed, logged or copied further).
- A number the data cannot give is named as missing; an estimate says that it is one. Every line about the board
  carries its count and named characters.

## Report
`tasks/069-raid.report.md`, **at most 70 lines**, the tables in it: Summary (the next opening, what ours do there
— won fights, XP an hour, coins — and what it takes; **no restart**) · A to D · E · Decisions for Alex · How Alex
verifies · Files. Its row in `docs/tasks.md`, added just before the commit; one commit, `069: the raid, read` (this
task, the report, the row), staged by path — if `docs/tasks.md` holds another task's uncommitted row, stage only
your own.
