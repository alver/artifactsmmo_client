# 061 — No hunt for food: report

## Summary
Started on `766580d` (= `origin/rework`). The live state is the `/events` snapshot of 20:55 UTC, read through a zero-call scratch service: `D:\Temp\ammo-061\world-live.json`. **Restart needed: yes.**
- **A (built).** Rule 5 is gone: its place before `gate`/`tool`, the rank of the free workers by HP a worker-second, the "food first" why, and the gap counting (`under`, `early`). The kitchen's ask opens no field leaf: `fedParents` is gone, and with it `Candidate.fed`, `fedKeys` and rule 8's food leaves. `judgeFed` keeps only the burn and the cooked stock (`Fed` = burn, total, cooked, eat), which still time the cook ahead and `fedOver`. The ask's best food (`code/units/demand/stock/why`, `minLost`) is gone. **`FOOD_FISHING` decided nothing live** (it was `false`; only `check-seconds` set `config.foodFishing`), so it is gone too, with `fishing()`, `foodFor`'s field branch and (a)'s "on" branch. A food need is now always `noField`, in any tier and for a fighter too. These are as built: the cook behind a hungry fighter, the cook ahead, `noCookAhead`, 055 B, shares and takes, and a worker's kill sent without food under the burn. The `fed` rule's staged label is now "worker, a piece of the stage's set: …".
- **B (built).** Fishing belongs to its holder alone (`decide.ts fishOut`): a worker without the lane gets no fishing objective and no fishing leaf. Algae is a fishing spot's drop, so Second and Fourth gather none (decision 2). Third fishes as a miner mines: `fishStep` levels fishing to the stage's 45 on its best XP-an-hour node, a chunk at a time, whatever the stock holds ("worker, the fishing lane: …"). It sits at rule 7 (the old 8), after the cook, a piece, the gate and a tool.
- **The share (built).** Under the order as it was, the gate (rule 6) took every free hour Third had after the cook (day 1 before: gearcrafting 15.1 h, fishing 0), so fishing and alchemy stood still. So below the stage's fishing, Third's lanes take a turn each by the chunk of the World's clock: fishing, alchemy, gearcrafting, in that order. In a lane's turn the other two lanes' steps (train step, gate, leaves, fishing) are not candidates. A lane with no step passes its turn to the next.
- **C.2.** Six days by the forward model from the live World (`D:\Temp\ammo-061\six.mts`; `six-before.txt`, `six-after.txt`), every character on. **Hours by purpose** = food (field / cook) · gate · tool · pieces · training · lanes · coins:

| | before (`766580d`) | after |
|---|---|---|
| First: combat 45, 50 · XP a day · s a win | 12-02 00:40, 12-05 12:52 · 55,673 · 48.4 | 12-02 01:55, 12-05 12:02 · 55,711 · 63.6 |
| Fifth: combat 45, 50 · XP a day · s a win | 12-02 11:43, 12-05 23:16 · 62,324 · 54.0 | 12-02 11:42, 12-05 23:15 · 62,573 · 63.2 |
| gearcrafting 35, 36 (Third) | 12-02 03:52, 12-03 11:14 | **12-01 19:59, 12-02 13:59** |
| fishing 30 (Third) | — (26 at the end) | **12-05 04:39** (32 at the end) |
| end: weaponcr. · jewelrycr. · alchemy · mining · woodc. | 31 · 38 · 50 · 41 · 38 | 32 · 39 · 50 · 41 · 38 |
| Second, hours by purpose | 52.6 / 0 · 33.4 · 0 · 0.2 · 49.0 · 0 · 8.9 | 0 / 0 · 14.7 · 0 · 11.1 · 103.5 · 0 · 10.8 |
| Third, hours by purpose | 0 / 36.3 · 43.1 · 0 · 0.3 · 58.1 · 7.5 · 0 | 0 / 21.2 · 21.8 · 0 · 0.2 · 46.2 · 52.4 · 0 |
| Fourth, hours by purpose | 73.5 / 0 · 8.9 · 0 · 0.3 · 50.7 · 0 · 6.9 | 0 / 0 · 13.0 · 6.0 · 8.3 · 94.2 · 0 · 18.8 |

- **C.3 holds.** (1) After, no worker spends an hour on field food; the only food hours are the cook's 21.2 h. (2) Third's lanes move every model day while under their number. Fishing goes 24→26→27→28→29→31→32. Gearcrafting goes 31→35→36, then gains XP each day toward stage 4's 41. Alchemy goes 43→44→45→48→50, and from day 5 it stands at stage 4's 50. (3) No road strands: kill hours run 21–24 h a day up to the cap, and the kills sent with no food came to 5.6 h (First) and 7.7 h (Fifth).
- **C.4**, each worker's first decision on the live World, from a zero-call scratch service (raw log `D:\Temp\ammo-061\after\logs\port-5199\raw`):
  - Before: Second hunts raw wolf meat ×528 and Fourth ×206, both "worker, the fighters' food first: the stock 263k HP is under their burn of 3 h (317k)".
  - After: Second makes Cursed Plank ×16, "worker, a piece of the stage's set: … for Jester Hat for Fifth (the wall at 45 …)". Fourth makes Obsidian Bar ×38, "worker, a piece of the stage's set: … for Dreadful Shield for Fifth".
  - Both: Third cooks Apple Pie ×104, "worker, the stock first: … under the fighters' burn of 3 h (317k)". First and Fifth fight their XP picks.
- **Gate.** typecheck clean; `npm run check` **162 checks: 162 ok, 0 known, 0 failed — 354.1 s**; `check-docs` green. No UI code changed, so no build.

## Decisions for Alex
1. **The chat's estimate is not what the model shows.** By the forward model the fighters are not a third slower: XP a day is unchanged and both reach 50 within the hour of before. Their seconds a win rise (First 48 → 64 s), at other monsters. Gearcrafting 36 comes 21 h sooner, and jewelrycrafting and weaponcrafting gain a level each. Fourth's coins rise from 6.9 h to 18.8 h (the walls' Stormforged Armor). Check this against the next digest.
2. **Algae is a fishing drop.** Now only Third gathers it, as part of its alchemy plants. Second and Fourth used to gather it for needs. Keep, or exempt algae from "fishing"?
3. **The share is by the clock.** In its turn, fishing goes ahead of the gate, so the gate now waits its turn (gearcrafting 35 still came 8 h sooner, since Second and Fourth were freed). A better-ranked step of no lane can take a lane's turn: `check-shield`'s World gives alchemy's turn to a 1-unit Vermin Leather. This is marked `shortcut:` in `decide.ts`.

## How Alex verifies
- `npm run check -- check-fed-first`. It has five cases; on `766580d` cases 1, 2 and 4 fail (`D:\Temp\ammo-061\fed-first-red.txt`).
- To re-run the model: `node --import tsx --experimental-webstorage --localstorage-file=<x.db> D:\Temp\ammo-061\six.mts D:\Temp\ammo-061\world-live.json` (env `TREE`, `DAYS`).
- After the restart:
  - No card shows "the fighters' food first" or "the fighters' raw".
  - Third shows "worker, the fishing lane: fishing 24 → 45 (the stage's), the fish banked for the cook" about one chunk in three, once the cook has nothing to do.
  - Second's and Fourth's `fed` steps are "a piece of the stage's set" or "a bag".
- In the next digest's rule tables: Second's and Fourth's `fed` rows are pieces only, with no trout or wolf meat. Second gains no fishing XP. Third's fishing XP rises every day. `cook` stays Third's.

## Files
- Code: `src/plan/planner/{decide,consumables,config,types,supply}.ts`.
- Checks: `scripts/check-fed-first.mts` (rewritten); `check-{fed,cheese,seconds,planner,tools,demon,gear-first,shield,onepage}.mts`; `scripts/fixtures/whys-061.json` (new: one why moved, Fifth's free pass on 11-21 no longer fishes trout).
- Docs: `docs/arch/planner/{order,food,core}.md`, `docs/arch/checks.md`, `docs/tasks.md`; this report.
