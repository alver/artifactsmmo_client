# 064 — The crafts' roads: what a level of each gear craft costs from 31 to 40, and how the board pays it (read-only)

Read first: `docs/arch/planner/training.md`, `docs/arch/planner/money.md` ("The market: a need may be bought",
"Bought where gold is faster"), `docs/arch/planner/events.md`, `docs/arch/planner/tasks.md` ("Coins a bill lacks"),
`docs/arch/data.md` (the board's reads), `tasks/063-full-bank-trainings.report.md` (D1, its first decision),
`tasks/040-gold.report.md` (the sell orders, not built), `docs/season-plan.md` (§ 4, stage 3: "the crafts' stage";
§ 8, packages 3 and 8), `src/plan/xp.ts` (`craftXp`, `recycleReturn`, `autoRecyclable`).

## Why
Stage 3 is the crafts' stage (the plan's package 3). The board's medians at a top fighter of 41–45 are weaponcrafting
32, gearcrafting 36, jewelrycrafting 35; at 46–50 they are 38 / 41 / 39. Ours stand at 31 / 33 / 35 with the fighters
at 44 and 43; from about 47 a fighter wants a level-40 weapon and the lanes want mithril tools: weaponcrafting 40.
Weaponcrafting has stood at 31 since 11-29: the picker's best road prices 31 → 35 at about 1,519 hours (063), so the
stage's number is held at 31 until this table exists. Before anything is built the planning chat needs to know which
recipes carry each craft to 40, what a level costs by each way of paying, and what the board's crafters did — as
task 040 did for gold and 060 for food. Nothing is built here.

## What is (12-01, the planning chat's reading — check it, do not take it)
- `craftXp`: a tier base by the item's level, × a multiplier that grows with the count of ingredients, zero once the
  skill is more than 10 levels above the item. So weaponcrafting 31 is paid only by recipes of level 25 and 30.
- Every such weapon recipe takes one of: a jasper crystal (Dreadful Staff, Skull Wand; the Greater Dreadful Staff
  through its Dreadful Staff), a magical cure (Vampire Bow, the gold tools, the Golden Gloves) — 8 tasks coins each —
  obsidian bars (Obsidian Battleaxe, 7), or an event's drop. **The only ones with no coin and no obsidian are an
  event's**: Gold Sword and Perfect Bow (2 demon horns, 1 in 10 at the Portal's demon), Elderwood Staff (4 lizard
  skins, 1 in 10 at the Bandit Camp's lizard).
- Gearcrafting: the Snakeskin Legs Armor (25) pays to 35 only. Past it, level 30 with no coin and no event's drop:
  Royal Skeleton Pants and Helmet (a skeleton piece inside each). Jewelrycrafting from 35: Gold Ring and Royal
  Skeleton Ring, no coin, no event.
- The board, `logs/board/derived/summary.json`, 11-22 → 12-01 — 29 characters moved weaponcrafting, three ways:
  - **the day's offering**: about 9–10k XP at 40 on a day the altar names weaponcrafting (12-01: br_lemes/br1,
    Turbofish/Dorothy, Big_Shark/IronMan, Trobyss/Higgs, aropan/Arkforge; ours, Second, 5.3k at 31);
  - **a drip of 8–39k a day**: krolov/Karina (combat 22: weaponcrafting 30 → 36, gearcrafting 31 → 40,
    jewelrycrafting 30 → 40 in nine days), Grewaa/JeanMichel (30 → 36, 31 → 37, 31 → 40), joamus/Leonidas (32 → 35);
  - **one batch in a day**: br_lemes/br1 241k on 11-29 (31 → 40; woodcutting 142k the same day), Turbofish/Dorothy
    148k on 11-28 (35 → 40), Alrick00/Astrid 143k on 11-30 (35 → 40), Elemental/Ron 145k on 11-23 (35 → 40),
    hunter2/Jaheira 116k, _zero_/Zero 50k and 105k on two days. The other crafts alike: Alrick00/Josh gearcrafting
    103k on 11-29 (36 → 40), Alrick00/Thelebos jewelrycrafting 115k on 12-01 (36 → 40), TheCarriedOne/Carried_B1
    269k in a day.
  - Before a batch the whole fleet stood at the events: br_lemes's five at the demon on 11-24, 11-25 and 11-27 (2–4
    h each a day) and at the bandit lizard on 11-26; Alrick00's five at the demon on 11-24, three on 11-25 (6 h two of
    them), at the bandit lizard on 11-26, 11-28, 11-29.
  - In most fleets one character holds all three crafts, often a fighter (br1 at combat 43, Dorothy 46, Astrid 46).
- Ours over the same days: Second weaponcrafting 20 → 31 (154k), Third gearcrafting 23 → 33 (176k), Fourth
  jewelrycrafting 21 → 35 (233k): by XP among the board's first movers; the levels are lower.
- The exchange's book at 12:22 UTC (`logs/market/2026-12-01.jsonl`), lowest ask (units on sale): gold bar 11 (443),
  snake hide 5 (146), wolf bone 29 (987), spider leg 28 (836), ogre eye 5 (133), red cloth 16 (113), skeleton skull 1
  (1,915), dead wood plank 99 (295), owlbear hair 41 (227), vampire blood 135 (129), lizard eye 175 (146), cyclops
  eye 56 (15), skeleton pants 254 (29). **Not on sale**: demon horn, lizard skin, imp tail, obsidian, the crystals,
  the cure, owlbear claw. Trained pieces on sale: Gold Ring 1,198, Royal Skeleton Ring 1,600, Royal Skeleton Pants
  1,800, Elderwood Staff 1,591, Greater Dreadful Staff 1,499, Snakeskin Legs Armor 102.
- The engine: an event is attended only for open demand, and the picker drops a recipe whose event's drop is neither
  up nor banked (063, D1). With weaponcrafting at its number nothing asks for a horn: the demon comes and nobody goes.

## A. The board's crafters, from the raw reads
`logs/board/<day>/<hh>00Z/acc-<account>-characters.json.gz` (the characters with their bags) and
`acc-<account>-achievements-1.json.gz`. For every character whose weaponcrafting, gearcrafting or jewelrycrafting
rose between 30 and 41 in the reads:
- each interval that holds the craft's XP: the XP, what the bag held at the read before and after (materials and
  products, codes and counts), the account's achievement counters that moved in it;
- from it the recipe trained on: named where the bag shows it or the XP divides by a recipe's `craftXp` at that
  level, "not seen" where neither does;
- for the batches of a day (the names above and any other of 80k or more): the fleet's days before it — hours by
  monster (the events' monsters apart), the mining and woodcutting XP (bars, planks), who brought what;
- for the drips (Karina, JeanMichel, Leonidas, automode/daemon 33 → 48, Myoto/Grumpy 34 → 41): XP a day, the recipe,
  the account's tasks a day.

One table: craft × band (31–35, 35–40) → the recipes seen, the characters on each (named), and the way it was paid.

## B. Our roads, recipe by recipe
For each craft at its holder's level today (Second 31, Third 33, Fourth 35) and at every level up to 40 where the
set of paying recipes changes: a row a recipe that pays XP there —
- XP a run (`craftXp`), runs a level, what a recycle gives back (and whether the engine recycles it: a crystal
  inside means it does not — where the made pieces go then);
- its bill, each material by where it comes from today: the bank's stock (a copy of the live World), a lane's bars
  and planks (the holder's hours), a worker's kill (who, its seconds a win as the step is sent, the drop: hours),
  the exchange (the ask, the units on sale at a fair price, the reference), a merchant (gold), the Tasks Trader
  (coins a run), an event's drop (C);
- **three columns that are not added up**: worker-hours a level, gold a level, tasks coins a level; beside them the
  engine's own price of that level (`train.ts`'s rate), and the coins as hours at the fleet's measured tasks a day.

Sorted by worker-hours within a craft and band; the three cheapest of each named above the table.

## C. The events as a source
- From the journal's `event` records since 11-21, for the Portal (the demon), the Bandit Camp and any other event
  whose drop a recipe of B takes: visits, the mean gap, the minutes up a day.
- Who of ours is admitted to each event's monster today (win rate, seconds a win, the set), the XP it gives each,
  the drops an event-hour: with the workers alone, with all five. From it: runs, and craft XP, a visit and a day.
- What an event-hour costs a fighter: its XP pick's XP an hour beside it.
- The board: an account's hours a day at the demon and the bandit lizard against the minutes those events were up
  by our own journal. Where they stand longer than the calendar gives: what the game's public documentation says
  about opening an event (who may, with what, at what price), and the gems this account holds. Nothing is spent.

## D. The offerings
- From our journal since 11-19: a day a row — the two skills the altar named, what each of ours handed in and the
  XP paid. How often each gear craft came up; the XP as a share of the holder's level; what its bracket asked.
- The board on the days weaponcrafting was named: the XP of the crafters at 35–41.

## E. What the engine does not do
A line each, with what it would bring by B's and C's numbers: no stock taken at an event for a training (the
events' demand, 063's D1); a trained piece with a crystal inside neither recycled nor sold; nothing sold on the
exchange (the trained pieces' asks above and their trades of 7 days: the gold a level they would give back); a
training's kill never a fighter's (`TRAIN_HUNT`).

## F. The proposal
- For each craft the road to the stage's number and on to 40: the recipes, who brings what, the hours, gold and
  coins, the days; the numbers `stage.json` should carry for stages 3 and 4.
- At most three engine changes, ranked by craft XP a day gained, each with its size and what it risks.
- What is Alex's to decide, a line each: gold, coins, gems, a fighter's hour at an event at 0 XP, selling.

## Rules
- Read-only: nothing under `src/`, `scripts/`, `docs/arch/` or `stage.json` changes; scratch scripts and data go to
  `D:\Temp\ammo-064`. It runs in a second session beside task 065, which changes the engine in the same working
  tree: touch none of its files.
- The live World from a copy of `.ammo/storage.db` and its `-wal` made in `D:\Temp` (never opened in place;
  `ammo:v1:token` never printed, logged or copied further), or a zero-call scratch service on it.
- Requests allowed: the exchange's public trade history (`GET /grandexchange/history/{code}`) for the materials and
  products of B's recipes, once a code, 80 requests at most, a second apart; the game's public documentation.
  Nothing else is asked of the game.
- A number the data cannot give is named as missing; an estimate says that it is one. Every line about the board
  carries its count and named characters.

## Report
`tasks/064-crafts-roads.report.md`, **at most 80 lines**, the tables in it (the long ones as files in
`docs/strategy/064/`, named in the report): Summary (the cheapest road a craft, the board's way in three lines, **no
restart**) · A to E · F · Decisions for Alex · How Alex verifies · Files. Its row in `docs/tasks.md`, added just
before the commit; one commit, `064: the crafts' roads` (this task, the report, `docs/strategy/064/`, the row),
staged by path — if `docs/tasks.md` holds another task's uncommitted row, stage only your own.
