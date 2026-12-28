# 138 — The dragons' pieces: a piece the stage asks made, the cape off the market, the baby dragon as the board kills it

**draconic_harvest (4 points) went on stage 5's `achievements` on 12-28 14:03 UTC. It is the fleet's long row: 195
Dragon Bones, 8 Baby Red Dragon Scales and 98 Red Dragon Scales are left, and the Sun's keys come off the same baby
dragon (40 kills a key). Fifth took the baby dragon at once and kills 44 an hour there, where the board's heroes kill
65–90. Three hours after the listing Enchanter Pants — on `pieces` since 12-24, worn by the board at both dragons,
136's first line — is still "not asked by the road", though two of them lack only 4 Full Moon Vampire Capes (60 gold
each on the exchange) and 16 Magical Planks (their wood is banked). This task gives the stage a line that has a listed
piece made, lets a piece's leaf that is an event's drop be bought under a `bids` line while its event is down, and says
what the baby dragon's hour is with each piece the board wears there. A cap: three hours — B and C whole, then A as far
as the cap goes (it is read-only and may end in a second run). An engine change: a restart (Alex's), not inside
20:30–22:30 UTC, nor in the two hours before a Sun window (Mon, Wed, Fri 21:00 UTC).**

Read first: `tasks/136-…report.md` (C: the Red Dragon's table and "the lines"), `docs/arch/planner/needs.md` (the
works, the candidates, event drops), `docs/arch/planner/stage.md` (a stage's fields, the Stage card),
`docs/arch/planner/bids.md` (a bid's need, an offer), `docs/arch/planner/money.md` (the buy step's rules),
`docs/arch/planner/food.md` (a kill's belt), `docs/strategy/111/board.md` (rows 16 and 350–357: the baby dragon),
`logs/board/counters/intervals.csv` (the leaders' kills, uses and rests an interval).

## Why
- **The measure** (the journal of 12-28, run `u30n`: the six steps `ach:draconic_harvest:0@Fifth#1`–`#6`, 121 fights,
  120 wins): 20 kills a step in 1,305–2,193 s, so 33–55 kills an hour, 44 over the six. Of a step: fight 719–977 s
  (36–49 s a fight), rest 275–918 s (15–18 rests), eat 30–57 s, walk 120–275 s. The take is the bank's old food,
  107–115 units a step (Cooked Porkchop 225 HP, Cheese 150, Cooked Wolf Meat 200, Cooked Salmon 400); what it does not
  cover is rested. A reading: a win costs 1,100–1,450 HP of Fifth's 1,940. The set: Adamantite Sword, Enchanted Rune,
  Fire Shield, Corrupted Crown, Royal Skeleton Armor, White Knight Pants, Adamantite Boots, Mithril Ring ×2, Heart
  Amulet, New Year's Star; no potion (`alone.baby_red_dragon` allows Fire Res; the 145 banked are the Red Dragon's
  stock). The why: "wins 96% of fights, 80 s a win". First is on its monsters task, not at the dragon.
- **The board at the baby dragon** (`intervals.csv`: intervals of 100 kills or more, 95% of them baby dragons; 68 of
  six accounts): uaprsf's five 67–80 kills an hour (the best 190 in two hours) on 1.0–1.2 `use` actions and 0.55–0.73
  rests a kill; Fox___/Fox_2 66 (171) on 0.96 and 0.46; hunter2 83–89; TheCarriedOne 70–91; Turbofish/Dorothy 63, no
  rest. In all (`totals.csv`): uaprsf 17,952 baby dragons and 1,103 Red Dragons, Fox___ 5,020 and 760, Turbofish 2,293
  and 579. Their sets there (`board.md`): Desert Whip or Adamantite Sword, Fire Shield, Desert Wrap, Mesh or
  Skullforged Armor, Skullforged or Enchanter Pants, a Greater Lifesteal, Enchanted or Healing Rune.
- **Enchanter Pants.** Gearcrafting 35 (Third 50): 8 Magical Planks, 2 Demon Horns, 3 Cursed Books, 4 Owlbear Claws,
  2 Full Moon Vampire Capes, 1 Prime Fabric. Banked on 12-28 00:00 UTC: Demon Horn 67, Cursed Book 586, Owlbear Claw
  854, Prime Fabric 2; no plank, no cape; Dead Wood 3,442 and Magic Wood 1,748 (a plank takes 4 and 6, woodcutting 35:
  Second 50). The cape is the Full Moon's drop (1 in 12); the exchange at 16:58 UTC holds 442 in 5 orders, 188 of them
  at 60 gold. Stage 5 `offers` the cape (min 45): the fleet sold its own.
  - 136's C: with two pants First takes the Red Dragon on 1 Fire Res a win alone (44 kills a spawn, 33 before on 1 + 7
    Greater Health); First and Fifth ≈ 81 a spawn against 71.
  - The status of 12-28 17:04 UTC (run `vmix`, `4b552dc`): `enchanter_pants`: `"asked": []`, `"waits": "not asked by
    the road"`; the same for a second `adamantite_sword`. 136's report expected the listing to ask it ("its parent then
    asks the set's pieces").
- **The chat plans by the board** (Alex, 12-22: watch the leaders and copy; 12-27: the board is read first). A piece
  the board wears where the fleet fights must be makeable by a line of the stage, whatever the works' own prices say —
  as `buy` already brings a piece that is on sale.

## Where this starts
The top of `origin/rework` (`4b552dc`, 137) — name it.

## The change
- **A. Say first (read-only), on the live World** with stage 5 as it is:
  - Why no work asks Enchanter Pants for First or Fifth today — the rule that drops it, in a paragraph (work (b)'s
    monster and its price; "at most one need an objective"; the candidate's bill, the cape being an event's drop with
    its event down; the Red Dragon no monster of the road while its event is down).
  - The baby dragon for First and Fifth today: admitted or not and why; p, seconds a fight, HP lost a win, kills an
    hour as the step runs it (the take, the rests) — beside the journal's 44.
  - Then each piece the board wears there and the fleet lacks, added alone, and the best few together (as 136's C did
    for the Red Dragon): Enchanter Pants, Desert Wrap (2 on sale at 40,000), Desert Whip, Skullforged Pants and Armor,
    Mesh Armor, Red Dragon Legs Armor, Adamantite Platebody, Adamantite Ring, Dust Amulet, Sandwhisper Codex, Greater
    Lifesteal Rune, Greater Healing Rune, Medic Armor, Altar Totem. For each: kills an hour, HP a win, its bill from
    what is held, what is locked, the exchange's ask where one stands (`logs/market/2026-12-28.jsonl`).
  - The answer the chat needs: the pieces for B's line in the order of kills an hour gained per hour or gold of
    getting — for the baby dragon and, from 136's table, the Red Dragon; and whether First belongs at the baby dragon
    beside Fifth.
- **B. A piece the stage asks made.** A stage field (name it; `make` is the chat's word): `{ "<wearable>": { "count":
  <copies> } }` — a listed piece the fleet makes up to that count, worn and banked together, though no work asks it.
  - Its parent is a piece's (`gear:<code>`): the copies the count lacks, less those in flight; crafted by its craft's
    holder; its leaves ranked as a listed piece's that a capped fighter's objective asks. Say the score it gets and why.
    It never passes a raid's kit or keys, a spawn's stock or a dated work.
  - The made piece goes to the bank; every solve then takes it or leaves it, as any banked piece.
  - The Stage card's row says that the stage asks it, for how many, and what it waits for.
  - Left out and named: a code that is no wearable or not on `pieces`, a count that is no whole number from 1, a piece
    with no recipe ("… (no recipe: `buy` it)").
- **C. The cape off the market.** A listed piece's leaf that is an event's drop, its event down, is bought by the buy
  step where the stage's `bids` lists the code: a fair ask at the line's `max` at most is bought now, up to the line's
  `count` — the rule of a listed objective's leaf (`MarketNeed.bid`, the Lava Fish). No ask under `max`: a bid, as
  today. An `offers` line sells no unit an open piece asks: show that it holds ("not offered — a need asks N").
  - Expected on the live World with `"make": { "enchanter_pants": { "count": 2 } }` and `"bids": {
    "full_moon_vampire_cape": { "max": 100, "count": 4 } }`: 4 capes bought (≈ 240 gold), 16 Magical Planks made by
    Second from the banked wood, two Enchanter Pants crafted by Third and banked. Say the hours, who then wears them at
    the baby dragon and at the Red Dragon, and the kills an hour before and after.
- **D. Say, and repair if it is a line or two:** the game's 486 ("An action is already in progress for this character",
  6 retries) blocked `src:tasks_coin@Fifth` for six hours on 12-28 12:22 UTC (a `pause`, a `block`, strike 1), three
  minutes before the Gemstone Merchant's trip took Fifth. Where the 486 came from, and whether such an answer may block
  a raid's pull or an event's trip the same way.
- No request to the game beyond what the service already makes; no poll added.

## Rules
- **No request to the game.** The live World: `logs/world/2026-12-28.json`, or a copy of `.ammo/storage.db` and its
  `-wal` in `D:\Temp\ammo-138` (never opened in place; `ammo:v1:token` never printed, logged or copied further);
  deleted at the end.
- `stage.json` is read, not edited (the chat's): the checks use fixtures of their own. No whole-road run. `decide()`
  stays pure on the World; gear comes from the bank only.

## Proof
1. The stage's check, red on the start: the new field read, each left-out named; a stage without it decides as before.
2. A scenario on the fake, red on the start: a listed piece no work asks, the field's count 2, its bill short of an
   event's drop (the event down, 10 on sale under the `bids` line's `max`) and of a plank whose wood is banked — the
   drop bought once (4 units), the planks made, two pieces crafted and banked, none made past the count. Without the
   `bids` line it waits for the event and says so. With the drop on `offers`: not offered while the piece asks it.
3. On the 12-28 World with the two lines above: the decisions that follow — who buys, who makes the planks, who crafts,
   and where they stand against the dated works (a raid's kit is not passed).
4. `s9-decisions --compare`: say every row that moves and why. The gate; the reference follows:
   `docs/arch/planner/stage.md`, `needs.md`, `bids.md`; `check-docs` green.

## The report
`tasks/138-a-piece-the-stage-asks-made.report.md`, its row in `docs/tasks.md`: A — the rule that dropped the pants,
the baby dragon's table and the pieces in order; B — the field's name and the lines for the chat; C — what the live
World buys and makes, the hours; D; what was left; whether a restart is needed.
