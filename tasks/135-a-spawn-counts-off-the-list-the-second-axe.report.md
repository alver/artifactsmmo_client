# 135 — A spawn counts for a row off the list; the second hand's axe: the report

Start: `ba4d576` (the top of `rework` when the task began; `1d6a2a3`, 134, plus S10-14 and the chat's notes). Both parts are in,
A first and whole, then B. The live World is the snapshot of 12-27 00:00 UTC (`logs/world/2026-12-27.json`, kept as
`scripts/fixtures/world-2026-12-27-0000.json`). It holds no `spawns` key because today's engine drops it, so the probes set
stage 5's `spawns: ["draconic_harvest"]` as the file now holds it. No request was made to the game. `stage.json` was read and not edited.

## A — `spawns`

**What it is.** A stage field: a list of achievement codes (`Stage.spawns`, parsed as `achievements` is; an unknown code is named
and left out). An open achievement on it and not on the stage's `achievements` becomes targets of their own
(`targets.ts spawnTargets`: its open objectives, no level targets). Only `events.ts eventDemand` reads them, beside the listed
targets, so it is demand at an event's spawn whose content serves an objective: its monster's kill, a drop of it, or a gather
of its node. Everything that reads the demand then follows as for a listed objective's `ach:` item:
- the event's order and members: the fighters first, then the workers after them, each at the floor with the `alone` potions;
- the belt or stock (`consumables.ts eventStocks`/`beltOf`) and the share in the forward model (`sharesOf`);
- the echoes, and the achievements read after a trip (`achSpawns`);
- the "never silent" line (`eventWaits`);
- the 2-minute poll while event demand is open (`eventDemandOpen`). magic_harvester already keeps that poll at 2 minutes, so no request is added.

The line names the row: "… 100 Red Dragon Scale for draconic_harvest (spawns) (1000 kills)". The Stage card shows the list
("at a spawn alone: Draconic Harvest 108 / 450").

**What it is not.** A spawn target is never in `targetsOf`. So it gets no standing kill or gather, no objective parent, no gear
need, no bid, no training, no bundle and no place in a hero's day. A code that is also on `achievements` is the listed one alone:
`spawnTargets` skips it, and the demand and every hero's step are the same as with the code on `achievements` only
(check-cap-spawn 14).

**The Red Dragon on the live World** (the spawn taken as up; `small_becomes_great`, 60 min, usable 3,328 s, mean gap 42.6 h; deadline
2027-02-24, so about 33 spawns are expected):

| | admitted | set | potions (its take) | p | kills a trip | kills a spawn (second trips counted) | scales a spawn |
|---|---|---|---|---|---|---|---|
| today | nobody | — | — | — | — | — | — |
| an Altar Totem banked, today's potions | Fifth | Adamantite Sword, Enchanted Rune, Fire Shield, Corrupted Crown, Piggy Armor, White Knight Pants, Adamantite Boots, Mithril Ring ×2, Greater Emerald Amulet, Altar Totem | 93 Greater Health (Fire Res: 9 held, the raid keeps 18) | 0.998 | 11 in 11 min (its stack) | 22 | 2.2 |
| a totem and the belt laid up | Fifth | the same, but Mithril Platelegs and Mithril Boots | 16 Fire Res, 94 Greater Health, 16 Cooked Hellhound Meat | 1.000 | 13 in 14 min (its stack) | 26 | 2.6 |

- **Today nobody is admitted, and the line is the gate's:** "gate: no admitted win above the raid's window (Greater Health Potion:
  399 held, the raid's next window keeps 268; Fire Res Potion: 9 held, the raid's next window keeps 18)". More potions do not
  change it. With 10,000 of each banked, First and Fifth are still not admitted: `reach.ts admitted` asks the planning look
  first (`planRec`, three candidates a slot), and that look loses. The full solve on the whole bank does win (First p 1.000,
  Fifth 0.998), but the planning look stops it before that. No belt is asked today (no capped fighter's plan with the `alone`
  potions). The "never silent" line says: "the Red Dragon waits for: Enhanced Health Potion (Magic Sap: no source of ours), Fire Res
  Potion (ours) — no plan of ours admits First and Fifth".
- **What is missing: the Altar Totem**, a piece already on `pieces`. One banked admits Fifth, and five change nothing more: it is one
  artifact slot, and First is still not admitted. No potion is missing from `alone.red_dragon`.
- **A spawn brings about 2–3 scales.** The Greater Health stack ends each trip: about 7 a win, 100 to a stack, so 11–13 kills.
  Fifth's second trip in the same hour brings the spawn to 22–26 kills. 100 scales at 2.6 a spawn are about 38 spawns, about 68
  days at the mean gap. That is past the deadline, where about 33 spawns are expected. The demand's calendar still says the scales "fit" (31 spawns): it counts Fifth at
  103 s a kill with no stack. With a totem the bones' item fits too ("→ 2150 kills"), and the belt's count follows it.
- **The belt asks** (a totem banked) 66 Fire Res and 395 Greater Health for the spawn's next hour, brewed by Third. Before the
  spawn, the fake's Fifth worked the belt's Red Slimeball kills ("550 actions short for a spawn's belt: Fire Res Potion ×59").
  That is the spawn's stock, which the task allows. It is no step of the row's.
- On the fake (scenario `spawn-off-the-list`): Fifth and Third of 12-27 with a totem banked. Fifth went, won 19 Red Dragon
  fights, resting often in between, and came back to its step. The read after the trip moved the scales' count. No step of the
  row's and no Baby Red Dragon kill came before or after.

## B — the second hand's tool

**The rule.** An event's extra gatherer is a possible member of an event node's spawns (`events.ts possibleMembers`) that does not
hold the node's lane and is no fighter (Fourth by `hands`). It gets the lane's tool by the Tools rule, on its own hours there
(`gear.ts gearNeeds`, work (c)):
- **H0:** its share of the gathers the node's open listed gathering objectives still ask (the largest: one gather serves them
  all), that is its pace ÷ every member's pace, × its seconds a gather;
- **H1:** the same with the tool, the holder's shortcut (the cooldown scaled by the cut);
- **needed** where G ≤ H0 − H1; of several tools, the one that saves the most after its cost.

The need's key is the node's first objective (`ach:magic_harvester:0`). Its crafter's rule `tool` makes it, and the job's set
takes it from the bank. The holder's own need is untouched. No tool is asked:
- for a character that meets no node with an open listed gather;
- for one already holding a tool as good (its pool's best cut is compared);
- for a fighter. A fighter holds no lane (`rolesOf`). On the 11-24 fixture Fifth would otherwise have asked a Steel Pickaxe at
  the Strange Rocks, taking Third's crystals (check-tools 6).

**The window.** A tool more than ten levels under the character's combat level was never a candidate. Fourth is combat 50 and
woodcutting 35, so no axe it may wear was a candidate. Tools inside ten levels of the character's skill are now its candidates
too (`Cands.handTools`), and only the extra-gatherer rule reads them. A first try gave them to the holders as well, and the
holders' needs on the old fixtures moved (check-tools 6), so the holders keep the window as it was.

**On the live World:**
- **The tool asked is a Gold Axe, not a Mithril Axe.** A Mithril Axe needs woodcutting 40 and Fourth has 35, so the Gold Axe
  (−40%) is the best it may wear. For Fourth: G 0.92 h (supply 0.82, crafts 0.10), H0 12.22 h, H1 9.81 h, so H0 − H1 = 2.4 h.
  The Magic Apparition's members are Second at 19.3 s a gather and Fourth at 43.5 s; 329 Magic Sap at 1 in 10 is 3,290 gathers.
- **A Mithril Axe** would need `hands.Fourth.woodcutting` at 40, the chat's call. By the same rule it would save about 3.4 h
  (Fourth's set carries a 10% cut besides the tool).
- **When it is made:** at once. On the 12-27 World both Second and Fourth step onto its chain ("worker, a tool: supply: Dead Wood
  Plank: 2.0 short for Gold Axe for Fourth …"). On the start, Fourth was on `tasks_coins_fan` and Second on the Sun raid's kit
  (10 Maple Sap gathers short for Fire Res, the window of 12-28 21:00Z, 45 h ahead). Rule `tool` comes before `fed`, so the
  axe's chain (about 0.9 h) goes first.
- **Its bill:**
  - 7 Gold Bars: none banked, so 70 Gold Ore, the mining holder's (Fourth's) work, inside G's 0.82 h;
  - 2 Dead Wood Planks, from the 3,462 Dead Wood banked;
  - 1 Ruby (8 banked) and 3 Red Cloth (85 banked);
  - 2 Magical Cure from the Tasks Trader, 16 of the 52 coins banked.
- **What else moves:** no Mithril Bar is touched (the `taskKeep` of 20 stays). The mining holder's hours grow by the ore's
  gathers, inside G.
- Banked, Fourth's trip to the Magic Apparition wears it (≈135 gathers in 55 min), and no second axe is asked. With the node's
  objectives done, no axe is asked.

## The proofs
1. `check-cap-spawn` 11–14 on the 12-27 fixture, one totem banked. 11: `spawns` off `achievements` gives the Red Dragon's member
   (Fifth), "(spawns)" in the line, and its belt (Fire Res ×132, Greater Health ×395). 12: no hero's step, parent or gear need
   for the row. 13: without `spawns`, "nobody needs it". 14: on both lists, the listed one alone. On the start (`ba4d576`, with
   `spawnTargets` stubbed to none) case 11 fails ("nobody needs it") and 12–14 hold. "A day of decisions" is each hero's decision
   and the gear needs: a 24-hour forward run on this World took over 10 minutes and was stopped.
2. Scenario `spawn-off-the-list` (above).
3. `check-tools` 11 on the 12-27 fixture: the Gold Axe for Fourth with G ≤ H0 − H1, its chain the crafter's (rule `tool`), worn
   on its trip once banked with no second asked, none with the node's objectives done, every other need unchanged with Fourth
   off the node. Cases 1–10 as before.
4. `s9-decisions --compare` against the start (a scratch worktree at `ba4d576`, the new fixture in both): 218 of 220 rows identical.
   The two that differ are Second and Fourth on the new 12-27 World, now on the Gold Axe's chain (rule `tool`): the tool's need
   and nothing else. No row of a World without `spawns` moved.

5. The gate.
   - The first run failed `check-empress-farm` 6, 8 and 9. On the copy of 12-26 16:00, the Gold Axe's chain (rule `tool`) came
     before the farm's keys and the island's bag. Behind it is the same need as on the live World: Fourth at woodcutting 35 with
     the Magic Tree open.
   - That check now banks the axe as made (what it tests is not the tool rule): 9 of 9. The second run: 287 of 287 green.

## What was left
- The Mithril Axe for Fourth needs woodcutting 40 (`hands`), the chat's call.
- The Red Dragon's kills a spawn are bounded by the Greater Health stack (about 13 a trip), not by the spawn's hour. The
  demand's calendar does not see the stack, so the scales read "fits" while the stacks give about 38 spawns for 33 expected.
- Today nobody is admitted without the Altar Totem: the planning look (`planRec`) loses where the full solve wins.

## The review
A fresh-context review of the diff found no hard rule broken and no way a hero is left standing. It had 12 findings, 4
repaired and 8 answered.
- **Repaired:**
  - A stage with `spawns` and no `achievements` list would have counted each item twice. `spawnTargets` now gives none there,
    since every open achievement is then a target already.
  - A lane's role holder below the node's level (a possible member that the members' rule turns away) could have been asked a
    tool. The extra gatherer must now meet the node's level.
  - `handTools` were computed for fighters too, and their rejections could reach the page's rejected list. Now neither.
  - `order.md`'s rule `tool` text now names the extra gatherer's tool. The ORDER label in `decide.ts` is left as it was: it is a
    why string, and changing it would re-record `check-onepage`.
- **Answered:**
  - The report and its row: here.
  - "A day of decisions": a forward day on this World took over 10 minutes. Case 12 takes each hero's decision and the gear
    needs. A bid is only ever placed for a stage's `bids` codes (`market.ts bidsOf`), and none is named.
  - The belt goes past "its next hour": it is the listed objective's belt (an hour ahead at a time, up to the count), as the task's
    "as a listed objective's item is" asks. With a totem the count follows the bones' 2,150 kills (above).
  - `handTools` is a design call: it is named here (B, the window).
  - The doc trims to fit the 30,000 budgets: wording only.
  - The `unhandled` filter: it changes nothing for listed targets.
  - A World without stages: `s9-decisions --compare` moved no row but the 12-27 World's two.
  - `needs.md`'s belt line: a `spawns` item is an `ach:` ask, and `events.md` says so.

## Restart
Needed: an engine change. Not inside 20:30–22:30 UTC, nor in the two hours before a Sun window (Mon, Wed, Fri 21:00 UTC). The
stage file already holds `spawns` in stage 5, so `spawns` is live at the restart.

Run: 12:25–13:52 (local, 12-27) · claude-opus-5-5 · gate 2 runs, 621 / 605 s · review: 12 findings, 4 repaired / 8 answered
