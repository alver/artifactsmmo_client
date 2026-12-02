# 072 — The raid's way in: the Enchanted Potion brewed and used; a party's potions priced

Read first: `tasks/071-raid-step.report.md` (D, E, proof 3, the decisions, the incident), `tasks/069-raid.report.md`
(A: the way and the tiles; C: the sets), `tasks/045-carries.report.md` (A.1: the teleports as read),
`docs/arch/planner/party.md` (the kit, the party's step, the party's runes, the party's potions are kept, the raid),
`docs/arch/planner/money.md` (the transitions, "A tolled step", rule 4), `docs/arch/planner/needs.md` (the offerings'
potions as the alchemy holder's need), `docs/arch/runner.md` (the conditional transitions; the bags' `use`),
`public/data/items.json` (`enchanted_potion`, `enchanted_mushroom`, `salmon`), `public/data/maps.json` (maps 667,
715, 718, 769).

## Why
- 071 is built and the raid is not listed yet. Alex's word of 12-02: the party goes in by the Enchanted Potion, not by
  the toll (5,000 gold a member an entry, and again after a lost fight). The next windows: Thu 12-03, Sat 12-05 and
  Sun 12-06, 21:00 UTC.
- The potion (alchemy 40; Third is 45): 1 enchanted mushroom + 1 salmon → 2; its `teleport` lands on map 715,
  (−5, 9), inside. The mushroom (alchemy 40) grows only inside, on (−4, 8) and (−5, 9). The salmon is fishing 40
  (Third is 32) and stood on the exchange at about 2 gold (069). The engine uses no teleport (045's A, left).
- 071's D: in a boss's party fight a restore or a splash potion is one unit a proc. In play on 12-02, 10:29–11:10
  UTC, ten party fights (the lich once, the priestess nine times, all won) drank 191 Greater Health — the bank went
  209 → 18 — and Fourth's splash about 9 a fight. A Greater Health is a glowstem leaf, half an egg and half an
  algae: 20 a fight is more of a worker's time than the fight's 188 s. The step's plan takes the bank's potions as if
  they were free, and its potions capped an entry at 1–4 kills (9 kills for 12 keys).
- With the stock gone 070's rule bought an aura rune at 11:24 ("the party: 2 Healing Aura Rune: 50,000 gold"); the
  second waits for its gold. The raid's tank wears Greater Health (069's C, the board's tanks): the 18 left are the
  first window's, and the first window settles the raid's count (one a fight, on the board's reading only).

## Where this starts
The top of `origin/rework`: 071's `9aafc4b` or later — name it. The working tree may hold the planning chat's files
(`docs/state.md`, `docs/decisions.md`, `docs/season-plan.md`, this file).
The live World as the chat read it at 11:58 UTC on 12-02: the bank's gold 24,046 (the floor 20,000); Greater Health
×18, Health Splash ×609, Health Boost ×232; **one Healing Aura Rune banked**; 30 hideout keys (2 of them in First's
bag), 315 tomb keys; 126 glowstem leaves, no egg, no salmon; First 46 and Fifth 45 at the Goblin Wolfrider, the
party waiting for its second rune. 071's proof 3 ("the 11:50 copy": 82 Greater Health, no rune) read the bank as it
stood about 10:55. **Every proof on the live World names its copy: the newest `log` line's time, the bank's gold,
Greater Health and aura runes.**

## A. A boss's party step pays for its potions
- In a boss's party step — the plan in what the members hold, and the one with the runes — a potion is counted at
  its price: its units a won fight (a restore or a splash one a proc, a boost one a fight) at its recipe's chain
  seconds, `kitSec`'s price for a potion the fleet brews, whoever made the stock. A potion nobody of ours can brew
  is priced as the dearest brewed one.
- The plan is the fewest seconds a win at the floor (`kitBetter`'s order: at the floor first). So a potion is worn
  where the party is under the floor without it, or where it saves more seconds a win than it costs; a loss is
  counted at what it costs the party in play (the way back, the entry's keys, the boss's block as the runner
  applies it).
- The raid's plan stands under the same price with the raid's count (one a fight).
- **The raid's potions are kept from the bosses**: while a raid is listed, of each potion the raid's plan wears a
  window's worth — `RAID_STOCK` 60 fights × its units a fight × its wearers — is out of a boss's party pool
  (`partyQty`), as the party's potions are out of a fight alone's.
- A party's step's why names its potions a win and their seconds; an entry's kills are capped by what the plan
  really drinks.

## B. The Enchanted Potion is brewed
- While a listed raid's tiles are reached by the potion (C), the potion is the brewer's need (the highest alchemy
  that is on and meets the recipe; the offerings' potions are the shape). The stock: two windows — an entry and one
  way back for each member, 6 a window — and one for the gatherer's next trip: 13, less the bank's and the bags'.
  The need opens under 7 and closes at 13.
- Its chain: the brew (alchemy 40); the mushroom gathered on (−4, 8) or (−5, 9) — the first trip by the
  Beastmaster's fare (a tolled step as built: 5,000 gold above the floor), the later ones by a potion (C); the
  salmon fished once the fishing holder is 40, until then bought on the exchange under the market's rules (the ask
  at most 1.25 × the median, at least 3 trades, the purse).
- **That purchase is Alex's exception of 12-02** to "nothing is bought for potions, food or their ingredients": the
  salmon of this recipe, nothing else.
- The trip's fare is not held back by a wanted rune's reserve (`partyGold`): of the two the fare is paid first.
- Each step's why says for which raid, the stock held and the window it is for. The need asks nothing of
  `stage.json`'s `potions`.

## C. The potion as the way in
- `reach`: a place on restricted tiles has two ways in — its conditional transition (the fare) and an item whose
  `teleport` lands on one of its tiles (`enchanted_potion` → map 715): the item in the bag, a `use` from anywhere
  (the bags' action), then the walk on the restricted tiles; the way out is the free transition. No other teleport
  is used: the recall and the forest bank potions stay parked (045's A).
- The potion is the way where the stock pays the whole trip (a party's: every member's entry); else the fare,
  within its rules.
- A raid's step: each member's take holds its entry's potion and its ways back — the window's expected losses at
  the plan's p, one at least, three at most, the stock shared — in the fare's place. A lost fight: the member wakes
  at (0, 0) and uses a spare at once; with none in its bag, one from the bank; with none there, the fare within
  `config.raidGold`, else the step ends for all, no block (as built).
- **`config.raidGold` defaults to 0** (it was 30,000): no entry is paid by the fare unless Alex opens the purse.
  With no potion for an entry and the purse at 0 the raid waits: "… waits: 3 Enchanted Potion an entry, N held".
- The pull counts the `use` and the walk from (−5, 9) in the place of the way to the Beastmaster.
- The gatherer's trip takes the same way: a potion when one is held beyond the party's next window, else the fare.
- A potion used as a way is a `spend` record (`what` `way`, the code, for which step).
- The fake: `use` of an item with `teleport` moves the character to that map and consumes it; a restricted tile
  stays refused to a walk from outside.

## D. Housekeeping
- `CLAUDE.md`, the working rules: a scratch worktree lives under `D:\Temp`; a link to the project's `node_modules`
  is removed as a link (`cmd /c rmdir <link>`) before its tree is deleted — never a recursive delete through a
  junction (071's incident: the project's `node_modules` stood empty for three minutes under the live service).

## Rules
- `stage.json` is the planning chat's: not edited; the proofs use a scratch copy (stage 4: `party.third` Fourth,
  `party.raids` `enchanted_fairy`). The chat lists the raid after this task's report.
- No request to the game (069's `api\*.json` serve for the raid's read). The live World from a copy of
  `.ammo/storage.db` and its `-wal` made in `D:\Temp` (never opened in place; `ammo:v1:token` never printed, logged
  or copied further).
- Not this task's: brewing the raid's fight potions back (the Greater Health's eggs) — it waits for the first
  window's count; the general teleports.
- If A cannot be built without changing what a fight alone's plan returns, or C needs 045's A (a bag kept through
  every reset, the walks' prices), say so and stop on that part; the others go on. B without C still stands: the
  potions wait in the bank.

## The proof
1. Checks and scenarios, red before the change (show it):
   - A, on a fixture of the live World (two aura runes held, Greater Health ×18): the priestess's step — its plan,
     its potions a win, each member's take, an entry's kills — before and after; a party that is under the floor
     without a potion still wears it; with the raid listed the 18 Greater Health are out of the boss's pool, with
     none listed they are priced only. Every recorded plan of a fight alone as before.
   - B: the need opens with the raid listed and the stock under 7 — the tolled trip (the fare ahead of the rune's
     reserve), the salmon's `market` step (a `wanted` line where the purse or the rules refuse it), the brew — and
     closes at 13; no raid listed: no need; with a potion held the gatherer's trip goes by it.
   - C, scenario `raid-potion`: the pull, three `use`, the three on the tile before the opening, a lost fight, a
     spare used at (0, 0), back on the tile, the step goes on; spares, bank and purse empty: the step ends, no
     block; before the window with no potion and the purse at 0: the raid waits and says so; the purse opened to
     15,000: the fare as 071 built it.
2. The live plan lines from a zero-call scratch service on the live World (the copy named) with the scratch stage:
   - the brewer's need and its steps with their whys, in today's bank;
   - the priestess's party line as it stands (the rune's wait), and with the second rune laid in: p, the potions a
     win and the kills an entry, against 071's plan for the same bank;
   - the raid's line with a window assumed open: p, the damage a won fight, each member's set, rune and take, and
     how many fights the Greater Health pays — in today's bank (one aura rune), with the second rune laid in, and
     with no Greater Health; with 13 Enchanted Potions laid in: the takes and the way.
3. The gate: `npm run typecheck`, `npm run check` whole, a UI build into a temp directory if the page changes; the
   reference follows: `docs/arch/planner/party.md`, `docs/arch/planner/money.md`, `docs/arch/planner/needs.md`,
   `docs/arch/planner/core.md` (the switches: `raidGold`), `docs/arch/runner.md`, `docs/arch/fight.md`,
   `docs/journal.md`, `docs/arch/checks.md` or `checks-party.md`, `docs/arch/scenarios.md`, `CLAUDE.md`;
   `check-docs` green.
4. Commits, staged by path, pushed to `origin/rework`: `Rework notes` (the planning chat's files where they differ
   from `HEAD`), then `072: the raid's way in` (this task with it).

## Report
`tasks/072-raid-way-in.report.md`, **at most 60 lines**: Summary (A to D as built, or where it stopped; the raid's
verdict in today's bank with one and with two aura runes, with and without Greater Health; the priestess's plan
before and after; the checks red and green; the gate's line; **restart needed: yes**) · Decisions for Alex · How
Alex verifies (after the restart: Third's trip — the fare's `spend`, the mushrooms, the salmon's purchase, the brew,
the potions banked; after the stage's line: the Season card's next opening, the pull, the three `use`, the first
`party` records with the stacks before and after) · Files.
