# 132 — More than one party at a raid

**The raids' windows have shrunk to minutes and one party of ours makes 6 wins in the Sun's and 3 in the Fairy's; the one
account that still makes twice that fights with several parties at once. This task finds how many parties our five can
field above the floor at each raid and makes the raid's step field them. After 131 (the `fleet` copy runs one task at a
time). A cap: four hours — A is read-only and is said first; if B does not fit, A and what B needs are the report. An engine
change: a restart (Alex's), not inside 20:30–22:30 UTC. Live before Mon 12-28 20:00 UTC it doubles Monday's window.**

Read first: `docs/arch/planner/party.md` (the raid's party, `raidParty`, `raidStock`, `raidKept`, the kit, `raidThird`);
`docs/arch/planner/needs.md` (the raid's way in and kit, `keyWants`); `docs/arch/runner.md` (the runner and the raid);
`tasks/128-the-sun-the-key-the-search.report.md` (Say 1–3); `tasks/114-*.report.md` (the board at the Sun).

## Why
- **A window is minutes now.** The Sun's pool lasted 64 min on 12-14 (114), 27 on 12-23, **17 on 12-25**; the Fairy's 11
  min on 12-22, 8 min 15 s on 12-24 (the `raid` status records). A fight is 100 turns and a 162 s cooldown at the Sun (ours
  came 169–171 s apart), about 185 s apart at the Fairy: one party cannot make more than 6 and 3.
- **Ours, the first Sun window** (`logs/journal/2026-12-25.jsonl`, the `window` record of 22:32 UTC and the six `party`
  records 21:00:05–21:14:13): First, Fifth, Fourth; 6 fights, 6 won, 99,589 damage (15,728–17,050 a fight), 9 Sonnengott
  Coins and 3 bags by the claim of 21:27; potions Fire Res 6, Health Boost 12, Enhanced Health Splash 53, Health Splash
  116; 3 keys in. The Fairy on 12-24: 3 fights, 3 won, 11 coins.
- **The board** (`logs/board/derived/data.js`: `combat_kill:sonnengott` and `combat_kill:pixie` by read; the raw reads under
  `logs/board/<date>/`): on 12-25 brinko made 6, alverus (ours) 6, hunter2 5, Alrick00 5, aropan 4, br_lemes 4 — one party
  each — and **Turbofish 13**; 17 in the 27 min of 12-23. At the Fairy Turbofish made 12 on 12-22 and 9 on 12-24, every
  other account 2–4. The count is the account's, one a fight won, so Turbofish fights with two or three parties at once.
- **The bill at one party**: king_of_the_sun 6 of 100 — 16 more windows, to about 02-01 at three a week if they shrink no
  more (the season ends about 02-24); ultimate_rune 9 of 150 coins — as many; the queen 59 of 75 — 6 more windows. 12
  points hang on it. Two parties halve it and spend fewer keys in all (5 an entry for 8 windows against 3 for 16).

## Where this starts
The top of `origin/rework` after 131 — name it.

## The change
- **A. Read-only, said first.** For each listed raid, on a copy of the live World: every split of the five into parties
  (3+2, 2+2+1, 3+1+1, 2+1+1+1, five alone), each party solved as `raidParty` solves the one today — on the bank's gear and
  potions, no piece and no potion's unit counted twice across the parties, at the floor (`minWin`). The best split is the
  one with the most fights a window, every party above the floor; ties by the damage (the coins are ⌊damage ÷ 10,000⌋,
  25 a window at most). Third is combat 44: say what it can do, alone and as a second. As a reference, what Turbofish's
  five (Dorothy, Orchid, Myrtle, Turbofish, Jade) wear at their last reads and where they stand, and the kills a window by
  its characters if the board's counters show them (`logs/board/counters/`).
- **B. The raid's step fields the best split.** Each party its own `party` step with its lead, called to the tile ahead as
  today; each member its way in (the Sun: a key each — 5 an entry for five — and the ways back, `keyWants`); the kit and
  `raidStock` sized for all the parties' fights of a window; `raidKept` keeps all of it from the bosses; a party whose kit
  runs short ends alone (`kitShort`), the others go on. A lost fight or a brake ends that party, not the raid.
- **C. A stage line caps it**: `party.raidParties` (a number; absent: the best split; 1: one party as today) and
  `party.raidThird` stays the trio's third when one trio is all that passes. `docs/arch/planner/stage.md` says it.
- **D. The window's record counts the claim**: 12-25's `window` record says `"coins": 0, "bags": 0` though the claim of
  21:27 ("Raid God of the Sun rewards") brought 9 coins and 3 bags; the record is written after the claim or amended by it.

## Rules
- **No request to the game.** The live World from a copy of `.ammo/storage.db` and its `-wal` in `D:\Temp\ammo-132` (never
  opened in place; `ammo:v1:token` never printed, logged or copied further); deleted at the end. `stage.json` and the stored
  config are not edited.
- No whole-road run (no outlook, no `check -- planner`). The raid's own search (114's `kit.mts`) only where a party of the
  split is under the floor on the plan and a slot search may lift it; say its minutes.
- The planner and the executor judge each party's fight on the same set at the same floor (`exec.ts fightSetFor`).
- One party is today's behaviour, byte for byte, when `party.raidParties` is 1.

## Proof
1. `check-raid-parties` (new), red on the start: on the copy the Sun's and the Fairy's best splits, each party's members,
   lead, win rate, potions a fight; no unit of a potion and no piece in two parties.
2. A scenario on the fake: two parties at one raid in one window — both fight from the open to the pool's end, the wins
   are counted for both, a party that loses or runs dry ends alone, the keys and the ways back are spent by member.
3. `check-sun-keys`, the raid's scenarios of 128: green, or say what moved. `s9-decisions --compare`. The gate.

## Say
- For each raid: the split chosen, every party's members, win rate, damage a fight, potions a fight; the fights and the
  coins a window expected at 17 min (the Sun) and 8 min (the Fairy); the keys an entry.
- The kit a window against the stock: what must be brewed, gathered or bought more and by whom (the algae, the Lava Fish
  behind the door, the Maple Sap), and whether it is in hand for Mon 12-28.
- The dates with it: king_of_the_sun, ultimate_rune, the queen.
- What a third party would need that the bank does not hold (a piece, a potion), if two is where it stops.

## The report
`tasks/132-more-than-one-party-at-a-raid.report.md`, its row in `docs/tasks.md`: A's table first; what B changed or what it
still needs; whether a restart is needed; the stage's lines for the chat.
