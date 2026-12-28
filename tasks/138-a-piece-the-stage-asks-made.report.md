# 138 — The dragons' pieces: the report

Start: `e273f5e` (the top of `rework` when the task began: `4b552dc`, 137, plus the chat's notes). B, C and D are in; A is the
study below, done in this run.

The live World is the snapshot of 12-28 00:00 UTC (`scripts/fixtures/world-2026-12-28-0000.json`, the same day as
`logs/world/2026-12-28.json`). Stage 5 is taken as the file stands now: draconic_harvest on `achievements`, `spawns` empty. No request
was made to the game, and no storage copy was needed. `stage.json` was read, not edited.

## A — why the pants were not asked, and the baby dragon

### The rule that dropped Enchanter Pants
Three rules drop the pants for First and Fifth, and a fourth would stop them anyway:
- **The ten-level window.** The pants are level 35. First and Fifth are 50. A piece more than ten levels under a fighter is a fight
  candidate only where its slot has nothing inside the ten levels (`gear.ts candidatesOf`). The legs slot has Mithril Platelegs and
  White Knight Pants (40). So the pants are no fight candidate of either fighter: only a wall's candidate. Third (45) has them as a
  candidate, but Third is a worker, and a worker has no fight works.
- **Work (b), the baby dragon.** First and Fifth are admitted, so H0 is finite. For the 203 Dragon Bones (20 kills a bone) it is 83 h
  for Fifth (74 s a kill, measured) and 339 h for First. A need takes the least G + H1 set of the fighter's fight candidates, at most
  one need an objective. The pants are not among those candidates. Even if they were, their G is 42.7 h: the two capes are the Full
  Moon's drop, their event is down, and the bill waits for the event's calendar. Against that they save under 1 h at the baby dragon
  (Fifth 58.4 → 58.9 kills an hour, below). G + H1 ≈ 125 h > H0 83 h, so no need.
- **Work (b), the Red Dragon.** Its event (small_becomes_great) is down, so nobody of ours is admitted and H0 is ∞. The need then takes
  Fifth's cheapest set of its fight candidates: Mithril Helm and Mithril Boots (G 152 h, H1 1,069 h). The pants are not a candidate there
  either.
- **Work (f), a listed piece needing an event's drop.** It asks one copy for the first fighter the piece is a candidate of. That is
  nobody (the window again).
- A second Adamantite Sword is "not asked by the road" the same way: no work's cheapest set takes it.

### The baby dragon today (the 12-28 World)
- Both are admitted, at the full solve: First p 0.983, Fifth p 0.970.
- How the numbers are taken: "run" is the kills an hour as the step runs them. Potions are drunk, not priced at their brewing. The
  fighter eats its share of the bank's food (`fedPlan`) and rests past it. "Priced" is the planner's figure, the potion's chain included.

| | set (the solve's) | s a fight | HP lost a win | potions a win | run kills/h | resting only | priced |
|---|---|---|---|---|---|---|---|
| First | Moonlight Staff, Healing Rune, Fire Shield, Mithril Helm/Platebody/Platelegs, Adamantite Boots, Mithril Ring ×2, Greater Dreadful Amulet, the star | 58 (29 turns) | 1,454 of 1,750 | 1 Fire Res | **28.4** (Cooked Salmon 3.1 a win) | 24.5 | 4.7 |
| Fifth | Moonlight Staff, Enchanted Rune, Fire Shield, Corrupted Crown, Mithril Platebody/Platelegs, Adamantite Boots, Mithril Ring ×2, Heart Amulet, the star | 52 (26 turns) | 1,901 of 2,060 | none | **58.4** (Cooked Salmon 4.9 a win) | 23.5 | 48.8 |

- The journal's 44 (Fifth, run `u30n`) sits between the model's fed 58 and its resting 24: Fifth's take of old food covered part of
  each step and it rested the rest (15–18 rests a step). The measured mean (74 s a kill) is the planner's figure for Fifth now.
- First on 1 Fire Res a win is half Fifth's pace. The bank's food is shared by the burn, and First's loss a win is near its whole HP.

### Each piece the board wears there, added alone
One copy in the bank (two rings). First and Fifth are each solved on the whole bank. The gain is the sum of their run kills an hour.

| piece | worn by | First / Fifth run kills/h | HP lost a win (the wearer's) | gain | its bill from what is held; locked | ask (12-28) |
|---|---|---|---|---|---|---|
| Medic Armor | both | 30.6 / 63.6 (p 1.000) | First 1,459 of 1,950, Fifth 1,910 of 2,260 | **+7.4** | gearcrafting 50 (Third); G 88.6 h. Locked: Solar Desert Scorpion Tail (another layer), Fire Dust (no source, none on sale); Red Dragon Scale, Fennec Tail, Fire Crystal 0 held | none |
| Altar Totem | both | 31.5 / 61.4 | 1,193 of 1,750; 1,636 of 2,060 | **+6.1** | no recipe | none |
| Sandwhisper Codex | both | 30.2 / 61.4 | 1,592 of 2,035; 1,838 of 2,260 | +4.8 | no recipe | none |
| Dust Amulet | First | 31.8 / 58.4 | 1,381 of 1,860 | +3.5 | jewelrycrafting 50 (Fourth); G 72.7 h. Locked: Duskworm Skin (another layer); Fennec Ear, Golden Dust 0 held | none |
| Greater Healing Rune | First | 31.2 / 58.4 | 1,191 of 1,750 | +2.9 | 100 Sandwhisper Coins at the trader (the Empress's farm) | none |
| Desert Whip | Fifth | 28.0 / 60.9 | 1,628 of 1,940 | +2.0 | weaponcrafting 50 (Second). Locked: Duskworm Skin, Solar Desert Scorpion Tail (another layer) | none |
| Desert Wrap | First | 29.7 / 58.4 | 1,401 of 1,750 | +1.3 | no recipe | 1 at 40,000 at 00:00; none at the day's last read |
| Red Dragon Legs Armor | First | 29.1 / 58.4 | 1,560 of 1,885 | +0.7 | gearcrafting 50; G 89.6 h (a Red Dragon Scale: its calendar) | none |
| **Enchanter Pants** | Fifth | 27.9 / 58.9 | 1,740 of 2,010 | **+0.5** (Fifth) | gearcrafting 35 (Third); G 42.7 h by the Full Moon, **≈ 0.5 h and 240 gold with B and C** | capes: 188 at 60 |
| Skullforged Pants, Skullforged Armor, Mesh Armor, Adamantite Platebody, Adamantite Ring ×2, Greater Lifesteal Rune | nobody | — | — | 0 | Skullforged: Adventurer Skull (another layer); Mesh: 10 Mithril Bar; Platebody: Adventurer Skull, Golden Dust | none |

- Medic Armor, the Totem, the Codex and the Dust Amulet together: First **59.4** on no potion (p 0.998), Fifth **64.2**, so 124
  kills an hour (today 87). This is First solved first and Fifth on what First leaves, two copies of each. With Medic Armor and the
  Totem alone: First 32.9 (p 0.823), Fifth 61.4, so 94.
- The board's heroes make 65–90 an hour there. The model's Fifth reaches 64 with the four.

### The answer for the chat
**The pieces, by kills an hour gained per hour (or gold) of getting.** Getting first: a piece no route of ours can get has no
rate, however large its gain.
1. **Enchanter Pants ×2: +10 a Red Dragon spawn for ≈ 0.5 h and 240 gold of getting** (with B and C).
   - At the baby dragon it adds +0.5 for Fifth, nearly nothing.
   - At the Red Dragon (136's C) it is the step to one potion a win: First 33 → 44 on 1 Fire Res alone, First and Fifth 71 → 81 a
     spawn.
   - The lines are in B.
2. **Greater Healing Rune: +2.9 here (First), +5 a hero at the Red Dragon (136), for 100 Sandwhisper Coins.** The coins come from
   the Empress's farm, so its getting is the farm's hours, not gold. Next after the pants once the coins are banked: a `buy`/trader
   line, not `make`.
3. **Red Dragon Legs Armor: +0.7 for ≈ 90 h** (a Red Dragon Scale: the spawn's calendar). Not worth a line.
4. **Desert Wrap: +1.3 for 40,000 gold** (one on sale at 00:00, none by the day's end). That is 0.03 kills an hour a thousand gold.
   Not worth it.
5. **Not to be had now** (gain alone, getting ∞):
   - **Medic Armor**: +7.4 here and +5 a spawn at the Red Dragon, the best single gain at both dragons. Locked by the Solar Desert
     Scorpion Tail (a layer no route of ours reaches) and Fire Dust (no source, none on sale). A `make` line would ask nothing and the
     Stage card would say so.
   - **Altar Totem** (+6.1; 136: banked after 12-30) and **Sandwhisper Codex** (+4.8): no recipe and none on sale. They come as drops.
   - **Dust Amulet**: +3.5 (First), and the piece that takes First off potions in the set of four. Locked by the Duskworm Skin.
   - **Desert Whip** (+2.0): locked by the Duskworm Skin and the tail.
- The rest (Skullforged, Mesh, Adamantite Platebody and Ring, Greater Lifesteal Rune) gain nothing.

**Does First belong at the baby dragon beside Fifth?** Not on today's gear.
- First makes 28 an hour there on a Fire Res a win, against Fifth's 58.
- First's loss is near its whole HP a win (1,454 of 1,750), so its hour is the bank's food and rests.
- With the four pieces above it reaches 59 on no potion. That is the set to aim at before sending a second hero there.
- Today First's hour is worth more on its own work: the corrupted crown's need, the gate's gathers. At the Red Dragon's spawn, First
  is the member the potions carry.

## B — a piece the stage asks made
**The field: `make`** — `"make": { "enchanter_pants": { "count": 2 } }` on a stage. The chat's lines for stage 5:

```json
"make": { "enchanter_pants": { "count": 2 } },
"bids": { …, "full_moon_vampire_cape": { "max": 100, "count": 4 } }
```

- **Read** by `stage.ts parseStages`. Left out and named:
  - a code that is no wearable ("5: make.copper_ore (not a wearable)");
  - a code not on the stage's `pieces` ("(not on the stage's pieces)");
  - a piece with no recipe ("5: make.desert_wrap (no recipe: `buy` it)");
  - a count that is no whole number from 1 ("(not a count)").
- **The need** (`gear.ts` work (h)): the copies the count lacks, one need "for the stage's make ×2", key `make:<code>`, no points.
  - What is held comes off: banked, worn, in a bag.
  - So do the copies the other works ask: a copy (a) or (b) asks counts once.
  - Its parent is the piece's `gear:<code>`, less the copies in flight. It is crafted by its craft's holder, a worker that is on
    (Third for the pants), and banked as any made piece. A fighter forges only what a fighter needs, so a line whose craft a fighter
    holds asks nothing and the card says so. Every solve then takes it or leaves it.
  - A leaf out of reach: no need, and the Stage card says why ("the stage's make ×2: Solar Desert Scorpion Tail: another layer; Fire
    Dust: no source of ours …", `gear.ts makeOut`). An event's drop nobody of ours can go for still asks: the piece waits, says so, and
    its held units are kept.
- **The score: none.** Its worth is the chat's word, not the works' hours. Its place in the order is set by rule, not by a score:
  - A worker's rule `fed` crafts it once the bank feeds it.
  - Its leaves (`Candidate.make`) are rule `fed`'s after the dated work: the offerings, the raid's kit and way in, a spawn's stock.
    They go ahead of the scored listed pieces. While the worker has a leaf of the kit or of a spawn's stock (another worker's plant
    for the brewer, rule `need`'s), they wait.
  - A capped fighter's kills of it are rule `kit`'s, after the kit's (dated or not) and the stocked kills, ahead of the scored ones.
  - It never passes a raid's kit or keys, a spawn's stock or a dated work.
  - Why ahead of the scored pieces: unscored, it waited behind every listed piece with a score. On 12-28 Fourth took the Jasper
    Crystal for Fifth's Mithril Helm (a 1,306 h chain at the Red Dragon) before the planks.
  - For the chat: a `make` line's kills (rule `kit`) go ahead of the listed objectives' kills (rule `objective`), as any listed
    piece's do. While one stands, the kit's far leaves (a window over 36 h off) go before the scored listed pieces too, so that
    the line never passes them.
- **The Stage card**: the row reads "asked for the stage's make ×2: 16 Magical Plank (craft: …); 4 Full Moon Vampire Cape (event: Full
  Moon, not up; would go: …; the stage's bids line: bought or bid for, at most 100)". With two held it is no longer asked.

## C — the cape off the market
- **The bill** (`supply.ts billOf`): an event's drop whose event is down, on the stage's `bids`, is priced by the market (a fair ask,
  else a bid at `max`). The piece does not wait and its other leaves are made meanwhile. With the event up it is its spawn's
  demand, as before.
- **The buy** (`decide.ts`, `MarketNeed.bid`): such a leaf of a listed piece is judged as a listed objective's (the Lava Fish). A fair
  ask at the line's `max` at most is bought now, up to the line's `count` less the held and in flight. No such ask: a bid, as before.
- **The offer.** An `offers` line sells nothing an open piece asks. Two holes were closed, in the offer's ask alone (the coins, the
  `drop` and the items task keep their count as before):
  - A piece that waits for an event's drop now counts what its bill takes from the bank. On the start, two capes banked under the
    pants were offered (`stage-make-waits`).
  - A `src:` leaf's ask is in units now. Before, it was in kills: "a need asks 48" for four capes.
  - On 12-28 with the lines: "Full Moon Vampire Cape: not offered — a need asks 4".
- **For the chat: the existing `bids.marauder_hand` line** (`max` 150, `count` 8) is caught by the same rule. While the Sea
  Marauder is down, a listed piece's Marauder Hand (the Adamantite Sword's, the Moonlight Staff's) is bought at once at a fair ask of
  150 at most. Before, it went by the market's ordinary rules. This takes effect at the restart, with no new line.
- **On the 12-28 World with the two lines** (`check-stage-make` 2–4):
  1. **The buy.** The market rule buys "Full Moon Vampire Cape ×4 at 60 (the stage's bids line, at most 100 each): 240 gold". It is
     the nearest free worker's step: Second there, behind the Algae of 137's line, the market's best purchase first. No bid is placed:
     "a fair ask covers the 4 wanted".
  2. **The planks.** With the capes banked, **Fourth** (woodcutting 35) makes the 16 Magical Planks: "worker, a piece of the stage's
     set". Second (woodcutting 50) is at the market's next line, an offer of Gold Bars.
  3. **Not passed.** Third at woodcutting 40 in the check keeps its dated work, "a kill's belt" of Greater Health for the Red Dragon.
  4. **The craft.** With the planks banked, **Third** crafts the two pants (rule `fed`: "a piece first (the bank holds its
     materials)").
  5. **The count.** With two held, nothing more is asked.
- **The hours.** Each is a step of minutes (the purchase, 16 crafts, two crafts) that waits for the hero's running step to end
  (≤ 1.5 h a chunk). So it takes **about two hours** from the file's read. On the fake (`stage-make`) the capes were bought at
  +86 min, the planks made at +91 and the pants at +173, all three behind 1.5 h gather chunks.
- **Who wears them**, and the kills an hour before → after:
  - At the baby dragon, **Fifth** (58.4 → 58.9 run kills an hour). On the 12-28 World with two banked, Fifth's next step (the
    Dragon Bones) wears a pair. First's solve and the workers' steps (their own legs) leave them.
  - At the Red Dragon (136's C): **First** takes them and goes to 1 Fire Res a win, 33 → 44 a spawn, Fifth 38 → 37. The two make
    71 → 81 a spawn.
  - Probed on the 12-28 World with two pants banked: the spawn's belt reads "First 54, Fifth 55 kills" (51 and 58 before). The
    planner's own figures move the same way.

## D — the 486 of 12-28 12:22 UTC
- **Where it came from: the game.** Fifth's fight 62 of its Red Slime task went out at 12:21:02 and answered **500 "Fatal error"**
  31 s later. The client retried it 2 s after that. The retry answered 486 "An action is already in progress" at 12:22:04, 31 s
  later again. The server still held the first call.
- **What the runner did.** It held the 486 5 s and retried, six times, then paused at 12:22:38. The game's lock cleared between
  12:22:43 (the next step's move: 486) and 12:22:48 (ok): about 100 s after the request. The pause ended the step "blocked", and the
  planner blocked `src:tasks_coin@Fifth` 6 h, strike 1, though the 486 says nothing of the target.
- **The same answer on other steps:**
  - **An event's trip** (an interrupt) that pauses is removed, and the hero is not sent to that spawn again (`eventorders.ts sent`).
  - **A raid's step** that pauses is blocked 6 h like any step: its window lost.
  - Both go through the same 30 s hold.
- **Repaired** (one constant): `BUSY_RETRIES` 6 → 24, so a 486 is held two minutes before it pauses. On 12-28 that would have
  carried. `486-keeps-coming` asserts the new bound: 25 calls, the pause at 121 s. `486-after-500` holds as before.
- A 486 that outlasts two minutes still pauses and blocks. That is the scenario's "really stuck" case.

## The proofs
1. **The stage's check** (`check-stage-make` 1): the field is read and each left-out is named. A stage with no field and one with an
   empty map decide alike, all five heroes.
2. **The scenario** (`stage-make`, the fake). It runs the bill above: a listed piece no work asks, count 2, the Full Moon down, 10
   capes on sale at 60 under the line's `max` of 100, the planks' wood banked. Result:
   - the capes are bought once (4 units, by the market rule);
   - 16 planks are made, and two pants crafted by Third and banked;
   - none is made past the count, over 30 more minutes;
   - the workers' gathers then wear the pants, as any banked piece.
   - The variants, scenario `stage-make-waits`: no `bids` line, two capes banked, the cape on `offers` with a reference. No cape is
     bought, no plank or pants made (the pants wait for the Full Moon), and the two capes are not offered: "not offered — a need asks
     2". On the 12-28 World too (check case 5): the needs' row "4 full_moon_vampire_cape (Full Moon, not up)"; four banked with the
     lines on, "… asks 4".
3. **The 12-28 World** (`check-stage-make` 2–4, 6, 7): the decisions in C. Against the dated works:
   - Third's belt (case 3) is not passed.
   - Case 6: a make line for a Topaz Amulet, its Wolf Hair a capped fighter's kill. With the Sun's keys held (11 of 10), First and
     Fifth take the wolf in rule `kit`. With 4 of 10, Fifth, the keys' hunter, takes the keys.
   - Case 7: a make line out of reach (Medic Armor) asks nothing and says why.
- **Red on the start.** The check and `stage-make` fail on `e273f5e`'s `src/`: the check's first version 0 of 5, the scenario "a buy
  step of the market rule: undefined". `stage-make-waits` is red there by its subject (the two capes offered on the start: shown on
  the first version of this tree, which counted no waiting piece).
4. **`s9-decisions --compare`** against the start (`e273f5e`'s `src/`, the same copy), on the code after the review's repairs:
   **225 of 225 rows identical**. No fixture's stage has a `make` line, and neither the bids nor the offers' changes move any
   fixture's decision. The time a decision is unchanged: median 253.4 → 253.7 ms; the first on a World p90 20.0 → 19.6 s; the rest
   median 44.5 → 43.8 ms, p90 656 → 661 ms.

5. **The gate** (`aa5fc70`, after both reviews' repairs): 294 of 294 in 616 s, green. `check-docs` green.

## What was left
- A make line's need is solved for "the stage", not a wearer. The handover (`gear.ts handOver`) is the road's, so a made copy goes
  to whichever solve takes it first. On the fake (no legs worn) the workers' gathers wore them. On 12-28 the workers keep their own
  legs and Fifth takes a pair. No rule keeps a made copy for a fighter.
- A capped fighter's gathers for a make line (rule 4b) take scored leaves only: the workers gather and make for it.
- Medic Armor, the Dust Amulet and the Desert Whip are locked by a leaf on a layer no route of ours reaches (Solar Desert Scorpion
  Tail, Duskworm Skin) or with no source (Fire Dust). A `make` line for them would wait and say what for.
- A's figures are the model's on the 00:00 World. Fifth's set there is the Moonlight Staff's (no Adamantite Sword banked yet), and
  the fed/rest mix is `fedPlan`'s, not the journal's take.

## The review
Round 1, a fresh-context review of the diff: 16 findings, 10 repaired and 6 answered. No way a hero is left standing was found.
- **Repaired:**
  - The gate's two misses: `486-keeps-coming`'s time (121,250 ms: 50 + 24 × 5,050) and `runner.md`'s budget.
  - The variants of proof 2 on the fake: scenario `stage-make-waits`.
  - A capped fighter's make kill against the raid's keys: `check-stage-make` 6.
  - A make line that asks nothing now says why on the Stage card (`gear.ts makeOut`). An event's drop nobody can go for no longer
    drops the need: the piece waits and keeps its held units (found by `stage-make-waits`: two capes were offered).
  - The new count of what a need asks feeds the offers alone. The coins kept, the stage's `drop` and the items task keep their
    count, so a World without stages decides as before.
  - `scenarios.md`'s "6 times"; `order.md`'s kit order while a make leaf stands.
  - A fighter holding the craft: handled in round 2 (below).
- **Answered:**
  - "The leaves get no score, ahead of the scored ones": the choice is argued in B. Unscored, they starved behind the 1,306 h chains.
    The report tells the chat that a make kill goes ahead of the listed objectives' kills, as any listed piece's does.
  - "`supply.ts` prices a `bids` event drop by the market in every bill": by design. A bids line for an event's drop means "the
    market while it is down"; `needs.md` says so. The comparison moved no row.
  - "A 486 of a fight with participants is held two minutes too": a member still in an action is the same "in progress". Two minutes
    stays bounded and stops on ⏹.
  - "needs.md lost example whys": the budget (29,986 of 30,000); the code still writes them.
  - "Proof 1 compares only on the new code": `s9-decisions --compare` against the start is the "as before" (225 of 225).

Round 2, the same prompt on the new diff: 13 findings, 5 repaired and 8 answered. No way a hero is left standing was found.
- **Repaired:**
  - **A fighter holding the craft never crafts the piece** (its forge rule takes scored candidates only). The craft guard is back
    as it was. A make line whose craft holder is no worker asks nothing, and the card says "no worker that is on holds …".
  - **"Never passes a spawn's stock" failed for a worker that is not the brewer** (its stock leaves are rule `need`'s). Now a make leaf
    waits in rule `fed` while the worker has a leaf of the kit or of a spawn's stock.
  - **"Says so" on the fake:** `stage-make-waits` reads the needs' row (Full Moon, not up).
  - **The report:** the seconds a fight and the HP a win; the answer ordered by getting; the marauder hand's line told to the chat.
  - **`needs.md`'s "a fighter too":** now "a worker that is on".
- **Answered:** the score, the generic market price, the far kit's order while a make leaf stands (in `order.md`), the 486 of a
  participants fight, the trimmed examples (as in round 1); the make order restated in `needs.md`/`stage.md` beside `order.md`
  (the files already did so for `farm-kit` and a bag's `fed`). No third round: the skill's limit is two. The last repairs are
  covered by `check-stage-make` 1–7 and the two scenarios, green after them, and by the gate.

## Restart
Needed: the planner (`gear.ts`, `decide.ts`, `supply.ts`, `stage.ts`), the Stage card (`state/stage.ts`) and the runner (`queue.ts`)
changed. Not inside 20:30–22:30 UTC, nor in the two hours before a Sun window (Mon, Wed, Fri 21:00 UTC). After the restart the
chat's two lines take effect at the next read of `stage.json` (no restart for them).

Run: 19:13–20:20 (local, 12-28) · claude-opus-5-5 · gate 1 run, 616 s · review: 29 findings in two rounds, 15 repaired / 14 answered
