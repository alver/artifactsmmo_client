# S10-19 — The plan file's second reading: report

- **Start.** From `origin/rework` 5ee4a3d in the `season` copy; `rework` did not move: no merge, no lines joined. No
  request. Runs, files and probes: `D:\Temp\s10-19`. **Restart needed: no** (last line).
- **Read now.** `"v": 2`: `stages` and `lines` with `until` (`{level}` every fighter, `+skill` the highest, `+hero` its
  combat; `{done}`; `{held}` banked, bagged, worn), `from`, a line's `skip`; named and left out: no `until` or one of no
  kind, a stage's `fighters`/`skip`, a key no stage holds (`opening.json`'s line `noCookAhead`), `budget`, another `v`. The
  lines in force lie over the first stage whose `until` has not come; past the last, none. `pieces` per slot; `train` per
  craft, a list standing only while its holder can make one, for every reader; every open achievement less `skip`, a
  list's alone in the XP bonus and the bosses' parties (`preferred`); `crafts` a floor; no `fishing` hold. No `v`: as before.
- **Lines** (+/−): `stage.ts` 139/16, `types.ts` 9/0, `gear.ts` 20/9, `train.ts` 17/11, `targets.ts` 11/6, `decide.ts` 8/7,
  `pick.ts` 2/2; A's reach past the five: `party.ts` 8/8, `consumables.ts` 2/1, `bank.ts` 2/3; `check-stage-v2.mts` 166.
- **Proof 1.** Gate green (302 checks). The 12-30 snapshot on the live `stage.json`, 3 days: `a717e619` before and after.
  Day 0, 28 days: no file `35c7dca1`, S10-16b's kept file `2d1bf77f`, as S10-18's. **Proof 2.** One v2 stage holding only
  its `until`: `35c7dca1`. **Proof 3.** Every listed piece out of reach (level 45+, one a slot), every listed recipe
  unmakeable (`vampire_bow`, `piggy_helmet`): both `35c7dca1`, no file's. **Proof 4.** `check-stage-v2`, 8 cases.
- **Proof 5** (`defaults`, 28 days; the 1st's 10·20·25·30·35, its level d28, the 3rd's·5th's 20, points d28):

| run | 1st | d28 | 3rd·5th 20 | pts | S10-18's patched run |
|---|---|---|---|---|---|
| no file | 1.6·3.7·5.5·8.5·13 | 36 | 12.7·13.6 | 44 | the same |
| v3 as v2 | 1.6·3.7·6.6·10.6·15.5 | 36 | 12.9·20.6 | 44 | pv3n 1.5·3.4·6.3·9.2·13.6 · 36 · 8.7·17.8 · 46 |
| kept as v2 | 1.6·3.6·5.5·8.1·13.4 | 40 | 10.7·14.5 | 51 | pv6n 1.6·3.6·5.5·8.3·13.4 · 36 · 10.9·13.9 · 44 |
| D's file | 1.6·3.7·5.5·8.5·13.5 | 36 | 10.3·14.2 | 46 | po30n 1.6·3.7·5.5·8.5·13.1 · 39 · 10.2·20 · 46 |

- **Why** (probes, `runs6`). v3 and kept keep their lists, now preferences ("n" had none); with none they near the patched
  runs (v3 9.3 at 30, 14.7 at 35; kept 13.6, 11.6·13.7, 43 pts): lists cost v3 1.3 days at 30, give kept 40 and 51 pts.
  D's file with S10-18's ratio 1 for every set under a list plays po30n's road (13.1, 39, 10.2·18.6, 46); v2's 0.85 for a
  set with an off-list piece keeps proof 3 exact, costs 3 levels by day 28 (for the chat: task 037's ratio). Crafts read
  the old way move nothing; v3's 1.1 days at 35 unprobed.
- **D's file**: v2, no top fields or lines; "to 30" only `{ "level": 30 }`; `stage.json`'s stages 1–4 (2ff5cf8), `fighters`
  as `until`, no `achievements`; none past 50. `stage.md` gives each field's source; S10-16b's file: a233d10.
- **Phase 2 finds** `budget` named and left out; gold keys, `bank`, `worthFloor` and gold caps as before in both readings;
  a top-level field on a line named. The card shows a v2 stage at place 0 and "fighters to 0" (phase 4's).
- **Reviews** (2 rounds, 32 findings). Repaired: a freed slot's purchases, a dead list in every train reader, the bonus sets
  and bosses, `stagePieces`' cap, three name-keyed memos (`stageKey`), a line's unknown keys, `to-35.json`, two doc lines.
  Answered: the per-set ratio (proof 3), spawn-only codes, the stock walk, another `v`, an unlatched `held` (phase 3's gate).
- **Restart.** The landing says one is due (`src/` changed); none is needed: no `v` reads as before (proof 1).

Run: 17:55–20:43 (local, 12-30) · claude-opus-5-5 · gate 1 run, 928 s each · review: 2 rounds, 32 findings, 12 repaired / 20 answered
