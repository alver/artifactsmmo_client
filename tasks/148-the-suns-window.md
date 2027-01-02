# 148 — The Sun's window

**The Sun sets the season's end: king_of_the_sun is 22 of 100, "survive 100 fights against Sonnengott" — paid by the
fights won, one a fight whatever the party's size. The window of 01-01 lasted 9 min 21 s, four calls a party. Our two
parties could win eight and won five: the second party's plan drank 30 Greater Health a fight with 36 to take, played
one fight and ran dry, while the plan that paid seven fights was on the bank. This task (A) makes a raid party's plan
the one its stock pays the window with, and (B) reads parties of one and, where a lone hero passes, allows them: five
heroes in three to five parties are 12 to 20 fights a window. A cap: four hours — A with its checks first: it is wanted
before the Sun of 01-04 whatever B gives. An engine change: a restart (Alex's), never 19:00-22:30 UTC on 01-04.**

Read first: `docs/arch/planner/raid.md` (the raid's plan in what is held and `raidBetter`; the raid's parties: a party's
fights a window, the split that plays, the kit's split; the kept plan; the runner), `docs/arch/planner/party.md`,
`docs/arch/planner/stage.md` (`party.raidParties`), the reports of 132 (two parties), 134 (free at the pull), 139 (the
loop), 143 (E: the splits) and 147 (B: the raid's `free`), `docs/game-actions.md` and `docs/api/openapi.json` (`fight`,
the raids' schemas).

## Why
- **The row.** `public/data/achievements.json`: king_of_the_sun, `combat_kill` `sonnengott`, 100, 5 points. 17 became 22
  with the five fights won on 01-01: one a fight, not one a member.
- **The window of 01-01** (the journal's `raid` records): 21:00:00 to 21:09:20.8; `fights` 5, `won` 5, `parties` 2,
  `fit` 8, `waited` 17.5; drunk: 31 Greater Health, 56 Enhanced Health Splash, 75 Health Splash, 5 Fire Res, 5 Health
  Boost; 12 coins.
- **The first party** (First, Fifth, Third): its `party` records at 21:00:05, 21:02:50, 21:05:37 and 21:08:29 (`cd`
  162): four, all a party gets in such a window.
- **The second party** (Second, Fourth).
  - Its step of 20:52:42: "wins 100% of fights (crossed), 22,389 damage a won fight … 1 fights now, potions a fight:
    Second 29.8 Greater Health Potion and 1.0 Fire Res Potion, Fourth 15.7 Enhanced Health Splash Potion and 1.0 Health
    Boost Potion"; its `wd`: 36 Greater Health, 19 Enhanced Health Splash.
  - One fight at 21:00:05: Second drank 25 of its 36, Fourth all its 19. 21:04:47: "forecast 0% at the gate, below the
    floor 75% — Second ran dry".
  - 21:07:38, a new step: "wins 93% of fights (crossed), 21,307 damage a won fight … 7 fights now, potions a fight:
    Second 20.5 Enhanced Health Splash Potion and 0.3 Greater Health Potion, Fourth 1.0 Fire Res Potion and 1.0 Health
    Boost Potion"; its `wd`: 173 Enhanced Health Splash. 21:11:59: "ended empty: the raid's window is over".
- **The plan that paid the window was there at 20:52.** 418 Enhanced Health Splash had been brewed for it; the first
  party took 88. `raidBetter` ranks a fight — at the floor, the damage a second — and the stock caps the fights only
  once the plan is chosen (`raid.md`: "an entry's fights are capped by the stock and what rides").
- **The Greater Health.** 343 at 01-01 00:00; the Red Dragon of 12:06 drank it down to 78; "the raid's next window keeps
  72" for the split kept at 13:07 (Fifth + Third + Fourth, First + Second). The pull took another split and another
  plan.
- **The ends.** 78 fights are left. At 5 a window the row ends about 02-08; at 8, 01-25; at 12, 01-18; at 20, 01-11. The
  season ends 02-24 and the Sun is the last row to close.
- **A party of one.** `fight`'s `participants` is optional ("up to 3 characters, only for boss"); nothing in
  `docs/api/openapi.json` or `docs/game-actions.md` asks for two at a raid. Ours does: `party.ts raidMembers`
  (`chs.length >= 2`) and the split's `valid` (`p.length >= 2`) — 132's "parties of two or three".

## Where this starts
The top of `origin/rework` (`189e65f`: 147's landing, plus the chat's notes) — name it.

## The change
- **A. A raid party's plan is the one its stock pays the window with.**
  - Where `raidParty` ranks its candidates and the crossing keeps a move, a candidate is worth the fights it wins in the
    window on the bank it plays on: the window's fights (`raidFights`) — fewer where a potion it drinks pays fewer
    (`MARGIN` kept, what rides) — times p. The more fights won first, then `raidBetter` as now. A plan at the floor that
    pays one fight never beats one at the floor that pays four.
  - The same number rules the kept plan (`raidKeep`: a kept plan whose stock no longer pays the window is not held
    against one that does) and is the one the split reads for a party's fights.
  - The kit is asked for the plan that plays: say what the kit asks on the live World at the start and after A, potion
    by potion, and that the next pull takes the plan the kit was brewed for.
  - The why says a plan taken for its stock: "… 7 fights now (over a plan at 100% whose Greater Health pays 1 fight)".
- **B. Parties of one.**
  - **B.1, say first** (30 minutes, offline, the latest World): each of the five alone at the Sun — p as the gate reads
    it, the potions a fight, the fights the stock pays — in what is held, and on the kit's bank; each pair; and the
    splits 3 + 2, 2 + 2 + 1, 2 + 1 + 1 + 1 and five alone: the fights won a window of nine minutes and what the window
    drinks of each potion against what is held.
  - **B.2, where a lone hero passes at the floor in what is held**: a party of one is a party of the raid. `raidMembers`
    and the split take one member; the runner fights alone (no `participants`) and waits for nobody; the pull, the entry
    and its key, the ways back, the kept plan and the why ("the raid: god of the sun (Sonnengott) alone …") are a
    party's. `party.raidParties` stays the cap and its default stays what it is now: nothing changes live until the chat
    raises it in `stage.json`.
  - **B.3, where none passes**: say what is short (the p, the potion, the piece) and build nothing.
- **C. Say, change nothing** (20 minutes): what the 2 min 51 s between the second party's end (21:04:47) and its next
  step (21:07:38) went to; what a window's coins follow (12 on 01-01 for five fights: `RaidDamageRewardSchema`, the
  rank, the members?) and so which split pays the most coins — ultimate_rune waits for 150, 41 are held.

## Rules
- **No request to the game**; its public documentation may be read. The logs, journals, `logs/world/` and a copy of
  `.ammo/storage.db` are read from the live folder, never written. `stage.json` is read, not edited. No whole-road run.
- A fight alone, a boss's party and the farm are not changed. `decide()` stays pure on the World.
- The real game's answer to a lone fight on a raid's tile is not known: the fake's is the fake's. Say so in the report;
  the chat tries it on one party first.
- A hunt for a cause has a cap of 30 minutes: past it, say what was read and repair by the rule.

## Proof
1. A check, red on the start: the World of the pull of 01-01 (the 01-02 00:00 snapshot with the bank as the journal's
   20:47-20:52 records leave it: 36 Greater Health, the Enhanced Health Splash less the first party's 88) — the plan of
   Second and Fourth is the one on Enhanced Health Splash and pays the window's fights; at the start it is the one on
   Greater Health, "1 fights now".
2. A check: where both plans pay the window, the choice is `raidBetter`'s as before. Say every raid check and scenario
   that moves, and why.
3. A scenario on the fake, red on the start: two parties, a potion short for the stronger plan of one — both parties
   play the window's fights; at the start the second ends "ran dry" after one.
4. B.2, if built: a scenario with `party.raidParties` 3 and five on — the split B.1's table names, the lone member's
   fights, its own end at the window's; with the line absent no decision moves.
5. `s9-decisions --compare` against the start: say every row that moves and why.
6. The gate; the reference follows: `docs/arch/planner/raid.md`, `party.md`, `stage.md`; `check-docs` green.

## The report
`tasks/148-the-suns-window.report.md`, its row in `docs/tasks.md`: A as built (the rule in one sentence, the kit before
and after); B.1's tables; B.2 built or not, and why; what the chat should set (`party.raidParties`) and the window's
potions and keys that split asks against what is held; C; what was left; whether a restart is needed and the hours it
may not be.
