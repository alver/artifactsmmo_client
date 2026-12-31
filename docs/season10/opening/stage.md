# The opening's stages: each field and its source

S10-21, S10-22. `stage.json` beside this file is season 10's opening in the plan file's second reading (`"v": 2`,
`docs/season10/plan-file.md` part C; `docs/arch/planner/stage.md`), chosen by the gate (`npm run plan -- gate`,
`docs/arch/outlook.md`). The chat set the rule on 12-31 (`docs/season10/README.md`, Decided): of three files, each played
from day 0 for 28 days in `defaults` against no file, the one the gate accepts with the most points on day 28 (equal: the
first fighter's higher level; still equal: the fewer lines of JSON). The sandbox's home copies it when it has none
(`scripts/sandbox/README.md`).

The earlier files are in git: S10-19's (no stage until 30, then season 9's stages 1 to 4 with no `achievements`) at
`git show a70190d:docs/season10/opening/stage.json`, with its page; S10-16b's kept file and its runs at
`git show a233d10:docs/season10/opening/stage.json` and `…/stage.md`. `day0.md` and `day0.json` beside it are still
S10-16b's runs.

## The gate's table

Day 0 from `logs/world/2026-12-27.json`, 28 days, `defaults`, each file with the budget below. The day a fighter first
stands at combat 10·20·30·35 (day 1 is the first), its level and the points on day 28, the workers' milestones the gate
marks (new for old: they refuse nothing), the verdict against no file, the sha256 of the day lines.

| file | First | Fifth | levels | points | workers marked | verdict | sha |
|---|---|---|---|---|---|---|---|
| no file | 1.7·3.8·9.1·13.8 | 1.6·3.7·8.5·13.0 | 36·36 | 44 | — | — | `35c7dca1` |
| S10-19's file | 1.7·3.8·9.1·13.1 | 1.6·3.7·8.5·14.2 | 39·39 | 46 | Second's 20 (18.6 for 13.6) | refused: Fifth's 35 on day 14.2 for 13.0 | `87d791a2` |
| **the kept file as v2** | 1.6·3.7·7.9·12.9 | 1.7·3.8·8.1·13.0 | 39·39 | **48** | Second's 10 (4.8 for 3.5), 20 (15.4 for 13.6); Third's 15 (8.1 for 6.4); Fourth's 5 (2.5 for 1.4) | accepted | `3e43648a` |
| the kept file with `opening.json`'s two lines | 1.6·3.7·8.0·13.2 | 1.7·3.8·8.1·12.9 | 36·36 | 47 | Second's 10 (4.8 for 3.5); Third's 15 (8.4 for 6.4), 20 (16.6 for 12.7); Fourth's 5 (2.5 for 1.4) | accepted | `a78a3aee` |
| **S10-22: the kept file, `piece` left out** (this file) | 1.6·3.7·8.0·12.8 | 1.7·3.8·8.1·13.7 | 40·41 | **55** | Second's 10 (4.8 for 3.5), 20 (16.6 for 13.6); Third's 15 (7.7 for 6.4); Fourth's 5 (2.5 for 1.4) | accepted | `573a89db` |

Two are accepted; the kept file as v2 has the most points: it is this file. S10-22 left its budget's `piece` out (below).

## The budget's seven points (S10-22)

S10-21 found the file 7 points under S10-20's road of the same stages with no budget (`573a89db`: 55 points, First
at 40, Fifth at 41). The cause is `piece`: at 20,000 it binds the party's runes (`budget.md`: "a rune it lacks costs more than `piece`"),
so King Slime's plan with the merchants' runes (`party.ts partyPlan`, a Healing Aura Rune of 25,000 on Fifth) is none. On
day 5.65 First takes the XP pick at the Pig ("combat 26 → 50 …") where, with no `piece`, it takes the party's first kill:
"King Slime with Fifth (First leads; wins 94% of fights, 81 turns, 183 s a win)". The two roads part there and never meet.
The reader does what the design (D: "`piece` is the most for one purchase") and `budget.md` say: no repair. Left out, `piece`
is the engine's own: the exchange's 20,000 (`config.market.piece`), the runes unbound.

Day 0 from 12-27, `defaults`, the file as S10-21 chose it, one change a run; day 5's points, the sha256 of the day lines
(7-day runs without `of`: the first 7 days of `3e43648a` are `9ba61a71`, of `573a89db` `7d3a9425`):

| run | days | day 5 | 28 days | sha |
|---|---|---|---|---|
| as chosen | 7 | 13 | — | `9ba61a71` (`3e43648a`'s days 1–7) |
| no `budget` | 28 | 16 | 55 points, First 40, Fifth 41 | `573a89db` |
| no `reserve` · `day` · `worth` · `free` · `order` | 7 each | 13 | — | `9ba61a71` each |
| no `piece` | 7 | 16 | — | `7d3a9425` |

The gate (`npm run plan -- gate --day0`, 28 days), the file with no `piece`: against no file "accepted" (points 44·55, First
36·40, Fifth 36·41; workers marked: Second's 10 and 20, Third's 15, Fourth's 5); against the file with it (S10-21's road,
`3e43648a`) "accepted" (points 48·55, First 39·40, Fifth 39·41, Fifth's 35 on day 13.7 for 13.0; Second's 20 and 25,
Fourth's 25 marked). Its road is `573a89db`, the no-budget road's day for day: with `piece` left out the budget costs nothing.

## The top

| field | value | source |
|---|---|---|
| `v` | 2 | the second reading (S10-18's design; the chat, 12-30) |
| `budget` | reserve 5,000, day 0, worth 0.5, free 10, order bank, runes, pieces, materials, food, fares | the chat, 12-31; `piece` left out by S10-22's gate (above) |
| `noCookAhead` | `cooked_gudgeon` | S10-16b's kept file: gudgeon heals 75, less than a cook-second of the fighters' burn (S10-16). As the hand's line until cooking 20 (`plan/opening.json`) the file scored 47 |
| `lines` | none | `plan/opening.json`'s two (the gudgeon until cooking 20, the `skip` of amateur_miner until 20) cost a point and three levels (the table) |
| `bank` | left out | v1's key, not read in v2: `budget.free` holds the slots |
| `priorities` | left out | the chat, 12-31: the sandbox's five may carry a suffix (`First_sb` …) |

## to 10, to 20, to 25, to 30

| field | value | source |
|---|---|---|
| `until` | `{ "level": 10 }`, 20, 25, 30 | S10-16b's `fighters` |
| `from` | "book 12-27: S10-16b's kept file" (to 10: "…, from the board's opening and the base road's gear") | this page |
| `crafts`, `pieces`, `achievements`, `train` | as S10-16b's kept file | S10-16b, from the board's opening and the base road's gear (`git show a233d10:docs/season10/opening/stage.md`, each field's runs) |

## Stages 1 to 4

| field | value | source |
|---|---|---|
| `name`, `crafts`, `gathering`, `pieces`, `achievements`, `party` | as stage.json's stages 1 to 4 at `2aaa9f5` | season 9's stages as the planning chat left them, taken by S10-16b |
| `until` | `{ "level": 35 }`, 40, 45, 50 | each stage's `fighters` |
| `from` | "chat: season 9's stage N as the planning chat left it (stage.json at 2aaa9f5), taken by S10-16b" | this page |

Read the second way: a slot narrows only while a listed piece of it is in reach, and while a stage's `pieces` stands every
set is weighed at 1 (`gear.ts ratioOf`); every open achievement is an objective, the listed ones preferred; the crafts'
numbers are floors; past stage 4's 50 there is no stage. The one field that names a hero is stage 4's `party.third`,
`"Fourth"`: the parser keeps any name, and on a server where the five carry a suffix it names nobody, so that party has
no third (`thirdOf` finds no worker of that name that is on).
