# The opening's stages: each field and its source

S10-19. `stage.json` beside this file is season 10's opening in the plan file's second reading (`"v": 2`,
`docs/season10/plan-file.md` part C; `docs/arch/planner/stage.md`). The chat decided its shape on 12-30
(`docs/season10/README.md`, Decided): no stage until every fighter is at 30, then season 9's stages 1 to 4 in the second
reading, with no `achievements` lists, until the book of the day gives the leaders' own.

S10-16b's file (four stages to 10, 20, 25 and 30, then stages 1 to 4, read the first way) and this page's earlier text,
with the runs behind each of its fields, are in git: `git show a233d10:docs/season10/opening/stage.json` and
`git show a233d10:docs/season10/opening/stage.md`. `day0.md` and `day0.json` beside it are still S10-16b's runs.

Short names: **po30n** = S10-18's run of the same stages on a patched copy (`plan-file.md` B: the 1st at
10·20·25·30·35 on days 1.6·3.7·5.5·8.5·13.1, 39 on day 28, 46 points; no file: 36, 44 points); **stage.json** = the live
file at `2ff5cf8`, its stages 1 to 4 unchanged since S10-16b's start.

## The top

| field | value | source |
|---|---|---|
| `v` | 2 | the second reading: a line prefers and ends itself (S10-18's design; the chat, 12-30) |
| `noCookAhead`, `bank`, `priorities`, `potions`, `taskKeep` | left out | po30n had none; the forward model has no bank slots or market (`road.ts`), so no run can source them |
| `lines` | none | no hand's line was decided for the opening |

## to 30

| field | value | source |
|---|---|---|
| `until` | `{ "level": 30 }` | the chat, 12-30: "no stage until every fighter is at 30". S10-18: every file written by rule stopped the fighters at 18 or 30; with no file the 1st reaches 30 on day 8.5 |
| every other field | none | a v2 stage with only its `until` decides as no stage (S10-19, proof 2) |

## Stages 1 to 4

| field | value | source |
|---|---|---|
| `name`, `crafts`, `gathering`, `pieces`, `party` | as stage.json's stages 1 to 4 | season 9's stages as the planning chat left them; the chat, 12-30: "season 9's stages 1 to 4" |
| `until` | `{ "level": 35 }`, 40, 45, 50 | each stage's `fighters` |
| `from` | "chat 12-30: stage.json's stage as it stands, no achievements list (S10-18's po30n)" | — |
| `achievements` | left out | the chat, 12-30; S10-18 B.1: with season 9's lists po30 stops at 31, with none po30n reaches 39. In v2 every open achievement is an objective |

Read the second way, stage 1's nine pieces (made of drops nobody holds at 30) narrow only a slot where one is in reach;
the crafts' numbers are floors; `gathering.fishing` holds no cook; past stage 4's 50 there is no stage.
