# 111 — The locked fights as the board fights them (read-only)

**After 110 (`9c82e0a`, live since 12-14 16:27 UTC). 106 C called 47 points locked: "no locked fight opens with
pieces the crafts can make … the efreet is 0% without a Hell weapon … Flameche 0% in every kit". The board says
otherwise: accounts at 66–120 points kill the Efreet Sultan in mithril and obsidian with a health potion in the
belt, and uaprsf (206 of 210) farmed Flameche at 110 kills an hour. This task finds where our solve and the
board part, solves the locked fights the way the board fights them, and says what opens, in what order and at
what price. Nothing under `src/` changes; no restart. Its heavy runs keep out of a raid's window (12-15,
20:30–22:15 UTC).**

Read first: `tasks/106-points.report.md` with `docs/strategy/106/kit.md`, `fights.mts` and `fights.json` (how C
solved: `held`, `today`, `fifty`; which potions it let a fight alone drink); `docs/arch/fight.md` (the sim, the
gate, a fight alone's potions), `docs/arch/planner/stage.md` (`alone`, `potions`), `party.md` (the pool, `soloKept`);
`docs/arch/data.md` (the catalog, the board's files); `scripts/board/` (how the reads are derived).

## Why (the board: `logs/board/derived/data.js`, `logs/board/counters/intervals.csv`, read by the chat 12-14)
- **The Efreet Sultan** (42, elite; 3,600 HP, fire 100 + air 100, res fire 50 and water 50, a burn) comes with the
  event `portal_efreet_sultan` (the Forest, (-4, 6) or (5, 14); seen about every two days: 12-08, 12-10 twice,
  12-12). Ours, 12-12 13:33: "nobody needs it: no open objective kills or gathers its content". The same hour 19
  characters of the watched accounts stood on its tile. Members' counters, kills (deaths) in a two-hour read:
  Turbofish/Orchid 19 and 20 (0) in obsidian_battleaxe, goblin_guard_shield, jester_hat, white_knight_armor,
  mithril_platelegs, lizard_boots, two mithril_ring, amulet_of_the_grand_master, healing_rune, a
  minor_health_potion; TheCarriedOne/Carried 22, 28, 20, 25 (0–1) in wrathsword and the mithril set, earth_boost
  and greater_health potions; _zero_/Zero 43 (0) in obsidian_battleaxe, obsidian_armor, the mithril set, earth_boost
  and minor_health; hunter2/Aerie 45 and 22 (0); Myoto/Gaia at combat **42** (obsidian_battleaxe, lich_crown,
  bandit_armor, royal skeleton rings) 22 in all. 106 C's `held` for First: bloodblade with an earth and a fire res
  potion, 0%; its `today`: only the Bow from Hell.
- **The belt**: at every locked monster the board's utility slots hold a restore potion (greater_health, health,
  minor_health), a boost (earth, water, fire) or a res potion (fire_res at the Baby Red Dragon 23 of 48 sightings,
  at Flameche 2 of 2), and the rune is a healing one. Ours drink a potion alone only where `alone` names it
  (the Sea Marauder: 27 of 27 for First once it did).
- **The first two** (uaprsf, a member: counters; Wudagem: sets only): Flameche on 12-08 — frtFish 225 kills in one
  two-hour read with 1 death (adamantite_sword or moonlight_staff, fire_shield, corrupted_crown, malefic_armor or
  white_knight_armor, enchanter_pants, adamantite_boots, two mithril_ring, heart_amulet, sandwhisper_codex,
  life_crystal, altar_totem, greater_healing_rune or enchanted_rune, fire_res and greater_health potions, 2,335 HP);
  the Sandwarden in desert_whip, desert_wrap, mesh_armor, adamantite_boots, heart_amulet (13 sightings, 4 accounts);
  the Baby Red Dragon behind a fire_shield (44 of 48); the Desert Scorpion behind a fire_shield or an earth_shield,
  the Fennec behind an earth_shield or a magic_shield; the empress and the Sonnengott as a trio with boost potions.
  Their shared pieces: the Hell Reaper, the adamantite set, the element shields, life_crystal (life_lover's), the
  books (elementary_book's), **the Corrupted Skull (75 Corrupted Gems, +8% critical strike) and the Corrupted Crown
  (220: +350 HP, +26% damage)**.
- **Who holds what** (62 watched accounts): welcome_to_hell 3, closing_the_gate 3, a_peaceful_island 2,
  draconic_harvest 2, king_of_the_sun 2, eat_the_forbidden_fruit 4, corruption_eradicator 2 — mostly the first
  three's (Wudagem 206, uaprsf 206, Fox___ 173; the fourth has 128, ours 86).
- **The gems**: Alex said yes to the fruit (12-14), the chat listed it and took it off the same hour, untraded,
  when the Crown and the Skull showed on the first two: 51 gems are banked, a fruit is one each and tradeable.
- The catalog (`public/data/items.json`, `monsters.json`) is of 11-04.

## Where this starts
The top of `origin/rework` (`9c82e0a`, 110) — name it. The working tree holds the planning chat's files (this
task, `stage.json`, `docs/state.md`, `docs/decisions.md`): commit them first as `Rework notes`.

## The work
A. **The board's fights** (`docs/strategy/111/board.md`, a script beside it): for the Efreet Sultan, the Grimlet,
   the Sandwarden, the Sand Snake, the Desert and the Solar Desert Scorpion, the Dusk Beetle, the Baby Red and the
   Red Dragon, the Fennec, Flameche, the Duskworm, the empress and the Sonnengott — who kills it (the members'
   counters by read: kills, deaths, fights; kills an hour of the best reads), at what combat level, and in what:
   the sets seen on its tile by slot (a character on a monster's tile at a read, its set decoded through the reads'
   `dict`), the utility slots and the bag's potions and food. For each, name the **cheapest account that kills it
   steadily** (the lowest level and kit) and the first two's set.
B. **The sim against the board**: play five of A's cases in `src/sim/` as they stood — Turbofish/Orchid and
   Myoto/Gaia at the efreet, a Baby Red Dragon farmer behind its fire_shield, uaprsf/frtFish at Flameche, a
   Sandwarden farmer — with their belt, their level's stats, 1,000 fights each: the win rate, the seconds and the
   potions a win beside what the counters say they did. Where the sim loses what the board wins, name the cause:
   the solve's rule (no restore potion alone, a capped search, the weapon's element), the sim (the burn, a potion's
   restore, a rune), or the catalog — for the last, and only then, one read of the game's public `/monsters` and
   `/items` into `D:\Temp` (no account endpoint, at most 30 requests) to diff against `public/data/`. Name it; do
   not repair it here.
C. **The solve, the board's way**: 106 C again for A's monsters — alone, the pair and the trios of First, Fifth,
   Second and Fourth (Second also at 45 and 50), in what is held, in what the crafts make as they stand, and at
   50/50/50 — with the belt allowed: the potions A shows, from the bank's stock, brewed (Third,
   alchemy 50) or bought. For each monster the cheapest set at the floor: its win rate, seconds and potions a win,
   the potions' chain in hours and gold, the pieces to make and where each leaf comes from (106 C's circle test
   again: which circles the belt breaks). With and without a Corrupted Skull and the Corrupted Crown.
D. **What opens, in order** (`docs/strategy/111/opens.md`): each open achievement behind A's monsters — its
   counter today, the kills or drops left, the hours and the potions by 110's forward model where it plays them
   (an event's by its spawns: how often `portal_efreet_sultan` and the Corrupted Portal came since 11-21 by
   `logs/journal/`, the kills an hour of a spawn's hour), the day it is done — ranked by points an hour beside
   106 A's table. The efreet first: the Efreet Cloth and the Pages from Hell for the Hell Reaper
   (welcome_to_hell 3), closing_the_gate's four counters, what the cloth opens after it.
E. **The gems**: the 51 banked and their income (the Grimlet 1 in 5, the Corrupted Portal's spawns; what
   closing_the_gate's 500 Grimlets bring) against three uses — 100 fruit (3 points; is a fruit on sale in
   `logs/market/`, at what price), a Skull, the Crown: what each adds in C's sets and in D's days. One order.
F. **The stage's lines the chat would write** (not written here): `achievements`, `alone`, `potions`, `pieces`,
   `buy` — and what the engine lacks to play them (a portal's event as a spawn with a belt; a boost potion alone),
   sized as 106b E sized its parts.

## Rules
- **Read-only**: nothing under `src/`, `scripts/check-*` or `scripts/scenarios/` changes; the scripts and tables
  live in `docs/strategy/111/`. No restart.
- **No request to the game** but B's one catalog read, and only if B calls for it. The live World from a copy of
  `.ammo/storage.db` and its `-wal` in `D:\Temp` (never opened in place; `ammo:v1:token` never printed, logged or
  copied further); deleted at the end.
- `stage.json`, `docs/state.md`, `docs/decisions.md` are the planning chat's: not edited.
- The heavy runs keep out of a raid's window (12-15, 20:30–22:15 UTC).

## The proof
1. A's table and its script; five rows spot-checked by hand against `intervals.csv` and a read.
2. B's five cases, each "the board: N kills, M deaths in H h · the sim: p, s a win, potions a win", and the cause
   named where they part.
3. C's `docs/strategy/111/fights.json` and its table beside 106's: every monster whose answer changed, and why.
4. D's and E's tables; F's lines as JSON.
5. The gate: `npm run typecheck`, `npm run check -- check-docs`; nothing else changed.
6. Commits, staged by path, pushed to `origin/rework`: `Rework notes`, then `111: the locked fights as the board
   fights them`.

## Report
`tasks/111-locked-as-the-board-fights.report.md`, **at most 40 lines**: Summary (B: where the solve and the board
part, in one line a case; C: the monsters that open and their cheapest sets; D: the order, points and days; E: the
gems' order; **restart needed: no**) · The stage's lines the chat is to write (F) · Decisions for Alex (only what
is his: the potions and gold a listed fight may drink, the gems) · What the engine lacks, in order · Files.
