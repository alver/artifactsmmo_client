# 071 — The raid as the party's step: report

## Summary
- From `origin/rework` at `0bc19e0` (070). **A to F are built. Restart needed: yes.** Requests to the game: none (069's `api\*.json` gave the read's shape; proof 3's read is a preload).
- **A.** `src/state/raids.ts`: `GET /raids/<code>` (public) for every raid a stage lists — at boot, once a day, every 5 min from 30 min before the opening to the instance's end. It is kept as `raids` (synced, the World's `raids`, the status). The Season card shows the next opening, or the pool while one is open. There is a `raid` record at each change of status. The forward model has none.
- **B.** `party.raids` is parsed (an unknown code is named and left out). The queen's objective gets the `group` and `raid` gates. `party.ts raidChoice` is asked before any boss. It plays while the window is open, and from the pull (10 min + the reset + the walk before the opening), whatever the picks say. Its step has no kill count (to the window's end, capped by the potions' take). The heartbeat's `raidPull` drops the first fighter's step; the step then pulls the others. The leader waits on the tile until the opening (a 567 in the first 2 min is a wait). The window's end (the read, the end time, or a later 567) ends the step for all, with no block. A rune the raid's plan wears is wanted at any time, so it is bought ahead.
- **C.** `simulateParty`: against a raid boss, a member standing at turn 100 wins, and `dmg` is the HP the boss lost. A boss's fight is unchanged. `partyRate` gives the damage too. The raid's solve: a striker's share is a 5,000-HP Pixie. A kit pass gives a weapon to a member with none and tries the bank's potions (and runes in "runes" mode). Ranking: at the floor first, then the most damage a second (a loss's way back priced as `wayBackSec`). The search rolls every set on one random stream. The XP is `fightXp` on the damage (847 at 10,125 and an average of 43); `xp.ts raidDamage` inverts it.
- **D (settled from play).**
  - (a) The board, 069: at the raid, a stack fell about one a fight.
  - (b) Ours, 12-02 10:29–10:44: the lich fight drank 15 of Fifth's 15 Greater Health (15 procs). The next step withdrew a full 25. The priestess's first fight drank 21 of 25 (21 procs): the next take was 91, and the reset withdrew 87, so 4 were left. Fourth's splash: 13 equipped, 9 procs, 4 left (43 taken, 39 withdrawn).
  - (c) Fights alone, 11-20 to 11-26: Minor Health 2,826 units over 624 fights, Small Health 728/345, Air Boost 138/138.
  - So **(b) and (c) say one a proc**. A boss's party fight and a fight alone stay as they were: 070's "overcount" is real (the priestess drinks about 20 Greater Health a fight; the bank went from 209 to 82 by 11:50). Only a raid's fight counts one a fight, on (a) alone. The `party` record now carries each member's stacks before and after, and a raid fight's `dmg`, so the first window settles the raid's count.
- **E.** The toll is the tolled step's (5,000 a member, `take.gold`). A raid loss is an outcome: the members wake at (0, 0), fetch the fare and walk in again. `config.raidGold` (a Priorities row, default 30,000) caps a window's entries, over the bank's floor. It is checked for the whole party's way back in, and the purse or the bank running short ends the step with no block; before the window, the party waits. The brake's rule ends it with the boss blocked. **Fixed on the way:** the deciding member's take held its toll twice (`stepOf` added it again). In play this morning Fifth's lich step withdrew 2 tomb keys; the raid's leader would have taken 10,000 gold.
- **F.** After the instance's end, one pending-items read (at `rewards_distributed_at`, else end + 15 min; once more an hour later if nothing came), then the claim. A row read while its claimers are in a party is claimed by the 5-minute tick. The bag of gold is opened as the bags are, and the coins are banked. Then the window's `raid` record: fights, won, lost, the damage, each member's XP, the potions, the tolls, the coins and bags.
- **Proof 1, the board's trios through `partyRate` (damage of a won fight):** aropan 10,135 (measured 10,125, +0.1%) · _zero_ 14,733 (14,730, 0.0%) · br_lemes 9,531 (9,357, +1.9%) · hunter2 14,045 (14,283, −1.7%). Ours, solved:

  | aura runes banked | 0 | 1 | 2 |
  |---|---|---|---|
  | live copy (12-02 11:50) | 78%, 9,541 | 95%, 8,300 | 99%, 8,751 |
  | fixture 09:00 | 66%, 10,487 | 80%, 10,281 | 92%, 10,460 |

  069 had 73% / 94% / 96% at 10,100.
- **Checks:**
  - `check-raid`: 9 cases; on `0bc19e0` 8 fail (case 6, "as before", holds there too).
  - Scenarios `raid-window` (the wait on the tile, fights from the opening, a loss and the way back in, the pool empty, no block, the records, the rewards claimed and the bag opened) and `raid-purse` (the purse spent ends the step). Both fail on `0bc19e0`.
  - Every recorded plan holds: `check-onepage`, `check-party*`, the planner's fixtures.
- **Proof 3 (zero-call service, the 11:50 copy, the scratch stage, `D:\Temp\ammo-071\lines.txt`, `logs2`, `logs3`):**
  - The read: "raids: enchanted_fairy — active, 900,000 of 1,200,000 left".
  - One decision gives First, Fifth and Fourth the raid: "wins 78% of fights, 9,541 damage a won fight, 15.1 fights an hour, open until 23:07Z, 34 fights now (2.3 h); XP a fight at the party's level 40: First 904, Fifth 944, Fourth 1000". At the pull: "opens 11:31Z: on its tile ahead".
  - Takes: First 41 Greater Health + 41 Health Boost, Fifth 41 Splash + 41 Greater Health, Fourth 41 Splash; 5,000 gold each. The 82 Greater Health cap the fights at 34. No rune (78% in what they hold).
- **The gate:** `npm run typecheck` clean; `npm run check` **175 checks: 174 ok, 1 failed — 402 s** (`check-docs`: the tasks row at 212 characters; shortened, then `check-docs` alone ok); a UI build into `D:\Temp\ammo-071\dist` clean.

## Decisions for Alex
1. **When to list the raid** (`party.raids`). Your word was "the raid waits for the potion, not the toll" (072). On the toll alone at 78%, a window ends at the second loss: 15,000 to go in, 15,000 for the first re-entry, so the 30,000 purse is spent after about 9 fights.
2. **The aura rune.** 070's rule buys a rune only where the party cannot pass without it, and today the trio passes at 78% (66% on the 09:00 bank), so nothing is bought. One aura rune (25,000) gives 95%, with a loss in about 20 fights instead of 4.5. A rule "a rune for the raid", or a buy by hand, is your call.
3. **The Greater Health stock.** The count is one a proc (D), so the priestess farm burns about 20 a fight (209 → 82 by 11:50), and the raid's take is capped by what is left. Raising `raidGold` (Priorities) can wait for 072.
4. **D's raid count rests on the board only.** If the first window's `party` records show more than one unit a fight, `combat.ts usedOf`'s raid rule goes.

## How Alex verifies
- `npm run check -- raid`, `npm run check -- raid-window`, `npm run check -- raid-purse`.
- After the restart and the stage's line `"party": { "third": "Fourth", "raids": ["enchanted_fairy"] }`:
  - The Season card: "raid Enchanted Fairy: next opening 12-03 21:00Z".
  - About 20:45: "… dropped — the raid's pull (enchanted_fairy)". The three pay 5,000 at (−4, 9) (`spend` records) and stand on (−4, 10): "the raid: waiting for its opening".
  - From 21:00: `party` records with `raid`, `dmg`, `before`/`after`; `raid` records with `what` `status`; after the end, `what` `window`; the coins in the bank.

## Files
- **Engine:** `src/sim/combat.ts`, `monte.ts`; `src/plan/xp.ts`, `queue.ts`; `src/plan/planner/party.ts`, `decide.ts`, `gates.ts`, `targets.ts`, `stage.ts`, `reach.ts`, `types.ts`, `config.ts`, `compile.ts`, `forward.ts`, `gear.ts`, `road.ts`; `src/state/raids.ts` (new), `planner.ts`, `queue.ts`, `sync.ts`, `synced.ts`; `src/ui/RoadmapTab.tsx`.
- **Checks:** `scripts/check-raid.mts`, `scripts/scenarios/raid-window.mts`, `raid-purse.mts`, `scripts/harness/fake.mts`.
- **Docs:** `docs/arch/planner/{party,stage,money,prices,core}.md`, `docs/arch/{sync,fight,ui,checks,scenarios,README}.md`, `docs/arch/checks-party.md` (new: the party checks moved out of `checks.md`, which was at 29,997), `docs/journal.md`, `CLAUDE.md`, `docs/tasks.md`; this report.
- **Scratch** `D:\Temp\ammo-071`: `live.db` (the copy; the token never read), `mkworld.mts`, `world-live.json`, `stage-scratch.json`, `calib.mts`, `probe.mts`, `dbg2.mts`, `seed.mts`, `raid-mock.mjs`, `svc\`, `logs2`, `logs3`, `lines.txt`, `red.txt`, `gate*.txt`.
- **Incident:** removing the red worktree followed its `node_modules` junction and emptied the project's `node_modules` (about 3 min, 11:21–11:24 UTC). `npm ci` restored it from the lockfile. The live run `cbel` logged no error.
